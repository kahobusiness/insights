// Run against two local production servers. Playwright is a separate measurement tool.
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
const { chromium } = createRequire(import.meta.url)(
  process.env.PLAYWRIGHT_PATH || 'playwright',
)
const vitals = readFileSync(
  'node_modules/next/dist/compiled/web-vitals/web-vitals.js',
  'utf8',
)
const pages = {
  home: 'say-hello',
  article: 'ai-era/llm-first-principles/01-next-token-prediction',
  simulator: 'ai-era/llm-pricing-math/03-latency-to-cost',
  album: 'gallery/a-tour-to-japan-osaka-day-1',
}
const targets = { before: process.argv[2], after: process.argv[3] }
const rounds = Number(process.argv[4] || 5)
if (
  !Number.isInteger(rounds) ||
  rounds < 1 ||
  Object.values(targets).some(
    (url) => !/^http:\/\/(127\.0\.0\.1|localhost):\d+$/.test(url ?? ''),
  )
) {
  throw Error(
    'Usage: node scripts/benchmark.mjs http://127.0.0.1:3420 http://127.0.0.1:3418 5',
  )
}
const browser = await chromium.launch({ channel: 'chrome' })
console.error('Chrome', browser.version())
async function sample(version, page, round) {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    locale: 'zh-CN',
  })
  try {
    const tab = await context.newPage()
    tab.on('pageerror', (e) => console.error(e.message.slice(0, 160)))
    const cdp = await context.newCDPSession(tab)
    await cdp.send('Network.enable')
    await cdp.send('Network.emulateNetworkConditions', {
      offline: false,
      latency: 40,
      downloadThroughput: 1250000,
      uploadThroughput: 625000,
    })
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 2 })
    await tab.addInitScript({
      content: `{
      const __dirname = "", module = { exports: {} };
      ${vitals}
      window.metrics = {}
      for (const key of ['CLS','LCP','INP','FCP','TTFB']) {
        module.exports['on'+key](metric => window.metrics[key] = metric.value, {reportAllChanges:true,durationThreshold:0})
      }
    }`,
    })
    const response = await tab.goto(targets[version] + '/zh/' + pages[page])
    if (!response.ok()) throw Error(response.status() + ' ' + response.url())
    await tab.waitForTimeout(1400)
    const bytes = await tab.evaluate(() => {
      const nav = performance.getEntriesByType('navigation')[0]
      const resources = performance.getEntriesByType('resource')
      const js = resources.filter((r) =>
        new URL(r.name).pathname.endsWith('.js'),
      )
      const rsc = resources.filter((r) =>
        new URL(r.name).searchParams.has('_rsc'),
      )
      const imgs = resources.filter(
        (r) => r.initiatorType === 'img' || r.contentType?.startsWith('image/'),
      )
      const size = (list, key = 'encodedBodySize') =>
        Math.round(list.reduce((sum, r) => sum + r[key], 0) / 1024)
      return {
        load: nav.loadEventEnd,
        html: size([nav]),
        total: size([nav, ...resources]),
        rsc: size(rsc),
        rscCount: rsc.length,
        js: size(js),
        rawJS: size(js, 'decodedBodySize'),
        images: imgs.length,
        img: size(imgs),
        broken: [...document.images].filter(
          (i) => i.complete && !i.naturalWidth,
        ).length,
      }
    })
    await tab.keyboard.press('Meta+k')
    await tab.waitForTimeout(450)
    const opened = await tab.evaluate(() => document.activeElement?.tagName)
    await tab.keyboard.press('Escape')
    await tab.waitForTimeout(450)
    const metrics = await tab.evaluate(() => window.metrics)
    if (!metrics?.LCP || metrics.CLS === undefined)
      throw Error(JSON.stringify(metrics) || 'Missing vitals')
    return { round, version, page, ...bytes, opened, ...metrics }
  } finally {
    await context.close()
  }
}
try {
  for (let round = 0; round <= rounds; round++) {
    for (const page of Object.keys(pages)) {
      const names = Object.keys(targets)
      for (const version of round % 2 ? names : names.reverse()) {
        const row = await sample(version, page, round)
        console.log(JSON.stringify(row))
      }
    }
  }
} finally {
  await browser.close()
}
