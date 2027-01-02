(()=>{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],body=document.body;
const still=matchMedia('(prefers-reduced-motion:reduce)').matches||!window.gsap,phone=matchMedia('(max-width:900px)'),clamp=(n,a=0,b=1)=>Math.min(b,Math.max(a,n)),ease=k=>k*k*(3-2*k);
if(window.ScrollTrigger){gsap.registerPlugin(ScrollTrigger);ScrollTrigger.config({ignoreMobileResize:true})}

let lenis;if(!still&&window.Lenis&&!phone.matches&&matchMedia('(hover:hover)').matches){lenis=new Lenis({lerp:.1});lenis.on('scroll',()=>ScrollTrigger.update());gsap.ticker.add(t=>lenis.raf(t*1000));gsap.ticker.lagSmoothing(0)}
const menu=$('#menu'),shut=()=>{body.classList.remove('menu');menu.setAttribute('aria-expanded','false');$('span',menu).textContent='Menu';lenis?.start()};
menu.addEventListener('click',()=>{const on=body.classList.toggle('menu');menu.setAttribute('aria-expanded',on);$('span',menu).textContent=on?'Close':'Menu';on?lenis?.stop():lenis?.start()});
addEventListener('keydown',e=>{if(e.key==='Escape'&&body.classList.contains('menu')){shut();menu.focus()}});
addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(!a)return;const t=$(a.getAttribute('href'));if(!t)return;e.preventDefault();shut();
  if(a.dataset.pick){const s=$('form select');s.value=a.dataset.pick;s.dispatchEvent(new Event('change',{bubbles:true}))}
  if(lenis)lenis.scrollTo(t,{duration:1.6});else t.scrollIntoView({behavior:still?'auto':'smooth'})});

const up=h=>gsap.fromTo($$('.w>span',h),{yPercent:130},{yPercent:0,delay:h.closest('.open')&&scrollY<40?1.7:0,duration:1.2,ease:'expo.out',stagger:.07,overwrite:true});
if(!still){const seen=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){up(e.target);seen.unobserve(e.target)}}),{rootMargin:'0px 0px -10% 0px'});$$('.rise').forEach(h=>{gsap.set($$('.w>span',h),{yPercent:130});seen.observe(h)})}

// films: a phone gets a lighter file of the same film, a computer the full one
const cut=()=>matchMedia('(max-width:900px) and (orientation:portrait)').matches?'phone':'wide';
let want=!still;const play=v=>{v.muted=v.defaultMuted=true;if(want)v.play().catch(()=>{})};
const put=(v,k)=>{v.dataset.k=k;const src=`video/${k}-${cut()}.mp4`;v.poster=`img/${k}-wide.webp`;if(v.getAttribute('src')!==src)v.src=src};
const trail=$('#trail');let first=true;if(trail){put(trail,'trail');play(trail);const stop=$('.stop');
  new IntersectionObserver(([e])=>{first=e.isIntersecting;first?play(trail):trail.pause()}).observe(trail);
  stop.addEventListener('click',()=>{want=!want;want?play(trail):trail.pause()});
  const tell=()=>{trail.closest('.open').classList.toggle('stopped',!want);stop.setAttribute('aria-label',want?'Pause the film':'Play the film')};tell();stop.addEventListener('click',tell);
  if(!still)gsap.matchMedia().add('(min-width:901px)',()=>{gsap.to(trail,{scale:1.12,yPercent:7,ease:'none',scrollTrigger:{trigger:'.open',start:'top top',end:'bottom top',scrub:true}})})}
// each project fills the screen, opening from a slit
const reel=$('.reel');if(reel){const sc=$$('.sc'),v=sc.map(s=>$('video',s)),tx=sc.map(s=>$('.tx',s)),ix=$$('.idx a'),N=sc.length,span=N-.35;let on=-2;
  v.forEach(x=>x.poster=`img/${x.dataset.k}-wide.webp`);
  const go=()=>{const r=reel.getBoundingClientRect(),H=$('.st').offsetHeight,T=r.top>0?0:-r.top/(r.height-H)*span,come=clamp(1-r.top/H),cur=r.top<H*1.5&&r.bottom>0?Math.min(N-1,Math.floor(T+.25)):-1;
    if(cur<0&&on<0)return;
    sc.forEach((s,i)=>{const o=i?ease(clamp((T-i+.42)/.42)):1,last=i===N-1,gone=last?0:ease(clamp((T-i-.58)/.42));s.style.visibility=o>0&&gone<1?'visible':'hidden';s.style.clipPath=o<1?`inset(${50*(1-o)}% 0)`:'none';
      if(!still)v[i].style.transform=cut()==='phone'?'':`scale(${1.14-.14*(i?o:ease(come))+gone*.08})`;tx[i].style.opacity=(i?clamp((o-.55)/.45):1)*(1-clamp(gone*2.2));if(!still)tx[i].style.transform=`translateY(${(i?1-o:0)*60-gone*50}px)`;tx[i].style.pointerEvents=i===cur?'':'none';tx[i].inert=cur>=0&&i!==cur;ix[i].style.setProperty('--p',clamp((T-i+.25)/(last?.9:1)))});
    if(cur!==on){on=cur;ix.forEach((a,i)=>a.classList.toggle('on',i===cur));v.forEach((x,i)=>{if(cur>=0&&Math.abs(i-cur)<2){put(x,x.dataset.k);play(x)}else x.pause()})}};
  addEventListener('scroll',go,{passive:true});addEventListener('resize',go);go();
  let was=cut();addEventListener('resize',()=>{if(cut()===was)return;was=cut();if(trail){put(trail,'trail');if(first)play(trail)}v.forEach(x=>{if(x.src){put(x,x.dataset.k);if(on>=0)play(x)}})});
  // some phones wait for the first touch before a film may play
  for(const n of['touchend','click'])addEventListener(n,()=>{if(first&&trail.paused)play(trail);if(on>=0&&v[on].paused)play(v[on])},{passive:true})}
$$('.contact .bg video').forEach(v=>{v.poster=`img/${v.dataset.k}-wide.webp`;new IntersectionObserver(([e])=>{if(e.isIntersecting&&!still){put(v,v.dataset.k);play(v)}else v.pause()}).observe(v)});
// photos: tabs, arrows, drag, and a large view
const track=$('.track');if(track){const figs=$$('figure',track),tabs=$$('.tabs button'),pic=figs.map(f=>$('img,video',f)),view=$('#view'),box=$('.big1',view),pad=()=>parseFloat(getComputedStyle(track).paddingLeft),to=x=>track.scrollTo({left:x,behavior:still?'auto':'smooth'});
  const slide=()=>{const L=track.scrollLeft,W=innerWidth,end=L>track.scrollWidth-track.clientWidth-8;let k=figs[0].dataset.k;figs.forEach((f,i)=>{const x=f.offsetLeft-L;if(x<W*.4)k=f.dataset.k;if(!still&&!phone.matches&&x<W&&x+f.offsetWidth>0)pic[i].style.transform=`translateX(${((x+f.offsetWidth/2)/W-.5)*-9}%)`});if(end)k=figs.at(-1).dataset.k;tabs.forEach(b=>{b.classList.toggle('on',b.dataset.k===k);b.setAttribute('aria-pressed',b.dataset.k===k)})};
  // fetch the whole row before it is reached, so that a swipe never shows an empty box
  const near=new IntersectionObserver(([e])=>{if(!e.isIntersecting)return;near.disconnect();$$('img',track).forEach(i=>i.loading='eager')},{rootMargin:'120% 0px'});near.observe(track);
  track.addEventListener('scroll',slide,{passive:true});addEventListener('resize',slide);slide();
  tabs.forEach(b=>b.addEventListener('click',()=>to(figs.find(f=>f.dataset.k===b.dataset.k).offsetLeft-pad())));
  $$('.arr button').forEach((b,i)=>b.addEventListener('click',()=>to(track.scrollLeft+(i?1:-1)*innerWidth*.7)));
  $$('video',track).forEach(v=>new IntersectionObserver(([e])=>{if(e.isIntersecting&&!still){if(!v.src)v.src=v.dataset.src;play(v)}else v.pause()},{threshold:.2}).observe(v));
  let down=null,moved=false;track.addEventListener('pointerdown',e=>{moved=false;if(e.pointerType==='mouse'&&!e.button)down=[e.clientX,track.scrollLeft]});
  addEventListener('pointermove',e=>{if(!down)return;const d=e.clientX-down[0];if(Math.abs(d)>5){moved=true;track.classList.add('drag')}if(moved)track.scrollLeft=down[1]-d});addEventListener('pointerup',()=>{down=null;track.classList.remove('drag')});
  let at=0;const show=(i,d)=>{at=(i+figs.length)%figs.length;const b=$('button',figs[at]),film=b.dataset.s==='drone',n=document.createElement(film?'video':'img');
    if(film){n.src='video/drone.mp4';n.loop=n.muted=n.playsInline=n.controls=true;play(n)}else{n.src=`img/${b.dataset.s}.webp`;n.alt=$('img',b).alt}
    box.replaceChildren(n);$('p',view).textContent=b.dataset.c;if(d&&!still)n.animate([{clipPath:d>0?'inset(0 0 0 100%)':'inset(0 100% 0 0)',scale:'1.06'},{clipPath:'inset(0)',scale:'1'}],{duration:800,easing:'cubic-bezier(.7,0,.15,1)'})};
  figs.forEach((f,i)=>$('button',f).addEventListener('click',()=>{if(moved)return;show(i);view.showModal();lenis?.stop()}));
  $('.x',view).addEventListener('click',()=>view.close());$('.pv',view).addEventListener('click',()=>show(at-1,-1));$('.nx',view).addEventListener('click',()=>show(at+1,1));
  view.addEventListener('keydown',e=>{if(e.key==='ArrowLeft')show(at-1,-1);if(e.key==='ArrowRight')show(at+1,1)});view.addEventListener('close',()=>{lenis?.start();box.replaceChildren()});
  let sx=0;view.addEventListener('touchstart',e=>sx=e.touches[0].clientX,{passive:true});view.addEventListener('touchend',e=>{const d=e.changedTouches[0].clientX-sx;if(Math.abs(d)>50)show(at+(d<0?1:-1),d<0?1:-1)})}
// the compare table lights up the column under the pointer
$$('.cmp table').forEach(t=>{const all=$$('tr',t);t.addEventListener('pointerover',e=>{const i=e.target.closest('td,thead th')?.cellIndex;all.forEach(r=>[...r.cells].forEach((x,k)=>x.classList.toggle('hi',i>0&&k===i)))});t.addEventListener('pointerleave',()=>$$('.hi',t).forEach(x=>x.classList.remove('hi')))});
const plan=$('#plan');if(plan){const im=$('img',plan);$$('[data-plan]').forEach(b=>b.addEventListener('click',()=>{im.src=`img/${b.dataset.plan}.webp`;im.alt=`Layout plan of ${b.dataset.name}`;plan.classList.remove('big');plan.showModal();lenis?.stop()}));plan.addEventListener('close',()=>lenis?.start());
im.addEventListener('click',e=>{const b=im.getBoundingClientRect(),x=(e.clientX-b.left)/b.width,y=(e.clientY-b.top)/b.height,d=im.parentNode;if(plan.classList.toggle('big')){d.scrollLeft=x*im.offsetWidth-d.clientWidth/2;d.scrollTop=y*im.offsetHeight-d.clientHeight/2}});
  $('button',plan).addEventListener('click',()=>plan.close());plan.addEventListener('click',e=>{if(e.target===plan)plan.close()})}
// numbers count up once
if(!still){const cnt=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;cnt.unobserve(e.target);const d=e.target,n=+d.dataset.to,s=d.textContent.endsWith('+')?'+':'',o={v:0};gsap.to(o,{v:n,duration:1.8,ease:'power3.out',onUpdate(){d.textContent=Math.round(o.v).toLocaleString('en-IN')+s}})}),{rootMargin:'0px 0px -12% 0px'});$$('dd[data-to]').forEach(d=>cnt.observe(d))}
const header=$('header'),open=$('.open');let py=0;
const roll=()=>{const y=scrollY,h=open.offsetHeight;header.classList.toggle('over',y<h-80);header.classList.toggle('solid',y>=h-80);header.classList.toggle('away',y>h*.5&&y>py+2&&!body.classList.contains('menu'));if(y<py-2)header.classList.remove('away');body.classList.toggle('past',y>h*.6);py=y};addEventListener('scroll',roll,{passive:true});roll();
if(!still){const m=phone.matches,sc=(trigger,start,end)=>({trigger,start,end,scrub:true});
  if($('.lead'))gsap.from('.lead>p,.lead>.btn',{y:30,opacity:0,duration:1.2,ease:'power3.out',delay:.6,clearProps:'transform,opacity'});
  $$('.cmp tbody tr').forEach(r=>gsap.fromTo(r,{'--k':0},{'--k':1,duration:1.4,ease:'expo.out',scrollTrigger:{trigger:r,start:'top 92%'}}));
  const road=$('.road');if(road){const n=road.getTotalLength(),car=$('.car'),towns=$$('.town');gsap.set(road,{strokeDasharray:n,strokeDashoffset:n});const at=towns.map(g=>{const c=$('circle',g),x=+c.getAttribute('cx'),y=+c.getAttribute('cy');let b=1e9,s=0;for(let i=0;i<=200;i++){const p=road.getPointAtLength(n*i/200),d=(p.x-x)**2+(p.y-y)**2;if(d<b){b=d;s=i/200}}return s});
    const lines=$$('.nh,.metro').map(e=>{const l=e.getTotalLength();gsap.set(e,{strokeDasharray:l,strokeDashoffset:l});return[e,l]}),later=$$('.later'),spots=$$('.spot');later.concat(spots).forEach(e=>e.classList.add('later','wait'));
    const o={k:0};gsap.to(o,{k:1,ease:'none',scrollTrigger:{trigger:'.ring svg',start:'top 78%',end:m?'bottom 45%':'bottom 70%',scrub:.6},onUpdate(){road.style.strokeDashoffset=n*(1-o.k);const p=road.getPointAtLength(n*o.k);car.setAttribute('transform',`translate(${p.x} ${p.y})`);towns.forEach((g,i)=>g.classList.toggle('on',o.k>=at[i]-.01));lines.forEach(([e,l])=>e.style.strokeDashoffset=l*(1-clamp((o.k-.35)/.4)));spots.forEach(e=>e.classList.toggle('wait',o.k<.5));later.forEach(e=>e.classList.toggle('wait',o.k<.85))}})}
  $$('.big').forEach(b=>gsap.fromTo($$('.x',b),{opacity:.16},{opacity:1,stagger:.1,ease:'none',scrollTrigger:sc(b,'top 82%','bottom 55%')}));
  const vb=$('.visit .bg img');if(vb&&!m)gsap.fromTo(vb,{yPercent:-7,scale:1.12},{yPercent:7,scale:1,ease:'none',scrollTrigger:sc('.visit','top bottom','bottom top')});
  if(!m)$$('.why figure').forEach(p=>gsap.fromTo($('img',p),{scale:1.25},{scale:1,ease:'none',scrollTrigger:sc(p,'top bottom','bottom 60%')}));
  const line=$('.visit ol');if(line)gsap.fromTo(line,{'--p':0},{'--p':1,ease:'none',scrollTrigger:sc(line,'top 82%',m?'bottom 60%':'top 30%')});
  $$('.near li,.next>div,.visit li>*,.why dl>div,blockquote,.jobs li,details').forEach(x=>gsap.from(x,{y:30,opacity:0,duration:1,ease:'power3.out',clearProps:'transform,opacity',scrollTrigger:{trigger:x,start:'top 93%'}}));
  gsap.from('.talk li',{y:60,opacity:0,duration:1,stagger:.09,ease:'back.out(1.6)',clearProps:'transform,opacity',scrollTrigger:{trigger:'.talk',start:'top 85%'}});
  document.fonts?.ready.then(()=>ScrollTrigger.refresh());addEventListener('load',()=>ScrollTrigger.refresh())}

// forms go to the client's own inboxes; the booking form also opens WhatsApp with the same words.
// WhatsApp never lets a website send by itself: the visitor presses send there.
const waLink=f=>{const d=new FormData(f),rows=[['Name','name'],['Phone','phone'],['Email','email'],['Project','project'],['Preferred day','preferred_day'],['Message','message']].map(([t,k])=>{let v=(d.get(k)||'').trim();if(k==='preferred_day'&&v)v=v.split('-').reverse().join('-');return v&&`${t}: ${v}`}).filter(Boolean);
  return `https://wa.me/${f.dataset.wa}?text=${encodeURIComponent('Hello GSR GRAND, I want to book a site visit.\n\n'+rows.join('\n'))}`};
$$('form').forEach(f=>f.addEventListener('submit',async e=>{e.preventDefault();const n=$('.note',f),b=$('button',f),test='preview' in body.dataset;n.className='w note';
  const data=new FormData(f),wa=f.dataset.wa&&waLink(f);
  const say=t=>{n.textContent=t;if(wa){const a=document.createElement('a');a.href=wa;a.target='_blank';a.rel='noopener';a.textContent='Open WhatsApp again';n.append(' ',a)}};
  // opened straight from the tap, so that phones do not block it
  if(wa)window.open(wa,'_blank','noopener');
  if(test)return say('Preview only: the email starts going out once the site is live.');
  b.disabled=true;n.textContent='Sending…';
  try{const r=await fetch(f.action,{method:'POST',body:data,headers:{Accept:'application/json'},keepalive:true});if(!r.ok)throw 0;say(f.dataset.ok);f.reset()}catch{n.classList.add('bad');say(wa?'The email could not be sent. Please press send in WhatsApp, or call us on 99948 16781.':'This could not be sent. Please call us on 99948 16781.')}
  b.disabled=false}));
for(const day of $$('input[type=date]')){const d=new Date;day.min=[d.getFullYear(),d.getMonth()+1,d.getDate()].map(x=>String(x).padStart(2,'0')).join('-')}
})();
