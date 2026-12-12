import { useNavigate } from 'react-router-dom'
import { useAssessmentList } from '../../hooks/useAssessments'
import { useAuthStore } from '../../store/authStore'

const STATUS = {
  invited: 'Invitato',
  in_progress: 'In corso',
  scored: 'Completato',
}

export default function DashboardPage() {
  const navigate = useNavigate()
  const user = useAuthStore((state) => state.user)
  const { data: assessments = [], isLoading, error } = useAssessmentList()

  return (
    <div>
      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>Dashboard</h1>
          <p style={styles.subtitle}>
            {user?.role === 'admin' ? 'Tutti i test della piattaforma' : 'I tuoi test personali e gli assessment invitati'}
          </p>
        </div>
        <button style={styles.primary} onClick={() => navigate('/test')}>Fai un test</button>
      </div>

      <div style={styles.card}>
        {isLoading && <p style={styles.muted}>Caricamento…</p>}
        {error && <p style={styles.error}>Impossibile caricare i test.</p>}
        {!isLoading && !error && (
          <div style={styles.scroll}>
            <table style={styles.table}>
              <thead><tr>
                {['Test', 'Tipo', 'Soggetto', ...(user?.role === 'admin' ? ['Proprietario'] : []), 'Stato', 'Data', 'Azioni'].map((h) =>
                  <th key={h} style={styles.th}>{h}</th>)}
              </tr></thead>
              <tbody>
                {assessments.length === 0 && <tr><td style={styles.empty} colSpan={7}>Nessun test disponibile.</td></tr>}
                {assessments.map((a) => (
                  <tr key={a.id}>
                    <td style={styles.td}>{a.title}</td>
                    <td style={styles.td}>{a.assessment_type === 'self' ? 'Personale' : 'Invitato'}</td>
                    <td style={styles.td}>{a.candidate_name}</td>
                    {user?.role === 'admin' && <td style={styles.td}>{a.owner_name || a.owner_email}</td>}
                    <td style={styles.td}><span style={styles.badge}>{STATUS[a.status] || a.status}</span></td>
                    <td style={styles.td}>{new Date(a.created_at).toLocaleDateString('it-IT')}</td>
                    <td style={styles.td}>
                      {a.assessment_type === 'self' && a.status !== 'scored' && a.manager_id === user?.id &&
                        <button style={styles.action} onClick={() => navigate('/test')}>Riprendi</button>}
                      {a.status === 'scored' &&
                        <button style={styles.action} onClick={() => navigate(`/results/${a.id}`)}>Risultati</button>}
                      {a.assessment_type === 'invited' &&
                        <button style={styles.secondary} onClick={() => navigate(`/manager/assessments/${a.id}`)}>Dettagli</button>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}

const styles = {
  header: { display: 'flex', justifyContent: 'space-between', gap: 16, alignItems: 'center', marginBottom: 24 },
  title: { color: '#f1f5f9', fontSize: 28, marginBottom: 4 },
  subtitle: { color: '#94a3b8', fontSize: 14 },
  primary: { background: '#6366f1', color: 'white', border: 0, borderRadius: 8, padding: '10px 18px', fontWeight: 700, cursor: 'pointer' },
  card: { background: '#1e293b', border: '1px solid #334155', borderRadius: 12, overflow: 'hidden' },
  scroll: { overflowX: 'auto' }, table: { width: '100%', borderCollapse: 'collapse' },
  th: { textAlign: 'left', padding: '12px 14px', color: '#64748b', fontSize: 11, textTransform: 'uppercase', borderBottom: '1px solid #334155' },
  td: { padding: '13px 14px', color: '#cbd5e1', fontSize: 13, borderBottom: '1px solid #334155' },
  badge: { background: 'rgba(99,102,241,.15)', color: '#a5b4fc', borderRadius: 999, padding: '3px 8px', fontWeight: 700, fontSize: 11 },
  action: { background: 'rgba(34,197,94,.15)', color: '#4ade80', border: '1px solid rgba(34,197,94,.4)', borderRadius: 6, padding: '5px 9px', cursor: 'pointer', marginRight: 6 },
  secondary: { background: 'transparent', color: '#94a3b8', border: '1px solid #475569', borderRadius: 6, padding: '5px 9px', cursor: 'pointer' },
  muted: { color: '#64748b', padding: 16 }, error: { color: '#f87171', padding: 16 },
  empty: { padding: 30, textAlign: 'center', color: '#64748b' },
}
