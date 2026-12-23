import { loader } from 'fumadocs-core/source'
import { defineI18n } from 'fumadocs-core/i18n'
import { defineDocs } from 'fumadocs-mdx/macro'
import { z } from 'zod'
import { i18n } from '../i18n-config'
export const languages = defineI18n({
  languages: [...i18n.locales],
  defaultLanguage: i18n.defaultLocale,
  parser: 'dir',
  fallbackLanguage: null,
  hideLocale: 'never',
})
const docs = defineDocs({
  dir: 'content',
  docs: {
    schema: z
      .object({
        title: z.string().min(1),
        heading: z.string().min(1).optional(),
        seoTitle: z.string().min(1).optional(),
        description: z.string().min(1),
        publishedAt: z.iso.date(),
        firstPublishedAt: z.iso.date().optional(),
        cover: z.string().optional(),
        seriesCover: z.string().optional(),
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
})
export type Entry = ReturnType<typeof source.getPages>[number]
export const isArticle = (p: Entry) =>
  !['say-hello', 'logs', 'japan-gallery'].includes(p.slugs[0]!)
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
export function featuredSeries(lang: string) {
  return source.getPageTree(lang).children.flatMap((category) =>
    category.type !== 'folder'
      ? []
      : category.children.flatMap((folder) => {
          if (folder.type !== 'folder') return []
          const pages = folder.children.flatMap((node) => {
            if (node.type !== 'page') return []
            const page = source.getNodePage(node, lang)
            return page && visible(page) ? [page] : []
          })
          const pic = pages.find((page) => page.data.seriesCover)?.data
            .seriesCover
          if (!pic || !pages[0]) return []
          return [
            { url: pages[0].url, title: folder.name, pic, count: pages.length },
          ]
        }),
  )
}
export function blogEntry(lang: string) {
  return featuredSeries(lang)[0]?.url ?? posts(lang)[0]?.url ?? `/${lang}/logs`
}
