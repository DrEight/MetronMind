import { useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useAssessmentDetail, useUpdateLMP, useResendInvite } from '../../hooks/useAssessments'

function InfoRow({ label, value }) {
  return (
    <div style={styles.infoRow}>
      <span style={styles.infoLabel}>{label}</span>
      <span style={styles.infoValue}>{value || '—'}</span>
    </div>
  )
}

export default function AssessmentDetailPage() {
  const { id } = useParams()
  const { data: assessment, isLoading, error } = useAssessmentDetail(id)
  const updateLMP  = useUpdateLMP(id)
  const resendInvite = useResendInvite()

  const [lmp, setLmp] = useState({ leadership: '', maturita: '', potenziale_crescita: '' })
  const [lmpError, setLmpError]   = useState('')
  const [lmpSuccess, setLmpSuccess] = useState('')
  const [resendMsg, setResendMsg] = useState('')

  // Pre-fill LMP inputs once data loads
  const prefillLmp = () => {
    if (assessment && lmp.leadership === '') {
      setLmp({
        leadership: assessment.leadership ?? '',
        maturita: assessment.maturita ?? '',
        potenziale_crescita: assessment.potenziale_crescita ?? '',
      })
    }
  }
  if (assessment) prefillLmp()

  function handleLmpChange(field, val) {
    setLmp((p) => ({ ...p, [field]: val }))
    setLmpError('')
    setLmpSuccess('')
  }

  function handleLmpSubmit(e) {
    e.preventDefault()
    setLmpError('')
    setLmpSuccess('')
    const l = Number(lmp.leadership)
    const m = Number(lmp.maturita)
    const p = Number(lmp.potenziale_crescita)

    if ([l, m, p].some((v) => isNaN(v) || v < 0 || v > 100)) {
      setLmpError('I valori devono essere numeri tra 0 e 100.')
      return
    }
    if (l + m + p !== 100) {
      setLmpError(`La somma è ${l + m + p}. Deve essere esattamente 100.`)
      return
    }
    updateLMP.mutate(
      { leadership: l, maturita: m, potenziale_crescita: p },
      {
        onSuccess: () => setLmpSuccess('Pesi LMP salvati con successo.'),
        onError: (err) =>
          setLmpError(err.response?.data?.detail || 'Errore durante il salvataggio.'),
      }
    )
  }

  function handleResend() {
    setResendMsg('')
    resendInvite.mutate(id, {
      onSuccess: () => setResendMsg('Invito re-inviato con successo.'),
      onError: () => setResendMsg('Errore: impossibile re-inviare l\'invito.'),
    })
  }

  if (isLoading) return <p style={styles.muted}>Caricamento assessment…</p>
  if (error)     return <p style={styles.error}>Errore nel caricamento dell'assessment.</p>
  if (!assessment) return null

  const isScored = assessment.status === 'scored'

  return (
    <div>
      <div style={styles.breadcrumb}>
        <Link to="/manager" style={styles.link}>← Assessments</Link>
      </div>

      <h1 style={styles.h1}>{assessment.title}</h1>

      {/* Details card */}
      <div style={styles.card}>
        <h2 style={styles.sectionTitle}>Dettagli</h2>
        <InfoRow label="Candidato"    value={assessment.candidate_name} />
        <InfoRow label="Email"        value={assessment.candidate_email} />
        <InfoRow label="Stato"        value={assessment.status} />
        <InfoRow label="Creato il"    value={assessment.created_at ? new Date(assessment.created_at).toLocaleString('it-IT') : null} />
        <InfoRow label="Scade il"     value={assessment.expires_at  ? new Date(assessment.expires_at).toLocaleString('it-IT') : null} />
        {assessment.magic_link && (
          <div style={styles.infoRow}>
            <span style={styles.infoLabel}>Magic Link</span>
            <code style={styles.code}>{assessment.magic_link}</code>
          </div>
        )}
      </div>

      {/* Actions card */}
      <div style={styles.card}>
        <h2 style={styles.sectionTitle}>Azioni</h2>
        <div style={styles.actionsRow}>
          <button
            style={styles.btnSecondary}
            onClick={handleResend}
            disabled={resendInvite.isPending}
          >
            {resendInvite.isPending ? 'Invio…' : 'Re-invia Invito'}
          </button>
          {isScored && (
            <Link to={`/manager/results/${id}`} style={styles.btnSuccess}>
              Visualizza Risultati
            </Link>
          )}
        </div>
        {resendMsg && (
          <p style={resendMsg.startsWith('Errore') ? styles.error : styles.success}>
            {resendMsg}
          </p>
        )}
      </div>

      {/* LMP Form card */}
      <div style={styles.card}>
        <h2 style={styles.sectionTitle}>Pesi LMP</h2>
        <p style={styles.hint}>
          Imposta i pesi percentuali per Leadership, Maturità e Potenziale di crescita.
          La somma deve essere esattamente 100.
        </p>

        {lmpError   && <p style={styles.error}>{lmpError}</p>}
        {lmpSuccess && <p style={styles.success}>{lmpSuccess}</p>}

        <form onSubmit={handleLmpSubmit} style={styles.lmpForm}>
          {[
            { key: 'leadership',          label: 'Leadership' },
            { key: 'maturita',            label: 'Maturità' },
            { key: 'potenziale_crescita', label: 'Potenziale di crescita' },
          ].map(({ key, label }) => (
            <div key={key} style={styles.lmpField}>
              <label style={styles.label}>{label} (%)</label>
              <input
                type="number"
                min="0"
                max="100"
                step="1"
                style={styles.input}
                value={lmp[key]}
                onChange={(e) => handleLmpChange(key, e.target.value)}
                placeholder="0"
              />
            </div>
          ))}
          <div style={styles.lmpField}>
            <label style={styles.label}>Totale</label>
            <span style={styles.total}>
              {[lmp.leadership, lmp.maturita, lmp.potenziale_crescita]
                .map(Number).reduce((a, b) => (isNaN(b) ? a : a + b), 0)}%
            </span>
          </div>
          <button type="submit" style={styles.btnPrimary} disabled={updateLMP.isPending}>
            {updateLMP.isPending ? 'Salvataggio…' : 'Salva Pesi'}
          </button>
        </form>
      </div>
    </div>
  )
}

const styles = {
  breadcrumb: { marginBottom: '16px' },
  link: { color: '#94a3b8', fontSize: '14px', textDecoration: 'none' },
  h1: { fontSize: '24px', fontWeight: 800, color: '#f1f5f9', marginBottom: '20px' },
  card: {
    background: '#1e293b', border: '1px solid #334155',
    borderRadius: '12px', padding: '24px', marginBottom: '20px',
  },
  sectionTitle: { fontSize: '15px', fontWeight: 700, color: '#e2e8f0', marginBottom: '16px' },
  infoRow: { display: 'flex', gap: '16px', padding: '8px 0', borderBottom: '1px solid #1e293b', alignItems: 'center', flexWrap: 'wrap' },
  infoLabel: { minWidth: '140px', fontSize: '13px', color: '#64748b', fontWeight: 600 },
  infoValue: { fontSize: '14px', color: '#cbd5e1' },
  code: {
    background: '#0f172a', border: '1px solid #334155', borderRadius: '6px',
    padding: '4px 10px', fontFamily: 'monospace', fontSize: '12px', color: '#22d3ee',
    wordBreak: 'break-all',
  },
  actionsRow: { display: 'flex', gap: '12px', flexWrap: 'wrap', marginBottom: '12px' },
  btnPrimary: {
    background: '#6366f1', color: '#fff', border: 'none',
    borderRadius: '8px', padding: '9px 18px', fontSize: '14px', fontWeight: 700, cursor: 'pointer',
  },
  btnSecondary: {
    background: 'transparent', color: '#94a3b8', border: '1px solid #334155',
    borderRadius: '8px', padding: '9px 18px', fontSize: '14px', fontWeight: 600, cursor: 'pointer',
  },
  btnSuccess: {
    display: 'inline-block', background: 'rgba(34,197,94,0.15)', color: '#4ade80',
    border: '1px solid rgba(34,197,94,0.4)', borderRadius: '8px',
    padding: '9px 18px', fontSize: '14px', fontWeight: 600, textDecoration: 'none',
  },
  hint: { fontSize: '13px', color: '#64748b', marginBottom: '16px' },
  lmpForm: { display: 'flex', gap: '16px', flexWrap: 'wrap', alignItems: 'flex-end' },
  lmpField: { display: 'flex', flexDirection: 'column', gap: '6px', minWidth: '140px' },
  label: { fontSize: '12px', fontWeight: 600, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.5px' },
  input: {
    background: '#0f172a', border: '1px solid #334155', borderRadius: '8px',
    color: '#f1f5f9', padding: '9px 12px', fontSize: '16px', width: '100%',
  },
  total: { fontSize: '24px', fontWeight: 800, color: '#f1f5f9', paddingBottom: '8px' },
  error:   { color: '#f87171', fontSize: '13px', marginBottom: '8px' },
  success: { color: '#4ade80', fontSize: '13px', marginBottom: '8px' },
  muted:   { color: '#64748b', fontSize: '14px' },
}
