import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import * as teamApi from '../../services/teamApi'

function testStatusBadge(status) {
  if (!status) {
    return (
      <span style={{ ...styles.badge, background: 'rgba(148,163,184,0.15)', color: '#94a3b8' }}>
        Nessun test
      </span>
    )
  }
  const map = {
    in_progress: { label: 'In corso',   bg: 'rgba(34,211,238,0.15)', color: '#67e8f9' },
    scored:      { label: 'Completato', bg: 'rgba(34,197,94,0.15)',  color: '#4ade80' },
  }
  const s = map[status] || { label: status, bg: '#334155', color: '#94a3b8' }
  return (
    <span style={{ ...styles.badge, background: s.bg, color: s.color }}>
      {s.label}
    </span>
  )
}

export default function ManagerDashboardPage() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const { data: members = [], isLoading, error } = useQuery({
    queryKey: ['team'],
    queryFn: () => teamApi.listTeam().then((r) => r.data),
  })

  const [showForm, setShowForm] = useState(false)
  const [formData, setFormData] = useState({ full_name: '', email: '' })
  const [formError, setFormError] = useState('')
  const [createdCreds, setCreatedCreds] = useState(null)
  const [copied, setCopied] = useState(false)

  const createMutation = useMutation({
    mutationFn: (payload) => teamApi.createTeamMember(payload).then((r) => r.data),
    onSuccess: (created) => {
      queryClient.invalidateQueries({ queryKey: ['team'] })
      setShowForm(false)
      setFormData({ full_name: '', email: '' })
      setCreatedCreds({
        full_name: created.full_name,
        email: created.email,
        temporary_password: created.temporary_password,
      })
      setCopied(false)
    },
    onError: (err) => {
      setFormError(err.response?.data?.detail || 'Errore durante la creazione del membro.')
    },
  })

  const deactivateMutation = useMutation({
    mutationFn: (id) => teamApi.deactivateTeamMember(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['team'] })
    },
  })

  function handleCreate(e) {
    e.preventDefault()
    setFormError('')
    const { full_name, email } = formData
    if (!full_name.trim() || !email.trim()) {
      setFormError('Nome completo ed email sono obbligatori.')
      return
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setFormError('Email non valida.')
      return
    }
    createMutation.mutate({ full_name: full_name.trim(), email: email.trim() })
  }

  function handleDeactivate(id, name) {
    if (!window.confirm(`Disattivare l'account di "${name}"?`)) return
    deactivateMutation.mutate(id)
  }

  function copyPassword() {
    if (!createdCreds?.temporary_password) return
    navigator.clipboard?.writeText(createdCreds.temporary_password)
    setCopied(true)
  }

  const formatDate = (iso) =>
    iso ? new Date(iso).toLocaleDateString('it-IT') : '—'

  return (
    <div>
      <div style={styles.header}>
        <div>
          <h1 style={styles.h1}>Il mio team</h1>
          <p style={styles.subtitle}>
            Invita i membri del tuo team e consulta i loro profili completati
          </p>
        </div>
        <button
          style={styles.btnPrimary}
          onClick={() => { setShowForm((v) => !v); setFormError('') }}
        >
          {showForm ? 'Annulla' : '+ Invita membro del team'}
        </button>
      </div>

      {/* One-time Temporary Password Banner */}
      {createdCreds && (
        <div style={styles.credsBanner}>
          <div style={styles.credsHeader}>
            <div>
              <p style={styles.credsTitle}>
                Invito inviato a {createdCreds.full_name} ({createdCreds.email})
              </p>
              <p style={styles.credsSub}>
                Le credenziali sono state inviate via email. Al primo accesso dovrà cambiare obbligatoriamente la password temporanea.
              </p>
            </div>
            <button style={styles.btnClose} onClick={() => setCreatedCreds(null)}>
              Chiudi
            </button>
          </div>
          <div style={styles.credsBox}>
            <span style={styles.credsLabel}>Password temporanea (mostrata una sola volta):</span>
            <code style={styles.credsCode}>{createdCreds.temporary_password}</code>
            <button style={styles.btnCopy} onClick={copyPassword}>
              {copied ? 'Copiata!' : 'Copia'}
            </button>
          </div>
        </div>
      )}

      {/* Invite Team Member Form */}
      {showForm && (
        <div style={styles.formCard}>
          <h2 style={styles.formTitle}>Nuovo membro del team</h2>
          <p style={styles.formHint}>
            Verrà creato un account con password temporanea automatica e inviata un'email di benvenuto.
          </p>
          {formError && <p style={styles.error}>{formError}</p>}
          <form onSubmit={handleCreate} style={styles.form}>
            <div style={styles.row}>
              <div style={styles.fieldGroup}>
                <label style={styles.label}>Nome completo</label>
                <input
                  style={styles.input}
                  type="text"
                  placeholder="Mario Rossi"
                  value={formData.full_name}
                  onChange={(e) => setFormData((p) => ({ ...p, full_name: e.target.value }))}
                />
              </div>
              <div style={styles.fieldGroup}>
                <label style={styles.label}>Email</label>
                <input
                  style={styles.input}
                  type="email"
                  placeholder="mario.rossi@azienda.it"
                  value={formData.email}
                  onChange={(e) => setFormData((p) => ({ ...p, email: e.target.value }))}
                />
              </div>
            </div>
            <button type="submit" style={styles.btnPrimary} disabled={createMutation.isPending}>
              {createMutation.isPending ? 'Invio in corso…' : 'Crea account & Invia invito'}
            </button>
          </form>
        </div>
      )}

      {/* Team Members Table */}
      <div style={styles.tableCard}>
        {isLoading && <p style={styles.muted}>Caricamento…</p>}
        {error && <p style={{ ...styles.error, padding: '16px' }}>Errore nel caricamento del team.</p>}
        {!isLoading && !error && (
          <table style={styles.table}>
            <thead>
              <tr>
                {['Nome', 'Email', 'Account', 'Ultimo test', 'Data test', 'Azioni'].map((h) => (
                  <th key={h} style={styles.th}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {members.length === 0 && (
                <tr>
                  <td colSpan={6} style={{ ...styles.td, color: '#64748b', textAlign: 'center', padding: '28px' }}>
                    Nessun membro nel team. Invita il primo collaboratore con il pulsante in alto.
                  </td>
                </tr>
              )}
              {members.map((m) => (
                <tr key={m.id}>
                  <td style={styles.td}>{m.full_name}</td>
                  <td style={styles.td}>{m.email}</td>
                  <td style={styles.td}>
                    <span
                      style={{
                        ...styles.badge,
                        ...(m.is_active ? styles.badgeActive : styles.badgeInactive),
                      }}
                    >
                      {!m.is_active
                        ? 'Disattivo'
                        : m.must_change_password
                          ? 'In attesa primo accesso'
                          : 'Attivo'}
                    </span>
                  </td>
                  <td style={styles.td}>{testStatusBadge(m.latest_assessment_status)}</td>
                  <td style={styles.td}>{formatDate(m.latest_assessment_date)}</td>
                  <td style={styles.td}>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      {m.latest_assessment_status === 'scored' && m.latest_assessment_id && (
                        <button
                          style={styles.btnSuccess}
                          onClick={() => navigate(`/results/${m.latest_assessment_id}`)}
                        >
                          Vedi profilo
                        </button>
                      )}
                      {m.is_active && (
                        <button
                          style={styles.btnDanger}
                          onClick={() => handleDeactivate(m.id, m.full_name)}
                          disabled={deactivateMutation.isPending}
                        >
                          Disattiva
                        </button>
                      )}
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
  credsBanner: {
    background: 'rgba(34, 197, 94, 0.08)',
    border: '1px solid rgba(34, 197, 94, 0.35)',
    borderRadius: '12px',
    padding: '18px 20px',
    marginBottom: '24px',
  },
  credsHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: '12px',
    marginBottom: '12px',
  },
  credsTitle: { color: '#86efac', fontWeight: 700, fontSize: '15px', marginBottom: '4px' },
  credsSub: { color: '#cbd5e1', fontSize: '13px' },
  credsBox: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    flexWrap: 'wrap',
    background: '#0f172a',
    borderRadius: '8px',
    padding: '10px 14px',
  },
  credsLabel: { color: '#94a3b8', fontSize: '12px' },
  credsCode: {
    color: '#f8fafc',
    fontWeight: 700,
    fontSize: '15px',
    letterSpacing: '0.5px',
    fontFamily: 'monospace',
  },
  btnCopy: {
    background: '#6366f1',
    color: '#fff',
    border: 'none',
    borderRadius: '6px',
    padding: '5px 12px',
    fontSize: '12px',
    fontWeight: 600,
    cursor: 'pointer',
  },
  btnClose: {
    background: 'transparent',
    color: '#94a3b8',
    border: '1px solid #334155',
    borderRadius: '6px',
    padding: '4px 10px',
    fontSize: '12px',
    cursor: 'pointer',
  },
  formCard: {
    background: '#1e293b', border: '1px solid #334155',
    borderRadius: '12px', padding: '24px', marginBottom: '24px',
  },
  formTitle: { fontSize: '16px', fontWeight: 700, color: '#e2e8f0', marginBottom: '6px' },
  formHint: { fontSize: '13px', color: '#94a3b8', marginBottom: '16px' },
  form: { display: 'flex', flexDirection: 'column', gap: '16px' },
  row: { display: 'flex', gap: '16px', flexWrap: 'wrap' },
  fieldGroup: { display: 'flex', flexDirection: 'column', gap: '6px', flex: 1, minWidth: '220px' },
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
  badge: {
    display: 'inline-block', padding: '2px 8px', borderRadius: '999px',
    fontSize: '11px', fontWeight: 700,
  },
  badgeActive:   { background: 'rgba(34,197,94,0.15)', color: '#4ade80' },
  badgeInactive: { background: 'rgba(239,68,68,0.15)', color: '#f87171' },
  btnPrimary: {
    background: '#6366f1', color: '#fff', border: 'none',
    borderRadius: '8px', padding: '9px 18px', fontSize: '14px', fontWeight: 700, cursor: 'pointer',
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
