import assert from 'node:assert/strict'
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { test } from 'node:test'

const root = new URL('../public/', import.meta.url)
const read = path => readFileSync(new URL(path, root), 'utf8')
const load = (file, name) => {
  const source = read('curtain-assets/' + file + '.js').trim()
  const prefix = 'const ' + name + ' = '
  assert.ok(source.startsWith(prefix) && source.endsWith(';'))
  return JSON.parse(source.slice(prefix.length, -1))
}
const designs = load('designs', 'list')
const rooms = load('combinations', 'ideas')
const colours = new Map()

function checkImage(path) {
  assert.match(path, /^\/curtain-assets\/[a-z0-9-]+\/[a-z0-9-]+\.(webp|png)$/)
  assert.ok(statSync(new URL(path.slice(1), root)).size > 0, path)
}

for (const design of designs) {
  design.colours.forEach((colour, index) => {
    const key = design.id + '/' + colour.toLowerCase().replace(/ +/g, '-')
    assert.ok(!colours.has(key), 'Duplicate colour link ' + key)
    colours.set(key, { design, colour, assets: design.assets[index] })
  })
}

test('Each colour has one range and the correct blackout label', () => {
  assert.equal(new Set(designs.map(d => d.id)).size, 28)
  assert.equal(colours.size, 67)
  const counts = { Regular: 0, Premium: 0 }
  let blackout = 0
  for (const d of designs) {
    counts[d.range] += d.colours.length
    assert.equal(d.assets.length, d.colours.length, d.id)
    assert.equal(d.title.includes('100% Blackout'), Boolean(d.blackout100), d.id)
    if (d.blackout100) {
      assert.equal(d.range, 'Premium')
      blackout += d.colours.length
    }
  }
  assert.deepEqual(counts, { Regular: 35, Premium: 32 })
  assert.equal(blackout, 9)
})

test('Grid, gallery, zoom and real fabric sources belong to the selected colour', () => {
  for (const [key, { design, assets }] of colours) {
    for (const role of ['card', 'swatch', 'room', 'heading', 'fabric', 'style']) {
      assert.ok(assets[role], key + ' missing ' + role)
    }
    if (design.range === 'Premium') assert.ok(assets.shop, key)
    for (const role of ['room', 'heading', 'fabric', 'style', 'card', 'swatch', 'zoom', 'shop', 'panel']) {
      const path = assets[role]
      if (!path) continue
      checkImage(path)
      assert.ok(path.startsWith('/curtain-assets/' + key + '-' + role + '.'), path)
    }
  }
})

test('Every combination shows two distinct, individually available curtains', () => {
  assert.equal(rooms.length, 9)
  assert.equal(new Set(rooms.map(r => r.id)).size, rooms.length)
  for (const room of rooms) {
    assert.notEqual(room.a.id, room.b.id)
    for (const piece of [room.a, room.b]) {
      const match = colours.get(piece.id)
      assert.ok(match, piece.id)
      assert.equal(match.colour, piece.c)
      assert.equal(match.design.name, piece.name)
      checkImage(match.assets[piece.pic])
    }
    for (const suffix of ['-sm', '']) {
      checkImage('/curtain-assets/rooms/' + room.id + suffix + '.webp')
    }
  }
})

test('Room links use both catalogue ranges and bulk copy has no six-piece threshold', () => {
  const home = read('../index.html')
  const bulk = read('bulk.html')
  for (const range of ['regular', 'premium']) {
    const link = 'href="/curtains.html#range/' + range + '"'
    assert.equal(home.split(link).length - 1, 3)
  }
  for (const page of [home, bulk]) {
    assert.match(page, /href="\/curtains\.html"/)
    assert.match(page, /Bulk orders/i)
    assert.doesNotMatch(page, /\b(?:six|6)\+? (?:pieces|pcs)\b/i)
  }
})

test('Phone, directions and WhatsApp links remain usable without JavaScript', () => {
  for (const path of ['curtains.html', 'curtain-combinations.html']) {
    const bar = read(path).match(/<div class="shop-contact"[^>]*>([\s\S]*?)<\/div>/)?.[1]
    assert.ok(bar, path)
    assert.match(bar, /href="tel:\+919013282866"/)
    assert.match(bar, /https:\/\/wa\.me\/919013282866\?text=/)
    assert.match(bar, /destination_place_id=ChIJ_9Sb3NkEDTkRl5KA9CC_BjQ/)
  }
  for (const path of ['../index.html', 'bulk.html', 'curtains.html', 'curtain-combinations.html',
    'curtain-assets/catalogue.js', 'curtain-assets/pairs.js']) {
    const destinations = [...read(path).matchAll(/(?:wa\.me\/|tel:\+?)(\d+)/g)]
    assert.ok(destinations.length, path)
    for (const [, number] of destinations) assert.equal(number, '919013282866', path)
  }
})

test('Blackout is restricted to the four confirmed designs', () => {
  const confirmed = ['buti', 'fine-fleck', 'soft-lustre', 'trailing-buds']
  assert.deepEqual(designs.filter(d => d.blackout100).map(d => d.id).sort(), confirmed)
  for (const d of designs) {
    assert.equal(/blackout/i.test(d.title), confirmed.includes(d.id), d.id)
  }
})

test('Room views have enough source pixels and mobile previews stay small', () => {
  for (const [id, { assets }] of colours) {
    const image = readFileSync(new URL(assets.room.slice(1), root))
    assert.equal(image.toString('ascii', 12, 16), 'VP8 ', id)
    assert.equal(image.readUInt16LE(26) & 0x3fff, assets.width, id)
    assert.ok(assets.width >= 1080, id)
    if (assets.zoom) {
      const zoom = readFileSync(new URL(assets.zoom.slice(1), root))
      assert.ok(assets.zoom.endsWith('.webp'), id)
      assert.equal(zoom.readUInt16LE(26) & 0x3fff, assets.zoomWidth, id)
    }
    for (const key of ['card', 'swatch']) {
      const size = statSync(new URL(assets[key].slice(1), root)).size
      assert.ok(size <= (key === 'card' ? 150000 : 15000), id)
    }
  }
})

test('All paired scenes reserve their original aspect ratio and link to 15 colours', () => {
  assert.equal(new Set(rooms.flatMap(r => [r.a.id, r.b.id])).size, 15)
  for (const r of rooms) {
    const img = readFileSync(new URL('curtain-assets/rooms/' + r.id + '.webp', root))
    assert.equal(img.readUInt16LE(26) & 0x3fff, r.width)
    assert.equal(img.readUInt16LE(28) & 0x3fff, r.height)
  }
})

test('Shop detail views use distinct photographs for the shades shoppers need to compare', () => {
  const photos = new Set()
  for (const [id, { assets, design }] of colours) {
    if (!assets.shop) continue
    assert.ok(assets.photoWidth > 0, id)
    photos.add(assets.shop)
    if (design.id === 'fine-fleck' || id === 'willow-trail/pale-stone' || id === 'petal-chain-sheer/marigold') {
      assert.equal(assets.photoDetail, true, id)
    }
  }
  assert.equal(photos.size, 34)
  for (const [first, second] of [
    ['fine-fleck/pale-lilac', 'fine-fleck/oat'],
    ['fine-fleck/oat', 'fine-fleck/pearl-white'],
    ['willow-trail/warm-taupe', 'willow-trail/pale-stone'],
  ]) {
    const photo = id => readFileSync(new URL(colours.get(id).assets.shop.slice(1), root))
    assert.ok(!photo(first).equals(photo(second)), first + ' and ' + second)
  }
})

test('The Marigold guide has a dedicated full-length panel, separate from the shop crop', () => {
  const { assets } = colours.get('petal-chain-sheer/marigold')
  assert.notEqual(assets.panel, assets.shop)
  const panel = readFileSync(new URL(assets.panel.slice(1), root))
  assert.equal(panel.toString('ascii', 12, 16), 'VP8 ')
  const width = panel.readUInt16LE(26) & 0x3fff
  const height = panel.readUInt16LE(28) & 0x3fff
  assert.ok(width >= 308)
  assert.equal(width * 9, height * 4)
})

test('The web catalogue stays within the reviewed image budget', () => {
  const folder = new URL('curtain-assets/', root)
  const paths = readdirSync(folder, { recursive: true }).filter(path => /\.(?:webp|png|jpe?g)$/i.test(path))
  let bytes = 0
  for (const path of paths) {
    const size = statSync(new URL(path, folder)).size
    assert.ok(size <= 500000, path + ' exceeds 500 KB')
    bytes += size
  }
  assert.ok(bytes > 0 && bytes <= 75000000, 'Review image weight before exceeding 75 MB')
})

test('The home feature links to the pictured shade and the category still opens all curtains', () => {
  const home = read('../index.html')
  const key = 'silver-blossom/powder-blue'
  const { assets } = colours.get(key)
  checkImage(assets.style)
  const hero = home.match(/<ul class="car-row hero-row">\s*<li>(.*?)<\/li>/s)[1]
  assert.ok(hero.includes('src="' + assets.style + '"'))
  assert.ok(hero.includes('href="/curtains.html#' + key + '"'))
  assert.match(hero, /fetchpriority="high"/)
  assert.equal(home.match(/fetchpriority="high"/g).length, 1)
  assert.ok(home.includes('class="tile" href="/curtains.html"><span class="tile-pic"><img src="' + assets.style + '"'))
})

test('Photos stay free of preview badges, with source information in the page copy', () => {
  const catalogue = read('curtain-assets/catalogue.js')
  for (const file of ['../index.html', 'curtains.html', 'curtain-combinations.html',
    'curtain-assets/catalogue.js', 'curtain-assets/pairs.js']) {
    const source = read(file)
    assert.doesNotMatch(source, /AI (?:\w+ )?previews?|\b(?:room-note|image-label|preview-label)\b/i, file)
    if (file.endsWith('.html')) assert.match(source, /<footer\b[^>]*>[\s\S]*AI illustrations[\s\S]*<\/footer>/, file)
  }
  for (const label of ['Room view', 'Fabric detail', 'How it hangs',
    'Shop photograph', 'Illustrated size guide', 'Styling idea']) {
    assert.ok(catalogue.includes("'" + label + "'"), label)
  }
  assert.match(catalogue, /class="delivery">Pick up from the shop, or get it delivered across Delhi and NCR\.</)
})

test('Check the default listing and each colour separately from the whole collection', () => {
  function size(url) {
    return statSync(new URL(url.slice(1), root)).size
  }
  const previews = new Set(designs.map(d => d.assets[0].card))
  for (const [id, { assets }] of colours) {
    previews.add(assets.swatch)
    const files = new Set(Object.values(assets).filter(value => typeof value === 'string' && value.endsWith('.webp')))
    const total = [...files].reduce((sum, path) => sum + size(path), 0)
    assert.ok(total <= 2_000_000, id + ' exceeds 2 MB across all images')
  }
  const thumbnails = read('curtains.html').match(/\/curtain-assets\/rooms\/[^"]+-sm\.webp/g)
  assert.equal(thumbnails.length, 3)
  thumbnails.forEach(path => previews.add(path))
  const listing = [...previews].reduce((sum, path) => sum + size(path), 0)
  assert.ok(listing <= 2_000_000, 'Grid images exceed 2 MB')
  for (const [id, { assets }] of colours) {
    assert.ok(listing + size(assets.room) <= 2_500_000, id + ' exceeds the list and hero budget')
  }
})
