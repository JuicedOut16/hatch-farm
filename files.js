/* Lecture files: kept on this device only (IndexedDB), read for their words, shown page by page,
   and the study sheet PDF. */
const LF={};
{
let dbp;const open=()=>dbp??=new Promise((ok,no)=>{const r=indexedDB.open('hatchfarm-files',1);r.onupgradeneeded=()=>r.result.createObjectStore('f',{keyPath:'id'});r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
const tx=async(m,f)=>{const d=await open();return new Promise((ok,no)=>{const t=d.transaction('f',m),r=f(t.objectStore('f'));t.oncomplete=()=>ok(r.result);t.onerror=t.onabort=()=>no(t.error)})};
const mem={};
LF.get=async id=>mem[id]??=await tx('readonly',s=>s.get(id)).catch(()=>null)||null;
LF.now=id=>mem[id];
LF.del=id=>{delete mem[id];return tx('readwrite',s=>s.delete(id)).catch(()=>{})};
LF.put=async(id,file)=>{const r={id,name:file.name,type:file.type,...await read(file)};r.buf=await file.arrayBuffer();mem[id]=r;try{navigator.storage?.persist?.()}catch{}
 try{await tx('readwrite',s=>s.put(r));r.kept=true}catch{r.kept=false}return r};
const script=src=>new Promise((ok,no)=>{const e=document.createElement('script');e.src=src;e.onload=ok;e.onerror=()=>no(Error('offline'));document.head.append(e)});
let lib;const pdfjs=()=>lib??=(async()=>{await script('lib/pdf.worker.min.js');await script('lib/pdf.min.js');return window.pdfjsLib})().catch(e=>{lib=null;throw e});
/* the reader is told never to run code found in a file */
const openPdf=async buf=>(await pdfjs()).getDocument({data:new Uint8Array(buf.slice(0)),isEvalSupported:false,verbosity:0}).promise;
/* Word and PowerPoint files are zips of XML */
async function unzip(buf){
 const v=new DataView(buf),u=new Uint8Array(buf);let e=u.length-22;while(e>=0&&v.getUint32(e,true)!=0x06054b50)e--;if(e<0)throw Error('bad');
 const out={};let p=v.getUint32(e+16,true);
 for(let n=v.getUint16(e+10,true);n--;){const m=v.getUint16(p+10,true),c=v.getUint32(p+20,true),nl=v.getUint16(p+28,true),h=v.getUint32(p+42,true),name=new TextDecoder().decode(u.subarray(p+46,p+46+nl));
  out[name]=async()=>{const s=h+30+v.getUint16(h+26,true)+v.getUint16(h+28,true),d=u.slice(s,s+c);return new TextDecoder().decode(m?await new Response(new Blob([d]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer():d)};
  p+=46+nl+v.getUint16(p+30,true)+v.getUint16(p+32,true)}
 return out}
const paras=(xml,p,t)=>[...new DOMParser().parseFromString(xml,'text/xml').getElementsByTagName(p)].map(e=>[...e.getElementsByTagName(t)].map(x=>x.textContent).join('')).filter(x=>x.trim()).join('\n');
async function read(file){
 const ext=(file.name.split('.').pop()||'').toLowerCase(),buf=await file.arrayBuffer();
 if(ext=='pdf'||file.type=='application/pdf'){const d=await openPdf(buf),pages=[];
  for(let i=1;i<=d.numPages;i++){const c=await(await d.getPage(i)).getTextContent();pages.push(c.items.map(x=>(x.str||'')+(x.hasEOL?'\n':'')).join('').trim())}
  d.destroy();return{kind:'pdf',unit:'Page',pages}}
 if(ext=='pptx'){const z=await unzip(buf),pages=[];for(let i=1;z[`ppt/slides/slide${i}.xml`];i++)pages.push(paras(await z[`ppt/slides/slide${i}.xml`](),'a:p','a:t'));if(!pages.length)throw Error('bad');return{kind:'text',unit:'Slide',pages}}
 if(ext=='docx'){const z=await unzip(buf);return{kind:'text',unit:'',pages:[paras(await z['word/document.xml'](),'w:p','w:t')]}}
 if(/^(txt|md|csv|rtf)$/.test(ext)||file.type.startsWith('text/'))return{kind:'text',unit:'',pages:[new TextDecoder().decode(buf)]};
 if(file.type.startsWith('image/'))return{kind:'img',unit:'',pages:['']};
 throw Error('type')}
LF.text=r=>r?r.pages.map((t,i)=>(r.unit?`[${r.unit} ${i+1}]\n`:'')+t).join('\n\n'):'';
LF.words=r=>r?r.pages.join('').replace(/\s/g,'').length:0;
/* show the lecture in el, drawing PDF pages only as they come into view */
LF.view=async(r,el)=>{
 el.textContent='';
 if(r.kind=='img'){const i=new Image;i.alt=r.name;i.src=URL.createObjectURL(new Blob([r.buf],{type:r.type}));i.onload=()=>URL.revokeObjectURL(i.src);el.append(i);return}
 if(r.kind!='pdf'){r.pages.forEach((t,i)=>{const s=document.createElement('div');s.className='slide';if(r.unit){const b=document.createElement('b');b.textContent=r.unit+' '+(i+1);s.append(b)}const p=document.createElement('p');p.textContent=t;s.append(p);el.append(s)});return}
 const d=await openPdf(r.buf),io=new IntersectionObserver(l=>l.forEach(async x=>{const c=x.target;if(!x.isIntersecting||c.done)return;c.done=1;
  const g=await d.getPage(+c.dataset.p),b=g.getViewport({scale:1}),w=Math.min(1600,el.clientWidth*Math.min(2,devicePixelRatio)),v=g.getViewport({scale:w/b.width});c.width=v.width;c.height=v.height;c.style.aspectRatio='auto';g.render({canvasContext:c.getContext('2d'),viewport:v}).promise.catch(()=>{})}),{root:el,rootMargin:'500px'});
 const f=(await d.getPage(1)).getViewport({scale:1});
 for(let i=1;i<=d.numPages;i++){const c=document.createElement('canvas');c.dataset.p=i;c.setAttribute('role','img');c.setAttribute('aria-label','Page '+i);c.style.aspectRatio=f.width+'/'+f.height;c.width=c.height=1;el.append(c);io.observe(c)}};

/* ---------- study sheet ---------- */
/* lines: [style, text]. Pages are drawn as pictures, so every letter and symbol comes out right in OneNote */
LF.sheet=async(title,sub,lines)=>{
 await document.fonts?.ready;const W=1240,H=1754,M=100,jpg=[];let c,x,y;
 const F={h:['400 40px "Mochiy Pop One",Nunito,sans-serif','#c22a68',62],q:['700 29px Nunito,sans-serif','#3a1a2e',42],a:['500 28px Nunito,sans-serif','#3a1a2e',41],n:['500 23px Nunito,sans-serif','#87506d',34],gap:['',0,24]};
 const flush=async()=>{const b=await new Promise(r=>c.toBlob(r,'image/jpeg',.88));jpg.push(new Uint8Array(await b.arrayBuffer()))};
 const page=()=>{c=document.createElement('canvas');c.width=W;c.height=H;x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,W,H);x.fillStyle='#ffb3cf';x.fillRect(0,0,W,22);y=M};
 const line=async(st,t)=>{const[f,col,lh]=F[st];if(y+lh>H-M){await flush();page()}if(t){x.font=f;x.fillStyle=col;x.fillText(t,M,y+lh*.75)}y+=lh};
 page();x.font='400 58px "Mochiy Pop One",Nunito,sans-serif';
 const wrap=(st,t)=>{x.font=F[st][0];const o=[];for(const para of String(t).split('\n')){let l='';for(let w of para.split(/\s+/)){while(x.measureText(w).width>W-2*M){let k=w.length;while(x.measureText(w.slice(0,k)).width>W-2*M)k--;if(l){o.push(l);l=''}o.push(w.slice(0,k));w=w.slice(k)}const n=l?l+' '+w:w;if(x.measureText(n).width>W-2*M){o.push(l);l=w}else l=n}o.push(l)}return o};
 for(const l of wrap('h',title))await line('h',l);for(const l of wrap('n',sub))await line('n',l);await line('gap');
 for(const[st,t]of lines){if(st=='gap'){await line('gap');continue}const w=wrap(st,t);if((st=='q'||st=='h')&&y+F[st][2]*(w.length+1)>H-M&&w.length<20){await flush();page()}for(const l of w)await line(st,l)}
 await flush();
 const enc=new TextEncoder,parts=[],off=[];let n=0;const add=b=>{b=typeof b=='string'?enc.encode(b):b;parts.push(b);n+=b.length},obj=(i,s)=>{off[i]=n;add(i+' 0 obj\n'+s)};
 add('%PDF-1.4\n');obj(1,'<</Type/Catalog/Pages 2 0 R>>\nendobj\n');obj(2,`<</Type/Pages/Count ${jpg.length}/Kids[${jpg.map((_,i)=>3+i*3+' 0 R').join(' ')}]>>\nendobj\n`);
 jpg.forEach((j,i)=>{const k=3+i*3,s='q 595 0 0 842 0 0 cm /I Do Q';obj(k,`<</Type/Page/Parent 2 0 R/MediaBox[0 0 595 842]/Contents ${k+1} 0 R/Resources<</XObject<</I ${k+2} 0 R>>>>>>\nendobj\n`);obj(k+1,`<</Length ${s.length}>>stream\n${s}\nendstream\nendobj\n`);obj(k+2,`<</Type/XObject/Subtype/Image/Width ${W}/Height ${H}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${j.length}>>stream\n`);add(j);add('\nendstream\nendobj\n')});
 const at=n,m=off.length;add(`xref\n0 ${m}\n0000000000 65535 f \n${off.slice(1).map(o=>String(o).padStart(10,'0')+' 00000 n \n').join('')}trailer\n<</Size ${m}/Root 1 0 R>>\nstartxref\n${at}\n%%EOF`);
 return new Blob(parts,{type:'application/pdf'})};
/* Word file: a plain zip with the smallest set of parts Word and OneNote accept */
const crc=u=>{let c=~0;for(const b of u){c^=b;for(let k=8;k--;)c=c>>>1^(c&1?0xEDB88320:0)}return~c>>>0};
function zip(files){const E=new TextEncoder,out=[],dir=[];let at=0;
 const head=(sg,extra,n,d,c)=>{const v=new DataView(new ArrayBuffer(extra?46:30));let p=0;const w=(x,b)=>{b==4?v.setUint32(p,x,true):v.setUint16(p,x,true);p+=b};w(sg,4);if(extra)w(20,2);w(20,2);w(2048,2);w(0,2);w(0,2);w(33,2);w(c,4);w(d.length,4);w(d.length,4);w(n.length,2);w(0,2);if(extra){w(0,2);w(0,2);w(0,2);w(0,4);w(at,4)}return new Uint8Array(v.buffer)};
 for(const[name,t]of files){const n=E.encode(name),d=E.encode(t),c=crc(d);dir.push(head(0x02014b50,1,n,d,c),n);out.push(head(0x04034b50,0,n,d,c),n,d);at+=30+n.length+d.length}
 const size=dir.reduce((s,x)=>s+x.length,0),e=new DataView(new ArrayBuffer(22));e.setUint32(0,0x06054b50,true);e.setUint16(8,files.length,true);e.setUint16(10,files.length,true);e.setUint32(12,size,true);e.setUint32(16,at,true);return[...out,...dir,new Uint8Array(e.buffer)]}
function word(title,sub,lines){
 const X=s=>String(s).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g,'').replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'})[c]),R={t:[44,'C22A68',1],h:[30,'C22A68',1],q:[24,'3A1A2E',1],a:[24,'3A1A2E',0],n:[19,'87506D',0]};
 const P=(k,t)=>{const[z,c,b]=R[k]||R.a;return`<w:p><w:pPr>${k=='q'||k=='h'||k=='t'?'<w:keepNext/>':''}<w:spacing w:before="${k=='h'?280:0}" w:after="60"/></w:pPr><w:r><w:rPr>${b?'<w:b/>':''}<w:color w:val="${c}"/><w:sz w:val="${z}"/></w:rPr>${X(t||'').split('\n').map(l=>`<w:t xml:space="preserve">${l}</w:t>`).join('<w:br/>')}</w:r></w:p>`};
 const H='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>',O='http://schemas.openxmlformats.org/';
 return zip([['[Content_Types].xml',H+`<Types xmlns="${O}package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>`],
 ['_rels/.rels',H+`<Relationships xmlns="${O}package/2006/relationships"><Relationship Id="r1" Type="${O}officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>`],
 ['word/document.xml',H+`<w:document xmlns:w="${O}wordprocessingml/2006/main"><w:body>${P('t',title)+P('n',sub)+lines.map(([k,t])=>k=='gap'?P('n',''):P(k,t)).join('')}<w:sectPr/></w:body></w:document>`]])}
LF.make=async(fmt,name,title,sub,lines)=>fmt=='docx'?new File(word(title,sub,lines),name+'docx',{type:'application/vnd.openxmlformats-officedocument.wordprocessingml.document'}):fmt=='txt'?new File([[title,sub,'',...lines.map(([,t])=>t||'')].join('\n')],name+'txt',{type:'text/plain'}):new File([await LF.sheet(title,sub,lines)],name+'pdf',{type:'application/pdf'});
/* 'shared', 'saved', 'again' when the device wants a fresh tap, or 'no' */
LF.save=async(files,dl)=>{
 if(dl){for(const f of files)await dl.save({filename:f.name,data:f});return'saved'}
 if(navigator.canShare?.({files}))try{await navigator.share({files});return'shared'}catch(e){return e.name=='AbortError'?'no':'again'}
 for(const f of files){const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=f.name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),6e4)}return'saved'};
}
