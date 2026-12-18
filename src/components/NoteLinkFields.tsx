import type { ReactNode } from 'react'
import type { Language } from '@/portfolio'
import { EMAIL_MAX, LINK_MAX, linkFields, type NoteLinks } from '@/noteLinks'

type Props = {
  language: Language
  icon: (name: string) => ReactNode
  inputClass: string
  disabled?: boolean
}

/** Optional contact links, folded away so the note form keeps its height. Inputs are named `link_<key>`. */
export function NoteLinkFields({ language, icon, inputClass, disabled }: Props) {
  const t = (tr: string, en: string) => language === 'tr' ? tr : en
  return <details className="group rounded-xl border border-line bg-tint/40 open:bg-transparent">
    <summary className="tactile flex min-h-11 cursor-pointer list-none items-center gap-2 rounded-xl px-3 text-sm font-medium text-sub hover:text-ink [&::-webkit-details-marker]:hidden">
      {icon('plus')}<span>{t('Bağlantılarını ekle', 'Add your links')}</span><span className="text-quiet">{t('(isteğe bağlı)', '(optional)')}</span>
      <span className="ml-auto transition-transform duration-200 group-open:rotate-180">{icon('down')}</span>
    </summary>
    <div className="grid gap-3 px-3 pt-1 pb-3 sm:grid-cols-2">
      {linkFields.map(field => <label key={field.key} className="grid gap-1.5 text-sm font-medium">
        <span className="flex items-center gap-1.5">{icon(field.icon)}{field.label[language === 'tr' ? 0 : 1]}{!field.public && <span className="font-normal text-quiet">{t('· yalnızca Mustafa görür', '· only Mustafa sees it')}</span>}</span>
        <input name={`link_${field.key}`} type={field.type === 'email' ? 'email' : 'text'} autoCapitalize="off" spellCheck={false} inputMode={field.type === 'email' ? 'email' : 'url'} autoComplete={field.autoComplete} placeholder={field.placeholder} maxLength={field.type === 'email' ? EMAIL_MAX : LINK_MAX} disabled={disabled} className={`${inputClass} font-normal`}/>
      </label>)}
    </div>
  </details>
}

/** Small icon links shown next to a published note's author. */
export function NoteLinkIcons({ links, icon, name }: { links?: NoteLinks; icon: (name: string) => ReactNode; name: string }) {
  const shown = linkFields.filter(field => field.public && links?.[field.key])
  if (!shown.length) return null
  return <span className="flex items-center gap-0.5">
    {shown.map(field => <a key={field.key} href={links![field.key]} target="_blank" rel="nofollow ugc noopener noreferrer" aria-label={`${name} · ${field.label[1]}`} title={field.label[0]} className="tactile grid size-9 place-items-center rounded-lg text-quiet hover:bg-hover hover:text-ink">{icon(field.icon)}</a>)}
  </span>
}
