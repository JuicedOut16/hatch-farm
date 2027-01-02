/* Saving, timer, breaks, alerts and the panels. */
const RAR=['Common','Uncommon','Rare','Epic','Legendary'];
const GLOW=['#b9d68a','#5fe0c6','#8dbcff','#ff9be0','#ffd257'];
/* chance of each rarity (percent) by minutes studied */
const EGGS=[
{min:0,name:'Pebble egg',c:'#e9dcc3',m:'#b79a72',k:'dot',o:[90,10,0,0,0]},
{min:15,name:'Speckled egg',c:'#a9dccb',m:'#3f8f7c',k:'dot',o:[70,25,5,0,0]},
{min:25,name:'Meadow egg',c:'#ffe27a',m:'#ef8f3a',k:'wave',o:[45,38,14,3,0]},
{min:45,name:'Berry egg',c:'#ff9d9a',m:'#c93551',k:'zig',o:[20,40,30,9,1]},
{min:60,name:'Frost egg',c:'#a8d4ff',m:'#3d72cf',k:'zig',o:[5,30,40,20,5]},
{min:90,name:'Royal egg',c:'#b67de0',m:'#ffd257',k:'star',o:[0,10,40,37,13]},
{min:120,name:'Cosmic egg',c:'#27306f',m:'#ffe58a',k:'star',o:[0,0,25,45,30]}];
{
const $=s=>document.querySelector(s),{A,SP,G,GD,F,ROOMS}=HF;
const FD=Object.fromEntries(F.map(f=>[f.id,f])),RD=Object.fromEntries(ROOMS.map(r=>[r.id,r]));
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const eggK=m=>EGGS.findLastIndex(e=>m>=e.min),eggFor=m=>EGGS[eggK(m)];

/* ---------- saving: this device first, then the account copy ---------- */
const KEY='hatchfarm1';let S={docs:{},dirty:{}},pref={min:25,sub:'',brk:5,sound:'mix',voice:true},ready=false,col=null,busy=false;
try{S=Object.assign(S,JSON.parse(localStorage.getItem(KEY)||'{}'));pref=Object.assign(pref,JSON.parse(localStorage.getItem(KEY+'p')||'{}'))}catch{}
const UIS={pink:'#e0447f',red:'#cf2f2b',blue:'#2f6fd6',green:'#2f8a4c',black:'#17171a'},paintUI=()=>{const e=document.documentElement;UIS[pref.ui]&&pref.ui!='pink'?e.dataset.ui=pref.ui:delete e.dataset.ui};paintUI();
/* A browser can hand back empty storage for a moment after a reload. So: never save "nothing" over a real save,
   and keep a second copy in IndexedDB that is used whenever the first one comes up empty. */
let blank=!Object.keys(S.docs).length&&!Object.keys(S.dirty).length,settled=!blank,noP=false;try{noP=!localStorage.getItem(KEY+'p')}catch{}
const adopt=(s,p)=>{try{s=JSON.parse(s||'null');if(!s?.docs||!Object.keys(s.docs).length)return false;S.docs={...s.docs,...S.docs};S.dirty={...s.dirty,...S.dirty};if(p)pref=Object.assign(pref,JSON.parse(p));blank=false;return true}catch{return false}};
const spare=(()=>{let d;const open=()=>d??=new Promise((y,n)=>{const q=indexedDB.open('hatchfarm-save',1);q.onupgradeneeded=()=>q.result.createObjectStore('s');q.onsuccess=()=>y(q.result);q.onerror=()=>n(q.error)});
 return{put:v=>open().then(b=>new Promise(y=>{const t=b.transaction('s','readwrite');t.objectStore('s').put(v,'save');t.oncomplete=()=>y(true);t.onerror=t.onabort=()=>y(false)})).catch(()=>false),get:(ms=2500)=>Promise.race([open().then(b=>new Promise(y=>{const q=b.transaction('s').objectStore('s').get('save');q.onsuccess=()=>y(q.result);q.onerror=()=>y()})).catch(()=>{}),new Promise(y=>setTimeout(y,ms))])}})();
/* The first copy's storage is small (a few MB). When a farm with many lectures outgrows it, the IndexedDB copy, which has far more
   room, becomes the real save: the small one is only removed once that is safely written, and a flag says to wait for it at the start. */
let big=false,full=false;try{big=!!localStorage.getItem(KEY+'x')}catch{}
const warnFull=()=>{if(!full){full=true;say('This device is out of space, so new changes aren’t saving. Back up your farm, then delete lectures you don’t need.')}};
const roomy={t:0,save(){clearTimeout(roomy.t);roomy.t=0;const v={s:JSON.stringify(S),p:JSON.stringify(pref)};return spare.put(v).then(ok=>{if(!ok)return warnFull();full=false;try{if(v.s.length<1.5e6){localStorage.setItem(KEY,v.s);localStorage.removeItem(KEY+'x');big=false}else if(!big||localStorage.getItem(KEY)){localStorage.removeItem(KEY);localStorage.setItem(KEY+'x','1');big=true}}catch{}})},soon(){roomy.t||=setTimeout(roomy.save,250)}};
for(const e of['pagehide','visibilitychange'])addEventListener(e,()=>{if(roomy.t&&(e=='pagehide'||document.hidden))roomy.save()});
const keep=()=>{if(!settled)return;let a,b;try{if(blank&&!big)adopt(localStorage.getItem(KEY),localStorage.getItem(KEY+'p'));b=JSON.stringify(pref);if(blank&&!Object.keys(S.docs).length&&!Object.keys(S.dirty).length){if(!big)spare.put({p:b});return void localStorage.setItem(KEY+'p',b)}blank=false;
  if(big){roomy.soon();return void localStorage.setItem(KEY+'p',b)}
  a=JSON.stringify(S);spare.put({s:a,p:b});localStorage.setItem(KEY,a);localStorage.setItem(KEY+'p',b)}catch{if(a)roomy.save()}};
/* settings come back too, even before there is a first animal. Nothing is written until this has looked */
const restore=async()=>{if(settled)return;const v=await spare.get(big?25000:2500);if(big&&!v?.s){say('Your farm didn’t load. Close the app fully and open it again.');return}try{let a=null,b=null;try{a=localStorage.getItem(KEY);b=localStorage.getItem(KEY+'p')}catch{}
 if(!adopt(a,b)&&!adopt(v?.s,v?.p)&&noP&&(b||v?.p))pref=Object.assign(pref,JSON.parse(b||v.p))}catch{}settled=true;keep();paintUI()};
const put=(id,o)=>{if(o)S.docs[id]=o;else delete S.docs[id];S.dirty[id]=Date.now()+Math.random();keep();flush()};
async function flush(){
 if(!col||!ready||busy)return;busy=true;
 try{for(let id;id=Object.keys(S.dirty)[0];){const v=S.dirty[id],d=S.docs[id];
  if(d)await col.doc(id).set(d);else await col.doc(id).delete();
  if(S.dirty[id]===v)delete S.dirty[id];keep()}}
 catch{setTimeout(flush,15000)}
 busy=false}
const go=()=>{if(!ready){ready=true;flush();draw();hello()}};
/* the very first time: make a character before anything else (never over a timer, a break or an egg) */
const hello=()=>{if(!settled||S.docs.me||pref.made||T()||S.docs.brk||pets().some(a=>!a.done)||!/^(#study)?$/.test(location.hash))return;look.first=1;location.hash='me'};
async function connect(){
 await restore();
 if(!window.claude?.use)return go();
 const t=setTimeout(go,10000);
 try{const db=await claude.use('db'),u=await claude.use('user'),id=u&&await u.id();
  if(!db||!id){clearTimeout(t);return go()}
  col=db.collection('data/users/'+id);
  col.onSnapshot(q=>{if(q.metadata?.fromCache)return;
   const n={};q.docs.forEach(d=>n[d.id]=d.data());
   for(const k in S.dirty){if(S.docs[k])n[k]=S.docs[k];else delete n[k]}
   S.docs=n;keep();clearTimeout(t);if(ready){flush();draw()}else go()},()=>{clearTimeout(t);go()});
 }catch{clearTimeout(t);go()}}
const list=t=>Object.entries(S.docs).filter(([,d])=>d.t==t).map(([id,d])=>({id,...d})).sort((a,b)=>a.at-b.at);
const pets=()=>list('a'),live=()=>pets().filter(a=>a.done&&SP[a.sp]),items=()=>list('i').filter(i=>GD[i.k]);
/* one-off room purchases: ids r-<room> and f-<furniture> */
const has=k=>k=='r-cabin'||!!S.docs[k],price=k=>k[0]=='r'?RD[k.slice(2)]?.p:FD[k.slice(2)]?.p;
const seeds=()=>pets().reduce((s,a)=>s+a.min,0)-items().reduce((s,i)=>s+GD[i.k].p,0)-list('u').reduce((s,u)=>s+(price(u.id)||0),0);
const roomNow=()=>{const r=S.docs.home?.room;return r&&has('r-'+r)?r:'cabin'};
const edit=(id,p)=>{if(S.docs[id])put(id,{...S.docs[id],...p})};
const say=m=>{const s=$('#say');s.textContent=m;s.hidden=false;clearTimeout(say.t);say.t=setTimeout(()=>s.hidden=true,3600)};
const dur=m=>m<60?m+' min':Math.floor(m/60)+' hr'+(m%60?' '+m%60+' min':'');
const nameOf=a=>a.name||SP[a.sp].n;

/* ---------- sound and alerts ---------- */
/* held: the person paused the sound from the lock screen or control centre, so leave it off */
let held=false;const silent=()=>held||pref.sound=='off';
/* '' = not offered here, else default, granted or denied */
const perm=()=>'Notification'in window&&!window.claude?.use?Notification.permission:'';
const askPerm=()=>{if(perm()!='default')return;try{Promise.resolve(Notification.requestPermission()).then(()=>{if(player.paused&&canTrack()&&left()>1500)track(left());if(!T())study(true)}).catch(()=>{})}catch{}};
/* with sound off, a track of pure silence still keeps the app awake so a notification can appear */
const canTrack=()=>!held&&(pref.sound!='off'||perm()=='granted');
try{navigator.audioSession.type='playback'}catch{}
let ac;const tone=(f,at,l=.5,v=.14)=>{if(!ac||silent())return;const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+at;o.type='triangle';o.frequency.value=f;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+l);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+l)};
const wake=()=>{try{ac??=new(window.AudioContext||webkitAudioContext);ac.resume()}catch{}};
const bell=()=>[523,659,784,1047].forEach((f,i)=>tone(f,i*.18,.9,.2));
/* One audio track exactly as long as what's left, ending in a chime. The device keeps
   playing it behind other apps, so the chime lands even when this page is asleep. */
const player=new Audio;let trackEnd=0,trackURL='';
/* rain was the only choice before the music came */
if(!pref.music){pref.music=1;if(pref.sound=='rain')pref.sound='mix';if(pref.last=='rain')pref.last='mix'}

/* sound files are MP3 with 192-byte, 24 ms frames, so they join end to end and cut at any frame */
const SONGS={cafe:'Corner cafe',window:'Rainy window',berry:'Berry picnic',midnight:'Midnight notes',cloud:'Cloud nap'},snds={},wait={};
window.HFS=(k,b)=>{snds[k]=new Blob([Uint8Array.from(atob(b),c=>c.charCodeAt(0))])};
const load=k=>wait[k]??=new Promise(ok=>{const e=document.createElement('script');e.src='sound/'+k+'.js';e.onload=()=>ok();e.onerror=()=>{delete wait[k];e.remove();ok()};document.head.append(e)});
const songs=()=>pref.sound=='mix'?Object.keys(SONGS):[pref.sound=='off'?'quiet':pref.sound];
/* as many sound files as fill ms, then the ending */
function build(ms,end){
 const have=songs().filter(k=>snds[k]);if(!have.length||!snds[end])return null;
 let n=Math.floor(ms/24)*192,k=Math.floor(Math.random()*have.length);const parts=[];
 while(n>0){const b=snds[have[k++%have.length]];parts.push(b.size>n?b.slice(0,n):b);n-=b.size}
 return new Blob([...parts,snds[end]],{type:'audio/mpeg'})}
['quiet','chime',...songs()].forEach(load);
let want=0;
function play(ms,end){
 stopTrack();const b=build(ms,end),me=++want;
 if(!b){Promise.all(['quiet','chime'].map(load).concat(songs().map(load))).then(()=>{if(me==want&&build(ms,end))left()>1500?track(left()):walking()?ambient():preview()});return false}
 trackURL=URL.createObjectURL(b);player.src=trackURL;return true}
function track(ms){
 stopTrack();if(!canTrack()||ms<1500)return;
 if(!play(ms,pref.sound=='off'?'quiet':'chime'))return;
 trackEnd=Date.now()+ms;player.play().catch(()=>{trackEnd=0});
 try{navigator.mediaSession.metadata=new MediaMetadata({title:S.docs.brk?'Break time':'Study time',artist:'Hatch farm'})}catch{}}
/* a short listen when a sound is picked and no timer is running */
function preview(){if(play(15000,'quiet'))player.play().catch(()=>{})}
/* music while walking the farm or room. It stops when she leaves, or puts the app away, unless a timer is running */
let amb=false,blocked=false;
const walking=()=>/farm|room/.test(view.v)&&!document.hidden&&left()<=0&&!guest;
function ambient(){
 const on=walking()&&!silent()&&pref.sound!='quiet';
 if(!on){if(amb)stopTrack();return}
 if(amb||blocked||!play(18e5,'quiet'))return;
 amb=true;player.play().catch(()=>{amb=false;blocked=true});
 try{navigator.mediaSession.metadata=new MediaMetadata({title:'Farm music',artist:'Hatch farm'})}catch{}}
player.addEventListener('ended',()=>{amb=false});
function stopTrack(){amb=false;want++;trackEnd=0;player.pause();if(trackURL){player.removeAttribute('src');player.load();URL.revokeObjectURL(trackURL);trackURL=''}}
player.addEventListener('pause',()=>{if(amb&&player.paused&&!player.ended&&!document.hidden){amb=false;held=true;soundBtn();return}if(player.paused&&trackEnd&&!player.ended&&Date.now()<trackEnd){held=true;trackEnd=0;soundBtn()}});
function hush(){stopTrack();clearInterval(breakOver.i);try{speechSynthesis.cancel()}catch{}try{tts?.stop()}catch{}}
/* the one place sound is switched: Off means no rain, no chimes and no voice */
function setSound(v){held=false;if(v!='off')pref.last=v;pref.sound=v;keep();songs().forEach(load);if(v=='off')hush();if(left()>1500)track(left());else if(walking()){stopTrack();ambient()}else if(v!='off'&&v!='quiet')preview();else stopTrack();if($('#snd'))$('#snd').value=v;soundBtn()}
function soundBtn(){const o=silent(),b=$('#mute');b.setAttribute('aria-pressed',!o);b.setAttribute('aria-label',o?'Sound is off, turn it on':'Sound is on, turn it off');b.innerHTML=`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9.5h4L12 5v14l-5-4.500H3Z" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>${o?'<path d="M16 9l6 6M22 9l-6 6" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>':'<path d="M16 9q2.600 3 0 6M19 6.500q5 5.500 0 11" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>'}</svg><span>Sound ${o?'off':'on'}</span>`}
const left=()=>{const t=S.docs.timer,b=S.docs.brk;return t?t.run?t.target*6e4-spent(t):0:b?b.start+b.len*6e4-Date.now():0};
/* browsers only allow sound after a touch, so a reloaded page picks the track up at the next one */
addEventListener('pointerdown',()=>{wake();blocked=false;if(player.paused&&canTrack()&&left()>1500)track(left())},true);
let desk,tts;
async function alertUser(msg){
 if(!(trackEnd&&!player.paused))bell();
 say(msg);
 try{if(desk?.notification)await desk.notification.show({body:msg})}catch{}
 try{if('Notification'in window&&Notification.permission=='granted'){const r=await navigator.serviceWorker?.getRegistration?.();r?r.showNotification('Hatch farm',{body:msg,icon:'icon.png'}):new Notification('Hatch farm',{body:msg})}}catch{}
 if(pref.voice&&!silent())setTimeout(()=>{if(silent())return;if(tts)tts.speak(msg,{language:'en'}).catch(()=>{});else try{speechSynthesis.speak(new SpeechSynthesisUtterance(msg))}catch{}},2600)}
async function extras(){
 if(window.claude?.use){[desk,tts]=await Promise.all([claude.use('desktop').catch(()=>null),claude.use('tts').catch(()=>null)]);
  if(desk?.app)try{const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.fillStyle='#69b53e';x.fillRect(0,0,256,256);x.fillStyle='#ffe27a';x.beginPath();x.ellipse(128,138,68,88,0,0,7);x.fill();x.fillStyle='#ef8f3a';for(const p of[[105,95],[150,125],[100,150],[145,180]]){x.beginPath();x.arc(p[0],p[1],14,0,7);x.fill()}desk.app.dock.setIcon(c.toDataURL())}catch{}}
 study(true)}

/* ---------- timer ---------- */
const T=()=>S.docs.timer;
const spent=t=>t.acc+(t.run?Math.max(0,Date.now()-t.run):0);
const rng=n=>()=>{n=n+0x6D2B79F5|0;let t=Math.imul(n^n>>>15,1|n);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
function pick(min,seed){
 const r=rng(seed|0),o=eggFor(min).o;let x=r()*100,k=0;while(x>=o[k]&&k<4)x-=o[k++];
 const own=new Set(pets().map(a=>a.sp)),c=A.filter(a=>a.r==k).flatMap(a=>Array((own.has(a.id)?1:3)*(a.f?2:1)).fill(a.id));
 return c[Math.floor(r()*c.length)]}
/* Rarity time: finished timers in a row count toward the next egg, up to double its own minutes.
   It is lost by ending the session, stopping early, or not starting again within KEEP minutes. */
const KEEP=40,bonus=()=>{const s=S.docs.ses;return s&&Date.now()<s.until?s.min:0},rare=(m,b)=>m+Math.min(m,b||0),dropSes=()=>{if(S.docs.ses)put('ses',null)};
const startStudy=(min,sub)=>{asking=false;const base=bonus();dropSes();wake();askPerm();held=false;soundBtn();const n=Date.now();put('timer',{t:'t',start:n,target:min,acc:0,run:n,sub,base});track(left());draw()};
/* breaks go in the record too */
const logBreak=b=>{const m=Math.round(Math.min(b.len,(Date.now()-b.start)/6e4));if(m>=1&&!b.test)put('k'+b.start,{t:'k',at:b.start,min:m})};
function finish(min,early){
 const t=T();if(!t)return;
 if(t.test){put('timer',null);if(early)stopTrack();else{guest={sp:pick(pref.min,Date.now()),min:pref.min,done:false,test:true};alertUser('Test timer is done. Your test egg is ready to hatch.')}draw();return}
 const rm=early?min:rare(min,t.base);
 if(early)dropSes();else put('ses',{t:'ses',min:(t.base||0)+min,until:Date.now()+KEEP*6e4});
 if(min>=5)put('a'+t.start,{t:'a',sp:pick(rm,t.start),min,rm,at:Date.now(),sub:t.sub||'',name:'',done:false});
 put('timer',null);
 if(early)stopTrack();else{unlock();pref.play=null;keep()}
 if(min>=5&&!early)alertUser(`Study time is done. Your ${eggFor(rm).name} is ready to hatch.`);
 else if(min>=5)bell();
 draw()}
const clock=ms=>{const s=Math.ceil(ms/1000),h=Math.floor(s/3600),p=n=>String(n).padStart(2,'0');return(h?h+':':'')+p(Math.floor(s/60)%60)+':'+p(s%60)};
const day=(d=new Date)=>d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate();
function stats(){
 const by={};pets().forEach(a=>{if(a.min){const k=day(new Date(a.at));by[k]=(by[k]||0)+a.min}});
 const d=new Date;let n=0;if(!by[day(d)])d.setDate(d.getDate()-1);while(by[day(d)]){n++;d.setDate(d.getDate()-1)}
 return(by[day()]?dur(by[day()])+' studied today':'Nothing studied yet today')+(n?`, ${n}-day streak`:'')}
let hub=null,phase='',asking=false,offer=0,hatchId='';
/* when a break ends the rest of the farm locks until the next full study session, or End session */
const locked=()=>!!S.docs.lock,lock=()=>put('lock',{t:'l',at:Date.now()}),unlock=()=>{if(locked())put('lock',null)};
/* a paused timer locks it too, so a pause is not a free break */
/* the farm, room and animals are for before and after: shut for the whole study timer, running or paused. Breaks stay open */
const timing=()=>{const t=T();return!!t&&!t.test},shutOut=()=>locked()||timing();
const endBtn=()=>locked()?'<button id="ends">End session</button>':'';
function endSession(){if(T()){asking='end';study();return}if(bonus()&&asking!='idle'){asking='idle';location.hash='study';study(true);return}asking=false;dropSes();unlock();say('Session ended. The farm is open.');location.hash='farm';view()}
/* a practice run: same timer, alert and hatch, but the animal only visits and nothing is saved */
let guest=null;const TEST=20;
function startTest(){wake();held=false;soundBtn();askPerm();const n=Date.now();put('timer',{t:'t',start:n,target:TEST/60,acc:0,run:n,sub:'',test:true});track(left());study()}
function testBreak(){wake();held=false;soundBtn();put('brk',{t:'b',start:Date.now(),len:TEST/60,test:true});track(left());study()}
const notes=()=>({granted:'Notifications are on.',denied:'Notifications are blocked. On an iPad, turn them on in Settings, Notifications, Hatch farm.',default:'Notifications are not turned on yet.'}[perm()]||(window.claude?.use?'':'To get notifications on an iPad, open Hatch farm from its Home Screen icon.'));
const bellBtn=()=>perm()=='default'?'<button id="ask2">Turn on notifications</button>':'';
const alerts=()=>{const np=perm()=='default';
 return`${T()||S.docs.brk||locked()?'':'<div class="row"><button id="tourb">Show me around</button><button id="meb2">Change my look</button></div>'}<div id="tune"><label for="snd">Cozy music</label><select id="snd"><option value="mix">Lo-fi mix, all five</option>${Object.entries(SONGS).map(([k,n])=>`<option value="${k}">${n}</option>`).join('')}<option value="rain">Just rain</option><option value="quiet">Silent, but still chime</option><option value="off">Off, no sound at all</option></select><span id="hl"><b>App color</b></span><div id="hues" role="group" aria-labelledby="hl">${Object.entries(UIS).map(([k,c])=>`<button data-ui="${k}" style="--k:${c}" aria-label="${k[0].toUpperCase()+k.slice(1)}"></button>`).join('')}</div></div><details id="al"><summary>Alerts</summary><p class="soft">Music, rain and silent keep going while you use other apps, then chime when time is up. They may pause other music.</p><label class="row chk"><input type="checkbox" id="vo">Say it out loud too</label><p class="soft">${notes()}</p><div class="row">${np?'<button id="ask">Turn on notifications</button>':''}<button id="inst" hidden>Install app for notifications</button><button id="test">Test the alert</button></div></details>${backup.html()}`};
function wireAlerts(){const s=$('#snd');if(!s)return;const h=document.querySelectorAll('#hues button'),mark=()=>h.forEach(b=>b.setAttribute('aria-pressed',b.dataset.ui==(pref.ui||'pink')));mark();h.forEach(b=>b.onclick=()=>{pref.ui=b.dataset.ui;keep();paintUI();mark()});s.value=pref.sound;$('#vo').checked=pref.voice;
 s.onchange=()=>setSound(s.value);$('#vo').onchange=e=>{pref.voice=e.target.checked;keep()};
 $('#test').onclick=()=>{wake();silent()?say('Sound is off. Turn it on to hear the alert.'):alertUser('This is what an alert sounds like.')};
 for(const q of['#ask','#ask2'])if($(q))$(q).onclick=askPerm;
 desk?.install?.state().then(v=>{const b=$('#inst');if(!b||desk.fs)return;b.hidden=v!='available';b.onclick=()=>desk.install.request().catch(()=>{})}).catch(()=>{});
 if(desk?.notification)desk.permissions.state('notifications').then(v=>{const b=$('#inst');if(b&&v=='prompt'){b.hidden=false;b.textContent='Allow notifications';b.onclick=()=>desk.permissions.request(['notifications']).then(()=>b.hidden=true).catch(()=>{})}}).catch(()=>{})}
function study(force){
 if(hatchId)return;
 const t=T(),b=S.docs.brk,egg=guest?{...guest,id:'test'}:pets().find(a=>!a.done&&SP[a.sp]);
 const ph=locked()+(t?'t'+t.start+!!t.run+asking:egg?'e'+egg.id:b?'b'+b.start:offer?'o':'s'+!pets().length+ready+asking+!!bonus());
 if(ph===phase&&!force)return;phase=ph;const Q=$('#panel');
 if(t){W.setEgg(eggK(t.test?pref.min:rare(t.target,t.base)),{warm:!!t.run});const m=Math.floor(spent(t)/6e4);
  Q.innerHTML=`<h2>${t.run?'Keeping your egg warm':'Paused'}</h2><div class="big" id="left" role="timer"></div><div class="prog"><i id="arc"></i></div><p class="soft">${t.test?'This is a test. Switch to another app now and wait for the alert.':(t.sub?esc(t.sub)+', ':'')+dur(t.target)+' for a '+eggFor(rare(t.target,t.base)).name}</p>`+
  (asking?`<p><b>${t.test?'Stop the test?':m>=5?`Stop now and you'll get a ${eggFor(m).name} for ${dur(m)}.`:'Stop before 5 minutes and there is no egg.'}${!t.test&&t.base?` You’ll also lose your ${dur(t.base)} of rarity time.`:''}</b></p><div class="row"><button class="go" id="no">Keep studying</button><button id="yes">${asking=='end'?'End session':'Stop now'}</button></div>`
  :`<div class="row"><button class="go" id="pp">${t.run?'Pause':'Resume'}</button><button id="stop">Stop early</button>${endBtn()}</div>${shutOut()?'<p class="soft">The farm opens again when this timer is done.</p>':''}`+alerts());
  if(asking){$('#no').onclick=()=>{asking=false;study()};$('#yes').onclick=()=>{const end=asking=='end';asking=false;if(end)unlock();const x=T(),m=x?Math.min(x.target,Math.floor(spent(x)/6e4)):0;if(x)finish(m,true);if(end&&m<5)endSession()}}
  else{$('#pp').onclick=()=>{wake();const x=T();held=false;soundBtn();put('timer',{...x,acc:spent(x),run:x.run?0:Date.now()});T().run?track(left()):stopTrack();draw()};$('#stop').onclick=()=>{asking=true;study()}}
 }else if(egg){W.setEgg(eggK(egg.rm||egg.min),{ready:true});
  Q.innerHTML=`<h2>Your ${egg.test?'test egg':eggFor(egg.rm||egg.min).name} is ready</h2><p>${egg.test?'Did you get the alert? ':egg.min?dur(egg.min)+' done'+(egg.sub?' on '+esc(egg.sub):'')+'. ':''}Something is moving in there.</p><div><button class="go" id="open">Watch it hatch</button></div>`;
  $('#open').onclick=()=>hatch(egg.id)
 }else if(b){W.setEgg(0,{on:false});
  Q.innerHTML=`<h2>Break time</h2><div class="big" id="left" role="timer"></div><div class="prog"><i id="arc"></i></div><p class="soft">${b.test?'This is a test. Switch to another app now and wait for the alert.':'Stretch, get some water, say hi to your animals. I’ll tell you when it’s over.'}</p><div class="row"><a class="btn go" href="#farm">Walk the farm</a><button id="endb">End break</button></div>`+alerts();
  $('#endb').onclick=()=>{if(!b.test)lock();logBreak(b);put('brk',null);stopTrack();view()}
 }else if(offer){W.setEgg(0,{on:false});
  Q.innerHTML=`<h2>Take a break?</h2><div><div class="len"><b id="bm"></b></div><input type="range" id="blen" min="1" max="30" step="1" value="${offer}" aria-label="Break length in minutes"><div class="chips">${[1,5,10,15,20,30].map(m=>`<button data-b="${m}" aria-label="${m} minutes">${m}</button>`).join('')}</div></div><p id="bg"></p><p class="soft">Explore all you like. When the break ends, the farm locks until your next study session is done.</p>${bonus()?`<p class="soft">Start studying again within ${KEEP} minutes to keep your rarity time.</p>`:''}<div class="row"><button class="go" id="sb">Start break</button><button id="skip">Skip it</button>${bellBtn()}</div>`;if($('#ask2'))$('#ask2').onclick=askPerm;
  const sb=m=>{offer=pref.brk=m;keep();$('#blen').value=m;$('#bm').textContent=dur(m);const gs=GAMES.filter(g=>m>=g.min).map(g=>g.n);$('#bg').innerHTML=`<b>Break games:</b> ${gs.join(', ')}`;Q.querySelectorAll('[data-b]').forEach(x=>x.setAttribute('aria-pressed',+x.dataset.b==m))};sb(offer);$('#blen').oninput=e=>sb(+e.target.value);Q.querySelectorAll('[data-b]').forEach(x=>x.onclick=()=>sb(+x.dataset.b));
  $('#sb').onclick=()=>{wake();askPerm();held=false;soundBtn();put('brk',{t:'b',start:Date.now(),len:offer});offer=0;track(left());location.hash='farm';view()};$('#skip').onclick=()=>{offer=0;study()}
 }else{
  Q.innerHTML=`<h2>${locked()?'Back to work':'Pick a study time'}</h2>${locked()?'<p class="soft" style="text-align:center">The farm is locked until you finish a study session.</p>':''}<div><div class="len"><b id="mm"></b><span class="soft" id="en"></span></div><input type="range" id="len" min="5" max="180" step="5" value="${pref.min}" aria-label="Study length in minutes"><div class="chips">${[15,25,45,60,90,120].map(m=>`<button data-m="${m}" aria-label="${m} minutes">${m}</button>`).join('')}</div></div>
  <div><b>What could hatch</b><div class="bar" id="bar">${RAR.map((r,i)=>`<i class="r${i}"></i>`).join('')}</div><div class="odds" id="odds"></div>${bonus()?`<p class="soft" id="ses">${dur(bonus())} of rarity time is helping this egg. Start by ${new Date(S.docs.ses.until).toLocaleTimeString([],{hour:'numeric',minute:'2-digit'})} to keep it.</p>`:''}</div>
  <label>What are you studying?<input type="text" id="sub" maxlength="40" placeholder="Optional" value="${esc(pref.sub)}"></label>
  ${asking=='idle'?`<p><b>End your session? You’ll lose ${dur(bonus())} of rarity time.</b></p><div class="row"><button class="go" id="stay">Keep my session</button><button id="ends">End session</button></div>`:''}<div class="row"${asking=='idle'?' hidden':''}><button class="go" id="start">Start studying</button>${!pets().length&&ready?'<button id="gift">Hatch a free starter egg</button>':''}${bellBtn()}${asking=='idle'?'':locked()?endBtn():'<button id="try">Try a 20-second test</button>'}</div><p class="soft">${stats()}</p>`+alerts();
  const set=m=>{pref.min=m;keep();const e=eggFor(rare(m,bonus()));$('#len').value=m;$('#mm').textContent=dur(m);$('#en').textContent=e.name;W.setEgg(EGGS.indexOf(e));
   Q.querySelectorAll('[data-m]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.m==m));
   $('#bar').querySelectorAll('i').forEach((b,i)=>{b.style.width=e.o[i]+'%';b.hidden=!e.o[i]});
   $('#odds').innerHTML=e.o.map((o,i)=>o?`<span class="r${i}">${RAR[i]} ${o}%</span>`:'').join('')};
  set(pref.min);$('#len').oninput=e=>set(+e.target.value);
  Q.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>set(+b.dataset.m));
  $('#sub').oninput=e=>{pref.sub=e.target.value;keep()};
  $('#start').onclick=()=>startStudy(pref.min,pref.sub.trim());
  if($('#stay'))$('#stay').onclick=()=>{asking=false;study(true)};
  if($('#try'))$('#try').onclick=startTest;
  if($('#gift'))$('#gift').onclick=()=>{wake();put('a0',{t:'a',sp:pick(5,Date.now()),min:0,at:Date.now(),sub:'',name:'',done:false});hatch('a0')}
 }
 if($('#ends'))$('#ends').onclick=endSession;
 wireAlerts();tick();fit()}
let flash=0;
const backup=makeBackup({S,pref,keep,say,$,uis:Object.keys(UIS),busy:()=>!!(T()||S.docs.brk||locked()||hatchId||guest),done:()=>{offer=0;asking=false;look.first=0;phase='';paintUI();pics();flush();if(location.hash=='#me')location.hash='study';view();study(true)}});
/* break games: only during a real break, never beside a timer, a lock or the break-alert test */
const onBreak=()=>{const b=S.docs.brk;return b&&!b.test&&!T()&&!locked()&&left()>0?b:null};
const games=makePlay({brk:onBreak,left,pref,keep,tone,clock,esc,mine:()=>[...new Set(live().map(a=>a.sp))]});
/* playing for 10 minutes with no timer and no break brings up a question, then again every 5 minutes. Time in the Study hub
   doesn't count, a finished session starts the count over, and so does half an hour away */
const PLAY=10*6e4,MORE=5*6e4;let playAt=0,playKept=0;
function playing(){
 const n=Date.now(),d=Math.min(2000,n-playAt);playAt=n;
 if(!ready||document.hidden||T()||S.docs.brk||locked()||guest||hatchId||!/farm|room|book/.test(view.v)||$('#nudge')?.open)return;
 const p=pref.play&&n-pref.play.at<18e5?pref.play:{ms:0};pref.play={ms:p.ms+Math.max(0,d),at:n};
 if(n-playKept>15000){playKept=n;keep()}
 if(pref.play.ms<PLAY||document.querySelector('dialog[open]')||document.querySelector('#tour.on:not([hidden])'))return;
 pref.play.ms=PLAY-MORE;keep();
 $('#nudge p').textContent=pets().length?'You’ve been playing for a while. Your animals will be here when you’re done.':'You’ve been playing for a while. Study for a bit to hatch your first animal.';$('#nudge').showModal()}
$('#nstudy').onclick=()=>{$('#nudge').close();location.hash='study'};$('#nmore').onclick=()=>$('#nudge').close();
function tick(){
 playing();if(ready)ambient();
 if(ready&&S.docs.ses&&!T()&&!bonus()){asking=false;dropSes();draw()}
 games.tick();$('#playb').hidden=!onBreak();
 const t=T(),b=S.docs.brk,pill=$('#pill');let txt='',f=0;
 /* never let a track outlive its timer */
 if(trackEnd&&left()<=0&&trackEnd-Date.now()>3000)stopTrack();
 if(t){const l=t.target*6e4-spent(t);if(l<=0&&ready)return finish(t.target);txt=clock(Math.max(0,l));f=1-l/t.target/6e4}
 else if(b){const l=b.start+b.len*6e4-Date.now();if(l<=0){txt='00:00';f=1;if(ready&&!$('#over').open)breakOver(-l)}else{txt=clock(l);f=1-l/b.len/6e4}}
 if($('#left')&&txt){$('#left').textContent=txt;$('#arc').style.width=f*100+'%'}
 const egg=!t&&(guest||pets().some(a=>!a.done));
 hub?.now();pill.hidden=view.v=='study'||location.hash=='#hub'||!(txt||egg);pill.textContent=t?(t.run?'Studying ':'Paused ')+txt:egg?'Egg ready to hatch':'Break '+txt;
 document.title=$('#over').open&&(flash^=1)?'Break is over':t?txt+(t.run?'':' paused'):egg?'Egg ready to hatch':b?'Break '+txt:'Hatch farm'}

/* ---------- break over ---------- */
function breakOver(late){
 const test=S.docs.brk?.test;if(!test){lock();logBreak(S.docs.brk);put('brk',null);if($('#info').open)$('#info').close();location.hash='study';view()}
 if(late>36e5){if(test)put('brk',null);return}
 const D=$('#over');D.showModal();$('#oh').textContent=test?'Test worked':'Break’s over';$('#over p').textContent=test?'This is what you’ll see when a real break ends.':'Time to go back to work. The farm is locked until your next study session is done.';$('#back').textContent=test?'Got it':'Back to studying';alertUser(test?'Test break is over. Break alerts are working.':'Break is over. Time to get back to studying.');
 let n=0;clearInterval(breakOver.i);breakOver.i=setInterval(()=>{if(!D.open||++n>5)return clearInterval(breakOver.i);bell()},15000);
 $('#back').onclick=()=>{D.close();stopTrack();if(test)put('brk',null);location.hash='study';view()};}
$('#mute').onclick=()=>{wake();if(silent()){setSound(pref.last&&pref.last!='off'?pref.last:'mix');say('Sound is on.')}else{setSound('off');say('Sound is off. You’ll still see a pop-up when time is up.')}};
$('#over').addEventListener('cancel',e=>e.preventDefault());

/* ---------- hatching ---------- */
async function hatch(id){
 const a=id=='test'?guest:S.docs[id];if(!a||hatchId)return;hatchId=id;const s=SP[a.sp],isNew=!live().some(x=>x.sp==a.sp),Q=$('#panel');phase='';
 document.body.classList.add('hatching');Q.innerHTML='<h2 class="huge">Shh, watch</h2>';fit();
 await W.hatch(a.sp,eggK(a.rm||a.min),n=>{
  if(n==1){tone(180,0,.12);tone(150,.2,.12)}
  if(n==2){[170,210,180].forEach((f,i)=>tone(f,i*.2,.1));Q.innerHTML='<h2 class="huge">It’s cracking</h2>'}
  if(n==3)for(let i=0;i<8;i++)tone(200+i*45,i*.17,.12,.1);
  if(n==4)[523,659,784,1047,1319].slice(0,3+Math.min(2,s.r)).forEach((f,i)=>tone(f,i*.12,.9))});
 if(a.test){
  Q.innerHTML=`<p class="tag r${s.r}">${RAR[s.r]}, just visiting</p><h2 class="huge">${s.n}</h2><p>This was only a test, so your visitor goes home now. Finish a real timer to keep an animal.</p><p class="soft">${notes()}</p><div class="row"><button class="go" id="bye">Say goodbye</button><button id="tb">Test the break alert</button></div>`;fit();
  const end=f=>()=>{guest=null;hatchId='';W.hatchEnd();document.body.classList.remove('hatching');stopTrack();f()};$('#bye').onclick=end(draw);$('#tb').onclick=end(testBreak);return}
 edit(id,{done:true});
 Q.innerHTML=`<p class="tag r${s.r}">${RAR[s.r]}${isNew?', new to your farm':''}</p><h2 class="huge">${s.n}</h2>${W.ok?'':`<p>${s.n} has hatched.</p>`}<form><input type="text" id="nm" maxlength="20" placeholder="Give it a name" aria-label="Name" autocomplete="off"><button class="go">Welcome to the farm</button></form>`;fit();
 Q.querySelector('form').onsubmit=e=>{e.preventDefault();edit(id,{name:$('#nm').value.trim()});document.activeElement?.blur();hatchId='';W.hatchEnd();document.body.classList.remove('hatching');
  if(a.min){offer=Math.min(30,pref.brk||5);stopTrack();draw()}else{location.hash='farm';view()}}}

/* ---------- shops ---------- */
const shopOpen=()=>!$('#shop').hidden;
/* the house holds six. Until she picks who lives there, her four newest animals pop in as well as roaming the farm */
const HOUSE=6,inHouse=()=>live().filter(a=>a.inn&&!a.barn),house=()=>{const h=inHouse();return h.length?h.slice(-HOUSE):live().filter(a=>!a.barn).slice(-4)};
const seen=()=>live().filter(a=>!a.barn&&!a.inn).slice(-30);
function sync(){W.sync({me:S.docs.me,house:house().map(a=>({id:a.id,sp:a.sp})),pets:seen().map(a=>({id:a.id,sp:a.sp})),items:items(),room:roomNow(),furn:F.filter(f=>has('f-'+f.id)&&!S.docs['f-'+f.id].off).map(f=>f.id)});W.theme()}
const img=(src,alt='')=>src?`<img src="${src}" alt="${alt}">`:'';
function shop(){
 const c=seeds(),B=$('#shop'),keepX=[...B.querySelectorAll('.goods')].map(g=>g.scrollLeft);
 const card=(k,n,p,pic,st)=>`<button data-k="${k}"${st=='no'?' disabled':''}${st=='on'?' aria-pressed="true"':''}>${img(pic)}<span>${n}</span><b>${{no:p+' seeds',buy:p+' seeds',on:k[0]=='r'?'You’re here':'In your room',off:k[0]=='r'?'Move in':'Put it back'}[st]}</b></button>`;
 let h=`<div class="row top"><h2>${view.v=='farm'?'Build your farm':'Your study rooms'}</h2><b class="seeds">${c} seed${c==1?'':'s'}</b><button id="shut2">Close</button></div>`;
 if(view.v=='farm')h+=`<div class="goods">${G.map(g=>card('g-'+g.id,g.n,g.p,W.itemPic(g),g.p>c?'no':'buy')).join('')}</div>`;
 else{const st=(k,p,on)=>has(k)?on?'on':'off':p>c?'no':'buy';
  h+=`<div class="goods">${ROOMS.map(r=>card('r-'+r.id,r.n,r.p,W.roomPic(r),st('r-'+r.id,r.p,roomNow()==r.id))).join('')}</div><h3>Furniture</h3><div class="goods">${F.map(f=>card('f-'+f.id,f.n,f.p,W.itemPic(f),st('f-'+f.id,f.p,!S.docs['f-'+f.id]?.off))).join('')}</div>`}
 B.innerHTML=h;B.querySelectorAll('.goods').forEach((g,i)=>g.scrollLeft=keepX[i]||0);$('#shut2').onclick=()=>{B.hidden=true;fit()}}
$('#shop').onclick=e=>{const b=e.target.closest('[data-k]');if(!b)return;const k=b.dataset.k,id=k.slice(2),c=seeds();
 if(k[0]=='g'){const g=GD[id];if(g.p>c)return;const n='i'+Date.now();put(n,{t:'i',k:id,at:Date.now(),...W.ahead()});sync();W.carry=n;$('#shop').hidden=true;say(g.n+' is in your hands. Walk to a good spot and put it down.')}
 else if(k[0]=='r'){if(!has(k)){if(RD[id].p>c)return;put(k,{t:'u',at:Date.now()})}put('home',{t:'h',room:id});say('Welcome to your '+RD[id].n.toLowerCase()+'.')}
 else{if(!has(k)){if(FD[id].p>c)return;put(k,{t:'u',at:Date.now()});say(FD[id].n+' added to your room.')}else edit(k,{off:!S.docs[k].off})}
 draw()};
$('#shopb').onclick=()=>{$('#shop').hidden=shopOpen();if(shopOpen())shop();fit()};

/* ---------- things you walk up to ---------- */
const NEAR={in:()=>['Go into the study house',()=>{location.hash='room'}],out:()=>['Go out to the farm',()=>{location.hash='farm'}],desk:()=>['Sit down and study',()=>{location.hash='study'}],
 pet:n=>{const a=S.docs[n.id];return a&&['Pet '+nameOf(a),()=>{wake();W.hearts(n.id);[660,880,990].forEach((f,i)=>tone(f,i*.08,.2,.08));say(nameOf(a)+[' loves that.',' does a happy hop.',' wants more.'][Math.floor(Math.random()*3)])}]},
 item:n=>{const i=S.docs[n.id];return i&&['Move '+GD[i.k].n.toLowerCase(),()=>{W.carry=n.id}]},
 drop:()=>['Put it down',()=>{const id=W.carry,o=W.debug().items.get(id);W.carry=null;if(o)edit(id,W.toXY(o.g.position.x,o.g.position.z));sync()}]};
let doing=null;
W.onNear=n=>{const d=n&&NEAR[n.k](n);doing=d?.[1];$('#act').hidden=!d;$('#act').textContent=d?.[0]||'';$('#away').hidden=n?.k!='drop'};
W.act=()=>doing?.();$('#act').onclick=()=>W.act();
$('#away').onclick=()=>{const id=W.carry,g=GD[S.docs[id]?.k];W.carry=null;if(!g)return;put(id,null);draw();say(`${g.n} put away. You got ${g.p} seeds back.`)};
{const j=$('#joy'),k=j.firstElementChild;let id=null;
 const mv=e=>{if(e.pointerId!==id)return;const r=j.getBoundingClientRect(),m=r.width/2;let x=(e.clientX-r.left-m)/m,y=(e.clientY-r.top-m)/m;const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}W.joy.x=x;W.joy.y=y;k.style.transform=`translate(${x*m*.62}px,${y*m*.62}px)`};
 j.onpointerdown=e=>{id=e.pointerId;j.setPointerCapture(id);mv(e)};j.onpointermove=mv;j.onpointerup=j.onpointercancel=()=>{id=null;W.joy.x=W.joy.y=0;k.style.transform=''}}

/* ---------- collection ---------- */
function book(){
 const n={};live().forEach(a=>n[a.sp]=(n[a.sp]||0)+1);
 $('#book').innerHTML=`<h2>${Object.keys(n).length} of ${A.length} animals found</h2><p class="soft">Longer study sessions give you better odds of the rare ones.</p>`+RAR.map((r,i)=>`<section><h3 class="r${i}">${r}</h3><div class="grid">${A.filter(a=>a.r==i).map(a=>n[a.id]?`<button class="card" data-s="${a.id}"><img data-p="${a.id}" alt=""><b>${a.n}</b>${n[a.id]>1?' ×'+n[a.id]:''}</button>`:`<div class="card no"><img data-p="${a.id}" alt="Mystery animal"><b>Not found yet</b></div>`).join('')}</div></section>`).join('');pics()}
/* draw the pictures a few at a time so the page never freezes */
function pics(){cancelAnimationFrame(pics.f);const t=performance.now();for(const i of document.querySelectorAll('#book [data-p]')){if(performance.now()-t>14){pics.f=requestAnimationFrame(pics);return}const s=W.petPic(i.dataset.p);if(s)i.src=s;i.removeAttribute('data-p')}}
$('#book').onclick=e=>{const b=e.target.closest('[data-s]');if(b)info(b.dataset.s)};
function info(sp){const s=SP[sp];if(!s)return;
 $('#info').innerHTML=img(W.petPic(sp),s.n)+`<p class="r${s.r}"><b>${RAR[s.r]}</b></p><h2>${s.n}</h2>`+live().filter(a=>a.sp==sp).reverse().map(a=>`<div class="one"><label>Name<input type="text" id="n-${a.id}" data-n="${a.id}" maxlength="20" value="${esc(a.name)}" placeholder="No name yet"></label><p class="soft">${a.min?`Hatched ${new Date(a.at).toLocaleDateString()} after ${dur(a.min)}${a.sub?' of '+esc(a.sub):''}`:'Your starter animal'}</p><label>Lives in<select id="b-${a.id}" data-b="${a.id}">${[['farm','The farm'],['house','The study house'],['barn','The barn, resting']].map(([v,t])=>`<option value="${v}"${v==(a.barn?'barn':a.inn?'house':'farm')?' selected':''}>${t}</option>`).join('')}</select></label></div>`).join('')+'<button id="shut">Done</button>';
 $('#shut').onclick=()=>$('#info').close();$('#info').showModal()}
$('#info').onchange=e=>{const d=e.target.dataset;if(d.n)edit(d.n,{name:e.target.value.trim()});if(d.b){const v=e.target.value;if(v=='house'&&!S.docs[d.b].inn&&inHouse().length>=HOUSE){say('The house is full. It fits six animals.');e.target.value=S.docs[d.b].barn?'barn':'farm';return}edit(d.b,{barn:v=='barn',inn:v=='house'});if(v=='house')say(nameOf(S.docs[d.b])+' moved into the house.')}draw()};
$('#info').onclick=e=>{if(e.target===$('#info'))$('#info').close()};

/* ---------- views ---------- */
function fit(){const p=view.v=='study'?$('#panel'):view.v=='me'?$('#look'):shopOpen()?$('#shop'):null,wide=innerWidth>760;W.inset=p?p.id!='shop'&&wide?{r:p.offsetWidth+20,b:0}:{r:0,b:p.offsetHeight}:{r:0,b:0};document.body.style.setProperty('--up',(!/study|me/.test(view.v)&&p?p.offsetHeight:0)+'px')}
function draw(){const L=shutOut();document.body.classList.toggle('locked',L);document.querySelectorAll('nav a').forEach(a=>!/study|hub/.test(a.hash)&&(L?a.setAttribute('aria-disabled','true'):a.removeAttribute('aria-disabled')));if(L&&view.v&&!/study|hub/.test(view.v))return view();hub?.draw();sync();study();if(shopOpen())shop();if(!$('#book').hidden)book();tick()}
function view(){let v={farm:'farm',room:'room',animals:'book',hub:'hub',me:'me'}[location.hash.slice(1).split('/')[0]]||'study';
 if(hatchId)v='study';
 if(shutOut()&&v!='study'&&v!='hub'){v='study';say(timing()?'The farm is closed while you study. It opens when your timer is done.':'Locked until you finish a study session. End session opens it.');history.replaceState(null,'','#study')}
 if(W.carry&&v!='farm')NEAR.drop()[1]();
 if(view.v!=v)$('#shop').hidden=true;if(view.v=='me'&&v!='me'){look.first=0;pref.made=1;keep()}view.v=v;
 $('#panel').hidden=v!='study';$('#book').hidden=v!='book';$('#hub').hidden=v!='hub';$('#look').hidden=v!='me';if(v=='me')look();if(v=='hub')hub.draw(true);const w=v=='farm'||v=='room';$('#walk').hidden=!w;if(!w)games.shut();$('#shopb').textContent=v=='farm'?'Build':'Decorate';
 $('#tips').hidden=!w||pref.walked;if(w&&!pref.walked)setTimeout(()=>{pref.walked=1;keep();$('#tips').hidden=true},9000);
 document.querySelectorAll('nav a').forEach(a=>{const on=a.hash==(v=='book'?'#animals':'#'+v);on?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current')});
 W.go(v=='hub'?'book':v);if(v=='study')study(!T()&&!guest&&!pets().some(a=>!a.done)&&!S.docs.brk);draw();fit()}
/* the look page: tabs of choices, with her turning in front of the camera */
let tab='hair';const TABS={hair:['Hair',['cut','tex','hair','dyeAt','dye'],'head'],face:['Face',['skin','eye','specs','rim','beard','stache','ears','face','metal'],'head'],tats:['Tattoos',['tatL','tatR'],'arm'],wear:['Clothes',['wear','scrub','print','pants','low','shoe','hat','add'],'body']};
const me=()=>fixLook(S.docs.me);
const more=new Set;$('#look').addEventListener('toggle',e=>{const k=e.target.dataset?.more;if(k)e.target.open?more.add(k):more.delete(k)},true);
function look(){const l=me(),[,ks0,f0]=TABS[tab],ks=tab=='face'&&l.body=='girl'?['skin','eye','specs','rim','ears','face','metal','beard','stache']:ks0,e=$('#look'),top=e.scrollTop;W.focus=f0;
 e.innerHTML=`<h2>${look.first?'Make your character':'My look'}</h2>${look.first?'<p class="soft">Welcome! Choose a look. You can change it any time with My look on your farm.</p>':''}<div class="chips who" role="group" aria-label="Gender">${Object.entries(LOOK.body.o).map(([v,n])=>`<button data-k="body" data-v="${v}" aria-pressed="${l.body==v}">${n}</button>`).join('')}</div><div class="chips c4 tabs">${Object.entries(TABS).map(([k,v])=>`<button data-tab="${k}" aria-pressed="${k==tab}">${v[0]}</button>`).join('')}</div>${ks.map(k=>{const d=LOOK[k];if((k=='dye'&&l.dyeAt=='none')||(k=='rim'&&l.specs=='none')||(k=='metal'&&l.ears=='none'&&!l.face.length)||(/low|pants/.test(k)&&/coat|scrubs|dress/.test(l.wear))||(k=='pants'&&l.wear=='overalls')||(k=='print'&&/coat|jacket|overalls|flannel|cardigan|polo|shirt/.test(l.wear)))return'';
 const all=Object.entries(d.c||d.o),f=FIRST[l.body]?.[k],one=([v,n])=>`<button data-k="${k}" data-v="${v}" aria-pressed="${d.many?l[k].includes(v):l[k]==v}"${d.c?` style="--k:${n}" aria-label="${v[0]=='s'&&k=='skin'?'Skin tone '+v[1]:v}"`:''}>${d.c?'':n}</button>`,row=a=>`<div class="${d.c?'dots':'pick'}">${a.map(one).join('')}</div>`;
 /* this gender's styles first, everything else one tap away */
 const a=f?f.map(v=>[v,d.o[v]]):all,b=f?all.filter(([v])=>!f.includes(v)):[],on=b.some(([v])=>d.many?l[k].includes(v):l[k]==v);
 return`<div class="set" role="group" aria-label="${d.n}"><b>${d.n}</b>${row(a)}${b.length?`<details data-more="${k}"${on||more.has(k)?' open':''}><summary>More</summary>${row(b)}</details>`:''}</div>`}).join('')}${tab=='tats'?'<p class="soft">Long sleeves roll up to show them.</p>':''}<p class="soft">Drag to turn around.</p><div class="row"><button class="go" id="lookok">${look.first?'That’s me!':'Done'}</button><button data-reset="1">Start over</button></div>${look.first?'<p class="soft">Already have a farm on another device?</p><button data-bk="in">Restore from a backup</button>':''}`;e.scrollTop=top;fit()}
$('#look').onclick=e=>{const b=e.target.closest('button');if(!b||b.dataset.bk)return;const d=b.dataset;if(b.id=='lookok'){if(!S.docs.me)put('me',{...LOOK0,t:'me'});location.hash=look.first?'study':look.from||'room';return}
 if(d.tab){tab=d.tab;$('#look').scrollTop=0;return look()}if(d.reset){put('me',null)}else{const l=me(),k=d.k;if(k=='body'&&d.v!=l.body){const keep=Object.fromEntries(Object.keys(START.girl).map(x=>[x,l[x]]));l.was={...l.was,[l.body]:keep};if(START[d.v])Object.assign(l,l.was[d.v]||START[d.v])}l[k]=LOOK[k].many?l[k].includes(d.v)?l[k].filter(x=>x!=d.v):[...l[k],d.v]:d.v;l.t='me';put('me',l)}
 look();draw();$(`#look [data-k="${d.k}"][data-v="${d.v}"]`)?.focus()};
document.addEventListener('click',e=>{if(e.target.closest('#meb,#meb2')){look.from=view.v=='study'?'study':view.v;location.hash='me'}});
$('#playb').onclick=()=>{wake();if($('#shop'))$('#shop').hidden=true;games.open()};
addEventListener('hashchange',view);addEventListener('resize',fit);
document.addEventListener('visibilitychange',()=>{ambient();if(!document.hidden)tick()});
matchMedia('(prefers-color-scheme:dark)').addEventListener?.('change',()=>W.theme());
new MutationObserver(()=>W.theme()).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
new ResizeObserver(fit).observe($('#panel'));new ResizeObserver(fit).observe($('#look'));soundBtn();
player.onended=()=>tick();
W.init($('#gl'));if(!W.ok)$('#no3d').hidden=false;
hub=makeHub({S,keep,put,list,esc,say,dur,day,pref,
 start(min,sub){pref.min=min;pref.sub=sub;keep();if(S.docs.brk){logBreak(S.docs.brk);put('brk',null)}offer=0;startStudy(min,sub)},
 state(){const t=T(),b=S.docs.brk;if(t)return{k:'t'+!!t.run,x:clock(Math.max(0,t.target*6e4-spent(t))),t:(t.run?'Studying':'Paused')+(t.sub?', '+t.sub:'')};if(guest||pets().some(a=>!a.done))return{k:'egg',x:'Egg ready to hatch',t:'Your study session is done.'};if(b)return{k:'brk',x:clock(Math.max(0,left())),t:'Break time'};return{k:'idle'}}});
const tour=makeTour({pref,keep,free:k=>ready&&!locked()&&!guest&&!hatchId&&(k=='lecture'||(!T()&&!S.docs.brk&&!pets().some(a=>!a.done)))});
document.addEventListener('click',e=>{const b=e.target.closest('#tourb,#tourl');if(b)tour.go(b.id=='tourb'?'main':'lecture',true)});
setInterval(()=>tour.check(),700);
{let ai=null;if(window.claude?.use)claude.use('sample').then(s=>ai=s).catch(()=>{});$('#helpb').onclick=makeHelp({esc,sample:()=>ai})}
view();connect();extras();
/* a worker's clock keeps ticking in background tabs, where page timers are slowed down */
try{const w=new Worker(URL.createObjectURL(new Blob(['setInterval(()=>postMessage(0),500)'],{type:'text/javascript'})));w.onmessage=tick;w.onerror=()=>setInterval(tick,500)}catch{setInterval(tick,500)}
if(document.querySelector('link[rel=manifest]'))navigator.serviceWorker?.register('sw.js').catch(()=>{});
}
