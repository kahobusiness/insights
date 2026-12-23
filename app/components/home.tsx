import type { ReactNode } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { ArrowUp, ArrowUpRight } from 'lucide-react'
import { featuredSeries, posts } from '../../lib/source'
import { photos, albumCover } from '../../lib/japan'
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
  const ai = zh ? '人工智能' : 'AI'
  const product = zh ? '产品设计' : 'Product'
  const travel = zh ? '旅行随笔' : 'Travel'
  const cards: Feature[] = featuredSeries(lang).map((series) => {
    const pricing = series.url.includes('/llm-pricing-math/')
    const principles = series.url.includes('/llm-first-principles/')
    return {
      ...series,
      group: ai,
      count:
        series.count +
        (zh ? ' 篇文章' : series.count === 1 ? ' article' : ' articles'),
      title:
        principles && zh
          ? '用第一性原理理解 LLM'
          : typeof series.title === 'string'
            ? series.title.replace(/^[^\p{L}\p{N}]+/u, '')
            : series.title,
      tone: pricing ? 'green' : 'ink',
      description: pricing
        ? zh
          ? '从一次推理开始，算清每个 Token 背后的时间和成本。'
          : 'Follow one inference to see where the time and money go.'
        : principles
          ? zh
            ? '从预测下一个词开始，理解大模型如何学习、推理与生成。'
            : 'Start with the next token and explore how language models learn and reason.'
          : (series.title?.toString() ?? ''),
    }
  })
  cards.push(
    {
      group: product,
      pic: '/home/product.webp',
      url: base + '/user/the-7-question',
      title: zh ? '产品七问' : 'Seven product questions',
      description: zh
        ? '做一款产品之前，先问自己七个关于用户、价值和团队的问题。'
        : 'Seven questions about people, value and the team behind a product.',
      tone: 'paper',
    },
    {
      group: travel,
      count: photos.length + (zh ? ' 张照片' : ' photos'),
      pic: albumCover.src,
      url: base + '/japan-gallery',
      title: zh ? '旅行画册：日本' : 'Japan in photographs',
      description: zh
        ? '从大阪的街头到奈良的鹿，收集旅途中的片刻日常。'
        : 'Everyday moments from Osaka’s streets to the deer of Nara.',
      tone: 'blue',
    },
    {
      group: travel,
      pic: '/japan-journey/Senbon-Torii.jpg',
      url: base + '/japan-journey',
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
                  <small>
                    {p.slugs[0] === 'ai-era'
                      ? ai
                      : p.slugs[0] === 'japan-journey'
                        ? travel
                        : product}
                  </small>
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
            <Link href={base + '/japan-gallery'}>
              <h3>{zh ? '镜头里的日本' : 'Japan in pictures'}</h3>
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
