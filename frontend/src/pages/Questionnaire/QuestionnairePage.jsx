import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useCandidateStore } from '../../store/candidateStore'
import * as candidateApi from '../../services/candidateApi'
import * as assessmentsApi from '../../services/assessmentsApi'
import QuestionCard from '../../components/QuestionCard/QuestionCard'
import ProgressBar from '../../components/ProgressBar/ProgressBar'
import { QUESTIONS } from '../../data/questions'

const PAGE_SIZE = 16

export default function QuestionnairePage({ selfMode = false }) {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const candidateToken = useCandidateStore((s) => s.token)
  const setToken = useCandidateStore((s) => s.setToken)
  const [assessmentId, setAssessmentId] = useState(null)
  const [questions, setQuestions] = useState([])
  const [answers, setAnswers] = useState({})
  const [page, setPage] = useState(0)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    async function load() {
      try {
        if (selfMode) {
          const session = (await assessmentsApi.getOrCreateSelfAssessment()).data
          if (!active) return
          setAssessmentId(session.assessment.id)
          setAnswers(session.answers || {})
          const map = (await assessmentsApi.getSelfQuestions(session.assessment.id)).data
          if (!active) return
          setQuestions(map.questions || [])
          setPage(firstIncompletePage(session.answers || {}, (map.questions || []).length))
        } else {
          const token = searchParams.get('t') || candidateToken
          if (!token) throw new Error('Link del test non valido.')
          setToken(token)
          // The store update is synchronous, but the interceptor reads it on request.
          useCandidateStore.getState().setToken(token)
          const session = (await candidateApi.getSession()).data
          if (session.status === 'scored') {
            navigate(`/assessment/results?t=${encodeURIComponent(token)}`, { replace: true })
            return
          }
          if (!active) return
          setAssessmentId(session.assessment_id)
          setAnswers(session.answers || {})
          const map = (await candidateApi.getQuestions()).data
          if (!active) return
          setQuestions(map.questions || [])
          setPage(firstIncompletePage(session.answers || {}, (map.questions || []).length))
        }
      } catch (err) {
        if (active) setError(err.response?.data?.detail || err.message || 'Impossibile caricare il test.')
      } finally {
        if (active) setLoading(false)
      }
    }
    load()
    return () => { active = false }
  }, [selfMode])

  const pageCount = Math.ceil(questions.length / PAGE_SIZE)
  const visible = useMemo(() => questions.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE), [questions, page])
  const complete = visible.length > 0 && visible.every((q) => answers[String(q.id)])
  const answered = Object.keys(answers).length

  function answer(questionId, value) {
    setAnswers((old) => ({ ...old, [questionId]: value }))
    setError('')
  }

  async function savePage() {
    if (!complete) {
      setError('Rispondi a tutte le 16 domande della pagina prima di continuare.')
      return false
    }
    const batch = Object.fromEntries(visible.map((q) => [String(q.id), answers[String(q.id)]]))
    setSaving(true)
    setError('')
    try {
      if (selfMode) await assessmentsApi.saveSelfAnswers(assessmentId, batch)
      else await candidateApi.saveAnswers(batch)
      return true
    } catch (err) {
      setError(err.response?.data?.detail || 'Salvataggio non riuscito. Riprova senza chiudere la pagina.')
      return false
    } finally {
      setSaving(false)
    }
  }

  async function next() {
    if (await savePage()) setPage((p) => Math.min(pageCount - 1, p + 1))
  }

  async function previous() {
    if (await savePage()) setPage((p) => Math.max(0, p - 1))
  }

  async function submit() {
    if (!(await savePage())) return
    setSaving(true)
    try {
      if (selfMode) {
        await assessmentsApi.submitSelfAssessment(assessmentId)
        navigate(`/results/${assessmentId}`, { replace: true })
      } else {
        await candidateApi.submitAssessment()
        navigate(`/assessment/results?t=${encodeURIComponent(candidateToken || searchParams.get('t'))}`, { replace: true })
      }
    } catch (err) {
      setError(err.response?.data?.detail || 'Invio non riuscito. Verifica che tutte le domande siano complete.')
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <div style={styles.center}>Caricamento questionario…</div>
  if (!questions.length) return <div style={styles.center}><p style={styles.error}>{error || 'Nessuna domanda disponibile.'}</p></div>

  return (
    <div style={styles.root}>
      <div style={styles.top}>
        <div><h1 style={styles.title}>Fai un test</h1><p style={styles.subtitle}>Pagina {page + 1} di {pageCount}</p></div>
        <div style={styles.progress}><ProgressBar value={Math.round(answered / questions.length * 100)} label={`${answered} / ${questions.length}`} /></div>
      </div>
      <div style={styles.grid}>
        {visible.map((q, index) => (
          <QuestionCard
            key={q.id}
            question={{ id: q.id, text: QUESTIONS[q.id - 1]?.it || q.text || `Domanda ${q.id}` }}
            currentAnswer={answers[String(q.id)] || ''}
            onAnswer={answer}
          />
        ))}
      </div>
      {error && <p style={styles.error}>{error}</p>}
      <div style={styles.nav}>
        <button style={styles.secondary} disabled={page === 0 || saving} onClick={previous}>← Precedente</button>
        {page < pageCount - 1
          ? <button style={styles.primary} disabled={saving} onClick={next}>{saving ? 'Salvataggio…' : 'Salva e continua →'}</button>
          : <button style={styles.submit} disabled={saving || answered !== questions.length} onClick={submit}>{saving ? 'Invio…' : 'Invia e mostra i risultati'}</button>}
      </div>
      <p style={styles.hint}>Le risposte vengono salvate nel database al completamento di ogni pagina.</p>
    </div>
  )
}

function firstIncompletePage(answers, total) {
  for (let i = 0; i < total; i += PAGE_SIZE) {
    for (let q = i + 1; q <= Math.min(i + PAGE_SIZE, total); q += 1) {
      if (!answers[String(q)]) return Math.floor(i / PAGE_SIZE)
    }
  }
  return Math.max(0, Math.ceil(total / PAGE_SIZE) - 1)
}

const styles = {
  root: { maxWidth: 1000, margin: '0 auto', padding: '28px 22px 50px' },
  center: { minHeight: '100vh', display: 'grid', placeItems: 'center', color: '#94a3b8' },
  top: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 20, marginBottom: 24 },
  title: { color: '#f1f5f9', fontSize: 27 }, subtitle: { color: '#94a3b8', marginTop: 4 }, progress: { width: 280, maxWidth: '45%' },
  grid: { display: 'grid', gap: 16 }, nav: { display: 'flex', justifyContent: 'space-between', marginTop: 24, gap: 12 },
  primary: { background: '#6366f1', color: 'white', border: 0, borderRadius: 8, padding: '11px 17px', fontWeight: 700, cursor: 'pointer' },
  submit: { background: '#16a34a', color: 'white', border: 0, borderRadius: 8, padding: '11px 17px', fontWeight: 700, cursor: 'pointer' },
  secondary: { background: '#1e293b', color: '#cbd5e1', border: '1px solid #475569', borderRadius: 8, padding: '11px 17px', cursor: 'pointer' },
  error: { color: '#f87171', marginTop: 18 }, hint: { textAlign: 'center', color: '#64748b', fontSize: 12, marginTop: 14 },
}
