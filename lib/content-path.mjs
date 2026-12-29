// Studio needs distinct keys for gallery.mdx and albums/. The website keeps
// the album pages under the gallery overview.
/** @param {string[]} slugs */
export function publicSlugs(slugs) {
  return slugs[0] === 'albums' ? ['gallery', ...slugs.slice(1)] : slugs
}

/** @param {string} file Path relative to content/, including the locale. */
export function contentUrl(file) {
  const [lang, ...slugs] = file.replace(/\.mdx$/, '').split('/')
  return '/' + [lang, ...publicSlugs(slugs)].join('/')
}
