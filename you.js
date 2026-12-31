/* The player. Everything she can change lives in LOOK; HF.me(look) builds the body, arms and legs. */
const LOOK={
 body:{n:'Gender',o:{girl:'Girl',boy:'Boy',nb:'Neither'}},
 skin:{n:'Skin',c:{s1:'#ffe3cb',s2:'#ffd9ba',s3:'#f0bf95',s4:'#dba375',s5:'#bd8053',s6:'#96603c',s7:'#6f4329',s8:'#4c2d1d'}},
 eye:{n:'Eyes',c:{brown:'#8a5429',dark:'#4a2c1a',hazel:'#a07a35',green:'#4f8f4a',blue:'#3f86cf',gray:'#7d8c99',violet:'#8a5fd0'}},
 cut:{n:'Hair style',o:{long:'Long',mid:'Shoulder',short:'Short',pony:'Ponytail',pig:'Pigtails',bun:'Bun'}},
 tex:{n:'Hair type',o:{straight:'Straight',wavy:'Wavy',curly:'Curly'}},
 hair:{n:'Hair color',c:{brown:'#6a3f24',dark:'#3b2418',black:'#211c22',auburn:'#8a3b22',ginger:'#c9682c',blonde:'#e3b766',platinum:'#efe2c6',gray:'#a7a9b2'}},
 dyeAt:{n:'Hair dye',o:{none:'None',front:'Front pieces',tips:'Tips',streaks:'Streaks',under:'Underneath',all:'All over'}},
 dye:{n:'Dye color',c:{purple:'#a45ce0',lilac:'#cba6f5',pink:'#ff7fb4',red:'#dc3340',orange:'#ff8f3a',yellow:'#ffd84a',green:'#4fbf6a',teal:'#25b3ad',blue:'#3f86f0',white:'#fdfbff'}},
 ears:{n:'Ear piercings',o:{none:'None',paw:'Paw prints',bone:'Bones',cat:'Cats',fish:'Fish',shot:'Vet syringes',hoop:'Hoops'}},
 face:{n:'Face piercings',many:1,o:{nose:'Nose stud',ring:'Nose ring',brow:'Eyebrow',lip:'Lip'}},
 tatL:{n:'Left arm tattoo'},tatR:{n:'Right arm tattoo'},
 wear:{n:'Outfit',o:{coat:'White coat',scrubs:'Scrubs',tee:'T-shirt',hoodie:'Hoodie',sweater:'Sweater',overalls:'Overalls',dress:'Dress',jacket:'Jacket'}},
 scrub:{n:'Top color',c:{teal:'#27a79a',pink:'#f47faa',purple:'#8d69cf',blue:'#3f7fd0',green:'#4c9a5b',red:'#c23b46',black:'#33333b',peach:'#f5a57c',yellow:'#f4c64a',white:'#f7f5f2'}},
 low:{n:'Pants color',c:{denim:'#4a6c9c',navy:'#2f3a57',black:'#2e2d35',khaki:'#c2a577',brown:'#7a573c',pink:'#ef9fbd',gray:'#9a9ca8'}},
 print:{n:'Picture on the front',o:{none:'None',paw:'Paw',cat:'Cat',bone:'Bone',fish:'Fish',heart:'Heart'}},
 shoe:{n:'Shoes',o:{sneaker:'Sneakers',boot:'Farm boots',clog:'Clogs'}},
 add:{n:'Extras',many:1,o:{steth:'Stethoscope',glasses:'Glasses',badge:'Paw badge',cats:'Cat ears',bow:'Hair bow'}}};
LOOK.tatL.o=LOOK.tatR.o={none:'None',paws:'Paw prints',beat:'Paw heartbeat',vet:'Vet symbol',cat:'Cat',dog:'Dog',horse:'Horseshoe',snake:'Snake',bones:'Bones',butter:'Butterfly',gecko:'Gecko'};
/* brown hair with even purple on both sides at the front */
const LOOK0={body:'girl',skin:'s2',eye:'brown',cut:'long',tex:'straight',hair:'brown',dyeAt:'front',dye:'purple',ears:'paw',face:[],tatL:'none',tatR:'none',wear:'coat',scrub:'teal',low:'denim',print:'none',shoe:'sneaker',add:['steth','badge']};
{
const T=window.THREE,{K,E,P,D,L,M}=HF.kit;
const val=(l,k)=>LOOK[k].c[l[k]]||Object.values(LOOK[k].c)[0];
const shade=(c,k)=>'#'+new T.Color(c).multiplyScalar(k).getHexString();
/* one lock of hair from a to b: straight, wavy or curly */
const lock=(c,a,b,tex,k=.022,ph=0,fx=1)=>{if(tex=='straight')return[K(c,a,b,k,fx)];const n=tex=='wavy'?6:8,am=tex=='wavy'?.022:.03,o=[],at=i=>{const t=i/n,w=t*(tex=='wavy'?9:15)+ph,g=Math.min(1,t*3);return[a[0]+(b[0]-a[0])*t+Math.sin(w)*am*g,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t+Math.cos(w)*am*g,(a[3]+(b[3]-a[3])*t*(tex=='curly'?.55:.9))*(tex=='curly'?1.06:1)]};for(let i=0;i<n;i++)o.push(K(c,at(i),at(i+1),k,fx));return o};
function hair(l){
 const c=val(l,'hair'),d=val(l,'dye'),at=l.dyeAt,x=l.tex,all=at=='all',base=all?d:c,front=at=='front'?d:base,st=i=>at=='streaks'&&i%2?d:base,low=at=='under'?d:base,boy=l.body=='boy',cut=l.cut,s=[],p=[];
 /* cap: sits back on the skull so the hairline shows */
 s.push(E(base,0,1.17,-.045,.25,.232,.222,{k:.03}),E(base,0,1.06,-.12,.225,.2,.145,{k:.05}));
 if(x!='straight')for(let i=0;i<(x=='curly'?46:22);i++){const t=i*2.4,y=1-i/(x=='curly'?46:22)*1.25,q=Math.sqrt(1-y*y),z=Math.cos(t)*q;if(z>.45&&y<.55)continue;const r=x=='curly'?.052:.04;s.push(E(st(i),Math.sin(t)*q*.225,1.165+y*.21,-.045+z*.2,r,r,r,{k:.018}))}
 /* parted fringe sweeping both ways, the same on each side */
 const len={long:.7,mid:.9,short:boy?1.17:1.03,pony:.98,pig:1.0,bun:1.0}[cut];
 s.push(M(K(base,[.0,1.385,.02,.045],[.13,1.345,.075,.05],.03),K(base,[.13,1.345,.075,.05],[.235,1.2,.05,.036],.03),K(front,[.02,1.372,.085,.022],[.125,1.318,.158,.034],.014),K(front,[.125,1.318,.158,.034],[.213,1.2,.128,.031],.014)));
 if(cut=='short'&&boy)s.push(K(front,[-.12,1.35,.1,.05],[.13,1.36,.15,.055],.03),K(front,[-.15,1.31,.1,.045],[-.02,1.335,.185,.04],.03),K(front,[.03,1.33,.16,.045],[.16,1.31,.15,.035],.03));
 s.push(M(lock(front,[.213,1.2,.128,.031],[.214,len,.112,.015],len<1.1?x:'straight',.02)));
 if(len<1)s.push(M(lock(base,[.236,1.18,.06,.04],[.236,len+.03,.045,.02],x,.02,1),lock(front,[.226,1.17,.105,.024],[.23,len+.07,.09,.012],x,.012,2)));
 if(cut=='long'||cut=='mid'){const y=len-.02;for(let i=0;i<9;i++){const u=(i-4)/4,X=u*.205,z=-.2+Math.abs(u)**2*.17;s.push(lock(st(i),[X,1.1,z+.02,.062],[X*1.04,y+Math.abs(u)*.03+(i%2)*.025,z+.01,x=='curly'?.045:.02],x,.02,i*1.7))}
  /* the layer underneath */for(let i=0;i<5;i++){const u=(i-2)/2;s.push(lock(low,[u*.15,1.0,-.13+Math.abs(u)*.07,.06],[u*.17,y-.045,-.13+Math.abs(u)*.07,.022],x,.02,i))}}
 if(cut=='short')for(let i=0;i<7;i++){const u=(i-3)/3,X=u*.2,z=-.2+u*u*.15;s.push(lock(st(i),[X,1.12,z,.05],[X*.95,boy?1.0:.95,z+.03,.022],x=='curly'?'straight':x,.02,i))}
 if(cut=='pony'){for(let i=0;i<4;i++){const u=(i-1.5)/1.5;s.push(K(st(i),[u*.03,1.27,-.25,.045],[u*.07,1.2,-.37,.055],.03),lock(st(i),[u*.07,1.2,-.37,.055],[u*.055,.72+(i%2)*.04,-.33,.018],x,.02,i*2))}s.push(E(low,0,1.02,-.17,.14,.1,.1,{k:.04}))}
 if(cut=='pig')s.push(M([0,1,2].map(i=>[lock(st(i),[.235+i*.012,1.08,-.09-i*.03,.05],[.27+(i-1)*.035,.72+(i%2)*.03,-.03-i*.02,.018],x,.02,i*2)])));
 if(cut=='bun'){s.push(E(base,0,1.4,-.17,.105,.095,.1,{k:.02}));for(let i=0;i<9;i++){const a=i*.7,b=a+.8,r=.075;s.push(K(st(i),[Math.cos(a)*r,1.4+Math.sin(a)*r*.75,-.17+Math.sin(a)*.05,.036],[Math.cos(b)*r,1.4+Math.sin(b)*r*.75,-.17+Math.sin(b)*.05,.034],.012))}}
 if(at=='tips'){const y={long:.78,mid:.94,short:1.03,pony:.84,pig:.82,bun:1.05}[cut];p.push(P(d,0,y-.4,0,2,.4,2,{s:.04,pow:0}));if(cut=='bun')p.push(P(d,0,1.44,-.17,.14,.08,.14,{s:.02}))}
 const top=[],R=(co,X,y,z,r,rx=0,ry=0,rz=0,f=1)=>top.push(['t',co,X,y,z,r,r,r*f,rx,ry,rz]);
 if(cut=='pony')R('#ff8fb0',0,1.262,-.27,.052,.5,0,0,1.6);if(cut=='pig')for(const k of[-1,1])R('#ff8fb0',k*.24,1.06,-.1,.052,Math.PI/2,0,0,1.6);if(cut=='bun')R('#ff8fb0',0,1.335,-.15,.075,Math.PI/2+.3,0,0,1.4);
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
HF.me=l=>{
 l={...LOOK0,...l};const sk=val(l,'skin'),sc=val(l,'scrub'),boy=l.body=='boy',girl=l.body=='girl',w=l.wear,coat=w=='coat',jk=w=='jacket',open=coat||jk,own=/coat|scrubs/.test(w),lo=own?sc:val(l,'low'),leaf=/coat|jacket|hoodie|sweater/.test(w),H=[0,1.12,0],CO='#fbfcff',out=coat?CO:sc,inn=jk?'#f7f5f2':sc,sh=boy?.165:.145,has=k=>l.add.includes(k),metal='#ffd257';
 const head=[E(sk,0,1.145,0,.224,.212,.208,{k:.03}),E(sk,0,1.045,.03,boy?.178:.166,boy?.128:.122,.162,{k:.09}),K(sk,[0,.93,-.012,.062],[0,.8,-.015,.07],.03),E(sk,0,1.075,.212,.02,.017,.02,{k:.03}),M(E(sk,.226,1.09,-.002,.028,.046,.032,{k:.015}))];
 const wa=boy?.118:girl?.106:.112,puff=/hoodie|sweater/.test(w)?.01:0,torso=[K(out,[0,.7,-.005,.115+puff],[0,.52,-.005,wa+puff],.05,1.22),
  ...(w=='dress'?[K(out,[0,.52,-.005,wa],[0,.3,0,.158],.04,1.2)]:own?[K(out,[0,.52,-.005,boy?.118:.108],[0,.415,0,girl?.108:.102],.05,1.4)]:[K(w=='overalls'?lo:out,[0,.52,-.005,wa+puff],[0,.455,0,.108+puff],.03,1.3),K(lo,[0,.45,0,.1],[0,.415,0,girl?.108:.102],.02,1.4)]),
  ...(w=='hoodie'?[M(K(out,[0,.85,-.115,.06],[.095,.835,-.05,.048],.02),K(out,[.095,.835,-.05,.048],[.075,.8,.055,.03],.02))]:w=='sweater'?[M(K(out,[0,.838,-.075,.03],[.07,.835,-.01,.03],.012),K(out,[.07,.835,-.01,.03],[0,.825,.055,.03],.012))]:[]),M(K(out,[.05,.765,-.01,.062],[sh,.74,-.01,.068],.05)),...(coat?[M(K(CO,[.1,.42,.03,.08],[.12,.27,.035,.075],.04,1),K(CO,[.06,.42,-.06,.09],[.07,.27,-.055,.09],.04,1))]:[])];
 /* shorts: rounded hip sockets the legs swing inside, so there is no line across the front */
 if(w!='dress')torso.push(M(K(lo,[.066,.43,0,.088],[.077,.315,0,.086],.03)));
 const paint=[...(w=='sweater'?[]:[P(sk,0,.8,.1,.05,.05,.09,{s:.012})]),...(open?[P(inn,0,coat?.56:.6,.17,.062,coat?.22:.19,.12,{s:.007}),P(sk,0,.79,.11,.046,.05,.08,{s:.005}),...(coat?[P(sc,0,.3,.06,.075,.2,.16,{s:.008})]:[])]:w=='scrubs'?[P(shade(sc,.82),0,.725,.12,.068,.012,.07,{s:.006})]:[]),
  ...(w=='sweater'?[.66,.56].map(y=>P('#fffaf0',0,y,0,.6,.016,.6,{s:.006})):w=='hoodie'?[P(shade(sc,.86),0,.525,.15,.085,.045,.07,{s:.006})]:w=='dress'?[P('#fffaf0',0,.525,0,.5,.014,.5,{s:.006}),P('#fffaf0',0,.17,0,.6,.045,.6,{s:.006})]:w=='overalls'?[P(lo,0,.575,.15,.088,.095,.09,{s:.006}),M(P(lo,.078,.72,.05,.02,.15,.2,{s:.006,rz:.08}),P(lo,.07,.72,-.1,.02,.2,.12,{s:.006,rz:.1}))]:[]),M(P('#ff8f95',.13,1.06,.17,.036,.024,.06,{s:.03,op:.55}))];
 const ex=.46,ey=.0,v=(x,y)=>[x,y,1],eye=val(l,'eye'),hc=l.dyeAt=='all'?val(l,'dye'):val(l,'hair'),br=shade(hc,.72);
 const stick=[M(D('#fff',H,v(ex,ey),.039,.046,.012),D(eye,H,v(ex-.008,ey-.002),.0325,.042,.013,{out:.005}),D('#1c1112',H,v(ex-.008,ey+.005),.021,.029,.01,{out:.0125}),L('#2b1a18',H,[v(ex-.2,ey+.15),v(ex-.1,ey+.235),v(ex+.02,ey+.26),v(ex+.13,ey+.225),v(ex+.235,ey+.12)],girl?.0068:.0045),...(girl?[L('#2b1a18',H,[v(ex+.225,ey+.13),v(ex+.33,ey+.21)],.005),L('#2b1a18',H,[v(ex+.15,ey+.215),v(ex+.23,ey+.31)],.0045)]:[]),L(br,H,[v(ex-.17,ey+.455),v(ex-.06,ey+.485),v(ex+.08,ey+.48),v(ex+.2,ey+.415)],boy?.0115:.0078)),
  D('#fff',H,v(ex-.07,ey+.085),.011,.0125,.006,{out:.0195}),D('#fff',H,v(-ex-.045,ey+.085),.011,.0125,.006,{out:.0195}),M(D('#fff',H,v(ex+.05,ey-.09),.0055,.006,.004,{out:.02})),
  L('#b34a5c',H,[v(-.17,-.42),v(-.08,-.485),v(0,-.5),v(.08,-.485),v(.17,-.42)],.0062),
  /* face piercings */
  ...(l.face.includes('nose')?[D(metal,[0,1.075,.18],[.75,.05,1],.0062,.0062,.006,{out:.002})]:[]),...(l.face.includes('brow')?[D(metal,H,v(ex+.17,ey+.5),.006,.006,.006,{out:.004}),D(metal,H,v(ex+.15,ey+.37),.006,.006,.006,{out:.004})]:[]),...(l.face.includes('lip')?[D(metal,H,v(.075,-.57),.006,.006,.006,{out:.002})]:[]),
  ...(w=='overalls'?[M(D('#ffd257',[0,.65,0],[.5,.1,1],.013,.013,.006))]:w=='hoodie'?[M(L('#fffaf0',[0,.74,0],[[.26,.2,1],[.27,-.2,1],[.25,-.75,1]],.005))]:[]),
  ...(coat?[M(L('#d3dce6',[0,.6,0],[v(.36,.85),v(.42,.2),v(.4,-.6),v(.38,-1.2)],.0042))]:[])];
 const top=[];if(l.face.includes('ring'))top.push(['t',metal,0,1.054,.226,.012,.012,.012,0,0,0]);
 if(l.ears!='none')for(const k of[-1,1])top.push(['s',metal,k*.244,1.052,.012,.005,.005,.005,0,0,0],...charm[l.ears]({bone:'#fff6e6',cat:'#ffb14d',fish:'#5fb6ee',hoop:metal,paw:'#ff7fae'}[l.ears]).map(p=>{p=p.slice();while(p.length<11)p.push(0);p[2]=k*.25+p[2];p[3]+=1.022;p[4]+=.016;return p}));
 if(has('glasses'))for(const k of[-1,1])top.push(['t','#3a3036',k*.087,1.122,.213,.056,.053,.04,0,k*.36,0],['v','#3a3036',k*.19,1.13,.12,.005,.085,.005,Math.PI/2,0,k*.6]),k>0&&top.push(['v','#3a3036',0,1.127,.232,.005,.03,.005,0,0,Math.PI/2]);
 const Z=open?.012:puff;if(!open&&w!='overalls'&&l.print!='none'){const cl=l.scrub=='white'?'#e0508a':'#fffaf0';top.push(...(l.print=='heart'?[['s','#ff5f8f',-.013,.008,0,.019,.021,.008,0,0,.5],['s','#ff5f8f',.013,.008,0,.019,.021,.008,0,0,-.5],['c','#ff5f8f',0,-.014,0,.026,.018,.008,Math.PI,0,0]]:charm[l.print](l.print=='cat'?'#ffb14d':cl)).map(p=>{p=p.slice();const k=1.9;while(p.length<11)p.push(0);if(l.print=='bone'){const q=p[2];p[2]=-p[3];p[3]=q;p[10]+=Math.PI/2}for(const i of[2,3,4,5,6])p[i]*=k;p[3]+=w=='sweater'?.612:.635;p[4]+=.125+Z;return p}))}if(has('steth'))top.push(...HF.M(...HF.tube('#39424e',[[.075,.84,-.02,.011],[.092,.775,.085,.011],[.05,.66,.142+Z,.011]],3)),...HF.tube('#39424e',[[-.05,.66,.142+Z,.011],[0,.625,.15+Z,.011],[.05,.66,.142+Z,.011]],2),...HF.tube('#39424e',[[0,.625,.15+Z,.011],[.012,.56,.148+Z,.011]],2),['s','#dfe6ec',.012,.535,.148+Z,.026,.026,.013,0,0,0],['s','#aeb9c4',.012,.535,.158+Z,.016,.016,.008,0,0,0]);
 if(has('badge'))top.push(...charm.paw('#ff7fae').map(p=>{p=p.slice();p[2]-=.082;p[3]+=.665;p[4]+=.128+Z;while(p.length<11)p.push(0);p[9]=-.4;return p}));
 const bodyG=HF.sculpt({skin:[head,torso],paint,stick,top},.0145),hairG=HF.sculpt(hair(l),.017);
 const leg=HF.sculpt({skin:[...(w=='dress'?[K(sk,[0,.03,0,.056],[0,-.25,.004,.044],.03),K('#fffaf0',[0,-.2,.003,.05],[0,-.26,.004,.05],.006)]:[K(lo,[0,.0,0,.078],[0,-.24,.004,.062],.03)]),...(l.shoe=='boot'?[K('#3f8a57',[0,-.15,.002,.071],[0,-.28,.004,.064],.006),E('#3f8a57',0,-.295,.04,.066,.05,.1,{k:.02})]:l.shoe=='clog'?[E('#ff8fb0',0,-.295,.035,.068,.047,.1,{k:.008})]:[E('#ffffff',0,-.292,.035,.064,.05,.1,{k:.012})])],paint:[P({boot:'#2c5c3b',clog:'#e0608c'}[l.shoe]||'#b88af0',0,-.345,.03,.12,.024,.2,{s:.008})]},.02);
 /* sleeves roll up when there is a tattoo to show */
 const arm=k=>{const tat=l[k>0?'tatL':'tatR'],long=leaf&&(tat||'none')=='none',e=long?-.235:leaf?-.1:-.085;return{tat:tat!='none'&&LOOK.tatL.o[tat]?tat:'',g:HF.sculpt({skin:[K(out,[0,-.005,0,.066],[0,e,0,long?.05:.056],.01),K(sk,[0,-.06,0,.045],[0,-.262,.006,.037],.006),E(sk,0,-.305,.012,.036,.046,.03,{k:.02}),K(sk,[-k*.012,-.285,.03,.014],[-k*.02,-.315,.05,.011],.012)],paint:leaf&&!long?[P(coat?'#e3eaf2':shade(sc,.85),0,e-.03,0,.08,.02,.08,{s:.006})]:[],stick:[],top:[]},.0165)}};
 return{body:bodyG,hair:hairG,leg,arms:[arm(-1),arm(1)],sh}};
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
