/* The 3D side: farm, study room, walking, animals, hatching, and card pictures. app.js drives it through W. */
const W={ok:false,mode:'',near:null,onNear(){},inset:{r:0,b:0},joy:{x:0,y:0},carry:null};
{
const T=window.THREE,{SP,GD}=HF,V=(x,y,z)=>new T.Vector3(x,y,z),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const mat=T&&new T.MeshPhongMaterial({vertexColors:true,shininess:38,specular:'#3a3a3a'}),skinM=T&&new T.MeshPhongMaterial({vertexColors:true,shininess:10,specular:'#161616'}),glowM=T&&new T.MeshBasicMaterial({vertexColors:true});
const cache={},geomOf=(k,f)=>cache[k]??=HF.geom(f()),made=g=>cache['i-'+g.id]??=g.m?g.m():HF.geom(g.s());
const mesh=(g,m=mat,sh=true)=>{const o=new T.Mesh(g,m);o.castShadow=sh;o.receiveShadow=sh;return o};
/* animals take a moment to sculpt, so a full farm fills in one animal at a time instead of freezing */
const petGeo={},waitG={},none=T&&new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute([],3));let pump=0;
const petG=id=>{if(!petGeo[id]){petGeo[id]=HF.pet(id);for(const m of waitG[id]||[])m.geometry=petGeo[id];delete waitG[id]}return petGeo[id]};
const pumpG=()=>{pump=0;const id=Object.keys(waitG)[0];if(!id)return;petG(id);if(Object.keys(waitG).length)pump=setTimeout(pumpG,30)};
const petMesh=(id,now)=>{const m=mesh(now?petG(id):petGeo[id]||none,skinM);if(!now&&!petGeo[id]){(waitG[id]??=[]).push(m);pump||=setTimeout(pumpG,30)}return m};
let R,scene,cam,out,room,sun,hemi,sky,you,legs,arms,eggG,sparks,lampL,roomKey='',fallP,fallK='';
const P={x:0,z:-14,a:0,v:0,t:0},view={yaw:0,pitch:.42,look:V(0,1,0),pos:V(0,5,6)},keys={},pets=new Map,items=new Map,inside=new Map;
let state={pets:[],items:[],room:'cabin',furn:[]},hatching=null,eggState={k:0,on:true,warm:false,ready:false};
const RAD=25;

/* ---------- pictures for cards ---------- */
let tR,tS,tC;const pics={};
W.pic=(k,f,pet)=>{if(!W.ok)return'';if(pics[k])return pics[k];
 try{if(!tR){tR=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});tR.setSize(240,240);tS=new T.Scene;tS.add(new T.HemisphereLight('#fff','#c8d4b0',.8));const l=new T.DirectionalLight('#fff',.45);l.position.set(-2,4,4);tS.add(l);tC=new T.PerspectiveCamera(26,1,.1,80)}
 const g=pet?petG(pet):(x=>x.isBufferGeometry?x:HF.geom(x))(f()),o=mesh(g,pet?skinM:mat);g.computeBoundingSphere();const b=g.boundingSphere,d=b.radius/Math.sin(.227)*1.02;tC.position.copy(b.center).add(V(.42,.3,.86).normalize().multiplyScalar(d));tC.lookAt(b.center);tS.add(o);tR.render(tS,tC);tS.remove(o);if(!pet)g.dispose();return pics[k]=tR.domElement.toDataURL()}catch{return''}};
W.petPic=id=>W.pic('a-'+id,null,id);
const flat=g=>[...g.s(),...(g.glow?g.glow():[]),...(g.spin?g.spin().map(p=>{p=p.slice();for(let i=0;i<3;i++)p[2+i]+=g.at[i];return p}):[])];
W.itemPic=g=>W.pic('i-'+g.id,()=>g.pic?g.pic():g.m?HF.join([made(g),...(g.spin?[HF.geom(g.spin()).translate(...g.at)]:[])]):flat(g));
W.roomPic=r=>W.pic('r-'+r.id,()=>{const{B,Y}=HF;return[B(r.wall,0,1.5,-2,2.5,1.5,.05),B(r.wall,-2.5,1.5,0,.05,1.5,2),B(r.floor,0,-.05,0,2.55,.06,2.05),B(r.trim,0,1.75,-1.93,.95,.72,.03),B(r.sky,0,1.75,-1.9,.85,.62,.03),HF.S(r.hill,.2,1.2,-1.87,.6,.25,.02),B(r.low,0,.3,-1.93,2.5,.3,.03),B('#a8693c',0,.75,-.8,.9,.05,.4),B('#8a5430',0,.37,-.8,.75,.37,.3),Y('#d9573f',0,.03,.8,1.2,.02,.8),HF.S(r.lamp,.6,1.02,-.8,.2,.24,.2)]});

/* ---------- egg ---------- */
function eggTex(e){const c=document.createElement('canvas');c.width=512;c.height=256;const x=c.getContext('2d');x.fillStyle=e.c;x.fillRect(0,0,512,256);x.fillStyle=x.strokeStyle=e.m;x.lineWidth=15;
 if(e.k=='dot'||e.k=='star')for(let i=0;i<34;i++){const a=(i*197)%512,b=30+(i*83)%200,r=9+i%4*4;x.beginPath();if(e.k=='dot')x.ellipse(a,b,r*1.3,r,0,0,7);else for(let j=0;j<10;j++){const t=j*Math.PI/5-Math.PI/2,q=(j%2?.45:1)*r*1.3;x.lineTo(a+q*1.25*Math.cos(t),b+q*Math.sin(t))}x.fill()}
 else for(const y of[64,128,192]){x.beginPath();for(let i=0;i<=512;i+=4)x.lineTo(i,y+(e.k=='zig'?Math.abs(i%64-32)/32*26-13:Math.sin(i/512*Math.PI*16)*12));x.stroke()}
 return new T.CanvasTexture(c)}
const cut=u=>.08+(u%4==0?.1:u%4==2?-.1:0),prof=y=>Math.sqrt(Math.max(0,1-y*y))*(1-.17*y)*.76;
function half(top){const U=48,N=10,p=[],uv=[],ix=[];for(let v=0;v<=N;v++)for(let u=0;u<=U;u++){const c=cut(u),y=top?c+(1-c)*Math.sin(v/N*Math.PI/2):c-(1+c)*Math.sin(v/N*Math.PI/2),r=prof(y),a=u/U*2*Math.PI;p.push(Math.sin(a)*r,y+1,Math.cos(a)*r);uv.push(u/U,(y+1)/2)}
 for(let v=0;v<N;v++)for(let u=0;u<U;u++){const a=v*(U+1)+u,b=a+U+1;top?ix.push(a,a+1,b,b,a+1,b+1):ix.push(a,b,a+1,b,b+1,a+1)}
 const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();return g}
function makeEgg(){eggG=new T.Group;const nest=mesh(HF.geom(HF.nest()));eggG.add(nest);const e=new T.Group;e.scale.setScalar(.31);e.position.y=.1;eggG.add(e);
 const m=new T.MeshPhongMaterial({side:T.DoubleSide,shininess:55,specular:'#555'});const a=mesh(half(true),m),b=mesh(half(false),m);
 const cr=[];for(let u=0;u<48;u++)for(let k=0;k<7;k++){const f=k/7,y=cut(u)*(1-f)+cut(u+1)*f,q=(u+f)/48*2*Math.PI,r=prof(y)+.004;cr.push(HF.S('#2b1d12',Math.sin(q)*r,y+1,Math.cos(q)*r,.026,.026,.026))}
 /* order cracks from the front outward so they spread around the egg */
 cr.sort((p,q)=>q[4]-p[4]);const crack=new T.Mesh(HF.geom(cr),mat);crack.per=crack.geometry.index.count/cr.length;crack.n=cr.length;crack.geometry.setDrawRange(0,0);
 e.add(b,a,crack);Object.assign(eggG,{e,a,b,crack,m,k:-1});eggG.position.set(.85,.96,-1.15);room.add(eggG)}
W.setEgg=(k,o={})=>{if(!W.ok||hatching)return;Object.assign(eggState,{on:true,warm:false,ready:false},o);if(eggG.k!==k){eggG.k=k;eggG.m.map?.dispose();eggG.m.map=eggTex(EGGS[k]);eggG.m.needsUpdate=true}eggG.e.visible=eggState.on};
const wait=ms=>new Promise(r=>setTimeout(r,calm?ms/3:ms));
W.hatch=async(sp,k,step)=>{
 if(!W.ok){step(1);await wait(600);step(4);return}
 W.setEgg(k);hatching={s:0,t:0,rot:0};const c=eggG.crack,show=f=>c.geometry.setDrawRange(0,Math.floor(c.n*f)*c.per);
 await wait(1000);hatching.s=1;step(1);show(.18);await wait(1500);hatching.s=2;step(2);show(.5);await wait(1600);hatching.s=3;step(3);show(1);await wait(1500);
 hatching.s=4;hatching.t=0;show(0);const p=petMesh(sp,true);p.geometry.computeBoundingBox();const b=p.geometry.boundingBox;hatching.size=.72/Math.max(b.max.y,(b.max.x-b.min.x)*.8);p.position.y=.14;p.scale.setScalar(.01);eggG.add(p);hatching.pet=p;burst(SP[sp].r);step(4)};
W.hatchEnd=()=>{if(!hatching)return;if(hatching.pet)eggG.remove(hatching.pet);const{e,a,b}=eggG;for(const h of[a,b]){h.position.set(0,0,0);h.rotation.set(0,0,0);h.visible=true}e.rotation.set(0,0,0);eggG.crack.geometry.setDrawRange(0,0);hatching=null};
const bits=[];
function spark(c,x,y,z,v,g=5,s=.05,life=1.3){if(bits.length>140)return;const m=new T.Mesh(cache.bit??=new T.SphereGeometry(1,7,5),cache['m'+c]??=new T.MeshBasicMaterial({color:c}));m.position.set(x,y,z);m.scale.setScalar(s);scene.add(m);bits.push({m,v,g,life,s})}
function burst(r){const p=eggG.getWorldPosition(V());for(let i=0;i<30+r*16;i++){const a=i*2.4,u=.8+i%5*.35;spark(i%3?GLOW[r]:'#fff',p.x,p.y+.4,p.z,V(Math.cos(a)*u,1.6+i%4*.5,Math.sin(a)*u),4,.03+i%3*.012,1.6)}}
W.hearts=id=>{const o=(W.mode=='farm'?pets:inside).get(id);if(!o)return;o.happy=2;o.wait=2.5;for(let i=0;i<7;i++)spark(i%2?'#ff5f86':'#ffb0c4',o.m.position.x+(Math.random()-.5)*.7,1.1+Math.random()*.4,o.m.position.z+(Math.random()-.5)*.7,V((Math.random()-.5)*.5,1.1,(Math.random()-.5)*.5),0,.07,1.3)};

/* ---------- farm ---------- */
function skyDome(a,b){const g=new T.SphereGeometry(90,20,12),p=g.attributes.position,c=[],A=new T.Color(a),B=new T.Color(b),q=new T.Color;for(let i=0;i<p.count;i++){q.copy(B).lerp(A,Math.min(1,Math.max(0,p.getY(i)/50)));c.push(q.r,q.g,q.b)}g.setAttribute('color',new T.Float32BufferAttribute(c,3));return g}
function makeFarm(){
 const{S,C,Y,B}=HF;out=new T.Group;scene.add(out);
 sky=new T.Mesh(skyDome('#58bfe6','#d6f3ee'),new T.MeshBasicMaterial({vertexColors:true,side:T.BackSide,fog:false}));out.add(sky);
 const gr=mesh(new T.CircleGeometry(60,48),new T.MeshLambertMaterial({color:'#68ad43'}));gr.castShadow=false;gr.rotation.x=-Math.PI/2;out.add(gr);
 const f=[];let sd=7;const rn=()=>(sd=(sd*16807)%2147483647)/2147483647;
 for(let i=0;i<16;i++)f.push(Y(i%2?'#d9c69a':'#cfba8a',Math.sin(i*.55)*.9,.012,-15.9+i*1.2,.85,.012,.5));
 for(let i=0;i<9;i++){const a=rn()*6.3,q=5+rn()*18;f.push(Y('#77b94e',Math.cos(a)*q,.004+i*.0006,Math.sin(a)*q,2+rn()*2.5,.004,1.6+rn()*2))}
 for(let i=0;i<120;i++){const a=rn()*6.3,q=3+rn()*24,x=Math.cos(a)*q,z=Math.sin(a)*q;if(i%3)f.push(C('#5da83a',x,.1,z,.04,.12,.04,0,0,.25),C('#6fbb48',x+.07,.08,z,.035,.1,.035,0,0,-.3));else f.push(Y('#4f9a30',x,.09,z,.012,.09,.012),S(['#fff','#ffd84a','#ff9ec4'][i%9/3|0],x,.2,z,.06,.035,.06))}
 const ground=mesh(HF.geom(f));ground.castShadow=false;out.add(ground);
 const t=[],wood={};for(let i=0;i<44;i++){const a=i/44*6.283+rn()*.08,q=RAD+2.2+rn()*4.5,x=Math.cos(a)*q,z=Math.sin(a)*q,s=.9+rn()*.7;(wood[i%3?i%2?'oak':'oak2':'pine']??=[]).push([x,z,s*(i%3?3.3:3.6),a*5])}
 for(let i=0;i<34;i++){const a=i/34*6.283;t.push(B('#efc48a',Math.cos(a)*RAD,.45,Math.sin(a)*RAD,.09,.45,.09),B('#d9a566',Math.cos(a+.092)*RAD*.996,.58,Math.sin(a+.092)*RAD*.996,.05,.06,RAD*.093,0,-a-.092),B('#d9a566',Math.cos(a+.092)*RAD*.996,.28,Math.sin(a+.092)*RAD*.996,.05,.06,RAD*.093,0,-a-.092))}
 for(let i=0;i<12;i++){const a=i/12*6.283+.2;t.push(S(i%2?'#8ccf7a':'#a5d8a4',Math.cos(a)*56,-3,Math.sin(a)*56,17,9+i%3*3,12,0,-a))}
 out.add(mesh(HF.geom(t),skinM));
 for(const k in wood){const g=HF.wood[k](),n=wood[k].length,m=new T.InstancedMesh(g,skinM,n),o=new T.Object3D;wood[k].forEach(([x,z,s,a],i)=>{o.position.set(x,0,z);o.rotation.y=a;o.scale.setScalar(s);o.updateMatrix();m.setMatrixAt(i,o.matrix)});m.castShadow=m.receiveShadow=true;m.frustumCulled=false;out.add(m)}
 const h=mesh(HF.house(),skinM);h.position.set(0,0,-20.5);h.scale.setScalar(1.15);out.add(h);
 const cl=[];for(let i=0;i<8;i++){const a=i*.8,x=Math.cos(a)*48,z=Math.sin(a)*48,y=19+i%3*4;cl.push(S('#fff',x,y,z,5,1.8,3),S('#fff',x+3,y+1,z,3,1.8,2.4),S('#fff',x-3,y+.4,z,3,1.5,2.2))}
 const c=new T.Mesh(HF.geom(cl),new T.MeshBasicMaterial({vertexColors:true,fog:false,transparent:true,opacity:.92}));c.name='clouds';out.add(c);out.clouds=c}
const toXZ=i=>[(i.x-50)/47*18,(i.y-75)/23*14];
W.toXY=(x,z)=>({x:+(x/18*47+50).toFixed(1),y:+(z/14*23+75).toFixed(1)});
W.ahead=()=>W.toXY(P.x+Math.sin(P.a)*2.4,P.z+Math.cos(P.a)*2.4);
const mk=(id,x,z)=>({id,m:petMesh(state.pets.find(p=>p.id==id).sp),a:Math.random()*6.3,wait:Math.random()*4,tx:x,tz:z,t:Math.random()*9});
let nth=Math.floor(Math.random()*60);
function syncOut(){
 const want=new Set(state.pets.map(p=>p.id));
 for(const[k,o]of pets)if(!want.has(k)){out.remove(o.m);pets.delete(k)}
 for(const p of state.pets){if(pets.has(p.id))continue;nth++;const x=(nth*.618034%1-.5)*30,z=(nth*.754878%1)*26-11,o=mk(p.id,x,z);o.m.position.set(x,0,z);o.sp=p.sp;pets.set(p.id,o);out.add(o.m)}
 const wi=new Set(state.items.map(i=>i.id));
 for(const[k,o]of items)if(!wi.has(k)){out.remove(o.g);items.delete(k)}
 for(const i of state.items){let o=items.get(i.id);if(!o){const g=GD[i.k],G=new T.Group;G.add(mesh(made(g),skinM));if(g.spin){const s=mesh(geomOf('s-'+i.k,g.spin),skinM);s.position.set(...g.at);G.add(s);G.spin=s;G.up=g.spinY}o={g:G,d:g};items.set(i.id,o);out.add(G)}
  const[x,z]=toXZ(i);o.g.position.set(x,0,z)}}

/* ---------- study room ---------- */
const BLOCK={shelf:[-4.2,-4.2,1.1],fire:[-5.7,-.6,1.1],fish:[-5.4,-2.9,.95],music:[5.3,-1.6,.75],sofa:[5.1,3.3,1.3],bean:[3.7,1.2,.85],plant:[-2.3,-3.9,.5],lamp:[2.35,-3.9,.35]};
function syncRoom(){
 const key=state.room+state.furn.join();if(key==roomKey)return;roomKey=key;
 if(room.set){room.remove(room.set);room.set.traverse(o=>o.own&&o.geometry.dispose())}
 const g=room.set=new T.Group,r=HF.ROOMS.find(x=>x.id==state.room)||HF.ROOMS[0],{B,H,S,Y,M}=HF;room.add(g);room.r=r;
 const wall=(w,x,z,ry)=>{const m=mesh(new T.PlaneGeometry(w,4.6),new T.MeshLambertMaterial({color:r.wall}));m.castShadow=false;m.position.set(x,2.3,z);m.rotation.y=ry;m.own=1;g.add(m)};
 wall(12,0,-5,0);wall(10,-6,0,Math.PI/2);wall(10,6,0,-Math.PI/2);
 const own=new Set(state.furn);
 const parts=[B(r.floor,0,-.06,0,6,.06,5),...Array.from({length:11},(_,k)=>B(r.plank,0,.001,-4.6+k*.92,6,.002,.025)),
  B(r.low,0,.45,-4.97,6,.45,.04),B(r.trim,0,.93,-4.94,6,.05,.07),B(r.sky,0,2.55,-4.96,2.15,1.2,.03),H(r.hill,-1.1,1.36,-4.93,1.0,.6,.02),H(r.hill,.8,1.36,-4.92,1.3,.42,.02),
  B(r.trim,0,1.32,-4.86,2.35,.07,.16),B(r.trim,0,3.78,-4.9,2.3,.08,.08),B(r.trim,0,2.55,-4.9,.05,1.2,.05),B(r.trim,0,2.6,-4.9,2.15,.04,.05),...M(B(r.trim,2.2,2.55,-4.9,.08,1.25,.08)),
  B('#c06a4a',0,.02,4.45,.9,.02,.4),B('#ffe3b8',0,.03,4.45,.75,.02,.28),...HF.desk(),
  ...r.x().filter(p=>!(own.has('shelf')&&p[2]<-3&&p[4]>-4.8))];
 const glow=[S(r.lamp,1.3,1.45,-1.65,.17,.15,.17)];parts.push(Y('#6d4425',1.3,1.15,-1.65,.03,.2,.03),Y('#6d4425',1.3,.99,-1.65,.13,.02,.13));
 for(const f of HF.F)if(own.has(f.id)){parts.push(...f.s());if(f.glow)glow.push(...f.glow())}
 const a=mesh(HF.geom(parts));a.own=1;g.add(a);const b=mesh(HF.geom(glow),glowM,false);b.own=1;g.add(b);room.glow=b;
 room.blocks=[[0,-1.4,1.45],[0,-2.7,.6],...Object.keys(BLOCK).filter(k=>own.has(k)).map(k=>BLOCK[k])];
 if(fallK!=r.fall){fallK=r.fall;if(fallP)room.remove(fallP);fallP=null;if(r.fall){const n=r.fall=='rain'?130:90,p=[];for(let i=0;i<n;i++)p.push(Math.random()*4.2-2.1,1.4+Math.random()*2.3,-4.88);const q=new T.BufferGeometry;q.setAttribute('position',new T.Float32BufferAttribute(p,3));fallP=new T.Points(q,new T.PointsMaterial({color:r.fall=='rain'?'#dcecf7':r.fall=='stars'?'#fff3c4':'#fff',size:r.fall=='rain'?.045:.06}));room.add(fallP)}}}
/* animals that live in the house wander the study room and nap on the pet beds */
const NAPS=[[-3.6,1.6],[-2.5,3],[3,3.2]],HS=.75;
const clear=(x,z)=>Math.abs(x)<5&&z>-3.9&&z<4&&room.blocks.every(b=>Math.hypot(x-b[0],z-b[1])>b[2]+.45);
const spot=()=>{for(let i=0;i<30;i++){const x=Math.random()*9.6-4.8,z=Math.random()*7.6-3.7;if(clear(x,z))return[x,z]}return[2.5,2.5]};
function syncInside(){
 const l=state.house||[],want=new Set(l.map(p=>p.id));
 for(const[k,o]of inside)if(!want.has(k)){room.remove(o.m);inside.delete(k)}
 for(const p of l){if(inside.has(p.id))continue;const[x,z]=spot(),o={id:p.id,m:petMesh(p.sp),wait:Math.random()*4,tx:x,tz:z,t:Math.random()*9};o.m.position.set(x,0,z);o.m.rotation.y=Math.random()*6.3;o.m.scale.setScalar(HS);inside.set(p.id,o);room.add(o.m)}}
function stepInside(dt){
 const seat=W.mode!='room';
 for(const[,o]of inside){const m=o.m;o.t+=dt;
  if(o.happy>0){o.happy-=dt;m.rotation.y=turn(m.rotation.y,Math.atan2(P.x-m.position.x,P.z-m.position.z),dt*8);m.position.y=calm?0:Math.abs(Math.sin(o.t*9))*.2;continue}
  const dx=o.tx-m.position.x,dz=o.tz-m.position.z,d=Math.hypot(dx,dz);
  if(o.wait>0||d<.15){
   if(d<.15&&o.wait<=0&&o.nap&&!o.rest){o.rest=1;o.wait=14}
   else if(d<.15&&o.wait<=0){const nap=state.furn.includes('bed')&&Math.random()<.35?NAPS.find(n=>![...inside.values()].some(q=>q!=o&&Math.hypot(q.tx-n[0],q.tz-n[1])<.6)):null;[o.tx,o.tz]=nap||spot();o.wait=nap?.01:1+Math.random()*6;o.nap=!!nap}
   o.wait-=dt;const bed=o.rest&&d<.15?.14:0;m.position.y+=(bed-m.position.y)*Math.min(1,dt*8);m.rotation.z*=.8;m.scale.y=HS*(calm?1:1+Math.sin(o.t*(bed?1.5:2.6))*.018);
   if(!seat&&!bed&&Math.hypot(P.x-m.position.x,P.z-m.position.z)<2)m.rotation.y=turn(m.rotation.y,Math.atan2(P.x-m.position.x,P.z-m.position.z),dt*3)}
  else{o.rest=0;const v=.8*dt;m.position.x+=dx/d*v;m.position.z+=dz/d*v;m.rotation.y=turn(m.rotation.y,Math.atan2(dx,dz),dt*5);if(!calm){m.position.y=Math.abs(Math.sin(o.t*7))*.07;m.rotation.z=Math.sin(o.t*7)*.04}
   for(const b of room.blocks){const ex=m.position.x-b[0],ez=m.position.z-b[1],e=Math.hypot(ex,ez)||.01,r=b[2]+.35;if(e<r&&!NAPS.some(n=>n[0]==o.tx&&n[1]==o.tz&&Math.hypot(n[0]-b[0],n[1]-b[1])<r)){/* slide round the furniture */const s=ex*dz-ez*dx>0?1:-1;m.position.x=b[0]+ex/e*r+ez/e*v*s;m.position.z=b[1]+ez/e*r-ex/e*v*s;o.stuck=(o.stuck||0)+dt;if(o.stuck>3){o.stuck=0;[o.tx,o.tz]=spot()}}}}
  m.position.x=Math.max(-5.2,Math.min(5.2,m.position.x));m.position.z=Math.max(-4.1,Math.min(4.2,m.position.z))}}
/* put the chosen look on her */
let worn='',longWear=false;
/* coats, dresses and skirts open up with each step, and fold over her lap when she sits */
const flow={walk:{value:0},sit:{value:0}},flowM=T&&skinM.clone();if(T)flowM.onBeforeCompile=s=>{Object.assign(s.uniforms,{uWalk:flow.walk,uSit:flow.sit});s.vertexShader='uniform float uWalk,uSit;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nfloat drop=max(0.,.47-position.y);transformed.z*=1.+uWalk*drop*1.3;float lap=uSit*smoothstep(0.,.05,position.z);transformed.y+=lap*drop;transformed.z+=lap*drop*.6;')};
W.dress=l=>{l=fixLook(l);const k=JSON.stringify(l);if(!you||k==worn)return;worn=k;const b=you.children[0],g=HF.me(l);
 for(const p of[b,you])for(const m of[...p.children])if(m!=b){p.remove(m);m.traverse(o=>{o.geometry?.dispose();if(o.tat){o.material.map.dispose();o.material.dispose()}})}
 const me=x=>{const m=mesh(x);m.material=skinM;return m};
 const bm=me(g.body);longWear=g.long;if(g.long)bm.material=flowM;b.add(bm,me(g.hair));legs=[-.078,.078].map((x,i)=>{const m=me(i?g.leg.clone():g.leg);m.position.set(x,.36,0);you.add(m);return m});
 arms=g.arms.map((a,i)=>{const m=me(a.g),s=i?1:-1;m.position.set(s*(g.sh+.026),.725,-.005);m.rotation.z=s*g.lean;b.add(m);
  if(a.tat){const q=new T.Mesh(HF.inked(a.g,s*.55),new T.MeshLambertMaterial({map:HF.tattoo(a.tat),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}));q.tat=1;m.add(q)}return m})};
W.sync=s=>{state=s;if(!W.ok)return;W.dress(s.me);syncOut();syncRoom();syncInside()};

/* ---------- moving about ---------- */
const place=(x,z,a)=>{P.x=x;P.z=z;P.a=a;view.snap=true};
W.go=m=>{if(W.mode==m)return;const was=W.mode;W.mode=m;if(!W.ok)return;
 if(m=='farm'){if(was!='farm'){place(0,-7.5,0);view.yaw=Math.PI;view.pitch=.3}}
 if(m=='me'){place(0,1.9,.25);view.pitch=.1}
 if(m=='room'){place(was=='study'?1.9:0,was=='study'?.2:3.2,was=='study'?0:Math.PI);view.yaw=0;view.pitch=.5}
 view.snap=true;W.near=null;W.onNear(null);theme()};
function blockPlayer(){
 const hit=(x,z,r)=>{const dx=P.x-x,dz=P.z-z,d=Math.hypot(dx,dz)||.01;if(d<r){P.x=x+dx/d*r;P.z=z+dz/d*r}};
 if(W.mode=='room'){for(const b of room.blocks)hit(b[0],b[1],b[2]+.2);P.x=Math.max(-5.5,Math.min(5.5,P.x));P.z=Math.max(-4.4,Math.min(4.6,P.z))}
 else{hit(0,-20.5,3.35);for(const[k,o]of items)if(k!=W.carry&&o.d.rad)hit(o.g.position.x,o.g.position.z,o.d.rad+.3);const d=Math.hypot(P.x,P.z);if(d>RAD-.8){P.x*=(RAD-.8)/d;P.z*=(RAD-.8)/d}}}
function findNear(){
 let b=null,bd=9;const t=(x,z,r,o)=>{const d=Math.hypot(P.x-x,P.z-z);if(d<r&&d<bd){bd=d;b=o}};
 if(W.mode=='farm'){if(W.carry)b={k:'drop'};else{t(0,-16.6,1.5,{k:'in'});for(const[id,o]of pets)t(o.m.position.x,o.m.position.z,1.7,{k:'pet',id});if(!b)for(const[id,o]of items)t(o.g.position.x,o.g.position.z,(o.d.rad||.3)+1.1,{k:'item',id})}}
 else if(W.mode=='room'){t(0,-1.4,2.3,{k:'desk'});t(0,4.5,1.1,{k:'out'});if(!b||b.k=='desk'){const w=b;b=null;bd=9;for(const[id,o]of inside)t(o.m.position.x,o.m.position.z,1.1,{k:'pet',id});b=b||w}}
 const s=b&&b.k+b.id;if(s!=(W.near&&W.near.k+W.near.id)){W.near=b;W.onNear(b)}}
const turn=(a,b,f)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*f;
function step(dt,t){
 const walk=W.mode=='farm'||W.mode=='room';
 if(walk&&!W.busy){
  let x=W.joy.x+(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0),y=W.joy.y+(keys.s||keys.arrowdown?1:0)-(keys.w||keys.arrowup?1:0);const l=Math.hypot(x,y);
  if(l>.12){const s=Math.min(1,l),q=view.yaw,dx=(x*Math.cos(q)+y*Math.sin(q))/l,dz=(-x*Math.sin(q)+y*Math.cos(q))/l;P.a=turn(P.a,Math.atan2(dx,dz),Math.min(1,dt*12));const v=(W.mode=='farm'?5.6:3.6)*s;P.x+=dx*v*dt;P.z+=dz*v*dt;P.v=s;P.t+=dt*11*s;if(!drag.on)view.yaw=turn(view.yaw,P.a+Math.PI,Math.min(1,dt*(Math.abs(y)>Math.abs(x)*.6&&y<0?.9:.25)*(W.mode=='farm'?1:0)))}else P.v=0;
  blockPlayer();findNear();
  if(W.carry){const o=items.get(W.carry);if(o){const q=1.3+o.d.rad;o.g.position.set(P.x+Math.sin(P.a)*q,.35,P.z+Math.cos(P.a)*q)}}
 }else P.v=0;
 const seat=W.mode=='study';
 you.visible=!hatching;
 if(seat){you.position.set(-.25,.2,-2.5);you.rotation.y=.12;flow.sit.value=1;flow.walk.value=0;legs.forEach(l=>l.rotation.x=-1.5);arms.forEach((a,k)=>{a.rotation.x=-1.15+(calm?0:Math.sin(t*(k?7:3))*.05);});you.children[0].rotation.x=.08+Math.sin(t*1.4)*.02}
 else{const s=Math.sin(P.t)*P.v;you.position.set(P.x,Math.abs(s)*.06,P.z);you.rotation.y=P.a;const st=s*(longWear?.5:.8);flow.sit.value=0;flow.walk.value=Math.abs(s);legs[0].rotation.x=st;legs[1].rotation.x=-st;arms[0].rotation.x=W.carry?-1.5:-s*.7;arms[1].rotation.x=W.carry?-1.5:s*.7;you.children[0].rotation.x=0}
 if(W.mode=='farm'){
  for(const[,o]of pets){const m=o.m;o.t+=dt;
   if(o.happy>0){o.happy-=dt;m.rotation.y=turn(m.rotation.y,Math.atan2(P.x-m.position.x,P.z-m.position.z),dt*8);m.position.y=calm?0:Math.abs(Math.sin(o.t*9))*.28;continue}
   const dx=o.tx-m.position.x,dz=o.tz-m.position.z,d=Math.hypot(dx,dz);
   if(o.wait>0||d<.3){if(d<.3&&o.wait<=0){o.wait=1+Math.random()*5;const a=Math.random()*6.3,q=2+Math.random()*7;let x=m.position.x+Math.cos(a)*q,z=m.position.z+Math.sin(a)*q;const h=Math.hypot(x,z);if(h>21){x*=.7;z*=.7}if(z<-14)z=-8;o.tx=x;o.tz=z}o.wait-=dt;m.position.y*=.8;m.scale.y=calm?1:1+Math.sin(o.t*2.6)*.015;
    if(Math.hypot(P.x-m.position.x,P.z-m.position.z)<2.4)m.rotation.y=turn(m.rotation.y,Math.atan2(P.x-m.position.x,P.z-m.position.z),dt*3)}
   else{const v=1.15*dt;m.position.x+=dx/d*v;m.position.z+=dz/d*v;m.rotation.y=turn(m.rotation.y,Math.atan2(dx,dz),dt*5);if(!calm){m.position.y=Math.abs(Math.sin(o.t*7))*.11;m.rotation.z=Math.sin(o.t*7)*.045}
    for(const[,i]of items){const r=i.d.rad;if(!r)continue;const ex=m.position.x-i.g.position.x,ez=m.position.z-i.g.position.z,e=Math.hypot(ex,ez)||.01;if(e<r+.45){m.position.x=i.g.position.x+ex/e*(r+.45);m.position.z=i.g.position.z+ez/e*(r+.45);o.stuck=(o.stuck||0)+dt;if(o.stuck>1.2){o.stuck=0;o.tx=m.position.x+ex/e*3;o.tz=m.position.z+ez/e*3}}}}}
  for(const[,o]of items)if(o.g.spin&&!calm)o.g.spin.rotation[o.g.up?'y':'z']+=dt*(o.g.up?1:.7);
  out.clouds.rotation.y+=dt*.006;sun.position.set(P.x-9,17,P.z+8);sun.target.position.set(P.x,0,P.z)}
 else{sun.position.set(-4,9,7);sun.target.position.set(0,0,-1);
  lampL.intensity=lampL.base*(state.furn.includes('fire')&&!calm?1+Math.sin(t*9)*.05+Math.sin(t*23)*.03:1);
  if(fallP&&!calm&&fallK!='stars'){const p=fallP.geometry.attributes.position,v=(fallK=='rain'?3.6:.45)*dt;for(let i=0;i<p.count;i++){let y=p.getY(i)-v;if(y<1.42)y+=2.28;p.setY(i,y);if(fallK=='snow')p.setX(i,p.getX(i)+Math.sin(t+i)*dt*.08)}p.needsUpdate=true}
  if(fallP&&fallK=='stars')fallP.material.size=.05+Math.sin(t*1.5)*.012;
  stepInside(dt);
  const e=eggG.e;
  if(hatching){hatching.t+=dt;const h=hatching,s=h.s;if(s<4)e.rotation.z=Math.sin(h.t*[5,16,22,42][s])*[.02,.1,.14,.09][s];
   else{const k=Math.min(1,h.t/1.1);e.rotation.z=0;eggG.a.position.set(k*1.6,k*3.2-k*k*3.4,-k);eggG.a.rotation.z=-k*2.4;eggG.b.position.y=-k*1.4;eggG.a.visible=k<1;eggG.b.visible=k<1;const q=Math.min(1,h.t/.7),sp=q<1?1-Math.pow(1-q,3)+Math.sin(q*Math.PI)*.22:1;h.pet.scale.setScalar(Math.max(.01,h.size*sp));h.pet.position.y=.14+(calm?0:Math.abs(Math.sin(h.t*4.5))*.12*Math.max(0,1-h.t/4));h.pet.rotation.y=calm?.2:Math.sin(h.t*.8)*.5}}
  else{const c=t%(eggState.ready?1.6:7);e.rotation.z=!calm&&(eggState.ready||eggState.warm)&&c<.8?Math.sin(c*24)*.09*(1-c/.8):0}}
 for(let i=bits.length;i--;){const b=bits[i];b.life-=dt;b.v.y-=b.g*dt;b.m.position.addScaledVector(b.v,dt);b.m.scale.setScalar(b.s*Math.min(1,b.life*2.5));if(b.life<=0){scene.remove(b.m);bits.splice(i,1)}}
 camera(dt)}
const tp=V(0,0,0),tl=V(0,0,0);
W.focus='body';
function camera(dt){
 const w=innerWidth,h=innerHeight,fw=w-W.inset.r,fh=h-W.inset.b,far=Math.min(1.9,Math.max(1,1.12/(fw/fh)));
 if(hatching){const e=eggG.position;tp.set(e.x,e.y+.75,e.z+2.15*Math.min(1.35,far));tl.set(e.x,e.y+.36,e.z)}
 else if(W.mode=='study'){tl.set(.05,1.3,-1.8);tp.set(.05,1.3+1.3*far,-1.8+5.0*far)}
 else if(W.mode=='me'){const[y,d]={head:[1.1,1.6],body:[.78,2.6],arm:[.74,1.35]}[W.focus],q=d*Math.max(1,Math.min(1.7,.8/(fw/fh)));tl.set(P.x,y,P.z);tp.set(P.x,y+.12*q,P.z+q)}
 else{const f=W.mode=='farm',d=(f?7.4:7.6)*Math.min(1.35,far);if(!f)view.yaw=Math.max(-.9,Math.min(.9,view.yaw));tl.set(f?P.x:P.x*.75,1.1,f?P.z:P.z*.6-.4);tp.set(tl.x+Math.sin(view.yaw)*Math.cos(view.pitch)*d,tl.y+Math.sin(view.pitch)*d,tl.z+Math.cos(view.yaw)*Math.cos(view.pitch)*d)}
 /* keep the camera out of the study house */
 if(W.mode=='farm'){const dx=tp.x,dz=tp.z+20.5,q=Math.hypot(dx,dz)||.01,ph=Math.hypot(P.x,P.z+20.5);if(ph<11.5&&(q<6||q<ph)){const o=Math.atan2(P.x,P.z+20.5);view.yaw=turn(view.yaw,Math.abs(Math.sin((view.yaw-o)/2))>.98?o+2.6:o,Math.min(1,dt*4))}if(q<5.2&&tp.y<7){tp.x=dx/q*5.2;tp.z=dz/q*5.2-20.5;tp.y=Math.max(tp.y,4.2)}}
 const k=view.snap?1:1-Math.exp(-dt*(W.mode=='study'?3:7));view.snap=false;view.pos.lerp(tp,k);view.look.lerp(tl,k);cam.position.copy(view.pos);cam.lookAt(view.look);
 if(cam.aspect!=w/h){cam.aspect=w/h}cam.setViewOffset(w,h,W.inset.r/2,W.inset.b/2,w,h);
 cam.fov=2*Math.atan(Math.tan(.38)*(h/Math.max(1,fh)))*57.3;cam.fov=Math.min(85,cam.fov);cam.updateProjectionMatrix()}
const dark=()=>{const t=document.documentElement.dataset.theme;return t?t=='dark':matchMedia('(prefers-color-scheme:dark)').matches};
function theme(){
 if(!W.ok)return;const d=dark(),f=W.mode=='farm';out.visible=f;room.visible=!f;
 if(f){const a=d?'#121c48':'#4fb9e4',b=d?'#6a5f9e':'#d9f4ec';sky.geometry.dispose();sky.geometry=skyDome(a,b);scene.background=new T.Color(b);scene.fog=new T.Fog(d?'#4a4a86':'#d0efe4',34,85);hemi.color.set(d?'#8f9be0':'#ffffff');hemi.groundColor.set(d?'#2a3a4a':'#a5c48a');hemi.intensity=d?.62:.72;sun.color.set(d?'#c9d2ff':'#fff1d0');sun.intensity=d?.38:.62;lampL.intensity=0;out.clouds.material.color.set(d?'#7476b8':'#fff');
  lampL.position.set(0,2.2,-15.5);lampL.intensity=d?1:0;lampL.distance=11;lampL.color.set('#ffc980')}
 else{const r=room.r||HF.ROOMS[0],n=d||r.id=='star'||r.id=='rain';scene.fog=null;scene.background=new T.Color(d?'#1a1626':r.id=='star'?'#1f2352':'#f3dcb8');if(r.id=='rain'&&!d)scene.background.set('#2f4a42');if(r.id=='green'&&!d)scene.background.set('#dff2e2');hemi.color.set(d?'#b9b4e0':'#fff');hemi.groundColor.set('#b08a68');hemi.intensity=n?.6:.72;sun.color.set('#ffe9cc');sun.intensity=n?.22:.42;lampL.position.set(1.2,2.5,-.4);if(state.furn.includes('fire'))lampL.position.set(-1.6,2.3,-.2);lampL.distance=14;lampL.color.set('#ffb866');lampL.base=lampL.intensity=(n?.75:.32)+(state.furn.includes('lamp')?.12:0)}}
W.theme=()=>{theme()};

/* ---------- input ---------- */
const drag={on:false};
function input(c){
 c.addEventListener('pointerdown',e=>{drag.on=true;drag.id=e.pointerId;drag.x=e.clientX;drag.y=e.clientY;c.setPointerCapture(e.pointerId)});
 c.addEventListener('pointermove',e=>{if(!drag.on||e.pointerId!=drag.id)return;if(W.mode=='me'){P.a+=(e.clientX-drag.x)*.01;drag.x=e.clientX;return}view.yaw-=(e.clientX-drag.x)*.006;view.pitch=Math.max(.12,Math.min(1.2,view.pitch+(e.clientY-drag.y)*.004));drag.x=e.clientX;drag.y=e.clientY});
 for(const k of['pointerup','pointercancel'])c.addEventListener(k,()=>drag.on=false);
 const typing=e=>/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)||document.querySelector('dialog[open]');
 addEventListener('keydown',e=>{if(typing(e))return;const k=e.key.toLowerCase();keys[k]=true;if(k.startsWith('arrow')&&(W.mode=='farm'||W.mode=='room'))e.preventDefault();if(k=='e'&&!e.repeat)W.act?.()});
 addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);addEventListener('blur',()=>{for(const k in keys)keys[k]=false})}
W.init=c=>{
 if(!T)return;try{R=new T.WebGLRenderer({canvas:c,antialias:true})}catch{return}
 R.setPixelRatio(Math.min(devicePixelRatio,1.75));R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;
 scene=new T.Scene;cam=new T.PerspectiveCamera(44,1,.1,200);hemi=new T.HemisphereLight;sun=new T.DirectionalLight;sun.castShadow=true;sun.shadow.mapSize.set(1536,1536);Object.assign(sun.shadow.camera,{left:-17,right:17,top:17,bottom:-17,near:1,far:50});sun.shadow.bias=-.0006;sun.shadow.normalBias=.03;lampL=new T.PointLight('#ffb866',.5,14);lampL.base=.5;scene.add(hemi,sun,sun.target,lampL);
 makeFarm();room=new T.Group;scene.add(room);makeEgg();
 you=new T.Group;you.add(new T.Group);W.dress(state.me);scene.add(you);
 W.ok=true;input(c);syncOut();syncRoom();syncInside();
 const size=()=>R.setSize(innerWidth,innerHeight,false);size();addEventListener('resize',size);
 let last=0,skip=0;const loop=n=>{requestAnimationFrame(loop);if(document.hidden||W.still||W.mode=='book')return void(last=n);
  /* seated study only needs a gentle frame rate, which saves battery */
  if(W.mode=='study'&&!hatching&&n-last<45)return;const dt=Math.min(.05,(n-last)/1000);last=n;step(dt,n/1000);R.render(scene,cam)};requestAnimationFrame(loop)};
W.debug=()=>({P,view,pets,inside,items,blocks:room?.blocks,calls:R?.info.render.calls,tris:R?.info.render.triangles});
W.warp=(x,z)=>{P.x=x;P.z=z};
}
