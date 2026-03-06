/**
 * Application constants
 * Centralized configuration and constant values
 */

// API Configuration
export const API_VERSION = 'v1';
export const API_PREFIX = `/api/${API_VERSION}`;

// JWT Configuration
export const JWT_EXPIRES_IN = '30d';
export const JWT_COOKIE_EXPIRES_IN = 30; // days

// Pagination Defaults
export const DEFAULT_PAGE = 1;
export const DEFAULT_LIMIT = 10;
export const MAX_LIMIT = 100;

// File Upload Configuration
export const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/jpg', 'image/webp'];
export const ALLOWED_FILE_TYPES = [...ALLOWED_IMAGE_TYPES, 'application/pdf'];

// Travel Configuration
export const MIN_TRIP_DAYS = 1;
export const MAX_TRIP_DAYS = 30;
export const DEFAULT_RADIUS = 10000; // 10km
export const MAX_POIS_PER_REQUEST = 50;

// POI Categories
export const POI_CATEGORIES = {
  MUSEUM: 'museum',
  FOOD: 'food',
  NATURE: 'nature',
  SHOPPING: 'shopping',
  RELIGIOUS: 'religious',
  ENTERTAINMENT: 'entertainment',
  ATTRACTION: 'attraction',
  HISTORICAL: 'historical'
};

// Travel Styles
export const TRAVEL_STYLES = {
  RELAXED: 'relaxed',
  MODERATE: 'moderate',
  INTENSIVE: 'intensive'
};

// User Interests
export const USER_INTERESTS = [
  'museums',
  'food',
  'nature',
  'shopping',
  'historical',
  'entertainment',
  'religious',
  'beaches',
  'adventure'
];

// Time Slots
export const TIME_SLOTS = {
  MORNING: 'morning',
  AFTERNOON: 'afternoon',
  EVENING: 'evening'
};

// HTTP Status Codes
export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  NO_CONTENT: 204,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  INTERNAL_SERVER_ERROR: 500,
  SERVICE_UNAVAILABLE: 503
};

// Error Messages
export const ERROR_MESSAGES = {
  USER_NOT_FOUND: 'User not found',
  INVALID_CREDENTIALS: 'Invalid credentials',
  UNAUTHORIZED: 'Not authorized',
  FORBIDDEN: 'Access denied',
  ITINERARY_NOT_FOUND: 'Itinerary not found',
  PLACE_NOT_FOUND: 'Place not found',
  VALIDATION_FAILED: 'Validation failed',
  SERVER_ERROR: 'Server error',
  DATABASE_ERROR: 'Database error',
  FILE_TOO_LARGE: 'File too large',
  INVALID_FILE_TYPE: 'Invalid file type'
};

// Success Messages
export const SUCCESS_MESSAGES = {
  USER_CREATED: 'User created successfully',
  USER_UPDATED: 'User updated successfully',
  USER_DELETED: 'User deleted successfully',
  ITINERARY_CREATED: 'Itinerary created successfully',
  ITINERARY_UPDATED: 'Itinerary updated successfully',
  ITINERARY_DELETED: 'Itinerary deleted successfully',
  LOGIN_SUCCESS: 'Login successful',
  LOGOUT_SUCCESS: 'Logout successful',
  PASSWORD_CHANGED: 'Password changed successfully'
};

// Cache Configuration
export const CACHE_TTL = {
  SHORT: 60, // 1 minute
  MEDIUM: 300, // 5 minutes
  LONG: 3600, // 1 hour
  VERY_LONG: 86400 // 24 hours
};

// Rate Limiting
export const RATE_LIMIT = {
  WINDOW_MS: 15 * 60 * 1000, // 15 minutes
  MAX_REQUESTS: 100
};

// Google Maps Configuration
export const GOOGLE_MAPS = {
  DEFAULT_ZOOM: 13,
  MAX_ZOOM: 21,
  MIN_ZOOM: 0,
  WALKING_SPEED: 5, // km/h
  DRIVING_SPEED: 40 // km/h (city average)
};

// Budget Estimates (per day, in USD)
export const BUDGET_ESTIMATES = {
  ACCOMMODATION_BUDGET: 100,
  ACCOMMODATION_MID_RANGE: 200,
  ACCOMMODATION_LUXURY: 400,
  FOOD_BUDGET: 30,
  FOOD_MID_RANGE: 60,
  FOOD_LUXURY: 120,
  TRANSPORTATION_DAILY: 30,
  ACTIVITIES_DAILY: 50
};

export default {
  API_VERSION,
  API_PREFIX,
  JWT_EXPIRES_IN,
  DEFAULT_PAGE,
  DEFAULT_LIMIT,
  MAX_LIMIT,
  POI_CATEGORIES,
  TRAVEL_STYLES,
  USER_INTERESTS,
  HTTP_STATUS,
  ERROR_MESSAGES,
  SUCCESS_MESSAGES,
  CACHE_TTL,
  GOOGLE_MAPS,
  BUDGET_ESTIMATES
};