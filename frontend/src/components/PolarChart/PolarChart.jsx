import './PolarChart.css'
import {
  getTraitZone,
  TRAIT_ZONE_COLORS,
} from '../../utils/traitZones'

const TRAITS = [
  { code: 'STI', name: 'Stile di vita', family: 'planning' },
  { code: 'MOT', name: 'Motivazione', family: 'planning' },
  { code: 'CDF', name: 'Capacità di fronteggiare', family: 'planning' },
  { code: 'EFF', name: 'Efficienza', family: 'action' },
  { code: 'EFX', name: 'Efficacia', family: 'action' },
  { code: 'QNR', name: 'Quantità responsabilità', family: 'action' },
  { code: 'QLR', name: 'Qualità responsabilità', family: 'results' },
  { code: 'SVI', name: 'Spazio vitale', family: 'results' },
  { code: 'PAR', name: 'Partecipazione', family: 'results' },
]

const FAMILIES = [
  { key: 'planning', label: 'PIANIFICAZIONE', start: 0, end: 120, fill: '#fef9a7' },
  { key: 'action', label: 'AZIONE', start: 120, end: 240, fill: '#a5f3fc' },
  { key: 'results', label: 'RISULTATI', start: 240, end: 360, fill: '#bbf7d0' },
]

const COLORS = {
  chart: '#eef1f4',
  outPointArea: '#d1d5db',
  stressArea: '#9ca3af',
}

const SIZE = 760
const CX = SIZE / 2
const CY = SIZE / 2
const SCORE_R = 235
const FAMILY_INNER_R = 249
const FAMILY_OUTER_R = 278
const LMP_INNER_R = 288
const LMP_OUTER_R = 318
const LABEL_R = 343
const SECTOR_WIDTH = 40
const ZONE_WIDTH = 39
const SCORE_WEDGE_WIDTH = 32

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value))
}

function point(radius, angle) {
  const radians = ((angle - 90) * Math.PI) / 180
  return [CX + radius * Math.cos(radians), CY + radius * Math.sin(radians)]
}

function scoreRadius(value) {
  return (clamp(Number(value) || 0, 0, 200) / 200) * SCORE_R
}

function arcPath(innerRadius, outerRadius, startAngle, endAngle) {
  const [outerStartX, outerStartY] = point(outerRadius, startAngle)
  const [outerEndX, outerEndY] = point(outerRadius, endAngle)
  const [innerEndX, innerEndY] = point(innerRadius, endAngle)
  const [innerStartX, innerStartY] = point(innerRadius, startAngle)
  const largeArc = endAngle - startAngle > 180 ? 1 : 0

  if (innerRadius <= 0) {
    return [
      `M ${CX} ${CY}`,
      `L ${outerStartX} ${outerStartY}`,
      `A ${outerRadius} ${outerRadius} 0 ${largeArc} 1 ${outerEndX} ${outerEndY}`,
      'Z',
    ].join(' ')
  }

  return [
    `M ${outerStartX} ${outerStartY}`,
    `A ${outerRadius} ${outerRadius} 0 ${largeArc} 1 ${outerEndX} ${outerEndY}`,
    `L ${innerEndX} ${innerEndY}`,
    `A ${innerRadius} ${innerRadius} 0 ${largeArc} 0 ${innerStartX} ${innerStartY}`,
    'Z',
  ].join(' ')
}

function labelRotation(angle) {
  return angle > 180 ? angle - 360 : angle
}

function formatLabel(name) {
  if (name === 'Capacità di fronteggiare') return ['Capacità di', 'fronteggiare']
  if (name === 'Quantità responsabilità') return ['Quantità', 'responsabilità']
  if (name === 'Qualità responsabilità') return ['Qualità', 'responsabilità']
  if (name === 'Spazio vitale') return ['Spazio', 'vitale']
  return [name]
}

export default function PolarChart({
  scores,
  leadership,
  maturita,
  potenzialeCrescita,
  profileAnalysis,
}) {
  if (!scores || !profileAnalysis) return null

  const schematicita = clamp(Number(profileAnalysis.schematicita_threshold) || 0, 0, 200)
  const schematicitaR = scoreRadius(schematicita)
  const schematicitaColor = getTraitZone(profileAnalysis, 'SCH').color
  const lmpValues = [
    { key: 'maturita', label: 'Maturità', value: maturita, color: '#11d7df' },
    { key: 'crescita', label: 'Potenziale di crescita', value: potenzialeCrescita, color: '#1ee13e' },
    { key: 'leadership', label: 'Leadership', value: leadership, color: '#f5e72a' },
  ]
  const hasLmp = lmpValues.every(({ value }) => (
    value !== null
    && value !== undefined
    && value !== ''
    && Number.isFinite(Number(value))
  ))
  let lmpStart = 0

  return (
    <div className="profile-chart">
      <div className="profile-chart__brand">SISTEMA DI ANALISI E COMUNICAZIONE STUDIO GR©</div>

      <div className="profile-chart__summary">
        <span className="profile-chart__family-chip profile-chart__family-chip--results">RISULTATI</span>
        <div className="profile-chart__schematicita">
          <span>Schematicità</span>
          <strong>{schematicita}</strong>
        </div>
        <span className="profile-chart__family-chip profile-chart__family-chip--planning">PIANIFICAZIONE</span>
      </div>

      <svg
        className="profile-chart__svg"
        viewBox={`0 0 ${SIZE} ${SIZE}`}
        role="img"
        aria-labelledby="profile-chart-title profile-chart-description"
      >
        <title id="profile-chart-title">Grafico polare del profilo psicoattitudinale</title>
        <desc id="profile-chart-description">
          Nove tratti su una scala da zero a duecento, classificati nelle zone Out Point, Stress e Strength.
        </desc>

        <circle cx={CX} cy={CY} r={SCORE_R} fill={COLORS.chart} />

        {FAMILIES.map((family) => (
          <path
            key={family.key}
            d={arcPath(FAMILY_INNER_R, FAMILY_OUTER_R, family.start + 1, family.end - 1)}
            fill={family.fill}
          />
        ))}

        {hasLmp && lmpValues.map((item) => {
          const start = lmpStart
          const end = start + clamp(Number(item.value), 0, 100) * 3.6
          lmpStart = end
          return (
            <path
              key={item.key}
              d={arcPath(LMP_INNER_R, LMP_OUTER_R, start, end)}
              fill={item.color}
            />
          )
        })}

        {/* Backend-derived reference pie beneath every score triangle. */}
        {TRAITS.map((trait, index) => {
          const angle = SECTOR_WIDTH / 2 + index * SECTOR_WIDTH
          const startAngle = angle - ZONE_WIDTH / 2
          const endAngle = angle + ZONE_WIDTH / 2
          const analysis = profileAnalysis.traits[trait.code]

          return (
            <g key={`zones-${trait.code}`}>
              <path
                d={arcPath(0, scoreRadius(analysis.out_point_limit), startAngle, endAngle)}
                fill={COLORS.outPointArea}
                stroke="#ffffff"
                strokeWidth="1"
              />
              <path
                d={arcPath(
                  scoreRadius(analysis.out_point_limit),
                  scoreRadius(analysis.strength_threshold),
                  startAngle,
                  endAngle,
                )}
                fill={COLORS.stressArea}
                stroke="#ffffff"
                strokeWidth="1"
              />
            </g>
          )
        })}

        {TRAITS.map((trait, index) => {
          const value = clamp(Number(scores[trait.code]) || 0, 0, 200)
          const angle = SECTOR_WIDTH / 2 + index * SECTOR_WIDTH
          const state = getTraitZone(profileAnalysis, trait.code)
          return (
            <path
              key={trait.code}
              d={arcPath(
                0,
                scoreRadius(value),
                angle - SCORE_WEDGE_WIDTH / 2,
                angle + SCORE_WEDGE_WIDTH / 2,
              )}
              fill={state.color}
              stroke="#ffffff"
              strokeWidth="2"
            >
              <title>{`${trait.name}: ${value} — ${state.label}`}</title>
            </path>
          )
        })}

        {[50, 100, 150, 200].map((tick) => (
          <g key={tick}>
            <circle
              cx={CX}
              cy={CY}
              r={scoreRadius(tick)}
              fill="none"
              stroke="#a9d7e5"
              strokeWidth="1"
            />
            <text
              x={CX + 9}
              y={CY - scoreRadius(tick) + 15}
              className="profile-chart__tick"
            >
              {tick}
            </text>
          </g>
        ))}

        <circle
          cx={CX}
          cy={CY}
          r={schematicitaR}
          fill="none"
          stroke={schematicitaColor}
          strokeWidth="4"
        />

        {TRAITS.map((trait, index) => {
          const value = clamp(Number(scores[trait.code]) || 0, 0, 200)
          const angle = SECTOR_WIDTH / 2 + index * SECTOR_WIDTH
          const [valueX, valueY] = point((FAMILY_INNER_R + FAMILY_OUTER_R) / 2, angle)
          const [labelX, labelY] = point(LABEL_R, angle)
          const lines = formatLabel(trait.name)
          return (
            <g key={`label-${trait.code}`}>
              <text x={valueX} y={valueY} className="profile-chart__value">
                {value}
              </text>
              <text
                x={labelX}
                y={labelY}
                className="profile-chart__trait-label"
                transform={`rotate(${labelRotation(angle)} ${labelX} ${labelY})`}
              >
                {lines.map((line, lineIndex) => (
                  <tspan key={line} x={labelX} dy={lineIndex === 0 ? 0 : 15}>{line}</tspan>
                ))}
              </text>
            </g>
          )
        })}

        <circle cx={CX} cy={CY} r="3" fill="#64748b" />
      </svg>

      {hasLmp && (
        <div className="profile-chart__lmp">
          {[lmpValues[2], lmpValues[0], lmpValues[1]].map((item) => (
            <span key={item.key} style={{ '--metric-color': item.color }}>
              <i />
              {item.label}: <strong>{item.value}%</strong>
            </span>
          ))}
        </div>
      )}

      <div className="profile-chart__legend" aria-label="Legenda">
        <span><i style={{ background: TRAIT_ZONE_COLORS.out_point }} />Out Point (&lt; {profileAnalysis.out_point_limit})</span>
        <span><i style={{ background: TRAIT_ZONE_COLORS.stress_zone }} />Stress Zone (fino alla soglia del tratto)</span>
        <span><i style={{ background: TRAIT_ZONE_COLORS.strength_point }} />Strength Point (dalla soglia del tratto)</span>
        <span><i style={{ background: COLORS.outPointArea }} />Area Out Point</span>
        <span><i style={{ background: COLORS.stressArea }} />Area Stress</span>
      </div>
    </div>
  )
}
