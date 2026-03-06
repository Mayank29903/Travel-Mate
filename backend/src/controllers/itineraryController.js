import { ItineraryService } from '../services/itineraryService.js'
import { PDFService } from '../services/pdfService.js'
import { logger } from '../utils/logger.js'

export const generateItinerary = async (req, res) => {
  try {
    const { destination, dates, interests, travelStyle, title, description, isPublic } = req.body

    if (!destination?.city) {
      return res.status(400).json({ success: false, message: 'Destination city is required' })
    }
    if (!dates?.startDate || !dates?.endDate) {
      return res.status(400).json({ success: false, message: 'Start and end dates are required' })
    }
    if (!Array.isArray(interests) || interests.length === 0) {
      return res.status(400).json({ success: false, message: 'At least one interest is required' })
    }

    const itinerary = await ItineraryService.generateItinerary(
      {
        destination,
        dates,
        interests,
        travelStyle: travelStyle || 'moderate',
        title,
        description,
        isPublic: Boolean(isPublic),
      },
      req.userId
    )

    return res.status(201).json({
      success: true,
      message: 'Itinerary generated successfully',
      itinerary,
    })
  } catch (error) {
    logger.error('Itinerary generation error:', error)
    return res.status(500).json({
      success: false,
      message: 'Failed to generate itinerary',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined,
    })
  }
}

export const createItinerary = async (req, res) => {
  try {
    const itinerary = await ItineraryService.createItinerary({ ...req.body, userId: req.userId })
    return res.status(201).json({
      success: true,
      message: 'Itinerary created successfully',
      data: itinerary,
    })
  } catch (error) {
    logger.error('Create itinerary error:', error)
    if (error.name === 'ValidationError') {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: Object.values(error.errors).map((entry) => entry.message),
      })
    }

    return res.status(500).json({
      success: false,
      message: 'Failed to create itinerary',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined,
    })
  }
}

export const getUserItineraries = async (req, res) => {
  try {
    const page = Number.parseInt(req.query.page || '1', 10)
    const limit = Number.parseInt(req.query.limit || '10', 10)
    const result = await ItineraryService.getUserItineraries(req.userId, { page, limit })
    return res.json({
      success: true,
      data: result.itineraries,
      pagination: result.pagination,
    })
  } catch (error) {
    logger.error('Get user itineraries error:', error)
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch itineraries',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined,
    })
  }
}

export const getItineraryById = async (req, res) => {
  try {
    const itinerary = await ItineraryService.getItineraryById(req.params.id, req.userId)
    return res.json({
      success: true,
      itinerary,
    })
  } catch (error) {
    logger.error('Get itinerary error:', error)
    if (error.message === 'Itinerary not found') {
      return res.status(404).json({ success: false, message: 'Itinerary not found' })
    }
    if (error.message === 'Access denied') {
      return res.status(403).json({ success: false, message: 'Access denied' })
    }

    return res.status(500).json({
      success: false,
      message: 'Failed to fetch itinerary',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined,
    })
  }
}

export const updateItinerary = async (req, res) => {
  try {
    const updateData = { ...req.body }
    delete updateData.userId
    delete updateData.createdAt

    const itinerary = await ItineraryService.updateItinerary(req.params.id, updateData, req.userId)
    return res.json({
      success: true,
      message: 'Itinerary updated successfully',
      itinerary,
    })
  } catch (error) {
    logger.error('Update itinerary error:', error)
    if (error.message === 'Itinerary not found') {
      return res.status(404).json({ success: false, message: 'Itinerary not found' })
    }
    if (error.message === 'Access denied') {
      return res.status(403).json({ success: false, message: 'Access denied' })
    }
    if (error.name === 'ValidationError') {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: Object.values(error.errors).map((entry) => entry.message),
      })
    }

    return res.status(500).json({
      success: false,
      message: 'Failed to update itinerary',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined,
    })
  }
}

export const deleteItinerary = async (req, res) => {
  try {
    await ItineraryService.deleteItinerary(req.params.id, req.userId)
    return res.json({
      success: true,
      message: 'Itinerary deleted successfully',
    })
  } catch (error) {
    logger.error('Delete itinerary error:', error)
    if (error.message === 'Itinerary not found') {
      return res.status(404).json({ success: false, message: 'Itinerary not found' })
    }
    if (error.message === 'Access denied') {
      return res.status(403).json({ success: false, message: 'Access denied' })
    }

    return res.status(500).json({
      success: false,
      message: 'Failed to delete itinerary',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined,
    })
  }
}

export const getPublicItineraries = async (req, res) => {
  try {
    const page = Number.parseInt(req.query.page || '1', 10)
    const limit = Number.parseInt(req.query.limit || '12', 10)
    const interests = req.query.interests ? req.query.interests.split(',') : undefined

    const result = await ItineraryService.getPublicItineraries({
      page,
      limit,
      city: req.query.city,
      interests,
    })

    return res.json({
      success: true,
      data: result.itineraries,
      pagination: result.pagination,
    })
  } catch (error) {
    logger.error('Get public itineraries error:', error)
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch public itineraries',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined,
    })
  }
}

export const searchItineraries = async (req, res) => {
  try {
    const query = req.query.q
    if (!query) {
      return res.status(400).json({ success: false, message: 'Search query is required' })
    }

    const result = await ItineraryService.searchItineraries(query, {
      page: Number.parseInt(req.query.page || '1', 10),
      limit: Number.parseInt(req.query.limit || '10', 10),
    })

    return res.json({
      success: true,
      data: result.itineraries,
      pagination: result.pagination,
    })
  } catch (error) {
    logger.error('Search itineraries error:', error)
    return res.status(500).json({
      success: false,
      message: 'Failed to search itineraries',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined,
    })
  }
}

export const exportItineraryPDF = async (req, res) => {
  try {
    const itinerary = await ItineraryService.getItineraryById(req.params.id, req.userId)
    const pdfBuffer = await PDFService.generateItineraryPDF(itinerary)

    res.setHeader('Content-Type', 'application/pdf')
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="${itinerary.title.replace(/\s+/g, '_')}.pdf"`
    )
    res.setHeader('Content-Length', pdfBuffer.length)
    return res.send(pdfBuffer)
  } catch (error) {
    logger.error('Export PDF error:', error)
    if (error.message === 'Itinerary not found') {
      return res.status(404).json({ success: false, message: 'Itinerary not found' })
    }
    if (error.message === 'Access denied') {
      return res.status(403).json({ success: false, message: 'Access denied' })
    }

    return res.status(500).json({
      success: false,
      message: 'Failed to export PDF',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined,
    })
  }
}

export const exportDayPDF = async (req, res) => {
  try {
    const itinerary = await ItineraryService.getItineraryById(req.params.id, req.userId)
    const dayNumber = Number.parseInt(req.params.dayNumber, 10)
    const day = itinerary.days.find((entry) => entry.dayNumber === dayNumber)

    if (!day) {
      return res.status(404).json({ success: false, message: 'Day not found' })
    }

    const pdfBuffer = await PDFService.generateDayPDF(day, {
      title: itinerary.title,
    })

    res.setHeader('Content-Type', 'application/pdf')
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="${itinerary.title.replace(/\s+/g, '_')}_Day${dayNumber}.pdf"`
    )
    res.setHeader('Content-Length', pdfBuffer.length)
    return res.send(pdfBuffer)
  } catch (error) {
    logger.error('Export day PDF error:', error)
    if (error.message === 'Itinerary not found') {
      return res.status(404).json({ success: false, message: 'Itinerary not found' })
    }
    if (error.message === 'Access denied') {
      return res.status(403).json({ success: false, message: 'Access denied' })
    }

    return res.status(500).json({
      success: false,
      message: 'Failed to export PDF',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined,
    })
  }
}

export const addPOIToDay = async (req, res) => {
  try {
    const itinerary = await ItineraryService.addPOIToDay(
      req.params.id,
      Number.parseInt(req.params.dayNumber, 10),
      req.body,
      req.userId
    )

    return res.json({
      success: true,
      message: 'POI added successfully',
      data: itinerary,
    })
  } catch (error) {
    logger.error('Add POI error:', error)
    if (error.message === 'Itinerary not found' || error.message === 'Day not found') {
      return res.status(404).json({ success: false, message: error.message })
    }
    if (error.message === 'Access denied') {
      return res.status(403).json({ success: false, message: 'Access denied' })
    }

    return res.status(500).json({
      success: false,
      message: 'Failed to add POI',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined,
    })
  }
}

export const removePOIFromDay = async (req, res) => {
  try {
    const itinerary = await ItineraryService.removePOIFromDay(
      req.params.id,
      Number.parseInt(req.params.dayNumber, 10),
      req.params.poiPlaceId,
      req.userId
    )

    return res.json({
      success: true,
      message: 'POI removed successfully',
      data: itinerary,
    })
  } catch (error) {
    logger.error('Remove POI error:', error)
    if (error.message === 'Itinerary not found' || error.message === 'Day not found') {
      return res.status(404).json({ success: false, message: error.message })
    }
    if (error.message === 'Access denied') {
      return res.status(403).json({ success: false, message: 'Access denied' })
    }

    return res.status(500).json({
      success: false,
      message: 'Failed to remove POI',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined,
    })
  }
}
