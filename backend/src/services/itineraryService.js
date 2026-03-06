import { PlacesService } from './googleMaps/placesService.js';
import { DirectionsService } from './googleMaps/directionsService.js';
import { DistanceMatrixService } from './googleMaps/distanceMatrixService.js';
import { GeocodingService } from './googleMaps/geocodingService.js';
import { AIRankingService } from './aiRankingService.js';
import Itinerary from '../models/Itinerary.js';
import { logger } from '../utils/logger.js';

/**
 * Main Itinerary Generation Service
 * Orchestrates POI fetching, ranking, clustering, and route optimization
 */
export class ItineraryService {
  
  /**
   * Generate a complete itinerary based on user input
   * @param {Object} userInput - { destination, dates, interests, travelStyle }
   * @param {String} userId - User ID (optional)
   * @returns {Object} Generated itinerary
   */
  static async generateItinerary(userInput, userId = null) {
    try {
      logger.info('Starting itinerary generation', { destination: userInput.destination.city });

      // Step 1: Geocode destination to get coordinates
      logger.info('Step 1: Geocoding destination...');
      let destinationCoords;
      
      if (userInput.destination.coordinates) {
        destinationCoords = userInput.destination.coordinates;
      } else {
        const geocoded = await GeocodingService.geocodeAddress(userInput.destination.city);
        destinationCoords = {
          lat: geocoded.lat,
          lng: geocoded.lng
        };
      }

      // Step 2: Calculate number of days
      logger.info('Step 2: Calculating trip duration...');
      const startDate = new Date(userInput.dates.startDate);
      const endDate = new Date(userInput.dates.endDate);
      const numDays = Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24)) + 1;

      if (numDays < 1 || numDays > 30) {
        throw new Error('Trip duration must be between 1 and 30 days');
      }

      // Step 3: Fetch POIs from Places API
      logger.info('Step 3: Fetching POIs from Places API...');
      const pois = await PlacesService.searchNearby(
        destinationCoords,
        userInput.interests,
        10000, // 10km radius
        50 // Maximum 50 POIs
      );

      if (pois.length === 0) {
        throw new Error('No points of interest found for this destination');
      }

      logger.info(`Fetched ${pois.length} POIs`);

      // Step 4: Score POIs using AI ranking
      logger.info('Step 4: Scoring POIs with AI algorithm...');
      const scoredPOIs = pois.map(poi => {
        const score = AIRankingService.calculatePOIScore(
          poi,
          { interests: userInput.interests, travelStyle: userInput.travelStyle },
          destinationCoords
        );
        return { ...poi, aiScore: score };
      });

      // Sort by score
      scoredPOIs.sort((a, b) => b.aiScore - a.aiScore);

      logger.info(`Top POI: ${scoredPOIs[0].name} (Score: ${scoredPOIs[0].aiScore})`);

      // Step 5: Cluster POIs into days
      logger.info('Step 5: Clustering POIs into daily groups...');
      const dayClusters = AIRankingService.clusterPOIsIntoDays(
        scoredPOIs,
        numDays,
        userInput.travelStyle || 'moderate'
      );

      // Step 6: Optimize routes for each day
      logger.info('Step 6: Optimizing routes for each day...');
      const daysWithRoutes = await Promise.all(
        dayClusters.map(async (dayCluster, index) => {
          const dayDate = new Date(startDate);
          dayDate.setDate(dayDate.getDate() + index);

          let route = null;
          if (dayCluster.pois.length > 1) {
            route = await DirectionsService.optimizeRoute(dayCluster.pois, 'walking');
          }

          return {
            date: dayDate,
            dayNumber: index + 1,
            pois: dayCluster.pois,
            route: route,
            totalDuration: this._calculateTotalDuration(dayCluster.pois),
            totalDistance: route?.distance || '0 km'
          };
        })
      );

      // Step 7: Create itinerary object
      logger.info('Step 7: Creating itinerary object...');
      const itinerary = {
        userId: userId,
        title: userInput.title || `${userInput.destination.city} Trip`,
        description: userInput.description || `A ${numDays}-day adventure in ${userInput.destination.city}`,
        destination: {
          city: userInput.destination.city,
          country: userInput.destination.country || '',
          coordinates: destinationCoords
        },
        dates: {
          startDate: startDate,
          endDate: endDate,
          totalDays: numDays
        },
        interests: userInput.interests,
        travelStyle: userInput.travelStyle || 'moderate',
        days: daysWithRoutes,
        budget: this._estimateBudget(daysWithRoutes),
        totalBudget: 0,
        isPublic: userInput.isPublic || false,
        tags: userInput.interests
      };

      itinerary.totalBudget = itinerary.budget.total;

      logger.info('Itinerary generation completed successfully');

      return itinerary;
    } catch (error) {
      logger.error('Itinerary generation failed:', error);
      throw new Error(`Failed to generate itinerary: ${error.message}`);
    }
  }

  /**
   * Create a new itinerary in the database
   * @param {Object} itineraryData - Itinerary data
   * @returns {Object} Saved itinerary
   */
  static async createItinerary(itineraryData) {
    try {
      logger.info(`Creating new itinerary: ${itineraryData.title}`);

      const itinerary = await Itinerary.create(itineraryData);

      logger.info(`Itinerary created with ID: ${itinerary._id}`);

      return itinerary;
    } catch (error) {
      logger.error('Failed to create itinerary:', error);
      throw error;
    }
  }

  /**
   * Get itinerary by ID
   * @param {String} id - Itinerary ID
   * @param {String} userId - User ID for authorization
   * @returns {Object} Itinerary
   */
  static async getItineraryById(id, userId = null) {
    try {
      logger.info(`Fetching itinerary: ${id}`);

      const itinerary = await Itinerary.findById(id);

      if (!itinerary) {
        throw new Error('Itinerary not found');
      }

      // Check authorization
      if (!itinerary.isPublic && userId !== itinerary.userId.toString()) {
        throw new Error('Access denied');
      }

      // Increment views
      await itinerary.incrementViews();

      logger.info(`Itinerary fetched: ${itinerary.title}`);

      return itinerary;
    } catch (error) {
      logger.error('Failed to fetch itinerary:', error);
      throw error;
    }
  }

  /**
   * Update itinerary
   * @param {String} id - Itinerary ID
   * @param {Object} updateData - Update data
   * @param {String} userId - User ID for authorization
   * @returns {Object} Updated itinerary
   */
  static async updateItinerary(id, updateData, userId) {
    try {
      logger.info(`Updating itinerary: ${id}`);

      const itinerary = await Itinerary.findById(id);

      if (!itinerary) {
        throw new Error('Itinerary not found');
      }

      // Check authorization
      if (userId !== itinerary.userId.toString()) {
        throw new Error('Access denied');
      }

      // Update fields
      Object.assign(itinerary, updateData);
      itinerary.updatedAt = new Date();

      await itinerary.save();

      logger.info(`Itinerary updated: ${itinerary.title}`);

      return itinerary;
    } catch (error) {
      logger.error('Failed to update itinerary:', error);
      throw error;
    }
  }

  /**
   * Delete itinerary
   * @param {String} id - Itinerary ID
   * @param {String} userId - User ID for authorization
   * @returns {Object} Deletion result
   */
  static async deleteItinerary(id, userId) {
    try {
      logger.info(`Deleting itinerary: ${id}`);

      const itinerary = await Itinerary.findById(id);

      if (!itinerary) {
        throw new Error('Itinerary not found');
      }

      // Check authorization
      if (userId !== itinerary.userId.toString()) {
        throw new Error('Access denied');
      }

      await Itinerary.findByIdAndDelete(id);

      logger.info(`Itinerary deleted: ${itinerary.title}`);

      return { success: true, message: 'Itinerary deleted successfully' };
    } catch (error) {
      logger.error('Failed to delete itinerary:', error);
      throw error;
    }
  }

  /**
   * Get user's itineraries
   * @param {String} userId - User ID
   * @param {Object} options - Pagination options { page, limit }
   * @returns {Object} Paginated itineraries
   */
  static async getUserItineraries(userId, options = {}) {
    try {
      const page = options.page || 1;
      const limit = options.limit || 10;
      const skip = (page - 1) * limit;

      logger.info(`Fetching itineraries for user ${userId}, page ${page}`);

      const [itineraries, total] = await Promise.all([
        Itinerary.findByUser(userId)
          .skip(skip)
          .limit(limit),
        Itinerary.countDocuments({ userId })
      ]);

      logger.info(`Found ${itineraries.length} itineraries`);

      return {
        itineraries,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit)
        }
      };
    } catch (error) {
      logger.error('Failed to fetch user itineraries:', error);
      throw error;
    }
  }

  /**
   * Get public itineraries
   * @param {Object} options - Filter and pagination options
   * @returns {Object} Paginated public itineraries
   */
  static async getPublicItineraries(options = {}) {
    try {
      const { page = 1, limit = 12, city, interests } = options;
      const skip = (page - 1) * limit;

      // Build query
      const query = {};
      if (city) {
        query['destination.city'] = new RegExp(city, 'i');
      }
      if (interests && interests.length > 0) {
        query.interests = { $in: interests };
      }

      logger.info(`Fetching public itineraries, page ${page}`);

      const [itineraries, total] = await Promise.all([
        Itinerary.findPublic(query)
          .skip(skip)
          .limit(limit),
        Itinerary.countDocuments({ ...query, isPublic: true })
      ]);

      logger.info(`Found ${itineraries.length} public itineraries`);

      return {
        itineraries,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit)
        }
      };
    } catch (error) {
      logger.error('Failed to fetch public itineraries:', error);
      throw error;
    }
  }

  /**
   * Search itineraries
   * @param {String} query - Search query
   * @param {Object} options - Pagination options
   * @returns {Object} Search results
   */
  static async searchItineraries(query, options = {}) {
    try {
      const page = options.page || 1;
      const limit = options.limit || 10;
      const skip = (page - 1) * limit;

      logger.info(`Searching itineraries for: "${query}"`);

      const searchQuery = {
        $or: [
          { title: new RegExp(query, 'i') },
          { description: new RegExp(query, 'i') },
          { 'destination.city': new RegExp(query, 'i') },
          { tags: new RegExp(query, 'i') }
        ],
        isPublic: true
      };

      const [itineraries, total] = await Promise.all([
        Itinerary.find(searchQuery)
          .sort({ createdAt: -1 })
          .skip(skip)
          .limit(limit)
          .populate('userId', 'name avatar'),
        Itinerary.countDocuments(searchQuery)
      ]);

      logger.info(`Search found ${itineraries.length} itineraries`);

      return {
        itineraries,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit)
        }
      };
    } catch (error) {
      logger.error('Failed to search itineraries:', error);
      throw error;
    }
  }

  /**
   * Calculate total duration for a day's POIs
   * @param {Array} pois - Array of POIs
   * @returns {Number} Total duration in minutes
   */
  static _calculateTotalDuration(pois) {
    return pois.reduce((total, poi) => total + (poi.visitDuration || 60), 0);
  }

  /**
   * Estimate budget for itinerary
   * @param {Array} days - Array of day objects
   * @returns {Object} Budget breakdown
   */
  static _estimateBudget(days) {
    // Simple estimation based on number and type of POIs
    let foodCost = 0;
    let activitiesCost = 0;
    let totalDays = days.length;

    days.forEach(day => {
      day.pois.forEach(poi => {
        if (poi.category === 'food') {
          // Estimate $15-30 per meal
          foodCost += 20;
        } else if (poi.category === 'attraction' || poi.category === 'museum') {
          // Estimate $10-25 per attraction
          activitiesCost += 15;
        }
      });
    });

    // Daily estimates
    const accommodation = totalDays * 100; // $100/night
    const transportation = totalDays * 30; // $30/day for local transport
    const shopping = 50; // Default shopping budget

    const total = accommodation + foodCost + activitiesCost + transportation + shopping;

    return {
      accommodation,
      food: foodCost,
      activities: activitiesCost,
      transportation,
      shopping,
      total,
      currency: 'USD'
    };
  }

  /**
   * Add POI to existing itinerary day
   * @param {String} itineraryId - Itinerary ID
   * @param {Number} dayNumber - Day number
   * @param {Object} poi - POI to add
   * @param {String} userId - User ID for authorization
   * @returns {Object} Updated itinerary
   */
  static async addPOIToDay(itineraryId, dayNumber, poi, userId) {
    try {
      logger.info(`Adding POI to itinerary ${itineraryId}, day ${dayNumber}`);

      const itinerary = await Itinerary.findById(itineraryId);

      if (!itinerary) {
        throw new Error('Itinerary not found');
      }

      // Check authorization
      if (userId !== itinerary.userId.toString()) {
        throw new Error('Access denied');
      }

      // Find the day
      const day = itinerary.days.find(d => d.dayNumber === dayNumber);
      if (!day) {
        throw new Error('Day not found');
      }

      // Add POI
      day.pois.push(poi);

      // Re-optimize route
      if (day.pois.length > 1) {
        day.route = await DirectionsService.optimizeRoute(day.pois, 'walking');
      }

      day.totalDuration = this._calculateTotalDuration(day.pois);

      await itinerary.save();

      logger.info(`POI added successfully`);

      return itinerary;
    } catch (error) {
      logger.error('Failed to add POI to day:', error);
      throw error;
    }
  }

  /**
   * Remove POI from itinerary day
   * @param {String} itineraryId - Itinerary ID
   * @param {Number} dayNumber - Day number
   * @param {String} poiPlaceId - POI place ID to remove
   * @param {String} userId - User ID for authorization
   * @returns {Object} Updated itinerary
   */
  static async removePOIFromDay(itineraryId, dayNumber, poiPlaceId, userId) {
    try {
      logger.info(`Removing POI from itinerary ${itineraryId}, day ${dayNumber}`);

      const itinerary = await Itinerary.findById(itineraryId);

      if (!itinerary) {
        throw new Error('Itinerary not found');
      }

      // Check authorization
      if (userId !== itinerary.userId.toString()) {
        throw new Error('Access denied');
      }

      // Find the day
      const day = itinerary.days.find(d => d.dayNumber === dayNumber);
      if (!day) {
        throw new Error('Day not found');
      }

      // Remove POI
      day.pois = day.pois.filter(poi => poi.placeId !== poiPlaceId);

      // Re-optimize route
      if (day.pois.length > 1) {
        day.route = await DirectionsService.optimizeRoute(day.pois, 'walking');
      } else {
        day.route = null;
      }

      day.totalDuration = this._calculateTotalDuration(day.pois);

      await itinerary.save();

      logger.info(`POI removed successfully`);

      return itinerary;
    } catch (error) {
      logger.error('Failed to remove POI from day:', error);
      throw error;
    }
  }
}