import { useQuery, useQueryClient, useMutation } from '@tanstack/react-query'
import {
  getAiAnalysis,
  generateAiAnalysis,
  getCandidateAiAnalysis,
  generateCandidateAiAnalysis,
} from '../../services/aiAnalysisApi'
import MarkdownContent from './MarkdownContent'

/**
 * Displays the persisted AI-generated report for an assessment (manager or
 * candidate audience) with a button to generate/regenerate it.
 */
export default function AIAnalysisSection({ candidate = false, assessmentId }) {
  const queryClient = useQueryClient()
  const queryKey = ['ai-analysis', candidate ? 'candidate' : assessmentId]

  const { data: analysis, isLoading, error } = useQuery({
    queryKey,
    queryFn: () =>
      (candidate ? getCandidateAiAnalysis() : getAiAnalysis(assessmentId)).then((r) => r.data),
    enabled: candidate ? true : !!assessmentId,
  })

  const mutation = useMutation({
    mutationFn: () =>
      (candidate ? generateCandidateAiAnalysis() : generateAiAnalysis(assessmentId)).then(
        (r) => r.data
      ),
    onSuccess: (data) => queryClient.setQueryData(queryKey, data),
  })

  if (isLoading) return <p style={styles.muted}>Caricamento analisi AI…</p>
  if (error) return <p style={styles.error}>Impossibile caricare l'analisi AI.</p>

  return (
    <div>
      {analysis ? (
        <>
          <p style={styles.meta}>
            Generato il {new Date(analysis.generated_at).toLocaleString('it-IT')}
          </p>
          <div style={styles.content}>
            <MarkdownContent>{analysis.content}</MarkdownContent>
          </div>
        </>
      ) : (
        <p style={styles.muted}>Nessuna analisi AI generata ancora per questo profilo.</p>
      )}

      <button
        type="button"
        style={styles.button}
        disabled={mutation.isPending}
        onClick={() => mutation.mutate()}
      >
        {mutation.isPending
          ? 'Generazione in corso…'
          : analysis
          ? 'Rigenera analisi'
          : 'Genera analisi'}
      </button>

      {mutation.isError && (
        <p style={styles.error}>
          Generazione non riuscita. Riprova tra qualche istante.
        </p>
      )}
    </div>
  )
}

const styles = {
  muted: { color: '#64748b', fontSize: '14px' },
  error: { color: '#f87171', fontSize: '14px' },
  meta: { color: '#94a3b8', fontSize: '12px', marginBottom: '12px' },
  content: {
    color: '#e2e8f0',
    fontSize: '14px',
    lineHeight: 1.6,
    marginBottom: '16px',
  },
  button: {
    background: '#6366f1',
    color: '#fff',
    border: 'none',
    borderRadius: '8px',
    padding: '10px 16px',
    fontSize: '13px',
    fontWeight: 600,
    cursor: 'pointer',
  },
}
