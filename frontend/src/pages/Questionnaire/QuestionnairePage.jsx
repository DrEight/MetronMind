import { useEffect, useRef, useState, useCallback } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { useCandidateStore } from '../../store/candidateStore'
import { getQuestions, saveAnswers, submitAssessment } from '../../services/candidateApi'
import QuestionCard from '../../components/QuestionCard/QuestionCard'
import QuestionNav  from '../../components/QuestionNav/QuestionNav'
import ProgressBar  from '../../components/ProgressBar/ProgressBar'
import { useCandidateSession } from '../../hooks/useCandidateSession'
import { QUESTIONS } from '../../data/questions'

const DEBOUNCE_MS = 500
const TOTAL_QUESTIONS = 256

const UI = {
  it: {
    prev: 'Precedente',
    next: 'Successiva',
    submit: 'Invia Questionario',
    submitting: 'Invio in corso…',
    answered: 'risposte',
    thankYou: 'Il tuo questionario è stato inviato con successo. I risultati saranno elaborati e condivisi con il tuo referente.',
    confirmPartial: (answered, total) => `Hai risposto a ${answered} su ${total} domande. Vuoi inviare comunque?`,
    loading: 'Caricamento questionario…',
    noQuestion: 'Nessuna domanda trovata. Controlla che il link sia corretto.',
    noToken: 'Link non valido. Usa il link ricevuto via email per accedere al questionario.',
    sessionError: 'Sessione non valida o scaduta. Contatta il tuo referente per un nuovo link.',
    autoSaveHint: 'Puoi inviare in qualsiasi momento. Le risposte vengono salvate automaticamente.',
  },
  en: {
    prev: 'Previous',
    next: 'Next',
    submit: 'Submit Questionnaire',
    submitting: 'Submitting…',
    answered: 'answers',
    thankYou: 'Your questionnaire has been submitted successfully. Results will be processed and shared with your contact.',
    confirmPartial: (answered, total) => `You have answered ${answered} out of ${total} questions. Do you want to submit anyway?`,
    loading: 'Loading questionnaire…',
    noQuestion: 'No questions found. Please check that your link is correct.',
    noToken: 'Invalid link. Use the link received by email to access the questionnaire.',
    sessionError: 'Session invalid or expired. Contact your reference person for a new link.',
    autoSaveHint: 'You can submit at any time. Answers are saved automatically.',
  },
}

export default function QuestionnairePage() {
  const [searchParams] = useSearchParams()
  const {
    token, answers, currentIndex,
    setToken, setAnswer, setCurrentIndex, resetSession,
  } = useCandidateStore()

  const [submitted, setSubmitted]       = useState(false)
  const [submitError, setSubmitError]   = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [lang, setLang] = useState(() => localStorage.getItem('mm_lang') || 'it')

  function toggleLang(l) {
    setLang(l)
    localStorage.setItem('mm_lang', l)
  }

  const ui = UI[lang] || UI.it

  // Extract and store the magic-link token from URL ?t=...
  useEffect(() => {
    const t = searchParams.get('t')
    if (t && t !== token) {
      setToken(t)
    }
  }, [searchParams, token, setToken])

  // Validate session
  const sessionQuery = useCandidateSession()

  // Load questions (still fetched for trait mappings used by backend scoring)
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
      const ok = window.confirm(ui.confirmPartial(answeredCount, total))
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
        (lang === 'it'
          ? 'Errore durante l\'invio. Riprova tra qualche istante.'
          : 'Submission error. Please try again in a moment.')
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
        <p style={styles.error}>{ui.noToken}</p>
      </div>
    )
  }

  if (sessionQuery.isError) {
    return (
      <div style={styles.centered}>
        <p style={styles.error}>{ui.sessionError}</p>
      </div>
    )
  }

  // ── Thank-you screen ─────────────────────────────────────────
  if (submitted) {
    return (
      <div style={styles.centered}>
        <div style={styles.thankyouCard}>
          <div style={styles.checkmark}>✓</div>
          <h1 style={styles.thankyouTitle}>{lang === 'it' ? 'Grazie!' : 'Thank you!'}</h1>
          <p style={styles.thankyouMsg}>{ui.thankYou}</p>
        </div>
      </div>
    )
  }

  const isLoading = sessionQuery.isLoading || questionsQuery.isLoading

  const current = questions[currentIndex]
  const questionId = current
    ? (current.id ?? current.number ?? currentIndex + 1)
    : currentIndex + 1

  // Use static bilingual text from bundle; fall back to API text if entry missing
  const staticEntry = QUESTIONS[currentIndex]
  const questionText = staticEntry
    ? (staticEntry[lang] ?? staticEntry.it)
    : (current?.text || '')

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
        {/* Progress bar + language toggle */}
        <div style={styles.progressWrap}>
          <div style={styles.progressRow}>
            <ProgressBar value={progressPct} label={`${answeredCount} / ${total}`} />
            <div style={styles.langToggle}>
              {['it', 'en'].map((l) => (
                <button
                  key={l}
                  onClick={() => toggleLang(l)}
                  style={{
                    ...styles.langBtn,
                    fontWeight: lang === l ? 700 : 400,
                    opacity: lang === l ? 1 : 0.5,
                  }}
                >
                  {l.toUpperCase()}
                </button>
              ))}
            </div>
          </div>
        </div>

        {isLoading && <p style={styles.muted}>{ui.loading}</p>}

        {!isLoading && (
          <>
            {(current || staticEntry) ? (
              <QuestionCard
                question={{ id: questionId, text: questionText }}
                currentAnswer={currentAnswer}
                onAnswer={handleAnswer}
                lang={lang}
              />
            ) : (
              <p style={styles.muted}>{ui.noQuestion}</p>
            )}

            {/* Navigation buttons */}
            <div style={styles.nav}>
              <button
                style={styles.btnNav}
                onClick={() => setCurrentIndex(Math.max(0, currentIndex - 1))}
                disabled={currentIndex === 0}
              >
                ← {ui.prev}
              </button>
              <button
                style={styles.btnNav}
                onClick={() => setCurrentIndex(Math.min(total - 1, currentIndex + 1))}
                disabled={currentIndex >= total - 1}
              >
                {ui.next} →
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
                {isSubmitting ? ui.submitting : ui.submit}
              </button>
              <p style={styles.submitHint}>{ui.autoSaveHint}</p>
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
  progressRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
  },
  langToggle: {
    display: 'flex',
    gap: '4px',
    flexShrink: 0,
  },
  langBtn: {
    background: 'transparent',
    border: '1px solid #334155',
    borderRadius: '6px',
    color: '#94a3b8',
    padding: '4px 10px',
    fontSize: '12px',
    cursor: 'pointer',
    letterSpacing: '0.5px',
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
