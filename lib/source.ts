import { cache } from 'react'
import { visit } from 'fumadocs-core/page-tree'
import { metaSchema, pageSchema } from 'fumadocs-core/source/schema'
import { loader } from 'fumadocs-core/source'
import { defineI18n } from 'fumadocs-core/i18n'
import { defineDocs } from 'fumadocs-mdx/macro'
import { z } from 'zod'
import { i18n } from '../i18n-config'
import { publicSlugs } from './content-path.mjs'
export const languages = defineI18n({
  languages: [...i18n.locales],
  defaultLanguage: i18n.defaultLocale,
  parser: 'dir',
  fallbackLanguage: null,
  hideLocale: 'never',
})
const docs = defineDocs({
  dir: 'content',
  meta: {
    schema: metaSchema.extend({
      featured: z
        .object({
          title: z.string().min(1).optional(),
          description: z.string().min(1),
          cover: z.string().startsWith('/'),
          tone: z.enum(['ink', 'green', 'blue', 'paper']).default('ink'),
        })
        .optional(),
    }),
  },
  docs: {
    schema: pageSchema
      .extend({
        title: z.string().min(1),
        heading: z.string().min(1).optional(),
        seoTitle: z.string().min(1).optional(),
        description: z.string().min(1),
        publishedAt: z.iso.date(),
        firstPublishedAt: z.iso.date().optional(),
        cover: z.string().optional(),
        robots: z
          .object({ index: z.boolean(), follow: z.boolean().optional() })
          .optional(),
      })
      .transform((data) => ({
        ...data,
        heading: data.heading ?? data.title,
        seoTitle: data.seoTitle ?? data.heading ?? data.title,
      })),
  },
})
export const source = loader(docs.toFumadocsSource(), {
  baseUrl: '/',
  i18n: languages,
  slugs: (_, next) => publicSlugs(next()),
})
export type Entry = ReturnType<typeof source.getPages>[number]
export const japanJourney = (lang: string) =>
  source.getPage(['life', '2024', 'japan-journey'], lang)!
export const isGallery = (p: Entry) => p.slugs[0] === 'gallery'
export const isArticle = (p: Entry) =>
  !isGallery(p) && !['say-hello', 'logs'].includes(p.slugs[0]!)
export const visible = (p: Entry) => p.data.robots?.index !== false
// A manuscript can predate its first public release. Don't claim a revision before release.
export function modifiedDate({ data }: Entry) {
  return data.firstPublishedAt && data.firstPublishedAt > data.publishedAt
    ? undefined
    : data.publishedAt
}
export const posts = (lang: string) =>
  source
    .getPages(lang)
    .filter((p) => isArticle(p) && visible(p))
    .sort((a, b) => b.data.publishedAt.localeCompare(a.data.publishedAt))
export const origin = 'https://insights.kaho.io'
export function alternates(p: Entry) {
  const result: Record<string, string> = {}
  for (const lang of i18n.locales) {
    const other = source.getPage(p.slugs, lang)
    if (other) result[lang === 'zh' ? 'zh-CN' : 'en'] = origin + other.url
  }
  if (result.en) result['x-default'] = result.en
  return result
}

// Use the order in meta.json for both the series cards and the blog entry.
export const featuredSeries = cache((lang: string) => {
  const series: {
    first: Entry
    count: number
    title: string
    description: string
    pic: string
    tone: string
  }[] = []
  visit(source.getPageTree(lang), (node) => {
    if (node.type !== 'folder') return
    const meta = source.getNodeMeta(node, lang)?.data
    const card = meta?.featured
    if (!card) return
    const pages = node.children.flatMap((child) => {
      if (child.type !== 'page') return []
      const page = source.getNodePage(child, lang)
      return page && visible(page) && isArticle(page) ? [page] : []
    })
    const first = pages[0]
    if (!first) return
    series.push({
      first,
      count: pages.length,
      title:
        card.title ??
        meta.title?.replace(/^[^\p{L}\p{N}]+/u, '') ??
        first.data.title,
      description: card.description,
      pic: card.cover,
      tone: card.tone,
    })
  })
  return series
})

export function channels(lang: string, currentBlogUrl?: string) {
  const zh = lang === 'zh'
  const blog =
    currentBlogUrl ??
    featuredSeries(lang)[0]?.first.url ??
    posts(lang)[0]?.url ??
    `/${lang}/logs`
  return [
    { id: 'home', title: zh ? '首页' : 'Home', url: `/${lang}/say-hello` },
    { id: 'blog', title: zh ? '博客' : 'Blog', url: blog },
    {
      id: 'album',
      title: zh ? '相册' : 'Photos',
      url: `/${lang}/gallery`,
    },
  ] as const
}
