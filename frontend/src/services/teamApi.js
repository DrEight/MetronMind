import api from './api'

/** List team members belonging to the logged-in manager (or all users for admin). */
export const listTeam = () =>
  api.get('/team')

/** Create a team member account and send temporary password invite email. */
export const createTeamMember = (payload) =>
  api.post('/team', payload)
// payload: { full_name, email }

/** Soft-delete (deactivate) a team member. */
export const deactivateTeamMember = (userId) =>
  api.delete(`/team/${userId}`)
