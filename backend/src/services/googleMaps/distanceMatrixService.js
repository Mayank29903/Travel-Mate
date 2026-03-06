import axios from 'axios';
import { logger } from '../../utils/logger.js';

const GOOGLE_MAPS_API_KEY = process.env.GOOGLE_MAPS_API_KEY;
const DISTANCE_MATRIX_API_BASE = 'https://maps.googleapis.com/maps/api/distancematrix/json';

/**
 * Service for interacting with Google Distance Matrix API
 * Used for optimizing travel time between multiple locations
 */
export class DistanceMatrixService {
  
  /**
   * Calculate travel times between multiple origins and destinations
   * @param {Array} origins - Array of { lat, lng } or address strings
   * @param {Array} destinations - Array of { lat, lng } or address strings
   * @param {String} mode - Travel mode: 'walking', 'driving', 'bicycling', 'transit'
   * @returns {Object} Distance matrix data
   */
  static async getDistanceMatrix(origins, destinations, mode = 'walking') {
    try {
      logger.info(`Calculating distance matrix for ${origins.length} origins and ${destinations.length} destinations`);

      // Convert coordinates to string format
      const originsStr = origins.map(o => 
        typeof o === 'string' ? o : `${o.lat},${o.lng}`
      ).join('|');

      const destinationsStr = destinations.map(d => 
        typeof d === 'string' ? d : `${d.lat},${d.lng}`
      ).join('|');

      const response = await axios.get(DISTANCE_MATRIX_API_BASE, {
        params: {
          origins: originsStr,
          destinations: destinationsStr,
          mode: mode,
          key: GOOGLE_MAPS_API_KEY,
          language: 'en',
          units: 'metric'
        },
        timeout: 10000
      });

      if (response.data.status !== 'OK') {
        logger.warn(`Distance Matrix API returned status: ${response.data.status}`);
        throw new Error(`Distance Matrix API error: ${response.data.status}`);
      }

      const matrix = {
        status: response.data.status,
        originAddresses: response.data.origin_addresses,
        destinationAddresses: response.data.destination_addresses,
        rows: response.data.rows.map((row, i) => ({
          origin: origins[i],
          elements: row.elements.map((element, j) => ({
            destination: destinations[j],
            status: element.status,
            distance: element.distance?.text || 'N/A',
            duration: element.duration?.text || 'N/A',
            distanceValue: element.distance?.value || 0,
            durationValue: element.duration?.value || 0
          }))
        }))
      };

      logger.info('Distance matrix calculated successfully');

      return matrix;
    } catch (error) {
      logger.error('Distance Matrix API error:', error.response?.data || error.message);
      throw new Error('Failed to calculate distance matrix');
    }
  }

  /**
   * Find the nearest POI to a given location
   * @param {Object} location - { lat, lng }
   * @param {Array} pois - Array of POIs with coordinates
   * @param {String} mode - Travel mode
   * @returns {Object} Nearest POI and travel info
   */
  static async findNearestPOI(location, pois, mode = 'walking') {
    try {
      if (pois.length === 0) {
        return null;
      }

      logger.info(`Finding nearest POI to ${location.lat},${location.lng}`);

      // Get distance matrix
      const matrix = await this.getDistanceMatrix(
        [location],
        pois.map(p => p.coordinates),
        mode
      );

      // Find the element with minimum duration
      let nearestIndex = 0;
      let minDuration = Infinity;

      matrix.rows[0].elements.forEach((element, index) => {
        if (element.status === 'OK' && element.durationValue < minDuration) {
          minDuration = element.durationValue;
          nearestIndex = index;
        }
      });

      const nearestPOI = pois[nearestIndex];
      const travelInfo = matrix.rows[0].elements[nearestIndex];

      logger.info(`Nearest POI: ${nearestPOI.name} (${travelInfo.duration})`);

      return {
        poi: nearestPOI,
        travelInfo: travelInfo
      };
    } catch (error) {
      logger.error('Error finding nearest POI:', error.message);
      throw new Error('Failed to find nearest POI');
    }
  }

  /**
   * Calculate total travel time for a sequence of POIs
   * @param {Array} pois - Array of POIs in order
   * @param {String} mode - Travel mode
   * @returns {Object} Total travel time and distance
   */
  static async calculateTotalTravelTime(pois, mode = 'walking') {
    try {
      if (pois.length < 2) {
        return { totalDuration: '0 min', totalDistance: '0 m', totalDurationValue: 0, totalDistanceValue: 0 };
      }

      logger.info(`Calculating total travel time for ${pois.length} POIs`);

      const origins = pois.slice(0, -1).map(p => p.coordinates);
      const destinations = pois.slice(1).map(p => p.coordinates);

      const matrix = await this.getDistanceMatrix(origins, destinations, mode);

      let totalDuration = 0;
      let totalDistance = 0;

      matrix.rows.forEach(row => {
        row.elements.forEach(element => {
          if (element.status === 'OK') {
            totalDuration += element.durationValue;
            totalDistance += element.distanceValue;
          }
        });
      });

      logger.info(`Total travel time: ${totalDuration}s, distance: ${totalDistance}m`);

      return {
        totalDuration: this._formatDuration(totalDuration),
        totalDistance: this._formatDistance(totalDistance),
        totalDurationValue: totalDuration,
        totalDistanceValue: totalDistance
      };
    } catch (error) {
      logger.error('Error calculating total travel time:', error.message);
      throw new Error('Failed to calculate total travel time');
    }
  }

  /**
   * Format distance in meters to human-readable string
   * @param {Number} meters - Distance in meters
   * @returns {String} Formatted distance
   */
  static _formatDistance(meters) {
    if (meters < 1000) {
      return `${Math.round(meters)} m`;
    } else {
      return `${(meters / 1000).toFixed(1)} km`;
    }
  }

  /**
   * Format duration in seconds to human-readable string
   * @param {Number} seconds - Duration in seconds
   * @returns {String} Formatted duration
   */
  static _formatDuration(seconds) {
    const mins = Math.round(seconds / 60);
    
    if (mins < 60) {
      return `${mins} min`;
    } else {
      const hours = Math.floor(mins / 60);
      const remainingMins = mins % 60;
      
      if (remainingMins === 0) {
        return `${hours}h`;
      } else {
        return `${hours}h ${remainingMins}m`;
      }
    }
  }
}