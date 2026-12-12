export const TRAIT_ZONE_COLORS = Object.freeze({
  out_point: '#ef2929',
  stress_zone: '#2563eb',
  strength_point: '#16c938',
})

export function getTraitZone(profileAnalysis, code) {
  const trait = profileAnalysis?.traits?.[code]
  if (!trait) return null
  return {
    ...trait,
    key: trait.zone,
    label: trait.zone_label,
    color: TRAIT_ZONE_COLORS[trait.zone],
  }
}
