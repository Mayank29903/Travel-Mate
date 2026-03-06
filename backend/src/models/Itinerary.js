import mongoose from 'mongoose';
import { logger } from '../utils/logger.js';

const poiSchema = new mongoose.Schema({
  placeId: { 
    type: String, 
    required: true,
    index: true
  },
  name: { 
    type: String, 
    required: true,
    trim: true
  },
  address: {
    type: String,
    trim: true
  },
  rating: {
    type: Number,
    min: 0,
    max: 5,
    default: 0
  },
  userRatingsTotal: {
    type: Number,
    default: 0
  },
  photos: [{
    type: String
  }],
  category: {
    type: String,
    enum: ['museum', 'food', 'nature', 'shopping', 'religious', 'entertainment', 'attraction', 'historical'],
    required: true
  },
  timeSlot: { 
    type: String, 
    enum: ['morning', 'afternoon', 'evening'],
    required: true
  },
  coordinates: {
    lat: { 
      type: Number, 
      required: true,
      min: -90,
      max: 90
    },
    lng: { 
      type: Number, 
      required: true,
      min: -180,
      max: 180
    }
  },
  visitDuration: { 
    type: Number, 
    default: 60,
    min: 15 // minimum 15 minutes
  },
  openingHours: [{
    type: String
  }],
  website: {
    type: String
  },
  phone: {
    type: String
  },
  priceLevel: {
    type: Number,
    min: 0,
    max: 4
  },
  aiScore: {
    type: Number,
    default: 0
  }
}, {
  _id: false
});

const routeSchema = new mongoose.Schema({
  polyline: {
    type: String,
    required: true
  },
  distance: {
    type: String,
    required: true
  },
  duration: {
    type: String,
    required: true
  },
  bounds: {
    northeast: {
      lat: Number,
      lng: Number
    },
    southwest: {
      lat: Number,
      lng: Number
    }
  },
  legs: [{
    startAddress: String,
    endAddress: String,
    distance: String,
    duration: String,
    steps: [{
      htmlInstructions: String,
      distance: String,
      duration: String
    }]
  }]
}, {
  _id: false
});

const daySchema = new mongoose.Schema({
  date: { 
    type: Date, 
    required: true
  },
  dayNumber: {
    type: Number,
    required: true
  },
  pois: [poiSchema],
  route: routeSchema,
  totalDuration: {
    type: Number, // in minutes
    default: 0
  },
  totalDistance: {
    type: String,
    default: '0 km'
  },
  notes: {
    type: String,
    maxlength: 500
  }
}, {
  _id: false
});

const budgetSchema = new mongoose.Schema({
  accommodation: {
    type: Number,
    default: 0
  },
  food: {
    type: Number,
    default: 0
  },
  activities: {
    type: Number,
    default: 0
  },
  transportation: {
    type: Number,
    default: 0
  },
  shopping: {
    type: Number,
    default: 0
  },
  total: {
    type: Number,
    required: true
  },
  currency: {
    type: String,
    default: 'USD'
  }
}, {
  _id: false
});

const itinerarySchema = new mongoose.Schema({
  userId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true,
    index: true
  },
  title: { 
    type: String, 
    required: true,
    trim: true,
    maxlength: [100, 'Title cannot exceed 100 characters']
  },
  description: {
    type: String,
    maxlength: [500, 'Description cannot exceed 500 characters']
  },
  destination: {
    city: { 
      type: String, 
      required: true,
      trim: true
    },
    country: {
      type: String,
      trim: true
    },
    coordinates: {
      lat: {
        type: Number,
        required: true,
        min: -90,
        max: 90
      },
      lng: {
        type: Number,
        required: true,
        min: -180,
        max: 180
      }
    }
  },
  dates: {
    startDate: { 
      type: Date, 
      required: true
    },
    endDate: { 
      type: Date, 
      required: true
    },
    totalDays: {
      type: Number,
      required: true,
      min: 1,
      max: 30
    }
  },
  interests: [{
    type: String,
    enum: ['museums', 'food', 'nature', 'shopping', 'historical', 'entertainment', 'religious', 'beaches', 'adventure'],
    required: true
  }],
  travelStyle: {
    type: String,
    enum: ['relaxed', 'moderate', 'intensive'],
    default: 'moderate'
  },
  days: [daySchema],
  budget: budgetSchema,
  totalBudget: {
    type: Number
  },
  isPublic: { 
    type: Boolean, 
    default: false,
    index: true
  },
  likes: {
    type: Number,
    default: 0
  },
  views: {
    type: Number,
    default: 0
  },
  tags: [{
    type: String,
    lowercase: true,
    trim: true
  }],
  coverImage: {
    type: String
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Indexes for better query performance
itinerarySchema.index({ userId: 1, createdAt: -1 });
itinerarySchema.index({ isPublic: 1, createdAt: -1 });
itinerarySchema.index({ 'destination.city': 1 });
itinerarySchema.index({ 'dates.startDate': 1 });

// Update timestamp on save
itinerarySchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Calculate total budget before saving
itinerarySchema.pre('save', function(next) {
  if (this.budget) {
    this.totalBudget = this.budget.total;
  }
  next();
});

// Static method to find public itineraries
itinerarySchema.statics.findPublic = function(query = {}) {
  return this.find({ ...query, isPublic: true })
    .sort({ createdAt: -1 })
    .populate('userId', 'name avatar');
};

// Static method to find user's itineraries
itinerarySchema.statics.findByUser = function(userId) {
  return this.find({ userId })
    .sort({ createdAt: -1 });
};

// Method to increment views
itinerarySchema.methods.incrementViews = async function() {
  this.views += 1;
  await this.save();
  return this.views;
};

// Method to toggle like
itinerarySchema.methods.toggleLike = async function() {
  this.likes += 1;
  await this.save();
  return this.likes;
};

// Virtual for duration in days
itinerarySchema.virtual('duration').get(function() {
  const start = new Date(this.dates.startDate);
  const end = new Date(this.dates.endDate);
  const diffTime = Math.abs(end - start);
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
  return diffDays;
});

// Ensure virtuals are included in toJSON
itinerarySchema.set('toJSON', { virtuals: true });
itinerarySchema.set('toObject', { virtuals: true });

export default mongoose.model('Itinerary', itinerarySchema);