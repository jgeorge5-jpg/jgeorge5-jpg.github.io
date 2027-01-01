'use strict';
/* home.js: Today, his closet, photos, birthday, all about him. Each page is a function in P that returns HTML. */
const P={};

/* ---------- what he says ---------- */
const NEED={breakfast:'My bowl is empty. I checked twice.',eyes:'I have something in my eye. It’s a booger.',gate:'Did you check the gate? I’m fast, and I don’t look back.',walk:'Leash? Did somebody say leash?',stay:'Let’s practice Stay. I’ll try not to follow you.',dinner:'It’s dinner time. My stomach told me.',coat:'I found a knot. Can you brush me?',teeth:'Smell my breath. Now let’s brush my teeth.'};
const DUE={bath:'I smell like a dog. Bath time?',nails:'Click, click, click. My nails are too long.',groomer:'I can’t see past my bangs. Time for the groomer.',ears:'Can you look in my ears? Sniff them too.',bed:'My bed smells like me. Wash it anyway.',heartworm:'It’s heartworm medicine day. Hide it in something good.',fleas:'It’s flea medicine day. No bugs on me.',weigh:'Pick me up and step on the scale. I won’t tell anyone.',checkup:'It’s time for my checkup. I’ll be brave if you hold me.'};
const SWEET=['You smell like dinner. I love you.','I watched the door for you. Nobody stole it.','If you drop a carrot, I can help.','I’m small, but my feelings are large.','Can I sit where you just sat? It’s warm.','I like your garden. I only watered one plant.','I didn’t bark at the mailman. Much.','You’re my favorite person. Don’t tell the others.','I know Shake, Roll over and Speak. That’s three languages.','Stay is hard when you’re the one walking away.','One more belly rub. Then I’ll be good.','I’m a lap dog. You have a lap.','That squirrel knows what it did.','I had a dream about chicken.','My ears go up when I hear your car.','I licked your hand. That means we’re family.','Woof. That’s “thank you.”','I’ll wait right here. Mostly.'];
let lineNo=0, lines=[];
function talk(){
  const t=T(), h=now().getHours(), a=[], g=S.appt, b=partyDay(), {am,pm,other}=todays(), open=x=>!did(x.id);
  if(LOUD())a.push('It gets loud tonight. Keep me inside with you, please.');
  if(t.slice(5)==='01-01'&&h>=5)a.push('Happy New Year, Mom! This year I learn Stay.');
  if(b===t)a.push('It’s my birthday! Is that cake for me?');
  else if(b&&gap(t,b)<=14)a.push(`${gap(t,b)===1?'One more day':many(gap(t,b),'more day')} until my birthday. I like banana.`);
  for(const k of ['groomer','vet'])if(g[k]&&okDay(g[k].d)&&[0,1].includes(gap(t,g[k].d)))a.push(k==='vet'?`I see the vet ${ahead(g[k].d)}${g[k].at?' at '+clock(g[k].at):''}. Hold me.`:`Groomer ${ahead(g[k].d)}${g[k].at?' at '+clock(g[k].at):''}. Make me handsome.`);
  const part=h<15?am:pm, todo=part.filter(open);
  if(wx&&h>=6&&h<20&&am.some(c=>c.id==='walk'&&open(c))){
    if(wx.t>=85)a.push(`It’s ${wx.t}° out. Let’s walk when the street cools down.`);
    else if(wx.snow)a.push('It’s snowing! Wipe my paws after.');
    else if(wx.wet)a.push('It’s raining. Raincoat first, then we go.');
    else if(wx.t<32)a.push(`It’s ${wx.t}° out. Short walk, and my coat, please.`);
  }
  other.filter(c=>open(c)&&late(c)>0&&DUE[c.id]).slice(0,2).forEach(c=>a.push(DUE[c.id]));
  const meal=todo.find(c=>c.id==='breakfast'&&h>=6||c.id==='dinner'&&h>=16);if(meal)a.push(NEED[meal.id]);
  todo.filter(c=>c!==meal&&NEED[c.id]&&(c.id!=='teeth'||h>=19)).slice(0,2).forEach(c=>a.push(NEED[c.id]));
  if([...am,...pm,...other].length&&![...am,...pm,...other].some(open))a.unshift('Everything’s done. I’m a lucky dog.');
  const k=gap('2026-01-01',t)%SWEET.length;
  lines=[...a,...SWEET.slice(k),...SWEET.slice(0,k)];
}
function speak(n=0){lineNo=n;const e=$('#say');if(!e)return;e.textContent=lines[lineNo%lines.length];const b=e.parentElement;b.classList.remove('pop');void b.offsetWidth;b.classList.add('pop')}

/* ---------- today's list ---------- */
function todays(){
  const t=T(), late1=S.hello.slice(0,10)===t&&+S.hello.slice(11,13)>=12, on=CARE.filter(c=>!S.off[c.id]), daily=on.filter(c=>every(c)===1);
  return {am:daily.filter(c=>c.part!=='pm'&&(!late1||did(c.id))),pm:daily.filter(c=>c.part==='pm'),other:on.filter(c=>every(c)!==1&&(did(c.id)||late(c)>=0&&late(c)!==null))};
}
function status(c){
  const l=late(c), n=every(c), g=booked(c);
  if(g)return g.d===T()?`<b class="late" style="font-size:inherit">${cap(visitText(g))}</b>`:'Booked for '+visitText(g);
  if(did(c.id))return n===1?'Done':'Done. Next one '+ahead(next(c))+'.';
  if(n===1)return esc(c.hint);
  if(!next(c))return S.unk[c.id]?'Do it once to start the count.':'No date yet';
  return l>0?`<span class="late">${span(l)} late</span>`:l===0?'<b class="late" style="font-size:inherit">Due today</b>':`Due ${ahead(next(c))}`;
}
const tickBtn=c=>`<button type="button" class="tick" data-a="tick" data-v="${c.id}" aria-pressed="${did(c.id)}" aria-label="${esc(c.n)}: done today">${ic('paw')}</button>`;
const careRow=c=>row(c.go?'#'+c.go:'#care-'+c.id,c.pic,esc(c.n),status(c),tickBtn(c),did(c.id)?'done':'');
function todo(){
  const {am,pm,other}=todays(), all=[...am,...pm,...other], n=all.filter(c=>did(c.id)).length, h=now().getHours();
  const g=(name,a)=>a.length?`<h3>${name}</h3><ul class="list">${a.map(careRow).join('')}</ul>`:'';
  const A=g('This morning',am), E=g(h>=20?'Tonight':'This evening',pm), O=g('Also due',other);
  return `<div class="bar"><h2>${n===all.length?'All done':h<12?'What I need today':'What I need'}</h2><b class="num mid">${n} of ${all.length}</b></div>
  <div class="paws" aria-hidden="true">${all.map((c,i)=>`<svg class="i fill ${i<n?'on':''}" viewBox="0 0 24 24">${PAW}</svg>`).join('')}</div>
  ${h>=15?E+O+A:A+O+E}`;
}

/* ---------- one small question at a time, never a form ---------- */
const ASK=[
  ['bday',()=>!D().bk,'When is my birthday?','cake','A guess is fine for now.','about'],
  ['lb',()=>!S.weights.length,'How much do I weigh?','scale','Then my dinner and medicine can match my size.','weight'],
  ['vet',()=>!D().vet,'Who is my vet?','firstaid','Pick one nearby, or add ours.','vets'],
  ['ins',()=>!D().ins,'Which pet insurance do I have?','paper','I’ll show which vets it works with.','insurance'],
  ['gate'],
  ['heartworm',()=>1,'When was my last heartworm medicine?','pill'],['fleas',()=>1,'When was my last flea medicine?','pill'],
  ['rabies',()=>1,'When is my next rabies shot due?','shield','It’s on my rabies certificate.',''],['bath',()=>1,'When was my last bath?','tub'],['nails',()=>1,'When were my nails cut?','clippers'],
  ['groomer',()=>1,'When did I last see the groomer?','scissors'],['checkup',()=>1,'When was my last checkup?','firstaid'],
  ['food',()=>!D().kcal,'How much should I eat?','bowl','Get my food bag. I’ll do the math.','portions'],
  ['chip',()=>!D().chip,'What’s my microchip number?','paper','It’s how people find you if I get lost.','papers'],
  ['ears',()=>1,'When did you last check my ears?','ears'],['dhpp',()=>1,'When is my next distemper and parvo shot due?','shield','It’s on my papers from the vet. They may call it DHPP.',''],['lepto',()=>1,'When is my next lepto shot due?','shield','It’s on my papers from the vet.','']
].filter(a=>a[1]);
const openAsk=a=>job(a[0])&&!a[5]?!last(a[0])&&!S.due[a[0]]&&!S.unk[a[0]]&&!S.off[a[0]]:a[1]();
function question(){
  for(const [k,id,q,pic] of [['groomer','groomer','Did I go to the groomer','scissors'],['vet','checkup','Did I see the vet','firstaid']]){const g=S.appt[k];
    if(g&&okDay(g.d)&&g.d<T())return `<section class="card" id="ask"><div class="top">${prop(pic)}<h2>${q} ${gap(g.d,T())===1?'yesterday':'on '+say(g.d,gap(g.d,T())<7?{weekday:'long'}:{month:'long',day:'numeric'})}?</h2></div><div class="two"><button type="button" class="btn" data-a="went" data-v="${k}" data-n="${id}">Yes</button><button type="button" class="btn soft" data-a="missed" data-v="${k}">No</button></div></section>`}
  if(S.ask.later===T())return '';
  const a=ASK.find(a=>openAsk(a)&&!(S.ask[a[0]]&&gap(S.ask[a[0]],T())<5));if(!a)return '';
  const [id,,q,pic,why,to]=a;
  const body=to===''?`<p>${why}</p>${dayPick(id,1,'askd',`aria-label="${esc(q)}"`)}<div class="chips"><button type="button" class="chip" data-a="unk" data-v="${id}">I don’t know</button></div>`:to?`<p>${why}</p><div class="stack"><a class="btn" href="#${to}">Add it</a></div>`:
    `<div class="chips">${(id==='checkup'?[['This month',12],['About 6 months ago',182],['About a year ago',365]]:[['Today',0],['This week',4],['About 2 weeks ago',14],['About a month ago',30]]).map(([n,d])=>`<button type="button" class="chip" data-a="lastwas" data-v="${id}" data-n="${d}">${n}</button>`).join('')}<button type="button" class="chip" data-a="unk" data-v="${id}">I don’t know</button></div>
     <label for="askd" class="small" style="margin-top:12px">Or pick the day</label>${dayPick(id,0,'askd')}`;
  return `<section class="card" id="ask"><div class="top">${prop(pic)}<h2>${q}</h2></div>${body}<button type="button" class="link" data-a="later" data-v="${id}">Ask me tomorrow</button></section>`;
}

function coming(){
  const t=T(), a=[];
  CARE.forEach(c=>{const n=next(c);if(!S.off[c.id]&&every(c)!==1&&n&&gap(t,n)>0&&gap(t,n)<=45&&!booked(c))a.push([n,c.pic,c.n,'',c.go||'care-'+c.id])});
  for(const [k,n,p] of [['groomer','Groomer','scissors'],['vet','Vet visit','firstaid']]){const g=S.appt[k];if(g&&okDay(g.d)&&g.d>=t)a.push([g.d,p,n,g.at?clock(g.at):'',k==='vet'?'visit':'care-groomer'])}
  const b=partyDay();if(b&&gap(t,b)<=60)a.push([b,'cake','His birthday','','birthday']);
  a.sort((x,y)=>x[0]<y[0]?-1:1);if(!a.length)return '';
  const w=d=>{const n=gap(t,d);return n<2?ahead(d):n<7?ahead(d):`${nice(d)}, in ${span(n)}`};
  return `<h2>Coming up</h2><ul class="list">${a.slice(0,5).map(([d,p,n,x,to])=>row('#'+to,p,esc(n),cap(w(d))+(x?` at ${x}`:''))).join('')}</ul>`;
}
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);

/* ---------- put it on the Home Screen ---------- */
let INSTALL=null;
addEventListener('beforeinstallprompt',e=>{e.preventDefault();INSTALL=e;if(route()==='today')render(true)});
function install(){
  if(HOMEAPP||!LIVE||S.home===T())return '';
  const how=IOS?ol(['Tap <b>•••</b> at the bottom of Safari, then <b>Share</b>. On some iPhones, Share is already there. It’s a square with an arrow.','Scroll down and tap <b>Add to Home Screen</b>.','Tap <b>Add</b>. Then open me from your Home Screen.']):
    INSTALL?'<div class="stack"><button type="button" class="btn" data-a="install">Add to Home Screen</button></div>':ol(['Tap the <b>⋮</b> menu at the top of Chrome.','Tap <b>Add to Home screen</b>, then <b>Install</b>.']);
  return `<section class="card"><button type="button" class="x" data-a="nohome" aria-label="Close">${ic('x')}</button><div class="top"><img src="img/icon-192.png" alt="" style="border-radius:16px"><h2 style="padding-right:36px">Put me on your Home Screen first</h2></div><p>Then I’m one tap away, and everything you tell me stays in one place.</p>${how}</section>`;
}
const loudCard=()=>LOUD()?`<section class="card"><div class="top">${prop('gate')}<h2>Fireworks tonight</h2></div>${ul(['Walk him on his leash before dark.','Then keep him inside, with the curtains closed and the TV on.','Check the gate, and that his tag is on.','Stay with him. Comforting him is fine.'],'dot')}<a class="link" href="#help-out">If he gets out</a></section>`:'';

const greet=()=>{const h=now().getHours();return (h<5?'Hello':h<12?'Good morning':h<17?'Good afternoon':'Good evening')+', '+esc(S.mom||'Mom')};
const orb=(to,p,n)=>`<a class="orb" href="#${to}"><span>${prop(p)}</span>${n}</a>`;
const sparks=()=>NEWYEAR()?Array.from({length:22},(_,i)=>`<i class="spark" aria-hidden="true" style="left:${(i*37+9)%97}%;top:${24+(i*23+4)%62}%;background:${['#ffd76a','#ff8dbb','#8fe3d4','#fff'][i%4]};animation-delay:${(i*.37)%2.6}s"></i>`).join(''):'';
P.today=()=>{
  const t=T();talk();
  return `<section class="hero">${sparks()}<div class="in"><p class="date"><span>${say(t,{weekday:'long',month:'long',day:'numeric'})}</span>${wx?`<span>${wx.t}° in Apex</span>`:''}</p><h1 tabindex="-1">${greet()}</h1>
  <button type="button" class="say" data-a="chat"><span id="say" aria-live="polite">${esc(SAID||lines[lineNo%lines.length])}</span></button>
  <div class="yard"><div class="side">${orb('photos','camera','Photos')}${orb('closet','hanger','Closet')}</div><div data-gz></div><div class="side">${orb('about','paw','About me')}${orb('birthday','cake','Birthday')}</div></div></div></section>
  <div class="page">${install()}${loudCard()}<section id="todo">${todo()}</section>${question()}${coming()}${wx?`<p class="src mid">${out('https://open-meteo.com/','Weather data by Open-Meteo.com')}</p>`:''}</div>`;
};

/* ---------- closet ---------- */
P.closet=()=>{
  const w=look();
  return `<section class="hero"><div class="in"><a class="back" href="#today" data-a="back">${ic('back')}Back</a><h1 tabindex="-1">Dress me up</h1><div data-gz></div></div></section>
  <div class="page"><div class="two"><button type="button" class="btn" data-a="surprise">${ic('dice')}<span>Surprise me</span></button><button type="button" class="btn soft" data-a="auto" ${w.mine?'':'disabled'}><span>${w.mine?'Let him pick':'He picked this'}</span></button></div>
  <p class="small">When he picks, he dresses for the weather and the day.</p>
  <h2>Outfits</h2><div class="fits" id="fits">${OUTFITS.map(o=>`<button type="button" class="fit" data-a="wear" data-v="${o.id}" aria-pressed="${w.o===o.id}"><span style="background:${o.f}"><img src="img/fit_${o.id}.webp" alt="" loading="lazy" width="220" height="220"></span>${esc(o.n)}<em>${esc(o.w)}</em></button>`).join('')}</div>
  <h2>Hats</h2><div class="fits" id="hats">${HATS.map(([id,n])=>`<button type="button" class="fit" data-a="hat" data-v="${id}" aria-pressed="${w.h===id}"><span style="background:var(--wash2)"><img src="img/hat_${id}.webp" alt="" loading="lazy" width="220" height="220"></span>${esc(n)}</button>`).join('')}</div>
  <ul class="list">${row('#wardrobe','hanger','His real clothes',S.clothes.length?many(S.clothes.length,'piece'):'Take a picture of each one')}</ul></div>`;
};
const KINDS=['Sweater','Coat','Raincoat','Shirt','Costume','Bandana','Harness','Other'];
P.wardrobe=()=>band({h:'His real clothes',p:S.clothes.length?'Tap one to say he wore it.':'Keep a picture of everything he owns, so getting dressed is easy.',back:'closet',pic:'hanger'})+
  `<div class="page"><div class="stack" style="margin-top:20px"><span class="btn file">${ic('cam')}<span>Add a picture</span><input type="file" accept="image/*" aria-label="Add a picture of his clothes" data-c="cloth"></span></div>
  ${S.clothes.length?`<div class="grid">${S.clothes.map(c=>`<a class="pic" href="#cloth-${c.id}"><span data-pic="${c.id}"></span>${esc(c.n||'No name yet')}<em>${c.w&&c.w.length?'Wore it '+ago(c.w[c.w.length-1]):'Not worn yet'}</em></a>`).join('')}</div>`:`<div class="empty">${prop('hanger')}<p>Nothing here yet.</p></div>`}
  <h2>His size</h2><p>Measure him standing up, with a soft tape. Add an inch or two so he can move.</p>${sizes()}</div>`;
const sizes=()=>[['neck','Around his neck'],['chest','Around the widest part of his chest'],['back','From collar to the start of his tail']].map(([k,n])=>`<label for="${fid('dog.'+k)}">${n}</label><div class="unit"><input id="${fid('dog.'+k)}" type="number" inputmode="decimal" step="0.5" min="1" max="40" data-k="dog.${k}" value="${esc(get('dog.'+k))}"><span>inches</span></div>`).join('');
P.cloth=id=>{const c=S.clothes.find(x=>x.id===id);if(!c)return P.wardrobe();const i=S.clothes.indexOf(c);
  return band({h:esc(c.n||'New outfit'),back:'wardrobe'})+`<div class="page"><img class="photo" data-pic="${c.id}" alt="${esc(c.n||'His clothes')}">
  <div class="stack"><button type="button" class="btn" data-a="wore" data-v="${id}">${ic('paw')}<span>${c.w&&c.w.includes(T())?'Wearing it today. Undo':'He’s wearing it today'}</span></button></div>
  ${field(`clothes.${i}.n`,'Name','text','placeholder="Green sweater"')}
  <label for="ck">What is it?</label><select id="ck" data-k="clothes.${i}.k"><option value="">Choose</option>${KINDS.map(k=>`<option${c.k===k?' selected':''}>${k}</option>`).join('')}</select>
  ${field(`clothes.${i}.s`,'Size','text','placeholder="XS"')}
  ${c.w&&c.w.length?`<h3>Worn</h3><p>${c.w.slice(-6).reverse().map(nice).join(', ')}</p>`:''}
  <div class="stack" style="margin-top:28px"><button type="button" class="btn line" data-a="delcloth" data-v="${id}">${ic('bin')}<span>Remove it</span></button></div></div>`};

/* ---------- photos ---------- */
P.photos=()=>{const a=[...S.pics].filter(p=>p.k!=='paper').sort((x,y)=>x.d<y.d?1:-1);
  return band({h:'His photos',p:a.length?many(a.length,'picture')+', all kept on this phone.':'Start with today.',back:'today',pic:'camera'})+
  `<div class="page"><div class="stack" style="margin-top:20px"><span class="btn file">${ic('cam')}<span>Add a picture</span><input type="file" accept="image/*" aria-label="Add a picture of Gizmo" data-c="photo"></span></div>
  ${a.length?`<div class="grid">${a.map(p=>`<a class="pic" href="#photo-${p.id}"><span data-pic="${p.id}"></span>${esc(p.t||'Gizmo')}<em>${nice(p.d)}</em></a>`).join('')}</div>`:`<div class="empty">${prop('camera')}<p>No pictures yet. Every birthday picture shows up here too.</p></div>`}</div>`};
P.photo=id=>{const i=S.pics.findIndex(x=>x.id===id), p=S.pics[i];if(!p)return P.photos();
  return band({h:esc(p.t||'Gizmo'),p:long(p.d),back:p.k==='paper'?'papers':'photos'})+`<div class="page"><img class="photo" data-pic="${id}" alt="${esc(p.t||'Gizmo')}">
  ${field(`pics.${i}.t`,'What’s happening?','text','placeholder="First day in his sweater"')}${field(`pics.${i}.d`,'When','date',`max="${T()}" required`)}
  <div class="stack" style="margin-top:28px"><button type="button" class="btn line" data-a="delphoto" data-v="${id}">${ic('bin')}<span>Remove it</span></button></div></div>`};

/* ---------- birthday ---------- */
const ordinal=n=>n+(n%100>10&&n%100<14?'th':['th','st','nd','rd'][n%10]||'th');
P.birthday=()=>{
  const b=partyDay(), t=T(), n=b?gap(t,b):0, real=D().bk==='date'&&okDay(D().bday), yrs=real&&b?+b.slice(0,4)-+D().bday.slice(0,4):0;
  const top=!b?band({h:'When should we have cake?',p:'Add his birthday, or pick a day to celebrate if nobody knows it.',back:'today',pic:'cake',more:'<div class="stack"><a class="btn" href="#about">Add a day</a></div>'})
    :band({h:n===0?'It’s his birthday!':n===1?'One more day':`${n} more days`,p:n===0?(yrs?`He’s ${yrs} today.`:'Time for cake.'):`${yrs?`He turns ${yrs} on`:'We celebrate on'} ${say(b,{weekday:'long',month:'long',day:'numeric'})}.`,back:'today',pic:'cake'});
  const yrList=[...new Set([b?b.slice(0,4):t.slice(0,4),...S.pics.filter(p=>p.k==='bday').map(p=>p.d.slice(0,4))])].sort().reverse();
  const e=b&&{t:'Gizmo’s birthday is in a week',n:'Order his cake, or get the ingredients. The recipe is in the Gizmo app.',d:plus(b,-7)>=t?plus(b,-7):plus(partyDay(plus(b,1)),-7),at:'10:00',rule:'FREQ=YEARLY'};
  return top+`<div class="page">${b?`<h2>Never miss it</h2><p>A reminder one week before, every year.</p>${calBtns('bday',e)}`:''}
  <h2>His cake</h2><p>${esc(CAKE.n)}. ${esc(CAKE.note)}</p>
  <h3>You need</h3>${ul(CAKE.ing.map(esc),'dot')}<h3>Make it</h3>${ol(CAKE.st.map(esc))}${src(CAKE.u,CAKE.by)}
  <h2>Or order one</h2>${F.places.filter(p=>p.k==='bakery').map(placeCard).join('')}
  <h2>One picture every year</h2><div class="grid">${yrList.map(y=>{const p=S.pics.find(p=>p.k==='bday'&&p.d.slice(0,4)===y);return p?`<a class="pic" href="#photo-${p.id}"><span data-pic="${p.id}"></span>${y}</a>`:`<div class="pic file"><span style="display:grid;place-items:center">${ic('cam')}</span>${y}<em>Add the picture</em><input type="file" accept="image/*" aria-label="Add the ${y} birthday picture" data-c="bdaypic" data-v="${y}"></div>`}).join('')}</div></div>`;
};

/* ---------- all about him ---------- */
const fact=(to,l,v,ask='Add')=>`<a class="fact" href="#${to}"><span>${l}</span>${v?`<b>${v}</b>`:`<b class="blank">${ask}</b>`}</a>`;
P.about=()=>{
  const a=age(), b=D(), k=b.bk||'';
  const life=a?{puppy:'He’s still a puppy. He needs more meals and more naps, and his vet sets his shot dates.',adult:'He’s a grown-up. A vet checkup every 6 to 12 months.',senior:'He’s a senior now. A vet checkup at least every 6 months.'}[stageOf(a)]:'';
  return band({h:a?cap(ageText(a)):'How old is he?',p:a?`About ${human(a)} in human years.`:'We don’t know yet. Add whatever you find. You can change it any time.',back:'today',pic:'cake'})+
  `<div class="page"><h2>His birthday</h2>${seg('dog.bk',[['date','I know it'],['about','A guess'],['no','No idea']],k)}
  ${k==='date'?field('dog.bday','The day he was born','date',`max="${T()}" min="2000-01-01"`):''}
  ${k==='about'?`<label for="yrs">About how old is he?</label><select id="yrs" data-c="yrs"><option value="">Choose</option>${[[.5,'Less than 1 year'],...Array.from({length:20},(_,i)=>[i+1,many(i+1,'year')])].map(([v,n])=>`<option value="${v}"${+b.yrs===v?' selected':''}>${n}</option>`).join('')}</select>`:''}
  ${k==='about'||k==='no'?field('dog.party','A day to celebrate every year','date')+'<p class="small">The day he came home is a good one.</p>':''}
  ${k!=='date'?`<h3>Where to look</h3>${ul(['His rabies certificate. It often lists his age.','His vet’s file, or the papers from the day you got him.','The microchip company.','The oldest picture of him on anyone’s phone.','Still nothing? The vet can guess from his teeth.'],'dot')}`:''}
  ${life?`<p>${life}</p>`:''}
  ${a?src('https://www.akc.org/expert-advice/health/how-to-calculate-dog-years-to-human-years/','the American Kennel Club dog years chart'):''}
  <h2>His facts</h2>
  <div class="fact"><span>Breed</span><b>Maltese</b></div>
  ${fact('weight','Weight',lb()?`${+lb().toFixed(1)} lb`:'')}${fact('vets','Vet',vetOf()?esc(vetOf().n):'')}${fact('insurance','Insurance',insOf()?esc(insOf().n):'')}${fact('papers','Microchip',esc(b.chip||''))}${fact('portions','Food',b.food?esc(b.food):'')}${fact('wardrobe','Clothes size',b.chest?`${esc(b.chest)} in chest`:'')}
  <h3>Is he neutered?</h3>${seg('dog.fixed',[['yes','Yes'],['no','No'],['','Not sure']],b.fixed||'')}
  ${field('dog.allergy','Anything he can’t have','text','placeholder="Chicken, a medicine, a shampoo"')}
  <h2>For a sitter, or a new phone</h2><ul class="list">${row('#sitter','paper','Sitter card','Everything someone needs to watch him')}${row('#reminders','clock','Reminders','Put his day on your calendar')}${row('#backup','shield','Save a copy','So nothing gets lost')}</ul>
  <h2>This app</h2>${field('mom','What should he call you?','text','maxlength="20"')}
  <h3>Sounds</h3>${seg('sound',[['on','On'],['off','Off']],S.sound?'on':'off')}
  <p class="small">Everything you write here stays on this phone. Nobody else can see it.</p></div>`;
};

/* ---------- reminders ---------- */
const TIMES=[['breakfast','Breakfast','07:30'],['gate','Gate check','08:00'],['walk','Walk','08:30'],['stay','Practice “Stay”','17:30'],['dinner','Dinner','18:00'],['teeth','Brush his teeth','20:00'],['heartworm','Heartworm medicine','09:00'],['fleas','Flea and tick medicine','09:00'],['bath','Bath','11:00'],['nails','Trim his nails','15:00']];
P.reminders=()=>band({h:'Reminders',p:'This app can’t ring, but your calendar can. Pick a time, then add it once.',back:'about',pic:'clock'})+
  `<div class="page">${IOS&&!SAFARI&&LIVE?'<p style="margin-top:22px">iPhone Calendar opens Safari for a moment. Add it there, then come back to me.</p>':''}${TIMES.map(([id,n,at])=>{const c=job(id), t=S.times[id]||at, n1=next(c), d=every(c)===1?(t>pad(now().getHours())+':'+pad(now().getMinutes())?T():plus(T(),1)):n1&&n1>T()?n1:plus(T(),1);
    return `<section class="place"><h3>${esc(n)}</h3><p class="mid">${cap(often(every(c)))}, starting ${ahead(d)}</p><label for="t-${id}" class="small" style="margin-top:8px">Time</label><input type="time" id="t-${id}" value="${t}" data-c="time" data-v="${id}">${calBtns(id,{t:'Gizmo: '+c.n,n:c.hint,d,at:t,rule:rule(every(c))})}</section>`}).join('')}
  <p class="small" style="margin-top:20px">To stop one, delete it in your calendar.</p></div>`;
/* Safari opens here from a Home Screen app, so this page stands alone: no tabs, nothing to fill in */
P.add=x=>{const e=unpack(x||'');
  if(!e)return band({h:'Something’s missing',p:'Open me from your Home Screen and try that again.',pic:'clock'})+'<div class="page"></div>';
  return band({h:esc(e.t.replace(/^Gizmo: /,'')),p:esc(when(e)),pic:'clock'})+`<div class="page"><div class="stack" style="margin-top:24px">${calFile(e,'Add to Calendar','btn')}</div><p style="margin-top:20px">Your iPhone shows it to you first. Add it there, then open me from your Home Screen again.</p><p class="small">If Safari saves a file instead, tap the download arrow in Safari, then tap the file.</p></div>`};

/* ---------- a card for a sitter ---------- */
function sitterText(){
  const a=age(), v=vetOf(), i=insOf(), e=F.vets.find(x=>x.id==='peak-paws-apex'), m=mealSize(), L=[], b=D(), t=S.times;
  L.push('GIZMO',['Maltese',lb()?`${+lb().toFixed(1)} lb`:'',a?ageText(a)+' old':''].filter(Boolean).join(', '),'');
  L.push('FOOD',`${b.food?b.food+'. ':''}${m?`${m.text} each meal, ${many(m.meals,'meal')} a day.`:'Ask me how much.'} Breakfast ${clock(t.breakfast||'07:30')}, dinner ${clock(t.dinner||'18:00')}. Fresh water all day.`);
  L.push('Never: grapes, raisins, chocolate, onion, garlic, macadamia nuts, or sugar-free gum, candy and peanut butter.');
  if(b.allergy)L.push('He also can’t have: '+b.allergy+'.');
  L.push('','THE GATE','He slips out. Check the latch first. Leash on for every walk, and in the yard.');
  L.push('','EVERY DAY','Wipe his eyes with a damp cotton pad. Brush his coat and his teeth. Walk him once or twice.');
  const w=[...KNOWN,...F.tricks].filter(x=>trick(x.id).s==='know'&&x.id!=='stay').map(x=>trick(x.id).cue||x.cue), stay=trick('stay');
  L.push('','HIS WORDS',(w.length?w.map((x,i)=>'“'+x+(i<w.length-1?',”':'.”')).join(' ')+' ':'')+(stay.s==='know'?`“${stay.cue||'Stay'},” until you say “${b.free||'Free'}.”`:`Still learning “${stay.cue||'Stay'}.” “${b.free||'Free'}” means he can move.`));
  L.push('','IF SOMETHING’S WRONG');if(b.phone)L.push('Call me: '+b.phone);if(v)L.push(`His vet: ${v.n}, ${v.p}`);
  L.push(`Open 24 hours: ${e.n}, ${e.ad}, ${e.c}, ${e.p}`,`Poison control: ${POISON[0][1]}`);if(i)L.push(`Insurance: ${i.n}${i.p?', '+i.p:''}`);if(b.chip)L.push('Microchip: '+b.chip+(b.chipco?' ('+b.chipco+')':''));
  if(b.sit)L.push('','ALSO',b.sit);
  return L.join('\n');
}
P.sitter=()=>band({h:'Sitter card',p:'Send this to whoever is watching him.',back:'about',pic:'paper'})+`<div class="page">${field('dog.phone','Your phone number','tel','autocomplete="tel" placeholder="(919) 555-0100"')}<label for="f-dog-sit">Anything else they should know</label><textarea id="f-dog-sit" data-k="dog.sit" placeholder="He sleeps on the blue blanket.">${esc(D().sit||'')}</textarea>
  <div class="card" id="sit" style="white-space:pre-wrap;overflow-wrap:anywhere">${esc(sitterText())}</div><div class="stack"><button type="button" class="btn" data-a="sendsitter">${ic('share')}<span>Send it</span></button></div></div>`;

/* ---------- a copy for safekeeping ---------- */
P.backup=()=>band({h:'Save a copy',p:'Everything lives on this phone. Send yourself a copy now and then.',back:'about',pic:'shield'})+`<div class="page"><h2>Save</h2><p>This makes a message with all his dates, notes and facts. Email it to yourself. Pictures aren’t in it.</p><div class="stack"><button type="button" class="btn" data-a="backup">${ic('share')}<span>Send me a copy</span></button></div>
  <h2>Bring it back</h2><p>On a new phone, paste that message here. It replaces what’s in the app now.</p><textarea id="paste" aria-label="Paste your copy" placeholder="Paste it here"></textarea><div class="stack"><button type="button" class="btn soft" data-a="restore">Bring it back</button></div></div>`;
