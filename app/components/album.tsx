'use client'
import { useState } from 'react'
import { Lightbox, ImageZoom } from 'fumadocs-ui/components/image-zoom'
import { Grid2x2, Image as Photo } from 'lucide-react'
import { photos } from '../../lib/japan'
import { useI18n } from 'fumadocs-ui/contexts/i18n'

export function Album() {
  const zh = useI18n().locale === 'zh'
  const [wide, setWide] = useState(false)
  return (
    <>
      <div className="modes">
        {photos.length} {zh ? '张照片' : 'photos'}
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
        <div className={wide ? 'wall wide' : 'wall'}>
          {photos.map(({ image: img, zh: chinese, en }, n) => {
            const alt = zh ? chinese : en
            return (
              <ImageZoom
                key={img.src}
                src={img.src}
                width={img.width}
                height={img.height}
                alt={alt}
                caption={alt}
                loading={n === 0 ? 'eager' : 'lazy'}
                sizes={
                  wide
                    ? '(max-width: 960px) 94vw, 960px'
                    : n % 10 === 0
                      ? '(max-width: 720px) 94vw, 760px'
                      : '(max-width: 720px) 46vw, 385px'
                }
              />
            )
          })}
        </div>
      </Lightbox>
    </>
  )
}
