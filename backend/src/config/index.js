import databaseConfig from './database.js'
import googleMapsConfig from './googleMaps.js'

export const APP_CONFIG = {
  env: process.env.NODE_ENV || 'development',
  port: Number.parseInt(process.env.PORT || '5000', 10),
  apiPrefix: '/api/v1',
  corsOrigin: process.env.CLIENT_URL || 'http://localhost:5173',
  jwtSecret: process.env.JWT_SECRET || '',
}

export { databaseConfig, googleMapsConfig }

export function validateGoogleMapsSetup() {
  return googleMapsConfig.validateOrThrow()
}

export default {
  app: APP_CONFIG,
  database: databaseConfig,
  googleMaps: googleMapsConfig,
  validateGoogleMapsSetup,
}
