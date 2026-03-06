import express from 'express';
import { 
  generateItinerary, 
  createItinerary, 
  getUserItineraries, 
  getItineraryById, 
  updateItinerary, 
  deleteItinerary,
  getPublicItineraries,
  searchItineraries,
  exportItineraryPDF,
  exportDayPDF,
  addPOIToDay,
  removePOIFromDay
} from '../controllers/itineraryController.js';
import { protect } from '../middleware/auth.js';
import { validateItineraryCreate, validateItineraryUpdate, validateIdParam, validatePagination } from '../middleware/validation.js';

const router = express.Router();

// Public routes
router.get('/public', validatePagination, getPublicItineraries);
router.get('/search', searchItineraries);

// Protected routes
router.use(protect);

// Itinerary generation and creation
router.post('/generate', generateItinerary);
router.post('/', validateItineraryCreate, createItinerary);

// User itineraries
router.get('/', validatePagination, getUserItineraries);

// Single itinerary operations
router.get('/:id', validateIdParam, getItineraryById);
router.put('/:id', validateIdParam, validateItineraryUpdate, updateItinerary);
router.delete('/:id', validateIdParam, deleteItinerary);

// PDF export
router.get('/:id/export', validateIdParam, exportItineraryPDF);
router.get('/:id/day/:dayNumber/export', validateIdParam, exportDayPDF);

// POI management
router.post('/:id/day/:dayNumber/poi', validateIdParam, addPOIToDay);
router.delete('/:id/day/:dayNumber/poi/:poiPlaceId', validateIdParam, removePOIFromDay);

export default router;