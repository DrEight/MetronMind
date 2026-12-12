import api from './api'
import candidateApi from './candidateApi'

/** Manager (JWT) — persisted AI report for an assessment, or null if not yet generated. */
export const getAiAnalysis = (assessmentId) =>
  api.get(`/results/${assessmentId}/ai-analysis`)

/** Manager (JWT) — generate or regenerate the AI report. */
export const generateAiAnalysis = (assessmentId) =>
  api.post(`/results/${assessmentId}/ai-analysis`)

/** Manager (JWT) — chat history for this assessment. */
export const getAiChat = (assessmentId) =>
  api.get(`/results/${assessmentId}/ai-chat`)

/** Manager (JWT) — send a chat message, returns the assistant reply. */
export const sendAiChatMessage = (assessmentId, message) =>
  api.post(`/results/${assessmentId}/ai-chat`, { message })

/** Candidate (token) — persisted AI report, or null if not yet generated. */
export const getCandidateAiAnalysis = () =>
  candidateApi.get('/candidate/ai-analysis')

/** Candidate (token) — generate or regenerate the AI report. */
export const generateCandidateAiAnalysis = () =>
  candidateApi.post('/candidate/ai-analysis')

/** Candidate (token) — chat history for this assessment. */
export const getCandidateAiChat = () =>
  candidateApi.get('/candidate/ai-chat')

/** Candidate (token) — send a chat message, returns the assistant reply. */
export const sendCandidateAiChatMessage = (message) =>
  candidateApi.post('/candidate/ai-chat', { message })
