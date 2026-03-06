import jwt from 'jsonwebtoken'
import User from '../models/User.js'
import { logger } from '../utils/logger.js'

const ACCESS_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '15m'
const REFRESH_EXPIRES_IN = process.env.JWT_REFRESH_EXPIRES_IN || '30d'
const REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET

function buildPublicUser(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    avatar: user.avatar,
    preferences: user.preferences,
  }
}

function signAccessToken(user) {
  return jwt.sign(
    {
      userId: user._id,
      email: user.email,
      tokenType: 'access',
    },
    process.env.JWT_SECRET,
    { expiresIn: ACCESS_EXPIRES_IN }
  )
}

function signRefreshToken(user) {
  return jwt.sign(
    {
      userId: user._id,
      email: user.email,
      tokenType: 'refresh',
    },
    REFRESH_SECRET,
    { expiresIn: REFRESH_EXPIRES_IN }
  )
}

function buildTokenResponse(user, message) {
  return {
    success: true,
    message,
    token: signAccessToken(user),
    refreshToken: signRefreshToken(user),
    user: buildPublicUser(user),
  }
}

export const register = async (req, res) => {
  try {
    const { name, email, password, preferences } = req.body

    const existingUser = await User.findOne({ email })
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'User already exists with this email',
      })
    }

    const user = await User.create({
      name,
      email,
      password,
      preferences: preferences || {},
    })

    logger.info(`New user registered: ${user.email}`)
    res.status(201).json(buildTokenResponse(user, 'User registered successfully'))
  } catch (error) {
    logger.error('Registration error:', error)
    if (error.name === 'ValidationError') {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: Object.values(error.errors).map((entry) => entry.message),
      })
    }

    return res.status(500).json({
      success: false,
      message: 'Server error during registration',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined,
    })
  }
}

export const login = async (req, res) => {
  try {
    const { email, password } = req.body
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required',
      })
    }

    const user = await User.findOne({ email }).select('+password')
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials',
      })
    }

    const isMatch = await user.comparePassword(password)
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials',
      })
    }

    logger.info(`User logged in: ${user.email}`)
    return res.json(buildTokenResponse(user, 'Login successful'))
  } catch (error) {
    logger.error('Login error:', error)
    return res.status(500).json({
      success: false,
      message: 'Server error during login',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined,
    })
  }
}

export const refresh = async (req, res) => {
  try {
    const { refreshToken } = req.body

    if (!refreshToken) {
      return res.status(400).json({
        success: false,
        message: 'Refresh token is required',
      })
    }

    const decoded = jwt.verify(refreshToken, REFRESH_SECRET)
    if (decoded.tokenType !== 'refresh') {
      return res.status(401).json({
        success: false,
        message: 'Invalid token type',
      })
    }

    const user = await User.findById(decoded.userId)
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'User no longer exists',
      })
    }

    return res.json(buildTokenResponse(user, 'Token refreshed'))
  } catch (error) {
    logger.error('Refresh token error:', error.message)
    return res.status(401).json({
      success: false,
      message: 'Refresh token is invalid or expired',
    })
  }
}

export const getMe = async (req, res) => {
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
      user: buildPublicUser(user),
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

export const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        message: 'Current password and new password are required',
      })
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'New password must be at least 6 characters',
      })
    }

    const user = await User.findById(req.userId).select('+password')
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      })
    }

    const isMatch = await user.comparePassword(currentPassword)
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Current password is incorrect',
      })
    }

    user.password = newPassword
    await user.save()

    return res.json({
      success: true,
      message: 'Password changed successfully',
    })
  } catch (error) {
    logger.error('Change password error:', error)
    return res.status(500).json({
      success: false,
      message: 'Server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined,
    })
  }
}
