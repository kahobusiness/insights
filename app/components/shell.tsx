import Link from 'next/link'
import { LanguageLink } from './locale-preference'
import Image from 'next/image'
import { ThemeSwitch } from 'fumadocs-ui/layouts/shared/slots/theme-switch'
import { SearchTrigger } from 'fumadocs-ui/layouts/shared/slots/search-trigger'
import { Aperture, ArrowRight, Images } from 'lucide-react'
import { posts } from '../../lib/source'
const first = '/ai-era/llm-first-principles/01-next-token-prediction'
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
          <Aperture size={28} />
          Insights
        </Link>
        <nav>
          {['/say-hello', first, '/japan-gallery'].map((url, i) => (
            <Link
              key={url}
              href={'/' + lang + url}
              aria-current={i === section ? 'page' : undefined}
            >
              {(zh ? ['首页', '博客', '相册'] : ['Home', 'Blog', 'Photos'])[i]}
            </Link>
          ))}
        </nav>
        <div className="actions">
          <SearchTrigger />
          {other && <LanguageLink href={other} locale={zh ? 'en' : 'zh'} />}
          <ThemeSwitch mode="light-dark-system" />
        </div>
      </div>
    </header>
  )
}
export function Home({
  lang,
  children,
}: {
  lang: string
  children: React.ReactNode
}) {
  const zh = lang === 'zh',
    base = '/' + lang
  const cards = [
    [
      first,
      '/llm-first-principles/01-next-token-prediction/cover.webp',
      zh ? '用第一性原理理解 LLM' : 'LLM First Principles',
    ],
    [
      '/ai-era/llm-pricing-math/01-how-inference-works',
      '/llm-first-principles/12-llm-engineering/cost-stack.webp',
      zh ? 'LLM 定价的数学原理' : 'The Math Behind LLM Pricing',
    ],
    [
      '/japan-gallery',
      '/japan-journey/JP-Couple.jpg',
      zh ? '旅行画册：日本' : 'Japan in photographs',
    ],
  ] as const
  return (
    <main className="wrap">
      <section className="intro">
        <svg viewBox="0 0 1200 360" preserveAspectRatio="none" aria-hidden>
          <defs>
            <linearGradient id="ink">
              <stop stopColor="#008edd" />
              <stop offset=".32" stopColor="#5b7af7" />
              <stop offset=".67" stopColor="#9256fc" />
              <stop offset="1" stopColor="#fa7f96" />
            </linearGradient>
          </defs>
          <g stroke="url(#ink)" fill="none" strokeWidth="1.1">
            {Array.from({ length: 46 }, (_, i) => (
              <path
                key={i}
                opacity={0.62 - i * 0.009}
                d={`M-20 ${102 + i * 5} C170 ${68 + i * 8} 260 ${400 - i * 3.1} 525 ${347 + i * 2.4} S935 ${135 + i * 8.5} 1050 ${160 + i * 4.5} S1170 ${160 + i * 2} 1220 ${55 + i * 7}`}
              />
            ))}
          </g>
        </svg>
        <h1>
          {zh ? '你好，世界' : 'Hello, world'}
          <span>!</span>
        </h1>
        {children}
        <div>
          <Link className="pill solid" href={base + first}>
            {zh ? '开始阅读' : 'Start reading'} <ArrowRight size={17} />
          </Link>
          <Link className="pill" href={base + '/japan-gallery'}>
            <Images size={17} />
            {zh ? '浏览相册' : 'View photos'}
          </Link>
        </div>
      </section>
      <div className="features">
        {cards.map(([url, pic, title], i) => (
          <Link key={url} href={base + url}>
            <div>
              <Image
                loading="eager"
                src={pic}
                width={640}
                height={360}
                sizes="(max-width:760px) 110px, 355px"
                alt=""
              />
            </div>
            <section>
              <small>
                {
                  (zh
                    ? ['14 篇文章', '6 篇文章', '30 张照片']
                    : ['14 articles', '6 articles', '30 photos'])[i]
                }
              </small>
              <h2>{title}</h2>
              <b>↗</b>
            </section>
          </Link>
        ))}
      </div>
      <section className="latest">
        <div>
          <h2>{zh ? '近期发布' : 'Latest writing'}</h2>
          <Link href={base + '/logs'}>{zh ? '更新日志' : 'Change log'} →</Link>
        </div>
        {posts(lang)
          .slice(0, 6)
          .map((p) => (
            <Link key={p.url} href={p.url}>
              <time>{p.data.publishedAt}</time>
              <strong>{p.data.heading}</strong>
              <ArrowRight size={17} />
            </Link>
          ))}
      </section>
    </main>
  )
}
