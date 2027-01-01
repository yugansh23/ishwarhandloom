import { products } from './designs.js';
const ranges = ['Regular', 'Rajasthani Prints', 'Premium'];
const theme = new URLSearchParams(location.search).get('theme');
if (['navy', 'teal', 'indigo'].includes(theme)) {
  document.documentElement.dataset.theme = theme;
  document.querySelectorAll('a[href="/"], a[href="/bulk.html"], a[href="/curtains.html"]').forEach((a) => {
    const link = new URL(a.href);
    link.searchParams.set('theme', theme);
    a.href = link;
  });
  document.querySelector('meta[name="theme-color"]').content = getComputedStyle(document.documentElement)
    .getPropertyValue('--red')
    .trim();
}
const contact = document.querySelector('.shop-contact .chat');
const general = contact.href;
const shopPhoto = (p) => '/sofa-assets/shop/' + p.id + '.webp';
const roomPath = (p, key, kind = 'rooms') => '/sofa-assets/' + kind + '/' + p.id + '-' + key + '.webp';
const fabricName = (p) => (p.antiSkid ? 'Anti-skid' : p.finish ? p.finish + ' ' + p.material : p.material);
function coverTags(target, p) {
  target.querySelector('.coverTags')?.remove();
  if (p.range !== 'Premium' && !p.antiSkid) return;
  const tags = document.createElement('span');
  tags.className = 'coverTags';
  if (p.range === 'Premium') tags.append(premiumBadge());
  if (p.antiSkid) {
    const grip = document.createElement('span');
    grip.className = 'gripBadge';
    grip.textContent = 'Anti-skid';
    tags.append(grip);
  }
  target.append(tags);
}
function premiumBadge() {
  const badge = document.createElement('span');
  badge.className = 'range-label';
  badge.textContent = 'Premium';
  return badge;
}
const preferred = [
  'Dew Leaf',
  'Wildflower Meadow',
  'Vase Bloom',
  'Misty Canopy',
  'Poppy Frame',
  'Daisy Stem',
  'Rose Border',
  'Rose Plume',
];
const groups = [...new Set([...preferred, ...products.map((p) => p.name)])]
  .map((name) => products.filter((p) => p.name === name))
  .filter((g) => g.length);
const swatch = (p) => '<span class="dot" style="background:#' + p.hex + '"></span>' + p.colour;
let product = products[0],
  chosen = new Map(),
  saved = new Set(),
  bookmarks = false;
try {
  saved = new Set(
    JSON.parse(localStorage.getItem('ih-sofa-saved') || '[]').filter((id) =>
      products.some((p) => p.id === id),
    ),
  );
} catch {}
const el = (id) => document.getElementById(id),
  all = (s) => [...document.querySelectorAll(s)];

const hero = el('s1').querySelector('img'),
  styleRoom = el('s5').querySelector('img');

const layouts = [
  ['3', [3], 'One three-seater'],
  ['311', [1, 3, 1], 'One three-seater and two armchairs'],
  ['32', [3, 2], 'One three-seater and one two-seater'],
  ['322', [2, 3, 2], 'One three-seater and two two-seaters'],
  ['3211', [3, 2, 1, 1], 'One three-seater, one two-seater and two armchairs'],
  ['corner', [0], 'L-shaped sectional with two outer armrests'],
].map(([key, row, desc]) => {
  const corner = key === 'corner',
    count = row.reduce((a, b) => a + b, 0),
    short = corner ? 'L-shaped' : count + ' seats',
    parts = corner ? 'Sectional' : key === '3' ? 'One sofa' : key.split('').join('+');
  const label = corner ? 'L-shaped sectional' : key === '3' ? '3-seater' : short + ' · ' + parts;
  const arms = row.length * 2,
    coverage = arms + (corner ? ' outer' : '') + ' armrest covers shown';
  return { key, row, desc, corner, short, parts, label, arms, coverage };
});
const straight = el('measureDiagram').querySelector('svg').outerHTML;
const cornerSofa =
  '<g stroke="#644534" stroke-width="2" stroke-linejoin="round"><path d="M25 6H257Q270 6 270 19V74Q270 85 258 85H104V163Q104 173 94 173H25Q14 173 14 162V16Q14 6 25 6Z" fill="#795641"/><path d="M35 24H252V80H99V155H35Z" fill="#ddc6ab"/><path d="M35 24V154H21V16Q21 11 29 11H251V24Z" fill="#f0e2d1"/><g class="armrest-cover"><rect x="250" y="21" width="15" height="60" rx="5" fill="#f6ebdf"/><path d="M258 25v51" stroke="#b67f5f" stroke-width="4" stroke-dasharray="3 4"/></g><g class="armrest-cover"><rect x="19" y="153" width="81" height="15" rx="5" fill="#f6ebdf"/><path d="M24 160H95" stroke="#b67f5f" stroke-width="4" stroke-dasharray="3 4"/></g></g>';
const measureCorner =
  '<svg viewBox="-27 -35 306 217" role="img" aria-label="Measure the full length along the back of each side of the L including the corner.">' +
  cornerSofa +
  '<g stroke="#792e39" stroke-width="2" fill="none"><path d="M14 -13H270M14 -19V-7M270 -19V-7M-6 6V173M-12 6H0M-12 173H0"/></g><g fill="#792e39"><circle cx="141" cy="-14" r="16"/><circle cx="-6" cy="91" r="16"/></g><g fill="white" font-family="Arial" font-size="22" text-anchor="middle"><text x="141" y="-6">A</text><text x="-6" y="98">B</text></g></svg>';

let curr = 0,
  larger = false,
  index = 0;
function illustration(n) {
  if (!n) return '<svg aria-hidden="true" viewBox="8 1 268 178">' + cornerSofa + '</svg>';
  const w = 40 + 58 * n;
  const seams = Array.from(
    { length: n - 1 },
    (_, i) => '<path d="M' + (20 + (i + 1) * 58) + ' 12 v68" stroke="#96705a" stroke-width="1.35"/>',
  ).join('');
  const covers = [1, w - 21]
    .map(
      (x) =>
        '<g class="armrest-cover" transform="translate(' +
        x +
        ' 41)"><path d="M0 15V8 Q0 0 10 0 T20 8V15H16V10Q16 5 10 5T4 10V15Z" fill="#ecdfcd" stroke-width="1.1"/><path d="M0 12V7Q0 0 10 0T20 7V12L16 11V8Q16 5 10 5T4 8V11Z" fill="#e7d8c7" stroke="none"/><path d="M3 6Q10 -1 17 6" fill="none" stroke="#9e735a" stroke-width="1.6" stroke-dasharray="1 1.6"/></g>',
    )
    .join('');

  return (
    '<svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' +
    w +
    ' 104"><g stroke="#644534" stroke-width="1.5"><rect x="8" y="7" width="' +
    (w - 16) +
    '" height="75" rx="12" fill="#926b55"/><rect x="12" y="68" width="' +
    (w - 24) +
    '" height="26" rx="5" fill="#77523e"/><rect x="18" y="12" width="' +
    (w - 36) +
    '" height="44" rx="7" fill="#e7d8c7"/><rect x="18" y="56" width="' +
    (w - 36) +
    '" height="24" rx="5" fill="#d9c1a8"/><rect x="2" y="43" width="16" height="49" rx="6" fill="#86604a"/><rect x="' +
    (w - 18) +
    '" y="43" width="16" height="49" rx="6" fill="#86604a"/>' +
    seams +
    covers +
    '<path d="M13 93v8 M' +
    (w - 13) +
    ' 93v8" stroke-width="5"/></g></svg>'
  );
}
const tiny = (n) => illustration(n).replace('<svg ', '<svg class="tinysofa" ');

const control = document.querySelector('.list'),
  gallery = document.querySelector('.gallery');
function selectLayout(i, fromGrid = false) {
  curr = i;
  remember();
  syncUrl();
  refresh();
  show(0);
  const frame = document.querySelector('.frame').getBoundingClientRect();
  if (fromGrid || frame.top < 0 || frame.bottom > innerHeight) gallery.scrollIntoView({ block: 'start' });
  if (fromGrid) el('enlarge').focus({ preventScroll: true });
}
layouts.forEach((item, i) => {
  const { key, row, short, parts, label, desc, coverage, corner } = item;
  const b = document.createElement('button');
  b.setAttribute('aria-label', label + ', ' + desc);
  b.innerHTML =
    '<span>' +
    short +
    '</span><span>' +
    row.map(tiny).join('') +
    '<em>' +
    parts +
    '</em></span><i aria-hidden="true"></i>';
  b.addEventListener('click', () => selectLayout(i));
  control.appendChild(b);
  const view = document.createElement('button');
  view.innerHTML = '<img alt=""><b>' + label + '</b><small>' + coverage + '</small>';
  view.querySelector('img').loading = 'lazy';
  view.setAttribute('aria-label', 'View ' + label + ', ' + coverage);
  view.onclick = () => selectLayout(i, true);
  el('rooms').appendChild(view);
  const filter = document.createElement('button');
  filter.innerHTML = corner ? 'L-shaped' : key === '3' ? '3 seats' : short + ' <span>· ' + parts + '</span>';
  filter.onclick = () => {
    curr = i;
    remember();
    updateList();
  };
  el('layoutFilter').appendChild(filter);
});
function split(n) {
  el('slider').value = n;
  el('s3').style.setProperty('--split', n + '%');
  el('s3').classList.toggle('whole', n === 0 || n === 100);
  el('s3').querySelector('.left').hidden = n < 19;
  el('s3').querySelector('.right').hidden = n > 81;
  el('slider').setAttribute('aria-valuetext', n + '% before, ' + (100 - n) + '% after');
  all('[data-percent]').forEach((b) =>
    b.setAttribute('aria-pressed', +b.dataset.percent === 50 ? n > 0 && n < 100 : n === +b.dataset.percent),
  );
}
el('slider').oninput = (e) => split(+e.target.value);
all('[data-percent]').forEach((b) => (b.onclick = () => split(+b.dataset.percent)));
function fillDetails(p) {
  const turned = p.id === 'vase-stone' || p.id.startsWith('dew-');
  const grid = el('detailGrid');
  grid.replaceChildren();
  grid.classList.toggle('dew', p.id.startsWith('dew-'));
  for (const [i, d] of p.details.entries()) {
    const [x, y, w, h, label] = d,
      box = document.createElement('div'),
      img = document.createElement('img'),
      text = document.createElement('span');
    img.src = shopPhoto(p);
    img.alt = p.name + ' in ' + p.colour + ' · ' + label;
    text.textContent = label;
    if (p.id === 'sprig-ivory' && i === 0) {
      text.append(document.createElement('br'), document.createTextNode('Green reflection'));
    }
    box.append(img, text);
    grid.append(box);
    const update = () => {
      const bw = box.clientWidth,
        bh = box.clientHeight;
      if (!img.naturalWidth || !bw || !bh) return;
      const r = Math.max(
        bw / (turned ? h : w),
        bh / (turned ? w : h),
        bw / (turned ? img.naturalHeight : img.naturalWidth),
        bh / (turned ? img.naturalWidth : img.naturalHeight),
      );
      const nx = x + w / 2,
        ny = y + h / 2;
      const cx = turned ? ny : nx,
        cy = turned ? img.naturalWidth - nx : ny;
      const clamp = (a, m) => Math.max(Math.min(a, 0), m);
      const dx = clamp(bw / 2 - cx * r, bw - r * (turned ? img.naturalHeight : img.naturalWidth));
      const dy = clamp(bh / 2 - cy * r, bh - r * (turned ? img.naturalWidth : img.naturalHeight));
      img.style.width = img.naturalWidth * r + 'px';
      img.style.height = img.naturalHeight * r + 'px';
      img.style.left = dx + 'px';
      img.style.top = dy + (turned ? img.naturalWidth * r : 0) + 'px';
      img.style.transform = turned ? 'rotate(-90deg)' : 'none';
    };
    img.onload = update;
    box.refresh = update;
    update();
  }
}
function syncDetail() {
  for (const box of el('detailGrid').children) box.refresh();
}
new ResizeObserver(syncDetail).observe(el('detailGrid'));
function caption(i) {
  const l = layouts[curr];
  return [
    l.label + ' · ' + l.coverage + '.' + (product.roomNote && !product.finish ? ' ' + product.roomNote : ''),
    product.detail,
    'Slide to compare the same ' + (l.corner ? 'sectional' : 'layout') + ' with and without covers.',
    'Standard panel size. Measure each seat, back and armrest.',
    product.tip,
    'The dots face the sofa to help hold the cover in place.',
  ][i];
}
function sourceLinks() {
  el('flat').alt =
    product.name + ' in ' + product.colour + ' · Illustrated seat panel, 22 inches wide by 27 inches deep.';
  el('panelThumb').src = el('flat').src = '/sofa-assets/panels/' + product.id + '.webp';
  el('afterThumb').src = el('after').src = hero.src;
  el('after').alt = hero.alt;
  el('beforeThumb').src = el('before').src = '/sofa-assets/before/' + product.before[curr] + '.webp';
  el('before').alt = 'Uncovered ' + layouts[curr].desc.toLowerCase();
  split(32);
}
function diagram(kind) {
  const l = layouts[curr],
    isFit = kind === 'measure';
  el('layoutDiagram').hidden = isFit;
  el('measureDiagram').hidden = !isFit;
  el('guideTitle').textContent = isFit ? 'How to measure' : 'Seats & layout';
  el('guideCopy').textContent = isFit
    ? l.corner
      ? 'A and B mark the full lengths of the two sides, including the corner. Measure seat depth, back height and both outer armrests. Share a photo for a fit check.'
      : 'Measure each sofa and chair. A is the inside seat width, B the seat depth, C the back width and D the back height. Include both armrests on each piece of furniture.'
    : l.desc +
      '. ' +
      (l.corner
        ? 'Share a photo of the corner for a custom fit.'
        : 'Ask the shop to confirm how the seat and back panels will be cut.');
  openDialog(kind);
}
el('measureLink').onclick = () => diagram('measure');
el('closeGuide').onclick = () => el('guide').close();
el('stepNext').onclick = () => show((index + 1) % slideCount());
el('stepPrev').onclick = () => show((index + slideCount() - 1) % slideCount());
el('s2').onclick = () => el('actual').click();
el('s4').onclick = () => diagram('measure');

const allTabs = all('.strip button');
const backingTab = allTabs.find((b) => b.getAttribute('aria-controls') === 's6');
let strip = allTabs,
  view = 0;
const slideCount = () => strip.length;
function show(pos) {
  const tab = strip[pos];
  const i = Number(tab.getAttribute('aria-controls').slice(1)) - 1;
  view = i;

  el('gripPhoto').hidden = i !== 5;
  el('fabricPrompt').hidden = i !== 0;
  el('fabricPrompt').textContent = product.antiSkid
    ? 'See the anti-skid backing'
    : product.finish
      ? 'See the real embossing'
      : 'See the fabric and edges';
  el('fabricPrompt').onclick = () => focusSlide(1);
  index = pos;
  all('.slide').forEach((s) => (s.hidden = s.id !== tab.getAttribute('aria-controls')));
  el('scrub').hidden = i !== 2;
  el('paletteCaption').hidden = i !== 4;
  el('actual').hidden = i !== 1;
  el('measureLink').hidden = i !== 3;
  if (i === 1) syncDetail();
  allTabs.forEach((b) => b.setAttribute('aria-pressed', tab === b));
  el('enlarge').hidden = i !== 0 && i !== 4;
  el('enlarge').setAttribute(
    'aria-label',
    'Enlarge ' + layouts[curr].label + ' ' + (i === 4 ? 'styling' : 'room') + ' view',
  );
  el('caption').textContent = caption(i);
  el('page').textContent = pos + 1 + ' / ' + slideCount();
}
function focusSlide(i) {
  show(i);
  const g = document.querySelector('.gallery');
  if (g.getBoundingClientRect().top < 0 || g.getBoundingClientRect().bottom > innerHeight)
    g.scrollIntoView({ block: 'start' });
  strip[i].focus({ preventScroll: true });
}
allTabs.forEach((b) => {
  b.onclick = () => show(strip.indexOf(b));
  b.onkeydown = (e) => {
    const i = strip.indexOf(b);
    if (['ArrowRight', 'ArrowLeft'].includes(e.key)) {
      e.preventDefault();
      focusSlide((i + (e.key === 'ArrowRight' ? 1 : slideCount() - 1)) % slideCount());
    }
  };
});
let start = null;
document.querySelector('.frame').addEventListener(
  'touchstart',
  (e) => {
    start = view !== 2 && e.touches.length === 1 ? e.touches[0] : null;
  },
  { passive: true },
);
document.querySelector('.frame').addEventListener('touchend', (e) => {
  if (!start) return;
  const d = e.changedTouches[0].clientX - start.clientX;
  if (Math.abs(d) > 50 && Math.abs(d) > Math.abs(start.clientY - e.changedTouches[0].clientY))
    show((index + (d < 0 ? 1 : slideCount() - 1)) % slideCount());
  start = null;
});
el('showLayout').onclick = () => diagram('layout');
el('showSize').onclick = () => diagram('measure');

function fabricPhoto(p) {
  const aspect = p.photoAspect;
  for (const id of ['fullFabric', 'fabricThumb']) {
    const holder = el(id);
    holder.classList.toggle('turned', p.id === 'vase-stone');
    holder.innerHTML =
      '<div class="panel" style="aspect-ratio:' +
      aspect +
      ';--inv-ratio:' +
      1 / aspect +
      '"><div class="origin" style="width:100%;height:100%;left:0;top:0"><img src="' +
      shopPhoto(p) +
      '" alt="' +
      p.name +
      ' in ' +
      p.colour +
      ', shop photograph"></div></div>';
  }
  el('photoTitle').textContent = p.name + ' · ' + p.colour;
  el('fabricView').style.setProperty('--aspect', aspect);
}
function enlargeFabric(active) {
  const box = el('fabricScroll');
  box.classList.toggle('zoomed', active);
  el('fabricZoom').setAttribute('aria-pressed', active);
  el('fabricZoom').textContent = active ? 'Fit photo' : 'Zoom in';
  box.scrollLeft = (box.scrollWidth - box.clientWidth) / 2;
  box.scrollTop = (box.scrollHeight - box.clientHeight) / 2;
}
el('fabricZoom').onclick = el('fullFabric').onclick = () =>
  enlargeFabric(!el('fabricScroll').classList.contains('zoomed'));
el('inspectLink').onclick = el('actual').onclick = () => {
  openDialog('fabric');
  enlargeFabric(false);
};
el('close').onclick = () => el('fabricView').close();
function zoomView(active) {
  const box = el('zoomArea');
  box.classList.toggle('zoomed', active);
  el('zoom').textContent = active ? 'Fit room' : 'Zoom in';
  el('zoom').setAttribute('aria-pressed', active);
  box.scrollLeft = (box.scrollWidth - box.clientWidth) / 2;
  box.scrollTop = (box.scrollHeight - box.clientHeight) / 2;
}
el('enlarge').onclick =
  hero.onclick =
  styleRoom.onclick =
    () => {
      const img = view === 4 ? styleRoom : hero;
      el('fullImage').src = img.src;
      el('fullImage').alt = img.alt;
      el('fullTitle').textContent = layouts[curr].label + ' · ' + (view === 4 ? 'Style' : 'Sofa');
      el('fullNote').textContent = layouts[curr].coverage;
      openDialog(view === 4 ? 'style' : 'room');
      zoomView(false);
    };
el('exitRoom').onclick = () => el('roomView').close();
el('zoom').onclick = el('fullImage').onclick = () => zoomView(!el('zoomArea').classList.contains('zoomed'));
all('.opts button').forEach((b, i) =>
  b.addEventListener('click', () => {
    larger = i === 1;
    syncUrl();
    enquiry();
  }),
);
function enquiry() {
  const { key, arms, corner, short, parts } = layouts[curr];
  const target = corner
    ? 'an L-shaped sectional'
    : key === '3'
      ? 'one three-seater'
      : short + ' (' + parts + ')';
  all('.opts button').forEach((b, i) => b.setAttribute('aria-pressed', Boolean(i) === larger));
  const fit = corner
    ? ' Share a photo and the lengths of both sides so we can check the corner fit.'
    : larger
      ? ' Share a photo and your measurements so we can check.'
      : ' Larger sizes may be available on request.';
  el('stock').textContent = (larger ? 'Larger sizes depend on stock.' : 'Standard size per panel.') + fit;
  el('message').textContent =
    'Hello Ishwar Handloom, I’m interested in the ' +
    product.name +
    ' ' +
    (product.antiSkid ? 'anti-skid ' : '') +
    (product.antiSkid && !product.materialConfirmed ? '' : product.material.toLowerCase() + ' ') +
    'sofa cover in ' +
    product.colour +
    ' for ' +
    target +
    '. ' +
    (larger
      ? 'Do you have a size larger than 22 × 27 inches?'
      : 'I’m considering the 22 × 27 inch panel size.') +
    ' Please include seat and back covers and one cover for each of the ' +
    arms +
    (corner ? ' outer' : '') +
    ' armrests.' +
    (corner
      ? ' I can share a photo and measurements of both sides and the corner.'
      : larger
        ? ' I can share measurements and a sofa photo.'
        : '') +
    ' Please confirm fit, what’s included, availability and the total price for the set.';
  const link = new URL('https://wa.me/919013282866');
  link.searchParams.set('text', el('message').textContent);
  el('ask').href = contact.href = link.href;
  el('copied').textContent = 'Review the message before sending it in WhatsApp.';
}
function refresh() {
  const { key, row, desc, corner, coverage, label } = layouts[curr];
  const room = roomPath(product, key),
    style = roomPath(product, key, 'styling');
  const alt =
    desc +
    ' in ' +
    product.name +
    ' ' +
    product.colour +
    ' ' +
    product.material.toLowerCase() +
    '. ' +
    coverage +
    '.';
  const set = (id, src, alt) => {
    if (id.getAttribute('src') !== src) id.src = src;
    id.alt = alt;
  };
  set(hero, room, alt);
  coverTags(el('s1'), product);
  set(styleRoom, style, 'Styling suggestion. ' + alt);
  set(el('thumb1'), room, '');
  set(el('thumb5'), style, '');
  el('compareName').textContent = product.name + ' / ' + product.colour;
  all('#rooms img').forEach((img, i) => set(img, roomPath(product, layouts[i].key, 'cards'), ''));
  sourceLinks();
  el('miniPalette').innerHTML = product.palette.map((c) => '<i style="background:#' + c + '"></i>').join('');
  el('colourBar').innerHTML = product.accents
    .map((a, i) => '<span><i style="background:#' + product.palette[i] + '"></i>' + a + '</span>')
    .join('');
  for (const selector of ['.list button', '#rooms button'])
    all(selector).forEach((b, i) => b.setAttribute('aria-pressed', i === curr));
  el('summary').innerHTML =
    (corner ? 'L-shaped sectional · Custom fit' : desc) + '<span>' + coverage + '</span>';
  el('furniture').className = corner ? 'corner' : row.length === 4 ? 'four' : '';
  el('furniture').innerHTML = row
    .map(
      (n) =>
        '<figure style="--weight:' +
        (40 + n * 58) +
        '">' +
        illustration(n) +
        (corner ? '' : '<figcaption>' + (n === 1 ? 'Chair' : n + '-seater') + '</figcaption>') +
        '</figure>',
    )
    .join('');

  el('seats').textContent = label;
  el('furnames').textContent = corner
    ? 'One cover on each outer armrest'
    : row.length === 1
      ? 'Seat, backrest and two armrest covers'
      : coverage;
  el('measureDiagram').querySelector('svg').outerHTML = corner ? measureCorner : straight;
  el('measureDiagram').querySelector('.desc:last-child').textContent = corner
    ? 'Check corner fit with the shop.'
    : 'Larger sizes subject to availability.';
  enquiry();
}
el('openDraft').onclick = () => {
  el('draft').hidden = !el('draft').hidden;
  el('openDraft').setAttribute('aria-expanded', !el('draft').hidden);
  el('openDraft').textContent = el('draft').hidden ? 'Preview WhatsApp enquiry' : 'Hide enquiry';
  if (!el('draft').hidden) el('draft').scrollIntoView({ block: 'nearest' });
};
el('copy').onclick = async () => {
  try {
    await navigator.clipboard.writeText(el('message').textContent);
    el('copied').textContent = 'Message copied.';
  } catch {
    const r = document.createRange();
    r.selectNodeContents(el('message'));
    const sel = getSelection();
    sel.removeAllRanges();
    sel.addRange(r);
    el('copied').textContent = 'Message selected. Use Copy on your device.';
  }
};

const available = ranges.filter((x) => products.some((p) => p.range === x));
el('rangeWrap').hidden = available.length < 2;
for (const style of new Set(products.map((p) => p.style))) el('pattern').add(new Option(style, style));
el('range').innerHTML =
  '<option value="">All ranges</option>' + available.map((x) => '<option>' + x + '</option>').join('');
const groupOf = (p) => groups.find((g) => g.includes(p));
const choice = (g) => g.find((p) => p === chosen.get(p.name)) || g[0];
const love =
  '<svg viewBox="0 0 24 24" aria-hidden="true" stroke="currentColor" stroke-width="1.6" width="20" height="20"><path d="M12 20.6L3.6 12.2C-1.8 6.4 6 0 12 6.5C18 0 25.8 6.4 20.4 12.2Z"/></svg>';
function save(id) {
  saved.has(id) ? saved.delete(id) : saved.add(id);
  try {
    localStorage.setItem('ih-sofa-saved', JSON.stringify([...saved]));
  } catch {}
  showSaved();
}
function showSaved() {
  el('savedCount').textContent = saved.size;
  all('[data-save]').forEach((b) => {
    b.setAttribute('aria-pressed', saved.has(b.dataset.save));
    if (b === el('saveDetail')) b.innerHTML = love + (saved.has(product.id) ? 'Saved' : 'Save');
  });
}
function remember() {
  try {
    sessionStorage.setItem('ih-layout', layouts[curr].key);
  } catch {}
}

const filters = ['range', 'pattern', 'fabric'];
const filterToggle = el('filterToggle');
filterToggle.onclick = () =>
  filterToggle.setAttribute('aria-expanded', filterToggle.getAttribute('aria-expanded') !== 'true');
for (const value of new Set(products.map(fabricName))) el('fabric').add(new Option(value, value));
function filteredGroups() {
  return groups
    .map((g) =>
      g.filter(
        (p) =>
          (!bookmarks || saved.has(p.id)) &&
          (!el('range').value || el('range').value === p.range) &&
          (!el('pattern').value || el('pattern').value === p.style) &&
          (!el('fabric').value || el('fabric').value === fabricName(p)),
      ),
    )
    .filter((g) => g.length);
}
function choose(p) {
  chosen.set(p.name, p);
}
function colourButtons(holder, items, p, onchange) {
  holder.replaceChildren();
  items.forEach((q) => {
    const tag = document.createElement(items.length === 1 ? 'span' : 'button');
    tag.className = 'swatch';
    tag.innerHTML = swatch(q);
    if (items.length > 1) {
      tag.setAttribute('aria-pressed', p === q);
      tag.setAttribute('aria-label', q.name + ' in ' + q.colour);
      tag.onclick = () => onchange(q);
    }
    holder.append(tag);
  });
}
function displayCards() {
  const key = layouts[curr].key;

  el('heading').textContent = bookmarks ? 'Saved sofa covers' : 'Sofa covers';
  el('savedNav').setAttribute('aria-pressed', bookmarks);
  el('rangeHeading').textContent = (el('range').value || 'All ranges') + ' / ' + layouts[curr].label;
  all('#layoutFilter button').forEach((b, i) => b.setAttribute('aria-pressed', i === curr));
  const active = filters.map((id) => el(id).value).filter(Boolean);
  filterToggle.textContent = active.join(' · ') || 'Filter by range, fabric or pattern';
  const items = filteredGroups();
  const total = items.flat().length;
  el('count').textContent =
    items.length +
    (items.length === 1 ? ' design' : ' designs') +
    ' · ' +
    total +
    (total === 1 ? ' colour option' : ' colour options');
  el('reset').hidden = !bookmarks && !filters.some((f) => el(f).value);
  el('empty').hidden = !!items.length;
  el('empty').textContent =
    bookmarks && !saved.size
      ? 'Tap the heart beside a colour to save it here.'
      : 'No matches. Clear filters to see all designs.';
  el('cards').replaceChildren();

  items.forEach((group, cardIndex) => {
    const article = document.createElement('article');
    article.className = 'card';
    article.innerHTML =
      '<a class="cardLink"><img alt="" width="1536" height="1024"><div class="info"><h2></h2><small></small></div></a><button class="save">' +
      love +
      '</button><div class="chips"></div>';
    const anchor = article.querySelector('a'),
      saveBtn = article.querySelector('button');
    function paint(p) {
      choose(p);
      anchor.href = pageUrl(p);
      anchor.onclick = (e) => {
        if (e.ctrlKey || e.shiftKey || e.metaKey || e.altKey) return;
        e.preventDefault();
        history.replaceState({ scroll: scrollY, focus: p.id }, '', location.href);
        history.pushState({ fromList: true }, '', anchor.href);
        route();
      };
      anchor.setAttribute('aria-label', 'Open ' + p.name + ' in ' + p.colour + ' · ' + layouts[curr].label);
      const photo = article.querySelector('img');
      photo.loading = cardIndex < 3 ? 'eager' : 'lazy';
      photo.src = roomPath(p, key, 'cards');
      article.querySelector('img').alt =
        p.colour + ' ' + p.material.toLowerCase() + ' covers · ' + layouts[curr].label;
      article.querySelector('h2').textContent = p.name;
      coverTags(anchor, p);
      if (p.range === 'Premium')
        anchor.setAttribute(
          'aria-label',
          anchor.getAttribute('aria-label') + ' · Premium' + (p.antiSkid ? ' · Anti-skid' : ''),
        );
      article.querySelector('small').textContent =
        p.range === 'Premium'
          ? (p.materialScope === 'finish' ? 'Plush finish' : fabricName(p)) + ' · 22 × 27 in'
          : p.range + ' · ' + fabricName(p) + ' · 22 × 27 in';
      saveBtn.dataset.save = p.id;
      saveBtn.setAttribute('aria-label', 'Save ' + p.name + ' in ' + p.colour);
      saveBtn.setAttribute('aria-pressed', saved.has(p.id));
      saveBtn.onclick = () => {
        save(p.id);
        if (bookmarks) displayCards();
      };

      colourButtons(article.querySelector('.chips'), group, p, (q) => {
        paint(q);
        article.querySelector('[aria-pressed="true"].swatch').focus({ preventScroll: true });
      });
    }
    paint(choice(group));
    el('cards').append(article);
  });
  showSaved();
}
function openProduct(p, keepPosition = false) {
  choose(p);
  product = p;
  document.title = p.name + ' · ' + p.colour + ' | Ishwar Handloom';
  if (p.range === 'Premium')
    el('tag').replaceChildren(premiumBadge(), document.createTextNode(' / ' + p.style));
  else el('tag').textContent = p.range + ' / ' + p.style;
  el('name').textContent = p.name;
  el('productLabel').textContent = p.name + ' in ' + p.colour;
  el('rangeLabel').textContent = p.range;
  el('typeLabel').textContent = fabricName(p) + ' sofa cover set';
  const grip = !!p.antiSkid;
  backingTab.hidden = !grip;
  const parent = backingTab.parentNode;
  parent.classList.toggle('gripStrip', grip);
  parent.insertBefore(backingTab, grip ? allTabs[1] : null);
  strip = all('.strip button').filter((b) => !b.hidden);
  el('s6').classList.toggle('sample', !!p.backingSample);
  el('s6').querySelector('.backLabel').textContent = p.backingSample ? 'Backing sample' : 'Shop photo';

  el('s2').classList.toggle('chevron', grip);
  el('gripShade').textContent = grip ? p.colour : '';
  if (grip) {
    el('gripFace').src = shopPhoto(p);
    el('gripFace').alt = p.colour + ' patterned front';
    el('gripPhoto').href = p.backingPhoto;
    all('#s6 .backCloth img, [aria-controls="s6"] img').forEach((img) => (img.src = p.backingPhoto));
  } else {
    el('gripFace').removeAttribute('src');
  }
  el('fabricDescription').textContent = grip && !p.materialConfirmed ? '' : p.material;
  el('fabricField').textContent = grip
    ? p.materialConfirmed
      ? 'Fabric and backing'
      : 'Backing'
    : p.materialScope === 'finish'
      ? 'Finish'
      : p.materialConfirmed === false
        ? 'Texture'
        : 'Material';
  el('fabricValue').textContent = grip
    ? (p.materialConfirmed ? p.material + ' · ' : '') + 'Anti-skid dots'
    : p.materialScope === 'finish'
      ? 'Soft plush pile'
      : fabricName(p);
  el('fabricNote').textContent = grip
    ? 'Shop photo · ' + p.colour
    : 'Shop photo · ' + p.material + (p.photoNote ? ' · ' + p.photoNote : '');
  el('s2').classList.toggle('textured', !grip && p.materialConfirmed === false);
  el('s2').classList.toggle(
    'compactFabric',
    p.id.startsWith('medallion-') || p.id.startsWith('ripple-') || p.material === 'Jute',
  );
  el('s2').classList.toggle('jute', p.material === 'Jute');
  el('s2').classList.toggle('petalMist', p.name === 'Petal Mist');
  el('printCopy').textContent =
    p.materialScope === 'finish'
      ? 'Rabbit Fur is our name for this plush finish. ' + p.description
      : p.description;
  const group = groupOf(p);

  const visible = productGroups();
  const position = visible.findIndex((g) => g.includes(p));
  el('position').textContent = position + 1 + ' / ' + visible.length;
  el('prev').disabled = el('next').disabled = visible.length === 1;
  el('back').textContent = bookmarks ? '← Saved covers' : '← All designs';
  el('back').href = pageUrl();
  el('savedNav').setAttribute('aria-pressed', bookmarks);
  el('saveDetail').dataset.save = p.id;
  el('saveDetail').setAttribute('aria-label', 'Save ' + p.name + ' in ' + p.colour);
  showSaved();
  colourButtons(el('shades'), group, p, (q) => {
    history.replaceState(history.state, '', pageUrl(q));
    openProduct(q, true);
    el('shades').querySelector('[aria-pressed=true]').focus({ preventScroll: true });
  });
  fabricPhoto(p);
  fillDetails(p);
  refresh();
  show(0);
  if (!keepPosition) {
    el('name').focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }
}

// Use one history entry per visit to a design. Changing the colour or layout
// updates the link without inserting intermediate choices into the Back stack.
function pageUrl(item) {
  const url = new URL(location.pathname, location.origin);
  if (theme && document.documentElement.dataset.theme) url.searchParams.set('theme', theme);
  url.searchParams.set('layout', layouts[curr].key);
  for (const id of filters) if (el(id).value) url.searchParams.set(id, el(id).value);
  if (bookmarks) url.searchParams.set('saved', '1');
  if (item && larger) url.searchParams.set('size', 'larger');
  url.hash = item ? item.id : bookmarks ? 'saved' : 'collection';
  return url;
}
function syncUrl() {
  const item = el('productView').hidden ? null : product;
  history.replaceState(history.state, '', pageUrl(item));
  if (item) el('back').href = pageUrl();
}
function updateList() {
  syncUrl();
  displayCards();
}
function productGroups() {
  const result = filteredGroups();
  return result.some((g) => g.includes(product)) ? result : groups;
}
function goGroup(step) {
  const visible = productGroups();
  const i = visible.findIndex((g) => g.includes(product));
  const p = choice(visible[(i + step + visible.length) % visible.length]);
  history.replaceState(history.state, '', pageUrl(p));
  openProduct(p);
}
el('prev').onclick = () => goGroup(-1);
el('next').onclick = () => goGroup(1);
el('saveDetail').onclick = () => {
  save(product.id);
  if (bookmarks) openProduct(product, true);
};
for (const id of filters) el(id).onchange = updateList;
function clearFilters() {
  for (const id of filters) el(id).value = '';
  bookmarks = false;
}
el('reset').onclick = () => {
  clearFilters();
  updateList();
};
el('savedNav').onclick = () => {
  const showSaved = el('collection').hidden || !bookmarks;
  clearFilters();
  bookmarks = showSaved;
  history.pushState({}, '', pageUrl());
  route();
};
el('compareNav').onclick = (e) => {
  e.preventDefault();
  el('compare').scrollIntoView();
};
el('back').onclick = (e) => {
  if (e.ctrlKey || e.shiftKey || e.metaKey || e.altKey) return;
  e.preventDefault();
  if (history.state?.fromList) history.back();
  else {
    history.replaceState({}, '', pageUrl());
    route();
  }
};
el('browseNav').onclick = el('return').onclick = (e) => {
  e.preventDefault();
  clearFilters();
  history.pushState({}, '', pageUrl());
  route();
};
const dialogs = {
  fabric: 'fabricView',
  room: 'roomView',
  style: 'roomView',
  measure: 'guide',
  layout: 'guide',
};
function openDialog(layer) {
  if (history.state?.layer !== layer) {
    const url = new URL(location.href);
    url.searchParams.set('preview', layer);
    url.searchParams.set('slide', index);
    history.pushState({ ...history.state, layer, slide: index }, '', url);
  }
  el(dialogs[layer]).showModal();
}
for (const dialog of all('dialog')) {
  dialog.addEventListener('close', () => {
    if (dialogs[history.state?.layer] === dialog.id && !dialog.open) history.back();
  });
}
function restoreDialog() {
  const url = new URL(location.href);
  const layer = history.state?.layer || url.searchParams.get('preview');
  if (!Object.hasOwn(dialogs, layer)) return;
  if (!history.state?.layer) {
    // A refresh may lose state while keeping the entry below the viewer.
    // A pasted link needs that underlying product entry created first.
    const tab = { room: 's1', style: 's5', fabric: 's2' }[layer];
    const requested = Number(url.searchParams.get('slide'));
    const slide = tab
      ? strip.findIndex((b) => b.getAttribute('aria-controls') === tab)
      : Number.isInteger(requested) && strip[requested]
        ? requested
        : 0;
    const state = { ...history.state, layer, slide };
    if (performance.getEntriesByType('navigation')[0]?.type === 'reload') {
      history.replaceState(state, '', url);
    } else {
      const base = new URL(url);
      base.searchParams.delete('preview');
      base.searchParams.delete('slide');
      history.replaceState(history.state, '', base);
      history.pushState(state, '', url);
    }
  }
  const { slide } = history.state;
  if (strip[slide]) show(slide);
  if (layer === 'measure' || layer === 'layout') diagram(layer);
  else if (layer === 'fabric') el('actual').click();
  else el('enlarge').click();
}
function route() {
  const query = new URLSearchParams(location.search);
  const id = location.hash.slice(1);
  const item = products.find((p) => p.id === id);
  const returning = !el('productView').hidden && !item;
  for (const dialog of all('dialog[open]')) dialog.close();
  let stored;
  try {
    stored = sessionStorage.getItem('ih-layout');
  } catch {}
  // Carry the last chosen layout back to the grid, including after a reload.
  const wanted = returning ? layouts[curr].key : query.get('layout') || stored;
  curr = Math.max(
    0,
    layouts.findIndex((l) => l.key === wanted),
  );
  larger = query.get('size') === 'larger';
  bookmarks = id === 'saved' || query.get('saved') === '1';
  for (const name of filters) el(name).value = query.get(name) || '';
  const requested = ranges.find((r) => id === 'range/' + r.toLowerCase());
  if (requested) el('range').value = requested;
  el('collection').hidden = !!item;
  el('productView').hidden = el('compareNav').hidden = !item;
  el('catalogue-status').hidden = true;
  if (item) {
    if (!el('draft').hidden) el('openDraft').click();
    openProduct(item);
    if (item.antiSkid && query.get('view') === 'backing') show(1);
    restoreDialog();
  } else {
    contact.href = general;
    document.title = 'Sofa covers | Ishwar Handloom';
    if (returning) syncUrl();
    displayCards();
    const focus = history.state?.focus;
    if (focus) {
      const last = products.find((p) => p.id === focus);
      const selected = chosen.get(last?.name)?.id || focus;
      const card = all('.cardLink').find((a) => a.hash === '#' + selected);
      card?.focus({ preventScroll: true });
    }
    window.scrollTo(0, history.state?.scroll || 0);
  }
}
history.scrollRestoration = 'manual';
window.addEventListener('popstate', () => {
  const dialog = document.querySelector('dialog[open]');
  if (dialog && !history.state?.layer) {
    dialog.close();
    return;
  }
  if (!el('productView').hidden && location.hash === '#' + product.id) {
    if (history.state?.layer) restoreDialog();
    return;
  }
  route();
});
route();
