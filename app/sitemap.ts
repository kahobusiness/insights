import {
  source,
  origin,
  visible,
  alternates,
  modifiedDate,
} from '../lib/source'
import type { MetadataRoute } from 'next'
export default function sitemap(): MetadataRoute.Sitemap {
  return source
    .getPages()
    .filter(visible)
    .map((p) => ({
      url: origin + p.url,
      lastModified: modifiedDate(p) ?? p.data.firstPublishedAt,
      alternates: { languages: alternates(p) },
    }))
}
