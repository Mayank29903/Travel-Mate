import axios from 'axios';
import { logger } from '../../utils/logger.js';

const GOOGLE_MAPS_API_KEY = process.env.GOOGLE_MAPS_API_KEY;
const ELEVATION_API_BASE = 'https://maps.googleapis.com/maps/api/elevation/json';

/**
 * Service for interacting with Google Elevation API
 * Useful for hiking/nature routes to show elevation profiles
 */
export class ElevationService {
  
  /**
   * Get elevation for a single point
   * @param {Object} location - { lat, lng }
   * @returns {Object} Elevation data
   */
  static async getElevation(location) {
    try {
      logger.info(`Getting elevation for ${location.lat},${location.lng}`);

      const response = await axios.get(ELEVATION_API_BASE, {
        params: {
          locations: `${location.lat},${location.lng}`,
          key: GOOGLE_MAPS_API_KEY
        },
        timeout: 10000
      });

      if (response.data.status !== 'OK') {
        logger.warn(`Elevation API returned status: ${response.data.status}`);
        throw new Error(`Elevation API error: ${response.data.status}`);
      }

      const result = response.data.results[0];

      const elevationData = {
        elevation: result.elevation, // in meters
        elevationFt: result.elevation * 3.28084, // in feet
        location: location,
        resolution: result.resolution
      };

      logger.info(`Elevation at ${location.lat},${location.lng}: ${elevationData.elevation}m`);

      return elevationData;
    } catch (error) {
      logger.error('Elevation API error:', error.response?.data || error.message);
      throw new Error('Failed to get elevation data');
    }
  }

  /**
   * Get elevation profile for a path (multiple points)
   * @param {Array} path - Array of { lat, lng } objects
   * @returns {Array} Array of elevation data points
   */
  static async getElevationProfile(path) {
    try {
      if (path.length === 0) {
        return [];
      }

      logger.info(`Getting elevation profile for ${path.length} points`);

      // Google Elevation API supports up to 512 samples per request
      const maxSamples = 512;
      const samples = Math.min(path.length, maxSamples);

      // Build path string
      const pathStr = path.map(p => `${p.lat},${p.lng}`).join('|');

      const response = await axios.get(ELEVATION_API_BASE, {
        params: {
          path: pathStr,
          samples: samples,
          key: GOOGLE_MAPS_API_KEY
        },
        timeout: 10000
      });

      if (response.data.status !== 'OK') {
        logger.warn(`Elevation API returned status: ${response.data.status}`);
        throw new Error(`Elevation API error: ${response.data.status}`);
      }

      const elevationProfile = response.data.results.map((result, index) => ({
        index: index,
        elevation: result.elevation,
        elevationFt: result.elevation * 3.28084,
        location: path[index] || null,
        resolution: result.resolution
      }));

      logger.info(`Elevation profile retrieved with ${elevationProfile.length} points`);

      return elevationProfile;
    } catch (error) {
      logger.error('Elevation API error:', error.response?.data || error.message);
      throw new Error('Failed to get elevation profile');
    }
  }

  /**
   * Calculate elevation gain/loss for a path
   * @param {Array} path - Array of { lat, lng } objects
   * @returns {Object} Elevation statistics
   */
  static async calculateElevationStats(path) {
    try {
      if (path.length < 2) {
        return {
          totalAscent: 0,
          totalDescent: 0,
          minElevation: 0,
          maxElevation: 0,
          elevationGain: 0
        };
      }

      logger.info(`Calculating elevation stats for path with ${path.length} points`);

      const profile = await this.getElevationProfile(path);

      let totalAscent = 0;
      let totalDescent = 0;
      let prevElevation = profile[0].elevation;

      for (let i = 1; i < profile.length; i++) {
        const elevation = profile[i].elevation;
        const diff = elevation - prevElevation;

        if (diff > 0) {
          totalAscent += diff;
        } else {
          totalDescent += Math.abs(diff);
        }

        prevElevation = elevation;
      }

      const elevations = profile.map(p => p.elevation);
      const minElevation = Math.min(...elevations);
      const maxElevation = Math.max(...elevations);

      const stats = {
        totalAscent: Math.round(totalAscent),
        totalDescent: Math.round(totalDescent),
        minElevation: Math.round(minElevation),
        maxElevation: Math.round(maxElevation),
        elevationGain: Math.round(maxElevation - minElevation),
        profile: profile
      };

      logger.info(`Elevation stats: +${stats.totalAscent}m / -${stats.totalDescent}m`);

      return stats;
    } catch (error) {
      logger.error('Error calculating elevation stats:', error.message);
      throw new Error('Failed to calculate elevation statistics');
    }
  }

  /**
   * Check if a route is suitable for hiking based on elevation gain
   * @param {Array} path - Array of { lat, lng } objects
   * @param {String} difficulty - 'easy', 'moderate', 'hard'
   * @returns {Object} Suitability assessment
   */
  static async assessHikingDifficulty(path, difficulty = 'moderate') {
    try {
      const stats = await this.calculateElevationStats(path);

      // Difficulty thresholds (elevation gain in meters)
      const thresholds = {
        easy: 300,
        moderate: 600,
        hard: 1000
      };

      const maxGain = thresholds[difficulty] || 600;
      const isSuitable = stats.elevationGain <= maxGain;

      const assessment = {
        isSuitable: isSuitable,
        difficulty: difficulty,
        elevationGain: stats.elevationGain,
        maxAllowed: maxGain,
        message: isSuitable 
          ? `Route is suitable for ${difficulty} hiking` 
          : `Route may be too challenging for ${difficulty} hiking (elevation gain: ${stats.elevationGain}m)`
      };

      logger.info(`Hiking difficulty assessment: ${assessment.message}`);

      return assessment;
    } catch (error) {
      logger.error('Error assessing hiking difficulty:', error.message);
      throw new Error('Failed to assess hiking difficulty');
    }
  }
}