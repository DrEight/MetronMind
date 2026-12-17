import { NavLink } from 'react-router-dom'
import { useAuthStore } from '../../store/authStore'

const adminLinks = [
  { to: '/dashboard', label: 'Dashboard', exact: true },
  { to: '/test', label: 'Fai un test', exact: true },
  { to: '/admin', label: 'Gestione utenti', exact: true },
]

const managerLinks = [
  { to: '/dashboard', label: 'Dashboard', exact: true },
  { to: '/test', label: 'Fai un test', exact: true },
  { to: '/manager', label: 'Il mio team', exact: true },
]

const userLinks = [
  { to: '/dashboard', label: 'Dashboard', exact: true },
  { to: '/test', label: 'Fai un test', exact: true },
]

export default function Sidebar() {
  const user = useAuthStore((state) => state.user)
  const links =
    user?.role === 'admin'
      ? adminLinks
      : user?.role === 'manager'
        ? managerLinks
        : userLinks

  return (
    <aside style={styles.sidebar}>
      <nav>
        <ul style={styles.list}>
          {links.map(({ to, label, exact }) => (
            <li key={to}>
              <NavLink
                to={to}
                end={exact}
                style={({ isActive }) => ({
                  ...styles.link,
                  ...(isActive ? styles.linkActive : {}),
                })}
              >
                {label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </aside>
  )
}

const styles = {
  sidebar: {
    width: '220px',
    background: '#1e293b',
    borderRight: '1px solid #334155',
    padding: '16px 0',
    flexShrink: 0,
  },
  list: {
    listStyle: 'none',
    display: 'flex',
    flexDirection: 'column',
    gap: '2px',
  },
  link: {
    display: 'block',
    padding: '10px 20px',
    fontSize: '14px',
    fontWeight: 500,
    color: '#94a3b8',
    textDecoration: 'none',
    borderRadius: '6px',
    margin: '0 8px',
    transition: 'background 150ms, color 150ms',
  },
  linkActive: {
    background: 'rgba(99, 102, 241, 0.15)',
    color: '#a5b4fc',
  },
}
