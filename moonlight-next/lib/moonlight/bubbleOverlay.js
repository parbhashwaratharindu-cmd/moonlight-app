import { SETS, META, MEDIA } from '../../data/categoriesMedia';

/* The Films / category bubble overlay. Created once by the engine, after the DOM exists (client only). */
export function createBubbleOverlay({ $, S, render, toast, resetSamplePaging }) {
/* ===== Films bubble overlay (opens on top of the main UI) ===== */

let GEN=SETS.films,CAT='films';
const HUE=[18,196,268,350,215,48,285,330,232,150,168],THUMBS={};/* optional poster URLs: {'Sci-Fi':[url,url,url]} */
const slug=g=>g.toLowerCase().replace(/[^a-z]+/g,'-'),RM=()=>matchMedia('(prefers-reduced-motion: reduce)').matches,rnd=(a,b)=>a+Math.random()*(b-a);
const ov=$('#fx'),lay=$('#fxlay'),bd=$('#fxbd'),fxl=$('#fxfx'),orb=$('#fxorb'),cv=$('#fxcv'),cx=cv.getContext('2d'),hog=$('#fxhog');
const F={on:false,items:[],tiles:[],picked:new Set(),firing:false,g:{down:false,moved:false,last:null},trail:[],raf:0,W:0,H:0,top:124,bot:150,timers:[]};
const later=(f,ms)=>{const t=setTimeout(f,ms);F.timers.push(t);return t};
function measure(){F.W=ov.clientWidth;F.H=ov.clientHeight;const d=Math.min(devicePixelRatio||1,2);cv.width=F.W*d;cv.height=F.H*d;cx.setTransform(d,0,0,d,0,0)}
/* ---- build + layout ---- */
function build(){lay.innerHTML='';bd.querySelectorAll('.fx-t').forEach(t=>t.remove());fxl.innerHTML='';F.items=[];F.tiles=[];F.picked.clear();F.firing=false;chips();$('#fxagain').classList.remove('on');$('#fxhint').textContent='Tap a bubble, or slash across several. Tickle the hedgehog to pop them all.';
 GEN.forEach((label,i)=>{const el=document.createElement('div');el.className='fx-b';el.style.opacity=0;const p=document.createElement('button');p.className='fx-p';p.textContent=label;p.style.setProperty('--h',HUE[i]);p.style.setProperty('--bd',rnd(3.8,5.6)+'s');p.style.setProperty('--bl',-rnd(0,4)+'s');el.appendChild(p);lay.appendChild(el);
  const it={label,el,p,s:'live',cx:0,cy:0,w:0,h:0};F.items.push(it);p.addEventListener('click',()=>{if(!F.g.moved)pop(it)});
  for(let k=0;k<3;k++){const t=document.createElement('div');t.className='fx-t';t.dataset.g=label;const ti=document.createElement('div');ti.className='fx-ti';const url=(THUMBS[label]||[])[k]||`https://picsum.photos/seed/${slug(label)}${k}/200/280`;ti.style.setProperty('--bg',`url(${url}),linear-gradient(${rnd(120,220)}deg,hsl(${HUE[i]} 60% 36%),hsl(${HUE[i]+50} 50% 14%))`);ti.style.setProperty('--d',rnd(5,9)+'s');ti.style.setProperty('--dl',-rnd(0,6)+'s');t.appendChild(ti);t._f={x:rnd(.05,.92),y:rnd(.12,.8),r:rnd(-12,12)};t._a=rnd(0,6.283);t._r=rnd(.15,.7);bd.appendChild(t);F.tiles.push(t)}})}
function pack(a,maxW,gap){const rows=[];let r=[],w=0;a.forEach(it=>{if(r.length&&w+gap+it.w>maxW){rows.push(r);r=[];w=0}w+=(r.length?gap:0)+it.w;r.push(it)});if(r.length)rows.push(r);return rows}
const put=it=>{it.el.style.transform=`translate3d(${it.cx-it.w/2}px,${it.cy-it.h/2}px,0)`};
function layout(rise,fit){const live=F.items.filter(i=>i.s==='live');if(!live.length)return;const {W,H}=F,gap=9,maxW=W-28,availH=H-F.top-F.bot;
 if(fit){let fs=1;for(let n=0;n<4;n++){ov.style.setProperty('--fs',fs);live.forEach(i=>{i.w=i.el.offsetWidth;i.h=i.el.offsetHeight});const rows=pack(live,maxW,gap),need=rows.length*(live[0].h+gap)-gap;if(need<=availH||fs<=.68)break;fs=Math.max(.68,fs*availH/need*.97)}}
 const rows=pack(live,maxW,gap),rh=live[0].h+gap,y0=F.top+(availH-(rows.length*rh-gap))/2;
 rows.forEach((r,ri)=>{const tw=r.reduce((a,i)=>a+i.w,0)+gap*(r.length-1);let x=(W-tw)/2;r.forEach(it=>{it.cx=x+it.w/2;it.cy=y0+ri*rh+it.h/2;x+=it.w+gap})});
 live.forEach((it,i)=>{if(rise){it.el.style.transitionDelay='0s';it.el.style.transform=`translate3d(${it.cx-it.w/2}px,${H+80}px,0)`;it.el.getBoundingClientRect();it.el.style.transitionDelay=RM()?'0s':i*35+'ms';it.el.style.opacity=1}put(it)});
 if(rise)later(()=>live.forEach(it=>it.el.style.transitionDelay='0s'),1200);settle()}
/* ---- lower layer: thumbnails gather into a soft ambient bubble ---- */
function settle(){const {W,H}=F,ocx=W/2,ocy=F.top+(H-F.top-F.bot)/2,n=F.picked.size,R=Math.min(W,H-F.top-F.bot)*.42;
 F.tiles.forEach(t=>{const on=F.picked.has(t.dataset.g);t.classList.toggle('in',on);t.style.zIndex=on?1:0;
  if(on)t.style.transform=`translate3d(${ocx+Math.cos(t._a)*R*t._r}px,${ocy+Math.sin(t._a)*R*t._r}px,0) rotate(${t._f.r*2}deg) scale(.95)`;else t.style.transform=`translate3d(${t._f.x*W}px,${t._f.y*H}px,0) rotate(${t._f.r}deg)`});
 orb.style.left=ocx+'px';orb.style.top=ocy+'px';orb.style.transform=`scale(${n?Math.min(W,H-F.top-F.bot)/360*(.55+.55*n/GEN.length):0})`;mediaSync()}
function chips(){const a=[...F.picked],e=$('#fxpicked');e.innerHTML=a.length?(a.length===GEN.length?'<span class="fx-chip">Everything</span>':a.slice(-3).map(g=>`<span class="fx-chip">${g.replace(/&/g,'&amp;')}</span>`).join('')+(a.length>3?`<span class="fx-chip">+${a.length-3}</span>`:'')):'';
 ov.dispatchEvent(new CustomEvent('moonlight:films',{detail:{genres:a,category:CAT}}));cta()}
/* ---- pop: inflate, burst into droplets, shockwave ring ---- */
function burst(it){if(RM())return;const x=it.cx,y=it.cy;const r=document.createElement('i');r.className='fx-ring';Object.assign(r.style,{left:x-it.w/2+'px',top:y-it.h/2+'px',width:it.w+'px',height:it.h+'px'});fxl.appendChild(r);r.animate([{transform:'scale(1)',opacity:.8},{transform:'scale(1.5)',opacity:0}],{duration:450,easing:'ease-out'}).onfinish=()=>r.remove();
 for(let k=0;k<9;k++){const d=document.createElement('i');d.className='fx-d';const a=k/9*6.283+rnd(-.3,.3),m=rnd(34,80),ox=rnd(-it.w/3,it.w/3);d.style.left=x+ox+'px';d.style.top=y+'px';fxl.appendChild(d);
  d.animate([{transform:'translate(-50%,-50%) scale(1)',opacity:.95},{transform:`translate(calc(-50% + ${Math.cos(a)*m}px),calc(-50% + ${Math.sin(a)*m}px)) scale(.15)`,opacity:0}],{duration:rnd(380,540),easing:'cubic-bezier(.2,.8,.3,1)'}).onfinish=()=>d.remove()}}
function pop(it){if(it.s!=='live'||!F.on)return;it.s='popping';it.p.classList.add('pop');burst(it);F.picked.add(it.label);chips();settle();
 later(()=>{it.s='gone';it.el.remove();if(!F.firing)after()},RM()?10:300)}
function after(){layout(false);if(!F.items.some(i=>i.s==='live')){$('#fxhint').textContent='All popped. Hit the button to see your picks.';$('#fxagain').classList.add('on')}}
/* ---- hedgehog tickle: wiggle, then fire quills that pop every remaining bubble ---- */
function popAll(){hog.classList.remove('tk');void hog.offsetWidth;hog.classList.add('tk');later(()=>hog.classList.remove('tk'),900);
 const live=F.items.filter(i=>i.s==='live');if(!live.length)return;F.firing=true;const r=hog.getBoundingClientRect(),ox=r.left+r.width*.5,oy=r.top+r.height*.32;let left=live.length;
 live.forEach((it,i)=>{const dx=it.cx-ox,dy=it.cy-oy,a=Math.atan2(dy,dx)*57.3,dist=Math.hypot(dx,dy);
  const fin=()=>{pop(it);if(--left===0)later(()=>{F.firing=false;after()},330)};
  if(RM()){fin();return}
  const q=document.createElement('i');q.className='fx-q'+(i%2?' m':'');fxl.appendChild(q);
  q.animate([{transform:`translate(${ox}px,${oy}px) rotate(${a}deg) scale(.5)`,opacity:0},{opacity:1,offset:.12},{transform:`translate(${it.cx}px,${it.cy}px) rotate(${a}deg) scale(1)`,opacity:1}],{duration:260+dist*.45,delay:240+i*60,easing:'cubic-bezier(.25,.1,.4,1)',fill:'both'}).onfinish=()=>{fin();q.animate([{opacity:1},{opacity:0}],{duration:200,fill:'forwards'}).onfinish=()=>q.remove()}})}
/* ---- slash gesture (window listeners, no pointer capture, so taps still work) ---- */
const hit=(x,y)=>F.items.find(it=>it.s==='live'&&((x-it.cx)/(it.w/2+6))**2+((y-it.cy)/(it.h/2+6))**2<=1);
function seg(a,b){const n=Math.max(1,Math.ceil(Math.hypot(b.x-a.x,b.y-a.y)/10));for(let i=0;i<=n;i++){const it=hit(a.x+(b.x-a.x)*i/n,a.y+(b.y-a.y)*i/n);if(it)pop(it)}}
const pt=e=>({x:e.clientX,y:e.clientY,t:performance.now()});
ov.addEventListener('pointerdown',e=>{if(e.button>0||e.target.closest('.fx-hog,.fx-close,.fx-again,.fx-go,.fx-cta'))return;const g=F.g;g.down=true;g.moved=false;g.last=pt(e);F.trail=[g.last];addEventListener('pointermove',mv);addEventListener('pointerup',up);addEventListener('pointercancel',up)});
function mv(e){const g=F.g;if(!g.down)return;const p=pt(e);if(Math.hypot(p.x-g.last.x,p.y-g.last.y)>6)g.moved=true;if(g.moved){seg(g.last,p);if(!RM()){F.trail.push(p);if(F.trail.length>40)F.trail.shift();draw()}}g.last=p}
function up(){const g=F.g;g.down=false;removeEventListener('pointermove',mv);removeEventListener('pointerup',up);removeEventListener('pointercancel',up);setTimeout(()=>g.moved=false,0)}
function draw(){if(F.raf)return;F.raf=requestAnimationFrame(function f(now){F.raf=0;cx.clearRect(0,0,F.W,F.H);F.trail=F.trail.filter(p=>now-p.t<380);
 for(let i=1;i<F.trail.length;i++){const a=F.trail[i-1],b=F.trail[i],l=1-(now-b.t)/380;cx.strokeStyle=`rgba(${i%2?125:254},${i%2?211:44},${i%2?252:85},${.8*l})`;cx.lineWidth=1+5*l;cx.lineCap='round';cx.beginPath();cx.moveTo(a.x,a.y);cx.lineTo(b.x,b.y);cx.stroke()}
 if(F.trail.length)F.raf=requestAnimationFrame(f)})}
/* ---- hedgehog eyes watch the pointer ---- */
let eq=0;addEventListener('pointermove',e=>{if(!F.on||eq||RM())return;eq=requestAnimationFrame(()=>{eq=0;const r=hog.getBoundingClientRect(),dx=e.clientX-(r.left+r.width*.3),dy=e.clientY-(r.top+r.height*.6),d=Math.hypot(dx,dy)||1,m=Math.min(2.6,d/50);$('#fxeyes').setAttribute('transform',`translate(${(dx/d*m).toFixed(2)} ${(dy/d*m).toFixed(2)})`)})},{passive:true});
hog.addEventListener('click',popAll);$('#fxagain').addEventListener('click',reset);$('#fxclose').addEventListener('click',close);
/* ---- open / close ---- */
function reset(){F.timers.forEach(clearTimeout);F.timers=[];measure();build();enrich();F.items.forEach(i=>{i.w=i.el.offsetWidth;i.h=i.el.offsetHeight});layout(true,true)}
function open(cat){if(F.on)return;CAT=SETS[cat]?cat:'films';GEN=SETS[CAT];setMeta();F.on=true;ov.classList.add('on');$('#wrap').inert=true;$('#rail').inert=true;$('#dr').inert=true;requestAnimationFrame(()=>ov.classList.add('show'));reset();$('#fxclose').focus({preventScroll:true})}
function close(){if(!F.on)return;F.on=false;F.timers.forEach(clearTimeout);F.timers=[];ov.classList.remove('show');$('#wrap').inert=false;$('#rail').inert=false;$('#dr').inert=false;
 setTimeout(()=>{if(!F.on){ov.classList.remove('on');lay.innerHTML='';fxl.innerHTML='';bd.querySelectorAll('.fx-t').forEach(t=>t.remove())}},260);const b=document.querySelector(`[data-c="${CAT}"]`);if(b)b.focus({preventScroll:true})}
addEventListener('keydown',e=>{if(F.on&&e.key==='Escape')close()});
let rz;addEventListener('resize',()=>{if(!F.on)return;clearTimeout(rz);rz=setTimeout(()=>{measure();F.items.forEach(i=>{if(i.s==='live'){i.w=i.el.offsetWidth;i.h=i.el.offsetHeight}});layout(false,true)},120)});
/* ---- per-category setup, smart CTA, and applying picks to the main feed ---- */
function setMeta(){const m=META[CAT];$('.fx-title b').textContent=m.i+' '+m.t;ov.setAttribute('aria-label',m.t+' categories');$('#fxclose').setAttribute('aria-label','Close '+m.t+' bubbles');hog.setAttribute('aria-label','Tickle the alien hedgehog to pop all categories')}
function cta(){const n=F.picked.size,all=F.items.length>0&&F.items.every(i=>i.s!=='live'),c=$('#fxcta');c.classList.toggle('on',n>0);c.classList.toggle('big',all);$('#fxgo').textContent=META[CAT].cta;$('#fxagain').textContent=all?'↺ Reset / Bring bubbles back':'↺ Reset'}
function go(){if(!F.picked.size)return;const g=GEN.filter(x=>F.picked.has(x));S.subs[CAT]=g.length===GEN.length?[]:g;resetSamplePaging();S.cat=CAT;S.view='home';close();render();scrollTo(0,0);toast(g.length===GEN.length?'Showing all '+META[CAT].t:'Showing '+g.length+' pick'+(g.length>1?'s':'')+' in '+META[CAT].t)}
$('#fxgo').addEventListener('click',go);
/* ---- lower layer: sample photos + muted looping clips for each sub-category gather into the ambient bubble ---- */
function enrich(){bd.querySelectorAll('.fx-t').forEach(t=>t.remove());F.tiles=[];const per=MEDIA[CAT]||{};
 GEN.forEach((label,i)=>{const arr=per[label]||[];[0,1,2,4].forEach(k=>{const m=arr[k];if(!m)return;const t=document.createElement('div');t.className='fx-t';t.dataset.g=label;const ti=document.createElement('div');ti.className='fx-ti';
  ti.style.setProperty('--bg',`url(${m.thumbnail}),linear-gradient(${rnd(120,220)}deg,hsl(${HUE[i]} 60% 36%),hsl(${HUE[i]+50} 50% 14%))`);ti.style.setProperty('--d',rnd(5,9)+'s');ti.style.setProperty('--dl',-rnd(0,6)+'s');
  t.appendChild(ti);t._m=m;t._f={x:rnd(.05,.92),y:rnd(.12,.8),r:rnd(-12,12)};t._a=rnd(0,6.283);t._r=rnd(.15,.7);bd.appendChild(t);F.tiles.push(t)})})}
function mediaSync(){let n=0;F.tiles.forEach(t=>{const m=t._m;if(!m||m.mediaType!=='video')return;const ti=t.firstChild;let v=ti.querySelector('video');
 if(t.classList.contains('in')&&n<4){n++;if(!v){v=document.createElement('video');v.className='smv';v.muted=true;v.loop=true;v.playsInline=true;v.autoplay=true;v.preload='metadata';v.poster=m.poster;v.src=m.mediaUrl;v.addEventListener('error',()=>v.remove(),{once:true});v.addEventListener('playing',()=>v.classList.add('on'),{once:true});ti.appendChild(v)}v.play().catch(()=>{})}else if(v)v.remove()})}
return{open,close}
}
