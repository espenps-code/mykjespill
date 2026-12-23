/* =====================================================================
   DRIVHUSET – verden.js
   Drivhuset, hagen, himmelen, lyset, været og årstidene.
   Mål: 1 = omtrent en meter. x = bredde, z = dybde (pluss = mot deg).
   ===================================================================== */
"use strict";
(function(){
const {V,K,blend,lys,rng,Bygger,kurve,glatt,klem,U}=DH, PI=Math.PI, T2=PI*2;
const HX=11, HZ=6.5, MUR=.92, TAKF=3.0;                 // halv lengde/dybde, murhøyde, takfot
DH.HX=HX; DH.HZ=HZ;
const TAKP=[[HZ,TAKF],[6.22,4.05],[5.25,5.1],[3.3,6.05],[0,6.85]];
const takK=kurve(TAKP.map(([z,y])=>V(0,y,z)),20);
DH.takY=z=>{ z=Math.abs(z); if(z>HZ) return -9; for(let i=0;i<takK.length-1;i++){ const a=takK[i],b=takK[i+1]; if(z<=a.z+1e-6&&z>=b.z-1e-6) return a.y+(b.y-a.y)*((a.z-z)/((a.z-b.z)||1)); } return 6.85; };

/* ---------- plassene: 25 potter inne, 16 plasser i bedene ute ---------- */
const INNE=[]; (function(){ const s=[],h=[],k=[]; for(let i=0;i<5;i++) [1,-1].forEach(g=>s.push([g*(2.75+i*1.55),4.55,'sol'])); for(let i=0;i<4;i++) [-1,1].forEach(g=>h.push([g*(3.15+i*1.55),.3,'halv'])); [0,-1,1,-2,2,-3,3].forEach(i=>k.push([i*1.55,-4.75,'skygge']));
  'SSSHHKSHSKHSKHSSHKSHKSHKK'.split('').forEach(b=>INNE.push((b==='S'?s:b==='H'?h:k).shift())); })();
DH.PLASS=INNE.map(([x,z,l])=>({x,z,y:.86,lys:l,bed:false}));
[[-1,10.6],[1,10.6],[-1,14],[1,14]].forEach(([g,z])=>{ for(let i=0;i<4;i++) DH.PLASS.push({x:g*(3.4+i*1.5),z,y:.24,lys:'sol',bed:true}); });
DH.ANTINNE=25;

/* ---------- hindre for gartneren ---------- */
const HIND=DH.HIND=[]; const hinder=(x,z,w,d)=>HIND.push([x-w/2,x+w/2,z-d/2,z+d/2]);

const VE=DH.verden={};
VE.start=function(canvas){
  const lav=VE.lav=/[?&]lav/.test(location.search);
  const re=VE.re=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
  re.shadowMap.enabled=true; re.shadowMap.type=THREE.PCFShadowMap; re.toneMapping=THREE.NeutralToneMapping; re.toneMappingExposure=1.0;
  const sc=VE.sc=new THREE.Scene(); sc.fog=new THREE.Fog('#cfe6e6',48,150);
  VE.kam=new THREE.PerspectiveCamera(30,1,.3,420);
  const mi=VE.mi=DH.matt(), mu=VE.mu=DH.matt({ute:1});
  /* ----- himmel ----- */
  const hu=VE.hu={topp:{value:new THREE.Color('#4fa3d9')},hor:{value:new THREE.Color('#d7eeea')},sol:{value:V(0,1,0)},solK:{value:new THREE.Color('#fff2cf')},natt:{value:0},sky:{value:.4},skyK:{value:new THREE.Color('#ffffff')},tid:U.tid};
  const himmel=new THREE.Mesh(new THREE.SphereGeometry(260,32,20),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:hu,
    vertexShader:'varying vec3 d; void main(){ d=normalize(position); vec4 p=projectionMatrix*modelViewMatrix*vec4(position,1.); gl_Position=p.xyww; }',
    fragmentShader:'varying vec3 d; uniform vec3 topp,hor,sol,solK,skyK; uniform float natt,sky,tid;\n'+DH.STOY+`
    void main(){ vec3 n=normalize(d); float y=max(n.y,0.); vec3 c=mix(hor,topp,pow(smoothstep(0.,.75,y),.7)); float s=max(dot(n,sol),0.);
      c+=solK*(pow(s,900.)*6.+pow(s,28.)*.22+pow(s,5.)*.10)*(1.-natt*.7);
      vec2 q=n.xz/(n.y+.18)*1.5+vec2(tid*.006,0.); float f=stoy(vec3(q,1.))*.5+stoy(vec3(q*2.1,4.))*.27+stoy(vec3(q*4.3,8.))*.15+stoy(vec3(q*8.7,2.))*.08;
      float m=smoothstep(.62-sky*.42,.80-sky*.30,f)*smoothstep(.02,.2,n.y); c=mix(c,skyK*(.80+.25*smoothstep(.4,.8,f)),m*.92);
      float st=step(.9965,h13(floor(n*170.)))*natt*(1.-m)*smoothstep(.05,.3,n.y); c+=vec3(st)*(.6+.4*sin(tid*3.+n.x*90.));
      gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`})); himmel.renderOrder=-5; himmel.frustumCulled=false; sc.add(himmel); VE.himmel=himmel;
  /* ----- omgivelseslys (speiles svakt i blader og glass) ----- */
  { const es=new THREE.Scene(); es.add(new THREE.Mesh(new THREE.SphereGeometry(10,24,16),new THREE.ShaderMaterial({side:THREE.BackSide,vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 d;void main(){vec3 n=normalize(d);vec3 c=n.y>0.?mix(vec3(1.05,1.08,1.0),vec3(.42,.66,.92),pow(n.y,.6)):mix(vec3(.62,.60,.44),vec3(.26,.27,.16),pow(-n.y,.5));c+=vec3(1.,.85,.6)*pow(max(dot(n,normalize(vec3(.5,.7,.6))),0.),18.)*4.;gl_FragColor=vec4(c,1.);}'})));
    const pg=new THREE.PMREMGenerator(re); sc.environment=pg.fromScene(es,.03).texture; pg.dispose(); }
  VE.hemi=new THREE.HemisphereLight('#dff0ff','#8f9a5a',.8); sc.add(VE.hemi);
  const sol=VE.sol=new THREE.DirectionalLight('#fff0d2',3); sol.castShadow=true; sol.shadow.mapSize.set(2048,2048); Object.assign(sol.shadow.camera,{left:-17,right:17,top:15,bottom:-15,near:5,far:75}); sol.shadow.normalBias=.035; sol.shadow.bias=-.0006; sol.shadow.radius=2.2; sc.add(sol,sol.target); sol.target.position.set(0,0,3.5);
  VE.lamper=[-5.6,5.6].map(x=>{ const l=new THREE.PointLight('#ffb765',0,14,1.6); l.position.set(x,3.6,.6); sc.add(l); return l; });

  bygg(sc,mi,mu); hage(sc,mi,mu); vaer(sc);
};

/* ====================== DRIVHUSET ====================== */
function legg(sc,b,m,o){ o=o||{}; const e=new THREE.Mesh(b.geo?b.geo():b,m); e.castShadow=o.kast!==false; e.receiveShadow=o.motta!==false; sc.add(e); return e; }
const TRE=['#c4925c','#b98853','#cd9f6b'], T1='#ab7644', MURK=['#a9a294','#bcb5a6','#968f83','#c7bfae','#a59a86'];
function bygg(sc,mi,mu){
  const R=rng(11);
  /* --- grunnmur, gulv og kneemur --- */
  { const b=new Bygger(); b.kloss(0,-.32,0,HX*2+.7,.52,HZ*2+.7,'#75684f',{fas:.05}); // plate
    DH.heller(b,{x:0,z:0,bx:HX*2-.35,bz:HZ*2-.35,st:.98,fuge:.055,y:.0,k:['#a8977b','#a08e72','#b1a186','#9a886d','#a99574'],kant:1,fro:4});
    const mur=(x0,z0,x1,z1)=>{ const L=Math.hypot(x1-x0,z1-z0),ry=-Math.atan2(z1-z0,x1-x0); for(let r=0;r<3;r++){ let t=r%2?-.2:0; while(t<L-.02){ let w=.42+R()*.42; const a=Math.max(0,t); let e=Math.min(L,t+w); if(L-e<.2) e=L; const m=(a+e)/2/L; b.kloss(x0+(x1-x0)*m,-.08+r*.295+.147,z0+(z1-z0)*m,e-a-.025,.275,.36+R()*.05,lys(MURK[Math.floor(R()*5)],.92+R()*.16),{ry,fas:.05}); t=e; } } b.kloss((x0+x1)/2,MUR-.03,(z0+z1)/2,L+.1,.09,.5,'#d6cdb9',{ry,fas:.03}); };
    mur(-HX,-HZ,HX,-HZ); mur(-HX,-HZ+.2,-HX,HZ-.2); mur(HX,-HZ+.2,HX,HZ-.2); mur(-HX,HZ,-1.5,HZ); mur(1.5,HZ,HX,HZ);
    b.kloss(0,-.05,HZ+.1,3,.16,.9,'#b9ae98'); b.kloss(0,-.12,HZ+.85,3.6,.16,.8,'#a89d88');  // trapp
    legg(sc,b,mi); }
  /* --- bindingsverk i seks grupper som kan tones bort når de står i veien --- */
  const gr=VE.grupper={}; const ny=(n,p,nr)=>gr[n]={t:new Bygger(),g:new Bygger(),s:new Bygger(),p:V(...p),n:V(...nr).normalize(),a:1,maal:1};
  ny('for',[0,0,HZ],[0,0,1]); ny('bak',[0,0,-HZ],[0,0,-1]); ny('tf',[0,6.85,0],[0,6.5,3.85]); ny('tb',[0,6.85,0],[0,6.5,-3.85]); ny('ve',[-HX,0,0],[-1,0,0]); ny('ho',[HX,0,0],[1,0,0]);
  const RIB=[-8.6,-6.2,-3.8,-1.45,1.45,3.8,6.2,8.6], tk=i=>TRE[Math.abs(i|0)%3];
  const bue=z=>takK.map(p=>V(0,p.y,p.z*z));
  const bd=(b,s,...a)=>{ b.bjelke(...a); s.bjelke(...a); };
  [[1,'for','tf'],[-1,'bak','tb']].forEach(([z,vg,tg])=>{ const w=gr[vg],t=gr[tg];
    RIB.forEach((x,i)=>{ bd(w.t,w.s,[V(x,MUR,z*HZ),V(x,TAKF,z*HZ)],.2,.2,tk(i)); bd(t.t,t.s,bue(z).map(p=>V(x,p.y,p.z)),.17,.2,tk(i+1)); });
    // sprosser
    const alle=[-HX,...RIB,HX]; for(let i=0;i<alle.length-1;i++){ const a=alle[i],c=alle[i+1]; if(z>0&&i===4) continue; const n=Math.round((c-a)/.8); for(let j=1;j<n;j++){ const x=a+(c-a)*j/n; bd(w.t,w.s,[V(x,MUR,z*HZ),V(x,TAKF,z*HZ)],.06,.06,'#d3ab77'); } }
    for(let i=0;i<alle.length-1;i++){ const a=alle[i],c=alle[i+1], n=Math.round((c-a)/.8); for(let j=1;j<n;j++){ const x=a+(c-a)*j/n; bd(t.t,t.s,bue(z).map(p=>V(x,p.y,p.z)),.05,.06,'#d3ab77'); } }
    const sd=V(0,0,1); if(z<0){ bd(w.t,w.s,[V(-HX,2.05,z*HZ),V(HX,2.05,z*HZ)],.08,.08,'#d3ab77',sd); } else [[-HX,-1.45],[1.45,HX]].forEach(([a,c])=>bd(w.t,w.s,[V(a,2.05,HZ),V(c,2.05,HZ)],.08,.08,'#d3ab77',sd));
    bd(w.t,w.s,[V(-HX,TAKF,z*HZ),V(HX,TAKF,z*HZ)],.24,.2,T1,sd);
    [6,11,15].forEach(i=>{ const p=takK[i]; bd(t.t,t.s,[V(-HX,p.y,p.z*z),V(HX,p.y,p.z*z)],.12,.12,'#c58c4e',sd); });
    // glass
    const G=(b,x0,x1,pk)=>{ for(let i=0;i<pk.length-1;i++){ const p=pk[i],q=pk[i+1], n=V(0,-(q.z-p.z),(q.y-p.y)).normalize().multiplyScalar(z>0?1:1); if(n.z*z<0||n.y<0) n.negate(); const A=b.pkt(x0,p.y,p.z,n.x,n.y,n.z,[1,1,1]),B=b.pkt(x1,p.y,p.z,n.x,n.y,n.z,[1,1,1]),C=b.pkt(x1,q.y,q.z,n.x,n.y,n.z,[1,1,1]),D=b.pkt(x0,q.y,q.z,n.x,n.y,n.z,[1,1,1]); b.fir(A,B,C,D); } };
    G(t.g,-HX,HX,bue(z)); if(z<0) G(w.g,-HX,HX,[V(0,MUR,z*HZ),V(0,TAKF,z*HZ)]); else { G(w.g,-HX,-1.45,[V(0,MUR,HZ),V(0,TAKF,HZ)]); G(w.g,1.45,HX,[V(0,MUR,HZ),V(0,TAKF,HZ)]); }
  });
  { const b=gr.tb; bd(b.t,b.s,[V(-HX-.15,6.88,0),V(HX+.15,6.88,0)],.26,.3,T1,V(0,0,1)); for(let x=-HX;x<=HX+.01;x+=1.1){ b.t.kule(x,7.17,0,.055,.1,.055,'#e0b06f',{nu:8,nv:6}); } [-HX,HX].forEach(x=>{ b.t.ror([V(x,7,0),V(x,7.75,0)],.06,.015,{k0:T1,k1:'#e7bd7c',seg:7,lokk:.04}); b.t.kule(x,7.3,0,.12,.12,.12,'#e0b06f'); }); }
  [[-1,'ve'],[1,'ho']].forEach(([s,n])=>{ const w=gr[n],x=s*HX, sd=V(1,0,0); [1,-1].forEach(z=>{ bd(w.t,w.s,[V(x,MUR,z*HZ),V(x,TAKF,z*HZ)],.26,.26,T1); bd(w.t,w.s,bue(z).map(p=>V(x,p.y,p.z)),.24,.26,T1); });
    [-4.4,-2.2,0,2.2,4.4].forEach(z=>bd(w.t,w.s,[V(x,MUR,z),V(x,DH.takY(z),z)],.14,.14,'#c58c4e',sd)); [-5.5,-3.3,-1.1,1.1,3.3,5.5].forEach(z=>bd(w.t,w.s,[V(x,MUR,z),V(x,DH.takY(z),z)],.05,.06,'#d3ab77',sd));
    bd(w.t,w.s,[V(x,TAKF,-HZ),V(x,TAKF,HZ)],.2,.2,T1,sd); bd(w.t,w.s,[V(x,2.05,-HZ),V(x,2.05,HZ)],.08,.08,'#d3ab77',sd); bd(w.t,w.s,[V(x,4.75,-5.55),V(x,4.75,5.55)],.1,.1,'#d3ab77',sd);
    const N=26; let f=null; for(let i=0;i<=N;i++){ const z=-HZ+2*HZ*i/N, A=w.g.pkt(x,MUR,z,s,0,0,[1,1,1]),B=w.g.pkt(x,DH.takY(z),z,s,0,0,[1,1,1]); if(f) w.g.fir(f[0],A,B,f[1]); f=[A,B]; } });
  /* --- inngangen --- */
  { const w=gr.for, y0=TAKF; [-1.45,1.45].forEach(x=>{ bd(w.t,w.s,[V(x,-.1,HZ),V(x,3.2,HZ)],.24,.24,T1); bd(w.t,w.s,[V(x,-.15,HZ+1.15),V(x,2.75,HZ+1.15)],.16,.16,T1); w.t.kloss(x,2.72,HZ+.6,.14,.16,1.4,T1); });
    w.t.kloss(0,2.75,HZ+1.15,3.2,.18,.16,T1); [-1,1].forEach(s=>{ for(let i=0;i<5;i++){ const t=i/5; w.t.kloss(s*(1.78-t*1.66-.17),2.86+t*.98+.12,HZ+.6,.44,.05,1.75,i%2?'#6f8f5e':'#7d9d69',{rz:-s*.533,fas:.012}); } bd(w.t,w.s,[V(s*1.7,2.85,HZ+1.38),V(0,3.87,HZ+1.38)],.1,.14,T1,V(0,0,1)); });
    w.t.kloss(0,3.9,HZ+.6,.16,.14,1.8,T1);
    [-1,1].forEach(s=>{ const M=new THREE.Matrix4().compose(V(s*1.33,0,HZ+.1),new THREE.Quaternion().setFromAxisAngle(V(0,1,0),s*-1.25),V(1,1,1)); w.t.m=M; w.g.m=M; const X=-s; [[.06,.1],[1.2,.1]].forEach(([x])=>w.t.kloss(X*x,1.32,0,.12,2.56,.07,'#5f8f6a')); [.12,.95,2.55].forEach((y,i)=>w.t.kloss(X*.63,y,0,1.2,i===0?.2:.12,.07,'#5f8f6a')); w.t.kloss(X*.63,.53,0,1.04,.72,.045,'#79a681'); w.t.kule(X*1.14,1.25,.07,.04,.04,.04,'#e3b04b');
      const q=[[.1,1],[1.16,1],[1.16,2.5],[.1,2.5]].map(([x,y])=>w.g.pkt(X*x,y,0,0,0,1,[1,1,1])); w.g.fir(...q); w.t.null(); w.g.null(); }); }
  const glass=o=>{ const m=new THREE.MeshStandardMaterial({color:'#bfe9e2',transparent:true,opacity:1,roughness:.08,metalness:.1,side:THREE.DoubleSide,depthWrite:false,envMapIntensity:1.6}); m.userData.a={value:1};
    m.onBeforeCompile=s=>{ s.uniforms.uA=m.userData.a; s.uniforms.uSno=U.sno; s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vVP; varying vec3 vVN;').replace('#include <fog_vertex>','#include <fog_vertex>\nvVP=(modelMatrix*vec4(transformed,1.)).xyz; vVN=normal;');
      s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform float uA,uSno; varying vec3 vVP; varying vec3 vVN;\n'+DH.STOY).replace('#include <opaque_fragment>',`float fr=pow(1.-abs(dot(normalize(vViewPosition),normal)),2.5); float stripe=smoothstep(.72,.9,stoy(vec3(vVP.x*.9+vVP.y*.7+vVP.z*.4,1.,3.)))*.10;
        diffuseColor.a=(.13+.5*fr+stripe*1.3)*uA; float sn=uSno*smoothstep(.35,.6,abs(vVN.y)*.8+(stoy(vVP*vec3(1.1,1.1,2.))-.5)*.9)*step(3.05,vVP.y); outgoingLight=mix(outgoingLight,vec3(.86,.92,1.)*(.35+.65*length(outgoingLight)),sn*.9); diffuseColor.a=mix(diffuseColor.a,.93*uA,sn);
        #include <opaque_fragment>`); }; return m; };
  const usyn=new THREE.MeshBasicMaterial({colorWrite:false,depthWrite:false});
  for(const n in gr){ const g=gr[n]; g.mt=DH.matt(); g.mg=glass(); g.mt.transparent=false; g.tre=legg(sc,g.t,g.mt,{kast:false}); g.glass=legg(sc,g.g,g.mg,{kast:false,motta:false}); g.glass.renderOrder=3; const sk=legg(sc,g.s,usyn,{motta:false}); sk.renderOrder=-9; }
  /* skilt over døra */
  { const c=document.createElement('canvas'); c.width=512;c.height=128; const x=c.getContext('2d'); const tegn=()=>{ x.fillStyle='#2f5a45';x.fillRect(0,0,512,128); x.strokeStyle='#e9c77f';x.lineWidth=6;x.strokeRect(12,12,488,104); x.fillStyle='#fff3d2';x.font='66px Caprasimo, serif';x.textAlign='center';x.textBaseline='middle';x.fillText('Drivhuset',256,68); }; tegn(); const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=8; if(document.fonts) document.fonts.load('66px Caprasimo').then(()=>{tegn();t.needsUpdate=true;}).catch(()=>{});
    const b=new Bygger(); b.kloss(0,0,0,1.9,.52,.07,'#8a5a30'); const s=new THREE.Group(); s.add(new THREE.Mesh(b.geo(),gr.for.mt)); const f=new THREE.Mesh(new THREE.PlaneGeometry(1.8,.45),new THREE.MeshStandardMaterial({map:t,roughness:.6})); f.position.z=.042; s.add(f); s.position.set(0,2.98,HZ+1.45); s.rotation.x=-.06; sc.add(s); gr.for.ekstra=[s]; }

  /* --- dyrkebenker --- */
  { const b=new Bygger(); const benk=(x,z,L,k)=>{ const d=1.12; for(let i=0;i<5;i++) b.kloss(x,.8,z-d/2+.115+i*.223,L,.07,.2,lys(TRE[i%3],.95+R()*.1),{fas:.015}); [-1,1].forEach(s=>{ b.kloss(x,.71,z+s*(d/2-.05),L-.04,.13,.07,'#a56c37'); [-1,1].forEach(q=>b.kloss(x+q*(L/2-.16),.36,z+s*(d/2-.12),.11,.74,.11,'#a56c37')); }); b.kloss(x,.22,z,L-.3,.05,d-.25,'#b98046'); hinder(x,z,L,d);
        // småting på hylla under
        let q=-L/2+.6; while(q<L/2-.5){ const v=R(); if(v<.4){ b.drei([[.0,0],[.11,0],[.15,.2],[.17,.2],[.17,.25],[.0,.25]],12,'#c9683c',{x:x+q,y:.245,z:z+(R()-.5)*.5}); } else if(v<.6){ b.kloss(x+q,.4,z,.5,.3,.42,'#c79a5e',{fas:.02}); b.kloss(x+q,.56,z,.42,.03,.34,'#4a3120'); } else if(v<.72){ b.sett(x+q,.25,z,R()*3); b.drei([[0,0],[.17,0],[.19,.12],[.16,.36],[.10,.44],[0,.42]],10,i=>i>3?'#8f7a4e':'#c8b07c'); b.null(); } q+=.55+R()*.5; } };
    benk(-5.85,4.55,7.4); benk(5.85,4.55,7.4); benk(-5.475,.3,5.9); benk(5.475,.3,5.9); benk(0,-4.75,11.2);
    /* pergola med klatreplante over skyggebenken */
    [-5.9,-2,2,5.9].forEach(x=>{ [-5.75,-3.75].forEach(z=>b.kloss(x,1.35,z,.13,2.7,.13,'#8a5d33')); b.kloss(x,2.75,-4.75,.12,.16,2.6,'#8a5d33'); }); [-5.75,-3.75].forEach(z=>b.kloss(0,2.62,z,12.4,.15,.1,'#8a5d33')); for(let x=-5.6;x<5.8;x+=.7) b.kloss(x,2.87,-4.75,.06,.07,2.7,'#a5733f');
    /* verksted- og frøbenk i hjørnene bak */
    [-8.55,8.55].forEach(x=>{ b.kloss(x,1.0,-4.9,2.7,.1,1.1,'#b37a42',{fas:.03}); b.kloss(x,.5,-4.9,2.5,.92,.94,x<0?'#5f8f6a':'#c98d4f',{fas:.02}); for(let i=-1;i<=1;i++) b.kloss(x+i*.8,.5,-4.42,.7,.74,.03,x<0?'#79a681':'#dba968',{fas:.01}); hinder(x,-4.9,2.7,1.1); [-1.25,1.25].forEach(d=>b.kloss(x+d,1.75,-5.35,.1,1.6,.1,'#8a5d33')); [1.75,2.35].forEach(y=>b.kloss(x,y,-5.3,2.6,.06,.4,'#b37a42')); });
    // frøposer + glass i hylla til venstre
    const fk=['#e2574c','#f2b632','#4a9d6a','#7c6ad6','#e98ab4','#3f8fbf']; for(let r=0;r<2;r++) for(let i=0;i<8;i++) b.kloss(-9.6+i*.3,[1.78,2.38][r]+.15,-5.24,.2,.29,.04,fk[(i*3+r*2)%6],{rx:-.12,fas:.01,ry:(R()-.5)*.2}); for(let i=0;i<4;i++) b.kloss(-9.5+i*.42,1.12+.12,-4.72,.3,.25,.3,['#d8b071','#c79a5e'][i%2],{fas:.02}); for(let i=0;i<4;i++) b.kule(-9.5+i*.42,1.37,-4.72,.12,.06,.12,['#e9dcc0','#8a5a34','#d98b3a','#3b2a1a'][i],{nu:10,nv:5});
    b.kloss(-7.7,1.12,-4.75,.44,.14,.32,'#d9a441',{fas:.03}); b.kloss(-7.7,1.27,-4.83,.36,.18,.12,'#e8bd62',{fas:.03}); // kasse
    // verktøy til høyre
    b.drei([[0,0],[.16,0],[.17,.26],[.155,.26],[.15,.05],[0,.05]],14,'#5e9ab0',{x:8,y:1.05,z:-4.8}); b.ror([V(8.0,1.28,-4.8),V(7.75,1.2,-4.6),V(7.6,1.42,-4.5)],.025,.02,{k0:'#5e9ab0'}); for(let i=0;i<3;i++) b.drei([[0,0],[.10,0],[.14,.19],[.16,.19],[.16,.24],[0,.24]],12,'#c9683c',{x:9.3,y:1.05+i*.09,z:-4.85}); b.kloss(8.7,1.1,-4.7,.36,.1,.24,'#d8473c',{fas:.03});
    for(let i=0;i<5;i++) b.drei([[0,0],[.09,0],[.09,.2],[.05,.24],[.05,.29],[0,.29]],9,['#74b7a5','#d7a13f','#a7cfd6','#b46a4a','#8fae62'][i],{x:7.55+i*.45,y:1.78,z:-5.28}); for(let i=0;i<3;i++) b.kloss(7.8+i*.75,2.5,-5.3,.42,.24,.26,['#c79a5e','#5f8f6a','#c79a5e'][i],{fas:.03});
    legg(sc,b,mi);
    const v=new Bygger(), Q=rng(8); v.hng=.12; for(let i=0;i<26;i++){ const x=-6+12*i/25; v.lauv(x,2.98+Q()*.12,-4.75+(Q()-.5)*1.7,.62,.24,.72,46,.2,(Y,q)=>blend('#24693a',q()>.6?'#6fbf55':'#3f9147',glatt(-.8,.8,Y)),Q); } for(let i=0;i<34;i++){ const x=-6.1+12.2*Q(), z=Q()>.5?-3.7:-5.8; for(let k=0;k<5;k++) v.blad({pos:V(x+Math.sin(k)*.05,2.75-k*.13,z),yaw:k*2.3+Q(),len:.17,br:.12,form:'hjerte',opp:0,bend:1,k0:'#2c7a3f',k1:'#6cbf59',nl:4,heng:.1+k*.05}); }
    VE.innmat=DH.plantemat(); legg(sc,v,VE.innmat); }
  VE.staa={butikk:V(-8.55,0,-3.75),verk:V(8.55,0,-3.75)};
  /* --- lysskilt: sol, halvskygge, skygge --- */
  [['sol',1.75,5.32],['sol',-1.75,5.32],['halv',2.25,1.1],['halv',-2.25,1.1],['skygge',5.95,-3.55],['skygge',-5.95,-3.55]].forEach(([l,x,z])=>{ const c=document.createElement('canvas'); c.width=c.height=128; const g=c.getContext('2d'); g.beginPath();g.arc(64,64,62,0,T2);g.fillStyle='#fffaf0';g.fill();g.beginPath();g.arc(64,64,55,0,T2);g.fillStyle={sol:'#ffd25a',halv:'#9ed3c6',skygge:'#5f7fa8'}[l];g.fill(); g.save(); if(l==='skygge'){ g.fillStyle='#fffaf0';g.beginPath();g.arc(64,64,30,0,T2);g.fill();g.fillStyle='#5f7fa8';g.beginPath();g.arc(77,56,26,0,T2);g.fill(); } else { g.strokeStyle='#fffaf0';g.lineWidth=7;g.lineCap='round'; for(let i=0;i<8;i++){ const a=i/8*T2; if(l==='halv'&&Math.cos(a)>.1) continue; g.beginPath();g.moveTo(64+Math.cos(a)*32,64+Math.sin(a)*32);g.lineTo(64+Math.cos(a)*43,64+Math.sin(a)*43);g.stroke(); } g.fillStyle='#fffaf0';g.beginPath();g.arc(64,64,22,0,T2);g.fill(); if(l==='halv'){ g.fillStyle='#5d9a90';g.beginPath();g.arc(64,64,22,-PI/2,PI/2);g.fill(); } } g.restore();
    const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; const m=new THREE.Mesh(new THREE.CircleGeometry(.23,28),new THREE.MeshStandardMaterial({map:t,roughness:.35,side:THREE.DoubleSide})); m.position.set(x,1.32,z+.03); m.rotation.x=-.35; m.castShadow=true; sc.add(m); const b=new Bygger(); b.ror([V(x,0,z),V(x,1.3,z)],.022,.022,{k0:'#4c6a58'}); legg(sc,b,mi); });
  /* --- hengelamper --- */
  { const b=new Bygger(), gl=new Bygger(); [-7.4,-3.7,0,3.7,7.4].forEach(x=>{ b.ror([V(x,6.8,0),V(x,4.55,0)],.012,.012,{k0:'#3b4a40',seg:4}); b.drei([[.0,.32],[.05,.3],[.20,.14],[.22,.0],[.2,.0],[.04,.26]],16,'#3f6a55',{x,y:4.25,z:0}); gl.kule(x,4.27,0,.095,.12,.095,'#ffe0a0',{glo:2.6}); }); legg(sc,b,mi,{kast:false}); legg(sc,gl,mi,{kast:false,motta:false}); }
  // søyler på utsiden av mur = hindre håndteres i DH.gaa
}

/* ====================== HAGEN ====================== */
DH.iHus=(x,z)=>Math.abs(x)<HX&&Math.abs(z)<HZ;
function terreng(x,z){ const r=Math.hypot(x,z*1.05); let h=0; const u=glatt(27,62,r); h+=u*(3.2+2.6*Math.sin(x*.07+1)+2.2*Math.cos(z*.06+x*.03)); h-=glatt(26,60,-z)*glatt(-60,-20,-Math.abs(x)*.8)*(9.5+u*3); return -.13+h; }
function hage(sc,mi,mu){
  const R=rng(21);
  const LM=n=>VE[n]=DH.plantemat({ute:1}); const mb=LM('mBakke'),mg=LM('mGress'),mt=LM('mTre'),mh=LM('mHekk'); VE.mBlom=DH.plantemat({ute:1});
  [mb,mg,mt,mh].forEach(m=>m.userData.u.uBland.value=1); mb.side=THREE.FrontSide;
  /* bakke */
  { const g=new THREE.PlaneGeometry(260,260,84,84).rotateX(-PI/2), p=g.attributes.position, c=[],e=[]; for(let i=0;i<p.count;i++){ let x=p.getX(i),z=p.getZ(i); const f=v=>Math.sign(v)*Math.pow(Math.abs(v)/130,1.7)*130; x=f(x);z=f(z); p.setXYZ(i,x,terreng(x,z),z); const k=.20+.035*Math.sin(x*.9)*Math.cos(z*.8)+.02*R(); c.push(k,k,k); e.push(0,0); } g.setAttribute('color',new THREE.Float32BufferAttribute(c,3)); g.setAttribute('aEkstra',new THREE.Float32BufferAttribute(e,2)); g.computeVertexNormals(); const m=new THREE.Mesh(g,mb); m.receiveShadow=true; sc.add(m); }
  /* sjø og fjell */
  const sjo=new THREE.Mesh(new THREE.PlaneGeometry(600,300).rotateX(-PI/2),new THREE.MeshStandardMaterial({color:'#3f8fa6',roughness:.18,metalness:.1})); sjo.position.set(0,-4.6,-170); sc.add(sjo); VE.sjo=sjo;
  VE.fjell=[[205,24,.0,5],[150,13,2.2,8]].map(([r,h,f,q])=>{ const N=220,p=[],ix=[]; for(let i=0;i<=N;i++){ const a=i/N*T2, bak=glatt(-.2,.7,-Math.sin(a)); const y=h*(.30+.70*bak)*(.62+.26*Math.sin(a*q+f)+.16*Math.sin(a*q*2.7+f*3)+.08*Math.sin(a*q*6.1+1)+.045*Math.sin(a*q*13)); p.push(Math.cos(a)*r,y,Math.sin(a)*r,Math.cos(a)*r,-9,Math.sin(a)*r); if(i<N){ const k=i*2; ix.push(k,k+1,k+3,k,k+3,k+2); } } const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(p,3)); g.setIndex(ix); const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({side:THREE.DoubleSide,fog:false})); m.renderOrder=-4; sc.add(m); return m.material; });
  /* steinlagt sti og plass */
  { const b=new Bygger(), sti=(x,z)=>{ if(Math.abs(z-12.3)<.8&&Math.abs(x)<9.6) return true; const cx=Math.sin((z-8)*.16)*.9*glatt(15,20,z); return (z>7&&z<26.5&&Math.abs(x-cx)<1.45); }; DH.heller(b,{x:0,z:10,bx:27,bz:34,st:.86,fuge:.09,y:-.075,ujevn:.03,k:['#a59c8a','#978e7d','#b3aa97','#8c8474','#a99d86'],fro:9,test:(x,z)=>sti(x,z)||(Math.abs(x)<12.4&&Math.abs(z)<8.0&&!(Math.abs(x)<HX+.25&&Math.abs(z)<HZ+.25)&&!(z>7&&Math.abs(x)<1.8&&z<7.6))}); VE.sti=sti; legg(sc,b,mu,{kast:false}); }
  const fritt=(x,z,m)=>{ m=m||0; if(Math.abs(x)<12.6+m&&Math.abs(z)<8.2+m) return false; if(VE.sti(x,z)||VE.sti(x+.4,z)||VE.sti(x-.4,z)) return false; for(const h of HIND) if(x>h[0]-.2-m&&x<h[1]+.2+m&&z>h[2]-.2-m&&z<h[3]+.2+m) return false; return true; };
  /* bed */
  { const b=new Bygger(); [[-1,10.6],[1,10.6],[-1,14],[1,14]].forEach(([s,z])=>{ const x=s*5.65,L=6.3,d=1.7; b.kloss(x,-.02,z,L-.1,.36,d-.1,'#4b321f',{fas:.05,topp:'#5b3d27'}); for(let i=0;i<60;i++) b.kule(x+(R()-.5)*(L-.4),.165,z+(R()-.5)*(d-.4),.05+R()*.05,.03,.05+R()*.05,['#6b492f','#3f2918','#7a5638'][i%3],{nu:6,nv:4}); for(let i=0;i<14;i++){ const w=L/14; [-1,1].forEach(q=>b.kloss(x-L/2+w*(i+.5),.02+R()*.03,z+q*d/2,w-.03,.42,.2+R()*.05,lys(MURK[Math.floor(R()*5)],.95+R()*.1),{fas:.06})); } for(let i=0;i<4;i++) [-1,1].forEach(q=>b.kloss(x+q*L/2,.02+R()*.03,z-d/2+d/4*(i+.5),.2,.42,d/4-.03,lys(MURK[Math.floor(R()*5)],.95+R()*.1),{fas:.06})); hinder(x,z,L+.2,d+.2); }); legg(sc,b,mu); }
  /* gress, tusenfryd */
  { const b=new Bygger(); for(let i=0;i<7;i++) { const a=i*.9,x=(R()-.5)*.2,z=(R()-.5)*.2,h=.2+R()*.16,u=.05+R()*.09,w=.022,c=Math.cos(a),q=Math.sin(a),G=v=>[v,v,v]; const A=b.pkt(x-q*w,0,z+c*w,0,1,0,G(.22),.05),B=b.pkt(x+q*w,0,z-c*w,0,1,0,G(.22),.05),C=b.pkt(x+c*u*.4+q*w*.8,h*.6,z+q*u*.4-c*w*.8,0,1,0,G(.33),.1),D=b.pkt(x+c*u*.4-q*w*.8,h*.6,z+q*u*.4+c*w*.8,0,1,0,G(.33),.1),E=b.pkt(x+c*u,h,z+q*u,0,1,0,G(.42),.15); b.fir(A,B,C,D); b.tri(D,C,E); }; const g=b.geo(); for(let i=0;i<g.attributes.normal.count;i++) g.attributes.normal.setXYZ(i,0,1,0); const N=VE.lav?1100:matchMedia('(pointer:coarse)').matches?2400:3400, m=new THREE.InstancedMesh(g,mg,N), o=new THREE.Object3D(); let n=0,f=0; while(n<N&&f++<20000){ const a=R()*T2,r=9+Math.pow(R(),.8)*22,x=Math.cos(a)*r,z=Math.sin(a)*r+2; if(!fritt(x,z)) continue; o.position.set(x,terreng(x,z)-.02,z);o.rotation.y=R()*6;const s=.6+R()*.9;o.scale.set(s,s*(.7+R()*.6),s);o.updateMatrix();m.setMatrixAt(n++,o.matrix);} m.count=n; m.receiveShadow=true; m.frustumCulled=false; sc.add(m); VE.gress=m;
    const farger=[['#ffffff','#ffd23e'],['#ff9fc0','#fff0a8'],['#b99af2','#ffe169'],['#ffd23e','#e8902a']]; const b2=new Bygger(); const M=VE.lav?120:330; for(let i=0;i<M;i++){ const a=R()*T2,r=10+R()*17,x=Math.cos(a)*r,z=Math.sin(a)*r+3; if(!fritt(x,z)) continue; const y=terreng(x,z),h=.16+R()*.16,k=farger[Math.floor(R()*4)],q=.05+R()*.03; b2.ror([V(x,y,z),V(x+.01,y+h,z)],.008,.006,{seg:3,k0:'#4f9a3e',heng:.05}); for(let j=0;j<6;j++) b2.blad({pos:V(x+.01,y+h,z),yaw:j/6*T2,len:q,br:q*.6,form:'skje',opp:.35,k0:k[0],k1:k[0],nl:2,heng:.05}); b2.kule(x+.01,y+h+.008,z,q*.3,q*.2,q*.3,k[1],{nu:5,nv:3,heng:.05}); } VE.blom=legg(sc,b2,VE.mBlom,{kast:false}); }
  /* hekk rundt hagen */
  { const b=new Bygger(), blokk=(x,z,rx,rz)=>{ const y=.62+R()*.1; b.hng=.25; b.kule(x,y-.05,z,rx*.9,.72,rz*.9,[.22,.22,.22],{nu:9,nv:6,k1:[.06,.06,.06]}); b.lauv(x,y,z,rx,.82,rz,VE.lav?70:130,.27,(Y,q)=>{ const k=.09+.16*glatt(-.7,.9,Y)+q()*.07; return [k,k,k]; },R,{bunn:-.7}); }; for(let x=-20;x<=20;x+=1.45) blokk(x,-11.6,.98,.72); for(let z=-10.4;z<=20;z+=1.45){ blokk(-20.6,z,.72,.98); blokk(20.6,z,.72,.98); } legg(sc,b,mh); hinder(0,-11.6,42,1.6); hinder(-20.6,5,1.6,34); hinder(20.6,5,1.6,34); }
  /* stakitt foran med port */
  { const b=new Bygger(); for(let x=-19.8;x<=19.9;x+=.3){ const c=1.05; if(Math.abs(x-c)<1.6) continue; b.kloss(x,.36,20.6,.16,.98,.05,'#f3ecdb',{fas:.015}); b.kule(x,.87,20.6,.08,.07,.026,'#f3ecdb',{nu:6,nv:4}); } [[-20,-.55],[2.65,20]].forEach(([a,c])=>[.2,.62].forEach(y=>b.kloss((a+c)/2,y,20.56,c-a,.08,.05,'#e4dac3'))); [-.6,2.7].forEach(x=>{ b.kloss(x,.6,20.6,.3,1.5,.3,'#b9b1a0',{fas:.04}); b.kule(x,1.5,20.6,.19,.19,.19,'#d6cdb9'); }); legg(sc,b,mu); hinder(-10.4,20.6,19.6,.5); hinder(11.6,20.6,17.8,.5); }
  /* trær */
  { const lag=(fro,far)=>{ const Q=rng(fro), t=new Bygger(), l=new Bygger(), H=2.0+Q()*.5; const st=kurve([V(0,-.3,0),V(.12,H*.5,.05),V(-.05,H,0)],6); t.ror(st,.24,.13,{seg:8,ribbe:.08,ribber:4,k0:'#6a4a34',k1:'#80604a'}); const G=[[0,H+1.45,0,1.25]]; const n=far?3:6; for(let i=0;i<n;i++){ const a=i/n*T2+Q(); G.push([Math.cos(a)*1.05,H+.55+Q()*.75,Math.sin(a)*1.05,.82+Q()*.3]); } G.forEach(([x,y,z,r],i)=>{ t.ror(kurve([V(-.05,H*.9,0),V(x*.5,H+(y-H)*.35,z*.5),V(x,y+.1,z)],5),.09,.03,{seg:5,k0:'#80604a'}); if(!far) for(let k=0;k<4;k++){ const w=Q()*T2; t.ror([V(x*.7,H+(y-H)*.6,z*.7),V(x*.9+Math.cos(w)*r*.75,y+.2+Q()*r*.6,z*.9+Math.sin(w)*r*.75)],.035,.01,{seg:4,k0:'#8a6b54'}); }
        l.hng=.35; l.kule(x,y,z,r*.82,r*.78,r*.82,[.23,.23,.23],{k1:[.06,.06,.06],nu:9,nv:6}); l.lauv(x,y,z,r,r*.93,r,far?55:170,far?.5:.36,(Y,q)=>{ const k=.075+.17*glatt(-.8,.9,Y)+q()*.08; return [k,k,k]; },Q); }); return [t.geo(),l.geo()]; };
    const sett=(geo,liste,skygge)=>{ const a=new THREE.InstancedMesh(geo[0],mu,liste.length),l=new THREE.InstancedMesh(geo[1],mt,liste.length),o=new THREE.Object3D(); liste.forEach(([x,z,s],i)=>{ o.position.set(x,terreng(x,z),z);o.rotation.y=i*2.4;o.scale.set(s,s*(.9+.2*((i*7)%5)/5),s);o.updateMatrix();a.setMatrixAt(i,o.matrix);l.setMatrixAt(i,o.matrix); }); [a,l].forEach(m=>{m.castShadow=skygge;m.receiveShadow=skygge;m.frustumCulled=false;sc.add(m);}); (VE.kroner=VE.kroner||[]).push(l); };
    sett(lag(3),[[-15.8,-7.4,1.15],[16.8,-6.4,1.25],[-17.2,17,1.0]],true); sett(lag(7),[[15.6,9.2,1.0],[-16,6.2,.95],[17.4,18,1.15],[-9.5,-15,1.3],[7,-15.5,1.35]],true); [[-15.8,-7.4],[16.8,-6.4],[-17.2,17],[15.6,9.2],[-16,6.2],[17.4,18]].forEach(([x,z])=>hinder(x,z,.7,.7));
    const f=[]; for(let i=0;i<150&&f.length<(VE.lav?26:52);i++){ const a=R()*T2,r=27+R()*34,x=Math.cos(a)*r,z=Math.sin(a)*r+3; if(z<-30&&Math.abs(x)<40) continue; if(Math.abs(x)<30&&z>18) continue; f.push([x,z,1.2+R()*.9]); } sett(lag(12,1),f.filter((_,i)=>i%2),false); sett(lag(17,1),f.filter((_,i)=>!(i%2)),false);
    const b=new Bygger(); [[-24,-13,1.5],[24,-12,1.7],[-28,4,1.8],[29,6,1.6],[-25,24,1.7],[27,25,1.9],[-34,-10,2],[36,-6,2],[13,-19,1.4],[-19,-18,1.5]].forEach(([x,z,s])=>{ const y=terreng(x,z); b.ror([V(x,y-.3,z),V(x,y+.9*s,z)],.16*s,.14*s,{k0:'#6a4a34',seg:6}); for(let i=0;i<5;i++){ const r=(1.25-.21*i)*s,h=(.6+i*.62)*s; b.drei([[0,h+.25*s],[r,h],[r*.55,h+.5*s],[.05,h+1.05*s]],11,i=>i===0?'#1d4a35':i===1?'#2f6b48':'#3d7f55',{x,y,z,a0:i}); } }); legg(sc,b,mu); }
  /* busker ved huset */
  { const b=new Bygger(), c=new Bygger(); [[-10.2,8.4],[-7.6,8.2],[-3.2,8.1],[3.2,8.1],[7.8,8.2],[10.3,8.4],[-12.9,-3],[-12.9,2.5],[12.9,-2],[12.9,3.2],[-12.6,7.2],[12.6,7.2],[-11.5,11],[11.6,14.6],[-11.6,15.2],[11.4,10.4]].forEach(([x,z],i)=>{ const r=.52+R()*.22; b.hng=.2; b.kule(x,r*.55,z,r*.85,r*.75,r*.85,[.22,.22,.22],{k1:[.06,.06,.06],nu:9,nv:6}); b.lauv(x,r*.6,z,r,r*.85,r,VE.lav?90:170,.19,(Y,q)=>{ const k=.09+.16*glatt(-.7,.9,Y)+q()*.07; return [k,k,k]; },R,{bunn:-.6}); const k=[['#ff7fa6','#ffb3c8'],['#ffffff','#ffe9f0'],['#f2b632','#ffdf7a'],['#a58af0','#cdbcff']][i%4]; for(let j=0;j<19;j++){ const a=R()*T2,u=.1+R()*.85,s=Math.sqrt(1-u*u),X=x+Math.cos(a)*s*r*1.06,Y=r*.6+u*r*.92,Z=z+Math.sin(a)*s*r*1.06; for(let q=0;q<5;q++) c.blad({pos:V(X,Y,Z),yaw:q/5*T2+j,len:.088,br:.074,form:'skje',opp:.45,k0:k[0],k1:k[1],nl:2,heng:.2}); c.kule(X,Y+.015,Z,.018,.014,.018,'#ffe169',{nu:4,nv:3,heng:.2}); } }); legg(sc,b,mh); VE.buskblom=legg(sc,c,VE.mBlom,{kast:false}); }
}
DH.terreng=terreng;
DH.gulvY=(x,z)=>{ if(Math.abs(x)<HX&&Math.abs(z)<HZ+.1) return .01; if(Math.abs(x)<1.5&&z<HZ+.6&&z>0) return .03; if(Math.abs(x)<1.8&&z<HZ+1.25&&z>0) return -.04; return -.07; };
/* kan man stå her? */
DH.sperret=(x,z)=>{ const r=.28; for(const h of HIND) if(x>h[0]-r&&x<h[1]+r&&z>h[2]-r&&z<h[3]+r) return true; const m=.45; if(Math.abs(Math.abs(x)-HX)<m&&Math.abs(z)<HZ+m) return true; if(Math.abs(z+HZ)<m&&Math.abs(x)<HX+m) return true; if(Math.abs(z-HZ)<m&&Math.abs(x)<HX+m&&Math.abs(x)>1.1) return true; if(z>HZ&&z<HZ+1.4&&Math.abs(Math.abs(x)-1.4)<.38) return true; if(Math.abs(x)>19.6||z<-10.5||z>25) return true; return false; };

/* ====================== VÆR ====================== */
function vaer(sc){
  const N=VE.lav?500:1300, p=[],e=[],R=rng(4); for(let i=0;i<N;i++){ const x=(R()-.5)*52,z=(R()-.5)*46+4,f=R(),v=.8+R()*.4; p.push(x,0,z,x,1,z); e.push(f,v,f,v); }
  const felles=`uniform float uTid,uH; attribute vec2 e; bool inne(vec3 q){ return abs(q.x)<11.3&&abs(q.z)<6.8&&q.y<6.9-pow(abs(q.z)/6.8,3.)*3.8; }`;
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(p,3)); g.setAttribute('e',new THREE.Float32BufferAttribute(e,2));
  VE.regnU={uTid:U.tid,uH:{value:17},uA:{value:0}};
  VE.regn=new THREE.LineSegments(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:VE.regnU,vertexShader:felles+`varying float a; void main(){ vec3 q=position; float y=uH*(1.-fract(e.x+uTid*e.y*.95)); q.y=y-.2+position.y*.62; q.x+=y*.08+position.y*.05; a=inne(q)||q.y<0.?0.:position.y; gl_Position=projectionMatrix*modelViewMatrix*vec4(q,1.); }`,fragmentShader:'uniform float uA; varying float a; void main(){ gl_FragColor=vec4(.80,.90,.97,a*uA*.55); }'})); VE.regn.frustumCulled=false; VE.regn.renderOrder=5; sc.add(VE.regn);
  const M=VE.lav?500:1400,q=[],f=[]; for(let i=0;i<M;i++){ q.push((R()-.5)*50,0,(R()-.5)*44+4); f.push(R(),.7+R()*.6); } const gs=new THREE.BufferGeometry(); gs.setAttribute('position',new THREE.Float32BufferAttribute(q,3)); gs.setAttribute('e',new THREE.Float32BufferAttribute(f,2));
  VE.snoU={uTid:U.tid,uH:{value:15},uA:{value:0},uS:{value:1}};
  VE.snofall=new THREE.Points(gs,new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:VE.snoU,vertexShader:felles+`uniform float uS; varying float a; void main(){ vec3 q=position; q.y=uH*(1.-fract(e.x+uTid*e.y*.085)); q.x+=sin(uTid*.8+e.x*40.)*.5; q.z+=cos(uTid*.6+e.x*70.)*.5; a=inne(q)?0.:1.; vec4 v=modelViewMatrix*vec4(q,1.); gl_Position=projectionMatrix*v; gl_PointSize=uS*(60.+40.*e.y)/-v.z; }`,fragmentShader:'uniform float uA; varying float a; void main(){ float d=length(gl_PointCoord-.5); gl_FragColor=vec4(1.,1.,1.,a*uA*smoothstep(.5,.2,d)*.95); }'})); VE.snofall.frustumCulled=false; VE.snofall.renderOrder=5; sc.add(VE.snofall);
  /* solstøv inne */
  const S=90,s=[],t=[]; for(let i=0;i<S;i++){ s.push((R()-.5)*20,.8+R()*4,(R()-.5)*11); t.push(R(),R()); } const gm=new THREE.BufferGeometry(); gm.setAttribute('position',new THREE.Float32BufferAttribute(s,3)); gm.setAttribute('e',new THREE.Float32BufferAttribute(t,2)); VE.stovU={uTid:U.tid,uA:{value:1},uS:VE.snoU.uS};
  VE.stov=new THREE.Points(gm,new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:VE.stovU,vertexShader:'uniform float uTid,uS; attribute vec2 e; varying float a; void main(){ vec3 q=position+vec3(sin(uTid*.2+e.x*30.)*.6,sin(uTid*.15+e.y*30.)*.5,cos(uTid*.18+e.x*50.)*.5); a=.5+.5*sin(uTid*.7+e.y*40.); vec4 v=modelViewMatrix*vec4(q,1.); gl_Position=projectionMatrix*v; gl_PointSize=uS*42./-v.z; }',fragmentShader:'uniform float uA; varying float a; void main(){ float d=length(gl_PointCoord-.5); gl_FragColor=vec4(1.,.88,.6,1.)*smoothstep(.5,0.,d)*a*uA*.55; }'})); VE.stov.renderOrder=6; sc.add(VE.stov);
}

/* ====================== LYS, VÆR OG ÅRSTID ====================== */
/* t: 0 = midnatt, .25 = soloppgang, .5 = midt på dagen, .75 = solnedgang */
const AAR=[ // trær a/b, hekk a/b, gress a/b
  {t:['#ff9ebd','#8fd05a'],h:['#7cc24f','#a4d65c'],g:['#6fae48','#93c25a'],b:1},
  {t:['#4a9440','#7ab24a'],h:['#3c8445','#5c9e4c'],g:['#5b9a42','#80b352'],b:1},
  {t:['#e8742a','#f2b632'],h:['#7f9a3c','#b98a35'],g:['#a3ab48','#c2b050'],b:.0},
  {t:['#8a9a86','#9aa58c'],h:['#4f7f5a','#6a9070'],g:['#8fa27a','#a5b08c'],b:.0}];
const VLYS={ // solstyrke, skydekke, omgivelse, regn, snø, tone
  sol:{s:1,sky:.22,o:1,r:0,n:0},skyet:{s:.42,sky:.95,o:1.12,r:0,n:0},regn:{s:.2,sky:1.15,o:.95,r:1,n:0},torke:{s:1.12,sky:.0,o:1.02,r:0,n:0,varm:1},kald:{s:.62,sky:.7,o:1.05,r:0,n:1,kald:1}};
const C=h=>new THREE.Color(h), mc=(a,b,t)=>C(a).lerp(C(b),t);
const naa=VE.naa={s:1,sky:.22,o:1,r:0,n:0,varm:0,kald:0,sno:0,vaat:0};
VE.settVaer=(v,a,straks)=>{ const w=VLYS[v]||VLYS.sol; VE.maal=Object.assign({varm:0,kald:0},w,{sno:a===3?(v==='regn'?.55:1):(v==='kald'?.45:0),vaat:w.r?1:0}); if(straks){ Object.assign(naa,VE.maal); } VE.aar=a; const A=AAR[a], st=(m,k)=>{ m.userData.u.uLauv.value.set(k[0]); m.userData.u.uLauv2.value.set(k[1]); }; const gt=v==='torke'?['#b9b04c','#d3bf62']:A.g; st(VE.mTre,A.t);st(VE.mHekk,A.h);st(VE.mGress,gt);st(VE.mBakke,gt); VE.kroner.forEach(k=>k.visible=a!==3); VE.blom.visible=VE.buskblom.visible=!!A.b; };
VE.steg=(dt)=>{ const k=1-Math.exp(-dt*2.2); for(const n in naa) naa[n]+=((VE.maal[n]||0)-naa[n])*k; U.sno.value=naa.sno; U.vaat.value=naa.vaat; VE.regnU.uA.value=naa.r; VE.regn.visible=naa.r>.02; VE.snoU.uA.value=naa.n; VE.snofall.visible=naa.n>.02; U.vind.value=.3+naa.r*.5+naa.n*.2; };
VE.settTid=t=>{ VE.t=t; const v=(t-.25)*T2, hoy=Math.sin(v), vin=VE.aar===3?.62:VE.aar===1?1.05:.88;
  const d=V(Math.cos(v)*1.0,Math.max(-.4,hoy)*1.25*vin,.78), dag=glatt(-.06,.32,hoy), gull=glatt(-.1,.08,hoy)*(1-glatt(.12,.62,hoy)), natt=1-glatt(-.16,.14,hoy); U.natt.value=natt;
  const maane=hoy<-.02; const L=maane?V(-Math.cos(v)*.8,.95,.75):d; L.y=Math.max(L.y,.16); L.normalize(); VE.sol.position.copy(L).multiplyScalar(38).add(VE.sol.target.position);
  const sk=mc(mc('#fff1d8','#ffd9a0',naa.varm*.6),'#dfeaff',naa.kald*.7).lerp(C('#ff8a3c'),gull*.9); if(maane) sk.set('#9fbdf5'); VE.sol.color.copy(sk);
  VE.sol.intensity=maane?.55*glatt(-.02,-.25,hoy)*(1-naa.sky*.5)+.05:(3.15*dag+2.2*gull)*naa.s;
  VE.sol.castShadow=true; VE.sol.shadow.intensity=klem(.35+naa.s*.6,.35,.95);
  const o=(.30+.70*dag)*naa.o; VE.hemi.color.copy(mc('#6f8fd0',naa.s<.5?'#dbe6ec':'#d8ecff',dag)); VE.hemi.groundColor.copy(mc('#2c3a4a',naa.sno>.5?'#c5d2e0':'#93a05c',dag)); VE.hemi.intensity=(.5+.12*dag+(1-naa.s)*.35*dag)*naa.o; VE.sc.environmentIntensity=.62*(.16+.84*dag)*naa.o;
  VE.lamper.forEach(l=>l.intensity=natt*44+gull*12+(naa.s<.45?5:0)*dag);
  const H=VE.hu, graa=klem((naa.sky-.5)*1.4,0,1), topp=mc('#0c1738',mc('#3f9ad6','#8fb0c4',graa),dag).lerp(C('#5a6fae'),gull*.4), hor=mc('#1e2f5c',mc(naa.varm>.4?'#f4e6c4':'#d3ecea','#c5d3d6',graa),dag).lerp(C('#ffb277'),gull*.8*(1-graa*.5)); H.topp.value.copy(topp);H.hor.value.copy(hor);H.sol.value.copy(d).normalize();H.solK.value.copy(sk);H.natt.value=natt*(1-graa*.7);H.sky.value=naa.sky;H.skyK.value.copy(mc('#24345e',mc('#ffffff','#b9c6cc',graa),dag).lerp(C('#ffc79a'),gull*.7)); VE.sc.fog.color.copy(hor).multiplyScalar(.96); VE.fjell[0].color.copy(hor).lerp(topp,.30); VE.fjell[1].color.copy(hor).lerp(mc('#0d1a30',naa.sno>.5?'#8fa6bd':'#3f7f86',dag),.42); VE.sjo.material.color.copy(mc('#152a4a',mc('#3c90aa','#6f8f9c',graa),dag)); VE.stovU.uA.value=dag*naa.s*(naa.s>.8?1:.3); };

/* ton bort vegger og tak som står mellom kamera og det du ser på */
VE.tonVegger=(kam,fok,dt,alt)=>{ const inne=Math.abs(fok.x)<HX+.2&&fok.z<HZ+.9&&fok.z>-HZ-.2, tmp=V(); for(const n in VE.grupper){ const g=VE.grupper[n]; let a=1; if(inne&&!alt){ const s=tmp.copy(kam).sub(g.p).dot(g.n); a=s>((n==='tb'||n==='tf')?1.2:-.6)?0:1; if(n==='tf'&&kam.z>HZ-.6||n==='tb'&&kam.z<-HZ+.6) a=0; } g.maal=a; const k=dt>1?1:1-Math.exp(-dt*6); g.a+=(a-g.a)*k; if(Math.abs(a-g.a)<.01) g.a=a; const v=g.a>.015; g.tre.visible=g.glass.visible=v; const tr=g.a<.995; if(g.mt.transparent!==tr){ g.mt.transparent=tr; g.mt.needsUpdate=true; } g.mt.opacity=g.a; g.mg.userData.a.value=g.a; if(g.ekstra) g.ekstra.forEach(e=>e.visible=g.a>.5); } };
VE.storrelse=(w,h,pr)=>{ VE.re.setPixelRatio(pr); VE.re.setSize(w,h,false); VE.kam.aspect=w/h; VE.kam.updateProjectionMatrix(); VE.snoU.uS.value=h*pr/700; };
})();
