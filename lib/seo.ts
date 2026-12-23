import type { Metadata } from 'next'
import {
  alternates,
  isArticle,
  modifiedDate,
  origin,
  type Entry,
} from './source'

function shareImage(p: Entry) {
  return origin + '/share' + p.url + '.png'
}

export function pageMetadata(p: Entry): Metadata {
  const { seoTitle: title, description, firstPublishedAt, robots } = p.data
  const img = {
    url: shareImage(p),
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

export function structuredData(p: Entry) {
  const { seoTitle, heading, description, firstPublishedAt } = p.data
  const url = origin + p.url
  return {
    '@context': 'https://schema.org',
    '@type':
      p.slugs[0] === 'japan-gallery'
        ? 'ImageGallery'
        : isArticle(p)
          ? 'BlogPosting'
          : 'WebPage',
    name: seoTitle,
    url,
    description,
    inLanguage: p.locale === 'zh' ? 'zh-CN' : 'en',
    image: shareImage(p),
    dateModified: modifiedDate(p),
    author: { '@type': 'Person', name: 'kaho', url: origin },
    publisher: {
      '@type': 'Organization',
      name: 'Insights',
      url: origin,
      logo: { '@type': 'ImageObject', url: origin + '/kaho.png' },
    },
    ...(isArticle(p)
      ? {
          headline: heading,
          datePublished: firstPublishedAt,
          mainEntityOfPage: { '@type': 'WebPage', '@id': url },
        }
      : { isPartOf: { '@type': 'WebSite', name: 'Insights', url: origin } }),
  }
}
