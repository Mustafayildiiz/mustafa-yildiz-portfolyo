import { text } from '../portfolio'
import type { Language, Project } from '../portfolio'

/** Cover for a project: its real screenshot when one exists, otherwise a typographic card built from its data. */
export default function ProjectPreview({ project, large = false, language = 'tr' }: { project: Project; large?: boolean; language?: Language }) {
  const frame = `relative overflow-hidden rounded-xl border border-line bg-hover ${large ? 'w-full' : 'aspect-[480/250]'}`
  const image = project.image
  if (image) {
    const fit = large ? 'h-auto w-full' : 'size-full object-cover object-top'
    return <div className={frame} data-preview={project.slug}>
      {image.light
        ? <>
          <img src={image.src} alt="" width={image.width} height={image.height} loading={large ? undefined : "lazy"} decoding="async" className={`project-shot-dark block ${fit}`}/>
          <img src={image.light} alt="" width={image.width} height={image.height} loading={large ? undefined : "lazy"} decoding="async" className={`project-shot-light block ${fit}`}/>
        </>
        : <img src={image.src} alt="" width={image.width} height={image.height} loading={large ? undefined : "lazy"} decoding="async" className={`block ${fit} ${image.bright ? 'shot-bright' : ''}`}/>}
      {(image.label ?? image.darkLabel) && <span className={`absolute bottom-2 left-2 rounded-full bg-black/70 px-2.5 py-1 text-xs font-medium text-white ${image.label ? '' : 'project-shot-dark'}`}>{text(language, (image.label ?? image.darkLabel)!)}</span>}
    </div>
  }

  return <div className={frame} data-preview={project.slug}>
    <svg aria-hidden="true" viewBox="0 0 480 250" className="block h-auto w-full font-sans">
      <rect width="480" height="250" fill="var(--surface)"/>
      <path d="M0 62h480M0 200h480" stroke="var(--line)"/>
      <text x="32" y="40" fontFamily="var(--font-mono)" fontSize="12" fill="var(--quiet)">~/projeler/{project.slug}</text>
      <circle cx="440" cy="36" r="5" fill={{ active: '#22c55e', planned: '#d9a53a', archived: '#8a8a8a' }[project.state]}/>
      <text x="30" y="128" fontSize="50" fontWeight="650" letterSpacing="-2.5" fill="var(--ink)">{project.name}</text>
      <text x="33" y="162" fontSize="15" fill="var(--sub)">{text(language, project.kind)}</text>
      <text x="32" y="228" fontFamily="var(--font-mono)" fontSize="12" fill="var(--quiet)">{project.stack.slice(0, 4).join('  ·  ')}</text>
    </svg>
  </div>
}
