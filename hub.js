/* Study hub: classes, lectures, the five study steps, and a record of studying and breaks.
   Saved as c<ts> classes, n<ts> lectures (questions inside), k<ts> breaks, g<day> daily counts. */
window.makeHub=X=>{
const {S,put,list,esc,say,dur,day}=X,el=document.querySelector('#hub'),$=s=>el.querySelector(s),RK='hatchfarm1r';
let run=null,sample=null,busy=false,num=10;try{run=JSON.parse(localStorage.getItem(RK))}catch{}
const keepRun=()=>{try{run?localStorage.setItem(RK,JSON.stringify(run)):localStorage.removeItem(RK)}catch{}};
const classes=()=>list('c'),lecs=c=>list('n').filter(n=>n.c==c),scope=id=>id[0]=='c'?lecs(id):S.docs[id]?[{id,...S.docs[id]}]:[];
const edit=(id,p)=>S.docs[id]&&put(id,{...S.docs[id],...p}),uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const mix=a=>{a=[...a];for(let i=a.length;i>1;){const j=Math.floor(Math.random()*i--);[a[i],a[j]]=[a[j],a[i]]}return a};
const count=p=>{const k='g'+day(),o=S.docs[k]||{t:'g',at:Date.now(),made:0,ans:0,right:0};put(k,{...o,...Object.fromEntries(Object.entries(p).map(([a,b])=>[a,(o[a]||0)+b]))})};
const pl=(n,w)=>n+' '+w+(n==1?'':'s'),missed=ns=>ns.reduce((s,n)=>s+n.qs.filter(q=>q.m).length,0);
const STEPS=[['make','Review the lecture'],['recall','Active learning'],['cards','Quizlet cards'],['test','AI test'],['miss','Missed questions']];
const did=(n,k)=>k=='make'?n.qs.length>0:k=='miss'?!!n.done?.test&&!missed([n]):!!n.done?.[k];
const next=n=>missed([n])&&n.done?.test?STEPS[4]:STEPS.find(([k])=>!did(n,k));
const copy=async(t,m)=>{let ok=false;try{await navigator.clipboard.writeText(t);ok=true}catch{const a=document.createElement('textarea');a.value=t;document.body.append(a);a.select();try{ok=document.execCommand('copy')}catch{}a.remove()}say(ok?m:'Copying didn’t work on this device.')};
const back=(h,t)=>`<a class="btn" href="#hub${h?'/'+h:''}">‹ ${esc(t)}</a>`;

/* ---------- AI test ---------- */
const material=ns=>ns.map((n,i)=>`Lecture ${i+1}: ${n.name}\n${n.notes?'Notes:\n'+n.notes.slice(0,Math.floor(40000/ns.length))+'\n':''}${n.qs.length?'My questions and answers:\n'+n.qs.slice(0,Math.floor(300/ns.length)).map(q=>'- '+q.q+' = '+q.a).join('\n'):''}`).join('\n\n');
const ask=ns=>`Make a practice test with ${num} questions from my lecture material below. Use only the material. About two thirds should be multiple choice with 4 options, the rest short answer. Test understanding instead of repeating my questions word for word.
Reply with only a JSON array and nothing else. Each item: {"q":"the question","a":"the correct answer","o":["four options, one exactly the same as the correct answer"],"l":lecture number,"w":"one sentence on why"}. Leave out "o" for short answer.

${material(ns)}`;
function clean(v){if(!Array.isArray(v))v=v?.questions;if(!Array.isArray(v))return[];
 return v.filter(x=>x&&x.q&&x.a!=null).slice(0,40).map(x=>{const r={q:String(x.q),a:String(x.a).trim(),w:x.w?String(x.w):'',l:+x.l||1};const o=Array.isArray(x.o)?[...new Set(x.o.map(s=>String(s).trim()))]:[];if(o.length>1&&o.includes(r.a))r.o=mix(o);return r})}
function parse(t){const s=t.slice(t.indexOf('['),t.lastIndexOf(']')+1);for(const c of[s,s.replace(/[“”]/g,'"')])try{return clean(JSON.parse(c))}catch{}return[]}
function startTest(id,qs){const ns=scope(id);if(!qs.length||!ns.length)return say('That didn’t look like a test. Try again.');
 begin(id,'test',qs.map(q=>({...q,lec:(ns[q.l-1]||ns[0]).id})))}
async function makeTest(id){
 if(busy)return;busy=true;const b=$('[data-do=make]');b.disabled=true;b.textContent='Writing your test…';
 try{const v=clean(await sample.json(ask(scope(id))));busy=false;startTest(id,v)}
 catch(e){if(e?.code=='not_granted'){sample=null;say('Claude isn’t allowed here, so you can copy the request instead.')}else say(e?.code=='rate_limited'?'Too many requests right now. Try again in a few minutes.':'The test didn’t come through. Try again.')}
 busy=false;if($('[data-do=make]'))draw()}
async function explain(it){
 const p=`I'm studying and missed this question.\nQuestion: ${it.q}\nCorrect answer: ${it.a}\n${run.said?'I answered: '+run.said+'\n':''}Explain it simply in under 120 words, then give me one easy way to remember it. Plain text only.`;
 if(!sample)return copy(p,'Copied. Paste it into Claude or ChatGPT.');
 const w=$('#why');w.hidden=false;w.textContent='Thinking…';
 try{const r=await sample(p,{onText:({text})=>w.textContent=text});w.textContent=r.text}catch{w.textContent='The explanation didn’t come through. Try again.'}}

/* ---------- a practice run ---------- */
function begin(id,mode,items){
 if(!items){const ns=scope(id);items=mix(ns.flatMap(n=>n.qs.filter(q=>mode!='miss'||q.m).map(q=>({lec:n.id,id:q.id,q:q.q,a:q.a}))))}
 if(!items.length)return say(mode=='miss'?'No missed questions. Nice work.':'Add some questions first.');
 run={from:id,mode,items,i:0,right:0,total:items.length,show:false,said:'',bad:[]};keepRun();location.hash='hub/run';draw(true)}
function mark(ok){
 const it=run.items[run.i],n=S.docs[it.lec];count({ans:1,right:ok?1:0});
 if(n){let qs=n.qs;
  if(it.id){if(!ok)qs=qs.map(q=>q.id==it.id?{...q,m:1}:q);else if(run.mode=='miss')qs=qs.map(q=>q.id==it.id?{...q,m:0}:q)}
  else if(!ok)qs=[...qs,{id:uid(),q:it.q,a:it.a,m:1,by:'ai'}];
  if(qs!==n.qs)edit(it.lec,{qs})}
 if(ok)run.right++;else{if(!run.bad.includes(it.q))run.bad.push(it.q);if(run.mode=='miss')run.items.push(it)}
 run.i++;run.show=false;run.said='';run.pick=null;
 if(run.i>=run.items.length){for(const l of new Set(run.items.map(x=>x.lec)))if(S.docs[l]&&run.mode!='miss')edit(l,{done:{...S.docs[l].done,[run.mode]:Date.now()}})}
 keepRun();draw(true);el.scrollTop=0}
function runView(){
 if(!run)return home();
 const title=STEPS.find(s=>s[0]==run.mode)[1],bk=back(S.docs[run.from]?run.from:'','Save and leave');
 if(run.i>=run.items.length){const m=missed(scope(run.from));
  return`<h2>${title} done</h2><section class="box mid"><p class="score">${run.mode=='miss'?'All cleared':`${run.right} of ${run.total}`}</p><p>${run.mode=='miss'?'You got every missed question right.':run.bad.length?'The ones you missed are saved for review.':'You got every one right.'}</p>${run.bad.length&&run.mode!='miss'?`<ul>${run.bad.map(q=>`<li>${esc(q)}</li>`).join('')}</ul>`:''}<div class="row">${m?'<button class="go" data-do="redo">Review missed questions</button>':''}<button data-do="end">${m?'Later':'Done'}</button></div></section>`}
 const it=run.items[run.i],mc=it.o&&run.mode=='test',left=run.items.length-run.i;
 return`<div class="row top">${bk}<b>${run.mode=='miss'?left+' left':`${run.i+1} of ${run.items.length}`}</b></div><section class="box"><p class="soft">${title}${S.docs[it.lec]?', '+esc(S.docs[it.lec].name):''}</p><p class="ask">${esc(it.q)}</p>`+
 (mc?`<div class="opts">${it.o.map((o,i)=>`<button data-do="pick" data-i="${i}"${run.show?' disabled':''} class="${run.show?o==it.a?'yes':i===run.pick?'no':'':''}">${esc(o)}${run.show&&o==it.a?' ✓':run.show&&i===run.pick?' ✗':''}</button>`).join('')}</div>`:run.mode=='cards'?'':run.show?(run.said?`<p><b>You said</b><br>${esc(run.said)}</p>`:''):`<label>Your answer, from memory<textarea id="said" rows="3" placeholder="Type it, or say it out loud">${esc(run.said)}</textarea></label>`)+
 (run.show?`${mc?'':`<p class="ans"><b>Answer</b><br>${esc(it.a)}</p>`}${it.w?`<p class="soft">${esc(it.w)}</p>`:''}<p id="why" hidden></p><div class="row">${mc?`<button class="go" data-do="${it.o[run.pick]==it.a?'got':'miss'}">Next</button>`:`<button class="go" data-do="got">I got it</button><button data-do="miss">I missed it</button>`}<button data-do="why">${sample?'Explain this':'Copy for AI help'}</button></div>`
 :mc?'':`<div class="row"><button class="go" data-do="show">${run.mode=='cards'?'Flip card':'Show answer'}</button></div>`)+'</section>'}

/* ---------- pages ---------- */
function days(){const o={},g=k=>o[k]??={s:0,b:0,q:0};list('a').forEach(a=>g(day(new Date(a.at))).s+=a.min);list('k').forEach(b=>g(day(new Date(b.at))).b+=b.min);list('g').forEach(d=>g(d.id.slice(1)).q+=d.ans||0);return o}
function home(){
 const cs=classes(),d=days(),todo=cs.flatMap(c=>lecs(c.id).map(n=>({c,n,s:next(n)}))).filter(x=>x.s).sort((a,b)=>(a.c.exam||'9').localeCompare(b.c.exam||'9')||(b.s[0]=='miss')-(a.s[0]=='miss')||a.n.at-b.n.at);
 const wk=[...Array(7)].map((_,i)=>{const x=new Date;x.setDate(x.getDate()-i);return[i?i==1?'Yesterday':x.toLocaleDateString([],{weekday:'long'}):'Today',d[day(x)]||{s:0,b:0,q:0}]});
 const by={},from=Date.now()-6048e5;list('a').forEach(a=>{if(a.min&&a.at>from)by[a.sub||'No class picked']=(by[a.sub||'No class picked']||0)+a.min});
 return`<h2>Study hub</h2><section class="box" id="now"></section>
 ${run&&run.i<run.items.length?`<section class="box row top"><b>You have ${STEPS.find(s=>s[0]==run.mode)[1].toLowerCase()} in progress</b><a class="btn go" href="#hub/run">Keep going</a></section>`:''}
 ${todo.length?`<section><h3>Do next</h3>${todo.slice(0,3).map(x=>`<a class="line" href="#hub/${x.n.id}"><b>${x.s[1]}${x.s[0]=='miss'?` (${missed([x.n])})`:''}</b><span>${esc(x.c.name)}, ${esc(x.n.name)}</span></a>`).join('')}</section>`:''}
 <section><h3>Classes</h3>${cs.map(c=>{const ns=lecs(c.id),m=missed(ns);return`<a class="line" href="#hub/${c.id}"><b>${esc(c.name)}</b><span>${pl(ns.length,'lecture')}${m?', '+m+' missed':''}${exam(c)}</span></a>`}).join('')||'<p class="soft">Add a class to start. Each lecture gets its own five steps: review, active learning, Quizlet, AI test, missed questions.</p>'}
 <form data-f="class" class="row add"><input type="text" id="cn" maxlength="40" placeholder="Class name" aria-label="Class name" autocomplete="off"><button class="go">Add class</button></form></section>
 <section><h3>This week</h3><div class="wide"><table><tr><th>Day<th>Studied<th>Breaks<th>Questions</tr>${wk.map(([n,x])=>`<tr><td>${n}<td>${x.s?dur(x.s):'–'}<td>${x.b?dur(x.b):'–'}<td>${x.q||'–'}</tr>`).join('')}</table></div>
 ${Object.keys(by).length?`<h3>Time by class</h3><table>${Object.entries(by).sort((a,b)=>b[1]-a[1]).map(([k,v])=>`<tr><td>${esc(k)}<td>${dur(v)}</tr>`).join('')}</table>`:''}</section>`}
const exam=c=>{if(!c.exam)return'';const[y,m,d]=c.exam.split('-'),n=Math.round((new Date(y,m-1,d)-new Date(new Date().toDateString()))/864e5);return n<0?'':n?`, exam in ${pl(n,'day')}`:', exam today'};
function testBox(id){return`<div class="chips c4">${[5,10,15,20].map(n=>`<button data-do="num" data-n="${n}" aria-pressed="${n==num}">${n}</button>`).join('')}</div>`+(sample?`<div class="row"><button class="go" data-do="make">Make my AI test</button></div>`:`<div class="row"><button class="go" data-do="copytest">1. Copy test request</button></div><p class="soft">Paste it into <a href="https://claude.ai/new" target="_blank" rel="noopener">Claude</a> or ChatGPT, copy the whole reply, then paste it here.</p><textarea id="paste" rows="3" aria-label="Paste the AI’s reply" placeholder="Paste the reply here"></textarea><div class="row"><button data-do="pastetest">2. Start the test</button></div>`)+'<p class="soft">AI can get things wrong, so check anything odd against your notes.</p>'}
function klass(id){const c=S.docs[id],ns=lecs(id),q=ns.reduce((s,n)=>s+n.qs.length,0),m=missed(ns);
 return`${back('','Study hub')}<h2>${esc(c.name)}</h2><label class="exam">Exam date<input type="date" id="exam" value="${esc(c.exam||'')}"></label>
 <section><h3>Lectures</h3>${ns.map(n=>{const s=next(n);return`<a class="line" href="#hub/${n.id}"><b>${esc(n.name)}</b><span>${s?'Next: '+s[1].toLowerCase():'All five steps done'}${missed([n])?', '+missed([n])+' missed':''}</span></a>`}).join('')||'<p class="soft">No lectures yet.</p>'}
 <form data-f="lec" class="row add"><input type="text" id="ln" maxlength="60" placeholder="Lecture name or topic" aria-label="Lecture name" autocomplete="off"><button class="go">Add lecture</button></form></section>
 ${q?`<section class="box"><h3>Study the whole class</h3><p class="soft">${pl(q,'question')} across ${pl(ns.length,'lecture')}. Good for exam week.</p><div class="row"><button data-do="run" data-m="recall">Active learning</button><button data-do="run" data-m="cards">Cards</button>${m?`<button data-do="run" data-m="miss">Missed questions (${m})</button>`:''}</div><details><summary>AI test on everything</summary>${testBox(id)}</details></section>`:''}
 <button data-do="del">Delete class</button>`}
function lecture(id){const n={id,...S.docs[id]},c=S.docs[n.c],m=missed([n]),nx=next(n)?.[0];
 const step=(i,body,st)=>{const[k,t]=STEPS[i];return`<section class="box step${nx==k?' nx':''}"><h3><i>${did(n,k)?'✓':i+1}</i>${t}</h3>${st?`<p class="soft">${st}</p>`:''}${body}</section>`},when=k=>n.done?.[k]?'Last done '+new Date(n.done[k]).toLocaleDateString([],{month:'short',day:'numeric'})+'.':'';
 const url=/^https:\/\//.test(n.link||'')?n.link:'';
 return`${back(n.c,c?.name||'Class')}<h2>${esc(n.name)}</h2>`+
 step(0,`<form data-f="q"><label>Question<textarea id="qq" rows="2" placeholder="Ask yourself something from the lecture"></textarea></label><label>Answer<textarea id="qa" rows="2"></textarea></label><div class="row"><button class="go">Add question</button><b>${pl(n.qs.length,'question')}</b></div></form>
 <details><summary>Lecture notes</summary><p class="soft">Optional. Paste them here and the AI test will use them.</p><textarea id="notes" rows="7" maxlength="40000" aria-label="Lecture notes">${esc(n.notes||'')}</textarea></details>
 ${n.qs.length?`<details><summary>See my questions</summary>${n.qs.map(q=>`<div class="qrow"><p><b>${esc(q.q)}</b><br>${esc(q.a)}${q.m?'<br><span class="r4">Missed</span>':''}</p><button data-do="delq" data-q="${q.id}" aria-label="Delete question">Delete</button></div>`).join('')}</details>`:''}`,'Go through the lecture and turn it into questions.')+
 step(1,`<div class="row"><button class="go" data-do="run" data-m="recall">Test myself</button></div>`,when('recall')||'Try to answer your own questions before you look.')+
 step(2,`<div class="row"><button class="go" data-do="run" data-m="cards">Flip cards here</button>${url?`<a class="btn" href="${esc(url)}" target="_blank" rel="noopener">Open in Quizlet</a><button data-do="didcards">I did my Quizlet</button>`:''}</div>
 <details><summary>Connect my Quizlet</summary><label>Link to your Quizlet set<input type="text" id="link" inputmode="url" value="${esc(n.link||'')}" placeholder="https://quizlet.com/…"></label><label>Bring cards in<textarea id="imp" rows="3" placeholder="On the Quizlet website, open your set, choose Export, copy the text and paste it here"></textarea></label><div class="row"><button data-do="imp">Add these cards</button><button data-do="exp">Copy my questions for Quizlet</button></div></details>`,when('cards')||'Use the cards here, or your own Quizlet set.')+
 step(3,testBox(id),when('test'))+
 step(4,m?`<div class="row"><button class="go" data-do="run" data-m="miss">Review ${pl(m,'missed question')}</button></div>`:'',m?'They come back until you get each one right.':'Nothing missed right now. Questions you miss in any step show up here.')+
 `<button data-do="del">Delete lecture</button>`}

/* ---------- drawing and taps ---------- */
const page=()=>location.hash.slice(1).split('/')[1]||'';
function draw(force){
 if(el.hidden)return;const a=document.activeElement;
 if(!force&&(busy||a&&el.contains(a)&&/INPUT|TEXTAREA|SELECT/.test(a.tagName)||page()=='run'))return;
 const p=page(),open=[...el.querySelectorAll('details')].map(d=>d.open),same=draw.p==p;draw.p=p;
 el.innerHTML='<div>'+(p=='run'?runView():p[0]=='c'&&S.docs[p]?klass(p):p[0]=='n'&&S.docs[p]?lecture(p):home())+'</div>';
 if(same&&p!='run')el.querySelectorAll('details').forEach((d,i)=>d.open=!!open[i]);else el.scrollTop=0;
 now.k='';now()}
/* the timer strip on the first page */
function now(){const b=$('#now');if(!b)return;const s=X.state(),k=s.k+classes().length;
 if(k!=now.k){now.k=k;b.innerHTML=s.k=='idle'?`<h3>Start a study session</h3><div class="row"><select id="wh" aria-label="Class"><option value="">No class</option>${classes().map(c=>`<option${c.name==X.pref.sub?' selected':''}>${esc(c.name)}</option>`).join('')}</select><select id="ml" aria-label="Length">${[...new Set([15,25,45,60,90,120,X.pref.min])].sort((a,b)=>a-b).map(m=>`<option value="${m}"${m==X.pref.min?' selected':''}>${dur(m)}</option>`).join('')}</select><button class="go" data-do="study">Start</button></div>`
  :`<div class="row top"><div><b id="nt"></b><p class="soft">${esc(s.t)}</p></div><a class="btn${s.k=='egg'?' go':''}" href="#study">${s.k=='egg'?'Watch it hatch':'Open timer'}</a></div>`}
 if($('#nt'))$('#nt').textContent=s.x}
let sure=0;
const DO={
 study(){X.start(+$('#ml').value,$('#wh').value);now()},
 run(b){begin(page(),b.dataset.m)},num(b){num=+b.dataset.n;el.querySelectorAll('[data-n]').forEach(x=>x.setAttribute('aria-pressed',+x.dataset.n==num))},
 make(){if(!material(scope(page())).includes('\n- ')&&!scope(page()).some(n=>n.notes))return say('Add questions or lecture notes first.');makeTest(page())},
 copytest(){const ns=scope(page());if(!ns.some(n=>n.notes||n.qs.length))return say('Add questions or lecture notes first.');copy(ask(ns),'Copied. Paste it into Claude or ChatGPT.')},
 pastetest(){startTest(page(),parse($('#paste').value))},
 didcards(){const n=S.docs[page()];edit(page(),{done:{...n.done,cards:Date.now()}});draw(true)},
 imp(){const n=S.docs[page()],add=$('#imp').value.split('\n').map(l=>l.split(/\t| [-–] /)).filter(p=>p.length>1&&p[0].trim()).map(([q,...a])=>({id:uid(),q:q.trim(),a:a.join(' - ').trim(),by:'quizlet'}));if(!add.length)return say('No cards found. Each line needs a term, a tab, then the answer.');edit(page(),{qs:[...n.qs,...add].slice(0,500)});say(pl(add.length,'card')+' added.');draw(true)},
 exp(){const q=S.docs[page()].qs;if(!q.length)return say('Add some questions first.');copy(q.map(x=>(x.q+'\t'+x.a).replace(/\n/g,' ')).join('\n'),'Copied. In Quizlet, create a set, choose Import and paste.')},
 delq(b){edit(page(),{qs:S.docs[page()].qs.filter(q=>q.id!=b.dataset.q)});draw(true)},
 del(b){if(Date.now()-sure>4000){sure=Date.now();b.textContent='Tap again to delete it and its questions';return}sure=0;const p=page(),c=S.docs[p].c;if(p[0]=='c')lecs(p).forEach(n=>put(n.id,null));put(p,null);location.hash='hub'+(c?'/'+c:'')},
 pick(b){run.pick=+b.dataset.i;run.said=run.items[run.i].o[run.pick];run.show=true;keepRun();draw(true)},
 show(){run.said=$('#said')?.value.trim()||'';run.show=true;keepRun();draw(true)},got(){mark(true)},miss(){mark(false)},why(){explain(run.items[run.i])},
 redo(){begin(run.from,'miss')},end(){const f=run.from;run=null;keepRun();location.hash='hub/'+(S.docs[f]?f:'')}};
el.onclick=e=>{const b=e.target.closest('[data-do]');if(b)DO[b.dataset.do](b)};
el.onsubmit=e=>{e.preventDefault();const f=e.target.dataset.f,t=Date.now(),v=s=>$(s).value.trim();
 if(f=='class'&&v('#cn')){put('c'+t,{t:'c',name:v('#cn'),at:t});location.hash='hub/c'+t}
 if(f=='lec'&&v('#ln')){put('n'+t,{t:'n',c:page(),name:v('#ln'),at:t,qs:[],notes:'',done:{}});location.hash='hub/n'+t}
 if(f=='q'){if(!v('#qq')||!v('#qa'))return say('Write a question and its answer.');edit(page(),{qs:[...S.docs[page()].qs,{id:uid(),q:v('#qq'),a:v('#qa'),by:'me'}]});count({made:1});draw(true);$('#qq').focus()}};
el.onchange=e=>{const i=e.target.id;if(i=='exam')edit(page(),{exam:e.target.value});if(i=='notes')edit(page(),{notes:e.target.value});if(i=='link'){edit(page(),{link:e.target.value.trim()});draw(true)}};
/* notes are kept while typing, in case the app is closed */
el.oninput=e=>{const p=page(),v=e.target.value;if(e.target.id=='notes'){clearTimeout(DO.t);DO.t=setTimeout(()=>edit(p,{notes:v}),800)}if(e.target.id=='said'&&run){run.said=v;keepRun()}};
if(window.claude?.use)claude.use('sample').then(s=>{sample=s;draw()}).catch(()=>{});
return{draw,now,page}};
