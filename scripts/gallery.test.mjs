import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import test from 'node:test'
import sharp from 'sharp'
import { albums } from '../lib/gallery.ts'

test('gallery navigation lists all local albums and photos in order', async () => {
  const { pages } = JSON.parse(
    readFileSync('content/en/gallery/meta.json', 'utf8'),
  )
  assert.deepEqual([...pages].sort(), Object.keys(albums).sort())
  for (const [slug, { photos, cover, rows }] of Object.entries(albums)) {
    const cells = rows.reduce(
      (sum, row) => sum + (typeof row === 'number' ? row : 3),
      0,
    )
    assert.equal(cells, photos.length, slug + ' layout must fit every photo')
    const dir = 'public/gallery/' + slug
    const names = photos.map(([file]) => file + '.webp')
    assert.deepEqual(
      names,
      readdirSync(dir)
        .filter((f) => f.endsWith('.webp'))
        .sort(),
      slug,
    )
    assert.ok(names.includes(cover + '.webp'), slug + ' missing cover')
    for (const [file, width, height, zh, en] of photos) {
      const path = dir + '/' + file + '.webp'
      const image = await sharp(path).metadata()
      assert.equal(image.format, 'webp', path)
      assert.deepEqual([image.width, image.height], [width, height], path)
      assert.match(zh, /\p{Script=Han}/u, path)
      assert.match(en, /[a-z]/i, path)
    }
  }
})
