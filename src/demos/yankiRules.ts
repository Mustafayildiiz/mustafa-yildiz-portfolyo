/** Yankı's scoring, as in its own scoring module: three sub-scores, then a weighted overall score. */
export type Severity = 'critical' | 'important' | 'moderate' | 'low'
export type Module = 'rule' | 'alt' | 'keyboard'
export type FindingId = 'contrast' | 'label' | 'lang' | 'alt' | 'vague' | 'div' | 'outline' | 'skip'
export type Finding = { id: FindingId; module: Module; severity: Severity; confidence: number; review: boolean; wcag: string }
export type AltChoice = 'missing' | 'file' | 'lake' | 'vehicle' | 'good'
export type Page = { textColor: string; label: boolean; lang: boolean; alt: AltChoice; clearLink: boolean; realButton: boolean; outline: boolean; skipLink: boolean }

export const severityWeight: Record<Severity, number> = { critical: 1, important: .6, moderate: .3, low: .1 }
export const moduleWeight: Record<Module, number> = { rule: .3, alt: .3, keyboard: .4 }
export const criticalCap = 60

export const firstPage: Page = { textColor: '#a3a9ad', label: false, lang: false, alt: 'lake', clearLink: false, realButton: false, outline: false, skipLink: false }
export const fixedPage: Page = { textColor: '#4b5563', label: true, lang: true, alt: 'good', clearLink: true, realButton: true, outline: true, skipLink: true }

function luminance(hex: string) {
  const [r, g, b] = [1, 3, 5].map(at => parseInt(hex.slice(at, at + 2), 16) / 255).map(value => value <= .04045 ? value / 12.92 : ((value + .055) / 1.055) ** 2.4)
  return .2126 * r + .7152 * g + .0722 * b
}
/** The WCAG contrast ratio, from 1 to 21. */
export function contrast(a: string, b: string) {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (light + .05) / (dark + .05)
}

/** Two menu links, the form field, the link and the submit button; the fake button is no stop until it is a real one. */
export const tabStops = (page: Page) => (page.skipLink ? 1 : 0) + 5 + (page.realButton ? 1 : 0)

/** Below its review limit a finding is only marked “check by hand”. Keyboard findings need 0.8, alt-text findings 0.7. */
const reviewBelow: Record<Module, number> = { rule: 0, alt: .7, keyboard: .8 }

export function audit(page: Page): Finding[] {
  const found: Finding[] = []
  const add = (id: FindingId, module: Module, severity: Severity, confidence: number, wcag: string) => found.push({ id, module, severity, confidence, wcag, review: confidence < reviewBelow[module] })
  if (page.alt === 'missing') add('alt', 'alt', 'critical', 1, '1.1.1')
  if (page.alt === 'file') add('alt', 'alt', 'important', .95, '1.1.1')
  if (page.alt === 'lake') add('alt', 'alt', 'important', 1, '1.1.1')
  if (page.alt === 'vehicle') add('alt', 'alt', 'moderate', .75, '1.1.1')
  if (!page.label) add('label', 'rule', 'critical', 1, '4.1.2')
  if (!page.realButton) add('div', 'keyboard', 'critical', .95, '2.1.1')
  if (contrast(page.textColor, '#ffffff') < 4.5) add('contrast', 'rule', 'important', 1, '1.4.3')
  if (!page.lang) add('lang', 'rule', 'important', 1, '3.1.1')
  if (!page.outline) add('outline', 'keyboard', 'important', .9, '2.4.7')
  if (!page.clearLink) add('vague', 'alt', 'low', .9, '2.4.4')
  if (!page.skipLink) add('skip', 'keyboard', 'low', .6, '2.4.1')
  const rank: readonly Severity[] = ['critical', 'important', 'moderate', 'low']
  return found.sort((a, b) => Number(a.review) - Number(b.review) || rank.indexOf(a.severity) - rank.indexOf(b.severity))
}

export type ModuleScore = { module: Module; score: number | null; audited: number; findings: number; review: number }
export type Score = { overall: number; uncapped: number; capped: boolean; modules: ModuleScore[] }
const round1 = (value: number) => Math.round((value + Number.EPSILON) * 10) / 10

/** Sub-score = 100 × (1 − Σ weight × confidence ÷ audited elements). “Check by hand” findings never count. */
export function score(findings: readonly Pick<Finding, 'module' | 'severity' | 'confidence' | 'review'>[], audited: Record<Module, number>): Score {
  const exact: { weight: number; value: number }[] = []
  const modules = (['rule', 'alt', 'keyboard'] as const).map((module): ModuleScore => {
    const all = findings.filter(finding => finding.module === module), definite = all.filter(finding => !finding.review)
    const lost = definite.reduce((total, finding) => total + severityWeight[finding.severity] * finding.confidence, 0)
    const value = audited[module] > 0 ? 100 * (1 - Math.min(1, lost / audited[module])) : definite.length ? 0 : null
    if (value !== null) exact.push({ weight: moduleWeight[module], value })
    return { module, score: value === null ? null : round1(value), audited: audited[module], findings: definite.length, review: all.length - definite.length }
  })
  const covered = exact.reduce((total, item) => total + item.weight, 0)
  const uncapped = covered ? round1(exact.reduce((total, item) => total + item.weight * item.value, 0) / covered) : 0
  const capped = findings.some(finding => finding.severity === 'critical' && !finding.review) && uncapped > criticalCap
  return { overall: capped ? criticalCap : uncapped, uncapped, capped, modules }
}

export const auditedOf = (page: Page): Record<Module, number> => ({ rule: 15, alt: 7, keyboard: tabStops(page) })
