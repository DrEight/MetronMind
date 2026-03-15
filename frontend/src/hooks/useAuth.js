import { useState, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '../store/authStore'
import * as authApi from '../services/authApi'

/**
 * Centralised auth hook.
 * Returns the current user, login/logout actions, and loading state.
 */
export function useAuth() {
  const { user, accessToken, setTokens, setUser, logout: clearStore } = useAuthStore()
  const navigate = useNavigate()
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState(null)

  const login = useCallback(
    async (email, password) => {
      setIsLoading(true)
      setError(null)
      try {
        const { data } = await authApi.login(email, password)
        setTokens(data.access_token, data.refresh_token)
        setUser(data.user)

        // Redirect based on role
        const role = data.user?.role
        if (role === 'admin') {
          navigate('/admin')
        } else if (role === 'manager') {
          navigate('/manager')
        } else {
          navigate('/')
        }

        return data
      } catch (err) {
        const msg =
          err.response?.data?.detail ||
          err.response?.data?.message ||
          'Accesso fallito. Controlla le credenziali.'
        setError(msg)
        throw err
      } finally {
        setIsLoading(false)
      }
    },
    [navigate, setTokens, setUser]
  )

  const logout = useCallback(async () => {
    try {
      await authApi.logout()
    } catch {
      // Ignore server errors during logout — clear local state regardless.
    } finally {
      clearStore()
      navigate('/login')
    }
  }, [clearStore, navigate])

  return {
    user,
    accessToken,
    isLoggedIn: !!accessToken,
    isLoading,
    error,
    login,
    logout,
  }
}
