const $=(s,c=document)=>c.querySelector(s);
const $$=(s,c=document)=>[...c.querySelectorAll(s)];
const tracks=[
  {title:'La Grange',artist:'ZZ Top',src:'assets/audio/la-grange.mp3',art:'assets/covers/la-grange.webp'},
  {title:'Paranoid',artist:'Black Sabbath',src:'assets/audio/paranoid.mp3',art:'assets/covers/paranoid.webp'},
  {title:'Like a Stone',artist:'Audioslave',src:'assets/audio/like-a-stone.mp3',art:'assets/covers/like-a-stone.webp'},
  {title:'Amazonia',artist:'Gojira',src:'assets/audio/amazonia.mp3',art:'assets/covers/amazonia.webp'}
];
const cards=Array.from({length:18},(_,i)=>`assets/cards/card-${String(i+1).padStart(2,'0')}.webp`);
let currentTrack=0,currentCard=0,effectsOn=true,lastTrail=0,cardAuto=true,cardTimer=null,currentTab=null;
const audio=$('#audio');
const eq=$('#eq');
const seek=$('#seek');
const volume=$('#volume');
const popupPanel=$('#popupPanel');
const interiorShell=$('#interiorShell');
function fmt(s){
  if(!Number.isFinite(s)) return '0:00';
  return `${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,'0')}`;
}
function buildEqualizer(){
  eq.innerHTML='';
  for(let i=0;i<18;i++){
    const b=document.createElement('span');
    b.className='eq-bar';
    b.style.setProperty('--min',`${8+Math.random()*18}%`);
    b.style.setProperty('--max',`${32+Math.random()*58}%`);
    b.style.setProperty('--dur',`${0.48+Math.random()*0.85}s`);
    eq.appendChild(b);
  }
}
function safePlay(){
  const playPromise=audio.play();
  if(playPromise && typeof playPromise.catch==='function') playPromise.catch(()=>{});
}
function updateSeekUI(){
  const p=audio.duration?(audio.currentTime/audio.duration)*100:0;
  seek.value=p;
  seek.style.setProperty('--seek-progress',`${p}%`);
  $('#currentTime').textContent=fmt(audio.currentTime);
  $('#durationTime').textContent=fmt(audio.duration);
}
function loadTrack(index,{autoplay=false,resetTime=true}={}){
  currentTrack=(index+tracks.length)%tracks.length;
  const t=tracks[currentTrack];
  audio.src=t.src;
  audio.load();
  if(resetTime){
    seek.value=0;
    seek.style.setProperty('--seek-progress','0%');
    $('#currentTime').textContent='0:00';
  }
  $('#trackTitle').textContent=t.title;
  $('#trackArtist').textContent=t.artist;
  const landingTrackEl=$('#landingTrack'); if(landingTrackEl) landingTrackEl.textContent=`${t.title} · ${t.artist}`;
  $('#topTrack').textContent=`${t.title} · ${t.artist}`;
  $('#albumArt').src=t.art;
  $('#albumArt').alt=`Portada de ${t.title}`;
  if(autoplay) safePlay();
}
function setPlaying(isPlaying){
  $('#playIcon').textContent=isPlaying?'❚❚':'▶';
  eq.classList.toggle('playing',isPlaying);
}
function togglePlay(){
  if(audio.paused) safePlay(); else audio.pause();
}
function setVolume(v){
  const num=Math.max(0,Math.min(100,Number(v)||0));
  audio.volume=num/100;
  volume.value=num;
  $('#volumeOut').textContent=`${num}%`;
}
function createStars(){
  document.querySelectorAll('[data-stars]').forEach(layer=>{
    const n=Number(layer.dataset.stars||10);
    layer.innerHTML='';
    const f=document.createDocumentFragment();
    for(let i=0;i<n;i++){
      const s=document.createElement('span');
      s.className='star';
      s.style.setProperty('--x',`${Math.random()*100}%`);
      s.style.setProperty('--y',`${Math.random()*100}%`);
      s.style.setProperty('--alpha',(0.25+Math.random()*0.7).toFixed(2));
      s.style.setProperty('--dur',`${1.4+Math.random()*2.9}s`);
      f.appendChild(s);
    }
    layer.appendChild(f);
  });
}
function createShooting(){
  document.querySelectorAll('[data-shooting]').forEach(layer=>{
    const n=Number(layer.dataset.shooting||6);
    layer.innerHTML='';
    const f=document.createDocumentFragment();
    for(let i=0;i<n;i++){
      const s=document.createElement('span');
      s.className='shooting-star';
      s.style.left=`${-15+Math.random()*50}%`;
      s.style.top=`${Math.random()*45}%`;
      s.style.setProperty('--dur',`${7+Math.random()*6}s`);
      s.style.animationDelay=`${-Math.random()*12}s`;
      f.appendChild(s);
    }
    layer.appendChild(f);
  });
}
function createSparks(){
  document.querySelectorAll('[data-sparks]').forEach(layer=>{
    const n=Number(layer.dataset.sparks||10);
    const glyphs=['✦','⋆','♪','♡'];
    layer.innerHTML='';
    const f=document.createDocumentFragment();
    for(let i=0;i<n;i++){
      const s=document.createElement('span');
      s.className='spark';
      s.textContent=glyphs[i%glyphs.length];
      s.style.setProperty('--x',`${5+Math.random()*90}%`);
      s.style.setProperty('--y',`${6+Math.random()*88}%`);
      s.style.setProperty('--alpha',(0.18+Math.random()*0.48).toFixed(2));
      s.style.setProperty('--size',`${10+Math.random()*18}px`);
      s.style.setProperty('--dur',`${3.2+Math.random()*4.5}s`);
      s.style.animationDelay=`${-Math.random()*4}s`;
      f.appendChild(s);
    }
    layer.appendChild(f);
  });
}
function toggleEffects(){
  effectsOn=!effectsOn;
  document.body.classList.toggle('effects-paused',!effectsOn);
  $$('[data-effects-label]').forEach(el=>el.textContent=effectsOn?'Pausar efectos':'Activar efectos');
  if(!effectsOn) $$('.cursor-trail').forEach(el=>el.remove());
}
function cursorTrail(x,y){
  if(!effectsOn || performance.now()-lastTrail<36) return;
  lastTrail=performance.now();
  const t=document.createElement('span');
  t.className='cursor-trail';
  t.textContent=['✦','♡','♪','⋆'][Math.floor(Math.random()*4)];
  t.style.left=`${x}px`;
  t.style.top=`${y}px`;
  t.style.setProperty('--dx',`${-9+Math.random()*18}px`);
  document.body.appendChild(t);
  t.addEventListener('animationend',()=>t.remove(),{once:true});
}
document.addEventListener('mousemove',e=>{
  const c=$('#cursorStar');
  if(c){c.style.left=`${e.clientX}px`;c.style.top=`${e.clientY}px`;}
  cursorTrail(e.clientX,e.clientY);
},{passive:true});
function showPlayer(){
  $('#landing').classList.add('hidden');
  $('#playerScreen').classList.remove('hidden');
  if(audio.paused) safePlay();
}
function showLanding(){
  closePanel();
  $('#playerScreen').classList.add('hidden');
  $('#landing').classList.remove('hidden');
}
function showPanel(tab){
  currentTab=tab;
  popupPanel.classList.remove('hidden');
  interiorShell.classList.add('with-pane');
  $$('.menu-btn').forEach(btn=>btn.classList.toggle('active',btn.dataset.tab===tab));
  $$('.popup-pane').forEach(p=>p.classList.toggle('active',p.id===`tab-${tab}`));
  if(tab==='cards') startCardAuto(); else clearInterval(cardTimer);
}
function closePanel(){
  currentTab=null;
  popupPanel.classList.add('hidden');
  interiorShell.classList.remove('with-pane');
  $$('.menu-btn').forEach(btn=>btn.classList.remove('active'));
  $$('.popup-pane').forEach(p=>p.classList.remove('active'));
  clearInterval(cardTimer);
}
function renderDots(){
  const d=$('#cardDots');
  d.innerHTML='';
  cards.forEach((_,i)=>{
    const b=document.createElement('button');
    b.className=i===currentCard?'active':'';
    b.setAttribute('aria-label',`Tarjeta ${i+1}`);
    b.addEventListener('click',()=>{currentCard=i;renderCard();restartCardAuto();});
    d.appendChild(b);
  });
}
let cardRequest=0;
function renderCard(){
  const img=$('#cardImg');
  const index=currentCard;
  const token=++cardRequest;
  const next=cards[index];
  const pre=new Image();
  pre.onload=()=>{
    if(token!==cardRequest) return;
    img.src=next;
    img.alt=`Tarjeta Maya ${index+1}`;
    $('#cardNumber').textContent=String(index+1).padStart(2,'0');
    renderDots();
  };
  pre.src=next;
}
function nextCard(dir=1){
  currentCard=(currentCard+dir+cards.length)%cards.length;
  renderCard();
}
function startCardAuto(){
  clearInterval(cardTimer);
  if(cardAuto && currentTab==='cards') cardTimer=setInterval(()=>nextCard(1),7000);
}
function restartCardAuto(){startCardAuto();}
async function updateVisitCounter(){
  const display=$('#visitNumber');
  const badge=$('#visitBadge');
  const label=$('#visitLabel');
  const seenKey='maya_v25_unique_seen';
  const cacheKey='maya_v25_unique_total';
  const ns='xatspace-maya-109865673';
  const key='maya-v25-visitantes-unicos';
  const read=k=>{try{return localStorage.getItem(k);}catch{return null;}};
  const save=(k,v)=>{try{localStorage.setItem(k,v);}catch{}};
  const parse=value=>{
    if(typeof value!=='number' && (typeof value!=='string' || !/^\d+$/.test(value))) return null;
    const n=Number(value);
    return Number.isSafeInteger(n)&&n>=0?n:null;
  };
  const cached=parse(read(cacheKey));
  const seen=read(seenKey)==='1';
  const confirmed=(count)=>{
    display.classList.remove('counter-status','hidden');
    display.textContent=count.toLocaleString('es-MX');
    display.title='Visitas únicas registradas';
    display.removeAttribute('aria-busy');
    label.classList.remove('hidden');
    badge.classList.add('hidden');
    save(cacheKey,String(count));
    save(seenKey,'1');
  };
  const status=(message,title)=>{
    display.classList.add('counter-status');
    display.textContent=message;
    display.title=title;
    display.removeAttribute('aria-busy');
  };
  if(cached!==null){
    display.classList.remove('counter-status');
    display.textContent=cached.toLocaleString('es-MX');
    display.title='Último total confirmado; consultando actualización.';
  }
  const preview=['file:'].includes(location.protocol)||['localhost','127.0.0.1','::1','[::1]'].includes(location.hostname);
  if(preview){
    if(cached===null) status('Vista local','El total real se consulta en la página publicada.');
    else display.removeAttribute('aria-busy');
    return;
  }
  const params=new URLSearchParams({unique:'true'});
  if(seen) params.set('readOnly','true');
  const endpoint=new URL('https://counterapi.com/api/'+ns+'/view/'+key);
  endpoint.search=params.toString();
  async function viaFetch(){
    const controller=new AbortController();
    const timer=setTimeout(()=>controller.abort(),4500);
    try{
      const response=await fetch(endpoint,{cache:'no-store',mode:'cors',signal:controller.signal});
      if(!response.ok) throw new Error('Counter HTTP');
      const data=await response.json();
      const count=parse(data?.value);
      if(count===null) throw new Error('Counter value');
      return count;
    }finally{clearTimeout(timer);}
  }
  function viaJSONP(){
    return new Promise((resolve,reject)=>{
      const callback='mayaVisitCb_'+Math.random().toString(36).slice(2);
      const url=new URL(endpoint);
      url.searchParams.set('callback',callback);
      const script=document.createElement('script');
      let done=false;
      let timer;
      const finish=(error,count)=>{
        if(done) return;
        done=true;
        clearTimeout(timer);
        script.remove();
        delete window[callback];
        if(error) reject(error); else resolve(count);
      };
      window[callback]=data=>{
        const count=parse(data?.value);
        if(count===null) finish(new Error('Counter value'));
        else finish(null,count);
      };
      script.async=true;
      script.onerror=()=>finish(new Error('Counter script'));
      script.onload=()=>finish(new Error('Counter callback missing'));
      script.src=url.href;
      timer=setTimeout(()=>finish(new Error('Counter timeout')),4500);
      document.head.appendChild(script);
    });
  }
  function viaBadge(){
    return new Promise((resolve,reject)=>{
      const url=new URL('https://counterapi.com/counter.svg');
      url.search=new URLSearchParams({...Object.fromEntries(params),ns,action:'view',key,label:'Visitas únicas',style:'flat',color:'e193ba',labelColor:'151017',_t:String(Date.now())}).toString();
      let done=false;
      const finish=(ok)=>{
        if(done) return;
        done=true;
        clearTimeout(timer);
        badge.onload=badge.onerror=null;
        if(ok) resolve(); else{badge.removeAttribute('src');reject(new Error('Counter badge'));}
      };
      const timer=setTimeout(()=>finish(false),4500);
      badge.onload=()=>finish(true);
      badge.onerror=()=>finish(false);
      badge.src=url.href;
    });
  }
  try{
    try{confirmed(await viaFetch());}
    catch{confirmed(await viaJSONP());}
    return;
  }catch{
    try{
      await viaBadge();
      badge.classList.remove('hidden');
      label.classList.add('hidden');
      display.classList.add('hidden');
      display.removeAttribute('aria-busy');
      return;
    }catch{
      if(cached===null) status('No disponible','No se pudo conectar al contador. Intenta de nuevo más tarde.');
      else{
        display.title='Último total confirmado; no se pudo actualizar.';
        display.removeAttribute('aria-busy');
      }
    }
  }
}
$('#enterBtn').addEventListener('click',showPlayer);
$('#homeBtn').addEventListener('click',showLanding);
$('#closePanel').addEventListener('click',closePanel);
$('#playBtn').addEventListener('click',togglePlay);
$('#prevTrack').addEventListener('click',()=>loadTrack(currentTrack-1,{autoplay:true}));
$('#nextTrack').addEventListener('click',()=>loadTrack(currentTrack+1,{autoplay:true}));
volume.addEventListener('input',e=>setVolume(e.target.value));
seek.addEventListener('input',e=>{
  const p=Number(e.target.value)||0;
  e.target.style.setProperty('--seek-progress',`${p}%`);
  if(Number.isFinite(audio.duration)&&audio.duration>0) audio.currentTime=(audio.duration*p)/100;
});
$$('[data-toggle-effects]').forEach(btn=>btn.addEventListener('click',toggleEffects));
$$('.menu-btn').forEach(btn=>btn.addEventListener('click',()=>{
  const tab=btn.dataset.tab;
  if(currentTab===tab && !popupPanel.classList.contains('hidden')) closePanel();
  else showPanel(tab);
}));
$('#cardPrev').addEventListener('click',()=>{nextCard(-1);restartCardAuto();});
$('#cardNext').addEventListener('click',()=>{nextCard(1);restartCardAuto();});
$('#cardAuto').addEventListener('click',e=>{
  cardAuto=!cardAuto;
  e.currentTarget.classList.toggle('on',cardAuto);
  e.currentTarget.setAttribute('aria-pressed',String(cardAuto));
  startCardAuto();
});
audio.addEventListener('play',()=>setPlaying(true));
audio.addEventListener('pause',()=>setPlaying(false));
audio.addEventListener('ended',()=>loadTrack(currentTrack+1,{autoplay:true}));
audio.addEventListener('loadedmetadata',updateSeekUI);
audio.addEventListener('timeupdate',updateSeekUI);
audio.addEventListener('canplay',()=>{$('#durationTime').textContent=fmt(audio.duration);});
audio.addEventListener('error',()=>{console.warn('No se pudo cargar el audio actual.');});
document.addEventListener('keydown',e=>{
  if(e.code==='Space' && !document.activeElement.closest('input,button,a,textarea,select,[contenteditable]')){e.preventDefault();togglePlay();}
  if(e.key==='Escape' && currentTab) closePanel();
  if(currentTab==='cards'){
    if(e.key==='ArrowRight'){nextCard(1);restartCardAuto();}
    if(e.key==='ArrowLeft'){nextCard(-1);restartCardAuto();}
  }
});
setVolume(72);
buildEqualizer();
createStars();
createShooting();
createSparks();
loadTrack(0,{autoplay:false});
renderCard();
updateVisitCounter();
