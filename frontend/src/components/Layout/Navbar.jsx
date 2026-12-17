import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '../../store/authStore'
import { useAuth } from '../../hooks/useAuth'

const ROLE_LABELS = {
  admin: 'Admin',
  manager: 'Manager',
  user: 'Membro del team',
}

export default function Navbar() {
  const navigate = useNavigate()
  const user = useAuthStore((state) => state.user)
  const { logout } = useAuth()

  return (
    <nav style={styles.nav}>
      <div style={styles.brand}>
        <span style={styles.brandText}>MetronMind</span>
        <span style={styles.brandSub}>Assessment Platform</span>
      </div>

      <div style={styles.right}>
        {user && (
          <>
            <div style={styles.userInfo}>
              <span style={styles.userName}>{user.full_name || user.email}</span>
              <span style={styles.userRole}>{ROLE_LABELS[user.role] || user.role}</span>
            </div>
            <button
              style={styles.pwdBtn}
              onClick={() => navigate('/change-password')}
            >
              Cambia password
            </button>
            <button style={styles.logoutBtn} onClick={logout}>
              Esci
            </button>
          </>
        )}
      </div>
    </nav>
  )
}

const styles = {
  nav: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '0 24px',
    height: '56px',
    background: '#1e293b',
    borderBottom: '1px solid #334155',
    flexShrink: 0,
  },
  brand: {
    display: 'flex',
    alignItems: 'baseline',
    gap: '10px',
  },
  brandText: {
    color: '#6366f1',
    fontWeight: 800,
    fontSize: '18px',
    letterSpacing: '0.5px',
  },
  brandSub: {
    color: '#94a3b8',
    fontSize: '12px',
  },
  right: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
  },
  userInfo: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-end',
    marginRight: '4px',
  },
  userName: {
    fontSize: '14px',
    fontWeight: 600,
    color: '#f1f5f9',
  },
  userRole: {
    fontSize: '11px',
    color: '#94a3b8',
  },
  pwdBtn: {
    background: 'rgba(99, 102, 241, 0.12)',
    border: '1px solid rgba(99, 102, 241, 0.35)',
    borderRadius: '6px',
    color: '#c7d2fe',
    padding: '6px 12px',
    fontSize: '13px',
    fontWeight: 500,
    cursor: 'pointer',
  },
  logoutBtn: {
    background: 'transparent',
    border: '1px solid #334155',
    borderRadius: '6px',
    color: '#94a3b8',
    padding: '6px 14px',
    fontSize: '13px',
    cursor: 'pointer',
    transition: 'color 150ms',
  },
}
