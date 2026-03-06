/**
 * Custom validators
 * Additional validation functions beyond express-validator
 */

/**
 * Validate date range
 * @param {Date|String} startDate - Start date
 * @param {Date|String} endDate - End date
 * @returns {Object} { valid: boolean, message: string }
 */
export const validateDateRange = (startDate, endDate) => {
  const start = new Date(startDate);
  const end = new Date(endDate);
  
  if (isNaN(start.getTime()) || isNaN(end.getTime())) {
    return { valid: false, message: 'Invalid date format' };
  }
  
  if (start > end) {
    return { valid: false, message: 'Start date must be before end date' };
  }
  
  const diffDays = Math.ceil((end - start) / (1000 * 60 * 60 * 24)) + 1;
  
  if (diffDays < 1) {
    return { valid: false, message: 'Trip must be at least 1 day' };
  }
  
  if (diffDays > 30) {
    return { valid: false, message: 'Trip cannot exceed 30 days' };
  }
  
  return { valid: true, message: 'Date range is valid' };
};

/**
 * Validate coordinates
 * @param {Number} lat - Latitude
 * @param {Number} lng - Longitude
 * @returns {Object} { valid: boolean, message: string }
 */
export const validateCoordinates = (lat, lng) => {
  if (typeof lat !== 'number' || typeof lng !== 'number') {
    return { valid: false, message: 'Coordinates must be numbers' };
  }
  
  if (lat < -90 || lat > 90) {
    return { valid: false, message: 'Latitude must be between -90 and 90' };
  }
  
  if (lng < -180 || lng > 180) {
    return { valid: false, message: 'Longitude must be between -180 and 180' };
  }
  
  return { valid: true, message: 'Coordinates are valid' };
};

/**
 * Validate interests array
 * @param {Array} interests - Array of interests
 * @returns {Object} { valid: boolean, message: string }
 */
export const validateInterests = (interests) => {
  const validInterests = [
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
  
  if (!Array.isArray(interests) || interests.length === 0) {
    return { valid: false, message: 'At least one interest is required' };
  }
  
  if (interests.length > 5) {
    return { valid: false, message: 'Maximum 5 interests allowed' };
  }
  
  const invalidInterests = interests.filter(interest => !validInterests.includes(interest));
  
  if (invalidInterests.length > 0) {
    return { 
      valid: false, 
      message: `Invalid interests: ${invalidInterests.join(', ')}` 
    };
  }
  
  return { valid: true, message: 'Interests are valid' };
};

/**
 * Validate travel style
 * @param {String} travelStyle - Travel style
 * @returns {Object} { valid: boolean, message: string }
 */
export const validateTravelStyle = (travelStyle) => {
  const validStyles = ['relaxed', 'moderate', 'intensive'];
  
  if (!travelStyle) {
    return { valid: true, message: 'Using default travel style' };
  }
  
  if (!validStyles.includes(travelStyle)) {
    return { 
      valid: false, 
      message: `Invalid travel style. Must be one of: ${validStyles.join(', ')}` 
    };
  }
  
  return { valid: true, message: 'Travel style is valid' };
};

/**
 * Validate itinerary title
 * @param {String} title - Itinerary title
 * @returns {Object} { valid: boolean, message: string }
 */
export const validateTitle = (title) => {
  if (!title || title.trim().length === 0) {
    return { valid: false, message: 'Title is required' };
  }
  
  if (title.length < 3) {
    return { valid: false, message: 'Title must be at least 3 characters' };
  }
  
  if (title.length > 100) {
    return { valid: false, message: 'Title cannot exceed 100 characters' };
  }
  
  return { valid: true, message: 'Title is valid' };
};

/**
 * Validate POI object
 * @param {Object} poi - POI object
 * @returns {Object} { valid: boolean, message: string }
 */
export const validatePOI = (poi) => {
  if (!poi) {
    return { valid: false, message: 'POI object is required' };
  }
  
  if (!poi.placeId) {
    return { valid: false, message: 'POI placeId is required' };
  }
  
  if (!poi.name) {
    return { valid: false, message: 'POI name is required' };
  }
  
  if (!poi.coordinates || !poi.coordinates.lat || !poi.coordinates.lng) {
    return { valid: false, message: 'POI coordinates are required' };
  }
  
  return { valid: true, message: 'POI is valid' };
};

/**
 * Validate email format
 * @param {String} email - Email address
 * @returns {Object} { valid: boolean, message: string }
 */
export const validateEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  
  if (!email) {
    return { valid: false, message: 'Email is required' };
  }
  
  if (!emailRegex.test(email)) {
    return { valid: false, message: 'Invalid email format' };
  }
  
  return { valid: true, message: 'Email is valid' };
};

/**
 * Validate password strength
 * @param {String} password - Password string
 * @returns {Object} { valid: boolean, message: string }
 */
export const validatePassword = (password) => {
  if (!password) {
    return { valid: false, message: 'Password is required' };
  }
  
  if (password.length < 6) {
    return { valid: false, message: 'Password must be at least 6 characters' };
  }
  
  return { valid: true, message: 'Password is valid' };
};

export default {
  validateDateRange,
  validateCoordinates,
  validateInterests,
  validateTravelStyle,
  validateTitle,
  validatePOI,
  validateEmail,
  validatePassword
};