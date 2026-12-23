import { source, origin, visible, alternates } from '../lib/source'
import type { MetadataRoute } from 'next'
export default function sitemap(): MetadataRoute.Sitemap {
  return source
    .getPages()
    .filter(visible)
    .map((p) => ({
      url: origin + p.url,
      lastModified: p.data.publishedAt,
      alternates: { languages: alternates(p) },
    }))
}
