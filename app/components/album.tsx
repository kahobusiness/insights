'use client'
import { useState } from 'react'
import { Lightbox, ImageZoom } from 'fumadocs-ui/components/image-zoom'
import { Grid2x2, Image as Photo } from 'lucide-react'
import type { StaticImageData } from 'next/image'
import { useI18n } from 'fumadocs-ui/contexts/i18n'
const labels = [
  '旅行初见',
  '合影留念',
  '旅伴合影',
  '街边酒吧',
  '街头侧影',
  '骑车过街',
  '道顿堀',
  '街机游戏',
  '和服情侣',
  'JR 站台',
  '夜晚的喷泉',
  '公园长椅',
  '和室客厅',
  '鲜鱼市场',
  '奈良的小鹿',
  '忍者装扮',
  '参拜',
  '准备出发',
  '拉面',
  '千本鸟居',
  '柴犬',
  '春日和服',
  '夜晚街道',
  '大阪城天守阁',
  '环球影城入口',
  '排队等候',
  '祈愿绘马',
  '抹茶甜品',
  '日式拉面',
  '炭火烧烤',
]
export function Album({ images }: { images: StaticImageData[] }) {
  const zh = useI18n().locale === 'zh'
  const [wide, setWide] = useState(false)
  const order = [9, 8, 18, 6, 19, 14]
  return (
    <>
      <div className="modes">
        {images.length} {zh ? '张照片' : 'photos'}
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
          {[
            ...order,
            ...images.map((_, i) => i).filter((i) => !order.includes(i)),
          ].map((i, n) => {
            const img = images[i]!,
              alt =
                (zh
                  ? labels[i]
                  : img.src
                      .split('/')
                      .pop()
                      ?.split('.')[0]
                      ?.replaceAll('-', ' ')) || 'Japan'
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
