import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import * as authApi from '../../services/authApi'
import { useAuthStore } from '../../store/authStore'
import { useAuth } from '../../hooks/useAuth'

export default function ChangePasswordPage() {
  const navigate = useNavigate()
  const user = useAuthStore((state) => state.user)
  const setTokens = useAuthStore((state) => state.setTokens)
  const setUser = useAuthStore((state) => state.setUser)
  const { logout } = useAuth()

  const isForced = Boolean(user?.must_change_password)

  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setSuccess('')

    if (!currentPassword || !newPassword || !confirmPassword) {
      setError('Compila tutti i campi.')
      return
    }
    if (newPassword.length < 8) {
      setError('La nuova password deve contenere almeno 8 caratteri.')
      return
    }
    if (newPassword !== confirmPassword) {
      setError('Le nuove password non coincidono.')
      return
    }
    if (newPassword === currentPassword) {
      setError('La nuova password deve essere diversa da quella attuale.')
      return
    }

    setIsSubmitting(true)
    try {
      const { data } = await authApi.changePassword(currentPassword, newPassword)
      setTokens(data.access_token, data.refresh_token)
      setUser(data.user)
      setSuccess('Password aggiornata con successo!')
      setTimeout(() => {
        navigate('/dashboard', { replace: true })
      }, 600)
    } catch (err) {
      const detail = err.response?.data?.detail
      if (Array.isArray(detail) && detail[0]?.msg) {
        setError(detail[0].msg)
      } else {
        setError(detail || 'Impossibile aggiornare la password.')
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <div style={styles.brand}>
          <span style={styles.brandName}>MetronMind</span>
          <span style={styles.brandSub}>Assessment Platform</span>
        </div>

        <h1 style={styles.title}>
          {isForced ? 'Imposta la tua password' : 'Cambia password'}
        </h1>
        <p style={styles.subtitle}>
          {isForced
            ? 'Al primo accesso è obbligatorio sostituire la password temporanea con una password personale.'
            : 'Inserisci la password attuale e scegli una nuova password (almeno 8 caratteri).'}
        </p>

        {error && (
          <div style={styles.alertError} role="alert">
            {error}
          </div>
        )}
        {success && (
          <div style={styles.alertSuccess} role="status">
            {success}
          </div>
        )}

        <form onSubmit={handleSubmit} style={styles.form}>
          <div style={styles.formGroup}>
            <label style={styles.label} htmlFor="current-password">
              {isForced ? 'Password temporanea' : 'Password attuale'}
            </label>
            <input
              id="current-password"
              type="password"
              autoComplete="current-password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="••••••••"
              style={styles.input}
              disabled={isSubmitting}
            />
          </div>

          <div style={styles.formGroup}>
            <label style={styles.label} htmlFor="new-password">
              Nuova password
            </label>
            <input
              id="new-password"
              type="password"
              autoComplete="new-password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Minimo 8 caratteri"
              style={styles.input}
              disabled={isSubmitting}
            />
          </div>

          <div style={styles.formGroup}>
            <label style={styles.label} htmlFor="confirm-password">
              Conferma nuova password
            </label>
            <input
              id="confirm-password"
              type="password"
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Ripeti la nuova password"
              style={styles.input}
              disabled={isSubmitting}
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            style={{
              ...styles.submitBtn,
              ...(isSubmitting ? styles.submitBtnDisabled : {}),
            }}
          >
            {isSubmitting ? 'Aggiornamento…' : 'Salva nuova password'}
          </button>
        </form>

        <div style={styles.footer}>
          {isForced ? (
            <button style={styles.linkBtn} onClick={logout}>
              Esci dall'account
            </button>
          ) : (
            <button style={styles.linkBtn} onClick={() => navigate('/dashboard')}>
              ← Torna alla Dashboard
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

const styles = {
  page: {
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: '#0f172a',
    padding: '24px',
  },
  card: {
    background: '#1e293b',
    border: '1px solid #334155',
    borderRadius: '16px',
    padding: '40px 36px',
    width: '100%',
    maxWidth: '420px',
    boxShadow: '0 10px 40px rgba(0,0,0,0.5)',
  },
  brand: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    marginBottom: '24px',
  },
  brandName: {
    color: '#6366f1',
    fontWeight: 800,
    fontSize: '24px',
    letterSpacing: '0.5px',
  },
  brandSub: {
    color: '#64748b',
    fontSize: '12px',
    marginTop: '2px',
  },
  title: {
    fontSize: '22px',
    fontWeight: 700,
    color: '#f1f5f9',
    marginBottom: '8px',
  },
  subtitle: {
    fontSize: '14px',
    color: '#94a3b8',
    marginBottom: '24px',
    lineHeight: 1.5,
  },
  alertError: {
    background: 'rgba(239, 68, 68, 0.1)',
    border: '1px solid rgba(239, 68, 68, 0.4)',
    color: '#fca5a5',
    borderRadius: '8px',
    padding: '10px 14px',
    fontSize: '14px',
    marginBottom: '18px',
  },
  alertSuccess: {
    background: 'rgba(34, 197, 94, 0.1)',
    border: '1px solid rgba(34, 197, 94, 0.4)',
    color: '#86efac',
    borderRadius: '8px',
    padding: '10px 14px',
    fontSize: '14px',
    marginBottom: '18px',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
  },
  formGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
  },
  label: {
    fontSize: '12px',
    fontWeight: 600,
    color: '#94a3b8',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
  },
  input: {
    background: '#0f172a',
    border: '1px solid #334155',
    borderRadius: '8px',
    color: '#f1f5f9',
    padding: '10px 14px',
    fontSize: '15px',
    width: '100%',
  },
  submitBtn: {
    background: '#6366f1',
    color: '#fff',
    border: 'none',
    borderRadius: '8px',
    padding: '12px 24px',
    fontSize: '15px',
    fontWeight: 700,
    cursor: 'pointer',
    width: '100%',
    marginTop: '6px',
  },
  submitBtnDisabled: {
    opacity: 0.6,
    cursor: 'not-allowed',
  },
  footer: {
    marginTop: '20px',
    textAlign: 'center',
  },
  linkBtn: {
    background: 'transparent',
    border: 'none',
    color: '#94a3b8',
    fontSize: '13px',
    cursor: 'pointer',
    textDecoration: 'underline',
  },
}
