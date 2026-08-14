import { useEffect, useMemo, useRef, useState } from 'react'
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
  const fileInputRef = useRef(null)

  useEffect(() => {
    let active = true
    async function load() {
      try {
        if (selfMode) {
          const session = (await assessmentsApi.getOrCreateSelfAssessment()).data
          if (!active) return
          if (session.assessment.status === 'scored') {
            navigate(`/results/${session.assessment.id}`, { replace: true })
            return
          }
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

  function goToResults() {
    if (selfMode) navigate(`/results/${assessmentId}`, { replace: true })
    else navigate(`/assessment/results?t=${encodeURIComponent(candidateToken || searchParams.get('t'))}`, { replace: true })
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
      if (err.response?.status === 409) { goToResults(); return false }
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
      if (selfMode) await assessmentsApi.submitSelfAssessment(assessmentId)
      else await candidateApi.submitAssessment()
      goToResults()
    } catch (err) {
      if (err.response?.status === 409) { goToResults(); return }
      setError(err.response?.data?.detail || 'Invio non riuscito. Verifica che tutte le domande siano complete.')
    } finally {
      setSaving(false)
    }
  }

  async function loadFromFile(e) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setError('')
    let parsed
    try {
      parsed = JSON.parse(await file.text())
    } catch {
      setError('Il file selezionato non è un JSON valido.')
      return
    }
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      setError('Il file selezionato non è un JSON valido.')
      return
    }
    const cleaned = {}
    for (const [questionId, value] of Object.entries(parsed)) {
      if (['A', 'B', 'C'].includes(value)) cleaned[String(questionId)] = value
    }
    setAnswers(cleaned)
    setSaving(true)
    try {
      for (let p = 0; p < pageCount; p += 1) {
        const batch = {}
        questions.slice(p * PAGE_SIZE, (p + 1) * PAGE_SIZE).forEach((q) => {
          if (cleaned[String(q.id)]) batch[String(q.id)] = cleaned[String(q.id)]
        })
        if (!Object.keys(batch).length) continue
        if (selfMode) await assessmentsApi.saveSelfAnswers(assessmentId, batch)
        else await candidateApi.saveAnswers(batch)
      }
      if (questions.every((q) => cleaned[String(q.id)])) {
        if (selfMode) await assessmentsApi.submitSelfAssessment(assessmentId)
        else await candidateApi.submitAssessment()
        goToResults()
        return
      }
      setPage(firstIncompletePage(cleaned, questions.length))
    } catch (err) {
      if (err.response?.status === 409) { goToResults(); return }
      setError(err.response?.data?.detail || 'Salvataggio delle risposte caricate non riuscito.')
    } finally {
      setSaving(false)
    }
  }

  function downloadAnswers() {
    const blob = new Blob([JSON.stringify(answers, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'risposte.json'
    a.click()
    URL.revokeObjectURL(url)
  }

  if (loading) return <div style={styles.center}>Caricamento questionario…</div>
  if (!questions.length) return <div style={styles.center}><p style={styles.error}>{error || 'Nessuna domanda disponibile.'}</p></div>

  return (
    <div style={styles.root}>
      <div style={styles.top}>
        <div><h1 style={styles.title}>Fai un test</h1><p style={styles.subtitle}>Pagina {page + 1} di {pageCount}</p></div>
        <div style={styles.topRight}>
          <div style={styles.progress}><ProgressBar value={Math.round(answered / questions.length * 100)} label={`${answered} / ${questions.length}`} /></div>
          <button style={styles.secondary} disabled={saving} onClick={() => fileInputRef.current?.click()}>Carica test</button>
          <input ref={fileInputRef} type="file" accept="application/json" style={styles.hiddenInput} onChange={loadFromFile} />
        </div>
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
        <div style={styles.navRight}>
          {page === pageCount - 1 && (
            <button style={styles.secondary} disabled={saving} onClick={downloadAnswers}>Scarica risposte (JSON)</button>
          )}
          {page < pageCount - 1
            ? <button style={styles.primary} disabled={saving} onClick={next}>{saving ? 'Salvataggio…' : 'Salva e continua →'}</button>
            : <button style={styles.submit} disabled={saving || answered !== questions.length} onClick={submit}>{saving ? 'Invio…' : 'Invia e mostra i risultati'}</button>}
        </div>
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
  topRight: { display: 'flex', alignItems: 'center', gap: 14 }, hiddenInput: { display: 'none' },
  grid: { display: 'grid', gap: 16 }, nav: { display: 'flex', justifyContent: 'space-between', marginTop: 24, gap: 12 },
  navRight: { display: 'flex', gap: 12 },
  primary: { background: '#6366f1', color: 'white', border: 0, borderRadius: 8, padding: '11px 17px', fontWeight: 700, cursor: 'pointer' },
  submit: { background: '#16a34a', color: 'white', border: 0, borderRadius: 8, padding: '11px 17px', fontWeight: 700, cursor: 'pointer' },
  secondary: { background: '#1e293b', color: '#cbd5e1', border: '1px solid #475569', borderRadius: 8, padding: '11px 17px', cursor: 'pointer' },
  error: { color: '#f87171', marginTop: 18 }, hint: { textAlign: 'center', color: '#64748b', fontSize: 12, marginTop: 14 },
}
