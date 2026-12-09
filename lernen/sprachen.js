/* FIDELIA Lernen – Sprachen: Lernpfad (wie im Sprachkurs) + Karteikasten mit 6 Fächern */
(function () {
  "use strict";
  var esc = L.esc, $ = L.$, $$ = L.$$;

  /* Einheiten auf Deutsch – jede Sprache hat dieselben Einheiten, gleiche Reihenfolge */
  var EINHEITEN = [
    { name: "Hallo!", sym: "👋", farbe: "#6d5dfc", w: ["Hallo", "Tschüss", "Danke", "Bitte", "Ja", "Nein"], s: ["Wie geht es dir?", "Ich heiße Anna."] },
    { name: "Familie", sym: "👨‍👩‍👧", farbe: "#e11d48", w: ["die Mutter", "der Vater", "der Bruder", "die Schwester", "der Freund", "die Familie"], s: ["Das ist mein Bruder.", "Ich habe eine Schwester."] },
    { name: "Essen & Trinken", sym: "🍎", farbe: "#16a34a", w: ["das Wasser", "das Brot", "der Apfel", "die Milch", "der Käse", "der Fisch"], s: ["Ich trinke Wasser.", "Ich esse einen Apfel."] },
    { name: "Schule", sym: "🏫", farbe: "#0ea5e9", w: ["die Schule", "das Buch", "der Lehrer", "der Stift", "lernen", "lesen"], s: ["Ich lese ein Buch.", "Die Schule ist groß."] },
    { name: "Zahlen", sym: "🔢", farbe: "#f59e0b", w: ["eins", "zwei", "drei", "vier", "fünf", "zehn"], s: ["Ich habe zwei Äpfel.", "Ich habe drei Bücher."] }
  ];
  var SPR = {
    en: { name: "Englisch", flagge: "🇬🇧", tts: "en-GB", sonder: [], art: /^(the|a|an|to)\s+/,
      e: [["hello", "goodbye", "thank you", "please", "yes", "no", "How are you?", "My name is Anna."],
          ["mother", "father", "brother", "sister", "friend", "family", "This is my brother.", "I have a sister."],
          ["water", "bread", "apple", "milk", "cheese", "fish", "I drink water.", "I eat an apple."],
          ["school", "book", "teacher", "pen", "to learn", "to read", "I read a book.", "The school is big."],
          ["one", "two", "three", "four", "five", "ten", "I have two apples.", "I have three books."]] },
    fr: { name: "Französisch", flagge: "🇫🇷", tts: "fr-FR", sonder: ["é", "è", "ê", "à", "ç", "ô", "û", "œ"], art: /^(le|la|les|l'|un|une)\s*/,
      e: [["salut", "au revoir", "merci", "s'il te plaît", "oui", "non", "Comment vas-tu ?", "Je m'appelle Anna."],
          ["la mère", "le père", "le frère", "la sœur", "l'ami", "la famille", "C'est mon frère.", "J'ai une sœur."],
          ["l'eau", "le pain", "la pomme", "le lait", "le fromage", "le poisson", "Je bois de l'eau.", "Je mange une pomme."],
          ["l'école", "le livre", "le professeur", "le stylo", "apprendre", "lire", "Je lis un livre.", "L'école est grande."],
          ["un", "deux", "trois", "quatre", "cinq", "dix", "J'ai deux pommes.", "J'ai trois livres."]] },
    es: { name: "Spanisch", flagge: "🇪🇸", tts: "es-ES", sonder: ["á", "é", "í", "ó", "ú", "ñ", "ü", "¿", "¡"], art: /^(el|la|los|las|un|una)\s+/,
      e: [["hola", "adiós", "gracias", "por favor", "sí", "no", "¿Cómo estás?", "Me llamo Anna."],
          ["la madre", "el padre", "el hermano", "la hermana", "el amigo", "la familia", "Este es mi hermano.", "Tengo una hermana."],
          ["el agua", "el pan", "la manzana", "la leche", "el queso", "el pescado", "Yo bebo agua.", "Como una manzana."],
          ["la escuela", "el libro", "el profesor", "el bolígrafo", "aprender", "leer", "Leo un libro.", "La escuela es grande."],
          ["uno", "dos", "tres", "cuatro", "cinco", "diez", "Tengo dos manzanas.", "Tengo tres libros."]] },
    it: { name: "Italienisch", flagge: "🇮🇹", tts: "it-IT", sonder: ["à", "è", "é", "ì", "ò", "ù"], art: /^(il|lo|la|i|gli|le|l'|un|uno|una)\s*/,
      e: [["ciao", "arrivederci", "grazie", "per favore", "sì", "no", "Come stai?", "Mi chiamo Anna."],
          ["la madre", "il padre", "il fratello", "la sorella", "l'amico", "la famiglia", "Questo è mio fratello.", "Ho una sorella."],
          ["l'acqua", "il pane", "la mela", "il latte", "il formaggio", "il pesce", "Io bevo acqua.", "Mangio una mela."],
          ["la scuola", "il libro", "l'insegnante", "la penna", "imparare", "leggere", "Leggo un libro.", "La scuola è grande."],
          ["uno", "due", "tre", "quattro", "cinque", "dieci", "Ho due mele.", "Ho tre libri."]] },
    nl: { name: "Niederländisch", flagge: "🇳🇱", tts: "nl-NL", sonder: ["é", "ë", "ï"], art: /^(de|het|een)\s+/, aehnlich: true,
      e: [["hallo", "doei", "dank je", "alsjeblieft", "ja", "nee", "Hoe gaat het?", "Ik heet Anna."],
          ["de moeder", "de vader", "de broer", "de zus", "de vriend", "de familie", "Dit is mijn broer.", "Ik heb een zus."],
          ["het water", "het brood", "de appel", "de melk", "de kaas", "de vis", "Ik drink water.", "Ik eet een appel."],
          ["de school", "het boek", "de leraar", "de pen", "leren", "lezen", "Ik lees een boek.", "De school is groot."],
          ["één", "twee", "drie", "vier", "vijf", "tien", "Ik heb twee appels.", "Ik heb drie boeken."]] },
    da: { name: "Dänisch", flagge: "🇩🇰", tts: "da-DK", sonder: ["æ", "ø", "å"], art: /^(en|et|at)\s+/, aehnlich: true,
      e: [["hej", "farvel", "tak", "vær så venlig", "ja", "nej", "Hvordan har du det?", "Jeg hedder Anna."],
          ["mor", "far", "bror", "søster", "ven", "familie", "Det er min bror.", "Jeg har en søster."],
          ["vand", "brød", "æble", "mælk", "ost", "fisk", "Jeg drikker vand.", "Jeg spiser et æble."],
          ["skole", "bog", "lærer", "kuglepen", "at lære", "at læse", "Jeg læser en bog.", "Skolen er stor."],
          ["en", "to", "tre", "fire", "fem", "ti", "Jeg har to æbler.", "Jeg har tre bøger."]] },
    la: { name: "Latein", flagge: "🏛️", tts: "", sonder: [], art: /^$/,
      e: [["salve", "vale", "gratias", "quaeso", "sic", "non", "Quid agis?", "Mihi nomen est Anna."],
          ["mater", "pater", "frater", "soror", "amicus", "familia", "Hic est frater meus.", "Sororem habeo."],
          ["aqua", "panis", "malum", "lac", "caseus", "piscis", "Aquam bibo.", "Malum edo."],
          ["schola", "liber", "magister", "stilus", "discere", "legere", "Librum lego.", "Schola magna est."],
          ["unus", "duo", "tres", "quattuor", "quinque", "decem", "Duo mala habeo.", "Tres libros habeo."]] }
  };

  /* ---------- Einheiten 6–12 ---------- */
  [
    { name: "Farben", sym: "🎨", farbe: "#db2777", w: ["rot", "blau", "grün", "gelb", "schwarz", "weiß"], s: ["Der Apfel ist rot.", "Die Katze ist schwarz."] },
    { name: "Tiere", sym: "🐶", farbe: "#a16207", w: ["der Hund", "die Katze", "das Pferd", "der Vogel", "die Maus", "die Kuh"], s: ["Ich habe einen Hund.", "Die Katze schläft."] },
    { name: "Natur", sym: "🌳", farbe: "#15803d", w: ["die Sonne", "der Mond", "der Baum", "die Blume", "das Meer", "der Berg"], s: ["Die Sonne scheint.", "Der Baum ist groß."] },
    { name: "Körper", sym: "🖐️", farbe: "#ea580c", w: ["der Kopf", "die Hand", "der Fuß", "das Auge", "der Mund", "das Herz"], s: ["Ich habe zwei Augen.", "Mein Kopf tut weh."] },
    { name: "Freizeit", sym: "⚽", farbe: "#0891b2", w: ["spielen", "singen", "laufen", "schwimmen", "tanzen", "malen"], s: ["Ich spiele Fußball.", "Wir singen zusammen."] },
    { name: "Wochentage", sym: "📅", farbe: "#7c3aed", w: ["Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag"], s: ["Heute ist Sonntag.", "Am Montag habe ich Schule."] },
    { name: "Wetter", sym: "🌦️", farbe: "#0369a1", w: ["der Regen", "der Schnee", "der Wind", "kalt", "warm", "das Wetter"], s: ["Heute ist es kalt.", "Das Wetter ist schön."] }
  ].forEach(function (e) { EINHEITEN.push(e); });
  var MEHR = {
    en: [["red", "blue", "green", "yellow", "black", "white", "The apple is red.", "The cat is black."],
         ["dog", "cat", "horse", "bird", "mouse", "cow", "I have a dog.", "The cat is sleeping."],
         ["sun", "moon", "tree", "flower", "sea", "mountain", "The sun is shining.", "The tree is big."],
         ["head", "hand", "foot", "eye", "mouth", "heart", "I have two eyes.", "My head hurts."],
         ["to play", "to sing", "to run", "to swim", "to dance", "to paint", "I play football.", "We sing together."],
         ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Today is Sunday.", "On Monday I have school."],
         ["rain", "snow", "wind", "cold", "warm", "weather", "Today it is cold.", "The weather is nice."]],
    fr: [["rouge", "bleu", "vert", "jaune", "noir", "blanc", "La pomme est rouge.", "Le chat est noir."],
         ["le chien", "le chat", "le cheval", "l'oiseau", "la souris", "la vache", "J'ai un chien.", "Le chat dort."],
         ["le soleil", "la lune", "l'arbre", "la fleur", "la mer", "la montagne", "Le soleil brille.", "L'arbre est grand."],
         ["la tête", "la main", "le pied", "l'œil", "la bouche", "le cœur", "J'ai deux yeux.", "J'ai mal à la tête."],
         ["jouer", "chanter", "courir", "nager", "danser", "peindre", "Je joue au football.", "Nous chantons ensemble."],
         ["lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi", "Aujourd'hui c'est dimanche.", "Lundi j'ai école."],
         ["la pluie", "la neige", "le vent", "froid", "chaud", "le temps", "Aujourd'hui il fait froid.", "Il fait beau."]],
    es: [["rojo", "azul", "verde", "amarillo", "negro", "blanco", "La manzana es roja.", "El gato es negro."],
         ["el perro", "el gato", "el caballo", "el pájaro", "el ratón", "la vaca", "Tengo un perro.", "El gato duerme."],
         ["el sol", "la luna", "el árbol", "la flor", "el mar", "la montaña", "El sol brilla.", "El árbol es grande."],
         ["la cabeza", "la mano", "el pie", "el ojo", "la boca", "el corazón", "Tengo dos ojos.", "Me duele la cabeza."],
         ["jugar", "cantar", "correr", "nadar", "bailar", "pintar", "Juego al fútbol.", "Cantamos juntos."],
         ["lunes", "martes", "miércoles", "jueves", "viernes", "sábado", "Hoy es domingo.", "El lunes tengo colegio."],
         ["la lluvia", "la nieve", "el viento", "frío", "cálido", "el tiempo", "Hoy hace frío.", "Hace buen tiempo."]],
    it: [["rosso", "blu", "verde", "giallo", "nero", "bianco", "La mela è rossa.", "Il gatto è nero."],
         ["il cane", "il gatto", "il cavallo", "l'uccello", "il topo", "la mucca", "Ho un cane.", "Il gatto dorme."],
         ["il sole", "la luna", "l'albero", "il fiore", "il mare", "la montagna", "Il sole splende.", "L'albero è grande."],
         ["la testa", "la mano", "il piede", "l'occhio", "la bocca", "il cuore", "Ho due occhi.", "Mi fa male la testa."],
         ["giocare", "cantare", "correre", "nuotare", "ballare", "dipingere", "Gioco a calcio.", "Cantiamo insieme."],
         ["lunedì", "martedì", "mercoledì", "giovedì", "venerdì", "sabato", "Oggi è domenica.", "Lunedì ho scuola."],
         ["la pioggia", "la neve", "il vento", "freddo", "caldo", "il tempo", "Oggi fa freddo.", "Il tempo è bello."]],
    nl: [["rood", "blauw", "groen", "geel", "zwart", "wit", "De appel is rood.", "De kat is zwart."],
         ["de hond", "de kat", "het paard", "de vogel", "de muis", "de koe", "Ik heb een hond.", "De kat slaapt."],
         ["de zon", "de maan", "de boom", "de bloem", "de zee", "de berg", "De zon schijnt.", "De boom is groot."],
         ["het hoofd", "de hand", "de voet", "het oog", "de mond", "het hart", "Ik heb twee ogen.", "Mijn hoofd doet pijn."],
         ["spelen", "zingen", "rennen", "zwemmen", "dansen", "schilderen", "Ik speel voetbal.", "We zingen samen."],
         ["maandag", "dinsdag", "woensdag", "donderdag", "vrijdag", "zaterdag", "Vandaag is het zondag.", "Op maandag heb ik school."],
         ["de regen", "de sneeuw", "de wind", "koud", "warm", "het weer", "Vandaag is het koud.", "Het weer is mooi."]],
    da: [["rød", "blå", "grøn", "gul", "sort", "hvid", "Æblet er rødt.", "Katten er sort."],
         ["hund", "kat", "hest", "fugl", "mus", "ko", "Jeg har en hund.", "Katten sover."],
         ["sol", "måne", "træ", "blomst", "hav", "bjerg", "Solen skinner.", "Træet er stort."],
         ["hoved", "hånd", "fod", "øje", "mund", "hjerte", "Jeg har to øjne.", "Mit hoved gør ondt."],
         ["at spille", "at synge", "at løbe", "at svømme", "at danse", "at male", "Jeg spiller fodbold.", "Vi synger sammen."],
         ["mandag", "tirsdag", "onsdag", "torsdag", "fredag", "lørdag", "I dag er det søndag.", "På mandag har jeg skole."],
         ["regn", "sne", "vind", "kold", "varm", "vejr", "I dag er det koldt.", "Vejret er godt."]],
    la: [["ruber", "caeruleus", "viridis", "flavus", "niger", "albus", "Malum rubrum est.", "Feles nigra est."],
         ["canis", "feles", "equus", "avis", "mus", "vacca", "Canem habeo.", "Feles dormit."],
         ["sol", "luna", "arbor", "flos", "mare", "mons", "Sol lucet.", "Arbor magna est."],
         ["caput", "manus", "pes", "oculus", "os", "cor", "Duos oculos habeo.", "Caput mihi dolet."],
         ["ludere", "cantare", "currere", "natare", "saltare", "pingere", "Pila ludo.", "Una cantamus."],
         ["dies Lunae", "dies Martis", "dies Mercurii", "dies Iovis", "dies Veneris", "dies Saturni", "Hodie est dies Solis.", "Die Lunae in schola sum."],
         ["pluvia", "nix", "ventus", "frigidus", "calidus", "tempestas", "Hodie frigidum est.", "Caelum serenum est."]]
  };
  Object.keys(MEHR).forEach(function (c) { SPR[c].e = SPR[c].e.concat(MEHR[c]); });
  var REIHE = ["en", "fr", "es", "la", "it", "nl", "da"];
  L.SPRACHEN = SPR;
  L.EINHEIT_DE = function (u, i) { return EINHEITEN[u].w[i]; };

  function zustand(c) { var D = L.D(); if (!D.sprachen[c]) D.sprachen[c] = { fertig: [], kronen: {} }; return D.sprachen[c]; }
  function woerter(c, u) { return EINHEITEN[u].w.map(function (de, n) { return [de, SPR[c].e[u][n]]; }); }
  function saetze(c, u) { return EINHEITEN[u].s.map(function (de, n) { return [de, SPR[c].e[u][6 + n]]; }); }
  function alleWoerter(c, bis) { var a = []; for (var u = 0; u <= Math.min(bis, EINHEITEN.length - 1); u++) a = a.concat(woerter(c, u)); return a; }
  function token(s) { return s.replace(/[¿¡,]/g, "").replace(/\s+([?!.])/g, "$1").replace(/[.!?]$/, "").split(/\s+/).filter(Boolean); }

  /* Antwort prüfen: Groß/klein, Satzzeichen und Akzente egal machen; Artikel vergessen oder 1 Tippfehler = „fast“ */
  function norm(t) { return String(t || "").toLowerCase().replace(/[’`]/g, "'").replace(/[.,!?¿¡;:"„“]/g, " ").replace(/\s+/g, " ").trim(); }
  function ohneAkzent(t) { return t.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/ß/g, "ss").replace(/æ/g, "ae").replace(/ø/g, "o").replace(/œ/g, "oe"); }
  function abstand(a, b) { if (a === b) return 0; var m = a.length, n = b.length, p = [], i, j; for (j = 0; j <= n; j++) p[j] = j; for (i = 1; i <= m; i++) { var prev = p[0]; p[0] = i; for (j = 1; j <= n; j++) { var t = p[j]; p[j] = Math.min(p[j] + 1, p[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1)); prev = t; } } return p[n]; }
  L.pruefeText = function (antwort, loesung, artikel) {
    var a = norm(antwort), l = norm(loesung); if (!a) return "no";
    if (a === l) return "ok";
    var weg = function (s) { return artikel ? s.replace(artikel, "").trim() : s; };
    if (weg(l) !== l && a === weg(l)) return "fast";
    if (ohneAkzent(a) === ohneAkzent(l)) return "fast";
    var x = ohneAkzent(weg(a)), y = ohneAkzent(weg(l));
    if (x === y) return "fast";
    if (y.length > 4 && abstand(x, y) <= 1) return "fast";
    return "no";
  };

  /* ---------- Lektion bauen ---------- */
  function lektion(c, u, test) {
    var s = SPR[c], W = test ? L.mischen(alleWoerter(c, EINHEITEN.length - 1)).slice(0, 10) : woerter(c, u), S = test ? L.mischen([].concat.apply([], EINHEITEN.map(function (e, n) { return saetze(c, n); }))).slice(0, 3) : saetze(c, u), alle = alleWoerter(c, EINHEITEN.length - 1);
    var Wm = L.mischen(W), q = [], tts = s.tts;
    function wahlFremd(p) { var o = L.optionen(p[1], alle.map(function (x) { return x[1]; })); return { art: "wahl", frage: "Wie heißt das auf " + s.name + "?", gross: esc(p[0]), optionen: o.optionen.map(esc), richtig: o.richtig, optSprich: tts }; }
    function wahlDeutsch(p) { var o = L.optionen(p[0], alle.map(function (x) { return x[0]; })); return { art: "wahl", frage: "Was bedeutet das?", gross: esc(p[1]), optionen: o.optionen.map(esc), richtig: o.richtig, sprich: tts ? [p[1], tts] : null }; }
    function hoeren(p) { var o = L.optionen(p[0], alle.map(function (x) { return x[0]; })); return { art: "wahl", frage: "Hör genau hin: Was bedeutet das Wort?", optionen: o.optionen.map(esc), richtig: o.richtig, sprich: [p[1], tts], erkl: "Geschrieben: <b>" + esc(p[1]) + "</b>" }; }
    function tippen(p) { return { art: "tippen", frage: "Schreib auf " + s.name + ":", gross: esc(p[0]), pruefe: function (a) { return L.pruefeText(a, p[1], s.art); }, loesung: p[1], sonder: s.sonder.length ? s.sonder : null, nachher: function () { if (tts) L.sprich(p[1], tts); }, erkl: s.aehnlich && aehnlich(p[0], p[1]) ? "💡 Ähnlich wie im Deutschen!" : "" }; }
    function bauenFremd(p) { var w = token(p[1]), x = L.mischen(token(L.zufall(alle)[1]).concat(token(L.zufall(alle)[1]))).filter(function (t) { return w.indexOf(t) < 0; }).slice(0, 2); return { art: "bauen", frage: "Bau den Satz auf " + s.name + ":", gross: esc(p[0]), woerter: w.concat(x), loesung: w, sprichWort: tts, nachher: function () { if (tts) L.sprich(p[1], tts); } }; }
    function bauenDeutsch(p) { var w = token(p[1 - 1]), x = ["nicht", "auch", "gern"].filter(function (t) { return w.indexOf(t) < 0; }).slice(0, 2); return { art: "bauen", frage: "Was bedeutet der Satz?", gross: esc(p[1]), woerter: w.concat(x), loesung: w, sprich: tts ? [p[1], tts] : null }; }
    q.push(wahlFremd(Wm[0]), wahlFremd(Wm[1]));
    q.push(tts ? hoeren(Wm[2]) : wahlDeutsch(Wm[2]));
    q.push({ art: "paare", frage: "Finde die Paare", paare: Wm.slice(0, 4).map(function (p) { return [p[1], p[0]]; }), sprichL: tts });
    q.push(tippen(Wm[3]), tippen(Wm[4]));
    q.push(bauenFremd(S[0]));
    q.push(wahlDeutsch(Wm[5]));
    q.push(bauenDeutsch(S[1]));
    if (test) { q.push(tippen(Wm[6]), wahlFremd(Wm[7]), bauenFremd(S[2]), tippen(Wm[8])); }
    else if (tts) q.push({ art: "tippen", frage: "Schreib, was du hörst:", sprich: [Wm[5][1], tts], pruefe: function (a) { return L.pruefeText(a, Wm[5][1], s.art); }, loesung: Wm[5][1], sonder: s.sonder.length ? s.sonder : null, erkl: "Das heißt: " + esc(Wm[5][0]) });
    else q.push(tippen(Wm[5]));
    return q;
  }
  function aehnlich(de, fr) { var a = ohneAkzent(norm(de)).replace(/^(der|die|das)\s+/, ""), b = ohneAkzent(norm(fr)).replace(/^(de|het|een|en|et|at)\s+/, ""); return a.slice(0, 2) === b.slice(0, 2) || abstand(a, b) <= 2; }
  L.weiterSprache = function () {
    var D = L.D(), best = null;
    Object.keys(D.sprachen).forEach(function (c) { var z = D.sprachen[c]; if (SPR[c] && (!best || (z.zuletzt || "") > (D.sprachen[best].zuletzt || ""))) best = c; });
    if (!best) return { code: "en", flagge: "🇬🇧", name: "Englisch starten", info: "Einheit 1: Hallo!", prozent: 0 };
    var z = zustand(best), n = z.fertig.length;
    return { code: best, flagge: SPR[best].flagge, name: SPR[best].name, info: n >= EINHEITEN.length ? "Alle Planeten erkundet – Test machen!" : "Einheit " + (n + 1) + ": " + EINHEITEN[n].name, prozent: Math.round(100 * n / EINHEITEN.length) };
  };

  /* ---------- Übersicht Sprachen ---------- */
  L.seite("sprachen", function () {
    var D = L.D();
    var h = '<section class="l-hero">' + L.kompi("froh", "en") + '<div><h2>Sprachen</h2><p>Lernpfad wie im Sprachkurs und Karteikasten mit 6 Fächern – alles von Deutsch aus.</p></div></section><h2 class="sec">Wähle eine Sprache</h2><div class="l-grid">';
    REIHE.forEach(function (c) { var z = D.sprachen[c], n = z ? z.fertig.length : 0, k = L.D().karten.filter(function (x) { return x.spr === c; }).length; h += '<a class="l-tile" style="--c:' + EINHEITEN[Math.min(n, 4)].farbe + '" href="#sprache/' + c + '"><span class="s">' + SPR[c].flagge + "</span><b>" + SPR[c].name + "</b><small>" + (n ? n + " von " + EINHEITEN.length + " Planeten" : "Noch nicht gestartet") + (k ? " · " + k + " Karten" : "") + '</small><span class="l-bar"><i style="width:' + Math.round(100 * n / EINHEITEN.length) + '%"></i></span></a>'; });
    h += '</div><h2 class="sec">Karteikasten</h2><ul class="l-list"><li><a class="l-row" href="#kasten"><span class="s">🗂️</span><span class="t"><b>Alle Karten</b><small>' + D.karten.length + " Karten · " + L.faelligeKarten().length + ' heute dran</small></span>›</a></li></ul><div class="l-hinweis">💡 Weitere Sprachen und andere Richtungen (zum Beispiel Ukrainisch → Deutsch) kommen später. Im Karteikasten kannst du aber schon jetzt Karten für jede Sprache anlegen.</div>';
    L.zeige(h);
  });

  /* ---------- Eine Sprache: Lernpfad ---------- */
  L.seite("sprache", function (c, reiter) {
    if (!SPR[c]) return L.geh("sprachen");
    var s = SPR[c], z = zustand(c), n = Math.min(z.fertig.length, EINHEITEN.length), karten = L.D().karten.filter(function (k) { return k.spr === c; }), fae = L.faelligeKarten(c).length;
    var h = L.zurueck("sprachen", "Alle Sprachen") + '<div class="l-titel"><span class="s">' + s.flagge + "</span><div><h2>" + s.name + '</h2><small class="muted">' + n + " von " + EINHEITEN.length + " Planeten erkundet · " + karten.length + ' Karten</small></div></div>';
    h += '<div class="tabs" role="tablist"><button role="tab" data-r="pfad" aria-selected="' + (reiter !== "karten") + '">🪐 Pfad</button><button role="tab" data-r="karten" aria-selected="' + (reiter === "karten") + '">🗂️ Kasten' + (fae ? " (" + fae + ")" : "") + '</button><button role="tab" data-r="heute">⚡ Heute</button></div>';
    if (reiter === "karten") { L.zeige(h + '<div id="kastenHier"></div>'); L.kastenAnsicht($("#kastenHier"), c); }
    else {
      h += '<div class="l-pfad">';
      EINHEITEN.forEach(function (e, u) {
        var fertig = z.fertig.indexOf(u) >= 0, frei = u <= n, jetzt = u === n;
        h += '<div class="l-einheit">' + (jetzt ? '<span class="l-start-tip">LOS!</span>' : "") + '<button class="l-planet ' + (fertig ? "fertig" : frei ? (jetzt ? "jetzt" : "") : "zu") + '" style="--pc:' + e.farbe + '" data-u="' + u + '" aria-label="Einheit ' + (u + 1) + ": " + esc(e.name) + (fertig ? " (geschafft)" : frei ? "" : " (noch gesperrt)") + '">' + (frei ? e.sym : "🔒") + "</button><b>" + esc(e.name) + "</b><small>" + (fertig ? "👑".repeat(Math.min(3, z.kronen[u] || 1)) : "Einheit " + (u + 1)) + "</small></div>";
      });
      var testFrei = n >= EINHEITEN.length;
      h += '<div class="l-einheit"><button class="l-planet ' + (testFrei ? "jetzt" : "zu") + '" style="--pc:#f5b301" data-u="test" aria-label="Abschluss-Test' + (testFrei ? "" : " (noch gesperrt)") + '">' + (testFrei ? "🏆" : "🔒") + "</button><b>Abschluss-Test</b><small>Alle Einheiten gemischt</small></div></div>";
      if (s.aehnlich) h += '<div class="l-hinweis">💡 ' + s.name + " ist mit Deutsch verwandt – viele Wörter sind ähnlich. Kompi zeigt dir, wo.</div>";
      if (!s.tts) h += '<div class="l-hinweis">🏛️ Latein lernt man in der Schule zum Lesen und Übersetzen – deshalb gibt es hier keine Hör-Aufgaben.</div>';
      L.zeige(h);
      $$(".l-planet").forEach(function (b) { b.onclick = function () {
        var u = b.getAttribute("data-u");
        if (b.classList.contains("zu")) return KW.toast(u === "test" ? "Erkunde zuerst alle Planeten!" : "Schaff zuerst die Einheit davor. 🔒");
        starteLektion(c, u === "test" ? -1 : +u);
      }; });
    }
    $$(".tabs button").forEach(function (b) { b.onclick = function () { var r = b.getAttribute("data-r"); if (r === "heute") return heuteDran(c); L.geh("sprache/" + c + (r === "karten" ? "/karten" : "")); }; });
  });
  function starteLektion(c, u) {
    var s = SPR[c], test = u < 0;
    L.runde({ titel: s.name + " · " + (test ? "Abschluss-Test" : "Einheit " + (u + 1) + ": " + EINHEITEN[u].name), deko: c, fragen: lektion(c, test ? 0 : u, test), zurueck: "sprache/" + c, xp: test ? 25 : 12,
      ende: function () {
        var z = zustand(c); z.zuletzt = new Date().toISOString();
        if (!test) { if (z.fertig.indexOf(u) < 0) z.fertig.push(u); z.kronen[u] = (z.kronen[u] || 0) + 1; inKasten(c, woerter(c, u), "pfad-" + c + "-" + u); }
        else z.test = (z.test || 0) + 1;
        L.speichern();
      },
      nochmal: function () { starteLektion(c, u); } });
  }
  function heuteDran(c) {
    var fae = L.mischen(L.faelligeKarten(c)).slice(0, 6), z = zustand(c), u = Math.min(z.fertig.length, EINHEITEN.length - 1), fr = lektion(c, u).slice(0, 6);
    fae.forEach(function (k) { fr.push({ art: "tippen", frage: "Aus deinem Karteikasten (Fach " + (k.box + 1) + "):", gross: esc(k.r), pruefe: function (a) { return L.pruefeText(a, k.v, SPR[c].art); }, loesung: k.v, sonder: SPR[c].sonder.length ? SPR[c].sonder : null, nachher: function (gut) { L.karteBewerten(k, gut); } }); });
    L.runde({ titel: SPR[c].name + " · Heute dran", deko: c, fragen: L.mischen(fr), zurueck: "sprache/" + c, xp: 12, ende: function () { zustand(c).zuletzt = new Date().toISOString(); L.speichern(); } });
  }

  /* ---------- Karteikasten (6 Fächer) ---------- */
  var ABSTAND = [0, 1, 3, 7, 14, 30], FACHFARBE = ["#dc2626", "#f97316", "#f59e0b", "#84cc16", "#16a34a", "#4f46e5"];
  L.faelligeKarten = function (c) { var h = KW.today(); return L.D().karten.filter(function (k) { return (!c || k.spr === c) && (!k.faellig || k.faellig <= h) && !(k.box >= 5 && k.faellig > h); }); };
  L.karteBewerten = function (k, gut) {
    k.box = gut ? Math.min(5, k.box + 1) : 0;
    k.faellig = KW.addDays(KW.today(), gut ? ABSTAND[k.box] || 1 : 0);
    if (!gut) k.faellig = KW.today();
    L.speichern();
  };
  function inKasten(c, paare, quelle) {
    var D = L.D(), da = {}; D.karten.forEach(function (k) { da[k.spr + "|" + norm(k.v)] = 1; });
    var neu = 0; paare.forEach(function (p) { var key = c + "|" + norm(p[1]); if (da[key]) return; da[key] = 1; D.karten.push({ id: KW.id(), spr: c, v: p[1], r: p[0], box: 0, faellig: KW.today(), quelle: quelle }); neu++; });
    if (neu) setTimeout(function () { KW.toast("🗂️ " + neu + " neue Wörter im Karteikasten"); }, 2600);
  }
  L.kastenAnsicht = function (ziel, c) {
    var D = L.D(), karten = D.karten.filter(function (k) { return !c || k.spr === c; }), fae = L.faelligeKarten(c);
    var max = Math.max(1, Math.max.apply(null, [0, 1, 2, 3, 4, 5].map(function (b) { return karten.filter(function (k) { return k.box === b; }).length; })));
    var h = '<div class="l-kasten" aria-label="Karten in den 6 Fächern">' + [0, 1, 2, 3, 4, 5].map(function (b) { var n = karten.filter(function (k) { return k.box === b; }).length; return '<div class="l-fach"><div class="box" style="--fc:' + FACHFARBE[b] + ";--h:" + Math.round(22 + 88 * n / max) + 'px">' + n + "</div>Fach " + (b + 1) + "</div>"; }).join("") + "</div>";
    h += '<p class="muted" style="font-size:.85rem;margin-top:0">Gewusst → Karte rückt ein Fach weiter und kommt erst später wieder (nach 1, 3, 7, 14, 30 Tagen). Nicht gewusst → zurück in Fach 1. In Fach 6 sitzt das Wort im Langzeit-Gedächtnis.</p>';
    h += '<button class="l-gross" id="kLos"' + (fae.length ? "" : " disabled") + ">" + (fae.length ? fae.length + " Karten lernen" : "Heute alles gelernt ✔") + '</button><div class="row" style="margin:12px 0"><button class="btn" id="kNeu">＋ Karte anlegen</button>' + (karten.length ? '<button class="btn" id="kListe">📋 Alle Karten (' + karten.length + ")</button>" : "") + '</div><div id="kMehr"></div>';
    ziel.innerHTML = h;
    $("#kLos").onclick = function () { kastenLernen(c); };
    $("#kNeu").onclick = function () {
      $("#kMehr").innerHTML = '<div class="card" style="padding:14px"><div class="row"><label class="field"><span>Sprache</span><select class="inp" id="kSpr">' + REIHE.concat(["de", "x"]).map(function (s) { return '<option value="' + s + '"' + (s === (c || "en") ? " selected" : "") + ">" + (SPR[s] ? SPR[s].flagge + " " + SPR[s].name : s === "de" ? "🇩🇪 Deutsch" : "🌐 Andere Sprache") + "</option>"; }).join("") + '</select></label></div><div class="row"><label class="field"><span>Fremdwort (Vorderseite)</span><input class="inp" id="kV" placeholder="z. B. the weather"></label><label class="field"><span>Deutsch (Rückseite)</span><input class="inp" id="kR" placeholder="z. B. das Wetter"></label></div><button class="btn primary" id="kSpeichern">Speichern</button> <span class="muted" style="font-size:.82rem">Tipp: Enter speichert und das nächste Wort kann kommen.</span></div>';
      var sp = function () { var v = $("#kV").value.trim(), r = $("#kR").value.trim(); if (!v || !r) return KW.toast("Bitte beide Seiten ausfüllen."); D.karten.push({ id: KW.id(), spr: $("#kSpr").value, v: v, r: r, box: 0, faellig: KW.today(), quelle: "eigen" }); L.speichern(); $("#kV").value = ""; $("#kR").value = ""; $("#kV").focus(); KW.toast("Karte gespeichert ✔"); };
      $("#kSpeichern").onclick = sp; $("#kR").onkeydown = function (e) { if (e.key === "Enter") sp(); }; $("#kV").focus();
    };
    if ($("#kListe")) $("#kListe").onclick = function () {
      $("#kMehr").innerHTML = '<ul class="l-list">' + karten.map(function (k) { return '<li class="l-row" style="cursor:default"><span class="chip" style="background:' + FACHFARBE[k.box] + ';color:#fff">' + (k.box + 1) + '</span><span class="t"><b>' + esc(k.v) + "</b><small>" + esc(k.r) + (SPR[k.spr] ? " · " + SPR[k.spr].flagge : "") + '</small></span><button class="btn small danger" data-id="' + k.id + '" aria-label="Karte löschen">🗑</button></li>'; }).join("") + "</ul>";
      $$("#kMehr [data-id]").forEach(function (b) { b.onclick = function () { var id = b.getAttribute("data-id"), k = D.karten.filter(function (x) { return x.id === id; })[0], idx = D.karten.indexOf(k); D.karten.splice(idx, 1); L.speichern(); b.closest("li").remove(); KW.toast("Karte gelöscht", "Rückgängig", function () { D.karten.splice(idx, 0, k); L.speichern(); L.kastenAnsicht(ziel, c); }); }; });
    };
  };
  function kastenLernen(c) {
    var liste = L.mischen(L.faelligeKarten(c)).slice(0, 20), i = 0, gut = 0, D = L.D();
    function zeig() {
      if (i >= liste.length) { L.xp(Math.max(5, gut * 2)); L.zaehle("runden"); L.abzPruefen(); L.klang("ende"); L.konfetti(); L.zeige('<div class="l-runde l-ende">' + L.kompi("jubel") + "<h2>Kasten-Runde geschafft!</h2><p>" + gut + " von " + liste.length + ' gewusst · ⚡ ' + Math.max(5, gut * 2) + ' Punkte</p><button class="l-gross" id="zur">Weiter</button></div>'); $("#zur").onclick = function () { L.geh(c ? "sprache/" + c + "/karten" : "kasten"); }; return; }
      var k = liste[i], tts = SPR[k.spr] && SPR[k.spr].tts;
      L.zeige('<div class="l-runde"><div class="l-rkopf"><button id="abbr" aria-label="Beenden">✕</button><div class="l-fort"><i style="width:' + Math.round(100 * i / liste.length) + '%"></i></div><span class="chip">' + (i + 1) + "/" + liste.length + '</span></div><p class="muted" style="text-align:center;margin:0">Fach ' + (k.box + 1) + ' · Tipp auf die Karte zum Umdrehen</p><div class="l-karte" id="karte" tabindex="0" role="button" aria-label="Karte umdrehen"><div class="in"><div class="seite"><small>DEUTSCH</small>' + esc(k.r) + '</div><div class="seite hinten"><small>' + (SPR[k.spr] ? SPR[k.spr].name.toUpperCase() : "LÖSUNG") + "</small>" + esc(k.v) + '</div></div></div><input class="l-tipp" id="tipp" placeholder="Antwort eintippen (oder einfach umdrehen)" autocomplete="off" autocapitalize="off" spellcheck="false"><div class="row" style="margin-top:14px" id="knoepfe"><button class="l-gross" id="umdrehen">Umdrehen</button></div></div>');
      $("#abbr").onclick = function () { L.geh(c ? "sprache/" + c + "/karten" : "kasten"); };
      var dreh = function () {
        var kt = $("#karte"); if (kt.classList.contains("um")) return; kt.classList.add("um"); if (tts) L.sprich(k.v, tts);
        var t = $("#tipp").value.trim(), erg = t ? L.pruefeText(t, k.v, SPR[k.spr] && SPR[k.spr].art) : null;
        $("#knoepfe").innerHTML = (erg ? '<p style="width:100%;margin:0 0 6px;font-weight:700;color:' + (erg === "no" ? "var(--no)" : "var(--ok)") + '">' + (erg === "ok" ? "✔ Richtig getippt!" : erg === "fast" ? "✔ Fast – kleiner Fehler." : "✘ Leider nicht.") + "</p>" : "") + '<button class="l-gross" style="flex:1;background:var(--no);box-shadow:0 5px 0 #9b1c1c" id="nein">✘ Nicht gewusst</button><button class="l-gross" style="flex:1;background:var(--ok);box-shadow:0 5px 0 #11743a" id="ja">✔ Gewusst</button>';
        $("#ja").onclick = function () { L.karteBewerten(k, true); gut++; L.klang("ok"); i++; zeig(); };
        $("#nein").onclick = function () { L.karteBewerten(k, false); L.klang("no"); liste.push(k); i++; zeig(); };
        (erg === "no" ? $("#nein") : $("#ja")).focus();
      };
      $("#umdrehen").onclick = dreh; $("#karte").onclick = dreh; $("#karte").onkeydown = function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); dreh(); } };
      $("#tipp").onkeydown = function (e) { if (e.key === "Enter") dreh(); };
      $("#tipp").focus();
    }
    zeig();
  }
  L.seite("kasten", function () {
    L.zeige(L.zurueck("sprachen", "Sprachen") + '<div class="l-titel"><span class="s">🗂️</span><div><h2>Karteikasten</h2><small class="muted">Alle Sprachen · auch deine Karten aus FIDELIA Quiz, Sprachen und Notizen</small></div></div><div id="kastenHier"></div>');
    L.kastenAnsicht($("#kastenHier"), null);
  });

  /* ---------- Alte Karten übernehmen (FIDELIA Quiz – dorthin schickt auch Notizen – und FIDELIA Sprachen) ---------- */
  L.importieren = function () {
    var D = L.D(), neu = 0;
    function rein(id, spr, v, r, box) { if (!id || D.importiert[id] || !v || !r) return; D.importiert[id] = 1; D.karten.push({ id: KW.id(), spr: spr || "x", v: String(v), r: String(r), box: Math.max(0, Math.min(5, +box || 0)), faellig: KW.today(), quelle: "import" }); neu++; }
    try {
      var q = KW.load("kw-quiz", null);
      if (q && Array.isArray(q.stapel)) q.stapel.forEach(function (s) { if (/^Beispiel/i.test(s.name || "")) return; (s.karten || []).forEach(function (k) { rein("quiz-" + k.id, s.sprache || "x", k.v, k.r, k.box); }); });
      var sp = KW.load("kw-sprachen", null);
      if (sp && Array.isArray(sp.sets)) sp.sets.forEach(function (s) { if (/\(Beispiel\)/.test(s.name || "")) return; (s.karten || []).forEach(function (k) { rein("spr-" + k.id, s.spr || "x", k.fr, k.de, Math.min(5, k.box || 0)); }); });
    } catch (e) {}
    if (neu) { L.speichern(); setTimeout(function () { KW.toast("🗂️ " + neu + " Karten aus deinen alten Apps übernommen"); }, 800); }
  };
})();
