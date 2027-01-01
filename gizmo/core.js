'use strict';
/* Gizmo. Plain scripts, no build step.
   core.js: what he remembers, dates, colours, the big picture of him, sounds, calendar files.
   Everything typed in stays on this phone. The one thing the app fetches is the weather for Apex. */

const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const F=window.FACTS, LIVE=/github\.io$|^localhost$|^127\.0\.0\.1$/.test(location.hostname);
const CALM=matchMedia('(prefers-reduced-motion:reduce)');
const IOS=/iPhone|iPad|iPod/.test(navigator.userAgent)||(/Mac/.test(navigator.platform||'')&&navigator.maxTouchPoints>1);
const HOMEAPP=matchMedia('(display-mode:standalone)').matches||navigator.standalone===true;

/* ---------- what he remembers ---------- */
const KEY='gizmo-v1';
const blank=()=>({v:1,hello:'',mom:'Mom',dog:{},log:{},every:{},off:{},unk:{},due:{},appt:{},weights:[],notes:[],stay:{lvl:0,t:[]},tricks:{},soc:{},wear:{},clothes:[],pics:[],ask:{},times:{},week:{},shop:{},sound:true,home:''});
function tidy(x){
  const b=blank(), s={...b};
  if(x&&typeof x==='object')for(const k in b){const w=b[k],g=x[k];if(g===undefined||g===null)continue;
    if(Array.isArray(w)?Array.isArray(g):typeof w==='object'?(typeof g==='object'&&!Array.isArray(g)):typeof g===typeof w)s[k]=g}
  if(!Array.isArray(s.stay.t))s.stay={lvl:0,t:[]};
  s.stay.lvl=Math.max(0,Math.min(STAY.length-1,s.stay.lvl|0));
  for(const k in s.log)if(!Array.isArray(s.log[k]))delete s.log[k];
  return s;
}
let S;
try{S=tidy(JSON.parse(localStorage.getItem(KEY)))}catch{S=blank()}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S));return true}catch{toast('This phone isn’t saving. Is Private Browsing on?');return false}}
const D=()=>S.dog;

/* ---------- photos, kept in the phone's own database ---------- */
const pics={};
const db=()=>new Promise((ok,no)=>{let r;try{r=indexedDB.open('gizmo',1)}catch(e){return no(e)}r.onupgradeneeded=()=>r.result.createObjectStore('pics');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
async function pdo(mode,f){const d=await db();return new Promise((ok,no)=>{const t=d.transaction('pics',mode),q=f(t.objectStore('pics'));t.oncomplete=()=>{d.close();ok(q.result)};t.onerror=t.onabort=()=>{d.close();no(t.error)}})}
async function picURL(id){if(pics[id])return pics[id];try{const b=await pdo('readonly',s=>s.get(id));if(b)return pics[id]=URL.createObjectURL(new Blob([b],{type:'image/jpeg'}))}catch{}return ''}
async function keepPhoto(file){
  const u=URL.createObjectURL(file), im=new Image();im.src=u;
  try{await im.decode()}catch{URL.revokeObjectURL(u);throw new Error('picture')}
  const k=Math.min(1,1400/Math.max(im.naturalWidth,im.naturalHeight)), c=document.createElement('canvas');
  c.width=Math.max(1,Math.round(im.naturalWidth*k));c.height=Math.max(1,Math.round(im.naturalHeight*k));
  c.getContext('2d').drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);
  const blob=await new Promise(r=>c.toBlob(r,'image/jpeg',.86)), id='p'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
  const buf=await new Response(blob).arrayBuffer();
  await pdo('readwrite',s=>s.put(buf,id));return id;
}
const dropPhoto=id=>{if(pics[id]){URL.revokeObjectURL(pics[id]);delete pics[id]}return pdo('readwrite',s=>s.delete(id)).catch(()=>{})};
function showPics(){$$('[data-pic]').forEach(async e=>{const u=await picURL(e.dataset.pic);if(!u)return;if(e.tagName==='IMG')e.src=u;else e.style.backgroundImage=`url(${u})`})}

/* ---------- dates: always the phone's own calendar day ---------- */
const pad=n=>String(n).padStart(2,'0');
const iso=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const now=()=>window.__now?new Date(window.__now):new Date();
const T=()=>iso(now());
const day=s=>{const [y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d)};
const okDay=s=>/^\d{4}-\d\d-\d\d$/.test(s||'')&&iso(day(s))===s;
const plus=(s,n)=>{const d=day(s);d.setDate(d.getDate()+n);return iso(d)};
const plusMonths=(s,n)=>{const d=day(s),k=d.getDate();d.setDate(1);d.setMonth(d.getMonth()+n);d.setDate(Math.min(k,new Date(d.getFullYear(),d.getMonth()+1,0).getDate()));return iso(d)};
const gap=(a,b)=>Math.round((day(b)-day(a))/864e5);
const MONTHS={30:1,60:2,90:3,180:6,365:12,1095:36};
const step=(s,n)=>MONTHS[n]?plusMonths(s,MONTHS[n]):plus(s,n);
const say=(s,o)=>day(s).toLocaleDateString('en-US',o);
const nice=s=>say(s,{month:'short',day:'numeric',...(s.slice(0,4)!==T().slice(0,4)?{year:'numeric'}:{})});
const long=s=>say(s,{month:'long',day:'numeric',year:'numeric'});
const clock=t=>{const [h,m]=t.split(':').map(Number);return (h%12||12)+(m?':'+pad(m):'')+(h<12?' AM':' PM')};
const many=(n,w)=>n+' '+w+(n===1?'':'s');
const miles=n=>n===1?'1 mile':n+' miles';
const span=n=>n<14?many(n,'day'):n<60?many(Math.round(n/7),'week'):n<700?many(Math.round(n/30.4),'month'):many(Math.round(n/365.25),'year');
const ahead=s=>{const n=gap(T(),s);return n===0?'today':n===1?'tomorrow':n===-1?'yesterday':n>1&&n<7?say(s,{weekday:'long'}):n<0?span(-n)+' ago':nice(s)};
const ago=s=>{const n=gap(s,T());return n<=0?'today':n===1?'yesterday':span(n)+' ago'};
const HOW={1:'every day',7:'every week',30:'every month',60:'every 2 months',90:'every 3 months',180:'every 6 months',365:'every year',1095:'every 3 years'};
const often=n=>HOW[n]||(n%7===0?`every ${n/7} weeks`:n===2?'every other day':`every ${n} days`);
const LADDER=[1,2,3,4,5,7,10,14,21,28,30,35,42,49,56,60,90,180,365,1095];

/* ---------- jobs: when was the last one, when is the next ---------- */
const job=id=>CARE.find(c=>c.id===id);
const every=c=>S.every[c.id]||c.every;
const dates=id=>S.log[id]||[];
const last=id=>{const a=dates(id);return a.length?a[a.length-1]:''};
const did=(id,d=T())=>dates(id).includes(d);
/* a visit that's booked, or a date on his certificate, beats the usual count */
const booked=c=>{const g=c.appt&&S.appt[c.appt];return g&&okDay(g.d)&&g.d>=T()&&!did(c.id)?g:null};
const visitText=g=>ahead(g.d)+(g.at?' at '+clock(g.at):'');
const next=c=>{const g=booked(c);if(g)return g.d;if(okDay(S.due[c.id]))return S.due[c.id];const l=last(c.id);return l?step(l,every(c)):''};
/* days late: 0 is today, below 0 is still to come, null means nobody knows yet */
const late=c=>{const n=next(c);return n?gap(n,T()):S.unk[c.id]||c.every===1?0:null};
function mark(id,d=T(),on=true){const a=dates(id).filter(x=>x!==d);if(on){a.push(d);a.sort();delete S.unk[id];if(d>=(a[a.length-1]))delete S.due[id]}S.log[id]=a.slice(-400);if(!S.log[id].length)delete S.log[id];save()}

/* ---------- his age ---------- */
const monthsBetween=(a,b)=>{const x=day(a),y=day(b);let m=(y.getFullYear()-x.getFullYear())*12+y.getMonth()-x.getMonth();if(y.getDate()<x.getDate())m--;return m};
function age(){ /* in months, or null */
  const b=D().bday;
  if(D().bk==='date'&&okDay(b)&&b<=T())return {m:monthsBetween(b,T()),sure:true};
  if(D().bk==='about'&&D().yrs!==''&&D().yrs!=null&&okDay(D().asof))return {m:Math.round(D().yrs*12)+monthsBetween(D().asof,T()),sure:false};
  return null;
}
const ageText=a=>{const y=Math.floor(a.m/12),m=a.m%12;return a.sure?(y?many(y,'year')+(m?' and '+many(m,'month'):''):many(m,'month')):(y?'about '+many(y,'year'):'about '+many(m,'month'))};
const human=a=>{const y=a.m/12,i=Math.floor(y),t=HUMAN;if(i>=t.length-1)return Math.round(t[t.length-1]+(y-t.length+1)*4);return Math.round(t[i]+(t[i+1]-t[i])*(y-i))};
const stageOf=a=>a.m<12?'puppy':a.m<96?'adult':'senior';
/* the day to celebrate, as MM-DD: his real birthday, or the one she picked */
const partyMD=()=>D().bk==='date'&&okDay(D().bday)?D().bday.slice(5):okDay(D().party)?D().party.slice(5):'';
function partyDay(from=T()){
  const md=partyMD();if(!md)return '';
  const on=y=>md==='02-29'&&new Date(y,2,0).getDate()<29?`${y}-02-28`:`${y}-${md}`, y=+from.slice(0,4);
  return on(y)>=from?on(y):on(y+1);
}
const lb=()=>S.weights.length?S.weights[S.weights.length-1].lb:0;

/* ---------- weather for Apex, if there is a signal ---------- */
let wx=null;
const WET=c=>(c>=51&&c<=67)||(c>=80&&c<=82)||c>=95, SNOW=c=>(c>=71&&c<=77)||c===85||c===86;
async function weather(){
  if(!LIVE&&!window.__wx)return;
  try{const c=JSON.parse(localStorage.getItem('gizmo-wx'));if(c&&now()-c.at<9e5&&now()-c.at>=0){wx=c;return}}catch{}
  const stop=new AbortController(), t=setTimeout(()=>stop.abort(),7000);
  try{
    const r=await fetch('https://api.open-meteo.com/v1/forecast?latitude=35.7327&longitude=-78.8503&current=temperature_2m,precipitation,weather_code&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max&temperature_unit=fahrenheit&timezone=America%2FNew_York&forecast_days=1',{signal:stop.signal});
    const j=await r.json(), c=j.current, d=j.daily;
    wx={at:+now(),t:Math.round(c.temperature_2m),wet:WET(c.weather_code)||c.precipitation>0,snow:SNOW(c.weather_code),hi:Math.round(d.temperature_2m_max[0]),lo:Math.round(d.temperature_2m_min[0]),pop:d.precipitation_probability_max[0]};
    if(!Number.isFinite(wx.t))wx=null;else localStorage.setItem('gizmo-wx',JSON.stringify(wx));
  }catch{}finally{clearTimeout(t)}
}

/* ---------- what he wears today ---------- */
const NEWYEAR=()=>{const d=T().slice(5),h=now().getHours();return (d==='12-31'&&h>=15)||d==='01-01'};
const LOUD=()=>{const d=T().slice(5),h=now().getHours();return ((d==='12-31'||d==='07-04')&&h>=15)||(d==='01-01'&&h<5)};
const KERALA=['2027-04-15','2027-09-12'];
function look(){
  if(S.wear.d===T()&&fit(S.wear.o))return {o:S.wear.o,h:HATS.some(x=>x[0]===S.wear.h)?S.wear.h:'bare',mine:true};
  const t=T(), md=t.slice(5), h=now().getHours(), w=day(t).getDay(), y=(o,hat)=>({o,h:hat||fit(o).hat});
  if(partyDay()===t)return y('birthday');
  if(NEWYEAR())return h>=19||h<6?y('pajamas','party'):y('bandana','party');
  if(KERALA.includes(t))return y('kasavu');
  if(md>='12-18'&&md<='12-26')return y('santa');
  if(h>=20||h<6)return y('pajamas');
  if(wx&&(wx.wet||wx.pop>=70))return y('raincoat');
  if(wx&&(wx.t<32||wx.snow))return y('puffer');
  if(wx&&wx.t<52)return w===0&&h<13?y('sunday'):y('sweater');
  if(w===0&&h<13)return y('sunday');
  if(wx&&wx.t>=82)return y('beach');
  return y(['none','garden','bandana','chef','none','scarf','garden'][w]);
}
const fit=id=>OUTFITS.find(o=>o.id===id);

/* ---------- the big picture of him ---------- */
const GZ=document.createElement('button');
GZ.type='button';GZ.className='gz';GZ.dataset.a='pet';GZ.setAttribute('aria-label','Pet Gizmo');
GZ.innerHTML='<span class="shade"></span><img class="tail" src="img/tail.webp" alt=""><img class="bd" alt=""><span class="tilt"><span class="hd"><img class="head" alt=""><img class="blink" src="img/blink.webp" alt=""><img class="happy" src="img/happy.webp" alt=""></span></span>';
let worn={};
function dress(o,h){
  const u=fit(o)||OUTFITS[0], r=document.documentElement.style, put=(sel,src)=>{const e=$(sel,GZ);if(e.dataset.s===src)return;e.dataset.s=src;if(!e.getAttribute('src')){e.src=src;return}const im=new Image();im.onload=im.onerror=()=>{if(e.dataset.s===src)e.src=src};im.src=src};
  worn={o:u.id,h};
  put('.bd',`img/body_${u.id}.webp`);put('.head',`img/head_${h}.webp`);
  GZ.classList.toggle('cover',h==='shades');
  const n=parseInt(u.f.slice(1),16);
  for(const [k,v] of [['--f',u.f],['--on',u.on],['--d',u.d],['--dd',u.dd],['--fr',[n>>16,n>>8&255,n&255].join()]])r.setProperty(k,v);
  paint();
}
const paint=()=>{const b=document.body.classList.contains('helping');$('meta[name=theme-color]').content=b?'#c9301e':fit(worn.o).f};
let joyT;
function joy(ms=1100){GZ.classList.remove('joy');void GZ.offsetWidth;GZ.classList.add('joy');clearTimeout(joyT);joyT=setTimeout(()=>GZ.classList.remove('joy'),ms)}
function alive(){
  const tick=()=>{if(!CALM.matches&&!document.hidden&&GZ.isConnected){
      GZ.classList.add('shut');setTimeout(()=>GZ.classList.remove('shut'),150);
      if(Math.random()<.34){const c=Math.random()<.5?'l':'r';GZ.classList.add(c);setTimeout(()=>GZ.classList.remove('l','r'),1700)}}
    setTimeout(tick,2600+Math.random()*3200)};
  setTimeout(tick,1800);
}

/* ---------- little sounds, made on the spot ---------- */
let ac;
function snd(k){
  if(!S.sound)return;
  try{
    ac=ac||new (window.AudioContext||window.webkitAudioContext)();if(ac.state!=='running')ac.resume();
    const t0=ac.currentTime+.015, note=(type,fs,at,len,vol)=>{const o=ac.createOscillator(),g=ac.createGain();o.type=type;fs.forEach((f,i)=>i?o.frequency.exponentialRampToValueAtTime(f,t0+at+len*i/(fs.length-1)):o.frequency.setValueAtTime(f,t0+at));g.gain.setValueAtTime(.0001,t0+at);g.gain.exponentialRampToValueAtTime(vol,t0+at+Math.min(.02,len/4));g.gain.exponentialRampToValueAtTime(.0001,t0+at+len);o.connect(g).connect(ac.destination);o.start(t0+at);o.stop(t0+at+len+.03)};
    if(k==='squeak'){note('triangle',[760,1750,1180],0,.15,.17);note('triangle',[900,2050,1300],.19,.13,.14)}
    else if(k==='tap')note('sine',[420,760],0,.09,.2);
    else if(k==='ding'){note('sine',[784,784],0,.5,.16);note('sine',[1175,1175],.11,.7,.14)}
    else if(k==='yay')[523,659,784,1047,1319].forEach((f,i)=>note('triangle',[f,f],i*.095,.34,.13));
  }catch{}
}
const buzz=n=>{try{navigator.vibrate&&navigator.vibrate(n)}catch{}};
function confetti(){
  if(CALM.matches)return;
  const c=['#ff8dbb','#ffc940','#7fd6c9','#74aef0','#c9b1ff','#ff9470','#fff'], b=$('#fx');
  b.innerHTML=Array.from({length:70},(_,i)=>`<i style="left:${Math.random()*100}%;background:${c[i%c.length]};--x:${Math.random()*120-60}px;--r:${Math.random()*1400-700}deg;animation-duration:${1.9+Math.random()*1.6}s;animation-delay:${Math.random()*.5}s"></i>`).join('');
  setTimeout(()=>b.innerHTML='',4300);
}
let tt;
function toast(s){const e=$('#toast');e.textContent=s;e.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>e.classList.remove('on'),3400)}

/* ---------- pieces of pages ---------- */
const PATH={back:'<path d="M15 5l-7 7 7 7"/>',go:'<path d="M9 5l7 7-7 7"/>',x:'<path d="M6 6l12 12M18 6L6 18"/>',plus:'<path d="M12 5v14M5 12h14"/>',minus:'<path d="M5 12h14"/>',
  phone:'<path d="M7 3.800h2.300l1.700 4.400-2 1.500a11.500 11.500 0 0 0 5.300 5.300l1.500-2 4.400 1.700V17a3.200 3.200 0 0 1-3.300 3.200A13.700 13.700 0 0 1 3.800 7.100 3.200 3.200 0 0 1 7 3.800z"/>',
  pin:'<path d="M12 21s7-6.100 7-11.300A7 7 0 0 0 5 9.700C5 14.900 12 21 12 21z"/><circle cx="12" cy="9.700" r="2.400"/>',
  find:'<circle cx="10.800" cy="10.800" r="6.300"/><path d="M15.600 15.600L20.500 20.500"/>',cal:'<rect x="4" y="5.500" width="16" height="15" rx="3.500"/><path d="M4 10.500h16M8.500 3v4M15.500 3v4"/>',
  cam:'<rect x="3" y="7" width="18" height="13" rx="3.500"/><path d="M8.500 7l1.500-2.800h4L15.500 7"/><circle cx="12" cy="13.400" r="3.400"/>',bin:'<path d="M4.500 7h15M9.500 7V4.500h5V7M6.500 7l1 13h9l1-13"/>',
  share:'<path d="M12 15V3.500M7.800 7.500L12 3.500l4.200 4M7 11H5.500v9.500h13V11H17"/>',copy:'<rect x="8.500" y="8.500" width="12" height="12" rx="3"/><path d="M15.500 5.500V4.500a1 1 0 0 0-1-1h-10a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h1"/>',
  ok:'<path d="M5 12.800l4.600 4.700L19.500 7"/>',dice:'<rect x="4" y="4" width="16" height="16" rx="4.500"/><path d="M8.700 8.700h.01M15.300 8.700h.01M12 12h.01M8.700 15.300h.01M15.300 15.300h.01"/>',happy:'<circle cx="12" cy="12" r="9"/><path d="M8 13.800c1 1.700 2.400 2.500 4 2.500s3-.8 4-2.500M9 9.400h.01M15 9.400h.01"/>',unsure:'<circle cx="12" cy="12" r="9"/><path d="M8.600 15h6.800M9 9.600h.01M15 9.600h.01"/>',scared:'<circle cx="12" cy="12" r="9"/><path d="M8 16.300c1-1.700 2.400-2.500 4-2.500s3 .8 4 2.500M9 9.600h.01M15 9.600h.01"/>',web:'<path d="M14 4.500h5.500V10M19.500 4.500L11 13M17.500 14v4.500a1.500 1.500 0 0 1-1.500 1.500H5.500A1.500 1.500 0 0 1 4 18.500V8a1.500 1.500 0 0 1 1.500-1.500H10"/>'};
const PAW='<ellipse cx="5.200" cy="11" rx="2.100" ry="2.800" transform="rotate(-18 5.200 11)"/><ellipse cx="9.300" cy="6.600" rx="2.200" ry="3"/><ellipse cx="14.700" cy="6.600" rx="2.200" ry="3"/><ellipse cx="18.800" cy="11" rx="2.100" ry="2.800" transform="rotate(18 18.800 11)"/><path d="M12 11.600c-3 0-5.700 2.900-5.700 5.500 0 1.800 1.300 2.900 2.900 2.900 1.100 0 1.800-.5 2.800-.5s1.700.5 2.800.5c1.600 0 2.900-1.100 2.900-2.900 0-2.600-2.700-5.500-5.700-5.500z"/>';
const ic=n=>n==='paw'?`<svg class="i fill" viewBox="0 0 24 24" aria-hidden="true">${PAW}</svg>`:`<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${PATH[n]}</svg>`;
const prop=(n,c='')=>`<img${c?` class="${c}"`:''} src="img/p_${n}.webp" alt="" width="150" height="150">`;
const tile=(n,sm)=>`<span class="ti${sm?' sm':''}">${prop(n)}</span>`;
const telHref=p=>'tel:+1'+p.replace(/\D/g,'').slice(-10);
const callBtn=(p,w='Call',c='')=>`<a class="btn ${c}" href="${telHref(p)}">${ic('phone')}<span>${esc(w)}</span></a>`;
const mapHref=(...a)=>'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(a.filter(Boolean).join(', '));
const out=(u,t)=>`<a href="${esc(u)}" target="_blank" rel="noopener">${t}</a>`;
const src=(u,n)=>{const h=u.replace(/^https?:\/\/(www\.)?/,'').split('/')[0];const N={'akc.org':'American Kennel Club','vcahospitals.com':'VCA Animal Hospitals','americanmaltese.org':'American Maltese Association','cdc.gov':'CDC','apexnc.org':'Town of Apex','aaha.org':'American Animal Hospital Association','heartwormsociety.org':'American Heartworm Society','petsandparasites.org':'Companion Animal Parasite Council','ncleg.gov':'North Carolina law','aspca.org':'ASPCA','petpoisonhelpline.com':'Pet Poison Helpline'};return `<p class="src mid">From ${out(u,esc(n||N[h]||h))}</p>`};
const row=(href,pic,title,sub,end='',cls='')=>`<li class="row ${cls}"><a href="${href}">${tile(pic)}<span class="tx"><b>${title}</b>${sub?`<span>${sub}</span>`:''}</span>${end?'':ic('go')}</a>${end}</li>`;
const ul=(a,c)=>`<ul class="${c}">${a.map(x=>`<li>${x}</li>`).join('')}</ul>`;
const ol=a=>`<ol class="steps">${a.map(x=>`<li>${x}</li>`).join('')}</ol>`;
const band=({h,p='',pic='',back='',cls='',more=''})=>`<section class="band${pic?' wide':''} ${cls}"><div class="in">${back?`<a class="back" href="#${back}" data-a="back">${ic('back')}Back</a>`:''}<h1 tabindex="-1">${h}</h1>${p?`<p>${p}</p>`:''}${more}${pic?prop(pic,'prop'):''}</div></section>`;
const seg=(path,opts,cur)=>`<div class="seg" role="group">${opts.map(([v,n])=>`<button type="button" data-a="set" data-p="${path}" data-v="${v}" aria-pressed="${v===cur}">${n}</button>`).join('')}</div>`;
/* A day to log gets its own Save button: an iPhone fills in today's date the moment the picker opens */
const dayPick=(id,due,el,x='')=>`<div class="pick"><input type="date" id="${el}" ${due?`min="${T()}" value="${esc(S.due[id]||'')}"`:`max="${T()}"`} ${x}><button type="button" class="btn" data-a="saveday" data-v="${id}" data-n="${el}"${due?' data-due="1"':''}>Save</button></div>`;
/* inputs save as she types: data-k is a path inside S */
const field=(k,l,type='text',x='')=>{const v=get(k);return `<label for="${fid(k)}">${l}</label><input id="${fid(k)}" type="${type}" data-k="${k}" value="${esc(v)}" ${x}>`};
const fid=k=>'f-'+k.replace(/\W/g,'-');
const get=k=>k.split('.').reduce((o,p)=>o==null?o:o[p],S)??'';
const put=(k,v)=>{const a=k.split('.'),z=a.pop();let o=S;for(const p of a)o=o[p]=o[p]&&typeof o[p]==='object'?o[p]:{};if(v==='')delete o[z];else o[z]=v;save()};

/* ---------- calendar: this page can't ring, her calendar can ----------
   An iPhone shows its "Add to Calendar" sheet only in Safari, and only for a link she taps herself. A Home Screen app can't show it,
   and neither can Chrome. There, the button opens Safari at #add-…, with the event packed into the link. */
const SAFARI=IOS&&!HOMEAPP&&/Version\/[\d.]+.* Safari\//.test(navigator.userAgent)&&!/CriOS|FxiOS|EdgiOS|OPT\/|GSA\/|DuckDuckGo/.test(navigator.userAgent);
const IOSV=+((/ OS (\d+)_/.exec(navigator.userAgent)||/Version\/(\d+)/.exec(navigator.userAgent)||[])[1]||99);
const stamp=(d,t)=>d.replace(/-/g,'')+(t?'T'+t.replace(':','')+'00':'');
const fold=s=>{const e=new TextEncoder();let o='',n=0;for(const c of s){const k=e.encode(c).length;if(n+k>73){o+='\r\n ';n=1}o+=c;n+=k}return o};
const ie=s=>s.replace(/[“”]/g,'"').replace(/[‘’]/g,"'").replace(/\\/g,'\\\\').replace(/\n/g,'\\n').replace(/([,;])/g,'\\$1');
/* e: {t:title, n:notes, w:where, d:day, at:'HH:MM', len:minutes, rule:'FREQ=…', warn:minutes before} */
const ends=e=>{const a=day(e.d),[h,m]=e.at.split(':').map(Number);a.setHours(h,m+(e.len||10));return stamp(iso(a),pad(a.getHours())+':'+pad(a.getMinutes()))};
function ics(list){
  const L=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Gizmo//Dog care//EN','CALSCALE:GREGORIAN','METHOD:PUBLISH'];
  list.forEach((e,i)=>{L.push('BEGIN:VEVENT',`UID:${stamp(e.d,e.at)}-${i}-${Math.random().toString(36).slice(2)}@gizmo`,'DTSTAMP:'+new Date().toISOString().replace(/[-:]|\.\d+/g,''),'DTSTART:'+stamp(e.d,e.at),'DTEND:'+ends(e));
    if(e.rule)L.push('RRULE:'+e.rule);L.push('SUMMARY:'+ie(e.t));if(e.n)L.push('DESCRIPTION:'+ie(e.n));if(e.w)L.push('LOCATION:'+ie(e.w));
    L.push('SEQUENCE:0','STATUS:CONFIRMED','BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:'+ie(e.t),`TRIGGER:-PT${e.warn||0}M`,'END:VALARM','END:VEVENT')});
  L.push('END:VCALENDAR');return L.map(fold).join('\r\n')+'\r\n';
}
const gcal=e=>{const q=new URLSearchParams({action:'TEMPLATE',text:e.t,dates:stamp(e.d,e.at)+'/'+ends(e),ctz:'America/New_York'});if(e.n)q.set('details',e.n);if(e.w)q.set('location',e.w);if(e.rule)q.set('recur','RRULE:'+e.rule);return 'https://calendar.google.com/calendar/render?'+q};
const rule=n=>n===1?'FREQ=DAILY':MONTHS[n]?(MONTHS[n]%12?`FREQ=MONTHLY;INTERVAL=${MONTHS[n]}`:`FREQ=YEARLY;INTERVAL=${MONTHS[n]/12}`):n%7===0?`FREQ=WEEKLY;INTERVAL=${n/7}`:`FREQ=DAILY;INTERVAL=${n}`;
const when=e=>{const [,f,n]=/^FREQ=(\w+?)LY(?:;INTERVAL=(\d+))?$/.exec(e.rule||'')||[], w={DAI:'day',WEEK:'week',MONTH:'month',YEAR:'year'}[f], d=say(e.d,{weekday:'long',month:'long',day:'numeric'})+' at '+clock(e.at);return w?`Every ${n>1?n+' '+w+'s':w}, starting ${d}`:d};
/* the event, inside a link */
const pack=e=>btoa(unescape(encodeURIComponent(JSON.stringify(e)))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
function unpack(x){
  try{const e=JSON.parse(decodeURIComponent(escape(atob(x.replace(/-/g,'+').replace(/_/g,'/'))))), s=(v,n)=>typeof v==='string'?v.slice(0,n):'', m=(v,a,b)=>Number.isInteger(v)?Math.min(b,Math.max(a,v)):0;
    const o={t:s(e.t,120),n:s(e.n,600),w:s(e.w,200),d:s(e.d,10),at:s(e.at,5),len:m(e.len,5,600),warn:m(e.warn,0,1440),rule:/^FREQ=(DAILY|WEEKLY|MONTHLY|YEARLY)(;INTERVAL=\d{1,3})?$/.test(e.rule)?e.rule:''};
    return o.t&&okDay(o.d)&&/^([01]\d|2[0-3]):[0-5]\d$/.test(o.at)?o:null}catch{return null}
}
const FILES=[];
const calFile=(e,t,c)=>{const u=URL.createObjectURL(new Blob([ics([e])],{type:'text/calendar;charset=utf-8'}));FILES.push(u);if(FILES.length>80)URL.revokeObjectURL(FILES.shift());return `<a class="${c}" href="${u}" download="gizmo.ics" target="_self" rel="noopener">${t}</a>`};
let CAL={};
const calBtns=(id,e)=>{CAL[id]=e;const n=IOS?'iPhone Calendar':'Phone calendar', a=LIVE&&(SAFARI||!IOS)?calFile(e,n,'btn soft'):`<button type="button" class="btn soft" data-a="ics" data-v="${id}">${n}</button>`, g=`<a class="btn soft" target="_blank" rel="noopener" href="${esc(gcal(e))}">Google Calendar</a>`;return `<div class="two">${IOS?a+g:g+a}</div>`};
function addToCalendar(e){
  if(!LIVE){toast('This works once Gizmo is on your Home Screen. Google Calendar works here.');return}
  if(IOSV<17){toast('This iPhone can’t do that from here. Use Google Calendar.');return}
  location.href='x-safari-'+location.origin+location.pathname+'#add-'+pack(e);
  let left=false;const seen=()=>{if(document.hidden)left=true};document.addEventListener('visibilitychange',seen); /* she comes back later, and then it did open */
  setTimeout(()=>{document.removeEventListener('visibilitychange',seen);if(!left&&!document.hidden)toast('If Safari didn’t open, use Google Calendar.')},2500);
}
async function give(text,title){
  if(navigator.share&&LIVE){try{await navigator.share({title,text});return}catch(e){if(e&&e.name==='AbortError')return}}
  try{await navigator.clipboard.writeText(text);toast('Copied. Paste it into a message.')}catch{toast('It didn’t copy. Press and hold the text instead.')}
}
