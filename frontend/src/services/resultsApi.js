import api from './api'

/** Fetch the scored result for a given assessment. */
export const getResult = (assessmentId) =>
  api.get(`/results/${assessmentId}`)
