/* The guided tour: an arrow points at each thing in turn.
   ADDING A FEATURE? Add a step here with n = the next number. New people see every step; people who already
   took the tour are only shown steps with a higher n, as "What's new". A step whose target isn't on screen is skipped. */
const TOURS={
 main:[
 {n:1,go:'study',at:'#len',t:'Pick a study time',d:'Longer sessions can hatch rarer animals.'},
 {n:1,go:'study',at:'#start',t:'Start studying',d:'You can use other apps while it runs. Your egg hatches when time is up.'},
 {n:3,go:'study',at:'#start',t:'Keep your session going',d:'Finish a timer, then start another within 40 minutes. Your minutes add up toward rarer eggs. Ending a session or stopping early sets them back to zero.'},
 {n:7,go:'study',at:'#start',t:'The farm waits while you study',d:'Your farm, room and animals close when a timer starts and open again when it ends. Breaks are for walking around. If you play for 10 minutes without studying, I’ll ask if you should be.'},
 {n:4,go:'study',at:'#start',t:'Games on your breaks',d:'Finish a timer and take a break, then tap Break games on the farm. Longer breaks open more games. They close when the break ends.'},
 {n:1,go:'study',at:'#snd',t:'Choose your music',d:'It plays while you study and while you walk around.'},
 {n:6,go:'study',at:'#hues',t:'Change the app color',d:'Pink, red, blue, green or black. Each color has its own icon.'},
 {n:10,go:'study',at:'#helpb',t:'Ask for help any time',d:'Tap the question mark and ask how anything works, in your own words.'},
 {n:1,go:'study',at:'#mute',t:'Sound on or off',d:'Off means no music and no chime.'},
 {n:5,go:'study',at:'#bku',t:'Back up your farm',d:'Your farm lives on this device. Save a backup file now and then, so you can get it back or move it to a new iPad.'},
 {n:1,go:'farm',at:'#joy',t:'Walk around your farm',d:'Push the stick to walk and drag anywhere to look around. Walk up to an animal to pet it.'},
 {n:8,go:'farm',at:'#shopb',t:'Build your farm',d:'Studying earns seeds. Spend them on trees, fences, a barn and more, all with a new look.'},
 {n:1,go:'room',at:'#shopb',t:'Decorate your room',d:'Buy furniture and new room styles. Your animals can live in here too.'},
 {n:9,go:'room',at:'#meb',t:'Make your character look like you',d:'Choose hair, beards, glasses, tattoos and clothes. Piercings now come in gold, silver and black.'},
 {n:1,go:'animals',at:'nav a[href="#animals"]',t:'See all your animals',d:'Tap one to name it, or to move it to the farm, the house or the barn.'},
 {n:2,go:'animals',at:'nav a[href="#animals"]',t:'The animals have a new look',d:'Every one was made again: softer, rounder and cuter.'},
 {n:1,go:'hub',at:'nav a[href="#hub"]',t:'The Study hub is optional',d:'Your lectures, questions, flashcards and tests live here. The game works fine without it.'},
 {n:1,go:'hub',at:'#cn',t:'Add a class',d:'Then open it and upload your lectures. The first time you open a lecture, I can show you around that too.'},
 {n:11,go:'hub',at:'#cn',t:'Folders for each exam',d:'Inside a class, add an exam and put its lectures in it. Then study, flip cards and take tests on just that exam.'},
 {n:12,go:'hub',at:'#todo',t:'Your to-do list',d:'Pick lectures and steps, like active learning on lectures 8 and 9. They tick themselves off as you finish, or you can tick them yourself.'}],
 lecture:[
 {n:1,at:'.step .up',t:'Your lecture file',d:'Upload a PDF, PowerPoint or Word file, or swap in a new one. To keep writing you did in OneNote, bring the page in as a PDF.'},
 {n:8,at:'#hub a[href$="/see"]',t:'Read it, zoom in, write on it',d:'Opens the lecture beside your questions. Pinch the slides or tap + to zoom just the lecture. Tap “Draw on lecture” to write on it.'},
 {n:6,at:'#qq',t:'Write less, get full questions',d:'Write “Clinical signs of” once under a disease, then list its forms. Each one becomes a full question.'},
 {n:4,at:'#focus',t:'Pick what to focus on',d:'Type or tap something like clinical signs. New questions, flashcards and tests will be about that.'},
 {n:5,at:'[data-do=ans]',t:'Get answers and questions',d:'Real answers from your lecture, with the page they came from. Any I can’t find move to the top, where you can type them or have me research online.'},
 {n:7,at:'[data-m=recall]',t:'Active learning',d:'Your lecture opens beside the question. Tap Hide lecture to test yourself from memory. Type, check, then mark it right or wrong. Rate any question good, bad or “doesn’t make sense”, and I learn what to ask.'},
 {n:4,at:'#cards',t:'Flashcards from your lecture',d:'One tap makes clear questions with answers. Your own questions join them once they have an answer, grouped by topic.'},
 {n:2,at:'[data-do=test]',t:'Practice test',d:'Made from your lecture. Written, multiple choice or both. Star a question to make sure it’s on the test.'},
 {n:3,at:'[data-do=save]',t:'Save your own copy',d:'Send it to OneNote or Files as a question list or as bullet points. Treat this app as a workspace, not your main storage.'}]};
window.makeTour=X=>{
 const seen=X.pref.tour??={},top=k=>Math.max(...TOURS[k].map(s=>s.n)),$=s=>document.querySelector(s);
 const el=document.createElement('div');el.id='tour';el.hidden=true;document.body.append(el);
 let steps=[],i=0,name='',target=null,raf=0,dir=1,from='',turn=0;
 const shown=e=>e&&e.getClientRects().length&&getComputedStyle(e).visibility!='hidden';
 const done=()=>{seen[name]=top(name);X.keep();cancelAnimationFrame(raf);el.hidden=true;target=null;steps=[];turn++;if(from)$(from)?.focus?.()};
 const place=()=>{raf=requestAnimationFrame(place);if(!target)return;if(!target.isConnected)target=$(steps[i].at);if(!target)return;
  const r=target.getBoundingClientRect(),p=7,W=innerWidth,H=innerHeight,ring=el.querySelector('.ring'),tip=el.querySelector('.tip'),ar=el.querySelector('.arrow'),x=Math.max(4,r.left-p),y=Math.max(4,r.top-p),w=Math.min(W-4,r.right+p)-x,h=Math.min(H-4,r.bottom+p)-y;
  Object.assign(ring.style,{left:x+'px',top:y+'px',width:w+'px',height:h+'px'});
  const th=tip.offsetHeight,tw=tip.offsetWidth,cx=x+w/2,up=y+h+64+th<H||y<th+64;/* up: the arrow sits below and points up */
  ar.style.left=Math.max(28,Math.min(W-28,cx))-24+'px';ar.style.top=(up?y+h+4:y-56)+'px';ar.classList.toggle('down',!up);
  tip.style.left=Math.max(10,Math.min(W-tw-10,cx-tw/2))+'px';tip.style.top=Math.max(8,Math.min(H-th-8,up?y+h+58:y-58-th))+'px'};
 async function show(){
  const me=++turn,s=steps[i];if(!s)return done();target=null;el.classList.add('wait');
  if(s.go&&(location.hash.slice(1)||'study')!=s.go)location.hash=s.go;
  let e=null;for(let k=0;k<14;k++){await new Promise(r=>setTimeout(r,60));if(me!=turn)return;e=$(s.at);if(k>1&&shown(e))break}
  if(!shown(e)){i+=dir;if(i<0){i=0;dir=1}return show()}
  e.scrollIntoView({block:'center',behavior:'instant'});target=e;
  const last=i==steps.length-1;el.querySelector('.tip').innerHTML=`<p class="soft">${X.fresh?'What’s new, ':''}${i+1} of ${steps.length}</p><h3>${s.t}</h3><p>${s.d}</p><div class="row"><button class="go" data-t="next">${last?'Done':'Next'}</button>${i?'<button data-t="back">Back</button>':''}${last?'':'<button data-t="skip">Skip tour</button>'}</div>`;
  el.classList.remove('wait');el.querySelector('[data-t=next]').focus({preventScroll:true})}
 const go=(k,all)=>{name=k;const v=all?0:seen[k]||0;X.fresh=v>0;steps=TOURS[k].filter(s=>s.n>v);if(!steps.length)return;i=0;dir=1;from=k=='main'?'#tourb':'#tourl';
  el.className='on';el.innerHTML='<div class="ring"></div><svg class="arrow" viewBox="0 0 48 52" aria-hidden="true"><path d="M24 3 44 25H32V49H16V25H4Z"/></svg><div class="tip" role="dialog" aria-modal="true" aria-label="Tour"></div>';el.hidden=false;cancelAnimationFrame(raf);place();show()};
 el.onclick=e=>{const b=e.target.closest('[data-t]')?.dataset.t;if(!b)return;if(b=='yes')return go(name);if(b=='next'){dir=1;i++;show()}else if(b=='back'){dir=-1;i--;show()}else done()};
 addEventListener('keydown',e=>{if(el.hidden||el.className!='on')return;if(e.key=='Escape')done();if(e.key=='Tab'){const l=[...el.querySelectorAll('button')],k=l.indexOf(document.activeElement);e.preventDefault();l[(k+(e.shiftKey?-1:1)+l.length)%l.length]?.focus()}e.stopPropagation()},true);
 /* a small card that asks first and never blocks anything */
 const offer=k=>{if(!el.hidden||(seen[k]||0)>=top(k))return;name=k;const n=seen[k];el.className='ask';el.innerHTML=`<div class="tip" role="status"><p><b>${n?'There’s something new':k=='main'?'Want a quick tour?':'New to this page?'}</b> ${n?'Want to see it?':'I’ll point out what everything does.'}</p><div class="row"><button class="go" data-t="yes">Show me</button><button data-t="no">No thanks</button></div></div>`;el.hidden=false};
 const hide=()=>{if(el.className=='ask'&&!el.hidden)el.hidden=true};
 return{go,check(){if(el.className=='on'&&!el.hidden)return;const h=location.hash.slice(1),k=/^hub\/n[^/]*$/.test(h)?'lecture':!h||h=='study'?'main':'';if(!k||!X.free(k)||(!el.hidden&&name!=k))hide();if(k&&X.free(k))offer(k)}}};
