import type { Language } from '../portfolio'

/** The checks of BEP-Köprü on two texts. In the app an AI reads the operation; here a short word list does. */
export type Check = {
  numbers: { ok: boolean; missing: string[]; extra: string[] }
  operation: { ok: boolean; from: Operation; to: Operation }
  answer: { ok: boolean; from: number | null; to: number | null }
  conditions: { ok: boolean; missing: string[]; extra: string[] }
  choices: { ok: boolean; any: boolean }
  /** Only a warning; a long sentence never stops a question. */
  length: { ok: boolean; longest: number; limit: number }
  passed: boolean
}
export type Operation = '+' | '−' | null

const minus = {
  tr: ['verdi', 'verip', 'verir', 'verince', 'kald', 'kalmış', 'kalır', 'indi', 'inmiş', 'inince', 'sattı', 'kaybet', 'harca', 'azal', 'eksil', 'gitti'],
  en: ['gave', 'give', 'left', 'gotoff', 'sold', 'ate', 'lost', 'spent', 'remain'],
}
const plus = {
  tr: ['aldı', 'alıp', 'alınca', 'bindi', 'geldi', 'topla', 'eklen', 'ekled', 'buldu', 'kazan'],
  en: ['got', 'goton', 'took', 'total', 'altogether', 'bought', 'found', 'received', 'joined'],
}
const conditions: Record<Language, readonly (readonly [string, RegExp])[]> = {
  tr: [['değil', /(^|\s)değil/g], ['hariç', /(^|\s)(hariç|dışında)/g], ['yalnızca', /(^|\s)(yalnız|sadece)/g], ['en az', /(^|\s)en az(?=[\s,.?]|$)/g], ['en fazla', /(^|\s)en (fazla|çok)(?=[\s,.?]|$)/g]],
  en: [['not', /\bnot\b|n[’']t\b/g], ['except', /\bexcept/g], ['only', /\bonly\b/g], ['at least', /\bat least\b/g], ['at most', /\bat most\b/g]],
}

const lower = (value: string, language: Language) => value.toLocaleLowerCase(language)
export const numbersOf = (value: string) => value.match(/\d+(?:[.,]\d+)?/g) ?? []
const wordsOf = (value: string) => value.match(/[\p{L}\p{N}]+(?:[’'][\p{L}]+)*/gu) ?? []

/** Both directions in one text, or neither, is `null`: the check does not guess. */
export function operationOf(value: string, language: Language): Operation {
  const words = wordsOf(lower(value, language).replace(/got off/g, 'gotoff').replace(/got on\b/g, 'goton'))
  const found = (list: readonly string[]) => words.some(word => list.some(stem => language === 'en' && stem.length < 5 ? word === stem : word.startsWith(stem)))
  const less = found(minus[language]), more = found(plus[language])
  return less === more ? null : less ? '−' : '+'
}

export function solve(value: string, operation: Operation): number | null {
  const [a, b] = numbersOf(value).map(item => Number(item.replace(',', '.')))
  if (a === undefined || b === undefined || !operation) return null
  return Math.round((operation === '+' ? a + b : a - b) * 100) / 100
}

/** What is in `a` and not in `b`, counting repeats. */
function without(a: readonly string[], b: readonly string[]) {
  const rest = [...b]
  return a.filter(item => { const at = rest.indexOf(item); if (at < 0) return true; rest.splice(at, 1); return false })
}

export function longestSentence(value: string) {
  return Math.max(0, ...value.split(/[\n?!]+|\.(?=\s|$)/).map(part => wordsOf(part).length))
}

export function check(from: string, to: string, options: { language: Language; limit: number; choicesFrom?: readonly string[]; choicesTo?: readonly string[] }): Check {
  const { language, limit, choicesFrom = [], choicesTo = [] } = options
  const a = numbersOf(from), b = numbersOf(to)
  const missing = without(a, b), extra = without(b, a)
  const before = operationOf(from, language), after = operationOf(to, language)
  const answerFrom = solve(from, before), answerTo = solve(to, after)
  const list = (value: string) => conditions[language].flatMap(([name, pattern]) => Array<string>((lower(value, language).match(pattern) ?? []).length).fill(name))
  const lost = without(list(from), list(to)), added = without(list(to), list(from))
  const longest = longestSentence(to)
  const result = {
    numbers: { ok: !missing.length && !extra.length, missing, extra },
    operation: { ok: before !== null && before === after, from: before, to: after },
    answer: { ok: answerFrom !== null && answerFrom === answerTo, from: answerFrom, to: answerTo },
    conditions: { ok: !lost.length && !added.length, missing: lost, extra: added },
    choices: { ok: choicesFrom.length === choicesTo.length && choicesFrom.every((item, i) => item === choicesTo[i]), any: choicesFrom.length > 0 },
    length: { ok: longest <= limit, longest, limit },
  }
  return { ...result, passed: result.numbers.ok && result.operation.ok && result.answer.ok && result.conditions.ok && result.choices.ok }
}
