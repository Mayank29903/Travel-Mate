import axios from 'axios'
import { tokenStorage } from './tokenStorage'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api/v1'

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 30000,
})

let refreshPromise = null

async function refreshAccessToken() {
  if (!refreshPromise) {
    refreshPromise = axios
      .post(
        `${API_BASE_URL}/auth/refresh`,
        { refreshToken: tokenStorage.getRefreshToken() },
        {
          headers: { 'Content-Type': 'application/json' },
        }
      )
      .then((response) => {
        const accessToken = response.data?.token || response.data?.accessToken
        const refreshToken = response.data?.refreshToken
        tokenStorage.setTokens(accessToken, refreshToken)
        return accessToken
      })
      .finally(() => {
        refreshPromise = null
      })
  }
  return refreshPromise
}

api.interceptors.request.use(
  (config) => {
    const token = tokenStorage.getAccessToken()
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error)
)

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config
    const isUnauthorized = error.response?.status === 401
    const hasRefreshToken = Boolean(tokenStorage.getRefreshToken())
    const isRefreshEndpoint = originalRequest?.url?.includes('/auth/refresh')

    if (!isUnauthorized || !hasRefreshToken || originalRequest?._retry || isRefreshEndpoint) {
      if (isUnauthorized && isRefreshEndpoint) {
        tokenStorage.clearTokens()
      }
      return Promise.reject(error)
    }

    try {
      originalRequest._retry = true
      const newAccessToken = await refreshAccessToken()
      originalRequest.headers.Authorization = `Bearer ${newAccessToken}`
      return api(originalRequest)
    } catch (refreshError) {
      tokenStorage.clearTokens()
      if (window.location.pathname !== '/login') {
        window.location.assign('/login')
      }
      return Promise.reject(refreshError)
    }
  }
)

export default api
