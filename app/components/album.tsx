'use client'
import { useState, type CSSProperties } from 'react'
import { Lightbox, ImageZoom } from 'fumadocs-ui/components/image-zoom'
import { Grid2x2, Image as Photo } from 'lucide-react'
import { useI18n } from 'fumadocs-ui/contexts/i18n'
import type { AlbumRow } from '../../lib/gallery'

type Picture = { src: string; width: number; height: number; alt: string }
type AlbumProps = {
  photos: Picture[]
  gear: string
  rows: AlbumRow[]
}

const ratio = ({ width, height }: Picture) => width / height
const sizes = {
  wide: '(max-width: 960px) 94vw, 960px',
  large: '(max-width: 760px) 92vw, (max-width: 1600px) 55vw, 800px',
  half: '(max-width: 1440px) 46vw, 600px',
  small: '(max-width: 760px) 46vw, (max-width: 1440px) 30vw, 400px',
}

export function Album({ photos, gear, rows }: AlbumProps) {
  const zh = useI18n().locale === 'zh'
  const [wide, setWide] = useState(false)
  const firstRow = photos.slice(0, 3)

  function picture(photo: Picture, size: 'large' | 'half' | 'small') {
    const { src, width, height, alt } = photo
    return (
      <div
        className="album-photo"
        key={src}
        style={{ '--ratio': ratio(photo) } as CSSProperties}
      >
        <ImageZoom
          src={src}
          width={width}
          height={height}
          alt={alt}
          caption={alt}
          loading={firstRow.includes(photo) ? 'eager' : 'lazy'}
          sizes={sizes[wide ? 'wide' : size]}
        />
      </div>
    )
  }

  let offset = 0
  return (
    <>
      <div className="modes">
        <div>
          {photos.length} {zh ? '张照片' : 'photos'}
          <span className="album-gear">{gear}</span>
        </div>
        <button
          aria-label={zh ? '网格' : 'Grid'}
          aria-pressed={!wide}
          onClick={() => setWide(false)}
        >
          <Grid2x2 size={18} />
        </button>
        <button
          aria-label={zh ? '大图' : 'Large'}
          aria-pressed={wide}
          onClick={() => setWide(true)}
        >
          <Photo size={18} />
        </button>
      </div>
      <Lightbox>
        <div className={wide ? 'wall wide' : 'wall mosaic'}>
          {rows.map((row) => {
            const start = offset
            offset += typeof row === 'number' ? row : 3
            const group = photos.slice(start, offset)
            if (typeof row === 'number') {
              return (
                <div className="photo-row" key={start}>
                  {group.map((photo) =>
                    picture(photo, row === 2 ? 'half' : 'small'),
                  )}
                </div>
              )
            }

            // At a shared width the two heights add. Use the resulting
            // aspect ratio to size the stack alongside the larger photo.
            const main = row === 'left' ? group[0]! : group[2]!
            const pair = row === 'left' ? group.slice(1) : group.slice(0, 2)
            const stackRatio =
              1 / pair.reduce((height, photo) => height + 1 / ratio(photo), 0)
            return (
              <div className="photo-row featured" key={start}>
                {row === 'left' && picture(main, 'large')}
                <div className="photo-stack" style={{ flexGrow: stackRatio }}>
                  {pair.map((photo) => picture(photo, 'small'))}
                </div>
                {row === 'right' && picture(main, 'large')}
              </div>
            )
          })}
        </div>
      </Lightbox>
    </>
  )
}
