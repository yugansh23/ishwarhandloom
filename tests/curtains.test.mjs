import assert from 'node:assert/strict'
import { readFileSync, statSync } from 'node:fs'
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
