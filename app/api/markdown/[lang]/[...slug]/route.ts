import { source, visible, type Entry } from '../../../../../lib/source'

export const dynamic = 'force-static'

function canExport(page: Entry) {
  return visible(page) && !['say-hello', 'japan-gallery'].includes(page.slugs[0]!)
}

export function generateStaticParams() {
  return source.getPages().filter(canExport).map((p) => ({
    lang: p.locale,
    slug: p.slugs,
  }))
}

export const dynamicParams = false

export async function GET(
  _: Request,
  { params }: { params: Promise<{ lang: string; slug: string[] }> },
) {
  const { lang, slug } = await params
  const page = source.getPage(slug, lang)
  if (!page || !canExport(page)) return new Response(null, { status: 404 })

  const text = await page.data.getText('processed')
  return new Response(`# ${page.data.heading}\n\n${text}`, {
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
      'X-Robots-Tag': 'noindex',
    },
  })
}
