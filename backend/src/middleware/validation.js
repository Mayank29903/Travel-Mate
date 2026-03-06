import { body, validationResult, param, query } from 'express-validator';
import { logger } from '../utils/logger.js';

// Validation error handler middleware
export const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  
  if (!errors.isEmpty()) {
    logger.warn('Validation errors:', errors.array());
    return res.status(400).json({ 
      success: false, 
      message: 'Validation failed',
      errors: errors.array()
    });
  }
  
  next();
};

// User registration validation
export const validateRegister = [
  body('name')
    .trim()
    .notEmpty().withMessage('Name is required')
    .isLength({ min: 2, max: 50 }).withMessage('Name must be 2-50 characters'),
  
  body('email')
    .trim()
    .notEmpty().withMessage('Email is required')
    .isEmail().withMessage('Invalid email format')
    .normalizeEmail(),
  
  body('password')
    .notEmpty().withMessage('Password is required')
    .isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  
  handleValidationErrors
];

// User login validation
export const validateLogin = [
  body('email')
    .trim()
    .notEmpty().withMessage('Email is required')
    .isEmail().withMessage('Invalid email format')
    .normalizeEmail(),
  
  body('password')
    .notEmpty().withMessage('Password is required'),
  
  handleValidationErrors
];

// Itinerary creation validation
export const validateItineraryCreate = [
  body('title')
    .trim()
    .notEmpty().withMessage('Title is required')
    .isLength({ min: 3, max: 100 }).withMessage('Title must be 3-100 characters'),
  
  body('destination.city')
    .trim()
    .notEmpty().withMessage('City is required'),
  
  body('destination.coordinates.lat')
    .isFloat({ min: -90, max: 90 }).withMessage('Invalid latitude'),
  
  body('destination.coordinates.lng')
    .isFloat({ min: -180, max: 180 }).withMessage('Invalid longitude'),
  
  body('dates.startDate')
    .isISO8601().withMessage('Invalid start date format'),
  
  body('dates.endDate')
    .isISO8601().withMessage('Invalid end date format'),
  
  body('interests')
    .isArray({ min: 1 }).withMessage('At least one interest is required'),
  
  body('interests.*')
    .isIn(['museums', 'food', 'nature', 'shopping', 'historical', 'entertainment', 'religious', 'beaches', 'adventure'])
    .withMessage('Invalid interest type'),
  
  handleValidationErrors
];

// Itinerary update validation
export const validateItineraryUpdate = [
  body('title')
    .optional()
    .trim()
    .isLength({ min: 3, max: 100 }).withMessage('Title must be 3-100 characters'),
  
  body('description')
    .optional()
    .trim()
    .isLength({ max: 500 }).withMessage('Description cannot exceed 500 characters'),
  
  body('isPublic')
    .optional()
    .isBoolean().withMessage('isPublic must be a boolean'),
  
  handleValidationErrors
];

// ID parameter validation
export const validateIdParam = [
  param('id')
    .isMongoId().withMessage('Invalid ID format'),
  
  handleValidationErrors
];

// Query validation for pagination
export const validatePagination = [
  query('page')
    .optional()
    .isInt({ min: 1 }).withMessage('Page must be a positive integer')
    .toInt(),
  
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100')
    .toInt(),
  
  query('sort')
    .optional()
    .isIn(['createdAt', '-createdAt', 'title', '-title'])
    .withMessage('Invalid sort field'),
  
  handleValidationErrors
];