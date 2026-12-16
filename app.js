// Keep menu/nav usable even if WebGL helpers fail to load (e.g. locked gpu.js).
const {LandscapeRenderer, ObjectRenderer} = await import('./gpu.js?v=studio').catch(error => {
  console.info('Landscape helpers unavailable:', error.message);
  return {LandscapeRenderer: null, ObjectRenderer: null};
});

const worlds=[
  {name:'The Quiet Expanse',slug:'the-quiet-expanse',element:'SAND',category:'A STUDY IN STILLNESS',title:['Beyond','the familiar.'],description:"Some places don't exist.<br>Until you let your mind go there.",image:'/assets/expanse.webp',frequencies:[110,164.81,220,277.18],filter:330},
  {name:'Tidal Memory',slug:'tidal-memory',element:'WATER',category:'A MOMENT WITHOUT GRAVITY',title:['Let it','all drift.'],description:'Between the water and the sky,<br>there is room to simply be.',image:'/assets/tidal.webp',frequencies:[98,146.83,196,246.94],filter:700},
  {name:'The Light Between',slug:'the-light-between',element:'LIGHT',category:'ON THE OTHER SIDE OF POSSIBILITY',title:['Follow','the unknown.'],description:'Not every door leads somewhere.<br>Some lead to something new.',image:'/assets/light.webp',frequencies:[130.81,196,261.63,329.63],filter:470},
];
const $=(query,root=document)=>root.querySelector(query);
const $$=(query,root=document)=>[...root.querySelectorAll(query)];
const clamp=(n,min=0,max=1)=>Math.max(min,Math.min(max,n));
const worldURL=index=>`/worlds/${worlds[index].slug}/`;
const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const nextFrame=()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const finePointer=matchMedia('(pointer: fine)');
const state={world:Number($('#page-content').dataset.world),motion:!reduced.matches,scroll:0,speed:0,pointer:{x:.5,y:.5},visible:true,atlas:false};
let main=$('#page-content');
let renderer=null,sculpture=null,images=null;
let pageAbort=null,reveals=null,scrollFrame=0,previousScroll=scrollY,previousScrollTime=performance.now();
let passage=null,wordSpans=[],atlasEntries=[],chapters=[],outro=null,aboutImage=null;
let navigationSequence=0,navigating=false,currentUrl=location.pathname+location.search+location.hash;
let sceneSequence=0,sceneTimer=null;
const scrollPositions=new Map();
const pageCache=new Map();
const menu=$('#site-menu');
const curtain=$('#route-curtain');
const agency = document.body.dataset.site === 'kutello';
const agencyRoutes = /^\/(?:about\/|pricing\/|contact\/|themes\/|(?:services|portfolio)\/(?:[a-z-]+\/)?)?$/;
const projectRoutes=new Set(['/otherwhere/','/worlds/','/otherwhere/about/','/field-notes/','/field-notes/the-shape-of-silence/','/field-notes/a-study-in-weightlessness/','/field-notes/light-as-a-material/',...worlds.map((_,i)=>worldURL(i))]);
const knownRoute = path => agency ? agencyRoutes.test(path) : projectRoutes.has(path);
if('scrollRestoration' in history)history.scrollRestoration='manual';

function hydrateIcons(){
  window.lucide?.createIcons({attrs:{'stroke-width':1.5}});
}

function loadImage(src){return new Promise((resolve,reject)=>{const image=new Image();image.onload=()=>resolve(image);image.onerror=()=>reject(new Error(`Could not load ${src}`));image.src=src;});}
const sceneImages = $('#landscape').dataset.scenes?.split(' ') ?? worlds.map(w => w.image);
const portraitSource = $('#landscape source');
const portraitImages = portraitSource?.dataset.scenes.split(' ');
const portraitMedia = portraitSource && matchMedia(portraitSource.media);
let imagePromise;
function loadScenes(){
  const sources = portraitMedia?.matches ? portraitImages : sceneImages;
  const request = imagePromise = Promise.all(sources.map(loadImage));
  request.then(loaded=>{
    if (imagePromise !== request) return;
    images=loaded;
    renderer?.dispose();
    renderer=null;
    try{
      if(LandscapeRenderer) renderer=new LandscapeRenderer($('#world-canvas'),loaded,state,{studio:agency});
    }catch(error){console.info('Using still landscape fallback:',error.message);}
    setupObject();
  }).catch(()=>{
    if (imagePromise !== request) return;
    $('#announcement').textContent='Some landscape effects could not load. The pages and navigation are still available.';
    setupObject();
  });
}
loadScenes();
portraitMedia?.addEventListener('change',loadScenes);

$('#world-canvas')?.addEventListener('webglcontextlost',event=>{
  event.preventDefault();renderer?.dispose();renderer=null;$('#world-canvas').classList.remove('is-ready');
});
$('#world-canvas')?.addEventListener('webglcontextrestored',()=>{
  if(images&&LandscapeRenderer){try{renderer=new LandscapeRenderer($('#world-canvas'),images,state,{studio:agency});}catch{}}
});

function setWorld(index,{home=false,instant=false}={}){
  index=(index+worlds.length)%worlds.length;
  state.world=index;document.body.dataset.world=String(index);
  if (portraitSource) portraitSource.srcset=portraitImages[index];
  $('#fallback').src=sceneImages[index];renderer?.setWorld(index);
  if(main.dataset.page==='atlas'){
    $('#atlas-current-number').textContent=`0${index+1} / ${worlds[index].element}`;
    $('#atlas-current-name').textContent=worlds[index].name;
    $('#atlas-enter').href=worldURL(index);
    $('#atlas-enter').setAttribute('aria-label',`Enter ${worlds[index].name}`);
  }
  if(!home)return;
  const ticket=++sceneSequence;
  clearTimeout(sceneTimer);
  $$('[data-select-world]',main).forEach(button=>{
    const selected=Number(button.dataset.selectWorld)===index;
    button.classList.toggle('is-active',selected);
    if(selected)button.setAttribute('aria-current','true');else button.removeAttribute('aria-current');
  });
  const copy=$('#hero-copy');
  const update=()=>{
    if(ticket!==sceneSequence||main.dataset.page!=='home')return;
    if (agency) {
      const slide = $('.world-option.is-active', main).dataset;
      $('#world-category').textContent = slide.category;
      $('#world-title span:first-child').textContent = slide.first;
      $('#world-title span:last-child').textContent = slide.last;
      $('#world-description').textContent = slide.description;
      $('#enter-world').href = slide.href;
      $('#enter-world span').textContent = slide.cta;
      $('#large-index').textContent = `0${index+1}`;
      copy.classList.remove('is-leaving');
      $('#announcement').textContent = `${slide.first} ${slide.last} ${slide.description}`;
      return;
    }
    const w=worlds[index];
    $('#world-category').textContent=w.category;
    $$('#world-title>span').forEach((line,i)=>line.textContent=w.title[i]);
    $('#world-description').innerHTML=w.description;
    $('#large-index').textContent=`0${index+1}`;
    $('#enter-world').href=worldURL(index);$('#orbit-link').href=worldURL(index);
    $('#orbit-link').setAttribute('aria-label',`Enter ${w.name}`);
    copy.classList.remove('is-leaving');
    $('#announcement').textContent=`Previewing ${w.name}. Enter this world to begin the journey.`;
  };
  if(!instant&&state.motion){copy.classList.add('is-leaving');sceneTimer=setTimeout(update,230);}else update();
}

function splitWords(heading){
  if(!heading)return[];
  for(const child of [...heading.childNodes]){
    if(child.nodeType!==Node.TEXT_NODE)continue;
    const fragment=document.createDocumentFragment();
    child.textContent.split(/(\s+)/).filter(Boolean).forEach(part=>{
      if(part.trim()){const span=document.createElement('span');span.className='word';span.textContent=part;fragment.append(span);}else fragment.append(document.createTextNode(part));
    });child.replaceWith(fragment);
  }
  return $$('.word',heading);
}

function setupObject(){
  const frame=$('[data-object]',main);
  if(!frame||sculpture)return;
  const canvas=$('.object-canvas',frame),index=Number(frame.dataset.object);
  if(!images){if(!images&&frame.dataset.waiting!=='true'){frame.dataset.waiting='true';imagePromise.catch(()=>showObjectFallback());}return;}
  if(!ObjectRenderer){showObjectFallback();return;}
  try{
    sculpture=new ObjectRenderer(canvas,images[index],index,state);
    $('#object-light').addEventListener('input',event=>{
      if(!sculpture)return;sculpture.light=Number(event.target.value)/100;$('#light-value').textContent=`${event.target.value}%`;sculpture.request();
    },{signal:pageAbort.signal});
    $('#object-reset').addEventListener('click',()=>{
      if(!sculpture)return;sculpture.reset();$('#object-light').value='65';$('#light-value').textContent='65%';
    },{signal:pageAbort.signal});
  }catch(error){console.info('Using still object fallback:',error.message);showObjectFallback();}
}
function showObjectFallback(){
  const box=$('.object-interactive',main);if(!box)return;
  $('.object-fallback-notice',box).hidden=false;
  $$('.object-controls input,.object-controls button',box).forEach(el=>el.disabled=true);
  $('.object-drag',box).hidden=true;$('.object-canvas',box).tabIndex=-1;
}

function mountPage(){
  pageAbort?.abort();reveals?.disconnect();sculpture?.dispose();sculpture=null;
  pageAbort=new AbortController();main=$('#page-content');
  hydrateIcons();
  document.body.dataset.page=main.dataset.page;
  state.scroll=0;state.speed=0;state.atlas=main.dataset.page==='atlas'&&innerWidth>600;
  setWorld(Number(main.dataset.world));
  $$('[data-nav]').forEach(a=>{if(a.dataset.nav===main.dataset.page)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});
  passage=$('[data-passage]',main);wordSpans=splitWords($('.word-reveal',main));
  atlasEntries=$$('[data-atlas-world]',main);chapters=$$('.chapter-nav a',main);
  outro=$('.outro-window',main);aboutImage=$('.about-image',main);
  if('IntersectionObserver' in window){
    reveals=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('is-visible');reveals.unobserve(entry.target);}}),{threshold:.08,rootMargin:'0px 0px -25px 0px'});
    $$('.reveal',main).forEach(el=>reveals.observe(el));
  }else $$('.reveal',main).forEach(el=>el.classList.add('is-visible'));
  document.body.classList.add('is-enhanced');
  if(main.dataset.page==='home'){
    const match=location.hash.match(/^#world-([1-3])$/);
    if(match)setWorld(Number(match[1])-1,{home:true,instant:true});
    const hero=$('[data-home-hero]');let down=null;
    hero.addEventListener('pointerdown',e=>{if(e.button!==0||e.target.closest('a,button'))return;down={x:e.clientX,y:e.clientY};hero.setPointerCapture(e.pointerId);},{signal:pageAbort.signal});
    hero.addEventListener('pointerup',e=>{if(!down)return;const x=e.clientX-down.x,y=e.clientY-down.y;if(Math.abs(x)>55&&Math.abs(x)>Math.abs(y)*1.4)setWorld(state.world+(x<0?1:-1),{home:true});down=null;},{signal:pageAbort.signal});
    hero.addEventListener('pointercancel',()=>{down=null;},{signal:pageAbort.signal});
  }
  $('#inquiry',main)?.addEventListener('submit', event => {
    event.preventDefault();
    const form = event.currentTarget;
    const lines = [...new FormData(form)]
      .filter(([,value]) => value.trim())
      .map(([label,value]) => label + ': ' + value.trim());
    const body = encodeURIComponent(lines.join('\r\n'));
    const address = form.action.slice('mailto:'.length);
    $('[role=status]',form).textContent = 'Send the draft in your email app. If it didn’t open, email ' + address + ' directly.';
    location.href = form.action + '?subject=Project%20inquiry&body=' + body;
  }, {signal:pageAbort.signal});
  setupObject();updateScroll();
}

function updateScroll(){
  scrollFrame=0;
  const y=scrollY,vh=innerHeight,now=performance.now();
  if(agency)document.body.classList.toggle('is-scrolled',y>40);
  state.speed=clamp((y-previousScroll)/Math.max(now-previousScrollTime,16),-6,6);previousScroll=y;previousScrollTime=now;
  scrollPositions.set(currentUrl,y);
  const total=document.documentElement.scrollHeight-vh;
  $('#page-progress-fill').style.transform=`scaleX(${total>0?clamp(y/total):0})`;
  state.atlas=main.dataset.page==='atlas'&&innerWidth>600;
  if(passage){
    const rect=passage.getBoundingClientRect();
    const p=agency ? clamp((vh*.65-rect.top)/(vh*.65)) : clamp(-rect.top/Math.max(rect.height-vh,1));
    state.scroll=p;
    let reveal=p;
    if(agency){
      const entry=state.motion ? clamp((vh-rect.top)/(vh*.5)) : 1;
      passage.style.setProperty('--agency-fade',String(entry*entry*(3-2*entry)));
      // Bring the heading into focus as the backdrop darkens, ahead of the camera movement.
      reveal=clamp((entry-.35)/.8);
    }
    wordSpans.forEach((word,i)=>{
      const progress=clamp((reveal*1.6-i/wordSpans.length)*3.5);
      word.style.setProperty('--word-opacity',state.motion ? String(.22+.78*progress) : '1');
    });
  }
  if(main.dataset.page==='home'){
    const hero=$('[data-home-hero]'),copy=$('#hero-copy');
    if(state.motion){copy.style.translate=`0 ${Math.min(y,700)*.15}px`;copy.style.opacity=String(clamp(1-y/(hero.offsetHeight*.75)));}else{copy.style.translate='';copy.style.opacity='';}
    state.visible=y<((passage?.offsetTop||hero.offsetHeight)+(passage?.offsetHeight||0));
  }else if(main.dataset.page==='atlas'){
    let next=0;for(const entry of atlasEntries){if(entry.getBoundingClientRect().top<vh*.52)next=Number(entry.dataset.atlasWorld);}
    if(next!==state.world)setWorld(next);
    state.visible=$('.atlas-layout').getBoundingClientRect().bottom>0;state.scroll=0;
  }else if(main.dataset.page==='journey'){
    const object=$('#the-object');state.visible=object.getBoundingClientRect().top>0;
    let current=0;chapters.forEach((link,i)=>{const target=$(link.hash,main);if(target&&target.getBoundingClientRect().top<vh*.5)current=i;});
    chapters.forEach((link,i)=>{if(i===current)link.setAttribute('aria-current','true');else link.removeAttribute('aria-current');});
  }else state.visible=false;
  if(outro){const r=outro.getBoundingClientRect();outro.style.setProperty('--outro-shift',state.motion?`${-12*clamp((vh-r.top)/(vh+r.height))}%`:'-5%');}
  if(aboutImage){const r=aboutImage.getBoundingClientRect();aboutImage.style.setProperty('--about-shift',state.motion?`${-16*clamp((vh-r.top)/(vh+r.height))}%`:'-8%');}
  renderer?.request();
}
function requestScroll(){if(!scrollFrame)scrollFrame=requestAnimationFrame(updateScroll);}
window.addEventListener('scroll',requestScroll,{passive:true});window.addEventListener('resize',requestScroll,{passive:true});
window.addEventListener('pointermove',event=>{state.pointer={x:clamp(event.clientX/innerWidth),y:clamp(event.clientY/innerHeight)};},{passive:true});

function fetchPage(url){
  const key=url.pathname;
  if(!pageCache.has(key)){
    const request=fetch(key,{credentials:'same-origin'}).then(response=>{if(!response.ok)throw new Error('Page could not load');return response.text();}).then(text=>{
      const parsed=new DOMParser().parseFromString(text,'text/html');if(!$('#page-content',parsed))throw new Error('Invalid page');return parsed;
    }).catch(error=>{pageCache.delete(key);throw error;});
    pageCache.set(key,request);
  }
  return pageCache.get(key);
}

async function navigate(url,{pop=false}={}){
  const sequence=++navigationSequence;navigating=true;
  const requestedUrl=url.pathname+url.search+url.hash;
  const restoreY=pop?(scrollPositions.get(requestedUrl)??0):0;
  scrollPositions.set(currentUrl,scrollY);
  if(menu.open){menu.classList.remove("is-open");menu.close();};
  $('#route-label').textContent=agency ? (url.pathname.split('/')[1] || 'Home') : url.pathname==='/otherwhere/about/'?'A little less ordinary.':url.pathname==='/worlds/'?'Choose your elsewhere.':'Somewhere new.';
  try{
    const coverMs=agency?1200:400;
    const leaveMs=agency?650:650;
    // Paint the parked (off-screen) slate state before covering so mobile Safari runs the transition.
    curtain.classList.remove('is-leaving');
    curtain.classList.add('is-reset');
    void curtain.offsetWidth;
    await nextFrame();
    if(sequence!==navigationSequence)return;
    curtain.classList.remove('is-reset');
    curtain.classList.add('is-covering');
    const [parsed]=await Promise.all([fetchPage(url),delay(state.motion?coverMs:0)]);
    if(sequence!==navigationSequence)return;
    clearTimeout(sceneTimer);sceneSequence++;
    const next=document.importNode($('#page-content',parsed),true);
    main.replaceWith(next);main=next;
    document.title=parsed.title;
    $('meta[name=description]').content=$('meta[name=description]',parsed)?.content||'';
    for (const meta of $$('meta[property^="og:"]')) {
      meta.content = parsed.querySelector(`meta[property="${meta.getAttribute('property')}"]`).content;
    }
    if(!pop)history.pushState({},'',requestedUrl);
    currentUrl=requestedUrl;
    window.scrollTo({top:restoreY,behavior:'instant'});
    mountPage();
    const anchor = !pop && url.hash ? document.getElementById(url.hash.slice(1)) : null;
    if (anchor) {
      anchor.tabIndex = -1;
      anchor.scrollIntoView({behavior:'instant'});
    }
    (anchor || main).focus({preventScroll:true});
    $('#announcement').textContent=`${document.title.replace(' — OTHERWHERE','')}. Page loaded.`;
    await delay(state.motion?320:0);if(sequence!==navigationSequence)return;
    curtain.classList.add('is-leaving');curtain.classList.remove('is-covering');
    await delay(state.motion?leaveMs:0);if(sequence!==navigationSequence)return;
    curtain.classList.add('is-reset');curtain.classList.remove('is-leaving');void curtain.offsetWidth;curtain.classList.remove('is-reset');navigating=false;
    requestScroll();
  }catch(error){if(sequence!==navigationSequence)return;navigating=false;location.assign(url.href);}
}

document.addEventListener('click',event=>{
  const pause=event.target.closest('.logo-toggle');
  if(pause){
    const paused=pause.getAttribute('aria-pressed')!=='true';
    pause.setAttribute('aria-pressed',String(paused));
    pause.closest('.client-band').classList.toggle('is-paused',paused);
    return;
  }
  const select=event.target.closest('[data-select-world]');
  if(select){setWorld(Number(select.dataset.selectWorld),{home:true});return;}
  const arrow=event.target.closest('[data-direction]');if(arrow){setWorld(state.world+Number(arrow.dataset.direction),{home:true});return;}
  const link=event.target.closest('a[href]');
  if(!link||event.button>0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey||link.target||link.hasAttribute('download'))return;
  const url=new URL(link.href,location.href);
  if(url.origin!==location.origin||!knownRoute(url.pathname))return;
  if(url.pathname===location.pathname&&url.search===location.search){
    if(menu.open){menu.classList.remove('is-open');menu.close();}
    if(url.hash&&url.hash!=='#page-content')return;
    main.focus({preventScroll:true});
    event.preventDefault();window.scrollTo({top:0,behavior:state.motion?'smooth':'instant'});return;
  }
  event.preventDefault();navigate(url);
});
document.addEventListener('pointerover',event=>{
  if(!finePointer.matches)return;const link=event.target.closest('a[href]');if(!link)return;
  const url=new URL(link.href,location.href);if(url.origin===location.origin&&knownRoute(url.pathname)&&url.pathname!==location.pathname)fetchPage(url).catch(()=>{});
},{passive:true});
window.addEventListener('popstate',()=>{
  const url=new URL(location.href);
  if(url.pathname===new URL(currentUrl,location.origin).pathname){currentUrl=url.pathname+url.search+url.hash;const anchor=url.hash?document.getElementById(url.hash.slice(1)):null;if(anchor)anchor.scrollIntoView({behavior:'instant'});else window.scrollTo({top:scrollPositions.get(currentUrl)??0,behavior:'instant'});return;}
  navigate(url,{pop:true});
});
document.addEventListener('keydown',event=>{
  if(menu.open||navigating||event.altKey||event.metaKey||event.ctrlKey||event.target.closest('input,textarea,select,canvas'))return;
  if(main.dataset.page==='home'&&scrollY<innerHeight*.5&&['ArrowLeft','ArrowRight'].includes(event.key)){event.preventDefault();setWorld(state.world+(event.key==='ArrowRight'?1:-1),{home:true});}
});

let menuClosing=false;
function openMenu(){
  if(menu.open||menuClosing)return;
  menu.showModal();
  document.body.style.overflow='hidden';
  requestAnimationFrame(()=>requestAnimationFrame(()=>menu.classList.add('is-open')));
}
function closeMenu(){
  if(!menu.open||menuClosing)return;
  menuClosing=true;
  menu.classList.remove('is-open');
  const finish=event=>{
    if(event&&event.target!==menu)return;
    menu.removeEventListener('transitionend',finish);
    clearTimeout(fallback);
    if(menu.open)menu.close();
    menuClosing=false;
  };
  menu.addEventListener('transitionend',finish);
  const fallback=setTimeout(finish,state.motion?900:50);
}
$('#menu-open')?.addEventListener('click',openMenu);
$('#menu-close')?.addEventListener('click',closeMenu);
menu?.addEventListener('cancel',event=>{event.preventDefault();closeMenu();});
menu?.addEventListener('close',()=>{
  menu.classList.remove('is-open');
  menuClosing=false;
  document.body.style.overflow='';
  if(!navigating)$('#menu-open')?.focus();
});

function applyMotion(){
  document.body.classList.toggle('motion-paused',!state.motion);
  renderer?.request();sculpture?.request();requestScroll();
}
reduced.addEventListener('change',()=>{state.motion=!reduced.matches;applyMotion();});
document.addEventListener('visibilitychange',()=>{
  if(!document.hidden){renderer?.request();sculpture?.request();}
});
mountPage();applyMotion();
