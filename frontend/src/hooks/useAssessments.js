import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import * as assessmentsApi from '../services/assessmentsApi'

const QUERY_KEYS = {
  all: ['assessments'],
  detail: (id) => ['assessments', id],
}

/** Fetch the full list of assessments. */
export function useAssessmentList() {
  return useQuery({
    queryKey: QUERY_KEYS.all,
    queryFn: () => assessmentsApi.listAssessments().then((r) => r.data),
  })
}

/** Fetch a single assessment by id. */
export function useAssessmentDetail(id) {
  return useQuery({
    queryKey: QUERY_KEYS.detail(id),
    queryFn: () => assessmentsApi.getAssessment(id).then((r) => r.data),
    enabled: !!id,
  })
}

/** Create a new assessment. Invalidates the list on success. */
export function useCreateAssessment() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload) =>
      assessmentsApi.createAssessment(payload).then((r) => r.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.all })
    },
  })
}

/** Delete an assessment. Invalidates the list on success. */
export function useDeleteAssessment() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id) =>
      assessmentsApi.deleteAssessment(id).then((r) => r.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.all })
    },
  })
}

/** Update LMP weights for a specific assessment. */
export function useUpdateLMP(id) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload) =>
      assessmentsApi.updateLMP(id, payload).then((r) => r.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.detail(id) })
    },
  })
}

/** Resend the candidate invite email. */
export function useResendInvite() {
  return useMutation({
    mutationFn: (id) =>
      assessmentsApi.resendInvite(id).then((r) => r.data),
  })
}
