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
  if (problems.length) {
    failed++
    console.log(`✗ ${item.q.padEnd(42)} ${problems.join('; ')}  [${kinds.join(', ')}]`)
  }
}
console.log(`\n${cases.length - failed}/${cases.length} passed`)
if (failed) process.exitCode = 1
