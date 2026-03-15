/**
 * PolarChart
 *
 * SVG polar chart ported from visualize.html.
 * 10 sectors (one per trait), color-coded by value relative to SCH baseline.
 *
 * Color logic (based on the original 13-case scoring system):
 *   Red  (Out Point)   : value < 80
 *   Blue (Stress Zone) : 80 ≤ value < SCH
 *   Green (Strength)   : value ≥ SCH
 *
 * @param {{ SCH,STI,MOT,CDF,EFF,EFX,QNR,QLR,SVI,PAR: number }} scores
 */

const CHARS = ['SCH', 'STI', 'MOT', 'CDF', 'EFF', 'EFX', 'QNR', 'QLR', 'SVI', 'PAR']

// SVG coordinate constants
const CX = 350
const CY = 350
const MAX_R = 190
const MAX_SCORE = 200
const LABEL_R = 243
const GAP_DEG = 1.5

function scoreR(v) {
  return Math.max(0, (v / MAX_SCORE) * MAX_R)
}

function pt(radius, angleDeg) {
  const rad = ((angleDeg - 90) * Math.PI) / 180
  return [CX + radius * Math.cos(rad), CY + radius * Math.sin(rad)]
}

function slicePath(score, centerDeg) {
  const r = scoreR(score)
  if (r < 1) return `M${CX},${CY}`
  const a1 = centerDeg - 18 + GAP_DEG
  const a2 = centerDeg + 18 - GAP_DEG
  const [x1, y1] = pt(r, a1)
  const [x2, y2] = pt(r, a2)
  return `M${CX},${CY} L${x1.toFixed(1)},${y1.toFixed(1)} A${r.toFixed(1)},${r.toFixed(1)},0,0,1,${x2.toFixed(1)},${y2.toFixed(1)} Z`
}

function segColor(value, sch) {
  if (value < 80)  return '#d32f2f'  // red – Out Point
  if (value < sch) return '#1565c0'  // blue – Stress Zone
  return '#2e7d32'                   // green – Strength Point
}

export default function PolarChart({ scores }) {
  if (!scores) return null

  const sch  = scores.SCH
  const schR = scoreR(sch)
  const redR = scoreR(80)

  return (
    <div>
      {/* SVG Chart */}
      <div style={{ display: 'flex', justifyContent: 'center' }}>
        <svg viewBox="0 0 700 700" style={{ width: '100%', maxWidth: 560 }}>

          {/* Background circle */}
          <circle cx={CX} cy={CY} r={MAX_R} fill="#f5f5f5" stroke="#e0e0e0" strokeWidth="0.5" />

          {/* 80-point threshold ring */}
          <circle
            cx={CX} cy={CY} r={redR}
            fill="none" stroke="#d32f2f" strokeWidth="0.8"
            strokeDasharray="3,6" opacity="0.45"
          />

          {/* SCH reference area */}
          <circle cx={CX} cy={CY} r={schR} fill="#c0c0c0" opacity="0.38" />

          {/* Colored slices */}
          {CHARS.map((c, i) => (
            <path
              key={c}
              d={slicePath(scores[c], i * 36)}
              fill={segColor(scores[c], sch)}
              opacity="0.9"
            />
          ))}

          {/* Divider lines */}
          {CHARS.map((_, i) => {
            const [x, y] = pt(MAX_R, i * 36 - 18)
            return (
              <line
                key={i}
                x1={CX} y1={CY}
                x2={x.toFixed(1)} y2={y.toFixed(1)}
                stroke="white" strokeWidth="2"
              />
            )
          })}

          {/* SCH dashed reference circle */}
          <circle
            cx={CX} cy={CY} r={schR}
            fill="none" stroke="#333" strokeWidth="1.8"
            strokeDasharray="7,4"
          />

          {/* Outer border */}
          <circle cx={CX} cy={CY} r={MAX_R} fill="none" stroke="#aaa" strokeWidth="0.8" />

          {/* Center dot */}
          <circle cx={CX} cy={CY} r={3} fill="#666" />

          {/* Labels */}
          {CHARS.map((c, i) => {
            const deg = i * 36
            const [lx, ly] = pt(LABEL_R, deg)
            const score = scores[c]
            const col = segColor(score, sch)
            const anchor = lx > CX + 15 ? 'start' : lx < CX - 15 ? 'end' : 'middle'
            let baseY = ly
            if (ly < CY - 15) baseY = ly - 10
            else if (ly > CY + 15) baseY = ly + 4

            return (
              <g key={c}>
                <text x={lx} y={baseY} textAnchor={anchor} fontSize="12" fontWeight="700" fill="#333">
                  {c}
                </text>
                <text x={lx} y={baseY + 17} textAnchor={anchor} fontSize="15" fontWeight="800" fill={col}>
                  {score}
                </text>
              </g>
            )
          })}
        </svg>
      </div>

      {/* Legend */}
      <div style={styles.legend}>
        {[
          { color: '#d32f2f', label: 'Out Point (< 80)' },
          { color: '#1565c0', label: 'Stress Zone (80 – SCH)' },
          { color: '#2e7d32', label: 'Strength Point (≥ SCH)' },
          { color: '#c0c0c0', label: 'Zona SCH – cerchio di riferimento' },
        ].map(({ color, label }) => (
          <div key={label} style={styles.legendItem}>
            <div style={{ ...styles.swatch, background: color }} />
            <span>{label}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

const styles = {
  legend: {
    display: 'flex',
    justifyContent: 'center',
    flexWrap: 'wrap',
    gap: '20px',
    margin: '12px 0 20px',
  },
  legendItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '7px',
    fontSize: '12px',
    color: '#94a3b8',
  },
  swatch: {
    width: '14px',
    height: '14px',
    borderRadius: '3px',
    flexShrink: 0,
  },
}
