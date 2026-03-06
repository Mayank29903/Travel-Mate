import 'dotenv/config'

export const GOOGLE_MAPS_CONFIG = {
  apiKey: process.env.GOOGLE_MAPS_API_KEY || '',
  apiBaseUrls: {
    places: 'https://maps.googleapis.com/maps/api/place',
    directions: 'https://maps.googleapis.com/maps/api/directions',
    distanceMatrix: 'https://maps.googleapis.com/maps/api/distancematrix',
    geocoding: 'https://maps.googleapis.com/maps/api/geocode',
    elevation: 'https://maps.googleapis.com/maps/api/elevation',
  },
  defaultParams: {
    language: 'en',
    region: 'US',
    units: 'metric',
  },
  timeout: 10000,
  maxRetries: 2,
  isValid() {
    return Boolean(this.apiKey && this.apiKey !== 'YOUR_GOOGLE_MAPS_API_KEY_HERE')
  },
  validateOrThrow() {
    if (!this.isValid()) {
      throw new Error(
        'GOOGLE_MAPS_API_KEY is missing or invalid. Set a real key in backend/.env before starting the server.'
      )
    }
    return true
  },
}

export default GOOGLE_MAPS_CONFIG
