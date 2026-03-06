import { AIRankingService } from '../services/aiRankingService.js'
import { GeocodingService } from '../services/googleMaps/geocodingService.js'
import { PlacesService } from '../services/googleMaps/placesService.js'
import { logger } from '../utils/logger.js'

function parseLocation(location) {
  if (!location) return null
  if (location.includes(',')) {
    const [lat, lng] = location.split(',').map(Number)
    return { lat, lng }
  }
  return null
}

export const searchPlaces = async (req, res) => {
  try {
    const { location, interests, radius = 5000, maxResults = 20 } = req.query

    if (!location) {
      return res.status(400).json({
        success: false,
        message: 'location query parameter is required',
      })
    }

    let coordinates = parseLocation(location)
    if (!coordinates) {
      const geocoded = await GeocodingService.geocodeAddress(location)
      coordinates = { lat: geocoded.lat, lng: geocoded.lng }
    }

    const interestsArray = interests ? interests.split(',').map((item) => item.trim()) : []
    const pois = await PlacesService.searchNearby(
      coordinates,
      interestsArray,
      Number.parseInt(radius, 10),
      Number.parseInt(maxResults, 10)
    )

    return res.json({
      success: true,
      pois,
      count: pois.length,
    })
  } catch (error) {
    logger.error('Search places error:', error)
    return res.status(500).json({
      success: false,
      message: 'Failed to search places',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined,
    })
  }
}

export const getPlaceDetails = async (req, res) => {
  try {
    const { placeId } = req.params
    const place = await PlacesService.getPlaceDetails(placeId)
    return res.json({
      success: true,
      place,
    })
  } catch (error) {
    logger.error('Get place details error:', error)
    if (error.message.includes('not found')) {
      return res.status(404).json({
        success: false,
        message: 'Place not found',
      })
    }

    return res.status(500).json({
      success: false,
      message: 'Failed to fetch place details',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined,
    })
  }
}

export const rankPlaces = async (req, res) => {
  try {
    const { pois, preferences, origin } = req.body
    if (!Array.isArray(pois)) {
      return res.status(400).json({
        success: false,
        message: 'POIs array is required',
      })
    }

    const scoredPOIs = pois
      .map((poi) => ({
        ...poi,
        aiScore: AIRankingService.calculatePOIScore(poi, preferences || {}, origin),
      }))
      .sort((a, b) => b.aiScore - a.aiScore)

    return res.json({
      success: true,
      scoredPOIs,
      count: scoredPOIs.length,
    })
  } catch (error) {
    logger.error('Rank places error:', error)
    return res.status(500).json({
      success: false,
      message: 'Failed to rank places',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined,
    })
  }
}

export const textSearch = async (req, res) => {
  try {
    const { query, location, radius = 5000 } = req.query
    if (!query) {
      return res.status(400).json({
        success: false,
        message: 'Search query is required',
      })
    }

    let locationCoords = null
    if (location) {
      locationCoords = parseLocation(location)
      if (!locationCoords) {
        const geocoded = await GeocodingService.geocodeAddress(location)
        locationCoords = { lat: geocoded.lat, lng: geocoded.lng }
      }
    }

    const pois = await PlacesService.textSearch(query, locationCoords, Number.parseInt(radius, 10))
    return res.json({
      success: true,
      pois,
      count: pois.length,
    })
  } catch (error) {
    logger.error('Text search error:', error)
    return res.status(500).json({
      success: false,
      message: 'Failed to perform text search',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined,
    })
  }
}

export const filterPlaces = async (req, res) => {
  try {
    const { pois, criteria } = req.body
    if (!Array.isArray(pois)) {
      return res.status(400).json({
        success: false,
        message: 'POIs array is required',
      })
    }

    const filtered = AIRankingService.filterAndRankPOIs(pois, criteria)
    return res.json({
      success: true,
      filtered,
      count: filtered.length,
    })
  } catch (error) {
    logger.error('Filter places error:', error)
    return res.status(500).json({
      success: false,
      message: 'Failed to filter places',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined,
    })
  }
}
