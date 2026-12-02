// Turns the Safari run's results (vitest.safari.config.ts's reporter, one
// JSON object a line) into a Markdown summary: the browser, then each
// failing test with how far off it is.
//
//   node summary.mjs <safari.jsonl> <safari-version> <macos-version> <commit>
import { readFileSync } from 'node:fs'

const [file, safari, macos, commit] = process.argv.slice(2)
let rows
try {
  rows = readFileSync(file, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l))
} catch (e) {
  console.log(`## Safari widths\n\nNo results: ${e.message}`)
  process.exit(0)
}

const cell = (s) => s.replace(/\|/g, '\\|').replace(/\n/g, ' ')
const offBy = (message) => {
  const m = /drifts (-?[\d.]+) px/.exec(message) ?? /ends (-?[\d.]+) px off/.exec(message)
  return m ? `${m[1]} px` : message.split('\n')[0].slice(0, 160)
}
const passed = rows.filter((r) => r.state === 'passed').length
const failed = rows.filter((r) => r.state === 'failed')
const out = [
  '## Safari widths',
  '',
  `Safari ${safari} on macOS ${macos}, pulpweaver4 ${commit}.`,
  'Tolerance: one 1/64 px layout unit plus 0.002 px, as for Linux WebKit.',
  '',
  `**${passed} passed, ${failed.length} failed** of ${rows.length}.`,
]
if (failed.length) {
  out.push('', '| File | Test | Off by |', '|---|---|---|')
  for (const r of failed) out.push(`| ${r.file} | ${cell(r.name)} | ${cell(r.errors.map(offBy).join('; '))} |`)
}
console.log(out.join('\n'))
