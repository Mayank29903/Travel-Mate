import express from 'express';
import { getProfile, updateProfile, getUserItineraries, getLikedItineraries, deleteAccount } from '../controllers/userController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// All routes are protected
router.use(protect);

router.get('/profile', getProfile);
router.put('/profile', updateProfile);
router.get('/itineraries', getUserItineraries);
router.get('/likes', getLikedItineraries);
router.delete('/account', deleteAccount);

export default router;