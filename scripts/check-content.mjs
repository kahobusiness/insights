import { createProcessor } from '@mdx-js/mdx'
import remarkMath from 'remark-math'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { dirname, join, posix } from 'node:path'
import { isDeepStrictEqual } from 'node:util'

const processor = createProcessor({ remarkPlugins: [remarkMath] })
const read = (path) => readFileSync(path, 'utf8')
const errors = []
const documents = new Map()
const navigation = new Map()
const featured = new Map()
const files = readdirSync('content', { recursive: true }).map((path) =>
  path.replaceAll('\\', '/'),
)
const generic = /^(点击这里|这里|click here|here|link|了解更多)$/i
const drafts = new Set(['zh/ten-years-review'])
// Existing translations use different numbers of fenced examples. New differences fail.
const examples = new Map([
  ['ai-era/llm-first-principles/02-token-and-embedding', [31, 29]],
  ['ai-era/llm-first-principles/08-hallucination', [42, 41]],
  ['ai-era/llm-first-principles/11-agent', [55, 54]],
])
function inspect(file) {
  const tree = processor.parse(read(join('content', file)))
  const headings = [],
    images = [],
    links = []
  let code = 0
  function visit(node) {
    const issue = (msg) =>
      errors.push(file + ':' + node.position.start.line + ' ' + msg)
    if (node.type === 'heading') headings.push(node.depth)
    if (node.type === 'code') code++
    if (node.type === 'image') {
      images.push(node.url)
      if (!node.alt?.trim()) issue('EMPTY_ALT')
    }
    if (node.type === 'link') {
      links.push(node.url)
      const label = node.children
        .map((child) => child.value || '')
        .join('')
        .trim()
      if (generic.test(label)) issue('GENERIC_ANCHOR ' + label)
    }
    if (node.name === 'img' || node.name === 'Image') {
      const attrs = Object.fromEntries(
        node.attributes.map((a) => [a.name, a.value]),
      )
      if (!attrs.alt || (typeof attrs.alt === 'string' && !attrs.alt.trim()))
        issue('EMPTY_ALT')
      if (typeof attrs.src === 'string') images.push(attrs.src)
    }
    node.children?.forEach(visit)
  }
  visit(tree)
  // Read literal metadata from the MDX syntax tree without executing article code.
  const declaration = tree.children
    .flatMap((n) => n.data?.estree?.body || [])
    .flatMap((n) => n.declaration?.declarations || [])
    .find((n) => n.id?.name === 'frontmatter')
  const fields = Object.fromEntries(
    (declaration?.init?.properties || []).map((n) => [n.key?.name, n.value]),
  )
  const hidden =
    fields.robots?.properties?.some(
      (n) => n.key?.name === 'index' && n.value.value === false,
    ) ?? false
  for (const key of ['title', 'description', 'publishedAt']) {
    if (!fields[key]?.value?.trim()) errors.push(file + ' missing ' + key)
  }
  if (!tree.children.some((n) => n.type !== 'mdxjsEsm'))
    errors.push(file + ' missing article body')
  return {
    headings,
    images,
    code,
    hidden,
    links,
    date: fields.publishedAt?.value,
  }
}
for (const file of files) {
  if (file.endsWith('/meta.json')) {
    const { pages, featured: card } = JSON.parse(read(join('content', file)))
    const dir = dirname(file)
    if (card) {
      if (!card.description?.trim())
        errors.push(file + ' missing featured description')
      if (
        !card.cover?.startsWith('/') ||
        !existsSync(join('public', card.cover))
      )
        errors.push(file + ' missing featured cover')
      featured.set(dir, { cover: card.cover, tone: card.tone ?? 'ink' })
    }
    const items = pages.map((item) => (item.startsWith('---') ? '---' : item))
    navigation.set(dir, items)
  }
  if (file.endsWith('.mdx')) documents.set(file.slice(0, -4), inspect(file))
}
// Fumadocs resolves paths relative to each meta.json. Follow the actual tree
// from each locale root so moving a sidebar entry needn't change its URL.
const listed = new Set()
function visitNavigation(dir) {
  for (const item of navigation.get(dir) ?? []) {
    if (item === '---') continue
    const excluded = item.startsWith('!')
    const spread = item.startsWith('...')
    const name = excluded ? item.slice(1) : spread ? item.slice(3) : item
    const target = posix.join(dir, name)
    if (
      !target.startsWith(dir.split('/')[0] + '/') ||
      (!navigation.has(target) && (spread || !documents.has(target)))
    ) {
      errors.push(dir + '/meta.json unknown ' + item)
      continue
    }
    if (excluded) continue
    if (listed.has(target)) {
      errors.push(dir + '/meta.json duplicate ' + name)
      continue
    }
    listed.add(target)
    if (navigation.has(target)) visitNavigation(target)
  }
}
for (const lang of ['en', 'zh']) {
  visitNavigation(lang)
  // The photo channel has its own navigation outside the blog sidebar.
  const gallery = lang + '/gallery'
  const albums = lang + '/albums'
  if (documents.has(gallery) && navigation.has(albums)) {
    listed.add(gallery)
    listed.add(albums)
    visitNavigation(albums)
  }
}
for (const [dir, items] of navigation) {
  // Studio saves both file and folder positions using their extensionless name.
  if (documents.has(dir))
    errors.push(dir + '.mdx and ' + dir + '/ share a Studio navigation key')
  const other = dir.startsWith('en') ? 'zh' : 'en'
  const siblingDir = other + dir.slice(2)
  if (!isDeepStrictEqual(featured.get(dir), featured.get(siblingDir)))
    errors.push(dir + '/meta.json bilingual featured card mismatch')
  if (!isDeepStrictEqual(items, navigation.get(siblingDir)))
    errors.push(dir + '/meta.json bilingual navigation mismatch')
  if (dir.includes('/') && !listed.has(dir))
    errors.push(dir + ' missing from parent navigation')
}
for (const [key, doc] of documents) {
  const lang = key.slice(0, 2),
    slug = key.slice(3)
  const sibling = documents.get((lang === 'en' ? 'zh' : 'en') + '/' + slug)
  if (!sibling && !(doc.hidden && drafts.has(key)))
    errors.push(key + ' missing translation')
  if (!doc.hidden && slug !== 'say-hello' && !listed.has(key))
    errors.push(key + ' missing from navigation')
  if (
    !doc.hidden &&
    slug !== 'logs' &&
    !documents
      .get(lang + '/logs')
      ?.links.some(
        (link) => link === './' + slug + '.mdx' || link === '/' + key,
      )
  )
    errors.push(key + ' missing from logs')
  if (lang !== 'en' || !sibling) continue
  for (const field of ['headings', 'images', 'hidden', 'date']) {
    if (!isDeepStrictEqual(doc[field], sibling[field]))
      errors.push(slug + ' bilingual ' + field + ' mismatch')
  }
  const counts = [doc.code, sibling.code]
  if (
    doc.code !== sibling.code &&
    !isDeepStrictEqual(counts, examples.get(slug))
  )
    errors.push(slug + ' code blocks en/zh ' + counts)
}
if (errors.length) {
  console.error(errors.join('\n'))
  process.exitCode = 1
} else
  console.log(
    documents.size +
      ' MDX pages and ' +
      navigation.size +
      ' navigation files verified',
  )
