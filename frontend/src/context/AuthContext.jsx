import React, { createContext, useContext, useState, useEffect } from 'react'
import {
  getProfile,
  login as loginService,
  logout as logoutService,
  register as registerService,
  tokenStorage,
  updateProfile as updateProfileService,
} from '../services/authService'

const AuthContext = createContext()

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    if (tokenStorage.hasAccessToken()) {
      fetchUser()
    } else {
      setIsLoading(false)
    }
  }, [])

  const fetchUser = async () => {
    try {
      const data = await getProfile()
      setUser(data.user)
    } catch {
      tokenStorage.clearTokens()
      setUser(null)
    } finally {
      setIsLoading(false)
    }
  }

  const login = async (email, password) => {
    const data = await loginService(email, password)
    setUser(data.user)
  }

  const register = async (name, email, password) => {
    const data = await registerService(name, email, password)
    setUser(data.user)
  }

  const logout = () => {
    logoutService()
    setUser(null)
  }

  const updateUser = async (userData) => {
    const response = await updateProfileService(userData)
    setUser(response.user)
    return response.user
  }

  const hasValidToken = tokenStorage.hasAccessToken()

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isLoading,
        hasValidToken,
        login,
        register,
        logout,
        updateUser,
        fetchUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return context
}
