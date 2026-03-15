import { useParams, Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { getResult } from '../../services/resultsApi'
import PolarChart  from '../../components/PolarChart/PolarChart'
import ScoreTable  from '../../components/ScoreTable/ScoreTable'
import LMPSection  from '../../components/LMPSection/LMPSection'

export default function ResultsPage() {
  const { id } = useParams()

  const { data: result, isLoading, error } = useQuery({
    queryKey: ['result', id],
    queryFn: () => getResult(id).then((r) => r.data),
    enabled: !!id,
  })

  if (isLoading) return <p style={styles.muted}>Caricamento risultati…</p>
  if (error)     return <p style={styles.error}>Impossibile caricare i risultati per questo assessment.</p>
  if (!result)   return null

  const meta = [result.azienda, result.mansione, result.data, result.eta ? `${result.eta} anni` : null]
    .filter(Boolean).join(' · ')

  return (
    <div>
      <div style={styles.breadcrumb}>
        <Link to="/manager" style={styles.link}>← Assessments</Link>
        {' / '}
        <Link to={`/manager/assessments/${id}`} style={styles.link}>Dettagli</Link>
      </div>

      {/* Header */}
      <div style={styles.header}>
        <div>
          <p style={styles.brand}>STUDIO GR</p>
          <p style={styles.brandSub}>Sistema di Analisi e Comunicazione</p>
        </div>
        <div style={{ textAlign: 'right' }}>
          <p style={styles.personName}>{result.nominativo || '—'}</p>
          {meta && <p style={styles.personMeta}>{meta}</p>}
        </div>
      </div>

      {/* Polar Chart */}
      <div style={styles.card}>
        <h2 style={styles.sectionTitle}>Profilo Psicoattitudinale</h2>
        <PolarChart scores={result.scores} />
      </div>

      {/* Score Table */}
      <div style={styles.card}>
        <h2 style={styles.sectionTitle}>Punteggi per Caratteristica</h2>
        <ScoreTable scores={result.scores} />
      </div>

      {/* LMP Section */}
      <div style={styles.card}>
        <LMPSection
          leadership={result.leadership}
          maturita={result.maturita}
          potenziale_crescita={result.potenziale_crescita}
        />
      </div>

      {/* Raw data link for debug */}
      <details style={styles.details}>
        <summary style={styles.summary}>Dati JSON grezzi</summary>
        <pre style={styles.pre}>{JSON.stringify(result, null, 2)}</pre>
      </details>
    </div>
  )
}

const styles = {
  breadcrumb: { marginBottom: '20px', fontSize: '14px' },
  link: { color: '#94a3b8', textDecoration: 'none' },
  header: {
    display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start',
    padding: '0 0 20px', marginBottom: '24px', borderBottom: '2px solid #6366f1', flexWrap: 'wrap', gap: '12px',
  },
  brand: { color: '#6366f1', fontWeight: 800, fontSize: '22px', letterSpacing: '2px' },
  brandSub: { color: '#64748b', fontSize: '12px', marginTop: '2px' },
  personName: { fontSize: '22px', fontWeight: 700, color: '#f1f5f9' },
  personMeta: { color: '#94a3b8', fontSize: '13px', marginTop: '4px' },
  card: {
    background: '#1e293b', border: '1px solid #334155',
    borderRadius: '12px', padding: '24px', marginBottom: '20px',
  },
  sectionTitle: { fontSize: '15px', fontWeight: 700, color: '#e2e8f0', marginBottom: '20px' },
  details: { marginTop: '16px' },
  summary: { cursor: 'pointer', color: '#64748b', fontSize: '13px', padding: '8px 0' },
  pre: {
    background: '#0f172a', border: '1px solid #334155', borderRadius: '8px',
    padding: '16px', fontSize: '12px', color: '#94a3b8', overflowX: 'auto', marginTop: '8px',
  },
  muted: { color: '#64748b', fontSize: '14px' },
  error: { color: '#f87171', fontSize: '14px' },
}
