import { PlacesService } from '../services/googleMaps/placesService.js';
import { GeocodingService } from '../services/googleMaps/geocodingService.js';
import { AIRankingService } from '../services/aiRankingService.js';
import { logger } from '../utils/logger.js';

/**
 * Places Controller
 * Handles POI search and ranking
 */

/**
 * Search places by location and interests
 * @route GET /api/places/search
 * @access Public
 */
export const searchPlaces = async (req, res) => {
  try {
    const { location, interests, radius = 5000, maxResults = 20 } = req.query;

    // Parse location (can be coordinates or address)
    let coordinates;
    
    if (location.includes(',')) {
      // Coordinates format: "lat,lng"
      const [lat, lng] = location.split(',').map(Number);
      coordinates = { lat, lng };
    } else {
      // Address format - geocode it
      const geocoded = await GeocodingService.geocodeAddress(location);
      coordinates = {
        lat: geocoded.lat,
        lng: geocoded.lng
      };
    }

    // Parse interests
    const interestsArray = interests ? interests.split(',') : [];

    // Search places
    const pois = await PlacesService.searchNearby(
      coordinates,
      interestsArray,
      parseInt(radius),
      parseInt(maxResults)
    );

    res.json({
      success: true,
       pois,
      count: pois.length
    });
  } catch (error) {
    logger.error('Search places error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to search places',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

/**
 * Get place details
 * @route GET /api/places/:placeId
 * @access Public
 */
export const getPlaceDetails = async (req, res) => {
  try {
    const { placeId } = req.params;

    const place = await PlacesService.getPlaceDetails(placeId);

    res.json({
      success: true,
       place
    });
  } catch (error) {
    logger.error('Get place details error:', error);
    
    if (error.message.includes('ZERO_RESULTS')) {
      return res.status(404).json({ 
        success: false, 
        message: 'Place not found' 
      });
    }

    res.status(500).json({ 
      success: false, 
      message: 'Failed to fetch place details',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

/**
 * Rank places based on user preferences
 * @route POST /api/places/rank
 * @access Public
 */
export const rankPlaces = async (req, res) => {
  try {
    const { pois, preferences, origin } = req.body;

    if (!pois || !Array.isArray(pois)) {
      return res.status(400).json({ 
        success: false, 
        message: 'POIs array is required' 
      });
    }

    // Score each POI
    const scoredPOIs = pois.map(poi => {
      const score = AIRankingService.calculatePOIScore(
        poi,
        preferences || {},
        origin
      );
      return { ...poi, aiScore: score };
    });

    // Sort by score (descending)
    scoredPOIs.sort((a, b) => b.aiScore - a.aiScore);

    res.json({
      success: true,
       scoredPOIs,
      count: scoredPOIs.length
    });
  } catch (error) {
    logger.error('Rank places error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to rank places',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

/**
 * Text search for places
 * @route GET /api/places/text-search
 * @access Public
 */
export const textSearch = async (req, res) => {
  try {
    const { query, location, radius = 5000 } = req.query;

    if (!query) {
      return res.status(400).json({ 
        success: false, 
        message: 'Search query is required' 
      });
    }

    // Parse location if provided
    let locationCoords = null;
    if (location) {
      if (location.includes(',')) {
        const [lat, lng] = location.split(',').map(Number);
        locationCoords = { lat, lng };
      } else {
        const geocoded = await GeocodingService.geocodeAddress(location);
        locationCoords = {
          lat: geocoded.lat,
          lng: geocoded.lng
        };
      }
    }

    // Perform text search
    const pois = await PlacesService.textSearch(
      query,
      locationCoords,
      parseInt(radius)
    );

    res.json({
      success: true,
       pois,
      count: pois.length
    });
  } catch (error) {
    logger.error('Text search error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to perform text search',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

/**
 * Filter places by criteria
 * @route POST /api/places/filter
 * @access Public
 */
export const filterPlaces = async (req, res) => {
  try {
    const { pois, criteria } = req.body;

    if (!pois || !Array.isArray(pois)) {
      return res.status(400).json({ 
        success: false, 
        message: 'POIs array is required' 
      });
    }

    const filtered = AIRankingService.filterAndRankPOIs(pois, criteria);

    res.json({
      success: true,
       filtered,
      count: filtered.length
    });
  } catch (error) {
    logger.error('Filter places error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to filter places',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};