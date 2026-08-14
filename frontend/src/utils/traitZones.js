export const OUT_POINT_LIMIT = 80

export const STRENGTH_TARGETS = Object.freeze({
  SCH: 100,
  STI: 120,
  MOT: 120,
  CDF: 120,
  EFF: 170,
  EFX: 170,
  QNR: 100,
  QLR: 100,
  SVI: 100,
  PAR: 100,
})

export const TRAIT_ZONE_COLORS = Object.freeze({
  outPoint: '#ef2929',
  stress: '#2563eb',
  strength: '#16c938',
})

export function getTraitZone(code, value) {
  const score = Number(value) || 0
  const target = STRENGTH_TARGETS[code]

  if (score < OUT_POINT_LIMIT) {
    return { key: 'outPoint', label: 'Out Point', color: TRAIT_ZONE_COLORS.outPoint }
  }

  if (score < target) {
    return { key: 'stress', label: 'Stress Zone', color: TRAIT_ZONE_COLORS.stress }
  }

  return { key: 'strength', label: 'Strength Point', color: TRAIT_ZONE_COLORS.strength }
}
