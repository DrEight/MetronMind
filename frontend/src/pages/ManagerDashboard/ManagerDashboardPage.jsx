import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  useAssessmentList,
  useCreateAssessment,
  useDeleteAssessment,
} from '../../hooks/useAssessments'

function statusBadge(status) {
  const map = {
    pending:    { label: 'In attesa',    bg: 'rgba(245,158,11,0.15)',  color: '#fcd34d' },
    in_progress:{ label: 'In corso',     bg: 'rgba(34,211,238,0.15)',  color: '#67e8f9' },
    submitted:  { label: 'Inviato',      bg: 'rgba(99,102,241,0.15)',  color: '#a5b4fc' },
    scored:     { label: 'Completato',   bg: 'rgba(34,197,94,0.15)',   color: '#4ade80' },
    expired:    { label: 'Scaduto',      bg: 'rgba(239,68,68,0.15)',   color: '#f87171' },
  }
  const s = map[status] || { label: status, bg: '#334155', color: '#94a3b8' }
  return (
    <span style={{
      display: 'inline-block', padding: '2px 8px',
      borderRadius: '999px', fontSize: '11px', fontWeight: 700,
      background: s.bg, color: s.color,
    }}>
      {s.label}
    </span>
  )
}

export default function ManagerDashboardPage() {
  const navigate = useNavigate()
  const { data: allAssessments = [], isLoading, error } = useAssessmentList()
  const assessments = allAssessments.filter((a) => a.assessment_type !== 'self')
  const createMutation = useCreateAssessment()
  const deleteMutation = useDeleteAssessment()

  const [showForm, setShowForm] = useState(false)
  const [formData, setFormData] = useState({ title: '', candidate_name: '', candidate_email: '' })
  const [formError, setFormError] = useState('')

  function handleCreate(e) {
    e.preventDefault()
    setFormError('')
    const { title, candidate_name, candidate_email } = formData
    if (!title || !candidate_name || !candidate_email) {
      setFormError('Tutti i campi sono obbligatori.')
      return
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(candidate_email)) {
      setFormError('Email candidato non valida.')
      return
    }
    createMutation.mutate(formData, {
      onSuccess: () => {
        setShowForm(false)
        setFormData({ title: '', candidate_name: '', candidate_email: '' })
      },
      onError: (err) => {
        setFormError(err.response?.data?.detail || 'Errore durante la creazione.')
      },
    })
  }

  function handleDelete(id, title) {
    if (!window.confirm(`Eliminare l'assessment "${title}"? Questa operazione è irreversibile.`)) return
    deleteMutation.mutate(id)
  }

  const formatDate = (iso) =>
    iso ? new Date(iso).toLocaleDateString('it-IT') : '—'

  return (
    <div>
      <div style={styles.header}>
        <div>
          <h1 style={styles.h1}>Assessments</h1>
          <p style={styles.subtitle}>Gestisci le valutazioni dei candidati</p>
        </div>
        <button
          style={styles.btnPrimary}
          onClick={() => { setShowForm((v) => !v); setFormError('') }}
        >
          {showForm ? 'Annulla' : '+ Nuovo Assessment'}
        </button>
      </div>

      {/* Create Form */}
      {showForm && (
        <div style={styles.formCard}>
          <h2 style={styles.formTitle}>Nuovo Assessment</h2>
          {formError && <p style={styles.error}>{formError}</p>}
          <form onSubmit={handleCreate} style={styles.form}>
            <div style={styles.row}>
              <div style={styles.fieldGroup}>
                <label style={styles.label}>Titolo assessment</label>
                <input
                  style={styles.input}
                  type="text"
                  placeholder="Es. Selezione Area Sales Q1"
                  value={formData.title}
                  onChange={(e) => setFormData((p) => ({ ...p, title: e.target.value }))}
                />
              </div>
              <div style={styles.fieldGroup}>
                <label style={styles.label}>Nome candidato</label>
                <input
                  style={styles.input}
                  type="text"
                  placeholder="Mario Rossi"
                  value={formData.candidate_name}
                  onChange={(e) => setFormData((p) => ({ ...p, candidate_name: e.target.value }))}
                />
              </div>
              <div style={styles.fieldGroup}>
                <label style={styles.label}>Email candidato</label>
                <input
                  style={styles.input}
                  type="email"
                  placeholder="mario.rossi@mail.it"
                  value={formData.candidate_email}
                  onChange={(e) => setFormData((p) => ({ ...p, candidate_email: e.target.value }))}
                />
              </div>
            </div>
            <button type="submit" style={styles.btnPrimary} disabled={createMutation.isPending}>
              {createMutation.isPending ? 'Creazione…' : 'Crea & Invia Invito'}
            </button>
          </form>
        </div>
      )}

      {/* Table */}
      <div style={styles.tableCard}>
        {isLoading && <p style={styles.muted}>Caricamento…</p>}
        {error   && <p style={styles.error}>Errore nel caricamento degli assessment.</p>}
        {!isLoading && !error && (
          <table style={styles.table}>
            <thead>
              <tr>
                {['Titolo', 'Candidato', 'Email', 'Stato', 'Creato', 'Azioni'].map((h) => (
                  <th key={h} style={styles.th}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {assessments.length === 0 && (
                <tr>
                  <td colSpan={6} style={{ ...styles.td, color: '#64748b', textAlign: 'center' }}>
                    Nessun assessment. Crea il primo con il pulsante in alto.
                  </td>
                </tr>
              )}
              {assessments.map((a) => (
                <tr key={a.id}>
                  <td style={styles.td}>{a.title}</td>
                  <td style={styles.td}>{a.candidate_name || '—'}</td>
                  <td style={styles.td}>{a.candidate_email}</td>
                  <td style={styles.td}>{statusBadge(a.status)}</td>
                  <td style={styles.td}>{formatDate(a.created_at)}</td>
                  <td style={styles.td}>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button
                        style={styles.btnView}
                        onClick={() => navigate(`/manager/assessments/${a.id}`)}
                      >
                        Dettagli
                      </button>
                      {a.status === 'scored' && (
                        <button
                          style={styles.btnSuccess}
                          onClick={() => navigate(`/manager/results/${a.id}`)}
                        >
                          Risultati
                        </button>
                      )}
                      <button
                        style={styles.btnDanger}
                        onClick={() => handleDelete(a.id, a.title)}
                        disabled={deleteMutation.isPending}
                      >
                        Elimina
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}

const styles = {
  header: {
    display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between',
    marginBottom: '28px', flexWrap: 'wrap', gap: '16px',
  },
  h1: { fontSize: '26px', fontWeight: 800, color: '#f1f5f9', marginBottom: '4px' },
  subtitle: { fontSize: '14px', color: '#94a3b8' },
  formCard: {
    background: '#1e293b', border: '1px solid #334155',
    borderRadius: '12px', padding: '24px', marginBottom: '24px',
  },
  formTitle: { fontSize: '16px', fontWeight: 700, color: '#e2e8f0', marginBottom: '16px' },
  form: { display: 'flex', flexDirection: 'column', gap: '16px' },
  row: { display: 'flex', gap: '16px', flexWrap: 'wrap' },
  fieldGroup: { display: 'flex', flexDirection: 'column', gap: '6px', flex: 1, minWidth: '200px' },
  label: { fontSize: '12px', fontWeight: 600, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.5px' },
  input: {
    background: '#0f172a', border: '1px solid #334155', borderRadius: '8px',
    color: '#f1f5f9', padding: '9px 12px', fontSize: '14px', width: '100%',
  },
  tableCard: { background: '#1e293b', border: '1px solid #334155', borderRadius: '12px', overflow: 'hidden' },
  table: { width: '100%', borderCollapse: 'collapse' },
  th: {
    textAlign: 'left', padding: '12px 16px', fontSize: '12px', fontWeight: 600,
    color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.5px', borderBottom: '1px solid #334155',
  },
  td: { padding: '12px 16px', borderBottom: '1px solid #1e293b', color: '#cbd5e1', fontSize: '14px' },
  btnPrimary: {
    background: '#6366f1', color: '#fff', border: 'none',
    borderRadius: '8px', padding: '9px 18px', fontSize: '14px', fontWeight: 700, cursor: 'pointer',
  },
  btnView: {
    background: 'transparent', color: '#94a3b8', border: '1px solid #334155',
    borderRadius: '6px', padding: '5px 10px', fontSize: '12px', fontWeight: 600, cursor: 'pointer',
  },
  btnSuccess: {
    background: 'rgba(34,197,94,0.15)', color: '#4ade80', border: '1px solid rgba(34,197,94,0.4)',
    borderRadius: '6px', padding: '5px 10px', fontSize: '12px', fontWeight: 600, cursor: 'pointer',
  },
  btnDanger: {
    background: 'transparent', color: '#f87171', border: '1px solid #ef4444',
    borderRadius: '6px', padding: '5px 10px', fontSize: '12px', fontWeight: 600, cursor: 'pointer',
  },
  error: { color: '#f87171', fontSize: '13px', marginBottom: '12px' },
  muted: { color: '#64748b', padding: '16px', fontSize: '14px' },
}
