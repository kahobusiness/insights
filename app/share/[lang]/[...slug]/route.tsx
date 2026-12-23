import { ImageResponse } from 'next/og'
import { readFile } from 'node:fs/promises'
import { source } from '../../../../lib/source'
export const dynamic = 'force-static'
export function generateStaticParams() {
  return source.getPages().map((p) => ({
    lang: p.locale,
    slug: (p.slugs.join('/') + '.png').split('/'),
  }))
}
const fonts = Promise.all(
  ['latin', 'chinese-simplified'].map(async (subset) => ({
    name: 'Noto',
    weight: 700 as const,
    data: await readFile(
      process.cwd() +
        '/node_modules/@fontsource/noto-sans-sc/files/noto-sans-sc-' +
        subset +
        '-700-normal.woff',
    ),
  })),
)
export async function GET(
  _: Request,
  { params }: { params: Promise<{ lang: string; slug: string[] }> },
) {
  const { lang, slug } = await params
  const path = slug.join('/')
  if (!path.endsWith('.png')) return new Response(null, { status: 404 })
  const page = source.getPage(path.slice(0, -4).split('/'), lang)
  if (!page) return new Response(null, { status: 404 })
  const title = page.data.seoTitle.replace(/^[^\p{L}\p{N}]+/u, '')
  const series = title.match(
    /^(LLM 定价的数学原理 \d+：|The Math Behind LLM Pricing \d+: )(.+)/,
  )
  const length = [...title].reduce(
    (n, c) => n + (c.charCodeAt(0) > 255 ? 1 : 0.56),
    0,
  )
  return new ImageResponse(
    <div
      style={{
        display: 'flex',
        height: '100%',
        width: '100%',
        padding: 72,
        flexDirection: 'column',
        justifyContent: 'space-between',
        fontFamily: 'Noto',
        fontWeight: 700,
        color: '#151625',
        background: 'linear-gradient(145deg,#e7f2ff,#fafaff 56%,#e5daff)',
      }}
    >
      <div style={{ display: 'flex', fontSize: 41, alignItems: 'center' }}>
        <div
          style={{
            background: '#5261dd',
            width: 38,
            height: 38,
            borderRadius: 19,
            marginRight: 18,
          }}
        />
        Insights
      </div>
      <div
        style={{
          display: 'flex',
          fontSize: Math.min(80, Math.floor(2620 / length)),
          lineHeight: 1.22,
          letterSpacing: '-0.03em',
          flexDirection: 'column',
        }}
      >
        {series ? (
          <div
            style={{ display: 'flex', flexDirection: 'column', width: '100%' }}
          >
            <div style={{ fontSize: 34, color: '#535a83', marginBottom: 16 }}>
              {series[1]?.replace(/[:：] *$/, '')}
            </div>
            <div>{series[2]}</div>
          </div>
        ) : (
          title
        )}
      </div>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          fontSize: 26,
          color: '#535a83',
        }}
      >
        <span>insights.kaho.io</span>
        <span>{page.data.publishedAt}</span>
      </div>
    </div>,
    { width: 1200, height: 630, fonts: await fonts },
  )
}
