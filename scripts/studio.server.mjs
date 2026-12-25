import { defineServerConfig } from '@fumadocs-editor/studio'
import { hash } from 'node:crypto'
import { existsSync } from 'node:fs'
import { mkdir, realpath, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { buffer } from 'node:stream/consumers'
import sharp from 'sharp'

const local = ({ headers }) =>
  headers.host === 'localhost:5180' &&
  headers.origin === 'http://localhost:5180'
const maxBytes = 10 * 1024 * 1024

export async function uploadImage(req, res, root = process.cwd()) {
  function reject(status, message) {
    res.writeHead(status, { 'Content-Type': 'text/plain; charset=utf-8' })
    res.end(message)
  }
  if (req.method !== 'POST' || !local(req)) return reject(403, '仅限本地编辑器')
  const article = req.headers['x-article']
  const match = article?.match(
    /^(?:zh|en)\/(?:[a-z0-9-]+\/)*([a-z0-9-]+)\.mdx$/,
  )
  if (!match || !existsSync(join(root, 'content', article)))
    return reject(400, '请先打开一篇文章')

  // Browser File uploads carry a Content-Length. Bound it before buffering.
  const length = Number(req.headers['content-length'])
  if (!(length > 0 && length <= maxBytes))
    return reject(413, '图片大小须在 10 MiB 以内')
  const data = await buffer(req)
  const meta = await sharp(data)
    .metadata()
    .catch(() => null)
  const format = meta?.compression === 'av1' ? 'avif' : meta?.format
  if (!['jpeg', 'png', 'webp', 'gif', 'avif'].includes(format))
    return reject(415, '请使用 PNG、JPEG、WebP、GIF 或 AVIF 图片')

  // Both translations share a folder. Re-pasting identical bytes reuses the URL.
  const dir = join(await realpath(join(root, 'public')), match[1])
  await mkdir(dir, { recursive: true })
  if ((await realpath(dir)) !== dir)
    return reject(400, '图片目录不能是符号链接')
  const name = `image-${hash('sha256', data).slice(0, 16)}.${format === 'jpeg' ? 'jpg' : format}`
  try {
    await writeFile(join(dir, name), data, { flag: 'wx' })
  } catch (error) {
    if (error.code !== 'EEXIST') throw error
  }
  res.writeHead(201, { 'Content-Type': 'application/json' })
  res.end(JSON.stringify({ src: `/${match[1]}/${name}` }))
}

export default defineServerConfig({
  authenticate: ({ request }) => (local(request) ? { write: true } : null),
  vite: {
    server: {
      strictPort: true,
      cors: false,
    },
    plugins: [
      {
        name: 'insights-images',
        configureServer(server) {
          server.middlewares.use('/__insights_image', (req, res, next) => {
            uploadImage(req, res).catch(next)
          })
        },
      },
    ],
  },
})
