import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import { chromium } from 'playwright'
import { preview } from 'vite'

// Serve the production output. Only requests to this local server are allowed.
let server, browser, origin
before(async () => {
  server = await preview({ preview: { host: '127.0.0.1', port: 0 } })
  origin = 'http://127.0.0.1:' + server.httpServer.address().port
  browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH })
})
after(async () => {
  await browser?.close()
  server?.httpServer.close()
})

async function shop(t, width = 360, height = 660) {
  const page = await browser.newPage({ viewport: { width, height }, reducedMotion: 'reduce' })
  page.setDefaultTimeout(5000)
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  page.on('response', r => { if (r.status() >= 400) errors.push(r.url()) })
  await page.route('**/*', r => new URL(r.request().url()).origin === origin
    ? r.continue() : r.fulfill({ body: '' }))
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
  await page.waitForFunction(expected =>
    [...document.querySelectorAll('dialog[open]')].map(d => d.id).sort().join() === expected,
    ids.sort().join())
}

async function checkCards(page, selector, count) {
  const labels = await page.locator(selector).evaluateAll(cards => cards.map(card => {
    const badge = card.querySelector('.image-label')
    const image = card.querySelector('img').getBoundingClientRect()
    const box = badge?.getBoundingClientRect()
    return !!box?.width && box.height > 0 && badge.innerText === 'AI room preview' &&
      badge.checkVisibility({ opacityProperty: true, visibilityProperty: true }) &&
      box.left >= image.left && box.right <= image.right &&
      box.top >= image.top && box.bottom <= image.bottom
  }))
  assert.equal(labels.length, count)
  assert.ok(labels.every(Boolean), selector + ' needs a visible disclosure on each picture')
}

test('home disclosures stay inside the picture and clear of the category name', async t => {
  const page = await shop(t)
  await page.goto(origin)
  assert.equal(await page.locator('.tag .tag-price', { hasText: 'AI room preview' }).count(), 1)
  assert.equal(await page.locator('#p-curtains .room-note').innerText(), 'AI preview')
  for (const width of [320, 360, 390, 430, 599, 600, 768, 1366]) {
    await page.setViewportSize({ width, height: 768 })
    const tile = page.locator('.tile[href="/curtains.html"]')
    await tile.scrollIntoViewIfNeeded()
    const fits = await tile.evaluate(el => {
      const badge = el.querySelector('.room-note')
      const label = el.querySelector('.tile-name')
      const a = badge.getBoundingClientRect()
      const b = label.getBoundingClientRect()
      const pic = el.querySelector('.tile-pic').getBoundingClientRect()
      return badge.innerText === 'AI preview' && label.innerText === 'Curtains' &&
        badge.checkVisibility({ opacityProperty: true, visibilityProperty: true }) &&
        label.checkVisibility({ opacityProperty: true, visibilityProperty: true }) &&
        a.width && b.width && a.top >= pic.top && a.bottom <= pic.bottom &&
        a.left >= pic.left && a.right <= pic.right && (a.bottom <= b.top || b.bottom <= a.top)
    })
    assert.ok(fits, 'Curtains label overlap or missing disclosure at ' + width)
  }
})

test('all cards disclose AI, Soft Glamour agrees across filters, Back preserves the list', async t => {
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
  assert.equal(await page.locator('#zoom-source').innerText(), 'AI room preview')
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
  assert.deepEqual(panels[0].slice(0, 5), panels[1].slice(0, 5))
  assert.match(panels[0][0], /marigold-panel\.webp/)
  assert.equal(panels[0][1], 'no-repeat')
  assert.match(panels[0][2], / 0(%|px)$/)
  assert.match(panels[0][3], /^100%/)
  for (const [i, drop] of [7, 9].entries()) {
    assert.ok(Math.abs(panels[i][5] / panels[i][4] - drop / 4) < 0.01)
  }
})

test('each combination labels both the first screen and full size, preserving the pair and length', async t => {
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
      const badge = await page.locator('#one .image-label').boundingBox()
      assert.ok(badge.y >= 0 && badge.y + badge.height <= height, hash)
      const draft = await page.locator('#ask').getAttribute('href')
      assert.match(decodeURIComponent(draft), /9 ft/)
      for (const link of await page.locator('#one .product').all()) {
        assert.ok((await link.getAttribute('href')).endsWith('#' + await link.getAttribute('data-key') + '/9ft'))
      }
      await page.click(width === 1366 ? '.big' : 'figcaption button')
      await waitForLayers(page, 'room-view')
      assert.equal(await page.locator('#room-label').innerText(), 'AI room preview')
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
    const links = page.locator('.shop-contact a:visible')
    assert.equal(await links.count(), 3)
    await checkControls(page, '.shop-contact a')
  }
})


test('the grid defers full images and each of the 67 colours has five correctly labelled views', async t => {
  const page = await shop(t)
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
        const expected = ['AI room preview', 'AI fabric preview', 'AI hanging preview',
          'Illustrated size guide', 'AI styling preview']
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
