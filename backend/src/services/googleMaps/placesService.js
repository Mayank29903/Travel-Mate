import axios from 'axios'
import { GOOGLE_MAPS_CONFIG } from '../../config/googleMaps.js'
import { logger } from '../../utils/logger.js'

const PLACES_API_BASE = GOOGLE_MAPS_CONFIG.apiBaseUrls.places

const INTEREST_TO_TYPES = {
  museums: 'museum',
  food: 'restaurant',
  nature: 'park',
  shopping: 'shopping_mall',
  historical: 'point_of_interest',
  entertainment: 'amusement_park',
  religious: 'church',
  beaches: 'natural_feature',
  adventure: 'tourist_attraction',
}

function buildDemoPlaces(location, interests = [], maxResults = 20) {
  const base = [
    { name: 'City Heritage Museum', category: 'museum', offset: [0.008, 0.003], rating: 4.6 },
    { name: 'Old Town Food Street', category: 'food', offset: [-0.006, 0.002], rating: 4.5 },
    { name: 'Central Riverside Park', category: 'nature', offset: [0.004, -0.007], rating: 4.4 },
    { name: 'Local Arts & Crafts Hub', category: 'shopping', offset: [-0.004, -0.006], rating: 4.3 },
    { name: 'Sunset Skyline Point', category: 'attraction', offset: [0.01, -0.001], rating: 4.7 },
    { name: 'Culture & History Walk', category: 'historical', offset: [-0.01, 0.006], rating: 4.4 },
    { name: 'Family Entertainment Plaza', category: 'entertainment', offset: [0.002, 0.009], rating: 4.2 },
    { name: 'Sacred Landmark Temple', category: 'religious', offset: [-0.009, -0.003], rating: 4.5 },
  ]

  const interestMatch = new Set(interests)
  const ranked = base
    .map((item, index) => ({
      placeId: `demo-place-${index + 1}`,
      name: item.name,
      address: `Near city center`,
      rating: item.rating,
      userRatingsTotal: 120 + index * 18,
      coordinates: {
        lat: location.lat + item.offset[0],
        lng: location.lng + item.offset[1],
      },
      category: item.category,
      photos: [],
      openingHours: [],
      types: [item.category],
      website: '',
      phone: '',
      priceLevel: 2,
      _score: interestMatch.has(item.category) ? 1 : 0,
    }))
    .sort((a, b) => b._score - a._score)
    .slice(0, maxResults)
    .map(({ _score, ...place }) => place)

  return ranked
}

export class PlacesService {
  static mapInterestsToTypes(interests = []) {
    const mapped = interests
      .map((interest) => INTEREST_TO_TYPES[interest] || 'tourist_attraction')
      .filter(Boolean)
    return [...new Set(mapped.length ? mapped : ['tourist_attraction'])]
  }

  static async searchNearby(location, interests = [], radius = 5000, maxResults = 20) {
    if (!Number.isFinite(location?.lat) || !Number.isFinite(location?.lng)) {
      throw new Error('Valid location coordinates are required')
    }

    if (!GOOGLE_MAPS_CONFIG.isValid()) {
      logger.warn('Google Maps key missing. Using demo place data.')
      return buildDemoPlaces(location, interests, maxResults)
    }

    const types = this.mapInterestsToTypes(interests)
    logger.info(
      `Places searchNearby location=${location.lat},${location.lng} types=${types.join(',')} radius=${radius}`
    )

    try {
      const responses = await Promise.all(
        types.map(async (type) => {
          const response = await axios.get(`${PLACES_API_BASE}/nearbysearch/json`, {
            params: {
              location: `${location.lat},${location.lng}`,
              radius,
              type,
              key: GOOGLE_MAPS_CONFIG.apiKey,
              language: GOOGLE_MAPS_CONFIG.defaultParams.language,
            },
            timeout: GOOGLE_MAPS_CONFIG.timeout,
          })

          const status = response.data?.status
          if (status === 'OK') return response.data.results
          if (status === 'ZERO_RESULTS') return []
          if (status === 'OVER_QUERY_LIMIT') {
            throw new Error('OVER_QUERY_LIMIT: Google Places API quota exceeded')
          }

          throw new Error(`Places API error: ${status || 'UNKNOWN_ERROR'}`)
        })
      )

      const mergedById = new Map()
      responses.flat().forEach((place) => {
        if (!mergedById.has(place.place_id)) {
          mergedById.set(place.place_id, place)
        }
      })

      return Array.from(mergedById.values())
        .slice(0, maxResults)
        .map((place) => this._formatPlace(place))
    } catch (error) {
      const message = error.response?.data?.error_message || error.message
      if (message.includes('ZERO_RESULTS')) {
        return []
      }
      logger.error('Places searchNearby error:', message)
      throw new Error(`Failed to fetch places: ${message}`)
    }
  }

  static async getPlaceDetails(placeId) {
    if (!GOOGLE_MAPS_CONFIG.isValid()) {
      return {
        placeId,
        name: 'Demo Place',
        address: 'City center',
        rating: 4.5,
        userRatingsTotal: 150,
        coordinates: { lat: 40.7128, lng: -74.006 },
        category: 'attraction',
        photos: [],
        openingHours: [],
        types: ['attraction'],
        website: '',
        phone: '',
        priceLevel: 2,
      }
    }

    const response = await axios.get(`${PLACES_API_BASE}/details/json`, {
      params: {
        place_id: placeId,
        fields:
          'place_id,name,formatted_address,vicinity,rating,user_ratings_total,geometry,photos,opening_hours,website,formatted_phone_number,price_level,types',
        key: GOOGLE_MAPS_CONFIG.apiKey,
        language: GOOGLE_MAPS_CONFIG.defaultParams.language,
      },
      timeout: GOOGLE_MAPS_CONFIG.timeout,
    })

    if (response.data.status !== 'OK') {
      if (response.data.status === 'ZERO_RESULTS') {
        throw new Error('Place not found')
      }
      if (response.data.status === 'OVER_QUERY_LIMIT') {
        throw new Error('OVER_QUERY_LIMIT: Google Places API quota exceeded')
      }
      throw new Error(`Place details API error: ${response.data.status}`)
    }

    return this._formatPlace(response.data.result)
  }

  static async textSearch(query, location = null, radius = 5000) {
    if (!GOOGLE_MAPS_CONFIG.isValid()) {
      const fallbackLocation = location || { lat: 40.7128, lng: -74.006 }
      return buildDemoPlaces(fallbackLocation, [query.toLowerCase()], 10)
    }

    const params = {
      query,
      key: GOOGLE_MAPS_CONFIG.apiKey,
      language: GOOGLE_MAPS_CONFIG.defaultParams.language,
    }
    if (location) {
      params.location = `${location.lat},${location.lng}`
      params.radius = radius
    }

    const response = await axios.get(`${PLACES_API_BASE}/textsearch/json`, {
      params,
      timeout: GOOGLE_MAPS_CONFIG.timeout,
    })

    if (response.data.status === 'ZERO_RESULTS') {
      return []
    }
    if (response.data.status === 'OVER_QUERY_LIMIT') {
      throw new Error('OVER_QUERY_LIMIT: Google Places API quota exceeded')
    }
    if (response.data.status !== 'OK') {
      throw new Error(`Text search API error: ${response.data.status}`)
    }

    return response.data.results.map((place) => this._formatPlace(place))
  }

  static getPhotoUrl(photoReference, maxWidth = 800) {
    if (!photoReference) return null
    return `${PLACES_API_BASE}/photo?maxwidth=${maxWidth}&photoreference=${photoReference}&key=${GOOGLE_MAPS_CONFIG.apiKey}`
  }

  static _formatPlace(place) {
    return {
      placeId: place.place_id,
      name: place.name || 'Unnamed Place',
      address: place.vicinity || place.formatted_address || '',
      rating: place.rating || 0,
      userRatingsTotal: place.user_ratings_total || 0,
      coordinates: {
        lat: place.geometry?.location?.lat || 0,
        lng: place.geometry?.location?.lng || 0,
      },
      category: this._categorizePlace(place.types || []),
      photos:
        place.photos?.map((photo) => ({
          photoReference: photo.photo_reference,
          width: photo.width,
          height: photo.height,
          url: this.getPhotoUrl(photo.photo_reference, 800),
        })) || [],
      openingHours: place.opening_hours?.weekday_text || [],
      types: place.types || [],
      website: place.website || '',
      phone: place.formatted_phone_number || '',
      priceLevel: place.price_level || 0,
    }
  }

  static _categorizePlace(types = []) {
    if (types.includes('museum') || types.includes('art_gallery')) return 'museum'
    if (types.includes('restaurant') || types.includes('cafe') || types.includes('food')) return 'food'
    if (types.includes('park') || types.includes('natural_feature') || types.includes('zoo')) return 'nature'
    if (types.includes('shopping_mall') || types.includes('store')) return 'shopping'
    if (
      types.includes('church') ||
      types.includes('hindu_temple') ||
      types.includes('mosque') ||
      types.includes('synagogue')
    ) {
      return 'religious'
    }
    if (types.includes('amusement_park') || types.includes('movie_theater')) return 'entertainment'
    if (types.includes('point_of_interest') || types.includes('tourist_attraction')) return 'attraction'
    return 'attraction'
  }
}

export default PlacesService
