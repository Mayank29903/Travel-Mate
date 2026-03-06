import axios from 'axios'
import { GOOGLE_MAPS_CONFIG } from '../../config/googleMaps.js'
import { logger } from '../../utils/logger.js'

const DIRECTIONS_API_URL = `${GOOGLE_MAPS_CONFIG.apiBaseUrls.directions}/json`

export class DirectionsService {
  static async optimizeRoute(pois, mode = 'walking') {
    if (!Array.isArray(pois) || pois.length < 2) {
      return null
    }

    if (!GOOGLE_MAPS_CONFIG.isValid()) {
      logger.warn('Google Maps key missing. Using fallback route calculation.')
      return this._fallbackRoute(pois)
    }

    try {
      const origin = `${pois[0].coordinates.lat},${pois[0].coordinates.lng}`
      const destination = `${pois[pois.length - 1].coordinates.lat},${pois[pois.length - 1].coordinates.lng}`
      const waypointPoints = pois.slice(1, -1).map((poi) => `${poi.coordinates.lat},${poi.coordinates.lng}`)

      const params = {
        origin,
        destination,
        mode,
        key: GOOGLE_MAPS_CONFIG.apiKey,
        language: GOOGLE_MAPS_CONFIG.defaultParams.language,
        units: GOOGLE_MAPS_CONFIG.defaultParams.units,
      }

      if (waypointPoints.length) {
        params.waypoints = `optimize:true|${waypointPoints.join('|')}`
      }

      const response = await axios.get(DIRECTIONS_API_URL, {
        params,
        timeout: GOOGLE_MAPS_CONFIG.timeout,
      })

      const status = response.data?.status
      if (status !== 'OK') {
        if (status === 'ZERO_RESULTS' || status === 'OVER_QUERY_LIMIT') {
          logger.warn(`Directions API status=${status}. Falling back to straight-line route.`)
          return this._fallbackRoute(pois)
        }
        throw new Error(`Directions API error: ${status}`)
      }

      const route = response.data.routes[0]
      const totalDistanceMeters = route.legs.reduce((sum, leg) => sum + (leg.distance?.value || 0), 0)
      const totalDurationSeconds = route.legs.reduce((sum, leg) => sum + (leg.duration?.value || 0), 0)

      return {
        polyline: route.overview_polyline?.points || '',
        distance: this._formatDistance(totalDistanceMeters),
        duration: this._formatDuration(totalDurationSeconds),
        bounds: route.bounds || null,
      }
    } catch (error) {
      logger.error('Directions optimizeRoute error:', error.message)
      return this._fallbackRoute(pois)
    }
  }

  static _fallbackRoute(pois) {
    let totalDistance = 0
    for (let index = 0; index < pois.length - 1; index += 1) {
      const current = pois[index].coordinates
      const next = pois[index + 1].coordinates
      totalDistance += this._haversineDistance(current.lat, current.lng, next.lat, next.lng)
    }

    const averageWalkingMetersPerSecond = 1.4
    const durationSeconds = totalDistance / averageWalkingMetersPerSecond

    return {
      polyline: '',
      distance: this._formatDistance(totalDistance),
      duration: this._formatDuration(durationSeconds),
      bounds: this.calculateBounds(pois.map((poi) => poi.coordinates)),
      isFallback: true,
    }
  }

  static _haversineDistance(lat1, lon1, lat2, lon2) {
    const earthRadiusMeters = 6371000
    const phi1 = (lat1 * Math.PI) / 180
    const phi2 = (lat2 * Math.PI) / 180
    const deltaPhi = ((lat2 - lat1) * Math.PI) / 180
    const deltaLambda = ((lon2 - lon1) * Math.PI) / 180

    const a =
      Math.sin(deltaPhi / 2) * Math.sin(deltaPhi / 2) +
      Math.cos(phi1) * Math.cos(phi2) * Math.sin(deltaLambda / 2) * Math.sin(deltaLambda / 2)
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
    return earthRadiusMeters * c
  }

  static _formatDistance(meters) {
    if (meters < 1000) {
      return `${Math.round(meters)} m`
    }
    return `${(meters / 1000).toFixed(1)} km`
  }

  static _formatDuration(seconds) {
    const totalMinutes = Math.round(seconds / 60)
    if (totalMinutes < 60) {
      return `${totalMinutes} min`
    }
    const hours = Math.floor(totalMinutes / 60)
    const minutes = totalMinutes % 60
    return minutes ? `${hours}h ${minutes}m` : `${hours}h`
  }

  static calculateBounds(coordinates) {
    if (!coordinates?.length) return null

    const latitudes = coordinates.map((item) => item.lat)
    const longitudes = coordinates.map((item) => item.lng)

    return {
      northeast: {
        lat: Math.max(...latitudes),
        lng: Math.max(...longitudes),
      },
      southwest: {
        lat: Math.min(...latitudes),
        lng: Math.min(...longitudes),
      },
    }
  }
}

export default DirectionsService
