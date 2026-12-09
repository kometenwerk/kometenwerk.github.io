/* FIDELIA Lernen – alle Schulfächer: Erklärung Schritt für Schritt + Übungen */
(function () {
  "use strict";
  var esc = L.esc, $ = L.$, $$ = L.$$;
  /* Thema: [id, Name, [Erklär-Schritte], [[Frage, richtig, [falsch…], Erklärung?]…]] */
  var GRUPPEN = [
    ["Hauptfächer", ["deutsch", "mathe", "sprachen"]],
    ["Naturwissenschaften", ["bio", "chemie", "physik", "nwt"]],
    ["Gesellschaft", ["geschichte", "erdkunde", "gk", "wbs"]],
    ["Technik & Informatik", ["info"]],
    ["Kreativ & Sport", ["musik", "kunst", "sport"]],
    ["Werte", ["religion"]],
    ["Extra", ["schach"]]
  ];
  var F = {
    deutsch: { name: "Deutsch", sym: "📝", farbe: "#dc2626", deko: "deutsch", themen: [
      ["wortarten", "Wortarten", [
        "<h3>Nomen 🏠</h3><p>Nomen (Namenwörter) bezeichnen Dinge, Lebewesen und Gedanken: <b>Haus, Katze, Freundschaft</b>. Sie werden <b>großgeschrieben</b> und haben einen Artikel (der, die, das).</p>",
        "<h3>Verben 🏃</h3><p>Verben (Tunwörter) sagen, was jemand tut oder was passiert: <b>laufen, denken, regnen</b>. Sie verändern sich je nach Person: ich lauf<b>e</b>, du läuf<b>st</b>, er läuf<b>t</b>.</p>",
        "<h3>Adjektive 🌈</h3><p>Adjektive (Wiewörter) beschreiben, wie etwas ist: <b>groß, schnell, leise</b>. Man kann sie steigern: groß – größer – am größten.</p>"],
        [["Welche Wortart ist „laufen“?", "Verb", ["Nomen", "Adjektiv", "Artikel"]],
         ["Welches Wort ist ein Nomen?", "Freundschaft", ["freundlich", "befreunden", "sehr"]],
         ["Wie wird „gut“ richtig gesteigert?", "gut – besser – am besten", ["gut – guter – am gutesten", "gut – besser – am bessersten", "gut – mehr gut – am meisten gut"]],
         ["„Der schnelle Hund bellt laut.“ – Welches Wort ist das Verb?", "bellt", ["schnelle", "Hund", "laut"]]]],
      ["dass", "das oder dass?", [
        "<h3>das 👉</h3><p><b>das</b> ist ein Artikel (das Buch) oder ein Pronomen (Das Buch, <b>das</b> ich lese …).</p>",
        "<h3>Die Ersatzprobe 🔁</h3><p>Kannst du <b>dieses, jenes</b> oder <b>welches</b> einsetzen? Dann schreibst du <b>das</b> mit einem s.</p>",
        "<h3>dass 🔗</h3><p><b>dass</b> verbindet Sätze. Davor steht fast immer ein Komma: Ich hoffe, <b>dass</b> du kommst.</p>"],
        [["Ich hoffe, ___ du kommst.", "dass", ["das"]],
         ["Das Buch, ___ ich lese, ist spannend.", "das", ["dass"]],
         ["Ich weiß, ___ ___ richtig ist.", "dass das", ["das dass", "das das", "dass dass"]],
         ["Welche Probe hilft bei „das“?", "Man kann „dieses“ oder „welches“ einsetzen.", ["Man kann „weil“ einsetzen.", "Man kann es großschreiben.", "Man kann es weglassen."]]]]] },
    mathe: { name: "Mathe", sym: "🔢", farbe: "#16a34a", deko: "mathe", mathe: true },
    sprachen: { name: "Sprachen", sym: "🗣️", farbe: "#0ea5e9", link: "sprachen" },
    bio: { name: "Biologie", sym: "🌱", farbe: "#65a30d", deko: "bio", themen: [
      ["zelle", "Die Zelle", [
        "<h3>Bausteine des Lebens 🧱</h3><p>Alle Lebewesen bestehen aus <b>Zellen</b>. Die meisten sind so klein, dass man ein <b>Mikroskop</b> braucht.</p>",
        "<h3>Was in jeder Zelle steckt</h3><p><b>Zellkern</b>: Steuerzentrale mit der Erbinformation. <b>Zellmembran</b>: dünne Hülle. <b>Mitochondrien</b>: Kraftwerke, die Energie liefern.</p>",
        "<h3>Nur bei Pflanzen 🌿</h3><p>Pflanzenzellen haben zusätzlich eine feste <b>Zellwand</b>, <b>Chloroplasten</b> (dort läuft die Fotosynthese) und eine große <b>Vakuole</b> (Zellsaft).</p>"],
        [["Was steuert die Zelle und enthält die Erbinformation?", "der Zellkern", ["die Zellwand", "die Vakuole", "der Chloroplast"]],
         ["Was haben nur Pflanzenzellen?", "Chloroplasten", ["einen Zellkern", "eine Zellmembran", "Mitochondrien"]],
         ["Wo wird in der Zelle Energie gewonnen?", "in den Mitochondrien", ["im Zellkern", "in der Zellwand", "in der Vakuole"]],
         ["Womit macht man Zellen sichtbar?", "mit dem Mikroskop", ["mit dem Fernglas", "mit dem Thermometer", "mit dem Kompass"]]]],
      ["foto", "Fotosynthese", [
        "<h3>Pflanzen machen ihr Essen selbst ☀️</h3><p>Bei der <b>Fotosynthese</b> stellen Pflanzen <b>Traubenzucker</b> her.</p>",
        "<h3>Was sie dafür brauchen</h3><p><b>Licht</b> + <b>Wasser</b> (aus dem Boden) + <b>Kohlenstoffdioxid</b> (aus der Luft). Der grüne Farbstoff <b>Chlorophyll</b> fängt das Licht ein.</p>",
        "<h3>Ein tolles Abfallprodukt 🌬️</h3><p>Dabei entsteht <b>Sauerstoff</b> – den atmen wir ein.</p>"],
        [["Welches Gas nehmen Pflanzen für die Fotosynthese auf?", "Kohlenstoffdioxid", ["Sauerstoff", "Stickstoff", "Helium"]],
         ["Was entsteht bei der Fotosynthese außer Traubenzucker?", "Sauerstoff", ["Kohlenstoffdioxid", "Stickstoff", "Wasserstoff"]],
         ["Welcher Farbstoff fängt das Licht ein?", "Chlorophyll", ["Hämoglobin", "Melanin", "Koffein"]],
         ["Was liefert die Energie für die Fotosynthese?", "Licht", ["Wind", "Erdwärme", "Regen"]]]]] },
    chemie: { name: "Chemie", sym: "🧪", farbe: "#9333ea", deko: "chemie", themen: [
      ["atome", "Atome & Elemente", [
        "<h3>Alles besteht aus Atomen ⚛️</h3><p>Ein Atom hat einen <b>Kern</b> aus Protonen und Neutronen. Drumherum bewegen sich <b>Elektronen</b> in der Hülle.</p>",
        "<h3>Elemente</h3><p>Ein <b>Element</b> ist eine Atomsorte mit Symbol: <b>H</b> Wasserstoff, <b>O</b> Sauerstoff, <b>C</b> Kohlenstoff, <b>Fe</b> Eisen, <b>Au</b> Gold, <b>Ag</b> Silber.</p>",
        "<h3>Das Periodensystem 📋</h3><p>Es ordnet alle Elemente nach der <b>Zahl ihrer Protonen</b> (Ordnungszahl). Wasserstoff hat 1 Proton und steht deshalb ganz vorne.</p>"],
        [["Welches Symbol hat Sauerstoff?", "O", ["S", "Sa", "Ox"]],
         ["Wofür steht das Symbol Fe?", "Eisen", ["Fluor", "Phosphor", "Blei"]],
         ["Was befindet sich im Atomkern?", "Protonen und Neutronen", ["Elektronen und Protonen", "nur Elektronen", "Moleküle"]],
         ["Wonach ordnet das Periodensystem die Elemente?", "nach der Zahl der Protonen", ["nach dem Alphabet", "nach der Farbe", "nach dem Entdeckungsjahr"]],
         ["Welches Symbol hat Gold?", "Au", ["Go", "Gd", "Ag"]]]],
      ["zustaende", "Aggregatzustände", [
        "<h3>Fest, flüssig, gasförmig 🧊💧☁️</h3><p>Wasser kann <b>fest</b> (Eis), <b>flüssig</b> (Wasser) und <b>gasförmig</b> (Wasserdampf) sein.</p>",
        "<h3>Übergänge</h3><p>fest → flüssig: <b>Schmelzen</b> · flüssig → fest: <b>Erstarren</b> · flüssig → gasförmig: <b>Verdampfen</b> · gasförmig → flüssig: <b>Kondensieren</b>.</p>",
        "<h3>Wichtige Zahlen 🌡️</h3><p>Wasser erstarrt bei <b>0 °C</b> und siedet (auf Meereshöhe) bei <b>100 °C</b>.</p>"],
        [["Wie heißt der Übergang von flüssig zu gasförmig?", "Verdampfen", ["Kondensieren", "Schmelzen", "Erstarren"]],
         ["Bei wie viel Grad siedet Wasser auf Meereshöhe?", "100 °C", ["0 °C", "50 °C", "212 °C"]],
         ["Wie heißt der Übergang von gasförmig zu flüssig?", "Kondensieren", ["Verdampfen", "Sublimieren", "Schmelzen"]],
         ["Bei 0 °C wird Wasser zu Eis. Wie heißt das?", "Erstarren", ["Schmelzen", "Verdampfen", "Kondensieren"]]]]] },
    physik: { name: "Physik", sym: "🔭", farbe: "#0369a1", deko: "physik", themen: [
      ["strom", "Der Stromkreis", [
        "<h3>Strom braucht einen Kreis 🔁</h3><p>Strom fließt nur in einem <b>geschlossenen Stromkreis</b>: Quelle (Batterie) → Leitung → Verbraucher (Lampe) → zurück.</p>",
        "<h3>Leiter und Isolatoren</h3><p><b>Metalle</b> wie Kupfer leiten Strom gut. <b>Gummi, Glas, Kunststoff und Holz</b> leiten nicht – sie isolieren.</p>",
        "<h3>Reihe oder parallel? 💡💡</h3><p>In der <b>Reihenschaltung</b> gehen alle Lampen aus, wenn eine kaputt ist. In der <b>Parallelschaltung</b> leuchten die anderen weiter. Die Spannung misst man in <b>Volt</b>, die Stromstärke in <b>Ampere</b>.</p>"],
        [["Was braucht eine Lampe, damit sie leuchtet?", "einen geschlossenen Stromkreis", ["nur ein Kabel", "eine Batterie ohne Kabel", "einen offenen Stromkreis"]],
         ["Welcher Stoff leitet Strom gut?", "Kupfer", ["Gummi", "Glas", "Holz"]],
         ["In welcher Einheit misst man die Spannung?", "Volt", ["Ampere", "Watt", "Ohm"]],
         ["Bei welcher Schaltung gehen alle Lampen aus, wenn eine kaputt ist?", "Reihenschaltung", ["Parallelschaltung", "bei beiden", "bei keiner"]]]],
      ["tempo", "Geschwindigkeit", [
        "<h3>Wie schnell? 🚲</h3><p>Geschwindigkeit = Weg geteilt durch Zeit: <b>v = s : t</b>.</p>",
        "<h3>Beispiel</h3><p>30 km in 2 Stunden → 30 : 2 = <b>15 km/h</b>.</p>",
        "<h3>Umrechnen</h3><p><b>1 m/s = 3,6 km/h</b>. Also sind 10 m/s genau 36 km/h. Licht ist viel schneller als Schall – deshalb siehst du den Blitz vor dem Donner.</p>"],
        [["Ein Radfahrer fährt 30 km in 2 Stunden. Wie schnell ist er?", "15 km/h", ["60 km/h", "32 km/h", "28 km/h"]],
         ["Wie lautet die Formel für die Geschwindigkeit?", "v = s : t", ["v = s · t", "v = t : s", "v = s + t"]],
         ["10 m/s sind wie viel km/h?", "36 km/h", ["10 km/h", "3,6 km/h", "100 km/h"]],
         ["Was ist schneller?", "Licht", ["Schall", "beide gleich schnell"]]]]] },
    nwt: { name: "NwT", sym: "🤖", farbe: "#d4561a", deko: "info", extra: [["Kometenwerk Code", "💻", "../code/"], ["Kometenwerk Werkstatt", "🛠️", "../werkstatt/"]], themen: [
      ["arduino", "Arduino-Grundlagen", [
        "<h3>Was ist ein Arduino? 🔌</h3><p>Ein kleiner Computer (<b>Mikrocontroller</b>), der Lampen, Motoren und Sensoren steuern kann.</p>",
        "<h3>setup() und loop()</h3><p><b>setup()</b> läuft einmal beim Start. <b>loop()</b> läuft danach immer wieder. <b>delay(1000)</b> wartet 1000 Millisekunden = 1 Sekunde.</p>",
        "<h3>LED anschließen 💡</h3><p>Mit <b>digitalWrite(13, HIGH)</b> schaltest du Pin 13 ein, mit LOW aus. Eine LED braucht immer einen <b>Vorwiderstand</b>, sonst fließt zu viel Strom.</p>"],
        [["Wie oft läuft setup()?", "einmal beim Start", ["immer wieder", "nie", "jede Sekunde"]],
         ["Was macht delay(1000)?", "es wartet 1 Sekunde", ["es wartet 1000 Sekunden", "es schaltet Pin 1000 ein", "es zählt bis 1000"]],
         ["Warum braucht eine LED einen Vorwiderstand?", "damit nicht zu viel Strom fließt", ["damit sie bunter leuchtet", "damit sie blinkt", "weil sie sonst nicht passt"]],
         ["Was macht digitalWrite(13, HIGH)?", "Pin 13 wird eingeschaltet", ["Pin 13 wird ausgeschaltet", "Pin 13 misst Licht", "Pin 13 wird gelöscht"]]]]] },
    geschichte: { name: "Geschichte", sym: "🏺", farbe: "#a16207", deko: "geschichte", themen: [
      ["rom", "Das Römische Reich", [
        "<h3>Rom entsteht 🐺</h3><p>Der Sage nach gründeten die Zwillinge Romulus und Remus Rom im Jahr <b>753 v. Chr.</b></p>",
        "<h3>Republik und Kaiser</h3><p>Erst war Rom eine Republik. <b>Augustus</b> wurde 27 v. Chr. der erste Kaiser.</p>",
        "<h3>Die Römer bei uns 🧱</h3><p>Der <b>Limes</b> war die Grenze zu Germanien – Reste gibt es auch in Baden-Württemberg. Das Weströmische Reich endete <b>476 n. Chr.</b></p>"],
        [["Wann wurde Rom der Sage nach gegründet?", "753 v. Chr.", ["476 n. Chr.", "1492", "44 v. Chr."]],
         ["Wer war der erste römische Kaiser?", "Augustus", ["Caesar", "Nero", "Romulus"], "Caesar war Diktator, aber nie Kaiser."],
         ["Wie hieß der römische Grenzwall in Germanien?", "Limes", ["Chinesische Mauer", "Hadrianswall", "Berliner Mauer"]],
         ["Wann endete das Weströmische Reich?", "476 n. Chr.", ["753 v. Chr.", "1871", "800 n. Chr."]]]],
      ["zeitstrahl", "Deutschland seit 1871", [
        "<h3>1871 bis 1945</h3><p><b>1871</b> Gründung des Deutschen Kaiserreichs · <b>1914–1918</b> Erster Weltkrieg · <b>1933–1945</b> NS-Diktatur und Zweiter Weltkrieg.</p>",
        "<h3>Zwei deutsche Staaten</h3><p><b>1949</b> entstehen die Bundesrepublik Deutschland und die DDR. <b>1961</b> wird die Berliner Mauer gebaut.</p>",
        "<h3>Die Einheit 🇩🇪</h3><p>Am <b>9. November 1989</b> fällt die Mauer. Am <b>3. Oktober 1990</b> wird Deutschland wiedervereinigt – das ist heute Feiertag.</p>"],
        [["Wann fiel die Berliner Mauer?", "1989", ["1961", "1990", "1945"]],
         ["An welchem Tag feiern wir die Deutsche Einheit?", "3. Oktober", ["9. November", "1. Mai", "17. Juni"]],
         ["Wann wurde die Bundesrepublik Deutschland gegründet?", "1949", ["1945", "1871", "1990"]],
         ["Wann endete der Zweite Weltkrieg in Europa?", "1945", ["1918", "1939", "1949"]]]]] },
    erdkunde: { name: "Erdkunde", sym: "🧭", farbe: "#0d9488", deko: "erdkunde", themen: [
      ["welt", "Kontinente & Ozeane", [
        "<h3>7 Kontinente 🌍</h3><p>Meistens zählt man sieben: <b>Afrika, Antarktika, Asien, Australien, Europa, Nordamerika, Südamerika</b>.</p>",
        "<h3>Die Größten</h3><p>Der größte Kontinent ist <b>Asien</b>. Der größte Ozean ist der <b>Pazifische Ozean</b>.</p>",
        "<h3>Weitere Ozeane 🌊</h3><p>Atlantischer Ozean, Indischer Ozean, Nordpolarmeer und Südpolarmeer.</p>"],
        [["Wie viele Kontinente zählt man meistens?", "7", ["5", "6", "9"]],
         ["Welcher ist der größte Kontinent?", "Asien", ["Afrika", "Europa", "Nordamerika"]],
         ["Welcher ist der größte Ozean?", "der Pazifische Ozean", ["der Atlantische Ozean", "der Indische Ozean", "das Nordpolarmeer"]],
         ["Auf welchem Kontinent liegt Ägypten?", "Afrika", ["Asien", "Europa", "Südamerika"]]]],
      ["de", "Deutschland", [
        "<h3>16 Bundesländer 🗺️</h3><p>Deutschland hat <b>16 Bundesländer</b>. Die Hauptstadt ist <b>Berlin</b>.</p>",
        "<h3>Baden-Württemberg</h3><p>Die Landeshauptstadt ist <b>Stuttgart</b>. Im Westen bildet der <b>Rhein</b> die Grenze zu Frankreich.</p>",
        "<h3>Rekorde ⛰️</h3><p>Der höchste Berg Deutschlands ist die <b>Zugspitze</b> (2962 m) in Bayern. Der höchste Berg im Schwarzwald ist der Feldberg.</p>"],
        [["Wie viele Bundesländer hat Deutschland?", "16", ["12", "14", "18"]],
         ["Was ist die Hauptstadt von Baden-Württemberg?", "Stuttgart", ["Freiburg", "Karlsruhe", "Mannheim"]],
         ["Wie heißt der höchste Berg Deutschlands?", "Zugspitze", ["Feldberg", "Brocken", "Watzmann"]],
         ["Welcher Fluss bildet die Grenze zwischen Baden-Württemberg und Frankreich?", "Rhein", ["Donau", "Neckar", "Main"]]]]] },
    gk: { name: "Gemeinschaftskunde", sym: "🏛️", farbe: "#475569", themen: [
      ["demokratie", "Demokratie in Deutschland", [
        "<h3>Das Grundgesetz 📜</h3><p>Die Verfassung Deutschlands heißt <b>Grundgesetz</b> (seit 1949). Darin stehen die Grundrechte, zum Beispiel die Meinungsfreiheit.</p>",
        "<h3>Gewaltenteilung ⚖️</h3><p>Die Macht ist aufgeteilt: <b>Legislative</b> (Bundestag macht Gesetze), <b>Exekutive</b> (Regierung führt sie aus), <b>Judikative</b> (Gerichte urteilen).</p>",
        "<h3>Wahlen 🗳️</h3><p>Der Bundestag wird normalerweise <b>alle 4 Jahre</b> gewählt. Die Wahl ist allgemein, unmittelbar, frei, gleich und <b>geheim</b>.</p>"],
        [["Wie heißt die Verfassung Deutschlands?", "das Grundgesetz", ["das Bürgerliche Gesetzbuch", "das Schulgesetz", "das Bundesbuch"]],
         ["Welche Gewalt macht die Gesetze?", "die Legislative (Bundestag)", ["die Exekutive", "die Judikative", "die Polizei"]],
         ["Wie oft wird der Bundestag normalerweise gewählt?", "alle 4 Jahre", ["jedes Jahr", "alle 2 Jahre", "alle 10 Jahre"]],
         ["Was bedeutet „geheime Wahl“?", "Niemand darf sehen, wen ich wähle.", ["Nur wenige dürfen wählen.", "Die Wahl wird nicht angekündigt.", "Man wählt nur online."]]]]] },
    wbs: { name: "Wirtschaft", sym: "💶", farbe: "#15803d", themen: [
      ["geld", "Geld & Markt", [
        "<h3>Bedürfnisse 🍞📱</h3><p><b>Grundbedürfnisse</b> brauchen alle zum Leben: Essen, Trinken, Kleidung, Wohnung. Andere Wünsche (Handy, Urlaub) sind schön, aber nicht lebensnotwendig.</p>",
        "<h3>Budget</h3><p>Ein <b>Budget</b> ist ein Plan: Wie viel Geld habe ich, und wofür gebe ich es aus? Einnahmen minus Ausgaben = was übrig bleibt.</p>",
        "<h3>Angebot und Nachfrage 📈</h3><p>Wollen viele etwas kaufen, aber es gibt wenig davon, <b>steigt</b> meist der Preis. Gibt es viel davon und wenige wollen es, <b>sinkt</b> er.</p>"],
        [["Was ist ein Grundbedürfnis?", "Essen und Trinken", ["ein neues Handy", "Urlaub", "eine Spielkonsole"]],
         ["Viele wollen etwas kaufen, es gibt aber wenig davon. Was steigt meist?", "der Preis", ["die Menge", "das Angebot", "die Zahl der Läden"]],
         ["Du hast 20 € und gibst 12 € aus. Wie viel bleibt übrig?", "8 €", ["12 €", "32 €", "6 €"]],
         ["Was ist ein Budget?", "ein Plan, wie viel Geld man wofür ausgibt", ["eine Bank", "eine Steuer", "ein Kredit"]]]]] },
    info: { name: "Informatik", sym: "💻", farbe: "#1e293b", deko: "info", themen: [
      ["binaer", "Algorithmen & Binärzahlen", [
        "<h3>Algorithmus 📋</h3><p>Ein Algorithmus ist eine <b>eindeutige Schritt-für-Schritt-Anleitung</b> – wie ein Rezept, das ein Computer genau befolgen kann.</p>",
        "<h3>Nur 0 und 1</h3><p>Computer rechnen mit <b>Bits</b> (0 oder 1). <b>8 Bit = 1 Byte</b>.</p>",
        "<h3>Binär lesen 🔢</h3><p>Von rechts haben die Stellen die Werte 1, 2, 4, 8 … <b>101</b> = 4 + 0 + 1 = <b>5</b>. <b>1111</b> = 8 + 4 + 2 + 1 = <b>15</b>.</p>"],
        [["Was ist ein Algorithmus?", "eine eindeutige Schritt-für-Schritt-Anleitung", ["ein Computervirus", "ein Bildschirm", "ein Kabel"]],
         ["Wie viele Bit hat ein Byte?", "8", ["2", "10", "16"]],
         ["Welche Zahl ist die Binärzahl 101?", "5", ["101", "3", "6"]],
         ["Welche Zahl ist die Binärzahl 1111?", "15", ["4", "1111", "16"]]]],
      ["sicher", "Sicher im Netz", [
        "<h3>Gute Passwörter 🔐</h3><p>Lang (mindestens 12 Zeichen), mit Groß- und Kleinbuchstaben, Zahlen und Sonderzeichen – und für <b>jedes Konto ein eigenes</b>.</p>",
        "<h3>Persönliche Daten 🏠</h3><p>Adresse, Telefonnummer und Fotos von dir gehören nicht öffentlich ins Netz und nicht zu Fremden.</p>",
        "<h3>Komisches Gefühl? 🛑</h3><p>Fragt dich jemand Fremdes nach Daten oder Bildern: nicht antworten und einem Erwachsenen Bescheid geben.</p>"],
        [["Welches Passwort ist am sichersten?", "Mond!Rad7_Kiste+Blau", ["123456", "passwort", "Anna2014"]],
         ["Soll man ein Passwort für alle Konten benutzen?", "Nein, besser für jedes Konto ein eigenes.", ["Ja, dann vergisst man es nicht.", "Ja, wenn es lang ist."]],
         ["Ein Fremder fragt im Chat nach deiner Adresse. Was tust du?", "Nicht antworten und einem Erwachsenen Bescheid geben.", ["Die Adresse schicken.", "Nur die Straße schicken.", "Ein Foto vom Haus schicken."]]]]] },
    musik: { name: "Musik", sym: "🎵", farbe: "#db2777", deko: "musik", extra: [["Noten lesen", "🎼", "#spiel/noten"], ["Bassschlüssel", "𝄢", "#spiel/bass"], ["Gehörtraining", "👂", "#spiel/gehoer"], ["Rhythmus-Ohr", "🥁", "#spiel/rhythmus"], ["Klaviatur", "🎹", "#spiel/klavier"]], themen: [
      ["werte", "Notenwerte", [
        "<h3>Wie lang dauert eine Note? ⏱️</h3><p>Im 4/4-Takt dauert eine <b>ganze Note</b> 4 Schläge, eine <b>halbe</b> 2, eine <b>Viertel</b> 1 und eine <b>Achtel</b> einen halben Schlag.</p>",
        "<h3>Die Tonleiter 🎹</h3><p>In Deutschland heißen die Stammtöne <b>c – d – e – f – g – a – h – c</b>. Statt „B“ sagt man bei uns <b>H</b>!</p>",
        "<h3>Taktstriche</h3><p>Taktstriche teilen die Musik in gleich lange Stücke. Im 4/4-Takt passen genau 4 Viertel in einen Takt.</p>"],
        [["Wie viele Viertelnoten passen in eine ganze Note?", "4", ["2", "8", "1"]],
         ["Wie viele Schläge dauert eine halbe Note im 4/4-Takt?", "2", ["1", "4", "3"]],
         ["Was ist kürzer?", "die Achtelnote", ["die Viertelnote", "beide gleich lang"]],
         ["Wie heißt bei uns der Ton zwischen a und c?", "h", ["b", "d", "g"]]]]] },
    kunst: { name: "Kunst", sym: "🎨", farbe: "#ea580c", deko: "kunst", themen: [
      ["farben", "Farbenlehre", [
        "<h3>Grundfarben 🟡🔴🔵</h3><p>Im Malkasten: <b>Gelb, Rot (Magenta) und Blau (Cyan)</b>. Aus ihnen kann man fast alle anderen Farben mischen.</p>",
        "<h3>Mischfarben</h3><p>Gelb + Blau = <b>Grün</b> · Rot + Gelb = <b>Orange</b> · Rot + Blau = <b>Violett</b>.</p>",
        "<h3>Komplementärfarben</h3><p>Sie liegen sich im Farbkreis gegenüber und leuchten nebeneinander besonders stark: Rot–Grün, Blau–Orange, Gelb–Violett.</p>"],
        [["Gelb + Blau ergibt …", "Grün", ["Orange", "Violett", "Braun"]],
         ["Rot + Gelb ergibt …", "Orange", ["Grün", "Violett", "Rosa"]],
         ["Was ist die Komplementärfarbe von Blau?", "Orange", ["Grün", "Violett", "Gelb"]],
         ["Welche Farbe ist keine Grundfarbe im Malkasten?", "Grün", ["Gelb", "Rot", "Blau"]]]]] },
    sport: { name: "Sport", sym: "⚽", farbe: "#0891b2", deko: "sport", themen: [
      ["regeln", "Teams & Aufwärmen", [
        "<h3>Aufwärmen 🔥</h3><p>Vor dem Sport wärmt man sich auf: Herz, Kreislauf und Muskeln werden vorbereitet – so verletzt man sich seltener.</p>",
        "<h3>Wie viele pro Team?</h3><p>Fußball <b>11</b> · Handball <b>7</b> · Volleyball <b>6</b> · Basketball <b>5</b> Spielerinnen und Spieler auf dem Feld.</p>",
        "<h3>Fair Play 🤝</h3><p>Regeln einhalten, Gegner respektieren, nach dem Spiel die Hand geben – egal ob gewonnen oder verloren.</p>"],
        [["Wie viele Spieler hat eine Fußballmannschaft auf dem Feld?", "11", ["9", "10", "12"]],
         ["Wie viele Spieler stehen beim Volleyball pro Team auf dem Feld?", "6", ["5", "7", "11"]],
         ["Wie viele Spieler hat ein Basketball-Team auf dem Feld?", "5", ["6", "7", "4"]],
         ["Warum wärmt man sich vor dem Sport auf?", "damit Muskeln und Herz bereit sind und man sich seltener verletzt", ["damit man müde wird", "weil es nur Profis machen", "damit man schneller schwitzt"]]]]] },
    religion: { name: "Religion & Ethik", sym: "🕊️", farbe: "#7c3aed", themen: [
      ["welt", "Weltreligionen", [
        "<h3>Christentum, Judentum, Islam</h3><p><b>Christentum</b>: Bibel, Kirche, Jesus Christus. <b>Judentum</b>: Tora, Synagoge. <b>Islam</b>: Koran, Moschee, Prophet Mohammed.</p>",
        "<h3>Hinduismus und Buddhismus</h3><p><b>Hinduismus</b>: Veden, viele Gottheiten, Tempel. <b>Buddhismus</b>: geht auf Siddhartha Gautama, den Buddha, zurück.</p>",
        "<h3>Feste 🎉</h3><p>Weihnachten (Christentum), Chanukka (Judentum), Ramadan und Zuckerfest (Islam), Diwali (Hinduismus), Vesakh (Buddhismus).</p>"],
        [["Wie heißt das Gotteshaus im Judentum?", "Synagoge", ["Moschee", "Kirche", "Pagode"]],
         ["Wie heißt die heilige Schrift im Islam?", "Koran", ["Tora", "Bibel", "Veden"]],
         ["Welche Religion geht auf Siddhartha Gautama zurück?", "Buddhismus", ["Hinduismus", "Christentum", "Islam"]],
         ["Welches Fest feiern Christen zur Geburt Jesu?", "Weihnachten", ["Ostern", "Pfingsten", "Chanukka"]]]],
      ["ethik", "Gut zusammenleben", [
        "<h3>Die Goldene Regel ✨</h3><p>„Behandle andere so, wie du selbst behandelt werden möchtest.“ Diese Regel gibt es in vielen Religionen und Kulturen.</p>",
        "<h3>Toleranz</h3><p>Toleranz heißt: Andere Meinungen und Lebensweisen <b>respektieren</b>, auch wenn man sie selbst nicht teilt.</p>",
        "<h3>Dilemma 🤔</h3><p>Ein Dilemma ist eine Lage, in der <b>jede Entscheidung einen Nachteil</b> hat. Dann hilft es, Gründe abzuwägen.</p>"],
        [["Wie lautet die Goldene Regel?", "Behandle andere so, wie du selbst behandelt werden möchtest.", ["Wer zuerst kommt, mahlt zuerst.", "Der Stärkere hat immer recht.", "Jeder denkt nur an sich."]],
         ["Was bedeutet Toleranz?", "andere Meinungen respektieren, auch wenn man sie nicht teilt", ["immer derselben Meinung sein", "andere Meinungen verbieten", "nie seine Meinung sagen"]],
         ["Was ist ein Dilemma?", "eine Lage, in der jede Entscheidung einen Nachteil hat", ["eine einfache Rechenaufgabe", "ein Fest", "ein Gesetz"]]]]] },
    schach: { name: "Schach", sym: "♟️", farbe: "#78350f", deko: "schach", extra: [["Gegen Kompi", "🤖", "#schach/kompi"], ["Rätsel", "🧩", "#schach/raetsel"], ["Zu zweit", "👥", "#schach/zuzweit"], ["Figuren lernen", "♞", "#spiel/figuren"]], themen: [
      ["regeln", "Regeln & Werte", [
        "<h3>Die Figuren ♔♕♖♗♘♙</h3><p>Ungefährer Wert: Bauer <b>1</b>, Springer <b>3</b>, Läufer <b>3</b>, Turm <b>5</b>, Dame <b>9</b>. Der König ist unbezahlbar – verlierst du ihn, ist das Spiel vorbei.</p>",
        "<h3>Schach und Matt</h3><p><b>Schach</b>: Der König wird angegriffen. <b>Matt</b>: Er kann nicht mehr entkommen – Spiel gewonnen. <b>Patt</b>: Wer am Zug ist, hat keinen erlaubten Zug, steht aber nicht im Schach – unentschieden.</p>",
        "<h3>Besondere Züge</h3><p>Der <b>Springer</b> kann über Figuren springen. Erreicht ein <b>Bauer</b> die letzte Reihe, wird er umgewandelt – meistens in eine Dame.</p>"],
        [["Wie viel ist eine Dame ungefähr wert (in Bauern)?", "9", ["5", "3", "12"]],
         ["Welche Figur kann über andere springen?", "der Springer", ["der Läufer", "der Turm", "die Dame"]],
         ["Was ist ein Patt?", "Wer am Zug ist, hat keinen erlaubten Zug, steht aber nicht im Schach – unentschieden.", ["Der König wird geschlagen.", "Der König steht im Schach und kann nicht entkommen.", "Ein Bauer wird umgewandelt."]],
         ["Was passiert, wenn ein Bauer die letzte Reihe erreicht?", "Er wird umgewandelt, meistens in eine Dame.", ["Er wird vom Brett genommen.", "Das Spiel endet.", "Er läuft wieder zurück."]]]]] }
  };
  L.FAECHER = F;

  function themaFragen(f, t) {
    return L.mischen(t[3]).map(function (q) { var o = L.optionen(q[1], q[2], q[2].length + 1); return { art: "wahl", frage: "Frage", gross: esc(q[0]), optionen: o.optionen.map(esc), richtig: o.richtig, erkl: q[3] ? "💡 " + esc(q[3]) : "" }; });
  }
  function themenVon(id) { return id === "mathe" ? L.MATHE_THEMEN : F[id].themen; }
  function anteil(id) { var t = themenVon(id) || [], D = L.D(); if (!t.length) return 0; return Math.round(100 * t.filter(function (x) { return D.themen[id + "/" + x[0]]; }).length / t.length); }

  L.seite("faecher", function () {
    var h = '<section class="l-hero">' + L.kompi("", "physik") + '<div><h2>Alle Fächer</h2><p>Erklärungen Schritt für Schritt und Übungen für Klasse 5 bis 10.</p></div></section>';
    GRUPPEN.forEach(function (g) {
      h += '<h2 class="sec">' + esc(g[0]) + '</h2><div class="l-grid">';
      g[1].forEach(function (id) { var f = F[id], n = f.link ? null : (themenVon(id) || []).length; h += '<a class="l-tile" style="--c:' + f.farbe + '" href="#' + (f.link || "fach/" + id) + '"><span class="s">' + f.sym + "</span><b>" + esc(f.name) + "</b><small>" + (f.link ? "7 Sprachen" : n + (n === 1 ? " Thema" : " Themen") + (f.extra ? " + " + f.extra.length + " Extras" : "")) + "</small>" + (f.link ? "" : '<span class="l-bar"><i style="width:' + anteil(id) + '%"></i></span>') + "</a>"; });
      h += "</div>";
    });
    h += '<div class="l-hinweis">🚧 Weitere Themen kommen nach und nach dazu. Hast du einen Fehler entdeckt oder wünschst dir ein Thema? <a href="../hilfe/">Schreib uns!</a></div>';
    L.zeige(h);
  });
  L.seite("fach", function (id) {
    var f = F[id]; if (!f || f.link) return L.geh("faecher");
    var D = L.D(), t = themenVon(id);
    var h = L.zurueck("faecher", "Alle Fächer") + '<div class="l-titel"><span class="s">' + f.sym + "</span><div><h2>" + esc(f.name) + '</h2><small class="muted">' + t.length + " Themen</small></div></div>";
    if (f.extra) h += '<h2 class="sec">Extras</h2><div class="l-grid">' + f.extra.map(function (e) { return '<a class="l-tile" style="--c:' + f.farbe + '" href="' + e[2] + '"><span class="s">' + e[1] + "</span><b>" + esc(e[0]) + "</b><small>" + (e[2].charAt(0) === "#" ? "Interaktiv üben" : "Andere OMNIVIA-App ↗") + "</small></a>"; }).join("") + "</div>";
    h += '<h2 class="sec">Themen</h2><ul class="l-list">' + t.map(function (x) { var st = D.themen[id + "/" + x[0]]; return '<li><a class="l-row" href="#thema/' + id + "/" + x[0] + '"><span class="s">' + (st ? (st.best >= 100 ? "🏆" : "✅") : "📖") + '</span><span class="t"><b>' + esc(x[1]) + "</b><small>" + (st ? st.mal + "× geübt · Bestwert " + st.best + " %" : "Erklärung + Übung") + "</small></span>›</a></li>"; }).join("") + "</ul>";
    L.zeige(h);
  });
  L.seite("thema", function (id, tid) {
    var f = F[id], t = f && (themenVon(id) || []).filter(function (x) { return x[0] === tid; })[0];
    if (!t) return L.geh("faecher");
    var schritt = 0, n = t[2].length;
    function zeige() {
      L.zeige(L.zurueck("fach/" + id, f.name) + '<div class="l-titel"><span class="s">' + f.sym + "</span><h2>" + esc(t[1]) + '</h2></div><div class="l-frage">' + L.kompi(schritt === n - 1 ? "froh" : "", f.deko) + '<div class="l-blase"><span class="klein">KOMPI ERKLÄRT · SCHRITT ' + (schritt + 1) + " VON " + n + '</span><div class="l-schritt">' + t[2][schritt] + "</div></div></div>" +
        '<div class="l-schritt-nav"><button class="btn" id="zurueck"' + (schritt ? "" : " disabled") + ' aria-label="Vorheriger Schritt">‹</button><span class="pkt">' + t[2].map(function (x, i) { return '<i class="' + (i <= schritt ? "an" : "") + '"></i>'; }).join("") + "</span>" + (schritt < n - 1 ? '<button class="btn primary" id="vor">Weiter ›</button>' : "") + "</div>" +
        (schritt === n - 1 ? '<button class="l-gross" id="ueben" style="margin-top:18px">Jetzt üben ✏️</button>' : "") +
        '<details class="l-erkl" style="margin-top:18px"><summary>Alles auf einen Blick</summary>' + t[2].join("") + "</details>");
      if ($("#vor")) $("#vor").onclick = function () { schritt++; zeige(); };
      $("#zurueck").onclick = function () { if (schritt) { schritt--; zeige(); } };
      if ($("#ueben")) $("#ueben").onclick = ueben;
    }
    function ueben() {
      var fragen = id === "mathe" ? L.MATHE[t[3]](8) : themaFragen(f, t);
      L.runde({ titel: f.name + " · " + t[1], deko: f.deko, fragen: fragen, zurueck: "fach/" + id, xp: 10, zaehler: id === "mathe" ? "mathe" : null,
        ende: function (e) { var D = L.D(), k = id + "/" + tid, s = D.themen[k] || { mal: 0, best: 0 }; s.mal++; s.best = Math.max(s.best, e.genau); D.themen[k] = s; L.speichern(); },
        nochmal: ueben });
    }
    zeige();
  });
})();
