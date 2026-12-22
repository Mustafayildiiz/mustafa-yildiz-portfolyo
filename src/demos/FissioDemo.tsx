import { useEffect, useState } from 'react'
import { text } from '../portfolio'
import type { Pair } from '../portfolio'
import { categories, engineOf, isKnownDocument, level, limits, notices, parseAmount, percent, read, reconcile, samples, spending, sum } from './fissioRules'
import type { BudgetId, Category, Item, Level, Rules, Sample, Saved } from './fissioRules'
import AppFrame from './AppFrame'
import { Switch, bad, box, field, good, main, picked, small, useStepFocus, warn } from './shared'
import type { DemoProps } from './shared'

type Row = Item & { typed: string }
type Note = { tone: 'good' | 'bad' | 'warn'; text: Pair }
const tones = { good, bad, warn }
const levelColor: Record<Level, string> = { ok: 'var(--accent)', warning: '#d9a100', exceeded: '#dc2626' }
const label = 'text-xs font-semibold tracking-[.08em] text-sub uppercase'
/** The app's screen heading: heavy type over a thick rule. */
const heading = 'border-b-2 border-ink pb-2.5 text-[28px] leading-tight font-extrabold tracking-tight outline-none'
const budgetName = (id: BudgetId): Pair => id === 'total' ? ['Toplam aylık bütçe', 'Total monthly budget'] : categories[id]

export default function FissioDemo({ language, light, icon }: DemoProps) {
  const t = (tr: string, en: string) => language === 'tr' ? tr : en
  const money = (amount: number) => `${new Intl.NumberFormat(language === 'tr' ? 'tr-TR' : 'en-US', { minimumFractionDigits: 2 }).format(amount / 100)} ₺`
  const typed = (amount: number) => (amount / 100).toFixed(2).replace('.', language === 'tr' ? ',' : '.')
  const [tab, setTab] = useState<'add' | 'summary' | 'receipts'>('add')
  const [online, setOnline] = useState(true)
  const [sync, setSync] = useState(true)
  const [sample, setSample] = useState<Sample>(samples[0])
  const [stage, setStage] = useState<'pick' | 'reading' | 'review'>('pick')
  const [rows, setRows] = useState<Row[]>([])
  const [category, setCategory] = useState<Category>('market')
  const [learned, setLearned] = useState<Rules>({})
  const [saved, setSaved] = useState<readonly Saved[]>([])
  const [readNote, setReadNote] = useState<Pair | null>(null)
  const [notes, setNotes] = useState<Note[]>([])
  const review = useStepFocus<HTMLHeadingElement>(stage === 'review' ? 1 : 0)
  const summary = useStepFocus<HTMLHeadingElement>(['add', 'summary', 'receipts'].indexOf(tab))
  const engine = engineOf(sample, online, sync)

  useEffect(() => {
    if (stage !== 'reading') return
    const timer = window.setTimeout(() => {
      const result = reconcile(read(sample, learned), sample.total)
      setRows(result.items.map(item => ({ ...item, typed: typed(item.amount) })))
      setReadNote(result.status === 'duplicate' ? [`“${result.removed}” iki kez okunmuş, fazlası çıkarıldı.`, `“${result.removed}” was read twice, so the extra line was removed.`] : null)
      setStage('review')
    }, 1300)
    return () => window.clearTimeout(timer)
  // The reading starts once, with what was chosen at that moment.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage])

  const choose = (item: Sample) => { setSample(item); setCategory(item.category); setStage('pick'); setNotes([]) }
  const connect = (nextOnline: boolean, nextSync: boolean) => {
    setOnline(nextOnline); setSync(nextSync)
    if (nextOnline && nextSync) setSaved(list => list.map(receipt => ({ ...receipt, synced: true })))
  }
  const edit = (id: number, change: Partial<Row>) => setRows(list => list.map(row => row.id === id ? { ...row, ...change } : row))
  const add = (name = '', amount = 0) => setRows(list => [...list, { id: Math.max(0, ...list.map(row => row.id)) + 1, name, amount, typed: amount ? typed(amount) : '', category }])
  const total = sum(rows)
  const state = reconcile(rows, sample.total)
  const broken = rows.some(row => parseAmount(row.typed) === null)
  const missed = sample.lines.find(line => line.unread && !rows.some(row => row.name === line.name))

  function save() {
    if (isKnownDocument(saved, sample.documentNo)) { setNotes([{ tone: 'warn', text: ['Bu fatura zaten kayıtlı, ikinci kez eklenmedi.', 'This invoice is already saved, so it was not added again.'] }]); setTab('summary'); return }
    const receipt: Saved = { sample: sample.id, merchant: sample.merchant, category, amount: total, documentNo: sample.documentNo, synced: online && sync }
    const next = [...saved, receipt]
    const corrected = rows.filter(row => row.name && row.category !== (learned[row.name] ?? sample.category))
    setLearned(rules => ({ ...rules, ...Object.fromEntries(corrected.map(row => [row.name, row.category])) }))
    setNotes([
      { tone: 'good', text: [`${sample.merchant} fişi kaydedildi: ${money(total)}`, `Saved the receipt from ${sample.merchant}: ${money(total)}`] },
      ...notices(saved, next).map(({ budget, level: reached }): Note => ({ tone: reached === 'exceeded' ? 'bad' : 'warn', text: reached === 'exceeded' ? [`${budgetName(budget)[0]}: limit aşıldı`, `${budgetName(budget)[1]}: over the limit`] : [`${budgetName(budget)[0]}: limitin %80’ine ulaştın`, `${budgetName(budget)[1]}: you reached 80% of the limit`] })),
      ...(corrected.length ? [{ tone: 'good' as const, text: [`Düzeltmen öğrenildi: ${corrected.map(row => row.name).join(', ')} bundan sonra senin seçtiğin kategoriye gidecek.`, `Your correction was learned: ${corrected.map(row => row.name).join(', ')} will go to the category you picked.`] as Pair }] : []),
    ])
    setSaved(next); setStage('pick'); setTab('summary')
  }
  const restart = () => { setTab('add'); setOnline(true); setSync(true); choose(samples[0]); setRows([]); setLearned({}); setSaved([]) }

  const spent = spending(saved)
  const waiting = saved.filter(receipt => !receipt.synced).length
  const engineText: Record<typeof engine, Pair> = {
    server: ['Sunucudaki PaddleOCR okur. Fotoğraf okunduktan sonra saklanmaz.', 'PaddleOCR reads it on the server. The photo is not kept there.'],
    device: ['Telefondaki ML Kit okur. Fotoğraf telefondan çıkmaz.', 'ML Kit reads it on the phone. The photo never leaves it.'],
    file: ['Fatura dosyası telefonda açılıp okunur.', 'The invoice file is opened and read on the phone.'],
  }
  const select = 'min-h-11 max-w-full rounded-[10px] border border-line bg-tint px-2 text-sm text-ink'
  const options = (Object.keys(categories) as Category[]).map(id => <option key={id} value={id}>{text(language, categories[id])}</option>)

  const nav = (id: 'summary' | 'receipts', name: string, glyph: string) => <button type="button" aria-pressed={tab === id} onClick={() => { setTab(id); setNotes([]) }} className={`tactile grid min-h-14 w-24 justify-items-center content-center gap-0.5 rounded-xl text-xs font-semibold ${tab === id ? 'text-(--accent-ink)' : 'text-sub'}`}>{icon(glyph)}{name}</button>
  const openAdd = () => { setTab('add'); setStage('pick'); setNotes([]) }
  const bar = (color: string, share: number) => <span aria-hidden="true" className="mt-1.5 block h-1.5 overflow-hidden bg-hover"><span className="block h-full transition-[width] duration-500 motion-reduce:transition-none" style={{ width: `${Math.min(100, share)}%`, background: color }}/></span>
  const kinds = (Object.keys(categories) as Category[]).filter(id => spent[id] > 0).sort((a, b) => spent[b] - spent[a])
  const shades = ['var(--accent)', 'var(--color-ink)', 'color-mix(in srgb, var(--color-ink) 55%, transparent)', 'color-mix(in srgb, var(--color-ink) 32%, transparent)', 'color-mix(in srgb, var(--color-ink) 18%, transparent)']

  return <AppFrame app="fissio" light={light} below={<button type="button" className={small} onClick={restart}>{t('Baştan başla', 'Start over')}</button>}
    header={<div className="flex items-center gap-2.5 px-4 pt-4 sm:px-5"><span aria-hidden="true" className="grid size-8 place-items-center rounded-[9px] bg-(--accent) text-white">{icon('receipt')}</span><span className="text-lg font-extrabold tracking-tight">Fissio</span><span aria-hidden="true" className="ml-auto grid size-8 place-items-center rounded-full bg-hover text-sm font-bold">K</span></div>}
    footer={<nav aria-label={t('Fissio ekranları', 'Fissio screens')} className="sticky bottom-0 z-10 sm:-bottom-4 flex items-center justify-center gap-6 border-t border-line bg-canvas px-4 py-1.5">{nav('summary', t('Özet', 'Summary'), 'activity')}<button type="button" aria-label={t('Yeni fiş', 'New receipt')} aria-pressed={tab === 'add'} onClick={openAdd} className="tactile grid size-13 place-items-center rounded-full bg-(--accent) text-(--on-accent) shadow-[0_6px_18px_#d82b1059]">{icon('plus')}</button>{nav('receipts', t('Fişler', 'Receipts'), 'receipt')}</nav>}>
    <div className="grid gap-5">
    <h3 ref={summary} tabIndex={-1} className={heading}>{tab === 'add' ? t('Yeni fiş', 'New receipt') : tab === 'summary' ? t('Özet', 'Summary') : t('Fişler', 'Receipts')}</h3>

    <div role="status" className="grid gap-2 empty:hidden">{notes.map((note, i) => <p key={`${i}-${note.text[1]}`} className={`flex gap-2.5 rounded-xl border px-3 py-2.5 text-sm leading-relaxed ${tones[note.tone]}`}><span aria-hidden="true" className="mt-0.5">{icon(note.tone === 'good' ? 'check' : 'activity')}</span>{text(language, note.text)}</p>)}</div>

    {tab === 'add' && <>
      <fieldset><legend className={`mb-2 ${label}`}>{t('Hangi fişi ekleyelim?', 'Which receipt should we add?')}</legend>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">{samples.map(item => <button key={item.id} type="button" aria-pressed={sample.id === item.id} disabled={stage === 'reading'} onClick={() => choose(item)} className={`${picked(sample.id === item.id)} min-w-0 !items-start`}><span aria-hidden="true" className="mt-0.5">{icon(item.kind === 'digital' ? 'mail' : 'receipt')}</span><span className="min-w-0"><span className="block truncate">{item.merchant}</span><span className="block text-sub">{item.kind === 'digital' ? t('E-fatura', 'E-invoice') : t('Fotoğraf', 'Photo')} · {money(item.total)}</span></span></button>)}</div>
      </fieldset>

      <div className="grid items-start gap-5 lg:grid-cols-[300px_minmax(0,1fr)]">
        <div className="contents lg:grid lg:gap-4">
          <div className="relative mx-auto w-full max-w-[300px] overflow-hidden bg-[#fbfaf6] px-5 py-6 font-mono text-[13px] leading-6 text-[#26241f] shadow-[0_10px_30px_#0003]" role="group" aria-label={t('Fişin kendisi', 'The receipt itself')}>
            <p lang="tr" className="text-center text-sm font-bold uppercase">{sample.merchant}</p><p className="text-center text-xs">{sample.date}{sample.documentNo && <><br/>{sample.documentNo}</>}</p>
            <ul className="mt-3 border-y border-dashed border-[#a8a499] py-2">{sample.lines.map(line => <li key={line.name} className={`flex justify-between gap-3 ${line.unread ? 'opacity-45 blur-[.6px]' : ''}`}><span className="min-w-0">{line.name}</span><span className="shrink-0">{(line.amount / 100).toFixed(2).replace('.', ',')}</span></li>)}</ul>
            <p className="mt-2 flex justify-between text-base font-bold"><span>{t('TOPLAM', 'TOTAL')}</span><span>{money(sample.total)}</span></p>
            {stage === 'reading' && <span aria-hidden="true" className="receipt-scan absolute inset-x-0 h-12 border-b-2 border-(--accent) bg-gradient-to-b from-transparent to-[#ee301333]"/>}
          </div>
          <div className={`${box} grid gap-1 p-4 max-lg:order-1`}>
            <Switch on={online} onChange={value => connect(value, sync)} label={t('İnternet bağlantısı', 'Internet connection')}/>
            <Switch on={sync} onChange={value => connect(online, value)} label={t('Bulut eşitleme', 'Cloud sync')}/>
            <p className="mt-1 text-sm leading-relaxed text-sub">{text(language, engineText[engine])}</p>
          </div>
        </div>

        <section aria-label={t('Okunan fiş', 'Receipt as read')} className={`${box} min-w-0 p-4 sm:p-5`}>
          {stage !== 'review'
            ? <div className="grid min-h-28 place-content-center lg:min-h-60 justify-items-center gap-4 text-center">
              <p role="status" className="max-w-80 text-sm leading-relaxed text-sub">{stage === 'reading' ? t('Mağaza, tarih, toplam ve kalemler okunuyor…', 'Reading the store, date, total, and items…') : t('Uygulama fişi okuyup kalemleri buraya yazacak.', 'The app reads the receipt and lists its items here.')}</p>
              <button type="button" className={main} disabled={stage === 'reading'} onClick={() => { setNotes([]); setStage('reading') }}>{icon('target')}{stage === 'reading' ? t('Okunuyor', 'Reading') : t('Fişi okut', 'Read the receipt')}</button>
            </div>
            : <>
              <h4 ref={review} tabIndex={-1} className="text-xl font-extrabold tracking-tight outline-none">{sample.merchant}</h4>
              <p className="mt-0.5 text-sm text-sub">{sample.date} · {engine === 'server' ? 'PaddleOCR' : engine === 'device' ? 'ML Kit' : t('E-fatura dosyası', 'E-invoice file')}</p>
              <label className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm font-medium">{t('Fişin kategorisi', 'Receipt category')}<select className={select} value={category} onChange={event => setCategory(event.target.value as Category)}>{options}</select></label>
              <div role="status" className="mt-3 grid gap-2 empty:hidden">
                {readNote && <p className={`rounded-xl border px-3 py-2.5 text-sm leading-relaxed ${good}`}>{text(language, readNote)}</p>}
                {state.status !== 'ok' && <p className={`rounded-xl border px-3 py-2.5 text-sm leading-relaxed ${warn}`}>{t(`Kalemlerin toplamı (${money(total)}) fiş toplamından (${money(sample.total)}) farklı. Kaydedilen tutar kalemlerin toplamıdır; kontrol et.`, `The items add up to ${money(total)}, but the receipt says ${money(sample.total)}. The items’ total is what gets saved, so check it.`)}{state.suspect && ` ${t(`Fark “${state.suspect}” kaleminin tutarı kadar.`, `The gap equals the amount of “${state.suspect}”.`)}`}</p>}
              </div>
              <p className={`mt-5 ${label}`}>{t('Ürünler', 'Items')} · {rows.length}</p>
              <ul className="mt-2 divide-y divide-line border-y border-line">{rows.map((row, i) => <li key={row.id} className="grid grid-cols-[minmax(0,1fr)_104px_44px] items-center gap-x-2 gap-y-1.5 py-2.5 sm:grid-cols-[minmax(0,1fr)_170px_104px_44px]">
                {row.raw || row.name && row.id <= sample.lines.length + 1
                  ? <div className="min-w-0"><p className="text-sm font-medium">{row.name}</p>{row.raw && <p className="truncate font-mono text-xs text-sub">{row.raw}</p>}</div>
                  : <input className={field} aria-label={t(`${i + 1}. kalemin adı`, `Name of item ${i + 1}`)} placeholder={t('Ürün adı', 'Product name')} maxLength={40} value={row.name} onChange={event => edit(row.id, { name: event.target.value })}/>}
                <input inputMode="decimal" className={`${field} text-right tabular-nums ${parseAmount(row.typed) === null ? '!border-[#ef4444]' : ''}`} aria-label={t(`${row.name || `${i + 1}. kalem`} tutarı`, `Amount of ${row.name || `item ${i + 1}`}`)} aria-invalid={parseAmount(row.typed) === null} value={row.typed} onChange={event => edit(row.id, { typed: event.target.value, amount: parseAmount(event.target.value) ?? 0 })}/>
                <button type="button" className="tactile grid size-11 place-items-center rounded-xl text-sub hover:bg-hover hover:text-ink" aria-label={t(`${row.name || `${i + 1}. kalem`}: sil`, `Remove ${row.name || `item ${i + 1}`}`)} onClick={() => setRows(list => list.filter(item => item.id !== row.id))}>{icon('close')}</button>
                <div className="col-span-3 flex flex-wrap items-center gap-x-2 sm:col-span-1 sm:col-start-2 sm:row-start-1"><select className={`${select} !min-h-9`} aria-label={t(`${row.name || `${i + 1}. kalem`} kategorisi`, `Category of ${row.name || `item ${i + 1}`}`)} value={row.category} onChange={event => edit(row.id, { category: event.target.value as Category, learned: false })}>{options}</select>{row.learned && <span className="text-xs text-sub">{t('Önceki düzeltmenden', 'From your earlier correction')}</span>}</div>
              </li>)}</ul>
              <div className="mt-3 flex flex-wrap gap-2">
                <button type="button" className={small} onClick={() => add()}>{icon('plus')}{t('Kalem ekle', 'Add an item')}</button>
                {missed && <button type="button" className={small} onClick={() => add(missed.name, missed.amount)}>{t('Fişteki silik satırı ekle', 'Add the faded line')}</button>}
              </div>
              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4"><p><span className="block text-sm text-sub">{t('Kaydedilecek tutar', 'Amount to save')}</span><span className="text-2xl font-extrabold tracking-tight tabular-nums">{money(total)}</span></p><button type="button" className={main} disabled={!rows.length || broken} onClick={save}>{icon('check')}{t('Fişi kaydet', 'Save the receipt')}</button></div>
              {broken && <p className="mt-2 text-sm text-sub">{t('Kırmızı çerçeveli tutarı düzelt.', 'Fix the amount with the red border.')}</p>}
            </>}
        </section>
      </div>
    </>}

    {tab === 'summary' && <div className="grid items-start gap-5 lg:grid-cols-2">
      <div className="grid gap-5">
        <div><p className={label}>{t('Toplam harcama', 'Total spending')}</p>
          <p className="mt-1 text-[40px] leading-none font-extrabold tracking-tight tabular-nums">{money(spent.total)}</p>
          <p className="mt-2 text-sm text-sub">{waiting ? sync ? t(`${waiting} fiş bağlantı bekliyor, internet gelince eşitlenecek.`, `${waiting} waiting for a connection; they sync once you are online.`) : t(`${waiting} fiş yalnızca bu telefonda.`, `${waiting} kept only on this phone.`) : t('Ayın başından kalan harcamalar örnek veridir.', 'Spending from earlier in the month is example data.')}</p>
          <button type="button" className={`${main} mt-4`} onClick={openAdd}>{icon('plus')}{saved.length ? t('Başka fiş ekle', 'Add another') : t('Fiş ekle', 'Add a receipt')}</button></div>
        <section aria-label={t('Kategoriler', 'Categories')} className="border-t-2 border-ink pt-3"><h4 className={label}>{t('Kategoriler', 'Categories')}</h4>
          <div className={`${box} mt-2 p-4`}><div aria-hidden="true" className="flex h-1.5 gap-0.5">{kinds.map((id, i) => <span key={id} style={{ width: `${spent[id] / spent.total * 100}%`, background: shades[i] }}/>)}</div>
            <ul className="mt-2 divide-y divide-line text-sm">{kinds.map((id, i) => <li key={id} className="flex items-center gap-2.5 py-2.5"><span aria-hidden="true" className="size-2 rounded-full" style={{ background: shades[i] }}/><span className="flex-1 font-semibold">{text(language, categories[id])}</span><span className="font-bold tabular-nums">{money(spent[id])}</span></li>)}</ul></div>
        </section>
      </div>
      <section aria-label={t('Bütçeler', 'Budgets')}><h4 className={label}>{t('Bütçeler · bu ay', 'Budgets · this month')}</h4>
        <ul className={`${box} mt-2 divide-y divide-line px-4`}>{(Object.keys(limits) as BudgetId[]).map(id => {
          const now = level(spent[id], limits[id]), share = percent(spent[id], limits[id])
          return <li key={id} className="py-3 text-sm"><p className="flex justify-between gap-3"><span className="font-semibold">{text(language, budgetName(id))}</span><span className="text-sub tabular-nums">{language === 'tr' ? `%${share}` : `${share}%`}</span></p>
            {bar(levelColor[now], share)}
            <p className="mt-1.5 text-sub tabular-nums">{money(spent[id])} / {money(limits[id])}{now !== 'ok' && <span className="font-semibold text-ink"> · {now === 'warning' ? t('Limitin %80’ine ulaştın', '80% of the limit') : spent[id] > limits[id] ? t(`${money(spent[id] - limits[id])} aşıldı`, `${money(spent[id] - limits[id])} over`) : t('limit doldu', 'limit reached')}</span>}</p>
          </li>
        })}</ul>
        <p className="mt-3 text-sm leading-relaxed text-sub">{t('Bütçeye fişin tamamı, fişin kendi kategorisiyle işlenir.', 'A receipt counts towards a budget with its full amount and its own category.')}</p>
      </section>
    </div>}

    {tab === 'receipts' && <section aria-label={t('Bu denemede eklediklerin', 'What you added here')}><h4 className={label}>{t('Aralık 2026', 'December 2026')}</h4>
      {saved.length
        ? <ul className={`${box} mt-2 divide-y divide-line px-4`}>{saved.map((receipt, i) => <li key={i} className="flex items-center gap-3 py-2.5 text-sm"><span className="min-w-0 flex-1"><span className="block truncate font-semibold">{receipt.merchant}</span><span className="block text-sub">{text(language, categories[receipt.category])}{!receipt.synced && ` · ${t('eşitlenmedi', 'not synced')}`}</span></span><span className="font-bold tabular-nums">{money(receipt.amount)}</span><button type="button" className="tactile grid size-11 shrink-0 place-items-center rounded-xl text-sub hover:bg-hover hover:text-ink" aria-label={t(`${receipt.merchant} fişini sil`, `Delete the receipt from ${receipt.merchant}`)} onClick={() => { setSaved(list => list.filter((_, at) => at !== i)); setNotes([]) }}>{icon('close')}</button></li>)}</ul>
        : <div className={`${box} mt-2 grid justify-items-center gap-3 px-4 py-10 text-center`}><p className="text-sm text-sub">{t('Henüz fiş eklemedin.', 'You have not added a receipt yet.')}</p><button type="button" className={main} onClick={openAdd}>{icon('plus')}{t('Fiş ekle', 'Add a receipt')}</button></div>}
    </section>}
    </div>
  </AppFrame>
}
