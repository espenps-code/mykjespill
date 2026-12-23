/* =====================================================================
   DRIVHUSET – modell.js
   Verktøykassa som alle 3D-modellene bygges med. Ingen modellfiler:
   blader, stilker, potter og planker regnes ut her, og alt samles i
   få, store nett slik at spillet går lett på iPad.
   ===================================================================== */
"use strict";
const DH = {};
(function(){
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
DH.V=V;
/* farger: hex -> lineær [r,g,b] */
const lager={};
function K(h){ if(Array.isArray(h)) return h; if(lager[h]) return lager[h];
  const c=new THREE.Color(h); return lager[h]=[c.r,c.g,c.b]; }
const blend=(a,b,t)=>{ a=K(a);b=K(b); return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]; };
const lys=(a,f)=>{ a=K(a); return [a[0]*f,a[1]*f,a[2]*f]; };
function hsl(h,s,l){ const c=new THREE.Color().setHSL(h,s,l); return [c.r,c.g,c.b]; }
function rng(s){ s=(s*2654435761)>>>0||1; return ()=>{ s|=0; s=s+0x6D2B79F5|0; let t=Math.imul(s^s>>>15,1|s); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; }
Object.assign(DH,{K,blend,lys,hsl,rng});
const klem=(v,a,b)=>v<a?a:v>b?b:v; DH.klem=klem;
const glatt=(a,b,v)=>{ v=klem((v-a)/(b-a),0,1); return v*v*(3-2*v); }; DH.glatt=glatt;

/* bladformer: bredde (0–1) langs bladet */
const FORM={
  oval:t=>Math.pow(Math.sin(Math.PI*Math.pow(t,.85)),.8),
  lans:t=>Math.pow(Math.sin(Math.PI*Math.pow(t,.6)),1.1),
  rem:t=>Math.min(1,t*7+.45)*Math.pow(1-Math.pow(t,3.2),.75),
  hjerte:t=>Math.pow(Math.sin(Math.PI*Math.pow(t*.93+.07,.52)),.85),
  rund:t=>Math.sqrt(Math.max(0,1-Math.pow(2*t-1,2))),
  kron:t=>Math.pow(Math.sin(Math.PI*Math.pow(t*.96+.02,1.35)),.75),
  spiss:t=>(t<.35?t/.35:1-(t-.35)/.65),
  skje:t=>(.28+.72*glatt(.15,.7,t))*Math.sqrt(Math.max(0,1-Math.pow(klem((t-.72)/.28,0,1),2))),
};
DH.FORM=FORM;

class Bygger{
  constructor(){ this.p=[];this.n=[];this.c=[];this.a=[];this.i=[]; this.m=new THREE.Matrix4(); this.glo=0; this.hng=0; this._v=V(); this._n=V(); }
  get antall(){ return this.p.length/3; }
  sett(x,y,z,ry,s,rx,rz){ this.m.compose(V(x||0,y||0,z||0),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx||0,ry||0,rz||0,'YXZ')),V(s||1,s||1,s||1)); return this; }
  null(){ this.m.identity(); return this; }
  pkt(x,y,z,nx,ny,nz,k,heng,glo){
    const v=this._v.set(x,y,z).applyMatrix4(this.m), n=this._n.set(nx,ny,nz).transformDirection(this.m);
    this.p.push(v.x,v.y,v.z); this.n.push(n.x,n.y,n.z); this.c.push(k[0],k[1],k[2]);
    this.a.push(heng==null?this.hng:heng, glo==null?this.glo:glo);
    return this.p.length/3-1; }
  tri(a,b,c){ this.i.push(a,b,c); }
  fir(a,b,c,d){ this.i.push(a,b,c,a,c,d); }

  /* blad/kronblad som bøyer seg */
  blad(o){
    const P=o.pos||V(), L=o.len, W=o.br/2, f=typeof o.form==='function'?o.form:FORM[o.form||'oval'];
    const nl=o.nl||7, nw=o.nw||1, yaw=o.yaw||0, bend=o.bend||0, fold=o.fold==null?.25:o.fold;
    const k0=K(o.k0), k1=K(o.k1||o.k0), km=o.km?K(o.km):null, tw=o.vri||0;
    const h=V(Math.cos(yaw),0,Math.sin(yaw)), s0=V(-Math.sin(yaw),0,Math.cos(yaw)), up=V(0,1,0);
    let q=P.clone(); const rad=[]; const h0=o.heng||0, hl=o.hengL==null?1:o.hengL;
    for(let r=0;r<=nl;r++){
      const t=r/nl, a=(o.opp||0)-bend*Math.pow(t,o.bpot||1);
      const d=h.clone().multiplyScalar(Math.cos(a)).addScaledVector(up,Math.sin(a));
      let nn=h.clone().multiplyScalar(-Math.sin(a)).addScaledVector(up,Math.cos(a)), sd=s0.clone();
      const tv=tw*t+(o.rull||0); if(tv){ sd.applyAxisAngle(d,tv); nn.applyAxisAngle(d,tv); }
      if(r) q=q.clone().addScaledVector(d,L/nl);
      const w=Math.max(0,f(t))*W, tann=o.tann?(1+(r%2?o.tann:-o.tann)):1;
      const rekke=[];
      for(let j=-nw;j<=nw;j++){
        const s=j/nw, off=s*w*tann, y=fold*Math.abs(off)+(o.krus?Math.sin(t*19+s*2)*o.krus*Math.abs(s)*W:0);
        const k=blend(k0,k1,t), kk=km?blend(km,k,Math.min(1,Math.abs(s)*1.3)):k;
        const lyst=1-.12*Math.abs(s);
        const nx=nn.clone().addScaledVector(sd,-Math.sign(s)*fold*.8).normalize();
        rekke.push(this.pkt(q.x+sd.x*off+nn.x*y,q.y+sd.y*off+nn.y*y,q.z+sd.z*off+nn.z*y,nx.x,nx.y,nx.z,[kk[0]*lyst,kk[1]*lyst,kk[2]*lyst],h0+t*L*hl,o.glo));
      }
      rad.push(rekke);
    }
    for(let r=0;r<nl;r++) for(let j=0;j<2*nw;j++) this.fir(rad[r][j],rad[r][j+1],rad[r+1][j+1],rad[r+1][j]);
    return q;
  }
  /* rør langs punkter (stilk, gren, stamme) */
  ror(pk,r0,r1,o){ o=o||{}; const seg=o.seg||6, k0=K(o.k0||'#4b8b3b'), k1=K(o.k1||o.k0||'#4b8b3b'); const ring=[];
    const N=pk.length; let ref=V(.13,.05,1).normalize();
    for(let r=0;r<N;r++){ const t=r/(N-1);
      const d=(r<N-1?pk[r+1].clone().sub(pk[r]):pk[r].clone().sub(pk[r-1])).normalize();
      let s=V().crossVectors(d,ref); if(s.lengthSq()<.01) s=V().crossVectors(d,V(1,0,0)); s.normalize(); const u=V().crossVectors(s,d).normalize(); ref=u.clone();
      const R=typeof r1==='function'?r1(t)*r0:r0+(r1-r0)*t, k=blend(k0,k1,t), e=[];
      for(let j=0;j<seg;j++){ const a=j/seg*Math.PI*2, c=Math.cos(a), z=Math.sin(a), nx=s.x*c+u.x*z, ny=s.y*c+u.y*z, nz=s.z*c+u.z*z;
        const rr=R*(o.ribbe?1+o.ribbe*Math.cos(a*o.ribber):1);
        const kk=o.ribbe?lys(k,.82+.3*(.5+.5*Math.cos(a*o.ribber))):k;
        e.push(this.pkt(pk[r].x+nx*rr,pk[r].y+ny*rr,pk[r].z+nz*rr,nx,ny,nz,kk,o.heng||0,o.glo)); }
      ring.push(e); }
    for(let r=0;r<N-1;r++) for(let j=0;j<seg;j++){ const j2=(j+1)%seg; this.fir(ring[r][j],ring[r+1][j],ring[r+1][j2],ring[r][j2]); }
    if(o.lokk){ const e=ring[N-1], d=pk[N-1].clone().sub(pk[N-2]).normalize(), q=pk[N-1].clone().addScaledVector(d,o.lokk);
      const m=this.pkt(q.x,q.y,q.z,d.x,d.y,d.z,k1,o.heng||0,o.glo); for(let j=0;j<seg;j++) this.tri(e[j],m,e[(j+1)%seg]); }
    return pk[N-1];
  }
  /* kule/ellipsoide, kan bulkes */
  kule(x,y,z,rx,ry,rz,k,o){ o=o||{}; const nu=o.nu||10,nv=o.nv||7,k0=K(k),k1=K(o.k1||k), g=[];
    for(let i=0;i<=nv;i++){ const f=i/nv*Math.PI, e=[]; for(let j=0;j<nu;j++){ const a=j/nu*Math.PI*2;
      const X=Math.sin(f)*Math.cos(a),Y=Math.cos(f),Z=Math.sin(f)*Math.sin(a), b=o.bulk?1+o.bulk*(Math.sin(X*5+x*3)+Math.sin(Y*6+z*2)+Math.sin(Z*5+y*4))/3:1;
      const m=o.form?o.form(i/nv):1;
      e.push(this.pkt(x+X*rx*b*m,y+Y*ry*b,z+Z*rz*b*m,X/rx*.5,Y/ry*.5,Z/rz*.5,blend(k0,k1,o.kf?o.kf(i/nv):i/nv),o.heng,o.glo)); } g.push(e); }
    for(let i=0;i<nv;i++) for(let j=0;j<nu;j++){ const j2=(j+1)%nu; this.fir(g[i][j],g[i][j2],g[i+1][j2],g[i+1][j]); } }
  /* dreid form (potter, skåler) – profil [[r,y],…] nedenfra og opp */
  drei(pr,seg,k,o){ o=o||{}; const f=typeof k==='function'?k:()=>k, x=o.x||0,y=o.y||0,z=o.z||0;
    for(let i=0;i<pr.length-1;i++){ const [r0,y0]=pr[i],[r1,y1]=pr[i+1]; const dr=r1-r0,dy=y1-y0,l=Math.hypot(dr,dy)||1, nr=dy/l, ny=-dr/l, A=[],Bb=[];
      const ka=K(f(i,0)),kb=K(f(i,1));
      for(let j=0;j<=seg;j++){ const a=j/seg*Math.PI*2+(o.a0||0),c=Math.cos(a),s=Math.sin(a);
        A.push(this.pkt(x+c*r0,y+y0,z+s*r0,c*nr,ny,s*nr,ka,o.heng,o.glo)); Bb.push(this.pkt(x+c*r1,y+y1,z+s*r1,c*nr,ny,s*nr,kb,o.heng,o.glo)); }
      for(let j=0;j<seg;j++) this.fir(A[j],Bb[j],Bb[j+1],A[j+1]); } }
  /* kloss med avrundet kant */
  kloss(x,y,z,sx,sy,sz,k,o){ o=o||{}; const b=Math.min(o.fas==null?.025:o.fas,sx*.45,sy*.45,sz*.45), hx=sx/2,hy=sy/2,hz=sz/2; k=K(k);
    const kt=o.topp?K(o.topp):lys(k,1.06), ku=lys(k,.82), gl=this.m; let M=null;
    if(o.ry||o.rx||o.rz){ M=this.m.clone(); this.m=M.clone().multiply(new THREE.Matrix4().compose(V(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(o.rx||0,o.ry||0,o.rz||0,'YXZ')),V(1,1,1))); x=y=z=0; }
    const I={}; const P=(a,sx_,sy_,sz_)=>{ const nx=a===0?sx_:0,ny=a===1?sy_:0,nz=a===2?sz_:0;
      const kk=a===1?(sy_>0?kt:ku):blend(ku,k,.35+.65*(sy_>0?1:0));
      return I[a+','+sx_+','+sy_+','+sz_]=this.pkt(x+sx_*(a===0?hx:hx-b),y+sy_*(a===1?hy:hy-b),z+sz_*(a===2?hz:hz-b),nx,ny,nz,kk); };
    for(let a=0;a<3;a++) for(const u of [-1,1]) for(const v of [-1,1]) for(const w of [-1,1]) P(a,u,v,w);
    const g=(a,u,v,w)=>I[a+','+u+','+v+','+w];
    const F=(a,b_,c,d,n)=>{ // orienter etter ønsket retning
      const q=this.p,A=a*3,B=b_*3,C=c*3; const ux=q[B]-q[A],uy=q[B+1]-q[A+1],uz=q[B+2]-q[A+2],vx=q[C]-q[A],vy=q[C+1]-q[A+1],vz=q[C+2]-q[A+2];
      const N=[this.n[A]+this.n[B]+this.n[C],this.n[A+1]+this.n[B+1]+this.n[C+1],this.n[A+2]+this.n[B+2]+this.n[C+2]];
      const dot=(uy*vz-uz*vy)*N[0]+(uz*vx-ux*vz)*N[1]+(ux*vy-uy*vx)*N[2]; if(dot>=0) d==null?this.tri(a,b_,c):this.fir(a,b_,c,d); else d==null?this.tri(a,c,b_):this.fir(a,d,c,b_); };
    for(const s of [-1,1]){ F(g(0,s,-1,-1),g(0,s,1,-1),g(0,s,1,1),g(0,s,-1,1)); F(g(1,-1,s,-1),g(1,-1,s,1),g(1,1,s,1),g(1,1,s,-1)); F(g(2,-1,-1,s),g(2,1,-1,s),g(2,1,1,s),g(2,-1,1,s)); }
    for(const u of [-1,1]) for(const v of [-1,1]){ F(g(0,u,v,-1),g(0,u,v,1),g(1,u,v,1),g(1,u,v,-1)); F(g(0,u,-1,v),g(0,u,1,v),g(2,u,1,v),g(2,u,-1,v)); F(g(1,-1,u,v),g(1,1,u,v),g(2,1,u,v),g(2,-1,u,v)); }
    for(const u of [-1,1]) for(const v of [-1,1]) for(const w of [-1,1]) F(g(0,u,v,w),g(1,u,v,w),g(2,u,v,w));
    if(M) this.m=M; }
  /* firkantbjelke langs en kurve; side = retningen bjelken er bred i */
  bjelke(pk,br,ho,k,side){ k=K(k); side=side||V(1,0,0); const N=pk.length, rk=[];
    for(let i=0;i<N;i++){ const d=(i<N-1?pk[i+1].clone().sub(pk[Math.max(0,i-1)]):pk[i].clone().sub(pk[i-1])).normalize(), n=V().crossVectors(side,d).normalize(); rk.push([pk[i],n]); }
    const s=side.clone().normalize();
    [[1,1,-1,1,'n'],[-1,-1,1,-1,'-n'],[1,-1,1,1,'s'],[-1,1,-1,-1,'-s']].forEach(([a,b,c,d,t])=>{ let f0=null;
      rk.forEach(([p,n])=>{ const nn=t==='n'?n:t==='-n'?n.clone().negate():t==='s'?s:s.clone().negate(), kk=t==='n'?lys(k,1.06):t==='-n'?lys(k,.8):k;
        const A=p.clone().addScaledVector(s,a*br/2).addScaledVector(n,b*ho/2),B=p.clone().addScaledVector(s,c*br/2).addScaledVector(n,d*ho/2);
        const i0=this.pkt(A.x,A.y,A.z,nn.x,nn.y,nn.z,kk),i1=this.pkt(B.x,B.y,B.z,nn.x,nn.y,nn.z,kk);
        if(f0){ this.fir(f0[0],f0[1],i1,i0); this.fir(f0[0],i0,i1,f0[1]); } f0=[i0,i1]; }); });
    [0,N-1].forEach(i=>{ const [p,n]=rk[i], d=(i?pk[i].clone().sub(pk[i-1]):pk[0].clone().sub(pk[1])).normalize(); const q=[[1,1],[1,-1],[-1,-1],[-1,1]].map(([a,b])=>{ const A=p.clone().addScaledVector(s,a*br/2).addScaledVector(n,b*ho/2); return this.pkt(A.x,A.y,A.z,d.x,d.y,d.z,k); }); this.fir(q[0],q[1],q[2],q[3]); this.fir(q[0],q[3],q[2],q[1]); }); }
  /* luftig løvkule: mange små blader på en kule – brukes på trær, hekker og busker */
  lauv(x,y,z,rx,ry,rz,n,st,kf,R,o){ o=o||{};
    for(let i=0;i<n;i++){ const u=R()*2-1, a=R()*6.283, s=Math.sqrt(1-u*u), X=s*Math.cos(a),Y=u,Z=s*Math.sin(a); if(o.bunn!=null&&Y<o.bunn) continue;
      const r=.8+R()*.24, px=x+X*rx*r,py=y+Y*ry*r,pz=z+Z*rz*r, N=V(X/rx,Y/ry,Z/rz).normalize();
      const t=V(R()-.5,R()-.5,R()-.5).cross(N).normalize(), b=V().crossVectors(N,t), h=st*(.7+R()*.6), w=h*.62, k=K(kf(Y,R)), hv=o.heng==null?this.hng:o.heng;
      t.addScaledVector(N,(R()-.25)*.6).normalize();
      const nx=N.x+(R()-.5)*.35,ny=N.y+.15+(R()-.5)*.35,nz=N.z+(R()-.5)*.35, kl=lys(k,1.12);
      const A=this.pkt(px-t.x*h*.5,py-t.y*h*.5,pz-t.z*h*.5,nx,ny,nz,k,hv), B=this.pkt(px+b.x*w*.5,py+b.y*w*.5,pz+b.z*w*.5,nx,ny,nz,k,hv), C=this.pkt(px+t.x*h*.5,py+t.y*h*.5,pz+t.z*h*.5,nx,ny,nz,kl,hv), D=this.pkt(px-b.x*w*.5,py-b.y*w*.5,pz-b.z*w*.5,nx,ny,nz,k,hv);
      this.fir(A,B,C,D); } }
  geo(){ const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(this.p,3)); g.setAttribute('normal',new THREE.Float32BufferAttribute(this.n,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(this.c,3)); g.setAttribute('aEkstra',new THREE.Float32BufferAttribute(this.a,2)); g.setIndex(this.i); return g; }
}
DH.Bygger=Bygger;
/* myk kurve gjennom punkter */
DH.kurve=(pk,n)=>new THREE.CatmullRomCurve3(pk,false,'centripetal').getPoints(n);

/* brostein/heller: jitret Voronoi med avrundede kanter */
DH.heller=function(b,o){ const R=rng(o.fro||3), s=o.st, nx=Math.ceil(o.bx/s)+2, nz=Math.ceil(o.bz/s)+2, pk={}, S=(i,j)=>pk[i+','+j]||(pk[i+','+j]=[(i+.5+(R()-.5)*.72)*s-o.bx/2-s+o.x,(j+.5+(R()-.5)*.72)*s-o.bz/2-s+o.z]);
  for(let i=-1;i<=nx;i++)for(let j=-1;j<=nz;j++)S(i,j);
  for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){ const c=S(i,j); let po=[[c[0]-s*2,c[1]-s*2],[c[0]+s*2,c[1]-s*2],[c[0]+s*2,c[1]+s*2],[c[0]-s*2,c[1]+s*2]];
    const klipp=(mx,mz,dx,dz)=>{ const ut=[]; for(let q=0;q<po.length;q++){ const A=po[q],B=po[(q+1)%po.length],da=(A[0]-mx)*dx+(A[1]-mz)*dz,db=(B[0]-mx)*dx+(B[1]-mz)*dz; if(da<=0)ut.push(A); if((da<0&&db>0)||(da>0&&db<0)){ const t=da/(da-db); ut.push([A[0]+(B[0]-A[0])*t,A[1]+(B[1]-A[1])*t]); } } po=ut; };
    for(let a=-2;a<=2;a++)for(let d=-2;d<=2;d++){ if(!a&&!d)continue; const e=pk[(i+a)+','+(j+d)]; if(!e)continue; const dx=e[0]-c[0],dz=e[1]-c[1],l=Math.hypot(dx,dz)||1; klipp((c[0]+e[0])/2-dx/l*o.fuge/2,(c[1]+e[1])/2-dz/l*o.fuge/2,dx/l,dz/l); }
    if(o.kant){ klipp(o.x+o.bx/2,0,1,0);klipp(o.x-o.bx/2,0,-1,0);klipp(0,o.z+o.bz/2,0,1);klipp(0,o.z-o.bz/2,0,-1); }
    if(po.length<3) continue; let mx=0,mz=0; po.forEach(q=>{mx+=q[0];mz+=q[1];}); mx/=po.length;mz/=po.length; if(o.test&&!o.test(mx,mz)) continue;
    // rund av hjørnene
    const ru=[]; for(let q=0;q<po.length;q++){ const A=po[q],B=po[(q+1)%po.length]; ru.push([A[0]+(B[0]-A[0])*.18,A[1]+(B[1]-A[1])*.18],[A[0]+(B[0]-A[0])*.82,A[1]+(B[1]-A[1])*.82]); }
    let k=K(o.k[Math.floor(R()*o.k.length)]); k=lys(k,.93+R()*.14); if(o.tint) k=o.tint(k,mx,mz); const h=o.y+(R()-.5)*(o.ujevn||.015), M=b.pkt(mx,h+.012,mz,0,1,0,lys(k,1.05));
    const I=[],U=[],L=[]; ru.forEach(q=>{ const dx=q[0]-mx,dz=q[1]-mz,l=Math.hypot(dx,dz)||1,f=1-.05/l; I.push(b.pkt(mx+dx*f,h+.01,mz+dz*f,0,1,0,k)); U.push(b.pkt(q[0],h-.02,q[1],dx/l*.8,.6,dz/l*.8,lys(k,.8))); L.push(b.pkt(q[0],h-.1,q[1],dx/l,0,dz/l,lys(k,.5))); });
    const N=ru.length; for(let q=0;q<N;q++){ const w=(q+1)%N; b.tri(M,I[w],I[q]); b.fir(I[q],I[w],U[w],U[q]); b.fir(U[q],U[w],L[w],L[q]); } } };

/* ---------- materialer ---------- */
DH.U={ tid:{value:0}, vind:{value:.35}, sno:{value:0}, vaat:{value:0}, natt:{value:0} };
const STOY=`float h13(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float stoy(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h13(i),h13(i+vec3(1,0,0)),f.x),mix(h13(i+vec3(0,1,0)),h13(i+vec3(1,1,0)),f.x),f.y),mix(mix(h13(i+vec3(0,0,1)),h13(i+vec3(1,0,1)),f.x),mix(h13(i+vec3(0,1,1)),h13(i+vec3(1,1,1)),f.x),f.y),f.z);}`;
DH.STOY=STOY;
/* lyssonene i drivhuset: full sol foran, halvskygge i midten, skygge bakerst */
const SONE=`float sone(vec3 p){ float inne=step(abs(p.x),11.)*step(abs(p.z),6.5)*step(p.y,2.9); return 1.-inne*(.13*(1.-smoothstep(1.4,3.,p.z))+.24*(1.-smoothstep(-3.4,-1.9,p.z))); }`;
/* matt, malt overflate – alt av tre, stein og leire */
DH.matt=function(o){ o=o||{}; const m=new THREE.MeshStandardMaterial(Object.assign({vertexColors:true,roughness:.82,metalness:0},o.mat||{}));
  m.onBeforeCompile=s=>{ s.uniforms.uSno=DH.U.sno; s.uniforms.uVaat=DH.U.vaat; s.uniforms.uNatt=DH.U.natt;
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vVP; varying vec3 vVN; attribute vec2 aEkstra; varying float vGlo;')
      .replace('#include <fog_vertex>','#include <fog_vertex>\nvec4 wpp=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nwpp=instanceMatrix*wpp;\n#endif\nwpp=modelMatrix*wpp; vVP=wpp.xyz; vVN=normalize(mat3(modelMatrix)*objectNormal); vGlo=aEkstra.y;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vVP; varying vec3 vVN; varying float vGlo; uniform float uSno,uVaat,uNatt;\n'+STOY+SONE)
      .replace('#include <color_fragment>',`#include <color_fragment>
      float st=stoy(vVP*vec3(7.,3.,7.))*.6+stoy(vVP*19.)*.4; diffuseColor.rgb*=.90+.2*st; ${o.ute?'':'diffuseColor.rgb*=sone(vVP);'}
      ${o.ute?`diffuseColor.rgb*=1.-uVaat*.28; float sn=uSno*smoothstep(.25,.62,vVN.y+(stoy(vVP*2.3)-.5)*.5); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.91,.97),sn);`:''}`)
      .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>\n totalEmissiveRadiance+=diffuseColor.rgb*vGlo*(.35+uNatt*2.4);`); };
  m.customProgramCacheKey=()=>'matt'+(o.ute?1:0); return m; };
/* planter og løv: vaier i vinden, slipper lys gjennom, kan henge og gulne */
DH.plantemat=function(o){ o=o||{}; const m=new THREE.MeshStandardMaterial(Object.assign({vertexColors:true,side:THREE.DoubleSide,roughness:o.blank?.32:.62,metalness:0},o.mat||{}));
  const u=m.userData.u={ uTorr:{value:0}, uGul:{value:0}, uVar:{value:0}, uSk:{value:1}, uLauv:{value:new THREE.Color(1,1,1)}, uBland:{value:0}, uLauv2:{value:new THREE.Color(1,1,1)} };
  m.onBeforeCompile=s=>{ Object.assign(s.uniforms,u,{uTid:DH.U.tid,uVind:DH.U.vind,uSno:DH.U.sno,uNatt:DH.U.natt});
    s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>\nattribute vec2 aEkstra; uniform float uTid,uVind,uTorr,uSk; varying float vGlo; varying vec3 vVN; varying vec3 vVP;`)
     .replace('#include <begin_vertex>',`#include <begin_vertex>
      vec4 ank=modelMatrix*vec4(0.,0.,0.,1.);
      #ifdef USE_INSTANCING
      ank=modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.);
      #endif
      float hh=${o.ute?'(aEkstra.x>0.?max(0.,transformed.y)*.35:0.)':'max(0.,transformed.y)'}, fa=ank.x*1.3+ank.z*.9+transformed.x*${o.ute?'.7':'1.5'};
      transformed.y-=uTorr*aEkstra.x*.62+uTorr*hh*.10; transformed.x+=uTorr*hh*hh*.22; transformed.xz*=1.-uTorr*.12;
      transformed.x+=(sin(uTid*1.5+fa)+.5*sin(uTid*3.7+fa*2.3))*uVind*(hh*.045+aEkstra.x*.05);
      transformed.z+=cos(uTid*1.2+fa)*uVind*(hh*.03+aEkstra.x*.03);
      vGlo=aEkstra.y;`)
     .replace('#include <fog_vertex>',`#include <fog_vertex>\nvec4 wpp=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nwpp=instanceMatrix*wpp;\n#endif\nvVP=(modelMatrix*wpp).xyz; vVN=normalize(mat3(modelMatrix)*objectNormal);`);
    s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>\nuniform float uGul,uVar,uSno,uNatt,uBland,uTorr; uniform vec3 uLauv,uLauv2; varying float vGlo; varying vec3 vVN; varying vec3 vVP;\n`+STOY+SONE)
     .replace('#include <color_fragment>',`#include <color_fragment>
      ${o.ute?`float gr=dot(diffuseColor.rgb,vec3(.3,.6,.1)); float v1=stoy(vVP*.55+3.); gr*=.80+.26*stoy(vVP*4.)+.14*stoy(vVP*17.); diffuseColor.rgb=mix(diffuseColor.rgb,mix(uLauv,uLauv2,smoothstep(.3,.7,v1))*gr*4.2,uBland);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.88,.93,.98),uSno*smoothstep(.1,.55,vVN.y+(stoy(vVP*3.)-.5)*.5));`
      :`float lum=dot(diffuseColor.rgb,vec3(.3,.6,.1)); float fl=smoothstep(.42,.62,stoy(vVP*16.));
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.15,.82,.22)*(lum*.9+.10),uGul*(.45+.55*fl));
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.34,.22,.11)*(lum*1.6+.35),uVar); diffuseColor.rgb*=sone(vVP);`}`)
     .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>\n totalEmissiveRadiance+=diffuseColor.rgb*vGlo*(.45+uNatt*1.8)*(1.-uVar);`)
     .replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
      #if NUM_DIR_LIGHTS>0
      { float bak=saturate(dot(-geometryNormal,directionalLights[0].direction)); reflectedLight.directDiffuse+=diffuseColor.rgb*directionalLights[0].color*bak*${o.ute?'.10':'.12'}; }
      #endif`); };
  m.customProgramCacheKey=()=>'plante'+(o.ute?1:0); return m; };
})();
