import { readFileSync, readdirSync, statSync } from 'node:fs'
import assert from 'node:assert/strict'
import { albums, photoCount } from '../lib/gallery.ts'
import { contentUrl } from '../lib/content-path.mjs'
const read = (f) => readFileSync(f, 'utf8')
const app = '.next/server/app'
const files = readdirSync('content', { recursive: true })
const pages = new Set(files.filter((s) => s.endsWith('.mdx')).map(contentUrl))
const map = read(app + '/sitemap.xml.body')
const host = 'https://insights.kaho.io'
const indexed = { en: 0, zh: 0 }
const ids = new Map(),
  links = []
for (const path of pages) {
  const html = read(app + path + '.html').split('</body>')[0]
  const head = html.split('</head>')[0]
  assert.match(head, /<title>[^<]+ \| Insights<\/title>/, path)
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
  assert.equal(data.image, host + '/share' + path + '.png')
  assert.equal(data.inLanguage, path.startsWith('/zh/') ? 'zh-CN' : 'en')
  const gallery = /^\/(en|zh)\/gallery(?:\/|$)/.test(path)
  const blog = !gallery && !path.endsWith('/say-hello')
  const header = blog
    ? html.split('<article ')[0]
    : (html.match(/<header [^>]*id="nd-nav"[^>]*>.*?<\/header>/s)?.[0] ?? '')
  const controls = blog
    ? [
        'id="fd-spacious-layout"',
        'id="nd-page-panel"',
        'id="nd-subnav"',
        'data-search=',
      ]
    : ['data-search=', 'data-search-full=', 'data-theme-toggle=']
  for (const control of controls) {
    assert.ok(header.includes(control), path + ' missing ' + control)
  }
  const translation = path.replace(
    /^\/(en|zh)\//,
    path.startsWith('/zh/') ? '/en/' : '/zh/',
  )
  assert.equal(
    header.includes(path.startsWith('/zh/') ? '选择语言' : 'Choose a language'),
    pages.has(translation),
    path,
  )
  if (pages.has(translation)) {
    const locale = translation.startsWith('/zh/') ? 'zh-CN' : 'en'
    assert.ok(
      head.includes(`hrefLang="${locale}" href="${host}${translation}"`),
      path,
    )
  }
  assert.ok(!header.includes('github.com/kahobusiness/insights'), path)
  if (path.endsWith('/say-hello')) {
    const galleryPath = path.replace('say-hello', 'gallery')
    const card = [
      ...html.matchAll(
        /<a class="feature-tile [^"]+" href="([^"]+)".*?<\/a>/gs,
      ),
    ].find(([, href]) => href === galleryPath)
    assert.ok(
      card?.[0]
        .replaceAll('<!-- -->', '')
        .includes(
          photoCount + (path.startsWith('/zh/') ? ' 张照片' : ' photos'),
        ),
      path + ' gallery card',
    )
    assert.ok(
      html.includes('href="https://github.com/kahobusiness/insights"'),
      path,
    )
  }
  assert.ok(!html.includes('github.com/kahobusiness/insights/issues/new'), path)
  if (data['@type'] === 'BlogPosting' && !head.includes('noindex')) {
    assert.match(data.datePublished, /^\d{4}-\d{2}-\d{2}$/, path)
    assert.ok(
      !data.dateModified || data.dateModified >= data.datePublished,
      path,
    )
    assert.ok(
      head.includes(
        `property="article:published_time" content="${data.datePublished}"`,
      ),
      path,
    )
  }
  if (gallery) {
    assert.equal(data['@type'], 'ImageGallery', path)
    const album = html.match(/<main class="wrap album">.*?<\/main>/s)?.[0]
    assert.ok(album, path)
    const images = [...album.matchAll(/<img [^>]*>/g)].map(([img]) => img)
    const captions = images.map((img) => img.match(/ alt="([^"]*)"/)?.[1] ?? '')
    assert.ok(
      captions.length > 0 && captions.every((caption) => caption.trim()),
      path,
    )
    assert.equal(new Set(captions).size, captions.length, path)
    const slug = path.split('/')[3]
    const { pages: order } = JSON.parse(
      read('content/' + path.slice(1, 3) + '/albums/meta.json'),
    )
    if (!slug) {
      const hrefs = [...album.matchAll(/href="([^"]+\/gallery\/[^"]+)"/g)]
      assert.deepEqual(
        hrefs.map((m) => m[1]),
        order.map((s) => path + '/' + s),
        path,
      )
    }
    const expected = slug
      ? albums[slug].photos.map(([file]) => `/gallery/${slug}/${file}.webp`)
      : order.map((s) => `/gallery/${s}/${albums[s].cover}.webp`)
    const rendered = images.map((img) => {
      const src = new URL(img.match(/ src="([^"]+)"/)[1], host)
      return src.searchParams.get('url') ?? src.pathname
    })
    assert.deepEqual(rendered, expected, path)
  }
  if (data['@type'] === 'BlogPosting' || path.endsWith('/logs')) {
    const searchable = !head.includes('noindex')
    assert.equal(html.includes('data-pagefind-body='), searchable, path)
    if (searchable) indexed[path.split('/')[1]]++
  }
  const image = readFileSync(app + '/share' + path + '.png.body')
  assert.equal(image.readUInt32BE(16), 1200)
  assert.equal(image.readUInt32BE(20), 630)
  ids.set(path, new Set([...html.matchAll(/ id="([^"]+)"/g)].map((m) => m[1])))
  for (const [, href] of html.matchAll(/<a [^>]*?href="([^"]+)"/g)) {
    const url = new URL(href, host + path)
    if (url.origin === host) links.push({ path, url })
  }
}
for (const [lang, anchors] of Object.entries({
  zh: ['-系列入口', '-近期发布'],
  en: ['-series-entrances', '-recently-published'],
})) {
  for (const anchor of anchors)
    assert.ok(ids.get(`/${lang}/say-hello`).has(anchor), anchor)
}
// A valid navigation tree can still render the wrong series after reordering.
for (const file of files.filter((name) => name.endsWith('/meta.json'))) {
  const { featured, pages: order } = JSON.parse(read('content/' + file))
  if (!featured) continue
  const dir = file.slice(0, -'meta.json'.length)
  const lang = dir.split('/')[0]
  const articles = order
    .map((slug) => '/' + dir + slug)
    .filter(
      (path) =>
        pages.has(path) && map.includes('<loc>' + host + path + '</loc>'),
    )
  const home = read(app + '/' + lang + '/say-hello.html').split('</main>')[0]
  const card = [
    ...home.matchAll(/<a class="feature-tile [^"]+" href="([^"]+)".*?<\/a>/gs),
  ].find(([, href]) => href.slice(0, href.lastIndexOf('/') + 1) === '/' + dir)
  assert.equal(card?.[1], articles[0], file + ' first public article')
  if (card) {
    assert.ok(
      card[0].includes(encodeURIComponent(featured.cover)),
      file + ' cover',
    )
    const unit =
      lang === 'zh' ? '篇文章' : articles.length === 1 ? 'article' : 'articles'
    assert.ok(card[0].includes(articles.length + ' ' + unit), file + ' count')
  }
}
for (const { path, url } of links) {
  if (/\.xlsx$/i.test(url.pathname)) {
    assert.ok(statSync('public' + url.pathname).isFile(), path + ' → ' + url.href)
    continue
  }
  assert.ok(pages.has(url.pathname), path + ' → ' + url.href)
  if (url.hash)
    assert.ok(
      ids.get(url.pathname).has(decodeURIComponent(url.hash.slice(1))),
      url.href,
    )
}
const { languages } = JSON.parse(read('public/_pagefind/pagefind-entry.json'))
for (const [lang, count] of Object.entries(indexed)) {
  assert.ok(count > 0, lang)
  assert.equal(languages[lang]?.page_count, count, lang + ' Pagefind index')
}
console.log(pages.size, 'pages verified,', links.length, 'internal links')
