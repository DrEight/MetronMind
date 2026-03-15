import { useEffect, useRef, useState, useCallback } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { useCandidateStore } from '../../store/candidateStore'
import { getQuestions, saveAnswers, submitAssessment } from '../../services/candidateApi'
import QuestionCard from '../../components/QuestionCard/QuestionCard'
import QuestionNav  from '../../components/QuestionNav/QuestionNav'
import ProgressBar  from '../../components/ProgressBar/ProgressBar'
import { useCandidateSession } from '../../hooks/useCandidateSession'

const DEBOUNCE_MS = 500
const TOTAL_QUESTIONS = 256

export default function QuestionnairePage() {
  const [searchParams] = useSearchParams()
  const {
    token, answers, currentIndex,
    setToken, setAnswer, setCurrentIndex, resetSession,
  } = useCandidateStore()

  const [submitted, setSubmitted]       = useState(false)
  const [submitError, setSubmitError]   = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Extract and store the magic-link token from URL ?t=...
  useEffect(() => {
    const t = searchParams.get('t')
    if (t && t !== token) {
      setToken(t)
    }
  }, [searchParams, token, setToken])

  // Validate session
  const sessionQuery = useCandidateSession()

  // Load questions
  const questionsQuery = useQuery({
    queryKey: ['candidateQuestions', token],
    queryFn: () => getQuestions().then((r) => r.data),
    enabled: !!token && sessionQuery.isSuccess,
    staleTime: Infinity,
  })

  const questions = Array.isArray(questionsQuery.data)
    ? questionsQuery.data
    : Array.isArray(questionsQuery.data?.questions)
    ? questionsQuery.data.questions
    : []

  const total = questions.length || TOTAL_QUESTIONS

  // ── Keyboard navigation ──────────────────────────────────────
  useEffect(() => {
    function onKeyDown(e) {
      if (e.key === 'ArrowLeft') {
        setCurrentIndex(Math.max(0, currentIndex - 1))
      } else if (e.key === 'ArrowRight') {
        setCurrentIndex(Math.min(total - 1, currentIndex + 1))
      } else if (['a', 'A', 'b', 'B', 'c', 'C'].includes(e.key)) {
        const letter = e.key.toUpperCase()
        const q = questions[currentIndex]
        if (q) {
          const qid = q.id ?? q.number ?? currentIndex + 1
          handleAnswer(qid, letter)
        }
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [questions, currentIndex, total])

  // ── Debounced auto-save ──────────────────────────────────────
  const saveTimerRef = useRef(null)

  const debouncedSave = useCallback((latestAnswers) => {
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current)
    saveTimerRef.current = setTimeout(async () => {
      try {
        await saveAnswers(latestAnswers)
      } catch {
        // Silent fail on auto-save; user can still navigate and submit
      }
    }, DEBOUNCE_MS)
  }, [])

  function handleAnswer(questionId, value) {
    setAnswer(questionId, value)
    debouncedSave({ ...answers, [questionId]: value })
    // Auto-advance to next question
    if (currentIndex < total - 1) {
      setTimeout(() => setCurrentIndex(currentIndex + 1), 300)
    }
  }

  // ── Submit ───────────────────────────────────────────────────
  async function handleSubmit() {
    setSubmitError('')
    const answeredCount = Object.keys(answers).length
    if (answeredCount < total) {
      const ok = window.confirm(
        `Hai risposto a ${answeredCount} su ${total} domande. Vuoi inviare comunque?`
      )
      if (!ok) return
    }
    setIsSubmitting(true)
    try {
      // Flush any pending save first
      if (saveTimerRef.current) {
        clearTimeout(saveTimerRef.current)
        await saveAnswers(answers)
      }
      await submitAssessment()
      setSubmitted(true)
    } catch (err) {
      setSubmitError(
        err.response?.data?.detail ||
        'Errore durante l\'invio. Riprova tra qualche istante.'
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  // ── Session errors ───────────────────────────────────────────
  const noToken = !token

  if (noToken) {
    return (
      <div style={styles.centered}>
        <p style={styles.error}>
          Link non valido. Usa il link ricevuto via email per accedere al questionario.
        </p>
      </div>
    )
  }

  if (sessionQuery.isError) {
    return (
      <div style={styles.centered}>
        <p style={styles.error}>
          Sessione non valida o scaduta. Contatta il tuo referente per un nuovo link.
        </p>
      </div>
    )
  }

  // ── Thank-you screen ─────────────────────────────────────────
  if (submitted) {
    return (
      <div style={styles.centered}>
        <div style={styles.thankyouCard}>
          <div style={styles.checkmark}>✓</div>
          <h1 style={styles.thankyouTitle}>Grazie!</h1>
          <p style={styles.thankyouMsg}>
            Il tuo questionario è stato inviato con successo.
            I risultati saranno elaborati e condivisi con il tuo referente.
          </p>
        </div>
      </div>
    )
  }

  const isLoading = sessionQuery.isLoading || questionsQuery.isLoading

  const current = questions[currentIndex]
  const questionId = current
    ? (current.id ?? current.number ?? currentIndex + 1)
    : currentIndex + 1

  const currentAnswer = answers[questionId] || ''
  const answeredCount = Object.keys(answers).length
  const progressPct   = Math.round((answeredCount / total) * 100)

  return (
    <div style={styles.app}>
      {/* Sidebar: question navigation */}
      <aside style={styles.sidebar}>
        <QuestionNav
          total={total}
          currentIndex={currentIndex}
          answers={answers}
          onNavigate={setCurrentIndex}
        />
      </aside>

      {/* Main content */}
      <div style={styles.main}>
        {/* Progress bar */}
        <div style={styles.progressWrap}>
          <ProgressBar value={progressPct} label={`${answeredCount} / ${total}`} />
        </div>

        {isLoading && <p style={styles.muted}>Caricamento questionario…</p>}

        {!isLoading && (
          <>
            {current ? (
              <QuestionCard
                question={{ id: questionId, text: current.text || 'Testo mancante.' }}
                currentAnswer={currentAnswer}
                onAnswer={handleAnswer}
              />
            ) : (
              <p style={styles.muted}>
                Nessuna domanda trovata. Controlla che il link sia corretto.
              </p>
            )}

            {/* Navigation buttons */}
            <div style={styles.nav}>
              <button
                style={styles.btnNav}
                onClick={() => setCurrentIndex(Math.max(0, currentIndex - 1))}
                disabled={currentIndex === 0}
              >
                ← Precedente
              </button>
              <button
                style={styles.btnNav}
                onClick={() => setCurrentIndex(Math.min(total - 1, currentIndex + 1))}
                disabled={currentIndex >= total - 1}
              >
                Successiva →
              </button>
            </div>

            {/* Submit */}
            {submitError && <p style={styles.error}>{submitError}</p>}
            <div style={styles.submitWrap}>
              <button
                style={styles.btnSubmit}
                onClick={handleSubmit}
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Invio in corso…' : 'Invia Questionario'}
              </button>
              <p style={styles.submitHint}>
                Puoi inviare in qualsiasi momento. Le risposte vengono salvate automaticamente.
              </p>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

const styles = {
  app: {
    display: 'grid',
    gridTemplateColumns: '260px 1fr',
    minHeight: '100vh',
    background: '#0f172a',
  },
  sidebar: {
    background: '#1e293b',
    borderRight: '1px solid #334155',
    overflowY: 'auto',
    height: '100vh',
    position: 'sticky',
    top: 0,
  },
  main: {
    padding: '28px',
    display: 'flex',
    flexDirection: 'column',
    gap: '20px',
    maxWidth: '700px',
    margin: '0 auto',
    width: '100%',
  },
  progressWrap: {
    background: '#1e293b',
    borderRadius: '10px',
    padding: '12px 16px',
    border: '1px solid #334155',
  },
  nav: {
    display: 'flex',
    gap: '12px',
  },
  btnNav: {
    background: '#1e293b',
    border: '1px solid #334155',
    borderRadius: '8px',
    color: '#94a3b8',
    padding: '9px 16px',
    fontSize: '14px',
    fontWeight: 600,
    cursor: 'pointer',
  },
  submitWrap: {
    borderTop: '1px solid #334155',
    paddingTop: '20px',
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
    alignItems: 'flex-start',
  },
  btnSubmit: {
    background: '#22c55e',
    color: '#fff',
    border: 'none',
    borderRadius: '8px',
    padding: '12px 28px',
    fontSize: '15px',
    fontWeight: 700,
    cursor: 'pointer',
  },
  submitHint: {
    fontSize: '12px',
    color: '#64748b',
  },
  muted: { color: '#64748b', fontSize: '14px' },
  error: { color: '#f87171', fontSize: '14px' },
  centered: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: '100vh',
    padding: '24px',
  },
  thankyouCard: {
    background: '#1e293b',
    border: '1px solid #334155',
    borderRadius: '16px',
    padding: '48px 40px',
    maxWidth: '480px',
    textAlign: 'center',
    boxShadow: '0 10px 40px rgba(0,0,0,0.4)',
  },
  checkmark: {
    width: '64px',
    height: '64px',
    background: 'rgba(34,197,94,0.15)',
    border: '2px solid rgba(34,197,94,0.5)',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '28px',
    color: '#22c55e',
    margin: '0 auto 20px',
  },
  thankyouTitle: {
    fontSize: '28px',
    fontWeight: 800,
    color: '#f1f5f9',
    marginBottom: '14px',
  },
  thankyouMsg: {
    fontSize: '15px',
    color: '#94a3b8',
    lineHeight: 1.6,
  },
}
