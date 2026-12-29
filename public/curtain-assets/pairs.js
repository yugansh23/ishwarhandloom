'use strict'
const $=id=>document.getElementById(id)
const heart=$('saved').querySelector('svg').outerHTML
const url=new URL(location.href), params=url.searchParams
const filters={all:'All combinations',sheer:'Sheer centre',plain:'Plain centre'}
const mode=()=>Object.hasOwn(filters,params.get('view'))?params.get('view'):'all'
let saved=new Set(), only, size
const lengthKey='ih:combination-length'
const validLength=v=>['7','9'].includes(v)?v:''
// Clear first, so a failed write can never leave an older length behind.
function keepLength(){try{sessionStorage.removeItem(lengthKey);if(size)sessionStorage.setItem(lengthKey,size)}catch{}}
try{saved=new Set(JSON.parse(localStorage.getItem('ih-curated-v1')||'[]').filter(id=>ideas.some(x=>x.id===id)))}catch{}
let at=null
const title=r=>r.a.c+' <i>&amp;</i> '+(r.b.name==='Diamond Sheer'&&r.b.c==='White'?'White Diamond':r.b.c)
const names=r=>r.a.name+' · '+r.a.c+' + '+r.b.name+' · '+r.b.c
const alt=r=>r.a.c+' '+r.a.name+' on both sides of '+r.b.c+' '+r.b.name
const room=(r,small)=>'/curtain-assets/rooms/'+r.id+(small?'-sm':'')+'.webp'
function pin(id){return '<button class="pin" data-pin="'+id+'" aria-label="Save '+names(ideas.find(r=>r.id===id))+'" aria-pressed="'+saved.has(id)+'">'+heart+'</button>'}
function update(){
 $('saved').setAttribute('aria-pressed',only&&!at)
 $('saved').querySelector('b').textContent=saved.size
 $('saved').setAttribute('aria-label','Saved combinations, '+saved.size)
 document.querySelectorAll('[data-pin]').forEach(b=>{
 b.setAttribute('aria-pressed',saved.has(b.dataset.pin))
 if(b.classList.contains('saveText'))b.innerHTML=heart+(saved.has(b.dataset.pin)?'Saved':'Save this look')})
}
function match(){
 const q=$('search').value.toLowerCase().trim().split(/\s+/)
 let piece=params.get('piece');return ideas.filter(r=>(!piece||[r.a.id,r.b.id].includes(piece))&&(!only||saved.has(r.id))&&(mode()==='all'||mode()===(r.sheer?'sheer':'plain'))&&q.every(w=>names(r).toLowerCase().includes(w)))
}
function catalogueLinks(){
 document.querySelectorAll('a[href^="/curtains.html"]:not(.product):not(.pieces a)').forEach(a=>a.href=themed('/curtains.html'+(size?'?ft='+size:'')))
}
function sync(){
 catalogueLinks()
 if(size)params.set('ft',size)
 if(only)params.set('saved','1');else params.delete('saved')
 if($('search').value)params.set('q',$('search').value);else params.delete('q')
 url.hash=at?'look-'+at.id:''
 history.replaceState(at ? history.state : null,'',url.href)
}
function draw(){
 let rows=match()
 $('cards').innerHTML=rows.map((r,i)=>'<article><a href="#look-'+r.id+'" data-open="'+r.id+'"><span class="room-frame"><img class="room" '+(i>=4?'loading="lazy"':'')+' width="600" height="492" src="'+room(r,true)+'" alt="'+alt(r)+'"><span class="image-label">AI room preview</span></span><div class="cardhead"><h2>'+title(r)+'</h2><span aria-hidden="true">↗</span></div></a>'+pairLinks(r,size)+pin(r.id)+'</article>').join('')
 $('count').textContent=rows.length+(rows.length===1?' room':' rooms')
 $('empty').hidden=!!rows.length
 $('empty').querySelector('p').textContent=only?'Tap a heart on a room you like to keep it here.':'Try another colour or a shorter design name.'
 document.querySelectorAll('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.filter===mode()))
 update()
}
function filter(key,star=false){
 params.delete('piece');only=star;params.set('view',key);$('search').value=''
 if(at){at=null;dialogs.takeOrigin();sync();route();window.scrollTo(0,0)}else{sync();draw()}
}
function product(f,label){
 return '<a class="product" data-key="'+f.id+'" href="/curtains.html#'+f.id+'"><img src="/curtain-assets/'+f.id+'-'+(f.pic==='shop'?'shop':'swatch')+'.webp" alt=""><span><small>'+label+(f.pic==='shop'?' · Shop photo':' · Illustration')+'</small><b>'+f.name+' · '+f.c+'</b></span></a>'
}
function refreshSize(){
 document.querySelectorAll('.product').forEach((el,i)=>el.href=piecePage(at,i?at.b:at.a,size))
 document.querySelectorAll('[data-ft]').forEach(el=>el.setAttribute('aria-pressed',el.dataset.ft===size))
 $('ask').href='https://wa.me/919013282866?text='+encodeURIComponent('Hi Ishwar Handloom, could you help me with this combination? Curtain A (sides) is '+at.a.name+' in '+at.a.c+'. Curtain B (centre) is '+at.b.name+' in '+at.b.c+'. '+(size?'I need the '+size+' ft length. ':'I am considering 7 ft or 9 ft. ')+'Please share the prices, availability and how many panels I would need.')
 setEnquiry($('ask'))
}
function show(r){
 let group=match();if(!group.includes(r)||group.length<2)group=ideas
 let n=group.indexOf(r),last=group[(n+group.length-1)%group.length],next=group[(n+1)%group.length]
 $('one').innerHTML='<div class="toolbar"><a href="#" id="return">← Combinations</a><div class="buttons"><a href="#look-'+last.id+'" aria-label="Previous combination">← <span class="prevLabel">Previous</span></a><a href="#look-'+next.id+'">Next →</a></div></div>'+
 '<div class="spread"><figure><button class="room-frame" data-enlarge aria-label="Enlarge AI room preview"><img class="big" width="'+r.width+'" height="'+r.height+'" alt="'+alt(r)+'" src="'+room(r,false)+'"><span class="image-label">AI room preview</span></button><figcaption><button data-enlarge>View full size ↗</button></figcaption></figure>'+
 '<div class="info"><div class="eyebrow">'+(r.sheer?'Sheer centre':'Plain centre')+' · '+(n+1)+' of '+group.length+'</div><h1 tabindex="-1">'+title(r)+'</h1><p>'+r.t+'</p>'+
 product(r.a,'Curtain A · Sides')+product(r.b,'Curtain B · Centre')+
 '<div class="length"><b>Length for both</b><button data-ft="7">7 ft</button><button data-ft="9">9 ft</button></div>'+
 '<a class="button" id="ask" target="_blank" rel="noopener">Ask about both on WhatsApp ↗</a><p class="fine">Each panel is 4 ft wide when flat. The number of panels depends on your window. Ask for each curtain’s price separately.'+(r.sheer?' For independent use, hang the sheer behind the other curtains on a second rod.':'')+'</p>'+
 '<div class="hint"><button class="saveText" aria-pressed="false" data-pin="'+r.id+'"></button><a href="/curtains.html">Browse all curtains ↗</a></div></div></div>'
 $('return').href=url.pathname.split('/').pop()+url.search
 catalogueLinks();refreshSize();update()
 document.title=names(r)+' | Ishwar Handloom'
 $('one').querySelector('h1').focus({preventScroll:true})
 window.scrollTo(0,0)
}
function route(){
 // Restore the entry we arrived at before updating links, filters or drafts.
 url.href=location.href
 // The full-size view has its own URL. Keep the underlying room links
 // free of the preview parameter, including on a refreshed or shared view.
 const preview=params.get('preview')
 params.delete('preview')
 if(!url.hash&&ideas.some(r=>r.id===preview))url.hash='look-'+preview
 only=params.get('saved')==='1'
 // A fresh link sets the length from its address. After that the length
 // last chosen carries to the list and the next room, including through
 // Back and Forward, so one room never falls back to an older choice.
 const asked=validLength(params.get('ft'))
 if(size===undefined){
  // Back, Forward and refresh can load an address older than the last
  // choice, so they keep the length this tab last showed.
  let kept=''
  try{if(['back_forward','reload'].includes(performance.getEntriesByType('navigation')[0]?.type))kept=validLength(sessionStorage.getItem(lengthKey))}catch{}
  size=kept||asked
 }else if(!size)size=asked
 keepLength()
 if(size)params.set('ft',size)
 $('search').value=params.get('q')||''
 catalogueLinks()
 const incoming=ideas.find(r=>'#look-'+r.id===url.hash)
 at=incoming||null
 // Keep the address in step with the carried length. A full-size view keeps its own address.
 if(size!==asked&&!preview)history.replaceState(history.state,'',url.href)
 $('list').hidden=!!at;$('one').hidden=!at
 if(at){show(at);return}
 setEnquiry(null)
 $('one').replaceChildren()
 document.title='Curtain combinations · Ishwar Handloom'
 draw()
 const {listItem,listY}=dialogs.takeOrigin()
 if(listItem){
  const anchor=[...document.querySelectorAll('[data-open]')].find(a=>a.dataset.open===listItem)
  anchor?.focus({preventScroll:true})
  window.scrollTo(0,listY)
 }else window.scrollTo(0,0)
}
// A page restored from the back/forward cache shows its own length again.
addEventListener('pageshow',e=>{if(e.persisted)keepLength()})
$('filters').innerHTML=Object.entries(filters).map(([k,v])=>'<button data-filter="'+k+'">'+v+'</button>').join('')
$('search').oninput=()=>{params.delete('piece');params.set('view','all');sync();draw()}
$('saved').onclick=()=>{filter('all',!!at||!only);window.scrollTo(0,0)}
$('reset').onclick=()=>{filter('all');window.scrollTo(0,0)}
document.addEventListener('click',e=>{
 const link=e.target.closest('[data-open],#one .toolbar a')
 if(link){
  if(e.button!==0||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey)return
  e.preventDefault()
  if(link.id==='return'){dialogs.backToList(link.href);return}
  dialogs.visit(link.href,link.dataset.open)
  return
 }
 const b=e.target.closest('[data-pin],[data-filter],[data-ft]');if(!b)return
 const {pin,filter:key,ft}=b.dataset
 if(pin){
  if(saved.has(pin))saved.delete(pin);else saved.add(pin)
  try{localStorage.setItem('ih-curated-v1',JSON.stringify([...saved]))}catch{}
  if(!at&&only)draw();else update()
 }
 if(key)filter(key,only)
 if(ft){size=ft;keepLength();sync();refreshSize();$('return').href=url.pathname.split('/').pop()+url.search}
})
const viewer=$('room-view')
const scroller=viewer.querySelector('.room-scroll')
function actualSize(on){
 scroller.classList.toggle('actual',on)
 $('actual').textContent=on?'Fit to screen':'Actual size'
 $('actual').setAttribute('aria-pressed',on)
 if(on){
  scroller.scrollLeft=(scroller.scrollWidth-scroller.clientWidth)/2
  scroller.scrollTop=(scroller.scrollHeight-scroller.clientHeight)/2
 }
}
const dialogs=dialogHistory({'room-view':()=>{
 if(!at)return
 const img=scroller.querySelector('img')
 img.src=room(at,false)
 img.alt=alt(at)
 actualSize(false)
 viewer.showModal()
}},route)
function enlarge(){
 const full=new URL(url)
 full.hash=''
 full.searchParams.set('preview',at.id)
 dialogs.open('room-view',full.href)
}
$('one').addEventListener('click',e=>{
 if(e.target.closest('[data-enlarge]'))enlarge()
})
$('room-close').onclick=()=>viewer.close()
$('actual').onclick=()=>actualSize(!scroller.classList.contains('actual'))
viewer.onclick=e=>{if(e.target===viewer)viewer.close()}
if('scrollRestoration' in history)history.scrollRestoration='manual'
route()
if(at&&!location.hash&&!history.state?.curtainDialogs){
 // A pasted preview needs a room beneath it. On refresh the room is
 // already in history, even if the browser dropped the active state.
 if(performance.getEntriesByType('navigation')[0]?.type==='reload'){
  history.replaceState({...history.state,curtainDialogs:['room-view']},'',location.href)
 }else{
  history.replaceState(null,'',url.href)
  enlarge()
 }
}
dialogs.restore()
document.getElementById('catalogue-status').hidden=true
