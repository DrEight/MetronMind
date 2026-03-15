/**
 * QuestionCard
 *
 * Displays a single assessment question with three radio options.
 *
 * @param {{ id: number, text: string }} question
 * @param {'A'|'B'|'C'|''} currentAnswer
 * @param {(questionId: number, value: 'A'|'B'|'C') => void} onAnswer
 * @param {'it'|'en'} lang
 */

const LABELS = {
  it: ['Sì / Sempre', 'Incerto / A volte', 'No / Mai'],
  en: ['Yes / Always', 'Uncertain / Sometimes', 'No / Never'],
}

const OPTIONS = ['A', 'B', 'C']

export default function QuestionCard({ question, currentAnswer, onAnswer, lang = 'it' }) {
  if (!question) return null

  const labels = LABELS[lang] || LABELS.it
  const questionLabel = lang === 'it' ? 'Domanda' : 'Question'

  return (
    <div style={styles.card}>
      <p style={styles.number}>{questionLabel} {question.id}</p>
      <p style={styles.text}>{question.text}</p>

      <div style={styles.options}>
        {OPTIONS.map((letter, i) => {
          const selected = currentAnswer === letter
          return (
            <label
              key={letter}
              style={{
                ...styles.option,
                ...(selected ? styles.optionSelected : {}),
              }}
            >
              <input
                type="radio"
                name={`question-${question.id}`}
                value={letter}
                checked={selected}
                onChange={() => onAnswer(question.id, letter)}
                style={styles.radio}
              />
              <span style={styles.letter}>{letter}</span>
              <span style={styles.optionLabel}>{labels[i]}</span>
            </label>
          )
        })}
      </div>
    </div>
  )
}

const styles = {
  card: {
    background: '#1e293b',
    border: '1px solid #334155',
    borderRadius: '14px',
    padding: '24px',
    boxShadow: '0 4px 24px rgba(0,0,0,0.3)',
  },
  number: {
    fontSize: '12px',
    fontWeight: 700,
    color: '#6366f1',
    textTransform: 'uppercase',
    letterSpacing: '0.8px',
    marginBottom: '10px',
  },
  text: {
    fontSize: '18px',
    lineHeight: 1.55,
    color: '#f1f5f9',
    marginBottom: '24px',
  },
  options: {
    display: 'grid',
    gap: '10px',
  },
  option: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '12px 16px',
    border: '1px solid #334155',
    borderRadius: '10px',
    cursor: 'pointer',
    transition: 'border-color 150ms, background 150ms',
    background: '#0f172a',
  },
  optionSelected: {
    borderColor: '#6366f1',
    background: 'rgba(99, 102, 241, 0.12)',
  },
  radio: {
    accentColor: '#6366f1',
    width: '16px',
    height: '16px',
    flexShrink: 0,
  },
  letter: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '26px',
    height: '26px',
    borderRadius: '6px',
    background: '#334155',
    color: '#e2e8f0',
    fontWeight: 700,
    fontSize: '13px',
    flexShrink: 0,
  },
  optionLabel: {
    fontSize: '15px',
    color: '#cbd5e1',
  },
}
