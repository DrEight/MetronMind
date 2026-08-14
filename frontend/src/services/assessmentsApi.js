import api from './api'

/** List all assessments for the authenticated manager (or all for admin). */
export const listAssessments = () =>
  api.get('/assessments')

/** Create a new assessment and send a candidate invite email. */
export const createAssessment = (payload) =>
  api.post('/assessments', payload)
// payload: { title, candidate_name, candidate_email }

/** Get a single assessment's details (includes magic link info). */
export const getAssessment = (id) =>
  api.get(`/assessments/${id}`)

/** Delete an assessment and all related answers/results. */
export const deleteAssessment = (id) =>
  api.delete(`/assessments/${id}`)

/**
 * Save the LMP (Leadership / Maturità / Potenziale di crescita) weights.
 * Values must sum to 100.
 */
export const updateLMP = (id, payload) =>
  api.patch(`/assessments/${id}/lmp`, payload)
// payload: { leadership: number, maturita: number, potenziale_crescita: number }

/** Re-send the candidate invite email with the magic link. */
export const resendInvite = (id) =>
  api.post(`/assessments/${id}/resend-invite`)

/** Resume the current personal test, or create one when none is active. */
export const getOrCreateSelfAssessment = () => api.post('/assessments/self')
export const getSelfQuestions = (id) => api.get(`/assessments/${id}/questions`)
export const saveSelfAnswers = (id, answers) =>
  api.put(`/assessments/${id}/answers`, { answers })
export const submitSelfAssessment = (id) => api.post(`/assessments/${id}/submit`)
