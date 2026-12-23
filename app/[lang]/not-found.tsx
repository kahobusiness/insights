'use client'

import Link from 'next/link'
import { useI18n } from 'fumadocs-ui/contexts/i18n'

export default function NotFound() {
  const { locale } = useI18n()
  const zh = locale === 'zh'
  return (
    <main className="mx-auto flex min-h-dvh max-w-lg flex-col items-center justify-center gap-5 px-6 text-center">
      <span className="text-sm tracking-widest text-fd-muted-foreground">
        Insights / 404
      </span>
      <h1 className="text-3xl font-semibold">
        {zh ? '找不到这个页面' : 'Page not found'}
      </h1>
      <p className="text-fd-muted-foreground">
        {zh
          ? '链接可能已失效，或页面已移至其他位置。'
          : 'This link may be outdated or the page may have moved.'}
      </p>
      <Link className="pill solid" href={`/${locale}/say-hello`}>
        {zh ? '返回首页' : 'Back to home'}
      </Link>
    </main>
  )
}
