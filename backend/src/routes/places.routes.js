import express from 'express';
import { 
  searchPlaces, 
  getPlaceDetails, 
  rankPlaces, 
  textSearch,
  filterPlaces 
} from '../controllers/placesController.js';

const router = express.Router();

// Public routes - no authentication required
router.get('/search', searchPlaces);
router.get('/:placeId', getPlaceDetails);
router.post('/rank', rankPlaces);
router.get('/text-search', textSearch);
router.post('/filter', filterPlaces);

export default router;