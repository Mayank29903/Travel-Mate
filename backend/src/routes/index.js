/**
 * Route aggregator
 * Exports all route handlers for easy import in server.js
 */

import authRoutes from './auth.routes.js';
import userRoutes from './user.routes.js';
import itineraryRoutes from './itinerary.routes.js';
import placesRoutes from './places.routes.js';

export {
  authRoutes,
  userRoutes,
  itineraryRoutes,
  placesRoutes
};

// Default export for convenience
const routes = {
  auth: authRoutes,
  users: userRoutes,
  itineraries: itineraryRoutes,
  places: placesRoutes
};

export default routes;