import axios from 'axios'
import { useCandidateStore } from '../store/candidateStore'

const BASE_URL =
  (import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000') + '/api/v1'

/** Separate axios instance — no JWT, uses X-Candidate-Token header. */
const candidateApi = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
})

candidateApi.interceptors.request.use((config) => {
  const token = useCandidateStore.getState().token
  if (token) {
    config.headers['X-Candidate-Token'] = token
  }
  return config
})

/** Validate the magic-link token and return session metadata. */
export const getSession = () =>
  candidateApi.get('/candidate/session')

/** Fetch the ordered list of 256 questions for this session. */
export const getQuestions = () =>
  candidateApi.get('/candidate/questions')

/**
 * Persist all answers to the server (called with debounce).
 * @param {Record<number, 'A'|'B'|'C'>} answers
 */
export const saveAnswers = (answers) =>
  candidateApi.put('/candidate/answers', { answers })

/** Mark the assessment as submitted; no further edits allowed. */
export const submitAssessment = () =>
  candidateApi.post('/candidate/submit')

export const getCandidateResult = () => candidateApi.get('/candidate/result')

export default candidateApi
