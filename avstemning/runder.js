/* =======================================================================
   MÅNEDENS SPILL – AVSTEMNINGENE
   -----------------------------------------------------------------------
   Dette er den eneste fila som må endres når det skal være ny avstemning.
   Legg en ny blokk ØVERST i lista. Siden viser alltid den øverste.

     id          – året og måneden, f.eks. "2027-02". Må være ny hver gang,
                   for stemmene lagres under denne.
     maaned      – måneden spillet skal komme, slik det skal stå på siden
     aapner      – når det går an å stemme
     stenger     – når det er slutt
                   (+01:00 er vintertid, +02:00 er sommertid)
     kandidater  – spillene det kan stemmes på. Hvert spill trenger
                   id (små bokstaver, uten æøå), tittel, tekst og bilde.
     vinner      – la stå tom "" til stemmene er talt. Skriv så id-en til
                   spillet som vant, f.eks. "gjemsel".
     url         – lenka til vinneren når spillet er lagt ut, f.eks.
                   "gjemsel.html". La stå tom "" til det er klart.
   ======================================================================= */
window.MYKJE_AVSTEMNINGER = [
  {
    id: "2027-01",
    maaned: "januar",
    aapner:  "2027-01-04T08:00:00+01:00",
    stenger: "2027-01-15T14:00:00+01:00",
    kandidater: [
      {
        id: "gjemsel",
        tittel: "Gjemsel",
        tekst: "Gjem deg før leteren finner deg – i huset, på skolen eller i butikken. For opptil fire spillere på hver sin iPad.",
        bilde: "avstemning/bilder/gjemsel.jpg"
      },
      {
        id: "snekkerverkstedet",
        tittel: "Snekkerverkstedet",
        tekst: "Mål, kapp og skru sammen møbler i ditt eget 3D-verksted. Det er 30 ulike ting å bygge.",
        bilde: "avstemning/bilder/snekkerverkstedet.jpg"
      },
      {
        id: "myntopol",
        tittel: "Myntopol",
        tekst: "Brettspill for 1–4 på samme skjerm. Kast terningene, ta jobber, gå på kurs og bli rikest.",
        bilde: "avstemning/bilder/myntopol.jpg"
      }
    ],
    vinner: "",
    url: ""
  }
];
