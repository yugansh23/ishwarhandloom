'use strict';
const $=(s,root=document)=>root.querySelector(s), $$=(s,root=document)=>[...root.querySelectorAll(s)];
const product=$('#product'), listing=$('#listing');
const byId=Object.fromEntries(list.map(d=>[d.id,d]));
const colours=Object.fromEntries(list.map(d=>[d.id,0]));
const names=['Room','Fabric','Hanging','Sizes','Styling'];
const key='ih:curtains:choices-v2';
let range='all';
const inRange=d=>range==='all'||d.range.toLowerCase()===range;
const productTitle=d=>d.name+(d.look?' <em>('+d.look+')</em>':'')+(d.blackout100?' <strong>100% Blackout Curtains</strong>':'');
const lengthKey='ih:curtain-length';
let saved=Object.create(null),selectedLength=0,opening=true,active=null,filter='All designs',onlySaved=false,slide=0,prevY=0;
try{const remembered=JSON.parse(localStorage.getItem(key)||'{}');
 for(const d of list)if(d.colours.includes(remembered[d.id])){saved[d.id]=d.colours.indexOf(remembered[d.id]);colours[d.id]=saved[d.id]}}catch{}
const icon=id=>`<svg aria-hidden="true"><use href="#${id}"></use></svg>`;
const links=d=>'#'+d.id+'/'+d.colours[colours[d.id]].toLowerCase().replaceAll(' ','-')+(selectedLength?'/'+selectedLength+'ft':'');
const has=d=>saved[d.id]===colours[d.id];
const announce=s=>$('#live').textContent=s;
const lengthOptions=()=>[7,9].map(n=>`<button class="size" data-length="${n}" aria-pressed="${selectedLength===n}"><b>${n} ft</b><small>${n*12} inches</small></button>`).join('');
const palette=d=>`<div class="choices ${d.colours.length>4?"many":""}" role="group" aria-label="${d.name} colours">${d.colours.map((c,i)=>`<button class="tile" data-label="${c}" data-index="${i}" aria-label="${d.name}, ${c}" aria-pressed="${i===colours[d.id]}"><img loading="lazy" src="${swatchFor(d,i)}" alt=""></button>`).join('')}</div>`;
const fav=d=>`<button class="fav" aria-pressed="${has(d)}" aria-label="Save ${d.name} in ${d.colours[colours[d.id]]}">${icon('heart')}</button>`;
function writeLabel(d){
 const count=Object.keys(saved).length;
 $('.badge').hidden=!count;$('.badge').textContent=count;
 $('.save-toggle').setAttribute('aria-pressed',onlySaved);
 if(!d)return;
 for(const node of $$('.fav',card(d)).concat(active===d?$$('.fav',product):[])){
 node.setAttribute('aria-pressed',has(d));node.setAttribute('aria-label','Save '+d.name+' in '+d.colours[colours[d.id]]);
 }
}
function save(d){
 const remove=has(d);
 if(remove)delete saved[d.id];else saved[d.id]=colours[d.id];
 try{localStorage.setItem(key,JSON.stringify(Object.fromEntries(Object.keys(saved).map(id=>[id,byId[id].colours[saved[id]]]))))}catch{}
 writeLabel(d);updateFilters();
 announce(d.name+(remove?' removed from saved.':' saved in '+d.colours[colours[d.id]]+'.'));
}
function card(d){return $('#card-'+d.id)}
const styles = [
  {
    "title": "Quiet Luxury",
    "key": "quiet",
    "copy": "Tonal leaves, cream and soft highlights for a calm room.",
    "cover": "willow-trail",
    "index": 0,
    "slug": "quiet-luxury"
  },
  {
    "title": "Hotel Luxe",
    "key": "hotel",
    "copy": "Rich folds, smooth finishes and a hint of shine.",
    "cover": "fine-fleck",
    "index": 1,
    "slug": "hotel-luxe"
  },
  {
    "title": "Soft Pastels",
    "key": "pastels",
    "copy": "Mint, blush and powder blue with delicate florals.",
    "cover": "lotus-trail",
    "index": 1,
    "slug": "soft-pastels"
  },
  {
    "title": "Indian Heritage",
    "key": "heritage",
    "copy": "Butis, leaf motifs and borders for warm wood interiors.",
    "cover": "buti",
    "index": 0,
    "slug": "indian-heritage"
  },
  {
    "title": "Modern Minimalist",
    "key": "minimal",
    "copy": "Simple solids, crisp lines and open diamond mesh.",
    "cover": "diamond-sheer",
    "index": 1,
    "slug": "modern-minimalist"
  },
  {
    "title": "Tropical Living",
    "key": "tropical",
    "copy": "Leafy trails and coastal colours to bring the garden in.",
    "cover": "botanical-leaf",
    "index": 1,
    "slug": "tropical-living"
  },
  {
    "title": "Boho Chic",
    "key": "boho",
    "copy": "Open weaves, geometric repeats and relaxed texture.",
    "cover": "ivory-loop-sheer",
    "index": 0,
    "slug": "boho-chic"
  },
  {
    "title": "Soft Glamour",
    "key": "glam",
    "copy": "Light-catching flowers, fine outlines and decorative prints.",
    "cover": "silver-blossom",
    "index": 0,
    "slug": "soft-glamour"
  }
];
let styleKey='', exactLook=''
const slugFor=s=>s.toLowerCase().replace(/ +/g,'-')
const selectedStyle=()=>styles.find(g=>g.key===styleKey)
const styleLabel=()=>exactLook||selectedStyle()?.title||''
function matchesStyle(d, key, name) {
 const group=styles.find(g=>g.key===key||g.title===name)
 return group ? d.collections.includes(group.key) : !name || d.look===name
}
const isLook=d=>matchesStyle(d,styleKey,exactLook)
const activePattern=d=>filter==='All designs'||filter===d.group
const isSavedMatch=d=>!onlySaved||d.id in saved
const matchesOthers=d=>inRange(d)&&isSavedMatch(d)&&activePattern(d)
const looks=[...new Set([...styles.map(s=>s.title), ...list.map(d=>d.look).filter(Boolean)])].sort()
function stylePath(){
 const head=exactLook?'#look/'+slugFor(exactLook):styleKey?'#style/'+selectedStyle().slug:range==='all'?'#curtains':'#range/'+range
 const tail=[]
 if((styleKey||exactLook)&&range!=='all')tail.push(range)
 if(filter!=='All designs')tail.push('pattern',slugFor(filter))
 if(onlySaved)tail.push('saved')
 return [head,...tail].join('/')
}
function readList(route){
 const [id,value]=route
 const group=['style','look'].includes(id)&&styles.find(s=>s.slug===value)
 styleKey=group?.key||''
 exactLook=!group&&id==='look'?looks.find(s=>slugFor(s)===value)||'':''
 const mode=route.slice(id==='curtains'?1:2)
 range=id==='range'&&['regular','premium'].includes(value)?value:mode.find(k=>['regular','premium'].includes(k))||'all'
 onlySaved=mode.includes('saved')
 const pos=mode.indexOf('pattern')
 filter=pos>=0?list.find(d=>slugFor(d.group)===mode[pos+1])?.group||'All designs':'All designs'
 closeProduct();if(onlySaved)for(const k in saved)choose(byId[k],saved[k]);updateFilters()
}
function refreshStyle(){
 const label=styleLabel()
 $('#style-text').textContent=label||'Shop by style'
 $('#style-open').setAttribute('aria-label',label?'Shop by style, '+label:'Shop by style')
 $('#style-open').classList.toggle('on',!!label)
 $('#style-clear').hidden=!label
 for(const a of $$('.ranges a')){
  const old=range;range=a.dataset.range;a.href=stylePath();range=old
 }
 if(!active&&label)document.title=label+' curtains | Ishwar Handloom'
}
function chooseLook(key='',exact=''){
 const group=styles.find(g=>g.title===exact)
 const nextKey=group?.key||key, nextLook=group?'':exact
 if($('#looks').open&&styleKey===nextKey&&exactLook===nextLook){
  $('#looks').close()
  return
 }
 styleKey=nextKey;exactLook=nextLook
 if($('#looks').open)dialogs.commit()
 filterGrid(filter,onlySaved)
 $('#style-open').focus({preventScroll:true})
}
function openLooks(){
 const select=$('#look-exact')
 select.replaceChildren(new Option('Choose a style name',''))
 for(const label of looks){
  const o=new Option(label,label)
  o.disabled=!list.some(d=>matchesOthers(d)&&matchesStyle(d,'',label))
  select.add(o)
 }
 select.value=styleLabel()
 const panel=$('#look-tiles')
 panel.replaceChildren(...styles.map(g=>{
  const available=list.filter(d=>matchesOthers(d)&&d.collections.includes(g.key))
  const b=document.createElement('button'),cover=byId[g.cover]
  b.type='button';b.dataset.key=g.key
  b.disabled=!available.length
  b.setAttribute('aria-pressed',String(g.key===styleKey))
  const pic=new Image();pic.src=cover.assets[g.index].card;pic.alt='AI room preview'
  const text=document.createElement('b');text.textContent=g.title
  const count=document.createElement('small')
  count.textContent=available.length===1?'1 design':available.length+' designs'
  b.append(pic,text,count);b.onclick=()=>chooseLook(g.key);return b
 }))
 $('#style-reset').disabled=!styleLabel()
 $('#style-context').textContent=[onlySaved?'Saved':'',range==='all'?'':range[0].toUpperCase()+range.slice(1),filter==='All designs'?'':filter].filter(Boolean).join(' · ')||'All curtains'
 $('#looks').showModal()
}
function bindStyles(){
 if(!styles.length){$('.style-row').hidden=true;return}
 $('#style-open').onclick=()=>dialogs.open('looks')
 $('#style-clear').onclick=$('#style-reset').onclick=()=>chooseLook()
 $('#style-close').onclick=()=>$('#looks').close()
 $('#look-exact').onchange=e=>{if(e.target.value)chooseLook('',e.target.value)}
 $('#looks').onclick=e=>{if(e.target===$('#looks'))$('#looks').close()}
}


function grid(){
 $('.grid').innerHTML=list.map(d=>`<article id="card-${d.id}" class="card" data-design="${d.id}" data-range="${d.range.toLowerCase()}" ${d.blackout100?'data-blackout':''}>
 <a class="image-link" href="${links(d)}"><img loading="lazy" src="${d.assets[colours[d.id]].card}" alt="${d.title} in ${d.colours[colours[d.id]]}"><span class="image-label">AI room preview</span>${d.range==='Premium'?'<span class="range-label">Premium</span>':''}</a>
 ${fav(d)}
 <a class="cardtitle" href="${links(d)}"><h2>${productTitle(d)}</h2>${icon('arrow')}</a>
 <div class="tagline"><b>${d.colours[colours[d.id]]}</b><span class="dot"></span>${d.colours.length} ${d.colours.length===1?"colour":"colours"}</div>
 ${palette(d)}</article>`).join('');
 $('.lineup .lengths').innerHTML=lengthOptions();
 $('.filters').innerHTML=['All designs',...new Set(list.map(d=>d.group))].map(f=>`<button data-filter="${f}">${f}</button>`).join('');
 updateFilters();
 for(const d of list)mark(card(d),colours[d.id]);
}
function updateFilters(){
 let n=0;
 const groups=new Set(list.filter(inRange).map(d=>d.group));
 if(!groups.has(filter))filter='All designs';
 for(const a of $$('.ranges a'))a.setAttribute('aria-current',String(a.dataset.range===range));
 for(const b of $$('.filters button'))b.hidden=b.dataset.filter!=='All designs'&&!groups.has(b.dataset.filter);
 for(const d of list){
 const match=matchesOthers(d)&&isLook(d);
 card(d).hidden=!match;n+=Number(match);
 }
 for(const t of $$('.filters button'))t.setAttribute('aria-pressed',filter===t.dataset.filter);
 $('#quantity').textContent=n+(n===1?' design':' designs');
 $('.grid').dataset.count=String(n);
 $('.titlebar h1').textContent=onlySaved?'Saved':'Curtains';
 if(!active)document.title=(onlySaved?'Saved curtains':range==='all'?'Curtains':range[0].toUpperCase()+range.slice(1)+' curtains')+' | Ishwar Handloom';
 $('.save-toggle').setAttribute('aria-pressed',onlySaved);
 $('#empty').hidden=n!==0;
 $('#combos').hidden=onlySaved||!n;
 refreshStyle();
 const anySaved=onlySaved&&Object.keys(saved).length>0;
 $('#empty h2').textContent=onlySaved?(anySaved?'No saved curtains match these filters':'No saved curtains yet'):'No curtains match these filters';
 $('#empty p').textContent=onlySaved?'Tap the heart on a design to save it here.':'Clear the filters to see all curtains.';
 $('#empty button').textContent=anySaved?'Show saved designs':onlySaved?'Browse curtains':'Clear filters';
}
function mark(root,i){
 for(const btn of $$('.tile',root)){
   const on=+btn.dataset.index===i;
   btn.setAttribute('aria-pressed',on);
   if(on&&btn.parentElement.scrollWidth>btn.parentElement.clientWidth){
     const r=btn.getBoundingClientRect(),box=btn.parentElement.getBoundingClientRect();
     if(r.left<box.left||r.right>box.right)btn.parentElement.scrollLeft+=r.left-box.left-(box.width-r.width)/2;
   }
 }
}
function choose(d,i){
 colours[d.id]=i;
 const el=card(d), c=d.colours[i];
 const im=$('.image-link img',el);
 im.src=d.assets[i].card;im.alt=d.title+' in '+c+' · AI room preview';
 $('.tagline b',el).textContent=c;
 mark(el,i);writeLabel(d);
 if(active===d){
   mark(product,i);$('#shade').textContent=c;
   refreshGallery();setOrder();
 }
 for(const a of $$('a',el))a.href=links(d);
 announce(d.name+' in '+c+(selectedLength?', '+selectedLength+' ft.':'.'));
}
// Clear first, so a failed write can never leave an older length behind.
function keepLength(){try{sessionStorage.removeItem(lengthKey);if(selectedLength)sessionStorage.setItem(lengthKey,selectedLength)}catch{}}
function setLength(n){
 selectedLength=n;keepLength();setRoomLinks();
 for(const b of $$('.size'))b.setAttribute('aria-pressed',+b.dataset.length===n);
 for(const d of list)for(const a of $$('a',card(d)))a.href=links(d);
 if(active){setOrder();refreshExtras()}
 if(n)announce('Length '+n+' ft selected for all designs.');
}
function setOrder(){
 const d=active,c=d.colours[colours[d.id]];
 $('#panel-size').textContent=selectedLength
   ? '4 ft × '+selectedLength+' ft (48 × '+selectedLength*12+' inches)'
   : '4 ft wide, 7 ft or 9 ft long';
 const item=d.blackout100?d.title:d.displayName+' curtains';
 const msg='Hi, I would like to '+(selectedLength?'order':'enquire about')+' the '+item+' in '+c+', '+(selectedLength?selectedLength+' ft':'7 ft or 9 ft')+' long and 4 ft / 48 inches wide per panel. Please confirm the price, pack size and availability.';
 $('#wa').href='https://wa.me/919013282866?text='+encodeURIComponent(msg);
 setEnquiry($('#wa'));
 $('#wa span').textContent=selectedLength?'Order on WhatsApp':'Check price on WhatsApp';
 $('#wa').setAttribute('aria-label',$('#wa span').textContent+' for '+d.name+' in '+c+(selectedLength?', '+selectedLength+' ft':''));
 if(location.hash!==links(d))history.replaceState(history.state,'',links(d));
}
// Size guides use one coordinate system for the flat panels and extension lines.
// One complete cypress from the studio sample, positioned in a
// shared 77 units/ft coordinate system. Only the panel clip height varies.
// Reference is a hung panel in the hero, approximately 6.8 aligned repeats
// per 7 ft drop and 4.5 across. These are visual estimates, not stock specs.
function cypressField(height){
 const width=308, pitch=width/4.5, halfStep=539/6.8/2
 let html=''
 for(let row=0;row*halfStep+18<height+33;row++){
  const cy=row*halfStep+18
  for(let column=-3;column<=3;column++){
   const cx=width/2 + (column+.5*(row%2))*pitch
   if(cx<-17 || cx>width+17)continue
   html+='<i aria-hidden="true" style="left:'+(cx/10.8).toFixed(5)+'cqw;top:'+(cy/10.8).toFixed(5)+'cqw"></i>'
  }
 }
 return html
}
// A placed design can keep both ends at the same physical scale.
// The optional per-shade join sits in open areas between complete motifs.
function hemLayout(layout) {
 const cut='polygon('+layout.join.map(([x,y])=>x+'% '+y+'%').join(',')+',100% 100%,0 100%)'
 return '<i aria-hidden="true" class="hem" style="position:absolute;inset:0;background-image:inherit;background-size:inherit;background-repeat:no-repeat;background-position:center bottom;clip-path:'+cut+'"></i>'
}
function dimensionPanel(n, sample, border, stagger, panel, placement){
 const layout=n===7&&panel&&placement;
 const x=n===7?204:568,y=387,h=n*77,c=n===7?96:984,w=308;
 const colour='var(--accent)';
 const text=(left,top,size,value,serif=false)=>`<text x="${left}" y="${top}" text-anchor="middle" fill="${serif?colour:'#30241f'}" stroke="none" style="font:${serif?'550':'520'} ${size}px ${serif?'Fraunces':'Figtree'}">${value}</text>`;
 const label=text(x+154,275,51,'4 ft wide',true)+text(x+154,332,51,'48 in');
 const vertical=text(c,y+h/2-12,54,n+' ft',true)+text(c,y+h/2+50,51,(n*12)+' in');
 const rulers=`<g stroke="${colour}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" fill="none">
  <path d="M${x} 357h308 m-292 -10l-16 10 16 10 M${x+292} 347l16 10 -16 10 M${c} ${y}v${h/2-90}m0 180v${h/2-90} M${c-10} ${y+16}l10 -16 10 16 M${c-10} ${y+h-16}l10 16 10 -16"/>
  <path opacity=".5" stroke-width="2" d="M${x} 338v38 M${x+w} 338v38 M${n===7?76:888} ${y}h116 M${n===7?76:888} ${y+h}h116"/></g>`;
 // A placed border appears once, regardless of the length.
 let placed=panel?'background-size:100% auto;background-repeat:no-repeat;background-position:50% 0;':border?'background-repeat:no-repeat;background-size:405% 124%;background-position:25% 49%;':'';
 if(layout)placed+='background-position:50% '+layout.offset+'%;';
 return `<svg class="dims" viewBox="0 0 1080 1350" aria-label="4 ft wide, ${n} ft long">${label+rulers+vertical}</svg>
 <div class="panel-art ${stagger?"cypress-field":""}" style="left:${x/10.8}cqw;top:${y/10.8}cqw;width:${w/10.8}cqw;height:${h/10.8}cqw;background-image:url('${sample}');${placed}">${stagger?cypressField(h):layout?hemLayout(layout):''}</div>`;
}
function display(d,i){
 const a=d.assets[i],{room,fabric,style,heading}=a,colour=d.colours[i],name=d.name+' in '+colour;
 const lead=`<img src="${room}" alt="${name} from rod to hem · AI room preview">`;
 const eyebrow=(label)=>label==='Pattern'&&d.blackout100?`<span>${d.name} 100% Blackout Curtains</span>`:`<span>${label} &nbsp; / &nbsp; ${d.name}</span>`;
 const washer='<svg class="washer" viewBox="0 0 64 64" aria-hidden="true"><rect x="12" y="3" width="40" height="56" rx="5"/><circle cx="32" cy="36" r="13"/><path d="M12 15H52M19 9H24M43 9H45M20 37C26 30 33 43 44 35"/></svg>';
 const genuine=a.photoDetail
 const useRoomDetail=a.useRoomDetail
 const fabricCopy=d.id==='fine-fleck'?'The room preview can’t capture the full shimmer. See the shop photo for the finish.':d.description
 const fabricSource=genuine?'Shop photograph':'Pattern'
 const material=`<div class="info-pic textile${genuine?' real-sample':''}"><img src="${genuine?a.shop:fabric}" alt="${name} ${genuine?'shop photograph':'pattern'}"><div class="annotation">${eyebrow(fabricSource)}<h3>${colour}</h3><p>${fabricCopy}</p>${d.detail?'<small>'+(d.care==='Machine washable'?washer:'')+d.detail+'</small>':''}</div></div>`;
 const top=`<div class="info-pic ring${useRoomDetail?' room-header':''}"><img src="${useRoomDetail?room:heading}" alt="${name} hanging illustration"><div class="annotation"><span>How it hangs</span><h3>${d.hangTitle}</h3><p>${d.hanging}</p></div></div>`;
 const border=d.group==='Borders';
 const size=`<div class="fit ${(a.continuousSample??d.continuousSample)&&!border&&!a.panel?'continuous-sheen':''} ${d.eyelets?'eyelets':''}">${eyebrow('Size guide')}<h3>One panel, laid flat</h3>${[7,9].map(n=>dimensionPanel(n,a.panel||(border?room:fabric),border,a.guide==='staggered',a.panel,a.placement)).join('')}<p>${a.placement?'Measure from the top edge to the hem.<br>Folds reduce width. Pattern placement is approximate.':(a.guide||a.panel||a.continuousSample)?'Measure from the top edge to the hem.<br>Folds reduce the width. Pattern scale is approximate.':'Measure the length from the top edge to the hem.<br>Folds reduce the width when hung.'}</p></div>`;
 const look=`<div class="info-pic styling"><img src="${style}" alt="${name} · AI styling preview · ${d.room}"><div class="annotation"><div class="strip">${eyebrow('Styling idea')}<div class="pair"><i style="background:var(--accent)"></i>${(a.pair||d.pair).map(col=>'<i style="background:'+col+'"></i>').join('')}</div></div><h3>${d.room}</h3><p>${a.tip||d.note}</p></div></div>`;
 return [lead,material,top,size,look];
}
function slideLabel(i) {
 const a=active.assets[colours[active.id]]
 return ['AI room preview',a.photoDetail?'Shop photograph':'AI fabric preview','AI hanging preview','Illustrated size guide','AI styling preview'][i]
}
function mountSlide(i){
 const frame=$$('.picture',product)[i]
 if(!frame || frame.hasChildNodes())return
 frame.innerHTML=display(active,colours[active.id])[i]
}
function refreshGallery(){
 const d=active,i=colours[d.id];
 product.style.setProperty('--accent',d.tones[i]);
 const a=d.assets[i];
 $$('.picture',product).forEach((frame,n)=>{
  frame.replaceChildren();frame.dataset.colour=d.colours[i];
  frame.setAttribute('aria-label',d.name+' in '+d.colours[i]+', '+names[n]+', '+slideLabel(n)+'. Enlarge');
 });
 $$('.thumb',product).forEach((btn,n)=>{

  const icons=['','', 'hanger', 'ruler', 'style']
  const art=n<2?`<img src="${n===0?a.card:a.swatch}" alt="">`:icon(icons[n])
  btn.innerHTML=`<div class="mini m${n}">${art}</div>${names[n]}`;
 });
 show(slide);refreshExtras();
}
function indicate(i){
 slide=i;$('#count').textContent=(i+1)+' / 5';
 mountSlide(i);$('#credit').textContent=slideLabel(i);
 $$('.thumb',product).forEach((b,n)=>b.setAttribute('aria-current',n===i));
 $$('.picture',product).forEach((b,n)=>{b.setAttribute('aria-hidden',n!==i);b.tabIndex=n===i?0:-1});
}
function show(n){
 const reel=$('.reel');indicate(n);reel.scrollLeft=n*reel.clientWidth;
}
const ro=new ResizeObserver(()=>{if(active)show(slide)});
function openProduct(d){
 if(!active)prevY=window.scrollY;
 else ro.disconnect();
 active=d;slide=0;names[2]=d.eyelets?'Eyelets':'Hanging';
 listing.hidden=true;product.hidden=false;
 document.title=d.title+' | Ishwar Handloom';
 product.dataset.design=d.id;
 product.innerHTML=`<div class="detailtop"><button class="back">${icon('arrow')}Curtains</button><span>${productTitle(d)}</span></div>
 <div class="detail">
 <div class="gallery"><div class="viewport"><div class="reel">${names.map(()=>'<button class="picture"></button>').join('')}</div><span class="expand">${icon('big')}</span><div class="row caption"><span id="credit"></span><button id="mobile-photo" type="button" aria-haspopup="dialog" hidden>View shop photo ↗</button><span id="count"></span></div><p class="shade-note" hidden></p></div>
 <div class="thumbs">${names.map((f,n)=>`<button class="thumb" data-n="${n}" aria-label="Show ${f}"></button>`).join('')}</div><button id="shop-photo" type="button" hidden aria-haspopup="dialog"></button></div>
 <div class="summary"><div class="copy"><div class="eyebrow">${d.range} · ${d.eyebrow}</div><h1>${productTitle(d)}</h1><p>${d.description}</p></div>
 <section class="ordering"><div class="picker"><div class="label">Colour <b id="shade"></b></div>${palette(d)}</div>
 <div class="amount"><span>Width per panel &nbsp;<b>4 ft / 48 inches</b></span><button class="guide">Size guide</button></div>
 <div class="row choose-len"><b>Length</b><div class="lengths" role="group" aria-label="Curtain length">${lengthOptions()}</div></div>
 <div class="buyrow"><a class="buy" id="wa" target="_blank" rel="noopener">${icon('i-wa')}<span></span></a>${fav(d)}</div>
 <p class="aside">Confirm the price, pack size and stock in chat.</p></section>
 <section id="pairing" hidden></section>
 <section class="facts" aria-labelledby="facts-title">
 <h2 id="facts-title">Product details</h2>
 <dl>
 <dt>Range</dt><dd>${d.range}</dd>
 ${d.material?'<dt>Material</dt><dd>'+d.material+'</dd>':''}
 ${d.headingKnown?'<dt>Hanging style</dt><dd>'+d.hangTitle+'</dd>':''}
 <dt>Panel size</dt><dd id="panel-size"></dd>
 ${d.care?'<dt>Care</dt><dd>'+d.care+'</dd>':''}
 </dl>
 <p>Width is measured flat. Folds reduce the coverage.</p>
 </section>
 <p class="delivery">Pick up from the shop, or get it delivered across Delhi and NCR.</p></div></div>`;
 const reel=$('.reel');
 reel.addEventListener('scroll',()=>{if(!active||!reel.clientWidth)return;
 const position=Math.max(0,Math.min(4,reel.scrollLeft/reel.clientWidth));
 mountSlide(Math.floor(position));mountSlide(Math.ceil(position));
 const i=Math.round(position);
 if(i>=0&&i<5&&i!==slide)indicate(i)},{passive:true});
 choose(d,colours[d.id]);ro.observe(reel);window.scrollTo(0,0);
 $('.back').focus({preventScroll:true});
}
function closeProduct(){
 const d=active;
 if(!d)return;
 setEnquiry(null);ro.disconnect();active=null;product.hidden=true;product.textContent='';listing.hidden=false;
 document.title='Curtains | Ishwar Handloom';updateFilters();
 if(onlySaved){for(const k in saved)choose(byId[k],saved[k]);}
 const {listItem,listY}=dialogs.takeOrigin()
 window.scrollTo(0,listY??prevY);
 $('.image-link',card(byId[listItem]||d)).focus({preventScroll:true});
}
function backToList(){
 const listUrl=new URL(location.href)
 listUrl.searchParams.delete('pair')
 listUrl.hash=stylePath()
 dialogs.backToList(listUrl.href)
}
function readHash(){
 for(const node of $$('dialog[open]'))node.close();
 const [id,c,l]=location.hash.slice(1).split('/');
 if(id==='combinations'){location.replace(roomPage('',selectedLength));return}
 if(['style','look','curtains','range',''].includes(id)){readList(location.hash.slice(1).split('/'));return}
 const d=list.find(x=>x.id===id);
 if(!d){readList(['curtains']);return}
 const idx=d.colours.findIndex(x=>x.toLowerCase().replaceAll(' ','-')===c);
 if(idx>=0)colours[id]=idx;
 // A fresh link sets the length from its address. After that the length
 // last chosen carries, so Back to an older product never brings an older
 // length back.
 if((opening||!selectedLength)&&(l==='7ft'||l==='9ft'))selectedLength=+l[0];
 openProduct(d);setLength(selectedLength);
}
function filterGrid(f,savedOnly,nextRange=range){
 range=nextRange;

 if(active)closeProduct();
 filter=f;onlySaved=savedOnly;
 if(onlySaved)for(const k in saved)choose(byId[k],saved[k]);
 updateFilters();
 if(location.hash!==stylePath())history.replaceState(null,'',stylePath());
}
document.addEventListener('click',e=>{
 const target=e.target.closest('a,button');if(!target)return;
 const root=target.closest('[data-design]'), d=root?byId[root.dataset.design]:null;
 if(target.matches('.size'))setLength(+target.dataset.length);
 if(target.matches('.tile'))choose(d,+target.dataset.index);
 if(target.matches('.fav'))save(d);
 if(target.matches('.filters button'))filterGrid(target.dataset.filter,onlySaved);
 if(target.matches('.ranges a')&&!e.metaKey&&!e.ctrlKey&&!e.shiftKey){
   e.preventDefault();filterGrid(filter,onlySaved,target.dataset.range);$('.filters').scrollLeft=0;
 }
 if(target.matches('.save-toggle,#empty button')){styleKey='';exactLook=''}
 if(target.matches('.save-toggle')){filterGrid('All designs',!onlySaved,'all');window.scrollTo(0,0)}
 if(target.matches('#empty button'))filterGrid('All designs',onlySaved&&!!Object.keys(saved).length,'all');

 if(target.matches('.back'))backToList();
 if(target.matches('.image-link,.cardtitle')&&!e.metaKey&&!e.ctrlKey&&!e.shiftKey){
  e.preventDefault();dialogs.visit(links(d),d.id);
 }
 if(target.matches('.thumb'))show(+target.dataset.n);
 if(target.matches('.guide')){show(3);$('.gallery').scrollIntoView({block:'nearest'})}
 if(target.matches('.picture'))dialogs.open('zoom');
 if(target.matches('.x'))$('#zoom').close();
});
function showZoom(){
 if(!active)return
 const zoom=$('#zoom'),i=colours[active.id],selected=active.assets[i]
 zoom.style.setProperty('--accent',active.tones[i])
 $('#zoom-source').textContent=slideLabel(slide)
 zoom.resetZoom?.()
 zoom.firstElementChild.innerHTML=$$('.picture',product)[slide].innerHTML
 zoom.showModal()
 if(slide===0)openFabricZoom(zoom,selected.zoom||selected.room,selected.zoomWidth||selected.width)
}
// Optional magnifier for a particular approved hero. Never replace the card or gallery image.
function openFabricZoom(dialog,detail,sourceWidth){
 const stage=dialog.firstElementChild,image=stage.querySelector('img'),hero=image.getAttribute('src');
 const nav=document.createElement('nav');
 nav.setAttribute('aria-label','Fabric zoom');
 nav.innerHTML='<button data-mag="1">Full</button><button data-mag="2">2×</button>';

 if(active.assets[colours[active.id]].shop){
  const btn=document.createElement('button');
  btn.className='sample-link';btn.textContent='View shop photo ↗';btn.type='button';
  btn.setAttribute('aria-haspopup','dialog');btn.addEventListener('click',()=>dialogs.open('real'));
  nav.prepend(btn);
 }
 dialog.classList.add('magnify');dialog.append(nav);
 stage.tabIndex=0;stage.setAttribute('role','group');stage.setAttribute('aria-label','Tap to zoom. Drag or use arrow keys to move.');
 image.draggable=false;
 const controller=new AbortController(),on=(el,type,fn)=>el.addEventListener(type,fn,{signal:controller.signal});
 let scale=1,x=.5,y=.5,start=null;
 // Cap the view at available image pixels and never advertise 3× or 4×.
 const limitScale=()=>Math.max(1,Math.min(2,sourceWidth/stage.clientWidth))
 const larger=nav.querySelector('[data-mag="2"]')
 function fitZoom(){
  const max=limitScale()
  larger.hidden=max<1.05
  larger.textContent=max===2?'2×':'Enlarge'
  scale=Math.min(max,scale)
  render()
 }
 on(window,'resize',fitZoom);
 function render(){
  const pad=.5/scale,limit=n=>Math.min(1-pad,Math.max(pad,n));
  x=limit(x);y=limit(y);
  const source=scale>1?detail:hero;
  if(image.getAttribute('src')!==source)image.src=source;
  image.style.transform='translate('+((.5-scale*x)*100)+'%,'+((.5-scale*y)*100)+'%) scale('+scale+')';
  stage.classList.toggle('panning',scale>1);
  for(const button of nav.querySelectorAll('button[data-mag]'))button.setAttribute('aria-pressed',+button.dataset.mag===(scale>1?2:1));
 }
 function select(n){
  if(scale===1&&n>1){x=.38;y=.42}
  scale=Math.min(n,limitScale());render();
 }
 on(nav,'click',e=>{if(e.target.dataset.mag)select(+e.target.dataset.mag)});
 on(stage,'pointerdown',e=>{
  if(!e.isPrimary||e.button!==0)return;
  start={id:e.pointerId,sx:e.clientX,sy:e.clientY,x,y,moved:false};
  stage.setPointerCapture(e.pointerId);
 });
 on(stage,'pointermove',e=>{
  if(!start||e.pointerId!==start.id)return;
  const dx=e.clientX-start.sx,dy=e.clientY-start.sy;
  if(!start.moved&&Math.hypot(dx,dy)<4)return;
  start.moved=true;
  if(scale>1){x=start.x-dx/(stage.clientWidth*scale);y=start.y-dy/(stage.clientHeight*scale);render()}
 });
 on(stage,'pointerup',e=>{
  if(!start||e.pointerId!==start.id)return;
  if(!start.moved){
   const r=stage.getBoundingClientRect();
   if(scale===1){x=(e.clientX-r.left)/r.width;y=(e.clientY-r.top)/r.height;scale=limitScale()}
   else scale=1;
   render();
  }
  start=null;
 });
 for(const type of ['pointercancel','lostpointercapture'])on(stage,type,()=>{start=null});
 on(stage,'keydown',e=>{
  if(['Enter',' '].includes(e.key)){e.preventDefault();select(scale===1?2:1);return}
  const step={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
  if(step){e.preventDefault();x+=step[0]*.14/scale;y+=step[1]*.14/scale;render()}
 });
 dialog.resetZoom=()=>{
  controller.abort();nav.remove();dialog.classList.remove('magnify');stage.classList.remove('panning');
  for(const a of ['role','aria-label','tabindex'])stage.removeAttribute(a);
  dialog.resetZoom=null;
 };
 fitZoom();
}
$('#zoom').addEventListener('close',function(){if(!this.open){this.resetZoom?.();this.firstElementChild.replaceChildren()}});
$('#zoom').addEventListener('click',e=>{if(e.target.classList.contains('x'))$('#zoom').resetZoom?.()});

$('#zoom').addEventListener('click',e=>{if(e.target===$('#zoom'))$('#zoom').close()});
document.addEventListener('keydown',e=>{
 if(document.querySelector('dialog[open]'))return;
 if(e.key==='Escape'&&active){backToList();return}
 if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;
 const el=e.target.closest('.tile,.size,.thumb,.picture');if(!el)return;
 const btns=[...el.parentElement.children],j=btns.indexOf(el);
 const i=e.key==='Home'?0:e.key==='End'?btns.length-1:(j+(e.key==='ArrowRight'?1:-1)+btns.length)%btns.length;
 e.preventDefault();if(el.matches('.picture'))show(i);else btns[i].click();
 btns[i].focus({preventScroll:true});
});
history.scrollRestoration='manual';
const dialogs=dialogHistory({looks:openLooks,zoom:showZoom,real:realPhoto},readHash)
const swatchFor=(d,i)=>d.assets[i].swatch;
const colourKey=(d,i)=>d.id+'/'+slugFor(d.colours[i]);
function setRoomLinks() {
 $('#browse-pairs').href=roomPage('',selectedLength)
 for(const el of $$('.doors a')) el.href=roomPage(el.dataset.room,selectedLength)
}
function refreshExtras(){
 const d=active,i=colours[d.id],key=colourKey(d,i),a=d.assets[i],spot=$('#pairing'),sample=$('#shop-photo')
 if(!spot)return
 const note=$('.shade-note',product)
 note.textContent=a.shadeNote||''
 note.hidden=!a.shadeNote
 if(!a.shop)sample.replaceChildren();
 sample.hidden=!a.shop;$('#mobile-photo').hidden=!a.shop
 if(a.shop){
  sample.innerHTML='<img loading="lazy" src="'+(a.photoDetail?a.swatch:a.shop)+'" alt=""><span><b>See real fabric</b><small>'+ (d.id==='fine-fleck'?'The room view can’t capture how beautifully Pearl Glow shimmers in person.':'Shop photograph · '+d.colours[i])+'</small></span>'+icon('arrow')
 }
 const choices=ideas.filter(r=>r.a.id===key || r.b.id===key)
 const pinned=new URLSearchParams(location.search).get('pair')
 const r=choices.find(room=>room.id===pinned) || choices[0]
 spot.hidden=!r
 if(!r){spot.replaceChildren();return}
 const more=roomPage('',selectedLength)
 const byShade=more+(more.includes('?')?'&':'?')+'piece='+encodeURIComponent(key)+'&q='+encodeURIComponent(d.name+' '+d.colours[i])
 spot.innerHTML='<div class="pair-lead"><h2>Curtain combinations</h2><a class="moreRooms" href="'+more+'">See more →</a></div>'+
  '<p class="motto">Two curtains. One beautiful window.</p>'+
  '<a class="roomLink" href="'+roomPage(r.id,selectedLength)+'"><img loading="lazy" src="/curtain-assets/rooms/'+r.id+'-sm.webp" alt="'+r.a.c+' '+r.a.name+' on both sides with '+r.b.c+' '+r.b.name+' in the centre"><span><small>AI room preview</small><b>View combination ↗</b></span></a>'+
  pairLinks(r,selectedLength,key)+
  (choices.length>1?'<a class="with-shade" href="'+byShade+'">All '+choices.length+' looks with '+d.colours[i]+' →</a>':'')
}
function realPhoto(){
 if(!active)return
 const d=active,i=colours[d.id],a=d.assets[i];
 if(!a.shop)return;
 const compare=$('#fabric-choices')
 const photos=d.assets.map((asset,index)=>({asset,index})).filter(item=>item.asset.shop)
 const image=$('#real img')
 function view(index){
  const photo=d.assets[index]
  $('#fabric-title').textContent=d.name+' · '+d.colours[index]
  image.style.maxWidth=photo.photoWidth+'px'
  image.src=photo.shop
  image.alt='Shop photograph of '+d.name+' in '+d.colours[index]
  $('#real p').textContent=photo.shadeNote||'Lighting and screen settings can affect how the colour looks. Confirm the shade with us before ordering.'
  for(const button of compare.children)button.setAttribute('aria-pressed',Number(button.dataset.index)===index)
 }
 // Comparing photographs must not change the colour in the order.
 compare.hidden=photos.length<2
 compare.replaceChildren(...photos.map(({asset,index})=>{
  const button=document.createElement('button')
  button.type='button'
  button.dataset.index=index
  const thumb=new Image()
  thumb.src=asset.shop
  thumb.alt=''
  button.append(thumb,d.colours[index])
  button.onclick=()=>view(index)
  return button
 }))
 view(i)
 $('#real').showModal();
}
document.addEventListener('click',e=>{

 if(e.target.closest('#shop-photo,#mobile-photo'))dialogs.open('real');
 const btn=e.target.closest('.dialog-close');
 if(btn)btn.closest('dialog').close();
 if(e.target.matches('#real')&&(e.clientX<e.target.getBoundingClientRect().left||e.clientX>e.target.getBoundingClientRect().right||e.clientY<e.target.getBoundingClientRect().top||e.clientY>e.target.getBoundingClientRect().bottom))e.target.close();
 const a=e.target.closest('#pairing .pieces a');
 if(!a||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
 e.preventDefault()
 if(!a.hasAttribute('aria-current')&&a.href!==location.href)dialogs.visit(a.href)
});

bindStyles();grid();writeLabel();
const preferredLength=new URLSearchParams(location.search).get('ft')
// Back, Forward and refresh can load an address older than the last choice,
// so they keep the length this tab last showed.
let keptLength=0
try{if(['back_forward','reload'].includes(performance.getEntriesByType('navigation')[0]?.type))keptLength=+sessionStorage.getItem(lengthKey)}catch{}
if(keptLength===7||keptLength===9){setLength(keptLength);opening=false}
else if(['7','9'].includes(preferredLength))setLength(+preferredLength);
readHash();
opening=false;keepLength()
// A page restored from the back/forward cache shows its own length again.
addEventListener('pageshow',e=>{if(e.persisted)keepLength()})
dialogs.restore()
document.getElementById('catalogue-status').hidden=true
