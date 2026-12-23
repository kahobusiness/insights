'use client'
import { useCallback } from 'react'
import { experimental_useSearch as useSearch } from 'fumadocs-core/search/client'
import { useI18n } from 'fumadocs-ui/contexts/i18n'
import type { SharedProps } from 'fumadocs-ui/contexts/search'
import {
  SearchDialog,
  SearchDialogInput,
  SearchDialogContent,
  SearchDialogClose,
  SearchDialogHeader,
  SearchDialogIcon,
  SearchDialogList,
  SearchDialogOverlay,
} from 'fumadocs-ui/components/dialog/search'
interface Result {
  url: string
  meta: { title?: string }
  excerpt: string
}
interface Index {
  search: (
    q: string,
  ) => Promise<{ results: Array<{ data: () => Promise<Result> }> }>
}
export default function Search(props: SharedProps) {
  const { locale } = useI18n()
  const run = useCallback(
    async (q: string) => {
      const url = '/_pagefind/pagefind.js?lang=' + locale
      const pf: Index = await import(
        /* webpackIgnore: true */ /* turbopackIgnore: true */ url
      )
      const hits = await pf.search(q)
      return (
        await Promise.all(hits.results.slice(0, 12).map((r) => r.data()))
      ).flatMap((hit) => {
        const path = hit.url.replace(/\.html$/, '').replace(/\/$/, '')
        if (!path.startsWith('/' + locale + '/')) return []
        return [
          {
            type: 'page' as const,
            id: path,
            url: path,
            content: hit.meta.title || path,
          },
          {
            type: 'text' as const,
            id: path + '-excerpt',
            url: path,
            content: hit.excerpt.replace(/<\/?mark>/g, ''),
          },
        ]
      })
    },
    [locale],
  )
  const state = useSearch(run)
  return (
    <SearchDialog {...props} {...state}>
      <SearchDialogOverlay />
      <SearchDialogContent>
        <SearchDialogHeader>
          <SearchDialogIcon />
          <SearchDialogInput />
          <SearchDialogClose />
        </SearchDialogHeader>
        <SearchDialogList />
      </SearchDialogContent>
    </SearchDialog>
  )
}
