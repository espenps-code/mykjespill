/* Månedens spill – avstemningen på forsiden av Mykje spill.
   Rundene står i runder.js. Her trenger du ikke endre noe.

   Hver enhet kan stemme én gang per runde. Det som lagres, er spillet det ble
   stemt på, tidspunktet og en tilfeldig kode. Ingen navn og ingen innlogging.
   Databasen: avstemning/<runde>/<tilfeldig kode> = { v: spillet, t: tidspunkt }

   Prøve uten å stemme på ordentlig:  index.html?avprove=foer | aapen | stemt | stengt | vinner */
(function(){
  "use strict";
  var DB = "https://mykje-spill-default-rtdb.europe-west1.firebasedatabase.app/avstemning/";
  var boks = document.getElementById("avstemning");
  var runde = (window.MYKJE_AVSTEMNINGER || [])[0];
  if(!boks || !runde) return;

  var prove = new URLSearchParams(location.search).get("avprove");
  var aapner = Date.parse(runde.aapner), stenger = Date.parse(runde.stenger);
  var minStemme = null, stemmer = null, sporOm = null, sender = false, feil = "";

  /* ---------- lagring på enheten ---------- */
  var NOKKEL = "mykje-avstemning-" + runde.id;
  function les(){ if(prove) return null; try{ return JSON.parse(localStorage.getItem(NOKKEL)); }catch(e){ return null; } }
  function skriv(o){ if(prove) return; try{ localStorage.setItem(NOKKEL, JSON.stringify(o)); }catch(e){} }
  function nyKode(){
    var t = "abcdefghijklmnopqrstuvwxyz234567", a = new Uint8Array(20);
    crypto.getRandomValues(a);
    return Array.from(a, function(b){ return t[b % 32]; }).join("");
  }
  var mitt = les() || { kode: nyKode() };
  if(mitt.v) minStemme = mitt.v;

  /* ---------- hjelpere ---------- */
  function finn(id){ return runde.kandidater.find(function(k){ return k.id === id; }); }
  function lag(tag, klasse, tekst){
    var e = document.createElement(tag);
    if(klasse) e.className = klasse;
    if(tekst != null) e.textContent = tekst;
    return e;
  }
  function dato(ms){
    return new Intl.DateTimeFormat("nb-NO", { weekday:"long", day:"numeric", month:"long", timeZone:"Europe/Oslo" }).format(ms);
  }
  function klokke(ms){
    return new Intl.DateTimeFormat("nb-NO", { hour:"2-digit", minute:"2-digit", timeZone:"Europe/Oslo" }).format(ms).replace(":", ".");
  }
  function fase(){
    if(runde.vinner && finn(runde.vinner)) return "vinner";
    if(prove === "foer") return "foer";
    if(prove === "aapen" || prove === "stemt") return "aapen";
    if(prove === "stengt") return "stengt";
    var na = Date.now();
    return na < aapner ? "foer" : na < stenger ? "aapen" : "stengt";
  }
  /* Rekkefølgen er ulik fra enhet til enhet, så ikke ett spill alltid står først. */
  function stokk(liste){
    function tall(s){ var h = 7; for(var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return Math.imul(h ^ (h >>> 15), 2654435761) >>> 0; }
    return liste.slice().sort(function(a, b){ return tall(mitt.kode + a.id) - tall(mitt.kode + b.id); });
  }
  var rekke = stokk(runde.kandidater);

  /* ---------- databasen ---------- */
  function hent(sti){
    return fetch(DB + runde.id + sti + ".json", { cache:"no-store" }).then(function(r){
      if(!r.ok) throw new Error(r.status);
      return r.json();
    });
  }
  /* Bare stemmer på spill som er med, og som kom inn mens det var åpent, blir talt. */
  function tell(alle){
    var ut = { sum:0 };
    runde.kandidater.forEach(function(k){ ut[k.id] = 0; });
    Object.values(alle || {}).forEach(function(s){
      if(s && finn(s.v) && s.t >= aapner && s.t < stenger){ ut[s.v]++; ut.sum++; }
    });
    return ut;
  }
  function hentStemmer(){
    if(prove){
      stemmer = { sum:0 };
      runde.kandidater.forEach(function(k, i){ stemmer[k.id] = [41, 35, 22, 17, 9][i] || 5; stemmer.sum += stemmer[k.id]; });
      return Promise.resolve(tegn());
    }
    return hent("").then(function(alle){ stemmer = tell(alle); tegn(); }).catch(function(){ /* da vises bare takken */ });
  }
  function ferdigStemt(id){
    minStemme = id; mitt.v = id; skriv(mitt);
    sender = false; sporOm = null; feil = "";
    tegn("takk");
    hentStemmer();
  }
  function stem(id){
    if(sender) return;
    if(fase() !== "aapen"){ sporOm = null; tegn(); return; }
    sender = true; feil = ""; tegn("send");
    if(prove){ setTimeout(function(){ ferdigStemt(id); }, 300); return; }
    skriv(mitt); /* koden lagres først, så et nytt forsøk ikke blir en ekstra stemme */
    fetch(DB + runde.id + "/" + mitt.kode + ".json", {
      method:"PUT",
      body: JSON.stringify({ v:id, t:{ ".sv":"timestamp" } })
    }).then(function(r){
      if(r.ok) return ferdigStemt(id);
      /* Avvist: kanskje kom stemmen fram forrige gang uten at vi fikk svar. */
      return hent("/" + mitt.kode).then(function(s){
        if(s && s.v) return ferdigStemt(s.v);
        throw new Error("avvist");
      });
    }).catch(function(){
      sender = false;
      feil = "Stemmen kom ikke fram. Sjekk at du er på nett, og prøv igjen.";
      tegn("feil");
    });
  }

  /* ---------- tegning ---------- */
  function kort(k, f){
    var li = lag("li", "av-valg" + (minStemme === k.id ? " min" : ""));
    var img = lag("img"); img.src = k.bilde; img.alt = ""; img.width = 720; img.height = 450; li.appendChild(img);
    var t = lag("div", "av-tekst"); li.appendChild(t);
    t.appendChild(lag("h3", "", k.tittel));
    t.appendChild(lag("p", "", k.tekst));
    if(f !== "aapen") return li;

    if(minStemme){
      if(minStemme === k.id) t.appendChild(lag("span", "av-merke", "Du stemte på dette"));
      if(stemmer){
        var andel = stemmer.sum ? Math.round(stemmer[k.id] / stemmer.sum * 100) : 0;
        var s = lag("div", "av-soyle"), i = lag("i"); i.style.width = andel + "%"; s.appendChild(i);
        s.setAttribute("aria-hidden", "true"); t.appendChild(s);
        t.appendChild(lag("div", "av-tall", stemmer[k.id] + (stemmer[k.id] === 1 ? " stemme" : " stemmer") + " · " + andel + " %"));
      }
    } else if(sporOm === k.id){
      var d = lag("div", "av-sikker");
      d.appendChild(lag("b", "", "Du kan bare stemme én gang. Er du sikker?"));
      var ja = lag("button", "av-knapp", sender ? "Sender …" : "Ja, stem på " + k.tittel);
      ja.type = "button"; ja.disabled = sender; ja.dataset.fokus = "ja"; ja.onclick = function(){ stem(k.id); };
      var nei = lag("button", "av-knapp stille", "Velg et annet"); nei.type = "button"; nei.disabled = sender;
      nei.onclick = function(){ sporOm = null; feil = ""; tegn("valg", k.id); };
      d.appendChild(ja); d.appendChild(nei); t.appendChild(d);
    } else {
      var b = lag("button", "av-knapp", "Stem på " + k.tittel);
      b.type = "button"; b.disabled = sender; b.dataset.valg = k.id;
      b.onclick = function(){ sporOm = k.id; feil = ""; tegn("spor"); };
      t.appendChild(b);
    }
    return li;
  }

  function tegn(hvorfor, id){
    var f = fase();
    boks.innerHTML = ""; boks.hidden = false;
    var info = lag("p", "av-info"); info.setAttribute("role", "status"); info.tabIndex = -1;

    if(f === "vinner"){
      var v = finn(runde.vinner), rad = lag("div", "av-vinner"), venstre = lag("div");
      venstre.appendChild(lag("h2", "", v.tittel + " vant avstemningen!"));
      info.textContent = runde.url ? "Dere valgte månedens nye spill. Nå er det klart." : "Dere valgte " + v.tittel + " som nytt spill i " + runde.maaned + ". Det kommer snart.";
      venstre.appendChild(info);
      if(runde.url){ var a = lag("a", "av-knapp", "Spill " + v.tittel); a.href = runde.url; venstre.appendChild(a); }
      var img = lag("img"); img.src = v.bilde; img.alt = ""; rad.appendChild(venstre); rad.appendChild(img); boks.appendChild(rad);
      return;
    }

    boks.appendChild(lag("h2", "", "Hva skal bli det nye spillet i " + runde.maaned + "?"));
    boks.appendChild(info);
    if(f === "foer"){
      info.append("Avstemningen åpner ", lag("b", "", dato(aapner)), ". Se på spillene så lenge!");
    } else if(f === "stengt"){
      info.append("Avstemningen er ferdig, og stemmene telles. Snart får dere vite hvilket spill som vant.");
    } else if(minStemme){
      var k = finn(minStemme);
      info.append("Takk! Du stemte på " + (k ? k.tittel : "et spill") + ". " + (stemmer ? "Slik ligger det an nå. " : "") + "Avstemningen stenger ", lag("b", "", dato(stenger) + " klokka " + klokke(stenger)), ".");
    } else {
      info.append("Du har én stemme. Spillet som får flest stemmer, kommer på Mykje spill. Stem før ", lag("b", "", dato(stenger) + " klokka " + klokke(stenger)), ".");
    }
    if(prove) info.append(" (Dette er en prøvevisning. Tallene er oppdiktet, og ingenting blir lagret.)");
    if(feil){ var e = lag("p", "av-feil", feil); e.setAttribute("role", "alert"); boks.appendChild(e); }
    var ul = lag("ul", "av-liste");
    rekke.forEach(function(kand){ ul.appendChild(kort(kand, f)); });
    boks.appendChild(ul);

    /* Hold tastaturfokus på riktig sted når innholdet byttes ut */
    var mal = hvorfor === "takk" ? info
      : (hvorfor === "spor" || hvorfor === "feil") ? boks.querySelector('[data-fokus="ja"]')
      : hvorfor === "valg" ? boks.querySelector('[data-valg="' + id + '"]') : null;
    if(mal) mal.focus({ preventScroll:true });
  }

  if(prove === "stemt") minStemme = runde.kandidater[0].id;
  if(prove === "vinner") runde = Object.assign({}, runde, { vinner: runde.kandidater[0].id });
  tegn();
  if(minStemme && fase() === "aapen") hentStemmer();
  if(location.hash === "#avstemning") boks.scrollIntoView();

  /* Bytt visning av seg selv når det åpner eller stenger mens siden står oppe */
  var sist = fase();
  setInterval(function(){ var n = fase(); if(n !== sist){ sist = n; sporOm = null; tegn(); if(minStemme && n === "aapen") hentStemmer(); } }, 20000);
})();
