// kalabalık ordu: gerçek asker modelleri, hareketleri dokuya işlenmiş, örneklemeli çizim + hafif savaş yapay zekâsı
import * as T from 'three';import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';import {V,yer,clamp} from './dunya.js';import {Unit,adim} from '../../otag/src/unit.js';import LOD from '../../otag/src/lod.json';
const TW=1024,MAX=260,rnd=(a,b)=>a+Math.random()*(b-a),m4=new T.Matrix4(),q0=new T.Quaternion(),v0=V(),v1=V();
const dizi=s=>{const b=atob(s),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return new Uint16Array(a.buffer)};
let P=null;// pişmiş veriler
// ---------- hareketleri dokuya işle
class Tepsi{constructor(u){this.u=u;this.m=u.mesh;this.b=this.m.skeleton.bones;this.inv=this.m.skeleton.boneInverses;this.n=this.b.length;this.d=[];this.f=0;this.C={}}
 yaz(){const u=this.u;u.o.position.set(0,0,0);u.o.rotation.set(0,0,0);u.o.updateMatrixWorld(true);for(let i=0;i<this.n;i++){m4.multiplyMatrices(this.b[i].matrixWorld,this.inv[i]).multiply(this.m.bindMatrix);const e=m4.elements;this.d.push(e[0],e[4],e[8],e[12],e[1],e[5],e[9],e[13],e[2],e[6],e[10],e[14])}this.f++}
 klip(ad,n,sn,fn,tek){this.C[ad]={f:this.f,n,sn,tek:tek?1:0};for(let i=0;i<n;i++){fn(tek?i/(n-1):i/n,i);this.yaz()}}
 doku(){const h=Math.ceil(this.d.length/4/TW),a=new Float32Array(TW*h*4);a.set(this.d);const t=new T.DataTexture(a,TW,h,T.RGBAFormat,T.FloatType);t.minFilter=t.magFilter=T.NearestFilter;t.needsUpdate=true;this.d=null;return t}}
function pisir(E,A){const R={},A0=E.A.anim.animations;
 const kur=(kind,an)=>{const u=new Unit(E,kind,0,0,{an,yaw:0});u.mx.stopAllAction();u.egy=0;return u};
 const at=kur('kirat',1),T2=at.m.getObjectByName('Torso2'),ta=new Tepsi(at),atK=(n,t)=>{const c=at.cl.find(c=>c.name===n);at.mx.stopAllAction();at.mx.clipAction(c).reset().play();at.mx.setTime(t*c.duration*.9999);at.o.updateMatrixWorld(true);return clamp(T2.getWorldPosition(v0).y-1.294,-.25,.25)},AN={gallop:[18,.6],walk:[22,1.1],idle:[30,3]};
 for(const n in AN)ta.klip(n,AN[n][0],AN[n][1],t=>atK(n,t));
 for(const kind of['alp','asker']){const u=kur(kind),tp=new Tepsi(u),mx=u.mx,cl=n=>A0.find(c=>c.name===n),poz=(n,t)=>{const c=cl(n);mx.stopAllAction();u.m.rotation.set(0,0,0);u.m.position.set(0,0,0);mx.clipAction(c).reset().play();mx.setTime(t*c.duration*.9999)},el=(y,...a)=>v1.set(...a).clone().add(V(0,y,0)),B=n=>u.bone(n);
  // eli istenen yöne çevir: silahın boyu 'yon' boyunca dursun
  const elYon=(ad,yon,arka)=>{const b=B(ad);b.updateWorldMatrix(true,false);const y=yon.clone().normalize(),z=arka.clone().addScaledVector(y,-arka.dot(y)).normalize(),x=y.clone().cross(z),q=q0.setFromRotationMatrix(m4.makeBasis(x,y,z)).multiply(new T.Quaternion().setFromEuler(new T.Euler(1.57,0,0)).invert()).clone();const pq=b.parent.getWorldQuaternion(new T.Quaternion()).invert();b.quaternion.copy(pq.multiply(q))};
  const sag=(y,h,dir,k=1)=>{A.uzuv(B('upperarm_r'),B('lowerarm_r'),B('hand_r'),el(y,...h),V(-.6,-1,-.4),k);elYon('hand_r',V(...dir),V(0,0,1).add(V(0,.01,0)))},yayKol=(y,t)=>{const c=t<.18?0:t<.5?A.sm(.18,.5,t):t<.72?1:t<.76?1-(t-.72)/.04:0,b=t>.76?1-(t-.76)/.24:1;A.uzuv(B('upperarm_l'),B('lowerarm_l'),B('hand_l'),el(y,.1,1.47-.32*(1-Math.min(1,t/.2)*b),.64),V(.6,-.7,0),1);elYon('hand_l',V(.08,1,.04),V(0,0,1));A.uzuv(B('upperarm_r'),B('lowerarm_r'),B('hand_r'),el(y,-.02-.09*c,1.4+.12*c-.25*(1-b),.5-.52*c),V(-1,.05,-.5),1);const hd=B('Head')||B('head');if(hd){const pq=hd.parent.getWorldQuaternion(new T.Quaternion()),w=new T.Quaternion().setFromAxisAngle(V(0,1,0),.75);hd.quaternion.premultiply(pq.clone().invert().multiply(w).multiply(pq))}};
  for(const[ad,n,sn,k,t0]of[['idle',30,3],['sidle',24,1.6],['call',30,1.9],['talk',30,3]])tp.klip(ad,n,cl(ad).duration,t=>poz(ad,t));
  const lo=(v,t)=>{const[w]=adim(v),a=mx.clipAction(cl('walk')),b=mx.clipAction(cl('run'));mx.stopAllAction();u.m.rotation.set(v*.011,0,0);u.m.position.set(0,0,0);for(const[c,k,q]of[[a,1-w,0],[b,w,.94]]){c.reset().play();c.setEffectiveWeight(k);c.time=(t+q)%1*c.getClip().duration*.9999}mx.update(0)};
  tp.klip('lo1',24,1,t=>lo(1.5,t));tp.klip('lo2',22,1,t=>lo(3,t));tp.klip('lo3',20,1,t=>lo(4.8,t));
  tp.klip('mar',24,1,t=>{lo(1.4,t);sag(0,[-.34,1.12+.015*Math.sin(t*12.57),.2],[.02,1,.05])});tp.klip('dur',24,3,t=>{poz('idle',t);sag(0,[-.36,1.12,.2],[.02,1,.04])});
  for(const[ad,n,sn]of[['atk0',18,.75],['atk1',20,.95],['atk2',20,.9],['hit',12,.5],['block',14,.7],['throw',20,.9]])tp.klip(ad,n,sn,t=>poz(ad,t),1);
  tp.klip('die',26,cl('die').duration,t=>poz('die',t),1);
  tp.klip('sap',18,.8,t=>{poz('sidle',.2);const k=t<.35?-.5*A.sm(0,.35,t):t<.55?-.5+1.5*(t-.35)/.2:1-A.sm(.6,1,t);sag(0,[-.3,1.22,.12+.42*k],[.12,-.12,1])},1);
  tp.klip('cek',28,1.5,t=>{poz('idle',.1);u.m.rotation.y=-.95;u.m.updateMatrixWorld(true);yayKol(0,t)},1);
  // binici pozları
  const bin=(n,t)=>{const b=atK(n,t);poz('ride',t);u.m.position.set(0,A.SEAT+b,.17);u.o.position.set(0,0,0);u.o.updateMatrixWorld(true);A.otur(u);A.uzuv(B('upperarm_l'),B('lowerarm_l'),B('hand_l'),V(.1,1.83+b,.47),V(.55,-1,-.35),1);return b};
  for(const[a,n]of[['rg','gallop'],['rw','walk'],['ri','idle']])tp.klip(a,AN[n][0],AN[n][1],t=>{const b=bin(n,t);sag(b,[-.4,1.82,.22],[-.06,1,.12])});
  tp.klip('rm',18,.6,t=>{const b=bin('gallop',t);sag(b,[-.33,1.62,.34],[.1,-.1,1])});
  tp.klip('ra',20,.7,t=>{const b=bin('idle',.1),k=A.sm(0,.35,t),j=A.sm(.35,.62,t),e=A.sm(.75,1,t),y=2.25*k-1.0*j+.6*e*0;const h=[-.42-.12*j,1.8+.62*k*(1-j)-.15*j,.1+.5*j*(1-e)];sag(b,h,[-.15-.5*j,1-1.25*j+e,.1-.7*k*(1-j)+1.1*j])},1);
  tp.klip('rc',28,1.4,t=>{const b=bin('idle',.1);const q=B('spine_02'),pq=q.parent.getWorldQuaternion(new T.Quaternion()),w=new T.Quaternion().setFromAxisAngle(V(0,1,0),-.6);q.quaternion.premultiply(pq.clone().invert().multiply(w).multiply(pq));u.m.updateMatrixWorld(true);yayKol(.6+b,t)},1);
  // silah kemikleri için dönüşümler
  mx.stopAllAction();u.m.position.set(0,0,0);u.m.rotation.set(0,0,0);const bi=tp.m.bindMatrix.clone().invert(),ters=ad=>{const i=tp.b.findIndex(b=>b.name===ad);return{i,m:m4.multiplyMatrices(tp.inv[i],tp.m.bindMatrix).clone().invert()}};
  R[kind]={t:tp,ters,bi,kafa:tp.b.findIndex(b=>/^head$/i.test(b.name)),kY:0};{const i=R[kind].kafa,q=new T.Box3(),p=tp.m.geometry.attributes.position,si=tp.m.geometry.attributes.skinIndex,sw=tp.m.geometry.attributes.skinWeight;for(let j=0;j<p.count;j++){let w=0;for(let k=0;k<4;k++)if(si.getComponent(j,k)===i)w+=sw.getComponent(j,k);if(w>.6)q.expandByPoint(v0.fromBufferAttribute(p,j).applyMatrix4(tp.m.bindMatrix))}R[kind].kB=q;}
  u.kill()}
 R.kirat={t:ta};at.kill();for(const k in R)R[k].tex=R[k].t.doku();return R}
// ---------- silahlar: köşe renkli tek geometri
const GR={demir:'#9aa0a4',altin:'#c99a3a',tahta:'#6d4a2c',koyu:'#33241a',al:'#9c1f26',mor:'#5a2160',krem:'#d9cbb0',mavi:'#24506a',tuy:'#a51f2a'};
function silah(R,kind){const L=[],ek=(g,c,b,m,s=1)=>{g=g.index?g.toNonIndexed():g;for(const a in g.attributes)if(a!=='position'&&a!=='normal')g.deleteAttribute(a);if(m)g.applyMatrix4(m);g.applyMatrix4(b.m);const n=g.attributes.position.count,C=new Float32Array(n*3),I=new Float32Array(n),k=new T.Color(GR[c]||c);for(let i=0;i<n;i++){C.set([k.r*s,k.g*s,k.b*s],i*3);I[i]=b.i}g.setAttribute('color',new T.BufferAttribute(C,3));g.setAttribute('bT',new T.BufferAttribute(I,1));L.push(g)};
 const yer=(x,y,z,rx=0,ry=0,rz=0,s=1)=>new T.Matrix4().compose(V(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),V(s,s,s)),ele=yer(0,.09,.02,1.57),kola=yer(0,.16,-.06,-1.57),x=(a,b)=>a.clone().multiply(b),hr=R.ters('hand_r'),hl=R.ters('hand_l'),kl=R.ters('lowerarm_l'),sp=R.ters('spine_03');
 return{L,
 kilic(){ek(new T.BoxGeometry(.045,.8,.014),'demir',hr,x(ele,yer(.01,.5,0)));ek(new T.BoxGeometry(.18,.03,.04),'altin',hr,x(ele,yer(0,.08,0)));ek(new T.CylinderGeometry(.017,.017,.16,5),'koyu',hr,ele);return this},
 mizrak(b=2.5){ek(new T.CylinderGeometry(.016,.02,b,5),'tahta',hr,x(ele,yer(0,b*.12,0)));ek(new T.ConeGeometry(.045,.3,4),'demir',hr,x(ele,yer(0,b*.62+.15,0)));return this},
 flama(c){const g=new T.PlaneGeometry(.5,.24,3,1);ek(g,c,hr,x(ele,yer(.26,1.36,0)));ek(g.clone().rotateY(Math.PI),c,hr,x(ele,yer(.26,1.36,0)));return this},
 topKalkan(c='al'){const g=(r,h0,h1,r2)=>new T.LatheGeometry([new T.Vector2(r2,h1),new T.Vector2(r,h0)],14);ek(g(.33,.0,.05,.24),'altin',kl,kola);ek(g(.24,.05,.09,.1),c,kl,kola);ek(g(.1,.09,.12,0.001),'altin',kl,kola);ek(new T.CircleGeometry(.33,14).rotateX(Math.PI/2),'koyu',kl,kola);return this},
 boyKalkan(c='al',b='altin'){const s=(r,y0,kk,cc)=>{const pt=[],n=16;for(let i=0;i<n;i++){const a=i/n*6.283,X=Math.sin(a)*.33*r,Y=Math.cos(a);pt.push([X*(Y<0?1+Y*.45:1),(Y>0?Y*.36:Y*.66)*r])}const p=[],z=X=>y0-X*X*1.1;for(let i=0;i<n;i++){const a=pt[i],q=pt[(i+1)%n];p.push(0,z(0)+.02*kk,-.06,a[0],z(a[0]),a[1]-.06,q[0],z(q[0]),q[1]-.06)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.computeVertexNormals();if(g.attributes.normal.getY(0)<0){for(let i=0;i<p.length;i+=9)for(let k=0;k<3;k++){const t=p[i+3+k];p[i+3+k]=p[i+6+k];p[i+6+k]=t}g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.computeVertexNormals()}ek(g,cc,kl,kola)};s(1,.06,1,b);s(.88,.075,1,c);s(.3,.09,2,b);const bk=new T.CircleGeometry(.3,10).rotateX(Math.PI/2).scale(1,1,1.7);ek(bk,'koyu',kl,x(kola,yer(0,.0,-.18)));return this},
 yay(){const a=[];for(let i=0;i<=10;i++){const t=i/10*2-1;a.push(V(0,t*.62,.0+.2*(1-t*t)-(Math.abs(t)>.82?(Math.abs(t)-.82)*-.6:0)-.2))}ek(new T.TubeGeometry(new T.CatmullRomCurve3(a),12,.016,4),'tahta',hl,x(ele,yer(0,-.09,.0)));ek(new T.BoxGeometry(.006,1.22,.006),'krem',hl,x(ele,yer(0,-.09,-.2)));return this},
 sadak(){const b={i:sp.i,m:R.bi.clone().multiply(new T.Matrix4().makeTranslation(0,-1,0)).multiply(new T.Matrix4().makeScale(1.08,1.08,1.08))};ek(new T.CylinderGeometry(.075,.06,.46,8),'koyu',b,yer(-.1,1.3,-.2,.15,0,-.35));ek(new T.CylinderGeometry(.06,.05,.12,6),'krem',b,yer(-.19,1.57,-.23,.15,0,-.35));return this},
 tuy(c='tuy'){const b={i:R.kafa,m:R.bi},q=R.kB,y=q.max.y,cz=(q.max.z+q.min.z)/2;for(let i=0;i<5;i++){const a=(i-2)*.33;ek(new T.BoxGeometry(.045,.15,.1),c,b,yer(0,y+.035-Math.abs(i-2)*.022,cz-Math.sin(a)*.17,-a))}return this},
 ...donan(R,ek,hr,ele,x,yer,L),
 bitir(){const g=mergeGeometries(L);return g}}}
// ---------- bey donanımı: kılıç, zırh, tulga, pelerin. Duruş ölçüleriyle çizilir, kemiklere bağlanır
const KLC=[['demir','altin','koyu',.8,.045,0],['#a9b0b4','tunc','tahta',.84,.05,.05],['#c3cacd','altin','al',.88,.055,.08],['#dfe5e8','gumus','#20242a',.92,.06,.1],['#f3e3ac','#f0c04a','#7a1218',.98,.066,.12],['#f2f6fa','gumus','#2b5f8a',.96,.062,.12]];
const ZRH=[null,['#6b5138','#8a6d4a'],['#8b9296','#5d6469'],['#b0793a','#7d4f22'],['#e0ad3c','#8f1d22'],['#e4e9ec','#3f76a3']],TLG=[null,['tunc','#3a2c20'],['#8b9296','#8a6f52'],['#b0793a','#5a3b20'],['#f0c04a','#8f1d22'],['#e9edf0','#3f76a3']];
const PLR=[null,['#7d6a50','#a38a63',0],['#a3161e','#d8a63c',0],['#4d463f','#6d655b','#8d8478'],['#8d1420','#f0c04a','#efe6d6'],['#eef1f3','#3f76a3','#ffffff']];
GR.tunc='#b0793a';GR.gumus='#cfd6da';
function donan(R,ek,hr,ele,x,yer,L){const B=ad=>({i:R.t.b.findIndex(b=>b.name===ad),m:R.bi}),ren=c=>new T.Color(GR[c]||c);
 // satır x sütun yüzey: f(u,v) -> [x,y,z,renk,kemik]
 const yuz=(nu,nv,f,hc)=>{const p=[],n=[],C=[],I=[],q=[];for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++)q.push(f(i/nu,j/nv));const g=new T.BufferGeometry(),ix=[];for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*(nu+1)+i,b=a+1,c=a+nu+1,d=c+1;ix.push(a,c,b,b,c,d)}g.setAttribute('position',new T.Float32BufferAttribute(q.flatMap(a=>a.slice(0,3)),3));g.setIndex(ix);g.computeVertexNormals();const N=g.attributes.normal;for(let w=0;w<ix.length;w++){const i=ix[w],a=q[i],k=hc?hc((w/6|0)%nu):a[3];p.push(a[0],a[1],a[2]);n.push(N.getX(i),N.getY(i),N.getZ(i));C.push(k.r,k.g,k.b);I.push(a[4])}const o=new T.BufferGeometry();o.setAttribute('position',new T.Float32BufferAttribute(p,3));o.setAttribute('normal',new T.Float32BufferAttribute(n,3));o.setAttribute('color',new T.Float32BufferAttribute(C,3));o.setAttribute('bT',new T.Float32BufferAttribute(I,1));L.push(o)};
 const pala=(c,w,h,e,b,m)=>{const k=ren(c),a=ren('#5b6166'),f=(s,y)=>{const ic=Math.max(0,y-.25)/.75,u=w*(1-Math.pow(Math.max(0,y-.82)/.18,2)*.95);return[e*ic*ic*4*h*.35+s*u*.5,y*h,0]};for(const z of[1,-1]){const g=new T.BufferGeometry(),p=[],C=[];for(let i=0;i<10;i++){const y=i/10,y2=(i+1)/10,A=f(-1,y),M=f(0,y),D=f(1,y),A2=f(-1,y2),M2=f(0,y2),D2=f(1,y2);M[2]=M2[2]=.009*z;for(const[q,kk]of[[[A,M,A2],k],[[M,M2,A2],k],[[M,D,M2],i<9?k:a],[[D,D2,M2],k]]){const o=z>0?q:[q[0],q[2],q[1]];for(const v of o){p.push(...v);C.push(kk.r,kk.g,kk.b)}}}g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.computeVertexNormals();ek(g,c,b,m)}};
 const halka=(c,y,rx,rz,t,b,cz=0,s=1)=>ek(new T.TorusGeometry(1,t,6,20).rotateX(Math.PI/2).scale(rx,rx,rz),c,b,yer(0,y,cz),s);
 return{
 beyKilic(n=0){const[c,a,s,h,w,e]=KLC[n];if(!n)return this.kilic();pala(c,w,h,e,hr,x(ele,yer(0,.1,0)));ek(new T.BoxGeometry(.2,.035,.045),a,hr,x(ele,yer(0,.09,0)));for(const q of[-1,1])ek(new T.SphereGeometry(.026,6,5),a,hr,x(ele,yer(.1*q,.09,0)));ek(new T.CylinderGeometry(.018,.02,.17,6),s,hr,ele);ek(new T.SphereGeometry(n>2?.036:.028,7,6),a,hr,x(ele,yer(0,-.1,0)));if(n===3)for(const q of[-1,1])ek(new T.ConeGeometry(.014,.05,4),a,hr,x(ele,yer(.016*q,-.14,0,3.14)));if(n>3)ek(new T.BoxGeometry(.03,.09,.05),'al',hr,x(ele,yer(0,.15,0)));return this},
 // elinde yay ya da kargı olan beyin kılıcı belinde durur
 kin(n=0){const[c,a,s,h]=KLC[n],b=B('pelvis'),m=yer(.2,-.16,-.1,.75,0,.18);ek(new T.BoxGeometry(.06,h*.8,.03),n>2?s:'koyu',b,x(m,yer(0,-h*.28,0)));ek(new T.BoxGeometry(.066,.05,.036),a,b,x(m,yer(0,-h*.66,0)));ek(new T.BoxGeometry(.15,.03,.04),a,b,x(m,yer(0,h*.14,0)));ek(new T.CylinderGeometry(.017,.019,.14,6),s,b,x(m,yer(0,h*.14+.08,0)));ek(new T.SphereGeometry(.028,6,5),a,b,x(m,yer(0,h*.14+.16,0)));void c;return this},
 beyZirh(n=0){const z=ZRH[n];if(!z)return this;const a=ren(z[0]),k=ren(z[1]),s3=B('spine_03').i,s2=B('spine_02').i,s1=B('spine_01').i,say=n>1?7:5;
  // göğüs: üst üste binen pullar
  for(let j=0;j<say;j++){const y1=.4-j*.43/say,y0=y1-.43/say-.018;yuz(n>1?34:22,1,(u,v)=>{const t=(u-.5)*5.2,y=v?y0:y1,g=1+.06*Math.sin((y+.05)*5),o=v?.014:0,i=0;return[Math.sin(t)*(.222*g+o),y,Math.cos(t)*(.182*g+o)-.012,v?(i?a:a.clone().multiplyScalar(.86)):k,y>.24?s3:y>.1?s2:s1]},i=>(j%2?i%2:(i+1)%2)?a:n>3&&j%3===2?k:a.clone().multiplyScalar(.7))}
  for(const q of[-1,1]){const u=B(q>0?'upperarm_l':'upperarm_r'),l=B(q>0?'lowerarm_l':'lowerarm_r'),K=n>1?3:2;for(let j=0;j<K;j++){const d=j*.06,r=.108-j*.01+(n>3?.014:0);ek(new T.SphereGeometry(r,10,5,0,6.283,0,1.5),j%2?z[1]:z[0],u,yer(q*(.222+d*.78),.428-d*.72,-.033,0,0,-q*.78))}if(n>1)ek(new T.CylinderGeometry(.05,.066,.17,9,1,true),z[0],l,yer(q*.5,.12,.025,.35,0,q*.72));if(n>3)ek(new T.SphereGeometry(.03,6,5),'#f0c04a',u,yer(q*.235,.53,-.033))}
  const p=B('pelvis');halka(n>3?z[1]:'koyu',-.055,.222,.18,.1,s1>=0?B('spine_01'):p,-.01);ek(new T.CylinderGeometry(.052,.052,.03,12).rotateX(Math.PI/2),n>2?'#f0c04a':'demir',B('spine_01'),yer(0,-.055,.185));if(n>1)for(let i=0;i<5;i++){const t=(i-2)*.52;ek(new T.BoxGeometry(.085,.2,.014),i%2?z[1]:z[0],p,x(yer(Math.sin(t)*.262,-.185,Math.cos(t)*.235-.01,0,t,0),yer(0,0,0,-.22)))}
  return this},
 beyTulga(n=0,tc='tuy'){const z=TLG[n];if(!z)return this.tuy(tc);const b={i:R.kafa,m:R.bi},q=R.kB,cz=(q.max.z+q.min.z)/2,by=.735,ty=q.max.y;
  halka(n>1&&n!==3?z[1]:z[0],by,.137,.15,.2,b,cz);if(n>1)halka(z[0],by+.05,.13,.143,.11,b,cz);if(n===2||n===4)halka(z[1],by-.012,.142,.156,.3,b,cz,.9);
  ek(new T.ConeGeometry(.032,.13,7),z[0],b,yer(0,ty+.04,cz));const at=(c,u,w)=>{for(let i=0;i<9;i++){const a=i*2.4,o=w*.45*Math.sqrt(i/9),X=Math.cos(a)*o,Y=Math.sin(a)*o,k=.8+.2*((i*7)%5)/4,g=new T.TubeGeometry(new T.CatmullRomCurve3([V(X*.4,ty+.07,cz),V(X,ty+.17+Y,cz-.03),V(X*1.6,ty+.15+Y,cz-.05-u*.45),V(X*2.2,ty-.02-u*.25+Y*1.6,cz-.07-u*.8*k)]),7,w*.2,4);ek(g,c,b,null,i%2?1:.8)}};
  if(n===1)for(let i=0;i<3;i++)ek(new T.BoxGeometry(.03,.24,.06),i===1?tc:'krem',b,yer((i-1)*.045,ty+.16,cz-.03,-.25,0,-(i-1)*.25));if(n===2)at(tc,.2,.05);
  if(n===3||n===5)for(const s of[-1,1])for(let i=0;i<4;i++)ek(new T.BoxGeometry(.014,.2-i*.03,.055),i%2?z[1]:n===5?'#ffffff':'#d8b071',b,yer(s*(.142+i*.008),by+.14-i*.012,cz-.01-i*.05,-.35-i*.27,0,-s*.2));
  if(n===4){for(let i=0;i<7;i++){const t=(i-3)*.42;ek(new T.ConeGeometry(.02,.09,4),z[0],b,yer(Math.sin(t)*.136,by+.09,cz+Math.cos(t)*.15))}at('al',.34,.065)}if(n===5)at('#ffffff',.3,.06);return this},
 pelerin(n=0,kisa=0){const z=PLR[n];if(!z)return this;const a=ren(z[0]),k=ren(z[1]),s3=B('spine_03').i,s2=B('spine_02').i,s1=B('spine_01').i,pl=B('pelvis').i,bo=kisa?.66:[0,1.02,1.1,1.0,1.2,1.16][n],kat=n===3?3:1;
  yuz(14,12,(u,v)=>{const t=(u-.5)*2,y=.475-v*bo,g=.205+.14*v,et=Math.abs(t)>.9||v>.93,dal=Math.cos(u*6.283*3.5)*.022*v,pr=n===3&&v>.93?.05*Math.abs(Math.sin(u*25)):0;return[t*g*(1-.05*Math.abs(t)),y-pr-.02*t*t,-.185-.17*Math.pow(v,.8)*(kisa?1.25:1)+t*t*(.11-.03*v)+dal,et&&n!==3?k:n===3?a.clone().lerp(k,.5+.5*Math.sin(u*31+v*23)):a.clone().multiplyScalar(.86+.14*Math.cos(u*6.283*3.5)),y>.27?s3:y>.13?s2:y>-.02?s1:pl]});void kat;
  const b=B('spine_03');if(z[2])for(let i=0;i<54;i++){const t=((i%27)/26-.5)*5.1,j=i>26?1:0;ek(new T.IcosahedronGeometry(.036+.008*(i%3),1),z[2],b,yer(Math.sin(t+3.1416)*(.15+.045*j),.495-.04*j+(Math.cos(t)>0?.008:-.03),-.01+Math.cos(t+3.1416)*(.11+.045*j),i,i*2,0),.8+.1*(i%3))}else halka(z[1],.47,.165,.12,.2,b,-.025);
  for(const s of[-1,1])ek(new T.CylinderGeometry(.036,.036,.022,10).rotateX(Math.PI/2),n>2?'gumus':'#f0c04a',b,yer(s*.115,.4,.13));return this}}}
// ---------- çizim
const VS=`attribute vec4 iA;attribute vec4 iB;attribute vec4 iC;uniform highp sampler2D tK;varying vec3 vTn;
mat4 kemik(float f,float b){int i=int(f*KN+b+.5)*3;ivec2 p=ivec2(i%${TW},i/${TW});vec4 a=texelFetch(tK,p,0),c=texelFetch(tK,ivec2((i+1)%${TW},(i+1)/${TW}),0),d=texelFetch(tK,ivec2((i+2)%${TW},(i+2)/${TW}),0);return transpose(mat4(a,c,d,vec4(0.,0.,0.,1.)));}
#ifdef TEKB
attribute float bT;mat4 kem(float f){return kemik(f,bT);}
#else
attribute vec4 bI;attribute vec4 bW;mat4 kem(float f){mat4 m=kemik(f,bI.x)*bW.x;if(bW.y>0.)m+=kemik(f,bI.y)*bW.y;if(bW.z>0.)m+=kemik(f,bI.z)*bW.z;if(bW.w>0.)m+=kemik(f,bI.w)*bW.w;return m;}
#endif
mat4 duruS(){float y=iA.w,p=iC.w;float s=sin(y),c=cos(y),sp=sin(p),cp=cos(p);mat4 r=mat4(c,0.,-s,0., s*sp,cp,c*sp,0., s*cp,-sp,c*cp,0., iA.x,iA.y,iA.z,1.);r[0]*=iB.w;r[1]*=iB.w;r[2]*=iB.w;return r;}`;
function yama(m,tex,kn,tek,golge){const o=m.onBeforeCompile;m.onBeforeCompile=(s,r)=>{if(o)o.call(m,s,r);s.uniforms.tK={value:tex};s.vertexShader=(tek?'#define TEKB\n':'')+`#define KN ${kn.toFixed(1)}\n`+s.vertexShader.replace('#include <common>','#include <common>\n'+VS).replace('#include <beginnormal_vertex>',golge?'':'mat4 kM=kem(iB.x);if(iB.z>.004)kM=kM*(1.-iB.z)+kem(iB.y)*iB.z;kM=duruS()*kM;vec3 objectNormal=normalize(mat3(kM)*normal);vTn=iC.rgb;').replace('#include <begin_vertex>',(golge?'mat4 kM=duruS()*kem(iB.x);':'')+'vec3 transformed=(kM*vec4(position,1.)).xyz;');if(!golge)s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vTn;').replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb*=vTn;')};m.customProgramCacheKey=()=>'ordu'+kn+(tek?1:0)+(golge?1:0);return m}
class Kova{constructor(sc,taban,idx,mat){const g=this.g=new T.InstancedBufferGeometry();for(const k in taban)g.setAttribute(k,taban[k]);if(idx)g.setIndex(idx);this.a=new Float32Array(MAX*12);this.b=new T.InstancedInterleavedBuffer(this.a,12);this.b.setUsage(T.DynamicDrawUsage);['iA','iB','iC'].forEach((n,i)=>g.setAttribute(n,new T.InterleavedBufferAttribute(this.b,4,i*4)));g.instanceCount=0;this.m=new T.Mesh(g,mat);this.m.frustumCulled=false;this.m.receiveShadow=true;this.n=0;sc.add(this.m)}
 ek(x,y,z,yaw,f0,f1,k,s,c,p){if(this.n>=MAX)return;const a=this.a,i=this.n++*12;a[i]=x;a[i+1]=y;a[i+2]=z;a[i+3]=yaw;a[i+4]=f0;a[i+5]=f1;a[i+6]=k;a[i+7]=s;a[i+8]=c[0];a[i+9]=c[1];a[i+10]=c[2];a[i+11]=p}
 bas(){this.g.instanceCount=this.n;this.m.visible=this.n>0;if(this.n){this.b.clearUpdateRanges();this.b.addUpdateRange(0,this.n*12);this.b.needsUpdate=true}this.n=0}
 sil(){this.m.removeFromParent();const g=this.g;for(const k in g.attributes)if(!/^i[ABC]$/.test(k))g.deleteAttribute(k);g.setIndex(null);g.dispose()}}
// tür: model, silah, at, can, hasar, hız
export const TUR={
 bPiy:{y:1,m:'asker',s:R=>silah(R,'asker').boyKalkan('al').mizrak(2.6).tuy(),c:[1.75,.86,.84],hp:1,dm:1,v:2.9,at:'sap',me:2.1},
 bKil:{y:1,m:'asker',s:R=>silah(R,'asker').boyKalkan('mor').kilic().tuy('mor'),c:[1.25,.85,1.35],hp:1.05,dm:1.05,v:3.1},
 bOk:{y:1,m:'asker',s:R=>silah(R,'asker').yay().sadak(),c:[1.3,.95,.75],hp:.7,dm:.8,v:3,ok:1},
 bAt:{y:1,m:'asker',s:R=>silah(R,'asker').boyKalkan('mor').mizrak(2.8).tuy('altin'),c:[1.4,.95,1.5],hp:1.6,dm:1.7,v:7.4,a:'#6b5a50'},
 bBas:{y:1,m:'asker',s:R=>silah(R,'asker').boyKalkan('mor','altin').kilic().tuy('altin'),c:[2.4,1.8,.9],hp:7,dm:2,v:6.4,a:'#e8e2d8',ch:1,b:1.1},
 rMiz:{y:1,m:'alp',s:R=>silah(R,'alp').topKalkan('mor').mizrak(2.4),c:[.62,.55,.72],hp:1,dm:1,v:3.1,at:'sap'},
 rOk:{y:1,m:'alp',s:R=>silah(R,'alp').yay().sadak(),c:[.72,.55,.6],hp:1,dm:1,v:3.1,ok:1},
 rAt:{y:1,m:'alp',s:R=>silah(R,'alp').topKalkan('mor').mizrak(2.6).flama('mor'),c:[.7,.6,.8],hp:1,dm:1,v:7.5,a:'#6b5a50'},
 rAto:{y:1,m:'alp',s:R=>silah(R,'alp').yay().sadak(),c:[.7,.6,.75],hp:1,dm:1,v:7.5,ok:1,a:'#5a4a44'},
 rKap:{y:1,m:'alp',s:R=>silah(R,'alp').topKalkan('mor').kilic().tuy('mor'),c:[.6,.5,.75],hp:1,dm:1,v:3},
 bAto:{y:1,m:'asker',s:R=>silah(R,'asker').yay().sadak().tuy('altin'),c:[1.3,.95,.8],hp:1,dm:1,v:7.4,ok:1,a:'#6b5a50'},
 tKapi:{y:0,m:'alp',s:R=>silah(R,'alp').topKalkan('altin').kilic().tuy('krem'),c:[1.55,1.05,.75],hp:1,dm:1,v:3,b:1.07},
 kSungur:{y:0,m:'alp',s:R=>silah(R,'alp').yay().sadak().tuy('altin'),c:[1.7,1.5,.7],hp:1,dm:1,v:3.1,ok:1,b:1.2},
 kBozan:{y:0,m:'alp',s:R=>silah(R,'alp').topKalkan('al').kilic().tuy('al'),c:[1.9,1,.8],hp:1,dm:1,v:3.1,b:1.28},
 kKutlu:{y:0,m:'alp',s:R=>silah(R,'alp').topKalkan('mavi').kilic().tuy('mavi'),c:[1,1.5,1.8],hp:1,dm:1,v:3.1,b:1.2},
 gMavi:{y:0,m:'asker',s:R=>silah(R,'asker').tuy('mavi'),c:[.8,1.15,1.6],hp:1,dm:1,v:3,b:1.12},
 gAl:{y:0,m:'asker',s:R=>silah(R,'asker').tuy('al'),c:[1.7,.8,.7],hp:1,dm:1,v:3,b:1.12},
 kTunga:{y:0,m:'alp',s:R=>silah(R,'alp').topKalkan('altin').kilic().tuy('altin'),c:[1.9,1.5,.8],hp:1,dm:1,v:3.1,b:1.22},
 kAybars:{y:0,m:'alp',s:R=>silah(R,'alp').topKalkan('altin').mizrak(2.8).flama('altin'),c:[1.9,1.5,.8],hp:1,dm:1,v:7.5,a:'#ffffff',b:1.16},
 tAlp:{y:0,m:'alp',s:R=>silah(R,'alp').topKalkan('al').kilic(),c:[1.15,1.12,1.05],hp:1.1,dm:1.1,v:3.3},
 tMiz:{y:0,m:'alp',s:R=>silah(R,'alp').topKalkan('mavi').mizrak(2.4),c:[.95,1.15,1.15],hp:1.05,dm:1,v:3.1,at:'sap',me:2.05},
 tOk:{y:0,m:'alp',s:R=>silah(R,'alp').yay().sadak(),c:[1.05,.9,.65],hp:.75,dm:.9,v:3.1,ok:1},
 tAt:{y:0,m:'alp',s:R=>silah(R,'alp').topKalkan('al').mizrak(2.6).flama('al'),c:[1.3,1.1,.95],hp:1.5,dm:1.7,v:7.8,a:'#ffffff'},
 tAto:{y:0,m:'alp',s:R=>silah(R,'alp').yay().sadak(),c:[1.15,.95,.7],hp:1.2,dm:.95,v:8,ok:1,a:'#c8a27c'}};
// Beyin donanımlı hali: her takım için bir kez hazırlanır
const ZRC=[null,[1.35,1.05,.72],[1.05,1.15,1.3],[1.5,1.15,.75],[2.1,.85,.75],[1.1,1.5,2]];
const BYS={kSungur:['altin',(q,d)=>q.yay().sadak().kin(d.kl)],kBozan:['al',(q,d)=>q.topKalkan('al').beyKilic(d.kl)],kKutlu:['mavi',(q,d)=>q.topKalkan('mavi').beyKilic(d.kl)],kTunga:['altin',(q,d)=>q.topKalkan('altin').beyKilic(d.kl)],kAybars:['altin',(q,d)=>q.topKalkan('altin').mizrak(2.8).flama('altin').kin(d.kl)]};
export function beyTur(t,d){const k=d?[d.kl,d.zr,d.tl,d.pl].map(n=>n|0):[0,0,0,0];if(!BYS[t]||!k.some(n=>n))return t;const a=t+k.join('');if(!TUR[a]){const[c,f]=BYS[t],D={kl:k[0],zr:k[1],tl:k[2],pl:k[3]};TUR[a]={...TUR[t],c:ZRC[D.zr]||TUR[t].c,s:R=>f(silah(R,'alp'),D).beyZirh(D.zr).beyTulga(D.tl,c).pelerin(D.pl,!!TUR[t].a)}}return a}
const ATR=[[1.2,1.1,1],[2.7,1.9,1.25],[1.9,1.35,1],[3.3,3.05,2.7],[2.2,1.7,1.35]];
let no=0;
export class Er{constructor(O,t,x,z,y=0,o={}){const K=TUR[t];this.O=O;this.t=t;this.K=K;this.ord=1;this.foe=K.y?1:0;this.id=no++;this.o={position:V(x,yer(x,z),z),visible:true};this.yaw=y;this.s=(K.b||1)*rnd(.96,1.05);const a=rnd(.84,1.14);this.c=K.c.map(q=>q*a);if(K.a){this.ac=K.ch?[4.2,4,3.7]:ATR[(this.id*7+(this.id>>2))%5]}this.bn=!!K.a;this.ch=K.ch;this.hp=this.mx0=O.can*K.hp*(o.hp||1);this.dm=O.hasar[K.y]*K.dm*(o.dm||1);this.v=K.v*rnd(.93,1.07);this.cdn=rnd(0,1.2);this.kl='idle';this.kt=rnd(0,3);this.pk=null;this.pf=0;this.pg=0;this.hz=0;this.sx=x;this.sz=z;this.ix=this.iz=0;this.sal=0;this.hd=null;this.ht=rnd(0,.5);this.pt=0;this.dead=0;this.g=null;this.ox=this.oz=0;this.w=0;this.ph=rnd(0,1);this.gt=0;this.bh=0;this.sw=0}
 get x(){return this.o.position.x}get z(){return this.o.position.z}
 itme(x,z,k=1){if(this.bn)k*=.35;this.ix+=x*k;this.iz+=z*k}
 play(){}kill(){}tick(){}face(){}
 // tek seferlik hareket
 yap(n,hiz=1){const C=P[this.K.m].t.C;if(!C[n])return;this.gec();this.kl=n;this.kt=0;this.ks=hiz;this.w=C[n].sn/hiz}
 gec(){this.pf=this.f0||0;this.pg=1}
 taban(n){if(this.kl===n)return;this.gec();this.kl=n}}
export class Ordu{constructor(E,o){this.E=E;this.L=[];this.kac=[];this.B=[];this.can=o.can;this.hasar=o.hasar;this.vur=o.vur;this.ses=o.ses||(()=>{});this.toz=o.toz||(()=>{});this.eng=o.eng||[];this.bk=o.bk||1;this.ok=[];this.kur();this.izg=new Map();this.mar=0}
 kur(){const E=this.E,sc=E.scene;this.kv={};for(const m of['alp','asker','kirat']){const S=P[m].t.m,g=S.geometry,t={position:g.attributes.position,normal:g.attributes.normal,uv:g.attributes.uv,bI:g.attributes.skinIndex,bW:g.attributes.skinWeight},tx=P[m].tex,kn=P[m].t.n;const mt=yama(S.material.clone(),tx,kn);const L=P[m].lod??=LOD[m].map(s=>new T.BufferAttribute(dizi(s),1));this.kv[m]=[g.index,...L].map(i=>new Kova(sc,t,i,mt));const gm=new Kova(sc,t,L[1],mt),dm=yama(new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking}),tx,kn,0,1);gm.m.customDepthMaterial=dm;gm.m.castShadow=true;gm.g.setDrawRange(0,0);gm.m.onBeforeShadow=()=>gm.g.setDrawRange(0,Infinity);gm.m.onAfterShadow=()=>gm.g.setDrawRange(0,0);this.kv[m].g=gm;this.mt??={};this.mt[m]=mt}
  this.sl={};this.sm={};for(const m of['alp','asker'])this.sm[m]=yama(new T.MeshStandardMaterial({vertexColors:true,roughness:.62,metalness:.15,side:T.DoubleSide}),P[m].tex,P[m].t.n,1);
  const og=mergeGeometries([new T.CylinderGeometry(.02,.02,.85,4).rotateX(Math.PI/2).toNonIndexed(),new T.ConeGeometry(.05,.16,4).rotateX(Math.PI/2).translate(0,0,.48).toNonIndexed()]);this.om=new T.InstancedMesh(og,new T.MeshStandardMaterial({color:'#5a4330',roughness:.9}),180);this.om.frustumCulled=false;this.om.count=0;sc.add(this.om)}
 kovaS(t){if(this.sl[t])return this.sl[t];const K=TUR[t],g=(P[K.m].gs??={})[t]??=K.s(P[K.m]).bitir(),{position,normal,color,bT}=g.attributes;const k=new Kova(this.E.scene,{position,normal,color,bT},null,this.sm[K.m]);return this.sl[t]=k}
 kill(){for(const m in this.kv){for(const k of this.kv[m])k.sil();this.kv[m].g.sil();this.kv[m].g.m.customDepthMaterial.dispose();this.mt[m].dispose()}for(const t in this.sl)this.sl[t].sil();for(const m in this.sm)this.sm[m].dispose();this.om.removeFromParent();this.om.geometry.dispose();this.om.material.dispose();this.om.dispose();this.L=[];this.B=[]}
 // bölük: saf düzeninde askerler. f derinlik, y yan
 boluk(t,n,x,z,yaw,o={}){const sr=o.sira||Math.ceil(Math.sqrt(n*2.4)),ar=o.ara||(TUR[t].a?2.7:1.45),b={t,x,z,yaw,sira:sr,ara:ar,L:[],emir:o.emir||'dur',hiz:o.hiz||(TUR[t].a?4.2:1.7),foe:TUR[t].y,ad:o.ad||'',n0:n,ta:!!TUR[t].a};for(let i=0;i<n;i++){const c=i%sr,r=i/sr|0,m=Math.min(sr,n-r*sr);const ox=(c-(m-1)/2)*ar+rnd(-.14,.14),oz=-r*ar*1.12+rnd(-.16,.16),p=this.yer(b,ox,oz),u=new Er(this,t,p[0],p[1],yaw,o);u.g=b;u.ox=ox;u.oz=oz;b.L.push(u);this.L.push(u)}this.B.push(b);return b}
 yer(b,ox,oz){const s=Math.sin(b.yaw),c=Math.cos(b.yaw);return[b.x+c*ox+s*oz,b.z-s*ox+c*oz]}
 sag(f){let n=0;for(const u of this.L)if(u.foe===f&&u.hp>0)n++;return n}
 // yalnız hareket (ara sahnede de çalışır)
 can1(dt){for(let i=this.L.length;i--;){const u=this.L[i],p=u.o.position,C=P[u.K.m].t.C;if(u.hp<=0){u.dead+=dt;u.kt+=dt;const n=this.L.length>190?8:this.L.length>130?16:30;if(u.dead>n)p.y-=dt*.4;if(u.dead>n+2)this.L.splice(i,1);this.kare(u,C,dt);if(u.dead<.6){p.x+=u.ix*dt;p.z+=u.iz*dt;const k=Math.exp(-5*dt);u.ix*=k;u.iz*=k;p.y=yer(p.x,p.z)}continue}
   const v=Math.hypot(p.x-u.sx,p.z-u.sz)/Math.max(dt,.001);u.sx=p.x;u.sz=p.z;u.hz+=(Math.min(v,10)-u.hz)*Math.min(1,dt*8);
   if(u.w>0){u.w-=dt;u.kt+=dt*(u.ks||1);if(u.w<=0){u.gec()}}
   if(u.w<=0){const h=u.hz;let n;if(u.bn){n=h>3.4?(u.mz&&!u.K.ok?'rm':'rg'):h>.35?'rw':'ri';u.ph=(u.ph+dt*(h>3.4?clamp(h/7,.65,1.35)/.6:h>.35?h/2/1.1:.33))%1}else if(h>.4){n=u.g&&u.g.tor&&h<2.3?'mar':h<2.2?'lo1':h<3.9?'lo2':'lo3';u.ph=(u.ph+dt/adim(Math.max(.5,h))[1])%1}else{n=u.g&&u.g.tor?'dur':u.cenk&&u.g?.emir!=='nara'?'sidle':u.g&&u.g.emir==='nara'?'call':'idle';u.ph=(u.ph+dt/C[n].sn)%1}u.taban(n)}
   this.kare(u,C,dt)}
  for(let i=this.kac.length;i--;){const a=this.kac[i];a.t+=dt;a.v+=(8-a.v)*dt;a.x+=Math.sin(a.yaw)*a.v*dt;a.z+=Math.cos(a.yaw)*a.v*dt;a.ph=(a.ph+dt*clamp(a.v/7,.65,1.35)/.6)%1;if(a.t>9)this.kac.splice(i,1)}
  for(let i=this.ok.length;i--;){const s=this.ok[i];s.t+=dt/s.T;if(s.t>=1&&!s.b){s.b=1;s.sn=5;this.isabet(s)}if(s.b&&(s.sn-=dt)<0||s.yok)this.ok.splice(i,1)}}
 // beyin arkasındaki kamerayı kapatan askeri gizler
 orta(p,c,b){const x=b.x-c.x,z=b.z-c.z,l=Math.hypot(x,z)||1,a=p.x-c.x,e=p.z-c.z;return Math.abs(a*z-e*x)/l<1.15&&a*x+e*z>0}
 kare(u,C,dt){const c=C[u.kl];let q;if(c.tek){q=Math.min(1,u.kt/c.sn)*(c.n-1);u.f0=c.f+q}else{q=u.ph*c.n;u.f0=c.f+Math.min(q,c.n-.01)}u.f1=c.tek?Math.min(c.f+c.n-1,(c.f+(q|0)+1)):c.f+((q|0)+1)%c.n;u.fk=q-(q|0);u.f0=c.f+(q|0);if(u.pg>0)u.pg=Math.max(0,u.pg-dt*6.5)}
 ciz(cam,fru,az){const c=cam.position,sp=this._s||(this._s=new T.Sphere(V(),1.5)),KT=P.kirat.t.C;const D1=az>1?9:16,D2=az>1?30:44,GD=az>1?0:175;let tam=az>1?3:7;const R=[];for(const u of this.L){const p=u.o.position,d=Math.hypot(p.x-c.x,p.y-c.y,p.z-c.z);if(d>330||this.bk0&&u!==this.bk0.u&&(d<2.6||d<this.bk0.L&&this.orta(p,c,this.bk0.p)))continue;sp.center.set(p.x,p.y+1,p.z);sp.radius=u.bn?2.4:1.7;const g=d<GD,gor=fru.intersectsSphere(sp);if(!gor&&!g)continue;const l=d<D1&&tam-->0?0:d<D2?1:2,K=u.K,k=this.kv[K.m];let a=u.f0,b=u.f1,w=u.fk;if(u.pg>0){b=u.pf|0;w=u.pg}else if(l===2)w=0;const y=p.y,s=u.s;if(gor){k[l].ek(p.x,y,p.z,u.yaw,a,b,w,s,u.c,u.pt);this.kovaS(u.t).ek(p.x,y,p.z,u.yaw,a,b,w,s,BY,u.pt)}if(g)k.g.ek(p.x,y,p.z,u.yaw,a,b,w,s,u.c,u.pt);
   if(u.bn&&u.hp>0){const n=u.hz>3.4?'gallop':u.hz>.35?'walk':'idle',h=KT[n],q=u.ph*h.n,f=h.f+(q|0),f2=h.f+((q|0)+1)%h.n,j=this.kv.kirat;if(gor)j[l].ek(p.x,y,p.z,u.yaw,f,f2,l===2?0:q-(q|0),s,u.ac,u.pt);if(g)j.g.ek(p.x,y,p.z,u.yaw,f,f2,0,s,u.ac,u.pt)}}
  for(const a of this.kac){const h=KT.gallop,q=a.ph*h.n,d=Math.hypot(a.x-c.x,a.z-c.z);sp.center.set(a.x,yer(a.x,a.z)+1,a.z);if(fru.intersectsSphere(sp))this.kv.kirat[d<D2?1:2].ek(a.x,yer(a.x,a.z),a.z,a.yaw,h.f+(q|0),h.f+((q|0)+1)%h.n,q-(q|0),1,a.c,0);if(d<GD)this.kv.kirat.g.ek(a.x,yer(a.x,a.z),a.z,a.yaw,h.f+(q|0),h.f+(q|0),0,1,a.c,0)}
  for(const m in this.kv){for(const k of this.kv[m])k.bas();this.kv[m].g.bas()}for(const t in this.sl)this.sl[t].bas();
  const M=this.om;let n=0;for(const s of this.ok){if(n>=180)break;if(s.t<0)continue;const t=Math.min(1,s.t);v0.lerpVectors(s.a,s.e,t);v0.y+=4*s.h*t*(1-t);v1.subVectors(s.e,s.a);v1.y+=4*s.h*(1-2*t);m4.lookAt(v1,ORJ,YUK);m4.setPosition(v0);M.setMatrixAt(n++,m4)}M.count=n;M.visible=n>0;if(n)M.instanceMatrix.needsUpdate=true}
 // ---- savaş
 izgara(){const g=this.izg;g.clear();for(const u of this.L){if(u.hp<=0)continue;const k=(Math.floor(u.x/3)+5000)*10007+Math.floor(u.z/3)+5000;let a=g.get(k);if(!a)g.set(k,a=[]);a.push(u)}}
 enYakin(u,r,sart){const x=Math.floor(u.x/3)+5000,z=Math.floor(u.z/3)+5000,n=Math.ceil(r/3);let b=null,bd=r;for(let h=0;h<=n;h++){for(let i=-h;i<=h;i++)for(let j=-h;j<=h;j+=Math.abs(i)===h?1:h*2||1){const a=this.izg.get((x+i)*10007+z+j);if(a)for(const f of a){if(f.foe===u.foe)continue;const d=Math.hypot(f.x-u.x,f.z-u.z)+f.sal*1.1;if(d<bd&&(!sart||sart(f))){bd=d;b=f}}}if(b&&bd<h*3)break}return b}
 atis(u,t,sac=1.1){const p=u.o.position,L=Math.hypot(t.x-p.x,t.z-p.z);const e=V(t.x+rnd(-sac,sac)*L/18,0,t.z+rnd(-sac,sac)*L/18);const TT=L/26+.12;if(t.vx0!==undefined){}e.y=yer(e.x,e.z)+.5;if(this.ok.length>170)this.ok.shift();this.ok.push({a:V(p.x+Math.sin(u.yaw)*.6,p.y+(u.bn?2.1:1.5),p.z+Math.cos(u.yaw)*.6),e,t:0,T:TT,h:L*.09+.2,foe:u.foe,d:u.dm*.9,u})}
 isabet(s){let b=null,bd=1.15;const ek=f=>{const d=Math.hypot(f.x-s.e.x,f.z-s.e.z);if(d<bd&&f.hp>0&&!!f.foe!==!!s.foe){bd=d;b=f}};const x=Math.floor(s.e.x/3)+5000,z=Math.floor(s.e.z/3)+5000;for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)for(const f of this.izg.get((x+i)*10007+z+j)||[])ek(f);if(this.bey&&s.foe)ek(this.bey);if(b){s.yok=1;const q=Math.hypot(s.e.x-s.a.x,s.e.z-s.a.z)||1;this.vur(b,b===this.bey?s.d*.26*this.bk:s.d,{x:s.a.x,z:s.a.z,cdn:0},[(s.e.x-s.a.x)/q*1.2,(s.e.z-s.a.z)/q*1.2,.3])}else{s.e.y=yer(s.e.x,s.e.z)+.18}}
 yagmur(foe,x,z,n,r,d,uz=42,yon=0){for(let i=0;i<n;i++){const a=yon+rnd(-.5,.5),e=V(x+rnd(-r,r),0,z+rnd(-r,r));e.y=yer(e.x,e.z)+.4;this.ok.push({a:V(x-Math.sin(a)*uz+rnd(-8,8),yer(x,z)+2,z-Math.cos(a)*uz+rnd(-8,8)),e,t:-rnd(0,.5),T:1.5,h:11,foe,d})}}
 // yarala: ölürse düşer
 yarala(u,d,by,iv){if(u.hp<=0)return 0;u.hp-=d;if(iv)u.itme(iv[0],iv[1],u.ch?.3:.8);if(u.hp<=0){u.dead=0;u.sal=0;if(u.hd)u.hd.sal=Math.max(0,(u.hd.sal||0)-1);u.hd=null;if(u.bn){const a=u.yaw+rnd(-.7,.7);this.kac.push({x:u.x,z:u.z,yaw:a,v:Math.max(2,u.hz),t:0,ph:u.ph,c:u.ac});const p=u.o.position;p.x+=Math.cos(u.yaw)*1.1;p.z-=Math.sin(u.yaw)*1.1;p.y=yer(p.x,p.z);u.bn=false;u.pt=0;this.toz(p.x,p.y+.3,p.z,3,.6)}else u.ix*=1.4,u.iz*=1.4;u.gec();u.kl='die';u.kt=0;u.w=0;if(iv){const a=Math.atan2(-iv[0],-iv[1]);if(!isNaN(a))u.yaw=a}return 1}if(!u.bn&&u.w<=0&&Math.random()<.35)u.yap('hit');return 0}
 don(u,a,k,dt){let d=a-u.yaw;d=Math.atan2(Math.sin(d),Math.cos(d));u.yaw+=d*Math.min(1,k*dt);return Math.abs(d)}
 git(u,x,z,v,dt,dur=.35){const p=u.o.position,dx=x-p.x,dz=z-p.z,d=Math.hypot(dx,dz);if(d<=dur){u.hv=(u.hv||0)*(1-Math.min(1,dt*6));return true}const a=Math.atan2(dx,dz);if(u.bn){const e=this.don(u,a,v>4?2.6:3.4,dt);const h=v*(e>1.2?.55:1)*Math.min(1,.25+d/6);u.hv=(u.hv||0)+(h-(u.hv||0))*Math.min(1,dt*2.2);p.x+=Math.sin(u.yaw)*u.hv*dt;p.z+=Math.cos(u.yaw)*u.hv*dt}else{const e=this.don(u,a,8,dt),h=Math.min(v,d*3+.3)*(e>1?.5:1);p.x+=dx/d*h*dt;p.z+=dz/d*h*dt}return false}
 sim(dt,bey,rid,on){this.bey=on?bey:null;this.izgara();const ek=[];
  for(const b of this.B){if(b.hd){const dx=b.hd[0]-b.x,dz=b.hd[1]-b.z,d=Math.hypot(dx,dz);if(d>.4){const a=Math.atan2(dx,dz);let e=a-b.yaw;e=Math.atan2(Math.sin(e),Math.cos(e));if(!b.yan)b.yaw+=e*Math.min(1,dt*1.6);b.x+=dx/d*Math.min(d,b.hiz*dt);b.z+=dz/d*Math.min(d,b.hiz*dt)}else{b.hd=null;b.vardi=1}}}
  for(const u of this.L){if(u.hp<=0)continue;const p=u.o.position,b=u.g;u.cdn-=dt;u.ht-=dt;u.cenk=0;
   if(u.ix||u.iz){p.x+=u.ix*dt;p.z+=u.iz*dt;const k=Math.exp(-6*dt);u.ix*=k;u.iz*=k;if(Math.abs(u.ix)+Math.abs(u.iz)<.05)u.ix=u.iz=0}
   if(b.emir==='nara'||b.emir==='kol'||u.sbt){if(b.emir!=='kol')this.son(u,dt);continue}if(b.emir==='kac'){const a=b.ky+Math.sin(u.id*2.4)*.35;this.git(u,p.x+Math.sin(a)*20,p.z+Math.cos(a)*20,u.v*1.25,dt);this.son(u,dt);continue}
   const cn=b.emir==='cenk'||b.emir==='tut',me=(u.K.ok?(b.emir==='tut'?46:38):cn?(b.emir==='tut'?8:60):3.2);
   if(u.hd&&(u.hd.hp<=0||!on&&u.hd===bey)){if(u.hd.sal)u.hd.sal--;u.hd=null}
   if(u.ht<=0){u.ht=rnd(.35,.7);let t=null;if(b.emir!=='dur'||!u.K.ok){t=this.enYakin(u,Math.min(me,u.K.ok?me:24),u.K.ok?null:f=>f.sal<(f.bn?4:3)||f===u.hd);if(u.foe&&on&&bey.hp>0){const d=Math.hypot(bey.x-p.x,bey.z-p.z);if(d<Math.min(me,u.K.ok?34:15)&&((bey.sal||0)<(u.K.ok?9:4)||u.hd===bey)&&(!t||d<Math.hypot(t.x-p.x,t.z-p.z)+(u.ch?6:.6))&&(!u.K.ok||Math.random()<.16))t=bey}}if(t!==u.hd&&!(u.gt>0)){if(u.hd&&u.hd.sal)u.hd.sal--;u.hd=t;if(t)t.sal=(t.sal||0)+1}}
   const t=u.hd;
   if(t&&u.K.ok){const d=Math.hypot(t.x-p.x,t.z-p.z);u.cenk=1;if(u.bn){// atlı okçu: çevresinde döner, dönerken ok atar
     const a=Math.atan2(p.x-t.x,p.z-t.z)+(u.id%2?.5:-.5);const R=17+u.id%5;this.git(u,t.x+Math.sin(a)*R,t.z+Math.cos(a)*R,d<11?u.v:5.4,dt);if(u.cdn<=0&&u.w<=0&&d<34){u.cdn=rnd(2.2,3.4);u.yap('rc');u.bh=.95}}
     else if(d<6&&!u.foe!==!!0&&d<3){u.gt=0;this.git(u,p.x*2-t.x,p.z*2-t.z,u.v,dt)}else if(d>me*.9)this.git(u,t.x,t.z,u.v,dt);else{this.don(u,Math.atan2(t.x-p.x,t.z-p.z),6,dt);if(u.cdn<=0&&u.w<=0){u.cdn=rnd(2.3,3.6);u.yap('cek');u.bh=1.02}}
     if(u.bh>0&&(u.bh-=dt)<=0){if(t.hp>0){this.atis(u,t,t===bey?1.4:1.1);this.ses('ok',.22,p)}}}
   else if(t&&u.bn&&!(t===bey&&!1)){// atlı: dalar, vurur, geçer, döner
     u.cenk=1;u.mz=1;if(u.gt>0){u.gt-=dt;if(this.git(u,u.gx,u.gz,u.v,dt,2.5))u.gt=0}else{const d=Math.hypot(t.x-p.x,t.z-p.z);this.git(u,t.x+Math.cos(u.id)*.8,t.z+Math.sin(u.id)*.8,u.v,dt,.2);if(d<2.7&&u.cdn<=0){u.cdn=1.6;u.yap(u.hz>4.5&&!u.ch?'ra':'ra');const a=u.yaw+rnd(-.5,.5);u.vz=.32;u.gx=t.x+Math.sin(a)*rnd(12,19);u.gz=t.z+Math.cos(a)*rnd(12,19);u.gt=u.ch?1.6:3.4;u.vt=t}}
     if(u.vz>0&&(u.vz-=dt)<=0&&u.vt&&u.vt.hp>0){const f=u.vt,d=Math.hypot(f.x-p.x,f.z-p.z)||1;if(d<4.4){const g=1+u.hz*.07;this.vur(f,u.dm*g*rnd(.85,1.15)*(f===bey?.36*this.bk:1),u,[(f.x-p.x)/d*2.6,(f.z-p.z)/d*2.6,1]);this.ses('kilic',.3,p)}}}
   else if(t){const d=Math.hypot(t.x-p.x,t.z-p.z),R=(u.K.me||1.5)+(t===bey&&rid||t.bn?.75:0);u.cenk=d<9?1:0;if(d>R)this.git(u,t.x,t.z,d>7?u.v*1.2:u.v,dt,R*.92);else{this.don(u,Math.atan2(t.x-p.x,t.z-p.z),9,dt);if(u.cdn<=0&&u.w<=0){u.cdn=rnd(1.25,2.1);u.yap(u.K.at||('atk'+(Math.random()*3|0)));u.vz=.42}}
     if(u.vz>0&&(u.vz-=dt)<=0&&d<R+.7){this.vur(t,u.dm*rnd(.8,1.2)*(t===bey?.33*this.bk:1),u);if(Math.random()<.5)this.ses(Math.random()<.6?'kilic':'kalkan',.26,p)}}
   else{const h=this.yer(b,u.ox,u.oz),d=Math.hypot(h[0]-p.x,h[1]-p.z);u.mz=0;if(cn&&!b.hd){const c=this.B.filter(q=>q.foe!==b.foe&&q.emir!=='kac'&&q.L.some(e=>e.hp>0));let m=null,md=1e9;for(const q of c){const e=q.L.find(e=>e.hp>0),k=Math.hypot(e.x-p.x,e.z-p.z);if(k<md){md=k;m=e}}if(m&&b.emir==='cenk')this.git(u,m.x+u.ox*.6,m.z,u.v,dt);else if(d>.5)this.git(u,h[0],h[1],u.v,dt)}else if(!this.git(u,h[0],h[1],Math.min(u.v*1.15,b.hd?b.hiz*(d>1.2?1.5:1.05):u.v),dt,b.hd?.12:.3)){}else this.don(u,b.yaw,4,dt)}
   this.son(u,dt)}
  // itişme
  const it=(a,o,m)=>{let dx=o.x-a.x,dz=o.z-a.z,d=Math.hypot(dx,dz);if(d>=m)return;if(d<.01){dx=.1;dz=.07;d=.12}const k=(m-d)/d*Math.min(1,dt*9)*.5;const wa=a.bn&&!o.bn?.3:1,wo=o.bn&&!a.bn?.3:1;a.o.position.x-=dx*k*wa;a.o.position.z-=dz*k*wa;o.o.position.x+=dx*k*wo;o.o.position.z+=dz*k*wo};
  for(const[k,a]of this.izg){for(let i=0;i<a.length;i++){const u=a[i];if(u.hp<=0)continue;for(let j=i+1;j<a.length;j++)if(a[j].hp>0)it(u,a[j],u.bn||a[j].bn?1.55:.98);for(const n of[1,10007,10008,10006]){const q=this.izg.get(k+n);if(q)for(const o of q)if(o.hp>0)it(u,o,u.bn||o.bn?1.55:.98)}}}
  {const r=rid?1.75:1.05;for(const u of this.L){if(u.hp<=0)continue;const p=u.o.position,dx=p.x-bey.x,dz=p.z-bey.z,d=Math.hypot(dx,dz);if(d<r&&d>.01){const k=(r-d)/d*Math.min(1,dt*10);p.x+=dx*k;p.z+=dz*k}}}
  for(const e of this.eng)for(const u of this.L){if(u.hp<=0)continue;const p=u.o.position,dx=p.x-e.x,dz=p.z-e.z,r=e.r+(u.bn?.8:.45);if(Math.abs(dx)<r&&Math.abs(dz)<r){const d=Math.hypot(dx,dz);if(d<r&&d>.01){p.x=e.x+dx/d*r;p.z=e.z+dz/d*r;const s=(u.id%2?1:-1)*dt*1.6;p.x+=dz/d*s;p.z-=dx/d*s}}}}
 son(u,dt){const p=u.o.position;p.y=yer(p.x,p.z);if(u.bn){const s=Math.sin(u.yaw),c=Math.cos(u.yaw),e=(yer(p.x+s,p.z+c)-yer(p.x-s,p.z-c))/2;u.pt+=(-Math.atan(clamp(e,-.6,.6))*.85-u.pt)*Math.min(1,dt*6);if(u.hz>4&&Math.random()<dt*2.2)this.toz(p.x,p.y+.15,p.z,1,.4)}}}
const BY=[1,1,1],ORJ=V(),YUK=V(0,1,0);
export const orduHazir=(E,A)=>{P??=pisir(E,A);return P};
