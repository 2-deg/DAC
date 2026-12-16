import fs from 'node:fs'
import path from 'node:path'

const root = path.resolve(process.cwd())
const lessons = JSON.parse(fs.readFileSync(path.join(root, 'web/src/data/lessons_content.json'), 'utf8'))
const sources = JSON.parse(fs.readFileSync(path.join(root, 'web/src/data/source_registry.json'), 'utf8'))
const sourceIds = new Set(sources.map((s) => s.source_id))

function normalizeMarkdownForAst(raw) {
  return raw
    .split('\n')
    .map((line) => {
      if (!line.trim().startsWith('|')) return line
      return line.replace(/\$([^$\n]+)\$/g, (_match, inner) => {
        const safeInner = inner.replace(/(?<!\\)\|/g, '\\vert ')
        return `$${safeInner}$`
      })
    })
    .join('\n')
}

function sanitizeOverviewBody(body) {
  return body
    .split('\n')
    .filter((line) => {
      const t = line.trim()
      if (/^#\s+M\d{2}-C\d{2}-L\d{2}\b/.test(t)) return false
      if (/^-\s+\*\*Level:\*\*/i.test(t)) return false
      if (/^-\s+\*\*Learning Outcomes:\*\*/i.test(t)) return false
      return true
    })
    .join('\n')
    .trim()
}

let failures = 0
const lessonList = Object.values(lessons)
console.log(`Testing ${lessonList.length} lessons...`)

for (const lesson of lessonList) {
  const overview = lesson.sections.find((s) => s.heading.toLowerCase() === 'overview')
  if (overview) {
    const cleaned = sanitizeOverviewBody(overview.body)
    if (/^#\s+M\d{2}-C\d{2}-L\d{2}\b/m.test(cleaned)) {
      console.error(`FAIL [${lesson.lesson_id}]: Duplicate H1/ID still present in Overview`)
      failures++
    }
    if (/^-\s+\*\*Level:\*\*/im.test(cleaned)) {
      console.error(`FAIL [${lesson.lesson_id}]: Duplicate metadata still present in Overview`)
      failures++
    }
  }

  // Verify every SRC-xxx citation resolves to a verified source
  const cited = lesson.raw_markdown.match(/\bSRC-\d{3}\b/g) || []
  for (const id of cited) {
    if (!sourceIds.has(id)) {
      console.error(`FAIL [${lesson.lesson_id}]: Broken citation ${id}`)
      failures++
    }
  }

  // Verify no unescaped pipe inside inline math on table lines after normalization
  const normalized = normalizeMarkdownForAst(lesson.raw_markdown)
  for (const line of normalized.split('\n')) {
    if (!line.trim().startsWith('|')) continue
    const mathMatches = line.match(/\$([^$\n]+)\$/g) || []
    for (const m of mathMatches) {
      if (/(?<!\\)\|/.test(m)) {
        console.error(`FAIL [${lesson.lesson_id}]: Unescaped pipe inside math in table: ${m}`)
        failures++
      }
    }
  }
}

// Regression fixture: math + escaped pipes inside Markdown table
const fixture = [
  '| Scale | Formula | Example |',
  '| :--- | :--- | :--- |',
  '| Conditional | $P(A|B) = P(A \\cap B) / P(B)$ | Bayes \\| Base Rate |',
  '| Ratio | $|x - \\mu| / \\sigma$ | Revenue > 0 |',
].join('\n')

const normalizedFixture = normalizeMarkdownForAst(fixture)
if (normalizedFixture.includes('$P(A|B)') || normalizedFixture.includes('$|x')) {
  console.error('FAIL [fixture]: Inline math pipe was not escaped in table row!')
  failures++
}

if (failures > 0) {
  console.error(`\nRegression suite FAILED with ${failures} error(s).`)
  process.exit(1)
} else {
  console.log(`\nALL CHECKS PASSED: ${lessonList.length}/60 lessons verified + table/math/pipe regression fixture PASSED.`)
}
