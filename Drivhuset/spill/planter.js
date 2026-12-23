/* =====================================================================
   DRIVHUSET – planter.js
   De 17 plantene, i fem vekststadier (0 frø, 1 spire, 2 ungplante,
   3 voksen, 4 moden), og pottene de står i.
   ===================================================================== */
"use strict";
(function(){
const {V,K,blend,lys,hsl,rng,Bygger,kurve,glatt}=DH, PI=Math.PI, T2=PI*2;
const SK=[0,.34,.6,.86,1];              // hvor stor planten er i hvert stadium

/* en lett bøyd stilk fra bakken */
function stilk(b,h,dx,dz,r,k0,k1,x,z,o){ x=x||0;z=z||0; const pk=kurve([V(x,0,z),V(x+dx*.25,h*.4,z+dz*.25),V(x+dx,h,z+dz)],7); b.ror(pk,r,r*.7,Object.assign({k0,k1,seg:6},o||{})); return pk; }
const paa=(pk,t)=>{ const f=t*(pk.length-1),i=Math.min(pk.length-2,Math.floor(f)); return pk[i].clone().lerp(pk[i+1],f-i); };
/* sett bygger i ramme der y peker langs retning d */
function ramme(b,p,d,s,snu){ const q=new THREE.Quaternion().setFromUnitVectors(V(0,1,0),d.clone().normalize()); if(snu) q.multiply(new THREE.Quaternion().setFromAxisAngle(V(0,1,0),snu)); const g=b.m.clone(); b.m=g.clone().multiply(new THREE.Matrix4().compose(p,q,V(s||1,s||1,s||1))); return ()=>{ b.m=g; }; }

const P={};
P.solsikke=(b,st,R)=>{ const s=SK[st], h=1.12*s, g='#4f9433', g2='#7cbf4a'; const pk=stilk(b,h,.05,.07,.026*(.6+.4*s),g,g2);
  const n=st===2?4:6; for(let i=0;i<n;i++){ const t=.18+.62*i/n, p=paa(pk,t), L=.34*s*(1-.35*i/n)+.06; b.blad({pos:p,yaw:i*2.4,len:L,br:L*.82,form:'hjerte',opp:.55,bend:1.15,fold:.22,k0:'#3c7d2c',k1:'#6fb344',km:'#8fcb62',nl:8,nw:2,heng:.05}); }
  const topp=pk[pk.length-1], d=V(.1,.52,.85); const ut=ramme(b,topp.clone().add(V(0,.01,.02)),d,1);
  if(st===2){ b.kule(0,.02,0,.05,.05,.05,'#6ba83c'); }
  if(st===3){ b.kule(0,.03,0,.085,.06,.085,'#5f9c38',{k1:'#4b842c'}); for(let i=0;i<11;i++) b.blad({pos:V(Math.cos(i/11*T2)*.05,.03,Math.sin(i/11*T2)*.05),yaw:i/11*T2,len:.09,br:.04,form:'lans',opp:1.35,bend:-.5,k0:'#5f9c38',k1:i%2?'#f5b81c':'#79b545',nl:4}); }
  if(st===4){ const N=19; [[.27,.0,.35],[.235,.012,.6]].forEach(([L,y,o],l)=>{ for(let i=0;i<N;i++){ const a=(i+l*.5)/N*T2; b.blad({pos:V(Math.cos(a)*.10,y,Math.sin(a)*.10),yaw:a,len:L*(.92+R()*.16),br:.082,form:'lans',opp:o,bend:.55,fold:.45,k0:l?'#e8820c':'#c9660a',k1:l?'#ffd52e':'#ffb514',nl:5}); } });
    b.kule(0,.02,0,.145,.052,.145,'#6b3d17',{k1:'#3a200f',nu:16,nv:8}); for(let i=0;i<46;i++){ const r=.125*Math.sqrt(i/46),a=i*2.4; b.kule(Math.cos(a)*r,.02+.05*Math.sqrt(1-Math.pow(r/.15,2)),Math.sin(a)*r,.011,.011,.011,i>30?'#c98527':'#4a2a12',{nu:4,nv:3}); }
    for(let i=0;i<12;i++) b.blad({pos:V(0,-.01,0),yaw:i/12*T2,len:.2,br:.07,form:'lans',opp:-.05,bend:.4,k0:g,k1:g2,nl:4}); }
  ut(); };

P.tulipan=(b,st,R)=>{ const s=SK[st], n=st>=3?5:3; for(let i=0;i<n;i++){ const a=i/n*T2+.4, x=Math.cos(a)*.085*(i?1:.2), z=Math.sin(a)*.085*(i?1:.2), h=(.62+R()*.2)*s, pk=stilk(b,h,Math.cos(a)*.09,Math.sin(a)*.09,.014,'#5da044','#8cc566',x,z);
    b.blad({pos:V(x,0,z),yaw:a+.5,len:.55*s,br:.1,form:'lans',opp:1.35,bend:.95,fold:.5,k0:'#3f8a45',k1:'#76b86a',nl:8,nw:2}); b.blad({pos:V(x,0,z),yaw:a+2.6,len:.42*s,br:.09,form:'lans',opp:1.3,bend:.8,fold:.5,k0:'#3f8a45',k1:'#6bb062',nl:7,nw:2});
    if(st<3) continue; const t=pk[pk.length-1], far=[['#c81e4e','#ff6d8f'],['#d92c5c','#ff8aa5'],['#b91646','#f4557c']][i%3], ut=ramme(b,t,V(Math.cos(a)*.25,1,Math.sin(a)*.25),st===4?1:.72,R()*3);
    if(st===3) b.kule(0,.07,0,.045,.085,.045,'#7dbb4e',{k1:'#e4688a'}); else for(let l=0;l<2;l++) for(let j=0;j<3;j++){ const y=j/3*T2+l*PI/3; b.blad({pos:V(Math.cos(y)*.012,0,Math.sin(y)*.012),yaw:y,len:.215,br:.15,form:'kron',opp:.32,bend:-1.9,bpot:.42,fold:-.42,k0:l?far[0]:'#ffd35a',k1:far[1],nl:8,nw:2,hengL:.2}); }
    ut(); } };

/* løkplanter: en løk som stikker opp av jorda, og et spisst skudd i stedet for frøblader */
const LOKK={tulipan:['#a8652e','#d9a05c'],paaskelilje:['#9a6a34','#dcb878'],hyasint:['#7d3f6e','#b87aa6']};
function lok(b,id,y,s){ const [m,l]=LOKK[id]||LOKK.tulipan; b.drei([[0,-.075],[.045,-.07],[.082,-.035],[.09,.0],[.078,.04],[.046,.082],[.02,.112],[.008,.135]].map(([r,h])=>[r*s,y+h*s]),16,(i,e)=>blend(m,l,(i+e)/7)); for(let i=0;i<5;i++){ const a=i*1.26,p=[]; for(let k=0;k<=5;k++){ const t=k/5,r=[.08,.092,.08,.05,.024,.01][k]*s; p.push(V(Math.cos(a)*r,y+(-.045+.17*t)*s,Math.sin(a)*r)); } b.ror(p,.0035*s,.002*s,{seg:3,k0:lys(m,.75)}); } }
DH.lokGeo=()=>{ const b=new Bygger(); lok(b,'tulipan',0,1); for(let i=0;i<14;i++){ const a=i*2.4,r=.03*Math.sqrt(i/14); b.ror(kurve([V(Math.cos(a)*r,-.07,Math.sin(a)*r),V(Math.cos(a)*(r+.012),-.1,Math.sin(a)*(r+.012)),V(Math.cos(a)*(r+.02),-.135,Math.sin(a)*(r+.02))],4),.0035,.002,{seg:4,k0:'#f0e2c0'}); } b.blad({pos:V(0,.12,0),yaw:.4,len:.05,br:.022,form:'lans',opp:1.4,k0:'#cfe08a',k1:'#7cbf4a',nl:3}); return b.geo(); };
function skudd(b,id){ const k=id==='hyasint'?['#3f8a45','#8cc45e']:['#4a9440','#a3d468']; [0,2.2,4.3].forEach((a,i)=>b.blad({pos:V(Math.cos(a)*.012,.02,Math.sin(a)*.012),yaw:a,len:.17-.03*i,br:.05,form:'lans',opp:1.42,bend:.18,fold:.7,k0:'#e8efb8',k1:k[1],km:k[0],nl:5})); }
P.paaskelilje=(b,st,R)=>{ const s=SK[st], n=st>=3?5:3; for(let i=0;i<n*2+2;i++){ const a=i*2.4; b.blad({pos:V(Math.cos(a)*.05,0,Math.sin(a)*.05),yaw:a,len:(.5+R()*.16)*s,br:.045,form:'rem',opp:1.38,bend:.7,fold:.35,k0:'#3f8a52',k1:'#7cbf72',nl:7}); }
  if(st<3) return; for(let i=0;i<n;i++){ const a=i/n*T2+.5,c=Math.cos(a),z=Math.sin(a),h=(.6+R()*.16)*s,x0=c*.05,z0=z*.05, pk=stilk(b,h,c*.10,z*.10,.012,'#4f9a4a','#8cc566',x0,z0),t=pk[pk.length-1],d=V(c*.95,.22,z*.95+.55).normalize(),e=t.clone().addScaledVector(d,.05).add(V(0,.012,0)); b.ror(kurve([t,t.clone().add(V(0,.03,0)).addScaledVector(d,.015),e],5),.011,.012,{seg:6,k0:'#8cc566',k1:'#a08a4a'});
    const ut=ramme(b,e,d,st===4?1.12:1,R()*2); if(st===3){ b.kule(0,.05,0,.026,.075,.026,'#ffd93a',{k1:'#a9b84a',nu:9,nv:7}); ut(); continue; }
    for(let j=0;j<6;j++) b.blad({pos:V(Math.cos(j/6*T2)*.012,j%2*.004,Math.sin(j/6*T2)*.012),yaw:j/6*T2,len:.135,br:.088,form:'oval',opp:.22,bend:.3,fold:.2,k0:'#ffd21f',k1:'#fff06a',nl:6,nw:2,hengL:.2});
    const N=16,pr=[[.024,0],[.034,.035],[.038,.07],[.052,.092]],G=pr.map(([r,y],q)=>{ const g=[]; for(let j=0;j<=N;j++){ const w=j/N*T2,rr=q===3?r*(1+.13*Math.cos(w*8)):r; g.push(b.pkt(Math.cos(w)*rr,y,Math.sin(w)*rr,Math.cos(w),q===3?.8:.15,Math.sin(w),blend('#f5a313','#ff7a12',q/3))); } return g; }); for(let q=0;q<3;q++) for(let j=0;j<N;j++) b.fir(G[q][j],G[q+1][j],G[q+1][j+1],G[q][j+1]); for(let j=0;j<5;j++) b.ror([V(Math.cos(j*1.26)*.008,0,Math.sin(j*1.26)*.008),V(Math.cos(j*1.26)*.014,.07,Math.sin(j*1.26)*.014)],.004,.006,{seg:4,k0:'#ffe15a'}); ut(); } };
P.hyasint=(b,st,R)=>{ const s=SK[st], hs=st>=3?[[0,0,1],[.14,.07,.86],[-.13,.08,.8]]:[[0,0,1],[.12,.06,.85],[-.11,.07,.8]], far=[['#5a4fd0','#9a92ff'],['#c43f9a','#ff9ad6'],['#3f7fd0','#9ccbff']]; hs.forEach(([x,z,m],q)=>{ const g=b.m.clone(); b.m=g.clone().multiply(new THREE.Matrix4().makeTranslation(x,0,z)); lok(b,'hyasint',.015,.62);
    for(let i=0;i<6;i++) b.blad({pos:V(Math.cos(i*1.05)*.022,.06,Math.sin(i*1.05)*.022),yaw:i*1.05+q,len:.4*s*m,br:.062,form:'rem',opp:1.25,bend:.75,fold:.5,k0:'#2f8a44',k1:'#6fbf58',nl:7,nw:1});
    if(st>=3){ const h=.62*s*m,L=st===4?.36*m:.28*m; b.ror([V(0,.05,0),V(0,h*.6,0),V(0,h+.02,0)],.02,.012,{seg:7,k0:'#5a9a48',k1:'#7d8a6a'}); const n=st===4?46:34; for(let i=0;i<n;i++){ const t=i/n,a=i*2.4,y=h-L+t*L,r=.042*(1-.45*t); const d=V(Math.cos(a),.25+.9*t*t,Math.sin(a)).normalize(),p=V(Math.cos(a)*r*.6,y,Math.sin(a)*r*.6);
        if(st===3){ const e=p.clone().addScaledVector(d,.022); b.kule(e.x,e.y,e.z,.014,.018,.014,blend(far[q][0],'#7fae5a',.45),{nu:5,nv:3}); continue; }
        const ut=ramme(b,p.addScaledVector(d,.03),d,1-.35*t,i); b.ror([V(0,-.03,0),V(0,.012,0)],.009,.013,{seg:5,k0:far[q][0]}); for(let j=0;j<5;j++) b.blad({pos:V(0,.01,0),yaw:j/5*T2,len:.04,br:.021,form:'lans',opp:.55,bend:1.5,fold:.1,k0:far[q][0],k1:far[q][1],nl:2,hengL:.2}); ut(); } }
    b.m=g; }); };

P.karse=(b,st,R)=>{ const s=SK[st], n=[0,22,44,74,96][st]; for(let i=0;i<n;i++){ const r=.2*Math.sqrt(i/n), a=i*2.4, x=Math.cos(a)*r,z=Math.sin(a)*r, h=(.2+R()*.12)*s+.05, dx=Math.cos(a)*r*.45,dz=Math.sin(a)*r*.45; const p=V(x+dx,h,z+dz);
    b.ror([V(x,0,z),V(x+dx*.4,h*.55,z+dz*.4),p],.0055,.0045,{seg:4,k0:'#e9f3c4',k1:'#a6d468'}); const L=.052+.02*s; for(let j=0;j<3;j++) b.blad({pos:p,yaw:a+j*2.09+R(),len:L,br:L*.72,form:'skje',opp:.5,bend:.6,fold:.2,k0:'#4fae3a',k1:R()>.5?'#8ddb55':'#6cc646',nl:4}); } };

function urt(b,st,R,o){ const s=SK[st], n=o.n[st]; for(let i=0;i<n;i++){ const a=i*2.4+.3, r=i?.05+.075*Math.sqrt(i/n):0, x=Math.cos(a)*r,z=Math.sin(a)*r, h=(o.h+R()*.12)*s*(i?.92:1), dx=Math.cos(a)*o.ut*s*(i?1:0),dz=Math.sin(a)*o.ut*s*(i?1:0); const pk=stilk(b,h,dx,dz,.011,o.s0,o.s1,x,z);
    const nd=Math.max(2,Math.round(o.nd*s)); for(let k=1;k<=nd;k++){ const p=paa(pk,k/nd), L=o.L*(1-.45*Math.abs(k/nd-.45))*(.65+.35*s)*(k===nd?.62:1); for(let j=0;j<2;j++) b.blad(Object.assign({pos:p,yaw:a+k*PI/2+j*PI,len:L,opp:k===nd?.95:.45,bend:.95,nl:o.tann?6:5,nw:2},o.blad,{br:L*o.bf})); }
    if(st===4&&o.topp) o.topp(pk[pk.length-1],R); } }
P.basilikum=(b,st,R)=>urt(b,st,R,{n:[0,1,3,6,9],h:.42,ut:.2,nd:4,L:.25,bf:.8,s0:'#5b9a3e',s1:'#8bc456',blad:{form:'oval',fold:-.3,k0:'#2f8a34',k1:'#58b545',km:'#83d064'},
  topp:(p,R)=>{ for(let k=0;k<5;k++) b.blad({pos:p.clone().add(V(0,k*.018,0)),yaw:k*2,len:.03,br:.022,form:'oval',opp:.8,k0:'#ffffff',k1:'#f1e6ff',nl:3}); }});
P.mynte=(b,st,R)=>urt(b,st,R,{n:[0,2,4,7,9],h:.52,ut:.18,nd:4,L:.19,bf:.62,s0:'#6a4d62',s1:'#58a565',tann:1,blad:{form:'oval',fold:.35,tann:.13,k0:'#1c8a58',k1:'#46c07f',km:'#8fe6b4'},
  topp:(p,R)=>{ for(let k=0;k<4;k++) for(let j=0;j<5;j++){ const a=j/5*T2+k; b.kule(p.x+Math.cos(a)*.016,p.y+.012+k*.02,p.z+Math.sin(a)*.016,.011,.011,.011,k%2?'#c9a0ea':'#e4ccf8',{nu:4,nv:3}); } }});

P.lavendel=(b,st,R)=>{ const s=SK[st], n=[0,7,14,22,28][st]; for(let i=0;i<n;i++){ const a=i*2.4, r=Math.sqrt(i/n), h=(.5+R()*.2)*s, dx=Math.cos(a)*r*.3*s, dz=Math.sin(a)*r*.3*s, pk=stilk(b,h,dx,dz,.007,'#6f8f63','#8aa97b',Math.cos(a)*r*.07,Math.sin(a)*r*.07,{seg:3});
    for(let k=0;k<3;k++){ const p=paa(pk,.08+k*.16); b.blad({pos:p,yaw:a+k*2.1,len:.13*s+.03,br:.02,form:'lans',opp:1.0,bend:.35,k0:'#6d9470',k1:'#a5c49a',nl:2}); }
    if(st>=3){ const t=pk[pk.length-1], d=pk[pk.length-1].clone().sub(pk[pk.length-2]).normalize(), m=st===4?7:4; for(let k=0;k<m;k++) for(let j=0;j<2;j++){ const w=j*PI+k*1.3, q=t.clone().addScaledVector(d,-.03+k*.026), e=.016*(1-.5*k/m); b.kule(q.x+Math.cos(w)*e,q.y,q.z+Math.sin(w)*e,.019*(1-.35*k/m),.019,.019*(1-.35*k/m),st===4?(k%2?'#8f62e6':'#b48cf7'):'#8a86a8',{nu:4,nv:2,k1:st===4?'#6a3fc4':'#6f7f78'}); } } } };

function ribbe(b,p0,p1,r,o){ const n=o.n||9, pk=[]; for(let i=0;i<=n;i++) pk.push(p0.clone().lerp(p1,i/n)); if(o.sving) pk.forEach((p,i)=>o.sving(p,i/n)); const f=t=>Math.pow(Math.max(0,1-Math.pow(t,o.top||5)),.5)*(.86+.14*glatt(0,.3,t)); b.ror(pk,r,f,{seg:o.seg||24,ribbe:o.dyp||.13,ribber:o.rib||8,k0:o.k0,k1:o.k1,glo:o.glo});
  if(o.pigg) for(let i=1;i<n;i++) for(let j=0;j<(o.rib||8);j++){ const a=j/(o.rib||8)*T2,t=i/n,rr=r*f(t)*1.12,p=pk[i]; const c=V(p.x+Math.cos(a+o.fv)*rr,p.y,p.z+Math.sin(a+o.fv)*rr); for(let k=-1;k<=1;k++) b.blad({pos:c,yaw:a+o.fv+k*.6,len:r*.24,br:.012,form:t=>1-t,opp:.35*k+.1,k0:'#fff6dc',k1:'#ffffff',nl:1}); } return pk; }
P.kaktus=(b,st,R)=>{ const s=SK[st], h=.72*s, r=.13*(.55+.45*s), k0='#2f8a4c',k1='#6cc46d'; ribbe(b,V(0,-.02,0),V(0,h,0),r,{k0,k1,pigg:1,fv:0,n:st<2?5:9});
  if(st>=3){ [[1,.34,.26],[-1,.46,.2]].forEach(([d,y,l],i)=>{ if(st<4&&i) return; const x=d*(r+.1),pk=kurve([V(d*r*.7,h*y,0),V(x*.92,h*y+.01,.0),V(x,h*y+.09,0),V(x,h*y+.09+l*s,0)],9); b.ror(pk,r*.56,t=>Math.pow(Math.max(0,1-Math.pow(t,7)),.5),{seg:18,ribbe:.13,ribber:6,k0,k1}); }); }
  if(st===4){ const bl=(x,y,z,q)=>{ for(let l=0;l<2;l++) for(let i=0;i<8;i++){ const a=(i+l*.5)/8*T2; b.blad({pos:V(x+Math.cos(a)*.012,y,z+Math.sin(a)*.012),yaw:a,len:.1*q,br:.045*q,form:'lans',opp:l?1.05:.55,bend:.4,k0:'#e02f7e',k1:'#ff9ac6',nl:4}); } b.kule(x,y+.025*q,z,.022*q,.02*q,.022*q,'#ffe169',{nu:6,nv:4}); }; bl(0,h-.012,0,1.15); bl(r+.1,h*.34+.09+.26,0,.75); bl(.08,h*.93,.06,.6); } };

P.jordbaer=(b,st,R)=>{ const s=SK[st], n=[0,3,6,9,11][st]; for(let i=0;i<n;i++){ const a=i*2.4, L=(.2+R()*.12)*s+.05, e=V(Math.cos(a)*L*.75,L*(.95-.25*(i%3)/2),Math.sin(a)*L*.75); b.ror(kurve([V(0,0,0),V(e.x*.35,e.y*.75,e.z*.35),e],6),.009,.006,{seg:5,k0:'#8a5a48',k1:'#7cb353'});
    for(let j=-1;j<=1;j++){ const w=.17*(.55+.45*s); b.blad({pos:e,yaw:a+j*1.15,len:w,br:w*.86,form:'oval',opp:.3,bend:.75,fold:.28,tann:.09,k0:'#23803a',k1:'#4fae48',km:'#83cf6a',nl:9,nw:2}); } }
  if(st===3) for(let i=0;i<5;i++){ const a=i*1.26+.5,p=V(Math.cos(a)*.2,.26,Math.sin(a)*.2); b.ror(kurve([V(0,.05,0),V(p.x*.5,.24,p.z*.5),p],5),.006,.005,{seg:4}); for(let j=0;j<5;j++) b.blad({pos:p,yaw:j/5*T2,len:.038,br:.036,form:'rund',opp:.5,k0:'#fff',k1:'#fff',nl:3}); b.kule(p.x,p.y+.012,p.z,.014,.012,.014,'#ffd23e',{nu:6,nv:3}); }
  if(st===4) for(let i=0;i<8;i++){ const a=i*.785+.2, ut=.24+.07*(i%2), y=.06+.09*(i%3)/2, p=V(Math.cos(a)*ut,y+.02,Math.sin(a)*ut); b.ror(kurve([V(0,.06,0),V(p.x*.55,.27,p.z*.55),V(p.x*.96,y+.13,p.z*.96),p.clone().add(V(0,.05,0))],7),.006,.005,{seg:4,k0:'#7cb353'});
    b.kule(p.x,p.y,p.z,.052,.062,.052,'#ff4a3d',{nu:10,nv:8,k1:'#c80f2b',form:t=>t<.45?1.05:1.05-.75*Math.pow((t-.45)/.55,1.6),heng:.1}); for(let k=0;k<16;k++){ const t=.22+.6*k/16,w=k*2.4,rr=.052*Math.sin(t*PI)*(t<.45?1.06:1.06-.75*Math.pow((t-.45)/.55,1.6)); b.kule(p.x+Math.cos(w)*rr,p.y+Math.cos(t*PI)*.062,p.z+Math.sin(w)*rr,.0045,.006,.0045,'#ffe08a',{nu:4,nv:2,heng:.1}); }
    for(let k=0;k<6;k++) b.blad({pos:p.clone().add(V(0,.055,0)),yaw:k/6*T2,len:.045,br:.022,form:'lans',opp:-.1,bend:.5,k0:'#3f9a3c',k1:'#6fc355',nl:3,heng:.1}); } };

P.orkide=(b,st,R)=>{ const s=SK[st]; const n=[0,2,4,6,7][st]; for(let i=0;i<n;i++) b.blad({pos:V(0,.01*i,0),yaw:i*2.55+.3,len:.3*(.4+.6*s),br:.105*(.5+.5*s),form:'skje',opp:.62,bend:1.1,fold:.35,k0:'#2c7a3a',k1:'#5aa84a',km:'#7cc163',nl:8,nw:2});
  if(st<3) return; [[0,1.02,.42],[2.7,.86,.36]].forEach(([a,h,L],q)=>{ if(st===3&&q) return; const c=Math.cos(a+.6),z=Math.sin(a+.6), pk=kurve([V(0,0,0),V(c*.03,h*.5,z*.03),V(c*L*.3,h*.92,z*L*.3),V(c*L*.75,h*.98,z*L*.75),V(c*L*1.15,h*.8,z*L*1.15)],16); b.ror(pk,.011,.006,{seg:6,k0:'#4a7a3a',k1:'#7d9a4a'});
    const m=st===4?7:5; for(let i=0;i<m;i++){ const p=paa(pk,.5+.5*i/(m-1)), sd=(i%2?1:-1), d=V(-z*sd*.75+c*.25,-.1,c*sd*.75+z*.25+.35).normalize(), st2=p.clone().addScaledVector(d,.05).add(V(0,-.02,0)); b.ror([p,p.clone().addScaledVector(d,.03),st2],.004,.004,{seg:4,k0:'#7d9a4a'});
      if(st===3||i===m-1){ b.kule(st2.x,st2.y,st2.z,.02,.026,.02,'#c78fd0',{nu:6,nv:4,k1:'#8fae62'}); continue; }
      const ut=ramme(b,st2,d,1.12); [[PI/2,1],[PI/2+2.09,1],[PI/2-2.09,1]].forEach(([w])=>b.blad({pos:V(0,0,0),yaw:w,len:.1,br:.056,form:'oval',opp:.12,bend:.15,k0:'#f7d0f0',k1:'#eda2dd',nl:5,nw:2,hengL:.2})); [0,PI].forEach(w=>b.blad({pos:V(0,.006,0),yaw:w+ (w?-.25:.25),len:.112,br:.125,form:'skje',opp:.16,bend:.2,k0:'#e07fce',k1:'#ffd9f6',km:'#c64fae',nl:6,nw:2,hengL:.2}));
      b.blad({pos:V(0,.01,0),yaw:-PI/2,len:.062,br:.06,form:'skje',opp:.95,bend:1.7,fold:.7,k0:'#ffd24a',k1:'#b81a78',nl:5,nw:2,hengL:.2}); b.kule(0,.018,0,.012,.016,.012,'#fff3c4',{nu:5,nv:3}); ut(); } }); };

P.fluefanger=(b,st,R)=>{ const s=SK[st], n=[0,3,5,7,9][st]; for(let i=0;i<n;i++){ const a=i*2.4, L=(.2+.12*(i%3)/2)*(.45+.55*s), opp=.35+.5*((i*5)%7)/7; const e=b.blad({pos:V(0,.01,0),yaw:a,len:L,br:.07*(.5+.5*s),form:t=>.35+.65*Math.sin(PI*Math.min(1,t*.85+.1)),opp:opp+.25,bend:.35,fold:.35,k0:'#3b8b34',k1:'#86cc4e',nl:6});
    const q=(.105+.02*(i%2))*(.4+.6*s), g=.62; const ut=ramme(b,e,V(Math.cos(a)*.35,1,Math.sin(a)*.35),1,-a);
    [1,-1].forEach(sd=>{ const N=10,M=5, G=[]; for(let u=0;u<=N;u++){ const t=u/N, x=(t-.15)*q*1.5, w=Math.sqrt(Math.max(0,1-Math.pow(2*t-1,2))); const e2=[]; for(let v=0;v<=M;v++){ const f=v/M, r=f*w*q*.95, an=g*(1-.35*f); const y=Math.sin(PI/2-an)*r, z=Math.cos(PI/2-an)*r*sd+sd*Math.sin(f*PI)*q*.14; e2.push(b.pkt(x,y,z,0,.35,-sd*.9,K(blend(f<.8?'#e3264b':'#ff7f86','#b9e06a',glatt(.78,1,f))),L+f*.05)); } G.push(e2); } for(let u=0;u<N;u++) for(let v=0;v<M;v++) b.fir(G[u][v],G[u][v+1],G[u+1][v+1],G[u+1][v]);
      if(st>1) for(let u=1;u<N;u++){ const t=u/N, w=Math.sqrt(1-Math.pow(2*t-1,2)), r=w*q*.95, an=g*.65; b.blad({pos:V((t-.15)*q*1.5,Math.sin(PI/2-an)*r,Math.cos(PI/2-an)*r*sd),yaw:sd*PI/2*-1,len:q*.42,br:.009,form:'spiss',opp:1.2,bend:.3,k0:'#b9e06a',k1:'#f3ffd0',nl:3,heng:L}); } });
    ut(); }
  if(st===4){ b.ror(kurve([V(0,0,0),V(.02,.3,0),V(0,.56,.02)],6),.009,.006,{seg:5,k0:'#5a9a3e'}); for(let k=0;k<3;k++) for(let j=0;j<5;j++) b.blad({pos:V([0,.05,-.05][k],[.57,.51,.5][k],.02),yaw:j/5*T2,len:.045,br:.034,form:'skje',opp:.6,k0:'#e6f5d2',k1:'#ffffff',nl:3}); } };

/* små trær */
function lite(b,pk,r,o){ b.ror(pk,r,t=>1-.62*t,{seg:9,ribbe:.1,ribber:3,k0:o.k0,k1:o.k1}); }
P.bonsai=(b,st,R)=>{ const s=SK[st]; const pk=kurve([V(0,-.02,0),V(.1*s,.16*s,.02),V(.02*s,.32*s,.05*s),V(-.12*s,.46*s,0),V(-.03*s,.64*s,-.03*s)],14); lite(b,pk,.062*(.35+.65*s),{k0:'#6a4a34',k1:'#8d6847'}); if(st>1) for(let i=0;i<5;i++){ const a=i*1.26; b.ror([V(Math.cos(a)*.03,.05*s,Math.sin(a)*.03),V(Math.cos(a)*.09*s,.015,Math.sin(a)*.09*s),V(Math.cos(a)*.15*s,-.02,Math.sin(a)*.15*s)],.022*s,.006,{seg:5,k0:'#6a4a34',k1:'#7c5a40'}); }
  const sky=[[-.03,.7,-.03,.2,.105],[.24,.5,.05,.185,.085],[-.31,.5,.02,.16,.08],[.05,.42,.24,.13,.06],[-.1,.58,-.24,.13,.062]].slice(0,[0,1,2,4,5][st]);
  sky.forEach(([x,y,z,r,h],i)=>{ x*=s;y*=s;z*=s;r*=.55+.45*s;h*=.6+.4*s; if(i) b.ror(kurve([paa(pk,[1,.55,.72,.5,.8][i]),V(x*.6,y-.05*s,z*.6),V(x,y-.02,z)],6),.02*s,.009,{seg:6,k0:'#7b583d',k1:'#8d6847'}); b.kule(x,y,z,r*.86,h*.78,r*.86,'#5cab47',{k1:'#2a6a31',nu:12,nv:7,bulk:.1}); b.lauv(x,y+.01,z,r,h,r,st<2?70:150,.052,(Y,Q)=>blend('#357f38',Q()>.5?'#8bd35a':'#66b84c',glatt(-.6,.6,Y)),R,{bunn:-.45}); }); };
P.gulltre=(b,st,R)=>{ const s=SK[st]; const pk=kurve([V(0,-.02,0),V(-.03*s,.2*s,.02),V(.04*s,.42*s,0),V(0,.62*s,0)],10); lite(b,pk,.05*(.4+.6*s),{k0:'#7a5426',k1:'#b98a3c'}); const G=[[0,.86,0,.24],[.2,.7,.08,.17],[-.2,.72,.05,.17],[.03,.68,-.2,.16],[.0,.66,.21,.15]].slice(0,[0,1,3,5,5][st]);
  G.forEach(([x,y,z,r],i)=>{ x*=s;y*=s;z*=s;r*=.5+.5*s; b.ror(kurve([paa(pk,.8),V(x*.6,y*.86,z*.6),V(x,y,z)],5),.018*s,.008,{seg:5,k0:'#a87a34'}); const f=st===4; b.kule(x,y,z,r*.72,r*.68,r*.72,f?'#f0b428':'#8fb03c',{k1:f?'#a86f10':'#4a6a24',nu:10,nv:7,glo:f?.06:0}); b.glo=f?.1:0; b.lauv(x,y,z,r*.86,r*.8,r*.86,st<2?90:210,.06,(Y,Q)=>f?blend('#c98a12',Q()>.45?'#ffe06a':'#fbbd2c',glatt(-.7,.8,Y)):blend('#5b7f2c',Q()>.5?'#d7c64a':'#94ad3c',glatt(-.6,.9,Y)),R); b.glo=0;
    if(f) for(let k=0;k<4;k++){ const a=k*1.6+i, w=V(x+Math.cos(a)*r*1.0,y-.05-R()*.1,z+Math.sin(a)*r*1.0), ut=ramme(b,w,V(Math.cos(a),0,Math.sin(a)),1); b.drei([[0,-.007],[.034,-.007],[.038,0],[.034,.007],[.022,.009],[0,.005]],12,j=>j===1||j===2?'#c98a10':'#ffdb58',{glo:.35,heng:.1}); ut(); } }); };

P.manblomst=(b,st,R)=>{ const s=SK[st]; // slyngplante på en liten espalier
  if(st>1){ const H=.98*s; b.ror([V(-.17,0,0),V(-.17,H,0)],.011,.011,{seg:5,k0:'#a9804f'}); b.ror([V(.17,0,0),V(.17,H,0)],.011,.011,{seg:5,k0:'#a9804f'}); for(let i=1;i<=4;i++) b.ror([V(-.2,H*i/4.2,0),V(.2,H*i/4.2,0)],.009,.009,{seg:5,k0:'#b98f5b'}); }
  const pk=[]; const N=26; for(let i=0;i<=N;i++){ const t=i/N; pk.push(V(Math.sin(t*9)*.19*Math.min(1,t*5)*(st>1?1:.15),t*1.0*s,Math.cos(t*9)*.05)); } b.ror(pk,.011,.007,{seg:5,k0:'#3f6a5a',k1:'#5f9a86'});
  const n=[0,3,8,13,15][st]; for(let i=0;i<n;i++){ const p=paa(pk,(i+1)/(n+.5)), a=i*2.4; b.blad({pos:p,yaw:a,len:.16*(.5+.5*s),br:.15*(.5+.5*s),form:'hjerte',opp:.4,bend:1.2,fold:.25,k0:'#275f5a',k1:'#4f9a8a',km:'#83c9b8',nl:7,nw:2}); }
  if(st<3) return; const m=st===4?8:6; for(let i=0;i<m;i++){ const p=paa(pk,.16+.84*i/(m-1)), a=PI/2+(i%2?.7:-.7)+(R()-.5)*.6+(i%3===2?PI:0), d=V(Math.cos(a),.45,Math.sin(a)), ut=ramme(b,p.clone().addScaledVector(d,.05),d,st===4?1.25:1,R()*3);
    if(st===3) b.kule(0,.04,0,.018,.06,.018,'#d7ecff',{k1:'#8fb7c9',glo:.2,nu:6,nv:5}); else { for(let j=0;j<5;j++) b.blad({pos:V(0,-.02,0),yaw:j/5*T2,len:.135,br:.098,form:'skje',opp:1.42,bend:1.55,bpot:1.6,fold:-.18,k0:'#fff6c8',k1:'#cfe6ff',km:'#ffffff',nl:7,nw:2,glo:.42,hengL:.2}); b.ror([V(0,0,0),V(0,.06,0)],.006,.008,{seg:4,k0:'#ffe98a',glo:.6,lokk:.008}); } ut(); } };

P.krystallk=(b,st,R)=>{ const s=SK[st]; ribbe(b,V(0,-.02,0),V(0,.3*s,0),.13*(.5+.5*s),{k0:'#1d6f70',k1:'#3fc0b4',rib:7,n:6,fv:0,top:4}); const n=[0,3,7,12,17][st];
  for(let i=0;i<n;i++){ const a=i*2.4, r=i?.4+.6*Math.sqrt(i/n):0, d=V(Math.cos(a)*r*.75,1-.35*r,Math.sin(a)*r*.75).normalize(), L=(i?.24+R()*.24:.62)*(.4+.6*s), w=(i?.036+R()*.018:.066)*(.6+.4*s), ut=ramme(b,V(Math.cos(a)*r*.09,.16*s+.04,Math.sin(a)*r*.09),d,1,R()*3), ko=hsl(.49+R()*.09-(i%5===0?-.24:0),.75,.6), g=st>2?.3:.1;
    for(let j=0;j<6;j++){ const a0=j/6*T2,a1=(j+1)/6*T2,am=(a0+a1)/2, c0=Math.cos(a0)*w,s0=Math.sin(a0)*w,c1=Math.cos(a1)*w,s1=Math.sin(a1)*w,f=.72+.5*((j*3+i)%6)/6, k=lys(ko,f),kt=blend(lys(ko,f*1.15),'#ffffff',.45), nx=Math.cos(am),nz=Math.sin(am); const q=(x,y,z,k,ny)=>b.pkt(x,y,z,nx,ny,nz,k,0,g); const A=q(c0*.6,0,s0*.6,lys(k,.6),0),B=q(c1*.6,0,s1*.6,lys(k,.6),0),C=q(c1,L*.72,s1,k,0),D=q(c0,L*.72,s0,k,0),E=q(c0,L*.72,s0,kt,.6),F=q(c1,L*.72,s1,kt,.6),G=q(0,L,0,kt,.6); b.fir(A,D,C,B); b.tri(E,G,F); } ut(); }
  if(st===4) for(let i=0;i<7;i++) b.blad({pos:V(.0,.62,0),yaw:i/7*T2,len:.075,br:.034,form:'spiss',opp:.75,bend:.5,k0:'#ffd6f4',k1:'#ff9be2',glo:.4,nl:3}); };

P.dragefrukt=(b,st,R)=>{ const s=SK[st], h=.72*s; ribbe(b,V(0,-.02,0),V(0,h,0),.05*(.6+.4*s),{k0:'#6d7a44',k1:'#3f9450',rib:3,n:7,top:9,fv:0,seg:15}); const n=[0,2,5,9,11][st];
  for(let i=0;i<n;i++){ const a=i*2.4, L=(.4+R()*.14)*(.35+.65*s), y=h*(st<2?.75:.95), c=Math.cos(a),z=Math.sin(a), pk=kurve([V(0,y,0),V(c*L*.45,y+L*.34,z*L*.45),V(c*L*.88,y+L*.12,z*L*.88),V(c*L*1.0,y-L*.45,z*L*1.0)],11); b.ror(pk,.036*(.6+.4*s),t=>Math.pow(Math.max(0,1-Math.pow(t,6)),.5),{seg:15,ribbe:.3,ribber:3,k0:'#2f8a4a',k1:'#7ccb5c'});
    if(st===4&&i%2===0){ const p=pk[pk.length-1].clone().add(V(c*.01,-.05,z*.01)); b.kule(p.x,p.y,p.z,.066,.084,.066,'#ff5fa8',{k1:'#d81a6c',nu:12,nv:8}); for(let k=0;k<17;k++){ const t=.15+.75*k/17,w=k*2.4, rr=.062*Math.sin(t*PI); b.blad({pos:V(p.x+Math.cos(w)*rr,p.y+Math.cos(t*PI)*.08,p.z+Math.sin(w)*rr),yaw:w,len:.058,br:.032,form:'spiss',opp:-.75,bend:-.9,k0:'#f0408c',k1:'#b9e35a',nl:4}); } }
    else if(st===3&&i%3===0){ const p=pk[pk.length-1]; b.kule(p.x,p.y-.05,p.z,.03,.06,.03,'#bfe07a',{k1:'#ffe9f2',nu:7,nv:5}); } } };

P.regnbue=(b,st,R)=>{ const s=SK[st], hs=st>=3?[[0,0,1.02],[.2,.1,.76],[-.19,.11,.68]]:[[0,0,1.0]]; hs.forEach(([dx,dz,H],q)=>{ const h=H*s, pk=stilk(b,h,dx*s,dz*s,.019,'#3f8f5b','#7ccf8b'); for(let i=0;i<(q?3:5);i++){ const p=paa(pk,.12+.15*i); b.blad({pos:p,yaw:i*2.4+q*2,len:.26*s+.04,br:.11*s+.02,form:'oval',opp:.6,bend:1.1,fold:.3,k0:'#2f8a58',k1:'#74cf86',km:'#a8eab0',nl:8,nw:2}); }
    const S=q?.68:1, ut=ramme(b,pk[pk.length-1],V(dx*1.2+.05,.7,.62+dz),S); if(st===2) b.kule(0,.02,0,.05,.055,.05,'#8fce7a'); if(st===3){ for(let i=0;i<14;i++) b.blad({pos:V(0,0,0),yaw:i/14*T2,len:.13,br:.05,form:'lans',opp:1.2,bend:-.3,k0:'#74b968',k1:hsl(i/14,.8,.65),nl:4}); }
    if(st===4){ [[24,.3,.08],[20,.245,.42],[15,.185,.78],[10,.125,1.12]].forEach(([N,L,o],l)=>{ for(let i=0;i<N;i++){ const a=(i+l*.5)/N; b.blad({pos:V(Math.cos(a*T2)*.045,.012*l,Math.sin(a*T2)*.045),yaw:a*T2,len:L,br:L*.33,form:'skje',opp:o,bend:.35,fold:.22,k0:hsl(a+l*.06,.95,.34),k1:hsl(a+l*.06,.95,.58),nl:5,glo:.08}); } }); b.kule(0,.06,0,.045,.04,.045,'#fff3b0',{glo:.5}); } ut(); }); };

P.stjernefro=(b,st,R)=>{ const s=SK[st], n=[0,1,3,5,6][st]; for(let i=0;i<8*s+2;i++) b.blad({pos:V(0,.01,0),yaw:i*2.4,len:.3*s+.05,br:.1*s+.02,form:'lans',opp:.75,bend:1.2,fold:.35,k0:'#2c2a6b',k1:'#6a62c4',km:'#a39cf0',nl:8,nw:2});
  if(st<2) return; for(let i=0;i<n;i++){ const a=i*2.4+.5, u=i?.2+.07*(i%2):0, h=(i?.6+.07*((i*3)%4):.98)*s, pk=stilk(b,h,Math.cos(a)*u*s,Math.sin(a)*u*s,.011,'#4a45a0','#8f88e0'), t=pk[pk.length-1], S=i?.68:1.1, ut=ramme(b,t,V(Math.cos(a)*u*1.8+.05,.5,.75+Math.sin(a)*u),S);
    if(st===2) b.kule(0,.02,0,.03,.03,.03,'#a9a2ee'); else if(st===3){ for(let j=0;j<5;j++) b.blad({pos:V(0,0,0),yaw:j/5*T2,len:.1,br:.06,form:'spiss',opp:1.25,k0:'#7a72d6',k1:'#ffe27a',nl:3,glo:.15}); }
    else { [[1,0],[-1,.0]].forEach(([sd])=>{ const M=b.pkt(0,sd*.045,0,0,sd,0,K('#fff6c0'),.05,.7), r=[]; for(let j=0;j<10;j++){ const w=j/10*T2-PI/2, R1=j%2?.075:.175; r.push([Math.cos(w)*R1,Math.sin(w)*R1,j%2]); } for(let j=0;j<10;j++){ const A=r[j],B=r[(j+1)%10], mx=(A[0]+B[0])/2,mz=(A[1]+B[1])/2; const N=[mx*2.2,sd*.5,mz*2.2], kk=j%2?'#ffb81f':'#ffd94f', M2=b.pkt(0,sd*.045,0,N[0],N[1],N[2],K('#fff1a0'),.05,.5), a1=b.pkt(A[0],0,A[1],N[0],N[1],N[2],K(kk),.05,.5), b1=b.pkt(B[0],0,B[1],N[0],N[1],N[2],K(kk),.05,.5); sd>0?b.tri(M2,b1,a1):b.tri(M2,a1,b1); } }); }
    ut(); }
  if(st===4) for(let i=0;i<9;i++){ const a=i*2.4,r=.18+.16*R(); b.kule(Math.cos(a)*r,.4+.65*R(),Math.sin(a)*r,.012,.012,.012,'#fff3b0',{nu:4,nv:3,glo:1.2}); } };

/* spiren er felles for alle, men får plantens egne farger */
const SPIRE={kaktus:1,krystallk:1,dragefrukt:1,karse:1};
function spire(b,id,R){ const f={gulltre:['#8a9a2c','#d8c24a'],manblomst:['#2f6f68','#63ad9b'],stjernefro:['#3a378c','#7d75d8'],regnbue:['#3f9f6a','#92e09c']}[id]||['#4f9f36','#93d355']; const pk=stilk(b,.15,.015,.01,.012,'#d5e6a0',f[1]); const t=pk[pk.length-1]; [0,PI].forEach(a=>b.blad({pos:t,yaw:a+.4,len:.115,br:.07,form:'skje',opp:.6,bend:.8,fold:.25,k0:f[0],k1:f[1],nl:5,nw:2})); b.blad({pos:t,yaw:2,len:.05,br:.03,form:'oval',opp:1.2,k0:f[0],k1:f[1],nl:3}); b.blad({pos:t,yaw:5.1,len:.045,br:.03,form:'oval',opp:1.2,k0:f[0],k1:f[1],nl:3}); }

const cache={};
DH.planteGeo=function(id,st,sp){ const n=id+st+(sp?'s':''); if(cache[n]) return cache[n]; const b=new Bygger(), R=rng(id.length*31+id.charCodeAt(0)*7+id.charCodeAt(1));
  const erLok=!!LOKK[id];
  if(st===0&&erLok){ b.kule(0,0,0,.12,.03,.12,'#4a3220',{nu:12,nv:6,k1:'#3a2618'}); lok(b,id,.045,1); }
  else if(st===1&&erLok){ lok(b,id,.0,.85); const g=b.m.clone(); b.m=g.clone().multiply(new THREE.Matrix4().makeTranslation(0,.075,0)); skudd(b,id); b.m=g; }
  else if(st===0){ b.kule(0,.0,0,.075,.032,.075,'#4a3220',{nu:10,nv:6,k1:'#3a2618'}); const k={solsikke:'#e9dcc0',gulltre:'#ffcf45',stjernefro:'#ffe98a',krystallk:'#7fe6dd',regnbue:'#ff9ad0',manblomst:'#cfe6ff'}[id]||'#b98a52'; b.kule(.005,.035,0,.024,.03,.018,k,{nu:8,nv:6,glo:['gulltre','stjernefro','krystallk','manblomst','regnbue'].includes(id)?.3:0}); }
  else if(st===1&&!SPIRE[id]) spire(b,id,R); else P[id](b,st,R);
  if(sp&&st>1){ // sjelden variant: forskjøvet, lysere blomsterfarge
    const c=new THREE.Color(),h={}; for(let i=0;i<b.c.length;i+=3){ c.setRGB(b.c[i],b.c[i+1],b.c[i+2]); c.getHSL(h); const gr=h.h>.18&&h.h<.48; if(!gr&&h.s>.15){ c.setHSL((h.h+.52)%1,Math.min(1,h.s*1.1),Math.min(.85,h.l*1.15)); } else c.setHSL(h.h+.03,h.s,Math.min(.8,h.l*1.2)); b.c[i]=c.r;b.c[i+1]=c.g;b.c[i+2]=c.b; b.a[i/3*2+1]=Math.max(b.a[i/3*2+1],gr?.03:.2); } }
  const g=b.geo(); g.computeBoundingSphere(); g.userData.hoyde=Math.max(.12,...(()=>{let m=0; for(let i=1;i<b.p.length;i+=3) if(b.p[i]>m)m=b.p[i]; return [m];})()); return cache[n]=g; };

/* ---------- potter ---------- */
DH.POTTE={liten:{r:.21,h:.31},medium:{r:.265,h:.39},stor:{r:.335,h:.47}};
DH.JORDK={vanlig:'#6a4629',sand:'#d9b67c',naering:'#3d2617',kompost:'#4d3a1c'};
const pc={};
DH.potteGeo=function(str,jord){ const n=str+jord; if(pc[n]) return pc[n]; const b=new Bygger(), {r,h}=DH.POTTE[str], R=rng(5); const t=['#b9562f','#cf6b3d','#d9794a'];
  const pr=[[0,0],[r*.70,0],[r*.74,h*.02],[r*.93,h*.70],[r*.94,h*.72],[r*1.08,h*.73],[r*1.1,h*.75],[r*1.13,h*.97],[r*1.11,h],[r*.99,h],[r*.97,h*.97],[r*.94,h*.84]];
  b.drei(pr,26,(i,e)=>i<2?'#8f3f22':i===2?(e?t[1]:'#a84b28'):i<6?'#a84b28':i===6?(e?t[2]:t[1]):i<9?'#e48e5f':'#8f3f22');
  if(str!=='liten') b.drei([[r*.835,h*.36],[r*.86,h*.365],[r*.868,h*.40],[r*.85,h*.405]],26,t[2]);
  b.drei([[r*.9,0],[r*1.02,0],[r*1.13,.045],[r*1.09,.05],[r*.98,.022],[0,.022]],24,(i,e)=>i<2?'#a84b28':i<4?'#cf6b3d':'#8f3f22');       // skål
  const jy=h*.88; b.kule(0,jy-.03,0,r*1.0,.062,r*1.0,DH.JORDK[jord],{nu:20,nv:8,bulk:.03});
  const kk={vanlig:['#7d5636','#4f331d'],sand:['#f0d6a4','#b99158'],naering:['#241409','#6d4a2c'],kompost:['#7a9a3a','#c08a3c','#2f2210']}[jord]; for(let i=0;i<26;i++){ const a=R()*T2,q=r*.86*Math.sqrt(R()),z=.012+R()*.014; b.kule(Math.cos(a)*q,jy+.026-.03*Math.pow(q/r,2),Math.sin(a)*q,z,z*.6,z,kk[i%kk.length],{nu:5,nv:3}); }
  const g=b.geo(); g.userData.topp=jy+.022; return pc[n]=g; };
})();
