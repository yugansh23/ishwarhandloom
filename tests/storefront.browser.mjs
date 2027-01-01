import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import { chromium, firefox, webkit } from 'playwright'
import { preview } from 'vite'

// Serve the production output. Only requests to this local server are allowed.
let server, browser, origin
before(async () => {
  // Intercepting document requests can turn Firefox refreshes into new
  // navigations. Block third-party resources at the test server instead.
  server = await preview({ preview: {
    host: '127.0.0.1', port: 0,
    headers: { 'Content-Security-Policy': "default-src 'self' 'unsafe-inline' data: blob:" }
  } })
  origin = 'http://127.0.0.1:' + server.httpServer.address().port
  const engine = { chromium, firefox, webkit }[process.env.STOREFRONT_BROWSER || 'chromium']
  browser = await engine.launch(engine === chromium ? { executablePath: process.env.CHROMIUM_PATH } : {})
})
after(async () => {
  await browser?.close()
  server?.httpServer.close()
})

async function shop(t, width = 360, height = 660) {
  const page = await browser.newPage({ viewport: { width, height }, reducedMotion: 'reduce' })
  page.setDefaultTimeout(8000)
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  page.on('response', r => {
    if (r.status() >= 400 || new URL(r.url()).origin !== origin) errors.push(r.url())
  })
  t.after(async () => {
    await page.close()
    assert.deepEqual(errors, [])
  })
  return page
}

async function checkControls(page, selector) {
  const small = await page.locator(selector).evaluateAll(els => els.filter(el => {
    const box = el.getBoundingClientRect()
    return box.width && (box.width < 44 || box.height < 44)
  }).map(el => el.id || el.textContent))
  assert.deepEqual(small, [])
}

async function waitForLayers(page, ...ids) {
  try {
    await page.waitForFunction(expected =>
      [...document.querySelectorAll('dialog[open]')].map(d => d.id).sort().join() === expected,
      ids.sort().join())
  } catch (error) {
    const actual = await page.evaluate(() => ({
      url: location.href, state: history.state, navigation: performance.getEntriesByType('navigation')[0]?.type,
      open: [...document.querySelectorAll('dialog[open]')].map(d => d.id)
    }))
    throw new Error('Expected ' + ids.join() + ', found ' + JSON.stringify(actual), { cause: error })
  }
}

async function checkCards(page, selector, count) {
  const cards = await page.locator(selector).evaluateAll(nodes => nodes.map(card => {
    const image = card.querySelector('img')
    return !!image?.alt && image.checkVisibility() && image.getBoundingClientRect().width > 0 &&
      !card.querySelector('.image-label, .room-note') && !/AI .*preview/i.test(card.textContent)
  }))
  assert.equal(cards.length, count)
  assert.ok(cards.every(Boolean), selector + ' should show the curtain without a preview badge')
}

test('Powder Blue opens the homepage, with an unobstructed category and a link to that shade', async t => {
  const page = await shop(t)
  await page.goto(origin)
  const feature = page.locator('.hero-row > li:first-child')
  const tile = page.locator('.tile[href="/curtains.html"]')
  const source = '/curtain-assets/silver-blossom/powder-blue-style.webp'
  assert.equal(await feature.locator('img').getAttribute('src'), source)
  assert.equal(await tile.locator('img').getAttribute('src'), source)
  assert.equal(await page.locator('.hero-row > li').count(), 5)
  assert.equal(await page.locator('.room-note, .image-label').count(), 0)
  assert.doesNotMatch(await page.locator('main').innerText(), /AI (?:room )?preview/i)
  assert.match(await page.locator('footer').innerText(), /AI illustrations/)
  for (const width of [320, 360, 390, 430, 599, 600, 768, 1366]) {
    await page.setViewportSize({ width, height: 768 })
    const fits = await feature.evaluate(async el => {
      const img = el.querySelector('img')
      await img.decode()
      const pic = img.getBoundingClientRect()
      const tag = el.querySelector('a').getBoundingClientRect()
      return pic.width > 0 && tag.height >= 44 && tag.left >= pic.left && tag.right <= pic.right &&
        tag.top >= pic.top && tag.bottom <= pic.bottom && tag.left >= pic.left + pic.width / 2
    })
    assert.ok(fits, 'Product tag obscures the left of the picture at ' + width)
    await tile.scrollIntoViewIfNeeded()
    await checkCards(page, '.tile[href="/curtains.html"]', 1)
    assert.equal(await tile.locator('.tile-name').innerText(), 'Curtains')
    assert.ok(await tile.locator('.tile-name').isVisible())
  }
  await feature.locator('a').click()
  await page.waitForSelector('#product #shade')
  assert.equal(page.url(), origin + '/curtains.html#silver-blossom/powder-blue')
  assert.equal(await page.locator('#shade').innerText(), 'Powder Blue')
  assert.match(await page.locator('.picture[aria-hidden=false] img').getAttribute('src'), /powder-blue-room\.webp$/)
})

test('cards have clean images, Soft Glamour agrees across filters, Back preserves the list', async t => {
  const page = await shop(t, 320)
  await page.goto(origin)
  await page.goto(origin + '/curtains.html')
  await checkCards(page, '#listing .image-link', 28)
  assert.ok(await page.locator('#listing .range-label').evaluateAll(labels =>
    labels.length > 0 && labels.every(label =>
      parseFloat(getComputedStyle(label).fontSize) >= 14 &&
      label.getBoundingClientRect().right < label.closest('article').querySelector('.fav').getBoundingClientRect().left)))
  await page.click('#style-open')
  await checkControls(page, '#looks button,#looks select')
  await page.goBack()
  await waitForLayers(page)
  assert.equal(page.url(), origin + '/curtains.html')
  await page.goForward()
  await waitForLayers(page, 'looks')
  await page.click('[data-key="glam"]')
  const cards = () => page.locator('article:visible').evaluateAll(els => els.map(el => el.id))
  const glam = await cards()
  assert.equal(glam.length, 8)
  await page.click('#style-clear')
  await page.click('#style-open')
  await page.selectOption('#look-exact', 'Soft Glamour')
  assert.deepEqual(await cards(), glam)
})

test('Back and Forward handle shop photos, nested zoom and a selected length one layer at a time', async t => {
  const page = await shop(t)
  await page.goto(origin + '/curtains.html')
  await page.click('#card-fine-fleck .image-link')
  await page.click('#product [data-length="9"]')
  const url = page.url()
  assert.match(url, /pale-lilac\/9ft$/)
  const draft = await page.locator('#wa').getAttribute('href')
  await page.click('#mobile-photo')
  await checkControls(page, '#real button')
  await page.locator('#fabric-choices button', { hasText: 'Oat' }).click()
  assert.match(await page.locator('#fabric-title').innerText(), /Oat/)
  await page.goBack()
  await waitForLayers(page)
  assert.equal(page.url(), url)
  assert.equal(await page.locator('#wa').getAttribute('href'), draft)
  await page.click('.picture[aria-hidden=false]')
  assert.ok(await page.locator('#zoom-source').isHidden())
  assert.ok(await page.locator('#zoom img').isVisible())
  await page.click('#zoom [data-mag="2"]')
  await page.click('#zoom .sample-link')
  await page.goBack()
  await waitForLayers(page, 'zoom')
  assert.equal(await page.locator('[data-mag="2"]').getAttribute('aria-pressed'), 'true')
  await page.goForward()
  await waitForLayers(page, 'real', 'zoom')
  await page.keyboard.press('Escape')
  await page.waitForFunction(() => history.state?.curtainDialogs?.length === 1)
  await page.click('#zoom .x')
  await page.waitForFunction(() => !history.state?.curtainDialogs)
  assert.equal(page.url(), url)
  await page.goBack()
  await page.waitForSelector('#listing')
})

test('Marigold uses the real detail and two top-aligned crops of the flat 4 by 9 guide', async t => {
  const page = await shop(t)
  await page.goto(origin + '/curtains.html#petal-chain-sheer/marigold')
  await page.locator('.thumb').nth(1).click()
  assert.match(await page.locator('.real-sample img').getAttribute('src'), /marigold-shop.webp$/)
  await page.locator('.thumb').nth(3).click()
  const panels = await page.locator('.panel-art').evaluateAll(els => els.map(el => {
    const style = getComputedStyle(el)
    return [style.backgroundImage, style.backgroundRepeat, style.backgroundPosition,
      style.backgroundSize, el.getBoundingClientRect().width, el.getBoundingClientRect().height]
  }))
  await page.click('.picture[aria-hidden=false]')
  const label = await page.locator('#zoom-source').boundingBox()
  const heading = await page.locator('#zoom .fit > span').boundingBox()
  assert.ok(label.y + label.height <= heading.y, 'Disclosure covers the size guide')
  assert.equal(panels.length, 2)
  assert.deepEqual(panels[0].slice(0, 4), panels[1].slice(0, 4))
  // Firefox can round the same CSS width differently at two x positions.
  assert.ok(Math.abs(panels[0][4] - panels[1][4]) < 0.01, 'Guide panels have different widths')
  assert.match(panels[0][0], /marigold-panel\.webp/)
  assert.equal(panels[0][1], 'no-repeat')
  assert.match(panels[0][2], / 0(%|px)$/)
  assert.match(panels[0][3], /^100%/)
  for (const [i, drop] of [7, 9].entries()) {
    assert.ok(Math.abs(panels[i][5] / panels[i][4] - drop / 4) < 0.01)
  }
})

test('each combination keeps its photo unobstructed and preserves the pair and length', async t => {
  const page = await shop(t)
  await page.goto(origin + '/curtain-combinations.html')
  await checkCards(page, '#cards .room-frame', 9)
  await checkControls(page, '#search, #filters button')
  assert.ok(await page.locator('.intro .eyebrow').evaluate(el => parseFloat(getComputedStyle(el).fontSize) >= 14))
  const links = await page.locator('#cards [data-open]').evaluateAll(els => els.map(el => el.hash))
  for (const [width, height] of [[1366, 768], [1280, 720], [360, 660]]) {
    await page.setViewportSize({ width, height })
    for (const hash of links) {
      await page.goto(origin + '/curtain-combinations.html?ft=9' + hash)
      await page.waitForFunction(h => document.querySelector('.big')?.src.endsWith(h + '.webp'), hash.slice(6))
      await checkCards(page, '#one .room-frame', 1)
      const photo = await page.locator('#one .big').boundingBox()
      assert.ok(photo.y >= 0 && photo.y < height, hash)
      const draft = await page.locator('#ask').getAttribute('href')
      assert.match(decodeURIComponent(draft), /9 ft/)
      for (const link of await page.locator('#one .product').all()) {
        assert.ok((await link.getAttribute('href')).endsWith('#' + await link.getAttribute('data-key') + '/9ft'))
      }
      await page.click(width === 1366 ? '.big' : 'figcaption button')
      await waitForLayers(page, 'room-view')
      assert.equal(await page.locator('#room-label').innerText(), 'Combination')
      await page.click('#actual')
      const label = await page.locator('#room-label').boundingBox()
      assert.ok(label.y >= 0 && label.y + label.height <= height)
      await checkControls(page, '#room-view button')
      await page.goBack()
      await waitForLayers(page)
      assert.equal(await page.locator('#ask').getAttribute('href'), draft)
    }
  }
})

test('bulk range inputs, existing drafts, corrections and clearing reach all enquiry links', async t => {
  const page = await shop(t)
  await page.goto(origin + '/bulk.html#order')
  await page.locator('label.chip:has(input[name=occasion])').first().click()
  const input = page.locator('#qty')
  const messages = () => page.locator('#barWa,#headWa,#bulkSend').evaluateAll(links =>
    links.map(a => new URL(a.href).searchParams.get('text')))
  for (const text of ['50-60', '50 to 60', ' 050 TO 060 ', '50 – 60', '50—60']) {
    await input.fill(text)
    assert.ok(await input.evaluate(el => el.checkValidity()))
    const drafts = await messages()
    assert.equal(drafts.length, 3)
    drafts.forEach(msg => assert.match(msg, /50-60 pieces/))
  }
  await page.evaluate(() => {
    const key = 'ih-bulk-v4'
    const saved = JSON.parse(sessionStorage.getItem(key))
    sessionStorage.setItem(key, JSON.stringify({ ...saved, q: '50–60' }))
  })
  await page.reload()
  assert.equal(await input.inputValue(), '50-60')
  for (const text of ['60-50', '0', '50 to', '5.5']) {
    await input.fill(text)
    assert.equal(await input.evaluate(el => el.checkValidity()), false)
  }
  assert.equal(await input.evaluate(el => el.validationMessage.includes('50-60')), true)
  await page.click('#clear-qty')
  assert.equal(await input.inputValue(), '')
  assert.ok((await messages()).every(msg => !msg.includes('Quantity:')))
  await input.fill('1')
  assert.ok((await messages()).every(msg => msg.includes('1 piece.')))
})

test('contact links survive missing scripts on both curtain pages', async t => {
  const page = await shop(t)
  await page.route('**/curtain-assets/*.js', r => r.fulfill({ contentType: 'text/javascript', body: '' }))
  for (const path of ['/curtains.html', '/curtain-combinations.html']) {
    await page.goto(origin + path)
    assert.ok(await page.isVisible('#catalogue-status'))
    assert.match(await page.innerText('#catalogue-status'), /contact the shop/)
    assert.equal(await page.locator('#list:visible,#listing:visible').count(), 0)
    const links = page.locator('.shop-contact a:visible')
    assert.equal(await links.count(), 3)
    await checkControls(page, '.shop-contact a')
  }
})


test('the grid defers full images and each of the 67 colours has five correctly labelled views', async t => {
  const page = await shop(t, 320, 660)
  const requests = new Set()
  page.on('request', req => {
    if (req.resourceType() === 'image') requests.add(new URL(req.url()).pathname)
  })
  await page.goto(origin + '/curtains.html')
  const grid = page.locator('#listing .image-link img')
  await grid.evaluateAll(images => Promise.all(images.map(img => {
    img.loading = 'eager'
    return img.decode()
  })))
  const fullImages = () => [...requests].filter(url => /-(room|fabric|panel|zoom|style|heading)\.webp$/.test(url))
  assert.deepEqual(fullImages(), [])
  await page.click('#card-willow-trail .image-link')
  await page.locator('.picture[aria-hidden=false] img').evaluate(img => img.decode())
  assert.equal(await page.locator('.picture:not(:empty)').count(), 1)
  assert.deepEqual(fullImages(), ['/curtain-assets/willow-trail/ivory-room.webp'])

  // Exercise the actual colour controls and wait for every mounted image.
  // Use the existing product link rather than opening a new tab per shade.
  const total = await page.evaluate(async () => {
    let shades = 0, views = 0
    for (const card of document.querySelectorAll('#listing article')) {
      card.querySelector('.image-link').click()
      const buttons = document.querySelectorAll('#product .choices .tile')
      for (const button of buttons.length ? buttons : [null]) {
        button?.click()
        const key = location.hash.slice(1).split('/').slice(0, 2).join('/')
        const path = '/curtain-assets/' + key + '-'
        const shipping = document.querySelector('#product .delivery')
        if (!shipping.checkVisibility() || !shipping.innerText.includes('delivered across Delhi and NCR')) {
          throw new Error(key + ' missing delivery information')
        }
        document.querySelector('#product [data-length="7"]').click()
        const order = document.querySelector('#wa span')
        const draft = new URL(order.parentElement.href).searchParams.get('text')
        if (order.offsetHeight > Math.ceil(parseFloat(getComputedStyle(order).lineHeight)) ||
            !draft.includes(document.querySelector('#shade').innerText) || !draft.includes('7 ft long')) {
          throw new Error(key + ' wraps or has a mismatched order')
        }
        const expected = ['Room view', 'Fabric detail', 'How it hangs',
          'Illustrated size guide', 'Styling idea']
        for (const [n, tab] of document.querySelectorAll('#product .thumb').entries()) {
          tab.click()
          const frame = document.querySelector('.picture[aria-hidden=false]')
          const img = frame.querySelector('img')
          let source
          if (img) {
            await img.decode()
            source = img.src
          } else {
            const panel = frame.querySelector('.panel-art')
            source = getComputedStyle(panel).backgroundImage.slice(5, -2)
            const bitmap = new Image()
            bitmap.src = source
            await bitmap.decode()
          }
          const credit = document.querySelector('#credit')
          const label = n === 1 && source.endsWith('-shop.webp') ? 'Shop photograph' : expected[n]
          if (!new URL(source).pathname.startsWith(path) || !credit.checkVisibility() ||
              parseFloat(getComputedStyle(credit).fontSize) < 14 || credit.innerText !== label) {
            throw new Error(key + ' slide ' + (n + 1) + ' has ' + source + ' and ' + credit.innerText)
          }
          views++
        }
        shades++
      }
    }
    return { shades, views }
  })
  assert.deepEqual(total, { shades: 67, views: 335 })
})

test('every room returns to the list after a length change, and Forward restores its order', async t => {
  const page = await shop(t)
  const list = origin + '/curtain-combinations.html'
  await page.goto(list)
  const ids = await page.locator('[data-open]').evaluateAll(els => els.map(el => el.dataset.open))
  assert.equal(ids.length, 9)
  const general = await page.locator('.shop-contact .chat').getAttribute('href')
  for (const [width, height] of [[360, 660], [1366, 768]]) {
    await page.setViewportSize({ width, height })
    for (const ft of ['7', '9']) {
      for (const id of ids) {
        const card = page.locator('[data-open="' + id + '"]')
        await card.scrollIntoViewIfNeeded()
        const previousY = await page.evaluate(() => scrollY)
        await card.click()
        await page.click('[data-ft="' + ft + '"]')
        const detail = page.url()
        assert.equal(detail, list + '?ft=' + ft + '#look-' + id)
        await page.goBack()
        await page.waitForSelector('#list')
        // The length chosen in the room carries back to the list.
        await page.waitForURL(list + '?ft=' + ft)
        assert.ok((await card.locator('xpath=..').locator('.pieces a').first().getAttribute('href')).endsWith('/' + ft + 'ft'))
        assert.equal(await page.locator('.shop-contact .chat').getAttribute('href'), general)
        assert.equal(await card.evaluate(el => document.activeElement === el), true)
        assert.ok(Math.abs(previousY - await page.evaluate(() => scrollY)) < 5)
        await page.goForward()
        await page.waitForSelector('#one')
        assert.equal(page.url(), detail)
        assert.equal(await page.locator('[data-ft][aria-pressed=true]').getAttribute('data-ft'), ft)
        const draft = await page.locator('#ask').getAttribute('href')
        assert.ok(new URL(draft).searchParams.get('text').includes(ft + ' ft length'))
        assert.equal(await page.locator('.shop-contact .chat').getAttribute('href'), draft)
        const products = await page.locator('#one .product').evaluateAll(nodes => nodes.map(a => a.href))
        assert.equal(products.length, 2)
        assert.ok(products.every(url => url.endsWith('/' + ft + 'ft')))
        await page.click('#return')
        await page.waitForSelector('#list')
        assert.equal(page.url(), list + '?ft=' + ft)
        assert.equal(await card.evaluate(el => document.activeElement === el), true)
      }
    }
  }
})

// Firefox's automation reload can create a new navigation. Exercise an actual
// in-place refresh and verify it hasn't added another Back step.
async function refreshInPlace(page, ...layers) {
  const previewURL = page.url()
  const entries = await page.evaluate(() => history.length)
  await Promise.all([
    page.waitForEvent('load'),
    page.evaluate(() => location.reload())
  ])
  assert.equal(page.url(), previewURL)
  await waitForLayers(page, ...layers)
  const info = await page.evaluate(() => ({
    entries: history.length, state: history.state, type: performance.getEntriesByType('navigation')[0]?.type
  }))
  assert.equal(info.type, 'reload', 'Expected an in-place browser refresh ' + JSON.stringify(info))
  assert.equal(info.entries, entries, 'Reload changed the history depth ' + JSON.stringify(info))
  return previewURL
}

async function reloadViewer(page) {
  assert.ok(new URL(page.url()).searchParams.get('preview'))
  return refreshInPlace(page, 'room-view')
}

test('different lengths, search, saved rooms and viewer reload respect history', async t => {
  const page = await shop(t)
  const list = origin + '/curtain-combinations.html?view=sheer&ft=7'
  // Once 9 ft is chosen in a room it carries to earlier rooms and the list.
  const carried = list.replace('ft=7', 'ft=9')
  await page.goto(list)
  assert.equal(await page.locator('[data-open]').count(), 3)
  await page.click('[data-open]')
  const first = page.url()
  await page.click('.toolbar .buttons a:last-child')
  await page.click('[data-ft="9"]')
  const second = page.url()
  await page.goBack()
  // The older entry's address is brought in step just after the traversal.
  await page.waitForURL(first.replace('ft=7', 'ft=9'))
  assert.equal(await page.locator('[data-ft="9"]').getAttribute('aria-pressed'), 'true')
  assert.ok(new URL(await page.locator('#ask').getAttribute('href')).searchParams.get('text').includes('9 ft length'))
  await page.goForward()
  assert.equal(page.url(), second)
  await page.click('.big')
  await waitForLayers(page, 'room-view')
  assert.deepEqual(await page.evaluate(() => history.state?.curtainDialogs), ['room-view'])
  await reloadViewer(page)
  assert.deepEqual(await page.evaluate(() => history.state?.curtainDialogs), ['room-view'])
  await page.goBack()
  await waitForLayers(page)
  assert.equal(page.url(), second)
  const room = await page.evaluate(() => ({
    state: history.state, entries: history.length, url: location.href,
    type: performance.getEntriesByType('navigation')[0]?.type
  }))
  assert.equal(room.state?.detailSteps, 2, 'Lost the original list ' + JSON.stringify(room))
  await page.click('#return')
  await page.waitForSelector('#list')
  await page.waitForURL(carried)
  const href = await page.locator('#cards .pieces a').first().getAttribute('href')
  assert.ok(href.endsWith('/9ft'))
  await page.click('[data-open]')
  // The next room opens with the carried length already chosen.
  assert.equal(await page.locator('[data-ft="9"]').getAttribute('aria-pressed'), 'true')
  assert.ok(new URL(await page.locator('#ask').getAttribute('href')).searchParams.get('text').includes('9 ft length'))
  await page.click('#saved')
  await page.waitForSelector('#empty')
  await page.goBack()
  await page.waitForSelector('[data-filter="sheer"][aria-pressed="true"]')
  assert.equal(page.url(), carried)
  assert.equal(await page.locator('[data-open]').count(), 3)
  await page.fill('#search', 'petrol')
  const results = page.url()
  await page.click('[data-open]')
  await page.click('[data-ft="9"]')
  await page.goBack()
  await page.waitForSelector('#list')
  assert.equal(page.url(), results)
  assert.equal(await page.inputValue('#search'), 'petrol')
  assert.ok((await page.locator('#cards .pieces a').first().getAttribute('href')).endsWith('/9ft'))
})

test('the last chosen length survives an older viewer address and a jump back from a product', async t => {
  const page = await shop(t)
  const pairs = origin + '/curtain-combinations.html'
  const pressed = () => page.locator('#one [data-ft][aria-pressed=true]').getAttribute('data-ft')
  await page.goto(pairs + '?ft=9')
  const id = await page.locator('[data-open]').first().getAttribute('data-open')
  await page.click('[data-open]')
  await page.click('.big')
  await waitForLayers(page, 'room-view')
  const viewer = page.url()
  await page.goBack()
  await waitForLayers(page)
  await page.click('[data-ft="7"]')
  await page.goForward()
  await waitForLayers(page, 'room-view')
  // The viewer keeps its own address, which is now older than the choice.
  assert.equal(page.url(), viewer)
  await reloadViewer(page)
  assert.equal(await pressed(), '7')
  await page.goBack()
  await waitForLayers(page)
  await page.waitForURL(pairs + '?ft=7#look-' + id)
  await page.click('.toolbar .buttons a:last-child')
  await page.click('[data-ft="9"]')
  await page.click('#one .product')
  await page.waitForSelector('#product [data-length="9"][aria-pressed="true"]')
  // Jump over the last room to the first one, whose stored address still says 7 ft.
  await page.evaluate(() => { setTimeout(() => history.go(-2), 50) })
  await page.waitForURL(pairs + '?ft=9#look-' + id)
  assert.equal(await pressed(), '9')
  assert.ok(new URL(await page.locator('#ask').getAttribute('href')).searchParams.get('text').includes('9 ft length'))
  await page.click('#return')
  await page.waitForSelector('#list')
  assert.equal(page.url(), pairs + '?ft=9')
  assert.ok((await page.locator('#cards .pieces a').first().getAttribute('href')).endsWith('/9ft'))
})

test('the curtain page keeps the last chosen length when Back reaches an older product', async t => {
  const page = await shop(t)
  const order = async ft => {
    assert.equal(await page.locator('#product [data-length="' + ft + '"]').getAttribute('aria-pressed'), 'true')
    assert.ok(new URL(await page.locator('#wa').getAttribute('href')).searchParams.get('text').includes(ft + ' ft long'))
  }
  await page.goto(origin + '/curtains.html')
  await page.click('#card-soft-lustre .image-link')
  const first = page.url()
  assert.doesNotMatch(first, /ft$/)
  await page.click('#pairing .pieces a:not([aria-current])')
  await page.click('#product [data-length="9"]')
  await page.waitForURL(/\/9ft$/)
  const second = page.url()
  // The first product had no length. It now shows the one chosen since.
  await page.goBack()
  await page.waitForURL(first + '/9ft')
  await order('9')
  await page.goForward()
  await page.waitForURL(second)
  await page.click('#product [data-length="7"]')
  await page.waitForURL(second.replace(/9ft$/, '7ft'))
  // The first product's address now says 9 ft, and the newer choice still wins.
  await page.goBack()
  await page.waitForURL(first + '/7ft')
  await order('7')
  // Forward into an older zoom address, then refresh: the newer choice stays.
  await page.click('.picture[aria-hidden=false]')
  await waitForLayers(page, 'zoom')
  await page.goBack()
  await waitForLayers(page)
  await page.click('#product [data-length="9"]')
  await page.waitForURL(first + '/9ft')
  await page.goForward()
  await waitForLayers(page, 'zoom')
  await Promise.all([page.waitForEvent('load'), page.evaluate(() => location.reload())])
  await waitForLayers(page, 'zoom')
  await page.goBack()
  await waitForLayers(page)
  await page.waitForURL(first + '/9ft')
  await order('9')
  // A fresh link follows its own address, and the part after # wins.
  await page.goto(origin + '/curtains.html?ft=9#soft-lustre/petrol-teal/7ft')
  await order('7')
})

test('list shortcuts consume only their own detail trail, including direct and paired links', async t => {
  const page = await shop(t)
  const catalogue = origin + '/curtains.html'
  const pairs = origin + '/curtain-combinations.html'
  await page.goto(origin)
  await page.goto(pairs)
  await page.click('[data-open]')
  await page.click('[data-ft="7"]')
  await page.click('.toolbar .buttons a:last-child')
  await page.click('#return')
  await page.waitForSelector('#list')
  await page.goBack()
  assert.equal(page.url(), origin + '/')
  await page.goto(pairs + '?ft=7#look-38-24')
  await page.click('#return')
  await page.waitForSelector('#list')
  assert.equal(page.url(), pairs + '?ft=7')
  await page.goto(catalogue)
  await page.click('#card-soft-lustre .image-link')
  await page.click('#product [data-length="7"]')
  await page.click('#pairing .pieces a:not([aria-current])')
  assert.match(page.url(), /petal-chain-sheer\/turquoise\/7ft$/)
  await page.click('.back')
  await page.waitForSelector('#listing')
  assert.equal(page.url(), catalogue)
  assert.ok(await page.locator('#card-soft-lustre .image-link').evaluate(el => document.activeElement === el))
  await page.goBack()
  assert.equal(page.url(), pairs + '?ft=7')
  await page.goto(catalogue + '#soft-lustre/petrol-teal/7ft')
  await page.click('#pairing .pieces a:not([aria-current])')
  await page.click('.back')
  await page.waitForSelector('#listing')
  assert.equal(page.url(), catalogue + '#curtains')
  await page.goBack()
  assert.equal(page.url(), pairs + '?ft=7')
})

test('selecting the current style again leaves no extra Back step', async t => {
  const page = await shop(t)
  await page.goto(origin + '/curtains.html')
  for (let i = 0; i < 2; i++) {
    await page.click('#style-open')
    await page.click('button[data-key=glam]')
    await page.waitForFunction(() => !history.state?.curtainDialogs)
    assert.match(page.url(), /#style\/soft-glamour$/)
  }
  await page.goBack()
  await page.waitForFunction(() => !location.hash)
  assert.equal(await page.locator('#listing article:visible').count(), 28)
})


test('bulk enquiry taps preserve counts and let shoppers explicitly omit invalid input', async t => {
  const page = await shop(t)
  await page.goto(origin + '/bulk.html#order')
  await page.locator('label.chip:has(input[name=occasion])').first().click()
  const qty = page.locator('#qty')
  // Observe the real link handlers, then stop the browser before it opens WhatsApp.
  async function taps(selector = '#barWa,#headWa,#bulkSend') {
    return page.locator(selector).evaluateAll(links => links.map(link => {
      let allowed
      document.addEventListener('click', event => {
        allowed = !event.defaultPrevented
        event.preventDefault()
      }, { once: true })
      link.click()
      return [allowed, new URL(link.href).searchParams.get('text')]
    }))
  }
  for (const [value, expected] of [
    ['50', '50 pieces'], ['50 pcs', '50 pieces'], ['about 50', 'about 50 pieces'],
    ['1,000', '1,000 pieces'], ['1,00,000 pieces', '1,00,000 pieces'],
    ['1,000 to 1,250 pcs', '1,000-1,250 pieces'], ['50 to 60', '50-60 pieces']
  ]) {
    await qty.fill(value)
    const checks = await taps()
    assert.equal(checks.length, 3)
    for (const [allowed, text] of checks) {
      assert.ok(allowed && text.includes('Quantity: ' + expected + '.'), value)
    }
  }
  await page.reload()
  assert.equal(await qty.inputValue(), '50-60')
  for (const value of ['50,5', '0', '60-50', '5.5', '50x', '1,00']) {
    await qty.fill(value)
    assert.ok((await taps()).every(([allowed]) => !allowed))
    assert.equal(await qty.getAttribute('aria-invalid'), 'true')
    assert.ok(await page.isVisible('#qty-error'))
    assert.ok(await page.isVisible('#ask-no-qty'))
    assert.ok(await qty.evaluate(el => el === document.activeElement))
  }
  await page.reload()
  assert.equal(await qty.inputValue(), '1,00')
  assert.ok(await page.isVisible('#qty-error'))
  const [[allowed, draft]] = await taps('#ask-no-qty')
  assert.ok(allowed && draft.includes('Occasion:') && !draft.includes('Quantity:'))
  await qty.fill('50 pcs')
  assert.ok(!(await page.isVisible('#qty-error')))
  assert.ok(!(await page.isVisible('#ask-no-qty')))
  assert.ok((await taps()).every(([ok, msg]) => ok && msg.includes('50 pieces')))
})

test('small phones keep readable zoom descriptions, controls and a compact footer', async t => {
  const page = await shop(t, 320)
  await page.goto(origin + '/curtains.html#soft-lustre/petrol-teal/7ft')
  assert.ok(await page.isVisible('footer a[href="/bulk.html"]'))
  for (const [width, height] of [[320, 660], [360, 660], [568, 320], [660, 360]]) {
    await page.setViewportSize({ width, height })
    for (const n of [0, 1, 2, 4]) {
      await page.locator('.thumb').nth(n).click()
      await page.click('.picture[aria-hidden=false]')
      await waitForLayers(page, 'zoom')
      if (n === 0) {
        await checkControls(page, '#zoom button')
        assert.equal(await page.locator('#zoom [data-mag]:visible').count(), 2)
        assert.ok(await page.locator('#zoom nav').evaluate(el => el.scrollWidth <= el.clientWidth))
      } else {
        const copy = page.locator('#zoom .annotation p')
        assert.ok(await copy.evaluate(el => parseFloat(getComputedStyle(el).fontSize) >= 14))
        assert.ok(await page.locator('#zoom .info-pic').evaluate(el => el.scrollHeight <= el.clientHeight + 1))
      }
      await page.goBack()
      await waitForLayers(page)
    }
  }
})


test('a shared or refreshed viewer with missing dialog state restores only the matching room', async t => {
  const page = await shop(t)
  const url = origin + '/curtain-combinations.html#look-38-24'
  await page.goto(url)
  await page.click('.big')
  await waitForLayers(page, 'room-view')
  // Simulate a browser dropping the current entry's state on refresh.
  await page.evaluate(() => history.replaceState(null, '', location.href))
  const previewURL = await reloadViewer(page)
  await page.goBack()
  await waitForLayers(page)
  assert.equal(page.url(), url)
  await page.click('.big')
  await page.goto(origin + '/curtains.html')
  await page.goto(url)
  await waitForLayers(page)
  assert.ok(await page.isVisible('#one'))
  await page.goto(previewURL)
  await waitForLayers(page, 'room-view')
  assert.match(await page.locator('#room-view img').getAttribute('src'), /38-24\.webp$/)
  await page.click('#room-close')
  await page.waitForURL(url)
  await waitForLayers(page)
  await page.goForward()
  await waitForLayers(page, 'room-view')
  assert.equal(page.url(), previewURL)
  await page.goBack()
  await waitForLayers(page)
  await page.click('#return')
  await page.waitForSelector('#list')
})

test('Sofa covers connect home, selected layout, saved colours and the shop enquiry', async t => {
  const page = await shop(t)
  await page.goto(origin + '/?theme=teal')
  await page.click('a.tile[href*="sofa-covers.html"]')
  await page.waitForSelector('#cards .card')
  assert.equal(await page.locator('#cards .card').count(), 34)
  assert.equal(await page.locator('html').getAttribute('data-theme'), 'teal')
  assert.equal(await page.locator('#count').innerText(), '34 designs · 70 colour options')
  await page.locator('#layoutFilter button').nth(1).click()
  await page.click('#filterToggle')
  await page.selectOption('#range', 'Regular')
  await page.selectOption('#pattern', 'Botanical')
  await page.click('.cardLink[href$="#dew-ocean"]')
  await page.click('#shades button[aria-label*="Blush Ivory"]')
  await page.click('#saveDetail')
  await page.locator('.list button').nth(2).click()
  await page.locator('.opts button').last().click()
  await refreshInPlace(page)
  assert.match(await page.locator('#s1 img').getAttribute('src'), /dew-blush-32\.webp$/)
  assert.equal(await page.locator('.strip button:visible').count(), 5)
  const draft = await page.locator('#ask').getAttribute('href')
  assert.equal(draft, await page.locator('.chat').getAttribute('href'))
  const message = new URL(draft).searchParams.get('text')
  for (const term of ['Dew Leaf', 'Blush Ivory', '3+2', '4 armrests', 'larger', 'total price']) assert.ok(message.includes(term),term)
  await page.goBack()
  await page.waitForSelector('#cards .card')
  assert.equal(await page.locator('#pattern').inputValue(), 'Botanical')
  assert.equal(await page.locator('#range').inputValue(), 'Regular')
  assert.match(await page.locator('#layoutFilter [aria-pressed=true]').innerText(), /3\+2/)
  assert.notEqual(await page.locator('.chat').getAttribute('href'), draft)
  await page.click('#savedNav')
  assert.equal(await page.locator('#cards .card').count(), 1)
  assert.ok(await page.locator('.cardLink[href$="#dew-blush"]').isVisible())
})

test('Sofa covers show backing second for all anti-skid designs and keep other slides in order', async t => {
  const page = await shop(t,320,760)
  await page.goto(origin + '/sofa-covers.html#range/premium')
  await page.waitForSelector('#cards .card')
  assert.equal(await page.locator('#cards .card').count(), 9)
  await page.click('#filterToggle')
  await page.selectOption('#fabric', 'Anti-skid')
  assert.equal(await page.locator('#count').innerText(), '3 designs · 6 colour options')
  for (const id of ['chevron-sand','chevron-cocoa','dune-oat','dune-taupe','loom-pearl','loom-coffee']) {
    await page.goto(origin + '/sofa-covers.html?layout=corner#' + id)
    await page.waitForSelector('#s1 img[src$="'+id+'-corner.webp"]')
    assert.deepEqual(await page.locator('#s1 .coverTags span').allTextContents(), ['Premium','Anti-skid'])
    assert.deepEqual(await page.locator('.strip button:visible').evaluateAll(bs => bs.map(b => b.getAttribute('aria-controls'))), ['s1','s6','s2','s3','s4','s5'])
    await page.click('#fabricPrompt')
    assert.equal(await page.locator('#page').innerText(),'2 / 6')
    assert.equal(await page.locator('#gripPhoto').getAttribute('href'),'/sofa-assets/shop/'+id.split('-')[0]+'-back.webp')
    assert.equal(await page.locator('#gripFace').getAttribute('src'),'/sofa-assets/shop/'+id+'.webp')
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth),320)
    await page.click('#stepNext')
    assert.ok(await page.isVisible('#s2'))
    await page.click('#stepNext')
    assert.equal(await page.locator('#after').evaluate(img=>img.src), await page.locator('#s1 img').evaluate(img=>img.src))
    await page.click('#stepNext')
    await page.click('#measureLink')
    await waitForLayers(page,'guide')
    await page.goBack()
    await waitForLayers(page)
    assert.ok(await page.isVisible('#s4'))
  }
})

test('Sofa room, close-up and layout dialogs return to the selected cover', async t => {
  const page = await shop(t,1366,820)
  await page.goto(origin + '/sofa-covers.html?layout=322#dune-oat')
  await page.click('#enlarge')
  await waitForLayers(page,'roomView')
  const preview = page.url()
  assert.equal(new URL(preview).searchParams.get('preview'), 'room')
  await page.evaluate(() => history.replaceState(null, '', location.href))
  await refreshInPlace(page, 'roomView')
  await page.goBack()
  await waitForLayers(page)
  assert.equal(page.url(), origin + '/sofa-covers.html?layout=322#dune-oat')
  await page.locator('[aria-controls="s2"]').click()
  await page.click('#actual')
  await waitForLayers(page,'fabricView')
  await page.click('#close')
  await page.waitForFunction(() => !history.state?.layer)
  await page.click('#showLayout')
  await waitForLayers(page,'guide')
  assert.equal(await page.locator('#furniture .armrest-cover').count(),6)
  await page.goBack()
  await waitForLayers(page)
  await page.click('#back')
  await page.waitForSelector('#cards .card')
  assert.equal(await page.locator('#cards .card').count(),34)
})

test('A shared sofa styling view keeps its own room below it for Back and Forward', async t => {
  const page = await shop(t)
  await page.goto(origin + '/sofa-covers.html?layout=311#dew-ocean')
  await page.click('[aria-controls="s5"]')
  await page.click('#enlarge')
  await waitForLayers(page, 'roomView')
  const link = page.url()
  await page.goto(origin + '/')
  await page.goto(link)
  await waitForLayers(page, 'roomView')
  assert.match(await page.locator('#fullImage').getAttribute('src'), /styling\/dew-ocean-311\.webp$/)
  await page.goBack()
  await waitForLayers(page)
  assert.equal(page.url(), origin + '/sofa-covers.html?layout=311#dew-ocean')
  await page.goForward()
  await waitForLayers(page, 'roomView')
  assert.equal(page.url(), link)
})
