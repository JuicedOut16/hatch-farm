/* The player. Everything she can change lives in LOOK; HF.me(look) builds the body, arms and legs. */
const LOOK={
 body:{n:'Gender',o:{girl:'Girl',boy:'Boy',nb:'Neither'}},
 skin:{n:'Skin',c:{s1:'#ffe3cb',s2:'#ffd9ba',s3:'#f0bf95',s4:'#dba375',s5:'#bd8053',s6:'#96603c',s7:'#6f4329',s8:'#4c2d1d'}},
 eye:{n:'Eyes',c:{brown:'#8a5429',dark:'#4a2c1a',hazel:'#a07a35',green:'#4f8f4a',blue:'#3f86cf',gray:'#7d8c99',violet:'#8a5fd0'}},
 cut:{n:'Hair style',o:{long:'Long',mid:'Shoulder',short:'Short',pony:'Ponytail',pig:'Pigtails',bun:'Bun',messy:'Messy',part:'Side part',quiff:'Quiff',curtain:'Curtains',spiky:'Spiky',buzz:'Buzz cut',afro:'Afro'}},
 tex:{n:'Hair type',o:{straight:'Straight',wavy:'Wavy',curly:'Curly'}},
 hair:{n:'Hair color',c:{brown:'#6a3f24',dark:'#3b2418',black:'#211c22',auburn:'#8a3b22',ginger:'#c9682c',blonde:'#e3b766',platinum:'#efe2c6',gray:'#a7a9b2'}},
 dyeAt:{n:'Hair dye',o:{none:'None',front:'Front pieces',tips:'Tips',streaks:'Streaks',under:'Underneath',all:'All over'}},
 dye:{n:'Dye color',c:{purple:'#a45ce0',lilac:'#cba6f5',pink:'#ff7fb4',red:'#dc3340',orange:'#ff8f3a',yellow:'#ffd84a',green:'#4fbf6a',teal:'#25b3ad',blue:'#3f86f0',white:'#fdfbff'}},
 ears:{n:'Ear piercings',o:{none:'None',paw:'Paw prints',bone:'Bones',cat:'Cats',fish:'Fish',shot:'Vet syringes',hoop:'Hoops'}},
 face:{n:'Face piercings',many:1,o:{nose:'Nose stud',ring:'Nose ring',brow:'Eyebrow',lip:'Lip'}},
 beard:{n:'Beard',o:{none:'None',stubble:'Stubble',goatee:'Goatee',short:'Short beard',full:'Full beard'}},
 stache:{n:'Mustache',o:{none:'None',classic:'Classic',thin:'Thin',curled:'Curled'}},
 tatL:{n:'Left arm tattoo'},tatR:{n:'Right arm tattoo'},
 wear:{n:'Top',o:{tee:'T-shirt',polo:'Polo',shirt:'Button shirt',flannel:'Flannel',jersey:'Jersey',hoodie:'Hoodie',sweater:'Sweater',cardigan:'Cardigan',jacket:'Jean jacket',overalls:'Overalls',dress:'Dress',scrubs:'Scrubs',coat:'Vet coat'}},
 pants:{n:'Bottoms',o:{jeans:'Jeans',cargo:'Cargo pants',shorts:'Shorts',slim:'Leggings',skirt:'Skirt'}},
 hat:{n:'Hat',o:{none:'None',cap:'Paw cap',beanie:'Beanie'}},
 scrub:{n:'Top color',c:{teal:'#27a79a',pink:'#f47faa',purple:'#8d69cf',blue:'#3f7fd0',green:'#4c9a5b',red:'#c23b46',black:'#33333b',peach:'#f5a57c',yellow:'#f4c64a',white:'#f7f5f2'}},
 low:{n:'Bottoms color',c:{denim:'#4a6c9c',navy:'#2f3a57',black:'#2e2d35',khaki:'#c2a577',brown:'#7a573c',pink:'#ef9fbd',gray:'#9a9ca8'}},
 print:{n:'Picture on the front',o:{none:'None',paw:'Paw',cat:'Cat',bone:'Bone',fish:'Fish',heart:'Heart'}},
 shoe:{n:'Shoes',o:{sneaker:'Sneakers',boot:'Farm boots',clog:'Clogs'}},
 add:{n:'Extras',many:1,o:{steth:'Stethoscope',glasses:'Glasses',badge:'Paw badge',cats:'Cat ears',bow:'Hair bow'}}};
LOOK.tatL.o=LOOK.tatR.o={none:'None',paws:'Paw prints',beat:'Paw heartbeat',vet:'Vet symbol',cat:'Cat',dog:'Dog',horse:'Horseshoe',snake:'Snake',bones:'Bones',butter:'Butterfly',gecko:'Gecko'};
/* what is listed first for each gender. Everything stays open to everyone, further down */
const FIRST={girl:{cut:['long','mid','pony','pig','bun','short','afro'],wear:['coat','scrubs','dress','cardigan','sweater','overalls','tee','hoodie','jacket'],pants:['jeans','skirt','slim','shorts'],hat:['none','beanie'],add:['steth','badge','bow','cats','glasses'],ears:['none','paw','cat','fish','bone','hoop']},
 boy:{cut:['messy','part','quiff','curtain','spiky','buzz','afro'],wear:['coat','scrubs','tee','polo','shirt','flannel','jersey','hoodie','jacket'],pants:['jeans','cargo','shorts'],hat:['none','cap','beanie'],add:['steth','badge','glasses'],ears:['none','hoop','bone','shot']}};
/* a starting point for each gender; switching back brings the earlier look back */
const START={girl:{cut:'long',dyeAt:'front',ears:'paw',beard:'none',stache:'none',wear:'coat',pants:'jeans',hat:'none',add:['steth','badge']},boy:{cut:'messy',dyeAt:'none',ears:'none',beard:'none',stache:'none',wear:'coat',pants:'jeans',hat:'none',add:['steth','badge']}};
/* brown hair with even purple on both sides at the front */
const LOOK0={body:'girl',skin:'s2',eye:'brown',cut:'long',tex:'straight',hair:'brown',dyeAt:'front',dye:'purple',ears:'paw',face:[],beard:'none',stache:'none',tatL:'none',tatR:'none',wear:'coat',scrub:'teal',pants:'jeans',hat:'none',low:'denim',print:'none',shoe:'sneaker',add:['steth','badge']};
{
const T=window.THREE,{K,E,P,D,L,M}=HF.kit;
const val=(l,k)=>LOOK[k].c[l[k]]||Object.values(LOOK[k].c)[0];
const shade=(c,k)=>'#'+new T.Color(c).multiplyScalar(k).getHexString();
/* one lock of hair from a to b: straight, wavy or curly */
const lock=(c,a,b,tex,k=.022,ph=0,fx=1)=>{if(tex=='straight')return[K(c,a,b,k,fx)];const n=tex=='wavy'?6:8,am=tex=='wavy'?.022:.03,o=[],at=i=>{const t=i/n,w=t*(tex=='wavy'?9:15)+ph,g=Math.min(1,t*3);return[a[0]+(b[0]-a[0])*t+Math.sin(w)*am*g,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t+Math.cos(w)*am*g,(a[3]+(b[3]-a[3])*t*(tex=='curly'?.55:.9))*(tex=='curly'?1.06:1)]};for(let i=0;i<n;i++)o.push(K(c,at(i),at(i+1),k,fx));return o};
function hair(l){
 const c=val(l,'hair'),d=val(l,'dye'),at=l.dyeAt,x=l.tex,all=at=='all',base=all?d:c,front=at=='front'?d:base,st=i=>at=='streaks'&&i%2?d:base,low=at=='under'?d:base,boy=l.body=='boy',cut=boy&&l.cut=='short'?'messy':l.cut,man=/messy|part|quiff|curtain|spiky|buzz|afro/.test(cut),s=[],p=[];
 /* cap: sits back on the skull so the hairline shows */
 if(cut=='buzz')s.push(E(base,0,1.187,-.022,.235,.204,.219,{k:.03}),E(base,0,1.08,-.1,.215,.15,.135,{k:.05}));else s.push(E(base,0,1.17,-.045,.25,.232,.222,{k:.03}),man?E(base,0,1.08,-.115,.22,.17,.135,{k:.05}):E(base,0,1.06,-.12,.225,.2,.145,{k:.05}));
 if(man)s.push(M(K(base,[.226,1.2,.045,.026],[.23,1.085,.04,.014],.02)));
 if(x!='straight'&&cut!='buzz'&&cut!='afro')for(let i=0;i<(x=='curly'?46:22);i++){const t=i*2.4,y=1-i/(x=='curly'?46:22)*1.25,q=Math.sqrt(1-y*y),z=Math.cos(t)*q;if(z>.45&&y<.55)continue;const r=x=='curly'?.052:.04;s.push(E(st(i),Math.sin(t)*q*.225,1.165+y*.21,-.045+z*.2,r,r,r,{k:.018}))}
 /* parted fringe sweeping both ways, the same on each side */
 const len={long:.7,mid:.9,short:1.03,pony:.98,pig:1.0,bun:1.0}[cut]||2;
 if(!man)s.push(M(K(base,[.0,1.385,.02,.045],[.13,1.345,.075,.05],.03),K(base,[.13,1.345,.075,.05],[.235,1.2,.05,.036],.03),K(front,[.02,1.372,.085,.022],[.125,1.318,.158,.034],.014),K(front,[.125,1.318,.158,.034],[.213,1.2,.128,.031],.014)));
 const F=front,U=i=>st(i);
 if(cut=='messy')s.push(K(F,[-.12,1.35,.1,.05],[.13,1.36,.15,.055],.03),K(F,[-.15,1.31,.1,.045],[-.02,1.335,.185,.04],.03),K(F,[.03,1.33,.16,.045],[.18,1.27,.14,.035],.03),K(U(1),[-.1,1.38,.02,.05],[-.17,1.42,.05,.018],.03),K(U(0),[.04,1.39,0,.05],[.1,1.455,.03,.018],.03),K(U(1),[.0,1.38,-.1,.05],[-.03,1.45,-.08,.018],.03));
 if(cut=='part')s.push(...[.13,.05,-.04,-.13].flatMap((z,i)=>[K(i?U(i):F,[-.085,1.385-Math.max(0,-z)*.1-Math.max(0,z)*.25,z,.04],[.09,1.4-Math.max(0,z)*.35,z+.035,.056],.02),K(i?U(i):F,[.09,1.4-Math.max(0,z)*.35,z+.035,.056],[.235,1.25,z+.01,.036],.02)]),K(base,[-.11,1.36,.12,.03],[-.225,1.23,.1,.034],.02));
 if(cut=='quiff')s.push(...[-2,-1,0,1,2].flatMap(i=>[K(F,[i*.055,1.32-Math.abs(i)*.012,.135,.045],[i*.06,1.44-Math.abs(i)*.018,.13,.048],.025),K(U(i&1),[i*.06,1.44-Math.abs(i)*.018,.13,.048],[i*.05,1.405-Math.abs(i)*.012,-.08,.05],.03)]));
 if(cut=='curtain')s.push(M(K(F,[.012,1.38,.09,.045],[.115,1.33,.17,.045],.02),K(F,[.115,1.33,.17,.045],[.2,1.2,.15,.03],.02),K(F,[.2,1.2,.15,.03],[.222,1.135,.12,.014],.02),K(U(1),[.03,1.39,0,.05],[.23,1.25,.03,.045],.03)));
 if(cut=='spiky')s.push(...Array.from({length:19},(_,i)=>{const a=i*2.4,v=1-i/19*.62,q=Math.sqrt(1-v*v),X=Math.sin(a)*q,Z=Math.cos(a)*q;return K(Z>.35?F:U(i),[X*.2,1.165+v*.2,-.035+Z*.17,.058],[X*.29,1.175+v*.31+(Z>.3?.03:0),-.03+Z*.24,.012],.02)}));
 if(cut=='afro')s.push(E(base,0,1.335,-.05,.27,.2,.235,{k:.05}),E(base,0,1.17,-.13,.275,.22,.18,{k:.05}),...Array.from({length:64},(_,i)=>{const a=i*2.4,v=1-i/64*1.35,q=Math.sqrt(Math.max(0,1-v*v)),X=Math.sin(a)*q,Z=Math.cos(a)*q;return Z>.4&&v<.36?null:E(Z>.45?F:U(i%3),X*.275,1.275+v*.24,-.06+Z*.235,.056,.056,.056,{k:.014})}).filter(Boolean));
 if(!man)s.push(M(lock(front,[.213,1.2,.128,.031],[.214,len,.112,.015],len<1.1?x:'straight',.02)));
 if(len<1)s.push(M(lock(base,[.236,1.18,.06,.04],[.236,len+.03,.045,.02],x,.02,1),lock(front,[.226,1.17,.105,.024],[.23,len+.07,.09,.012],x,.012,2)));
 if(cut=='long'||cut=='mid'){const y=len-.02;for(let i=0;i<9;i++){const u=(i-4)/4,X=u*.205,z=-.2+Math.abs(u)**2*.17;s.push(lock(st(i),[X,1.1,z+.02,.062],[X*1.04,y+Math.abs(u)*.03+(i%2)*.025,z+.01,x=='curly'?.045:.02],x,.02,i*1.7))}
  /* the layer underneath */for(let i=0;i<5;i++){const u=(i-2)/2;s.push(lock(low,[u*.15,1.0,-.13+Math.abs(u)*.07,.06],[u*.17,y-.045,-.13+Math.abs(u)*.07,.022],x,.02,i))}}
 if(cut=='short')for(let i=0;i<7;i++){const u=(i-3)/3,X=u*.2,z=-.2+u*u*.15;s.push(lock(st(i),[X,1.12,z,.05],[X*.95,.95,z+.03,.022],x=='curly'?'straight':x,.02,i))}
 if(cut=='pony'){for(let i=0;i<4;i++){const u=(i-1.5)/1.5;s.push(K(st(i),[u*.03,1.27,-.25,.045],[u*.07,1.2,-.37,.055],.03),lock(st(i),[u*.07,1.2,-.37,.055],[u*.055,.72+(i%2)*.04,-.33,.018],x,.02,i*2))}s.push(E(low,0,1.02,-.17,.14,.1,.1,{k:.04}))}
 if(cut=='pig')s.push(M(...[0,1,2].map(i=>[lock(st(i),[.235+i*.012,1.08,-.09-i*.03,.05],[.27+(i-1)*.035,.72+(i%2)*.03,-.03-i*.02,.018],x,.02,i*2)]).flat(3)));
 if(cut=='bun'){const[BY,BZ]=l.hat=='none'?[1.4,-.17]:[1.08,-.3];s.push(E(base,0,BY,BZ,.105,.095,.1,{k:.02}));for(let i=0;i<9;i++){const a=i*.7,b=a+.8,r=.075;s.push(K(st(i),[Math.cos(a)*r,BY+Math.sin(a)*r*.75,BZ+Math.sin(a)*.05,.036],[Math.cos(b)*r,BY+Math.sin(b)*r*.75,BZ+Math.sin(b)*.05,.034],.012))}}
 if(at=='tips'){const y={long:.78,mid:.94,short:1.03,pony:.84,pig:.82,bun:1.05}[cut];if(man)p.push(P(d,0,1.79,0,2,.4,2,{s:.04}));else p.push(P(d,0,y-.4,0,2,.4,2,{s:.04,pow:0}));if(cut=='bun')p.push(P(d,0,1.44,-.17,.14,.08,.14,{s:.02}))}
 const top=[],R=(co,X,y,z,r,rx=0,ry=0,rz=0,f=1)=>top.push(['t',co,X,y,z,r,r,r*f,rx,ry,rz]);
 if(cut=='pony')R('#ff8fb0',0,1.262,-.27,.052,.5,0,0,1.6);if(cut=='pig')for(const k of[-1,1])R('#ff8fb0',k*.24,1.06,-.1,.052,Math.PI/2,0,0,1.6);if(cut=='bun'&&l.hat=='none')R('#ff8fb0',0,1.335,-.15,.075,Math.PI/2+.3,0,0,1.4);
 if(l.add.includes('cats')){for(const k of[-1,1])top.push(['c',base,k*.13,1.44,-.03,.062,.075,.03,0,0,-k*.25],['c','#ffb3cb',k*.129,1.432,-.008,.038,.05,.02,0,0,-k*.25])}
 if(l.add.includes('bow'))for(const k of[-1,1])top.push(['s','#ff6f9f',.15+k*.05,1.37,.07,.052,.038,.026,0,0,k*.35-.45]),k>0&&top.push(['s','#e0508a',.15,1.375,.082,.02,.022,.02,0,0,0]);
 return{skin:s,paint:p,top}}
/* small charms, built around 0,0 and hung from each ear */
const charm={paw:c=>[['s',c,0,0,0,.017,.014,.009],...[-1,0,1].map(k=>['s',c,k*.0135,.017-Math.abs(k)*.004,0,.0068,.0075,.007])],
 bone:c=>[['v',c,0,-.006,0,.006,.018,.006],...[[-1,1],[1,1],[-1,-1],[1,-1]].map(([a,b])=>['s',c,a*.0065,-.006+b*.019,0,.0088,.0088,.008])],
 cat:c=>[['s',c,0,-.004,0,.018,.0155,.01],...[-1,1].map(k=>['c',c,k*.011,.011,0,.007,.0095,.006]),...[-1,1].map(k=>['s','#241a1c',k*.0065,-.003,.0095,.0024,.003,.002])],
 fish:c=>[['s',c,0,-.004,0,.011,.018,.007],['c',c,0,.017,0,.011,.009,.005,Math.PI,0,0],['s','#241a1c',.004,-.013,.006,.002,.002,.002]],
 shot:()=>[['y','#dff3ff',0,-.006,0,.0075,.017,.0075],['y','#ff7fb0',0,-.012,0,.0078,.009,.0078],['y','#8f9aa6',0,.016,0,.003,.007,.003],['y','#8f9aa6',0,.023,0,.008,.0015,.008],['c','#8f9aa6',0,-.032,0,.002,.011,.002,Math.PI,0,0]],
 hoop:c=>[['t',c,0,-.02,0,.023,.023,.02,0,0,0]]};
const DK='#241a1c';
/* several sculpted pieces joined into one mesh; each piece keeps its own crisp edge */
const memo=new Map,piece=(key,f)=>{key=JSON.stringify(key);let g=memo.get(key);if(!g){g=f();memo.set(key,g);if(memo.size>60)memo.delete(memo.keys().next().value)}return g};
const fuse=l=>{const a={position:[],normal:[],color:[]},ix=[];let n=0;for(const g of l.filter(Boolean)){for(const k in a)for(const v of g.attributes[k].array)a[k].push(v);for(const i of g.index.array)ix.push(i+n);n+=g.attributes.position.count}const o=new T.BufferGeometry;for(const k in a)o.setAttribute(k,new T.Float32BufferAttribute(a[k],3));o.setIndex(ix);return o};
const box=(x,y,z,a,b,c,o={})=>E('#fff',x,y,z,a,b,c,{pow:10,...o}),below=y=>box(0,y-.5,0,1,.5,1),above=y=>box(0,y+.5,0,1,.5,1);
/* a seam right round at height y, pressed onto whatever cloth is there */
const ring=(c,y,r,X=0,Z0=0,n=22)=>L(c,[X,y,Z0],Array.from({length:n+1},(_,i)=>[Math.sin(i/n*6.2832),0,Math.cos(i/n*6.2832)]),r);
const pocket=(c,f,d,w,h,o={})=>D(c,f,d,w,h,.007,{out:.002,shape:'b',...o}),button=(c,f,d,r=.009)=>D(c,f,d,r,r,.006,{out:.004});
const LONG=/coat|jacket|hoodie|sweater|flannel|shirt|cardigan/,DOLL=/overalls|dress/;
HF.me=l=>{
 l={...LOOK0,...l};const sk=val(l,'skin'),sc=val(l,'scrub'),boy=l.body=='boy',girl=l.body=='girl',w=l.wear,scr=w=='coat'||w=='scrubs',H=[0,1.12,0],has=k=>l.add.includes(k),metal='#ffd257',CO='#fbfcff',W='#fffaf0';
 const pants=w=='dress'?'dress':w=='overalls'?'jeans':scr?'scrub':l.pants,lo=scr?sc:val(l,'low'),dk=shade(sc,.74),dl=shade(lo,.72),sh=boy?.162:.142,wa=boy?.116:girl?.1:.108;
 /* ---- head, neck and the body under the clothes ---- */
 const eye=val(l,'eye'),hc=l.dyeAt=='all'?val(l,'dye'):val(l,'hair'),br=shade(hc,.72),ex=.46,ey=0,v=(x,y)=>[x,y,1];
 const head=piece(['head',sk,eye,br,l.body,l.face,l.beard=='stubble'&&hc],()=>HF.sculpt({skin:[E(sk,0,1.145,0,.224,.212,.208,{k:.03}),E(sk,0,1.045,.03,boy?.178:.166,boy?.128:.122,.162,{k:.09}),K(sk,[0,.93,-.012,.058],[0,.78,-.012,.062],.03),E(sk,0,1.075,.212,.02,.017,.02,{k:.03}),M(E(sk,.226,1.09,-.002,.028,.046,.032,{k:.015})),
   K(sk,[0,.69,-.005,.112],[0,.52,-.005,wa-.012],.05,1.18),M(K(sk,[.05,.75,-.01,.05],[sh-.01,.735,-.01,.052],.05))],
  paint:[...(l.beard=='stubble'?[P(hc,0,.985,.13,.18,.068,.14,{s:.04,op:.3})]:[]),M(P('#ff8f95',.13,1.06,.17,.036,.024,.06,{s:.03,op:.55}))],
  stick:[M(D('#fff',H,v(ex,ey),.039,.046,.012),D(eye,H,v(ex-.008,ey-.002),.0325,.042,.013,{out:.005}),D('#1c1112',H,v(ex-.008,ey+.005),.021,.029,.01,{out:.0125}),L('#2b1a18',H,[v(ex-.2,ey+.15),v(ex-.1,ey+.235),v(ex+.02,ey+.26),v(ex+.13,ey+.225),v(ex+.235,ey+.12)],girl?.0068:.0045),...(girl?[L('#2b1a18',H,[v(ex+.225,ey+.13),v(ex+.33,ey+.21)],.005),L('#2b1a18',H,[v(ex+.15,ey+.215),v(ex+.23,ey+.31)],.0045)]:[]),L(br,H,[v(ex-.17,ey+.455),v(ex-.06,ey+.485),v(ex+.08,ey+.48),v(ex+.2,ey+.415)],boy?.0115:.0078)),
   D('#fff',H,v(ex-.07,ey+.085),.011,.0125,.006,{out:.0195}),D('#fff',H,v(-ex-.045,ey+.085),.011,.0125,.006,{out:.0195}),M(D('#fff',H,v(ex+.05,ey-.09),.0055,.006,.004,{out:.02})),
   L('#b34a5c',H,[v(-.17,-.42),v(-.08,-.485),v(0,-.5),v(.08,-.485),v(.17,-.42)],.0062),
   ...(l.face.includes('nose')?[D(metal,[0,1.075,.18],[.75,.05,1],.0062,.0062,.006,{out:.002})]:[]),...(l.face.includes('brow')?[D(metal,H,v(ex+.17,ey+.5),.006,.006,.006,{out:.004}),D(metal,H,v(ex+.15,ey+.37),.006,.006,.006,{out:.004})]:[]),...(l.face.includes('lip')?[D(metal,H,v(.075,-.57),.006,.006,.006,{out:.002})]:[])]},.0165));
 /* beard and mustache follow the jaw, with the mouth left clear */
 const jw=boy?[.178,.128]:[.166,.122],bc=shade(hc,.9),fur=(l.beard=='none'||l.beard=='stubble')&&l.stache=='none'?null:piece(['fur',bc,l.body,l.beard,l.stache],()=>fuse([
  /short|full/.test(l.beard)?HF.sculpt({skin:[E(bc,0,1.145,0,.224+.013,.212+.013,.208+.013,{k:.03}),E(bc,0,1.045,.03,jw[0]+.014,jw[1]+.014,.162+.014,{k:.09}),...(l.beard=='full'?[K(bc,[0,.97,.12,.085],[0,.885,.125,.05],.05,1.25),...[-1,0,1].map(k=>K(bc,[k*.05,.92,.15,.035],[k*.035,.845,.14,.012],.02))]:[])],cut:[box(0,1.62,0,1,.5,1),box(0,1,-.52,1,1,.5),E('#fff',0,1.125,.2,.165,.088,.16),E('#fff',0,1.036,.215,.056,.021,.06)]},.0145):null,
  l.beard=='goatee'?HF.sculpt({skin:[E(bc,0,.955,.158,.046,.042,.034,{k:.02}),K(bc,[0,.94,.165,.03],[0,.9,.165,.012],.02),M(K(bc,[.03,.965,.175,.014],[.062,1.03,.186,.009],.015))]},.0125):null,
  l.stache!='none'?HF.sculpt({skin:[M(...(l.stache=='thin'?[K(bc,[.003,1.056,.217,.0085],[.052,1.046,.203,.006],.006)]:l.stache=='curled'?[K(bc,[.004,1.054,.215,.014],[.05,1.044,.207,.012],.01),K(bc,[.05,1.044,.207,.012],[.082,1.058,.194,.008],.008),K(bc,[.082,1.058,.194,.008],[.078,1.077,.196,.005],.006)]:[K(bc,[.006,1.056,.215,.017],[.045,1.046,.208,.0165],.01),K(bc,[.045,1.046,.208,.0165],[.074,1.026,.194,.008],.01)]))]},.0095):null]));
 /* ---- a top: cloth standing g off the body, cut flat at the hem, with a real neck opening ---- */
 const cloth=(c,g,hem,o={})=>{const f=o.flare||0;return[K(c,[0,.695,-.005,.115+g],[0,.53,-.005,wa+g+.004],.05,1.2),K(c,[0,.53,-.005,wa+g+.004],[0,hem-.02,0,wa+g+.006+f],.04,o.fx||1.24),M(K(c,[.05,.757,-.01,.052+g*.6],[sh,.738,-.01,.055+g*.6],.04))]};
 const round=E('#fff',0,.838,.012,.084,.062,.1),vee=[E('#fff',0,.845,-.005,.082,.06,.09),K('#fff',[0,.8,.13,.044],[0,.7,.165,.012],.01)];
 const front=(hw,y0=.2,y1=1)=>box(0,(y0+y1)/2,.24,hw,(y1-y0)/2,.2);
 const tee=(c,hem=.405,cut=[round],stick=[],g=.012)=>({skin:cloth(c,g,hem),cut:[below(hem),...cut],stick:[ring(shade(c,.8),hem+.016,.0035),...stick]});
 const at=(y,x=0)=>[[x*0,y,0],[x,0,1]];
 const make={
  tee:()=>[tee(sc)],
  scrubs:()=>[tee(sc,.375,vee,[pocket(dk,[0,.655,0],[.5,0,1],.031,.03),pocket(sc,[0,.65,0],[.5,0,1],.03,.031,{out:.005}),M(pocket(dk,[0,.47,0],[.62,0,1],.04,.036),pocket(sc,[0,.466,0],[.62,0,1],.039,.036,{out:.005})),M(L(dk,[0,.72,0],[[.5,.95,1],[.3,.35,1],[.02,-.13,1]],.0075))],.016)],
  polo:()=>[tee(sc,.4,[E('#fff',0,.845,-.005,.078,.06,.09),K('#fff',[0,.8,.14,.02],[0,.745,.165,.012],.01)],[button(W,[0,.7,0],[0,0,1],.007),button(W,[0,.665,0],[0,0,1],.007),L(dk,[0,.7,0],[[.13,.35,1],[.13,-.5,1],[-.13,-.5,1],[-.13,.35,1]],.0035)]),{skin:[M(K(shade(sc,1.1),[.012,.832,-.085,.02],[.074,.832,-.01,.021],.01),K(shade(sc,1.1),[.074,.832,-.01,.021],[.04,.782,.118,.019],.01))]}],
  shirt:()=>[tee(sc,.39,[E('#fff',0,.845,-.005,.078,.06,.09),K('#fff',[0,.81,.13,.022],[0,.77,.16,.008],.01)],[...[.735,.68,.625,.57,.515,.46].map(y=>button(W,[0,y,0],[0,0,1],.0072)),M(L(dk,[0,.6,0],[[.13,1.1,1],[.13,0,1],[.13,-1.45,1]],.003)),pocket(dk,[0,.655,0],[.52,0,1],.03,.031),pocket(sc,[0,.65,0],[.52,0,1],.029,.031,{out:.005})],.018),{skin:[M(K(shade(sc,1.1),[.012,.835,-.085,.021],[.076,.835,-.01,.022],.01),K(shade(sc,1.1),[.076,.835,-.01,.022],[.036,.778,.128,.02],.01))]}],
  jersey:()=>[tee(sc,.385,vee,[M(L(W,[0,.6,0],[[1,.6,.1],[1,0,.1],[1,-1.1,.1]],.011)),ring(W,.425,.007),M(L(W,[0,.72,0],[[.5,.95,1],[.3,.35,1],[.02,-.13,1]],.008))],.02)],
  hoodie:()=>[{skin:[cloth(sc,.03,.4),M(K(sc,[0,.86,-.14,.052],[.09,.845,-.06,.045],.03),K(sc,[.09,.845,-.06,.045],[.05,.785,.1,.03],.03))],cut:[below(.4),E('#fff',0,.87,.0,.074,.09,.085)],stick:[pocket(dk,[0,.49,0],[0,0,1],.086,.047,{out:-.001}),pocket(sc,[0,.493,0],[0,0,1],.082,.044,{out:.006}),ring(dk,.442,.005),ring(dk,.408,.005),M(L(W,[0,.72,0],[[.27,.4,1],[.3,.15,1],[.29,-.12,1]],.0055),D(W,[0,.72,0],[.29,-.14,1],.008,.011,.008,{out:.004}))]}],
  sweater:()=>[{skin:[cloth(sc,.028,.405),M(K(sc,[0,.85,-.075,.026],[.068,.848,-.005,.027],.015),K(sc,[.068,.848,-.005,.027],[0,.838,.07,.026],.015))],cut:[below(.405)],stick:[ring(dk,.445,.005),...[.7,.675,.59,.565].map((y,i)=>ring(i%2?W:dk,y,.0085)),ring(dk,.412,.005)]}],
  cardigan:()=>[tee('#fffdf8',.42),{skin:cloth(sc,.034,.375),cut:[below(.375),front(.042),E('#fff',0,.85,.01,.082,.075,.11)],stick:[M(L(dk,[0,.6,0],[[.38,.9,1],[.36,0,1],[.36,-1.35,1]],.0085),pocket(dk,[0,.47,0],[.85,0,1],.034,.034),pocket(sc,[0,.466,0],[.85,0,1],.033,.034,{out:.006})),...[.64,.57,.5,.43].map(y=>button(W,[0,y,0],[.36,0,1],.009))]}],
  flannel:()=>[tee('#fffdf8',.42),{skin:[cloth(sc,.034,.375),M(K(shade(sc,1.12),[.012,.845,-.1,.022],[.086,.843,-.02,.023],.01),K(shade(sc,1.12),[.086,.843,-.02,.023],[.085,.765,.125,.019],.01))],cut:[below(.375),front(.05),E('#fff',0,.86,.01,.075,.065,.1)],stick:[...[.72,.64,.56,.48,.41].flatMap((y,i)=>[ring(dk,y,.0062),ring(W,y-.022,.003)]),M(...[.5,1.1,2.6,-.0].slice(0,3).map(x=>L(dk,[0,.58,0],[[x,1.1,1],[x,0,1],[x,-1.35,1]],.005)))]}],
  jacket:()=>[tee('#fffdf8',.42),{skin:[cloth(sc,.036,.4),M(K(sc,[.012,.85,-.1,.024],[.088,.848,-.02,.025],.01),K(sc,[.088,.848,-.02,.025],[.088,.76,.128,.021],.01))],cut:[below(.4),front(.05),E('#fff',0,.865,.01,.078,.065,.1)],stick:[ring(W,.434,.0033),ring(dk,.407,.005),M(L(W,[0,.6,0],[[.42,.8,1],[.42,0,1],[.42,-1.2,1]],.003),pocket(dk,[0,.655,0],[.8,0,1],.034,.034),pocket(sc,[0,.652,0],[.8,0,1],.032,.032,{out:.005}),pocket(dk,[0,.682,0],[.8,0,1],.034,.011,{out:.009}),button(metal,[0,.678,0],[.8,0,1],.007)),...[.7,.62,.54,.46].map(y=>button(metal,[0,y,0],[.4,0,1],.009))]}],
  coat:()=>[tee(sc,.4,vee,[],.01),{skin:[cloth(CO,.034,.2,{flare:.012,fx:1.2}),M(K('#eef2f8',[.012,.848,-.1,.02],[.086,.846,-.02,.022],.01),K('#eef2f8',[.086,.846,-.02,.022],[.084,.745,.13,.024],.01),K('#eef2f8',[.084,.745,.13,.024],[.062,.6,.15,.012],.01))],cut:[below(.2),front(.052),E('#fff',0,.86,.01,.075,.065,.1)],stick:[ring('#cfd8e4',.214,.004),M(L('#cfd8e4',[0,.5,0],[[.42,.3,1],[.4,-.6,1],[.36,-1.6,1]],.0035),pocket('#c9d3e0',[0,.4,0],[.85,0,1],.046,.046),pocket(CO,[0,.395,0],[.85,0,1],.044,.045,{out:.006})),pocket('#c9d3e0',[0,.65,0],[.95,0,1],.03,.03),pocket(CO,[0,.646,0],[.95,0,1],.029,.03,{out:.005}),...[.55,.48,.41].map(y=>button('#b9c5d4',[0,y,0],[.41,0,1],.009))]}],
  overalls:()=>[tee(sc,.42,[round],[M(L(lo,[0,.68,0],[[.52,-.2,1],[.56,.2,1],[.66,.62,.8],[.8,.95,.35],[.82,1,0],[.8,.95,-.35],[.62,.6,-.8],[.45,.1,-1],[.3,-.5,-1],[.2,-1.2,-1]],.0175))]),{skin:cloth(lo,.028,.4),cut:[below(.4),box(0,.93,0,.5,.21,.5),box(0,.76,-.3,.5,.21,.36),M(box(.35,.76,0,.258,.21,.5))],stick:[ring(dl,.53,.005),pocket(dl,[0,.625,.09],[0,0,1],.042,.034),pocket(lo,[0,.622,.09],[0,0,1],.039,.032,{out:.005}),M(button(metal,[0,.69,.09],[.85,0,1],.013),button(metal,[0,.49,0],[1.6,0,1],.01))]}],
  dress:()=>[{skin:[K(sc,[0,.695,-.005,.127],[0,.55,-.005,wa+.012],.05,1.2),K(sc,[0,.55,-.005,wa+.01],[0,.24,0,.185],.03,1.15),M(K(sc,[.05,.757,-.01,.058],[sh,.738,-.01,.062],.04))],cut:[below(.235),round],stick:[ring(W,.55,.0095),ring(W,.262,.0065),M(...[.35,1,2.6].map(x=>L(dk,[0,.4,0],[[x,.55,1],[x,0,1],[x,-.62,1]],.0032)),D(W,[0,.77,0],[.3,.25,1],.043,.022,.012,{out:.004,rz:-.45}),D(W,[0,.55,0],[.13,0,1],.028,.018,.012,{out:.012,rz:.3})),D(shade(W,.92),[0,.55,0],[0,0,1],.011,.012,.012,{out:.016})]}]};
 const top=[];if(l.face.includes('ring'))top.push(['t',metal,0,1.054,.226,.012,.012,.012,0,0,0]);
 const pad=p=>{p=p.slice();while(p.length<11)p.push(0);return p};
 if(l.ears!='none')for(const k of[-1,1])top.push(['s',metal,k*.244,1.052,.012,.005,.005,.005,0,0,0],...charm[l.ears]({bone:'#fff6e6',cat:'#ffb14d',fish:'#5fb6ee',hoop:metal,paw:'#ff7fae'}[l.ears]).map(p=>{p=pad(p);p[2]=k*.25+p[2];p[3]+=1.022;p[4]+=.016;return p}));
 if(has('glasses'))for(const k of[-1,1])top.push(['t','#3a3036',k*.087,1.122,.213,.056,.053,.04,0,k*.36,0],['v','#3a3036',k*.19,1.13,.12,.005,.085,.005,Math.PI/2,0,k*.6]),k>0&&top.push(['v','#3a3036',0,1.127,.232,.005,.03,.005,0,0,Math.PI/2]);
 const g={tee:.012,scrubs:.016,polo:.012,jersey:.02,hoodie:.036,sweater:.03,dress:.012,coat:.036,jacket:.036,flannel:.034,cardigan:.034,shirt:.018,overalls:.032}[w]||.012,open=/coat|jacket|flannel|cardigan/.test(w),fz=.112+g;
 if(!/shirt|polo|overalls/.test(w)&&l.print!='none'&&!open){const cl=l.scrub=='white'?'#e0508a':W;top.push(...(l.print=='heart'?[['s','#ff5f8f',-.013,.008,0,.019,.021,.008,0,0,.5],['s','#ff5f8f',.013,.008,0,.019,.021,.008,0,0,-.5],['c','#ff5f8f',0,-.014,0,.026,.018,.008,Math.PI,0,0]]:charm[l.print](l.print=='cat'?'#ffb14d':cl)).map(p=>{p=pad(p);const k=1.8;if(l.print=='bone'){const q=p[2];p[2]=-p[3];p[3]=q;p[10]+=Math.PI/2}for(const i of[2,3,4,5,6])p[i]*=k;p[3]+=w=='dress'?.655:.625;p[4]+=fz;return p}))}
 if(has('steth')){const z=fz+.012,o=open?.085:.07;top.push(...HF.M(...HF.tube('#39424e',[[.07,.86,-.04,.011],[.088,.82,.05,.011],[o,.74,z-.004,.011],[.045,.64,z+.008,.011],[0,.605,z+.01,.011]],3)),...HF.tube('#39424e',[[0,.605,z+.01,.011],[.012,.54,z+.012,.011]],2),['s','#dfe6ec',.012,.515,z+.012,.026,.026,.013,0,0,0],['s','#aeb9c4',.012,.515,z+.024,.016,.016,.008,0,0,0])}
 if(has('badge'))top.push(...charm.paw('#ff7fae').map(p=>{p=pad(p);p[2]-=.093;p[3]+=.69;p[4]+=fz-.012;p[9]=-.45;return p}));
 const wear=piece(['wear',w,sc,lo,l.body],()=>fuse((make[w]||make.tee)().map(o=>HF.sculpt(o,.0145))));
 /* ---- trousers: the hips belong to the body, the legs swing under them ---- */
 const shorts=pants=='shorts',skirt=pants=='skirt',boot=l.shoe=='boot'&&!shorts,cuffY=shorts?-.12:boot?-.2:-.262,LR=pants=='cargo'?.092:pants=='slim'?.078:.086,LE=pants=='cargo'&&!boot?.08:pants=='slim'?.056:shorts?.088:boot?.058:.071;
 const hips=pants=='dress'?null:piece(['hips',lo,pants,l.body],()=>HF.sculpt(skirt?{skin:[K(lo,[0,.5,0,.098],[0,.25,0,.17],.02,1.18)],cut:[below(.245),above(.53)],stick:[ring(dl,.262,.005),...[0,1,2,3,4,5,6,7,8,9].map(i=>L(dl,[0,.36,0],[.3,0,-.35,-.62].map(y=>[Math.sin(i*.628+.3),y,Math.cos(i*.628+.3)]),.0034))]}:{skin:[K(lo,[0,.5,0,.094],[0,.45,0,.09],.03,1.36)],cut:[above(.53)]},.0165));
 const bare=pants=='dress'||skirt||shorts;
 const leg=piece(['leg',pants,lo,sk,l.shoe],()=>fuse([
  HF.sculpt({skin:[K(bare?sk:W,[0,.02,0,.052],[0,-.24,.002,.042],.03),K(W,[0,-.21,.002,.047],[0,-.27,.004,.047],.004)]},.0165),
  bare&&!shorts?null:HF.sculpt({skin:[K(lo,[0,0,0,LR],[0,cuffY-.03,.002,LE],.02)],cut:[below(cuffY)],stick:[ring(dl,cuffY+.012,.0048),...(pants=='jeans'?[ring(shade(lo,1.35),cuffY+.034,.0028)]:[]),...(pants=='cargo'||pants=='jeans'||pants=='scrub'?[-1,1].map(k=>L(dl,[0,-.1,0],[[k,.9,0],[k,0,0],[k,-1.7,0]],.003)):[]),...(pants=='cargo'?[-1,1].flatMap(k=>[pocket(dl,[0,-.11,0],[k,0,.12],.036,.036,{out:-.002}),pocket(lo,[0,-.113,0],[k,0,.12],.034,.034,{out:.002}),pocket(dl,[0,-.085,0],[k,0,.12],.036,.011,{out:.006})]):[])]},.0165),
  l.shoe=='boot'?HF.sculpt({skin:[K('#3f8a57',[0,-.1,.002,.083],[0,-.29,.006,.066],.02),E('#3f8a57',0,-.3,.045,.066,.047,.1,{k:.03})],cut:[above(-.165),below(-.355)],paint:[P('#24523a',0,-.35,.03,.2,.022,.3,{s:.004,pow:8})],stick:[ring('#2c6a42',-.172,.009)]},.0145):
  l.shoe=='clog'?HF.sculpt({skin:[E('#ff8fb0',0,-.3,.035,.068,.05,.102,{k:.01})],cut:[below(-.352),E('#fff',0,-.25,-.03,.05,.035,.06)],stick:[M(D('#e0608c',[0,-.31,.05],[.35,1,.3],.009,.009,.005),D('#e0608c',[0,-.31,.05],[.3,1,.9],.009,.009,.005))]},.0145):
  HF.sculpt({skin:[E('#ffffff',0,-.3,.035,.064,.05,.1,{k:.012}),E('#ffffff',0,-.265,-.012,.055,.035,.052,{k:.02})],cut:[below(-.354)],paint:[P('#b88af0',0,-.35,.03,.2,.018,.3,{s:.004,pow:8})],stick:[...[.55,.8,1.15].map(z=>L('#b88af0',[0,-.3,.02],[[-.42,1,z],[.42,1,z]],.0045)),M(L('#d9c4f7',[0,-.3,.0],[[1,.35,1.3],[1,.0,.6],[1,.35,-.1]],.004))]},.0145)]));
 /* ---- arms: a sleeve over the arm, open at the wrist; long sleeves roll up when there is a tattoo to show ---- */
 const arm=k=>{const t=l[k>0?'tatL':'tatR'],tat=t!='none'&&LOOK.tatL.o[t]?t:'',long=LONG.test(w)&&!tat,out=w=='coat'?CO:sc,od=w=='coat'?'#cfd8e4':dk,e=long?-.245:LONG.test(w)?-.105:-.092,r=(LONG.test(w)?.066:.063)+g*.25,re=long?.049+g*.25:LONG.test(w)?.066:.066,puff=w=='dress';
  return{tat,g:piece(['arm',k,sk,w,sc,!!tat,l.body],()=>fuse([HF.sculpt({skin:[K(sk,[0,-.03,0,.046],[0,-.262,.006,.037],.006),E(sk,0,-.305,.012,.036,.046,.03,{k:.02}),K(sk,[-k*.012,-.285,.03,.014],[-k*.02,-.315,.05,.011],.012)]},.0145),
   HF.sculpt({skin:puff?[E(out,0,-.03,0,.078,.07,.075,{k:.01})]:[K(out,[0,-.002,0,r],[0,e-.03,.004,re],.01)],cut:[below(e)],stick:[ring(od,e+.01,LONG.test(w)&&!long?.0095:.005),...(long&&/hoodie|sweater|cardigan/.test(w)?[ring(od,e+.036,.004)]:[]),...(w=='jersey'?[ring(W,e+.03,.008)]:[]),...(w=='sweater'?[ring(W,-.045,.008),ring(dk,-.02,.008)]:[]),...(w=='flannel'?[-.02,-.08,-.14,-.2].filter(y=>y>e+.01).flatMap(y=>[ring(dk,y,.0055),ring(W,y-.018,.003)]):[]),...(long&&/coat|shirt|jacket/.test(w)?[ring(od,e+.045,.0035),button(w=='jacket'?metal:'#b9c5d4',[0,e+.025,0],[k,0,.4],.007)]:[])]},.0145)]))}};
 /* ---- hats ---- */
 const hat=l.hat=='cap'?piece(['cap',sc],()=>fuse([HF.sculpt({skin:[E(dk,0,1.232,.24,.17,.024,.15,{rx:.2})],cut:[]},.012),HF.sculpt({skin:[E(sc,0,1.215,-.03,.268,.24,.262,{k:.01})],cut:[box(0,.725,0,1,.5,1)],stick:[ring(dk,1.238,.0065,0,-.03),D(dk,[0,1.25,-.03],[0,1,.02],.02,.02,.012),...[0,1,2,3,4,5].map(i=>L(dk,[0,1.27,-.03],[.15,.6,1.4,4].map(y=>[Math.sin(i*1.047+.52),y,Math.cos(i*1.047+.52)]),.0035)),...charmOn(W)]},.0165)])):l.hat=='beanie'?piece(['beanie',sc],()=>HF.sculpt({skin:[E(sc,0,1.215,-.035,.272,.25,.262,{k:.01}),E(W,0,1.485,-.045,.052,.05,.052,{k:.008})],cut:[box(0,.705,0,1,.52,1)],stick:[...[1.238,1.258,1.278].map(y=>ring(dk,y,.0125,0,-.035)),...Array.from({length:14},(_,i)=>L(dk,[0,1.29,-.035],[.25,.7,1.6].map(y=>[Math.sin(i*.449),y,Math.cos(i*.449)]),.003))]},.0165)):null;
 return{body:fuse([head,fur,wear,hips,HF.geom(top.length?top:[['d',sk,0,.7,0,.01,.01,.01,0,0,0]])]),hair:fuse([piece(['hair',l.body,l.cut,l.tex,l.hair,l.dyeAt,l.dye,has('cats'),has('bow'),l.hat!='none'],()=>HF.sculpt({...hair(l),cut:l.hat=='none'?[]:[box(0,1.757,0,1,.5,1)]},.017)),hat]),leg,arms:[arm(-1),arm(1)],sh}};
/* paw print on the front of the cap */
const charmOn=c=>{const f=[0,1.24,-.03];return[D(c,f,[0,.3,1],.026,.021,.009),...[-1.5,-.5,.5,1.5].map(k=>D(c,f,[k*.075,.46-Math.abs(k)*.045,1],.0085,.011,.009))]};
/* tattoos are drawn as line art, then wrapped round the forearm */
HF.tattoo=(k,dark)=>{const c=document.createElement('canvas');c.width=256;c.height=256;const x=c.getContext('2d');x.strokeStyle=x.fillStyle=dark?'rgba(12,10,20,.92)':'rgba(38,34,58,.9)';x.lineWidth=9;x.lineCap=x.lineJoin='round';
 const el=(a,b,r,s=r,t=0)=>{x.beginPath();x.ellipse(a,b,r,s,t,0,7);x.fill()},path=(d,f)=>{const p=new Path2D(d);f?x.fill(p):x.stroke(p)},paw=(a,b,s,t=0)=>{x.save();x.translate(a,b);x.rotate(t);el(0,10*s,17*s,14*s);for(const[i,j,r]of[[-20,-7,.3],[-8,-20,.1],[8,-20,-.1],[20,-7,-.3]])el(i*s,j*s,6.5*s,9*s,-r);x.restore()};
 ({paws(){paw(80,205,1.5,-.35);paw(165,135,1.5,.2);paw(90,60,1.5,-.2)},
 beat(){path('M8 140H70L88 100L112 190L134 118L146 140H160');paw(204,130,1.6);path('M238 140H250')},
 vet(){path('M52 40L128 226L204 40');path('M128 62V206');path('M128 74C168 84 168 108 128 116C92 124 92 146 128 154C158 160 158 180 132 186');el(128,54,10)},
 cat(){path('M70 226C50 160 84 130 100 118C72 100 74 66 80 30L108 54H142L170 30C178 66 176 100 152 118C188 146 196 190 178 226Z');path('M178 222C226 222 226 170 206 158');el(108,82,6,8);el(142,82,6,8);path('M118 98L125 104L132 98')},
 dog(){path('M84 70C60 60 46 90 50 132C60 146 76 140 82 118');path('M172 70C196 60 210 90 206 132C196 146 180 140 174 118');path('M84 70C104 50 152 50 172 70C182 110 178 150 160 178C146 198 110 198 96 178C78 150 74 110 84 70Z');el(106,112,8,10);el(150,112,8,10);el(128,146,14,10);path('M128 156V168M112 172C120 180 128 176 128 168C128 176 136 180 144 172')},
 horse(){x.lineWidth=26;path('M74 214C30 130 60 40 128 40C196 40 226 130 182 214');x.globalCompositeOperation='destination-out';for(const[a,b]of[[62,170],[56,120],[76,74],[128,42],[180,74],[200,120],[194,170]])el(a,b,5);x.globalCompositeOperation='source-over';paw(128,150,1.3)},
 snake(){x.lineWidth=17;path('M150 226C60 214 60 176 128 164C200 152 196 116 128 106C76 98 82 60 126 54');el(140,50,20,14,-.2);x.lineWidth=5;path('M160 46L184 38M160 46L182 52')},
 bones(){for(const[a,b,t]of[[128,72,-.4],[128,176,.35]]){x.save();x.translate(a,b);x.rotate(t);x.fillRect(-46,-9,92,18);for(const i of[-1,1])for(const j of[-1,1])el(i*50,j*11,15);x.restore()}},
 butter(){path('M128 84C96 20 26 40 40 96C46 124 92 130 124 124C82 132 64 170 88 196C110 214 126 170 128 140C130 170 146 214 168 196C192 170 174 132 132 124C164 130 210 124 216 96C230 40 160 20 128 84Z');path('M128 84V176M124 78L108 50M132 78L148 50');paw(82,90,.75);paw(174,90,.75)},
 gecko(){x.lineWidth=20;path('M128 74C150 110 108 140 128 170C146 200 180 196 178 166');el(128,56,22,26);x.lineWidth=8;path('M120 96L78 78M138 100L182 84M116 146L74 166M134 152L176 138');for(const[a,b]of[[74,76],[186,82],[70,168],[180,136]])el(a,b,9)}})[k]?.();
 const t=new T.CanvasTexture(c);t.anisotropy=4;return t};
}
