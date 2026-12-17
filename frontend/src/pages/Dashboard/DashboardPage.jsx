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

  const ownAssessments = assessments.filter(
    (a) => a.assessment_type === 'self' && a.manager_id === user?.id
  )
  const latestOwnScored = ownAssessments.find((a) => a.status === 'scored')
  const inProgressOwn = ownAssessments.find((a) => a.status !== 'scored')

  const isUserOnly = user?.role === 'user'

  function typeLabel(a) {
    if (a.assessment_type === 'invited') return 'Invitato'
    if (a.manager_id === user?.id) return 'Personale'
    return 'Team'
  }

  return (
    <div>
      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>Dashboard</h1>
          <p style={styles.subtitle}>
            {user?.role === 'admin'
              ? 'Tutti i profili della piattaforma'
              : user?.role === 'manager'
                ? 'Il tuo profilo personale e i profili del tuo team'
                : 'Consulta il tuo profilo psicoattitudinale e chatta con l\'AI'}
          </p>
        </div>
        <button style={styles.primary} onClick={() => navigate('/test')}>
          {inProgressOwn ? 'Riprendi il test' : 'Fai un nuovo test'}
        </button>
      </div>

      {/* Prominent Current Profile Card */}
      {latestOwnScored && (
        <div style={styles.profileHero}>
          <div>
            <span style={styles.heroEyebrow}>IL TUO PROFILO ATTUALE</span>
            <h2 style={styles.heroTitle}>{latestOwnScored.title}</h2>
            <p style={styles.heroSub}>
              Completato il {new Date(latestOwnScored.created_at).toLocaleDateString('it-IT')} ·
              Apri il tuo profilo per consultare l'analisi e fare domande all'AI.
            </p>
          </div>
          <button
            style={styles.heroBtn}
            onClick={() => navigate(`/results/${latestOwnScored.id}`)}
          >
            Apri profilo e chatta
          </button>
        </div>
      )}

      {/* Assessments / Profiles Table */}
      <div style={styles.card}>
        {isLoading && <p style={styles.muted}>Caricamento…</p>}
        {error && <p style={styles.error}>Impossibile caricare i test.</p>}
        {!isLoading && !error && (
          <div style={styles.scroll}>
            <table style={styles.table}>
              <thead>
                <tr>
                  {[
                    'Test',
                    ...(!isUserOnly ? ['Tipo', 'Soggetto'] : []),
                    ...(user?.role === 'admin' ? ['Proprietario'] : []),
                    'Stato',
                    'Data',
                    'Azioni',
                  ].map((h) => (
                    <th key={h} style={styles.th}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {assessments.length === 0 && (
                  <tr>
                    <td style={styles.empty} colSpan={7}>
                      Non hai ancora svolto alcun test. Clicca su "Fai un nuovo test" per iniziare.
                    </td>
                  </tr>
                )}
                {assessments.map((a) => (
                  <tr key={a.id}>
                    <td style={styles.td}>{a.title}</td>
                    {!isUserOnly && <td style={styles.td}>{typeLabel(a)}</td>}
                    {!isUserOnly && <td style={styles.td}>{a.candidate_name}</td>}
                    {user?.role === 'admin' && (
                      <td style={styles.td}>{a.owner_name || a.owner_email}</td>
                    )}
                    <td style={styles.td}>
                      <span
                        style={{
                          ...styles.badge,
                          ...(a.status === 'scored' ? styles.badgeDone : {}),
                        }}
                      >
                        {STATUS[a.status] || a.status}
                      </span>
                    </td>
                    <td style={styles.td}>
                      {new Date(a.created_at).toLocaleDateString('it-IT')}
                    </td>
                    <td style={styles.td}>
                      {a.assessment_type === 'self' &&
                        a.status !== 'scored' &&
                        a.manager_id === user?.id && (
                          <button style={styles.action} onClick={() => navigate('/test')}>
                            Riprendi
                          </button>
                        )}
                      {a.status === 'scored' && (
                        <button
                          style={styles.action}
                          onClick={() => navigate(`/results/${a.id}`)}
                        >
                          Apri profilo
                        </button>
                      )}
                      {!isUserOnly && a.assessment_type === 'invited' && (
                        <button
                          style={styles.secondary}
                          onClick={() => navigate(`/manager/assessments/${a.id}`)}
                        >
                          Dettagli
                        </button>
                      )}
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
  header: { display: 'flex', justifyContent: 'space-between', gap: 16, alignItems: 'center', marginBottom: 24, flexWrap: 'wrap' },
  title: { color: '#f1f5f9', fontSize: 28, marginBottom: 4 },
  subtitle: { color: '#94a3b8', fontSize: 14 },
  primary: { background: '#6366f1', color: 'white', border: 0, borderRadius: 8, padding: '10px 18px', fontWeight: 700, cursor: 'pointer' },
  profileHero: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 16,
    flexWrap: 'wrap',
    background: 'linear-gradient(135deg, rgba(99,102,241,0.16), rgba(34,197,94,0.1))',
    border: '1px solid rgba(99,102,241,0.4)',
    borderRadius: 12,
    padding: '20px 24px',
    marginBottom: 24,
  },
  heroEyebrow: {
    display: 'inline-block',
    fontSize: 11,
    fontWeight: 700,
    letterSpacing: '0.8px',
    color: '#a5b4fc',
    marginBottom: 6,
  },
  heroTitle: { color: '#f8fafc', fontSize: 20, fontWeight: 700, marginBottom: 4 },
  heroSub: { color: '#cbd5e1', fontSize: 13 },
  heroBtn: {
    background: '#22c55e',
    color: '#052e16',
    border: 0,
    borderRadius: 8,
    padding: '11px 20px',
    fontWeight: 700,
    fontSize: 14,
    cursor: 'pointer',
  },
  card: { background: '#1e293b', border: '1px solid #334155', borderRadius: 12, overflow: 'hidden' },
  scroll: { overflowX: 'auto' },
  table: { width: '100%', borderCollapse: 'collapse' },
  th: { textAlign: 'left', padding: '12px 14px', color: '#64748b', fontSize: 11, textTransform: 'uppercase', borderBottom: '1px solid #334155' },
  td: { padding: '13px 14px', color: '#cbd5e1', fontSize: 13, borderBottom: '1px solid #334155' },
  badge: { background: 'rgba(99,102,241,.15)', color: '#a5b4fc', borderRadius: 999, padding: '3px 8px', fontWeight: 700, fontSize: 11 },
  badgeDone: { background: 'rgba(34,197,94,.15)', color: '#4ade80' },
  action: { background: 'rgba(34,197,94,.15)', color: '#4ade80', border: '1px solid rgba(34,197,94,.4)', borderRadius: 6, padding: '5px 10px', cursor: 'pointer', marginRight: 6, fontWeight: 600 },
  secondary: { background: 'transparent', color: '#94a3b8', border: '1px solid #475569', borderRadius: 6, padding: '5px 9px', cursor: 'pointer' },
  muted: { color: '#64748b', padding: 16 },
  error: { color: '#f87171', padding: 16 },
  empty: { padding: 30, textAlign: 'center', color: '#64748b' },
}
