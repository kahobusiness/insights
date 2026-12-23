'use client'

import Link from 'next/link'
import { useEffect, type ReactNode } from 'react'
import type { Locale } from '../../i18n-config'

export function LocalePreference({ locale }: { locale: Locale }) {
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

  return null
}

export function LanguageLink({
  children,
  href,
  locale,
}: {
  children?: ReactNode
  href: string
  locale: Locale
}) {
  return (
    <Link
      href={href}
      hrefLang={locale}
      prefetch={false}
      onNavigate={() => {
        document.cookie = `NEXT_LOCALE=${locale}; Max-Age=31536000; path=/; SameSite=Lax`
      }}
    >
      {children ?? (locale === 'en' ? 'EN' : '中文')}
    </Link>
  )
}
