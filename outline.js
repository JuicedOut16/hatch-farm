/* Reads a pasted study sheet. Sheets are often a title with short lines underneath, such as
     Marek's disease  >  Etiology  >  Found often in what birds
   so every line is asked about the title it sits under: "What is the etiology of Marek's disease?"
   SHEET.read(text) gives [{g: title it belongs to, q, a}], and SHEET.fromHtml keeps the bullets when text is pasted from another app. */
const SHEET={};
{
const ONE='etiology|aetiology|cause|causative agent|agent|pathogen|pathogenesis|pathophysiology|physiology|pathology|histology|histopathology|transmission|route of transmission|mode of transmission|route of infection|route of entry|incubation|incubation period|mechanism|mechanism of action|action|function|purpose|role|location|site|structure|anatomy|definition|meaning|epidemiology|prevalence|incidence|distribution|mortality|mortality rate|morbidity|morbidity rate|life cycle|onset|age of onset|signalment|presentation|appearance|morphology|origin|insertion|innervation|nerve supply|blood supply|dose|dosage|half-life|classification|taxonomy|family|genus|genome|host|intermediate host|definitive host|vector|reservoir|significance|importance|economic impact|zoonotic potential|duration|course|normal range|normal value|heart rate|respiratory rate|temperature|gestation|gestation length|lifespan|scientific name|common name|other name|hallmark|hallmark sign|hallmark lesion|pathognomonic sign|pathognomonic lesion',
 ONEF='treatment|prognosis|diagnosis|management|control|prevention|vaccine|vaccination|vaccination schedule|vaccine schedule|therapy|drug of choice|treatment of choice|test of choice|gold standard|gold standard test|antidote|withdrawal time|withdrawal period',
 MANY='causes|signs|clinical signs|symptoms|findings|clinical findings|necropsy findings|lesions|gross lesions|microscopic lesions|types|forms|stages|phases|steps|functions|roles|risk factors|predisposing factors|complications|hosts|vectors|species affected|breeds affected|birds affected|animals affected|ages affected|age groups affected|affected species|species|side effects|adverse effects|effects|uses|characteristics|features|components|parts|layers|branches|properties|examples|sequelae|consequences|strains|serotypes|signs and symptoms|mechanisms|organs affected|tissues affected|methods of transmission|routes of transmission',
 MANYF='treatments|differentials|differential diagnoses|differential diagnosis|tests|diagnostic tests|diagnostics|lab tests|contraindications|indications|control measures|preventive measures|vaccines|drugs|treatment options';
const KIND=new Map;for(const[l,many,prep]of[[ONE,0,'of'],[ONEF,0,'for'],[MANY,1,'of'],[MANYF,1,'for']])for(const w of l.split('|'))KIND.set(w,[many,/^(diagnosis|prevention|control|management)$/.test(w)?'of':prep]);
const SHORT={dx:'diagnosis',tx:'treatment',rx:'treatment',ddx:'differentials','dd':'differentials',sx:'signs','s/s':'signs and symptoms','s&s':'signs and symptoms',cs:'clinical signs','c/s':'clinical signs',px:'prognosis',ppx:'prevention',moa:'mechanism of action',mot:'mode of transmission',epi:'epidemiology',patho:'pathogenesis'};
const MODS='clinical|gross|common|main|primary|secondary|major|minor|early|late|acute|chronic|peracute|subacute|general|typical|usual|normal|abnormal|physical|microscopic|histologic|necropsy|postmortem|post-mortem|most common|first|key|possible|best|recommended|definitive|presumptive|supportive|medical|surgical';
const WH=/\b(what|which|who|whom|whose|where|when|why|how)\b/i,ASK=/^(what|which|who|whom|whose|where|when|why|how|is|are|was|were|do|does|did|can|could|will|would|should|has|have)\b/i,CMD=/^(describe|explain|list|name|define|compare|contrast|differentiate|identify|discuss|give|state|draw|label|outline|summarize|calculate|classify|tell|show|know|understand|be able to)\b/i;
const ADJ='zoonotic|contagious|infectious|reportable|notifiable|treatable|curable|fatal|hereditary|genetic|congenital|acute|chronic|painful|endemic|exotic|benign|malignant|progressive|reversible|preventable|resistant|susceptible|immunosuppressive|common|rare|seasonal|enveloped|airborne|host-specific|prevalent|important|dangerous|vertical|horizontal|aerobic|anaerobic|motile',
 PART='found|seen|known|caused|spread|made|born|transmitted|located|affected|associated|characterized|diagnosed|treated|prevented|controlled|produced|released|secreted|stored|derived|carried|shed|acquired|inherited|passed|confused|linked|related|due|responsible|named|called|used|given|divided|composed|lined|supplied|innervated|activated|inhibited|formed|attached|contracted|confirmed|identified|isolated|detected|classified|considered|recognized|reported|similar|different|mostly|mainly|most|more|least|less|often|usually|commonly|frequently|typically|sometimes|rarely|never|always|primarily|especially',
 STARTP=new RegExp(`^(${PART}|${ADJ})\\b`,'i'),YES=new RegExp(`^(?:highly |very )?(${ADJ})\\??$`,'i');
const LABEL=/^(lectures?|weeks?|chapters?|units?|modules?|days?|parts?|sections?|questions?|notes?|(learning )?objectives|study (guide|sheet)|active (learning|recall)|review|exam|quiz|test|midterm|final|topics?|other|misc|extra)\b[\s\d:.#-]*$/i;
const low=s=>/^[A-Z][a-z]/.test(s)?s[0].toLowerCase()+s.slice(1):s,cap=s=>s?s[0].toUpperCase()+s.slice(1):s,clean=s=>s.replace(/\s+/g,' ').trim(),bare=s=>clean(s).replace(/[\s:;,–—-]+$/,''),qm=s=>cap(s.replace(/[\s.:;,?]+$/,''))+'?',wc=s=>s.split(' ').length;
/* does a title take "are"? Many disease names end in s and still take "is" */
const plural=t=>{const w=(t.split(/ (?:of|in|with|and the) /)[0].match(/[a-z'’-]+$/i)||[''])[0];return/ and | & /.test(t)&&!/disease|syndrome/i.test(t)||/[^sui'’]s$/i.test(w)&&!/^(rabies|diabetes|herpes|mumps|measles|scabies|caries|ascites|physics|genetics|.*(osis|itis|asis|ides|ics|pes|ncreas|ceps))$/i.test(w)};
/* "etiology", "clinical signs", "signs and treatment in chickens": the sort of line that only makes sense about a title */
/* "RX2", "Signs x3", "3 clinical signs" and "Tx (2)" ask for that many of something */
const NUMS='two three four five six seven eight nine ten'.split(' '),many=w=>({etiology:'causes',cause:'causes',diagnosis:'diagnostic tests'})[w]||(/s$/.test(w)&&!/(sis|us|ss)$/.test(w)?w:/sis$/.test(w)?w.replace(/is$/,'es'):/[^aeiou]y$/.test(w)?w.slice(0,-1)+'ies':w+'s');
const count=s=>{let m=s.match(/^(rx|tx|sx|dx|ddx|cs|c\/s)\.?\s*[([]?\s*[x×]?\s*(\d{1,2})\s*[)\]]?$/i)||s.match(/^(.+?)[\s([]+[x×]\s?(\d{1,2})[)\]]?$/i);if(m&&+m[2]>1)return{n:+m[2],s:m[1].trim(),sure:1};
 m=s.match(/^(.+?)\s*[([](\d{1,2})[)\]]$/);if(m&&+m[2]>1)return{n:+m[2],s:m[1]};
 m=s.match(/^(\d{1,2}|[a-z]+)\s+(.+)$/i);const n=m&&(+m[1]||NUMS.indexOf(m[1].toLowerCase())+2);return m&&n>1&&(+m[1]||NUMS.includes(m[1].toLowerCase()))?{n,s:m[2]}:null};
/* "Clinical signs of" is the start of a question, and each line under it finishes it */
const OPEN=/\s+(?:of|for|in|with|to)(?: the)?\s*(?:[:;…–—?-]|\.{2,})*\s*$/i,stem=s=>OPEN.test(s)&&!!aspect0(s.replace(OPEN,''),true);
const aspect=(s,loose)=>stem(s)?aspect0(s.replace(OPEN,''),loose):aspect0(s,loose);
const aspect0=(s,loose)=>{const c=count(bare(s.replace(/\?+$/,'')).replace(/^(the|its|their) /i,''));if(c){const a=aspect0(c.s,loose);if(a)return{...a,t:c.n+' '+many(a.t),many:1,prep:a.t=='diagnosis'?'for':a.prep};if(c.sure&&!full(c.s)&&!frag(c.s))return{t:c.n+' '+low(c.s),many:1,prep:'in',tail:''}}s=bare(s.replace(/\?+$/,'')).replace(/^(the|its|their) /i,'');const k0=s.toLowerCase().replace(/\.$/,'');if(SHORT[k0])s=SHORT[k0];if(!s)return null;const m=s.match(/^(.+?)( (?:in|during|with|by|between|among|on) .+)?$/i);
 for(const[h,tail]of[[s,''],[m[1],m[2]||'']]){const one=x=>{x=x.toLowerCase().trim();x=SHORT[x]||x;if(KIND.has(x))return[x,...KIND.get(x)];const r=x.match(new RegExp(`^(${MODS}) (.+)$`));if(r&&one(r[2]))return[x,...one(r[2]).slice(1)];if(loose&&!WH.test(x))for(let i=x.indexOf(' ');i>0&&wc(x.slice(0,i))<4;i=x.indexOf(' ',i+1)){const e=KIND.get(x.slice(i+1));if(e&&!/^(of|the|in|for|and|a|no|is|are|has)\b| (of|the|in|for|and|is|are|has)$/.test(x.slice(0,i)))return[x,...e]}return null};
  const a=one(h);if(a)return{t:/^[A-Z]{2,}|\d/.test(h)?h:a[0].length==h.length?low(h):a[0],many:a[1],prep:a[2],tail};
  const l=h.split(/\s*(?:,|\/|&|\band\b)\s*/i).filter(Boolean);if(l.length>1&&l.length<6){const b=l.map(one);if(b.every(Boolean))return{t:b.slice(0,-1).map(x=>x[0]).join(', ')+' and '+b.at(-1)[0],many:1,prep:b.at(-1)[2],tail}}}
 return null};
const GENERIC=/^(disease|syndrome|virus|disorder|infection|condition|system|cells?|the|and|of|in|with|type|acute|chronic|avian|canine|feline|bovine|equine|porcine)$/i;
const toks=t=>t.toLowerCase().replace(/['’]s\b/g,'').match(/[a-z0-9]+/g)||[];
/* is the title already in the question? */
const says=(q,t)=>{const Q=toks(q),T=toks(t),k=T.filter(w=>w.length>2&&!GENERIC.test(w)),use=k.length?k:T,ini=(t.match(/\b[a-z]/gi)||[]).join('').toLowerCase();return ini.length>2&&Q.includes(ini)||use.filter(w=>Q.some(x=>x==w||x.length>3&&w.length>3&&(x.startsWith(w.slice(0,-1))||w.startsWith(x.slice(0,-1))))).length>=Math.ceil(use.length/2)};
/* a line that asks something without saying about what */
const frag=s=>WH.test(s)&&!ASK.test(s)&&!CMD.test(s)&&wc(s)<16;
const full=s=>/\?\s*$/.test(s)||ASK.test(s)||CMD.test(s);
const titleish=s=>!whole(s)&&!full(s)&&!frag(s)&&!aspect(s)&&wc(s)<8&&!/[.!]$/.test(s)&&!YES.test(s)&&!new RegExp(`^(${PART})\\b`,'i').test(s);
const IT=/\b(it|this disease|the disease|this condition|the condition|this virus|this drug|this disorder|they|them)\b(?! take)/i;

/* "Dosage of toltrazuril" says what it is about, so it needs no title */
const whole=s=>{const m=bare(s.replace(/\?+$/,'')).match(/^(?:what(?:'s|’s| is| are) )?(?:the )?(.+?) (?:of|for) (.+)$/i),a=m&&aspect(m[1],true);return a&&!count(m[1])&&wc(m[2])<7&&!IT.test(m[2])?{a,t:m[2]}:null},
 NAMED=/disease|syndrome|virus|(?:osis|itis|emia|oma|pathy|pox|rabies)\b|['’]s\b|[a-z] [A-Z]|^[A-Z]/;
/* one line asked about its title */
SHEET.ask=(s,t,path='')=>{s=clean(s).replace(/^(and|also|then) /i,'');const head=path||t,pre=()=>qm(`${head}: ${CMD.test(s)||ASK.test(s)||aspect(s)||frag(s)||/^(any|other|only|if|common|most) /i.test(s)?low(s):s}`).replace(/^(.*)$/,x=>CMD.test(s)?x.slice(0,-1):x);
 if(!t&&!full(s)&&!frag(s)&&!aspect(s)&&whole(s)){const w=whole(s);return`What ${w.a.many?'are':'is'} the ${w.a.t} ${w.a.prep} ${w.t}?`}
 if(!t)return aspect(s)?(a=>`What ${a.many?'are':'is'} the ${a.t}${a.tail}?`)(aspect(s)):frag(s)||ASK.test(s)?qm(s):s;
 const be=plural(t)?'are':'is',body=s.replace(/[\s?.]+$/,''),own=whole(s);if(own&&NAMED.test(own.t)&&!says(s,t))return full(s)?qm(s):`What ${own.a.many?'are':'is'} the ${own.a.t} ${own.a.prep} ${own.t}?`;
 /* what is the etiology, with nothing after it */
 const part=body.match(/^what(?:'s|’s| is| are) (?:the |its |their )?(.+)$/i),a=aspect(part?part[1]:s,true);
 if(a&&!says(a.t,t)&&!path){const verb={transmission:'transmitted',prevention:'prevented',control:'controlled',diagnosis:'diagnosed'}[a.t];return verb?`How ${be} ${t} ${verb}${a.tail}?`:`What ${a.many?'are':'is'} the ${a.t} ${a.prep} ${t}${a.tail}?`}
 if(YES.test(body))return`${cap(be)} ${t} ${low(body)}?`;
 if(says(s,t))return full(s)||frag(s)?(CMD.test(s)?s:qm(s)):pre();
 if(path)return pre();
 if(ASK.test(s)){let m;
  if(m=body.match(/^(where|when|how|why) (?:is |are )?((?:often |usually |mostly |commonly )?(?:found|seen|spread|transmitted|caused|diagnosed|treated|prevented|controlled|acquired|located|made|produced|released|formed))\b(.*)$/i))return`${cap(m[1].toLowerCase())} ${be} ${t} ${low(m[2])}${m[3]}?`;
  if(m=body.match(/^(is|are|was) (?!it\b|they\b|there\b|the\b|a\b|an\b|this\b|these\b)(.+)$/i))if(new RegExp(`^(highly |very )?(${PART}|${ADJ})\\b`,'i').test(m[2]))return WH.test(m[2])?`${cap(t)} ${be} ${m[2]}?`:`${cap(be)} ${t} ${m[2]}?`;
  if(IT.test(body)&&!/\b(its|their)\b/i.test(body)){const x=body.replace(IT,t);return qm(plural(t)?x:x)}
  if(/^(what|who|which( \w+){1,2}|what( \w+){1,2}) (causes?|caused|carr(y|ies)|transmits?|spreads?|treats?|prevents?|produces?|secretes?|releases?|innervates?|supplies|stimulates?|inhibits?|activates?)$/i.test(body)||/^(how|when|why|where) (do|would|can|should|could) (you|we|i|vets) \w+$/i.test(body))return`${cap(body)} ${t}?`;
  if(m=body.match(/\b(affected|infected|at risk|susceptible|resistant|immune)$/i))return`${cap(body)} ${{affected:'by',infected:'by','at risk':'for'}[m[1].toLowerCase()]||'to'} ${t}?`;
  return pre()}
 if(CMD.test(s)){if(wc(body)==1)return`${cap(body)} ${t}.`;return pre()}
 if(frag(s)){let m;
  if(m=body.match(/^(.*?)\s+(how|when|where|why)$/i))if(new RegExp(`^(${PART})\\b`,'i').test(m[1]))return`${cap(m[2].toLowerCase())} ${be} ${t} ${low(m[1])}?`;
  if(STARTP.test(s))return`${cap(t)} ${be} ${low(body)}?`;
  if(/^(can|has|have|will|does not|cannot)\b/i.test(s)||/^[a-z]+(?:s|es)\b/i.test(s)&&/^\w+ (?:(?:in|on|to|from|by|into|through) )?(what|which|who|how|where|when)\b/i.test(s)&&!/^(signs|lesions|birds|animals|species|cells|virus)\b/i.test(s))return`${cap(t)} ${low(body)}?`;
  if(/^(in|on|from|by|through|at|during) /i.test(s))return`${cap(t)} ${be} found ${low(body)}?`.replace(/found (by|through|from|during) /,(x,p)=>p+' ');
  return pre()}
 if(/\?\s*$/.test(s))return pre();
 if(/^(.+) (?:vs\.?|versus) (.+)$/i.test(body))return`How do ${low(body.replace(/ (vs\.?|versus) /i,' and '))} compare in ${t}?`;
 return wc(body)>4||/[.!]$/.test(s)?`Can you explain this about ${t}: ${low(body)}?`:`What should you know about ${low(body)} in ${t}?`};

/* ---- "neurological form" under "clinical signs of" under "Marek's disease" ---- */
const FORMW='form|type|stage|phase|strain|variant|pathotype|serotype|subtype|syndrome|presentation|manifestation|version',FORM=new RegExp(`\\b(${FORMW})s?$`,'i'),
 FADJ=/^(?:(?:per|sub)?acute|chronic|ocular|cutaneous|neurologic(?:al)?|neuro|visceral|nervous|respiratory|enteric|intestinal|gastrointestinal|gi|cardiac|renal|hepatic|pulmonary|systemic|localized|generalized|dermal|skeletal|muscular|reproductive|urinary|abortive|septicemic|bubonic|pneumonic|wet|dry|effusive|non-?effusive|mild|moderate|severe|latent|subclinical|clinical|early|late|juvenile|adult[- ]onset|classic(?:al)?|atypical|typical|primary|secondary|congenital|acquired|hereditary|\w+genic|cns)$/i,
 SUFF=/^[a-z-]+(?:al|ic|ous|ar|ive|ary|ory|oid|ular|ed)$/i,
 WHO=/^(?:(?:young|old|older|adult|neonatal|newborn|pregnant|lactating|juvenile|mature|unvaccinated|vaccinated|laying|broiler|dairy|beef|small|large|senior) )*(?:puppies|puppy|dogs?|cats?|kittens?|adults?|neonates?|newborns?|foals?|calves|calf|cattle|cows?|bulls?|horses?|mares?|pigs?|piglets?|sows?|swine|sheep|lambs?|goats?|kids|chickens?|chicks?|hens?|layers|broilers|turkeys?|poults?|ducks?|ducklings?|birds?|poultry|parrots?|rabbits?|ferrets?|humans?|people|ruminants?|wildlife|camelids?|llamas?|alpacas?|reptiles?|fish|rodents?|guinea pigs?|ponies)$/i;
const formy=(x,more)=>{x=bare(x).replace(/^the /i,'');return wc(x)<7&&!full(x)&&!frag(x)&&!/[.!]$/.test(x)&&(FORM.test(x)||FADJ.test(x)||WHO.test(x)||!!more&&SUFF.test(x))};
/* the thing a line names, said in full: "the neurological form of Marek's disease" */
const thing=(x,t,w='form')=>{x=bare(x).replace(/^the /i,'');const n=low(x);return /^(type|stage|grade|phase|class|group) \w{1,3}$/i.test(x)?`${n} ${t}`:FORM.test(x)?says(x,t)?`the ${n}`:`the ${n} of ${t}`:FADJ.test(x)||SUFF.test(x)?`the ${n} ${w} of ${t}`:says(x,t)?n:`${n} in ${t}`};
const LISTS={types:'type',forms:'form',stages:'stage',phases:'phase',strains:'strain',serotypes:'serotype'};
const joined=(x,a,t,sibs,open)=>{x=bare(x);if(wc(x)>6||full(x)||frag(x)||/[.!]$/.test(x))return'';const l=LISTS[a.t.split(' ').at(-1)];
 if(l)return FORM.test(x)||FADJ.test(x)||SUFF.test(x)?`What is ${thing(x,t,l)}?`:says(x,t)?`What is ${low(x)}?`:`What is ${low(x)} (a ${l} of ${t})?`;
 const more=open||sibs.some(y=>formy(y));if(!more)return'';
 return WHO.test(x)?SHEET.ask(a.t+' in '+low(x),t):SHEET.ask(a.t,thing(x,t))};
/* "how do you treat" with lines under it */
const VERB=/^(?:(?:how|when|why|where) (?:do|would|can|should|could) (?:you|we|i|vets) \w+|(?:what|which \w+|what \w+) (?:causes?|treats?|prevents?|transmits?|spreads?))$/i;
/* with no indents, a line such as "Clinical signs of" still takes the forms listed after it */
const nest=l=>{const o=[];for(let i=0;i<l.length;i++){const n=l[i];o.push(n);if(!stem(n.s)||n.c.length||n.a)continue;let f=0;
  while(l[i+1]){const x=l[i+1],y=l[i+2],ok=formy(x.s,1);if(x.c.length||full(x.s)||frag(x.s)||aspect(x.s)||x.gap||wc(x.s)>6||!ok&&(f||y&&(aspect(y.s)||frag(y.s))))break;f||=ok;n.c.push(x);i++}}return o};

/* ---- finding what sits under what ---- */
const MARK=[[/^[•●∙·⦁]\s*/,'b1'],[/^(?:[◦○▫]\s*|o\s+(?=\S))/,'b2'],[/^[▪■§❖➢►▸‣✓✔]\s*/,'b3'],[/^[-–—]\s+/,'b4'],[/^[-–—]{2,}\s*(?=\S)/,'b6'],[/^\*\s+/,'b5'],[/^(?:q(?:uestion)?\s*)?\d{1,3}\s*[.):]\s*(?!\d)/i,'n'],[/^\(?[ivx]{2,4}[.)]\s+/i,'r'],[/^\(?[a-z][.)]\s+/i,'l']];
const parse=t=>{const L=[];let gap=false;
 for(const raw of String(t).replace(/\u00a0/g,' ').split(/\r?\n/)){if(!raw.trim()){gap=true;continue}const w=raw.match(/^[\t ]*/)[0].replace(/\t/g,'    ').length;let s=raw.trim(),k='';for(const[r,n]of MARK)if(r.test(s)&&s.replace(r,'')){s=s.replace(r,'');k=n;break}
  if(k=='l'&&/^\(?i[.)]/i.test(raw.trim())&&!L.some(x=>x.k=='l'&&Math.abs(x.w-w)<2))k='r';
  s=clean(s.replace(/^q:\s*/i,'').replace(/^#+\s*/,'').replace(/\*\*(.+?)\*\*/g,'$1').replace(/^\[[ x]?\]\s*/i,''));const p=L.at(-1);
  /* typed answers, and long lines that wrapped */
  const an=s.match(/^(?:a|ans|answer)\s*[:=]\s*(.+)$/i);if(an&&p){p.a=(p.a?p.a+' ':'')+an[1];gap=false;continue}
  if(p&&!k&&!gap&&p.k&&w>=p.w&&(/^[a-z(,]/.test(s)||p.k=='n'&&full(p.s)&&!/[?.]$/.test(p.s))&&!/[?.:]$/.test(p.s)){p.s+=' '+s;continue}
  if(s.length>1)L.push({s,k,w,gap,c:[]});gap=false}
 return L};
const tree=L=>{const root={c:[]},st=[];for(const n of L){while(st.length){const t=st.at(-1);if(t.w>n.w+1){st.pop();continue}if(Math.abs(t.w-n.w)<2){if(t.k==n.k||!n.k||st.slice(0,-1).some(x=>Math.abs(x.w-n.w)<2&&x.k==n.k)){st.pop();continue}}break}
  (st.at(-1)||root).c.push(n);st.push(n)}return root.c};
/* lines pasted with no indents: a short title, then the lines that belong to it */
const regroup=(l,gaps)=>{const o=[];let cur=null;l.forEach((n,i)=>{const x=l[i+1];if(n.c.length&&stem(n.s)&&cur){cur.c.push(n);return}if(n.c.length){cur=null;o.push(n);return}
  /* a line that names its own subject stands by itself, with any plain statements after it as the answer */
  if(whole(n.s)&&!full(n.s)){o.push(n);if(x&&!x.c.length&&!titleish(x.s)&&!full(x.s)&&!frag(x.s)&&!aspect(x.s)&&!whole(x.s)&&!YES.test(x.s))cur=n;return}
  if(titleish(n.s)&&x&&(!x.c.length||stem(x.s)&&(x.k==n.k||!n.k&&!x.k))&&!titleish(x.s)&&!(gaps&&x.gap)){cur=n;o.push(n);return}
  if(titleish(n.s)&&x&&x.c.length){cur=null;o.push(n);return}
  if(gaps&&n.gap&&full(n.s))cur=null;
  if(cur)cur.c.push(n);else o.push(n)});return o};
/* does a line make sense on its own, as a question? "RX2", "Etiology" and a bare title don't */
SHEET.clear=q=>{q=clean(String(q));if(/_{3,}/.test(q))return true;const m=q.match(/^what(?:'s|’s| is| are) (.+?)\?*$/i);return full(q)&&wc(q)>2&&!aspect(q)&&!(m&&aspect(m[1]))};
SHEET.aspect=aspect;
SHEET.read=text=>{const L=parse(text),g=L.filter(n=>n.gap).length,gaps=g>1&&g<L.length*.6,out=[];let roots=tree(L);const deep=l=>{for(const n of l)n.c=deep(n.c);return nest(l)};roots=regroup(deep(roots),gaps);const TOP=new Map;
 const add=(q,a,t)=>out.push({q:q.slice(0,600),a:(a||'').slice(0,1500),g:(t=TOP.get(t)||t)?cap(bare(t).replace(/^the /,'')).slice(0,90):''});
 /* lines under a line are more to ask about, never its answer. Only a line that starts with "Answer:" is one */
 const about=(x,a,t,sibs=[],open=false)=>joined(x,a,t,sibs,open)||(full(x)?SHEET.ask(x,t):/^(in|during|with|by|between|among|on) /i.test(x)&&wc(x)<8?SHEET.ask(a.t+' '+x,t):wc(x)>6||/[.!]$/.test(x)?`Can you explain this about the ${a.t} ${a.prep} ${t}: ${low(bare(x.replace(/[.!]+$/,'')))}?`:`What is the link between ${low(bare(x))} and the ${a.t} ${a.prep} ${t}?`);
 const prompt=(n,up)=>!!(n.a||full(n.s)||frag(n.s)||whole(n.s)||aspect(n.s,up)||aspect((n.s.match(/^([^:?]{2,60}):\s+\S/)||[,''])[1],up)||YES.test(n.s));
 const walk=(n,t,path)=>{const s=n.s,colon=s.match(/^([^:?]{2,60}):\s+(.+)$/),key=colon&&aspect(colon[1],!!t);
  /* Etiology: herpesvirus */
  if(key&&t){const v=colon[2];if(full(v)||frag(v))add(SHEET.ask(v,t,`${t}, ${key.t}`),n.a,t);else add(SHEET.ask(colon[1],t,path),n.a||v,t);for(const x of n.c)add(about(x.s,key,t,n.c.map(y=>y.s)),x.a,t);return}
  if(colon&&!t&&!n.c.length&&titleish(colon[1])&&(full(colon[2])||frag(colon[2])||aspect(colon[2]))){add(SHEET.ask(colon[2],bare(colon[1])),n.a,colon[1]);return}
  const isQ=full(s)||frag(s),own=!isQ&&!aspect(s)&&whole(s),asp=!isQ&&(aspect(s,!!t)||own&&own.a);
  if(!n.c.length){if(isQ||asp||YES.test(s))add(SHEET.ask(s,t,path),n.a,t);
   else if(!t&&whole(s))add(SHEET.ask(s,''),n.a,whole(s).t);
   else if(!t)add(n.a?s:wc(s)<8&&!/[.!]$/.test(s)?`What is ${low(bare(s))==bare(s)?bare(s):bare(s)}?`.replace(/^What is (.+)\?$/,(x,y)=>plural(y)?`What are ${y}?`:x):s,n.a,'');
   else add(SHEET.ask(s,t,path),n.a,t);return}
  const hot=n.c.filter(x=>x.c.length||prompt(x,true)),cold=n.c.filter(x=>!hot.includes(x));
  if(isQ||asp){
   /* lines under a question are follow-ups to it */
   const m=s.match(/^what(?:'s|’s| is| are) (?:an? )?([^?]+)\??$/i),sub=!t&&m&&!aspect(m[1],true)?bare(m[1]):'',q=SHEET.ask(s,t,path),top=t||sub||(own?own.t:'');
   const sib=n.c.map(y=>y.s),open=stem(s),verb=isQ&&top&&VERB.test(bare(s.replace(/\?+$/,'')));
   /* with forms under it, "clinical signs of" is only the start of their questions */
   if(!(open&&top&&asp&&n.c.length&&!n.a))add(q,n.a,top||(n.c.length?bare(s):''));
   for(const x of n.c){
    /* a form with its own lines under it: ask about the form, then its lines */
    if(top&&asp&&x.c.length&&formy(x.s,open)){add(about(x.s,asp,top,sib,open),x.a,top);const nm=thing(x.s,top);TOP.set(nm,TOP.get(top)||top);for(const y of x.c)walk(y,nm,'');continue}
    if(top&&asp&&!x.c.length&&!aspect(x.s)){const j=joined(x.s,asp,top,sib,open);if(j){add(j,x.a,top);continue}}
    if(!hot.includes(x)){add(verb&&wc(bare(x.s))<7?qm(bare(s.replace(/\?+$/,''))+' '+(WHO.test(bare(x.s))?`${top} in ${low(bare(x.s))}`:thing(x.s,top))):top&&asp?about(x.s,asp,top,sib,open):`${bare(s)}${/\?$/.test(s)?'':'?'} What about ${low(bare(x.s.replace(/[.!]+$/,'')))}?`,x.a,top||bare(s));continue}if(top)walk(x,top,asp?`${top}, ${asp.t}`:'');else{const k=out.length;walk(x,'','');if(out[k]){out[k].g=bare(s);if(IT.test(x.s)||frag(x.s)||aspect(x.s))out[k].q=`${bare(s)}${/\?$/.test(s)?'':'?'} ${out[k].q}`}}}return}
  /* a title: never a question by itself. Plain statements under it become one question with them as the answer */
  const T=LABEL.test(s)?'':bare(s),name=T&&t&&(FORM.test(T)||FADJ.test(T))&&!says(T,t)?thing(T,t):T,g0=out.length;if(name!=T)TOP.set(name,TOP.get(t)||t);
  for(const x of n.c){if(cold.includes(x)&&!T)add(SHEET.ask(x.s,''),x.a,'');else walk(x,name,'')}
  if(!T)for(const o of out.slice(g0))o.g||=bare(s)};
 for(const n of roots)walk(n,'','');
 const shape=L.some(n=>n.c.length);return{items:out.filter(x=>x.q.length>1),shape}};

/* rich text from OneNote, Word, Google Docs and web pages, as indented lines. Nothing in it is run or shown */
SHEET.fromHtml=h=>{const d=new DOMParser().parseFromString(h,'text/html'),o=[];let marks=0;d.querySelectorAll('script,style,head').forEach(x=>x.remove());
 const len=v=>{const m=/(-?[\d.]+)(in|pt|px|cm|em)/.exec(v||'');return m?m[1]*({in:96,pt:1.333,px:1,cm:37.8,em:16}[m[2]]):0},own=e=>{let t='';for(const c of e.childNodes)if(c.nodeType==3)t+=c.data;else if(c.nodeType==1&&!/^(UL|OL|TABLE)$/.test(c.tagName)&&!/mso-list:\s*ignore/i.test(c.getAttribute('style')||''))t+=c.tagName=='BR'?'\n':/^(P|DIV|H\d)$/.test(c.tagName)?'\n'+own(c)+'\n':own(c);return t};
 const put=(t,l,b)=>{for(const x of t.split('\n'))if(x.replace(/\u00a0/g,' ').trim()){o.push('\t'.repeat(Math.max(0,l))+(b?'• ':'')+clean(x.replace(/\u00a0/g,' ')));b=false}};
 const go=(e,l)=>{for(const c of e.children){const s=c.getAttribute('style')||'',T=c.tagName;
  if(T=='LI'){marks++;const v=+c.getAttribute('aria-level')||0,k=v?v:l;put(own(c),k,1);go2(c,k);continue}
  if(T=='UL'||T=='OL'){go(c,l+1);continue}
  const ms=/mso-list:[^;"]*level(\d)/i.exec(s);if(ms){marks++;put(own(c).replace(/^\s*(?:[•·o§-]|\d+[.)])\s+/,''),+ms[1],1);continue}
  if(c.querySelector('li,ul,ol,p,div,h1,h2,h3,h4,tr')){go(c,l);continue}
  const t=own(c);if(t.trim()){const ind=Math.round(len(/margin-left:\s*([^;]+)/i.exec(s)?.[1])/36);if(ind>0)marks++;put(t,ind>0?ind:0)}}},go2=(e,k)=>{for(const c of e.children)if(c.tagName=='UL'||c.tagName=='OL')go(c,k+1);else if(c.querySelector('ul,ol'))go2(c,k)};
 go(d.body,0);const least=Math.min(...o.map(x=>x.match(/^\t*/)[0].length));return marks?o.map(x=>x.slice(least)).join('\n'):''};
/* the same questions as an indented bullet list */
SHEET.bullets=qs=>{const o=[];let g=null;for(const q of qs){if((q.g||'')!=g){g=q.g||'';if(g)o.push([0,g])}const l=g?1:0;o.push([l,q.q+(q.st=='out'?' (answer from outside the lecture)':'')]);if(q.a)for(const a of q.a.split(/;\s+|\n/).filter(x=>x.trim()))o.push([l+1,a.trim()])}return o};
/* questions that share a title stay together */
SHEET.group=qs=>{const m=new Map;for(const q of qs){const k=q.g?q.g.toLowerCase():'';m.has(k)||m.set(k,[]);m.get(k).push(q)}return[...m.values()]};
}
if(typeof module!='undefined')module.exports=SHEET;
