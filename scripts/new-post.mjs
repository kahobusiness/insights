import { parseArgs } from 'node:util'
import { basename, dirname, join } from 'node:path'
import { existsSync, readFileSync, writeFileSync, unlinkSync } from 'node:fs'
import { pathToFileURL } from 'node:url'

const usage =
  'pnpm new-post ai-era/my-post --zh "中文标题" --en "English title" [--date YYYY-MM-DD]'
const read = (path) => readFileSync(path, 'utf8')

export function createPost(root, slug, opts) {
  if (!/^[a-z0-9][a-z0-9-]*(\/[a-z0-9][a-z0-9-]*)*$/.test(slug ?? ''))
    throw Error(usage)
  const date =
    opts.date ??
    new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Shanghai' }).format()
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
    new Date(date).toISOString().slice(0, 10) !== date
  )
    throw Error('Invalid date')
  const month = '### ' + date.slice(0, 7)
  const changes = []
  for (const lang of ['zh', 'en']) {
    const title = opts[lang]?.trim()
    if (!title || /[\r\n]/.test(title)) throw Error(usage)
    const dir = join(root, lang)
    const file = join(dir, slug + '.mdx')
    const metaPath = join(dirname(file), 'meta.json')
    const logsPath = join(dir, 'logs.mdx')
    if (existsSync(file) || existsSync(join(dir, slug)))
      throw Error('Already exists: ' + file)
    const oldMeta = read(metaPath),
      oldLogs = read(logsPath)
    const meta = JSON.parse(oldMeta)
    if (meta.pages.includes(basename(slug)))
      throw Error('Already in navigation: ' + slug)
    meta.pages.push(basename(slug))
    const label = title.replace(/[\\[\]<>*_`{}]/g, '\\$&')
    const entry =
      (lang === 'zh' ? '* 新增文档：' : '* Published: ') +
      '[' +
      label +
      '](./' +
      slug +
      '.mdx)'
    const lines = oldLogs.split('\n')
    const index = lines.findIndex(
      (line) => /^### \d{4}-\d{2}$/.test(line) && line <= month,
    )
    const at = index === -1 ? lines.length : index
    if (lines[at] === month) lines.splice(at + 1, 0, '', entry)
    else lines.splice(at, 0, month, '', entry, '')
    const logs = lines
      .join('\n')
      .replace(/publishedAt: '([\d-]+)'/, (match, old) =>
        date > old ? "publishedAt: '" + date + "'" : match,
      )
    const mdx = `export const frontmatter = {
  title: ${JSON.stringify(title)},
  description: '',
  firstPublishedAt: '${date}',
  publishedAt: '${date}'
}

`
    changes.push(
      [file, mdx],
      [metaPath, JSON.stringify(meta, null, 2) + '\n', oldMeta],
      [logsPath, logs, oldLogs],
    )
  }
  // Preflight both languages before touching either side.
  const written = []
  try {
    for (const [file, text, old] of changes) {
      if (old !== undefined) written.push([file, old])
      writeFileSync(file, text, { flag: old === undefined ? 'wx' : 'w' })
      if (old === undefined) written.push([file, old])
    }
  } catch (error) {
    for (const [file, old] of written.reverse()) {
      if (old === undefined) unlinkSync(file)
      else writeFileSync(file, old)
    }
    throw error
  }
}
if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      zh: { type: 'string' },
      en: { type: 'string' },
      date: { type: 'string' },
      help: { type: 'boolean' },
    },
  })
  if (values.help) console.log(usage)
  else {
    if (positionals.length !== 1) throw Error(usage)
    createPost('content', positionals[0], values)
    console.log(
      '已创建双语 MDX 并更新导航和日志。请填写两篇文章的 description 和正文，再运行 pnpm verify。',
    )
  }
}
