/* Lecture files: kept on this device only (IndexedDB), read for their words, shown page by page,
   and the study sheet PDF. */
const LF={};
{
let dbp;const open=()=>dbp??=new Promise((ok,no)=>{const r=indexedDB.open('hatchfarm-files',1);r.onupgradeneeded=()=>r.result.createObjectStore('f',{keyPath:'id'});r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
const tx=async(m,f)=>{const d=await open();return new Promise((ok,no)=>{const t=d.transaction('f',m),r=f(t.objectStore('f'));t.oncomplete=()=>ok(r.result);t.onerror=t.onabort=()=>no(t.error)})};
const mem={};
LF.get=async id=>mem[id]??=await tx('readonly',s=>s.get(id)).catch(()=>null)||null;
LF.now=id=>mem[id];
LF.del=id=>{delete mem[id];LF.dropInk(id);return tx('readwrite',s=>s.delete(id)).catch(()=>{})};
const wait4=(p,ms,why)=>{let t;return Promise.race([p,new Promise((_,no)=>t=setTimeout(()=>no(Error(why)),ms))]).finally(()=>clearTimeout(t))};
/* the file itself: older saves hold it as bytes, newer ones as a file the device reads a piece at a time */
LF.file=r=>r?.blob||(r?.buf?new Blob([r.buf],{type:r.type}):null);
LF.put=async(id,file,tell)=>{
 /* a file still in iCloud can't be read yet */
 if(!file.size)throw Error('empty');await wait4(file.slice(0,1024).arrayBuffer(),6e4,'slow').catch(e=>{throw Error(e.message=='slow'?'slow':'gone')});
 const r={id,name:file.name,type:file.type,...await read(file,tell)};tell?.(0,0);try{navigator.storage?.persist?.()}catch{}
 const save=async x=>{await wait4(tx('readwrite',s=>s.put(x)),12e4,'slow');const y=await tx('readonly',s=>s.get(id));if(!LF.file(y)?.size)throw Error('lost');await LF.file(y).slice(0,64).arrayBuffer();y.kept=true;return mem[id]=y};
 try{return await save({...r,blob:file})}catch{/* some devices only save bytes */
  if(file.size<1e8)try{return await save({...r,buf:await file.arrayBuffer()})}catch{}
  return mem[id]={...r,blob:file,kept:false}}};
const script=src=>new Promise((ok,no)=>{const e=document.createElement('script');e.src=src;e.onload=ok;e.onerror=()=>no(Error('offline'));document.head.append(e)});
let lib;const pdfjs=()=>lib??=(async()=>{await script('lib/pdf.worker.min.js');await script('lib/pdf.min.js');return window.pdfjsLib})().catch(e=>{lib=null;throw e});
/* the reader is told never to run code found in a file */
const roomy={create(w,h){if(w*h>16e6)throw Error('big');const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;return{canvas,context:canvas.getContext('2d')}},reset(c,w,h){if(w*h>16e6)throw Error('big');c.canvas.width=w;c.canvas.height=h},destroy(c){c.canvas.width=c.canvas.height=0;c.canvas=c.context=null}};
/* asks the file for only the parts each page needs, so a very big PDF doesn't fill the iPad's memory */
const openPdf=async f=>{const P=await pdfjs();let bad;const broke=new Promise((_,no)=>bad=no);broke.catch(()=>{});
 class Part extends P.PDFDataRangeTransport{requestDataRange(a,b){f.slice(a,b).arrayBuffer().then(x=>this.onDataRange(a,new Uint8Array(x)),()=>bad(Error('gone')))}}
 const t=P.getDocument({range:new Part(f.size,null),rangeChunkSize:262144,disableAutoFetch:true,disableStream:true,isEvalSupported:false,isOffscreenCanvasSupported:false,canvasFactory:roomy,verbosity:0});
 const d=await Promise.race([t.promise,broke]);d.broke=broke;return d};
/* Word and PowerPoint files are zips of XML */
async function unzip(buf){
 const v=new DataView(buf),u=new Uint8Array(buf);let e=u.length-22;while(e>=0&&v.getUint32(e,true)!=0x06054b50)e--;if(e<0)throw Error('bad');
 const out={};let p=v.getUint32(e+16,true);
 for(let n=v.getUint16(e+10,true);n--;){const m=v.getUint16(p+10,true),c=v.getUint32(p+20,true),nl=v.getUint16(p+28,true),h=v.getUint32(p+42,true),name=new TextDecoder().decode(u.subarray(p+46,p+46+nl));
  out[name]=async()=>{const s=h+30+v.getUint16(h+26,true)+v.getUint16(h+28,true),d=u.slice(s,s+c);return new TextDecoder().decode(m?await new Response(new Blob([d]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer():d)};
  p+=46+nl+v.getUint16(p+30,true)+v.getUint16(p+32,true)}
 return out}
const paras=(xml,p,t)=>[...new DOMParser().parseFromString(xml,'text/xml').getElementsByTagName(p)].map(e=>[...e.getElementsByTagName(t)].map(x=>x.textContent).join('')).filter(x=>x.trim()).join('\n');
async function read(file,tell){
 const ext=(file.name.split('.').pop()||'').toLowerCase();
 if(ext=='pdf'||file.type=='application/pdf'){const d=await wait4(openPdf(file),9e4,'slow'),pages=[];
  /* a page whose words can't be read still opens and shows */
  for(let i=1;i<=d.numPages;i++){tell?.(i,d.numPages);let t='';try{const c=await wait4(Promise.race([d.getPage(i).then(g=>g.getTextContent()),d.broke]),3e4,'slow');t=c.items.map(x=>(x.str||'')+(x.hasEOL?'\n':'')).join('').trim()}catch(e){if(e?.message=='gone')throw e}pages.push(t)}
  d.destroy();return{kind:'pdf',unit:'Page',pages}}
 if(file.type.startsWith('image/'))return{kind:'img',unit:'',pages:['']};
 const buf=await wait4(file.arrayBuffer(),6e4,'slow');
 if(ext=='pptx'){const z=await unzip(buf),pages=[];for(let i=1;z[`ppt/slides/slide${i}.xml`];i++)pages.push(paras(await z[`ppt/slides/slide${i}.xml`](),'a:p','a:t'));if(!pages.length)throw Error('bad');return{kind:'text',unit:'Slide',pages}}
 if(ext=='docx'){const z=await unzip(buf);return{kind:'text',unit:'',pages:[paras(await z['word/document.xml'](),'w:p','w:t')]}}
 if(/^(txt|md|csv|rtf)$/.test(ext)||file.type.startsWith('text/'))return{kind:'text',unit:'',pages:[new TextDecoder().decode(buf)]};
 throw Error('type')}
LF.text=r=>r?r.pages.map((t,i)=>(r.unit?`[${r.unit} ${i+1}]\n`:'')+t).join('\n\n'):'';
LF.words=r=>r?r.pages.join('').replace(/\s/g,'').length:0;
/* show the lecture in el, drawing PDF pages only as they come into view */
/* ---------- zoom: the lecture only, never the whole screen ---------- */
LF.zoom=1;
/* at is the spot on the screen to keep still, such as the middle of two fingers */
LF.setZoom=(el,z,at)=>{z=Math.max(1,Math.min(4,z));if(z<1.04)z=1;const R=el.getBoundingClientRect(),x=at?.[0]??R.left+el.clientWidth/2,y=at?.[1]??R.top+Math.min(el.clientHeight,innerHeight-R.top)/2;
 const k=[...el.children].find(c=>c.getBoundingClientRect().bottom>=y)||el.lastElementChild,a=k?.getBoundingClientRect(),fx=a?(x-a.left)/(a.width||1):0,fy=a?(y-a.top)/(a.height||1):0;
 LF.zoom=z;el.style.setProperty('--z',z);if(k){const b=k.getBoundingClientRect();el.scrollLeft+=b.left+fx*b.width-x;el.scrollTop+=b.top+fy*b.height-y}
 LF.onZoom?.(z);clearTimeout(el.zt);el.zt=setTimeout(()=>el.sharpen?.(),260)};
LF.zoomable=el=>{el.style.setProperty('--z',LF.zoom);if(el.zoomOn)return;el.zoomOn=1;let g=null;const two=t=>[Math.hypot(t[0].clientX-t[1].clientX,t[0].clientY-t[1].clientY),[(t[0].clientX+t[1].clientX)/2,(t[0].clientY+t[1].clientY)/2]];
 const start=e=>{if(e.touches.length==2&&!el.classList.contains('drawing')){const[d,c]=two(e.touches);g={d,c,z:LF.zoom}}else g=null};
 el.addEventListener('touchstart',start,{passive:true});el.addEventListener('touchend',start,{passive:true});el.addEventListener('touchcancel',()=>g=null,{passive:true});
 el.addEventListener('touchmove',e=>{if(e.touches.length<2)return;if(e.cancelable)e.preventDefault();if(!g)return;const[d,c]=two(e.touches);el.scrollLeft-=c[0]-g.c[0];el.scrollTop-=c[1]-g.c[1];g.c=c;LF.setZoom(el,g.z*d/(g.d||1),c)},{passive:false});
 for(const n of['gesturestart','gesturechange'])el.addEventListener(n,e=>e.preventDefault());
 el.addEventListener('wheel',e=>{if(!e.ctrlKey)return;e.preventDefault();LF.setZoom(el,LF.zoom*Math.exp(-e.deltaY/200),[e.clientX,e.clientY])},{passive:false})};
let shown=null;
LF.view=async(r,el,onInk)=>{
 el.textContent='';LF.zoomable(el);el.sharpen=()=>el.querySelectorAll('.ink').forEach(k=>{if(r0(k))size(k,r)});r.ink=await LF.ink(r.id);el.r=r;el.onInk=onInk;el.classList.toggle('drawing',!!LF.tool.on);
 const page=(p,inner)=>{const w=document.createElement('div');w.className='pg';const k=document.createElement('canvas');k.className='ink';k.dataset.p=p;w.append(inner,k);el.append(w);pen(k,el,r,p);return k};
 if(r.kind=='img'){const i=new Image;i.alt=r.name;i.src=URL.createObjectURL(LF.file(r));const k=page(1,i);i.onload=()=>{URL.revokeObjectURL(i.src);size(k,r)};return}
 if(r.kind!='pdf'){r.pages.forEach((t,i)=>{const s=document.createElement('div');s.className='slide';if(r.unit){const b=document.createElement('b');b.textContent=r.unit+' '+(i+1);s.append(b)}const p=document.createElement('p');p.textContent=t;s.append(p);el.append(s)});return}
 /* iPads can't draw one picture over about 16 million dots, and OneNote can save a whole page as one very tall sheet.
    So a tall page is drawn in strips, and anything scrolled well out of view is let go */
 /* let go of the last lecture once its page is gone */
 if(shown&&shown.el!=el&&!shown.el.isConnected){shown.d.destroy();shown.el.full=false}
 const d=await openPdf(LF.file(r));shown={d,el};let line=Promise.resolve();
 const io=new IntersectionObserver(l=>l.forEach(x=>{const c=x.target;c.near=x.isIntersecting;
  if(c.classList.contains('ink')){if(c.near){c.done=1;size(c,r)}else if(c.done){c.done=0;c.width=c.height=1}return}
  if(!c.near){c.task?.cancel();if(c.done){c.done=0;c.width=c.height=1;if(![...c.parentNode?.children||[]].some(y=>y.done))try{c.g.cleanup()}catch{}}return}
  if(!c.done)line=line.then(()=>c.near&&!c.done&&el.isConnected&&strip(c)).catch(()=>{})}),{root:el,rootMargin:'700px'});
 const wide=()=>Math.round(Math.min(1600*Math.min(1.5,LF.zoom),el.clientWidth*LF.zoom*Math.min(2,devicePixelRatio))),ink=el.sharpen;
 el.sharpen=()=>{ink();for(const c of el.querySelectorAll('.strips canvas'))if(c.near&&c.done&&Math.abs((c.want||0)-wide())>wide()*.08)line=line.then(()=>c.near&&c.done&&el.isConnected&&Math.abs(c.want-wide())>wide()*.08&&strip(c)).catch(()=>{})};
 const strip=async c=>{c.done=1;const g=c.g,b=g.getViewport({scale:1}),W=wide(),k=W/b.width,t=c.width>1?document.createElement('canvas'):c;/* already showing: draw the sharper one aside, then swap, so it never flashes white */t.width=W;t.height=Math.round(c.h*k);c.want=W;
  try{c.task=g.render({canvasContext:t.getContext('2d'),viewport:g.getViewport({scale:k,offsetY:-c.y*k})});await wait4(c.task.promise,9e4,'slow');if(t!=c){if(c.done){c.width=t.width;c.height=t.height;c.getContext('2d').drawImage(t,0,0)}t.width=t.height=0}}
  catch(e){if(e?.name=='RenderingCancelledException'){c.done=0;c.width=c.height=1;return}const m=document.createElement('p');m.className='warn';m.textContent=e?.message=='big'?'This page is one picture that’s too big for this device to draw. In OneNote, use Print instead of Create PDF, or split the page in two.':'This part of the page couldn’t be drawn.';c.replaceWith(m)}finally{c.task=null}};
 for(let i=1;i<=d.numPages&&el.isConnected;i++){const g=await d.getPage(i),f=g.getViewport({scale:1}),n=Math.max(1,Math.ceil(f.height/f.width/1.6)),w=document.createElement('div'),h=f.height/n;w.className='strips';
  for(let y=0;y<n;y++){const c=document.createElement('canvas');c.g=g;c.y=y*h;c.h=h;c.setAttribute('role','img');c.setAttribute('aria-label','Page '+i+(n>1?', part '+(y+1):''));c.style.aspectRatio=f.width+'/'+h;c.width=c.height=1;w.append(c)}
  const k=page(i,w);for(const c of w.children)io.observe(c);io.observe(k)}};

/* ---------- drawing on lectures ---------- */
/* strokes are kept by page as {c,w,h,p:[x,y,…]} in parts of the page width, so they fit at any size */
LF.tool={on:false,k:'pen',c:'#d62b70'};
const inks={};LF.ink=async id=>inks[id]??=(await tx('readonly',s=>s.get('ink:'+id)).catch(()=>null))?.ink||{};
LF.drawn=r=>!!r&&r.kind!='text'&&Object.values(inks[r.id]||{}).some(l=>l.length);
LF.dropInk=id=>{delete inks[id];return tx('readwrite',s=>s.delete('ink:'+id)).catch(()=>{})};
const stroke=(x,s,W)=>{const p=s.p;x.save();x.strokeStyle=x.fillStyle=s.c;x.lineWidth=s.w*W;x.lineCap=x.lineJoin='round';if(s.h){x.globalAlpha=.35;x.globalCompositeOperation='multiply'}x.beginPath();
 if(p.length<3){x.arc(p[0]*W,p[1]*W,s.w*W/2,0,7);x.fill()}else{x.moveTo(p[0]*W,p[1]*W);for(let i=2;i<p.length-2;i+=2)x.quadraticCurveTo(p[i]*W,p[i+1]*W,(p[i]+p[i+2])/2*W,(p[i+1]+p[i+3])/2*W);x.lineTo(p[p.length-2]*W,p[p.length-1]*W);x.stroke()}x.restore()};
const paintInk=(k,l,now)=>{const x=k.getContext('2d');x.clearRect(0,0,k.width,k.height);for(const s of l||[])stroke(x,s,k.width);if(now)stroke(x,now,k.width)};
const size=(k,r)=>{const b=k.previousSibling;if(!b.clientWidth)return;const q=Math.min(2,devicePixelRatio,Math.sqrt(9e6/(b.clientWidth*b.clientHeight||1)));k.width=b.clientWidth*q;k.height=b.clientHeight*q;paintInk(k,r.ink[k.dataset.p])};
const undo=[];let penSeen=false,wait;
const kept=(el,r)=>{clearTimeout(wait);wait=setTimeout(()=>LF.flushInk(),600);LF.flushInk=()=>{clearTimeout(wait);LF.flushInk=()=>{};el.onInk?.();return tx('readwrite',s=>s.put({id:'ink:'+r.id,ink:r.ink})).catch(()=>{})}};LF.flushInk=()=>{};
addEventListener('pagehide',()=>LF.flushInk());addEventListener('hashchange',()=>LF.flushInk());
function pen(k,el,r,p){
 let s=null,who=null,before=null;const fingers=new Map;
 const at=e=>{const b=k.getBoundingClientRect();return[(e.clientX-b.left)/b.width,(e.clientY-b.top)/b.width].map(v=>Math.round(v*1e4)/1e4)};
 const rub=([x,y])=>{const l=r.ink[p]||[],n=l.filter(t=>{for(let i=0;i<t.p.length;i+=2){const j=Math.min(i+2,t.p.length-2),dx=t.p[j]-t.p[i],dy=t.p[j+1]-t.p[i+1],q=Math.max(0,Math.min(1,((x-t.p[i])*dx+(y-t.p[i+1])*dy)/(dx*dx+dy*dy||1)));if(Math.hypot(t.p[i]+dx*q-x,t.p[i+1]+dy*q-y)<.012+t.w/2)return false}return true});if(n.length!=l.length){r.ink[p]=n;paintInk(k,n)}};
 k.addEventListener('pointerdown',e=>{if(!LF.tool.on)return;e.preventDefault();k.setPointerCapture(e.pointerId);if(e.pointerType=='pen')penSeen=true;
  if(e.pointerType=='touch'){fingers.set(e.pointerId,[e.clientX,e.clientY]);/* with a Pencil, or with two fingers, touch scrolls */if(penSeen||fingers.size>1){if(who!=null&&fingers.has(who)){s=null;who=null;if(before){r.ink[p]=before}paintInk(k,r.ink[p])}return}}
  if(who!=null)return;who=e.pointerId;before=r.ink[p]||[];const t=LF.tool;if(t.k=='rub')return rub(at(e));s={c:t.k=='hi'?t.c=='#2b2230'?'#ffd400':t.c:t.c,w:t.k=='hi'?.026:.0038,p:at(e)};if(t.k=='hi')s.h=1;paintInk(k,r.ink[p],s)});
 k.addEventListener('pointermove',e=>{if(!LF.tool.on)return;if(fingers.has(e.pointerId)){const[x,y]=fingers.get(e.pointerId),q=penSeen?1:fingers.size;fingers.set(e.pointerId,[e.clientX,e.clientY]);if(who!=e.pointerId){el.scrollLeft-=(e.clientX-x)/q;el.scrollTop-=(e.clientY-y)/q;return}}
  if(who!=e.pointerId)return;for(const q of e.getCoalescedEvents?.().length?e.getCoalescedEvents():[e]){const a=at(q);if(!s)rub(a);else if(Math.hypot(a[0]-s.p[s.p.length-2],a[1]-s.p[s.p.length-1])>.0012)s.p.push(...a)}if(s)paintInk(k,r.ink[p],s)});
 const end=e=>{fingers.delete(e.pointerId);if(who!=e.pointerId)return;who=null;if(s){r.ink[p]=[...(r.ink[p]||[]),s];s=null}if(r.ink[p]!=before){undo.push([r,p,before]);if(undo.length>50)undo.shift();kept(el,r)}};
 k.addEventListener('pointerup',end);k.addEventListener('pointercancel',end)}
LF.undo=el=>{const i=undo.findLastIndex(u=>u[0]==el.r);if(i<0)return false;const[[r,p,b]]=undo.splice(i,1);r.ink[p]=b;const k=el.querySelector(`.ink[data-p="${p}"]`);if(k)paintInk(k,b);kept(el,r);return true};
addEventListener('resize',()=>{const el=document.querySelector('#paper');if(el?.r)el.querySelectorAll('.ink').forEach(k=>{if(r0(k))size(k,el.r)})});
const r0=k=>k.done||k.previousSibling.tagName=='IMG';
/* the lecture with the drawings on it, as a PDF */
LF.withInk=async(r,name)=>{
 const out=[],shot=async(c,x,p,w,h)=>{for(const s of(await LF.ink(r.id))[p]||[])stroke(x,s,c.width);const b=await new Promise(q=>c.toBlob(q,'image/jpeg',.88));out.push({j:new Uint8Array(await b.arrayBuffer()),W:c.width,H:c.height,w,h})},c=document.createElement('canvas'),x=c.getContext('2d');
 if(r.kind=='img'){const i=await createImageBitmap(LF.file(r)),k=Math.min(1,2000/i.width);c.width=i.width*k;c.height=i.height*k;x.drawImage(i,0,0,c.width,c.height);await shot(c,x,1,595,595*c.height/c.width)}
 else{const d=await openPdf(LF.file(r));for(let p=1;p<=d.numPages;p++){const g=await d.getPage(p),b=g.getViewport({scale:1}),v=g.getViewport({scale:Math.min(1500/b.width,Math.sqrt(14e6/(b.width*b.height)))});c.width=v.width;c.height=v.height;await g.render({canvasContext:x,viewport:v}).promise;await shot(c,x,p,b.width,b.height);g.cleanup()}d.destroy()}
 return new File([pdf(out)],name,{type:'application/pdf'})};

/* ---------- study sheet ---------- */
/* lines: [style, text]. Pages are drawn as pictures, so every letter and symbol comes out right in OneNote */
LF.sheet=async(title,sub,lines)=>{
 await document.fonts?.ready;const W=1240,H=1754,M=100,jpg=[];let c,x,y;
 const F={h:['400 40px "Mochiy Pop One",Nunito,sans-serif','#c22a68',62],q:['700 29px Nunito,sans-serif','#3a1a2e',42],a:['500 28px Nunito,sans-serif','#3a1a2e',41],n:['500 23px Nunito,sans-serif','#87506d',34],gap:['',0,24],b0:['800 30px Nunito,sans-serif','#c22a68',48],b1:['700 28px Nunito,sans-serif','#3a1a2e',41],b2:['500 27px Nunito,sans-serif','#3a1a2e',40],b3:['500 27px Nunito,sans-serif','#3a1a2e',40]},IN=st=>/^b\d$/.test(st)?44+st[1]*48:0,DOT=(st,yy)=>{const d=+st[1],X=M+IN(st)-26;x.fillStyle=x.strokeStyle=F[st][1];x.lineWidth=2.5;x.beginPath();d==2?x.rect(X-5,yy-5,10,10):x.arc(X,yy,6,0,7);d==1?x.stroke():x.fill()};
 const flush=async()=>{const b=await new Promise(r=>c.toBlob(r,'image/jpeg',.88));jpg.push(new Uint8Array(await b.arrayBuffer()))};
 const page=()=>{c=document.createElement('canvas');c.width=W;c.height=H;x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,W,H);x.fillStyle='#ffb3cf';x.fillRect(0,0,W,22);y=M};
 const line=async(st,t,dot)=>{const[f,col,lh]=F[st];if(y+lh>H-M){await flush();page()}if(t){x.font=f;x.fillStyle=col;x.fillText(t,M+IN(st),y+lh*.75);if(dot)DOT(st,y+lh*.75-9)}y+=lh};
 page();x.font='400 58px "Mochiy Pop One",Nunito,sans-serif';
 const wrap=(st,t)=>{x.font=F[st][0];const o=[];for(const para of String(t).split('\n')){let l='';for(let w of para.split(/\s+/)){while(x.measureText(w).width>W-2*M){let k=w.length;while(x.measureText(w.slice(0,k)).width>W-2*M)k--;if(l){o.push(l);l=''}o.push(w.slice(0,k));w=w.slice(k)}const n=l?l+' '+w:w;if(x.measureText(n).width>W-2*M){o.push(l);l=w}else l=n}o.push(l)}return o};
 for(const l of wrap('h',title))await line('h',l);for(const l of wrap('n',sub))await line('n',l);await line('gap');
 for(const[st,t]of lines){if(st=='gap'){await line('gap');continue}const w=wrap(st,t);if((st=='q'||st=='h')&&y+F[st][2]*(w.length+1)>H-M&&w.length<20){await flush();page()}for(const[i,l]of w.entries())await line(st,l,!i&&IN(st))}
 await flush();
 return pdf(jpg.map(j=>({j,W,H,w:595,h:842})))};
function pdf(pages){
 const enc=new TextEncoder,parts=[],off=[];let n=0;const add=b=>{b=typeof b=='string'?enc.encode(b):b;parts.push(b);n+=b.length},obj=(i,s)=>{off[i]=n;add(i+' 0 obj\n'+s)};
 add('%PDF-1.4\n');obj(1,'<</Type/Catalog/Pages 2 0 R>>\nendobj\n');obj(2,`<</Type/Pages/Count ${pages.length}/Kids[${pages.map((_,i)=>3+i*3+' 0 R').join(' ')}]>>\nendobj\n`);
 pages.forEach(({j,W,H,w,h},i)=>{const k=3+i*3,s=`q ${w.toFixed(2)} 0 0 ${h.toFixed(2)} 0 0 cm /I Do Q`;obj(k,`<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${w.toFixed(2)} ${h.toFixed(2)}]/Contents ${k+1} 0 R/Resources<</XObject<</I ${k+2} 0 R>>>>>>\nendobj\n`);obj(k+1,`<</Length ${s.length}>>stream\n${s}\nendstream\nendobj\n`);obj(k+2,`<</Type/XObject/Subtype/Image/Width ${W}/Height ${H}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${j.length}>>stream\n`);add(j);add('\nendstream\nendobj\n')});
 const at=n,m=off.length;add(`xref\n0 ${m}\n0000000000 65535 f \n${off.slice(1).map(o=>String(o).padStart(10,'0')+' 00000 n \n').join('')}trailer\n<</Size ${m}/Root 1 0 R>>\nstartxref\n${at}\n%%EOF`);
 return new Blob(parts,{type:'application/pdf'})}
/* Word file: a plain zip with the smallest set of parts Word and OneNote accept */
const crc=u=>{let c=~0;for(const b of u){c^=b;for(let k=8;k--;)c=c>>>1^(c&1?0xEDB88320:0)}return~c>>>0};
function zip(files){const E=new TextEncoder,out=[],dir=[];let at=0;
 const head=(sg,extra,n,d,c)=>{const v=new DataView(new ArrayBuffer(extra?46:30));let p=0;const w=(x,b)=>{b==4?v.setUint32(p,x,true):v.setUint16(p,x,true);p+=b};w(sg,4);if(extra)w(20,2);w(20,2);w(2048,2);w(0,2);w(0,2);w(33,2);w(c,4);w(d.length,4);w(d.length,4);w(n.length,2);w(0,2);if(extra){w(0,2);w(0,2);w(0,2);w(0,4);w(at,4)}return new Uint8Array(v.buffer)};
 for(const[name,t]of files){const n=E.encode(name),d=E.encode(t),c=crc(d);dir.push(head(0x02014b50,1,n,d,c),n);out.push(head(0x04034b50,0,n,d,c),n,d);at+=30+n.length+d.length}
 const size=dir.reduce((s,x)=>s+x.length,0),e=new DataView(new ArrayBuffer(22));e.setUint32(0,0x06054b50,true);e.setUint16(8,files.length,true);e.setUint16(10,files.length,true);e.setUint32(12,size,true);e.setUint32(16,at,true);return[...out,...dir,new Uint8Array(e.buffer)]}
function word(title,sub,lines){
 const X=s=>String(s).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g,'').replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'})[c]),R={t:[44,'C22A68',1],h:[30,'C22A68',1],q:[24,'3A1A2E',1],a:[24,'3A1A2E',0],n:[19,'87506D',0],b0:[26,'C22A68',1],b1:[24,'3A1A2E',1],b2:[24,'3A1A2E',0],b3:[24,'3A1A2E',0]};
 const P=(k,t)=>{const[z,c,b]=R[k]||R.a;return`<w:p><w:pPr>${k=='q'||k=='h'||k=='t'?'<w:keepNext/>':''}${/^b\d$/.test(k)?`<w:numPr><w:ilvl w:val="${k[1]}"/><w:numId w:val="1"/></w:numPr>`:''}<w:spacing w:before="${k=='h'?280:0}" w:after="60"/></w:pPr><w:r><w:rPr>${b?'<w:b/>':''}<w:color w:val="${c}"/><w:sz w:val="${z}"/></w:rPr>${X(t||'').split('\n').map(l=>`<w:t xml:space="preserve">${l}</w:t>`).join('<w:br/>')}</w:r></w:p>`};
 const H='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>',O='http://schemas.openxmlformats.org/';
 return zip([['[Content_Types].xml',H+`<Types xmlns="${O}package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/numbering.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.numbering+xml"/></Types>`],
 ['_rels/.rels',H+`<Relationships xmlns="${O}package/2006/relationships"><Relationship Id="r1" Type="${O}officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>`],
 ['word/_rels/document.xml.rels',H+`<Relationships xmlns="${O}package/2006/relationships"><Relationship Id="r1" Type="${O}officeDocument/2006/relationships/numbering" Target="numbering.xml"/></Relationships>`],
 ['word/numbering.xml',H+`<w:numbering xmlns:w="${O}wordprocessingml/2006/main"><w:abstractNum w:abstractNumId="0"><w:multiLevelType w:val="hybridMultilevel"/>${['•','◦','▪','•'].map((b,i)=>`<w:lvl w:ilvl="${i}"><w:start w:val="1"/><w:numFmt w:val="bullet"/><w:lvlText w:val="${b}"/><w:lvlJc w:val="left"/><w:pPr><w:ind w:left="${540+i*500}" w:hanging="300"/></w:pPr></w:lvl>`).join('')}</w:abstractNum><w:num w:numId="1"><w:abstractNumId w:val="0"/></w:num></w:numbering>`],
 ['word/document.xml',H+`<w:document xmlns:w="${O}wordprocessingml/2006/main"><w:body>${P('t',title)+P('n',sub)+lines.map(([k,t])=>k=='gap'?P('n',''):P(k,t)).join('')}<w:sectPr/></w:body></w:document>`]])}
LF.plain=([k,t])=>/^b\d$/.test(k)?'\t'.repeat(+k[1])+'• '+t:t||'';
LF.make=async(fmt,name,title,sub,lines)=>fmt=='docx'?new File(word(title,sub,lines),name+'docx',{type:'application/vnd.openxmlformats-officedocument.wordprocessingml.document'}):fmt=='txt'?new File([[title,sub,'',...lines.map(LF.plain)].join('\n')],name+'txt',{type:'text/plain'}):new File([await LF.sheet(title,sub,lines)],name+'pdf',{type:'application/pdf'});
/* 'shared', 'saved', 'again' when the device wants a fresh tap, or 'no' */
LF.save=async(files,dl)=>{
 if(dl){for(const f of files)await dl.save({filename:f.name,data:f});return'saved'}
 if(navigator.canShare?.({files}))try{await navigator.share({files});return'shared'}catch(e){return e.name=='AbortError'?'no':'again'}
 for(const f of files){const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=f.name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),6e4)}return'saved'};
}
