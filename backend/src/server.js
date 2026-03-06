import 'dotenv/config'
import cors from 'cors'
import express from 'express'
import helmet from 'helmet'
import morgan from 'morgan'
import { connectDB } from './config/database.js'
import { GOOGLE_MAPS_CONFIG } from './config/googleMaps.js'
import authRoutes from './routes/auth.routes.js'
import itineraryRoutes from './routes/itinerary.routes.js'
import placesRoutes from './routes/places.routes.js'
import userRoutes from './routes/user.routes.js'
import errorHandler from './middleware/errorHandler.js'
import { logger } from './utils/logger.js'

const app = express()
const PORT = Number.parseInt(process.env.PORT || '5000', 10)

function validateRequiredEnv() {
  const required = ['MONGODB_URI', 'JWT_SECRET', 'CLIENT_URL']
  const missing = required.filter((key) => !process.env[key])

  if (missing.length > 0) {
    throw new Error(`Missing required environment variables: ${missing.join(', ')}`)
  }

  if (!GOOGLE_MAPS_CONFIG.isValid()) {
    const message =
      'Google Maps API key is missing or placeholder. Maps-dependent endpoints will fail until GOOGLE_MAPS_API_KEY is set.'

    if ((process.env.NODE_ENV || 'development') === 'production') {
      throw new Error(message)
    }

    logger.warn(message)
  }
}

app.use((req, res, next) => {
  req.requestId = `req_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`
  res.setHeader('X-Request-ID', req.requestId)
  next()
})

app.use(
  helmet({
    contentSecurityPolicy: false,
  })
)

app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    credentials: true,
  })
)

app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ extended: true, limit: '10mb' }))

if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'))
}

app.get('/health', (req, res) => {
  res.json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development',
    googleMapsConfigured: GOOGLE_MAPS_CONFIG.isValid(),
  })
})

app.use('/api/v1/auth', authRoutes)
app.use('/api/v1/users', userRoutes)
app.use('/api/v1/itineraries', itineraryRoutes)
app.use('/api/v1/places', placesRoutes)

app.use((req, res) => {
  logger.warn(`${req.requestId} | Route not found ${req.method} ${req.path}`)
  res.status(404).json({
    success: false,
    message: 'Route not found',
    requestId: req.requestId,
  })
})

app.use(errorHandler)

async function startServer() {
  try {
    validateRequiredEnv()
    await connectDB()

    app.listen(PORT, () => {
      logger.info(`TravelMate API running on http://localhost:${PORT}/api/v1`)
      logger.info(`Environment: ${process.env.NODE_ENV || 'development'}`)
    })
  } catch (error) {
    logger.error('Failed to start server:', error.message)
    process.exit(1)
  }
}

startServer()

export default app
