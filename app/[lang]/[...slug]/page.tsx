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
  MarkdownCopyButton,
  ViewOptionsPopover,
  DocsTitle,
  PageLastUpdate,
} from 'fumadocs-ui/layouts/spacious/page'
import { ImageZoom } from 'fumadocs-ui/components/image-zoom'
import mdx, { createRelativeLink } from 'fumadocs-ui/mdx'
import {
  source,
  origin,
  isArticle,
  blogEntry,
  modifiedDate,
  alternates,
  visible,
} from '../../../lib/source'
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
  const p = entry(await params),
    { seoTitle: title, description, firstPublishedAt, robots } = p.data
  const img = {
    url: origin + '/share' + p.url + '.png',
    width: 1200,
    height: 630,
    alt: title,
  }
  return {
    title: p.slugs[0] === 'say-hello' ? { absolute: title } : title,
    description,
    robots: robots ?? { index: true, follow: true },
    alternates: { canonical: origin + p.url, languages: alternates(p) },
    openGraph: {
      ...(isArticle(p)
        ? {
            type: 'article' as const,
            publishedTime: firstPublishedAt,
            modifiedTime: modifiedDate(p),
          }
        : { type: 'website' as const }),
      title,
      description,
      url: origin + p.url,
      locale: p.locale === 'zh' ? 'zh_CN' : 'en_US',
      siteName: 'Insights',
      images: [img],
    },
    twitter: { card: 'summary_large_image', title, description, images: [img] },
  }
}
export default async function Page({ params }: Props) {
  const { lang, slug } = await params
  const p = entry({ lang, slug }),
    zh = lang === 'zh',
    home = slug[0] === 'say-hello',
    album = slug[0] === 'japan-gallery'
  const { body: Content, toc } = await p.data.load()
  const { seoTitle, heading, description, firstPublishedAt, publishedAt } =
    p.data
  const hasTranslation = !!source.getPage(slug, zh ? 'en' : 'zh')
  const markdownUrl = '/api/markdown' + p.url
  const url = origin + p.url
  const json = {
    '@context': 'https://schema.org',
    '@type': album ? 'ImageGallery' : isArticle(p) ? 'BlogPosting' : 'WebPage',
    name: seoTitle,
    url,
    description,
    inLanguage: zh ? 'zh-CN' : 'en',
    image: origin + '/share' + p.url + '.png',
    dateModified: modifiedDate(p),
    author: { '@type': 'Person', name: 'kaho', url: origin },
    publisher: {
      '@type': 'Organization',
      name: 'Insights',
      url: origin,
      logo: { '@type': 'ImageObject', url: origin + '/preview.png' },
    },
    ...(isArticle(p)
      ? {
          headline: heading,
          datePublished: firstPublishedAt,
          mainEntityOfPage: { '@type': 'WebPage', '@id': url },
        }
      : { isPartOf: { '@type': 'WebSite', name: 'Insights', url: origin } }),
  }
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
          __html: JSON.stringify(json).replace(/</g, '\\u003c'),
        }}
      />
      {(home || album) && (
        <Header
          lang={lang}
          section={home ? 0 : 2}
          blogUrl={blogEntry(lang)}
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
                <Image src="/kaho.png" width={24} height={24} alt="" unoptimized />
                <span className="max-md:sr-only">Insights</span>
              </>
            ),
            url: `/${lang}/say-hello`,
          }}
          tabs={[
            { title: zh ? '首页' : 'Home', url: `/${lang}/say-hello`, icon: <House /> },
            { title: zh ? '博客' : 'Blog', url: p.url, icon: <BookOpen /> },
            { title: zh ? '相册' : 'Photos', url: `/${lang}/japan-gallery`, icon: <Images /> },
          ]}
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
            <DocsTitle data-pagefind-meta="title">{heading}</DocsTitle>
            <DocsDescription className="mb-2">{description}</DocsDescription>
            {visible(p) && (
              <div className="mb-4 flex flex-wrap items-center gap-2 border-b pb-6" data-pagefind-ignore="all">
                <MarkdownCopyButton markdownUrl={markdownUrl} />
                <ViewOptionsPopover markdownUrl={markdownUrl} pageUrl={url} />
              </div>
            )}
            <DocsBody>{content}</DocsBody>
            <PageLastUpdate
              data-pagefind-ignore="all"
              date={new Date(publishedAt + 'T12:00:00Z')}
            />
          </DocsPage>
        </DocsLayout>
      )}
    </>
  )
}
