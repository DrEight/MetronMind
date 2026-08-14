import { useState } from 'react'
import { useQuery, useQueryClient, useMutation } from '@tanstack/react-query'
import {
  getAiChat,
  sendAiChatMessage,
  getCandidateAiChat,
  sendCandidateAiChatMessage,
} from '../../services/aiAnalysisApi'
import MarkdownContent from './MarkdownContent'

/**
 * Follow-up chat scoped to a single assessment's AI profile analysis
 * (manager or candidate audience). History is fully server-owned — this
 * component only ever sends the new message text.
 */
export default function AIChatBox({ candidate = false, assessmentId }) {
  const [draft, setDraft] = useState('')
  const queryClient = useQueryClient()
  const queryKey = ['ai-chat', candidate ? 'candidate' : assessmentId]

  const { data: messages = [], isLoading, error } = useQuery({
    queryKey,
    queryFn: () =>
      (candidate ? getCandidateAiChat() : getAiChat(assessmentId)).then((r) => r.data),
    enabled: candidate ? true : !!assessmentId,
  })

  const mutation = useMutation({
    mutationFn: (message) =>
      (candidate
        ? sendCandidateAiChatMessage(message)
        : sendAiChatMessage(assessmentId, message)
      ).then((r) => r.data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey }),
  })

  const handleSubmit = (e) => {
    e.preventDefault()
    const message = draft.trim()
    if (!message || mutation.isPending) return
    setDraft('')
    mutation.mutate(message)
  }

  if (isLoading) return <p style={styles.muted}>Caricamento chat…</p>
  if (error) return <p style={styles.error}>Impossibile caricare la chat.</p>

  return (
    <div>
      <div style={styles.messages}>
        {messages.length === 0 && !mutation.isPending && (
          <p style={styles.muted}>
            Fai una domanda su questo profilo per iniziare la conversazione.
          </p>
        )}
        {messages.map((m, i) => (
          <div
            key={i}
            style={m.role === 'user' ? styles.userBubble : styles.assistantBubble}
          >
            {m.role === 'user' ? m.content : <MarkdownContent>{m.content}</MarkdownContent>}
          </div>
        ))}
        {mutation.isPending && (
          <div style={styles.userBubble}>{mutation.variables}</div>
        )}
        {mutation.isPending && (
          <p style={styles.muted}>L'assistente sta scrivendo…</p>
        )}
      </div>

      {mutation.isError && (
        <p style={styles.error}>Invio non riuscito. Riprova tra qualche istante.</p>
      )}

      <form onSubmit={handleSubmit} style={styles.form}>
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Scrivi una domanda sul profilo…"
          style={styles.input}
          disabled={mutation.isPending}
        />
        <button
          type="submit"
          style={styles.button}
          disabled={mutation.isPending || !draft.trim()}
        >
          Invia
        </button>
      </form>
    </div>
  )
}

const styles = {
  muted: { color: '#64748b', fontSize: '14px' },
  error: { color: '#f87171', fontSize: '14px' },
  messages: {
    display: 'flex',
    flexDirection: 'column',
    gap: '10px',
    marginBottom: '16px',
    maxHeight: '360px',
    overflowY: 'auto',
  },
  userBubble: {
    alignSelf: 'flex-end',
    background: '#6366f1',
    color: '#fff',
    borderRadius: '10px',
    padding: '8px 12px',
    fontSize: '13px',
    maxWidth: '80%',
    whiteSpace: 'pre-wrap',
  },
  assistantBubble: {
    alignSelf: 'flex-start',
    background: '#0f172a',
    border: '1px solid #334155',
    color: '#e2e8f0',
    borderRadius: '10px',
    padding: '8px 12px',
    fontSize: '13px',
    maxWidth: '80%',
    whiteSpace: 'pre-wrap',
  },
  form: { display: 'flex', gap: '8px' },
  input: {
    flex: 1,
    background: '#0f172a',
    border: '1px solid #334155',
    borderRadius: '8px',
    padding: '10px 12px',
    color: '#e2e8f0',
    fontSize: '13px',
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
