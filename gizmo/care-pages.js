'use strict';
/* care-pages.js: Care, each job, the teeth timer, tricks, the Stay trainer, making friends, places to go. */

/* ---------- care ---------- */
P.care=id=>{
  if(id)return carePage(id);
  const on=CARE.filter(c=>!S.off[c.id]), off=CARE.filter(c=>S.off[c.id]), bad=on.filter(c=>every(c)!==1&&!did(c.id)&&late(c)>0);
  const soon=on.filter(c=>every(c)!==1&&next(c)>T()).sort((a,b)=>next(a)<next(b)?-1:1)[0];
  const p=bad.length?`${esc(bad[0].n)} is ${span(late(bad[0]))} late${bad.length>1?`, and ${many(bad.length-1,'more thing')} ${bad.length===2?'is':'are'} waiting`:''}.`:soon?`Next up: ${esc(soon.n.charAt(0).toLowerCase()+soon.n.slice(1))}, ${ahead(next(soon))}.`:'Clean eyes, clean teeth, short nails. Tap the paw when it’s done.';
  const g=(h,...k)=>{const a=on.filter(c=>k.includes(c.kind));return a.length?`<h2>${h}</h2><ul class="list">${a.map(careRow).join('')}</ul>`:''};
  return band({h:'Keep him clean and healthy',p,pic:'tub'})+`<div class="page">${g('Every day','meal','day')}${g('Every few weeks','week')}${g('Medicine and checkups','med')}${g('Shots','shot')}
  ${off.length?`<h2>Turned off</h2><ul class="list">${off.map(c=>row('#care-'+c.id,c.pic,esc(c.n),'Tap to turn it back on')).join('')}</ul>`:''}</div>`;
};
function carePage(id){
  const c=job(id);if(!c)return P.care();
  const l=last(id), d=did(id), n=every(c), name=esc(c.n), off=S.off[id], nx=next(c), daily=n===1, shot=c.kind==='shot';
  const g0=booked(c), p=d?'Done today.'+(daily?'':` Next one ${ahead(nx)}.`):g0?`Booked for ${visitText(g0)}.`:l?`Last time was ${ago(l)}.${daily?'':late(c)>0?` It’s ${span(late(c))} late.`:` Next one ${ahead(nx)}.`}`:nx?(late(c)>0?`It was due ${ahead(nx)}.`:`Due ${ahead(nx)}.`):daily?esc(c.hint)+'.':'No date yet.';
  const g=c.appt==='groomer'?groomBlock():c.appt==='vet'?`<div class="stack"><a class="btn soft" href="#visit">${ic('cal')}<span>Plan a vet visit</span></a></div>`:'';
  return band({h:name,p,back:'care',pic:c.pic})+`<div class="page">
  <div class="stack" style="margin-top:20px">${c.timer?`<a class="btn" href="#teeth">Start the one-minute timer</a>`:''}<button type="button" class="btn${d||c.timer?' soft':''}" data-a="tick" data-v="${id}">${ic('paw')}<span>${d?'Done today. Undo':'Done today'}</span></button>${c.food?'<a class="btn soft" href="#portions">How much to give</a>':''}</div>
  ${shot?`<section class="card"><h2>What do his papers say?</h2><p>The certificate has the next date on it. That beats any count.</p><label for="dueday">Next one is due</label>${dayPick(id,1,'dueday')}</section>`:''}${g}${c.steps.length?`<h2>How to do it</h2>${ol(c.steps.map(esc))}`:''}
  ${c.never?`<h2>Never use</h2>${ul(c.never.map(esc),'no')}`:''}
  ${c.vet?`<div class="card warn"><h2>Call the vet</h2>${ul(c.vet.map(esc),'dot')}</div>`:''}
  ${c.more?`<h2>Good to know</h2><p>${esc(c.more)}</p>`:''}
  ${c.kind==='meal'?'':`<h2>How often</h2><div class="step"><button type="button" data-a="less" data-v="${id}" aria-label="More often">${ic('minus')}</button><b aria-live="polite">${cap(often(n))}</b><button type="button" data-a="more" data-v="${id}" aria-label="Less often">${ic('plus')}</button></div>${S.every[id]?`<button type="button" class="link" data-a="usual" data-v="${id}">Back to ${often(c.every)}</button>`:''}`}
  ${daily||id==='groomer'||id==='checkup'?'':`<h2>Put it on your calendar</h2><p>${nx>T()?`Starting ${nice(nx)}, then ${often(n)}.`:`Starting tomorrow, then ${often(n)}.`}</p>${calBtns('one',{t:'Gizmo: '+c.n,n:c.hint,d:nx>T()?nx:plus(T(),1),at:S.times[id]||'10:00',rule:rule(n)})}`}
  <h2>When it was done</h2>${l?`<ul class="list">${dates(id).slice(-5).reverse().map(x=>`<li class="row" style="min-height:58px"><span class="in"><b>${cap(say(x,{weekday:'long',month:'short',day:'numeric',year:x.slice(0,4)===T().slice(0,4)?undefined:'numeric'}))}</b></span><button type="button" class="link" data-a="undate" data-v="${id}" data-n="${x}" aria-label="Remove ${nice(x)}">Remove</button></li>`).join('')}</ul>`:'<p>No dates yet.</p>'}
  <label for="other">Add another day</label>${dayPick(id,0,'other')}
  ${c.u?src(c.u):''}
  <div class="stack" style="margin-top:20px"><button type="button" class="btn line" data-a="onoff" data-v="${id}">${off?'Turn this back on':'Turn this off'}</button></div></div>`;
}
function groomBlock(){
  const g=S.appt.groomer||{}, ok=okDay(g.d)&&g.d>=T(), who=D().groom||'';
  const e=ok&&{t:'Gizmo’s groomer'+(who?': '+who:''),n:'Short puppy cut. Trim around his eyes, his paw pads and his tail end. Nails and ears too.'+(D().groomp?' '+D().groomp:''),d:g.d,at:g.at||'10:00',len:60,warn:120,rule:g.rep==='no'?'':rule(every(job('groomer')))};
  return `<section class="card"><h2>${ok?`Next haircut: ${ahead(g.d)}${g.at?' at '+clock(g.at):''}`:'Book his next haircut'}</h2>
  ${field('appt.groomer.d','Day','date',`min="${T()}"`)}${field('appt.groomer.at','Time','time')}
  <label>Same time again?</label>${seg('appt.groomer.rep',[['yes',cap(often(every(job('groomer'))))],['no','Just this once']],g.rep==='no'?'no':'yes')}
  ${ok?calBtns('groom',e):'<p class="small">Pick a day and time, and it can go on your calendar.</p>'}
  ${field('dog.groom','Who grooms him','text','placeholder="Name of the shop"')}${field('dog.groomp','Their number','tel')}
  ${D().groomp?`<div class="stack">${callBtn(D().groomp,'Call '+(who||'the groomer'),'soft')}</div>`:''}<a class="link" href="#places-groomer">Groomers near Apex</a></section>`;
}

/* ---------- one minute of teeth ---------- */
let RAF=0, LOCK=null;
const halt=()=>{cancelAnimationFrame(RAF);RAF=0;if(LOCK){LOCK.release().catch(()=>{});LOCK=null}};
function count(sec,tick,end){
  halt();try{navigator.wakeLock&&navigator.wakeLock.request('screen').then(l=>{RAF?LOCK=l:l.release()}).catch(()=>{})}catch{}
  const stop=performance.now()+sec*1e3, f=()=>{const left=Math.max(0,(stop-performance.now())/1e3);tick(left);if(left>0)RAF=requestAnimationFrame(f);else{halt();end()}};RAF=requestAnimationFrame(f);
}
const RING=2*Math.PI*88;
const ring=(n,l)=>`<div class="ring"><svg viewBox="0 0 200 200" aria-hidden="true"><circle class="t" cx="100" cy="100" r="88"/><circle class="p" id="arc" cx="100" cy="100" r="88" stroke-dasharray="${RING}" stroke-dashoffset="0"/></svg><div><span class="n num" id="sec">${n}</span><span class="l" id="lab">${l}</span></div></div>`;
const turn=(left,all)=>{const a=$('#arc');if(!a)return halt();a.style.strokeDashoffset=RING*(1-left/all);$('#sec').textContent=Math.ceil(left)};
P.teeth=()=>`<section class="band play"><div class="in"><a class="back" href="#care-teeth" data-a="back" style="float:left">${ic('back')}Back</a><h1 tabindex="-1" style="clear:both">Brush his teeth</h1><p>Small circles on the outside, along his gums.</p>
  <div style="margin-top:18px">${ring(60,'seconds')}</div><div class="stack" id="tbtn" style="max-width:340px;margin-inline:auto"><button type="button" class="btn" data-a="brush">Start</button></div></div></section>
  <div class="page"><h2>Before you start</h2>${ul(['Put dog toothpaste on a small, soft brush.','Sit him in your lap.','Lift his lip on one side.'],'dot')}</div>`;
function brush(){
  let side=0;snd('tap');$('#tbtn').innerHTML='<button type="button" class="btn" data-a="brushstop">Stop</button>';$('#lab').textContent='One side';
  count(60,left=>{turn(left,60);if(left<=30&&!side){side=1;snd('ding');buzz(80);const l=$('#lab');if(l)l.textContent='Now the other side'}},()=>{
    mark('teeth');snd('yay');buzz([60,60,60]);confetti();const l=$('#lab');if(!l)return;l.textContent='Done. Minty.';$('#sec').textContent='✓';$('#tbtn').innerHTML='<a class="btn" href="#today">Back to Today</a>';
  });
}

/* ---------- tricks ---------- */
const KNOWN=[
  {id:'shake',n:'Shake hands',cue:'Shake',why:'He’s good at this one. Ask for it when he meets someone new, so he has a job to do.'},
  {id:'rollover',n:'Roll over',cue:'Roll over',why:'Do it on a rug or the grass, not a hard floor. A treat every time keeps it quick.'},
  {id:'speak',n:'Speak',cue:'Speak',why:'Only give a treat when you asked for it. Then teach “Quiet,” so he has an off switch.'}];
const TR=id=>KNOWN.find(t=>t.id===id)||F.tricks.find(t=>t.id===id);
const trick=id=>({s:KNOWN.some(t=>t.id===id)?'know':id==='stay'?'learning':'new',...(S.tricks[id]||{})});
const ORDER=['stay','come','wait','leave_it','drop_it','sit','down','place','loose_leash','touch','look','quiet','high_five','spin','play_dead','crate'];
const TPIC={shake:'paw',rollover:'ball',come:'leash',wait:'gate',drop_it:'ball',leave_it:'bowl',down:'bed',place:'bed',loose_leash:'leash',touch:'paw',high_five:'paw',spin:'ball',crate:'bed',look:'eyes'};
const secs=n=>n===1?'1 second':n+' seconds';
P.tricks=()=>{
  const all=[...KNOWN.map(t=>t.id),...ORDER], by=s=>all.filter(id=>trick(id).s===s&&id!=='stay'), L=STAY[S.stay.lvl], know=by('know').length;
  const r=id=>row('#trick-'+id,TPIC[id]||'bone',esc(TR(id).n),esc(id==='wait'?'So he never slips out the gate':id==='come'?'The one that brings him back':'Say “'+(trick(id).cue||TR(id).cue)+'”'));
  const d=Object.values(S.soc).filter(x=>x&&x.r==='happy').length;
  return band({h:'Good boy school',p:`He knows ${many(know,'trick')}. Stay is the hard one.`,pic:'bone'})+`<div class="page">
  <section class="card"><h2>Stay</h2><p>${S.stay.t.length||S.stay.lvl?`He’s on step ${S.stay.lvl+1} of ${STAY.length}:`:'We start tiny:'} <b>${secs(L[0])}</b>. ${esc(L[1])}.</p><div class="ladder" aria-hidden="true">${STAY.map((_,i)=>`<i class="${i<=S.stay.lvl?'on':''}"></i>`).join('')}</div><div class="stack"><a class="btn" href="#stay">Practice Stay</a></div></section>
  ${by('learning').length?`<h2>Learning now</h2><ul class="list">${by('learning').map(r).join('')}</ul>`:''}
  <h2>He knows these</h2><ul class="list">${by('know').map(r).join('')}</ul>
  <h2>Making friends</h2><ul class="list">${row('#friends','ball','Meet the world','Three new things each week. '+(d?`${d} of ${F.soc.length} went well so far.`:'Slow and happy.'))}${row('#places','leash','Places to go','Dog parks, trails and classes nearby')}</ul>
  ${by('new').length?`<h2>Next to learn</h2><p>Start with the first two. They keep him safe.</p><ul class="list">${by('new').map(r).join('')}</ul>`:''}
  <h2>House rules</h2>${ul(TRAINRULES.map(esc),'dot')}${src('https://avsab.org/resources/position-statements/','the American Veterinary Society of Animal Behavior')}</div>`;
};
P.trick=id=>{const t=TR(id), s=t&&trick(id);if(!t)return P.tricks();
  return band({h:esc(t.n),p:esc(curl(t.why)),back:'tricks',pic:TPIC[id]||'bone'})+`<div class="page"><h2>Where is he with it?</h2>${seg(`tricks.${id}.s`,[['new','New'],['learning','Learning'],['know','Knows it']],s.s)}
  ${id==='stay'?'<div class="stack"><a class="btn" href="#stay">Practice Stay</a></div>':''}
  ${t.st?`<h2>Teach it</h2>${ol(t.st.map(x=>esc(curl(x))))}`:''}${t.mk?`<h2>Avoid</h2>${ul([esc(curl(t.mk))],'no')}`:''}
  <label for="f-tricks-${id}-cue">The word you all use</label><input id="f-tricks-${id}-cue" type="text" maxlength="30" data-k="tricks.${id}.cue" value="${esc(s.cue||'')}" placeholder="${esc(t.cue)}">
  <p class="small" style="margin-top:8px">Any language works. He only needs the same word every time.</p>${t.u?src(t.u):''}</div>`};
const curl=s=>String(s).replace(/(^|[\s(])'([^']+)'/g,'$1“$2”').replace(/'/g,'’');

/* ---------- the Stay trainer ---------- */
let SM='ready';
const free=()=>D().free||'Free';
const tries=()=>S.stay.t.filter(x=>x[2]===S.stay.lvl);
/* a new step starts from a clean slate, even if he's been on it before */
const toStep=n=>{S.stay.lvl=n;S.stay.t.forEach(x=>{x[2]=-1})};
P.stay=()=>{SM='ready';return `<section class="band play"><div class="in"><a class="back" href="#tricks" data-a="back" style="float:left">${ic('back')}Back</a><div id="stay" style="clear:both">${stayBox()}</div></div></section>
  <div class="page"><h2>How it works</h2>${ol(['Ask him to sit. Hold up a flat hand and say “Stay.”','Tap Start and wait with him.',`When it rings, walk back to him and give him the treat while he’s still sitting. Then say “${esc(free())}.”`,'Tap how it went. The next one gets harder or easier.'])}
  <p>If he keeps getting up, it’s too hard, not bad behavior. Go back a step.</p>
  <h2>The steps</h2><ul class="list">${STAY.map((l,i)=>`<li class="row" style="min-height:62px"><span class="in"><span class="ti sm" style="font:800 19px/1 var(--head)${i===S.stay.lvl?';background:var(--acc);color:var(--accon)':''}">${i+1}</span><span class="tx"><b>${secs(l[0])}</b><span>${esc(l[1])}</span></span></span>${i===S.stay.lvl?'<b class="small">Now</b>':`<button type="button" class="link" data-a="staylvl" data-v="${i}">Go here</button>`}</li>`).join('')}</ul>
  ${field('dog.free','The word that means he can move','text','maxlength="20" placeholder="Free"')}${src(TR('stay').u)}</div>`};
function stayBox(){
  const L=STAY[S.stay.lvl], t=tries().slice(-10), today=S.stay.t.filter(x=>iso(new Date(x[0]))===T()).length;
  return `<h1 tabindex="-1">${SM==='ask'?'Did he stay?':`Step ${S.stay.lvl+1}: ${secs(L[0])}`}</h1><p>${SM==='ask'?`Give him the treat while he’s sitting, then say “${esc(free())}!”`:esc(L[1])+'.'}</p><div style="margin-top:16px">${ring(L[0],SM==='run'?'Stay':SM==='ask'?'Time':'seconds')}</div>
  <div class="stack" style="max-width:360px;margin-inline:auto">${SM==='ready'?'<button type="button" class="btn" data-a="staygo">Start</button>':SM==='run'?'<button type="button" class="btn" data-a="stayup">He got up</button>':'<button type="button" class="btn" data-a="stayyes">He stayed!</button><button type="button" class="btn" data-a="stayno" style="background:rgba(255,255,255,.55)">Not this time</button>'}</div>
  <div class="dots" role="img" aria-label="${t.filter(x=>x[1]).length} good out of the last ${t.length}">${Array.from({length:10},(_,i)=>`<i class="${t[i]?t[i][1]?'y':'n':''}"></i>`).join('')}</div><p style="font-size:16px">${today?`${today===1?'1 try':today+' tries'} today. `:''}Eight good ones out of ten moves him up.</p>`;
}
const drawStay=()=>{const e=$('#stay');if(e)e.innerHTML=stayBox()};
function stayGo(){const n=STAY[S.stay.lvl][0];SM='run';drawStay();snd('tap');count(n,l=>turn(l,n),()=>{SM='ask';snd('ding');buzz(120);drawStay();$('#arc').style.strokeDashoffset=RING;$('#sec').textContent='0'})}
function stayDone(ok){
  halt();S.stay.t.push([+now(),ok?1:0,S.stay.lvl]);S.stay.t=S.stay.t.slice(-200);SM='ready';
  const t=tries(), ten=t.slice(-10), five=t.slice(-5), up=ten.length>=10&&ten.filter(x=>x[1]).length>=8, down=five.length>=5&&five.filter(x=>x[1]).length<=1;
  if(up&&S.stay.lvl<STAY.length-1){toStep(S.stay.lvl+1);snd('yay');confetti();toast(`He did it! Next: ${secs(STAY[S.stay.lvl][0])}.`)}
  else if(up){snd('yay');confetti();toast('He finished every step. What a boy.');toStep(S.stay.lvl)}
  else if(down&&S.stay.lvl){toStep(S.stay.lvl-1);toast('Let’s make it a little easier.')}
  else if(ok)snd('ding');
  if(S.stay.t.filter(x=>iso(new Date(x[0]))===T()).length>=5)mark('stay');
  save();drawStay();
}

/* ---------- making friends ---------- */
const GROUPS={people:['People','paw'],dogs:['Dogs','bone'],places:['New places','leash'],sounds:['Sounds','ball'],surfaces:['Under his paws','plant'],handling:['Being touched','brush'],alone:['Alone for a bit','bed']};
function week(){
  const w=Math.floor(gap('2026-01-05',T())/7);
  if(!S.week||S.week.w!==w||!Array.isArray(S.week.ids)){
    const rnd=s=>{let h=w*7919+17;for(const c of s)h=(h*31+c.charCodeAt(0))%1000003;return h}, want=F.soc.filter(x=>(S.soc[x.id]||{}).r!=='happy'), pool=(want.length>=3?want:F.soc).slice().sort((a,b)=>rnd(a.id)-rnd(b.id)), ids=[], seen=[];
    for(const x of pool)if(ids.length<3&&!seen.includes(x.g)){ids.push(x.id);seen.push(x.g)}
    for(const x of pool)if(ids.length<3&&!ids.includes(x.id))ids.push(x.id);
    S.week={w,ids};save();
  }
  return S.week.ids.map(i=>F.soc.find(x=>x.id===i)).filter(Boolean);
}
const socRow=x=>{const r=S.soc[x.id]||{};return `<section class="place"><h3>${esc(x.t)}</h3>${r.d?`<p class="mid">${many(r.n||1,'time')}. Last time ${ago(r.d)}.</p>`:''}<div class="seg felt" role="group" aria-label="How did he feel?">${SIGNS.map(s=>`<button type="button" data-a="felt" data-v="${x.id}" data-n="${s.k}" aria-pressed="${r.r===s.k&&r.d===T()}">${ic(s.k)}${s.n}</button>`).join('')}</div>${r.d===T()&&r.r?`<p>${esc(SIGNS.find(s=>s.k===r.r).d)}</p>`:''}</section>`};
P.friends=g=>{
  if(g&&GROUPS[g])return band({h:GROUPS[g][0],p:'After each one, tap how he felt.',back:'friends',pic:GROUPS[g][1]})+`<div class="page">${F.soc.filter(x=>x.g===g).map(socRow).join('')}</div>`;
  const n=F.soc.filter(x=>(S.soc[x.id]||{}).r==='happy').length;
  return band({h:'Meet the world',p:n?`${n} of ${F.soc.length} things make him happy so far.`:'New people, dogs, sounds and places. A little at a time.',back:'tricks',pic:'ball'})+`<div class="page">
  <h2>Three for this week</h2><p>Do one, then tap how he felt.</p>${week().map(socRow).join('')}
  <h2>How to read him</h2>${SIGNS.map(s=>`<h3>${s.n}</h3>${ul(s.s.map(esc),'dot')}<p style="margin-top:6px"><b>What to do:</b> ${esc(s.d)}</p>`).join('')}
  <h2>Keep it kind</h2>${ul(FRIENDRULES.map(esc),'dot')}
  <h2>Everything to try</h2><ul class="list">${Object.entries(GROUPS).map(([k,[t,p]])=>{const a=F.soc.filter(x=>x.g===k);return row('#friends-'+k,p,t,`${a.filter(x=>(S.soc[x.id]||{}).r==='happy').length} of ${a.length} went well`)}).join('')}</ul>
  <ul class="list">${row('#places','leash','Places to go','Dog parks, trails and classes nearby')}</ul>${src('https://www.aspca.org/pet-care/dog-care/dog-bite-prevention','the ASPCA')}</div>`;
};

/* ---------- places ---------- */
const PK={walk:'Trails',dogpark:'Dog parks',class:'Classes',groomer:'Groomers',bakery:'Cakes'};
function placeCard(p){
  return `<section class="place"><h3>${esc(p.n)}</h3><p class="mid">${esc(p.ad)}, ${esc(p.c)}. ${miles(p.mi)} from downtown Apex.</p>${p.h?`<p>${esc(curl(p.h)).replace(' (Google)',', from Google')}</p>`:''}${p.no?`<p>${esc(curl(p.no))}</p>`:''}${p.p?`<p class="num"><b>${esc(p.p)}</b></p>`:''}
  <div class="two">${p.p?callBtn(p.p,'Call','soft'):`<a class="btn soft" href="${esc(p.w)}" target="_blank" rel="noopener">${ic('web')}<span>Website</span></a>`}<a class="btn soft" href="${esc(mapHref(p.k==='walk'||p.k==='dogpark'?p.n:p.n,p.ad,p.c,'NC'))}" target="_blank" rel="noopener">${ic('pin')}<span>Directions</span></a></div>${p.p?`<a class="link" href="${esc(p.w)}" target="_blank" rel="noopener">Website</a>`:''}</section>`;
}
P.places=k=>{const cur=PK[k]?k:'walk';
  const tip={dogpark:'Go at a quiet hour and use the small-dog side. Two to five minutes is plenty at first, and only once he comes when you call.',class:'Ask if they train with treats and praise only. Ask for proof of shots they need.',groomer:'Ask about a short puppy cut, and if someone stays with him while he dries.',bakery:'Ask about nuts and xylitol, and how early to order.',walk:'Leash on, every time.'}[cur];
  return band({h:'Places to go',p:'Hours were checked in December 2026. Call before you drive.',back:cur==='groomer'?'care-groomer':'tricks',pic:'leash'})+`<div class="page"><div class="chips" style="margin-top:20px">${Object.entries(PK).map(([v,n])=>`<a class="chip" href="#places-${v}" data-a="swap" aria-current="${v===cur}">${n}</a>`).join('')}</div><p>${tip}</p>${F.places.filter(p=>p.k===cur).map(placeCard).join('')}</div>`};
