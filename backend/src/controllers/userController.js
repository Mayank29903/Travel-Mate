import Itinerary from '../models/Itinerary.js'
import User from '../models/User.js'
import { logger } from '../utils/logger.js'

export const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.userId).select('-password')
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      })
    }

    return res.json({
      success: true,
      user,
    })
  } catch (error) {
    logger.error('Get profile error:', error)
    return res.status(500).json({
      success: false,
      message: 'Server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined,
    })
  }
}

export const updateProfile = async (req, res) => {
  try {
    const { name, avatar, preferences } = req.body
    const user = await User.findById(req.userId)

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      })
    }

    if (name !== undefined) user.name = name
    if (avatar !== undefined) user.avatar = avatar
    if (preferences !== undefined) user.preferences = { ...user.preferences, ...preferences }

    await user.save()

    return res.json({
      success: true,
      message: 'Profile updated successfully',
      user,
    })
  } catch (error) {
    logger.error('Update profile error:', error)
    if (error.name === 'ValidationError') {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: Object.values(error.errors).map((entry) => entry.message),
      })
    }

    return res.status(500).json({
      success: false,
      message: 'Server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined,
    })
  }
}

export const getUserItineraries = async (req, res) => {
  try {
    const page = Number.parseInt(req.query.page || '1', 10)
    const limit = Number.parseInt(req.query.limit || '10', 10)

    const itineraries = await Itinerary.findByUser(req.userId)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)

    const total = await Itinerary.countDocuments({ userId: req.userId })

    return res.json({
      success: true,
      data: itineraries,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    })
  } catch (error) {
    logger.error('Get user itineraries error:', error)
    return res.status(500).json({
      success: false,
      message: 'Server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined,
    })
  }
}

export const getLikedItineraries = async (req, res) => {
  try {
    return res.json({
      success: true,
      data: [],
      message: 'Liked itineraries feature coming soon',
    })
  } catch (error) {
    logger.error('Get liked itineraries error:', error)
    return res.status(500).json({
      success: false,
      message: 'Server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined,
    })
  }
}

export const deleteAccount = async (req, res) => {
  try {
    const user = await User.findById(req.userId)
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      })
    }

    await Promise.all([User.findByIdAndDelete(req.userId), Itinerary.deleteMany({ userId: req.userId })])

    return res.json({
      success: true,
      message: 'Account deleted successfully',
    })
  } catch (error) {
    logger.error('Delete account error:', error)
    return res.status(500).json({
      success: false,
      message: 'Server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined,
    })
  }
}
