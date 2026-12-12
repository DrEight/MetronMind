import api from './api'

/** List all manager/admin users (admin only). */
export const listUsers = () =>
  api.get('/users')

/** Get a single user by id. */
export const getUser = (id) =>
  api.get(`/users/${id}`)

/** Create a new manager account. */
export const createUser = (payload) =>
  api.post('/users', payload)
// payload: { full_name, email, password, role }

/** Update a user (e.g. toggle is_active). */
export const updateUser = (id, payload) =>
  api.patch(`/users/${id}`, payload)

/** Permanently delete a user. */
export const deleteUser = (id) =>
  api.delete(`/users/${id}`)
