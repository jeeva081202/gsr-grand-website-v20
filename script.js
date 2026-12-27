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

const up=h=>gsap.fromTo($$('.w>span',h),{yPercent:130},{yPercent:0,delay:h.closest('.fly')&&scrollY<40?1.7:0,duration:1.2,ease:'expo.out',stagger:.07,overwrite:true});
if(!still){const seen=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){up(e.target);seen.unobserve(e.target)}}),{rootMargin:'0px 0px -10% 0px'});$$('.rise').forEach(h=>{gsap.set($$('.w>span',h),{yPercent:130});seen.observe(h)})}

// the opening film: tabs jump to each place, the picture leans a little with the pointer
const tour=$('#tour');if(tour){
  const fly=$('.fly'),lens=$('.lens'),tabs=$$('.scenes [data-t]'),now=$$('.now>div'),t0=tabs.map(b=>+b.dataset.t),stop=$('.stop'),tall=matchMedia('(max-width:900px) and (min-height:481px)');
  let want=!still,near=true;tour.muted=tour.defaultMuted=true;
  const go=()=>{if(want&&near&&!document.hidden)tour.play().catch(()=>{});else tour.pause();fly.classList.toggle('stopped',!want);stop.setAttribute('aria-label',want?'Pause the film':'Play the film')};
  const load=()=>{const k=tall.matches?'-phone':'',t=tour.currentTime;tour.poster=`img/four${k}.webp`;lens.style.backgroundImage=`url(img/four${k}.webp)`;tour.src=`video/four${k}.mp4`;tour.currentTime=t||.14;go()};
  tall.addEventListener('change',load);load();
  const mark=()=>{const t=tour.currentTime,end=tour.duration||30;let n=0;t0.forEach((v,i)=>{if(t>=v-.02)n=i});
    tabs.forEach((b,i)=>{const e=t0[i+1]??end;b.classList.toggle('on',i===n);now[i].classList.toggle('on',i===n);b.setAttribute('aria-pressed',i===n);b.style.setProperty('--p',i<n?1:i>n?0:clamp((t-t0[i])/(e-t0[i])))});if(near&&!tour.paused)requestAnimationFrame(mark)};
  for(const n of['play','seeked','loadedmetadata'])tour.addEventListener(n,mark);
  tabs.forEach((b,i)=>b.addEventListener('click',()=>{tour.currentTime=t0[i]+.12;go()}));
  stop.addEventListener('click',()=>{want=!want;go()});
  new IntersectionObserver(([e])=>{near=e.isIntersecting;go()}).observe(fly);document.addEventListener('visibilitychange',go);
  for(const n of['touchend','click'])addEventListener(n,()=>{if(tour.paused&&want&&near)tour.play().catch(()=>{})},{passive:true});
  if(!still){let x=0,y=0,cx=0,cy=0;const mouse=matchMedia('(hover:hover) and (pointer:fine)').matches,say=$('.say');
    if(mouse)fly.addEventListener('pointermove',e=>{x=e.clientX/innerWidth-.5;y=e.clientY/innerHeight-.5});
    gsap.ticker.add(()=>{if(!near)return;cx+=(x-cx)*.05;cy+=(y-cy)*.05;const s=clamp(scrollY/fly.offsetHeight);
      lens.style.transform=mouse||s?`scale(${1+(mouse?.035:0)+s*.16}) translate(${-cx*2.6}%,${-cy*2.2}%)`:'';say.style.opacity=clamp(1-s*2)})}}
// the name GSR Grand is a window onto the film; then the camera flies through a letter
const gate=$('.gate');if(gate){if(still||scrollY>40)gate.style.display='none';else{
  const c=gate.getContext('2d'),fly=$('.fly'),lens=$('.lens');let W,H,L,size,box,aim,t0=0;
  const set=()=>{const r=Math.min(devicePixelRatio||1,phone.matches?2:1.5);W=fly.clientWidth;H=fly.clientHeight;gate.width=W*r;gate.height=H*r;c.setTransform(r,0,0,r,0,0);
    L=W<700&&H>W?['GSR','Grand']:['GSR Grand'];c.font='100px Gloock,Georgia,serif';const w=Math.max(...L.map(x=>c.measureText(x).width));size=Math.min(W*.88/w*100,H*.62/L.length);
    box={x:W/2,y:lens.offsetTop+lens.offsetHeight/2}};
  const draw=g=>{g.font=size+'px Gloock,Georgia,serif';g.textAlign='center';g.textBaseline='middle';L.forEach((s,i)=>g.fillText(s,box.x,box.y+(i-(L.length-1)/2)*size*.92))};
  const find=()=>{const k=.5,o=document.createElement('canvas');o.width=W*k;o.height=H*k;const g=o.getContext('2d',{willReadFrequently:true});g.scale(k,k);draw(g);const d=g.getImageData(0,0,o.width,o.height).data;let best=0;aim=[box.x,box.y];
    for(let y=box.y-size*.35;y<box.y+size*.35;y+=4){const row=(y*k|0)*o.width;let n=0;for(let x=W*.2*k|0;x<W*.8*k;x++){if(d[(row+x)*4+3]>200)n++;else{if(n>best&&n<size*k*.3){best=n;aim=[(x-n/2)/k,y]}n=0}}}};
  const step=t=>{t0||=t;const s=(t-t0)/1000,a=clamp(s/.95),b=clamp((s-.95)/1.25);c.globalCompositeOperation='source-over';c.clearRect(0,0,W,H);c.fillStyle='#0b0a09';c.fillRect(0,0,W,H);
    const z=(1+.05*a)*Math.pow(70,b*b*b*(b*(b*6-15)+10)*.55+b*b*.45);c.save();c.translate(aim[0],aim[1]);c.scale(z,z);c.translate(-aim[0],-aim[1]);c.globalCompositeOperation='destination-out';draw(c);c.restore();
    gate.style.opacity=1-clamp((b-.72)/.28);if(b<1)requestAnimationFrame(step);else gate.style.display='none'};
  Promise.race([document.fonts.load('100px Gloock','GSR Grand'),new Promise(r=>setTimeout(r,900))]).then(()=>{set();find();gate.classList.add('run');requestAnimationFrame(step)})}}
// the compare table lights up the column under the pointer
$$('.cmp table').forEach(t=>{const all=$$('tr',t);t.addEventListener('pointerover',e=>{const i=e.target.closest('td,thead th')?.cellIndex;all.forEach(r=>[...r.cells].forEach((x,k)=>x.classList.toggle('hi',i>0&&k===i)))});t.addEventListener('pointerleave',()=>$$('.hi',t).forEach(x=>x.classList.remove('hi')))});
// project photos: tap a small picture to open it large; the drone film plays while it is on screen
$$('.four article').forEach(art=>{const box=$('.ph',art),cap=$('.cap',art),th=$$('.th button',art);
  const vid=v=>{v.muted=true;if(!v.src)v.src=v.dataset.src};
  const watch=v=>new IntersectionObserver(([e])=>{if(!v.isConnected)return;if(e.isIntersecting&&!still){vid(v);v.play().catch(()=>{})}else v.pause()},{threshold:.2}).observe(v);
  let film;const reel=()=>{film=document.createElement('video');film.loop=film.playsInline=true;film.controls=still;film.dataset.src='video/drone.mp4';film.poster='img/se-park.webp';film.setAttribute('aria-label','Drone film of the site');watch(film);return film}
  th.forEach(b=>b.addEventListener('click',()=>{if(b.classList.contains('on'))return;th.forEach(x=>x.classList.toggle('on',x===b));cap.textContent=b.dataset.c;
    const old=[...box.children];let n;if(b.dataset.s==='drone'){n=film||reel();if(still)vid(n)}else{n=new Image;n.src=`img/${b.dataset.s}.webp`;n.alt=b.dataset.a}
    box.append(n);if(n===film&&!still){vid(film);film.play().catch(()=>{})}
    const done=()=>old.forEach(o=>{if(o!==n&&b.classList.contains('on')){o.pause?.();o.remove()}});
    if(still)return done();
    n.animate([{clipPath:'inset(0 0 0 100%)',scale:'1.12'},{clipPath:'inset(0 0 0 0)',scale:'1'}],{duration:900,easing:'cubic-bezier(.7,0,.15,1)'}).finished.then(done)}))});
const plan=$('#plan');if(plan){const im=$('img',plan);$$('[data-plan]').forEach(b=>b.addEventListener('click',()=>{im.src=`img/${b.dataset.plan}.webp`;im.alt=`Layout plan of ${b.dataset.name}`;plan.showModal()}));
  $('button',plan).addEventListener('click',()=>plan.close());plan.addEventListener('click',e=>{if(e.target===plan)plan.close()})}
// numbers count up once
if(!still){const cnt=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;cnt.unobserve(e.target);const d=e.target,n=+d.dataset.to,s=d.textContent.endsWith('+')?'+':'',o={v:0};gsap.to(o,{v:n,duration:1.8,ease:'power3.out',onUpdate(){d.textContent=Math.round(o.v).toLocaleString('en-IN')+s}})}),{rootMargin:'0px 0px -12% 0px'});$$('.nums dd,.ring dd').forEach(d=>cnt.observe(d))}
// evening panels open one after another
{const pn=$$('.pn');if(pn.length){let at=0,held=false,seen=false;const open=i=>{at=i;pn.forEach((p,k)=>p.classList.toggle('on',k===i))};pn.forEach((p,i)=>{p.addEventListener('click',e=>{if(!p.classList.contains('on')){e.preventDefault();e.stopPropagation();held=true;open(i)}});p.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){held=true;open(i)}});p.addEventListener('focus',()=>{if(p.matches(':focus-visible')){held=true;open(i)}})});open(0);new IntersectionObserver(([e])=>seen=e.isIntersecting).observe(pn[0]);if(!still)setInterval(()=>{if(seen&&!held)open((at+1)%pn.length)},4200)}}
if(!still)$$('.lane ul').forEach(u=>[...u.children].forEach(l=>{const c=l.cloneNode(true);c.setAttribute('aria-hidden','true');u.append(c)}));
const header=$('header'),open=$('.fly,.open');let py=0;header.classList.toggle('dark',!!$('.short,.fly'));
const roll=()=>{const y=scrollY,h=open.offsetHeight;header.classList.toggle('over',y<h-80);header.classList.toggle('solid',y>=h-80);header.classList.toggle('away',y>h*.5&&y>py+2&&!body.classList.contains('menu'));if(y<py-2)header.classList.remove('away');body.classList.toggle('past',y>h*.6);py=y};addEventListener('scroll',roll,{passive:true});roll();
if(!still){const m=phone.matches,sc=(trigger,start,end)=>({trigger,start,end,scrub:true});
  if($('.lead'))gsap.from('.lead>p,.lead>.btn',{y:30,opacity:0,duration:1.2,ease:'power3.out',delay:.6,clearProps:'transform,opacity'});
  if($('.say'))gsap.from('.now,.scenes',{y:34,opacity:0,duration:1.1,stagger:.12,delay:2.1,ease:'power3.out',clearProps:'transform'});
  if($('.mast')){gsap.from('.mast span',{yPercent:110,duration:1.7,stagger:.14,ease:'expo.out',delay:.2});gsap.from('.lines>*',{y:40,opacity:0,duration:1.2,stagger:.1,delay:.8,ease:'power3.out',clearProps:'transform,opacity'});gsap.to('.mast',{yPercent:m?26:34,ease:'none',scrollTrigger:sc('.cover','top top','bottom top')})}
  // photo walk: scrolling down moves the photos sideways (phones swipe instead)
  const track=$('.track');if(track)gsap.matchMedia().add('(min-width:901px)',()=>{const far=()=>track.scrollWidth-innerWidth,go=gsap.to(track,{x:()=>-far(),ease:'none',scrollTrigger:{trigger:'.walk',start:'top top',end:()=>'+='+far(),pin:true,scrub:true,invalidateOnRefresh:true,refreshPriority:1}});
    $$('.fr img',track).forEach(i=>gsap.fromTo(i,{xPercent:-6},{xPercent:6,ease:'none',scrollTrigger:{trigger:i.parentNode,containerAnimation:go,start:'left right',end:'right left',scrub:true}}))});
  $$('.cmp tbody tr').forEach(r=>gsap.fromTo(r,{'--k':0},{'--k':1,duration:1.4,ease:'expo.out',scrollTrigger:{trigger:r,start:'top 92%'}}));
  const road=$('.road');if(road){const n=road.getTotalLength(),car=$('.car'),towns=$$('.town');gsap.set(road,{strokeDasharray:n,strokeDashoffset:n});const at=towns.map(g=>{const c=$('circle',g),x=+c.getAttribute('cx'),y=+c.getAttribute('cy');let b=1e9,s=0;for(let i=0;i<=200;i++){const p=road.getPointAtLength(n*i/200),d=(p.x-x)**2+(p.y-y)**2;if(d<b){b=d;s=i/200}}return s});
    const o={k:0};gsap.to(o,{k:1,ease:'none',scrollTrigger:{trigger:'.ring svg',start:'top 78%',end:m?'bottom 45%':'bottom 70%',scrub:.6},onUpdate(){road.style.strokeDashoffset=n*(1-o.k);const p=road.getPointAtLength(n*o.k);car.setAttribute('transform',`translate(${p.x} ${p.y})`);towns.forEach((g,i)=>g.classList.toggle('on',o.k>=at[i]-.01))}})}
  $$('.list h3').forEach(h=>gsap.fromTo(h,{x:m?40:160},{x:0,ease:'none',scrollTrigger:sc(h,'top bottom','top 45%')}));
  $$('.big').forEach(b=>gsap.fromTo($$('.x',b),{opacity:.16},{opacity:1,stagger:.1,ease:'none',scrollTrigger:sc(b,'top 82%','bottom 55%')}));
  $$('.why figure').forEach(p=>gsap.fromTo($('img',p),{scale:1.25},{scale:1,ease:'none',scrollTrigger:sc(p,'top bottom','bottom 60%')}));
  const line=$('.visit ol');if(line)gsap.fromTo(line,{'--p':0},{'--p':1,ease:'none',scrollTrigger:sc(line,'top 82%',m?'bottom 60%':'top 30%')});
  $$('.near li,.txt>*,.visit li>*,.why dl>div,blockquote,.jobs li,details').forEach(x=>gsap.from(x,{y:30,opacity:0,duration:1,ease:'power3.out',clearProps:'transform,opacity',scrollTrigger:{trigger:x,start:'top 93%'}}));
  gsap.from('.talk li',{y:60,opacity:0,duration:1,stagger:.09,ease:'back.out(1.6)',clearProps:'transform,opacity',scrollTrigger:{trigger:'.talk',start:'top 85%'}});
  document.fonts?.ready.then(()=>ScrollTrigger.refresh());addEventListener('load',()=>ScrollTrigger.refresh())}

// forms go to the client's own inboxes; the preview copy does not send
$$('form').forEach(f=>f.addEventListener('submit',async e=>{e.preventDefault();const n=$('.note',f),b=$('button',f);n.className='w note';
  if('preview' in body.dataset){n.textContent='Preview only: this form starts sending once the site is live.';return}
  b.disabled=true;n.textContent='Sending…';
  try{const r=await fetch(f.action,{method:'POST',body:new FormData(f),headers:{Accept:'application/json'}});if(!r.ok)throw 0;n.textContent=f.dataset.ok;f.reset()}catch{n.classList.add('bad');n.textContent='This could not be sent. Please call us on 99948 16781.'}
  b.disabled=false}));
for(const day of $$('input[type=date]')){const d=new Date;day.min=[d.getFullYear(),d.getMonth()+1,d.getDate()].map(x=>String(x).padStart(2,'0')).join('-')}
})();
