import Image from 'next/image'
import Link from 'next/link'
import { LanguageLink } from './locale-preference'
import { HeaderTools } from './header-tools'
import { ThemeSwitch } from 'fumadocs-ui/layouts/shared/slots/theme-switch'
import { ChevronRight, Globe, Palette } from 'lucide-react'
import { blogEntry } from '../../lib/source'
export { Home } from './home'

export function Header({
  lang,
  section,
  other,
}: {
  lang: string
  section: number
  other?: string
}) {
  const zh = lang === 'zh'
  return (
    <header className="top">
      <div>
        <Link className="brand" href={'/' + lang + '/say-hello'}>
          <Image src="/kaho.png" width={36} height={36} alt="" unoptimized loading="eager" />
          Insights
        </Link>
        <nav>
          {[
            `/${lang}/say-hello`,
            blogEntry(lang),
            `/${lang}/japan-gallery`,
          ].map((url, i) => (
            <Link
              key={url}
              href={url}
              aria-current={i === section ? 'page' : undefined}
            >
              {(zh ? ['首页', '博客', '相册'] : ['Home', 'Blog', 'Photos'])[i]}
            </Link>
          ))}
        </nav>
        <HeaderTools zh={zh}>
          {other && (
            <LanguageLink href={other} locale={zh ? 'en' : 'zh'}>
              <Globe />
              {zh ? '语言' : 'Language'}
              <span lang={zh ? 'en' : 'zh'}>{zh ? 'English' : '中文'}</span>
              <ChevronRight />
            </LanguageLink>
          )}
          <div>
            <Palette />
            {zh ? '外观' : 'Appearance'}
            <ThemeSwitch className="header-themes" mode="light-dark-system" />
          </div>
        </HeaderTools>
      </div>
    </header>
  )
}
