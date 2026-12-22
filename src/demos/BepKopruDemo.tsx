import { Fragment, useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { text } from '../portfolio'
import type { Pair } from '../portfolio'
import { check, numbersOf } from './bepCheck'
import type { Check } from './bepCheck'
import { questions } from './bepData'
import type { Question } from './bepData'
import AppFrame from './AppFrame'
import { bad, box, field, good, main, picked, small, useStepFocus, warn } from './shared'
import type { DemoProps } from './shared'

type StudentId = 'a' | 'b'
type Version = { value: string; choices: readonly string[]; from: 'ai' | 'teacher' | 'original' }
type Versions = Record<StudentId, Version[]>
type Mark = 'right' | 'wrong' | 'blank'
const steps: readonly Pair[] = [['Kâğıt yükle', 'Upload'], ['Okunan metin', 'Text read'], ['Karşılaştır', 'Compare'], ['Yazdır', 'Print']]
const marks: Record<Mark, Pair> = { right: ['Doğru', 'Right'], wrong: ['Yanlış', 'Wrong'], blank: ['Boş', 'Blank'] }
const letters = 'ABCD'

const Digits = ({ children }: { children: string }) => <>{children.split(/(\d+(?:[.,]\d+)?)/).map((part, i) => i % 2 ? <strong key={i} className="rounded bg-current/12 px-0.5 font-semibold tabular-nums">{part}</strong> : <Fragment key={i}>{part}</Fragment>)}</>
const Triangle = () => <svg aria-hidden="true" viewBox="0 0 120 64" className="mt-1 h-14 w-28" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round"><path d="M10 58 60 6l50 52zM60 6v52M35 32h50"/></svg>

export default function BepKopruDemo({ language, light, icon }: DemoProps) {
  const t = (tr: string, en: string) => language === 'tr' ? tr : en
  // The reader takes one number wrong on purpose: this is the mistake the checks can't see.
  const readTexts = () => questions.map(item => item.id === 2 ? item.source[language].replace('18', '13') : item.source[language])
  const [step, setStep] = useState(0)
  // How far the steps are still valid: changing something earlier closes the later ones again.
  const [reached, setReached] = useState(0)
  const [busy, setBusy] = useState<{ label: string; next: number } | null>(null)
  const [students, setStudents] = useState<readonly StudentId[]>(['a', 'b'])
  const [sources, setSources] = useState<string[]>(readTexts)
  const [kept, setKept] = useState<readonly number[]>([])
  const [editing, setEditing] = useState<number | null>(null)
  const [limits, setLimits] = useState<Record<StudentId, number>>({ a: 10, b: 6 })
  const [versions, setVersions] = useState<Versions | null>(null)
  const [approved, setApproved] = useState<readonly StudentId[]>([])
  const [student, setStudent] = useState<StudentId>('a')
  const [current, setCurrent] = useState(0)
  const [draft, setDraft] = useState<string | null>(null)
  const [notice, setNotice] = useState('')
  const [stacked, setStacked] = useState(false)
  const [results, setResults] = useState<Partial<Record<string, Mark>>>({})
  const heading = useStepFocus<HTMLHeadingElement>(step)

  useEffect(() => {
    if (!busy) return
    const timer = window.setTimeout(() => { setStep(busy.next); setReached(value => Math.max(value, busy.next)); setBusy(null) }, 1100)
    return () => window.clearTimeout(timer)
  }, [busy])

  const name = (id: StudentId) => t(id === 'a' ? 'Öğrenci A' : 'Öğrenci B', id === 'a' ? 'Student A' : 'Student B')
  const original = (index: number): Version => ({ value: sources[index], choices: questions[index].choices ?? [], from: 'original' })
  function write(index: number, limit: number): Version {
    const question = questions[index], numbers = numbersOf(sources[index])
    if (!question.adapt || kept.includes(index) || numbers.length !== 2) return original(index)
    return { value: question.adapt[limit < 10 ? 'b' : 'a'][language](numbers[0], numbers[1]), choices: question.choices ?? [], from: 'ai' }
  }
  function judge(index: number, version: Version, limit: number): Check | null {
    if (version.from === 'original') return null
    return check(sources[index], version.value, { language, limit, choicesFrom: questions[index].choices, choicesTo: version.choices })
  }
  const blocked = (id: StudentId) => versions ? versions[id].flatMap((version, i) => judge(i, version, limits[id])?.passed === false ? [i + 1] : []) : []

  function confirmText() {
    setEditing(null)
    const next: Versions = { a: questions.map((_, i) => write(i, limits.a)), b: questions.map((_, i) => write(i, limits.b)) }
    // The first try gets one question wrong, as it can in the real app.
    const first = students[0]
    if (next[first][0].from === 'ai') next[first][0] = { ...next[first][0], value: questions[0].breakers[0].apply(next[first][0].value, language) }
    setVersions(next); setApproved([]); setResults({}); setStudent(first); setCurrent(0); setDraft(null); setNotice('')
    setReached(1)
    setBusy({ label: t(`Sorular uyarlanıyor: ${students.length} öğrenci, ${questions.length} soru`, `Adapting: ${students.length} students, ${questions.length} questions`), next: 2 })
  }
  function change(id: StudentId, index: number, version: Version) {
    if (!versions) return
    setVersions({ ...versions, [id]: versions[id].map((item, i) => i === index ? version : item) })
    setDraft(null)
    setReached(2)
    const dropped = approved.includes(id)
    if (dropped) setApproved(approved.filter(item => item !== id))
    setNotice(dropped ? t(`Soru değişti, ${name(id)} için verilen onay kalktı.`, `The question changed, so the approval for ${name(id)} was removed.`) : '')
  }
  function restart() {
    setStep(0); setReached(0); setBusy(null); setStudents(['a', 'b']); setSources(readTexts()); setKept([]); setEditing(null); setLimits({ a: 10, b: 6 })
    setVersions(null); setApproved([]); setStudent('a'); setCurrent(0); setDraft(null); setNotice(''); setStacked(false); setResults({})
  }

  const outgoing = students.flatMap(id => sources.flatMap((source, i) => questions[i].adapt && !kept.includes(i) ? [{ soru: source, en_fazla_kelime: limits[id] }] : []))
  const misread = sources[1].includes('13') && !sources[1].includes('18')

  const paper = (title: string, content: (question: Question, index: number) => ReactNode, tag?: string) => <div className="min-w-0 rounded-lg bg-white p-4 text-[13px] leading-relaxed text-[#1b1b1b] shadow-[0_1px_8px_rgb(0_0_0/.18)] sm:p-5">
    <div className="flex items-center justify-between gap-3 border-b border-black/25 pb-2"><p className="font-semibold">{title}</p>{tag ? <span className="rounded border border-black/40 px-1.5 text-xs font-semibold">□ {tag}</span> : <span className="text-xs text-black/60">{t('Ad: ........', 'Name: ........')}</span>}</div>
    <ol className="mt-3 grid gap-3">{questions.map((question, i) => <li key={question.id} className="flex gap-2"><span className="font-semibold">{i + 1}.</span><div className="min-w-0 flex-1">{content(question, i)}</div></li>)}</ol>
  </div>
  const choiceRow = (choices: readonly string[]) => choices.length > 0 && <p className="mt-1 flex flex-wrap gap-x-4">{choices.map((item, i) => <span key={i}>{letters[i]}) {item}</span>)}</p>
  const sheetTitle = t('Karışık Problemler', 'Mixed Problems')
  const originalPaper = paper(sheetTitle, (question, i) => <><p>{question.source[language]}</p>{choiceRow(question.choices ?? [])}{i === 3 && <Triangle/>}</>)

  const stepper = <ol className="flex gap-1 overflow-x-auto">{steps.map((item, i) => <li key={item[1]} className="shrink-0">
    <button type="button" disabled={i > reached || busy !== null} aria-current={i === step ? 'step' : undefined} onClick={() => setStep(i)} className={`tactile flex min-h-11 items-center gap-2 rounded-[10px] px-3 text-sm font-medium disabled:opacity-50 ${i === step ? 'bg-hover font-semibold' : 'text-sub hover:bg-hover'}`}>
      <span aria-hidden="true" className={`grid size-6 place-items-center rounded-full text-xs font-semibold ${i === step ? 'bg-ink text-canvas' : 'bg-hover'}`}>{i < reached && i !== step ? icon('check') : i + 1}</span><span className={i === step ? '' : 'max-sm:sr-only'}>{text(language, item)}</span>
    </button>
  </li>)}</ol>
  const header = <div className="p-2.5 sm:p-3"><div className="flex flex-wrap items-center gap-x-4 gap-y-1 rounded-[26px] border border-line bg-(--card) px-3.5 py-1.5"><span className="mr-auto flex min-h-10 items-center gap-2.5 text-base font-bold tracking-tight"><span aria-hidden="true" className="grid size-8 place-items-center rounded-[9px] bg-(--accent) text-(--on-accent)"><svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M3 18h18M5 18a7 7 0 0 1 14 0M9 6h6M12 6v5"/></svg></span>BEP-Köprü</span>{stepper}</div></div>
  const again = <button type="button" className={small} onClick={restart}>{t('Baştan başla', 'Start over')}</button>
  /** The rounded action bar at the bottom of every step. */
  const actions = 'flex w-fit max-w-full flex-wrap items-center gap-3 rounded-[26px] border border-[color-mix(in_srgb,var(--color-ink)_45%,transparent)] bg-(--card) p-2 pr-4'
  const title = (value: string, note: string) => <div><p className="text-sm text-sub"><b className="font-semibold text-ink">{t(`Adım ${step + 1} / 4`, `Step ${step + 1} of 4`)}</b> · {sheetTitle} · {t('3. sınıf', '3rd grade')}</p><h3 ref={heading} tabIndex={-1} className="mt-1 scroll-mt-24 text-[28px] leading-tight font-bold tracking-tight outline-none">{value}</h3><p className="mt-1 text-sm leading-relaxed text-sub">{note}</p></div>

  if (busy) return <AppFrame app="bep" light={light} header={header} below={again}><div role="status" className={`${box} grid min-h-56 place-content-center gap-4 p-6 text-center`}><p className="font-medium">{busy.label}…</p><span aria-hidden="true" className="mx-auto block h-1.5 w-56 max-w-full overflow-hidden rounded-full bg-hover"><span className="demo-progress block h-full rounded-full bg-[#15803d]"/></span></div></AppFrame>

  return <AppFrame app="bep" light={light} header={header} below={again}>
    <div className="grid gap-5">
    {step === 0 && <>
      {title(t('Kâğıt yükle', 'Upload a sheet'), t('Bu örnekte kâğıt hazır. Uygulamada fotoğraf, PDF ya da Word dosyası eklenir.', 'The sheet is ready in this example. In the app you add a photo, a PDF, or a Word file.'))}
      <div className="grid gap-5 md:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        {originalPaper}
        <div className="grid content-start gap-4">
          <div className={`${box} flex items-center gap-3 p-4`}><span aria-hidden="true" className="text-sub">{icon('file')}</span><div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold">karisik-problemler.pdf</p><p className="text-sm text-sub">{t('3. sınıf · 4 soru', '3rd grade · 4 questions')}</p></div><span className="text-(--good-ink)">{icon('check')}</span></div>
          <fieldset><legend className="mb-2 text-sm font-semibold">{t('Kimin için uyarlansın?', 'Who is it for?')}</legend>
            <div className="grid gap-2">{(['a', 'b'] as const).map(id => { const on = students.includes(id); return <button key={id} type="button" aria-pressed={on} className={`${picked(on)} justify-between`} onClick={() => { setStudents(on ? students.filter(item => item !== id) : (['a', 'b'] as const).filter(item => item === id || students.includes(item))); setReached(0) }}><span>{name(id)}<span className="block text-sm font-normal text-sub">{t(`Cümlede en fazla ${limits[id]} kelime`, `At most ${limits[id]} words per sentence`)}</span></span>{on && icon('check')}</button> })}</div>
          </fieldset>
          <p className="text-sm leading-relaxed text-sub">{t('Öğrencinin adı ya da raporu sisteme girilmez. Yalnızca kelime sınırı bilinir.', 'The student’s name or report never goes in. The system only knows the word limit.')}</p>
          <button type="button" className={`${main} w-fit`} disabled={!students.length} onClick={() => setBusy({ label: t('Kâğıttaki metin okunuyor', 'Reading the text on the sheet'), next: 1 })}>{t('Metni oku', 'Read the text')}</button>
        </div>
      </div>
    </>}

    {step === 1 && <>
      {title(t('Okunan metni onayla', 'Confirm the text'), t('Okunanı kâğıtla karşılaştır. Bir sayı yanlış okundu; bulup düzeltebilir misin?', 'Compare it with the sheet. One number was read wrong. Can you find and fix it?'))}
      <div className="grid items-start gap-5 md:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)]">
        {originalPaper}
        <ul className="grid gap-3">{questions.map((question, i) => {
          const skipped = kept.includes(i) || !question.adapt
          return <li key={question.id} className={`${box} p-4`}>
            <div className="flex items-center justify-between gap-3"><h4 className="text-sm font-semibold">{t(`Soru ${i + 1}`, `Question ${i + 1}`)}</h4>{question.adapt && editing !== i && <button type="button" className="tactile -my-2 min-h-11 rounded-lg px-2 text-sm font-medium text-sub hover:text-ink" aria-label={t(`Soru ${i + 1}: metni düzenle`, `Question ${i + 1}: edit the text`)} onClick={() => setEditing(i)}>{t('Düzenle', 'Edit')}</button>}</div>
            {editing === i
              ? <div className="mt-2 grid gap-2"><textarea autoFocus rows={3} maxLength={220} className={field} aria-label={t(`Soru ${i + 1} metni`, `Text of question ${i + 1}`)} value={sources[i]} onChange={event => { setSources(sources.map((item, at) => at === i ? event.target.value : item)); setReached(1) }}/><button type="button" className={`${small} w-fit`} onClick={() => setEditing(null)}>{t('Tamam', 'Done')}</button></div>
              : <p className="mt-1.5 text-sm leading-relaxed"><Digits>{sources[i]}</Digits></p>}
            {question.choices && <p className="mt-1 flex flex-wrap gap-x-4 text-sm text-sub">{question.choices.map((item, at) => <span key={at}>{letters[at]}) {item}</span>)}</p>}
            {question.adapt
              ? <label className="mt-2 flex min-h-11 w-fit cursor-pointer items-center gap-2.5 text-sm text-sub"><input type="checkbox" className="size-4 accent-current" checked={kept.includes(i)} onChange={() => { setKept(skipped ? kept.filter(item => item !== i) : [...kept, i]); setReached(1) }}/>{t('Bu soruyu değiştirme', 'Leave this question as it is')}</label>
              : <p className={`mt-3 rounded-[10px] border px-3 py-2 text-sm leading-relaxed ${warn}`}>{t('Şekilli soru güvenilir okunamadı. Olduğu gibi kalacak, metni dışarı gitmeyecek.', 'This question has a figure and couldn’t be read reliably. It stays as it is and its text goes nowhere.')}</p>}
          </li>
        })}</ul>
      </div>
      <details className={`${box} group px-4`}><summary className="flex min-h-12 cursor-pointer items-center gap-2 text-sm font-semibold">{icon('lock')}{t('Dışarı giden veri', 'Data that leaves')}<span className="font-normal text-sub">{t(`${outgoing.length} istek`, `${outgoing.length} requests`)}</span></summary>
        <p className="text-sm leading-relaxed text-sub">{t('Yapay zekâ servisine yalnızca bunlar gider. Fotoğraf, öğrenci adı ve rapor gitmez.', 'Only this goes to the AI service. The photo, the student’s name, and the report don’t.')}</p>
        <pre tabIndex={0} className="my-3 max-h-56 overflow-auto rounded-[10px] bg-canvas p-3 font-mono text-xs leading-relaxed whitespace-pre-wrap">{JSON.stringify(outgoing, null, 2)}</pre>
      </details>
      <div className={actions}><button type="button" className={main} disabled={sources.some(item => !item.trim())} onClick={confirmText}>{t('Metni onayla', 'Confirm the text')}</button><p className="min-w-0 flex-1 basis-56 text-sm text-sub">{t('Yanlış okunan bir sayıyı sistem yakalayamaz. Bu yüzden bu adım öğretmenin.', 'The system can’t catch a number that was read wrong. That’s why this step is the teacher’s.')}</p></div>
    </>}

    {step === 2 && versions && (() => {
      const version = versions[student][current], question = questions[current], result = judge(current, version, limits[student]), stops = blocked(student)
      const show = (value: number | null) => value === null ? '?' : String(value).replace('-', '−')
      const [na, nb] = numbersOf(sources[current]), [ma, mb] = numbersOf(version.value)
      const list = (values: readonly string[]) => values.join(', ')
      const rows: { label: string; ok: boolean; note: string; soft?: boolean }[] = result ? [
        { label: t('Sayılar', 'Numbers'), ok: result.numbers.ok, note: result.numbers.ok ? t('Aynı', 'Same') : [result.numbers.missing.length && t(`Eksik: ${list(result.numbers.missing)}`, `Missing: ${list(result.numbers.missing)}`), result.numbers.extra.length && t(`Fazla: ${list(result.numbers.extra)}`, `Extra: ${list(result.numbers.extra)}`)].filter(Boolean).join(' · ') },
        { label: t('İşlem', 'Operation'), ok: result.operation.ok, note: result.operation.ok ? t('Aynı', 'Same') : result.operation.to === null ? t('Anlaşılamadı', 'Unclear') : `${result.operation.from ?? '?'} → ${result.operation.to}` },
        { label: t('Cevap', 'Answer'), ok: result.answer.ok, note: result.answer.ok ? show(result.answer.to) : `${show(result.answer.from)} → ${show(result.answer.to)}` },
        { label: t('Olumsuzluk ve koşul', 'Negation and conditions'), ok: result.conditions.ok, note: result.conditions.ok ? t('Aynı', 'Same') : result.conditions.missing.length ? t(`Silindi: ${list(result.conditions.missing)}`, `Lost: ${list(result.conditions.missing)}`) : t(`Eklendi: ${list(result.conditions.extra)}`, `Added: ${list(result.conditions.extra)}`) },
        { label: t('Şıklar', 'Choices'), ok: result.choices.ok, note: result.choices.any ? result.choices.ok ? t('Aynı', 'Same') : t('Değişti', 'Changed') : t('Şık yok', 'None') },
        { label: t('Cümle uzunluğu', 'Sentence length'), ok: result.length.ok, soft: true, note: t(`En uzun ${result.length.longest} / ${result.length.limit} kelime`, `Longest ${result.length.longest} / ${result.length.limit} words`) },
      ] : []
      const allDone = students.every(id => approved.includes(id))
      return <>
        {title(t('Karşılaştır ve onayla', 'Compare and approve'), t('Yeni soru, asıl sorunun aynısı mı? Denetim burada gerçekten çalışır: metni istediğin gibi boz ve sonucu gör.', 'Is it still the same question? The check really runs here: break the text any way you like and see.'))}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div role="group" aria-label={t('Öğrenci', 'Student')} className="flex flex-wrap gap-2">{students.map(id => <button key={id} type="button" aria-pressed={id === student} className={picked(id === student)} onClick={() => { setStudent(id); setDraft(null); setNotice('') }}>{name(id)}{approved.includes(id) ? <span className="text-sub">· {t('onaylı', 'approved')}</span> : null}</button>)}</div>
          <div role="group" aria-label={t('Soru', 'Question')} className="flex gap-1.5">{questions.map((item, i) => { const stop = stops.includes(i + 1); return <button key={item.id} type="button" aria-pressed={i === current} aria-label={`${t(`Soru ${i + 1}`, `Question ${i + 1}`)}${stop ? t(', durduruldu', ', stopped') : ''}`} onClick={() => { setCurrent(i); setDraft(null) }} className={`tactile relative grid size-11 place-items-center rounded-[10px] border text-sm font-semibold ${i === current ? 'border-(--accent) bg-(--accent) text-(--on-accent)' : 'border-line bg-(--card) text-sub'}`}>{i + 1}{stop && <span aria-hidden="true" className="absolute top-1 right-1 size-2 rounded-full bg-[#ef4444]"/>}</button> })}</div>
        </div>
        <div className="grid gap-3 md:grid-cols-2">
          <div className={`${box} p-4`}><h4 className="text-sm font-semibold text-sub">{t('Asıl soru', 'Original')}</h4><p className="mt-2 leading-relaxed"><Digits>{sources[current]}</Digits></p>{question.choices && <p className="mt-2 flex flex-wrap gap-x-4 text-sm">{question.choices.map((item, i) => <span key={i}>{letters[i]}) {item}</span>)}</p>}{current === 3 && <Triangle/>}</div>
          <div className={`${box} p-4`}><h4 className="text-sm font-semibold text-sub">{t('Yeni hâli', 'New version')}{version.from === 'teacher' && <span className="font-normal"> · {t('elle düzeltildi', 'edited by hand')}</span>}</h4>
            {draft !== null
              ? <div className="mt-2 grid gap-2"><textarea autoFocus rows={4} maxLength={260} className={field} aria-label={t('Yeni metin', 'New text')} value={draft} onChange={event => setDraft(event.target.value)}/><p className="text-sm text-sub">{t('Her satıra bir cümle yaz.', 'Write one sentence per line.')}</p><div className="flex flex-wrap gap-2"><button type="button" className={main} disabled={!draft.trim()} onClick={() => change(student, current, { ...version, value: draft.trim(), from: 'teacher' })}>{t('Kaydet ve denetle', 'Save and check')}</button><button type="button" className={small} onClick={() => setDraft(null)}>{t('Vazgeç', 'Cancel')}</button></div></div>
              : <><p className="mt-2 leading-relaxed whitespace-pre-line"><Digits>{version.value}</Digits></p>{version.choices.length > 0 && <p className="mt-2 flex flex-wrap gap-x-4 text-sm">{version.choices.map((item, i) => <span key={i}>{letters[i]}) {item}</span>)}</p>}{current === 3 && <Triangle/>}</>}
          </div>
        </div>
        {result
          ? <>
            <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">{rows.map(row => <li key={row.label} className={`flex items-start gap-2.5 rounded-[10px] border px-3 py-2.5 text-sm ${row.ok ? 'border-line bg-tint' : row.soft ? warn : bad}`}><span aria-hidden="true" className={`mt-0.5 ${row.ok ? 'text-(--good-ink)' : row.soft ? 'text-[#d9a53a]' : 'text-[#ef4444]'}`}>{icon(row.ok ? 'check' : 'close')}</span><span className="min-w-0"><span className="block font-medium">{row.label}</span><span className="block text-sub">{row.note}</span></span></li>)}</ul>
            <div role="status" className={`rounded-2xl border p-4 ${result.passed ? good : bad}`}>
              <p className="font-semibold">{result.passed ? t('Geçti: aynı soru', 'Passed: it’s the same question') : t('Durduruldu: soru değişti', 'Stopped: the question changed')}</p>
              {!result.passed && result.numbers.ok && result.operation.ok && <p className="mt-1 text-sm">{result.conditions.ok ? t('Şıklar asıl sorudakiyle aynı değil.', 'The choices don’t match the original.') : t('Hesap aynı ama sorunun koşulu değişti.', 'The sum is the same, but a condition in the question changed.')}</p>}
              {!result.passed && !(result.numbers.ok && result.operation.ok) && <dl className="mt-2 grid w-fit grid-cols-[auto_auto] items-baseline gap-x-4 gap-y-0.5 font-mono tabular-nums"><dt className="font-sans text-sm text-sub">{t('Asıl', 'Original')}</dt><dd>{na ?? '?'} {result.operation.from ?? '?'} {nb ?? '?'} = {show(result.answer.from)}</dd><dt className="font-sans text-sm text-sub">{t('Yeni', 'New')}</dt><dd>{ma ?? '?'} {result.operation.to ?? '?'} {mb ?? '?'} = {show(result.answer.to)}</dd></dl>}
              {result.passed && !result.length.ok && <p className="mt-1 text-sm text-sub">{t('Cümle uzun kaldı. Bu yalnızca uyarıdır, soruyu durdurmaz.', 'A sentence is still long. That’s only a warning and doesn’t stop the question.')}</p>}
            </div>
          </>
          : <p role="status" className={`${box} px-4 py-3 text-sm text-sub`}>{t('Asıl soru kullanılıyor, denetlenecek bir değişiklik yok.', 'The original question is used, so there’s nothing to check.')}</p>}
        {question.adapt && draft === null && <div className="grid gap-4 lg:grid-cols-2">
          <div><h4 className="mb-2 text-sm font-semibold">{t('Öğretmen', 'Teacher')}</h4><div className="flex flex-wrap gap-2">
            <button type="button" className={small} onClick={() => setDraft(version.value)}>{t('Düzelt', 'Edit')}</button>
            <button type="button" className={small} disabled={kept.includes(current)} onClick={() => change(student, current, write(current, limits[student]))}>{t('Yeniden üret', 'Generate again')}</button>
            <button type="button" className={small} disabled={version.from === 'original'} onClick={() => change(student, current, original(current))}>{t('Asıl soruyu kullan', 'Use the original')}</button>
          </div></div>
          <div><h4 className="mb-2 text-sm font-semibold">{t('Yapay zekâ hata yapsaydı', 'If the AI made a mistake')}</h4><div className="flex flex-wrap gap-2">
            {question.breakers.map(item => <button key={item.label[1]} type="button" className={small} disabled={kept.includes(current)} onClick={() => change(student, current, { ...write(current, limits[student]), value: item.apply(write(current, limits[student]).value, language) })}>{text(language, item.label)}</button>)}
            {question.choices && <button type="button" className={small} disabled={kept.includes(current)} onClick={() => change(student, current, { ...write(current, limits[student]), choices: ['25', '72', '35', '45'] })}>{t('B şıkkını değiştir', 'Change choice B')}</button>}
          </div></div>
        </div>}
        {notice && <p role="status" className={`rounded-[10px] border px-3.5 py-2.5 text-sm ${warn}`}>{notice}</p>}
        <div className={actions}>
          <button type="button" className={main} disabled={stops.length > 0 || approved.includes(student)} onClick={() => { const next = [...approved, student]; setApproved(next); setNotice(''); const rest = students.find(id => !next.includes(id)); if (rest) { setStudent(rest); setCurrent(0) } }}>{approved.includes(student) ? t('Onaylandı', 'Approved') : t(`${name(student)} kâğıdını onayla`, `Approve ${name(student)}’s sheet`)}</button>
          <button type="button" className={small} disabled={!allDone} onClick={() => { setStep(3); setReached(3) }}>{t('Yazdırmaya geç', 'Go to print')}{icon('right')}</button>
          <p className="text-sm text-sub">{stops.length ? t(`Soru ${stops.join(', ')} çözülmeden onaylanamaz.`, `Question ${stops.join(', ')} must be settled first.`) : allDone ? t('Bütün kâğıtlar onaylı.', 'Every sheet is approved.') : t('Son kararı öğretmen verir.', 'The teacher has the last word.')}</p>
        </div>
      </>
    })()}

    {step === 3 && versions && (() => {
      const id = student
      const key = (i: number) => `${id}${i}`
      const missed = questions.filter((_, i) => results[key(i)] === 'wrong' || results[key(i)] === 'blank').length
      const done = questions.every((_, i) => results[key(i)])
      const lower = limits[id] === 10 ? 8 : 6
      return <>
        {title(t('Yazdır', 'Print'), t('Kâğıtta öğrencinin adı yerine küçük bir işaret durur; arkadaşları kimin için uyarlandığını anlamaz.', 'A small mark stands in for the student’s name, so classmates can’t tell who it was adapted for.'))}
        {misread && <p className={`rounded-[10px] border px-3.5 py-2.5 text-sm leading-relaxed ${warn}`}>{t('Soru 2 kâğıtta 18 diyordu, burada 13 yazıyor. Bütün denetimler geçti, çünkü iki metin de aynı yanlış sayıyı taşıyor. 2. adımdaki öğretmen onayı bu yüzden var.', 'Question 2 said 18 on the sheet but says 13 here. Every check passed because both texts carry the same wrong number. That’s why the teacher confirms the text in step 2.')}</p>}
        <div className="flex flex-wrap justify-between gap-3">
          <div role="group" aria-label={t('Öğrenci', 'Student')} className="flex flex-wrap gap-2">{students.map(item => <button key={item} type="button" aria-pressed={item === student} className={picked(item === student)} onClick={() => setStudent(item)}>□ {item === 'a' ? 1 : 2}: {name(item)}</button>)}</div>
          <div role="group" aria-label={t('Görünüm', 'Layout')} className="hidden gap-2 md:flex">{[false, true].map(value => <button key={String(value)} type="button" aria-pressed={stacked === value} className={picked(stacked === value)} onClick={() => setStacked(value)}>{value ? t('Üst üste', 'Stacked') : t('Yan yana', 'Side by side')}</button>)}</div>
        </div>
        <div className={`grid items-start gap-5 ${stacked ? '' : 'md:grid-cols-2'}`}>
          <div className="min-w-0"><h4 className="mb-2 text-sm font-semibold text-sub">{t('Özgün kâğıt', 'Original sheet')}</h4>{originalPaper}</div>
          <div className="min-w-0"><h4 className="mb-2 text-sm font-semibold text-sub">{t('Uyarlanmış kâğıt', 'Adapted sheet')}</h4>{paper(sheetTitle, (_, i) => <><p className="whitespace-pre-line text-[15px] leading-[1.75]">{versions[id][i].value}</p>{choiceRow(versions[id][i].choices)}{i === 3 && <Triangle/>}</>, id === 'a' ? '1' : '2')}</div>
        </div>
        <div className={`${box} p-4`}>
          <h4 className="font-semibold">{t('Öğrenci çözdükten sonra', 'After the student solves it')}</h4>
          <p className="mt-1 text-sm text-sub">{t('Sonuçları işaretle; sistem bir sonraki kâğıt için öneri verir.', 'Mark the results and the system suggests a limit for the next sheet.')}</p>
          <ul className="mt-3 grid gap-2">{questions.map((question, i) => <li key={question.id} className="flex flex-wrap items-center gap-2"><span className="w-20 text-sm max-sm:w-full">{t(`Soru ${i + 1}`, `Question ${i + 1}`)}</span>{(Object.keys(marks) as Mark[]).map(mark => <button key={mark} type="button" aria-pressed={results[key(i)] === mark} className={picked(results[key(i)] === mark)} onClick={() => setResults({ ...results, [key(i)]: mark })}>{text(language, marks[mark])}</button>)}</li>)}</ul>
          <div role="status">{done && <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-line pt-4">
            {missed >= 2 && limits[id] > 6
              ? <><p className="min-w-0 flex-1 basis-64 text-sm leading-relaxed">{t(`${missed} soru yapılamadı. Öneri: cümleleri ${limits[id]} yerine en fazla ${lower} kelime tut.`, `${missed} questions weren’t solved. Suggestion: at most ${lower} words per sentence instead of ${limits[id]}.`)}</p><button type="button" className={main} onClick={() => { setLimits({ ...limits, [id]: lower }); setResults({}) }}>{t('Öneriyi kabul et', 'Accept')}</button></>
              : <p className="text-sm">{missed >= 2 ? t('Sınır zaten en düşükte. Bundan sonrası öğretmenin değerlendirmesi.', 'The limit is already the lowest. The rest is up to the teacher.') : t(`Sınır uygun görünüyor: ${limits[id]} kelime kalsın.`, `The limit looks right: keep ${limits[id]} words.`)}</p>}
          </div>}</div>
          {limits[id] === 8 && <p role="status" className="mt-3 text-sm text-sub">{t(`${name(id)} için yeni sınır 8 kelime. Sonraki kâğıtta kullanılacak.`, `The new limit for ${name(id)} is 8 words. It applies to the next sheet.`)}</p>}
        </div>
      </>
    })()}
    </div>
  </AppFrame>
}
