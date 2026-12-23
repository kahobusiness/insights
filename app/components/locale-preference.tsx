'use client'

import { useEffect } from 'react'
import { RootProvider, type RootProviderProps } from 'fumadocs-ui/provider/next'
import Search from './search'
import type { Locale } from '../../i18n-config'

export function SiteProvider({
  locale,
  i18n,
  children,
}: Pick<RootProviderProps, 'i18n' | 'children'> & { locale: Locale }) {
  useEffect(() => {
    // Update only on a real navigation, not a link prefetch. Keeping this out
    // of Proxy lets locale-prefixed pages be served directly from the CDN.
    const current = document.cookie
      .split('; ')
      .find((cookie) => cookie.startsWith('NEXT_LOCALE='))
    if (current !== `NEXT_LOCALE=${locale}`) {
      document.cookie = `NEXT_LOCALE=${locale}; path=/; SameSite=Lax`
    }
  }, [locale])

  function changeLocale(next: string) {
    if (next === locale) return
    const alternate = document.querySelector<HTMLLinkElement>(
      `link[rel="alternate"][hreflang|="${next}"]`,
    )
    if (!alternate) return
    const { pathname } = new URL(alternate.href)
    document.cookie = `NEXT_LOCALE=${next}; Max-Age=31536000; path=/; SameSite=Lax`
    // A new document lets next-themes initialize before the new [lang] layout hydrates.
    window.location.assign(pathname)
  }

  return (
    <RootProvider
      i18n={{ ...i18n, onLocaleChange: changeLocale }}
      search={{ SearchDialog: Search }}
    >
      {children}
    </RootProvider>
  )
}
