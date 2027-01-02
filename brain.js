/* Study helper that runs on the device: no AI service, no network. It finds the sentences in a lecture that answer a
   question, and turns the lecture's own sentences into new questions. It never adds anything the lecture doesn't say. */
const BRAIN={};
{
const STOP=new Set('a an the and or but if then than so as of at by for from in into on onto to up with without within about over under between during through after before above below is are was were be been being am do does did done have has had having can could will would shall should may might must not no nor it its this that these those they them their there here he she his her we our you your i me my what which who whom whose when where why how many much long often fast explain describe define definition list name give tell mean means meaning function functions role purpose difference main two three following happen happens work works called used use uses type types kind kinds example examples important occur occurs also very more most less least some any each every other another such only just both either neither all one act acts acting go goes going get gets located location place'.split(' '));
/* everyday words that make poor blanks */
const DULL=new Set('because however therefore usually normally often sometimes always never first second third large small high higher low lower increase increased decrease decreased different similar several various include includes including cause causes caused result results become becomes make makes made allow allows allowed help helps need needs needed people person patient patients time times number amount part parts part level levels area areas system process form forms found known common general specific normal abnormal body side sides body year years day days hour hours minute minutes per percent about around along across against toward towards weeks week months month lecture slide chapter figure table next last great good best well much many most between under over another disease diseases virus viruses bird birds animal animals dog dogs cat cats horse horses cow cows chicken chickens sign signs clinical treatment treated transmitted infected show shows'.split(' '));
const JUNK=/https?:|www\.|@|©|copyright|all rights|et al|references|learning objectives|^objectives|^outline|^agenda|^questions\??$|^thank/i;
const stem=w=>{w=w.toLowerCase().replace(/['’]s$/,'');if(/^\d/.test(w)||w.length<4)return w;for(const[a,b]of[['ational','ate'],['ization','ize'],['iveness','ive'],['fulness','ful'],['ations','ate'],['ation','ate'],['ies','y'],['sses','ss'],['ing',''],['ed',''],['es',''],['ly',''],['s','']])if(w.endsWith(a)&&w.length-a.length>=3&&!(a=='s'&&/(ss|us|is)$/.test(w))){w=w.slice(0,-a.length)+b;break}return w.replace(/([^aeiouls])\1$/,'$1').replace(/e$/,'')};
const words=t=>t.match(/[\p{L}\p{N}]+(?:['’.-][\p{L}\p{N}]+)*/gu)||[],terms=t=>words(t).flatMap(w=>/-/.test(w)?[w,...w.split('-')]:[w]).filter(w=>!STOP.has(w.toLowerCase())).map(stem);
const cap=s=>s?s[0].toUpperCase()+s.slice(1):s,tidy=s=>s.replace(/\s+/g,' ').replace(/^[\s•*●○▪–—·-]+/,'').trim();
const BUL=/^\s*(?:[•*●○▪·]|[-–—]\s|\d{1,2}[.)]\s|[a-z][.)]\s)/;
/* text to units: one sentence or bullet each, knowing its page and the heading above it. PDFs break lines mid-sentence, so join those */
/* the lecture's own details (its name, number, date, teacher, course) are not something to study */
const MON='(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sept?(?:ember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\\.?',DATE=new RegExp(`(?:\\b(?:mon|tues?|wed(?:nes)?|thu(?:rs)?|fri|sat(?:ur)?|sun)(?:day)?\\.?,?\\s+)?(?:\\b${MON}\\s+\\d{1,2}(?:st|nd|rd|th)?(?:,?\\s+\\d{4})?\\b|\\b\\d{1,2}(?:st|nd|rd|th)?\\s+${MON}(?:,?\\s+\\d{4})?\\b|\\b${MON},?\\s+\\d{4}\\b|\\b\\d{1,2}[/.-]\\d{1,2}[/.-]\\d{2,4}\\b|\\b\\d{4}-\\d{2}-\\d{2}\\b|\\b(?:fall|spring|summer|winter|autumn)(?: semester| term| quarter)?,?\\s+\\d{4}\\b)|\\b\\d{1,2}:\\d{2}\\s*(?:[ap]\\.?m\\.?)?`,'gi'),
 NUMBERED=/^\s*(?:lecture|lec|week|module|unit|chapter|class|session|part)\s*(?:#|no\.?)?\s*\d{1,3}[a-z]?\b\s*[:.,|–—-]*\s*/i,
 ABOUT=/^\s*(?:lecture|lecture (?:name|title|date|number|topic)|title|date|date (?:created|modified)|course(?: (?:name|number|code|title))?|class|instructors?|professors?|lecturers?|teachers?|author|authors|presenters?|speakers?|presented by|prepared by|created(?: by| on)?|written by|taught by|given by|updated|last updated|revised|semester|term|room|time|due|due date|e-?mail|contact|phone|office(?: hours)?|exam date|next (?:class|lecture)|file ?name|topic)\s*:\s*/i,
 PERSON=/\b(?:dr|prof|professor|instructor)\.?\s+[A-Z][\w.’'-]*(?:\s+[A-Z][\w.’'-]*){0,3}|\b[A-Z][\w.’'-]+(?:\s+[A-Z][\w.’'-]*){0,3},?\s+(?:B?\.?D\.?V\.?M|V\.?M\.?D|Ph\.?D|BVSc|BVMS|MRCVS|DACV\w*|DABVP|DACZM|MPH)\b\.?(?:,?\s*(?:DVM|VMD|PhD|MS|MSc|MPH|BVSc|MRCVS|DACV\w*|DABVP|DACZM|Diplomate\b.*))*/g,
 HOUSE=/@\w+\.|https?:|www\.|©|copyright|all rights reserved|office hours|^(?:page|slide)\s*\d+(?:\s*(?:of|\/)\s*\d+)?$|^(?:the )?(?:university|college|school|department) of\b|\b(?:university|college of veterinary medicine|school of veterinary medicine)$|^(?:required |assigned |suggested )?readings?\b|^(?:learning |lecture |course )?(?:objectives|outline|agenda)$|^(?:any )?questions\??$|^thank you/i;
/* what is left of a line once those details are gone. '' means it was nothing else */
const study=(t,top)=>{if(words(t).length<16&&HOUSE.test(t))return'';const a=t.match(ABOUT);let x=t.replace(NUMBERED,'');if(a){const k=a[0].toLowerCase();x=t.slice(a[0].length);if(!/^\s*(lecture|title|topic|lecture (title|name|topic))\s*:/.test(k))return''}
 const y=x.replace(DATE,' ').replace(PERSON,' ').replace(/\b(?:by|on|presented|lecture|course|class|and|with)\b/gi,' ');if(!/\p{L}{2,}/u.test(y)&&(y.trim()!=x.trim()||x!=t||!x.trim()))return'';
 if(top&&/^[A-Z]{2,5}[ -]?\d{3,4}[A-Z]?\s*(?:$|[:|–—-])/.test(x)){x=x.replace(/^[A-Z]{2,5}[ -]?\d{3,4}[A-Z]?\s*[:|–—-]*\s*/,'');if(!x)return''}
 return top&&x.length<120?x.replace(DATE,' ').replace(PERSON,' ').replace(/\s+/g,' ').replace(/^[\s:|,–—-]+|[\s:|,–—-]+$/g,''):x};
const THE='(?:this|the|your|my|our|that|today’s|today\'s)',IT0='(?:lecture|presentation|slide ?shows?|slide ?decks?|slides?|powerpoint|course|handout|document|file|notes?|study sheet|module|pdf)s?';
const ADMINQ=[new RegExp(`\\b(?:name|title|date|day|number|topic|subject|author|presenter|instructor|professor|lecturer|speaker|length|purpose|focus|semester|year)s?\\b[^?]{0,20}\\b(?:of|for|in|on)\\b[^?]{0,14}\\b${IT0}\\b`,'i'),
 new RegExp(`\\b(?:lecture|course|presentation|slide|document|file)(?:['’]s)? (?:name|title|date|number|topic|code|author)\\b`,'i'),
 /\bwho (?:gave|gives|presented|presents|taught|teaches|wrote|made|created|prepared|delivered)\b[^?]*\b(?:lecture|presentation|slides?|course|class|notes|handout)\b|\bwho (?:is|was) the (?:instructor|professor|lecturer|speaker|presenter|author|teacher)\b/i,
 new RegExp(`\\b(?:when|where|what (?:date|day|year|month|semester|time)|on what (?:date|day))\\b[^?]{0,12}\\b${THE} ${IT0}\\b`,'i'),
 new RegExp(`\\b(?:what|which) (?:is|was|are|were) ${THE} ${IT0}(?:\\?|$| (?:about|called|named|titled|on|dated|given|created))`,'i'),
 new RegExp(`\\bwhat (?:do|does|did) ${THE} ${IT0} (?:cover|discuss|focus|talk)`,'i'),new RegExp(`\\b(?:what|which) (?:lecture|course|slide|page|week|module|presentation)\\b`,'i'),/\bon (?:the )?(?:title |first |last )?(?:slide|page)(?: \d+)?\??$/i,/^what (?:do|does) the [\w-]+(?:al|ar|ic|ous) do\?$/i,
 /^what (?:is|was) the (?:date|title|course|instructor|semester|lecture|author)\??$|\boffice hours\b|\blearning objectives?\b|\bsyllabus\b|\bexam date\b/i];
BRAIN.admin=(q,a='',name='')=>{q=String(q||'');a=String(a||'').trim();const n=s=>String(s).toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');return ADMINQ.some(r=>r.test(q))||!!a&&words(a).length<9&&!study(a)&&!/^\d{1,2}:\d{2}/.test(a)||!!name&&!!a&&(n(a)==n(name)||n(a)==n(name.replace(NUMBERED,'')))&&/\b(?:name|title|topic|called|lecture)\b/i.test(q)};
BRAIN.units=(pages,unit)=>{const U=[];pages.forEach((raw,pi)=>{const lines=[];let dot=false;
 for(const l0 of String(raw||'').split(/\n+/)){const l=l0.replace(/\s+/g,' ').trim();if(!l)continue;/* some PDFs put the bullet on a line of its own */if(/^[•*●○▪·–-]$/.test(l)){dot=true;continue}const b=dot||BUL.test(l0),p=lines.at(-1);dot=false;
  if(p&&!b&&!/[.!?:;]$/.test(p.t)&&(/^[a-z(]/.test(l)||/[,–-]$/.test(p.t)||/\b(of|the|and|or|a|an|to|in|with|by|for|from|on|at|is|are|that|which|as)$/i.test(p.t))&&(unit!='Slide'||/^[a-z(]/.test(l)&&p.t.length>50)){p.t=/[a-z]-$/.test(p.t)&&/^[a-z]/.test(l)?p.t.slice(0,-1)+l:p.t+' '+l}else lines.push({t:l,b})}
 /* slides rarely mark bullets, so past the title a short line is a point, not a heading, unless it ends in a colon or a paragraph follows */
 let h='';for(const[li,x]of lines.entries()){const nx=lines[li+1];const t=tidy(study(x.t.replace(/^\d{1,2}[.)]\s+/,''),!pi&&li<6)),n=words(t).length;if(!n||JUNK.test(t))continue;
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
const SAME={};for(const l of ['etiology aetiology cause causes caused agent pathogen','transmission transmitted transmit spread spreads route shed','signs sign symptoms symptom presentation findings','treatment treated treat therapy treatments drug','prevention prevent prevented vaccine vaccination control','diagnosis diagnosed diagnose diagnostic test','prognosis survival outcome','mortality fatal death die deaths','lesions lesion','zoonotic zoonosis humans']){const k=[...new Set(l.split(' ').map(stem))];for(const w of k)SAME[w]=k.filter(x=>x!=w)}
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
const says=(a,t)=>a.toLowerCase().includes(t.toLowerCase()),OF=/^(.+?) (?:of|for) (.+)$/i,part=t=>{if(SHEET.aspect(t))return{k:t};let m=t.match(OF);if(m&&SHEET.aspect(m[1],true))return{k:m[1],t:m[2]};
  /* "Coccidiosis: clinical signs" and "Rabies transmission" */
  if((m=t.match(/^(.{3,50}?)(?::| [–—-]) (.+)$/))&&words(m[2]).length<5&&SHEET.aspect(m[2]))return{k:m[2],t:m[1]};
  if((m=t.match(/^(.{3,50}?) ((?:clinical |gross )?(?:signs|lesions|symptoms)|treatment|diagnosis|transmission|etiology|prevention|pathogenesis|prognosis|epidemiology)$/i)))return{k:m[2],t:m[1]};return null},
  /* slides often have small headings that aren't marked as such */
  isHead=(I,i)=>{const u=I.U[i],x=I.U[i+1];return u.head||!u.b&&words(u.t).length<8&&x&&x.pi==u.pi&&!x.head&&!!part(end(u.t))&&!(words(x.t).length<8&&part(end(x.t)))},
  below=(I,i)=>{const o=[];for(let k=i+1;k<I.U.length&&o.length<9;k++){if(I.U[k].pi!=I.U[i].pi||isHead(I,k))break;o.push(I.U[k])}return o};
const under=(I,i)=>{const o=[],h=I.U[i];for(let k=i+1;k<I.U.length&&o.length<6;k++){const u=I.U[k];if(u.head||u.pi!=h.pi)break;o.push(u)}return o};
/* "in what birds" asks for a sort of thing. The lecture may name it without using the word */
const WHO=new Set(terms('bird birds animal animals species breed breeds age ages group groups sex season region country host hosts tissue organ seen found best commonly mostly'));
/* a real answer says something the question didn't. "Clinical" or "Signs" alone is a heading, not an answer */
const EMPTY=new Set(terms('clinical common general important various several different other type overview introduction example see note slide figure include known called main poor disease diseases condition sign signs symptom symptoms lesion lesions finding findings cause causes etiology diagnosis treatment summary result thing info information detail details'));
BRAIN.real=(a,q)=>{const Q=terms(q),A=terms(String(a||''));return A.some(w=>!EMPTY.has(w)&&!Q.some(x=>near(x,w)))||/\d/.test(a||'')&&!/\d/.test(q)||/\b(no|none|not|never|yes)\b/i.test(a||'')&&!/\b(no|none|not|never)\b/i.test(q)&&words(a).length>0};
/* everything the lecture states outright, as questions with answers. Made once for each lecture */
const facts=(I,name)=>{if(I.facts)return I.facts;const t=BRAIN.taste;BRAIN.taste=()=>0;try{return I.facts=BRAIN.cards(I,999,[],name).filter(x=>!x.rev)}finally{BRAIN.taste=t}};
/* "the ocular form of Marek's disease" has to be answered from what the lecture says about the ocular form, never another form */
const FORMS=[['neuro\\w*','nervous','neural'],['ocular','eye','ophthalmic'],['cutaneous','skin','dermal'],['visceral'],['enteric','intestinal','gastrointestinal','gi'],['respiratory','pulmonary'],['cardiac','myocardial'],['reproductive'],['septicemic'],['systemic'],['per-?acute'],['sub-?acute'],['acute'],['chronic'],['latent'],['wet','effusive'],['dry','non-?effusive'],['velogenic'],['mesogenic'],['lentogenic'],['mild'],['moderate'],['severe'],['bubonic'],['pneumonic'],['localized'],['generalized']],FW='(?:form|type|stage|phase|strain|variant|presentation|manifestation)s?';
const ofForm=(I,q,m)=>{const f=m[1].trim().toLowerCase(),rx=l=>new RegExp('(?<![\\p{L}-])(?:'+l.join('|')+')(?![\\p{L}-])','iu'),own=FORMS.find(l=>rx(l).test(f))||[f.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')],is=rx(own),others=FORMS.filter(l=>l!=own).map(l=>new RegExp(rx(l).source+'(?: '+FW+')','iu')),other=t=>others.some(r=>r.test(t)),named=t=>FORMS.filter(l=>rx(l).test(t)).length,
  signs=/sign|symptom|lesion|finding|feature|characteristic|^what is the/i.test(q),kind=terms(q.replace(/ of the .*/i,'')).filter(w=>SAME[w]),dz=terms(q.replace(m[0],' ').replace(/^.*? of /i,'')).filter(w=>!PLAIN.test(w)&&!SAME[w]),about=s=>!kind.length||kind.some(w=>hit(I,w,s)),short=t=>words(t).length<8&&!/[.!?]$/.test(t),out=[];
 const pgk=pi=>I.U.filter(u=>u.pi==pi).reduce((s,u)=>(u.k.forEach(w=>s.add(w)),s),new Set),label=t=>short(t)&&(part(end(t))||new RegExp(FW+'$','i').test(end(t)));
 I.U.forEach((u,i)=>{if(!is.test(u.t))return;const t=u.t,c=t.match(/^([^:]{2,60}):\s*(.+)$/),head=new Set([...u.hk,...terms(I.U.find(y=>y.pi==u.pi)?.t||'')]),near1=pgk(u.pi);let a='',e=t,low=false;
  if(c&&is.test(c[1])&&!other(c[1])){a=c[2];low=!signs&&!about(new Set([...u.k,...head]));if(low)return}
  else if(short(t)&&named(t)<2||u.head&&!other(t)){const l=[];let on=null;for(let k=i+1;k<I.U.length&&l.length<12;k++){const y=I.U[k];if(y.pi!=u.pi||short(y.t)&&(other(y.t)||FORMS.some(r=>r!=own&&new RegExp('^(?:the )?'+rx(r).source+'$','iu').test(end(y.t)))))break;
     if(part(end(y.t))&&short(y.t)){if(on)break;on=about(y.k);if(on)l.length=0;continue}if(on===false)continue;l.push(y)}
   if(!l.length||!on&&!signs&&!about(new Set([...u.k,...head])))return;a=l.map(y=>y.t).join(l.length>1&&l.every(y=>words(y.t).length<14&&!/[.!?]$/.test(y.t))?'; ':' ');e=t+': '+a}
  else if(!other(t)&&named(t)<2&&!short(t)){if(!signs&&!about(u.k))return;a=t;low=!about(u.k)}else return;
  a=cap(a).slice(0,600);if(BRAIN.real(a,q))out.push({a,p:u.p,s:t,e,low,v:(low?0:2)+(!dz.length||dz.some(w=>hit(I,w,near1))?1:dz.some(w=>hit(I,w,I.topic))?.5:-9)+(about(u.k)?.5:0)})});
 const b=out.sort((x,y)=>y.v-x.v)[0];if(!b||b.v<0)return null;const{v,...r}=b;return r};
/* an answer in the lecture's own words, or null when the lecture doesn't cover it. Blank is better than wrong:
   the thing asked about and the kind of fact asked for both have to be there */
BRAIN.answer=(I,q,name='')=>{q=q.replace(/\b(the|are) \d{1,2} (?=[a-z])/i,'$1 ');const sh=typeof SHEET!='undefined',key=t=>{const l=[...new Set(terms(t))].filter(w=>!PLAIN.test(w)),m=l.filter(w=>!WHO.has(w));return m.length?m:l},T=key(q),same=(a,b)=>near(a,b)||!!SAME[a]?.includes(b);
 const fm=q.match(new RegExp('\\bthe ((?:(?!the\\b)[\\p{L}-]+ ){1,3})'+FW+'(?![\\p{L}])','iu'));if(fm&&!/^(different|various|main|common|clinical|most common|two|three|four|five|six)\b/i.test(fm[1])&&!/\bof\b/i.test(fm[1]))return ofForm(I,q,fm);
 if(T.length&&sh){const m=facts(I,name).map(x=>{const f=key(x.q);return{x,s:Math.min(T.filter(w=>f.some(y=>same(w,y))).length/T.length,f.filter(w=>T.some(y=>same(w,y))).length/(f.length||1))}}).sort((a,b)=>b.s-a.s)[0];if(m&&m.s>=.75&&BRAIN.real(m.x.a,q))return{a:m.x.a,p:m.x.p,s:m.x.s,e:m.x.e||m.x.s}}
 const kind=T.filter(w=>SAME[w]),top=T.filter(w=>!SAME[w]),F=BRAIN.find(I,q).filter(x=>x.cover>=.6);
 for(const x of F.slice(0,8)){const u=x.u,by=new Set([...u.k,...u.hk]),wide=new Set([...by,...terms(I.U.find(y=>y.pi==u.pi)?.t||''),...I.topic]);
  if(kind.length&&!kind.some(w=>hit(I,w,by)))continue;if(top.length&&top.filter(w=>hit(I,w,wide)).length<top.length*.6)continue;let l;
  if(u.head||/:$/.test(u.t)||sh&&isHead(I,x.i)||words(u.t).length<9&&!/\b(no|not|none|never)\b/i.test(u.t)&&terms(u.t).every(w=>terms(q).includes(w))){/* a heading: the answer is what's listed under it */l=sh?below(I,x.i):under(I,x.i);let n=0;l=l.filter((y,i)=>(n+=words(y.t).length)<60||!i);if(!l.length)continue}
  else{l=[u];const n=I.U[x.i+1];if(n&&!n.head&&n.pi==u.pi&&/^(this|it|they|these|that)\b/i.test(n.t)&&words(u.t).length+words(n.t).length<50)l.push(n)}
  const a=l.map(y=>y.t).join(l.length>1&&l.every(y=>words(y.t).length<14&&!/[.!?]$/.test(y.t))?'; ':' ').slice(0,600);if(!BRAIN.real(a,q))continue;return{a,p:u.p,s:l[0].t,e:l.map(y=>y.t).join(' '),low:x.cover<.72}}return null};
/* words worth searching for, without the "what is the" */
BRAIN.search=q=>words(q.replace(/\b(the|are) \d{1,2} (?=[a-z])/i,'$1 ')).filter(w=>!STOP.has(w.toLowerCase())&&!/^(know|link|relate|explain)$/i.test(w)).join(' ');
/* an encyclopedia page as if it were a lecture: each section is a page with its heading on top */
BRAIN.page=(title,text)=>{const o=[];let h='';for(const part of String(text).split(/^(=+ .+? =+)\s*$/m)){const m=part.match(/^=+ (.+?) =+$/);if(m){h=m[1];continue}if(!part.trim()||/^(references|see also|external links|further reading|notes|sources|citations|bibliography|gallery)$/i.test(h))continue;o.push((h&&SHEET.aspect(h)?h+' of '+title:title)+'\n'+part.trim().slice(0,6000))}return BRAIN.index(BRAIN.units(o,''),title)};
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
   if((m=t.match(/(?<![\p{L}\d.:/-])\d[\d,.]*\d?(?![:/]\d)(?:\s?(?:to|-|–)\s?\d[\d,.]*\d?)?(?:\s?(?:%|percent|million|billion|thousand|°[CF]?|mmHg|mg|kg|mL|ml|cm|mm|bpm|L|g)(?!\p{L}))?/u))&&!/^(19|20)\d\d$/.test(m[0])&&!/(virus|type|stage|grade|group|phase|class|slide|figure|covid)[ -]$/i.test(t.slice(0,m.index)))add('num',2.6,'Fill in the blank: '+t.replace(m[0],'_____')+'.',m[0].trim(),'num');
   const c=words(t).filter((w,i)=>K[w.toLowerCase()]&&t.split(w).length==2).sort((a,b)=>K[b.toLowerCase()].n-K[a.toLowerCase()].n)[0];
   if(c)add('gap',2,'Fill in the blank: '+t.replace(c,'_____')+'.',c,'gap')}}
 for(let i=out.length;i--;){const t=BRAIN.admin(out[i].q,out[i].a)?-9:BRAIN.taste(out[i].q);if(t<=-9)out.splice(i,1);else out[i].v+=t}
 const seen=new Set,used=new Set,per={},res=[];out.sort((a,b)=>b.v-a.v);
 for(let round=1;round<9&&res.length<n;round++)for(const x of out){if(res.length>=n)break;const sig=terms(x.q).sort().join();if(used.has(x)||seen.has(x.s)||have.has(sig)||(per[x.pi]||0)>=round||x.kind=='gap'&&res.filter(y=>y.kind=='gap').length>=Math.max(2,Math.ceil(n*.5*(1+round/8))))continue;used.add(x);seen.add(x.s);have.add(sig);per[x.pi]=(per[x.pi]||0)+1;res.push(x)}
 const pool=g=>out.filter(y=>y.g==g).map(y=>y.a),kw=Object.values(K).map(k=>cap(k.w));
 for(const x of res){const w=x.kind=='num'?numbers(x.a):like(x.a,x.kind=='gap'?kw:[...pool(x.g),...(pool(x.g).length<4?pool(x.g=='do'?'def':'do'):[])]);if(w.length==3)x.w=w}
 return res};
/* the style of a question, so her ratings of one teach something about the next */
const STYLES=[['fill',/_{3}/,'fill in the blank'],['name',/^which disease or condition/i,'name the disease'],['list',/does the lecture (list|say)/i,'list everything'],['signs',/\b(signs?|symptoms?|lesions?|findings?)\b/i,'signs and lesions'],['cause',/\bcaus|etiolog/i,'causes'],['treat',/\btreat|\bdrugs?\b|\bdos(e|age)/i,'treatment'],['diag',/diagnos|\btests?\b/i,'diagnosis'],['prev',/prevent|control|vaccin/i,'prevention'],['spread',/transmi|spread/i,'how it spreads'],['yes',/^(is|are|do|does|can|has|have)\b/i,'yes or no'],['does',/^what do(es)? .+ do\?/i,'what something does'],['def',/^what (is|are|does)\b/i,'definitions']];
BRAIN.style=q=>STYLES.find(x=>x[1].test(q))?.[0]||'other';BRAIN.styleName=k=>STYLES.find(x=>x[0]==k)?.[2]||'other questions';
/* set by the hub: above 0 for styles she rates well, below 0 for ones she doesn't, -9 to leave a question out */
BRAIN.taste=()=>0;
/* what she asked to focus on, such as "clinical signs" or "treatment of Newcastle disease", as a test for a question.
   Words for a kind of fact (signs, treatment) and words for a topic (Newcastle) both have to fit */
const PLAIN=/^(focus|diseas|clinical|question|ask|about|disorder|syndrom|condition|lectur|only|thing|stuff|pleas|want|animal|know|learn|stud|study|test|exam|mostly|mainly|more|hard|harder)$/;
BRAIN.about=focus=>{const T=[...new Set(terms(String(focus||'')))].filter(w=>!PLAIN.test(w)),kind=T.filter(w=>SAME[w]),top=T.filter(w=>!SAME[w]);if(!T.length)return null;
 const has=(w,S)=>S.some(x=>near(x,w)||SAME[w]?.includes(x));return(q,more='')=>{const A=terms(q),B=[...A,...terms(more)];return(!kind.length||kind.some(w=>has(w,A)))&&(!top.length||top.some(w=>has(w,B)))}};
/* flashcards: whole questions that make sense by themselves, each with a short answer. A slide that only says
   "Treatment" is asked about the title it belongs to. Needs SHEET (outline.js) for the wording */
BRAIN.cards=(I,n,skip=[],name='',focus='')=>{MID=I.mid;const want=BRAIN.about(focus),tops=new Set;const out=[],sigs=s=>terms(s).sort().join(),have=new Set(skip.map(sigs));
 const nm=name.replace(/^(?:lecture|week|unit|chapter|module|exam|part|day)\b[\s\d:.#–—-]*/i,'').replace(/\.\w{2,4}$/,'').trim(),base=words(nm).length&&words(nm).length<6&&!/\d{2}|review|notes/i.test(nm)?nm:'';
 const sub0=i=>isHead(I,i),kids=i=>below(I,i);
 let top=base,it='',ip=-9;I.U.forEach((u,i)=>{let t=end(u.t);/* "It spreads by…" straight after a sentence about the title means the title */
  if(u.pi!=ip)it='',ip=u.pi;if(!u.head){if(it&&/^(it|they) /i.test(t))t=t.replace(/^\w+/,it);else it=top&&t.toLowerCase().startsWith(top.toLowerCase()+' ')?top:''}
  const N=words(t).length,add=(v,q,a,g,tag='',e='')=>{a=end(a.trim());const A=words(a).length;if(!A||A>60||!SHEET.clear(q)||!BRAIN.real(a,q))return;out.push({v:v+Math.random()*.3,q:cap(q),a:cap(a),g:cap(g||top||''),p:u.p,pi:u.pi,i,s:u.t,tag,e});/* the other way round is harder: the signs are given, and she names the disease */
   const G=g||top;if(G&&/\b(signs|symptoms|lesions|findings) of\b/i.test(q)&&A>1&&!says(a,G)){tops.add(G.toLowerCase());const what=q.match(/((?:clinical |gross |necropsy |microscopic )?(?:signs|symptoms|lesions|findings))/i)[1].toLowerCase();out.push({v:v-.1+Math.random()*.3,q:`Which disease or condition has these ${what}: ${a.split(/;\s+/).map(x=>lowThe(x)).join(', ')}?`,a:cap(G),g:'Name the disease',p:u.p,pi:u.pi,i:i+.5,s:u.t,tag,rev:1})}};
  if(sub0(i)){const h=part(t),l=kids(i);if(!h){if(N<8&&!/^(overview|introduction|summary|review|background|conclusion|outline)/i.test(t))top=t;return}if(h.t)top=h.t.replace(/^the /i,'');
   if(top&&l.length){const full=l.slice(0,5).map(x=>end(x.t)),sh=l.filter(x=>words(x.t).length<14&&!/^[^:]{3,30}:\s/.test(x.t));if(sh.length==l.length)add(4,SHEET.ask(h.k,h.t||top),l.map(x=>end(x.t)).join('; '),'','',l.map(x=>x.t).join('; '));else if(!l.some(x=>/^[^:]{3,30}:\s/.test(x.t))&&words(full.join(' ')).length<56)add(3.7,SHEET.ask(h.k,h.t||top),full.join('; '),'','',full.join('; '))}return}
  let m;if(/\?$/.test(t))return;
  /* Treatment: amprolium */
  if((m=t.match(/^([^:]{2,45})(?::| [–—-]) (.{2,})$/))){const h=part(m[1]);if(h){const g=h.t||top;if(g)add(4,SHEET.ask(h.k,g),m[2],g);return}if(good(m[1])&&m[2].length>11){add(2.6,`What ${/[^s]s$/.test(m[1])?'are':'is'} ${lowThe(m[1])}?`,m[2],u.h||top)}return}
  /* Clinical signs include…, Treatment is… */
  if(N>3&&N<40&&(m=t.match(/^(.{3,70}?) (?:may |can |usually |often )?(?:includes?|are|is|consists? of|involves?) (.{4,})$/i))&&!/^(caused|found|seen)\b/i.test(m[2])){const h=part(m[1].replace(/^(?:the|common|typical) /i,''));if(h&&(h.t||top))return add(3.9,SHEET.ask(h.k,h.t||top),m[2],h.t||top)}
  if(N>5&&(m=t.match(/^(?:(?:infected|affected|sick|young|adult|older) )?[a-z]+ with (.{3,50}?) (?:may |can |often |usually |commonly )?(?:show|have|develop|present with|display|get) (.{4,})$/i)))return add(3.9,`What are the clinical signs of ${m[1]}?`,m[2],m[1]);
  if(N<4||N>34||PRO.test(t))return;const B='((?:most |more )?(?:often|usually|commonly|mainly|mostly|typically|primarily)(?: (?:often|commonly))? )?',S=(re,v,f)=>{if(!m&&(m=t.match(re))){if(!good(m[1])){m=null;return}f(m[1],m)}};
  const sub=x=>{const k=x.toLowerCase();if(k.includes((top||'\0').toLowerCase()))return top;if(/(disease|syndrome|virus|fever|itis|osis|iasis|emia|pox|influenza|rabies|distemper)$/i.test(x)&&words(x).length<5)return x.replace(/^(the|an?) /i,'');return u.h||top};
  const say=x=>/^[A-Z][\w-]*['’]s |^[A-Z]\w+ (disease|syndrome)\b/.test(x)?x:lowThe(x),W=(v,q,a,x,tag)=>add(v,q,a,sub(x),tag);m=null;
  S(new RegExp(`^(.+?) (?:is|are) ${B}caused by (.+)$`,'i'),3.8,(x,m)=>W(3.8,`What causes ${say(x)}?`,m[3],x));
  S(/^(.+?) (?:causes?) (.{6,})$/i,3.5,(x,m)=>W(3.5,`What ${/[^s]s$/.test(x)?'do':'does'} ${say(x)} cause?`,m[2],x,'signs'));
  S(new RegExp(`^(.+?) (is|are) ${B}(transmitted|spread|diagnosed|treated|prevented|controlled|confirmed) ((?:by|with|through|via|using|from|on|in) .+)$`,'i'),3.8,(x,m)=>W(3.8,`How ${m[2]} ${say(x)} ${m[4]}?`,m[5],x));
  S(/^(.+?) spreads? ((?:by|through|via|from|in|on) .+)$/i,3.8,(x,m)=>W(3.8,`How does ${say(x)} spread?`,m[2],x));
  S(new RegExp(`^(.+?) (is|are) ${B}(found|seen|located|produced|made|stored|released) ((?:(?:most|more) (?:often|commonly) )?(?:in|on|at|by|between|near|under|behind|within|from) .+)$`,'i'),3.3,(x,m)=>W(3.3,`Where ${m[2]} ${say(x)} ${m[3]||''}${m[4]}?`.replace(/^Where (.+) by$/,'$1'),m[5],x));
  S(/^(.+?) (is|are) (characterized|lined|supplied|innervated|divided|made up|composed) (by|with|into|of) (.+)$/i,3.3,(x,m)=>W(3.3,`What ${m[2]} ${say(x)} ${m[3]} ${m[4]}?`,m[5],x));
  S(/^(.+?) (is|are) ((?:an? )?(?:highly |very )?(?:reportable|zoonotic|contagious|notifiable|fatal)\b.*)$/i,3.4,(x,m)=>W(3.4,`${m[2]} ${say(x)} ${m[3].match(/(reportable|zoonotic|contagious|notifiable|fatal)/i)[0]}?`,`Yes, ${m[2]=='are'?'they are':'it is'} ${m[3]}`,x));
  S(/^(.+?) (is|are) ((?:about |around |approximately |roughly |between |usually |up to )*\d.*)$/i,3.4,(x,m)=>W(3.4,`What ${m[2]} ${say(x)}?`,m[3],x));
  S(/^(.+?) (is|are) (?:defined as |known as )?((?:an?|the|one|any) .{6,})$/i,3.2,(x,m)=>W(2.4,`What ${m[2]} ${say(x)}?`,m[3],x));
  S(/^(.+?) (means|refers to) (.{6,})$/i,3.2,(x,m)=>W(3.2,`What does ${say(x)} mean?`,m[3],x));
  S(RV,3,(x,m)=>{if(!DULL.has(x.toLowerCase()))W(3,VS.get(m[2].toLowerCase())?`What does ${say(x)} do?`:`What do ${say(x)} do?`,m[2]+' '+m[3],x)})});
 /* the clearest first and spread over the pages, then back in lecture order */
 const wrong=x=>{const l=out.filter(y=>y!=x&&!!y.rev==!!x.rev&&y.q.split(' ').slice(0,3).join()==x.q.split(' ').slice(0,3).join()).map(y=>y.a),w=like(x.a,l);return w.length==3?w:null};
 const ok=x=>(!x.rev||tops.size>1)&&(!want||want(x.q+' '+x.tag,x.g+' '+x.s));
 for(let i=out.length;i--;){const t=BRAIN.admin(out[i].q,out[i].a,name)?-9:BRAIN.taste(out[i].q,!!want);if(t<=-9)out.splice(i,1);else out[i].v+=t}
 const res=[],per={},seen=new Set;out.sort((a,b)=>b.v-a.v);for(let r=2;r<14&&res.length<n;r+=2)for(const x of out){if(res.length>=n)break;const k=sigs(x.q);if(!ok(x)||have.has(k)||seen.has(x.i)||(per[x.pi]||0)>=r)continue;have.add(k);seen.add(x.i);per[x.pi]=(per[x.pi]||0)+1;res.push(x)}
 for(const x of res){const w=wrong(x);if(w)x.w=w}
 return res.sort((a,b)=>!!a.rev-!!b.rev||a.i-b.i)};
}
