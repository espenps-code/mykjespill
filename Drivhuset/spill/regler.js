/* =====================================================================
   DRIVHUSET – regler.js
   Priser, planter, vær, oppdrag og hva som skjer når dagen går.
   Vil du justere vanskegraden, er det tallene i CFG du skal endre.
   ===================================================================== */
"use strict";
const CFG={
  startMynt:120, startPlasser:6, antInne:25, antUte:16,
  vannTap:10, vannPerKanne:25,        // vann ut per dag, vann inn per kanne
  helseOpp:9, skadeVann:14, skadeOppsett:11, skadeDyr:13, skadeSopp:11,
  dyrSjanse:.13, dyrSpredning:.35, soppSjanse:.28,
  spesialSjanse:.06, spesialLegende:.03, spesialBonus:2.5,
  potte:{liten:5,medium:12,stor:25}, jord:{vanlig:3,sand:6,naering:10,kompost:20},
  plassPris:50, plassMul:1.27,         // hver nye plass koster litt mer
  prisLav:.7, prisHoy:1.4, aarstidDager:7, oppdragBonus:1.5,
  frokrav:[0,3,10,22,40],              // så mange planter må høstes før neste frøtype selges
};
/* løk i stedet for frø: a.lok. Løkplanter tåler kulde og vokser også på kalde dager */
const froord=(a,n)=>a.lok?(n===1?"løk":"løker"):"frø";
const STADIUM=["Frø","Spire","Ungplante","Voksen","Moden"];
const NIVAA=[{n:"Vanlig",c:"#4f9a4b"},{n:"Uvanlig",c:"#1f8f9c"},{n:"Sjelden",c:"#5a6fd0"},{n:"Eksotisk",c:"#b04fb8"},{n:"Legendarisk",c:"#d98a0b"}];
const POTTE_N={liten:"Liten",medium:"Medium",stor:"Stor"};
const JORD_N={vanlig:"Vanlig jord",sand:"Sandjord",naering:"Næringsrik jord",kompost:"Spesialkompost"};
const LYS_N={sol:"Full sol",halv:"Halvskygge",skygge:"Skygge"};
const AARSTID=[{n:"Vår",i:"spire"},{n:"Sommer",i:"sommer"},{n:"Høst",i:"lauv"},{n:"Vinter",i:"sno"}];
const VAER={
  sol:{n:"Sol",i:"sol",tap:1,regn:false,vekst:true}, skyet:{n:"Skyet",i:"sky",tap:.7,regn:false,vekst:true},
  regn:{n:"Regn",i:"regn",tap:1,regn:true,vekst:true}, torke:{n:"Tørke",i:"torke",tap:2,regn:false,vekst:true},
  kald:{n:"Kaldt",i:"sno",tap:.8,regn:false,vekst:false} };
const VAERTREKK=[["sol","skyet","regn","regn","sol","skyet"],["sol","sol","sol","skyet","torke","regn"],["skyet","regn","regn","sol","skyet","kald"],["kald","kald","skyet","sol","regn","kald"]];

const ARTER=[
 {id:"solsikke",navn:"Solsikke",nivaa:0,potte:"liten",jord:"vanlig",vann:[40,75],lys:"sol",dager:1,fro:10,salg:35,fakta:"Unge solsikker snur seg etter sola gjennom dagen. De voksne blir stående mot øst."},
 {id:"tulipan",navn:"Tulipan",lok:true,nivaa:0,potte:"liten",jord:"naering",vann:[40,75],lys:"sol",dager:1,fro:12,salg:42,fakta:"På 1600-tallet kunne én sjelden tulipanløk i Nederland koste mer enn en håndverker tjente på et år."},
 {id:"paaskelilje",navn:"Påskelilje",lok:true,nivaa:0,potte:"liten",jord:"vanlig",vann:[40,75],lys:"halv",dager:1,fro:11,salg:38,fakta:"Løken til påskeliljen er giftig. Derfor lar mus og rådyr den være i fred."},
 {id:"karse",navn:"Karse",nivaa:0,potte:"liten",jord:"vanlig",vann:[50,85],lys:"halv",dager:1,fro:8,salg:28,fakta:"Karse kan spises etter omtrent en uke. Den spirer til og med på fuktig bomull."},
 {id:"basilikum",navn:"Basilikum",nivaa:0,potte:"liten",jord:"naering",vann:[50,85],lys:"halv",dager:1,fro:10,salg:36,fakta:"Basilikum er i slekt med mynte og lavendel. Den elsker varme og tåler ikke frost."},
 {id:"lavendel",navn:"Lavendel",nivaa:1,potte:"medium",jord:"sand",vann:[15,50],lys:"sol",dager:2,fro:25,salg:98,fakta:"Lavendel kommer fra tørre, steinete bakker ved Middelhavet. Derfor vil den ha sandjord og lite vann."},
 {id:"kaktus",navn:"Kaktus",nivaa:1,potte:"liten",jord:"sand",vann:[0,35],lys:"sol",dager:2,fro:22,salg:88,fakta:"Piggene på en kaktus er ombygde blader. Den tykke stammen lagrer vann."},
 {id:"jordbaer",navn:"Jordbær",nivaa:1,potte:"medium",jord:"naering",vann:[50,85],lys:"sol",dager:2,fro:28,salg:115,fakta:"De små gule kornene utenpå jordbæret er de egentlige fruktene."},
 {id:"hyasint",navn:"Hyasint",lok:true,nivaa:1,potte:"medium",jord:"sand",vann:[25,60],lys:"sol",dager:2,fro:26,salg:105,fakta:"En hyasint kan blomstre i et glass med bare vann, for løken har matpakka med seg."},
 {id:"mynte",navn:"Mynte",nivaa:1,potte:"medium",jord:"vanlig",vann:[55,90],lys:"halv",dager:1,fro:20,salg:78,fakta:"Mynte sprer seg med lange utløpere og kan ta over et helt bed."},
 {id:"orkide",navn:"Orkidé",nivaa:2,potte:"medium",jord:"kompost",vann:[35,65],lys:"halv",dager:2,fro:60,salg:235,fakta:"I naturen vokser mange orkideer oppe i trær, med røttene i løse lufta."},
 {id:"fluefanger",navn:"Fluefanger",nivaa:2,potte:"liten",jord:"sand",vann:[60,95],lys:"halv",dager:2,fro:70,salg:275,fakta:"Fella smekker igjen når et insekt rører hårene inni to ganger på kort tid."},
 {id:"bonsai",navn:"Bonsai",nivaa:2,potte:"stor",jord:"naering",vann:[40,70],lys:"sol",dager:3,fro:65,salg:255,fakta:"Bonsai er vanlige trær som holdes små ved å klippe greiner og røtter. Noen er flere hundre år gamle."},
 {id:"manblomst",navn:"Månblomst",nivaa:3,potte:"medium",jord:"kompost",vann:[45,75],lys:"skygge",dager:3,fro:150,salg:530,fakta:"Månblomsten åpner de hvite blomstene om kvelden. Da kommer nattsvermerne på besøk."},
 {id:"krystallk",navn:"Krystallkaktus",nivaa:3,potte:"liten",jord:"sand",vann:[0,30],lys:"sol",dager:2,fro:140,salg:490,fakta:"Finnes bare i dette drivhuset. Krystallene vokser litt for hver solskinnsdag."},
 {id:"dragefrukt",navn:"Dragefrukt",nivaa:3,potte:"stor",jord:"sand",vann:[15,55],lys:"sol",dager:3,fro:160,salg:570,fakta:"Dragefrukt vokser på en klatrende kaktus. Hver blomst åpner seg bare én natt."},
 {id:"regnbue",navn:"Regnbueblomst",nivaa:4,potte:"stor",jord:"kompost",vann:[45,75],lys:"sol",dager:3,fro:400,salg:1500,fakta:"Finnes bare i dette drivhuset. Ingen har klart å telle alle fargene."},
 {id:"stjernefro",navn:"Stjernefrø",nivaa:4,potte:"medium",jord:"kompost",vann:[40,70],lys:"skygge",dager:3,fro:420,salg:1600,fakta:"Finnes bare i dette drivhuset. Den lyser sterkest når lampene er slukket."},
 {id:"gulltre",navn:"Gulltre",nivaa:4,potte:"stor",jord:"kompost",vann:[35,70],lys:"sol",dager:3,fro:450,salg:1750,fakta:"Finnes bare i dette drivhuset. Bladene er gull, men frøet er et helt vanlig frø."},
];
const ART={}; ARTER.forEach(a=>ART[a.id]=a);
const KUNDER=["Nora","Emil","Fatima","Jonas","Aisha","Ola","Ingrid","Mateo","Sofie","Amir","Kari","Birk","Linh","Trygve","Zara","Henrik"];

let G=null;
const erBed=i=>i>=CFG.antInne;
/* plassene eleven selv har valgt å åpne ligger i G.aapne */
const aapen=i=>erBed(i)||G.aapne.includes(i);
const lukketPlass=l=>DH.PLASS.findIndex((p,i)=>!aapen(i)&&(!l||p.lys===l));
const ALLE=CFG.antInne+CFG.antUte;
/* feltnavnene i lagringen er de samme som i den gamle versjonen, slik at spill elevene har i gang fortsatt virker */
function nyttSpill(){ return {v:2,coins:CFG.startMynt,day:1,slotsUnlocked:CFG.startPlasser,aapne:Array.from({length:CFG.startPlasser},(_,i)=>i),seeds:{solsikke:1,karse:1},slots:Array(ALLE).fill(null),dex:{},bestPrice:{},up:{autovann:false,skadedyrvakt:false,gjodsel:false,vekstlampe:false},seenIntro:false,muted:false,market:{},weather:"sol",season:0,seasonDay:0,orders:[],orderSeq:1,hostet:0,pynt:{}}; }
const LAGER="drivhuset_v1";
function lagre(){ try{ localStorage.setItem(LAGER,JSON.stringify(G)); }catch(e){} }
function hent(){ try{ const r=localStorage.getItem(LAGER); if(!r) return false; const d=JSON.parse(r); if(!d||!Array.isArray(d.slots)) return false; G=d; if(!Array.isArray(G.aapne)) G.aapne=Array.from({length:Math.min(G.slotsUnlocked||CFG.startPlasser,CFG.antInne)},(_,i)=>i); G.slotsUnlocked=G.aapne.length; const f=nyttSpill(); for(const k in f) if(!(k in G)&&k!=="v") G[k]=f[k]; while(G.slots.length<ALLE) G.slots.push(null); if(G.v!==2) oppgraderLagring(); return true; }catch(e){ return false; } }
/* spill fra den gamle versjonen: flytt plantene til plasser med riktig lys, og gi tilgang til frø de alt har dyrket */
function oppgraderLagring(){ const inne=G.slots.slice(0,CFG.antInne), pl=[]; for(let i=0;i<Math.min(G.slotsUnlocked,CFG.antInne);i++) pl.push(i); const ny=Array(CFG.antInne).fill(null), rest=[];
  inne.forEach(s=>{ if(!s) return; const j=pl.find(i=>!ny[i]&&DH.PLASS[i].lys===s.light); if(j!=null) ny[j]=s; else rest.push(s); }); rest.forEach(s=>{ const j=pl.find(i=>!ny[i]); if(j!=null) ny[j]=s; });
  for(let i=0;i<CFG.antInne;i++) G.slots[i]=ny[i]; let h=0; ARTER.forEach(a=>{ if(G.dex[a.id]||(G.seeds[a.id]||0)>0||G.slots.some(s=>s&&s.species===a.id)) h=Math.max(h,CFG.frokrav[a.nivaa]); }); G.hostet=Math.max(G.hostet||0,h,Object.keys(G.dex).length); G.v=2; }

const mynt=()=>Math.round(G.coins);
const marked=id=>(G.market&&G.market[id])||1;
function trekkMarked(){ G.market={}; ARTER.forEach(a=>G.market[a.id]=+(CFG.prisLav+Math.random()*(CFG.prisHoy-CFG.prisLav)).toFixed(2)); }
function trekkVaer(){ const b=VAERTREKK[G.season%4]; G.weather=b[Math.floor(Math.random()*b.length)]; }
const vaer=()=>VAER[G.weather]||VAER.sol, aarstid=()=>G.season%4;
function salgspris(s){ let q=s.health/100; if(G.up.gjodsel) q+=.2; if(s.bed&&G.pynt.bikube) q*=1.1; return Math.round(ART[s.species].salg*q*(s.special?CFG.spesialBonus:1)*marked(s.species)); }
const nivaaAapen=n=>G.hostet>=CFG.frokrav[n];
function plassPris(){ return Math.round(CFG.plassPris*Math.pow(CFG.plassMul,G.slotsUnlocked-CFG.startPlasser)/5)*5; }
function nyttOppdrag(){ const v=ARTER.filter(a=>nivaaAapen(a.nivaa)&&a.nivaa<=3&&!G.orders.some(o=>o.species===a.id)); const h=v.filter(a=>a.nivaa>=Math.max(...v.map(x=>x.nivaa))-1); const a=h[Math.floor(Math.random()*h.length)], n=1+Math.floor(Math.random()*3); return {id:G.orderSeq++,species:a.id,need:n,have:0,days:a.dager*4+3+Math.floor(Math.random()*4),reward:Math.round(a.salg*n*CFG.oppdragBonus*.6/5)*5+10,kunde:Math.floor(Math.random()*KUNDER.length)}; }
function fyllOppdrag(){ if(!G.orders) G.orders=[]; G.orders.forEach(o=>{ if(o.kunde==null) o.kunde=o.id%KUNDER.length; }); while(G.orders.length<2) G.orders.push(nyttOppdrag()); }

const vannOK=s=>{ const v=ART[s.species].vann; return s.water>=v[0]&&s.water<=v[1]; };
const forVaat=s=>s.water>ART[s.species].vann[1];
function feilOppsett(s){ const a=ART[s.species]; let n=0; if(s.bed){ if(a.jord!=="vanlig")n++; if(a.lys!=="sol")n++; return n; } if(s.pot!==a.potte)n++; if(s.soil!==a.jord)n++; if(s.light!==a.lys)n++; return n; }

/* naboene en plante kan få skadedyr fra: samme benk, ved siden av */
function naboer(i){ const p=DH.PLASS[i],ut=[]; for(let j=0;j<ALLE;j++){ if(j===i) continue; const q=DH.PLASS[j]; if(q.bed===p.bed&&Math.abs(q.z-p.z)<.2&&Math.abs(q.x-p.x)<1.7) ut.push(j); } return ut; }

function dagenGaar(){
  G.day++; G.seasonDay=(G.seasonDay||0)+1; let nyAarstid=false; if(G.seasonDay>=CFG.aarstidDager){ G.seasonDay=0; G.season=(G.season||0)+1; nyAarstid=true; }
  trekkVaer(); trekkMarked(); const w=vaer(), r={dode:[],vokste:[],dyr:[],utlopt:0,torre:0,nyAarstid};
  for(let i=0;i<ALLE;i++){ const s=G.slots[i]; if(!s||s.dead||!aapen(i)) continue; const a=ART[s.species], midt=Math.round((a.vann[0]+a.vann[1])/2);
    if(s.bed||w.regn&&s.water<midt||G.up.autovann) s.water=midt; else if(!w.regn) s.water=Math.max(0,s.water-CFG.vannTap*w.tap);
    if(!s.pest&&s.stage>0&&Math.random()<CFG.dyrSjanse*(G.up.skadedyrvakt?.5:1)){ s.pest=true; r.dyr.push(i); }
    if(!s.disease&&forVaat(s)&&Math.random()<CFG.soppSjanse) s.disease=true;
    const fe=feilOppsett(s); let sk=fe*CFG.skadeOppsett; if(!vannOK(s)) sk+=CFG.skadeVann; if(s.pest) sk+=CFG.skadeDyr; if(s.disease) sk+=CFG.skadeSopp;
    if(!sk){ s.health=Math.min(100,s.health+CFG.helseOpp); if((w.vekst||a.lok)&&s.stage<4&&++s.daysInStage>=a.dager){ s.stage++; s.daysInStage=0; r.vokste.push(i); } } else s.health-=sk;
    if(s.health<=0){ s.health=0; s.dead=true; r.dode.push(i); } else if(!vannOK(s)&&s.water<a.vann[0]) r.torre++; }
  const syke=[]; for(let i=0;i<ALLE;i++){ const s=G.slots[i]; if(s&&s.pest&&!s.dead) syke.push(i); }
  syke.forEach(i=>naboer(i).forEach(j=>{ const t=G.slots[j]; if(t&&!t.dead&&!t.pest&&t.stage>0&&Math.random()<CFG.dyrSpredning*(G.up.skadedyrvakt?.5:1)){ t.pest=true; r.dyr.push(j); } }));
  (G.orders||[]).forEach(o=>o.days--); r.utlopt=G.orders.filter(o=>o.days<=0).length; G.orders=G.orders.filter(o=>o.days>0); fyllOppdrag();
  /* ingen skal bli stående helt fast uten planter og penger */
  if(G.coins<16&&!G.slots.some(s=>s&&!s.dead)){ G.coins+=40; r.hjelp=true; } return r; }

const UTSTYR=[
 {id:"plass",i:"potte",n:"Ny pottplass",d:"Velg selv hvor. Du kan også trykke rett på en stabel med tomme potter.",gjenta:true,pris:()=>plassPris(),ferdig:()=>G.slotsUnlocked>=CFG.antInne,kjop:i=>{ G.aapne.push(i); G.slotsUnlocked=G.aapne.length; }},
 {id:"vekstlampe",i:"lampe",n:"Vekstlamper",d:"Gi en plante et annet lys enn plassen har.",pris:()=>250,ferdig:()=>G.up.vekstlampe,kjop:()=>G.up.vekstlampe=true},
 {id:"skadedyrvakt",i:"skjold",n:"Insekthotell",d:"Snille insekter spiser skadedyrene. Halvparten så mange angrep.",pris:()=>400,ferdig:()=>G.up.skadedyrvakt,kjop:()=>G.up.skadedyrvakt=true},
 {id:"autovann",i:"vann",n:"Automatisk vanning",d:"Kobberrør som gir hver plante akkurat nok vann.",pris:()=>600,ferdig:()=>G.up.autovann,kjop:()=>G.up.autovann=true},
 {id:"gjodsel",i:"stjerne",n:"Kompostbinge",d:"Friskere planter. Alt selges for 20 % mer.",pris:()=>1500,ferdig:()=>G.up.gjodsel,kjop:()=>G.up.gjodsel=true},
];
