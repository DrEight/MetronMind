/**
 * ScoreTable
 *
 * Tabular view of the 10 psychometric traits, ported from visualize.html.
 * Each row shows: code, full Italian name, score badge, and status label.
 *
 * @param {{ SCH,STI,MOT,CDF,EFF,EFX,QNR,QLR,SVI,PAR: number }} scores
 */

import { getTraitZone } from '../../utils/traitZones'

const CHARS = ['SCH', 'STI', 'MOT', 'CDF', 'EFF', 'EFX', 'QNR', 'QLR', 'SVI', 'PAR']

const NAMES = {
  SCH: 'Schematicità',
  STI: 'Stile di vita',
  MOT: 'Motivazione',
  CDF: 'Capacità di fronteggiare',
  EFF: 'Efficienza',
  EFX: 'Efficacia',
  QNR: 'Quantità responsabilità',
  QLR: 'Qualità responsabilità',
  SVI: 'Spazio vitale',
  PAR: 'Partecipazione',
}

export default function ScoreTable({ scores, profileAnalysis }) {
  if (!scores || !profileAnalysis) return null

  return (
    <div style={styles.wrapper}>
      <table style={styles.table}>
        <thead>
          <tr>
            <th style={styles.th}>Cod.</th>
            <th style={styles.th}>Caratteristica</th>
            <th style={{ ...styles.th, textAlign: 'center' }}>Punteggio</th>
            <th style={styles.th}>Stato</th>
          </tr>
        </thead>
        <tbody>
          {CHARS.map((c) => {
            const v = scores[c]
            const state = getTraitZone(profileAnalysis, c)
            return (
              <tr key={c} style={styles.row}>
                <td style={styles.td}>
                  <strong style={{ color: '#e2e8f0' }}>{c}</strong>
                </td>
                <td style={styles.td}>{NAMES[c]}</td>
                <td style={{ ...styles.td, textAlign: 'center' }}>
                  <span
                    style={{
                      ...styles.badge,
                      background: state.color,
                    }}
                  >
                    {v}
                  </span>
                </td>
                <td style={{ ...styles.td, color: state.color, fontWeight: 600 }}>
                  {state.label}
                  <small style={styles.threshold}>Soglia: {state.strength_threshold}</small>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

const styles = {
  wrapper: {
    overflowX: 'auto',
    borderRadius: '8px',
    border: '1px solid #334155',
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
    fontSize: '14px',
  },
  th: {
    background: '#1e3a5f',
    color: '#e2e8f0',
    padding: '10px 14px',
    textAlign: 'left',
    fontWeight: 600,
    fontSize: '13px',
    borderBottom: '1px solid #334155',
  },
  row: {},
  td: {
    padding: '9px 14px',
    borderBottom: '1px solid #1e293b',
    color: '#cbd5e1',
    verticalAlign: 'middle',
  },
  badge: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '46px',
    height: '26px',
    borderRadius: '4px',
    fontWeight: 700,
    color: 'white',
    fontSize: '13px',
  },
  threshold: {
    display: 'block',
    marginTop: '2px',
    color: '#64748b',
    fontSize: '11px',
    fontWeight: 400,
  },
}
