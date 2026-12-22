import type { Pair } from '../portfolio'

/** Fissio's receipt and budget rules. All amounts are whole kuruş, so 0,1 + 0,2 never gets in the way. */
export type Category = 'market' | 'food' | 'fuel' | 'bill' | 'other'
export type Item = { id: number; name: string; raw?: string; amount: number; category: Category; learned?: boolean }
export type Sample = {
  id: 'yesil' | 'onder' | 'cinar' | 'elektrik'
  kind: 'photo' | 'digital'; merchant: string; date: string; category: Category; total: number
  documentNo?: string
  /** What the reader finds, line by line. `unread` lines are on the paper but the reader misses them. */
  lines: readonly { name: string; raw?: string; amount: number; category?: Category; unread?: boolean; twice?: boolean }[]
}

export const categories: Record<Category, Pair> = {
  market: ['Market / Gıda', 'Groceries'], food: ['Restoran / Kafe', 'Restaurants'], fuel: ['Akaryakıt / Ulaşım', 'Fuel / Transport'], bill: ['Fatura / Abonelik', 'Bills'], other: ['Diğer', 'Other'],
}

export const samples: readonly Sample[] = [
  { id: 'yesil', kind: 'photo', merchant: 'Yeşil Vadi Market', date: '03.12.2026', category: 'market', total: 69718, lines: [
    { name: 'Tam Yağlı Süt 1 L', raw: 'TAM YAGLI SUT 1L', amount: 4490 }, { name: 'Köy Yumurtası 15’li', raw: 'KOY YUMURTA$I 15', amount: 8990 }, { name: 'Beyaz Peynir 600 g', raw: 'BEYAZ PEYN1R', amount: 16450 },
    { name: 'Domates 1,2 kg', raw: 'D0MATES', amount: 5388 }, { name: 'Zeytinyağı 1 L', raw: 'ZEYT1NYAGI 1L', amount: 32900 }, { name: 'Ekmek', raw: 'EKMEK', amount: 1500, twice: true },
  ] },
  { id: 'onder', kind: 'photo', merchant: 'Önder Gıda', date: '04.12.2026', category: 'market', total: 58150, lines: [
    { name: 'Süt 1 L', raw: '$UT 1 LT', amount: 4490 }, { name: 'Köy Yumurtası 15’li', raw: '— okunamadı —', amount: 8990, unread: true }, { name: 'Beyaz Peynir 600 g', raw: 'BEYAZ PEYNIR', amount: 16450 }, { name: 'Tam Buğday Ekmek', raw: 'TAM BUGDAY EKMEK', amount: 3250 },
    { name: 'Domates Salçası 700 g', raw: 'D0MATES SALCA$I', amount: 7990 }, { name: 'Deterjan 4 L', raw: 'DETERJAN 4L', amount: 16980 },
  ] },
  { id: 'cinar', kind: 'photo', merchant: 'Çınar Kafe', date: '05.12.2026', category: 'food', total: 21000, lines: [
    { name: 'Tost', raw: 'TO$T', amount: 9500 }, { name: 'Filtre Kahve', raw: 'F1LTRE KAHVE', amount: 7500 }, { name: 'Limonata', raw: 'L1MONATA', amount: 4000 },
  ] },
  { id: 'elektrik', kind: 'digital', merchant: 'Şehir Elektrik', date: '06.12.2026', category: 'bill', total: 49990, documentNo: 'SEH2026000012345', lines: [{ name: 'Elektrik tüketimi, Kasım', amount: 49990 }] },
]

export const sum = (items: readonly { amount: number }[]) => items.reduce((all, item) => all + item.amount, 0)

export type Check = { status: 'ok' | 'duplicate' | 'mismatch'; items: Item[]; itemsTotal: number; removed?: string; reason?: 'missing' | 'excess'; suspect?: string }
/**
 * Compares the items with the receipt total. A line read twice in a row is dropped when it explains the gap;
 * anything else only raises a warning.
 */
export function reconcile(items: readonly Item[], total: number): Check {
  const itemsTotal = sum(items), diff = itemsTotal - total
  if (diff === 0) return { status: 'ok', items: [...items], itemsTotal }
  if (diff > 0) {
    const at = items.findIndex((item, i) => i > 0 && item.amount === diff && items[i - 1].amount === item.amount && items[i - 1].name === item.name)
    if (at >= 0) return { status: 'duplicate', items: items.filter((_, i) => i !== at), itemsTotal: total, removed: items[at].name }
  }
  const same = items.filter(item => item.amount === Math.abs(diff))
  return { status: 'mismatch', items: [...items], itemsTotal, reason: diff > 0 ? 'excess' : 'missing', suspect: diff > 0 && same.length === 1 ? same[0].name : undefined }
}

export type Rules = Readonly<Record<string, Category>>
/** What the reader hands over. A category you corrected before is used again for the same product. */
export function read(sample: Sample, learned: Rules = {}): Item[] {
  let id = 0
  const items: Item[] = []
  for (const line of sample.lines) {
    if (line.unread) continue
    const known = learned[line.name]
    const item = { name: line.name, raw: line.raw, amount: line.amount, category: known ?? line.category ?? sample.category, learned: known !== undefined }
    items.push({ ...item, id: ++id })
    if (line.twice) items.push({ ...item, id: ++id })
  }
  return items
}

/** The server reads only when the phone is online and sync is on; otherwise nothing leaves the phone. */
export const engineOf = (sample: Sample, online: boolean, sync: boolean) => sample.kind === 'digital' ? 'file' : online && sync ? 'server' : 'device'

export type Level = 'ok' | 'warning' | 'exceeded'
export const level = (spent: number, limit: number): Level => limit <= 0 ? 'ok' : spent * 100 >= limit * 100 ? 'exceeded' : spent * 100 >= limit * 80 ? 'warning' : 'ok'
export const percent = (spent: number, limit: number) => limit <= 0 ? 0 : Math.floor(spent * 100 / limit)

export type Saved = { sample: Sample['id']; merchant: string; category: Category; amount: number; documentNo?: string; synced: boolean }
export type BudgetId = Exclude<Category, 'other'> | 'total'
export const limits: Record<BudgetId, number> = { total: 1200000, market: 140000, food: 70000, fuel: 250000, bill: 300000 }
/** Spending from earlier in the month. */
export const opening: Record<Category, number> = { market: 48820, food: 50000, fuel: 125000, bill: 0, other: 0 }

/** A receipt counts with its whole amount and its own category, the way the summary screen does. */
export function spending(saved: readonly Saved[]): Record<BudgetId | 'other', number> {
  const result = { ...opening, total: sum(Object.values(opening).map(amount => ({ amount }))) }
  for (const receipt of saved) { result[receipt.category] += receipt.amount; result.total += receipt.amount }
  return result
}

/** Each threshold is announced once, and passing both at once announces only the higher one. */
export function notices(before: readonly Saved[], after: readonly Saved[]): { budget: BudgetId; level: Level }[] {
  const rank: Record<Level, number> = { ok: 0, warning: 1, exceeded: 2 }
  const from = spending(before), to = spending(after)
  return (Object.keys(limits) as BudgetId[]).map(budget => ({ budget, was: level(from[budget], limits[budget]), level: level(to[budget], limits[budget]) }))
    .filter(item => rank[item.level] > rank[item.was]).map(({ budget, level: now }) => ({ budget, level: now }))
}

export const isKnownDocument = (saved: readonly Saved[], documentNo?: string) => documentNo !== undefined && saved.some(receipt => receipt.documentNo === documentNo)

/** Reads “89,90”, “1.250,75” or “89.90”; anything else is not an amount. */
export function parseAmount(value: string): number | null {
  const clean = value.replace(/[₺\s]/g, '')
  const plain = /^\d{1,3}(\.\d{3})+(,\d{1,2})?$/.test(clean) ? clean.replace(/\./g, '').replace(',', '.') : clean.replace(',', '.')
  return /^\d{1,7}(\.\d{1,2})?$/.test(plain) ? Math.round(Number(plain) * 100) : null
}
