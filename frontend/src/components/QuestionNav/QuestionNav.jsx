/**
 * QuestionNav
 *
 * Grid of 256 numbered chips. Each chip is coloured by its state:
 *  - current     → accent (indigo) with ring
 *  - answered    → teal/success
 *  - unanswered  → muted gray
 *
 * @param {number}   total          - total number of questions (default 256)
 * @param {number}   currentIndex   - zero-based index of the current question
 * @param {Record<number,'A'|'B'|'C'>} answers - answered question ids
 * @param {(index: number) => void}  onNavigate - called with zero-based index
 */
export default function QuestionNav({
  total = 256,
  currentIndex = 0,
  answers = {},
  onNavigate,
}) {
  const answeredCount = Object.keys(answers).length

  return (
    <div style={styles.wrapper}>
      <p style={styles.summary}>
        {answeredCount} / {total} risposte
      </p>
      <div style={styles.grid}>
        {Array.from({ length: total }, (_, i) => {
          const questionId = i + 1
          const isAnswered = !!answers[questionId]
          const isCurrent = i === currentIndex

          return (
            <button
              key={i}
              title={`Domanda ${questionId}`}
              onClick={() => onNavigate && onNavigate(i)}
              style={{
                ...styles.chip,
                ...(isCurrent
                  ? styles.chipCurrent
                  : isAnswered
                  ? styles.chipAnswered
                  : styles.chipUnanswered),
              }}
              aria-label={`Domanda ${questionId}${isAnswered ? ' (risposta data)' : ''}`}
              aria-current={isCurrent ? 'step' : undefined}
            >
              {questionId}
            </button>
          )
        })}
      </div>
    </div>
  )
}

const styles = {
  wrapper: {
    padding: '16px',
    overflowY: 'auto',
    height: '100%',
  },
  summary: {
    fontSize: '12px',
    color: '#94a3b8',
    marginBottom: '12px',
    fontWeight: 600,
  },
  grid: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '5px',
  },
  chip: {
    width: '30px',
    height: '28px',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: '6px',
    border: '1px solid transparent',
    fontSize: '11px',
    fontWeight: 600,
    cursor: 'pointer',
    transition: 'background 120ms, border-color 120ms',
    lineHeight: 1,
  },
  chipUnanswered: {
    background: '#1e293b',
    borderColor: '#334155',
    color: '#64748b',
  },
  chipAnswered: {
    background: 'rgba(34, 197, 94, 0.18)',
    borderColor: 'rgba(34, 197, 94, 0.4)',
    color: '#4ade80',
  },
  chipCurrent: {
    background: '#6366f1',
    borderColor: '#818cf8',
    color: '#fff',
    boxShadow: '0 0 0 2px rgba(99,102,241,0.45)',
  },
}
