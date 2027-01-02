/* One file that holds the whole farm, and the way back from it.
   In: animals, items, look, classes, questions, notes, study record. Not in: lecture files and drawings (they stay on the device),
   and whatever is running now (timer, break, lock, rarity time), so restoring never gets around a lock. */
{
const LIVE=['timer','brk','lock','ses'],KINDS='a i u h me c e l n k g'.split(' '),NUM='min rm at x y made ans right'.split(' ');
/* a file can come from anywhere, so only take what looks like a farm */
const clean=d=>{const o={};for(const[id,v]of Object.entries(d)){
 if(!/^[A-Za-z0-9-]{1,60}$/.test(id)||LIVE.includes(id)||['__proto__','constructor','prototype'].includes(id))continue;
 if(!v||typeof v!='object'||Array.isArray(v)||!KINDS.includes(v.t)&&id!='me')continue;
 if(NUM.some(k=>v[k]!=null&&!Number.isFinite(v[k])))continue;
 if(v.t=='a'&&!HF.SP[v.sp]||v.t=='i'&&!HF.GD[v.k])continue;
 if(v.t=='n'){if(!/^[A-Za-z0-9-]+$/.test(v.c||''))continue;v.qs=(Array.isArray(v.qs)?v.qs:[]).filter(q=>q&&typeof q=='object'&&/^[\w-]{1,60}$/.test(q.id));if(v.link&&!/^https:\/\//.test(v.link))delete v.link;v.done=v.done&&typeof v.done=='object'?v.done:{}}
 if((v.t=='l')!=(id=='todo'))continue;if(v.t=='l')v.items=(Array.isArray(v.items)?v.items:[]).filter(x=>x&&typeof x=='object'&&/^[\w-]{1,60}$/.test(x.id)).slice(0,300);
 if(v.t=='e'&&!/^[A-Za-z0-9-]+$/.test(v.c||''))continue;
 if(id=='me')for(const k in v)if(LOOK[k]){const ok=x=>x in(LOOK[k].c||LOOK[k].o);if(LOOK[k].many?!Array.isArray(v[k])||!v[k].every(ok):!ok(v[k]))delete v[k]}
 o[id]=v}return o};
const pl=(n,w)=>n+' '+w+(n==1?'':'s'),sum=d=>{const c=t=>Object.values(d).filter(x=>x.t==t).length;return pl(c('a'),'animal')+(c('n')?' and '+pl(c('n'),'lecture'):'')},when=t=>new Date(t).toLocaleDateString([],{month:'short',day:'numeric',year:'numeric'});
window.makeBackup=X=>{
 const{S,pref,$,say}=X;let dl=null,undo=null,ready=null;if(window.claude?.use)claude.use('downloads').then(d=>{dl=d}).catch(()=>{});
 const D=document.createElement('dialog');D.id='bk';document.body.append(D);const F=document.createElement('input');F.type='file';F.id='bkf';F.accept='.json,application/json,text/plain';F.hidden=true;document.body.append(F);
 const prefs=()=>({ui:pref.ui,voice:pref.voice,best:pref.best,tour:pref.tour,brk:pref.brk,min:pref.min});
 const make=()=>{const docs=Object.fromEntries(Object.entries(S.docs).filter(([k])=>!LIVE.includes(k))),d=new Date;return new File([JSON.stringify({app:'hatch-farm',v:1,at:Date.now(),docs,pref:prefs()})],`Hatch farm backup ${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}.json`,{type:'application/json'})};
 const swap=(docs,p)=>{const n={...docs};for(const k of LIVE)if(S.docs[k])n[k]=S.docs[k];const t=Date.now();for(const k of new Set([...Object.keys(S.docs),...Object.keys(n)]))if(JSON.stringify(S.docs[k])!=JSON.stringify(n[k]))S.dirty[k]=t+Math.random();S.docs=n;
  if(p&&typeof p=='object'){if(X.uis.includes(p.ui))pref.ui=p.ui;if(typeof p.voice=='boolean')pref.voice=p.voice;if(p.min>=5&&p.min<=180)pref.min=+p.min;if(p.brk>=1&&p.brk<=30)pref.brk=+p.brk;for(const k of['best','tour'])if(p[k]&&typeof p[k]=='object')pref[k]=Object.assign(pref[k]||{},Object.fromEntries(Object.entries(p[k]).filter(([,v])=>Number.isFinite(v))))}
  pref.made=1;X.keep();X.done()};
 const ask=(h,p,go,f)=>{D.innerHTML='<h2></h2><p></p><div class="row"></div>';D.querySelector('h2').textContent=h;D.querySelector('p').textContent=p;const r=D.querySelector('.row'),b=(t,c,fn)=>{const e=document.createElement('button');e.textContent=t;e.className=c;e.onclick=()=>{D.close();fn?.()};r.append(e)};if(f)b(go,'go',f);b(f?'Cancel':'OK',f?'':'go');D.showModal()};
 F.onchange=async()=>{const f=F.files[0];F.value='';if(!f)return;let j,docs;try{if(f.size>3e7)throw 0;j=JSON.parse(await f.text());if(j.app!='hatch-farm'||!j.docs||typeof j.docs!='object')throw 0;docs=clean(j.docs);if(!Object.keys(docs).length)throw 0}catch{return ask('That isn’t a farm backup','Choose the file named “Hatch farm backup”. Nothing was changed.')}
  if(X.busy())return say('Finish your timer or break first, then restore.');
  const now=clean(JSON.parse(JSON.stringify(S.docs))),empty=!Object.values(now).some(v=>v.t=='a'||v.t=='n');
  ask('Restore this farm?',`This backup has ${sum(docs)}${Number.isFinite(j.at)?', saved '+when(j.at):''}. ${empty?'':`It replaces everything here now: ${sum(now)}. `}Lecture files aren’t in a backup, so add those again.`,'Restore',()=>{undo=empty?null:{docs:Object.fromEntries(Object.entries(S.docs).filter(([k])=>!LIVE.includes(k))),pref:JSON.parse(JSON.stringify(prefs()))};swap(docs,j.pref);say('Your farm is back.')})};
 document.addEventListener('click',async e=>{const b=e.target.closest('[data-bk]');if(!b)return;const k=b.dataset.bk;
  if(k=='in')return X.busy()?say('Finish your timer or break first, then restore.'):F.click();
  if(k=='undo'){if(X.busy())return say('Finish your timer or break first.');const u=undo;undo=null;if(u){swap(u.docs,u.pref);say('Put back the way it was.')}return}
  try{const f=ready||make();ready=null;const r=await LF.save([f],dl);if(r=='again'){ready=f;return say('Your backup is ready. Tap once more to save it.')}if(r=='no')return;pref.backed=Date.now();X.keep();const l=$('#bkl');if(l)l.textContent=last();say('Backup made. Keep it in Files or iCloud Drive.')}catch{say('It wasn’t saved. Try again.')}});
 const last=()=>pref.backed?'Last backup: '+when(pref.backed)+'.':'No backup made on this device yet.';
 return{html:()=>`<details id="bku"><summary>Back up my farm</summary><p class="soft">Saves your animals, items, questions and notes in one file. Use it to move to a new device or get your farm back. Lecture files and drawings aren’t included.</p><p id="bkl"><b>${last()}</b></p><div class="row"><button data-bk="out">Back up</button><button data-bk="in">Restore</button>${undo?'<button data-bk="undo">Undo restore</button>':''}</div></details>`}}
}
