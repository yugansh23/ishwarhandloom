'use strict'
// Keep the storefront colour choice across catalogue, combination and shop links.
const theme = new URLSearchParams(location.search).get('theme')
function themed(path) {
  if (!['navy','teal','indigo'].includes(theme)) return path
  const dest = new URL(path,location.href)
  dest.searchParams.set('theme', theme)
  return dest.pathname + dest.search + dest.hash
}
if (['navy','teal','indigo'].includes(theme)) {
  document.documentElement.dataset.theme = theme
  document.querySelectorAll('a[href="/"], a[href="/bulk.html"]').forEach(a => a.href = themed(a.href))
  document.querySelector('meta[name="theme-color"]').content = getComputedStyle(document.documentElement).getPropertyValue('--red').trim()
}

function roomPage(id, length) {
  return themed('/curtain-combinations.html' + (length ? '?ft=' + length : '') + (id ? '#look-' + id : ''))
}
function piecePage(room, piece, length) {
  return themed('/curtains.html?pair=' + room.id + '#' + piece.id + (length ? '/' + length + 'ft' : ''))
}
function pairLinks(room, length, current) {
  return '<div class="pieces">' + [room.a,room.b].map((piece,i) => {
    const label = i ? 'Curtain B · Centre' : 'Curtain A · Sides'
    const here = current === piece.id ? ' aria-current="page"' : ''
    return '<a href="'+piecePage(room,piece,length)+'"'+here+'><span>'+label+'</span><b>'+piece.name+' · '+piece.c+'</b><i aria-hidden="true">↗</i></a>'
  }).join('') + '</div>'
}

// Plain links work even if any catalogue script fails to load.
const contactLink = document.querySelector('.shop-contact .chat')
const initialEnquiry = contactLink.getAttribute('href')
function setEnquiry(link) {
  contactLink.href = link ? link.href : initialEnquiry
}
