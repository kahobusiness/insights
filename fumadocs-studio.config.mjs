import { defineConfig } from '@fumadocs-editor/studio'
import { contentUrl } from './lib/content-path.mjs'

const blog = 'http://localhost:3000'

export default defineConfig({
  root: 'content',
  host: 'localhost',
  port: 5180,
  server: './scripts/studio.server.mjs',
  styles: ['./scripts/studio.css'],
  // Insights exports its metadata as MDX, so don't offer a second YAML header.
  syntax: { math: true, frontmatter: false },
  media: {
    // Next serves new public files immediately, even during a paste.
    resolve(src) {
      return /^\/(?!\/)/.test(src) ? blog + src : src
    },
    async upload(file) {
      const response = await fetch('/__insights_image', {
        method: 'POST',
        headers: { 'X-Article': document.title },
        body: file,
      })
      if (!response.ok) throw new Error(await response.text())
      return (await response.json()).src
    },
    onError(error) {
      window.alert(`图片上传失败。\n${error.message}`)
    },
  },
})

// Studio 0.3 sets the title to the active path even for the first page,
// where the URL fragment can still be empty.
if (typeof document !== 'undefined') {
  const preview = document.createElement('a')
  preview.className = 'studio-preview'
  preview.target = '_blank'
  preview.rel = 'noopener'
  preview.textContent = '预览文章 ↗'
  function updatePreview() {
    const file = document.title
    preview.hidden = !/^(?:zh|en)\/[a-z0-9/-]+\.mdx$/.test(file)
    if (!preview.hidden) preview.href = blog + contentUrl(file)
  }
  new MutationObserver(updatePreview).observe(document.querySelector('title'), {
    childList: true,
  })
  updatePreview()
  document.body.append(preview)
}
