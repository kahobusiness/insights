import type { MDXComponents } from 'mdx/types'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import Link from 'next/link'
import Image from 'next/image'
import { BookOpen, House, Images } from 'lucide-react'
import { DocsLayout } from 'fumadocs-ui/layouts/spacious'
import {
  DocsBody,
  DocsPage,
  DocsDescription,
  DocsTitle,
  PageLastUpdate,
} from 'fumadocs-ui/layouts/spacious/page'
import { ImageZoom } from 'fumadocs-ui/components/image-zoom'
import mdx, { createRelativeLink } from 'fumadocs-ui/mdx'
import { source, channels, visible } from '../../../lib/source'
import { pageMetadata, structuredData } from '../../../lib/seo'
import { ImageRow } from '../../components/image-row'
import { MathStyles } from '../../components/math-styles-loader'
import { BlogActions } from '../../components/blog-actions'
import { Album } from '../../components/album'
import { Home } from '../../components/home'
import { Header } from '../../components/shell'
type Props = { params: Promise<{ lang: string; slug: string[] }> }
export function generateStaticParams() {
  return source.generateParams()
}
function entry({ lang, slug }: Awaited<Props['params']>) {
  return source.getPage(slug, lang) ?? notFound()
}
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return pageMetadata(entry(await params))
}
export default async function Page({ params }: Props) {
  const { lang, slug } = await params
  const p = entry({ lang, slug }),
    zh = lang === 'zh',
    home = slug[0] === 'say-hello',
    album = slug[0] === 'japan-gallery'
  const { body: Content, toc } = await p.data.load()
  const { heading, description, publishedAt } = p.data
  const hasTranslation = !!source.getPage(slug, zh ? 'en' : 'zh')
  const links = channels(lang, home || album ? undefined : p.url)
  const content = (
    <Content
      components={
        {
          ...mdx,
          a: createRelativeLink(source, p),
          img: ImageZoom,
          ImageRow,
          Album,
          MathStyles,
        } as MDXComponents
      }
    />
  )
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData(p)).replace(/</g, '\\u003c'),
        }}
      />
      {(home || album) && (
        <Header
          section={home ? 'home' : 'album'}
          links={links}
          hasTranslation={hasTranslation}
        />
      )}
      {home ? (
        <Home lang={lang}>{content}</Home>
      ) : album ? (
        <main className="wrap album">
          <div className="albumhead">
            <div>
              <small>JAPAN &nbsp; / &nbsp; 2025</small>
              <h1>{zh ? '旅行画册：日本' : 'Japan in photographs'}</h1>
              <p>{description}</p>
            </div>
            <Link className="pill" href={`/${lang}/japan-journey`}>
              {zh ? '阅读游记' : 'Travel journal'} →
            </Link>
          </div>
          {content}
        </main>
      ) : (
        <DocsLayout
          tree={source.getPageTree(lang)}
          sidebar={{ prefetch: false }}
          nav={{
            title: (
              <>
                <Image
                  src="/kaho.png"
                  width={24}
                  height={24}
                  alt=""
                  unoptimized
                />
                <span className="max-md:sr-only">Insights</span>
              </>
            ),
            url: links[0].url,
          }}
          tabs={links.map(({ id, title, url }) => ({
            title,
            url,
            icon: { home: <House />, blog: <BookOpen />, album: <Images /> }[
              id
            ],
          }))}
          slots={{
            actions: BlogActions,
            languageSelect: hasTranslation ? undefined : false,
          }}
        >
          <DocsPage
            toc={toc}
            breadcrumb={{ enabled: false }}
            data-pagefind-body={visible(p) ? 'true' : undefined}
            data-pagefind-ignore={visible(p) ? undefined : 'all'}
          >
            <header className="flex flex-col gap-2">
              <PageLastUpdate
                data-pagefind-ignore="all"
                date={new Date(publishedAt + 'T12:00:00Z')}
              />
              <DocsTitle data-pagefind-meta="title">{heading}</DocsTitle>
            </header>
            <DocsDescription className="mb-4 border-b pb-6">
              {description}
            </DocsDescription>
            <DocsBody>{content}</DocsBody>
          </DocsPage>
        </DocsLayout>
      )}
    </>
  )
}
