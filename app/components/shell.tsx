'use client'

import Image from 'next/image'
import { HomeLayout } from 'fumadocs-ui/layouts/home'
import type { ReactNode } from 'react'

// The home, album and docs pages already supply their own main landmark.
function HeaderOnly({ children }: { children?: ReactNode }) {
  return <>{children}</>
}

export function Header({
  lang,
  blogUrl,
  hasTranslation,
  section,
}: {
  lang: string
  blogUrl: string
  hasTranslation: boolean
  section: number
}) {
  const zh = lang === 'zh'
  const home = `/${lang}/say-hello`
  const labels = zh ? ['首页', '博客', '相册'] : ['Home', 'Blog', 'Photos']

  return (
    <HomeLayout
      slots={{
        container: HeaderOnly,
        languageSelect: hasTranslation ? undefined : false,
      }}
      nav={{
        url: home,
        title: (
          <>
            <Image src="/kaho.png" width={32} height={32} alt="" unoptimized loading="eager" />
            <span className="text-lg font-bold tracking-tight">Insights</span>
          </>
        ),
      }}
      links={[home, blogUrl, `/${lang}/japan-gallery`].map((url, index) => ({
        url,
        text: index === section ? (
          <span aria-current="page" className="text-fd-primary">{labels[index]}</span>
        ) : labels[index],
      }))}
      themeSwitch={{ mode: 'light-dark' }}
    />
  )
}
