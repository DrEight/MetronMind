/**
 * ProgressBar
 * @param {number} value  - 0–100
 * @param {string} label  - optional text label
 */
export default function ProgressBar({ value = 0, label }) {
  const clamped = Math.min(100, Math.max(0, value))

  return (
    <div style={styles.wrapper}>
      {label && <span style={styles.label}>{label}</span>}
      <div style={styles.track}>
        <div
          style={{
            ...styles.fill,
            width: `${clamped}%`,
          }}
          role="progressbar"
          aria-valuenow={clamped}
          aria-valuemin={0}
          aria-valuemax={100}
        />
      </div>
      <span style={styles.pct}>{clamped}%</span>
    </div>
  )
}

const styles = {
  wrapper: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    width: '100%',
  },
  label: {
    fontSize: '13px',
    color: '#94a3b8',
    whiteSpace: 'nowrap',
    minWidth: '80px',
  },
  track: {
    flex: 1,
    height: '10px',
    background: '#1e293b',
    borderRadius: '999px',
    overflow: 'hidden',
    border: '1px solid #334155',
  },
  fill: {
    height: '100%',
    background: 'linear-gradient(90deg, #6366f1, #22d3ee)',
    borderRadius: '999px',
    transition: 'width 300ms ease',
  },
  pct: {
    fontSize: '13px',
    color: '#94a3b8',
    minWidth: '36px',
    textAlign: 'right',
  },
}
