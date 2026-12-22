import { parseChat } from '../src/chatActions'
import { cases } from './chat-cases'

let failed = 0
for (const item of cases) {
  const result = parseChat(item.q, 'tr')
  const kinds = result.matches.map(match => match.kind)
  const first = kinds[0] ?? 'none'
  const problems: string[] = []
  if (first !== item.first) problems.push(`first=${first} (want ${item.first})`)
  if (item.lang && result.language !== item.lang) problems.push(`lang=${result.language} (want ${item.lang})`)
  for (const kind of item.also ?? []) if (!kinds.includes(kind as never)) problems.push(`missing ${kind}`)
  for (const kind of item.not ?? []) if (kinds.includes(kind as never)) problems.push(`unexpected ${kind}`)
  const top = result.matches[0]
  if (item.items) {
    const names = !top ? [] : top.kind === 'job_detail' ? top.items.map(job => job.company) : top.kind === 'project_detail' ? top.items.map(project => project.name) : top.kind === 'tech_usage' ? top.projects.map(project => project.name) : []
    if (names.join() !== item.items.join()) problems.push(`items=${names.join()} (want ${item.items.join()})`)
  }
  if (item.filter && !(top?.kind === 'projects' && top.filter === item.filter)) problems.push(`filter=${top?.kind === 'projects' ? top.filter : 'none'} (want ${item.filter})`)
  if (problems.length) {
    failed++
    console.log(`✗ ${item.q.padEnd(42)} ${problems.join('; ')}  [${kinds.join(', ')}]`)
  }
}
console.log(`\n${cases.length - failed}/${cases.length} passed`)
if (failed) process.exitCode = 1
