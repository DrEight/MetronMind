import api from './api'

export const login = (email, password) =>
  api.post('/auth/login', { email, password })

export const refresh = (refreshToken) =>
  api.post('/auth/refresh', null, {
    headers: { Authorization: `Bearer ${refreshToken}` },
  })

export const logout = () =>
  api.post('/auth/logout')

export const getMe = () =>
  api.get('/auth/me')
