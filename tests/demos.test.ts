import assert from 'node:assert/strict'
import { check, operationOf, longestSentence } from '../src/demos/bepCheck'
import { questions } from '../src/demos/bepData'
import { act, firstRecord } from '../src/demos/muhurdarRules'
import type { Action, PersonId, Record_ } from '../src/demos/muhurdarRules'
import * as fissio from '../src/demos/fissioRules'
import * as yanki from '../src/demos/yankiRules'
import * as sezgen from '../src/demos/sezgenRules'
import { looks } from '../src/demos/looks'
import * as skop from '../src/demos/skopRules'
import * as helm from '../src/demos/serverhelmRules'
import type { Language } from '../src/portfolio'

let count = 0
const is = (value: unknown, expected: unknown, name: string) => { count += 1; assert.deepEqual(value, expected, name) }

// BEP-Köprü: every prepared version passes and keeps to the student's limit; every way to break it is stopped.
for (const language of ['tr', 'en'] as Language[]) for (const question of questions) {
  if (!question.adapt) continue
  const source = question.source[language]
  const numbers = source.match(/\d+/g)!
  for (const [level, limit] of [['a', 10], ['b', 6]] as const) {
    const result = check(source, question.adapt[level][language](numbers[0], numbers[1]), { language, limit })
    is([result.passed, result.length.ok], [true, true], `${language} ${question.id} ${level} ${JSON.stringify(result)}`)
  }
  for (const breaker of question.breakers) {
    const next = breaker.apply(question.adapt.a[language](numbers[0], numbers[1]), language)
    const result = check(source, next, { language, limit: 10 })
    is(breaker.warns ? [result.passed, result.length.ok] : result.passed, breaker.warns ? [true, false] : false, `${language} ${question.id} ${breaker.label[1]}: ${next}`)
  }
}
is(operationOf('Kaç cevizi kaldı?', 'tr'), '−', 'kaldı is not aldı')
is(operationOf('15 ceviz aldı. Kaç cevizi kaldı?', 'tr'), null, 'mixed directions are unclear')
is(operationOf('9 passengers got off.', 'en'), '−', 'got off')
is(longestSentence('Ali’nin 48 cevizi var.\nKaç cevizi kaldı?'), 4, 'longest sentence')
is(check('En az 3 elma, 2 elma aldı', '3 elma, 2 elma aldı', { language: 'tr', limit: 10 }).conditions.missing, ['en az'], 'lost condition')
is(check('5 + 5 aldı', '5 aldı', { language: 'tr', limit: 10 }).numbers.missing, ['5'], 'repeated numbers are counted')

// Mühürdar: [person, action, should it be accepted]
type Step = [PersonId, Action, boolean]
const run = (steps: Step[], start: Record_ = firstRecord) => steps.reduce((record, [by, action, ok], i) => { const result = act(record, by, action); is(result.ok, ok, `step ${i + 1}: ${by} ${action.type} · ${result.message?.[1]}`); return result.record }, start)
const ready: Step[] = [['mehmet', { type: 'submit' }, false], ['mehmet', { type: 'backout', value: 'Yedekten dön' }, true], ['mehmet', { type: 'submit' }, false], ['mehmet', { type: 'checklist', index: 2 }, true], ['mehmet', { type: 'risk', value: 'LOW' }, false], ['mehmet', { type: 'submit' }, true]]
const waiting = run(ready)
is(waiting.status, 'PENDING_APPROVAL', 'sent')
const closed = run([
  ['mehmet', { type: 'approve' }, false], ['ozlem', { type: 'approve' }, false], ['mert', { type: 'approve' }, false], ['zeynep', { type: 'approve' }, false],
  ['ayse', { type: 'approve' }, true], ['ayse', { type: 'approve' }, false], ['ozlem', { type: 'raise' }, true], ['ozlem', { type: 'approve' }, true],
  ['mehmet', { type: 'start' }, false], ['mert', { type: 'approve' }, true], ['mehmet', { type: 'start' }, true], ['mehmet', { type: 'cancel' }, false],
  ['mehmet', { type: 'close' }, false], ['mehmet', { type: 'finish', outcome: 'SUCCESS', note: ' ' }, false], ['mehmet', { type: 'finish', outcome: 'SUCCESS', note: 'Tamam' }, true], ['mehmet', { type: 'close' }, true],
], waiting)
is([closed.status, closed.approvals.length], ['CLOSED', 3], 'closed with three approvals')
const again = run([['ayse', { type: 'reject', reason: '' }, false], ['ayse', { type: 'raise' }, true], ['ayse', { type: 'reject', reason: 'Plan eksik' }, true], ['mehmet', { type: 'risk', value: 'MEDIUM' }, false], ['mehmet', { type: 'submit' }, true]], waiting)
is([again.revision, again.approvals.length, again.risk], [2, 0, 'HIGH'], 'a rejection starts a new revision and keeps the raised floor')
const delegated = run([['ayse', { type: 'delegate', to: 'ozlem' }, false], ['ayse', { type: 'delegate', to: 'zeynep' }, true], ['zeynep', { type: 'approve' }, true], ['ayse', { type: 'approve' }, false], ['mehmet', { type: 'cancel' }, true], ['ozlem', { type: 'approve' }, false]], waiting)
is(delegated.approvals[0].onBehalf, 'ayse', 'the approval names who it was for')

// Fissio: whole kuruş, inclusive limits, and one receipt = one category.
is([7999, 8000, 9999, 10000].map(spent => fissio.level(spent, 10000)), ['ok', 'warning', 'warning', 'exceeded'], 'budget limits')
is(fissio.percent(57, 100), 57, 'percent is not rounded down by floats')
const sampleOf = (id: string) => fissio.samples.find(sample => sample.id === id)!
const checkOf = (id: string) => { const sample = sampleOf(id); return fissio.reconcile(fissio.read(sample), sample.total) }
is([checkOf('yesil').status, checkOf('yesil').items.length, fissio.sum(checkOf('yesil').items)], ['duplicate', 6, 69718], 'a line read twice is removed')
is([checkOf('onder').status, checkOf('onder').reason, checkOf('onder').itemsTotal], ['mismatch', 'missing', 49160], 'an unread line is a warning')
is([checkOf('cinar').status, checkOf('elektrik').status], ['ok', 'ok'], 'clean receipts')
const twoSame = [1, 2, 3].map(id => ({ id, name: id === 3 ? 'Ayran' : 'Su', amount: 500, category: 'market' as const }))
is(fissio.reconcile([twoSame[0], twoSame[2], twoSame[1]], 1000).status, 'mismatch', 'equal prices alone are no proof of a double read')
is(fissio.read(sampleOf('cinar'), { Tost: 'market' })[0].category, 'market', 'a corrected category is remembered')
is([[true, true], [true, false], [false, true]].map(([online, sync]) => fissio.engineOf(sampleOf('cinar'), online, sync)), ['server', 'device', 'device'], 'the photo leaves the phone only with sync and a connection')
const receipt = (id: string) => { const sample = sampleOf(id); return { sample: sample.id, merchant: sample.merchant, category: sample.category, amount: sample.total, documentNo: sample.documentNo, synced: true } }
const month = ['yesil', 'cinar', 'elektrik'].map(receipt), spent = fissio.spending(month)
is([spent.total, spent.market, spent.food, spent.bill], [364528, 118538, 71000, 49990], 'the month matches the app’s own screens')
is(fissio.notices([], [month[0]]), [{ budget: 'market', level: 'warning' }], 'warned at 80 percent')
is(fissio.notices([month[0]], [month[0], month[0]]), [{ budget: 'market', level: 'exceeded' }], 'told once when passed')
is(fissio.notices(month, [...month, { ...receipt('cinar'), amount: 100 }]), [], 'not told again')
is([fissio.isKnownDocument(month, sampleOf('elektrik').documentNo), fissio.isKnownDocument(month, undefined)], [true, false], 'the same e-invoice is not added twice')
is(['89,90', '1.250,75', '89.90', '₺ 12', '1,234', 'abc', '', '-5'].map(fissio.parseAmount), [8990, 125075, 8990, 1200, null, null, null, null], 'amounts')

// Yankı: the sub-scores and overall score of a real report, then the cap and the findings that never count.
const finding = (module: yanki.Module, severity: yanki.Severity, confidence = 1, review = false) => ({ module, severity, confidence, review })
const real = yanki.score([finding('alt', 'important'), finding('alt', 'important'), finding('alt', 'important'), finding('alt', 'important', .5, true), finding('alt', 'moderate', .5, true)], { rule: 15, alt: 7, keyboard: 2 })
is([real.modules.map(item => item.score), real.overall, real.capped], [[100, 74.3, 100], 92.3, false], 'same as the report')
const capped = yanki.score([finding('rule', 'critical')], { rule: 15, alt: 7, keyboard: 6 })
is([capped.overall, capped.uncapped, capped.capped], [60, 98, true], 'one critical finding caps the score')
is(yanki.score([finding('keyboard', 'critical', .5, true)], { rule: 15, alt: 7, keyboard: 6 }).overall, 100, 'check by hand never counts')
is(yanki.score([], { rule: 15, alt: 0, keyboard: 6 }).overall, 100, 'an empty module is left out')
is([Math.round(yanki.contrast('#000000', '#ffffff')), yanki.contrast('#767676', '#ffffff') >= 4.5, yanki.contrast('#777777', '#ffffff') >= 4.5], [21, true, false], 'contrast')
is([yanki.audit(yanki.fixedPage).length, yanki.audit(yanki.firstPage).length], [0, 8], 'fixed page has no findings')
is(yanki.audit(yanki.firstPage).filter(item => item.review).map(item => item.id), ['skip'], 'only the skip link is left to a person')
is([yanki.tabStops(yanki.firstPage), yanki.tabStops(yanki.fixedPage)], [5, 7], 'a real button becomes a keyboard stop')

// Sezgen: weak boxes go, covering boxes merge, and one object stays one entry.
const bolt = (confidence: number, box: sezgen.Box) => ({ kind: 'Bolt' as const, confidence, box })
is(sezgen.clean([bolt(.43, [0, 0, 10, 10]), bolt(.44, [50, 0, 60, 10])], .44, .65).length, 1, 'the limit itself is enough')
is(sezgen.clean([bolt(.6, [0, 0, 100, 100]), bolt(.9, [10, 10, 40, 40])], .44, .65).map(item => item.confidence), [.9], 'a box inside another is dropped')
is(sezgen.clean([bolt(.6, [0, 0, 100, 100]), bolt(.9, [60, 0, 160, 100])], .44, .65).length, 2, 'neighbours stay')
for (const deep of [false, true]) for (const kind of Object.keys(sezgen.kinds) as sezgen.Kind[]) for (const x of [-.5, 0, .45]) {
  const entries = sezgen.track([{ id: 3, kind, x, y: 12 }], { ...sezgen.defaults, deep }, 0, sezgen.frames)
  is(entries.length, 1, `${kind} at ${x} is one entry, deep ${deep}`)
}
const nail = [{ id: 3, kind: 'Nail' as const, x: 0, y: 12 }]
const firstSeen = (deep: boolean) => sezgen.track(nail, { ...sezgen.defaults, deep }, 0, sezgen.frames)[0].first
is(firstSeen(true) < firstSeen(false), true, 'deep scan sees a small object earlier')
const stain = [{ id: 9, kind: 'PlasticPart' as const, x: 0, y: 12, mark: true }]
is([sezgen.track(stain, sezgen.defaults, 0, sezgen.frames).length, sezgen.track(stain, { ...sezgen.defaults, conf: .3 }, 0, sezgen.frames).length > 0], [0, true], 'a stain is a false alarm only when the limit is too low')
is([sezgen.sectorOf([0, 0, 638, 5]), sezgen.sectorOf([1, 0, 639, 5])], ['Pist 12L', 'Pist 12R'], 'sector')
is(sezgen.toCsv(sezgen.track(nail, sezgen.defaults, 0, sezgen.frames), false).split('\r\n')[1].split(',').slice(2, 5), ['Nail', 'Çivi', 'Pist 12R'], 'report row')

// Every app look stays readable: 4.5 to 1 for text on each surface it sits on.
for (const [app, look] of Object.entries(looks)) for (const c of [look.light, look.dark]) if (c) {
  const pairs: [string, string, string][] = [['on accent', c.onAccent, c.accent], ['accent on soft', c.accentInk, c.accentSoft], ['accent on card', c.accentInk, c.surface], ...(['good', 'bad', 'warn'] as const).map(tone => [tone, c[tone].ink, c[tone].bg] as [string, string, string]), ...[c.canvas, c.surface, c.tint, c.hover].flatMap(back => [['ink', c.ink, back], ['sub', c.sub, back]] as [string, string, string][])]
  is(pairs.filter(([, a, b]) => yanki.contrast(a, b) < 4.5).map(([name, a, b]) => `${name} ${a} on ${b} ${yanki.contrast(a, b).toFixed(2)}`), [], `${app} ${c === look.light ? 'light' : 'dark'} contrast`)
}

// İNÜ-SKOP: [person, action, should it be accepted]
type Move = [skop.PersonId, skop.Action, boolean]
const go = (moves: Move[], start: skop.State = skop.firstState) => moves.reduce((state, [by, action, ok], i) => { const result = skop.act(state, by, action); is(result.ok, ok, `move ${i + 1}: ${by} ${action.type} · ${result.message[1]}`); return result.state }, start)
const ask = (item: skop.ItemId, start: string, end: string, amount = 1): skop.Action => ({ type: 'request', item, count: amount, start, end })
is([skop.addDays('2026-12-22', 15), skop.daysBetween('2026-12-22', '2027-01-06')], ['2027-01-06', 15], 'days')
const asked = go([['elif', ask('projector', '2027-01-05', '2027-01-08'), false], ['elif', ask('projector', '2027-01-06', '2027-01-05'), false], ['elif', ask('projector', '2027-01-06', '2027-01-08', 4), false], ['elif', ask('projector', '', ''), false], ['ahmet', ask('projector', '2027-01-06', '2027-01-08'), false], ['elif', ask('projector', '2027-01-06', '2027-01-08', 2), true], ['elif', ask('mic', '2027-01-06', '2027-01-08'), false]])
const lent = go([['selin', { type: 'claim' }, false], ['selin', { type: 'approve' }, false], ['ahmet', { type: 'approve' }, true], ['muzik', { type: 'claim' }, false], ['selin', { type: 'claim' }, true], ['can', { type: 'claim' }, false], ['can', { type: 'decide', permanent: false }, false], ['elif', { type: 'scan' }, false], ['selin', { type: 'decide', permanent: false }, true]], asked)
is([lent.status, lent.code !== undefined, skop.stock(lent, 'projector')], ['approved', true, { free: 1, total: 5 }], 'the QR and the reservation come with the approval')
const out = go([['selin', { type: 'scan' }, false], ['selin', { type: 'confirm' }, false], ['elif', { type: 'scan' }, true], ['elif', { type: 'confirm' }, false], ['can', { type: 'confirm' }, false], ['selin', { type: 'refuse', reason: '' }, false], ['selin', { type: 'refuse', reason: 'Yanlış cihaz' }, true], ['elif', { type: 'scan' }, true], ['selin', { type: 'confirm' }, true], ['elif', { type: 'cancel', reason: 'x' }, false]], lent)
const onTime = go([['elif', { type: 'skip', days: 17 }, true]], out)
is([onTime.today, onTime.late], ['2027-01-08', false], 'the last day is not late')
const late = go([['elif', { type: 'skip', days: 1 }, false], ['elif', { type: 'skip', days: 7 }, true]], onTime)
is([late.late, late.log.filter(entry => !entry.by).length], [true, 1], 'the delay is written once')
const back = go([['elif', { type: 'scan' }, true], ['selin', { type: 'confirm', damage: { note: 'Lens çizik', photo: false } }, false], ['selin', { type: 'confirm', damage: { note: 'Lens çizik', photo: true } }, true]], late)
is([back.status, back.damaged, skop.stock(back, 'projector').free], ['returned', 'Lens çizik', 3], 'damaged return')
const moved = go([['ahmet', { type: 'approve' }, true], ['selin', { type: 'claim' }, false], ['muzik', { type: 'decide', permanent: true }, true], ['elif', { type: 'scan' }, true], ['muzik', { type: 'confirm' }, true], ['elif', { type: 'scan' }, false], ['elif', { type: 'skip', days: 90 }, true]], go([['elif', ask('mic', '2027-01-10', '2027-01-12'), true]]))
is([moved.late, skop.isOpen(moved), skop.stock(moved, 'mic')], [false, false, { free: 1, total: 3 }], 'a permanent transfer has no return')
const refused = go([['selin', { type: 'reject', reason: 'x' }, false], ['ahmet', { type: 'reject', reason: ' ' }, false], ['ahmet', { type: 'reject', reason: 'Tarih sınavla çakışıyor' }, true], ['elif', ask('mic', '2027-01-10', '2027-01-12'), true]], asked)
is(refused.reason, undefined, 'a new request starts clean')

// ServerHelm: permissions are per member and per service, and a denied command is logged too.
const denied = helm.command(helm.firstState, 'operator', 'restart', 'minecraft')
is([denied.ok, denied.code, denied.state.running.minecraft, denied.state.audit.at(-1)!.code], [false, 403, true, 'FORBIDDEN'], 'operator may not restart yet')
const allowed = helm.setAllowed(denied.state, 'operator', 'restart', 'minecraft', true)
is([helm.command(allowed, 'operator', 'restart', 'minecraft').ok, helm.isCustomized(allowed.members.operator)], [true, true], 'the owner allows it')
is(helm.command(helm.firstState, 'viewer', 'logs', 'minecraft').code, 403, 'a viewer reads no logs')
is(helm.command(helm.firstState, 'owner', 'start', 'minecraft').ok, false, 'already running')
is(helm.command(helm.firstState, 'owner', 'stop', 'terraria').ok, false, 'already stopped')
is(helm.command(helm.firstState, 'operator', 'stop', 'valheim').state.running.valheim, false, 'operator stops valheim')
is([helm.ackAlert(helm.firstState, 'viewer', 1, 'resolved').ok, helm.ackAlert(helm.firstState, 'operator', 1, 'resolved').state.alerts[0].state], [false, 'resolved'], 'alerts need the permission')
is([helm.parse('  RESTART Minecraft ').verb, helm.parse('RESTART MINECRAFT').service, helm.parse('reboot').verb], ['restart', 'minecraft', undefined], 'console words')
is(helm.isCustomized(helm.setPreset(helm.firstState, 'operator', 'operator').members.operator), false, 'back to the preset')

console.log(`${count}/${count} demo checks passed`)
