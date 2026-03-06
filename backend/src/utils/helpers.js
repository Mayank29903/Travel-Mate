/**
 * Utility helper functions
 * Common utility functions used across the application
 */

/**
 * Format date to ISO string without milliseconds
 * @param {Date|String} date - Date object or string
 * @returns {String} Formatted ISO string
 */
export const formatDate = (date) => {
  if (!date) return null;
  
  const d = new Date(date);
  return d.toISOString().replace(/\.\d{3}Z$/, 'Z');
};

/**
 * Calculate number of days between two dates
 * @param {Date|String} startDate - Start date
 * @param {Date|String} endDate - End date
 * @returns {Number} Number of days
 */
export const getDaysBetween = (startDate, endDate) => {
  const start = new Date(startDate);
  const end = new Date(endDate);
  
  const diffTime = Math.abs(end - start);
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  
  return diffDays + 1; // Include both start and end dates
};

/**
 * Generate a random string of specified length
 * @param {Number} length - Length of random string
 * @returns {String} Random string
 */
export const generateRandomString = (length = 10) => {
  const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let result = '';
  
  for (let i = 0; i < length; i++) {
    result += characters.charAt(Math.floor(Math.random() * characters.length));
  }
  
  return result;
};

/**
 * Validate email format
 * @param {String} email - Email address
 * @returns {Boolean} True if valid
 */
export const isValidEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

/**
 * Sanitize user input to prevent XSS
 * @param {String} input - User input string
 * @returns {String} Sanitized string
 */
export const sanitizeInput = (input) => {
  if (typeof input !== 'string') return input;
  
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
};

/**
 * Paginate array of items
 * @param {Array} items - Array of items
 * @param {Number} page - Page number (1-indexed)
 * @param {Number} limit - Items per page
 * @returns {Object} Paginated result
 */
export const paginateArray = (items, page = 1, limit = 10) => {
  const startIndex = (page - 1) * limit;
  const endIndex = startIndex + limit;
  
  const paginatedItems = items.slice(startIndex, endIndex);
  
  return {
    items: paginatedItems,
    pagination: {
      page: parseInt(page),
      limit: parseInt(limit),
      total: items.length,
      pages: Math.ceil(items.length / limit)
    }
  };
};

/**
 * Deep clone an object
 * @param {Object} obj - Object to clone
 * @returns {Object} Cloned object
 */
export const deepClone = (obj) => {
  return JSON.parse(JSON.stringify(obj));
};

/**
 * Sleep/Pause execution for specified milliseconds
 * @param {Number} ms - Milliseconds to sleep
 * @returns {Promise} Promise that resolves after ms
 */
export const sleep = (ms) => {
  return new Promise(resolve => setTimeout(resolve, ms));
};

/**
 * Format currency
 * @param {Number} amount - Amount to format
 * @param {String} currency - Currency code (default: USD)
 * @returns {String} Formatted currency string
 */
export const formatCurrency = (amount, currency = 'USD') => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency
  }).format(amount);
};

/**
 * Calculate average of array of numbers
 * @param {Array} numbers - Array of numbers
 * @returns {Number} Average
 */
export const calculateAverage = (numbers) => {
  if (!numbers || numbers.length === 0) return 0;
  
  const sum = numbers.reduce((acc, num) => acc + num, 0);
  return sum / numbers.length;
};

/**
 * Shuffle array (Fisher-Yates algorithm)
 * @param {Array} array - Array to shuffle
 * @returns {Array} Shuffled array
 */
export const shuffleArray = (array) => {
  const shuffled = [...array];
  
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  
  return shuffled;
};

/**
 * Get current timestamp in milliseconds
 * @returns {Number} Timestamp
 */
export const getTimestamp = () => {
  return Date.now();
};

/**
 * Convert minutes to hours and minutes string
 * @param {Number} minutes - Total minutes
 * @returns {String} Formatted string (e.g., "2h 30m")
 */
export const minutesToHoursString = (minutes) => {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  
  if (hours > 0 && mins > 0) {
    return `${hours}h ${mins}m`;
  } else if (hours > 0) {
    return `${hours}h`;
  } else {
    return `${mins}m`;
  }
};

/**
 * Validate MongoDB ObjectId format
 * @param {String} id - ID to validate
 * @returns {Boolean} True if valid
 */
export const isValidObjectId = (id) => {
  if (!id) return false;
  
  // MongoDB ObjectId is 24 hex characters
  const objectIdRegex = /^[0-9a-fA-F]{24}$/;
  return objectIdRegex.test(id);
};

/**
 * Mask sensitive data for logging
 * @param {Object} data - Data object
 * @param {Array} fields - Fields to mask
 * @returns {Object} Masked data
 */
export const maskSensitiveData = (data, fields = ['password', 'token', 'secret']) => {
  if (!data || typeof data !== 'object') return data;
  
  const masked = { ...data };
  
  fields.forEach(field => {
    if (masked[field]) {
      masked[field] = '[REDACTED]';
    }
  });
  
  return masked;
};

export default {
  formatDate,
  getDaysBetween,
  generateRandomString,
  isValidEmail,
  sanitizeInput,
  paginateArray,
  deepClone,
  sleep,
  formatCurrency,
  calculateAverage,
  shuffleArray,
  getTimestamp,
  minutesToHoursString,
  isValidObjectId,
  maskSensitiveData
};