import axios from 'axios';
import { logger } from '../../utils/logger.js';
import { GOOGLE_MAPS_CONFIG } from '../../config/googleMaps.js';

const GOOGLE_MAPS_API_KEY = process.env.GOOGLE_MAPS_API_KEY;
const GEOCODING_API_BASE = 'https://maps.googleapis.com/maps/api/geocode/json';

const OFFLINE_CITY_COORDS = {
  delhi: { lat: 28.6139, lng: 77.209 },
  mumbai: { lat: 19.076, lng: 72.8777 },
  bengaluru: { lat: 12.9716, lng: 77.5946 },
  bangalore: { lat: 12.9716, lng: 77.5946 },
  paris: { lat: 48.8566, lng: 2.3522 },
  london: { lat: 51.5072, lng: -0.1276 },
  tokyo: { lat: 35.6762, lng: 139.6503 },
  newyork: { lat: 40.7128, lng: -74.006 },
  newyorkcity: { lat: 40.7128, lng: -74.006 },
  singapore: { lat: 1.3521, lng: 103.8198 },
  dubai: { lat: 25.2048, lng: 55.2708 },
}

function normalizeCityKey(text = '') {
  return text.toLowerCase().replace(/[^a-z]/g, '')
}

function fallbackCoordinatesFromAddress(address = '') {
  const normalized = normalizeCityKey(address)
  const direct = OFFLINE_CITY_COORDS[normalized]
  if (direct) return direct

  const matched = Object.entries(OFFLINE_CITY_COORDS).find(([cityKey]) => normalized.includes(cityKey))
  if (matched) return matched[1]

  let hash = 0
  for (let i = 0; i < normalized.length; i += 1) {
    hash = (hash << 5) - hash + normalized.charCodeAt(i)
    hash |= 0
  }

  const lat = 20 + (Math.abs(hash) % 3500) / 100
  const lng = 65 + (Math.abs(hash * 7) % 6500) / 100
  return { lat: Math.min(55, lat), lng: Math.min(140, lng) }
}

/**
 * Service for interacting with Google Geocoding API
 * Converts addresses to coordinates and vice versa
 */
export class GeocodingService {
  
  /**
   * Convert address to coordinates (forward geocoding)
   * @param {String} address - Address string (e.g., "Paris, France")
   * @returns {Object} { lat, lng, formattedAddress }
   */
  static async geocodeAddress(address) {
    try {
      logger.info(`Geocoding address: "${address}"`);

      if (!GOOGLE_MAPS_CONFIG.isValid()) {
        const fallback = fallbackCoordinatesFromAddress(address)
        return {
          lat: fallback.lat,
          lng: fallback.lng,
          formattedAddress: address,
          placeId: `offline-${normalizeCityKey(address) || 'city'}`,
          types: ['locality'],
          components: {
            city: address,
            country: 'Unknown',
            countryCode: 'UN',
          },
        }
      }

      const response = await axios.get(GEOCODING_API_BASE, {
        params: {
          address: address,
          key: GOOGLE_MAPS_API_KEY,
          language: 'en'
        },
        timeout: 10000
      });

      if (response.data.status !== 'OK') {
        logger.warn(`Geocoding API returned status: ${response.data.status}`);
        
        if (response.data.status === 'ZERO_RESULTS') {
          throw new Error('No results found for this address');
        }
        
        throw new Error(`Geocoding API error: ${response.data.status}`);
      }

      const result = response.data.results[0];
      const location = result.geometry.location;

      const geocodedData = {
        lat: location.lat,
        lng: location.lng,
        formattedAddress: result.formatted_address,
        placeId: result.place_id,
        types: result.types,
        components: this._parseAddressComponents(result.address_components)
      };

      logger.info(`Geocoded: ${geocodedData.formattedAddress} -> ${geocodedData.lat},${geocodedData.lng}`);

      return geocodedData;
    } catch (error) {
      logger.error('Geocoding API error:', error.response?.data || error.message);
      throw new Error('Failed to geocode address');
    }
  }

  /**
   * Convert coordinates to address (reverse geocoding)
   * @param {Object} coordinates - { lat, lng }
   * @returns {Object} Address information
   */
  static async reverseGeocode(coordinates) {
    try {
      logger.info(`Reverse geocoding coordinates: ${coordinates.lat},${coordinates.lng}`);

      if (!GOOGLE_MAPS_CONFIG.isValid()) {
        return {
          formattedAddress: `${coordinates.lat.toFixed(3)}, ${coordinates.lng.toFixed(3)}`,
          placeId: `offline-${coordinates.lat}-${coordinates.lng}`,
          types: ['locality'],
          components: {
            city: 'Demo City',
            country: 'Unknown',
            countryCode: 'UN',
          },
        }
      }

      const response = await axios.get(GEOCODING_API_BASE, {
        params: {
          latlng: `${coordinates.lat},${coordinates.lng}`,
          key: GOOGLE_MAPS_API_KEY,
          language: 'en'
        },
        timeout: 10000
      });

      if (response.data.status !== 'OK') {
        logger.warn(`Reverse geocoding API returned status: ${response.data.status}`);
        
        if (response.data.status === 'ZERO_RESULTS') {
          throw new Error('No address found for these coordinates');
        }
        
        throw new Error(`Reverse geocoding API error: ${response.data.status}`);
      }

      const result = response.data.results[0];

      const addressData = {
        formattedAddress: result.formatted_address,
        placeId: result.place_id,
        types: result.types,
        components: this._parseAddressComponents(result.address_components)
      };

      logger.info(`Reverse geocoded: ${coordinates.lat},${coordinates.lng} -> ${addressData.formattedAddress}`);

      return addressData;
    } catch (error) {
      logger.error('Reverse geocoding API error:', error.response?.data || error.message);
      throw new Error('Failed to reverse geocode coordinates');
    }
  }

  /**
   * Parse address components into structured format
   * @param {Array} components - Address components from Google API
   * @returns {Object} Structured address components
   */
  static _parseAddressComponents(components) {
    const parsed = {};

    components.forEach(component => {
      const types = component.types;
      const value = component.long_name;

      if (types.includes('street_number')) {
        parsed.streetNumber = value;
      } else if (types.includes('route')) {
        parsed.street = value;
      } else if (types.includes('locality') || types.includes('postal_town')) {
        parsed.city = value;
      } else if (types.includes('administrative_area_level_1')) {
        parsed.state = value;
      } else if (types.includes('country')) {
        parsed.country = value;
        parsed.countryCode = component.short_name;
      } else if (types.includes('postal_code')) {
        parsed.postalCode = value;
      }
    });

    return parsed;
  }

  /**
   * Get city and country from coordinates
   * @param {Object} coordinates - { lat, lng }
   * @returns {Object} { city, country, countryCode }
   */
  static async getCityAndCountry(coordinates) {
    try {
      const addressData = await this.reverseGeocode(coordinates);

      return {
        city: addressData.components.city || addressData.components.state || '',
        country: addressData.components.country || '',
        countryCode: addressData.components.countryCode || ''
      };
    } catch (error) {
      logger.error('Error getting city and country:', error.message);
      throw new Error('Failed to get city and country');
    }
  }

  /**
   * Validate if coordinates are within bounds
   * @param {Number} lat - Latitude
   * @param {Number} lng - Longitude
   * @returns {Boolean} True if valid
   */
  static isValidCoordinates(lat, lng) {
    return (
      typeof lat === 'number' &&
      typeof lng === 'number' &&
      lat >= -90 && lat <= 90 &&
      lng >= -180 && lng <= 180
    );
  }
}
