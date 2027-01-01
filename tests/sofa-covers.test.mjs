import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import test from 'node:test'
import { products } from '../public/sofa-assets/designs.js'

const read = (file) => readFileSync(new URL('../' + file, import.meta.url), 'utf8')
const keys = ['3', '311', '32', '322', '3211', 'corner']

test('Sofa category links lead to the catalogue, with relevant ranges for room ideas', () => {
  const home = read('index.html')
  assert.match(home, /class="tile" href="\/sofa-covers\.html"/)
  for (const range of ['regular', 'premium']) {
    assert.equal(home.split('href="/sofa-covers.html#range/' + range + '"').length - 1, 2)
  }
  assert.ok(read('public/bulk.html').includes('href="/sofa-covers.html"'))
  const page = read('public/sofa-covers.html')
  assert.match(page, /tel:\+919013282866/)
  assert.match(page, /https:\/\/wa.me\/919013282866\?text=/)
  assert.match(page, /destination_place_id=/)
  assert.doesNotMatch(
    page + read('public/sofa-assets/catalogue.js') + JSON.stringify(products),
    /₹|\.zip\b|\.photoslibrary|\/Users\/|private preview|sofa-inventory|unitCost|purchasePrice/i,
  )
})

test('Every colour has one fabric photo, three details and six complete layout sets', () => {
  assert.equal(new Set(products.map((p) => p.name)).size, 34)
  assert.equal(new Set(products.map((p) => p.id)).size, products.length)
  assert.equal(new Set(products.map((p) => p.name + '/' + p.colour)).size, 70)
  const files = new Set()
  let slides = 0
  for (const p of products) {
    assert.match(p.id, /^[a-z0-9-]+$/)
    assert.ok(['Regular', 'Premium', 'Rajasthani Prints'].includes(p.range))
    assert.deepEqual(p.panelInches, [22, 27])
    assert.equal(p.details.length, 3)
    assert.equal(p.before.length, keys.length)
    files.add('shop/' + p.id + '.webp')
    files.add('panels/' + p.id + '.webp')
    if (p.antiSkid) {
      assert.equal(p.range, 'Premium')
      assert.equal(p.backingConfirmed, true)
      assert.equal(p.backingPhoto, '/sofa-assets/shop/' + p.id.split('-')[0] + '-back.webp')
      files.add(p.backingPhoto.slice('/sofa-assets/'.length))
    }
    for (const [i, k] of keys.entries()) {
      for (const kind of ['rooms', 'cards', 'styling']) files.add(kind + '/' + p.id + '-' + k + '.webp')
      files.add('before/' + p.before[i] + '.webp')
      slides += p.antiSkid ? 6 : 5
    }
  }
  assert.equal(slides, 2136)
  const base = new URL('../public/sofa-assets/', import.meta.url)
  const webps = readdirSync(base, { recursive: true })
    .filter((f) => f.endsWith('.webp'))
    .map((f) => f.replaceAll('\\', '/'))
  assert.deepEqual(new Set(webps), files)
  for (const name of files) {
    const data = readFileSync(new URL(name, base))
    assert.equal(data.toString('ascii', 8, 12), 'WEBP', name)
    assert.equal(data.readUInt32LE(4) + 8, data.length, name)
    for (let i = 12; i < data.length; ) {
      const type = data.toString('ascii', i, i + 4)
      assert.ok(!['EXIF', 'XMP '].includes(type), 'Private metadata in ' + name)
      const n = data.readUInt32LE(i + 4)
      i += 8 + n + (n % 2)
    }
  }
})
