import { useQuery } from '@tanstack/react-query'
import { useCandidateStore } from '../store/candidateStore'
import { getSession } from '../services/candidateApi'

/**
 * Fetches the candidate session metadata using the magic-link token.
 * The query is disabled until a token is present in the store.
 */
export function useCandidateSession() {
  const token = useCandidateStore((state) => state.token)

  return useQuery({
    queryKey: ['candidateSession', token],
    queryFn: () => getSession().then((r) => r.data),
    enabled: !!token,
    retry: 1,
    staleTime: 5 * 60 * 1000, // 5 min — session rarely changes
  })
}
