import type { ReactNode } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { ArrowUp, ArrowUpRight } from 'lucide-react'
import { featuredSeries, japanJourney, posts, source } from '../../lib/source'
import { photoCount } from '../../lib/gallery'
import { ArticleArchive, FeatureRail, type Feature } from './home-controls'
import './home.css'

export function Home({
  lang,
  children,
}: {
  lang: string
  children: ReactNode
}) {
  const zh = lang === 'zh'
  const base = '/' + lang
  const writing = posts(lang)
  const hongKong = source.getPage(['life', '2019', 'hong-kong'], lang)!
  const gallery = source.getPage(['gallery'], lang)!
  const ai = zh ? '人工智能' : 'AI'
  const product = zh ? '产品设计' : 'Product'
  const travel = zh ? '旅行随笔' : 'Travel'
  function group(section: string | undefined) {
    if (section === 'ai-era') return ai
    if (section === 'life') return zh ? '生活随记' : 'Life Notes'
    return product
  }
  const cards: Feature[] = featuredSeries(lang).map(
    ({ first, count, ...card }) => ({
      ...card,
      url: first.url,
      group: group(first.slugs[0]),
      count: count + (zh ? ' 篇文章' : count === 1 ? ' article' : ' articles'),
    }),
  )
  cards.push(
    {
      group: travel,
      pic: '/archive/hong-kong/06.webp',
      landscapeCrop: { objectPosition: '60% center' },
      url: hongKong.url,
      title: hongKong.data.title,
      description: hongKong.data.description,
      tone: 'blue',
    },
    {
      group: travel,
      count: photoCount + (zh ? ' 张照片' : ' photos'),
      pic: '/gallery/qinghai-gansu-grand-tour/08.webp',
      landscapeCrop: {
        objectPosition: '37% center',
        scale: 1.03,
        transformOrigin: 'center bottom',
      },
      url: gallery.url,
      title: gallery.data.title,
      description: gallery.data.description,
      tone: 'paper',
    },
    {
      group: travel,
      pic: '/japan-journey/Senbon-Torii.jpg',
      url: japanJourney(lang).url,
      title: zh ? '端午日本游记' : 'A journey through Japan',
      description: zh
        ? '和朋友一起，走过大阪、京都和奈良，记下沿途的风景。'
        : 'A trip with friends through Osaka, Kyoto and Nara.',
      tone: 'ink',
    },
  )
  const latest = writing.slice(0, 3)
  return (
    <div className="landing" id="insights">
      <main>
        <h1 className="journal-title">
          <span className="journal-author">
            {zh ? 'Kaho 的' : 'Kaho’s'}
            <svg aria-hidden="true" viewBox="0 0 36 36" fill="currentColor">
              <path d="M4 22L1 5Q1 0 8 2L8 22ZM13 23L23 4Q27 1 30 7L16 25ZM20 30L33 22Q37 23 35 29L21 34Z" />
            </svg>
          </span>
          <br />
          {zh ? 'AI、设计与旅行手记' : 'notes on AI, design and travel'}
        </h1>
        <FeatureRail items={cards} zh={zh} />
        <section className="news" id={zh ? '-近期发布' : '-recently-published'}>
          <h2>
            <span aria-hidden="true">📅</span>{' '}
            {zh ? '近期发布' : 'Recently published'}
          </h2>
          <div className="news-grid">
            {latest.map((p) => (
              <Link key={p.url} prefetch={false} href={p.url}>
                <div>
                  <small>{group(p.slugs[0])}</small>
                  <h3>
                    {p.data.heading
                      .replace(/^.*?\d{2}[:：]\s*/u, '')
                      .replace(/^[^\p{L}\p{N}]+/u, '')}
                  </h3>
                  <time dateTime={p.data.publishedAt}>
                    {p.data.publishedAt}
                  </time>
                </div>
                <Image
                  src={p.data.cover ?? '/share' + p.url + '.png'}
                  alt=""
                  sizes="(max-width:680px) 90vw, 26vw"
                  width={720}
                  height={400}
                />
              </Link>
            ))}
          </div>
          <ArticleArchive
            zh={zh}
            articles={writing.slice(latest.length).map(({ url, data }) => ({
              url,
              title: data.heading,
              date: data.publishedAt,
            }))}
          />
        </section>
        <section className="more">
          <h2>
            <span aria-hidden="true">💡</span>{' '}
            {zh ? '关于小站' : 'About this site'}
          </h2>
          <div className="more-grid">
            <Link href={base + '/logs'}>
              <h3>{zh ? '小站的足迹' : 'Site history'}</h3>
              <span>
                {zh ? '更新日志' : 'Change log'} <ArrowUpRight />
              </span>
            </Link>
            <Link href={base + '/gallery'}>
              <h3>{zh ? '旅行画册' : 'Travel albums'}</h3>
              <span>
                {zh ? '浏览相册' : 'View photos'} <ArrowUpRight />
              </span>
            </Link>
            <a
              href="https://github.com/kahobusiness/insights"
              className="art"
              target="_blank"
              rel="noreferrer"
            >
              <h3>
                {zh ? '这个网站是怎么搭起来的？' : 'See how Insights is built'}
              </h3>
              <Image
                src="/home/about.webp"
                alt=""
                width={1400}
                height={700}
                sizes="(max-width:680px) 90vw, 50vw"
              />
              <span>
                GitHub <ArrowUpRight />
              </span>
            </a>
          </div>
        </section>
      </main>
      <footer>
        <div>
          <div>
            {children}
            <a href="#insights" aria-label={zh ? '返回顶部' : 'Back to top'}>
              <ArrowUp />
            </a>
          </div>
          <small>© {new Date().getFullYear()} kaho</small>
        </div>
      </footer>
    </div>
  )
}
