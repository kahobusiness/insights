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
    schema: z.object({
      title: z.string().min(1),
      heading: z.string().min(1),
      seoTitle: z.string().min(1),
      description: z.string().min(1),
      publishedAt: z.iso.date(),
      robots: z
        .object({ index: z.boolean(), follow: z.boolean().optional() })
        .optional(),
    }),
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
