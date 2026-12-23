import { RootProvider } from 'fumadocs-ui/provider/next'
import { uiTranslations, i18nProvider } from 'fumadocs-ui/i18n'
import { zhCN } from '@fumadocs/language/zh-cn'
import { notFound } from 'next/navigation'
import { languages, origin } from '../../lib/source'
import { LocalePreference } from '../components/locale-preference'
import { SiteInsights } from '../components/site-insights'
import type { Locale } from '../../i18n-config'
import Search from '../components/search'
import '../globals.css'
const translations = languages
  .translations()
  .extend(uiTranslations())
  .preset('zh', zhCN())
export const metadata = {
  metadataBase: new URL(origin),
  title: { default: 'Insights', template: '%s | Insights' },
  icons: { icon: '/favicon.ico?v=kaho' },
}
export default async function Layout({
  children,
  params,
}: {
  children: React.ReactNode
  params: Promise<{ lang: Locale }>
}) {
  const { lang } = await params
  if (!languages.languages.includes(lang)) notFound()
  return (
    <html lang={lang} suppressHydrationWarning>
      <body>
        <RootProvider
          i18n={i18nProvider(translations, lang)}
          search={{ SearchDialog: Search }}
        >
          <LocalePreference locale={lang} />
          {children}
        </RootProvider>
        <SiteInsights enabled={process.env.VERCEL_ENV === 'production'} />
      </body>
    </html>
  )
}
