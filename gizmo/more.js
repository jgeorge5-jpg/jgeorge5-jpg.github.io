'use strict';
/* more.js: Food, Vet, insurance, papers, weight, notes, Help. */

/* ---------- can he have it? ---------- */
const WORD={yes:'Yes',little:'A little',no:'Skip it',danger:'Never',ask:'Ask the vet'}, YARD={yes:'Safe',no:'Not safe',danger:'Danger',ask:'Not sure'};
const ALL=[...F.foods.map(x=>({...x,t:'food'})),...F.plants.map(x=>({...x,t:'plant'})),...F.haz.map(x=>({...x,v:'danger',t:'thing'}))];
const plain=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim();
const stem=w=>w.length>3?w.replace(/ies$/,'y').replace(/ves$/,'f').replace(/(oes|shes|ches|ses|xes)$/,m=>m.slice(0,-2)).replace(/([^s])s$/,'$1'):w;
/* every name he might be asked about: what it's called, other names for it, then the plant's Latin name */
const IDX=ALL.map(x=>[[x.n,...(x.a||[])].map(plain),plain(x.b||'')]);
function find(q){
  const s=plain(q).replace(/^((can|could|is|are|should|will) )?((gizmo|he|i give him|my dog|dogs|it) )?((have|eat|has|ate|okay with) )?/,'').replace(/ (ok|okay|safe|good|bad|toxic|poisonous)( .*)?$/,'')||plain(q);if(s.length<2)return [];
  const z=stem(s), ws=s.split(' ').map(stem).filter(Boolean), hit=(n,part)=>{const t=n.split(' ');
    return n===s||stem(n)===z?100:n.startsWith(s)?80:ws.every(w=>t.some(y=>y.startsWith(w)||stem(y).startsWith(w)))?60:part&&s.length>=4&&n.includes(z)?40:0};
  return ALL.map((x,i)=>[Math.max(...IDX[i][0].map((n,k)=>{const b=hit(n,1);return b&&k?b-3:b}),IDX[i][1]?hit(IDX[i][1],0)-10:0),x])
    .filter(x=>x[0]>0).sort((a,b)=>b[0]-a[0]||({danger:0,no:1}[a[1].v]??2)-({danger:0,no:1}[b[1].v]??2)||a[1].n.length-b[1].n.length).slice(0,12).map(x=>x[1]);
}
const answer=x=>`<div class="ans"><span class="v ${x.v}">${(x.t==='food'?WORD:YARD)[x.v]}</span><div style="flex:1"><h3>${esc(curl(x.n))}</h3><p>${esc(curl(x.s))}</p>${x.h&&x.v!=='danger'&&x.v!=='no'?`<p class="mid">${esc(curl(x.h))}</p>`:''}${x.u?`<p class="small" style="margin-top:5px">${out(x.u,'Where this comes from')}</p>`:''}</div></div>`;
const names=(a,f='food')=>`<ul class="names">${[...a].sort(az).map(x=>`<li><b>${esc(curl(x.n))}</b><span>${esc(curl(x.s))}</span>${x.h&&!['danger','no'].includes(x.v)?`<span class="mid">${esc(curl(x.h))}</span>`:''}</li>`).join('')}</ul>`;
const WHERE='<p class="src mid">Search for any one of these on the Food page to see where the answer comes from.</p>';
let FQ='';
function results(){
  if(!plain(FQ))return '';
  const r=find(FQ), bad=r.some(x=>x.v==='danger');
  return r.length?`${bad?`<div class="stack"><a class="btn red" href="#help-ate">He already ate it</a></div>`:''}${r.map(answer).join('')}`:
    `<div class="card"><h2>That one isn’t here</h2><p>If you’re not sure, don’t share it. Ask his vet first.</p><div class="stack"><a class="btn soft" href="#help-ate">He already ate it</a></div></div>`;
}
const GRP={yes:['Good for him','Plain, in tiny bites'],little:['Just a little','Small and not often'],no:['Skip it','Won’t poison him, but not worth it'],danger:['Never','Call right away if he eats it']};
P.food=k=>{
  if(k==='plants')return band({h:'Plants and the yard',p:'He chews things. Here’s what’s safe to grow.',back:'food',pic:'plant'})+`<div class="page">${[['danger','Keep these away from him'],['no','These upset his stomach'],['ask','Nobody has tested these'],['yes','These are fine']].map(([v,h])=>{const a=F.plants.filter(p=>p.v===v);return `<details${v==='danger'?' open':''}><summary>${h} (${a.length})</summary><div>${names(a)}</div></details>`}).join('')}<details><summary>In the garage and shed (${F.haz.length})</summary><div>${names(F.haz.map(x=>({...x,v:'danger'})))}</div></details>${WHERE}</div>`;
  if(GRP[k])return band({h:GRP[k][0],p:GRP[k][1]+'.',back:'food',pic:'bowl'})+`<div class="page" style="padding-top:12px">${k==='danger'?'<div class="stack"><a class="btn red" href="#help-ate">He already ate it</a></div>':''}${names(F.foods.filter(f=>f.v===k))}${WHERE}</div>`;
  const m=mealSize();
  return `<section class="band"><div class="in"><h1 tabindex="-1">Can Gizmo have it?</h1><div class="search">${ic('find')}<input type="search" id="fq" data-c="food" value="${esc(FQ)}" placeholder="Mango, curry leaf, lilies" aria-label="Search a food or plant" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search"><button type="button" data-a="clearq" aria-label="Clear" ${FQ?'':'hidden'}>${ic('x')}</button></div></div></section>
  <div class="page"><div id="res" aria-live="polite">${results()}</div><div id="browse"${plain(FQ)?' hidden':''}>
  <section class="card" style="margin-top:22px"><div class="top">${prop('bowl')}<div><h2>${m?m.text:'How much should he eat?'}</h2><p style="margin:0">${m?`each meal, ${many(m.meals,'meal')} a day`:'Get his food bag and work it out once.'}</p></div></div><div class="stack"><a class="btn" href="#portions">${m?'Change it':'Work it out'}</a></div></section>
  <h2>Look around</h2><ul class="list">${['yes','little','no','danger'].map(v=>row('#food-'+v,{yes:'bone',little:'scale',no:'bowl',danger:'firstaid'}[v],GRP[v][0],esc(F.foods.filter(f=>f.v===v).map(f=>f.n).slice(0,4).join(', '))+' and more')).join('')}${row('#food-plants','plant','Plants and the yard','What’s safe to grow around him')}</ul>
  <h2>Good to know</h2><ul class="list">${row('#switch','bowl','Changing his food','Slowly, over a week')}${row('#birthday','cake','His birthday cake','The recipe')}</ul>
  <p>Share food only when it’s plain. Salt, onion, garlic, oil and sugar are usually what makes home cooking wrong for him.</p></div></div>`;
};
const az=(a,b)=>a.n.localeCompare(b.n);

/* ---------- how much ---------- */
function portion(){
  const w=lb();if(!w)return null;
  const b=D(), a=age(), rer=70*Math.pow(w/2.2046,.75), f=a&&a.m<4?[3,3]:a&&a.m<12?[2,2]:b.shape==='big'?[1,1.2]:b.fixed==='no'?[1.6,1.8]:[1.4,1.6];
  const cal=rer*(f[0]+f[1])/2, meals=+b.meals||(a&&a.m<6?3:2), k=+b.kcal;
  return {cal:Math.round(cal/5)*5,treat:Math.round(cal*.1),meals,cups:k>=150&&k<=700?cal*.9/k/meals:0,lo:Math.round(rer*f[0]),hi:Math.round(rer*f[1])};
}
const frac=(n,w,ws)=>{const q=Math.round(n*2)/2, i=Math.floor(q);return (i||'')+(q%1?'½':'')+' '+(q<=1?w:ws)};
function mealSize(){const p=portion();if(!p||!p.cups)return null;const t=p.cups*16;
  return {meals:p.meals,text:t<12?frac(Math.max(.5,t),'tablespoon','tablespoons'):(Math.round(p.cups*4)/4+'').replace('.25','¼').replace('.5','½').replace('.75','¾').replace(/^0/,'')+(p.cups>1.12?' cups':' cup')}}
P.portions=()=>{const p=portion(), m=mealSize(), b=D();
  return band({h:'How much should he eat?',p:p?'':'Add his weight first.',back:'food',pic:'bowl'})+`<div class="page">
  <div id="sum">${sumUp(p,m)}</div>
  <h2>His weight</h2>${lb()?`<p><b>${+lb().toFixed(1)} lb</b>, ${ago(S.weights[S.weights.length-1].d)}. <a href="#weight">Change it</a></p>`:'<div class="stack"><a class="btn" href="#weight">Add his weight</a></div>'}
  <h2>From the food bag</h2>${field('dog.food','What is it called?','text','placeholder="The name on the bag"')}
  <label for="f-dog-kcal">Calories in one cup</label><div class="unit"><input id="f-dog-kcal" type="number" inputmode="numeric" min="150" max="700" data-k="dog.kcal" value="${esc(b.kcal||'')}" placeholder="380"><span>kcal per cup</span></div><p class="small" style="margin-top:8px">It’s in small print near the feeding chart. Most dry food is between 300 and 500.</p>
  <h3>Is he neutered?</h3>${seg('dog.fixed',[['yes','Yes'],['no','No'],['','Not sure']],b.fixed||'')}
  <h3>How do his ribs feel?</h3>${seg('dog.shape',[['thin','They stick out'],['','Easy to feel'],['big','Hard to find']],b.shape||'')}
  <h3>Meals a day</h3>${seg('dog.meals',[['','2'],['3','3'],['4','4']],b.meals||'')}
  <p>Keep fresh water out all day. A dog his size drinks about ${lb()?Math.round(lb())+' ounces':'an ounce for each pound he weighs'} a day.</p>
  <p class="src mid">Math from the ${out('https://www.merckvetmanual.com/management-and-nutrition/nutrition-small-animals/nutritional-requirements-of-small-animals','Merck Veterinary Manual')} and the ${out('https://www.aaha.org/link/5b8362407b574b699fa17834d8b03d58.aspx','American Animal Hospital Association')}.</p></div>`};
const sumUp=(p,m)=>!p?'':`<div class="meal"><div><b>${m?m.text:'–'}</b><span>${m?`each meal, ${p.meals} times a day`:'Add the calories from the bag'}</span></div><div><b>${p.cal}</b><span>calories a day, all in</span></div></div><p>That leaves up to ${p.treat} calories a day for treats.${D().fixed?'':' This assumes he’s neutered.'} ${D().shape==='thin'?'<b>He sounds thin. Call the vet before you change his food.</b>':D().shape==='big'?'This is a little less, to slim him down slowly.':''}</p><p class="small">It’s a starting point. Dogs his size can need up to 30% more or less. Weigh him in two weeks, then adjust.</p>`;
P.switch=()=>band({h:'Changing his food',p:'Mix the new in with the old, a little more each day.',back:'food',pic:'bowl'})+`<div class="page"><h2>One week</h2>${[['Days 1 and 2',25],['Days 3 and 4',50],['Days 5 and 6',75],['Day 7',100]].map(([d,n])=>`<h3>${d}</h3><div style="display:flex;height:34px;border-radius:17px;overflow:hidden;background:var(--wash2)"><div style="width:${n}%;background:var(--acc)"></div></div><p class="mid" style="margin-top:6px">${n===100?'All new':`${n}% new, ${100-n}% old`}</p>`).join('')}
  <p>If his stomach gets upset, go back a step and take longer.</p><p>Pick a food that says “complete and balanced” for his age.</p>${src('https://www.akc.org/expert-advice/nutrition/right-way-switch-dog-foods/')}</div>`;

/* ---------- vets ---------- */
const WD=['sun','mon','tue','wed','thu','fri','sat'];
const ny=()=>{const d=new Date(now().toLocaleString('en-US',{timeZone:'America/New_York'}));return isNaN(d)?now():d};
const mins=s=>{const m=/(\d+):(\d\d) ([AP])M/.exec(s);return m[1]%12*60+(m[3]==='P'?720:0)+ +m[2]};
const shortT=s=>s==='12:00 PM'?'noon':s.replace(':00','');
function holiday(d){
  const y=d.getFullYear(), m=d.getMonth(), k=d.getDate(), w=d.getDay(), n=Math.ceil(k/7);
  return m===0&&k===1?'New Year’s Day':m===6&&k===4?'July 4':m===11&&k===25?'Christmas':m===10&&w===4&&n===4?'Thanksgiving':m===4&&w===1&&k>24?'Memorial Day':m===8&&w===1&&n===1?'Labor Day':'';
}
function hoursOn(v,d){let h=v.h?v.h[WD[d.getDay()]]||'Closed':'';const n=Math.ceil(d.getDate()/7);if(/second saturday/i.test(h)&&n!==2||/2nd and 4th/i.test(h)&&n!==2&&n!==4)h='Closed';return (h.match(/\d+:\d\d [AP]M - \d+:\d\d [AP]M/)||['Closed'])[0]}
function openState(v){
  if(v.t==='er')return [true,'Open 24 hours'];if(!v.h)return [false,'Call for hours'];
  const d=ny(), t=iso(d), hol=holiday(d);
  if(v.until&&t<v.until)return [false,`Closed until ${say(v.until,{weekday:'long',month:'short',day:'numeric'})}`];
  if(hol)return [false,`${hol}. Probably closed, so call first.`];
  const h=hoursOn(v,d), m=d.getHours()*60+d.getMinutes();
  if(h!=='Closed'){const [a,b]=h.split(' - ');if(m<mins(a))return [false,`Opens at ${shortT(a)}`];if(m<mins(b))return [true,`Open until ${shortT(b)}`+(['12-24','12-31'].includes(t.slice(5))?', maybe earlier today':'')]}
  for(let i=1;i<8;i++){const e=new Date(d);e.setDate(d.getDate()+i);if(holiday(e)||v.until&&iso(e)<v.until)continue;const x=hoursOn(v,e);if(x!=='Closed')return [false,`Opens ${i===1?'tomorrow':say(iso(e),{weekday:'long'})} at ${shortT(x.split(' - ')[0])}`]}
  return [false,'Closed'];
}
const vetOf=()=>{const b=D();if(!b.vet)return null;if(b.vet==='own')return b.vetn?{id:'own',n:b.vetn,p:b.vetp||'',ad:b.veta||'',c:'',t:'gp',h:null}:null;return F.vets.find(v=>v.id===b.vet)||null};
const insOf=()=>{const i=D().ins;return i&&i!=='none'&&i!=='own'?F.ins.find(x=>x.id===i):i==='own'&&D().insn?{id:'own',n:D().insn,r:'any',s:'Most plans pay you back for any licensed vet. Call and ask, “Is there a list of vets I have to use?”',p:D().insp||'',c:'',u:''}:null};
const takes=v=>{const i=insOf();if(!i)return true;if(i.id==='banfield-owp')return /^banfield/.test(v.id);if(i.r==='own')return false;return true};
const erNear=()=>F.vets.filter(v=>v.t==='er').sort((a,b)=>a.mi-b.mi);
function vetCard(v,pick,lean){
  const [o,s]=openState(v), mine=D().vet===v.id, i=insOf();
  return `<section class="place"><h3>${esc(v.n)}</h3><p class="${o?'open':'shut'}">${esc(s)}</p>${v.ad?`<p class="mid">${esc(v.ad)}${v.c?', '+esc(v.c):''}${v.mi?`. ${miles(v.mi)}`:''}</p>`:''}${v.p?`<p class="num"><b>${esc(v.p)}</b></p>`:''}
  ${lean?'':`${v.new==='yes'&&v.t==='gp'?'<p>Taking new patients.</p>':''}${v.trup&&i&&/trupanion|state-farm|chewy/.test(i.id)?'<p class="open">Can bill Trupanion directly, so you pay less at the desk.</p>':v.ins?`<p class="mid">${esc(curl(v.ins))}</p>`:''}
  ${i&&i.r==='network'?'<p><b>Ask if they’re in the '+esc(i.n)+' network.</b></p>':''}`}
  <div class="two">${v.p?callBtn(v.p,'Call',lean?'red':'soft'):''}${v.ad?`<a class="btn soft" href="${esc(mapHref(v.n,v.ad,v.c,'NC',v.z))}" target="_blank" rel="noopener">${ic('pin')}<span>Directions</span></a>`:''}</div>
  ${pick?`<div class="stack" style="margin:10px 0 0"><button type="button" class="btn${mine?'':' line'}" data-a="myvet" data-v="${v.id}">${mine?'This is his vet':'Make this his vet'}</button></div>`:''}${v.w&&!lean?`<a class="link" href="${esc(v.w)}" target="_blank" rel="noopener">Website</a>`:''}</section>`;
}
P.vet=()=>{
  const v=vetOf(), i=insOf(), er=erNear()[0], g=S.appt.vet||{}, ok=okDay(g.d)&&g.d>=T(), ask=CARE.filter(c=>['med','shot'].includes(c.kind)&&S.unk[c.id]&&!last(c.id));
  return band({h:'Vet',p:v?`${esc(v.n)}. ${esc(openState(v)[1])}.`:'Let’s find him a good one.',pic:'firstaid'})+`<div class="page">
  ${v?`<section class="card"><h2>${esc(v.n)}</h2>${v.p?`<p class="num">${esc(v.p)}</p>`:''}<div class="two">${v.p?callBtn(v.p,'Call',''):''}${v.ad?`<a class="btn soft" href="${esc(mapHref(v.n,v.ad,v.c,'NC',v.z))}" target="_blank" rel="noopener">${ic('pin')}<span>Directions</span></a>`:''}</div><a class="link" href="#vets">Change his vet</a></section>`
     :`<section class="card"><h2>Who’s his vet?</h2><p>There are ${F.vets.filter(x=>x.t==='gp').length} near Apex, closest first.</p><div class="stack"><a class="btn" href="#vets">See the vets</a></div></section>`}
  <section class="card"><h2>${i?esc(i.n):D().ins==='none'?'No insurance':'What’s his insurance?'}</h2><p>${i?esc(curl(i.s)):D().ins==='none'?'He can see any vet. You pay at the visit.':'Most plans let him see any vet. Pick his to see the rule.'}</p>${i&&i.p?`<div class="stack">${callBtn(i.p,'Call '+i.n.split(' (')[0],'soft')}</div>`:''}<a class="link" href="#insurance">${i||D().ins==='none'?'Change or see details':'Pick his insurance'}</a></section>
  <section class="card warn"><h2>Open all night</h2><p><b>${esc(er.n)}</b><br>${esc(er.ad)}, ${esc(er.c)}. ${miles(er.mi)}.<br><span class="num">${esc(er.p)}</span></p><div class="two">${callBtn(er.p,'Call','red')}<a class="btn soft" href="${esc(mapHref(er.n,er.ad,er.c,'NC'))}" target="_blank" rel="noopener">${ic('pin')}<span>Directions</span></a></div><a class="link" href="#vets-er">More 24-hour hospitals</a></section>
  ${ask.length?`<h2>Ask the vet</h2>${ul(ask.map(c=>`When was his last ${esc({heartworm:'heartworm medicine',fleas:'flea and tick medicine',checkup:'checkup',rabies:'rabies shot',dhpp:'distemper and parvo shot',lepto:'lepto shot',bord:'kennel cough shot'}[c.id])}?`),'dot')}`:''}
  <h2>His health</h2><ul class="list">${row('#visit','firstaid','Next visit',ok?`${cap(ahead(g.d))}${g.at?' at '+clock(g.at):''}`:'Plan it, and what to ask')}${row('#papers','shield','Shots and papers','Rabies tag, microchip, certificates')}${row('#weight','scale','Weight',lb()?`${+lb().toFixed(1)} lb, ${ago(S.weights[S.weights.length-1].d)}`:'Not weighed yet')}${row('#notes','paper','Things you noticed',S.notes.length?many(S.notes.length,'note'):'Write it down for the vet')}${row('#help-hurt','firstaid','When to worry','Go now, or call today')}</ul></div>`;
};
P.vets=k=>{const i=insOf(), er=k==='er', all=F.vets.filter(v=>v.t===(er?'er':'gp')).sort((a,b)=>a.mi-b.mi), a=er?all:all.filter(takes), rest=all.filter(v=>!a.includes(v));
  return band({h:er?'Open 24 hours':'Vets near Apex',p:er?'Call while someone else drives.':i?esc(curl(i.s)):'Closest first. Miles are from downtown Apex.',back:'vet',pic:'firstaid'})+`<div class="page"><div class="chips" style="margin-top:20px"><a class="chip" data-a="swap" href="#vets" aria-current="${!er}">His regular vet</a><a class="chip" data-a="swap" href="#vets-er" aria-current="${er}">Emergencies</a></div>
  ${!er&&i&&i.r==='network'?`<p>Their list isn’t in this app. Before you book, ask the vet or call ${esc(i.n)}.</p>`:''}
  ${a.map(v=>vetCard(v,!er)).join('')}${rest.length?`<h2>${a.length?'Not on his plan':'Other vets'}</h2><p>He can still go to these. ${esc(i.n.split(' (')[0])} won’t help with the bill.</p>${rest.map(v=>vetCard(v,1)).join('')}`:''}
  ${er?'':`<h2>Is his vet missing?</h2><p>Add them here.</p>${field('dog.vetn','Name','text')}${field('dog.vetp','Phone','tel')}${field('dog.veta','Address','text')}<div class="stack"><button type="button" class="btn" data-a="myvet" data-v="own">Use this vet</button></div>`}
  <p class="small" style="margin-top:18px">Checked in December 2026. Call before you go, especially on a holiday.</p></div>`};
P.insurance=()=>{const c=D().ins||'', i=insOf();
  return band({h:'His insurance',p:i?esc(curl(i.s)):'Pick the company. If nobody knows, that’s fine for now.',back:'vet',pic:'paper'})+`<div class="page">
  <label for="insp">Company</label><select id="insp" data-c="ins"><option value="">We don’t know yet</option><option value="none"${c==='none'?' selected':''}>He doesn’t have any</option>${[...F.ins].sort(az).map(x=>`<option value="${x.id}"${c===x.id?' selected':''}>${esc(x.n)}</option>`).join('')}<option value="own"${c==='own'?' selected':''}>It’s not on this list</option></select>
  ${c==='own'?field('dog.insn','Name of the company','text')+field('dog.insp','Their phone number','tel'):''}
  ${i?`<section class="card"><h2>Which vets?</h2><p>${i.id==='banfield-owp'?'Only Banfield. There’s one in Apex.':i.r==='own'?esc(curl(i.s)):i.r==='network'?'Only vets on their list. Ask before you book.':`Any licensed vet. That means all ${F.vets.filter(v=>v.t==='gp').length} vets listed here, and the 24-hour hospitals.`}</p><div class="stack"><a class="btn" href="#vets">See the vets</a></div></section>
   ${i.c?`<h2>Getting paid back</h2><p>${esc(curl(i.c))}</p>`:''}${i.d?`<p>${esc(curl(i.d))}</p>`:''}${i.p?`<p class="num"><b>${esc(i.p)}</b></p><div class="stack">${callBtn(i.p,'Call them','soft')}</div>`:''}
   ${field('dog.policy','Policy number','text','autocomplete="off"')}<p class="small" style="margin-top:8px">It stays on this phone.</p>${i.u?src(i.u,i.n):''}`
  :c==='none'?'<p>Then he can see any vet, and you pay at the visit. Many offer payment plans.</p>'
  :`<h2>How to find out</h2>${ul(['Search your email for “pet insurance.”','Look for a monthly charge on your card.','Ask whoever signed him up.','His vet may have it in his file.'],'dot')}`}</div>`};
P.visit=()=>{const g=S.appt.vet||{}, ok=okDay(g.d)&&g.d>=T(), v=vetOf(), a=age();
  const e=ok&&{t:'Gizmo’s vet visit',n:'Bring his shot records, a fresh stool sample, and your notes from the Gizmo app.',w:v?[v.n,v.ad,v.c].filter(Boolean).join(', '):'',d:g.d,at:g.at||'10:00',len:45,warn:120};
  return band({h:'Next vet visit',p:ok?`${cap(ahead(g.d))}${g.at?' at '+clock(g.at):''}.`:'Once a year. Twice a year when he’s about 8.',back:'vet',pic:'firstaid'})+`<div class="page">${field('appt.vet.d','Day','date',`min="${T()}"`)}${field('appt.vet.at','Time','time')}${ok?calBtns('visit',e):''}${v&&v.p?`<div class="stack">${callBtn(v.p,'Call '+v.n,'soft')}</div>`:''}
  <h2>Bring</h2>${ul(['His shot records','A fresh stool sample in a bag','His medicine, or a picture of the label','His favorite treats'],'dot')}
  <h2>Ask</h2>${ul([...(D().bk==='date'?[]:['How old do you think he is?']),'Is his weight right?','Does he need a dental cleaning?','Is he due for his yearly heartworm test, or any shots?',...(D().chip?[]:['Is there a chip in him, and who is it registered to?']),...(a&&a.m>=96?['Which senior blood tests does he need?']:[]),...S.notes.slice(-4).map(n=>esc(n.t))],'dot')}
  <a class="link" href="#notes">Add something you noticed</a></div>`};
P.papers=()=>{const p=S.pics.filter(x=>x.k==='paper');
  return band({h:'Shots and papers',p:'Everything a vet, a groomer or a dog park will ask for.',back:'vet',pic:'shield'})+`<div class="page"><h2>Shots</h2><ul class="list">${CARE.filter(c=>c.kind==='shot').map(careRow).join('')}</ul>
  <h2>Microchip</h2><p>It’s how people find you if he gets lost. The vet can scan him and read you the number.</p>${field('dog.chip','Chip number','text','inputmode="numeric" autocomplete="off"')}${field('dog.chipco','Chip company','text','placeholder="HomeAgain, AKC Reunite"')}${field('dog.chipp','Their phone','tel')}<p class="small" style="margin-top:8px">Don’t know the company? Type the number into the ${out('https://www.petmicrochiplookup.org/','AAHA chip lookup')}.</p>
  <h2>Rabies tag</h2>${field('dog.tag','Tag number','text','autocomplete="off"')}
  <h2>Pictures of his papers</h2><div class="stack"><span class="btn file">${ic('cam')}<span>Add a certificate</span><input type="file" accept="image/*" aria-label="Add a picture of a paper" data-c="paper"></span></div>${p.length?`<div class="grid">${p.map(x=>`<a class="pic" href="#photo-${x.id}"><span data-pic="${x.id}"></span>${esc(x.t||'Paper')}<em>${nice(x.d)}</em></a>`).join('')}</div>`:''}</div>`};

/* ---------- weight ---------- */
function chart(){
  const w=S.weights.slice(-12);if(w.length<2)return '';
  const v=w.map(x=>x.lb), lo=Math.min(...v)-.3, hi=Math.max(...v)+.3, t0=+day(w[0].d), t1=+day(w[w.length-1].d)||1, W=Math.min(520,innerWidth-40), H=190, x=d=>20+(W-40)*((+day(d)-t0)/Math.max(1,t1-t0)), y=n=>28+(H-66)*(1-(n-lo)/(hi-lo)), L=w[w.length-1];
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="His weight, from ${v[0]} to ${L.lb} pounds"><polyline points="${w.map(p=>x(p.d).toFixed(1)+','+y(p.lb).toFixed(1)).join(' ')}" fill="none" stroke="var(--acc)" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/>${w.map(p=>`<circle cx="${x(p.d).toFixed(1)}" cy="${y(p.lb).toFixed(1)}" r="7" fill="var(--acc)"/>`).join('')}<text x="6" y="${H-8}">${nice(w[0].d)}</text><text x="${W-6}" y="${H-8}" text-anchor="end">${nice(L.d)}</text><text x="${x(w[0].d)}" y="${y(v[0])-15}" text-anchor="start">${v[0]}</text><text x="${x(L.d)}" y="${y(L.lb)-15}" text-anchor="end" style="fill:var(--ink)">${L.lb}</text></svg>`;
}
P.weight=()=>{const n=S.weights.length, L=S.weights[n-1], M=S.weights[n-2], d=M?L.lb-M.lb:0, pct=M?Math.abs(d)/M.lb*100:0;
  return band({h:n?`${+L.lb.toFixed(1)} lb`:'How much does he weigh?',p:n?`Weighed ${ago(L.d)}.${M&&Math.abs(d)>=.05?` ${d>0?'Up':'Down'} ${Math.abs(d).toFixed(1)} lb since ${nice(M.d)}.`:''}`:'Hold him and step on the scale. Then weigh just you. The difference is him.',back:'care',pic:'scale'})+`<div class="page">${chart()}
  ${pct>=10?`<section class="card warn"><h2>That’s a big change</h2><p>He’s ${d>0?'gained':'lost'} ${Math.round(pct)}% since last time. Weigh him again, and call the vet if it’s right.</p></section>`:''}
  <label for="lb">His weight today</label><div class="unit"><input id="lb" type="number" inputmode="decimal" step="0.1" min="1" max="40"><span>pounds</span></div><div class="stack"><button type="button" class="btn" data-a="weigh">Save it</button></div>
  <p>A Maltese is usually under 7 pounds. His vet knows what’s right for him.</p>
  <h2>Check his shape</h2>${ul(['<b>Ribs.</b> Run flat fingers along his side. You should feel them under a thin layer, not see them.','<b>From above.</b> He should have a waist.','<b>From the side.</b> His tummy should tuck up.'],'dot')}<p>Use your hands. All that fur hides the truth.</p>${src(VCA+'body-condition-scores')}
  ${n?`<h2>Every weigh-in</h2><ul class="list">${S.weights.map((w,i)=>[w,i]).reverse().slice(0,20).map(([w,i])=>`<li class="row" style="min-height:58px"><span class="in"><b>${+w.lb.toFixed(1)} lb</b><span class="mid">${nice(w.d)}</span></span><button type="button" class="link" data-a="delw" data-v="${i}" aria-label="Remove ${w.lb} pounds, ${nice(w.d)}">Remove</button></li>`).join('')}</ul>`:''}</div>`};

/* ---------- notes ---------- */
P.notes=()=>band({h:'Things you noticed',p:'A limp, a cough, a skipped meal. The vet will want to know when it started.',back:'vet',pic:'paper'})+`<div class="page"><label for="note">What did you see?</label><textarea id="note" data-draft placeholder="He shook his head a lot after dinner.">${esc(S.ask.draft||'')}</textarea><div class="stack"><button type="button" class="btn" data-a="note">Save it</button></div>
  ${S.notes.length?`<ul class="list">${S.notes.map((n,i)=>[n,i]).reverse().map(([n,i])=>`<li class="place"><p class="mid" style="margin:0">${cap(ago(n.d))}, ${nice(n.d)}</p><p style="font-size:18px;overflow-wrap:anywhere">${esc(n.t)}</p><button type="button" class="link" data-a="delnote" data-v="${i}">Remove</button></li>`).join('')}</ul>`:''}
  <ul class="list" style="margin-top:20px">${row('#help-hurt','firstaid','When to worry','Go now, or call today')}</ul></div>`;

/* ---------- help ---------- */
const person=(n,p,s,red)=>`<section class="place"><h3>${esc(n)}</h3><p class="mid">${esc(s)}</p><p class="num"><b>${esc(p)}</b></p><div class="stack" style="margin:10px 0 0">${callBtn(p,'Call',red?'red':'soft')}</div></section>`;
function choc(){const w=lb()||6, k=w/6, f=n=>{const x=n*k;return x<.1?x.toFixed(2):x.toFixed(1)};return `<p>Chocolate: for a ${+w.toFixed(1)} lb dog, about ${f(.35)} ounce of dark chocolate, ${f(.12)} ounce of baking chocolate or ${f(.85)} ounce of milk chocolate can make him sick. Call for any amount.</p>`}
P.help=k=>{
  const er=erNear(), v=vetOf(), b=D(), vo=v&&v.p&&openState(v)[0], back=x=>({...x,back:'help',cls:'red'});
  if(k==='ate')return band(back({h:'He ate something',p:'Call now. Don’t wait for him to look sick.'}))+`<div class="page">${ol(['Take it away from him, and keep the package.','Don’t make him throw up unless a vet tells you to.',`Call poison control or a vet. Say he’s a Maltese${lb()?` and weighs <b>${+lb().toFixed(1)} lb</b>`:', and about how much he weighs'}. Tell them what it was, how much and when.`,'Bring the package with you.'])}
    ${POISON.map(([n,p,s])=>person(n,p,s,1)).join('')}<h2>Nearest 24-hour hospitals</h2>${er.slice(0,3).map(x=>vetCard(x,0,1)).join('')}<h2>Is it dangerous?</h2><div class="stack"><a class="btn soft" href="#food">${ic('find')}<span>Look it up</span></a></div>${choc()}${src('https://www.merckvetmanual.com/toxicology/food-hazards/chocolate-toxicosis-in-animals','the Merck Veterinary Manual, for chocolate')}</div>`;
  if(k==='hurt')return band(back({h:'He’s hurt or sick',p:'If you’re not sure, call. They talk to worried people all day.'}))+`<div class="page"><div class="stack" style="margin-top:20px">${vo?callBtn(v.p,'Call '+v.n,''):''}${callBtn(er[0].p,'Call '+er[0].n.replace(' Advanced Veterinary Hospital',''),'red')}</div><p class="mid">${esc(er[0].n)}, ${esc(er[0].ad)}, ${esc(er[0].c)}. Open 24 hours. <span class="num">${esc(er[0].p)}</span></p>
    <section class="card warn"><h2>Go now</h2>${ul(GONOW.map(esc),'dot')}</section><section class="card"><h2>Call today</h2>${ul(CALLTODAY.map(esc),'dot')}</section>
    <h2>What to do first</h2>${AID.map(a=>`<details><summary>${esc(a.n)}</summary><div>${ol(a.do.map(esc))}${a.dont.length?`<h3>Don’t</h3>${ul(a.dont.map(esc),'no')}`:''}${a.tip?`<p style="margin-top:10px">${esc(a.tip)}</p>`:''}</div></details>`).join('')}
    <p style="margin-top:18px">Don’t give him people’s medicine. Keep your face away from his mouth. Even a sweet dog can bite when he hurts.</p>${src(AIDSRC,'the American Veterinary Medical Association')}<div class="stack"><a class="btn soft" href="#vets-er">All 24-hour hospitals</a></div></div>`;
  if(k==='out')return band(back({h:'He got out',p:'Go now. Most of this can wait until you’ve looked nearby.'}))+`<div class="page">${ol(LOST.map(esc))}
    ${CALLS.map(([n,p,s])=>person(n,p,s,1)).join('')}${person('AKC Reunite','(800) 252-7894','Open 24 hours, if his chip is with them')}${b.chipp&&b.chipco?person(b.chipco,b.chipp,'Chip '+(b.chip||'')):''}
    ${b.chip?`<p>His microchip number is <b>${esc(b.chip)}</b>${b.chipco?` with ${esc(b.chipco)}`:''}.</p>`:''}
    <h2>Make a sign</h2>${field('dog.phone','Your phone number','tel','autocomplete="tel"')}<div class="stack"><button type="button" class="btn" data-a="poster">Make the sign</button></div><div id="poster"></div>
    <h2>So it doesn’t happen again</h2><ul class="list">${row('#care-gate','gate','Gate check','Every day')}${row('#trick-wait','bone','Wait at the door','Teach him to stop at an open gate')}${row('#trick-come','bone','Come','The one that brings him back')}</ul>${src('https://www.akc.org/expert-advice/health/dog-lost-48-hours/')}</div>`;
  return band({h:'What happened?',p:'Take a breath. Then tap one.',back:'today',cls:'red',more:`<div class="stack sos">${[['ate','bowl','He ate something'],['hurt','firstaid','He’s hurt or sick'],['out','gate','He got out']].map(([k,p,n])=>`<a href="#help-${k}">${prop(p)}<span>${n}</span>${ic('go')}</a>`).join('')}</div>`})+`<div class="page"><h2>Open right now</h2>${v&&vo?vetCard(v,0,1):''}${vetCard(er[0],0,1)}${POISON.slice(0,1).map(([n,p,s])=>person(n,p,s)).join('')}</div>`;
};

/* a sign with his face on it, drawn on the phone */
async function poster(){
  const c=document.createElement('canvas'), g=c.getContext('2d'), W=c.width=1080, H=c.height=1440, load=u=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=u});
  try{await Promise.all([document.fonts.load('800 100px "Baloo Chettan 2"'),document.fonts.load('800 40px "Atkinson Hyperlegible Next"')])}catch{}
  g.fillStyle='#ffd43b';g.fillRect(0,0,W,H);g.fillStyle='#1b1512';g.textAlign='center';g.font='800 236px "Baloo Chettan 2",sans-serif';g.fillText('LOST DOG',W/2,232,W-90);
  const mine=[...S.pics].filter(p=>p.k!=='paper').pop(), u=mine&&await picURL(mine.id);
  try{
    if(u){const i=await load(u), s=Math.min(i.naturalWidth,i.naturalHeight);g.drawImage(i,(i.naturalWidth-s)/2,(i.naturalHeight-s)/2,s,s,W/2-340,275,680,680)}
    else{const a=await Promise.all(['tail','body_none','head_bare'].map(n=>load(`img/${n}.webp`)));a.forEach(i=>g.drawImage(i,W/2-225,255,450,708))}
  }catch{}
  g.font='800 92px "Baloo Chettan 2",sans-serif';g.fillText('Gizmo. Small white Maltese.',W/2,1062,W-90);
  g.fillStyle='#c62c1b';g.fillRect(0,1108,W,96);g.fillStyle='#fff';g.font='800 64px "Atkinson Hyperlegible Next",sans-serif';g.fillText('Please don’t chase him. Call:',W/2,1180,W-90);
  g.fillStyle='#1b1512';g.font='800 150px "Baloo Chettan 2",sans-serif';g.fillText(D().phone||'(     )     -      ',W/2,1364,W-90);
  const e=$('#poster');if(!e)return;const url=c.toDataURL('image/jpeg',.9);
  e.innerHTML=`<img class="photo" src="${url}" alt="Lost dog sign for Gizmo"><p class="small">${u?'':'Add a real picture of him in Photos and it will go on the sign. '}Press and hold the picture to save it.</p>${LIVE?`<div class="stack"><button type="button" class="btn" data-a="sendposter">${ic('share')}<span>Send it</span></button></div>`:''}`;
  e.scrollIntoView({block:'nearest'});
}
async function sendPoster(){
  const i=$('#poster img');if(!i)return;const b=await (await fetch(i.src)).blob(), f=new File([b],'lost-gizmo.jpg',{type:'image/jpeg'});
  if(navigator.canShare&&navigator.canShare({files:[f]})){try{await navigator.share({files:[f]})}catch{}}else{const a=document.createElement('a');a.href=i.src;a.download='lost-gizmo.jpg';a.click()}
}
