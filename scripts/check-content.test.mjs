import assert from 'node:assert/strict'
import { test } from 'node:test'
import { spawnSync } from 'node:child_process'
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const script = fileURLToPath(new URL('./check-content.mjs', import.meta.url))
const mdx = `export const frontmatter = {
  title: 'Title',
  description: 'Description',
  publishedAt: '2026-01-01'
}

`

test('checks both trees and reports broken navigation, dates, structure and SEO', (t) => {
  const cwd = mkdtempSync(join(tmpdir(), 'insights-check-'))
  t.after(() => rmSync(cwd, { recursive: true, force: true }))
  const write = (name, text) => writeFileSync(join(cwd, 'content', name), text)
  const run = () =>
    spawnSync(process.execPath, [script], { cwd, encoding: 'utf8' })
  for (const lang of ['en', 'zh']) {
    mkdirSync(join(cwd, 'content', lang), { recursive: true })
    write(lang + '/meta.json', '{"pages":["logs","post"]}')
    write(lang + '/logs.mdx', mdx + '[Post](./post.mdx)')
    write(lang + '/post.mdx', mdx + '## Heading\n\n![Diagram](/diagram.png)')
  }
  const passed = run()
  assert.equal(passed.status, 0, passed.stderr)
  for (const lang of ['en', 'zh']) {
    mkdirSync(join(cwd, 'content', lang, 'notes'))
    write(lang + '/meta.json', '{"pages":["logs","post","...notes"]}')
    write(lang + '/notes/meta.json', '{"pages":["trip"]}')
    write(lang + '/notes/trip.mdx', mdx + 'Trip')
    write(
      lang + '/logs.mdx',
      mdx + '[Post](./post.mdx) [Trip](./notes/trip.mdx)',
    )
  }
  const flat = run()
  assert.equal(flat.status, 0, flat.stderr)
  for (const lang of ['en', 'zh']) {
    mkdirSync(join(cwd, 'content', lang, 'projects'))
    write(lang + '/meta.json', '{"pages":["logs","projects"]}')
    write(lang + '/projects/meta.json', '{"pages":["../post","../notes"]}')
  }
  const regrouped = run()
  assert.equal(regrouped.status, 0, regrouped.stderr)
  write('zh/notes/meta.json', '{"pages":["trip","../post","../projects"]}')
  write(
    'zh/post.mdx',
    mdx.replace('01-01', '01-02') +
      '### 标题\n\n![](/bad.png) [这里](/)\n\n~~~\ncode\n~~~',
  )
  write('en/only.mdx', mdx + 'Untranslated')
  write(
    'en/meta.json',
    JSON.stringify({
      pages: ['logs', 'only', 'notes', '...notes', '...post'],
      featured: { cover: '/missing.webp' },
    }),
  )
  const failed = run()
  assert.equal(failed.status, 1)
  for (const message of [
    'missing translation',
    'missing from navigation',
    'missing from logs',
    'duplicate ../post',
    'duplicate ../projects',
    'en/projects missing from parent navigation',
    'duplicate notes',
    'unknown ...post',
    'bilingual navigation mismatch',
    'missing featured description',
    'missing featured cover',
    'bilingual featured card mismatch',
    'EMPTY_ALT',
    'GENERIC_ANCHOR',
    'headings mismatch',
    'images mismatch',
    'date mismatch',
    'code blocks',
  ]) {
    assert.ok(failed.stderr.includes(message), message + ' ' + failed.stderr)
  }
})
