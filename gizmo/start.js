'use strict';
/* start.js: moving between pages, every button, and the first hello. */
const TABS=[['today','paw','Today'],['care','brush','Care'],['food','bowl','Food'],['tricks','bone','Tricks'],['vet','firstaid','Vet']];
const HOMEOF={teeth:'care',weight:'care',portions:'food',switch:'food',stay:'tricks',trick:'tricks',friends:'tricks',places:'tricks',vets:'vet',insurance:'vet',visit:'vet',papers:'vet',notes:'vet'};
const M=$('#main');
const route=()=>{let h='';try{h=decodeURIComponent(location.hash.slice(1))}catch{}const m=/^([a-z]+)(?:-(.+))?$/.exec(h);return m&&Object.prototype.hasOwnProperty.call(P,m[1])?h:'today'};

/* Makes the live page match new HTML without replacing what didn't change, so nothing flashes and a field keeps its focus */
function morph(a,b){
  if(a===GZ||a===document.activeElement&&/^(INPUT|SELECT|TEXTAREA)$/.test(a.tagName))return;
  const pic=a.dataset&&a.dataset.pic&&a.dataset.pic===b.dataset.pic;
  for(const {name} of [...a.attributes])if(!b.hasAttribute(name)&&name!=='open'&&!(pic&&(name==='src'||name==='style')))a.removeAttribute(name);
  for(const {name,value} of [...b.attributes])if(a.getAttribute(name)!==value)a.setAttribute(name,value);
  const x=[...a.childNodes], y=[...b.childNodes];
  y.forEach((n,i)=>{const o=x[i];
    if(!o)a.append(n);
    else if(o===GZ&&n.nodeType===1&&n.hasAttribute('data-gz')){}
    else if(o.nodeType!==n.nodeType||o.nodeName!==n.nodeName||o===GZ||n.nodeType===1&&n.hasAttribute('data-gz')||(o.id||'')!==(n.id||''))o.replaceWith(n);
    else if(n.nodeType===1)morph(o,n);
    else if(o.nodeValue!==n.nodeValue)o.nodeValue=n.nodeValue});
  x.slice(y.length).forEach(n=>n.remove());
  if(a.tagName==='INPUT'&&a.type!=='file'&&!/checkbox|radio/.test(a.type)&&a.value!==b.value)a.value=b.value;
  if(a.tagName==='TEXTAREA'||a.tagName==='SELECT')if(a.value!==b.value)a.value=b.value;
}
let SAID='';
function render(keep,y=0){
  if(keep&&RAF)return;
  const r=route(), [,p,x]=/^([a-z]+)(?:-(.+))?$/.exec(r), hi=!S.hello&&p!=='add';
  if(!keep){halt();SM='ready'}
  CAL={};
  const html=hi?hello():P[p](x), w=look();
  if(keep){const t=document.createElement('main');t.innerHTML=html;[...M.attributes].forEach(a=>t.setAttribute(a.name,a.value));morph(M,t)}
  else M.innerHTML=html;
  const slot=$('[data-gz]',M);if(slot)slot.replaceWith(GZ);
  document.body.classList.toggle('helping',p==='help'&&!hi);document.body.classList.toggle('hello',hi);document.body.classList.toggle('solo',p==='add');
  dress(w.o,w.h);showPics();
  const tab=HOMEOF[p]||(TABS.some(t=>t[0]===p)?p:'today');
  $$('#tabs a').forEach(a=>a.dataset.t===tab&&p!=='help'?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
  const h=$('h1',M);document.title=p==='today'||hi?'Gizmo':h.textContent+' | Gizmo';
  if(!keep){scrollTo(0,y);if(started)h.focus({preventScroll:true})}
}
let started=false;
/* the gift link can say who it's from: #from-name. The page itself names nobody. */
const FROM=(/^#from-([a-z]{2,20})$/i.exec(location.hash)||[])[1]?.toLowerCase().replace(/^./,c=>c.toUpperCase())||'';

/* each page in the history gets a number, so Back goes where she came from */
let cur=0, swap=false;const spot={};
try{history.scrollRestoration='manual';if(history.state&&Number.isInteger(history.state.n))cur=history.state.n;else history.replaceState({n:0},'')}catch{}
addEventListener('hashchange',()=>{
  let n;try{n=history.state&&history.state.n}catch{}
  const back=Number.isInteger(n);
  if(back)cur=n;else{if(!swap)cur++;try{history.replaceState({n:cur},'')}catch{}}
  swap=false;SAID='';render(false,back?spot[cur]||0:0);
});
addEventListener('scroll',()=>{spot[cur]=scrollY},{passive:true});
const go=h=>{location.hash=h};

/* ---------- the first hello ---------- */
const hello=()=>`<section class="hero hi">${sparks()}<div><h1 tabindex="-1">${NEWYEAR()?'Happy New Year, Mom':'Hi, Mom'}</h1><p>It’s me, Gizmo. ${FROM?`${esc(FROM)} made this so you’ll`:'Now you’ll'} always know what I need.</p></div><div data-gz></div><button type="button" class="btn" data-a="begin">Come on in</button></section>`;

/* ---------- what he says when something's done ---------- */
const THANKS={breakfast:'Delicious. Is there more?',eyes:'I can see you so clearly now.',gate:'Good. Now I can’t make any bad choices.',walk:'I sniffed everything.',stay:'I stayed! Mostly.',dinner:'My compliments to the chef.',coat:'I’m so fluffy right now.',teeth:'Minty.',ears:'I heard that.',bed:'It smells like nothing. I’ll fix that.',bath:'I smell like flowers. I’ll allow it.',nails:'No more tap dancing.',groomer:'I look expensive.',toys:'You cleaned my friends.',heartworm:'That was a treat, right?',fleas:'Bugs hate me now.',checkup:'I was very brave.'};
function done(id){
  const {am,pm,other}=todays(), all=[...am,...pm,...other];
  SAID=THANKS[id]||'Thank you.';joy();buzz(18);
  if(all.every(c=>did(c.id))&&S.ask.yay!==T()){S.ask.yay=T();save();SAID='Everything’s done. I’m a lucky dog.';snd('yay');confetti();toast('That’s everything. He’s a lucky dog.')}else snd('tap');
}
const wear=(o,h)=>{S.wear={d:T(),o,h};save();render(true);joy(700);snd('tap')};
const pickOne=a=>a[Math.floor(Math.random()*a.length)];

/* ---------- every button ---------- */
const A={
  begin(){const d=now();S.hello=iso(d)+'T'+pad(d.getHours())+':'+pad(d.getMinutes());save();snd('squeak');try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist().catch(()=>{})}catch{}render();joy();if(NEWYEAR())confetti()},
  pet(){snd('squeak');buzz(12);joy();if($('#say')){SAID='';speak(lineNo+1)}},
  chat(){SAID='';speak(lineNo+1);joy(500);snd('tap')},
  tick(id,b){
    if(id==='weigh'&&!did(id))return go('weight');
    const on=!did(id);mark(id,T(),on);
    const c=job(id), a=c.appt&&S.appt[c.appt];
    if(on){if(a&&a.d===T()){a.was=T();if(c.appt==='groomer'&&a.rep!=='no')a.d=step(a.d,every(c));else delete a.d;save()}done(id)}else{if(a&&a.was===T()){a.d=T();delete a.was;save()}SAID='';snd('tap')}
    if(on&&c.kind==='shot')toast('Add the next date from his new certificate.');
    render(true);if(on){const t=$(`.tick[data-v="${id}"]`);if(t){t.classList.add('stamp');setTimeout(()=>t.classList.remove('stamp'),420)}}
  },
  lastwas(id,b){mark(id,plus(T(),-b.dataset.n));snd('tap');render(true);toast('Got it.')},
  saveday(id,b){
    const t=$('#'+b.dataset.n), d=t.value, due=b.dataset.due;
    if(!d&&due&&S.due[id]){delete S.due[id];save();render(true);return toast('Took that date off.')}
    if(!okDay(d))return toast('Pick the day first.');
    if(due?d<T():d>T())return toast(due?'Pick a day that’s still to come.':'Pick a day that’s already happened.');
    t.blur();if(due){S.due[id]=d;delete S.unk[id];save()}else{mark(id,d);t.value=''}
    snd('tap');render(true);toast(due?`Got it. Due ${ahead(d)}.`:'Got it.');
  },
  unk(id){S.unk[id]=1;save();render(true);toast(['med','shot'].includes(job(id).kind)?'Added to the list for the vet.':'Then do it soon, and the count starts there.')},
  went(k,b){const g=S.appt[k];mark(b.dataset.n,g.d);if(k==='groomer'&&g.rep!=='no'){let d=g.d;while(d<=T())d=step(d,every(job('groomer')));g.d=d}else delete g.d;save();snd('ding');render(true);toast(g.d?`Next one: ${nice(g.d)}.`:'Got it.')},
  missed(k){delete S.appt[k].d;save();render(true);toast('Pick a new day when you know it.')},
  later(id){S.ask.later=T();S.ask[id]=T();save();render(true)},
  wear(o){const w=look();wear(o,fit(o).hat!=='bare'||w.h===fit(w.o).hat?fit(o).hat:w.h)},
  hat(h){wear(look().o,h)},
  surprise(){const w=look();let o;do o=pickOne(OUTFITS).id;while(o===w.o);wear(o,Math.random()<.55?fit(o).hat:pickOne(HATS)[0])},
  auto(){S.wear={};save();render(true);joy(700)},
  wore(id){const c=S.clothes.find(c=>c.id===id);c.w=c.w||[];if(c.w.includes(T()))c.w=c.w.filter(d=>d!==T());else c.w.push(T());save();snd('tap');render(true)},
  delcloth(id){ask2('Remove this from his closet?','Remove it',()=>{S.clothes=S.clothes.filter(c=>c.id!==id);save();dropPhoto(id);back('wardrobe')})},
  delphoto(id){ask2('Remove this picture from the app?','Remove it',()=>{const p=S.pics.find(p=>p.id===id);S.pics=S.pics.filter(p=>p.id!==id);save();dropPhoto(id);back(p&&p.k==='paper'?'papers':'photos')})},
  set(v,b){const k=b.dataset.p;if(k==='sound'){S.sound=v==='on';save();snd('ding')}else put(k,v);render(true)},
  less(id){const c=job(id), n=every(c), i=LADDER.filter(x=>x<n);if(i.length){S.every[id]=i[i.length-1];save();render(true)}},
  more(id){const c=job(id), n=every(c), i=LADDER.find(x=>x>n);if(i){S.every[id]=i;save();render(true)}},
  usual(id){delete S.every[id];save();render(true)},
  undate(id,b){mark(id,b.dataset.n,false);render(true)},
  onoff(id){if(S.off[id])delete S.off[id];else S.off[id]=1;save();render(true);toast(S.off[id]?'Turned off. It’s at the bottom of Care if you want it back.':'It’s back on.')},
  brush,brushstop(){halt();render()},
  staygo:stayGo,stayup(){stayDone(false)},stayyes(){stayDone(true)},stayno(){stayDone(false)},
  staylvl(v){toStep(+v);save();SM='ready';render(true);scrollTo({top:0,behavior:CALM.matches?'auto':'smooth'})},
  felt(id,b){const r=S.soc[id]||{}, k=b.dataset.n, again=r.d===T();S.soc[id]={n:(r.n||0)+(again?0:1),d:T(),r:k};save();if(k==='happy'){snd('ding');buzz(15)}else snd('tap');render(true)},
  myvet(v){if(v==='own'&&!D().vetn)return toast('Type the vet’s name first.');D().vet=v;save();snd('ding');toast(`${vetOf().n} is his vet now.`);render(true)},
  weigh(){const e=$('#lb'), n=Math.round(parseFloat(e.value)*10)/10;if(!(n>=1&&n<=40)){toast('Type his weight in pounds, like 6.4');e.focus();return}S.weights=S.weights.filter(w=>w.d!==T());S.weights.push({d:T(),lb:n});e.value='';e.blur();mark('weigh');snd('ding');render(true);scrollTo(0,0);toast('Saved.')},
  delw(i){S.weights.splice(+i,1);save();render(true)},
  note(){const e=$('#note'), t=e.value.trim();if(!t)return e.focus();S.notes.push({d:T(),t});delete S.ask.draft;e.value='';e.blur();save();snd('tap');render(true);toast('Saved for the vet.')},
  delnote(i){S.notes.splice(+i,1);save();render(true)},
  ics(v){if(CAL[v])addToCalendar(CAL[v])},
  sendsitter(){give(sitterText(),'Gizmo’s sitter card')},
  backup(){const s={...S,pics:[]};give(`Gizmo app, saved ${long(T())}. Keep this message. To bring it back: About me, Save a copy, and paste all of it.\n\nGIZMO1:${btoa(unescape(encodeURIComponent(JSON.stringify(s))))}:END`,'Gizmo app copy')},
  restore(){const m=/GIZMO1:([\s\S]+?):END/.exec($('#paste').value);if(!m)return toast('That doesn’t look like a saved copy. Paste the whole message.');
    let s;try{s=JSON.parse(decodeURIComponent(escape(atob(m[1].replace(/[^A-Za-z0-9+/=]/g,'')))))}catch{return toast('Some of it is missing. Paste the whole message.')}
    ask2('Replace everything in the app with this copy?','Bring it back',()=>{const keep=S.pics;S=tidy(s);S.pics=keep;if(!S.hello)S.hello=T()+'T00:00';save();toast('It’s all back.');go('today')})},
  poster,sendposter:sendPoster,
  async install(){if(!INSTALL)return;INSTALL.prompt();try{await INSTALL.userChoice}catch{}INSTALL=null;render(true)},
  nohome(){S.home=T();save();render(true)},
  clearq(){FQ='';const e=$('#fq');e.value='';food();e.focus()},
  back(v,b,e){e.preventDefault();back(b.getAttribute('href').slice(1))},
  swap(v,b,e){e.preventDefault();swap=true;location.replace(b.getAttribute('href'))},
  no(){$('#sheet').remove()}
};
const back=to=>{if(cur>0)history.back();else{swap=true;location.replace('#'+to)}};
addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-a]');if(!b||b.disabled)return;const f=A[b.dataset.a];if(f)f(b.dataset.v,b,e)});

/* a question before anything is removed */
function ask2(q,yes,f){
  const s=document.createElement('div'), was=document.activeElement;s.id='sheet';s.setAttribute('role','dialog');s.setAttribute('aria-modal','true');s.setAttribute('aria-label',q);
  s.innerHTML=`<div><h2>${esc(q)}</h2><div class="stack"><button type="button" class="btn" id="yes">${esc(yes)}</button><button type="button" class="btn soft" id="nope">Keep it</button></div></div>`;
  const end=()=>{s.remove();removeEventListener('keydown',key);if(was&&was.isConnected)was.focus({preventScroll:true})}, key=e=>{if(e.key==='Escape')end();if(e.key==='Tab'){e.preventDefault();(document.activeElement.id==='yes'?$('#nope'):$('#yes')).focus()}};
  s.onclick=e=>{if(e.target.id==='yes'){end();f()}else if(e.target===s||e.target.id==='nope')end()};
  document.body.append(s);addEventListener('keydown',key);$('#nope').focus();
}

/* ---------- typing ---------- */
function food(){$('#res').innerHTML=results();$('#browse').hidden=!!plain(FQ);const x=$('[data-a=clearq]');if(x)x.hidden=!FQ}
addEventListener('input',e=>{
  const t=e.target, k=t.dataset.k, c=t.dataset.c;
  if(c==='food'){FQ=t.value;food();return}
  if(t.dataset.draft!==undefined){S.ask.draft=t.value;save();return}
  if(!k)return;
  if(/^pics\.\d+\.d$/.test(k)&&!okDay(t.value))return;
  if(t.type==='date'&&t.value&&!okDay(t.value))return;
  if(k==='dog.bday'&&t.value>=T())return; /* an iPhone puts today in the box before she's picked anything */
  put(k,t.value.replace(/\s+$/,''));render(true);
});
addEventListener('change',async e=>{
  const t=e.target, c=t.dataset.c, v=t.dataset.v;if(!c)return;
  if(c==='yrs'){if(t.value){D().yrs=+t.value;D().asof=T()}else{delete D().yrs;delete D().asof}save();render(true)}
  else if(c==='ins'){put('dog.ins',t.value);t.blur();render(true)}
  else if(c==='time'){if(t.value){S.times[v]=t.value;save();render(true)}}
  else if(['photo','bdaypic','cloth','paper'].includes(c)){
    const f=t.files&&t.files[0];t.value='';if(!f)return;toast('One moment.');
    try{const id=await keepPhoto(f), d=T();
      if(c==='cloth'){S.clothes.push({id,n:'',w:[]});save();go('cloth-'+id)}
      else{const y=v&&v!==d.slice(0,4)?(partyMD()&&okDay(v+'-'+partyMD())?v+'-'+partyMD():v+'-01-01'):d;S.pics.push({id,d:y,t:c==='bdaypic'?`Birthday ${v}`:c==='paper'?'Rabies certificate':'',k:c==='bdaypic'?'bday':c==='paper'?'paper':'pic'});save();if(c==='bdaypic')render(true);else go('photo-'+id)}
      snd('ding')}
    catch(err){toast(err&&err.message==='picture'?'That kind of picture won’t open. Try another one.':'This phone wouldn’t save the picture.')}
  }
});
addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='fq')e.target.blur();if(e.key==='Enter'&&e.target.id==='lb')A.weigh()});

/* ---------- go ---------- */
$('#tabs').innerHTML=TABS.map(([t,p,n])=>`<a href="#${t}" data-t="${t}">${prop(p)}<span>${n}</span></a>`).join('');
addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('#tabs a');if(a&&a.getAttribute('href')==='#'+route()){e.preventDefault();scrollTo({top:0,behavior:CALM.matches?'auto':'smooth'})}});
render();started=true;alive();
let shown=T()+now().getHours();
const fresh=async()=>{if(document.hidden)return;await weather();if(!S.hello&&!$('.hi',M))return;const k=T()+now().getHours();if(k!==shown){shown=k;SAID=''}if(!/^(INPUT|SELECT|TEXTAREA)$/.test((document.activeElement||{}).tagName||''))render(true)};
fresh();setInterval(()=>{if(T()+now().getHours()!==shown)fresh()},3e4);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)fresh()});
if(LIVE&&'serviceWorker' in navigator)addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
