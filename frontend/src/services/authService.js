import api from './api'
import { tokenStorage } from './tokenStorage'

export const login = async (email, password) => {
  const response = await api.post('/auth/login', { email, password })
  const payload = response.data
  tokenStorage.setTokens(payload.token || payload.accessToken, payload.refreshToken)
  return payload
}

export const register = async (name, email, password) => {
  const response = await api.post('/auth/register', { name, email, password })
  const payload = response.data
  tokenStorage.setTokens(payload.token || payload.accessToken, payload.refreshToken)
  return payload
}

export const getProfile = async () => {
  const response = await api.get('/auth/me')
  return response.data
}

export const refreshSession = async () => {
  const response = await api.post('/auth/refresh', {
    refreshToken: tokenStorage.getRefreshToken(),
  })
  const payload = response.data
  tokenStorage.setTokens(payload.token || payload.accessToken, payload.refreshToken)
  return payload
}

export const updateProfile = async (payload) => {
  const response = await api.put('/auth/profile', payload)
  return response.data
}

export const logout = () => {
  tokenStorage.clearTokens()
}

export { tokenStorage }
