/**
 * Model Aggregator
 * Centralized export point for all Mongoose models
 * Ensures consistent model registration and avoids duplicate compilation
 */

import mongoose from 'mongoose';

// Import models
import User from './User.js';
import Itinerary from './Itinerary.js';

// Model registry to prevent duplicate model compilation
const models = {
  User,
  Itinerary
};

// Export models individually
export { 
  User,
  Itinerary 
};

// Export all models as a single object for convenience
export const Models = {
  User,
  Itinerary
};

// Utility: Get model by name (case-insensitive)
export const getModel = (modelName) => {
  const normalized = modelName.charAt(0).toUpperCase() + modelName.slice(1).toLowerCase();
  return models[normalized] || mongoose.model(modelName);
};

// Utility: Check if model exists
export const hasModel = (modelName) => {
  return !!models[modelName] || mongoose.models[modelName];
};

// Register all models with Mongoose (idempotent)
export const registerAllModels = () => {
  Object.entries(models).forEach(([name, model]) => {
    try {
      // Only register if not already registered
      if (!mongoose.models[name]) {
        mongoose.model(name, model.schema);
      }
    } catch (error) {
      // Model already registered - safe to ignore
      if (!error.message.includes('Cannot overwrite')) {
        throw error;
      }
    }
  });
};

// Default export for convenience
export default {
  User,
  Itinerary,
  Models,
  getModel,
  hasModel,
  registerAllModels
};

// Register models on module load (safe for hot-reload environments)
registerAllModels();