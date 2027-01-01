/* Study helper that runs on the device: no AI service, no network. It finds the sentences in a lecture that answer a
   question, and turns the lecture's own sentences into new questions. It never adds anything the lecture doesn't say. */
const BRAIN={};
{
const STOP=new Set('a an the and or but if then than so as of at by for from in into on onto to up with without within about over under between during through after before above below is are was were be been being am do does did done have has had having can could will would shall should may might must not no nor it its this that these those they them their there here he she his her we our you your i me my what which who whom whose when where why how many much long often fast explain describe define definition list name give tell mean means meaning function functions role purpose difference main two three following happen happens work works called used use uses type types kind kinds example examples important occur occurs also very more most less least some any each every other another such only just both either neither all one act acts acting go goes going get gets located location place'.split(' '));
/* everyday words that make poor blanks */
const DULL=new Set('because however therefore usually normally often sometimes always never first second third large small high higher low lower increase increased decrease decreased different similar several various include includes including cause causes caused result results become becomes make makes made allow allows allowed help helps need needs needed people person patient patients time times number amount part parts part level levels area areas system process form forms found known common general specific normal abnormal body side sides body year years day days hour hours minute minutes per percent about around along across against toward towards weeks week months month lecture slide chapter figure table next last great good best well much many most between under over another'.split(' '));
const JUNK=/https?:|www\.|@|©|copyright|all rights|et al|references|learning objectives|^objectives|^outline|^agenda|^questions\??$|^thank/i;
const stem=w=>{w=w.toLowerCase().replace(/['’]s$/,'');if(/^\d/.test(w)||w.length<4)return w;for(const[a,b]of[['ational','ate'],['ization','ize'],['iveness','ive'],['fulness','ful'],['ations','ate'],['ation','ate'],['ies','y'],['sses','ss'],['ing',''],['ed',''],['es',''],['ly',''],['s','']])if(w.endsWith(a)&&w.length-a.length>=3&&!(a=='s'&&/(ss|us|is)$/.test(w))){w=w.slice(0,-a.length)+b;break}return w.replace(/([^aeiouls])\1$/,'$1').replace(/e$/,'')};
const words=t=>t.match(/[\p{L}\p{N}]+(?:['’.-][\p{L}\p{N}]+)*/gu)||[],terms=t=>words(t).flatMap(w=>/-/.test(w)?[w,...w.split('-')]:[w]).filter(w=>!STOP.has(w.toLowerCase())).map(stem);
const cap=s=>s?s[0].toUpperCase()+s.slice(1):s,tidy=s=>s.replace(/\s+/g,' ').replace(/^[\s•*●○▪–—·-]+/,'').trim();
const BUL=/^\s*(?:[•*●○▪·]|[-–—]\s|\d{1,2}[.)]\s|[a-z][.)]\s)/;
/* text to units: one sentence or bullet each, knowing its page and the heading above it. PDFs break lines mid-sentence, so join those */
BRAIN.units=(pages,unit)=>{const U=[];pages.forEach((raw,pi)=>{const lines=[];let dot=false;
 for(const l0 of String(raw||'').split(/\n+/)){const l=l0.replace(/\s+/g,' ').trim();if(!l)continue;/* some PDFs put the bullet on a line of its own */if(/^[•*●○▪·–-]$/.test(l)){dot=true;continue}const b=dot||BUL.test(l0),p=lines.at(-1);dot=false;
  if(p&&!b&&!/[.!?:;]$/.test(p.t)&&(/^[a-z(]/.test(l)||/[,–-]$/.test(p.t)||/\b(of|the|and|or|a|an|to|in|with|by|for|from|on|at|is|are|that|which|as)$/i.test(p.t))&&(unit!='Slide'||/^[a-z(]/.test(l)&&p.t.length>50)){p.t=/[a-z]-$/.test(p.t)&&/^[a-z]/.test(l)?p.t.slice(0,-1)+l:p.t+' '+l}else lines.push({t:l,b})}
 /* slides rarely mark bullets, so past the title a short line is a point, not a heading, unless it ends in a colon or a paragraph follows */
 let h='';for(const[li,x]of lines.entries()){const nx=lines[li+1];const t=tidy(x.t.replace(/^\d{1,2}[.)]\s+/,'')),n=words(t).length;if(!n||JUNK.test(t))continue;
  const head=!x.b&&(!li||/:$/.test(t)||!unit&&nx&&!nx.b&&words(nx.t).length>9)&&n<=9&&!/[.!;]$/.test(t)&&!/\b(is|are|was|were|has|have|can)\b/i.test(t)&&!/:\s*\S/.test(t);
  if(head){h=t.replace(/[:?]$/,'');U.push({t,p:unit?unit+' '+(pi+1):'',pi,h:'',head:true});continue}
  /* full stops end a sentence unless they follow an initial or a short form */
  const s=t.replace(/\b(e\.g|i\.e|vs|etc|Dr|Mr|Mrs|Fig|approx|spp|sp|[A-Z])\.\s/g,'$1\u0001 ').split(/(?<=[.!?])\s+(?=[A-Z0-9“"(])/);
  for(const y of s){const z=tidy(y.replace(/\u0001/g,'.'));if(words(z).length>1||/[a-z]{4,}/i.test(z)&&li)U.push({t:z,p:unit?unit+' '+(pi+1):'',pi,h,b:x.b})}}});return U};
BRAIN.index=(U,name='')=>{const df={},pg={};for(const u of U){u.k=new Set(terms(u.t));u.hk=new Set(terms(u.h||''));u.pk=pg[u.pi]??=new Set;for(const w of u.k)u.pk.add(w);for(const w of new Set([...u.k,...u.hk]))df[w]=(df[w]||0)+1}
 /* "sinoatrial (SA) node": either name finds the other */
 const al={};for(const u of U)for(const m of u.t.matchAll(/((?:[\p{L}-]+\s+){1,6})\(([A-Z][A-Za-z0-9]{1,7})\)/gu)){const s=m[2].replace(/s$/,''),w=words(m[1]);let long=null;for(let n=1;n<=w.length;n++){const c=w.slice(-n);if(c[0][0].toLowerCase()==s[0].toLowerCase()&&!STOP.has(c[0].toLowerCase())&&new RegExp([...s.toLowerCase()].join('.*')).test(c.join('').toLowerCase()))long=c}if(long){const L=long.map(stem),S=stem(s);(al[S]??=[]).push(...L);if(L.length==1)(al[L[0]]??=[]).push(S)}}
 /* names keep their capital, ordinary words lose it mid-question */
 const mid=new Set(U.flatMap(u=>words(u.t).slice(1).filter(w=>/^[A-Z][a-z]/.test(w)&&!u.head)));
 /* what the whole lecture is about. Slides leave it unsaid, so a question naming it still counts as covered */
 const topic=new Set([...terms(name.replace(/\blecture\b|\d+/gi,'')),...(U[0]?.head?terms(U[0].t):[])]);for(const[k,v]of Object.entries(al))if([...topic].some(t=>near(t,v[0])||near(t,k))){topic.add(k)}
 return{U,df,al,mid,topic,N:U.length}};
/* vet school words for things lectures say more plainly */
const SAME={};for(const l of ['etiology aetiology cause causes caused agent pathogen','transmission transmitted transmit spread spreads route shed','signs sign symptoms symptom presentation','treatment treated treat therapy treatments drug','prevention prevent prevented vaccine vaccination control','diagnosis diagnosed diagnose diagnostic test','prognosis survival outcome','mortality fatal death die deaths','lesions lesion','zoonotic zoonosis humans']){const k=[...new Set(l.split(' ').map(stem))];for(const w of k)SAME[w]=k.filter(x=>x!=w)}
const idf=(I,w)=>Math.log(1+(I.N+1)/((I.df[w]||0)+.5)),near=(a,b)=>a==b||a.length>4&&b.length>4&&(a.startsWith(b)||b.startsWith(a))&&Math.abs(a.length-b.length)<7;
const hit=(I,w,S)=>{if(S.has(w))return 1;for(const k of S)if(near(k,w))return .9;if(SAME[w]?.some(x=>S.has(x)))return .85;const a=I.al[w];if(a&&a.every(x=>S.has(x)))return .9;return 0};
/* best places for a question. cover = how much of what was asked really is there */
BRAIN.find=(I,q,extra='')=>{const T=[...new Set(terms(q))],X=[...new Set(terms(extra))].filter(w=>!T.includes(w));if(!T.length&&!X.length)return[];
 const W=T.map(w=>{const tp=hit(I,w,I.topic)>0;return[w,idf(I,w)*(tp?.35:1),tp]}),tot=W.reduce((s,x)=>s+x[1],0)||1,ql=q.toLowerCase(),first=T[0],of=ql.match(/\b(?:the|some|main|three|two|four|five)? ?([a-z]{4,}) (?:of|for|in) /),lead=of&&!/^(name|kind|rate|part)/.test(of[1])?stem(of[1]):'';
 return I.U.map((u,i)=>{let c=0,s=0;for(const[w,v,tp]of W){const d=hit(I,w,u.k),e=d||.7*hit(I,w,u.hk);c+=v*Math.max(e,.5*hit(I,w,u.pk),tp?.8:0);s+=v*(d||.45*(e>0))}for(const w of X)s+=.6*idf(I,w)*hit(I,w,u.k);
  const cover=c/tot,t=u.t;if(!s)return null;
  if(/\b(what (is|are)|define|meaning)\b/.test(ql)&&T.length<5&&new RegExp('^(?:the |an? )?[^.]{0,'+(q.length+12)+'}?\\b(is|are|means|refers to)\\b|^[^:]{2,40}:','i').test(t)&&terms(t).slice(0,4).some(w=>near(w,first)))s*=1.5;
  if(lead&&words(t).slice(0,3).some(w=>near(stem(w),lead))&&cover>=.52)s=s*1.5+.7*tot;
  if(/\b(why|purpose|reason)\b/.test(ql)&&/\b(because|so|due to|to allow|in order|allows?|prevents?|helps?|therefore)\b/i.test(t))s*=1.3;
  if(/\b(how (many|much|fast|long|often)|what (percent|rate|number|temperature)|rate|percent|range)\b/.test(ql))s*=/\d/.test(t)?1.45:.75;
  if(/\bwhat (do|does)\b/.test(ql)&&terms(t).slice(0,4).some(w=>near(w,first)))s*=1.25;
  s/=1+Math.max(0,words(t).length-28)/40;return{i,u,s,cover}}).filter(Boolean).sort((a,b)=>b.s-a.s)};
const under=(I,i)=>{const o=[],h=I.U[i];for(let k=i+1;k<I.U.length&&o.length<6;k++){const u=I.U[k];if(u.head||u.pi!=h.pi)break;o.push(u)}return o};
/* an answer in the lecture's own words, or null when the lecture doesn't cover it */
BRAIN.answer=(I,q)=>{const F=BRAIN.find(I,q).filter(x=>x.cover>=.52);for(const x of F.slice(0,6)){const u=x.u;let l;
  if(u.head||/:$/.test(u.t)||terms(u.t).every(w=>terms(q).includes(w))){/* a heading: the answer is what's listed under it */l=under(I,x.i);if(!l.length)continue}
  else{l=[u];const n=I.U[x.i+1];if(n&&!n.head&&n.pi==u.pi&&/^(this|it|they|these|that)\b/i.test(n.t)&&words(u.t).length+words(n.t).length<50)l.push(n)}
  const a=l.map(y=>y.t).join(l.length>1&&l.every(y=>words(y.t).length<14&&!/[.!?]$/.test(y.t))?'; ':' ').slice(0,600);if(a.toLowerCase().replace(/\W/g,'')==q.toLowerCase().replace(/\W/g,''))continue;return{a,p:u.p,s:l[0].t,low:x.cover<.66}}return null};
/* where a question lives, with the lines around it */
BRAIN.passage=(I,q,a)=>{const x=BRAIN.find(I,q,a).find(x=>!x.u.head&&x.cover>=.45);if(!x)return null;const o=[x.u];const b=I.U[x.i-1],n=I.U[x.i+1];if(b&&!b.head&&b.pi==x.u.pi)o.unshift(b);if(n&&!n.head&&n.pi==x.u.pi)o.push(n);return{p:x.u.p,h:x.u.h,t:o.map(y=>y.t+(/[.!?:;]$/.test(y.t)?'':'.')).join(' ')}};

const PRO=/^(this|that|these|those|it|they|there|here|he|she|we|you|i|what|which|who|when|where|if|in|on|at|for|as|but|and|or|so|because|some|many|most|all|each|both|one|another|other|its|their|our|your|however|also|then|note|remember|see|with|by|after|before|during|once|while|although)\b/i;
const VERB='produce cause control carry delay filter regulate prevent increase decrease store release secrete allow transport remove stimulate inhibit break protect connect spread conduct set pump send receive absorb convert bind activate block reduce maintain provide support detect kill destroy attack fight trigger separate return deliver collect form create supply cover line act slow relax contract dilate constrict digest synthesize'.split(' '),third=v=>/(s|sh|ch|x)$/.test(v)?v+'es':/[^aeiou]y$/.test(v)?v.slice(0,-1)+'ies':v+'s';
const VS=new Map(VERB.flatMap(v=>[[third(v),1],[v,0]])),RV=new RegExp('^((?:the |an? )?[\\p{L}\\p{N}()/-]+(?: [\\p{L}\\p{N}()/-]+){0,4}?) ('+[...VS.keys()].sort((a,b)=>b.length-a.length).join('|')+') (.{8,})$','iu');
let MID=new Set;const lowThe=s=>/^([A-Z][a-z]+|A)\b/.test(s)&&!MID.has(words(s)[0])?s[0].toLowerCase()+s.slice(1):s,end=s=>s.replace(/[.;,]+$/,'');
const R=n=>Math.floor(Math.random()*n),mix=a=>{a=[...a];for(let i=a.length;i>1;){const j=R(i--);[a[i],a[j]]=[a[j],a[i]]}return a};
const good=x=>{const w=words(x);return w.length<=6&&!PRO.test(x)&&!/[,;:]|\b(and|or)\b/i.test(x)&&terms(x).length>0&&!/\b(of|and|or|to|in|that|which|who)$/i.test(x)};
/* words this lecture leans on: in a heading, or used in several places */
const keys=I=>{const c={};for(const u of I.U){const seen=new Set;for(const w of words(u.t)){const l=w.toLowerCase();if(seen.has(l)||STOP.has(l)||DULL.has(l)||VS.has(l)||/^\d/.test(w)||(w.length<5&&!/^[A-Z]{2,}/.test(w))||/(ly|ing|ed)$/.test(l))continue;seen.add(l);const k=c[l]??={w,n:0};k.n+=u.head?1.5:1;if(/^[A-Z]{2,}/.test(w))k.n+=1}}return Object.fromEntries(Object.entries(c).filter(([,k])=>k.n>=2))};
/* how out of place a wrong choice looks next to the right one */
const odd=(x,a,N)=>Math.abs(words(x).length-N)+(/s$/.test(x)!=/s$/.test(a)?.8:0)+(/^[A-Z]{2}/.test(x)!=/^[A-Z]{2}/.test(a)?.8:0);
const like=(a,l,n=3)=>{const N=words(a).length;return mix([...new Set(l)].filter(x=>x&&x.toLowerCase()!=a.toLowerCase()&&!x.toLowerCase().includes(a.toLowerCase())&&!a.toLowerCase().includes(x.toLowerCase()))).sort((x,y)=>odd(x,a,N)-odd(y,a,N)).slice(0,n)};
const numbers=a=>{const o=new Set;for(const f of mix([.5,2,1.5,.25,3,.75,4,1.25])){const t=a.replace(/\d[\d,]*(?:\.\d+)?/g,x=>{const d=(x.split('.')[1]||'').length,v=+x.replace(/,/g,'')*f;return d?v.toFixed(d):String(Math.max(1,Math.round(v)))});if(t!=a&&!/\b(\d+) ?(?:to|-|–) ?\1\b/.test(t)&&!(/%|percent/.test(a)&&parseFloat(t)>100))o.add(t);if(o.size==3)break}return[...o]};
/* new questions, best first and spread over the pages. Each has q, a, p, s (the sentence) and w (wrong choices) */
BRAIN.write=(I,n,skip=[])=>{MID=I.mid;const K=keys(I),out=[],have=new Set(skip.map(s=>terms(s).sort().join()));
 /* a slide title with its points makes one "list them" question */
 I.U.forEach((u,i)=>{if(!u.head||words(u.t).length>6||/^(overview|introduction|summary|review|background|conclusion)/i.test(u.t))return;const l=under(I,i);if(l.length>2&&l.every(x=>words(x.t).length<9&&!/[.!?]$/.test(x.t)))out.push({kind:'list',v:3.1+Math.random()*.6,q:`${end(u.t)}: what does the lecture list?`,a:l.map(x=>end(x.t)).join('; '),p:u.p,pi:u.pi,s:l[0].t,g:'list'})});
 for(const u of I.U){const t=end(u.t),N=words(t).length;if(u.head||N<4||N>34||/\?$/.test(u.t)||/[=→]/.test(t)&&N<6)continue;let m;const add=(kind,v,q,a,g)=>out.push({kind,v:v+Math.random()*.6,q,a:cap(a),p:u.p,pi:u.pi,s:u.t,g});
  if(!PRO.test(t)){
   if((m=t.match(/^(.+?) (is|are) (?:defined as |called |known as )?(.{8,})$/))&&good(m[1])&&(/^(an?|the|one|any|when) /i.test(m[3])||m[2]=='are'&&words(m[3]).slice(0,3).some(w=>/[^s]s$/.test(w))&&!/^(not|too|also|more|less|very|usually|often|used|found|located|important|common)\b/i.test(m[3])))add('def',3,`What ${m[2]} ${lowThe(m[1])}?`,m[3],'def');
   else if((m=t.match(/^(.+?) (means|refers to) (.{8,})$/))&&good(m[1]))add('def',3,`What does ${lowThe(m[1])} mean?`,m[3],'def');
   else if((m=t.match(RV))&&good(m[1])&&!DULL.has(m[1].toLowerCase()))add('do',2.8,VS.get(m[2].toLowerCase())?`What does ${lowThe(m[1])} do?`:`What do ${lowThe(m[1])} do?`,m[2]+' '+m[3],'do');
   else if((m=t.match(/^([^:]{3,45})(?::| [–—-]) (.{12,})$/))&&good(m[1]))add('def',2.4,u.h&&!u.h.toLowerCase().includes(m[1].toLowerCase())?`${u.h}: what does the lecture say about ${lowThe(m[1])}?`:`What does the lecture say about ${lowThe(m[1])}?`,m[2],'def')}
  if(N>=6&&!/^(this|it|they|these|those|that)\b/i.test(t)){
   if((m=t.match(/(?<![\p{L}\d.:/-])\d[\d,.]*\d?(?![:/]\d)(?:\s?(?:to|-|–)\s?\d[\d,.]*\d?)?(?:\s?(?:%|percent|million|billion|thousand|°[CF]?|mmHg|mg|kg|mL|ml|cm|mm|bpm|L|g)(?!\p{L}))?/u))&&!/^(19|20)\d\d$/.test(m[0]))add('num',2.6,'Fill in the blank: '+t.replace(m[0],'_____')+'.',m[0].trim(),'num');
   const c=words(t).filter((w,i)=>K[w.toLowerCase()]&&t.split(w).length==2).sort((a,b)=>K[b.toLowerCase()].n-K[a.toLowerCase()].n)[0];
   if(c)add('gap',2,'Fill in the blank: '+t.replace(c,'_____')+'.',c,'gap')}}
 const seen=new Set,used=new Set,per={},res=[];out.sort((a,b)=>b.v-a.v);
 for(let round=1;round<9&&res.length<n;round++)for(const x of out){if(res.length>=n)break;const sig=terms(x.q).sort().join();if(used.has(x)||seen.has(x.s)||have.has(sig)||(per[x.pi]||0)>=round||x.kind=='gap'&&res.filter(y=>y.kind=='gap').length>=Math.max(2,Math.ceil(n*.5*(1+round/8))))continue;used.add(x);seen.add(x.s);have.add(sig);per[x.pi]=(per[x.pi]||0)+1;res.push(x)}
 const pool=g=>out.filter(y=>y.g==g).map(y=>y.a),kw=Object.values(K).map(k=>cap(k.w));
 for(const x of res){const w=x.kind=='num'?numbers(x.a):like(x.a,x.kind=='gap'?kw:[...pool(x.g),...(pool(x.g).length<4?pool(x.g=='do'?'def':'do'):[])]);if(w.length==3)x.w=w}
 return res};
}
