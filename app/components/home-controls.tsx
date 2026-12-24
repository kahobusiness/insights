'use client'

import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'

export type Feature = {
  url: string
  pic: string
  landscapeCrop?: Pick<
    CSSProperties,
    'objectPosition' | 'scale' | 'transformOrigin'
  >
  title: ReactNode
  group: string
  description: string
  count?: string
  tone: string
}

const tileSizes =
  '(max-width: 680px) 79vw, (max-width: 980px) 42vw, (max-width: 1600px) 25vw, 390px'
// A 16:9 photo fills the square by height, so request its full width before cropping.
const landscapeSizes =
  '(max-width: 680px) min(140vw, 630px), (max-width: 980px) 76vw, (max-width: 1120px) 51vw, (max-width: 1600px) 44vw, 690px'

export function FeatureRail({ items, zh }: { items: Feature[]; zh: boolean }) {
  const [group, setGroup] = useState('')
  const shown = group ? items.filter((item) => item.group === group) : items
  const rail = useRef<HTMLDivElement>(null)
  const [atStart, setAtStart] = useState(true)
  const [atEnd, setAtEnd] = useState(false)

  useEffect(() => {
    const el = rail.current!
    function update() {
      setAtStart(el.scrollLeft <= 1)
      setAtEnd(el.scrollWidth - el.clientWidth - el.scrollLeft <= 1)
    }
    const observer = new ResizeObserver(update)
    observer.observe(el)
    el.addEventListener('scroll', update)
    update()
    return () => {
      observer.disconnect()
      el.removeEventListener('scroll', update)
    }
  }, [group])

  function move(direction: -1 | 1) {
    const el = rail.current!
    const max = el.scrollWidth - el.clientWidth
    // The last card may only need a partial step to come fully into view.
    const stops = Array.from(
      el.querySelectorAll<HTMLElement>('.feature-tile'),
      (tile) => Math.min(tile.offsetLeft, max),
    )
    const left =
      direction > 0
        ? stops.find((x) => x > el.scrollLeft + 1)
        : stops.findLast((x) => x < el.scrollLeft - 1)
    if (left === undefined) return
    el.scrollTo({
      left,
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches
        ? 'instant'
        : 'smooth',
    })
  }

  return (
    <section
      aria-label={zh ? '精选内容' : 'Highlights'}
      id={zh ? '-系列入口' : '-series-entrances'}
    >
      <div className="rail-toolbar">
        <div className="home-filters">
          {['', ...new Set(items.map((item) => item.group))].map((name) => (
            <button
              key={name}
              aria-pressed={name === group}
              onClick={() => setGroup(name)}
            >
              {name || (zh ? '全部' : 'All')}
            </button>
          ))}
        </div>
        <div className="rail-controls">
          <button
            disabled={atStart}
            aria-label={zh ? '上一张' : 'Previous card'}
            onClick={() => move(-1)}
          >
            <ChevronLeft size={18} />
          </button>
          <button
            disabled={atEnd}
            aria-label={zh ? '下一张' : 'Next card'}
            onClick={() => move(1)}
          >
            <ChevronRight size={18} />
          </button>
        </div>
      </div>
      <div className="home-rail" key={group} ref={rail}>
        {shown.map((item, index) => (
          <Link
            key={item.url}
            href={item.url}
            prefetch={false}
            className={'feature-tile ' + item.tone}
          >
            <div className="tile-image">
              <Image
                alt=""
                src={item.pic}
                width={item.landscapeCrop ? 1600 : 900}
                height={900}
                style={item.landscapeCrop}
                loading={index === 0 ? 'eager' : 'lazy'}
                sizes={item.landscapeCrop ? landscapeSizes : tileSizes}
              />
            </div>
            <div className="tile-body">
              <small>
                {item.group}
                {item.count && <> · {item.count}</>}
              </small>
              <h2>{item.title}</h2>
              <p>{item.description}</p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  )
}

const pageSize = 10

export function ArticleArchive({
  articles,
  zh,
}: {
  articles: { url: string; title: string; date: string }[]
  zh: boolean
}) {
  const [page, setPage] = useState(1)
  const archive = useRef<HTMLDivElement>(null)
  const total = Math.ceil(articles.length / pageSize)
  if (!total) return null

  function goTo(next: number) {
    if (next === page) return
    setPage(next)
    archive.current?.focus({ preventScroll: true })
    archive.current?.scrollIntoView({ block: 'start' })
  }

  const start = (page - 1) * pageSize
  const first = Math.max(1, Math.min(page - 1, total - 2))
  return (
    <div className="archive" ref={archive} tabIndex={-1}>
      <span className="sr-only" aria-live="polite">
        {zh ? `第 ${page} 页，共 ${total} 页` : `Page ${page} of ${total}`}
      </span>
      {articles.slice(start, start + pageSize).map(({ url, title, date }) => (
        <Link prefetch={false} key={url} href={url}>
          <span>{title}</span>
          <time dateTime={date}>{date}</time>
        </Link>
      ))}
      {total > 1 && (
        <nav aria-label={zh ? '文章分页' : 'Article pages'}>
          <button
            disabled={page === 1}
            aria-label={zh ? '上一页' : 'Previous page'}
            onClick={() => goTo(page - 1)}
          >
            <ChevronLeft size={18} />
          </button>
          {Array.from({ length: Math.min(total, 3) }, (_, i) => first + i).map((n) => (
            <button
              key={n}
              aria-label={zh ? `第 ${n} 页` : `Page ${n}`}
              aria-current={page === n ? 'page' : undefined}
              onClick={() => goTo(n)}
            >
              {n}
            </button>
          ))}
          <button
            disabled={page === total}
            aria-label={zh ? '下一页' : 'Next page'}
            onClick={() => goTo(page + 1)}
          >
            <ChevronRight size={18} />
          </button>
        </nav>
      )}
    </div>
  )
}
