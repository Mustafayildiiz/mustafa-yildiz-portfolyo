import { useEffect, useState } from 'react'
import { text } from '../portfolio'
import type { Pair } from '../portfolio'
import { audit, auditedOf, contrast, criticalCap, firstPage, fixedPage, moduleWeight, score } from './yankiRules'
import type { AltChoice, Finding, FindingId, Module, Page, Score, Severity } from './yankiRules'
import AppFrame from './AppFrame'
import { bad, box, good, main, picked, saveFile, small, warn } from './shared'
import type { DemoProps } from './shared'

const severities: Record<Severity, { mark: string; name: Pair }> = {
  critical: { mark: '▲', name: ['Kritik', 'Critical'] }, important: { mark: '◆', name: ['Önemli', 'Important'] }, moderate: { mark: '●', name: ['Orta', 'Moderate'] }, low: { mark: '○', name: ['Düşük', 'Low'] },
}
const modules: Record<Module, { name: Pair; type: Pair }> = {
  rule: { name: ['Kural uyumu', 'Rule compliance'], type: ['Kural', 'Rules'] }, alt: { name: ['İçerik kalitesi', 'Content quality'], type: ['Alt metin', 'Alt text'] }, keyboard: { name: ['Klavye başarısı', 'Keyboard use'], type: ['Klavye', 'Keyboard'] },
}
const stages: readonly Pair[] = [['Sayfa yükleniyor', 'Loading the page'], ['Kurallar denetleniyor', 'Checking the rules'], ['Klavye testi', 'Keyboard test'], ['Alt metinler inceleniyor', 'Checking alt texts'], ['Puan hesaplanıyor', 'Working out the score']]
/** Recorded example results; no model runs in the browser. */
const alts: Record<AltChoice, { text: Pair; score?: number; verdict: Pair }> = {
  missing: { text: ['(alt metin yok)', '(no alt text)'], verdict: ['Görselin alt metni yok. Ekran okuyucu kullanan biri orada ne olduğunu öğrenemez.', 'The image has no alt text, so someone using a screen reader cannot tell what is there.'] },
  file: { text: ['IMG_2041.jpg', 'IMG_2041.jpg'], verdict: ['Alt metin yalnızca bir dosya adı.', 'The alt text is only a file name.'] },
  lake: { text: ['Karlı dağların önündeki turkuaz bir göl', 'A turquoise lake in front of snowy mountains'], score: .19, verdict: ['Alt metin göl diyor, görselde kırmızı bir araba var. Yalnızca kurallara bakan bir araç bunu geçerli sayar.', 'The alt text says a lake, but the image shows a red car. A rules-only tool would accept it.'] },
  vehicle: { text: ['Bir araç', 'A vehicle'], score: .48, verdict: ['Doğru ama çok genel; görselin ne anlattığı anlaşılmıyor.', 'True but too general to tell what the image shows.'] },
  good: { text: ['Taş döşeli sokakta park etmiş kırmızı bir araba', 'A red car parked on a cobbled street'], score: .86, verdict: ['Alt metin görselle uyuşuyor.', 'The alt text matches the image.'] },
}
const colors = ['#a3a9ad', '#8a9196', '#6b7280', '#4b5563']
const describe = (id: FindingId, page: Page): { title: Pair; proof: Pair; fix: Pair } => ({
  contrast: { title: ['Yazı arka planından zor ayrılıyor', 'The text barely stands out'], proof: [`Kontrast ${contrast(page.textColor, '#ffffff').toFixed(2).replace('.', ',')} : 1. En az 4,5 : 1 olmalı.`, `Contrast is ${contrast(page.textColor, '#ffffff').toFixed(2)} : 1. It has to be at least 4.5 : 1.`], fix: ['Yazıyı koyulaştır', 'Darken the text'] },
  label: { title: ['Form alanının etiketi yok', 'The form field has no label'], proof: ['<input type="email"> için bağlı bir <label> bulunamadı.', 'No <label> is linked to <input type="email">.'], fix: ['Etiket ekle', 'Add a label'] },
  lang: { title: ['Sayfanın dili belirtilmemiş', 'The page language is not set'], proof: ['<html> etiketinde lang yok; ekran okuyucu yanlış dilde okuyabilir.', '<html> has no lang, so a screen reader may use the wrong language.'], fix: ['lang="tr" ekle', 'Add lang="tr"'] },
  alt: { title: page.alt === 'missing' ? ['Görselin alt metni eksik', 'The image has no alt text'] : page.alt === 'vehicle' ? ['Alt metin yetersiz', 'The alt text is too vague'] : ['Alt metin görselle uyuşmuyor', 'The alt text does not match the image'], proof: alts[page.alt].verdict, fix: ['Doğru metni yaz', 'Write the right text'] },
  vague: { title: ['Bağlantının nereye gittiği belli değil', 'The link does not say where it goes'], proof: ['Bağlantı metni yalnızca “buraya tıkla”.', 'The link text is only “click here”.'], fix: ['Metni açık yaz', 'Make the text clear'] },
  div: { title: ['“Sepete ekle” klavyeyle çalışmıyor', '“Add to cart” does not work with a keyboard'], proof: ['Tab ile bu öğeye hiç ulaşılamadı: <div onclick="…">', 'Tab never reached this element: <div onclick="…">'], fix: ['Gerçek düğme yap', 'Make it a real button'] },
  outline: { title: ['Odak görünmüyor', 'Focus is not visible'], proof: ['Tab’a basınca ekranda hiçbir şey değişmedi: outline: none', 'Nothing changed on screen when Tab was pressed: outline: none'], fix: ['Çerçeveyi geri getir', 'Bring the outline back'] },
  skip: { title: ['İçeriğe atlama bağlantısı olmayabilir', 'There may be no skip link'], proof: ['Güven düşük (0,60), kararı insan verir. Puanı etkilemez.', 'Confidence is low (0.60), so a person decides. It does not affect the score.'], fix: ['Atlama bağlantısı ekle', 'Add a skip link'] },
} as const)[id] as { title: Pair; proof: Pair; fix: Pair }
const repair = (id: FindingId): Partial<Page> => ({ contrast: { textColor: colors[3] }, label: { label: true }, lang: { lang: true }, alt: { alt: 'good' }, vague: { clearLink: true }, div: { realButton: true }, outline: { outline: true }, skip: { skipLink: true } } satisfies Record<FindingId, Partial<Page>>)[id]

type Scan = { page: Page; findings: Finding[]; score: Score }
const scan = (page: Page): Scan => { const findings = audit(page); return { page, findings, score: score(findings, auditedOf(page)) } }

export default function YankiDemo({ language, light, icon }: DemoProps) {
  const t = (tr: string, en: string) => language === 'tr' ? tr : en
  const number = (value: number) => value.toFixed(1).replace('.', language === 'tr' ? ',' : '.')
  const [page, setPage] = useState<Page>(firstPage)
  const [result, setResult] = useState<Scan | null>(null)
  const [before, setBefore] = useState<number | null>(null)
  const [stage, setStage] = useState(-1)
  const [filter, setFilter] = useState<Module | 'all'>('all')
  const [open, setOpen] = useState<FindingId | null>('alt')
  const [stop, setStop] = useState(-1)
  const scanning = stage >= 0
  const changed = result !== null && JSON.stringify(result.page) !== JSON.stringify(page)

  useEffect(() => {
    if (stage < 0) return
    const timer = window.setTimeout(() => {
      if (stage < stages.length - 1) { setStage(stage + 1); return }
      setResult(scan(page)); setStage(-1)
    }, 380)
    return () => window.clearTimeout(timer)
  }, [stage, page])

  const change = (value: Partial<Page>) => { setPage(now => ({ ...now, ...value })); setStop(-1) }
  const start = () => { setBefore(result?.score.overall ?? null); setStop(-1); setStage(0) }
  const restart = () => { setPage(firstPage); setResult(null); setBefore(null); setStage(-1); setFilter('all'); setOpen('alt'); setStop(-1) }

  const stops = ([
    page.skipLink && ['skip', ['“İçeriğe geç” bağlantısı', '“Skip to content” link']], ['home', ['Menü: Ana sayfa', 'Menu: Home']], ['shop', ['Menü: Mağaza', 'Menu: Shop']], ['link', page.clearLink ? ['“Kiralama koşulları” bağlantısı', '“Rental terms” link'] : ['“buraya tıkla” bağlantısı', '“click here” link']],
    page.realButton && ['cart', ['“Sepete ekle” düğmesi', '“Add to cart” button']], ['mail', page.label ? ['E-posta alanı', 'Email field'] : ['Adı olmayan bir yazı alanı', 'A text field with no name']], ['send', ['“Abone ol” düğmesi', '“Subscribe” button']],
  ] as (false | [string, Pair])[]).filter(item => item !== false)
  const focused = stops[stop]?.[0]
  const ring = (id: string) => focused === id && page.outline ? 'outline-3 outline-offset-2 outline-[#0a5c9c]' : ''
  const shown = result?.findings.filter(item => filter === 'all' || item.module === filter) ?? []
  const delta = result && before !== null ? Math.round((result.score.overall - before) * 10) / 10 : 0

  const h2 = 'text-2xl font-bold tracking-tight'
  return <AppFrame app="yanki" light={light} className="px-4 pt-6 pb-8 sm:px-8 lg:px-12" below={<button type="button" className={small} onClick={restart}>{t('Baştan başla', 'Start over')}</button>}>
    <div className="grid gap-6">
    <div>
      <h3 className="text-[1.9rem] leading-tight font-bold tracking-tight sm:text-[2.4rem]">{t('Yankı erişilebilirlik denetimi', 'Yankı accessibility audit')}</h3>
      <p className="mt-4 text-sm">{t('Sayfa adresi', 'Page address')}</p>
      <div className="mt-1 flex flex-wrap gap-2.5"><p className="flex min-h-11 min-w-0 flex-1 basis-56 items-center rounded-lg bg-tint px-3">https://ornek-kiralama.test</p>
        <button type="button" className={main} disabled={scanning} onClick={start}>{result ? t('Yeniden tara', 'Scan again') : t('Sayfayı tara', 'Scan the page')}</button></div>
    </div>
    <div className="grid items-start gap-5 border-t border-line pt-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:gap-8">
      <div className="grid min-w-0 gap-4">
        <section aria-label={t('Denetlenen örnek sayfa', 'The example page being audited')} className="min-w-0">
          <div className="overflow-hidden rounded-lg border border-line bg-white text-[#111827]">
            <p className="flex items-center gap-2 border-b border-[#e5e7eb] bg-[#f3f4f6] px-3 py-2 font-mono text-xs text-[#4b5563]"><span aria-hidden="true">{icon('globe')}</span>ornek-kiralama.test</p>
            {/* A picture of a page: nothing in it takes focus, the button below walks through it instead. */}
            <div aria-hidden="true" className="p-4 text-sm select-none">
              {page.skipLink && <p className={`mb-2 w-fit rounded bg-[#111827] px-2 py-1 text-xs text-white ${focused === 'skip' ? '' : 'opacity-25'} ${ring('skip')}`}>{t('İçeriğe geç', 'Skip to content')}</p>}
              <div className="flex items-center gap-4"><b className="mr-auto text-base">{t('Eski Şehir Turları', 'Old Town Tours')}</b><span className={`rounded underline ${ring('home')}`}>{t('Ana sayfa', 'Home')}</span><span className={`rounded underline ${ring('shop')}`}>{t('Mağaza', 'Shop')}</span></div>
              <svg viewBox="0 0 320 130" className="mt-3 block w-full rounded-lg"><rect width="320" height="130" fill="#bfe0f2"/><rect y="28" width="92" height="66" fill="#e9b949"/><rect x="92" y="18" width="70" height="76" fill="#d8835f"/><rect x="162" y="32" width="84" height="62" fill="#eadfca"/><rect x="246" y="22" width="74" height="72" fill="#8fae6b"/><g fill="#5b4a3a"><rect x="16" y="46" width="14" height="22"/><rect x="54" y="46" width="14" height="22"/><rect x="110" y="36" width="12" height="20"/><rect x="136" y="36" width="12" height="20"/><rect x="180" y="50" width="14" height="44"/><rect x="214" y="48" width="14" height="18"/></g><rect y="92" width="320" height="38" fill="#8d8a86"/><g stroke="#76736f" strokeWidth="1.5">{[100, 109, 119].map(y => <path key={y} d={`M0 ${y}H320`}/>)}{Array.from({ length: 22 }, (_, i) => <path key={i} d={`M${i * 15 + 4} 92l-5 38`}/>)}</g><path d="M96 100q2-15 20-17l12-14q3-4 9-4h32q6 0 10 4l13 14q20 2 22 13v8H96z" fill="#d22f27"/><path d="M134 71h17v12h-27zM156 71h12q4 0 6 3l8 9h-26z" fill="#d7edf7"/><circle cx="122" cy="104" r="11" fill="#24211e"/><circle cx="190" cy="104" r="11" fill="#24211e"/><circle cx="122" cy="104" r="5" fill="#cfcac4"/><circle cx="190" cy="104" r="5" fill="#cfcac4"/><circle cx="209" cy="91" r="3" fill="#fff4c2"/></svg>
              <p className="mt-1 font-mono text-xs text-[#4b5563]">alt=&quot;{page.alt === 'missing' ? '' : text(language, alts[page.alt].text)}&quot;</p>
              <p className="mt-3 leading-relaxed" style={{ color: page.textColor }}>{t('Klasik arabalarla şehir turu. Koşulları öğrenmek için ', 'City tours in classic cars. For the terms, ')}<span className={`rounded underline ${ring('link')}`}>{page.clearLink ? t('kiralama koşulları', 'rental terms') : t('buraya tıkla', 'click here')}</span>.</p>
              <span className={`mt-3 inline-block rounded-md bg-[#b91c1c] px-3 py-1.5 font-semibold text-white ${ring('cart')}`}>{t('Sepete ekle', 'Add to cart')}</span>
              <div className="mt-4 border-t border-[#e5e7eb] pt-3">{page.label && <p className="mb-1 font-medium">{t('E-posta adresin', 'Your email')}</p>}<div className="flex gap-2"><span className={`h-9 flex-1 rounded-md border border-[#9ca3af] ${ring('mail')}`}/><span className={`rounded-md bg-[#111827] px-3 py-2 text-white ${ring('send')}`}>{t('Abone ol', 'Subscribe')}</span></div></div>
            </div>
          </div>
        </section>
        <div className={`${box} p-4`}>
          <h3 className="text-sm font-semibold">{t('Fareyi bırak, Tab ile gez', 'Put the mouse away and use Tab')}</h3>
          <div className="mt-2 flex flex-wrap items-center gap-3"><button type="button" className={small} disabled={scanning} onClick={() => setStop(value => value + 1 >= stops.length ? 0 : value + 1)}>{t('Tab’a bas', 'Press Tab')}</button><p role="status" className="min-w-0 flex-1 text-sm text-sub">{stop < 0 ? t('Her basışta odak bir sonraki öğeye geçer.', 'Each press moves the focus to the next element.') : <><span className="font-medium text-ink">{stop + 1}/{stops.length} · {text(language, stops[stop][1])}</span>{!page.outline && ` · ${t('ekranda hiçbir işaret yok', 'nothing shows on screen')}`}{stop === stops.length - 1 && !page.realButton && ` · ${t('“Sepete ekle” hiç gelmedi', '“Add to cart” never came up')}`}</>}</p></div>
        </div>
        <details className={`${box} group p-4`}><summary className="cursor-pointer text-sm font-semibold">{t('Sayfayı kendin boz ya da düzelt', 'Break or fix the page yourself')}</summary>
          <div className="mt-3 grid gap-3 text-sm">
            <label className="grid gap-1 font-medium">{t('Görselin alt metni', 'Alt text of the image')}<select className="min-h-11 w-full rounded-lg border border-transparent bg-tint px-2 text-ink" disabled={scanning} value={page.alt} onChange={event => change({ alt: event.target.value as AltChoice })}>{(Object.keys(alts) as AltChoice[]).map(id => <option key={id} value={id}>{text(language, alts[id].text)}</option>)}</select></label>
            <div role="group" aria-label={t('Yazı rengi', 'Text color')}><p className="mb-1 font-medium">{t('Yazı rengi', 'Text color')}</p><div className="flex flex-wrap gap-2">{colors.map(color => <button key={color} type="button" disabled={scanning} aria-pressed={page.textColor === color} className={`${picked(page.textColor === color)} !px-2.5 tabular-nums`} onClick={() => change({ textColor: color })}><span aria-hidden="true" className="size-4 rounded-full border border-white/40" style={{ background: color }}/>{number(contrast(color, '#ffffff'))}:1</button>)}</div></div>
            <fieldset disabled={scanning} className="grid sm:grid-cols-2">{([['label', 'Alanın etiketi var', 'The field has a label'], ['lang', 'Sayfa dili yazılı', 'Page language is set'], ['clearLink', 'Bağlantı metni açık', 'Link text is clear'], ['realButton', 'Gerçek düğme', 'A real button'], ['outline', 'Odak çerçevesi görünür', 'Focus outline is visible'], ['skipLink', 'Atlama bağlantısı var', 'There is a skip link']] as const).map(([key, tr, en]) => <label key={key} className="flex min-h-10 cursor-pointer items-center gap-2.5"><input type="checkbox" className="size-4 accent-(--accent)" checked={page[key]} onChange={event => change({ [key]: event.target.checked })}/>{t(tr, en)}</label>)}</fieldset>
          </div>
        </details>
      </div>

      <div className="grid min-w-0 gap-4 max-lg:order-first">
        <section aria-label={t('Puan', 'Score')}>
          <h4 className={`${h2} mb-3`}>{t('Puan', 'Score')}</h4>
            <div><p className="text-sm text-sub">{t('Genel puan', 'Overall score')}</p><p className="text-4xl tracking-tight tabular-nums">{result && !scanning ? number(result.score.overall) : '–'}<span className="text-lg font-normal text-sub"> / 100</span>{!scanning && delta !== 0 && <span className="ml-2 text-base font-medium">{delta > 0 ? '+' : '−'}{number(Math.abs(delta))}</span>}</p></div>
          <div role="status" className="mt-3 text-sm empty:hidden">
            {scanning ? <><p>{text(language, stages[stage])}…</p><span aria-hidden="true" className="mt-2 block h-1.5 overflow-hidden rounded-full bg-hover"><span className="block h-full rounded-full bg-(--accent) transition-[width] duration-300" style={{ width: `${(stage + 1) / stages.length * 100}%` }}/></span></>
              : changed ? <p className={`rounded-lg border px-3 py-2.5 leading-relaxed ${warn}`}>{t('Sayfa değişti. Yeni puan için yeniden tara.', 'The page changed. Scan again for a new score.')}</p>
              : result?.score.capped ? <p className={`rounded-lg border px-3 py-2.5 leading-relaxed ${bad}`}>{t(`Kritik bir hata varken puan ${criticalCap}’ı geçemez. Bu sınır olmasa ${number(result.score.uncapped)} olurdu.`, `The score cannot pass ${criticalCap} while there is a critical problem. Without that limit it would be ${number(result.score.uncapped)}.`)}</p>
              : result && !result.findings.length ? <p className={`rounded-lg border px-3 py-2.5 leading-relaxed ${good}`}>{t('Hiç bulgu kalmadı. Yine de otomatik denetim her sorunu yakalayamaz.', 'No findings left. Even so, an automatic audit cannot catch everything.')}</p>
              : !result ? <p className="text-sub">{t('Örnek sayfada birkaç gizli hata var. Tarayınca kanıtlarıyla listelenecek.', 'The example page hides a few problems. A scan lists them with evidence.')}</p> : null}
          </div>
          {result && !scanning && <ul className="mt-4 grid gap-3">{result.score.modules.map(item => <li key={item.module} className="text-sm"><p className="flex justify-between gap-3"><span>{text(language, modules[item.module].name)} <span className="text-sub">· {t('ağırlık', 'weight')} {language === 'tr' ? `%${moduleWeight[item.module] * 100}` : `${moduleWeight[item.module] * 100}%`}</span></span><span className="font-medium tabular-nums">{item.score === null ? '–' : number(item.score)}</span></p><span aria-hidden="true" className="mt-1 block h-1.5 overflow-hidden rounded-full bg-hover"><span className="block h-full rounded-full bg-(--accent) transition-[width] duration-500 motion-reduce:transition-none" style={{ width: `${item.score ?? 0}%` }}/></span></li>)}</ul>}
        </section>

        {result && !scanning && result.findings.length > 0 && <section aria-label={t('Bulgular', 'Findings')} className="min-w-0">
          <div className="mb-2 flex flex-wrap items-center gap-2"><h4 className={`${h2} mr-auto`}>{t(`${result.findings.length} bulgu`, `${result.findings.length} findings`)}</h4>{(['all', 'rule', 'alt', 'keyboard'] as const).map(id => <button key={id} type="button" aria-pressed={filter === id} className={`${picked(filter === id)} !px-3`} onClick={() => setFilter(id)}>{id === 'all' ? t('Hepsi', 'All') : text(language, modules[id].type)}</button>)}</div>
          <ul className="grid gap-2">{shown.map(item => {
            const { title, proof, fix } = describe(item.id, result.page), on = open === item.id
            const now = repair(item.id), done = (Object.keys(now) as (keyof Page)[]).every(key => page[key] === now[key])
            return <li key={item.id} className={box}>
              <button type="button" aria-expanded={on} onClick={() => setOpen(on ? null : item.id)} className="tactile flex min-h-13 w-full items-center gap-3 rounded-lg px-3.5 py-2.5 text-left text-sm"><span aria-hidden="true" className="w-4 text-center">{item.review ? '?' : severities[item.severity].mark}</span><span className="min-w-0 flex-1"><span className="block font-medium">{text(language, title)}</span><span className="block text-sub">{item.review ? t('Elle incele', 'Check by hand') : text(language, severities[item.severity].name)} · {text(language, modules[item.module].type)}{done && ` · ${t('düzeltildi, taranmadı', 'fixed, not scanned yet')}`}</span></span><span aria-hidden="true" className="text-quiet">{icon(on ? 'up' : 'down')}</span></button>
              {on && <div className="border-t border-line px-3.5 pt-3 pb-3.5 text-sm leading-relaxed">
                <p>{text(language, proof)}</p>
                {item.id === 'alt' && alts[result.page.alt].score !== undefined && <dl className="mt-2 grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-0.5 text-sub"><dt>{t('Alt metin', 'Alt text')}</dt><dd className="text-ink">{text(language, alts[result.page.alt].text)}</dd><dt>{t('Modelin gördüğü', 'What the model sees')}</dt><dd className="text-ink" lang="en">a red car parked on a cobbled road</dd><dt>{t('Uyum', 'Match')}</dt><dd className="text-ink tabular-nums">{alts[result.page.alt].score?.toFixed(2).replace('.', language === 'tr' ? ',' : '.')} <span className="text-sub">({t('en az 0,55; kayıtlı örnek sonuç', 'at least 0.55; a recorded example')})</span></dd></dl>}
                <p className="mt-2 text-sub">WCAG {item.wcag} · {t('güven', 'confidence')} {item.confidence.toFixed(2).replace('.', language === 'tr' ? ',' : '.')}</p>
                <button type="button" className={`${small} mt-3`} disabled={done} onClick={() => change(now)}>{icon(done ? 'check' : 'code')}{done ? t('Düzeltildi', 'Fixed') : text(language, fix)}</button>
              </div>}
            </li>
          })}</ul>
        </section>}
      </div>
    </div>
    <div className="flex flex-wrap gap-2">
      <button type="button" className={small} disabled={scanning} onClick={() => change(fixedPage)}>{t('Hepsini düzelt', 'Fix everything')}</button>
      <button type="button" className={small} disabled={!result || scanning || changed} onClick={() => result && saveFile('yanki-ornek-rapor.json', 'application/json', JSON.stringify({ not: t('Örnek veri', 'Example data'), sayfa: 'ornek-kiralama.test', puan: result.score, bulgular: result.findings }, null, 2))}>{icon('file')}{t('JSON raporunu indir', 'Download the JSON report')}</button>
    </div>
    </div>
  </AppFrame>
}
