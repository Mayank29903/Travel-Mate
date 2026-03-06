import { ItineraryService } from '../services/itineraryService.js';
import { PDFService } from '../services/pdfService.js';
import { logger } from '../utils/logger.js';

/**
 * Itinerary Controller
 * Handles itinerary CRUD operations and generation
 */

/**
 * Generate new itinerary
 * @route POST /api/itineraries/generate
 * @access Private
 */
export const generateItinerary = async (req, res) => {
  try {
    const { destination, dates, interests, travelStyle, title, description, isPublic } = req.body;

    // Validate required fields
    if (!destination?.city) {
      return res.status(400).json({ 
        success: false, 
        message: 'Destination city is required' 
      });
    }

    if (!dates?.startDate || !dates?.endDate) {
      return res.status(400).json({ 
        success: false, 
        message: 'Start and end dates are required' 
      });
    }

    if (!interests || interests.length === 0) {
      return res.status(400).json({ 
        success: false, 
        message: 'At least one interest is required' 
      });
    }

    // Prepare itinerary data
    const itineraryData = {
      destination,
      dates,
      interests,
      travelStyle: travelStyle || 'moderate',
      title,
      description,
      isPublic: isPublic || false
    };

    // Generate itinerary
    logger.info(`Generating itinerary for user: ${req.userId}`);
    const itinerary = await ItineraryService.generateItinerary(itineraryData, req.userId);

    res.status(201).json({
      success: true,
      message: 'Itinerary generated successfully',
       itinerary
    });
  } catch (error) {
    logger.error('Itinerary generation error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to generate itinerary',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

/**
 * Create itinerary (save generated itinerary)
 * @route POST /api/itineraries
 * @access Private
 */
export const createItinerary = async (req, res) => {
  try {
    const itineraryData = {
      ...req.body,
      userId: req.userId
    };

    const itinerary = await ItineraryService.createItinerary(itineraryData);

    res.status(201).json({
      success: true,
      message: 'Itinerary created successfully',
      data: itinerary
    });
  } catch (error) {
    logger.error('Create itinerary error:', error);
    
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map(e => e.message);
      return res.status(400).json({ 
        success: false, 
        message: 'Validation failed',
        errors 
      });
    }

    res.status(500).json({ 
      success: false, 
      message: 'Failed to create itinerary',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

/**
 * Get all user itineraries
 * @route GET /api/itineraries
 * @access Private
 */
export const getUserItineraries = async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;

    const result = await ItineraryService.getUserItineraries(req.userId, {
      page: parseInt(page),
      limit: parseInt(limit)
    });

    res.json({
      success: true,
      data: result.itineraries,
      pagination: result.pagination
    });
  } catch (error) {
    logger.error('Get user itineraries error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to fetch itineraries',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

/**
 * Get itinerary by ID
 * @route GET /api/itineraries/:id
 * @access Private/Public (if public)
 */
export const getItineraryById = async (req, res) => {
  try {
    const { id } = req.params;

    const itinerary = await ItineraryService.getItineraryById(id, req.userId);

    res.json({
      success: true,
       itinerary
    });
  } catch (error) {
    logger.error('Get itinerary error:', error);
    
    if (error.message === 'Itinerary not found') {
      return res.status(404).json({ 
        success: false, 
        message: 'Itinerary not found' 
      });
    }

    if (error.message === 'Access denied') {
      return res.status(403).json({ 
        success: false, 
        message: 'Access denied' 
      });
    }

    res.status(500).json({ 
      success: false, 
      message: 'Failed to fetch itinerary',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

/**
 * Update itinerary
 * @route PUT /api/itineraries/:id
 * @access Private
 */
export const updateItinerary = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    // Remove protected fields
    delete updateData.userId;
    delete updateData.createdAt;

    const itinerary = await ItineraryService.updateItinerary(id, updateData, req.userId);

    res.json({
      success: true,
      message: 'Itinerary updated successfully',
       itinerary
    });
  } catch (error) {
    logger.error('Update itinerary error:', error);
    
    if (error.message === 'Itinerary not found') {
      return res.status(404).json({ 
        success: false, 
        message: 'Itinerary not found' 
      });
    }

    if (error.message === 'Access denied') {
      return res.status(403).json({ 
        success: false, 
        message: 'Access denied' 
      });
    }

    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map(e => e.message);
      return res.status(400).json({ 
        success: false, 
        message: 'Validation failed',
        errors 
      });
    }

    res.status(500).json({ 
      success: false, 
      message: 'Failed to update itinerary',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

/**
 * Delete itinerary
 * @route DELETE /api/itineraries/:id
 * @access Private
 */
export const deleteItinerary = async (req, res) => {
  try {
    const { id } = req.params;

    await ItineraryService.deleteItinerary(id, req.userId);

    res.json({
      success: true,
      message: 'Itinerary deleted successfully'
    });
  } catch (error) {
    logger.error('Delete itinerary error:', error);
    
    if (error.message === 'Itinerary not found') {
      return res.status(404).json({ 
        success: false, 
        message: 'Itinerary not found' 
      });
    }

    if (error.message === 'Access denied') {
      return res.status(403).json({ 
        success: false, 
        message: 'Access denied' 
      });
    }

    res.status(500).json({ 
      success: false, 
      message: 'Failed to delete itinerary',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

/**
 * Get public itineraries
 * @route GET /api/itineraries/public
 * @access Public
 */
export const getPublicItineraries = async (req, res) => {
  try {
    const { page = 1, limit = 12, city, interests } = req.query;

    const result = await ItineraryService.getPublicItineraries({
      page: parseInt(page),
      limit: parseInt(limit),
      city,
      interests: interests ? interests.split(',') : undefined
    });

    res.json({
      success: true,
      data: result.itineraries,
      pagination: result.pagination
    });
  } catch (error) {
    logger.error('Get public itineraries error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to fetch public itineraries',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

/**
 * Search itineraries
 * @route GET /api/itineraries/search
 * @access Public
 */
export const searchItineraries = async (req, res) => {
  try {
    const { q, page = 1, limit = 10 } = req.query;

    if (!q) {
      return res.status(400).json({ 
        success: false, 
        message: 'Search query is required' 
      });
    }

    const result = await ItineraryService.searchItineraries(q, {
      page: parseInt(page),
      limit: parseInt(limit)
    });

    res.json({
      success: true,
      data: result.itineraries,
      pagination: result.pagination
    });
  } catch (error) {
    logger.error('Search itineraries error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to search itineraries',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

/**
 * Export itinerary as PDF
 * @route GET /api/itineraries/:id/export
 * @access Private
 */
export const exportItineraryPDF = async (req, res) => {
  try {
    const { id } = req.params;

    // Fetch itinerary
    const itinerary = await ItineraryService.getItineraryById(id, req.userId);

    // Generate PDF
    const pdfBuffer = await PDFService.generateItineraryPDF(itinerary);

    // Set response headers
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${itinerary.title.replace(/\s+/g, '_')}.pdf"`);
    res.setHeader('Content-Length', pdfBuffer.length);

    res.send(pdfBuffer);
  } catch (error) {
    logger.error('Export PDF error:', error);
    
    if (error.message === 'Itinerary not found') {
      return res.status(404).json({ 
        success: false, 
        message: 'Itinerary not found' 
      });
    }

    if (error.message === 'Access denied') {
      return res.status(403).json({ 
        success: false, 
        message: 'Access denied' 
      });
    }

    res.status(500).json({ 
      success: false, 
      message: 'Failed to export PDF',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

/**
 * Export single day as PDF
 * @route GET /api/itineraries/:id/day/:dayNumber/export
 * @access Private
 */
export const exportDayPDF = async (req, res) => {
  try {
    const { id, dayNumber } = req.params;

    // Fetch itinerary
    const itinerary = await ItineraryService.getItineraryById(id, req.userId);

    // Find the day
    const day = itinerary.days.find(d => d.dayNumber === parseInt(dayNumber));
    if (!day) {
      return res.status(404).json({ 
        success: false, 
        message: 'Day not found' 
      });
    }

    // Generate PDF
    const pdfBuffer = await PDFService.generateDayPDF(day, {
      title: itinerary.title
    });

    // Set response headers
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${itinerary.title.replace(/\s+/g, '_')}_Day${dayNumber}.pdf"`);
    res.setHeader('Content-Length', pdfBuffer.length);

    res.send(pdfBuffer);
  } catch (error) {
    logger.error('Export day PDF error:', error);
    
    if (error.message === 'Itinerary not found') {
      return res.status(404).json({ 
        success: false, 
        message: 'Itinerary not found' 
      });
    }

    if (error.message === 'Access denied') {
      return res.status(403).json({ 
        success: false, 
        message: 'Access denied' 
      });
    }

    res.status(500).json({ 
      success: false, 
      message: 'Failed to export PDF',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

/**
 * Add POI to day
 * @route POST /api/itineraries/:id/day/:dayNumber/poi
 * @access Private
 */
export const addPOIToDay = async (req, res) => {
  try {
    const { id, dayNumber } = req.params;
    const poi = req.body;

    const itinerary = await ItineraryService.addPOIToDay(
      id,
      parseInt(dayNumber),
      poi,
      req.userId
    );

    res.json({
      success: true,
      message: 'POI added successfully',
      data: itinerary
    });
  } catch (error) {
    logger.error('Add POI error:', error);
    
    if (error.message === 'Itinerary not found') {
      return res.status(404).json({ 
        success: false, 
        message: 'Itinerary not found' 
      });
    }

    if (error.message === 'Access denied') {
      return res.status(403).json({ 
        success: false, 
        message: 'Access denied' 
      });
    }

    if (error.message === 'Day not found') {
      return res.status(404).json({ 
        success: false, 
        message: 'Day not found' 
      });
    }

    res.status(500).json({ 
      success: false, 
      message: 'Failed to add POI',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

/**
 * Remove POI from day
 * @route DELETE /api/itineraries/:id/day/:dayNumber/poi/:poiPlaceId
 * @access Private
 */
export const removePOIFromDay = async (req, res) => {
  try {
    const { id, dayNumber, poiPlaceId } = req.params;

    const itinerary = await ItineraryService.removePOIFromDay(
      id,
      parseInt(dayNumber),
      poiPlaceId,
      req.userId
    );

    res.json({
      success: true,
      message: 'POI removed successfully',
      data: itinerary
    });
  } catch (error) {
    logger.error('Remove POI error:', error);
    
    if (error.message === 'Itinerary not found') {
      return res.status(404).json({ 
        success: false, 
        message: 'Itinerary not found' 
      });
    }

    if (error.message === 'Access denied') {
      return res.status(403).json({ 
        success: false, 
        message: 'Access denied' 
      });
    }

    if (error.message === 'Day not found') {
      return res.status(404).json({ 
        success: false, 
        message: 'Day not found' 
      });
    }

    res.status(500).json({ 
      success: false, 
      message: 'Failed to remove POI',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};