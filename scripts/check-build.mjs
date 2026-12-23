import { readFileSync, readdirSync } from 'node:fs'
import assert from 'node:assert/strict'
const read = (f) => readFileSync(f, 'utf8')
const app = '.next/server/app'
const pages = new Set(
  readdirSync('content', { recursive: true })
    .filter((s) => s.endsWith('.mdx'))
    .map((s) => '/' + s.slice(0, -4)),
)
const map = read(app + '/sitemap.xml.body')
const host = 'https://insights.kaho.io'
const ids = new Map(),
  links = []
for (const path of pages) {
  const html = read(app + path + '.html').split('</body>')[0]
  const head = html.split('</head>')[0]
  assert.equal(html.match(/<h1[ >]/g)?.length, 1, path)
  assert.ok(head.includes('rel="canonical" href="' + host + path + '"'), path)
  assert.ok(
    head.includes(
      'property="og:image" content="' + host + '/share' + path + '.png"',
    ),
    path,
  )
  assert.ok(head.includes('name="description" content="'), path)
  assert.equal(
    map.includes('<loc>' + host + path + '</loc>'),
    !head.includes('noindex'),
    path,
  )
  const data = JSON.parse(
    html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1],
  )
  assert.equal(data.url, host + path)
  const image = readFileSync(app + '/share' + path + '.png.body')
  assert.equal(image.readUInt32BE(16), 1200)
  assert.equal(image.readUInt32BE(20), 630)
  ids.set(path, new Set([...html.matchAll(/ id="([^"]+)"/g)].map((m) => m[1])))
  for (const [, href] of html.matchAll(/<a [^>]*?href="([^"]+)"/g)) {
    const url = new URL(href, host + path)
    if (url.origin === host) links.push({ path, url })
  }
}
for (const { path, url } of links) {
  assert.ok(pages.has(url.pathname), path + ' → ' + url.href)
  if (url.hash)
    assert.ok(
      ids.get(url.pathname).has(decodeURIComponent(url.hash.slice(1))),
      url.href,
    )
}
console.log(pages.size, 'pages verified,', links.length, 'internal links')
