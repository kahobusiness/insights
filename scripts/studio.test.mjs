import assert from 'node:assert/strict'
import {
  mkdir,
  mkdtemp,
  readFile,
  readdir,
  rm,
  symlink,
  writeFile,
} from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { Readable } from 'node:stream'
import test from 'node:test'
import sharp from 'sharp'
import studio from '../fumadocs-studio.config.mjs'
import server, { uploadImage } from './studio.server.mjs'

const origin = 'http://localhost:5180'
const article = 'zh/ai-era/post.mdx'
const image = await sharp({
  create: { width: 12, height: 8, channels: 3, background: '#098979' },
})
  .png()
  .toBuffer()

async function fixture(t) {
  const root = await mkdtemp(join(tmpdir(), 'insights-studio-'))
  t.after(() => rm(root, { recursive: true, force: true }))
  await mkdir(join(root, 'public'))
  for (const lang of ['zh', 'en']) {
    const dir = join(root, 'content', lang, 'ai-era')
    await mkdir(dir, { recursive: true })
    await writeFile(join(dir, 'post.mdx'), 'Body')
  }
  return root
}

async function upload(root, headers = {}, data = image) {
  const req = Readable.from([data])
  req.method = 'POST'
  req.headers = {
    host: 'localhost:5180',
    origin,
    'x-article': article,
    'content-length': String(data.length),
    ...headers,
  }
  const res = {
    writeHead(status) {
      this.status = status
    },
    end(body) {
      this.body = body
    },
  }
  await uploadImage(req, res, root)
  return res
}

test('Studio uses the blog for public images and renders TeX', () => {
  assert.equal(studio.syntax.math, true)
  assert.equal(
    studio.media.resolve('/post/photo.jpg'),
    'http://localhost:3000/post/photo.jpg',
  )
  const remote = 'https://example.org/image.png'
  assert.equal(studio.media.resolve(remote), remote)
  assert.equal(
    server.authenticate({
      request: { headers: { origin: remote, host: 'localhost:5180' } },
    }),
    null,
  )
})

test('translations reuse a public image, and different bytes get a new URL', async (t) => {
  const root = await fixture(t)
  const zh = await upload(root)
  assert.equal(zh.status, 201)
  const { src } = JSON.parse(zh.body)
  assert.match(src, /^\/post\/image-[a-f0-9]+\.png$/)
  assert.deepEqual(await readFile(join(root, 'public', src)), image)
  const en = await upload(root, { 'x-article': 'en/ai-era/post.mdx' })
  assert.equal(en.body, zh.body)
  const jpeg = await sharp(image).jpeg().toBuffer()
  const other = await upload(root, {}, jpeg)
  assert.match(JSON.parse(other.body).src, /\.jpg$/)
  assert.equal((await readdir(join(root, 'public/post'))).length, 2)
})

test('uploads reject foreign origins, bad paths, large files and non-images', async (t) => {
  const root = await fixture(t)
  assert.equal(
    (await upload(root, { origin: 'https://example.org' })).status,
    403,
  )
  for (const path of [
    'zh/../en/ai-era/post.mdx',
    'zh/missing.mdx',
    'zh/meta.json',
  ]) {
    assert.equal((await upload(root, { 'x-article': path })).status, 400)
  }
  assert.equal(
    (await upload(root, { 'content-length': '10485761' })).status,
    413,
  )
  assert.equal(
    (await upload(root, {}, Buffer.from('not an image'))).status,
    415,
  )
  assert.deepEqual(await readdir(join(root, 'public')), [])
  await symlink(join(root, 'content'), join(root, 'public/post'), 'dir')
  assert.equal((await upload(root)).status, 400)
})
