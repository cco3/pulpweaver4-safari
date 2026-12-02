// Turns Vitest's JSON report of the Safari run into a Markdown summary:
// the browser, then every test, with how far off it is where it failed.
//
//   node summary.mjs <safari.json> <safari-version> <macos-version> <commit>
import { readFileSync } from 'node:fs'

const [file, safari, macos, commit] = process.argv.slice(2)
let report
try {
  report = JSON.parse(readFileSync(file, 'utf8'))
} catch (e) {
  console.log(`## Safari widths\n\nNo report: ${e.message}`)
  process.exit(0)
}

const rows = []
for (const suite of report.testResults ?? []) {
  const path = suite.name.replace(/^.*?\/tests\//, 'tests/')
  if (!suite.assertionResults?.length && suite.message) rows.push({ path, name: '(file)', status: 'failed', note: suite.message.split('\n')[0] })
  for (const t of suite.assertionResults ?? []) {
    const message = (t.failureMessages ?? []).join('\n')
    const drift = /drifts (-?[\d.]+) px/.exec(message) ?? /ends (-?[\d.]+) px off/.exec(message)
    const note = t.status === 'failed' ? (drift ? `${drift[1]} px` : message.split('\n')[0].slice(0, 160)) : ''
    rows.push({ path, name: t.fullName, status: t.status, note })
  }
}

const passed = rows.filter((r) => r.status === 'passed').length
const failed = rows.filter((r) => r.status === 'failed')
const out = [
  '## Safari widths',
  '',
  `Safari ${safari} on macOS ${macos}, pulpweaver4 ${commit}.`,
  `Tolerance: one 1/64 px layout unit plus 0.002 px, as for Linux WebKit.`,
  '',
  `**${passed} passed, ${failed.length} failed** of ${rows.length}.`,
]
if (failed.length) {
  out.push('', '| File | Test | Off by |', '|---|---|---|')
  for (const r of failed) out.push(`| ${r.path} | ${r.name.replace(/\|/g, '\\|')} | ${r.note.replace(/\|/g, '\\|')} |`)
}
console.log(out.join('\n'))
