import axios from 'axios'
import { useAuthStore } from '../store/authStore'

const BASE_URL =
  (import.meta.env.VITE_API_BASE_URL || '') + '/api/v1'

const api = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
})

/* ── Request interceptor: attach access token ─────────────────── */
api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().accessToken
  if (token && !config.headers['Authorization']) {
    config.headers['Authorization'] = `Bearer ${token}`
  }
  return config
})

/* ── Response interceptor: handle 401 / token refresh ─────────── */
let isRefreshing = false
let failedQueue = []

function processQueue(error, token = null) {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error)
    } else {
      prom.resolve(token)
    }
  })
  failedQueue = []
}

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config
    const isAuthRequest =
      originalRequest?.url?.endsWith('/auth/login') ||
      originalRequest?.url?.endsWith('/auth/refresh')

    if (
      error.response?.status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      !isAuthRequest
    ) {
      originalRequest._retry = true

      if (isRefreshing) {
        // Queue the request until refresh completes
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject })
        })
          .then((token) => {
            originalRequest.headers['Authorization'] = `Bearer ${token}`
            return api(originalRequest)
          })
          .catch((err) => Promise.reject(err))
      }

      isRefreshing = true
      const { refreshToken, setTokens, logout } = useAuthStore.getState()

      if (!refreshToken) {
        isRefreshing = false
        logout()
        return Promise.reject(error)
      }

      try {
        const { data } = await axios.post(`${BASE_URL}/auth/refresh`, null, {
          headers: { Authorization: `Bearer ${refreshToken}` },
        })

        const newAccessToken = data.access_token
        const newRefreshToken = data.refresh_token ?? refreshToken

        setTokens(newAccessToken, newRefreshToken)
        processQueue(null, newAccessToken)

        originalRequest.headers['Authorization'] = `Bearer ${newAccessToken}`
        return api(originalRequest)
      } catch (refreshError) {
        processQueue(refreshError, null)
        logout()
        window.location.href = '/login'
        return Promise.reject(refreshError)
      } finally {
        isRefreshing = false
      }
    }

    if (
      error.response?.status === 403 &&
      error.response?.data?.detail === 'PASSWORD_CHANGE_REQUIRED'
    ) {
      const { user, setUser } = useAuthStore.getState()
      if (user && !user.must_change_password) {
        setUser({ ...user, must_change_password: true })
      }
      if (window.location.pathname !== '/change-password') {
        window.location.href = '/change-password'
      }
      return Promise.reject(error)
    }

    return Promise.reject(error)
  }
)

export default api
