import { logger } from '../utils/logger.js';

/**
 * AI-powered POI Ranking and Clustering Service
 * Scores and groups POIs based on user preferences and optimization criteria
 */
export class AIRankingService {
  
  /**
   * Calculate comprehensive score for a POI based on multiple factors
   * @param {Object} poi - POI object
   * @param {Object} userPreferences - User preferences { interests, travelStyle }
   * @param {Object} origin - Origin coordinates { lat, lng } for proximity calculation
   * @returns {Number} Score between 0-100
   */
  static calculatePOIScore(poi, userPreferences = {}, origin = null) {
    const weights = {
      interestMatch: 0.35,
      rating: 0.25,
      popularity: 0.15,
      proximity: 0.15,
      timeRelevance: 0.10
    };

    let totalScore = 0;

    // 1. Interest Match Score (0-100)
    const interestScore = this._calculateInterestMatchScore(poi, userPreferences.interests || []);
    totalScore += interestScore * weights.interestMatch;

    // 2. Rating Score (0-100)
    const ratingScore = this._calculateRatingScore(poi.rating, poi.userRatingsTotal);
    totalScore += ratingScore * weights.rating;

    // 3. Popularity Score (0-100)
    const popularityScore = this._calculatePopularityScore(poi.userRatingsTotal);
    totalScore += popularityScore * weights.popularity;

    // 4. Proximity Score (0-100) - if origin provided
    let proximityScore = 100; // Default to max if no origin
    if (origin && poi.coordinates) {
      proximityScore = this._calculateProximityScore(poi.coordinates, origin);
    }
    totalScore += proximityScore * weights.proximity;

    // 5. Time Relevance Score (0-100)
    const timeScore = this._calculateTimeRelevanceScore(poi);
    totalScore += timeScore * weights.timeRelevance;

    // Final score with bonus/penalty adjustments
    let finalScore = totalScore;

    // Bonus for high-rated places with many reviews
    if (poi.rating >= 4.5 && poi.userRatingsTotal >= 100) {
      finalScore += 5;
    }

    // Penalty for places with very few reviews
    if (poi.userRatingsTotal < 10) {
      finalScore -= 5;
    }

    // Penalty for places without photos
    if (!poi.photos || poi.photos.length === 0) {
      finalScore -= 3;
    }

    // Ensure score is within 0-100 range
    finalScore = Math.max(0, Math.min(100, finalScore));

    logger.debug(`POI "${poi.name}" scored: ${finalScore.toFixed(2)} (Interest: ${interestScore}, Rating: ${ratingScore}, Popularity: ${popularityScore}, Proximity: ${proximityScore}, Time: ${timeScore})`);

    return parseFloat(finalScore.toFixed(2));
  }

  /**
   * Calculate interest match score
   * @param {Object} poi - POI object
   * @param {Array} userInterests - User's interest categories
   * @returns {Number} Score 0-100
   */
  static _calculateInterestMatchScore(poi, userInterests) {
    if (!userInterests || userInterests.length === 0) return 80; // Default high score

    const interestMap = {
      'museums': ['museum', 'art_gallery', 'library'],
      'food': ['restaurant', 'cafe', 'food', 'meal_delivery', 'bar'],
      'nature': ['park', 'natural_feature', 'zoo', 'campground'],
      'shopping': ['shopping_mall', 'store', 'clothing_store'],
      'historical': ['point_of_interest', 'church', 'hindu_temple', 'mosque'],
      'entertainment': ['amusement_park', 'movie_theater', 'night_club'],
      'religious': ['church', 'hindu_temple', 'mosque', 'synagogue'],
      'beaches': ['natural_feature', 'park'],
      'adventure': ['tourist_attraction', 'amusement_park']
    };

    // Check if POI category matches any user interest
    for (const interest of userInterests) {
      const relevantCategories = interestMap[interest] || [];
      if (relevantCategories.includes(poi.category) || poi.types?.some(type => relevantCategories.includes(type))) {
        return 100; // Perfect match
      }
    }

    // Partial match based on types
    if (poi.types && poi.types.length > 0) {
      return 60;
    }

    return 30; // Low match
  }

  /**
   * Calculate rating score (normalized 0-100)
   * @param {Number} rating - Rating 0-5
   * @param {Number} reviewCount - Number of reviews
   * @returns {Number} Score 0-100
   */
  static _calculateRatingScore(rating, reviewCount) {
    // Normalize rating to 0-100 scale
    const baseScore = (rating / 5) * 100;

    // Boost score for places with many reviews (more reliable)
    let confidenceBoost = 0;
    if (reviewCount >= 500) confidenceBoost = 10;
    else if (reviewCount >= 100) confidenceBoost = 7;
    else if (reviewCount >= 50) confidenceBoost = 5;
    else if (reviewCount >= 20) confidenceBoost = 3;
    else if (reviewCount >= 10) confidenceBoost = 1;

    return Math.min(100, baseScore + confidenceBoost);
  }

  /**
   * Calculate popularity score based on review count
   * @param {Number} reviewCount - Number of reviews
   * @returns {Number} Score 0-100
   */
  static _calculatePopularityScore(reviewCount) {
    // Logarithmic scale to handle wide range of review counts
    if (reviewCount === 0) return 20;
    
    const score = Math.min(100, Math.log(reviewCount + 1) * 25);
    return score;
  }

  /**
   * Calculate proximity score (closer = better)
   * @param {Object} poiCoords - { lat, lng }
   * @param {Object} origin - { lat, lng }
   * @returns {Number} Score 0-100 (100 = very close)
   */
  static _calculateProximityScore(poiCoords, origin) {
    const distance = this._haversineDistance(
      origin.lat, origin.lng,
      poiCoords.lat, poiCoords.lng
    );

    // Score: 100 for <1km, 80 for <2km, 60 for <5km, 40 for <10km, 20 for >10km
    if (distance < 1000) return 100;
    if (distance < 2000) return 85;
    if (distance < 5000) return 70;
    if (distance < 10000) return 50;
    if (distance < 20000) return 30;
    return 15;
  }

  /**
   * Calculate time relevance score
   * Considers opening hours and typical visit duration
   * @param {Object} poi - POI object
   * @returns {Number} Score 0-100
   */
  static _calculateTimeRelevanceScore(poi) {
    // Higher score for places with clear opening hours
    if (poi.openingHours && poi.openingHours.length > 0) {
      return 90;
    }
    return 60;
  }

  /**
   * Cluster POIs into daily itineraries
   * Groups POIs by proximity and distributes them evenly across days
   * @param {Array} pois - Array of scored POIs
   * @param {Number} numDays - Number of travel days
   * @param {String} travelStyle - 'relaxed', 'moderate', 'intensive'
   * @returns {Array} Array of day objects with grouped POIs
   */
  static clusterPOIsIntoDays(pois, numDays, travelStyle = 'moderate') {
    logger.info(`Clustering ${pois.length} POIs into ${numDays} days with ${travelStyle} style`);

    // Sort POIs by score (descending)
    const sortedPOIs = [...pois].sort((a, b) => b.aiScore - a.aiScore);

    // Define POIs per day based on travel style
    const poisPerDayConfig = {
      'relaxed': { min: 2, max: 4, ideal: 3 },
      'moderate': { min: 3, max: 6, ideal: 4 },
      'intensive': { min: 5, max: 8, ideal: 6 }
    };

    const config = poisPerDayConfig[travelStyle] || poisPerDayConfig.moderate;
    const idealPOIsPerDay = config.ideal;

    // Calculate total POIs to distribute
    const totalPOIsNeeded = Math.min(sortedPOIs.length, numDays * idealPOIsPerDay);
    const poisToDistribute = sortedPOIs.slice(0, totalPOIsNeeded);

    // Group POIs by geographic proximity (k-means like clustering)
    const days = this._clusterByProximity(poisToDistribute, numDays);

    // Assign time slots (morning, afternoon, evening)
    days.forEach(day => {
      day.pois = this._assignTimeSlots(day.pois);
    });

    logger.info(`Clustered into ${days.length} days`);

    return days;
  }

  /**
   * Cluster POIs by geographic proximity using centroid-based approach
   * @param {Array} pois - Array of POIs
   * @param {Number} numClusters - Number of clusters (days)
   * @returns {Array} Array of clusters
   */
  static _clusterByProximity(pois, numClusters) {
    if (pois.length <= numClusters) {
      // One POI per day if not enough POIs
      return pois.map((poi, index) => ({
        dayNumber: index + 1,
        pois: [poi]
      }));
    }

    // Initialize centroids (spread out geographically)
    const centroids = this._initializeCentroids(pois, numClusters);

    // K-means clustering iterations
    const maxIterations = 10;
    let clusters = Array(numClusters).fill().map(() => []);

    for (let iteration = 0; iteration < maxIterations; iteration++) {
      // Clear clusters
      clusters = clusters.map(() => []);

      // Assign each POI to nearest centroid
      pois.forEach(poi => {
        const nearestCentroidIndex = this._findNearestCentroid(poi.coordinates, centroids);
        clusters[nearestCentroidIndex].push(poi);
      });

      // Recalculate centroids
      const newCentroids = clusters.map(cluster => {
        if (cluster.length === 0) return this._randomCentroid(pois);
        return this._calculateCentroid(cluster);
      });

      // Check for convergence
      const converged = this._centroidsConverged(centroids, newCentroids);
      if (converged) break;

      centroids.splice(0, centroids.length, ...newCentroids);
    }

    // Convert clusters to day format
    return clusters.map((cluster, index) => ({
      dayNumber: index + 1,
      pois: cluster.sort((a, b) => b.aiScore - a.aiScore) // Sort by score within day
    })).filter(day => day.pois.length > 0);
  }

  /**
   * Initialize centroids by selecting geographically spread POIs
   * @param {Array} pois - Array of POIs
   * @param {Number} numCentroids - Number of centroids
   * @returns {Array} Array of centroid coordinates
   */
  static _initializeCentroids(pois, numCentroids) {
    const centroids = [];

    // First centroid: highest scored POI
    const sorted = [...pois].sort((a, b) => b.aiScore - a.aiScore);
    centroids.push(sorted[0].coordinates);

    // Remaining centroids: furthest from existing centroids
    for (let i = 1; i < numCentroids; i++) {
      let maxDist = -1;
      let farthestPOI = null;

      pois.forEach(poi => {
        const minDistToExisting = Math.min(...centroids.map(c => 
          this._haversineDistance(poi.coordinates.lat, poi.coordinates.lng, c.lat, c.lng)
        ));

        if (minDistToExisting > maxDist) {
          maxDist = minDistToExisting;
          farthestPOI = poi;
        }
      });

      if (farthestPOI) {
        centroids.push(farthestPOI.coordinates);
      } else {
        // Fallback: use random POI
        centroids.push(pois[i % pois.length].coordinates);
      }
    }

    return centroids;
  }

  /**
   * Find nearest centroid to a point
   * @param {Object} point - { lat, lng }
   * @param {Array} centroids - Array of { lat, lng }
   * @returns {Number} Index of nearest centroid
   */
  static _findNearestCentroid(point, centroids) {
    let minDist = Infinity;
    let nearestIndex = 0;

    centroids.forEach((centroid, index) => {
      const dist = this._haversineDistance(
        point.lat, point.lng,
        centroid.lat, centroid.lng
      );

      if (dist < minDist) {
        minDist = dist;
        nearestIndex = index;
      }
    });

    return nearestIndex;
  }

  /**
   * Calculate centroid of a cluster of POIs
   * @param {Array} cluster - Array of POIs
   * @returns {Object} Centroid { lat, lng }
   */
  static _calculateCentroid(cluster) {
    const sumLat = cluster.reduce((sum, poi) => sum + poi.coordinates.lat, 0);
    const sumLng = cluster.reduce((sum, poi) => sum + poi.coordinates.lng, 0);
    return {
      lat: sumLat / cluster.length,
      lng: sumLng / cluster.length
    };
  }

  /**
   * Generate random centroid from POIs
   * @param {Array} pois - Array of POIs
   * @returns {Object} Random centroid
   */
  static _randomCentroid(pois) {
    const randomIndex = Math.floor(Math.random() * pois.length);
    return pois[randomIndex].coordinates;
  }

  /**
   * Check if centroids have converged (minimal movement)
   * @param {Array} oldCentroids - Previous centroids
   * @param {Array} newCentroids - New centroids
   * @returns {Boolean} True if converged
   */
  static _centroidsConverged(oldCentroids, newCentroids, threshold = 100) {
    for (let i = 0; i < oldCentroids.length; i++) {
      const dist = this._haversineDistance(
        oldCentroids[i].lat, oldCentroids[i].lng,
        newCentroids[i].lat, newCentroids[i].lng
      );
      if (dist > threshold) return false;
    }
    return true;
  }

  /**
   * Assign time slots to POIs within a day
   * @param {Array} pois - Array of POIs for a day
   * @returns {Array} POIs with timeSlot assigned
   */
  static _assignTimeSlots(pois) {
    if (pois.length === 0) return pois;

    // Sort by coordinates to create logical flow (top-left to bottom-right)
    const sortedByLocation = [...pois].sort((a, b) => {
      // Primary sort by latitude (north to south)
      if (a.coordinates.lat !== b.coordinates.lat) {
        return b.coordinates.lat - a.coordinates.lat;
      }
      // Secondary sort by longitude (west to east)
      return a.coordinates.lng - b.coordinates.lng;
    });

    const numPOIs = sortedByLocation.length;
    const result = [];

    // Assign time slots based on position in day
    sortedByLocation.forEach((poi, index) => {
      let timeSlot;
      
      if (numPOIs === 1) {
        timeSlot = 'afternoon'; // Single POI in afternoon
      } else if (numPOIs === 2) {
        timeSlot = index === 0 ? 'morning' : 'afternoon';
      } else if (numPOIs === 3) {
        if (index === 0) timeSlot = 'morning';
        else if (index === 1) timeSlot = 'afternoon';
        else timeSlot = 'evening';
      } else {
        // For 4+ POIs: distribute across time slots
        const third = numPOIs / 3;
        if (index < third) timeSlot = 'morning';
        else if (index < 2 * third) timeSlot = 'afternoon';
        else timeSlot = 'evening';
      }

      result.push({ ...poi, timeSlot });
    });

    return result;
  }

  /**
   * Filter and rank POIs based on criteria
   * @param {Array} pois - Array of POIs
   * @param {Object} criteria - Filtering criteria
   * @returns {Array} Filtered and ranked POIs
   */
  static filterAndRankPOIs(pois, criteria = {}) {
    let filtered = [...pois];

    // Filter by minimum rating
    if (criteria.minRating) {
      filtered = filtered.filter(poi => poi.rating >= criteria.minRating);
    }

    // Filter by category
    if (criteria.categories && criteria.categories.length > 0) {
      filtered = filtered.filter(poi => criteria.categories.includes(poi.category));
    }

    // Filter by open now (if opening hours available)
    if (criteria.openNow) {
      const now = new Date();
      const dayIndex = now.getDay(); // 0 = Sunday, 6 = Saturday
      const hour = now.getHours();

      filtered = filtered.filter(poi => {
        if (!poi.openingHours || poi.openingHours.length === 0) return true;
        
        // Simple check - in production, parse actual hours
        return true; // Assume open for now
      });
    }

    // Sort by score
    filtered.sort((a, b) => b.aiScore - a.aiScore);

    logger.info(`Filtered ${pois.length} POIs to ${filtered.length} based on criteria`);

    return filtered;
  }

  /**
   * Haversine distance calculation
   * @param {Number} lat1 - Latitude 1
   * @param {Number} lon1 - Longitude 1
   * @param {Number} lat2 - Latitude 2
   * @param {Number} lon2 - Longitude 2
   * @returns {Number} Distance in meters
   */
  static _haversineDistance(lat1, lon1, lat2, lon2) {
    const earthRadius = 6371e3 // Earth radius in meters
    const phi1 = (lat1 * Math.PI) / 180
    const phi2 = (lat2 * Math.PI) / 180
    const deltaPhi = ((lat2 - lat1) * Math.PI) / 180
    const deltaLambda = ((lon2 - lon1) * Math.PI) / 180

    const a =
      Math.sin(deltaPhi / 2) * Math.sin(deltaPhi / 2) +
      Math.cos(phi1) * Math.cos(phi2) * Math.sin(deltaLambda / 2) * Math.sin(deltaLambda / 2)
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))

    return earthRadius * c
  }
}

