// FLARESSA Quiz-Duell – zwei Spieler an einem Gerät (Splitscreen, obere Hälfte gedreht).
// Beide sehen dieselbe Frage; wer zuerst richtig tippt, bekommt den Punkt. Falsch getippt = diese Runde raus.
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = KW.esc, app = $("#app"), KEY = "kw-quizduell";
  var FRAGEN = {
    "Allgemeinwissen": [
      ["Wie viele Tage hat ein Schaltjahr?", "366", "365", "364", "367"], ["Welche Farbe entsteht aus Blau und Gelb?", "Grün", "Lila", "Orange", "Braun"], ["Wie viele Minuten hat eine Stunde?", "60", "100", "30", "90"],
      ["Wie heißt der längste Fluss in Deutschland (innerhalb Deutschlands)?", "Rhein", "Donau", "Elbe", "Main"], ["Wie viele Spieler hat eine Fußballmannschaft auf dem Feld?", "11", "10", "9", "12"], ["Was ist die Hauptstadt von Frankreich?", "Paris", "Lyon", "Marseille", "Nizza"],
      ["Wie viele Kontinente gibt es?", "7", "5", "6", "8"], ["Was misst ein Thermometer?", "Temperatur", "Luftdruck", "Wind", "Feuchtigkeit"], ["In welchem Land stehen die Pyramiden von Gizeh?", "Ägypten", "Mexiko", "Peru", "Griechenland"],
      ["Wie viele Saiten hat eine normale Gitarre?", "6", "4", "5", "8"], ["Welches Tier ist das größte der Welt?", "Blauwal", "Elefant", "Giraffe", "Weißer Hai"], ["Wer malte die Mona Lisa?", "Leonardo da Vinci", "Picasso", "Van Gogh", "Michelangelo"]],
    "Erdkunde": [
      ["Welches ist der höchste Berg der Welt?", "Mount Everest", "Zugspitze", "Mont Blanc", "Kilimandscharo"], ["Wie heißt die Hauptstadt von Spanien?", "Madrid", "Barcelona", "Sevilla", "Valencia"], ["Welcher Ozean ist der größte?", "Pazifik", "Atlantik", "Indischer Ozean", "Arktischer Ozean"],
      ["Wie viele Bundesländer hat Deutschland?", "16", "12", "14", "18"], ["Was ist die Hauptstadt von Italien?", "Rom", "Mailand", "Venedig", "Neapel"], ["Welcher ist der höchste Berg Deutschlands?", "Zugspitze", "Feldberg", "Brocken", "Watzmann"],
      ["In welchem Bundesland liegt der Bodensee größtenteils (deutscher Teil)?", "Baden-Württemberg", "Bayern", "Hessen", "Sachsen"], ["Was ist die Hauptstadt von Österreich?", "Wien", "Salzburg", "Graz", "Innsbruck"], ["Welche Wüste ist die größte heiße Wüste?", "Sahara", "Gobi", "Kalahari", "Atacama"],
      ["Auf welchem Kontinent liegt Brasilien?", "Südamerika", "Afrika", "Nordamerika", "Asien"]],
    "Natur & Technik": [
      ["Welcher Planet ist der Sonne am nächsten?", "Merkur", "Venus", "Mars", "Erde"], ["Bei wie viel Grad kocht Wasser (auf Meereshöhe)?", "100 °C", "90 °C", "80 °C", "120 °C"], ["Wie viele Beine hat eine Spinne?", "8", "6", "10", "12"],
      ["Was brauchen Pflanzen für die Fotosynthese?", "Licht", "Dunkelheit", "Salz", "Strom"], ["Woraus besteht Wasser?", "Wasserstoff und Sauerstoff", "Stickstoff und Kohlenstoff", "Helium", "Eisen und Sauerstoff"], ["Welches Gas atmen wir zum Leben ein?", "Sauerstoff", "Kohlendioxid", "Helium", "Methan"],
      ["Wie viele Knochen hat ein erwachsener Mensch ungefähr?", "206", "106", "306", "56"], ["Was ist ein Mikrocontroller wie der Arduino?", "Ein kleiner Computer", "Ein Mikroskop", "Ein Motor", "Ein Akku"], ["Welche Einheit hat elektrischer Widerstand?", "Ohm", "Volt", "Ampere", "Watt"],
      ["Welcher Planet hat die auffälligsten Ringe?", "Saturn", "Jupiter", "Mars", "Neptun"], ["Wie nennt man ein Tier, das nur Pflanzen frisst?", "Pflanzenfresser", "Fleischfresser", "Allesfresser", "Aasfresser"]],
    "Mathe": [
      ["Was ist 7 × 8?", "56", "54", "48", "64"], ["Was ist 144 : 12?", "12", "11", "14", "10"], ["Wie viel ist ein Viertel von 100?", "25", "20", "40", "50"], ["Was ist 15 + 27?", "42", "32", "41", "52"],
      ["Wie viele Ecken hat ein Sechseck?", "6", "5", "8", "7"], ["Was ist 9²?", "81", "18", "72", "99"], ["Wie viele Zentimeter sind ein Meter?", "100", "10", "1000", "50"], ["Was ist die Hälfte von 3/4?", "3/8", "3/2", "1/4", "6/8"],
      ["Wie groß ist ein rechter Winkel?", "90°", "45°", "180°", "60°"], ["Was ist 1000 − 375?", "625", "725", "635", "675"]],
    "Sport & Freizeit": [
      ["Wie viele Ringe hat das Olympia-Symbol?", "5", "4", "6", "7"], ["Wie lange dauert ein normales Fußballspiel (ohne Nachspielzeit)?", "90 Minuten", "60 Minuten", "80 Minuten", "120 Minuten"], ["Wie viele Felder hat ein Schachbrett?", "64", "36", "81", "100"],
      ["Bei welchem Sport gibt es einen Korb?", "Basketball", "Handball", "Volleyball", "Tennis"], ["Wie viele Punkte hat ein Würfel insgesamt?", "21", "18", "24", "20"], ["Wie heißt der Spielstein im Schach, der nur schräg zieht?", "Läufer", "Turm", "Springer", "Bauer"],
      ["Wie viele Spieler stehen beim Volleyball pro Team auf dem Feld?", "6", "5", "7", "11"], ["Wie heißt die Plattform, auf der Notruf Südmarck läuft?", "Roblox", "Minecraft", "Fortnite", "Steam"]]
  };
  var D = KW.load(KEY, null) || { namen: ["Spieler 1", "Spieler 2"], runden: 10, sets: Object.keys(FRAGEN), eigene: "", siege: [0, 0] };
  var sichern = function () { KW.save(KEY, D); };
  var ac = null;
  function ton(f, d) { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); var o = ac.createOscillator(), g = ac.createGain(); o.type = "triangle"; o.frequency.value = f; g.gain.setValueAtTime(.2, ac.currentTime); g.gain.exponentialRampToValueAtTime(.001, ac.currentTime + d); o.connect(g); g.connect(ac.destination); o.start(); o.stop(ac.currentTime + d); } catch (e) {} }
  function mischen(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function eigeneFragen() { return D.eigene.split("\n").map(function (z) { return z.split("|").map(function (x) { return x.trim(); }); }).filter(function (t) { return t.length >= 3 && t[0] && t[1]; }); }

  function start() {
    document.body.classList.remove("duell");
    var h = '<h2>Wer spielt?</h2><div class="row"><label class="field"><span>Spieler unten</span><input class="inp" id="n0" value="' + esc(D.namen[0]) + '"></label><label class="field"><span>Spieler oben</span><input class="inp" id="n1" value="' + esc(D.namen[1]) + '"></label></div>' +
      '<label class="field"><span>Runden</span><select class="inp" id="r">' + [5, 10, 15, 20].map(function (n) { return '<option' + (D.runden === n ? " selected" : "") + ">" + n + "</option>"; }).join("") + "</select></label>" +
      '<h2>Themen</h2><div class="card qd-sets" style="padding:4px 12px">' + Object.keys(FRAGEN).map(function (k) { return '<label><input type="checkbox" data-set="' + esc(k) + '"' + (D.sets.indexOf(k) >= 0 ? " checked" : "") + "> " + esc(k) + ' <span class="muted">(' + FRAGEN[k].length + ")</span></label>"; }).join("") +
      '<label><input type="checkbox" data-set="Eigene"' + (D.sets.indexOf("Eigene") >= 0 ? " checked" : "") + '> Eigene Fragen <span class="muted">(' + eigeneFragen().length + ')</span></label></div>' +
      '<details class="card" style="padding:12px;margin-top:10px"><summary><b>✏️ Eigene Fragen</b></summary><p class="muted">Eine pro Zeile: <code>Frage | richtig | falsch | falsch | falsch</code></p><textarea class="inp" id="eig" rows="6" placeholder="Wie heißt unser Lehrer? | Herr Maier | Herr Müller | Frau Schmidt | Herr Wagner">' + esc(D.eigene) + "</textarea></details>" +
      '<p class="muted">Leg das Handy oder Tablet flach zwischen euch. Jeder tippt auf seiner Hälfte – wer zuerst richtig liegt, bekommt den Punkt. Falsch getippt? Dann ist die Runde für dich vorbei.</p>' +
      (D.siege[0] + D.siege[1] ? '<p class="chip">Bisher: ' + esc(D.namen[0]) + " " + D.siege[0] + " : " + D.siege[1] + " " + esc(D.namen[1]) + "</p>" : "") +
      '<div class="row" style="margin:14px 0"><button type="button" class="btn primary" id="los" style="font-size:1.1rem;padding:14px 22px">⚡ Duell starten</button></div>';
    app.innerHTML = h;
    $("#eig").oninput = function () { D.eigene = this.value; sichern(); };
    $("#los").onclick = function () {
      D.namen = [$("#n0").value.trim() || "Spieler 1", $("#n1").value.trim() || "Spieler 2"]; D.runden = +$("#r").value;
      D.sets = $$("[data-set]").filter(function (c) { return c.checked; }).map(function (c) { return c.getAttribute("data-set"); }); sichern();
      var pool = []; D.sets.forEach(function (s) { pool = pool.concat(s === "Eigene" ? eigeneFragen() : FRAGEN[s]); });
      pool = pool.filter(function (f) { return f.length >= 3; });
      if (pool.length < 3) return KW.toast("Wähl mehr Themen – zu wenige Fragen.");
      spiel(mischen(pool.slice()).slice(0, Math.min(D.runden, pool.length)));
    };
  }
  function spiel(fragen) {
    document.body.classList.add("duell");
    var nr = 0, punkte = [0, 0];
    function halb(s) { return '<div class="qd-halb ' + (s ? "oben" : "unten") + '" style="--pf:' + (s ? "#b91c1c" : "#1d4ed8") + '"><div class="qd-info"><span>' + esc(D.namen[s]) + '</span><b data-p="' + s + '">0</b></div><div class="qd-frage" data-f="' + s + '"></div><div class="qd-opt" data-o="' + s + '"></div></div>'; }
    app.innerHTML = '<div class="qd-feld">' + halb(1) + '<div class="qd-mitte"><button type="button" id="abbr" aria-label="Duell beenden">✕</button><span id="stand"></span></div>' + halb(0) + "</div>";
    $("#abbr").onclick = function () { if (confirm("Duell abbrechen?")) start(); };
    function frage() {
      if (nr >= fragen.length) return ende();
      var f = fragen[nr], opts = mischen(f.slice(1).filter(Boolean).slice(0, 4).map(function (t, i) { return { t: t, ok: i === 0 }; }));
      var raus = [false, false], vorbei = false;
      $("#stand").textContent = "Frage " + (nr + 1) + " / " + fragen.length;
      [0, 1].forEach(function (s) {
        $('[data-f="' + s + '"]').textContent = f[0];
        var box = $('[data-o="' + s + '"]'); box.innerHTML = "";
        opts.forEach(function (o) {
          var b = document.createElement("button"); b.type = "button"; b.textContent = o.t;
          b.onclick = function () {
            if (vorbei || raus[s]) return;
            if (o.ok) { vorbei = true; punkte[s]++; b.classList.add("richtig"); ton(880, .15); ton(1320, .25); aufloesen(); }
            else { raus[s] = true; b.classList.add("falsch"); ton(180, .3); $$("button", box).forEach(function (x) { x.disabled = true; }); if (raus[0] && raus[1]) { vorbei = true; aufloesen(); } }
          };
          box.appendChild(b);
        });
      });
      function aufloesen() {
        [0, 1].forEach(function (s) { $('[data-p="' + s + '"]').textContent = punkte[s]; $$('[data-o="' + s + '"] button').forEach(function (x, i) { x.disabled = true; if (opts[i].ok) x.classList.add("richtig"); }); });
        nr++; setTimeout(frage, 1600);
      }
    }
    function ende() {
      document.body.classList.remove("duell");
      var sieger = punkte[0] === punkte[1] ? -1 : punkte[0] > punkte[1] ? 0 : 1;
      if (sieger >= 0) { D.siege[sieger]++; sichern(); }
      app.innerHTML = '<div class="qd-ende"><div style="font-size:3rem">' + (sieger < 0 ? "🤝" : "🏆") + '</div><h2>' + (sieger < 0 ? "Unentschieden!" : esc(D.namen[sieger]) + " gewinnt!") + '</h2><p style="font-size:1.3rem">' + esc(D.namen[0]) + " <b>" + punkte[0] + " : " + punkte[1] + "</b> " + esc(D.namen[1]) + '</p><div class="row" style="justify-content:center;margin-top:16px"><button type="button" class="btn primary" id="nochmal">Revanche!</button><button type="button" class="btn" id="zurueck">Einstellungen</button></div></div>';
      $("#nochmal").onclick = function () { $("#los") ? $("#los").click() : (start(), $("#los").click()); };
      $("#zurueck").onclick = start;
    }
    frage();
  }
  start();
  KW.footer("quizduell", function () { return D; }, function (d) { if (d && d.namen) { D = d; sichern(); start(); } });
})();
