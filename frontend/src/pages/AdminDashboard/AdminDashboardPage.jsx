import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import * as usersApi from '../../services/usersApi'

export default function AdminDashboardPage() {
  const queryClient = useQueryClient()
  const [showForm, setShowForm] = useState(false)
  const [formData, setFormData] = useState({ full_name: '', email: '', password: '' })
  const [formError, setFormError] = useState('')

  const { data: users = [], isLoading, error } = useQuery({
    queryKey: ['users'],
    queryFn: () => usersApi.listUsers().then((r) => r.data),
  })

  const createMutation = useMutation({
    mutationFn: (payload) => usersApi.createUser(payload).then((r) => r.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] })
      setShowForm(false)
      setFormData({ full_name: '', email: '', password: '' })
    },
    onError: (err) => {
      setFormError(
        err.response?.data?.detail || 'Errore durante la creazione.'
      )
    },
  })

  const deleteMutation = useMutation({
    mutationFn: (id) => usersApi.deleteUser(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] })
    },
  })

  function handleCreate(e) {
    e.preventDefault()
    setFormError('')
    if (!formData.full_name || !formData.email || !formData.password) {
      setFormError('Tutti i campi sono obbligatori.')
      return
    }
    createMutation.mutate({ ...formData, role: 'manager' })
  }

  function handleDelete(id, name) {
    if (!window.confirm(`Eliminare il manager "${name}"?`)) return
    deleteMutation.mutate(id)
  }

  const loadErrorMessage = error && (
    error.response?.data?.detail ||
    error.response?.data?.message ||
    (error.response?.status
      ? `Errore ${error.response.status} nel caricamento degli utenti.`
      : 'Impossibile contattare il server.')
  )

  return (
    <div>
      <div style={styles.header}>
        <div>
          <h1 style={styles.h1}>User Management</h1>
          <p style={styles.subtitle}>Gestisci gli account manager della piattaforma</p>
        </div>
        <button
          style={styles.btnPrimary}
          onClick={() => { setShowForm((v) => !v); setFormError('') }}
        >
          {showForm ? 'Annulla' : '+ Nuovo Manager'}
        </button>
      </div>

      {/* Create Manager Form */}
      {showForm && (
        <div style={styles.formCard}>
          <h2 style={styles.formTitle}>Crea Manager</h2>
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
                  placeholder="mario@azienda.it"
                  value={formData.email}
                  onChange={(e) => setFormData((p) => ({ ...p, email: e.target.value }))}
                />
              </div>
              <div style={styles.fieldGroup}>
                <label style={styles.label}>Password temporanea</label>
                <input
                  style={styles.input}
                  type="password"
                  placeholder="••••••••"
                  value={formData.password}
                  onChange={(e) => setFormData((p) => ({ ...p, password: e.target.value }))}
                />
              </div>
            </div>
            <button
              type="submit"
              style={styles.btnPrimary}
              disabled={createMutation.isPending}
            >
              {createMutation.isPending ? 'Creazione…' : 'Crea Manager'}
            </button>
          </form>
        </div>
      )}

      {/* Users Table */}
      <div style={styles.tableCard}>
        {isLoading && <p style={styles.muted}>Caricamento…</p>}
        {error && <p style={{ ...styles.error, padding: '16px' }}>{loadErrorMessage}</p>}
        {!isLoading && !error && (
          <table style={styles.table}>
            <thead>
              <tr>
                {['Nome', 'Email', 'Ruolo', 'Stato', 'Azioni'].map((h) => (
                  <th key={h} style={styles.th}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {users.length === 0 && (
                <tr>
                  <td colSpan={5} style={{ ...styles.td, color: '#64748b', textAlign: 'center' }}>
                    Nessun utente trovato.
                  </td>
                </tr>
              )}
              {users.map((u) => (
                <tr key={u.id}>
                  <td style={styles.td}>{u.full_name || '—'}</td>
                  <td style={styles.td}>{u.email}</td>
                  <td style={styles.td}>
                    <span style={{ ...styles.badge, ...(u.role === 'admin' ? styles.badgeAdmin : styles.badgeManager) }}>
                      {u.role}
                    </span>
                  </td>
                  <td style={styles.td}>
                    <span style={{ ...styles.badge, ...(u.is_active ? styles.badgeActive : styles.badgeInactive) }}>
                      {u.is_active ? 'Attivo' : 'Disattivo'}
                    </span>
                  </td>
                  <td style={styles.td}>
                    <button
                      style={styles.btnDanger}
                      onClick={() => handleDelete(u.id, u.full_name || u.email)}
                      disabled={deleteMutation.isPending}
                    >
                      Elimina
                    </button>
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
    display: 'flex',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: '28px',
    flexWrap: 'wrap',
    gap: '16px',
  },
  h1: {
    fontSize: '26px',
    fontWeight: 800,
    color: '#f1f5f9',
    marginBottom: '4px',
  },
  subtitle: { fontSize: '14px', color: '#94a3b8' },
  formCard: {
    background: '#1e293b',
    border: '1px solid #334155',
    borderRadius: '12px',
    padding: '24px',
    marginBottom: '24px',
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
  tableCard: {
    background: '#1e293b',
    border: '1px solid #334155',
    borderRadius: '12px',
    overflow: 'hidden',
  },
  table: { width: '100%', borderCollapse: 'collapse' },
  th: {
    textAlign: 'left', padding: '12px 16px', fontSize: '12px',
    fontWeight: 600, color: '#64748b', textTransform: 'uppercase',
    letterSpacing: '0.5px', borderBottom: '1px solid #334155',
  },
  td: { padding: '12px 16px', borderBottom: '1px solid #1e293b', color: '#cbd5e1', fontSize: '14px' },
  badge: {
    display: 'inline-block', padding: '2px 8px', borderRadius: '999px',
    fontSize: '11px', fontWeight: 700,
  },
  badgeAdmin:    { background: 'rgba(99,102,241,0.2)',  color: '#a5b4fc' },
  badgeManager:  { background: 'rgba(34,211,238,0.15)', color: '#67e8f9' },
  badgeActive:   { background: 'rgba(34,197,94,0.15)',  color: '#4ade80' },
  badgeInactive: { background: 'rgba(239,68,68,0.15)',  color: '#f87171' },
  btnPrimary: {
    background: '#6366f1', color: '#fff', border: 'none',
    borderRadius: '8px', padding: '9px 18px', fontSize: '14px',
    fontWeight: 700, cursor: 'pointer',
  },
  btnDanger: {
    background: 'transparent', color: '#f87171', border: '1px solid #ef4444',
    borderRadius: '6px', padding: '5px 12px', fontSize: '12px',
    fontWeight: 600, cursor: 'pointer',
  },
  error: { color: '#f87171', fontSize: '13px', marginBottom: '12px' },
  muted: { color: '#64748b', padding: '16px', fontSize: '14px' },
}
