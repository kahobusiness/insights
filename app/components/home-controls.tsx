'use client'

import { useRef, useState, type ReactNode } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'

export type Feature = {
  url: string
  pic: string
  title: ReactNode
  group: string
  description: string
  count?: string
  tone: string
}

function enableRailWheel(rail: HTMLDivElement | null) {
  if (!rail) return

  const onWheel = (event: WheelEvent) => {
    if (
      !event.cancelable ||
      event.defaultPrevented ||
      event.ctrlKey ||
      event.metaKey ||
      event.shiftKey ||
      event.altKey ||
      event.deltaX !== 0 ||
      event.deltaY === 0
    )
      return

    const { scrollLeft, scrollWidth, clientWidth } = rail
    const max = scrollWidth - clientWidth
    // The last snap point can be less than a full card from the previous one.
    const stops = Array.from(
      rail.querySelectorAll<HTMLElement>('.feature-tile'),
      (tile) => Math.min(tile.offsetLeft, max),
    )
    const left =
      event.deltaY > 0
        ? stops.find((x) => x > scrollLeft + 1)
        : stops.findLast((x) => x < scrollLeft - 1)
    if (left === undefined) return

    event.preventDefault()
    rail.scrollTo({ left })
  }

  rail.addEventListener('wheel', onWheel, { passive: false })
  return () => rail.removeEventListener('wheel', onWheel)
}

export function FeatureRail({ items, zh }: { items: Feature[]; zh: boolean }) {
  const [group, setGroup] = useState('')
  const shown = group ? items.filter((item) => item.group === group) : items
  return (
    <section
      aria-label={zh ? '精选内容' : 'Highlights'}
      id={zh ? '-系列入口' : '-series-entrances'}
    >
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
      <div className="home-rail" key={group} ref={enableRailWheel}>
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
                width={900}
                height={900}
                loading={index === 0 ? 'eager' : 'lazy'}
                sizes="(max-width: 680px) 79vw, (max-width: 980px) 42vw, (max-width: 1600px) 25vw, 390px"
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
