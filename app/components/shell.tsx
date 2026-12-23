'use client'

import Image from 'next/image'
import { HomeLayout } from 'fumadocs-ui/layouts/home'
import type { channels } from '../../lib/source'
import type { ReactNode } from 'react'

// The home, album and docs pages already supply their own main landmark.
function HeaderOnly({ children }: { children?: ReactNode }) {
  return <>{children}</>
}

export function Header({
  links,
  hasTranslation,
  section,
}: {
  links: ReturnType<typeof channels>
  hasTranslation: boolean
  section: 'home' | 'album'
}) {
  return (
    <HomeLayout
      slots={{
        container: HeaderOnly,
        languageSelect: hasTranslation ? undefined : false,
      }}
      nav={{
        url: links[0].url,
        title: (
          <>
            <Image
              src="/kaho.png"
              width={32}
              height={32}
              alt=""
              unoptimized
              loading="eager"
            />
            <span className="text-lg font-bold tracking-tight">Insights</span>
          </>
        ),
      }}
      links={links.map(({ id, url, title }) => ({
        url,
        text:
          id === section ? (
            <span aria-current="page" className="text-fd-primary">
              {title}
            </span>
          ) : (
            title
          ),
      }))}
      themeSwitch={{ mode: 'light-dark' }}
    />
  )
}
