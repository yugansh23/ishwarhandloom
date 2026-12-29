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

// Each modal gets one entry at the current URL. Back closes just the top
// layer, so a shop photo opened from zoom leaves the zoom and pan intact.
function dialogHistory(openers, route) {
  const stack = []
  let openedAt
  let closing = false
  let returning = false
  let fallbackList

  // Count only detail entries we pushed ourselves. A direct link may have
  // come from another site, so never blindly go back to find the list.
  let listOrigin = history.state?.listOrigin
  function visit(href, listItem) {
    // One history write per opening, even during rapid browsing in WebKit.
    // Carry the starting card through pairs, Forward and reload.
    if (listItem) listOrigin = { listItem, listY: window.scrollY }
    const steps = listItem ? 1 : (history.state?.detailSteps || 0) + 1
    history.pushState({ detailSteps: steps, listOrigin }, '', href)
    route()
  }
  function takeOrigin() {
    const origin = listOrigin
    listOrigin = undefined
    return origin || {}
  }

  function backToList(href) {
    if (returning) return
    const steps = history.state?.detailSteps
    if (!steps) {
      history.replaceState(null, '', href)
      route()
      return
    }
    returning = true
    // A chain started on a shared detail URL has no preceding list.
    // Replace its first detail with the list once we get back there.
    if (!history.state.listOrigin) fallbackList = href
    history.go(-steps)
  }

  function show(id) {
    const dialog = document.getElementById(id)
    if (dialog.open) return
    if (!stack.length) openedAt = location.href
    openers[id]()
    if (dialog.open) stack.push(id)
  }
  function open(id) {
    const depth = stack.length
    show(id)
    if (stack.length > depth) {
      history.pushState({...history.state, curtainDialogs: stack.slice()}, '', location.href)
    }
  }

  // Native close buttons, Escape and backdrop clicks also consume the
  // entry. A close triggered by popstate has already been popped below.
  for (const id of Object.keys(openers)) {
    const dialog = document.getElementById(id)
    dialog.addEventListener('close', () => {
      // Close events are queued. A fast Forward then Escape can deliver
      // two events for the same dialog before the first Back completes.
      if (!closing && !dialog.open && stack.at(-1) === id) {
        closing = true
        history.back()
      }
    })
  }

  function sync(state) {
    const next = state?.curtainDialogs || []
    let shared = 0
    while (shared < stack.length && stack[shared] === next[shared]) shared++
    while (stack.length > shared) document.getElementById(stack.pop()).close()
    for (const id of next.slice(shared)) {
      if (Object.hasOwn(openers, id)) show(id)
    }
  }
  window.addEventListener('popstate', event => {
    closing = false
    returning = false
    if (fallbackList) {
      history.replaceState(null, '', fallbackList)
      fallbackList = undefined
    }
    if (event.state?.listOrigin) listOrigin = event.state.listOrigin
    const samePage = stack.length && openedAt === location.href
    sync(event.state)
    if (!samePage && !event.state?.curtainDialogs) route()
  })
  // A filter selection replaces its picker with the resulting list.
  function commit() {
    const id = stack.pop()
    if (id) {
      document.getElementById(id).close()
      history.replaceState(null, '', location.href)
    }
  }
  // Firefox can discard the active entry's state on refresh, even though
  // Back still leads to the room. Keep a one-use, tab-local copy of the
  // open layers only. A pasted URL must never inherit another visit's dialog.
  const reloadKey = 'ih-curtain-dialogs'
  window.addEventListener('pagehide', () => {
    try {
      if (stack.length) sessionStorage.setItem(reloadKey, JSON.stringify({ url: location.href, stack }))
      else sessionStorage.removeItem(reloadKey)
    } catch { /* Storage is optional. */ }
  })

  function restore() {
    if (history.state?.listOrigin) listOrigin = history.state.listOrigin
    sync(history.state)
  }
  window.addEventListener('pageshow', event => {
    try {
      const stored = sessionStorage.getItem(reloadKey)
      sessionStorage.removeItem(reloadKey)
      if (stored && !event.persisted && !history.state?.curtainDialogs &&
          performance.getEntriesByType('navigation')[0]?.type === 'reload') {
        const saved = JSON.parse(stored)
        if (saved.url === location.href && Array.isArray(saved.stack) &&
            saved.stack.every(id => Object.hasOwn(openers, id))) {
          history.replaceState({ ...history.state, curtainDialogs: saved.stack }, '', location.href)
        }
      }
    } catch { /* Native history still works with storage disabled. */ }
    restore()
  })
  return {open, commit, visit, backToList, takeOrigin, restore}
}
