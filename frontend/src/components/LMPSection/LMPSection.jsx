/**
 * LMPSection
 *
 * Stacked horizontal bar + summary cards for the three LMP dimensions.
 * Ported from visualize.html.
 *
 * @param {number} leadership          - % (0–100)
 * @param {number} maturita            - % (0–100)
 * @param {number} potenziale_crescita - % (0–100)
 *
 * Note: the three values should sum to 100.
 */
export default function LMPSection({ leadership, maturita, potenziale_crescita }) {
  const items = [
    { label: 'Leadership',             value: leadership,          color: '#1565c0' },
    { label: 'Maturità',               value: maturita,            color: '#6a1b9a' },
    { label: 'Potenziale di crescita', value: potenziale_crescita, color: '#2e7d32' },
  ]

  return (
    <div>
      <p style={styles.title}>Leadership · Maturità · Potenziale di crescita</p>

      {/* Stacked bar */}
      <div style={styles.bar}>
        {items.map(({ label, value, color }) => (
          <div
            key={label}
            style={{
              ...styles.segment,
              flexBasis: `${value ?? 0}%`,
              background: color,
            }}
          >
            {(value ?? 0) >= 10 ? `${value}%` : ''}
          </div>
        ))}
      </div>

      {/* Metric cards */}
      <div style={styles.cards}>
        {items.map(({ label, value, color }) => (
          <div
            key={label}
            style={{
              ...styles.card,
              background: `${color}18`,
              borderColor: `${color}55`,
            }}
          >
            <div style={{ ...styles.pct, color }}>{value ?? 0}%</div>
            <div style={styles.lbl}>{label}</div>
          </div>
        ))}
      </div>
    </div>
  )
}

const styles = {
  title: {
    fontSize: '15px',
    fontWeight: 700,
    color: '#e2e8f0',
    marginBottom: '14px',
  },
  bar: {
    display: 'flex',
    height: '36px',
    borderRadius: '6px',
    overflow: 'hidden',
    marginBottom: '18px',
  },
  segment: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: 700,
    fontSize: '13px',
    color: 'white',
  },
  cards: {
    display: 'flex',
    gap: '16px',
    flexWrap: 'wrap',
  },
  card: {
    flex: 1,
    minWidth: '120px',
    borderRadius: '8px',
    padding: '16px 12px',
    textAlign: 'center',
    border: '1px solid transparent',
  },
  pct: {
    fontSize: '34px',
    fontWeight: 800,
  },
  lbl: {
    fontSize: '12px',
    color: '#94a3b8',
    marginTop: '4px',
  },
}
