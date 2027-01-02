/* Study hub: classes, lectures, the five study steps, and a record of studying and breaks.
   Saved as c<ts> classes, n<ts> lectures (questions inside), k<ts> breaks, g<day> daily counts.
   A question is {id,q,a,p,st,by,s,m,cm}: p where the answer is in the lecture; st 'no' not in the lecture,
   'out' answered from outside it, 'chk' wording not matched; s starred, m missed, cm times missed on cards. */
window.makeHub=X=>{
const {S,put,list,esc,say,dur,day}=X,el=document.querySelector('#hub'),$=s=>el.querySelector(s),RK='hatchfarm1r';
let run=null,sample=null,dl=null,busy=false,job=null,ready=null;const TF=X.pref.tf=Object.assign({num:10,fmt:'mix',copy:'pdf',lay:'list'},X.pref.tf);try{run=JSON.parse(localStorage.getItem(RK));job=JSON.parse(localStorage.getItem('hatchfarm1j'))}catch{}
const keepRun=()=>{try{run?localStorage.setItem(RK,JSON.stringify(run)):localStorage.removeItem(RK)}catch{}};
const keepJob=j=>{job=j;try{j?localStorage.setItem('hatchfarm1j',JSON.stringify(j)):localStorage.removeItem('hatchfarm1j')}catch{}};
const classes=()=>list('c'),lecs=c=>list('n').filter(n=>n.c==c).sort((a,b)=>a.name.localeCompare(b.name,undefined,{numeric:true})),/* an exam folder is {t:'e', c: class, name, exam: date, off: finished}. A lecture points at its folder with ex */
exams=c=>list('e').filter(e=>e.c==c).sort((a,b)=>(a.exam||'9').localeCompare(b.exam||'9')||a.name.localeCompare(b.name,undefined,{numeric:true})),exOf=n=>n.ex&&S.docs[n.ex]?.c==n.c?S.docs[n.ex]:null,past=d=>!!d&&d<new Date(Date.now()-new Date().getTimezoneOffset()*6e4).toISOString().slice(0,10),overEx=e=>!!e&&(!!e.off||past(e.exam)),
many=id=>id[0]=='c'||id[0]=='e',scope=id=>id[0]=='c'?lecs(id):id[0]=='e'?S.docs[id]?lecs(S.docs[id].c).filter(n=>n.ex==id):[]:S.docs[id]?[{id,...S.docs[id]}]:[];
const edit=(id,p)=>S.docs[id]&&put(id,{...S.docs[id],...p}),uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const mix=a=>{a=[...a];for(let i=a.length;i>1;){const j=Math.floor(Math.random()*i--);[a[i],a[j]]=[a[j],a[i]]}return a};
const count=p=>{const k='g'+day(),o=S.docs[k]||{t:'g',at:Date.now(),made:0,ans:0,right:0};put(k,{...o,...Object.fromEntries(Object.entries(p).map(([a,b])=>[a,(o[a]||0)+b]))})};
const pl=(n,w)=>n+' '+w+(n==1?'':'s'),/* questions about the lecture itself, such as its name or date, are never asked */
off=new Map,offT=q=>{const k=q.q+'|'+q.a;let v=off.get(k);if(v==null){if(off.size>2e4)off.clear();off.set(k,v=BRAIN.admin(q.q,q.a))}return v},fine=q=>q.r!='x'&&!(q.by=='ai'&&offT(q)),missed=ns=>ns.reduce((s,n)=>s+n.qs.filter(q=>q.m&&fine(q)).length,0);
const STEPS=[['make','Lecture and questions'],['recall','Active learning'],['cards','Flashcards'],['test','Practice test'],['miss','Missed questions']];
const did=(n,k)=>k=='make'?n.qs.length>0:k=='miss'?!!n.done?.test&&!missed([n]):!!n.done?.[k];
const next=n=>missed([n])&&n.done?.test?STEPS[4]:STEPS.find(([k])=>!did(n,k));
const copy=async(t,m)=>{let ok=false;try{await navigator.clipboard.writeText(t);ok=true}catch{const a=document.createElement('textarea');a.value=t;document.body.append(a);a.select();try{ok=document.execCommand('copy')}catch{}a.remove()}say(ok?m:'Copying didn’t work on this device.')};
const back=(h,t)=>`<a class="btn" href="#hub${h?'/'+h:''}">‹ ${esc(t)}</a>`;

/* ---------- AI ---------- */
const txt=(n,cap)=>((LF.now(n.id)?LF.text(LF.now(n.id)):'')+(n.notes?'\n\n[My notes]\n'+n.notes:'')).trim().slice(0,cap);
const material=(ns,cap=90000)=>ns.map((n,i)=>`=== Lecture ${i+1}: ${n.name} ===\n${txt(n,Math.floor(cap/ns.length))}`).join('\n\n');
const low=t=>t.startsWith('AI')?t:t[0].toLowerCase()+t.slice(1);
const hasText=ns=>ns.some(n=>txt(n,400).length>40);
/* an answer the app found that only repeats a heading doesn't count as one */
const weak=q=>!!q.a&&!!(q.p||q.st=='chk')&&q.st!='out'&&!BRAIN.real(q.a,q.q),has=q=>!!q.a&&!weak(q);
const open=(n,cap=40)=>n.qs.filter(q=>fine(q)&&(weak(q)||!q.a&&q.st!='no')).slice(0,cap),unknown=(n,only)=>n.qs.filter(q=>!q.a&&q.st=='no'&&fine(q)&&(!only||q.id==only)).slice(0,40);
const LAW='Use only the lecture text below. Do not use outside knowledge, even if you know the answer.';
const REAL='Work out what each question is really asking, using what you know. Then find where the lecture answers it. The answer itself must be stated in the lecture text below. Never add facts the lecture does not have.\nA real answer gives the actual facts (names, signs, numbers, steps). Never answer with only a heading or category such as "Clinical" or "Signs". If the lecture names the topic but does not give the answer, set "a" to null.';
const SRC='"p":"where it is, such as Slide 4 or Page 2","s":"a short exact quote from the lecture that shows it"';
const HARD='Do not ask basic definitions or trivia. Ask what a veterinary exam would: telling similar diseases apart, recognizing a disease from its signs, causes, mechanisms and choosing the right test or treatment. The answer must still be in the lecture. Ask only about the medical or scientific content. NEVER ask about the lecture itself: its name, title, number or date, who taught it, the course, the slides or pages, the learning objectives or the exam.';
const focusOf=id=>String(S.docs[id]?.focus||'').trim().slice(0,200),aim=id=>HARD+(focusOf(id)?`\nFOCUS: the student asked for questions about "${focusOf(id)}". Every new question must be about that. Cover it for every disease or topic in the lecture that it applies to.`:'')+learned();
/* ---------- her ratings ---------- */
/* newest last: {q, r} with r 1 good, -1 bad, 'x' makes no sense. Kept apart from the lectures so deleting one loses nothing */
const rates=()=>Array.isArray(X.pref.rate)?X.pref.rate.filter(x=>x&&typeof x.q=='string'):[],rated=q=>rates().find(x=>norm(x.q)==norm(q))?.r,nonsense=q=>rated(q)=='x';
const taste=()=>{const o={};for(const x of rates()){const k=BRAIN.style(x.q),t=o[k]??={up:0,down:0};x.r==1?t.up++:t.down++}return o};
BRAIN.taste=(q,asked)=>{if(nonsense(q))return-9;const t=taste()[BRAIN.style(q)];if(!t)return 0;const d=t.up-t.down;return d<=-3&&!asked?-9:Math.max(-3,Math.min(3,d))*.5};
const learned=()=>{const l=(r,n)=>rates().filter(x=>x.r===r).slice(-n).map(x=>'- '+x.q.slice(0,200)).join('\n'),g=l(1,8),b=l(-1,8),x=l('x',8);return(g?`\nThe student rated these questions GOOD. Write in this style:\n${g}`:'')+(b?`\nThe student rated these questions BAD. Avoid this style:\n${b}`:'')+(x?`\nThese questions MADE NO SENSE to the student. Work out what was unclear and never write one like them:\n${x}`:'')};
const tasteNote=()=>{const t=Object.entries(taste()).filter(([k])=>k!='other'),up=t.filter(([,x])=>x.up>x.down).map(([k])=>BRAIN.styleName(k)),dn=t.filter(([,x])=>x.down>x.up).map(([k])=>BRAIN.styleName(k));return rates().length?`<details><summary>What I’ve learned from your ratings</summary><p class="soft">${[up.length&&'More of: '+esc(up.join(', '))+'.',dn.length&&'Less of: '+esc(dn.join(', '))+'.'].filter(Boolean).join(' ')||'Nothing stands out yet. Keep rating.'}</p><button type="button" data-do="unrate">Forget my ratings</button></details>`:''};
const rateBar=(q,id='')=>{const r=rated(q);return`<div class="row foc rate" role="group" aria-label="Rate this question">${[['1','Good question'],['-1','Bad question'],['x','Doesn’t make sense']].map(([v,t])=>`<button type="button" data-do="rate" data-r="${v}"${id?` data-q="${id}"`:''} aria-pressed="${String(r)==v}">${t}</button>`).join('')}</div>`};
function prompt(j){const ns=scope(j.id),n=ns[0];
 if(j.kind=='ans'){const q=open(n);return`${REAL}
${q.length?`1. Answer each of my questions. If the lecture does not contain the answer, set "a" to null. Never guess.\n`:''}${j.n?`${q.length?'2. ':''}Write ${j.n} new study questions of your own from the lecture, different from mine, with answers. ${aim(j.id)}\n`:''}Reply with only JSON and nothing else: {"answers":[{"id":"the question's id","a":"answer or null",${SRC}}],"new":[{"q":"question","a":"answer",${SRC}}]}

${n.qs.length?'MY QUESTIONS\n'+(q.length?q:n.qs).map(x=>`${x.id}: ${x.q}`).join('\n')+'\n\n':''}LECTURE
${material([n])}`}
 if(j.kind=='cards'){const q=open(n);return`Make flashcards from my lecture. ${REAL}
Rules for every card:
- The front is one full question that makes sense by itself. Name the disease, drug or structure it is about. Never use a title, a single word, a fragment or a fill in the blank.
- The back is a clear, complete answer: under 25 words, or a short list separated by "; ". Every card must have one.
- One fact or one short list per card. Cover the most important points across the whole lecture, in lecture order.
- "g" is the topic or disease the card belongs to.
${q.length?'\n1. Answer each of my questions. If the lecture does not contain the answer, set "a" to null. Never guess. If one of mine is not a clear question, put a clear version in "q" (for example "RX2" under a disease means "What are 2 treatments for that disease?").\n2. ':'\n'}Write ${j.n} new cards, different from mine. ${aim(j.id)}
Reply with only JSON and nothing else: {"answers":[{"id":"the question's id","q":"clear version, only if needed","a":"answer or null",${SRC}}],"new":[{"g":"topic","q":"question","a":"answer",${SRC}}]}

${n.qs.length?'MY QUESTIONS\n'+n.qs.slice(-150).map(x=>`${x.a?'(done)':x.id}: ${x.g?x.g+' | ':''}${x.q}`).join('\n')+'\n\n':''}LECTURE
${material([n])}`}
 if(j.kind=='out')return`These study questions were not answered in my lecture (${n.name}). Answer them from reliable general knowledge, one to three sentences each. If you are not sure, set "a" to null.
Reply with only JSON and nothing else: {"answers":[{"id":"the question's id","a":"answer or null"}]}

${unknown(n,j.only).map(x=>`${x.id}: ${x.q}`).join('\n')}`;
 const must=musts(ns),k=Math.max(0,TF.num-must.length),mc='multiple choice with 4 options',how={mix:'Mix '+mc+' and written answer, about half each.',mc:'Every question must be '+mc+'.',wr:'Every question is written answer. Leave out "o".'}[TF.fmt];
 return`Make a practice test from my lectures. ${LAW}
${must.length?`Include every question in the list below, keeping its id${TF.fmt=='wr'?'':'. You may turn one into multiple choice'}.\n`:''}${k?`Then write ${k} new questions of your own from the lectures that test understanding. ${aim(j.id)}\n`:''}${how}
Reply with only a JSON array and nothing else. Each item: {"id":"only for questions from my list","q":"question","a":"correct answer","o":["four options, one exactly the same as the correct answer"],"l":lecture number,"w":"one sentence on why"}. Leave out "o" for written answers.

${must.length?'MUST INCLUDE\n'+must.map(x=>`${x.id}: ${x.q}${x.a?' = '+x.a:''}`).join('\n')+'\n\n':''}LECTURES
${material(ns)}`}
/* starred questions are always on the test, then the ones missed most, up to half of what is left */
const all=ns=>ns.flatMap(n=>n.qs.map(q=>({...q,lec:n.id})));
function musts(ns){const q=all(ns).filter(fine),st=q.filter(x=>x.s),ms=q.filter(x=>!x.s&&(x.cm||x.m)).sort((a,b)=>(b.cm||0)-(a.cm||0)||(b.m||0)-(a.m||0));return[...st,...ms.slice(0,Math.max(0,Math.ceil((TF.num-st.length)/2)))]}
const mixO=r=>{const o=Array.isArray(r.o)?[...new Set(r.o.map(s=>String(s).trim()))]:[];return o.length>1&&o.includes(r.a)?mix(o):null};
function clean(v,ns){if(!Array.isArray(v))v=v?.questions;if(!Array.isArray(v))return[];const own=Object.fromEntries(all(ns).map(q=>[q.id,q])),used=new Set,out=[];
 for(const x of v.slice(0,80)){if(!x||!x.q||x.a==null)continue;const k=own[x.id];if(nonsense(k?k.q:x.q))continue;if(!k&&BRAIN.admin(x.q,x.a,(ns[(+x.l||1)-1]||ns[0]).name))continue;if(k){if(used.has(k.id))continue;used.add(k.id)}
  const i={q:k?k.q:String(x.q),a:String(x.a).trim(),w:x.w?String(x.w):'',lec:k?k.lec:(ns[(+x.l||1)-1]||ns[0]).id};if(k)i.id=k.id;const o=TF.fmt!='wr'&&mixO({...x,a:i.a});if(o)i.o=o;else if(k?.a)i.a=k.a;out.push(i)}
 if(!out.length)return[];
 for(const q of musts(ns))if(!used.has(q.id))out.push({id:q.id,lec:q.lec,q:q.q,a:q.a,w:''});
 /* multiple choice only: build missing choices from her other answers; a new question without any is dropped */
 if(TF.fmt=='mc'){const pool=[...new Set([...all(ns),...out].map(x=>x.a).filter(Boolean))];for(const i of out)if(!i.o&&i.a){const w=mix(pool.filter(a=>a!=i.a)).slice(0,3);if(w.length==3)i.o=mix([i.a,...w])}}
 return mix(out.filter(i=>TF.fmt!='mc'||i.o||i.id))}
const norm=s=>String(s).toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');
/* put a reply where it belongs; false means it wasn't usable */
function take(j,v){
 const ns=scope(j.id),n=ns[0];if(!v||!n)return false;
 if(j.kind=='test'){const q=clean(v,ns);if(!q.length)return false;keepJob(null);begin(j.id,'test',q);return true}
 const A=Array.isArray(v.answers)?v.answers:[],N=(j.kind=='ans'||j.kind=='cards')&&Array.isArray(v.new)?v.new:[];if(!A.length&&!N.length)return false;
 const body=norm(txt(n,1e6)),by=Object.fromEntries(A.filter(x=>x?.id).map(x=>[x.id,x]));let got=0,no=0;
 const src=x=>({p:x.p?String(x.p).slice(0,60):'',st:norm(x.s||'').length>7&&body.includes(norm(x.s))?'':'chk',...(x.low?{st:'chk'}:{}),sq:x.s||x.e?String(x.e||x.s).trim().slice(0,260):''});
 const qs=n.qs.map(q=>{const x=by[q.id];if(!x||has(q))return q;let a=x.a==null||/^null$/i.test(x.a)?'':String(x.a).trim();if(a&&j.kind!='out'&&!BRAIN.real(a,q.q))a='';
  if(!a){no++;return{...q,a:'',p:'',sq:'',st:'no',...(j.kind=='out'?{tr:1}:{})}}got++;const w=j.kind=='cards'&&x.q&&!SHEET.clear(q.q)&&SHEET.clear(x.q)?{q:String(x.q).trim()}:{};return j.kind=='out'?{...q,a,p:String(x.p||'Claude’s general knowledge').slice(0,90),u:/^https:\/\//.test(x.u||'')?x.u:'',sq:'',st:'out'}:{...q,...w,a,...src(x)}});
 const have=new Set(qs.map(q=>norm(q.q))),add=N.filter(x=>x?.q&&x.a&&!/^null$/i.test(x.a)&&!nonsense(x.q)&&!BRAIN.admin(x.q,x.a,n.name)&&(j.kind!='cards'||SHEET.clear(x.q))&&!have.has(norm(x.q))&&have.add(norm(x.q))).slice(0,30).map(x=>({id:uid(),q:String(x.q).trim(),a:String(x.a).trim(),by:'ai',...(x.g?{g:String(x.g).trim().slice(0,90)}:{}),...src(x)}));
 edit(j.id,{qs:[...qs,...add].slice(0,500)});keepJob(null);
 say([got&&pl(got,'answer')+' added',no&&(j.kind=='out'?no+' not found':no+' not in your lecture, moved to the top'),add.length&&pl(add.length,j.kind=='cards'?'new card':'new question')].filter(Boolean).join(', ')+'.');draw(true);return true}
async function start(kind,id,n=0,only='',round=0){
 const ns=scope(id);if(busy||!ns.length)return;
 if(kind!='out'&&!hasText(ns))return say('Upload the lecture first, or paste its text into your notes.');
 const j={kind,id,n,only,at:Date.now()};if(!sample)return kind=='out'?online(j,ns):local(j,ns);
 const p=prompt(j);
 busy=true;keepJob(j);draw(true);
 try{const v=await sample.json(p);busy=false;if(!take(j,v)){keepJob(null);say('The reply didn’t make sense. Try again.');draw(true)}else if((kind=='ans'||kind=='cards')&&round<5&&open({id,...S.docs[id]}).length)return start('ans',id,0,'',round+1)}
 catch(e){busy=false;keepJob(null);if(e?.code=='not_granted'){sample=null;draw(true)}if(kind!='out')return local(j,ns);if(!sample)return online(j,ns);say(e?.code=='rate_limited'?'Too many requests right now. Try again in a few minutes.':'That didn’t come through. Try again.');draw(true)}}
/* looking online, only after she taps. The question's main words go to Wikipedia, and nothing else does */
const wiki=async o=>{const c=new AbortController,t=setTimeout(()=>c.abort(),12000);try{const r=await fetch('https://en.wikipedia.org/w/api.php?'+new URLSearchParams({action:'query',format:'json',formatversion:'2',origin:'*',...o}),{signal:c.signal});if(!r.ok)throw Error('http');return(await r.json()).query||{}}finally{clearTimeout(t)}};
const pagesSeen={};
async function lookUp(q){const s=BRAIN.search((q.g&&!norm(q.q).includes(norm(q.g))?q.g+' ':'')+q.q).slice(0,200);if(!s)return null;
 const t=(await wiki({list:'search',srsearch:s,srlimit:'3'})).search||[];
 for(const x of t){const I=pagesSeen[x.pageid]??=BRAIN.page(x.title,(await wiki({prop:'extracts',explaintext:'1',exsectionformat:'wiki',pageids:String(x.pageid)})).pages?.[0]?.extract||'');
  const r=I.N&&BRAIN.answer(I,q.q,x.title);if(r&&!r.low)return{id:q.id,a:r.a,p:'Wikipedia, '+x.title,u:'https://en.wikipedia.org/?curid='+x.pageid}}
 return{id:q.id,a:null}}
async function online(j,ns){const l=unknown(ns[0],j.only);if(!l.length||busy)return;busy=true;keepJob(j);draw(true);const got=[];let bad=0;
 /* one at a time with a short rest, so Wikipedia doesn't turn her away. Any it didn't get to stay as they were */
 for(const q of l){if(bad>1)break;try{got.push(await lookUp(q)||{id:q.id,a:null});bad=0}catch{bad++}await new Promise(r=>setTimeout(r,250))}
 busy=false;keepJob(null);if(!got.length||!take(j,{answers:got}))say(navigator.onLine===false?'You’re offline. Connect to the internet and try again.':'I couldn’t get online to look. Try again in a minute.');draw(true)}
/* without Claude, the app reads the lecture itself (brain.js): same buttons, nothing to copy, nothing leaves the device */
let seenI={};const indexOf=n=>{const f=LF.now(n.id),t=(f?LF.text(f).length:0)+'|'+(n.notes||'');if(seenI[n.id]?.t!=t)seenI[n.id]={t,I:BRAIN.index([...(f?BRAIN.units(f.pages,f.unit):[]),...(n.notes?BRAIN.units([n.notes],'').map(u=>({...u,p:'My notes',pi:-1})):[])],n.name)};return seenI[n.id].I};
function local(j,ns){try{
 if(j.kind=='ans'||j.kind=='cards'){const n=ns[0],I=indexOf(n),old=n.qs.map(q=>q.q),nw=j.n?BRAIN.cards(I,j.n,old,n.name,focusOf(j.id)):[],ab=BRAIN.about(focusOf(j.id));if(j.kind=='ans'&&nw.length<j.n&&!ab)nw.push(...BRAIN.write(I,j.n-nw.length,[...old,...nw.map(x=>x.q)]));
  if(j.n&&ab&&!nw.length&&!open(n).length)return say(`I couldn’t find anything new about “${focusOf(j.id)}” in this lecture. Try other words, or clear the focus.`);const v={answers:open(n,500).map(q=>({id:q.id,a:null,...BRAIN.answer(I,q.q,n.name)})),new:nw.map(({q,a,p,s,g,e})=>({q,a,p,s,e,...(typeof g=='string'&&!/^(def|do|num|gap|list)$/.test(g)?{g}:{})}))};
  if(!v.answers.length&&!v.new.length&&n.qs.length)return say('I couldn’t find any more clear questions in this lecture. Adding notes helps.');if(!take(j,v)){say('There isn’t enough text in this lecture to make questions. Adding notes helps.')}return}
 if(j.kind=='test'){const must=musts(ns),k=Math.max(0,TF.num-must.length),v=must.map(q=>{const n=ns.find(n=>n.id==q.lec),r=q.a?null:BRAIN.answer(indexOf(n),q.q,n.name);return{id:q.id,q:q.q,a:q.a||r?.a||'',l:ns.indexOf(n)+1}});
  /* share the new questions between the lectures, then fill any gap from the ones with more to say */
  const fo=focusOf(j.id),by=ns.map(n=>{const ab=BRAIN.about(fo),I=indexOf(n),mine=must.map(q=>q.q),c=mix(BRAIN.cards(I,k*2,mine,n.name,fo)),had=Object.fromEntries(n.qs.map(q=>[norm(q.q),q])),own=ab?mix(n.qs.filter(q=>q.a&&fine(q)&&!mine.includes(q.q)&&SHEET.clear(q.q)&&ab(q.q,q.g||''))).map(q=>({q:q.q,a:q.a,p:q.p,s:''})):[],seen=new Set;
    return[...c,...own,...BRAIN.write(I,k,[...mine,...c.map(x=>x.q)]).filter(x=>!ab||ab(x.q+' '+x.a))].filter(x=>!seen.has(norm(x.q))&&seen.add(norm(x.q))&&(TF.fmt!='mc'||x.w)).map(x=>({...x,id:had[norm(x.q)]?.id})).filter(x=>!nonsense(x.q))}),nw=[];for(let r=0;nw.length<k&&by.some(b=>b[r]);r++)by.forEach((b,i)=>{if(b[r]&&nw.length<k)nw.push({...b[r],l:i+1})});
  nw.forEach((x,i)=>v.push({...(x.id?{id:x.id}:{}),q:x.q,a:x.a,l:x.l,w:x.s?(x.p?x.p+': ':'')+x.s:'',...(x.w&&(TF.fmt=='mc'||TF.fmt=='mix'&&i%2==0)?{o:[x.a,...x.w]}:{})}));
  if(!v.length&&fo)return say(`I couldn’t find enough about “${fo}” for a test. Try other words, or clear the focus.`);if(v.length&&take(j,v)){if(fo&&v.length<TF.num)say(`That’s all I found about “${fo}”: ${pl(v.length,'question')}.`);return}say('There isn’t enough text here to make a test. Add questions or notes first.')}
 }catch(e){console.error(e);say('That didn’t work. Try again.')}}

const NAMES={cards:'your flashcards',ans:'answers from your lecture',out:'answers from outside your lecture',test:'your test'};
/* waiting for a reply: only Claude needs one, the app's own reader is instant */
const jobBox=id=>!job||job.id!=id||!busy?'':`<section class="box nx"><b>${sample?'AI is working on '+NAMES[job.kind]:'Looking online'}…</b><p class="soft">This can take a minute.</p></section>`;
async function explain(it){
 const p=`I'm studying and missed this question.\nQuestion: ${it.q}\nCorrect answer: ${it.a}\n${run.said?'I answered: '+run.said+'\n':''}Explain it simply in under 120 words, then give me one easy way to remember it. Plain text only.`;
 const w=$('#why');w.hidden=false;
 if(!sample){const n=S.docs[it.lec],r=n&&BRAIN.passage(indexOf({id:it.lec,...n}),it.q,it.a);w.innerHTML=r?`<b>In your lecture${r.p?', '+esc(r.p):''}</b><br>${esc(r.t)}`:'I couldn’t find this in your lecture’s text.';return}
 w.textContent='Thinking…';
 try{const r=await sample(p,{onText:({text})=>w.textContent=text});w.textContent=r.text}catch{w.textContent='The explanation didn’t come through. Try again.'}}

/* ---------- a practice run ---------- */
/* what a card shows: the question, or a fuller one if it was saved as a bare line under a title */
const front=q=>q.g&&!SHEET.clear(q.q)&&q.by!='quizlet'?SHEET.ask(q.q,q.g):q.q;
/* lists are easier to check one under the other */
const back2=a=>{const l=String(a).split(/;\s+|\n+/).filter(x=>x.trim());return l.length>1?`<ul>${l.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:esc(a)};
function begin(id,mode,items,star){
 if(!items){const ns=scope(id);
  /* nothing is asked without an answer to check against. The app's own reader fills in what it can first */
  if(mode!='miss'&&!sample)for(const n of ns)if(open(n).length&&hasText([n]))local({kind:'ans',id:n.id,n:0},[n]);
  const l=scope(id).flatMap(n=>SHEET.group(n.qs).flat().map(q=>({...q,lec:n.id}))).filter(q=>(mode!='miss'||q.m)&&(!star||q.s)&&fine(q)),able=l.filter(has),cut=l.length-able.length;
  if(l.length&&!able.length)return say('These questions don’t have answers yet. Get or type the answers first.');
  items=able.map(q=>({lec:q.lec,id:q.id,q:front(q),a:q.a,p:q.p,st:q.st,g:q.g,u:q.u,sq:q.sq}));if(mode=='miss')items=mix(items);else if(cut)say(pl(cut,'question')+' left out because '+(cut==1?'it has':'they have')+' no answer yet.')}
 if(!items.length)return say(mode=='miss'?'No missed questions. Nice work.':'Add some questions first.');
 run={from:id,mode,items,i:0,right:0,total:items.length,show:false,said:'',bad:[]};keepRun();location.hash='hub/run';draw(true)}
function mark(ok){
 const it=run.items[run.i],n=S.docs[it.lec];count({ans:1,right:ok?1:0});
 if(n){let qs=n.qs;
  if(it.id){if(!ok)qs=qs.map(q=>q.id==it.id?{...q,m:1,...(run.mode=='cards'?{cm:(q.cm||0)+1}:{})}:q);else if(run.mode=='miss')qs=qs.map(q=>q.id==it.id?{...q,m:0}:q)}
  else if(!ok)qs=[...qs,{id:uid(),q:it.q,a:it.a,m:1,by:'ai'}];
  if(qs!==n.qs)edit(it.lec,{qs})}
 if(ok)run.right++;else{if(!run.bad.includes(it.q))run.bad.push(it.q);if(run.mode=='miss')run.items.push(it)}
 run.i++;run.show=false;run.said='';run.pick=null;finish();keepRun();draw(true);el.scrollTop=0}
function finish(){if(run.i>=run.items.length){for(const l of new Set(run.items.map(x=>x.lec)))if(S.docs[l]&&run.mode!='miss')edit(l,{done:{...S.docs[l].done,[run.mode]:Date.now()}});let t=0;for(const l of new Set(run.items.map(x=>x.lec)))if(tick(l,run.mode))t++;if(t)say('Ticked off your to-do list.')}}
const from=q=>q.st=='out'?`<p class="soft">Not from your lecture. Source: ${q.u?`<a href="${esc(q.u)}" target="_blank" rel="noopener">${esc(q.p)}</a>`:esc(q.p||'outside your lecture')}. Check it before you rely on it.</p>`:q.st=='no'?'<p class="soft">Not in your lecture</p>':q.a&&(q.p||q.st)?`<p class="soft">${q.p?'From '+esc(q.p):''}${q.p&&q.sq&&norm(q.sq)!=norm(q.a)?`: “${esc(q.sq)}”`:''}${q.st=='chk'?`${q.p?'. ':''}This is the closest match, so double-check it.`:''}</p>`:'';
/* the lecture beside the question. In active learning and missed questions it's there from the start, unless she hid it.
   For flashcards and tests it opens only after she answers. It never jumps to the answer's page until she has checked.
   She can pick another lecture in the class, such as the copy with her writing on it, and that choice is kept */
let bookOn=false,bookP=null;
const books=it=>{const n=S.docs[it?.lec];return n?lecs(n.c).filter(x=>x.file||x.notes):[]},bookId=it=>{const l=books(it),w=(TF.bk||{})[it.lec];return(l.find(x=>x.id==w)||l.find(x=>x.id==it.lec)||l[0])?.id};
const bookTyped=()=>run&&(run.mode=='recall'||run.mode=='miss'),bookCan=()=>!!run&&(bookTyped()||run.show),bookWant=()=>bookTyped()?TF.side!==0:bookOn;
const bookOpen=()=>bookWant()&&bookCan()&&run.i<run.items.length&&page()=='run'&&!!bookId(run.items[run.i]);
const bookPage=it=>{let p=it.p;if(!/\d/.test(p||'')&&S.docs[it.lec])p=BRAIN.passage(indexOf({id:it.lec,...S.docs[it.lec]}),it.q,it.a)?.p;const m=/(?:page|slide)s?\s*(\d+)/i.exec(p||'');return m?+m[1]:0};
const bookView=it=>{const l=books(it),id=bookId(it);return`<div class="side" id="lecv">${l.length>1?`<label>Lecture<select id="bkw">${l.map(x=>`<option value="${x.id}"${x.id==id?' selected':''}>${esc(x.name)}</option>`).join('')}</select></label>`:''}${zoomBar()}<div id="paper" tabindex="0" aria-label="Lecture"></div></div>`};
async function bookFill(old){
 const it=run.items[run.i],id=bookId(it),b=$('#paper');LF.tool.on=false;
 const go=()=>{if(!run?.show||run.items[run.i]!==it)return;$('#paper').ask=it.q;const n=id==it.lec?bookPage(it):0,k=n&&$('#paper')?.children[n-1];if(k){const q=$('#paper');q.scrollTop+=k.getBoundingClientRect().top-q.getBoundingClientRect().top-10}};
 if(old&&old.full&&old.lec==id){const t=old.at||0,l=old.ax||0;old.classList.remove('drawing');b.replaceWith(old);old.scrollTop=t;old.scrollLeft=l;bookP=old;if(old.ask!=it.q)go();return}
 b.lec=id;bookP=b;LF.zoomable(b);b.onscroll=()=>{b.at=b.scrollTop;b.ax=b.scrollLeft};if(LF.now(id)===undefined)b.textContent='Opening the lecture…';
 const f=await LF.get(id);if(!b.isConnected)return;
 if(!f){b.textContent=S.docs[id].notes||'This lecture’s file isn’t on this device. Upload it again on the lecture’s page.';return}
 try{await LF.view(f,b);b.full=true;if(b.isConnected){const now=run?.items[run.i];if(now===it)go();else if(now&&bookOpen())bookFill(b)}}catch{b.textContent='Couldn’t show this file.'}}
function runView(){
 if(!run)return home();
 const title=STEPS.find(s=>s[0]==run.mode)[1],bk=back(S.docs[run.from]?run.from:'','Save and leave');
 if(run.i>=run.items.length){const m=missed(scope(run.from));
  return`<h2>${title} done</h2><section class="box mid"><p class="score">${run.mode=='miss'?'All cleared':`${run.right} of ${run.total}`}</p><p>${run.mode=='miss'?'You got every missed question right.':run.bad.length?'The ones you missed are saved for review.':'You got every one right.'}</p>${run.bad.length&&run.mode!='miss'?`<ul>${run.bad.map(q=>`<li>${esc(q)}</li>`).join('')}</ul>`:''}<div class="row">${m?'<button class="go" data-do="redo">Review missed questions</button>':''}<button data-do="end">${m?'Later':'Done'}</button></div>${scope(run.from).some(unsaved)?'<p class="soft">This changed your lecture. Remember to save your copy.</p>':''}</section>`}
 const it=run.items[run.i],mc=it.o&&run.mode=='test',left=run.items.length-run.i;
 const B=bookOpen();return`<div class="row top">${bk}<b>${run.mode=='miss'?left+' left':`${run.i+1} of ${run.items.length}`}</b>${bookCan()&&books(it).length?`<button data-do="book" aria-pressed="${B}">${B?'Hide lecture':'Show lecture'}</button>`:''}</div>${B?'<div class="split rb">':''}<section class="box"><p class="soft">${title}${S.docs[it.lec]?', '+esc(S.docs[it.lec].name):''}</p>${it.g?`<p class="topic">${esc(it.g)}</p>`:''}<p class="ask">${esc(it.q)}</p>`+
 (mc?`<div class="opts">${it.o.map((o,i)=>`<button data-do="pick" data-i="${i}"${run.show?' disabled':''} class="${run.show?o==it.a?'yes':i===run.pick?'no':'':''}">${esc(o)}${run.show&&o==it.a?' ✓':run.show&&i===run.pick?' ✗':''}</button>`).join('')}</div>`:run.mode=='cards'?'':run.show?(run.said?`<p><b>You said</b><br>${esc(run.said)}</p>`:''):`<label>Your answer, from memory<textarea id="said" rows="3" placeholder="Type your answer">${esc(run.said)}</textarea></label>`)+
 (run.show?`${mc?'':it.a?`<div class="ans"><b>Answer</b><br>${back2(it.a)}</div>${from(it)}`:'<p class="ans">No answer saved for this one. Mark it from what you know.</p>'}${it.w?`<p class="soft">${esc(it.w)}</p>`:''}<p id="why" hidden></p><div class="row">${mc?`<button class="go" data-do="${it.o[run.pick]==it.a?'got':'miss'}">Next</button>`:`<button class="go" data-do="got">Right</button><button class="go bad" data-do="miss">Wrong</button>`}<button data-do="why">${sample?'Explain this':'Show me the sentence'}</button></div>`
 :mc?'':`<div class="row"><button class="go" data-do="show">${run.mode=='cards'?'Flip card':'Check my answer'}</button></div>`)+`<div class="how"><p class="soft">How is this question?</p>${rateBar(it.q)}</div></section>${B?bookView(it)+'</div>':''}`}

/* ---------- pages ---------- */
function days(){const o={},g=k=>o[k]??={s:0,b:0,q:0};list('a').forEach(a=>g(day(new Date(a.at))).s+=a.min);list('k').forEach(b=>g(day(new Date(b.at))).b+=b.min);list('g').forEach(d=>g(d.id.slice(1)).q+=d.ans||0);return o}
/* her to-do list: one saved note, {n: lecture, m: step, d: ticked} or {x: her own words, d}. Finishing a step ticks its line by itself */
const JOBS=[['read','Go over the lecture'],...STEPS.slice(1)],jobs=()=>Array.isArray(S.docs.todo?.items)?S.docs.todo.items:[],setJobs=l=>put('todo',{t:'l',at:S.docs.todo?.at||Date.now(),items:l.slice(0,300)});
const tick=(lec,m)=>{const l=jobs();if(l.some(x=>x.n==lec&&x.m==m&&!x.d)){setJobs(l.map(x=>x.n==lec&&x.m==m?{...x,d:x.d||Date.now()}:x));return true}};
function todoBox(){const l=jobs(),left=l.filter(x=>!x.d).length,of=c=>[...exams(c.id).filter(e=>!overEx(e)).map(e=>[c.name+', '+e.name,scope(e.id)]),[c.name,lecs(c.id).filter(n=>!exOf(n))]].filter(g=>g[1].length),G=classes().flatMap(of);
 const row=x=>{const n=S.docs[x.n],t=x.x||(JOBS.find(j=>j[0]==x.m)?.[1]||'Study')+': '+(n?.name||x.nm||'deleted lecture');return`<div class="todo${x.d?' dn':''}"><label><input type="checkbox" data-td="${esc(x.id)}"${x.d?' checked':''}><span>${esc(t)}</span></label>${n&&!x.d?`<a class="btn" href="#hub/${esc(x.n)}" aria-label="Open ${esc(n.name)}">Open</a>`:''}<button data-do="tdel" data-q="${esc(x.id)}" aria-label="Remove ${esc(t)}">✕</button></div>`};
 return`<section class="box" id="todo"><h3>My to-do list</h3>${l.length?`<p class="soft" aria-live="polite">${left?`${l.length-left} of ${l.length} done`:'All done! You hit everything.'}</p><progress max="${l.length}" value="${l.length-left}" aria-label="To-do list progress"></progress>${[...l.filter(x=>!x.d),...l.filter(x=>x.d)].map(row).join('')}${left<l.length?'<button data-do="tclr">Clear finished</button>':''}`:'<p class="soft">Pick the lectures and what you want to do with them. Study steps tick themselves off when you finish.</p>'}
 ${G.length?`<details id="tadd"><summary>Add lectures to my list</summary><form data-f="todo"><h4>Which lectures?</h4><div class="pick">${G.map(([t,ns])=>`<b>${esc(t)}</b>${ns.map(n=>`<label class="row chk"><input type="checkbox" data-tl="${n.id}">${esc(n.name)}</label>`).join('')}`).join('')}</div><h4>What do you want to do?</h4>${JOBS.map(([k,t])=>`<label class="row chk"><input type="checkbox" data-tm="${k}"${k=='recall'?' checked':''}>${t}</label>`).join('')}<button class="go">Add to my list</button></form></details>`:''}
 <form data-f="tx" class="row add"><input type="text" id="tx" maxlength="120" placeholder="Or type anything" aria-label="To-do item" autocomplete="off"><button>Add</button></form></section>`}
function home(){
 const cs=classes(),d=days(),todo=cs.flatMap(c=>lecs(c.id).filter(n=>!overEx(exOf(n))).map(n=>({c,n,s:next(n),d:exOf(n)?.exam||c.exam||'9'}))).filter(x=>x.s).sort((a,b)=>a.d.localeCompare(b.d)||(b.s[0]=='miss')-(a.s[0]=='miss')||a.n.at-b.n.at);
 const wk=[...Array(7)].map((_,i)=>{const x=new Date;x.setDate(x.getDate()-i);return[i?i==1?'Yesterday':x.toLocaleDateString([],{weekday:'long'}):'Today',d[day(x)]||{s:0,b:0,q:0}]});
 const by={},from=Date.now()-6048e5;list('a').forEach(a=>{if(a.min&&a.at>from)by[a.sub||'No class picked']=(by[a.sub||'No class picked']||0)+a.min});
 return`<h2>Study hub</h2><section class="box" id="now"></section>
 ${todoBox()}
 ${run&&run.i<run.items.length?`<section class="box row top"><b>You have ${low(STEPS.find(s=>s[0]==run.mode)[1])} in progress</b><a class="btn go" href="#hub/run">Keep going</a></section>`:''}
 ${busy&&job&&S.docs[job.id]?`<a class="line" href="#hub/${job.id}"><b>AI is working</b><span>${esc(S.docs[job.id].name)}</span></a>`:''}
 ${todo.length?`<section><h3>Do next</h3>${todo.slice(0,3).map(x=>`<a class="line" href="#hub/${x.n.id}"><b>${x.s[1]}${x.s[0]=='miss'?` (${missed([x.n])})`:''}</b><span>${esc(x.c.name)}${exOf(x.n)?', '+esc(exOf(x.n).name):''}, ${esc(x.n.name)}</span></a>`).join('')}</section>`:''}
 <section><h3>Classes</h3>${cs.map(c=>{const ns=lecs(c.id),m=missed(ns);return`<a class="line" href="#hub/${c.id}"><b>${esc(c.name)}</b><span>${pl(ns.length,'lecture')}${m?', '+m+' missed':''}${(e=>e?exam(e).replace('exam',()=>esc(e.name)):exam(c))(exams(c.id).find(e=>e.exam&&!overEx(e)))}</span></a>`}).join('')||'<p class="soft">Add a class to start. Then upload your lectures. Each one gets five steps: questions, active learning, flashcards, practice test, missed questions.</p>'}
 <form data-f="class" class="row add"><input type="text" id="cn" maxlength="40" placeholder="Class name" aria-label="Class name" autocomplete="off"><button class="go">Add class</button></form></section>
 ${oneBox()}
 <section><h3>This week</h3><div class="wide"><table><tr><th>Day<th>Studied<th>Breaks<th>Questions</tr>${wk.map(([n,x])=>`<tr><td>${n}<td>${x.s?dur(x.s):'–'}<td>${x.b?dur(x.b):'–'}<td>${x.q||'–'}</tr>`).join('')}</table></div>
 ${Object.keys(by).length?`<h3>Time by class</h3><table>${Object.entries(by).sort((a,b)=>b[1]-a[1]).map(([k,v])=>`<tr><td>${esc(k)}<td>${dur(v)}</tr>`).join('')}</table>`:''}</section>`}
const exam=c=>{if(!c.exam)return'';const[y,m,d]=c.exam.split('-'),n=Math.round((new Date(y,m-1,d)-new Date(new Date().toDateString()))/864e5);return n<0?'':n?`, exam in ${pl(n,'day')}`:', exam today'};
const opt=(k,l)=>`<div class="chips c${l.length}">${l.map(([v,t])=>`<button data-do="tf" data-k="${k}" data-v="${v}" aria-pressed="${TF[k]==v}">${t}</button>`).join('')}</div>`;
function testBox(id){const ns=scope(id),fx=many(id)?focusBox(id):focusNote(id),q=all(ns),st=q.filter(x=>x.s).length,ms=musts(ns).length-st;
 return fx+opt('fmt',[['wr','Written'],['mc','Multiple choice'],['mix','Both']])+opt('num',[5,10,15,20].map(n=>[n,n+' questions']))+`<p class="soft">${st||ms?`Includes ${[st&&pl(st,'starred question'),ms&&ms+' you miss most'].filter(Boolean).join(' and ')}, plus new ones from your lecture.`:'These are made from your lecture. Star a question to make sure it’s on the test.'}</p><div class="row"><button class="go" data-do="test">Make my practice test</button></div>`}
const drop=(t,m)=>`<label class="btn up">${t}<input type="file" data-up="1"${m?' multiple':''} accept=".pdf,.pptx,.docx,.txt,.md,image/*,application/pdf"></label>`;
/* the question list: star, mark missed, and the answer kept out of sight until asked for */
const rows=n=>SHEET.group(n.qs.filter(q=>q.r=='x'||fine(q))).map((l,i,G)=>(l[0].g||G.length>1?`<h4>${esc(l[0].g||'Other questions')}</h4>`:'')+l.map(row).join('')).join(''),row=q=>`<div class="qrow"><button class="star" data-do="star" data-q="${q.id}" aria-pressed="${!!q.s}" aria-label="Star this question">${q.s?'★':'☆'}</button><details><summary>${esc(q.q)}${q.by=='ai'?' <i class="tagx">Made for me</i>':''}${q.m?' <i class="tagx r4">Missed</i>':''}${q.r=='x'?' <i class="tagx">Doesn’t make sense</i>':q.st=='no'&&!q.a?' <i class="tagx">Not in lecture</i>':''}</summary>${q.r=='x'?`<label>Reword it to bring it back<textarea rows="2" data-w="${q.id}">${esc(q.q)}</textarea></label>`:''}<label>Answer<textarea rows="2" data-a="${q.id}" placeholder="No answer yet">${esc(q.a||'')}</textarea></label>${from(q)}<div class="row"><button data-do="flag" data-q="${q.id}">${q.m?'Clear missed':'Mark as missed'}</button><button data-do="delq" data-q="${q.id}">Delete</button></div>${rateBar(q.q,q.id)}</details></div>`;
const lecLine=n=>{const s=next(n);return`<a class="line" href="#hub/${n.id}"><b>${esc(n.name)}</b><span>${s?'Next: '+low(s[1]):'All five steps done'}${n.file?'':', no file'}${missed([n])?', '+missed([n])+' missed':''}</span></a>`};
const lecAdd='<form data-f="lec" class="row add"><input type="text" id="ln" maxlength="60" placeholder="Or type a lecture name" aria-label="Lecture name" autocomplete="off"><button class="go">Add lecture</button></form>';
const study=(id,ns,t,sub)=>{const q=ns.reduce((s,n)=>s+n.qs.length,0),m=missed(ns);return q?`<section class="box"><h3>${t}</h3><p class="soft">${pl(q,'question')} across ${pl(ns.length,'lecture')}. ${sub}</p><div class="row"><button${id[0]=='e'?' class="go"':''} data-do="run" data-m="recall">Active learning</button><button data-do="run" data-m="cards">Flashcards</button>${all(ns).some(x=>x.s)?'<button data-do="run" data-m="recall" data-s="1">Starred only</button>':''}${m?`<button data-do="run" data-m="miss">Missed questions (${m})</button>`:''}</div><details><summary>Practice test on ${id[0]=='e'?'this exam':'everything'}</summary>${testBox(id)}</details></section>`:''};
function klass(id){const c=S.docs[id],ns=lecs(id),E=exams(id),on=E.filter(e=>!overEx(e)),done=E.filter(overEx),loose=ns.filter(n=>!exOf(n)),n1=E.length+1;
 const line=e=>{const l=scope(e.id),m=missed(l),left=l.filter(next).length;return`<a class="line fold" href="#hub/${e.id}"><b>${esc(e.name)}</b><span>${pl(l.length,'lecture')}${m?', '+m+' missed':''}${l.length&&!left?', all done':''}${exam(e)}</span></a>`};
 return`${back('','Study hub')}<h2>${esc(c.name)}</h2>${jobBox(id)}${E.length?'':`<label class="exam">Exam date<input type="date" id="exam" value="${esc(c.exam||'')}"></label>`}
 <section id="exs"><h3>Exams</h3>${on.map(line).join('')}${done.length?`<details><summary>Finished exams (${done.length})</summary>${done.map(line).join('')}</details>`:''}${E.length?'':'<p class="soft">Make a folder for each exam and put its lectures inside. Then you can study one exam at a time.</p>'}
 <form data-f="ex" class="row add"><input type="text" id="xn" maxlength="40" value="Exam ${n1}" aria-label="Exam name" autocomplete="off"><label class="exam">Date<input type="date" id="xd"></label><button${E.length?'':' class="go"'}>Add exam</button></form></section>
 <section><h3>${E.length?'Lectures not in an exam':'Lectures'}</h3><div class="row">${drop('Upload lectures',1)}</div><p class="soft">PDF, PowerPoint, Word or text. Each file becomes a lecture with the same name. Keep your own copy too.</p>${upBox(id)}${loose.map(lecLine).join('')}${lecAdd}</section>
 ${study(id,ns,'Study the whole class',E.length?'Every exam together. Good for a final.':'Good for exam week.')}
 ${oneBox()}
 <button data-do="del">Delete class</button>`}
/* one exam: only its lectures, questions, cards, tests and missed questions */
function folder(id){const e=S.docs[id],c=S.docs[e.c],ns=scope(id),rest=lecs(e.c).filter(n=>n.ex!=id).sort((a,b)=>!!exOf(a)-!!exOf(b)),gone=past(e.exam);
 return`${back(e.c,c?.name||'Class')}<h2>${esc(e.name)}</h2>${jobBox(id)}<div class="row"><label class="exam">Name<input type="text" id="rn" maxlength="40" value="${esc(e.name)}" autocomplete="off"></label><label class="exam">Exam date<input type="date" id="exam" value="${esc(e.exam||'')}"></label></div>
 ${overEx(e)?`<p class="warn">${e.off?'You finished this exam.':'This exam’s date has passed.'} Its lectures are out of Do next, but everything is still here.</p>`:''}
 ${study(id,ns,'Study for '+esc(e.name),'Only the lectures in this folder.')}
 <section><h3>Lectures</h3><div class="row">${drop('Upload lectures here',1)}</div>${upBox(id)}${ns.map(lecLine).join('')||'<p class="soft">Nothing here yet. Upload lectures, or move in ones you already have.</p>'}${lecAdd}
 ${rest.length?`<details id="mv"${ns.length?'':' open'}><summary>Move lectures in</summary><form data-f="mv">${rest.map(n=>`<label class="row chk"><input type="checkbox" data-mv="${n.id}">${esc(n.name)}${exOf(n)?` <i class="tagx">${esc(exOf(n).name)}</i>`:''}</label>`).join('')}<div class="row"><button class="go">Move to ${esc(e.name)}</button></div></form></details>`:''}</section>
 ${oneBox()}
 <div class="row">${gone&&!e.off?'':`<button data-do="exoff">${e.off?'Not finished yet':'I took this exam'}</button>`}<button data-do="exdel">Delete folder, keep lectures</button></div>`}
/* The app is only a workspace. A lecture counts as unsaved when what a copy would hold has changed since the last one */
const sig=id=>{let h=5381;for(const c of JSON.stringify(sheet(id,'list'))+(S.docs[id].file?.name||'')+(S.docs[id].ink||''))h=(h*33^c.charCodeAt(0))>>>0;return h},unsaved=n=>(n.qs.length||n.notes||n.file)&&n.copy!=sigOf(n.id);
/* worked out once for each version of a lecture, so a hub with hundreds of them stays quick */
const sigs=new WeakMap,sigOf=id=>{const d=S.docs[id];if(!sigs.has(d))sigs.set(d,sig(id));return sigs.get(d)};
const group=id=>id?scope(id):list('n'),FMT=[['pdf','PDF'],['docx','Word'],['txt','Text']];
const oneBox=()=>{const id=page(),l=group(id),u=l.filter(unsaved).length;return l.length?`<section class="box${u?' nx':''}"><h3>${id?'Save your copy':'Save your copies'}</h3><p>${u?`<b>${id[0]=='n'?'This lecture has':pl(u,'lecture')+(u==1?' has':' have')} changes you haven’t saved a copy of.</b>`:'Your copies are up to date.'}</p><p class="soft">Treat this app as a workspace, not your main storage. If the app or its data is removed, what’s in here can be lost. Keep your real copies in OneNote, Files or wherever you like.</p>${opt('copy',FMT)}${opt('lay',[['list','Question list'],['dots','Bullet points']])}<div class="row"><button class="go" data-do="save">${ready&&ready.id==id?'Tap to save it':id?'Save my copy':'Save copies of everything'}</button>${id?'<button data-do="copyall">Copy as text</button>':''}</div><p class="soft">${TF.copy=='pdf'?'PDF works best for OneNote.':TF.copy=='docx'?'Word is best if you want to edit it later.':'Text opens in any app.'} Your lecture files are included.</p>${id?'':'<p class="soft" id="space"></p>'}</section>`:''};
const space=async()=>{const b=$('#space');if(!b||!navigator.storage?.estimate)return;try{const{usage:u=0,quota:q=0}=await navigator.storage.estimate(),f=n=>n>=1e9?(n/1e9).toFixed(1)+' GB':Math.max(1,Math.round(n/1e6))+' MB';if(q&&b.isConnected)b.textContent=`Using about ${f(u)} on this device. ${u>q*.8?'It’s almost full. Save your copies, then delete lectures you don’t need.':'The device allows up to about '+f(q)+', if it has that much free space.'}`}catch{}};
/* what the app understood from a pasted sheet, to check before it's added */
let plan=null;
const writeBox=n=>plan&&plan.id==n.id?`<form data-f="plan" id="plan"><h4>Check these first</h4><p class="soft">Every line became a question about its title. Change any wording, or clear a question to leave it out. Answers are optional. I can find them in your lecture next.</p>${SHEET.group(plan.items.map((x,i)=>({...x,i}))).map((l,i,G)=>(l[0].g||G.length>1?`<h4>${esc(l[0].g||'Other questions')}</h4>`:'')+l.map(x=>`<textarea rows="2" data-pl="${x.i}" aria-label="Question ${x.i+1}">${esc(x.q)}</textarea><details${x.a?' open':''}><summary>Answer (optional)</summary><textarea rows="2" data-pa="${x.i}" aria-label="Answer ${x.i+1}">${esc(x.a||'')}</textarea></details>`).join('')).join('')}<div class="row"><button class="go">${plan.old?'Save these questions':'Add these questions'}</button><button type="button" data-do="unplan">Go back</button></div></form>`
 :`<form data-f="q"><label>Paste your questions or your whole study sheet<textarea id="qq" rows="7" placeholder="• Marek’s disease&#10;    • Etiology&#10;    • Clinical signs of&#10;        • Neurological form&#10;        • Ocular form"></textarea></label><div class="row tools"><button type="button" data-do="bul">• Bullet</button><button type="button" data-do="ind" data-v="1">Move in →</button><button type="button" data-do="ind" data-v="-1">← Move out</button></div><p class="soft">Put lines under a title and each one becomes a question about it. Write “Clinical signs of” once and list the forms under it, and each form gets its own question. On a keyboard, Tab moves a bullet in and Shift+Tab moves it out.</p><div class="row"><button class="go">Add questions</button></div></form>`;
/* change the lines that are selected in the paste box */
const onLines=f=>{const t=$('#qq');if(!t)return;const v=t.value,a=v.lastIndexOf('\n',t.selectionStart-1)+1,z=v.indexOf('\n',t.selectionEnd),b=z<0?v.length:z,end=t.selectionStart==t.selectionEnd,x=v.slice(a,b).split('\n').map(f).join('\n');t.focus();t.setRangeText(x,a,b,end?'end':'select')};
const addQs=(l)=>{const n=S.docs[page()];if(plan?.old){const was=Object.fromEntries(n.qs.filter(q=>plan.old.includes(q.id)).map(q=>[norm(q.q),q])),seen=new Set(n.qs.filter(q=>!plan.old.includes(q.id)).map(q=>norm(q.q))),fresh=l.filter(x=>x.q&&!seen.has(norm(x.q))&&seen.add(norm(x.q))).map(x=>{const o=was[norm(x.q)];return{...(o||{id:uid(),by:'me',a:''}),...(x.a&&x.a!=o?.a?{a:x.a,p:'',st:'',sq:''}:{}),q:x.q,...(x.g?{g:x.g}:{})}});edit(page(),{qs:[...fresh,...n.qs.filter(q=>!plan.old.includes(q.id))].slice(0,500)});plan=null;say('Your questions are clear now.');draw(true);return true}
  const have=new Set(n.qs.map(q=>norm(q.q))),add=l.filter(x=>x.q&&!have.has(norm(x.q))&&have.add(norm(x.q))).map(x=>({id:uid(),q:x.q,a:x.a||'',by:'me',...(x.g?{g:x.g}:{})}));if(!add.length)return say('Paste or type at least one new question.');
  const room=500-n.qs.length;edit(page(),{qs:[...n.qs,...add].slice(0,500)});count({made:Math.min(room,add.length)});say(add.length>room?`A lecture holds 500 questions, so ${pl(add.length-room,'question')} didn’t fit.`:pl(add.length,'question')+' added.');document.activeElement?.blur();DO.sent=1;plan=null;draw(true);return true};
function status(n){const a=n.qs.filter(has).length,no=blanks(n).length,op=open(n,500).length;return n.qs.length?`${pl(n.qs.length,'question')}: ${a} with answers${op?', '+op+' waiting':''}${no?', '+no+' not in your lecture':''}`:'No questions yet'}
/* what the new questions should be about: a few taps, or her own words */
const FOCUS=['Clinical signs','Causes','Diagnosis','Treatment','Transmission','Prevention','Lesions'];
const focusBox=id=>{const v=focusOf(id);return`<label>What should the questions focus on?<input type="text" id="focus" maxlength="200" value="${esc(v)}" placeholder="Anything, or type it, such as clinical signs of diseases"></label><div class="row foc">${FOCUS.map(f=>`<button type="button" data-do="foc" data-v="${f}" aria-pressed="${v.toLowerCase().includes(f.toLowerCase())}">${f}</button>`).join('')}</div>`},focusNote=id=>focusOf(id)?`<p class="soft">Focused on: <b>${esc(focusOf(id))}</b>. Change it in step 1.</p>`:'';
/* questions the lecture doesn't answer wait at the top, with a box to type in */
const blanks=n=>n.qs.filter(q=>!q.a&&q.st=='no'&&fine(q)),webUrl=q=>'https://www.google.com/search?q='+encodeURIComponent(q.q);
const blankBox=n=>{const l=blanks(n);return l.length?`<section class="box blank" id="blank"><h3>${pl(l.length,'question')} ${l.length==1?'needs':'need'} an answer</h3><p class="soft">Your lecture doesn’t answer ${l.length==1?'this':'these'}. Type the answer, or I can research it online. I only look online when you tap.</p>${l.length>1?`<div class="row"><button class="go" data-do="out">Research all ${l.length} online</button></div>`:''}${l.map(q=>`<div class="bl"><label>${esc(front(q))}<textarea rows="2" data-a="${q.id}" placeholder="Type the answer"></textarea></label><div class="row"><button data-do="out" data-q="${q.id}">${q.tr?'Try online again':'Research online'}</button>${q.tr?`<a class="btn" target="_blank" rel="noopener" href="${esc(webUrl(q))}">Search the web myself</a>`:''}</div>${q.tr?'<p class="soft">I couldn’t find a clear answer online.</p>':''}</div>`).join('')}</section>`:''};
function aiBox(n){const op=open(n,500).length,own=n.qs.some(q=>q.by=='ai'),odd=n.qs.filter(q=>q.by=='me'&&!q.g&&!SHEET.clear(q.q)).length;
 return`${odd&&!plan?`<div class="warn"><p><b>${odd==1?'1 of your questions is only a title or a short note.':odd+' of your questions are only titles or short notes.'}</b> I can turn them into full questions, and you check them first.</p><button data-do="fix">Make them clear questions</button></div>`:''}<p><b>${status(n)}</b></p>${n.file||n.notes?focusBox(n.id)+tasteNote():''}<div class="row">${op?`<button class="go" data-do="ans" data-n="0">Answer my questions</button>`:''}<button${op||!n.file&&!n.notes?'':' class="go"'} data-do="ans" data-n="10" data-only="1">Write 10 questions for me</button></div>${op?'<p class="soft">I look for each answer in this lecture and your notes, and show where it came from. Any I can’t find move to the top.</p>':''}`}
/* only questions with an answer are cards. The rest wait here for one */
const cardStep=(n,step,done,st,url)=>{const k=n.qs.filter(q=>has(q)&&fine(q)).length,w=n.qs.filter(q=>!has(q)&&fine(q)),own=n.qs.some(q=>q.by=='ai'&&q.g),able=LF.now(n.id)||n.notes,mk=able?`<button${own?'':' class="go"'} data-do="cards" data-n="20">${own?'Make more cards':'Make cards from my lecture'}</button>`:'';
 return step(2,`${focusNote(n.id)}<div class="row" id="cards">${own?'':mk}${k?`<button${own||!able?' class="go"':''} data-do="run" data-m="cards">Flip ${pl(k,'card')}</button>`:''}${st&&k?'<button data-do="run" data-m="cards" data-s="1">Starred only</button>':''}${own?mk:''}${url?`<a class="btn" href="${esc(url)}" target="_blank" rel="noopener">Open my Quizlet</a>`:''}</div>${able?'':'<p class="soft">Upload the lecture or add notes, and I can make cards from it.</p>'}
 ${w.length?`<p class="soft">${pl(w.length,'question')} without an answer ${w.length==1?'isn’t a card':'aren’t cards'} yet.</p>`:''}`,done||'Questions and answers from your lecture, plus your own, grouped by topic. The ones you miss most go on your practice test.')};
function lecture(id){const n={id,...S.docs[id]},c=S.docs[n.c],m=missed([n]),nx=next(n)?.[0],f=LF.now(id),st=n.qs.some(q=>q.s);
 const step=(i,body,st)=>{const[k,t]=STEPS[i];return`<section class="box step${nx==k?' nx':''}"><h3><i>${did(n,k)?'✓':i+1}</i>${t}</h3>${st?`<p class="soft">${st}</p>`:''}${body}</section>`},when=k=>n.done?.[k]?'Last done '+new Date(n.done[k]).toLocaleDateString([],{month:'short',day:'numeric'})+'.':'';
 const url=/^https:\/\//.test(n.link||'')?n.link:'';
 return`${exOf(n)?back(n.ex,exOf(n).name):back(n.c,c?.name||'Class')}<h2>${esc(n.name)}</h2><div class="row"><button id="tourl">Show me around</button>${exams(n.c).length?`<label class="exam">Exam<select id="lex"><option value="">Not in an exam</option>${exams(n.c).map(e=>`<option value="${e.id}"${e.id==n.ex?' selected':''}>${esc(e.name)}</option>`).join('')}</select></label>`:''}</div>${upBox(id)}${jobBox(id)}${blankBox(n)}`+
 step(0,`<div class="row">${f||n.notes?`<a class="btn go" href="#hub/${id}/see">Open lecture and write</a>`:''}${drop(n.file?'Replace file':'Upload lecture')}</div>${n.file&&!f?`<p class="warn">The file “${esc(n.file.name)}” isn’t on this device. Upload it here to read it and get answers. Your questions are safe.</p>`:n.file?`<p class="soft">${esc(n.file.name)}${n.file.n>1?', '+n.file.n+' '+(n.file.unit||'page').toLowerCase()+'s':''}${n.file.scan?'. This file is pictures of text, so the app can’t read it. Paste the text into your notes below.':''}</p>`:''}
 ${writeBox(n)}${aiBox(n)}
 ${n.qs.length?`<details><summary>See my questions</summary><p class="soft">Tap a star to put a question on your practice test. Tap a question for its answer.</p>${n.qs.some(q=>q.by=='ai'&&!q.s)?'<button data-do="unai">Delete the ones made for me</button><p class="soft">Starred ones stay.</p>':''}${rows(n)}</details>`:''}
 <details><summary>My notes and lecture name</summary><label>Name<input type="text" id="rn" maxlength="80" value="${esc(n.name)}"></label><label>Notes<textarea id="notes" rows="6" maxlength="40000" placeholder="Anything extra. Answers and tests use this too.">${esc(n.notes||'')}</textarea></label></details>`)+
 step(1,`<div class="row"><button class="go" data-do="run" data-m="recall">Test myself</button>${st?'<button data-do="run" data-m="recall" data-s="1">Starred only</button>':''}</div>`,when('recall')||'Type your answer, check it, then mark it right or wrong.')+
 cardStep(n,step,when('cards'),st,url)+
 step(3,testBox(id),when('test'))+
 step(4,m?`<div class="row"><button class="go" data-do="run" data-m="miss">Review ${pl(m,'missed question')}</button></div>`:'',m?'They come back until you get each one right.':'Nothing missed right now. Questions you miss in any step show up here.')+
 oneBox()+`<button data-do="del">Delete lecture</button>`}
/* drawing is off until she turns it on, so scrolling stays normal */
const INK=['#d62b70','#2b2230','#2f62d9','#1f9a56','#ffd400'],INKN=['Pink','Black','Blue','Green','Yellow'];
const bar=id=>{const f=LF.now(id),t=LF.tool;if(!f||f.kind=='text')return f?'<p class="soft">To draw on this lecture, save it as a PDF and upload that.</p>':'';
 return`<div class="row tools" role="toolbar" aria-label="Drawing">${t.on?`${[['pen','Pen'],['hi','Highlighter'],['rub','Eraser']].map(([k,n])=>`<button data-do="ink" data-k="${k}" aria-pressed="${t.k==k}">${n}</button>`).join('')}${t.k=='rub'?'':INK.map((c,i)=>`<button class="dot" data-do="inkc" data-c="${c}" aria-label="${INKN[i]}" aria-pressed="${t.c==c}" style="--k:${c}"></button>`).join('')}<button data-do="inku">Undo</button><button class="go" data-do="inkon">Done drawing</button>`:'<button data-do="inkon">Draw on lecture</button>'}</div>`};
const rebar=()=>{const t=$('.tools');if(t)t.outerHTML=bar(page());$('#paper')?.classList.toggle('drawing',LF.tool.on)};
/* lecture on one side, questions on the other */
/* zoom for the lecture only */
const zoomBar=()=>`<div class="row zoom" role="group" aria-label="Lecture zoom"><button data-do="zout" aria-label="Zoom out">−</button><button data-do="zfit" class="zl" aria-label="Back to normal size">${Math.round(LF.zoom*100)}%</button><button data-do="zin" aria-label="Zoom in">+</button></div>`;
LF.onZoom=z=>{const b=$('.zl');if(b)b.textContent=Math.round(z*100)+'%'};
const see=id=>{const n={id,...S.docs[id]};return`<div class="row top">${back(id,'Done')}<h2>${esc(n.name)}</h2></div>${jobBox(id)}<div class="split"><div class="side">${bar(id)}${zoomBar()}<div id="paper" tabindex="0" aria-label="Lecture"></div></div><section class="box">${blankBox(n)}${writeBox(n)}${aiBox(n)}${n.qs.length?rows(n):''}</section></div>`};
/* everything for a lecture or a class, for the PDF and the text copy */
function sheet(id,lay=TF.lay){const ns=scope(id),L=[];for(const n of ns){if(ns.length>1)L.push(['h',n.name]);
  for(const[t,l]of[['My questions',n.qs.filter(q=>q.by!='ai'&&fine(q))],['Questions made for me',n.qs.filter(q=>q.by=='ai'&&fine(q))]])if(l.length){L.push(['h',t]);if(lay=='dots'){for(const[d,x]of SHEET.bullets(SHEET.group(l).flat()))L.push(['b'+Math.min(3,d),x]);L.push(['gap']);continue}let g='';SHEET.group(l).flat().forEach((q,i)=>{if((q.g||'')!=g){g=q.g||'';L.push(['h',g||'Other questions'])}L.push(['q',`${i+1}. ${q.q}${q.s?' ★':''}`],['a',q.a||'No answer yet']);const w=[q.st=='out'?'From outside the lecture':q.st=='no'?'Not in the lecture':q.p?'From '+q.p:'',q.st=='chk'?'double-check this one':'',q.m?'missed':''].filter(Boolean).join(', ');if(w)L.push(['n',w]);L.push(['gap'])})}
  if(n.notes)L.push(['h','Notes'],['a',n.notes],['gap'])}return L}
const titleOf=id=>S.docs[id].name,subOf=id=>(id[0]!='c'?(S.docs[S.docs[id].c]?.name||'')+', ':'')+new Date().toLocaleDateString([],{year:'numeric',month:'long',day:'numeric'});
async function upload(files){
 if(up?.on)return say('Still reading the last file.');const p=page(),lot=many(p),cls=p[0]=='e'?S.docs[p].c:p,inEx=p[0]=='e'?{ex:p}:{};
 up={p,m:'Reading your file…',on:1};draw(true);
 const show=m=>{up.m=m;const b=$('#upm');if(b)b.textContent=m},good=[],why=[];
 for(const[i,f]of[...files].entries()){show(`Reading ${f.name}…`);
  if(f.size>(/\.pdf$/i.test(f.name)||f.type=='application/pdf'?3e8:8e7)){why.push(`${f.name} is ${Math.round(f.size/1e6)} MB. The limit is 300 MB for a PDF and 80 MB for anything else.`);continue}
  let id=p,name=f.name.replace(/\.[^.]+$/,'').replace(/[_]+/g,' ').trim().slice(0,80)||'Lecture';
  if(lot){let x=lecs(cls).find(n=>n.name==name);/* a different file with the same name is a second copy, such as one with her writing on it. Keep both */
   const had=x?.file&&await LF.get(x.id);if(LF.file(had)&&LF.file(had).size!=f.size){const base=name;let k=2;while((x=lecs(cls).find(n=>n.name==base+' '+k))&&x.file?.size!=f.size)k++;name=base+' '+k}id=x?x.id:'n'+(Date.now()+i)}
  try{if(S.docs[id]?.file&&S.docs[id].file.name!=f.name)await LF.dropInk(id);const r=await LF.put(id,f,(a,b)=>show(b?`Reading ${f.name}, page ${a} of ${b}…`:`Saving ${f.name} on this device…`)),w=LF.words(r),file={name:f.name,size:f.size,n:r.pages.length,unit:r.unit,scan:w<40*r.pages.length&&w<2000&&r.kind!='text'?1:0};
   if(S.docs[id])edit(id,{file,...inEx});else put(id,{t:'n',c:cls,...inEx,name,at:Date.now()+i,qs:[],notes:'',done:{},file});good.push({id,name,scan:file.scan,kept:r.kept})}
  catch(e){const k=e?.message,x=f.name.split('.').pop();why.push(k=='offline'?'Connect to the internet to open PDFs the first time.':k=='empty'||k=='gone'?`${f.name} came in empty. Open it in Files first so it finishes downloading, then upload it again.`:k=='slow'?`${f.name} took too long to read. Try again, or save it as a smaller PDF.`:e?.name=='PasswordException'?`${f.name} has a password on it. Save a copy without one.`:/^(ppt|doc|key|pages)$/i.test(x)?`${f.name} is an older format. Save it as a PDF and upload that.`:`Couldn’t open ${f.name}. (${String(e?.name||'Error').slice(0,40)}: ${String(k||'').slice(0,90)})`)}}
 up={p,good,why};draw(true);say(good.length?pl(good.length,'lecture')+' ready.':why[0]||'Nothing was uploaded.')}
/* what happened to the last upload stays on the page until she leaves it or closes it */
let up=null;
const upBox=id=>!up||up.p!=id?'':up.on?`<section class="box nx" id="up"><b id="upm" role="status">${esc(up.m)}</b><p class="soft">Big files can take a minute. Keep this page open.</p></section>`:`<section class="box nx" id="up">${up.good.map(g=>`<p><b>${esc(g.name)} is ready.</b></p>${g.scan?'<p class="soft">This file is pictures, so you can see it and your writing, but I can’t read its words. Keep the original lecture too, for questions and answers.</p>':''}${g.kept?'':'<p class="soft">This device couldn’t save the file, so it’s only here until you close the app.</p>'}<div class="row"><a class="btn go" href="#hub/${g.id}/see">Open ${up.good.length>1?esc(g.name):'it'}</a></div>`).join('')}${up.why.map(w=>`<p class="warn">${esc(w)}</p>`).join('')}<div class="row"><button data-do="upx">Close this</button></div></section>`;

/* ---------- drawing and taps ---------- */
const page=()=>location.hash.slice(1).split('/')[1]||'',sub=()=>location.hash.slice(1).split('/')[2]||'';
function draw(force){
 if(el.hidden)return;const a=document.activeElement;
 if(!force&&(busy||a&&el.contains(a)&&/INPUT|TEXTAREA|SELECT/.test(a.tagName)||(page()=='run'||sub())&&draw.p==page()+(sub()&&page()[0]=='n'&&S.docs[page()]?'/see':'')))return;/* saves can arrive late, so a page drawn without them is drawn again */
 const p=page(),sp=sub()&&p[0]=='n'&&S.docs[p],key=p+(sp?'/see':''),keepP=sp&&draw.p==key&&$('#paper'),qv=$('#qq')?.value,dk=d=>(d.querySelector('summary')?.textContent||'').replace(/\d+/g,''),open=[...el.querySelectorAll('details')].map(d=>[dk(d),d.open]),same=draw.p==key,top=el.scrollTop,pt=keepP?keepP.scrollTop:0;draw.p=key;
 if(!same){ready=null;if(up&&!up.on&&up.p!=p)up=null}
 if(p[0]=='n'||many(p))for(const n of scope(p))if(LF.now(n.id)===undefined&&n.file){Promise.all(scope(p).map(n=>LF.get(n.id))).then(()=>{if(page()==p)draw(!/INPUT|TEXTAREA/.test(document.activeElement?.tagName))});break}
 el.classList.toggle('wideh',!!sp||p=='run'&&bookOpen());
 el.innerHTML='<div>'+(p=='run'?runView():p[0]=='c'&&S.docs[p]?klass(p):p[0]=='e'&&S.docs[p]?folder(p):sp?see(p):p[0]=='n'&&S.docs[p]?lecture(p):home())+'</div>';
 if(same&&p!='run')el.querySelectorAll('details').forEach((d,i)=>{const k=dk(d),j=open[i]?.[0]==k?i:open.findIndex(o=>o[0]==k);if(j>=0){d.open=open[j][1];if(j!=i)open[j]=['',0]}});else el.scrollTop=0;
 if(same&&p!='run'){el.scrollTop=top;if(qv&&$('#qq')&&!DO.sent)$('#qq').value=qv}DO.sent=0;
 if(p=='run'&&bookOpen())bookFill(bookP);if(p!='run')bookP=null;
 if(sp){if(keepP){$('#paper').replaceWith(keepP);keepP.scrollTop=pt}else{const b=$('#paper'),f=LF.now(p);LF.zoomable(b);if(f)LF.view(f,b,()=>{if(S.docs[p])edit(p,{ink:Date.now()})}).catch(()=>{b.textContent='Couldn’t show this file.'});else{b.textContent=S.docs[p].notes||(f===undefined?'Opening the lecture…':'This lecture’s file isn’t on this device.');if(f===undefined)draw.p=''}}}
 now.k='';now();space()}
/* the timer strip on the first page */
function now(){const b=$('#now');if(!b)return;const s=X.state(),k=s.k+classes().length;
 if(k!=now.k){now.k=k;b.innerHTML=s.k=='idle'?`<h3>Start a study session</h3><div class="row"><select id="wh" aria-label="Class"><option value="">No class</option>${classes().map(c=>`<option${c.name==X.pref.sub?' selected':''}>${esc(c.name)}</option>`).join('')}</select><select id="ml" aria-label="Length">${[...new Set([15,25,45,60,90,120,X.pref.min])].sort((a,b)=>a-b).map(m=>`<option value="${m}"${m==X.pref.min?' selected':''}>${dur(m)}</option>`).join('')}</select><button class="go" data-do="study">Start</button></div>`
  :`<div class="row top"><div><b id="nt"></b><p class="soft">${esc(s.t)}</p></div><a class="btn${s.k=='egg'?' go':''}" href="#study">${s.k=='egg'?'Watch it hatch':'Open timer'}</a></div>`}
 if($('#nt'))$('#nt').textContent=s.x}
let sure=0;
const DO={
 study(){X.start(+$('#ml').value,$('#wh').value);now()},
 run(b){begin(page(),b.dataset.m,null,b.dataset.s)},tf(b){const k=b.dataset.k,v=b.dataset.v;TF[k]=k=='num'?+v:v;ready=null;X.keep();draw(true)},
 test(){start('test',page())},ans(b){start('ans',page(),+b.dataset.n)},out(b){start('out',page(),0,b.dataset.q||'')},
 star(b){flip(b,q=>({s:q.s?0:1}))},flag(b){flip(b,q=>q.m?{m:0,cm:0}:{m:1,cm:(q.cm||0)+1})},
 async save(){const id=page();if(ready?.id!=id){say('Making your copy…');
   /* one sheet for a lecture or class; from the hub's first page, one for each class */
   const f=[],l=group(id).filter(n=>S.docs[n.c]);for(const k of id?[id]:[...new Set(l.map(n=>n.c))]){const nm=titleOf(k).replace(/[\\/:*?"<>|]/g,' ').trim()+' study sheet.';f.push(await LF.make(TF.copy,nm,titleOf(k),subOf(k),sheet(k)))}
   for(const n of l){const x=await LF.get(n.id);if(LF.file(x)){f.push(new File([LF.file(x)],x.name,{type:x.type}));await LF.ink(n.id);if(LF.drawn(x))f.push(await LF.withInk(x,x.name.replace(/\.[^.]+$/,'')+' with my drawing.pdf'))}}ready={id,f,l:l.map(n=>[n.id,sig(n.id)])}}
  try{const r=await LF.save(ready.f,dl);if(r=='again'){draw(true);return say('Your copy is ready. Tap once more to save it.')}if(r!='no'){for(const[k,v]of ready.l)if(S.docs[k])edit(k,{copy:v});say(r=='saved'?'Saved. In OneNote, use Insert, then File.':'Copy sent.')}}catch{say('It wasn’t saved. Try again.')}ready=null;draw(true)},
 copyall(){const id=page();copy(titleOf(id)+'\n'+subOf(id)+'\n\n'+sheet(id).map(LF.plain).join('\n'),'Copied. Paste it into a OneNote page.')},
 book(){if(bookTyped()){TF.side=bookWant()?0:1;X.keep()}else bookOn=!bookOn;draw(true);if(bookOpen()&&innerWidth<=760)$('#lecv')?.scrollIntoView({block:'start'})},zin(){LF.setZoom($('#paper'),LF.zoom+.25)},zout(){LF.setZoom($('#paper'),LF.zoom-.25)},zfit(){LF.setZoom($('#paper'),1)},upx(){up=null;draw(true)},ink(b){LF.tool.k=b.dataset.k;rebar()},inkc(b){LF.tool.c=b.dataset.c;rebar()},inku(){if(!LF.undo($('#paper')))say('Nothing to undo.')},inkon(){LF.tool.on=!LF.tool.on;rebar();if(!LF.tool.on)LF.flushInk()},
 unplan(){const r=plan?.raw;plan=null;draw(true);if($('#qq'))$('#qq').value=r||''},bul(){onLines(l=>/^\s*•/.test(l)?l.replace(/^(\s*)•\s*/,'$1'):l.replace(/^(\s*)(?:[-*◦▪]\s+)?/,'$1• '))},ind(b){const k=+b.dataset.v;onLines(l=>k>0?'    '+(/^\s*$/.test(l)?'• ':'')+l:l.replace(/^(?:\t| {1,4})/,''))},
 rate(b){const id=b.dataset.q,v=b.dataset.r=='x'?'x':+b.dataset.r,it=id?null:run?.items[run.i],L=id?page():it?.lec,d=S.docs[L],x=id?d?.qs.find(q=>q.id==id):it;if(!x)return;
   const was=rated(x.q),r=was===v?0:v;X.pref.rate=[...rates().filter(o=>norm(o.q)!=norm(x.q)),...(r?[{q:x.q.slice(0,300),r}]:[])].slice(-120);X.keep();
   /* a question that makes no sense leaves every step at once. It stays in the list, where it can be reworded */
   if(d&&x.id)edit(L,{qs:d.qs.map(q=>{if(q.id!=x.id)return q;const{r:_,...o}=q;return r=='x'?{...o,r,m:0,cm:0,s:0}:o})});
   if(it&&r=='x'){run.items=run.items.filter((o,i)=>i<run.i||(x.id?o.id!=x.id:o!==x));run.total=run.items.length;run.show=false;run.said='';run.pick=null;say('Gone. I won’t ask that one again.');if(!run.items.length){const f=run.from;run=null;keepRun();location.hash='hub/'+f;return}finish();keepRun()}
   else say(r==1?'Thanks. I’ll ask more like this.':r==-1?'Thanks. I’ll ask fewer like this.':r=='x'?'Taken out. Reword it to bring it back.':'Rating removed.');draw(true)},
 unrate(){X.pref.rate=[];X.keep();say('Ratings forgotten.');draw(true)},
 foc(b){const v=focusOf(page()),f=b.dataset.v,l=v.split(/\s*,\s*/).filter(Boolean),i=l.findIndex(x=>x.toLowerCase()==f.toLowerCase());if(i<0)l.push(f);else l.splice(i,1);edit(page(),{focus:l.join(', ')});draw(true)},
 unai(b){const n=S.docs[page()],l=n.qs.filter(q=>q.by!='ai'||q.s);if(Date.now()-sure>4000){sure=Date.now();b.textContent='Tap again to delete '+pl(n.qs.length-l.length,'question');return}sure=0;edit(page(),{qs:l});draw(true)},
 cards(b){start('cards',page(),+b.dataset.n)},
 /* lines saved before the app could read titles: read them again as one sheet, then check them */
 fix(){const n=S.docs[page()],l=n.qs.filter(q=>q.by=='me'&&!q.g),r=SHEET.read(l.map(q=>q.q.replace(/\s+/g,' ')+(q.a&&!q.p&&!q.st&&SHEET.clear(q.q)?'\nAnswer: '+q.a.replace(/\s+/g,' '):'')).join('\n'));if(!r.items.length)return;plan={id:page(),raw:'',items:r.items,old:l.map(q=>q.id)};draw(true);$('#plan')?.scrollIntoView({block:'start'})},
 delq(b){edit(page(),{qs:S.docs[page()].qs.filter(q=>q.id!=b.dataset.q)});draw(true)},
 tdel(b){setJobs(jobs().filter(x=>x.id!=b.dataset.q));draw(true)},tclr(){setJobs(jobs().filter(x=>!x.d));draw(true)},
 exoff(){const e=S.docs[page()];edit(page(),{off:e.off?0:1});say(e.off?'Back in your study list.':'Done! These lectures won’t show in Do next.');draw(true)},
 exdel(b){if(Date.now()-sure>4000){sure=Date.now();b.textContent='Tap again. Your lectures stay in the class';return}sure=0;const p=page(),c=S.docs[p].c;for(const n of scope(p))edit(n.id,{ex:''});put(p,null);location.hash='hub/'+c},
 del(b){if(Date.now()-sure>4000){sure=Date.now();b.textContent='Tap again to delete it and its questions';return}sure=0;const p=page(),c=S.docs[p].c;for(const n of scope(p))LF.del(n.id);if(p[0]=='c'){lecs(p).forEach(n=>put(n.id,null));exams(p).forEach(e=>put(e.id,null))}put(p,null);location.hash='hub'+(c?'/'+c:'')},
 pick(b){run.pick=+b.dataset.i;run.said=run.items[run.i].o[run.pick];run.show=true;keepRun();draw(true)},
 show(){run.said=$('#said')?.value.trim()||'';run.show=true;keepRun();draw(true)},got(){mark(true)},miss(){mark(false)},why(){explain(run.items[run.i])},
 redo(){begin(run.from,'miss')},end(){const f=run.from;run=null;keepRun();location.hash='hub/'+(S.docs[f]?f:'')}};
const flip=(b,f)=>{edit(page(),{qs:S.docs[page()].qs.map(q=>q.id==b.dataset.q?{...q,...f(q)}:q)});draw(true)};
el.onclick=e=>{const b=e.target.closest('[data-do]');if(b)DO[b.dataset.do](b,e)};
el.onsubmit=e=>{e.preventDefault();const f=e.target.dataset.f,t=Date.now(),v=s=>$(s).value.trim();
 if(f=='class'&&v('#cn')){put('c'+t,{t:'c',name:v('#cn'),at:t});location.hash='hub/c'+t}
 if(f=='tx'&&v('#tx')){setJobs([...jobs(),{id:uid(),x:v('#tx'),d:0}]);draw(true)}
 if(f=='todo'){const g=k=>[...el.querySelectorAll(`[data-${k}]:checked`)].map(b=>b.getAttribute('data-'+k)),L=g('tl'),M=g('tm'),o=jobs();if(!L.length||!M.length)return say(L.length?'Pick what you want to do.':'Pick at least one lecture.');
  const add=L.flatMap(n=>M.filter(m=>!o.some(x=>x.n==n&&x.m==m&&!x.d)).map(m=>({id:uid(),n,m,nm:S.docs[n].name,d:0})));if(add.length){setJobs([...o,...add]);$('#tadd').open=false}say(add.length?pl(add.length,'thing')+' added to your list.':'Those are already on your list.');draw(true)}
 if(f=='ex'&&v('#xn')){put('e'+t,{t:'e',c:page(),name:v('#xn'),exam:v('#xd'),at:t});location.hash='hub/e'+t}
 if(f=='mv'){const l=[...el.querySelectorAll('[data-mv]:checked')].map(b=>b.dataset.mv);if(!l.length)return say('Tick at least one lecture first.');for(const id of l)edit(id,{ex:page()});say(pl(l.length,'lecture')+' moved.');draw(true)}
 if(f=='lec'&&v('#ln')){const P=page(),E=P[0]=='e';put('n'+t,{t:'n',c:E?S.docs[P].c:P,...(E?{ex:P}:{}),name:v('#ln'),at:t,qs:[],notes:'',done:{}});location.hash='hub/n'+t}
 if(f=='q'){const r=SHEET.read($('#qq').value);if(!r.items.length)return say('Paste or type at least one new question.');if(!r.shape)return addQs(r.items);plan={id:page(),raw:$('#qq').value,items:r.items};document.activeElement?.blur();draw(true);$('#plan')?.scrollIntoView({block:'start'})}
 if(f=='plan')addQs(plan.items.map((x,i)=>({...x,q:($(`[data-pl="${i}"]`)?.value||'').replace(/\s+/g,' ').trim(),a:($(`[data-pa="${i}"]`)?.value||'').trim()})))};
/* pasting from OneNote, Word or a web page keeps the bullets; return carries on the list */
el.addEventListener('paste',e=>{if(e.target.id!='qq')return;const h=e.clipboardData?.getData('text/html');if(!h)return;let t='';try{t=SHEET.fromHtml(h)}catch{}if(!t)return;e.preventDefault();const q=e.target;q.setRangeText(t,q.selectionStart,q.selectionEnd,'end')});
el.addEventListener('keydown',e=>{const q=e.target;if(q.id!='qq'||e.isComposing)return;/* Tab moves a bullet in, Shift and Tab moves it out */if(e.key=='Tab'){e.preventDefault();return DO.ind({dataset:{v:e.shiftKey?-1:1}})}if(e.key!='Enter')return;const a=q.value.lastIndexOf('\n',q.selectionStart-1)+1,m=q.value.slice(a,q.selectionStart).match(/^(\s*)• (.*)$/);if(!m)return;e.preventDefault();if(m[2].trim())q.setRangeText('\n'+m[1]+'• ',q.selectionStart,q.selectionEnd,'end');else q.setRangeText('',a,q.selectionStart,'end')});
el.onchange=e=>{const i=e.target.id;if(e.target.dataset.td){const k=e.target.dataset.td;setJobs(jobs().map(x=>x.id==k?{...x,d:e.target.checked?Date.now():0}:x));return draw(true)}if(i=='bkw'){TF.bk={...TF.bk,[run.items[run.i].lec]:e.target.value};X.keep();return draw(true)}if(e.target.dataset.w){const v=e.target.value.replace(/\s+/g,' ').trim();if(v)edit(page(),{qs:S.docs[page()].qs.map(q=>{if(q.id!=e.target.dataset.w||norm(q.q)==norm(v))return q;const{r:_,...o}=q;return{...o,q:v}})});return draw(true)}if(e.target.dataset.up){if(e.target.files.length)upload(e.target.files);return}
 if(e.target.dataset.a){const v=e.target.value.trim();edit(page(),{qs:S.docs[page()].qs.map(q=>q.id==e.target.dataset.a?{...q,a:v,p:'',st:v?'':q.st=='no'?'no':'',sq:'',u:''}:q)});return say(v?'Answer saved.':'Answer cleared.')}
 if(i=='rn'&&e.target.value.trim()){edit(page(),{name:e.target.value.trim()});return draw(true)}
 if(i=='lex'){const x=S.docs[e.target.value];edit(page(),{ex:e.target.value});say(x?'Moved to '+x.name+'.':'Taken out of its exam.');return draw(true)}
 if(i=='exam'){edit(page(),{exam:e.target.value});if(page()[0]=='e')draw(true)}if(i=='focus'){edit(page(),{focus:e.target.value.trim()});draw(true)}if(i=='notes')edit(page(),{notes:e.target.value});};
/* notes are kept while typing, in case the app is closed */
el.oninput=e=>{const p=page(),v=e.target.value;if(e.target.id=='notes'){clearTimeout(DO.t);DO.t=setTimeout(()=>edit(p,{notes:v}),800)}if(e.target.id=='said'&&run){run.said=v;keepRun()}};
if(window.claude?.use)claude.use('downloads').then(d=>{dl=d}).catch(()=>{});
if(window.claude?.use)claude.use('sample').then(s=>{sample=s;draw()}).catch(()=>{});
return{draw,now,page}};
