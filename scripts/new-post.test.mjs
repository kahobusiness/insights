import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  mkdtempSync,
  mkdirSync,
  writeFileSync,
  readFileSync,
  existsSync,
  rmSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createPost } from './new-post.mjs'
const options = { zh: '文章', en: 'A "post" [part 1]', date: '2026-12-01' }
const read = (p) => readFileSync(p, 'utf8')
function fixture(t) {
  const root = mkdtempSync(join(tmpdir(), 'insights-post-'))
  t.after(() => rmSync(root, { recursive: true, force: true }))
  for (const lang of ['zh', 'en']) {
    mkdirSync(join(root, lang, 'user'), { recursive: true })
    writeFileSync(
      join(root, lang, 'user/meta.json'),
      '{"title":"User","pages":["old"]}',
    )
    writeFileSync(
      join(root, lang, 'logs.mdx'),
      "publishedAt: '2026-11-01'\n\n### 2026-11\n\n* Old\n",
    )
  }
  return root
}
test('creates paired files, preserves the directory and groups log entries by month', (t) => {
  const root = fixture(t)
  createPost(root, 'user/first', options)
  createPost(root, 'user/second', options)
  for (const lang of ['zh', 'en']) {
    const logs = read(join(root, lang, 'logs.mdx'))
    assert.equal(logs.match(/### 2026-12/g).length, 1)
    assert.ok(logs.includes('(./user/first.mdx)') && logs.includes('* Old'))
    assert.ok(logs.includes(lang === 'en' ? 'Published:' : '新增文档：'))
    assert.ok(
      read(join(root, lang, 'user/second.mdx')).includes(
        JSON.stringify(options[lang]),
      ),
    )
    assert.deepEqual(JSON.parse(read(join(root, lang, 'user/meta.json'))), {
      title: 'User',
      pages: ['old', 'first', 'second'],
    })
  }
})
test('invalid inputs and conflicts in the second language leave both trees untouched', (t) => {
  const root = fixture(t)
  const old = read(join(root, 'zh/logs.mdx'))
  writeFileSync(join(root, 'en/user/taken.mdx'), 'preserve')
  for (const path of ['user/taken', '../escape', 'user/no.mdx'])
    assert.throws(() => createPost(root, path, options))
  assert.throws(() =>
    createPost(root, 'user/test', { ...options, date: '2026-02-30' }),
  )
  assert.equal(read(join(root, 'zh/logs.mdx')), old)
  assert.equal(read(join(root, 'en/user/taken.mdx')), 'preserve')
  assert.equal(existsSync(join(root, 'zh/user/taken.mdx')), false)
})
