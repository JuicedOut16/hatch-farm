/* Break games: short rounds that open only while a real study break is running, and close the moment it ends.
   They give no seeds, eggs or animals, only a best score, so studying stays the way to earn things. */
const GAMES=[
{id:'bub',n:'Bubble pop',min:1,d:'Pop bubbles for one minute. Gold ones count three.',pic:'duck',unit:'popped'},
{id:'hide',n:'Hide and seek',min:6,d:'Watch for a peek, then tap. A wrong guess adds three seconds.',pic:'fox',unit:'seconds',low:true},
{id:'vet',n:'Vet checkup',min:16,d:'Three patients. Run three checks, then choose the treatment.',pic:'corg',unit:'of 3 right first time'}];
{
const CHECKS={temp:'Temperature',heart:'Heart and lungs',ears:'Ears',teeth:'Teeth and gums',paws:'Paws and legs',belly:'Belly',skin:'Skin and coat'};
const OK={temp:'Normal.',heart:'Steady heartbeat, clear lungs.',ears:'Clean and pink.',teeth:'White teeth, healthy pink gums.',paws:'No cuts and no swelling.',belly:'Soft and comfortable.',skin:'Clean and shiny.'};
/* s = what the owner says, f = what the checks find, r = right treatment, why = what gave it away */
const CASES=[
{s:'is limping since a walk in the woods.',f:{paws:'A small splinter between two toes.'},r:'Remove the splinter and clean the paw',why:'There was a splinter between the toes.'},
{s:'keeps shaking its head and scratching one ear.',f:{ears:'Red, waxy and a bit smelly.'},r:'Clean the ear and give ear drops',why:'A red, waxy, smelly ear points to an ear infection.'},
{s:'drops food and chews on one side.',f:{teeth:'Heavy tartar and sore, red gums.'},r:'Clean the teeth',why:'Tartar and red gums make chewing hurt.'},
{s:'is itching all day long.',f:{skin:'Tiny black specks and a few fast little bugs.'},r:'Give flea treatment',why:'Black specks and little bugs in the coat mean fleas.'},
{s:'got into the treat jar and won’t eat dinner.',f:{belly:'Full and gurgly, but not painful.'},r:'Offer water and small, bland meals',why:'A gurgly belly after too many treats needs gentle food.'},
{s:'is panting hard after playing in the hot sun.',f:{temp:'Much higher than normal.',teeth:'Bright red gums.'},r:'Move to shade and cool down with cool water',why:'Panting, a high temperature and bright red gums mean overheating.'},
{s:'clicks on the floor and walks oddly.',f:{paws:'No cuts, but the nails are very long.'},r:'Trim the nails',why:'The nails were long enough to push on the toes.'},
{s:'is limping after a big jump.',f:{paws:'One leg is a little swollen. No cuts and nothing stuck.'},r:'Rest the leg and wrap it softly',why:'Swelling with no cut after a jump points to a sprain.'},
{s:'is sneezing and sleepy.',f:{temp:'A little higher than normal.',heart:'Clear lungs, stuffy nose.'},r:'Rest, fluids and a recheck in a few days',why:'A stuffy nose, a mild fever and clear lungs fit a cold.'},
{s:'is here for a yearly checkup. No worries at home.',f:{},r:'Nothing is wrong, so give a treat',why:'Every check was normal.'}];
/* patients with ears, teeth and paws, so every check makes sense */
const PAWS=new Set('bunny fox coon womb shiba bcat redp koala quok ocat otter tiger lion panda hams gpig mous squi chip corg kitt beag gold pug dach cali siam ferr beav skun pbea fenn afox chin sleo chee'.split(' '));
const REST=['Stand up and stretch your arms over your head.','Look at something far away for 20 seconds.','Go get a drink of water.','Roll your shoulders back five times.','Take five slow breaths.'];
const R=n=>Math.floor(Math.random()*n),mix=a=>{a=[...a];for(let i=a.length;i-->1;){const j=R(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
/* X: brk() the running break or null, left() its ms, mine() ids of her animals, best, keep, tone, clock */
window.makePlay=X=>{
 const E=document.createElement('div');E.id='play';E.hidden=true;E.setAttribute('role','dialog');E.setAttribute('aria-label','Break games');document.body.append(E);
 let turn=0,raf=0,tip=R(REST.length),from=null;const best=()=>X.pref.best??={},esc=X.esc,name=id=>HF.SP[id].n,pic=id=>W.petPic(id);
 const stop=()=>{turn++;cancelAnimationFrame(raf)};
 const head=(t,back)=>`<div class="ptop"><button data-p="${back?'menu':'shut'}">${back?'All games':'Close'}</button><b class="soft">Break <span class="pt">${X.clock(Math.max(0,X.left()))}</span></b></div><h2>${t}</h2>`;
 const bestOf=g=>best()[g.id]!=null?`Best: ${best()[g.id]} ${g.unit}`:'';
 const menu=()=>{stop();const len=X.brk().len;E.className='';
  E.innerHTML=head('Break games')+`<div class="pg">${GAMES.map(g=>{const on=len>=g.min;return`<button class="card" data-g="${g.id}"${on?'':' disabled'}><img src="${pic(g.pic)}" alt=""><b>${g.n}</b><span>${on?g.d:`Opens on breaks of ${g.min} minutes or more.`}</span>${on&&bestOf(g)?`<span class="soft">${bestOf(g)}</span>`:''}</button>`}).join('')}</div>`};
 const end=(g,n,line)=>{stop();const b=best(),old=b[g.id],rec=old==null||(g.low?n<old:n>old);if(rec){b[g.id]=n;X.keep()}[523,659,784].forEach((f,i)=>X.tone(f,i*.12,.5));E.className='';
  E.innerHTML=head(rec&&old!=null?'New best!':'Nice one!',true)+`<div class="pend"><p class="big">${n}</p><p>${line}</p>${rec?'':`<p class="soft">${bestOf(g)}</p>`}<p class="rest"><b>Rest your body too</b><br>${REST[tip++%REST.length]}</p><div class="row"><button class="go" data-g="${g.id}">Play again</button><button data-p="menu">All games</button></div></div>`};
 const RUN={
 bub(g){const me=turn;let n=0,t=60,next=0,last=performance.now();const l=[];E.className='sky';
  E.innerHTML=head(g.n,true)+`<p class="pinfo"><b><span id="pn">0</span> popped</b><b><span id="ps">60</span> s left</b></p><div id="pbox"><img class="duck" src="${pic(g.pic)}" alt=""></div>`;const box=E.querySelector('#pbox');
  box.onpointerdown=e=>{const b=e.target.closest('.bub');if(!b||b.done)return;e.preventDefault();pop(b)};box.onclick=e=>{const b=e.target.closest('.bub');if(b&&!b.done)pop(b)};
  const pop=b=>{b.done=1;n+=b.gold?3:1;E.querySelector('#pn').textContent=n;b.classList.add('pop');X.tone(b.gold?880:420+R(5)*70,0,.18,.1);setTimeout(()=>b.remove(),180)};
  const f=now=>{if(me!=turn)return;raf=requestAnimationFrame(f);const dt=Math.min(.05,(now-last)/1000);last=now;if(document.hidden)return;t-=dt;if(t<=0)return end(g,n,'bubbles popped');E.querySelector('#ps').textContent=Math.ceil(t);
   const H=box.clientHeight,w=box.clientWidth;next-=dt;if(next<=0&&l.length<16){next=.42+Math.random()*.4;const b=document.createElement('button'),s=62+R(46);b.gold=R(9)==0;b.className='bub'+(b.gold?' gold':'');b.setAttribute('aria-label',b.gold?'Gold bubble':'Bubble');b.style.width=b.style.height=s+'px';b.x=R(Math.max(1,w-s));b.y=H;b.v=(b.gold?120:60)+R(55);b.k=R(9);box.append(b);l.push(b)}
   for(let i=l.length;i-->0;){const b=l[i];b.y-=b.v*dt;if(b.done||b.y<-120){if(!b.done)b.remove();l.splice(i,1);continue}b.style.transform=`translate(${b.x+Math.sin(now/700+b.k)*10}px,${b.y}px)`}};raf=requestAnimationFrame(f)},
 hide(g){const me=turn,own=mix(X.mine()),ids=[...new Set([...own,...mix(['chick','bunny','pig','lamb','fox','hog'])])].slice(0,5),props=['bush','hay','barn'],spots=mix([...Array(12).keys()]),at={};ids.forEach((id,i)=>at[spots[i]]=id);
  let left=5,t=0,last=performance.now(),hint=.8,prev=null;E.className='farm';
  E.innerHTML=head(g.n,true)+`<p class="pinfo"><b><span id="pn">5</span> still hiding</b><b><span id="ps">0</span> s</b></p><div id="pbox" class="hs">${[...Array(12).keys()].map(i=>{const k=props[R(3)];return`<button class="spot" data-i="${i}" aria-label="Look behind the ${HF.GD[k].n.toLowerCase()}">${at[i]?`<img class="who" src="${pic(at[i])}" alt="">`:''}<img class="prop" src="${W.itemPic(HF.GD[k])}" alt=""></button>`}).join('')}</div>`;
  E.querySelector('#pbox').onclick=e=>{const b=e.target.closest('.spot');if(!b||b.found)return;const id=at[b.dataset.i];if(!id){b.classList.remove('no');void b.offsetWidth;b.classList.add('no');t+=3;X.tone(190,0,.12,.08);return}
   b.found=1;b.classList.add('found');b.setAttribute('aria-label','Found '+name(id));E.querySelector('#pn').textContent=--left;[523,784].forEach((f,i)=>X.tone(f,i*.09,.25));if(!left){const s=Math.max(1,Math.round(t));setTimeout(()=>me==turn&&end(g,s,'seconds to find all five'),900)}};
  const f=now=>{if(me!=turn)return;raf=requestAnimationFrame(f);const dt=Math.min(.1,(now-last)/1000);last=now;if(document.hidden||!left)return;t+=dt;E.querySelector('#ps').textContent=Math.floor(t);
   if((hint-=dt)<0){hint=1.3+Math.random();const c=[...E.querySelectorAll('.spot')].filter(b=>!b.found&&at[b.dataset.i]),p2=c.filter(b=>b!=prev),b=p2[R(p2.length)]||c[0];if(b){prev=b;b.classList.remove('peek');void b.offsetWidth;b.classList.add('peek')}}};raf=requestAnimationFrame(f)},
 vet(g){const own=mix(X.mine().filter(i=>PAWS.has(i))),who=[...new Set([...own,...mix(['corg','kitt','bunny','beag'])])].slice(0,3),cs=mix(CASES).slice(0,3);let k=0,score=0;E.className='';
  const one=()=>{const c=cs[k],id=who[k],seen={};let miss=0,note='',won=false;const picks=mix([c.r,...mix(CASES.filter(x=>x.r!=c.r)).slice(0,3).map(x=>x.r)]);
   const show=()=>{const used=Object.keys(seen).length,top=E.scrollTop;E.innerHTML=head(`Patient ${k+1} of 3`,true)+`<div class="vet"><div class="pat"><img src="${pic(id)}" alt=""><p><b>${esc(name(id))}</b> ${c.s}</p></div>
<div class="set"><b>${won?'What you found':used<3?`Choose a check (${3-used} left)`:'You’ve used all three checks'}</b><div class="pick">${Object.entries(CHECKS).map(([v,n])=>`<button data-c="${v}" aria-pressed="${v in seen}"${won||used>=3||v in seen?' disabled':''}>${n}</button>`).join('')}</div>${used?`<ul>${Object.keys(seen).map(v=>`<li><b>${CHECKS[v]}:</b> ${c.f[v]||OK[v]}</li>`).join('')}</ul>`:''}</div>
${won?`<p class="rest" role="status"><b>All better!</b><br>${c.why}</p><div class="row"><button class="go" data-n="1">${k<2?'Next patient':'Finish'}</button></div>`:`<div class="set"><b>Choose the treatment</b>${used?`<div class="treat">${picks.map((x,i)=>`<button data-t="${i}">${x}</button>`).join('')}</div>`:'<p class="soft">Run at least one check first.</p>'}${note?`<p role="status"><b>${note}</b></p>`:''}</div>`}</div>`;E.scrollTop=top;
    E.querySelector('.vet').onclick=e=>{const b=e.target.closest('button');if(!b||b.disabled)return;const d=b.dataset;if(d.c){seen[d.c]=1;note='';X.tone(520,0,.12,.08);show();E.querySelector('button[data-c]:not(:disabled),button[data-t]')?.focus({preventScroll:true})}
     else if(d.t){if(picks[d.t]==c.r){won=true;if(!miss)score++;[523,659,784].forEach((f,i)=>X.tone(f,i*.1,.3));show();const n=E.querySelector('[data-n]');n.focus({preventScroll:true});n.scrollIntoView({block:'nearest'})}else{miss++;note='That doesn’t match what the checks show. Try another.';X.tone(190,0,.2,.08);show()}}
     else if(d.n){k++;k<3?(E.scrollTop=0,one()):end(g,score,'of 3 right on the first try')}}};show()};one()}};
 E.addEventListener('click',e=>{const b=e.target.closest('[data-p],[data-g]');if(!b||b.disabled)return;if(!X.brk())return P.shut();if(b.dataset.p=='shut')return P.shut();if(b.dataset.p)menu();else{const g=GAMES.find(g=>g.id==b.dataset.g);stop();E.scrollTop=0;RUN[g.id](g)}E.querySelector('button:not(:disabled)')?.focus({preventScroll:true})});
 addEventListener('keydown',e=>{if(e.key=='Escape'&&!E.hidden)P.shut()});
 const P={open(){if(!X.brk())return;from=document.activeElement;E.hidden=false;W.still=true;menu();E.querySelector('button')?.focus()},
  shut(){if(E.hidden)return;stop();E.hidden=true;E.innerHTML='';W.still=false;from?.focus?.()},
  /* called every tick: the clock on top, and out the moment the break is over */
  tick(){if(E.hidden)return;if(!X.brk())return P.shut();const t=E.querySelector('.pt');if(t)t.textContent=X.clock(Math.max(0,X.left()))}};
 return P}
}
