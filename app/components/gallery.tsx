import Image from 'next/image'
import Link from 'next/link'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import en from '../../content/en/albums/meta.json'
import zh from '../../content/zh/albums/meta.json'
import { albums, photoCount } from '../../lib/gallery'
import { japanJourney, source, type Entry } from '../../lib/source'
import { Album } from './album'

function collection(locale: string) {
  const { pages } = locale === 'zh' ? zh : en
  return pages.map((slug) => {
    const page = source.getPage(['gallery', slug], locale)
    const album = albums[slug]
    if (!page || !album) throw new Error(`Missing album: ${locale}/${slug}`)
    return { slug, page, album }
  })
}

function photoUrl(slug: string, file: string) {
  return `/gallery/${slug}/${file}.webp`
}

export function Gallery({ page }: { page: Entry }) {
  const lang = page.locale!
  const chinese = lang === 'zh'
  const items = collection(lang)
  const firstJapan = items.findIndex(({ slug }) =>
    slug.startsWith('a-tour-to-japan-'),
  )
  return (
    <>
      <div className="albumhead">
        <div>
          <h1>{page.data.heading}</h1>
          <p>
            {chinese
              ? `${items.length} 本画册 · ${photoCount} 张照片`
              : `${items.length} albums · ${photoCount} photos`}
          </p>
        </div>
      </div>
      <div className="album-grid">
        {items.map(({ slug, album, page: entry }, i) => {
          const cover = album.photos.find(([file]) => file === album.cover)
          if (!cover) throw new Error(`Missing cover: ${slug}`)
          const [file, width, height, cn, english] = cover
          return (
            <Link
              key={slug}
              id={i === firstJapan ? 'japan' : undefined}
              href={entry.url}
              prefetch={false}
            >
              <div className="album-cover">
                <Image
                  src={photoUrl(slug, file)}
                  width={width}
                  height={height}
                  alt={chinese ? cn : english}
                  sizes="(max-width: 600px) 90vw, (max-width: 1000px) 43vw, (max-width: 1600px) 28vw, 390px"
                  loading={i < 3 ? 'eager' : 'lazy'}
                />
              </div>
              <div className="album-label">
                <h2>{entry.data.title}</h2>
                <small>
                  {album.photos.length} {chinese ? '张' : 'photos'}
                </small>
              </div>
            </Link>
          )
        })}
      </div>
    </>
  )
}

export function AlbumPage({ page }: { page: Entry }) {
  const lang = page.locale!
  const chinese = lang === 'zh'
  const items = collection(lang)
  const index = items.findIndex(({ slug }) => slug === page.slugs[1])
  const current = items[index]
  if (!current) throw new Error(`Unknown album: ${page.url}`)
  const japan = current.slug.startsWith('a-tour-to-japan-')
  const previous = items[index - 1]?.page
  const next = items[index + 1]?.page
  const photos = current.album.photos.map(
    ([file, width, height, cn, english]) => ({
      src: photoUrl(current.slug, file),
      width,
      height,
      alt: chinese ? cn : english,
    }),
  )
  return (
    <>
      <div className="albumhead">
        <div>
          <Link className="album-back" href={`/${lang}/gallery`}>
            <ArrowLeft size={15} /> {chinese ? '全部画册' : 'All albums'}
          </Link>
          <h1>{page.data.heading}</h1>
          <p>{page.data.description}</p>
        </div>
        {japan && (
          <Link className="pill" href={japanJourney(lang).url}>
            {chinese ? '阅读游记' : 'Travel journal'} →
          </Link>
        )}
      </div>
      <Album
        photos={photos}
        gear={current.album.gear}
        rows={current.album.rows}
      />
      <nav
        className="album-nav"
        aria-label={chinese ? '切换画册' : 'Browse albums'}
      >
        {previous && (
          <Link rel="prev" href={previous.url}>
            <ArrowLeft size={16} /> {previous.data.title}
          </Link>
        )}
        {next && (
          <Link rel="next" href={next.url}>
            {next.data.title} <ArrowRight size={16} />
          </Link>
        )}
      </nav>
    </>
  )
}
