/* Animals sculpted as one skin.
   skin:  K(colour,[x,y,z,r],[x,y,z,r],melt,flat) limb that tapers;  E(colour,x,y,z,sx,sy,sz,{rx,ry,rz,k}) mass
   paint: P(colour,x,y,z,sx,sy,sz,{...,s}) colours the skin inside that space, s = edge softness
   stick: things pressed onto the skin along a direction: D(colour,from,dir,w,h,depth,{rz,out}); L(colour,from,dirs,r) a line */
{
const T=window.THREE,C=(c)=>new T.Color(c);
const K=(c,a,b,k=.05,fx=1)=>({t:'k',c:C(c),a,b,k,fx}),E=(c,x,y,z,sx,sy,sz,o={})=>({t:'e',c:C(c),x,y,z,sx,sy:sy??sx,sz:sz??sx,k:o.k??.05,o}),P=(...a)=>({...E(...a),s:a[7]?.s??.01,op:a[7]?.op??1});
const D=(c,f,d,w,h,z,o={})=>({t:'d',c,f,d,w,h,z,o}),L=(c,f,ds,r)=>({t:'l',c,f,ds,r});
const flip=a=>{const m={...a};for(const k of['a','b','f'])if(m[k])m[k]=[-m[k][0],...m[k].slice(1)];if(m.t=='e')m.x=-m.x;if(m.d)m.d=[-m.d[0],m.d[1],m.d[2]];if(m.ds)m.ds=m.ds.map(d=>[-d[0],d[1],d[2]]);if(m.o)m.o={...m.o,ry:-(m.o.ry||0),rz:-(m.o.rz||0)};return m};
const M=(...l)=>l.flat().flatMap(a=>[a,flip(a)]);
const ready=p=>{if(p.t=='k'){const[a,b]=[p.a,p.b],d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l=d[0]*d[0]/p.fx/p.fx+d[1]*d[1]+d[2]*d[2]||1e-6;const R=Math.max(a[3],b[3]);p.lo=[0,1,2].map(i=>Math.min(a[i],b[i])-R);p.hi=[0,1,2].map(i=>Math.max(a[i],b[i])+R);
  p.f=(x,y,z)=>{const X=(x-a[0])/p.fx,Y=y-a[1],Z=z-a[2],q=Math.max(0,Math.min(1,(X*d[0]/p.fx+Y*d[1]+Z*d[2])/l));return(Math.hypot(X-d[0]/p.fx*q,Y-d[1]*q,Z-d[2]*q)-a[3]-(b[3]-a[3])*q)*Math.min(1,p.fx)}}
 else{const m=new T.Matrix4().makeRotationFromEuler(new T.Euler(p.o.rx||0,p.o.ry||0,p.o.rz||0)).transpose().elements,R=Math.max(p.sx,p.sy,p.sz);p.lo=[p.x-R,p.y-R,p.z-R];p.hi=[p.x+R,p.y+R,p.z+R];const n=p.o.pow||2;
  p.f=(x,y,z)=>{x-=p.x;y-=p.y;z-=p.z;const u=(m[0]*x+m[4]*y+m[8]*z)/p.sx,v=(m[1]*x+m[5]*y+m[9]*z)/p.sy,w=(m[2]*x+m[6]*y+m[10]*z)/p.sz;if(n>2){const g=(Math.abs(u)**n+Math.abs(v)**n+Math.abs(w)**n)**(1/n);return(g-1)*Math.min(p.sx,p.sy,p.sz)}const q=Math.sqrt(u*u+v*v+w*w),g=Math.hypot(u/p.sx,v/p.sy,w/p.sz);return g<1e-6?-R:q*(q-1)/g}}
 return p};
const melt=(a,b,k)=>{const h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*k/4};
HF.sculpt=({skin,paint=[],stick=[],top=[],cut=[],hollow},CELL=.021)=>{
 skin=skin.flat(3).map(ready);cut=cut.flat(3).map(ready);paint=paint.flat(3).map(ready);const lo=[0,1,2].map(i=>Math.min(...skin.map(p=>p.lo[i]))-.09),n=lo.map((v,i)=>Math.ceil((Math.max(...skin.map(p=>p.hi[i]))+.09-v)/CELL)+1),X=n[0],XY=n[0]*n[1],N=XY*n[2],F=new Float32Array(N).fill(9);
 for(const p of skin){const g=p.k+.03,s=lo.map((v,i)=>Math.max(0,Math.floor((p.lo[i]-g-v)/CELL))),e=lo.map((v,i)=>Math.min(n[i]-1,Math.ceil((p.hi[i]+g-v)/CELL)));for(let c=s[2];c<=e[2];c++)for(let b=s[1];b<=e[1];b++)for(let a=s[0],i=a+b*X+c*XY;a<=e[0];a++,i++)F[i]=melt(F[i],p.f(lo[0]+a*CELL,lo[1]+b*CELL,lo[2]+c*CELL),p.k)}
 /* carve openings: necks, hems, open fronts */
 for(const p of cut){const s=lo.map((v,i)=>Math.max(0,Math.floor((p.lo[i]-.03-v)/CELL))),e=lo.map((v,i)=>Math.min(n[i]-1,Math.ceil((p.hi[i]+.03-v)/CELL)));for(let c=s[2];c<=e[2];c++)for(let b=s[1];b<=e[1];b++)for(let a=s[0],i=a+b*X+c*XY;a<=e[0];a++,i++){const v=-p.f(lo[0]+a*CELL,lo[1]+b*CELL,lo[2]+c*CELL);if(v>F[i])F[i]=v}}
 const val=(x,y,z)=>{const p=[x,y,z].map((v,i)=>Math.max(0,Math.min(n[i]-1.001,(v-lo[i])/CELL))),q=p.map(Math.floor),f=p.map((v,i)=>v-q[i]),b=q[0]+q[1]*X+q[2]*XY,l=i=>F[i]+(F[i+1]-F[i])*f[0],m=i=>l(i)+(l(i+X)-l(i))*f[1];return m(b)+(m(b+XY)-m(b))*f[2]};
 const slope=(x,y,z,h=CELL)=>{const g=[val(x+h,y,z)-val(x-h,y,z),val(x,y+h,z)-val(x,y-h,z),val(x,y,z+h)-val(x,y,z-h)],l=Math.hypot(...g)||1;return g.map(v=>v/l)};
 /* hollow cloth is found from the outside in; through an opening there is nothing to find */
 const inward=(f,d,t,end)=>{while(t>end&&val(...f.map((v,k)=>v+d[k]*t))>=0)t-=.004;if(t<=end)return null;for(let i=0;i<5;i++)t-=val(...f.map((v,k)=>v+d[k]*t))*.8;return f.map((v,k)=>v+d[k]*t)};
 const hit=(f,d)=>{const l=Math.hypot(...d);d=d.map(v=>v/l);if(hollow)return inward(f,d,.34,.06);let t=0;for(let i=0;i<200&&val(...f.map((v,k)=>v+d[k]*t))<0;i++)t+=.005;for(let i=0;i<5;i++)t-=val(...f.map((v,k)=>v+d[k]*t));return f.map((v,k)=>v+d[k]*t)};
 const id=new Int32Array(N).fill(-1),V=[],idx=[];
 for(let c=0;c<n[2]-1;c++)for(let b=0;b<n[1]-1;b++)for(let a=0,i=b*X+c*XY;a<n[0]-1;a++,i++){let s=0;const I=[i,i+1,i+X,i+X+1,i+XY,i+XY+1,i+XY+X,i+XY+X+1];for(let k=0;k<8;k++)if(F[I[k]]<0)s++;if(!s||s==8)continue;let x=0,y=0,z=0,m=0;for(let u=0;u<8;u++)for(const w of[1,2,4]){if(u&w)continue;const p=F[I[u]],q=F[I[u|w]];if(p<0==q<0)continue;const t=p/(p-q);x+=(u&1)+(w==1?t:0);y+=(u>>1&1)+(w==2?t:0);z+=(u>>2)+(w==4?t:0);m++}id[i]=V.length;V.push([lo[0]+(a+x/m)*CELL,lo[1]+(b+y/m)*CELL,lo[2]+(c+z/m)*CELL])}
 for(let c=1;c<n[2]-1;c++)for(let b=1;b<n[1]-1;b++)for(let a=1,i=1+b*X+c*XY;a<n[0]-1;a++,i++)for(const[w,u,v]of[[1,X,XY],[X,XY,1],[XY,1,X]]){const s=F[i]<0;if(s==F[i+w]<0)continue;const q=[id[i-u-v],id[i-v],id[i],id[i-u]];s?idx.push(q[0],q[1],q[2],q[0],q[2],q[3]):idx.push(q[0],q[2],q[1],q[0],q[3],q[2])}
 const pos=[],nor=[],col=[];
 for(const p of V){const g=slope(...p),d=val(...p);for(let i=0;i<3;i++)p[i]-=g[i]*d;pos.push(...p);nor.push(...g);let W=0,r=0,e=0,b=0;const S=skin.map(o=>o.f(...p));let m=9;for(const v of S)if(v<m)m=v;S.forEach((v,i)=>{const w=Math.exp((m-v)/.006);if(w<.02)return;const c=skin[i].c;W+=w;r+=c.r*w;e+=c.g*w;b+=c.b*w});r/=W;e/=W;b/=W;
  for(const o of paint){const w=Math.max(0,Math.min(1,.5-o.f(...p)/o.s/2))*o.op;if(w){r+=(o.c.r-r)*w;e+=(o.c.g-e)*w;b+=(o.c.b-b)*w}}
  /* soft shadow where parts meet, so the form reads */
  let q=0;for(const h of[.04,.09])q+=Math.max(0,1-val(...p.map((v,i)=>v+g[i]*h))/h)*.5;const k=1-.42*Math.min(1,q)+.05*g[1];col.push(r*k,e*k*(1-.03*q),b*k*(1-.02*q))}
 const extra=[...top.flat(3).length&&Array.isArray(top[0])?top:[]];const Z=new T.Vector3(0,0,1),eu=new T.Euler,qt=new T.Quaternion,q2=new T.Quaternion;
 const patch={position:[],normal:[],color:[]},pix=[];
 for(const o of stick.flat(3)){if(o.t=='d'){const p=hit(o.f,o.d);if(!p)continue;const g=slope(...p,.03),out=o.o.out||0;
   /* a pocket: a raised patch that follows the cloth under every part of it */
   if(o.o.wrap){const gv=new T.Vector3(...g),r=new T.Vector3(0,1,0).cross(gv).normalize(),u=gv.clone().cross(r),S=[-1,-.94,-.62,-.3,0,.3,.62,.94,1],n=S.length,at0=patch.position.length/3,cc=C(o.c);
    for(const b of S)for(const a of S){const e=Math.max(Math.abs(a),Math.abs(b))==1,k=1-.07*(a*a*b*b),X=a*k*o.w,Y=b*k*o.h,f=p.map((v,i)=>v+r.getComponent(i)*X+u.getComponent(i)*Y),q=inward(f,g,.06,-.1)||f,m=slope(...q,.02),h=e?-.003:out+o.z;patch.position.push(...q.map((v,i)=>v+m[i]*h));const nn=new T.Vector3(...m);if(e)nn.addScaledVector(r,a*.9).addScaledVector(u,b*.9).normalize();patch.normal.push(nn.x,nn.y,nn.z);patch.color.push(cc.r,cc.g,cc.b)}
    for(let j=0;j<n-1;j++)for(let i=0;i<n-1;i++){const c=at0+j*n+i;pix.push(c,c+1,c+n+1,c,c+n+1,c+n)}continue}qt.setFromUnitVectors(Z,new T.Vector3(...g));q2.setFromAxisAngle(Z,o.o.rz||0);eu.setFromQuaternion(qt.multiply(q2));extra.push([o.o.shape||'s',o.c,p[0]+g[0]*out,p[1]+g[1]*out,p[2]+g[2]*out,o.w,o.h,o.z,eu.x,eu.y,eu.z])}
  else{const l=o.ds.map(d=>hit(o.f,d));for(let i=0;i<l.length;i++){if(!l[i])continue;extra.push(['d',o.c,...l[i],o.r,o.r,o.r,0,0,0]);if(i&&l[i-1]){const a=l[i-1],b=l[i],d=[0,1,2].map(k=>b[k]-a[k]),h=Math.hypot(...d);qt.setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(...d.map(v=>v/h)));eu.setFromQuaternion(qt);extra.push(['v',o.c,...[0,1,2].map(k=>(a[k]+b[k])/2),o.r,h/2,o.r,eu.x,eu.y,eu.z])}}}}
 const t=HF.geom(extra),off=V.length,add=(k,a)=>{for(const v of t.attributes[k].array)a.push(v)};add('position',pos);add('normal',nor);add('color',col);for(const i of t.index.array)idx.push(i+off);{const o2=pos.length/3;for(const[k,a]of[['position',pos],['normal',nor],['color',col]])for(const v of patch[k])a.push(v);for(const i of pix)idx.push(i+o2)}
 const o=new T.BufferGeometry;for(const[k,a]of[['position',pos],['normal',nor],['color',col]])o.setAttribute(k,new T.Float32BufferAttribute(a,3));o.setIndex(idx);return o};
HF.kit={K,E,P,D,L,M};

}
