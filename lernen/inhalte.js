/* FIDELIA Lernen – weitere Themen für alle Fächer */
(function () {
  "use strict";
  var F = L.FAECHER;
  function dazu(id, themen) { F[id].themen = F[id].themen.concat(themen); }

  dazu("deutsch", [
    ["zeiten", "Zeitformen", [
      "<h3>Gegenwart und Vergangenheit ⏳</h3><p><b>Präsens</b>: ich gehe · <b>Präteritum</b>: ich ging · <b>Perfekt</b>: ich bin gegangen.</p>",
      "<h3>Noch weiter zurück</h3><p><b>Plusquamperfekt</b>: ich war gegangen – passiert <b>vor</b> etwas anderem in der Vergangenheit.</p>",
      "<h3>Zukunft 🔮</h3><p><b>Futur I</b>: ich werde gehen. Das Perfekt bildest du mit <b>haben</b> oder <b>sein</b> + Partizip (gespielt, gegangen).</p>"],
      [["„Ich ging“ steht im …", "Präteritum", ["Präsens", "Perfekt", "Futur I"]],
       ["Welche Form steht im Perfekt?", "ich habe gespielt", ["ich spielte", "ich spiele", "ich werde spielen"]],
       ["„Wir werden lachen“ steht im …", "Futur I", ["Präteritum", "Perfekt", "Präsens"]],
       ["Wie lautet das Präteritum von „er sieht“?", "er sah", ["er sehte", "er hat gesehen", "er seht"]]]],
    ["komma", "Kommasetzung", [
      "<h3>Aufzählungen</h3><p>Zwischen Aufzählungen steht ein Komma: Äpfel, Birnen und Bananen. <b>Vor „und“ steht kein Komma.</b></p>",
      "<h3>Nebensätze 🔗</h3><p>Vor <b>weil, dass, wenn, obwohl, als</b> steht ein Komma: Ich bleibe zu Hause, weil es regnet.</p>",
      "<h3>Anrede 👋</h3><p>Sprichst du jemanden an, trennt ein Komma den Namen ab: Tim, kommst du mit?</p>"],
      [["Wohin gehört das Komma? „Ich bleibe zu Hause weil es regnet.“", "vor „weil“", ["vor „zu“", "nach „regnet“", "nach „Ich“"]],
       ["Steht in einer Aufzählung vor „und“ ein Komma?", "Nein", ["Ja", "Nur bei mehr als drei Wörtern"]],
       ["Welcher Satz ist richtig?", "Ich weiß, dass du recht hast.", ["Ich weiß dass, du recht hast.", "Ich, weiß dass du recht hast.", "Ich weiß dass du, recht hast."]],
       ["„Tim komm bitte her!“ – Wo fehlt das Komma?", "nach „Tim“", ["nach „komm“", "nach „bitte“", "Es fehlt keins."]]]],
    ["satzglieder", "Satzglieder", [
      "<h3>Subjekt und Prädikat</h3><p><b>Subjekt</b>: Wer oder was? · <b>Prädikat</b>: Was tut jemand? „<b>Der Hund</b> <b>bellt</b>.“</p>",
      "<h3>Objekte</h3><p><b>Akkusativobjekt</b>: Wen oder was? · <b>Dativobjekt</b>: Wem? „Ich schenke <b>meiner Oma</b> (wem?) <b>Blumen</b> (was?).“</p>",
      "<h3>Umstellprobe 🔀</h3><p>Was beim Umstellen zusammenbleibt, ist ein Satzglied: Morgen fahren wir ans Meer. → Wir fahren morgen ans Meer.</p>"],
      [["„Der Hund frisst den Knochen.“ Was ist das Subjekt?", "der Hund", ["frisst", "den Knochen", "der Knochen"]],
       ["Mit welcher Frage findest du das Dativobjekt?", "Wem?", ["Wen?", "Wer?", "Wessen?"]],
       ["„Ich schenke meiner Oma Blumen.“ Was ist das Dativobjekt?", "meiner Oma", ["ich", "Blumen", "schenke"]],
       ["Wie findest du heraus, welche Wörter ein Satzglied bilden?", "mit der Umstellprobe", ["mit der Ersatzprobe für „das“", "mit dem Wörterbuch", "durch Zählen der Wörter"]]]],
    ["gross", "Groß oder klein?", [
      "<h3>Immer groß</h3><p>Nomen und Satzanfänge schreibt man groß: <b>Der</b> <b>Baum</b> ist hoch.</p>",
      "<h3>Aus Verben werden Nomen ✨</h3><p>Mit Artikel oder „beim/zum“ wird ein Verb zum Nomen: <b>das Schwimmen</b>, <b>beim Lesen</b>. Auch nach „etwas, nichts, viel“: etwas <b>Neues</b>.</p>",
      "<h3>Höflich 🎩</h3><p>Die höfliche Anrede schreibt man groß: Können <b>Sie</b> mir helfen?</p>"],
      [["Welcher Satz ist richtig geschrieben?", "Beim Lesen bin ich eingeschlafen.", ["Beim lesen bin ich eingeschlafen.", "beim Lesen bin ich eingeschlafen.", "Beim Lesen bin ich Eingeschlafen."]],
       ["Warum schreibt man „das Schwimmen“ groß?", "Das Verb wird durch den Artikel zum Nomen.", ["Weil es ein langes Wort ist.", "Weil es am Satzende steht.", "Weil Sport immer großgeschrieben wird."]],
       ["„Können ___ mir helfen?“ (höflich zu Frau Maier)", "Sie", ["sie"]],
       ["„Ich habe etwas ___ gelernt.“", "Neues", ["neues"]]]]
  ]);

  dazu("bio", [
    ["koerper", "Der menschliche Körper", [
      "<h3>Herz und Kreislauf ❤️</h3><p>Das <b>Herz</b> pumpt Blut durch den Körper. Das Blut bringt Sauerstoff und Nährstoffe zu allen Zellen.</p>",
      "<h3>Atmung 🫁</h3><p>In der <b>Lunge</b> nimmt das Blut Sauerstoff auf und gibt <b>Kohlenstoffdioxid</b> ab, das wir ausatmen.</p>",
      "<h3>Skelett und Verdauung 🦴</h3><p>Ein Erwachsener hat etwa <b>206 Knochen</b>. Die Nahrung wird im Magen zerkleinert und vor allem im <b>Dünndarm</b> ins Blut aufgenommen.</p>"],
      [["Wie viele Knochen hat ein Erwachsener ungefähr?", "206", ["106", "306", "56"]],
       ["Welches Organ pumpt das Blut?", "das Herz", ["die Lunge", "die Leber", "der Magen"]],
       ["Welches Gas atmen wir als „Abfall“ aus?", "Kohlenstoffdioxid", ["Helium", "Wasserstoff", "Ozon"]],
       ["Wo werden die Nährstoffe vor allem ins Blut aufgenommen?", "im Dünndarm", ["in der Lunge", "im Herzen", "in der Speiseröhre"]]]],
    ["wirbeltiere", "Wirbeltiere", [
      "<h3>5 Klassen 🐟🐸🦎🐦🐻</h3><p>Fische, Amphibien, Reptilien, Vögel und Säugetiere haben alle eine <b>Wirbelsäule</b>.</p>",
      "<h3>Woran erkennt man sie?</h3><p><b>Fische</b> atmen mit Kiemen. <b>Amphibien</b> (Frosch) leben im Wasser und an Land. <b>Reptilien</b> (Eidechse) haben Hornschuppen.</p>",
      "<h3>Vögel und Säugetiere</h3><p><b>Vögel</b> haben Federn. <b>Säugetiere</b> säugen ihre Jungen mit Milch – auch der <b>Wal</b> ist ein Säugetier!</p>"],
      [["Zu welcher Klasse gehört der Frosch?", "Amphibien", ["Reptilien", "Fische", "Säugetiere"]],
       ["Der Wal ist ein …", "Säugetier", ["Fisch", "Reptil", "Amphibium"]],
       ["Womit atmen Fische?", "mit Kiemen", ["mit Lungen", "mit Federn", "mit Schuppen"]],
       ["Was haben nur Vögel?", "Federn", ["Schuppen", "Fell", "Kiemen"]]]],
    ["kette", "Nahrungskette", [
      "<h3>Wer frisst wen? 🌾🐇🦊</h3><p>Gras → Hase → Fuchs. So eine Reihe heißt <b>Nahrungskette</b>.</p>",
      "<h3>Drei Gruppen</h3><p><b>Produzenten</b> (Pflanzen) stellen Nahrung her. <b>Konsumenten</b> (Tiere) fressen. <b>Destruenten</b> (Pilze, Bakterien) zersetzen tote Lebewesen.</p>",
      "<h3>Alles hängt zusammen</h3><p>Viele Nahrungsketten zusammen bilden ein <b>Nahrungsnetz</b>. Fehlt eine Art, merken es oft viele andere.</p>"],
      [["Wer steht am Anfang jeder Nahrungskette?", "Pflanzen (Produzenten)", ["Raubtiere", "Pilze", "Menschen"]],
       ["Was machen Destruenten?", "Sie zersetzen tote Lebewesen.", ["Sie stellen Sauerstoff her.", "Sie jagen andere Tiere.", "Sie bestäuben Blüten."]],
       ["Gras → Hase → Fuchs: Der Fuchs ist …", "ein Konsument", ["ein Produzent", "ein Destruent"]],
       ["Welche Lebewesen sind typische Destruenten?", "Pilze und Bakterien", ["Bäume und Gräser", "Füchse und Wölfe", "Vögel und Fische"]]]]
  ]);

  dazu("chemie", [
    ["trennen", "Stoffgemische trennen", [
      "<h3>Filtrieren ☕</h3><p>Feste Teilchen wie Sand bleiben im Filter hängen, das Wasser läuft durch.</p>",
      "<h3>Eindampfen und Destillieren</h3><p>Beim <b>Eindampfen</b> verdunstet das Wasser, das Salz bleibt übrig. Beim <b>Destillieren</b> trennt man Flüssigkeiten mit verschiedenen Siedetemperaturen.</p>",
      "<h3>Magnet 🧲</h3><p>Eisenspäne kann man mit einem Magneten aus einem Gemisch holen.</p>"],
      [["Wie trennt man Sand von Wasser am einfachsten?", "Filtrieren", ["Destillieren", "mit einem Magneten", "Schütteln"]],
       ["Wie gewinnt man Salz aus Salzwasser?", "Eindampfen", ["Filtrieren", "mit einem Magneten", "Einfrieren"]],
       ["Womit holt man Eisenspäne aus Sand?", "mit einem Magneten", ["mit einem Filter", "mit Wasser", "mit einem Sieb aus Papier"]],
       ["Was nutzt man beim Destillieren aus?", "verschiedene Siedetemperaturen", ["verschiedene Farben", "verschiedene Gerüche", "Magnetismus"]]]],
    ["ph", "Säuren und Laugen", [
      "<h3>Die pH-Skala 🌈</h3><p>Sie reicht von <b>0 bis 14</b>. <b>7 ist neutral</b> (reines Wasser).</p>",
      "<h3>Sauer und basisch</h3><p>Unter 7 ist <b>sauer</b> (Zitronensaft, Essig). Über 7 ist <b>basisch</b> oder alkalisch (Seifenlauge).</p>",
      "<h3>Indikatoren 🧪</h3><p>Ein <b>Indikator</b> wie Rotkohlsaft ändert seine Farbe und zeigt so, ob etwas sauer oder basisch ist.</p>"],
      [["Welcher pH-Wert ist neutral?", "7", ["0", "14", "1"]],
       ["Zitronensaft ist …", "sauer", ["neutral", "basisch"]],
       ["Eine Lösung hat pH 12. Sie ist …", "basisch", ["sauer", "neutral"]],
       ["Was zeigt ein Indikator an?", "ob etwas sauer oder basisch ist", ["wie heiß etwas ist", "wie schwer etwas ist", "ob etwas magnetisch ist"]]]],
    ["feuer", "Verbrennung und Löschen", [
      "<h3>Das Verbrennungsdreieck 🔥</h3><p>Ein Feuer braucht <b>Brennstoff</b>, <b>Sauerstoff</b> und die richtige <b>Temperatur</b>.</p>",
      "<h3>Löschen</h3><p>Nimm eine Seite weg, und das Feuer geht aus: Brennstoff entfernen, Sauerstoff abdecken oder abkühlen.</p>",
      "<h3>Achtung Fettbrand! ⚠️</h3><p>Brennendes Fett in der Pfanne <b>nie mit Wasser löschen</b> – es gibt eine Stichflamme. Deckel drauf, Herd aus und Erwachsene holen.</p>"],
      [["Was braucht ein Feuer NICHT?", "Wasser", ["Brennstoff", "Sauerstoff", "hohe Temperatur"]],
       ["Wie löscht man einen kleinen Fettbrand in der Pfanne?", "Deckel drauf und Herd aus", ["mit Wasser", "draufpusten", "mit Mehl bestreuen"]],
       ["Warum geht eine Kerze unter einem Glas aus?", "Der Sauerstoff wird verbraucht.", ["Das Glas ist zu kalt.", "Das Wachs schmilzt.", "Es wird zu hell."]],
       ["Wie heißt das Modell mit den drei Bedingungen für Feuer?", "Verbrennungsdreieck", ["Feuerkreis", "Flammenquadrat", "Hitzepyramide"]]]]
  ]);

  dazu("physik", [
    ["licht", "Licht und Schatten", [
      "<h3>Licht geht geradeaus ➡️</h3><p>Licht breitet sich geradlinig aus. Steht etwas im Weg, entsteht dahinter ein <b>Schatten</b>.</p>",
      "<h3>Spiegel 🪞</h3><p>Am Spiegel gilt: <b>Einfallswinkel = Ausfallswinkel</b>.</p>",
      "<h3>Superschnell ⚡</h3><p>Licht ist etwa <b>300 000 km pro Sekunde</b> schnell. Vom Mond zur Erde braucht es nur gut 1 Sekunde.</p>"],
      [["Wie breitet sich Licht aus?", "geradlinig", ["im Kreis", "im Zickzack", "nur nach oben"]],
       ["Was gilt am Spiegel?", "Einfallswinkel = Ausfallswinkel", ["Einfallswinkel = doppelter Ausfallswinkel", "Das Licht verschwindet.", "Das Licht wird langsamer."]],
       ["Wie schnell ist Licht ungefähr?", "300 000 km pro Sekunde", ["300 km pro Stunde", "3 000 km pro Sekunde", "Schallgeschwindigkeit"]],
       ["Wann entsteht ein Schatten?", "wenn ein Körper das Licht abhält", ["wenn es dunkel ist", "nur bei Mondlicht", "wenn Licht gespiegelt wird"]]]],
    ["kraft", "Kräfte und Hebel", [
      "<h3>Was ist eine Kraft? 💪</h3><p>Kräfte können Körper bewegen, bremsen oder verformen. Man misst sie in <b>Newton (N)</b>.</p>",
      "<h3>Der Hebel</h3><p>Je <b>länger der Hebelarm</b>, desto weniger Kraft brauchst du – deshalb hat eine Schere lange Griffe.</p>",
      "<h3>Reibung 🛷</h3><p>Reibung bremst Bewegungen. Ohne Reibung könnten wir nicht laufen – wir würden ausrutschen wie auf Glatteis.</p>"],
      [["In welcher Einheit misst man Kräfte?", "Newton", ["Volt", "Meter", "Kilogramm"]],
       ["Womit brauchst du weniger Kraft, um eine Schraube zu lösen?", "mit einem langen Schraubenschlüssel", ["mit einem kurzen Schraubenschlüssel", "mit beiden gleich", "mit bloßen Händen"]],
       ["Was bremst einen rollenden Ball auf dem Rasen?", "die Reibung", ["der Magnetismus", "das Licht", "die Elektrizität"]],
       ["Was kann eine Kraft NICHT?", "Gegenstände unsichtbar machen", ["einen Körper bewegen", "einen Körper verformen", "einen Körper bremsen"]]]],
    ["magnet", "Magnetismus", [
      "<h3>Nord und Süd 🧲</h3><p>Jeder Magnet hat einen <b>Nordpol</b> und einen <b>Südpol</b>.</p>",
      "<h3>Anziehen und Abstoßen</h3><p><b>Gleiche Pole stoßen sich ab, ungleiche ziehen sich an.</b> Magnetisch sind vor allem Eisen, Nickel und Kobalt.</p>",
      "<h3>Der Kompass 🧭</h3><p>Die Erde ist selbst ein riesiger Magnet. Deshalb zeigt eine Kompassnadel nach Norden.</p>"],
      [["Was passiert, wenn zwei Nordpole sich nähern?", "Sie stoßen sich ab.", ["Sie ziehen sich an.", "Nichts.", "Sie werden heiß."]],
       ["Welcher Stoff wird von einem Magneten angezogen?", "Eisen", ["Holz", "Kupfer", "Plastik"]],
       ["Warum zeigt eine Kompassnadel nach Norden?", "Die Erde ist selbst ein Magnet.", ["Wegen des Windes.", "Wegen der Sonne.", "Weil sie schwer ist."]],
       ["Ein Nordpol und ein Südpol …", "ziehen sich an", ["stoßen sich ab", "werden zu Strom", "verlieren ihren Magnetismus"]]]]
  ]);

  dazu("nwt", [
    ["sensoren", "Sensoren und Aktoren", [
      "<h3>Sensoren messen 👀</h3><p>Ein <b>Sensor</b> nimmt etwas auf: Taster, Lichtsensor (LDR), Temperatursensor, Ultraschall-Abstandssensor.</p>",
      "<h3>Aktoren handeln 🦾</h3><p>Ein <b>Aktor</b> bewirkt etwas: LED, Motor, Servo, Summer.</p>",
      "<h3>Analoge Werte</h3><p>Mit <b>analogRead()</b> liest der Arduino Uno Werte von <b>0 bis 1023</b> – zum Beispiel, wie hell es ist.</p>"],
      [["Was ist ein Sensor?", "ein Bauteil, das etwas misst", ["ein Bauteil, das sich bewegt", "ein Kabel", "eine Batterie"]],
       ["Welches Bauteil ist ein Aktor?", "ein Motor", ["ein Lichtsensor", "ein Taster", "ein Temperatursensor"]],
       ["Welche Werte liefert analogRead() beim Arduino Uno?", "0 bis 1023", ["0 bis 1", "0 bis 100", "1 bis 10"]],
       ["Womit misst man einen Abstand ohne Berührung?", "mit einem Ultraschallsensor", ["mit einer LED", "mit einem Summer", "mit einem Widerstand"]]]],
    ["eva", "Das EVA-Prinzip", [
      "<h3>Eingabe → Verarbeitung → Ausgabe</h3><p>Jedes Programm folgt dem <b>EVA-Prinzip</b>: Taster gedrückt (Eingabe) → Programm entscheidet (Verarbeitung) → LED an (Ausgabe).</p>",
      "<h3>Entscheidungen mit if</h3><p><code>if (helligkeit &lt; 300) { digitalWrite(13, HIGH); }</code> – „Wenn es dunkel ist, schalte das Licht ein.“</p>",
      "<h3>Variablen 📦</h3><p>Eine <b>Variable</b> speichert einen Wert, zum Beispiel <code>int helligkeit = analogRead(A0);</code></p>"],
      [["Wofür steht EVA?", "Eingabe, Verarbeitung, Ausgabe", ["Energie, Volt, Ampere", "Ende, Vorne, Anfang", "Elektronik, Verkabelung, Akku"]],
       ["Ein Taster ist beim EVA-Prinzip die …", "Eingabe", ["Verarbeitung", "Ausgabe"]],
       ["Was macht eine if-Abfrage?", "Sie führt Code nur aus, wenn eine Bedingung stimmt.", ["Sie wiederholt Code für immer.", "Sie löscht Variablen.", "Sie misst Strom."]],
       ["Was ist eine Variable?", "ein Speicher für einen Wert", ["ein Kabel", "eine Fehlermeldung", "ein Bauteil"]]]]
  ]);

  dazu("geschichte", [
    ["steinzeit", "Steinzeit", [
      "<h3>Jäger und Sammler 🏹</h3><p>In der <b>Altsteinzeit</b> zogen die Menschen umher, jagten Tiere und sammelten Früchte. Sie nutzten <b>Feuer</b> und Werkzeuge aus Stein.</p>",
      "<h3>Die Menschen werden sesshaft 🌾</h3><p>In der <b>Jungsteinzeit</b> begannen sie mit <b>Ackerbau und Viehzucht</b> und bauten feste Häuser.</p>",
      "<h3>Ötzi 🧊</h3><p>Die Gletschermumie Ötzi lebte vor etwa <b>5300 Jahren</b> und wurde 1991 in den Alpen gefunden.</p>"],
      [["Wie lebten die Menschen in der Altsteinzeit?", "als Jäger und Sammler", ["in großen Städten", "als Bauern in Dörfern", "als Ritter auf Burgen"]],
       ["Was begann in der Jungsteinzeit?", "Ackerbau und Viehzucht", ["der Buchdruck", "die Eisenbahn", "das Römische Reich"]],
       ["Woraus waren die meisten Werkzeuge in der Steinzeit?", "aus Stein", ["aus Eisen", "aus Plastik", "aus Gold"]],
       ["Wo wurde Ötzi gefunden?", "in den Alpen", ["in Ägypten", "am Nordpol", "in Rom"]]]],
    ["aegypten", "Altes Ägypten", [
      "<h3>Der Nil 🌊</h3><p>Der <b>Nil</b> trat jedes Jahr über die Ufer und machte das Land fruchtbar – ohne ihn gäbe es das alte Ägypten nicht.</p>",
      "<h3>Pharaonen und Pyramiden 🔺</h3><p>Der König hieß <b>Pharao</b>. Die großen Pyramiden von <b>Gizeh</b> waren Grabmäler.</p>",
      "<h3>Hieroglyphen 𓂀</h3><p>Die Ägypter schrieben mit Bildzeichen, den <b>Hieroglyphen</b>. Tote wurden oft als <b>Mumien</b> haltbar gemacht.</p>"],
      [["Welcher Fluss war für das alte Ägypten lebenswichtig?", "der Nil", ["der Rhein", "die Donau", "der Amazonas"]],
       ["Wie hieß der König im alten Ägypten?", "Pharao", ["Kaiser", "Zar", "Häuptling"]],
       ["Wofür wurden die Pyramiden gebaut?", "als Grabmäler", ["als Wohnhäuser", "als Kornspeicher", "als Sternwarten"]],
       ["Wie heißt die ägyptische Bilderschrift?", "Hieroglyphen", ["Runen", "Keilschrift", "Lateinische Schrift"]]]],
    ["mittelalter", "Mittelalter", [
      "<h3>1000 Jahre 🏰</h3><p>Das <b>Mittelalter</b> dauerte etwa von <b>500 bis 1500</b>. Es gab Burgen, Ritter und Klöster.</p>",
      "<h3>Die Stände</h3><p>Die Gesellschaft war in <b>Stände</b> geteilt: Geistliche (Klerus), Adel und Bauern. Die meisten Menschen waren Bauern.</p>",
      "<h3>Eine neue Zeit 📖</h3><p>Um <b>1450</b> erfand <b>Johannes Gutenberg</b> in Mainz den Buchdruck mit beweglichen Buchstaben. Bücher wurden viel billiger.</p>"],
      [["Wann war ungefähr das Mittelalter?", "500 bis 1500", ["0 bis 500", "1500 bis 1800", "1800 bis 1900"]],
       ["Wer erfand in Europa den Buchdruck mit beweglichen Buchstaben?", "Johannes Gutenberg", ["Martin Luther", "Karl der Große", "Leonardo da Vinci"]],
       ["Zu welchem Stand gehörten die meisten Menschen?", "zu den Bauern", ["zum Adel", "zum Klerus", "zu den Königen"]],
       ["Wo lebten Mönche?", "im Kloster", ["auf der Burg", "im Schloss", "in der Pyramide"]]]]
  ]);

  dazu("erdkunde", [
    ["klima", "Klimazonen", [
      "<h3>Von heiß bis eisig 🌡️</h3><p>Die Erde hat <b>Klimazonen</b>: tropisch, subtropisch, gemäßigt und polar.</p>",
      "<h3>Am Äquator 🌴</h3><p>In den <b>Tropen</b> am Äquator ist es das ganze Jahr warm, oft regnet es viel (Regenwald).</p>",
      "<h3>Wir in Deutschland 🍂</h3><p>Deutschland liegt in der <b>gemäßigten Zone</b> mit vier Jahreszeiten.</p>"],
      [["In welcher Klimazone liegt Deutschland?", "gemäßigte Zone", ["Tropen", "Polarzone", "Subtropen"]],
       ["Wo liegen die Tropen?", "rund um den Äquator", ["am Nordpol", "nur in Europa", "am Südpol"]],
       ["Wo wächst Regenwald?", "in den Tropen", ["in der Polarzone", "in der Wüste", "im Hochgebirge"]],
       ["Welche Zone ist am kältesten?", "die Polarzone", ["die Tropen", "die Subtropen", "die gemäßigte Zone"]]]],
    ["karte", "Karten lesen", [
      "<h3>Der Maßstab 📏</h3><p>1 : 100 000 heißt: <b>1 cm auf der Karte = 100 000 cm = 1 km</b> in Wirklichkeit.</p>",
      "<h3>Himmelsrichtungen 🧭</h3><p>Norden ist auf Karten fast immer oben. Merkspruch im Uhrzeigersinn: <b>N</b>ie <b>O</b>hne <b>S</b>eife <b>W</b>aschen.</p>",
      "<h3>Legende</h3><p>Die <b>Legende</b> erklärt die Zeichen und Farben der Karte.</p>"],
      [["Maßstab 1 : 100 000 – wie viel sind 1 cm in Wirklichkeit?", "1 km", ["100 m", "10 km", "100 km"]],
       ["Welche Himmelsrichtung ist auf Karten meistens oben?", "Norden", ["Süden", "Osten", "Westen"]],
       ["Was erklärt die Legende?", "die Zeichen und Farben der Karte", ["die Geschichte des Ortes", "das Wetter", "den Weg zum Ziel"]],
       ["Welche Richtung liegt gegenüber von Osten?", "Westen", ["Norden", "Süden", "Nordosten"]]]],
    ["europa", "Europa", [
      "<h3>Nachbarn 🇫🇷🇨🇭🇦🇹</h3><p>Hauptstädte: Frankreich – <b>Paris</b>, Schweiz – <b>Bern</b>, Österreich – <b>Wien</b>, Dänemark – <b>Kopenhagen</b>.</p>",
      "<h3>Weiter weg</h3><p>Italien – <b>Rom</b>, Spanien – <b>Madrid</b>, Niederlande – <b>Amsterdam</b> (die Regierung sitzt in Den Haag).</p>",
      "<h3>Rekorde</h3><p>Der längste Fluss Europas ist die <b>Wolga</b> in Russland. Mit dem <b>Euro</b> zahlt man in vielen EU-Ländern.</p>"],
      [["Was ist die Hauptstadt der Schweiz?", "Bern", ["Zürich", "Genf", "Basel"]],
       ["Was ist die Hauptstadt von Dänemark?", "Kopenhagen", ["Oslo", "Stockholm", "Aarhus"]],
       ["Welcher ist der längste Fluss Europas?", "die Wolga", ["die Donau", "der Rhein", "die Elbe"]],
       ["Was ist die Hauptstadt von Spanien?", "Madrid", ["Barcelona", "Sevilla", "Lissabon"]]]]
  ]);

  dazu("gk", [
    ["kinderrechte", "Kinderrechte", [
      "<h3>Rechte für alle Kinder 🧒</h3><p>Die <b>UN-Kinderrechtskonvention</b> von <b>1989</b> gilt für alle Menschen unter 18 Jahren.</p>",
      "<h3>Beispiele</h3><p>Recht auf <b>Bildung</b>, auf <b>Schutz vor Gewalt</b>, auf <b>Spiel und Freizeit</b> und darauf, die eigene <b>Meinung</b> zu sagen.</p>",
      "<h3>Hilfe holen 📞</h3><p>Wer Sorgen hat, kann sich an Eltern, Lehrkräfte oder die <b>Nummer gegen Kummer</b> wenden: <b>116 111</b> (kostenlos).</p>"],
      [["Für wen gelten die Kinderrechte?", "für alle Menschen unter 18", ["nur für Schulkinder", "nur für Babys", "nur in Deutschland"]],
       ["Welches ist ein Kinderrecht?", "das Recht auf Bildung", ["das Recht auf ein Handy", "das Recht auf Süßigkeiten", "das Recht auf ein eigenes Auto"]],
       ["Wann wurde die UN-Kinderrechtskonvention beschlossen?", "1989", ["1949", "2010", "1900"]],
       ["Wie heißt die kostenlose Telefonnummer für Kinder mit Sorgen?", "116 111", ["110", "112", "0800 0000"]]]],
    ["medien", "Fake News erkennen", [
      "<h3>Erst prüfen, dann teilen 🔍</h3><p>Nicht alles im Internet stimmt. Frage dich: <b>Wer</b> hat das geschrieben? Gibt es ein <b>Impressum</b>?</p>",
      "<h3>Mehrere Quellen</h3><p>Berichten auch andere, bekannte Nachrichtenseiten darüber? Wenn nicht: Vorsicht!</p>",
      "<h3>Bilder können lügen 🖼️</h3><p>Fotos und Videos können bearbeitet oder aus einem ganz anderen Zusammenhang sein.</p>"],
      [["Was solltest du tun, bevor du eine Nachricht teilst?", "prüfen, ob sie stimmt", ["sie sofort an alle schicken", "sie ausdrucken", "nur die Überschrift lesen"]],
       ["Woran erkennst du, wer hinter einer Webseite steckt?", "am Impressum", ["an der Farbe", "an der Schriftgröße", "an der Werbung"]],
       ["Ein Foto zeigt etwas Unglaubliches. Was gilt?", "Fotos können bearbeitet sein.", ["Fotos zeigen immer die Wahrheit.", "Schwarz-Weiß-Fotos sind immer echt.", "Was viele teilen, stimmt."]],
       ["Wie überprüfst du eine Nachricht am besten?", "Ich vergleiche mehrere Quellen.", ["Ich frage nur eine Person.", "Ich glaube der lautesten Meinung.", "Ich zähle die Likes."]]]]
  ]);

  dazu("wbs", [
    ["konto", "Konto und Zinsen", [
      "<h3>Girokonto 💳</h3><p>Über das <b>Girokonto</b> laufen Zahlungen: Gehalt kommt rein, Miete geht raus.</p>",
      "<h3>Sparen 🐷</h3><p>Auf einem <b>Sparkonto</b> bekommst du manchmal <b>Zinsen</b>: 2 % Zinsen auf 100 € sind 2 € im Jahr.</p>",
      "<h3>Kredit</h3><p>Wer sich Geld leiht (<b>Kredit</b>), muss es zurückzahlen – plus Zinsen. Leihen kostet also Geld.</p>"],
      [["100 € liegen ein Jahr auf dem Sparkonto mit 2 % Zinsen. Wie viel Zinsen gibt es?", "2 €", ["20 €", "0,20 €", "102 €"]],
       ["Wofür ist ein Girokonto vor allem da?", "für Zahlungen", ["nur zum Sparen", "für Aktien", "für Bargeld im Tresor"]],
       ["Wer einen Kredit aufnimmt, muss …", "das Geld plus Zinsen zurückzahlen", ["gar nichts zurückzahlen", "nur die Hälfte zurückzahlen", "nur die Zinsen zahlen"]],
       ["Was sind Zinsen beim Sparen?", "Geld, das man für angelegtes Geld bekommt", ["eine Strafe", "eine Steuer", "eine Gebühr für Bargeld"]]]],
    ["beruf", "Berufe und Ausbildung", [
      "<h3>Duale Ausbildung 🛠️</h3><p>In Deutschland lernt man viele Berufe in der <b>dualen Ausbildung</b>: im <b>Betrieb</b> und in der <b>Berufsschule</b>.</p>",
      "<h3>Ausprobieren</h3><p>In einem <b>Praktikum</b> schaust du dir einen Beruf in echt an.</p>",
      "<h3>Bewerbung ✉️</h3><p>Dazu gehören ein <b>Anschreiben</b>, ein <b>Lebenslauf</b> und Zeugnisse.</p>"],
      [["Wo lernt man bei der dualen Ausbildung?", "im Betrieb und in der Berufsschule", ["nur an der Universität", "nur zu Hause", "nur im Internet"]],
       ["Wie kannst du einen Beruf vorher ausprobieren?", "mit einem Praktikum", ["mit einem Kredit", "mit einem Zeugnis", "mit einem Girokonto"]],
       ["Was gehört zu einer Bewerbung?", "Anschreiben und Lebenslauf", ["ein Kochrezept", "ein Urlaubsfoto", "ein Kontoauszug"]],
       ["Wie heißt der Lernende in einer Ausbildung oft?", "Auszubildender (Azubi)", ["Professor", "Rentner", "Praktikant für immer"]]]]
  ]);

  dazu("info", [
    ["netz", "Wie funktioniert das Internet?", [
      "<h3>Datenpakete 📦</h3><p>Daten werden in kleine <b>Pakete</b> zerlegt, durchs Netz geschickt und beim Empfänger wieder zusammengesetzt.</p>",
      "<h3>Adressen 🏷️</h3><p>Jedes Gerät im Netz hat eine <b>IP-Adresse</b>. Der <b>Router</b> verbindet dein Heimnetz mit dem Internet.</p>",
      "<h3>Das Schloss 🔒</h3><p><b>https</b> mit Schloss bedeutet: Die Verbindung ist verschlüsselt. Das Web (WWW) ist nur ein Teil des Internets – E-Mail gehört auch dazu.</p>"],
      [["Wie werden Daten im Internet verschickt?", "in kleinen Paketen", ["als ein großer Block", "per Post", "über Radiowellen nur nachts"]],
       ["Was hat jedes Gerät im Internet?", "eine IP-Adresse", ["eine Hausnummer", "eine Telefonnummer", "einen Barcode"]],
       ["Was bedeutet das Schloss bei https?", "Die Verbindung ist verschlüsselt.", ["Die Seite ist geschlossen.", "Die Seite kostet Geld.", "Die Seite ist kaputt."]],
       ["Welches Gerät verbindet dein Heimnetz mit dem Internet?", "der Router", ["der Drucker", "die Maus", "der Monitor"]]]],
    ["code", "Programmieren", [
      "<h3>Befehle der Reihe nach 📋</h3><p>Ein Programm besteht aus Befehlen, die der Computer <b>nacheinander</b> ausführt.</p>",
      "<h3>Schleifen 🔁</h3><p>Eine <b>Schleife</b> wiederholt Befehle: „Mach 10-mal einen Schritt“.</p>",
      "<h3>Bedingungen und Bugs 🐞</h3><p>Mit <b>wenn … dann</b> trifft das Programm Entscheidungen. Ein Fehler im Programm heißt <b>Bug</b> – ihn zu finden heißt <b>Debugging</b>.</p>"],
      [["Was macht eine Schleife?", "Sie wiederholt Befehle.", ["Sie beendet das Programm.", "Sie speichert eine Zahl.", "Sie druckt etwas aus."]],
       ["Wie nennt man einen Fehler im Programm?", "Bug", ["Byte", "Bit", "Boot"]],
       ["Womit trifft ein Programm Entscheidungen?", "mit einer Bedingung (wenn … dann)", ["mit einer Schleife allein", "mit dem Bildschirm", "mit der Tastatur"]],
       ["In welcher Reihenfolge führt der Computer Befehle aus?", "nacheinander, von oben nach unten", ["zufällig", "alle gleichzeitig", "von unten nach oben"]]]]
  ]);

  dazu("musik", [
    ["instrumente", "Instrumente", [
      "<h3>Streicher 🎻</h3><p>Geige, Bratsche, Cello und Kontrabass – sie werden mit einem <b>Bogen</b> gestrichen.</p>",
      "<h3>Bläser 🎺</h3><p><b>Holzbläser</b>: Flöte, Klarinette, Oboe (die Querflöte ist aus Metall, zählt aber dazu). <b>Blechbläser</b>: Trompete, Posaune, Tuba.</p>",
      "<h3>Schlagwerk und Tasten 🥁🎹</h3><p>Pauke, Trommel und Xylofon gehören zum <b>Schlagwerk</b>. Das Klavier ist ein <b>Tasteninstrument</b>.</p>"],
      [["Zu welcher Gruppe gehört das Cello?", "Streicher", ["Blechbläser", "Schlagwerk", "Holzbläser"]],
       ["Welches Instrument ist ein Blechbläser?", "die Trompete", ["die Klarinette", "die Geige", "die Pauke"]],
       ["Zu welcher Gruppe zählt die Querflöte?", "Holzbläser", ["Blechbläser", "Streicher", "Schlagwerk"]],
       ["Welches Instrument ist das größte Streichinstrument im Orchester?", "der Kontrabass", ["die Bratsche", "die Geige", "die Tuba"]]]],
    ["komponisten", "Berühmte Komponisten", [
      "<h3>Johann Sebastian Bach 🎼</h3><p>Lebte im <b>Barock</b> (1685–1750) und schrieb viel Musik für Orgel und Chor.</p>",
      "<h3>Wolfgang Amadeus Mozart 🎹</h3><p>Geboren 1756 in <b>Salzburg</b>. Schon als Kind trat er als Wunderkind auf – er schrieb zum Beispiel „Die Zauberflöte“.</p>",
      "<h3>Ludwig van Beethoven 🎻</h3><p>Geboren 1770 in Bonn. Er schrieb <b>9 Sinfonien</b> – und komponierte weiter, obwohl er taub wurde.</p>"],
      [["Wie viele Sinfonien schrieb Beethoven?", "9", ["5", "12", "41"]],
       ["Wo wurde Mozart geboren?", "in Salzburg", ["in Wien", "in Bonn", "in Leipzig"]],
       ["In welcher Epoche lebte Bach?", "im Barock", ["in der Romantik", "im Mittelalter", "heute"]],
       ["Welche Oper stammt von Mozart?", "Die Zauberflöte", ["Hänsel und Gretel", "Carmen", "Aida"]]]]
  ]);

  dazu("kunst", [
    ["werke", "Berühmte Künstler", [
      "<h3>Leonardo da Vinci 🖼️</h3><p>Malte in der <b>Renaissance</b> die „Mona Lisa“. Er war auch Erfinder und Forscher.</p>",
      "<h3>Claude Monet und Vincent van Gogh 🌻</h3><p><b>Monet</b> gehört zum <b>Impressionismus</b> (Seerosen). <b>Van Gogh</b> malte „Sonnenblumen“ und „Sternennacht“ mit kräftigen Pinselstrichen.</p>",
      "<h3>Pablo Picasso 🔷</h3><p>Er erfand mit anderen den <b>Kubismus</b>: Dinge werden aus Würfeln, Ecken und Flächen zusammengesetzt.</p>"],
      [["Wer malte die „Mona Lisa“?", "Leonardo da Vinci", ["Vincent van Gogh", "Pablo Picasso", "Claude Monet"]],
       ["Zu welcher Kunstrichtung gehört Claude Monet?", "Impressionismus", ["Kubismus", "Barock", "Pop-Art"]],
       ["Wer malte „Sternennacht“?", "Vincent van Gogh", ["Leonardo da Vinci", "Pablo Picasso", "Albrecht Dürer"]],
       ["Wer ist für den Kubismus bekannt?", "Pablo Picasso", ["Claude Monet", "Leonardo da Vinci", "Michelangelo"]]]],
    ["perspektive", "Perspektive", [
      "<h3>Der Horizont 🌅</h3><p>Der <b>Horizont</b> liegt auf Augenhöhe. Alle Linien, die nach hinten laufen, treffen sich im <b>Fluchtpunkt</b> auf dem Horizont.</p>",
      "<h3>Nah und fern</h3><p>Was weiter weg ist, wird <b>kleiner</b> gezeichnet und steht <b>höher</b> im Bild.</p>",
      "<h3>Luftperspektive 🏔️</h3><p>Ferne Dinge wirken <b>blasser und bläulicher</b> – so entsteht Tiefe.</p>"],
      [["Wo treffen sich die Linien bei der Zentralperspektive?", "im Fluchtpunkt", ["am Bildrand", "in der Ecke", "nirgends"]],
       ["Wie zeichnet man Dinge, die weit weg sind?", "kleiner", ["größer", "dicker", "immer schwarz"]],
       ["Wie wirken Berge in der Ferne?", "blasser und bläulicher", ["dunkler und schärfer", "rot", "größer"]],
       ["Wo liegt der Horizont?", "auf Augenhöhe", ["immer ganz unten", "immer ganz oben", "am linken Rand"]]]]
  ]);

  dazu("sport", [
    ["leicht", "Leichtathletik", [
      "<h3>Laufen 🏃</h3><p>Sprint (z. B. 100 m), Mittel- und Langstrecke. Ein <b>Marathon</b> ist <b>42,195 km</b> lang.</p>",
      "<h3>Springen und Werfen</h3><p>Weitsprung, Hochsprung, Kugelstoßen, Speerwurf. Beim <b>Staffellauf</b> 4 × 100 m wird ein Stab übergeben.</p>",
      "<h3>Der Start 🚦</h3><p>Sprinter starten aus dem <b>Tiefstart</b> mit Startblöcken.</p>"],
      [["Wie lang ist ein Marathon?", "42,195 km", ["21 km", "10 km", "50 km"]],
       ["Was wird beim Staffellauf übergeben?", "ein Stab", ["ein Ball", "eine Fahne", "ein Schuh"]],
       ["Wie starten Sprinter?", "aus dem Tiefstart", ["im Sitzen", "mit Anlauf", "rückwärts"]],
       ["Welche Disziplin ist eine Wurfdisziplin?", "Speerwurf", ["Hochsprung", "Weitsprung", "Hürdenlauf"]]]],
    ["olympia", "Olympische Spiele", [
      "<h3>Aus dem alten Griechenland 🏛️</h3><p>Die ersten Spiele fanden in <b>Olympia</b> in Griechenland statt. Die modernen Spiele gibt es seit <b>1896</b>.</p>",
      "<h3>Die Ringe ⭕</h3><p>Die <b>5 Ringe</b> stehen für die fünf Kontinente, die verbunden sind.</p>",
      "<h3>Alle 4 Jahre</h3><p>Sommer- und Winterspiele finden jeweils <b>alle 4 Jahre</b> statt, versetzt um 2 Jahre.</p>"],
      [["Wie viele Ringe hat das olympische Symbol?", "5", ["4", "6", "7"]],
       ["Wo hatten die Olympischen Spiele ihren Ursprung?", "in Griechenland", ["in Italien", "in Ägypten", "in den USA"]],
       ["Wie oft finden Olympische Sommerspiele statt?", "alle 4 Jahre", ["jedes Jahr", "alle 2 Jahre", "alle 10 Jahre"]],
       ["Seit wann gibt es die modernen Olympischen Spiele?", "seit 1896", ["seit 1996", "seit 1800", "seit 1950"]]]]
  ]);

  dazu("religion", [
    ["feste", "Feste im Jahr", [
      "<h3>Christliche Feste ✝️</h3><p><b>Ostern</b>: Auferstehung Jesu. <b>Pfingsten</b>: der Heilige Geist kommt. <b>Weihnachten</b>: Geburt Jesu.</p>",
      "<h3>Jüdische und muslimische Feste</h3><p><b>Jom Kippur</b> ist der jüdische Versöhnungstag. Im <b>Ramadan</b> fasten Muslime tagsüber, danach wird das <b>Zuckerfest</b> gefeiert.</p>",
      "<h3>Lichterfeste 🪔</h3><p><b>Diwali</b> (Hinduismus) und <b>Chanukka</b> (Judentum) sind Lichterfeste.</p>"],
      [["Woran erinnert Ostern?", "an die Auferstehung Jesu", ["an die Geburt Jesu", "an Mose", "an Buddha"]],
       ["In welchem Monat fasten Muslime tagsüber?", "im Ramadan", ["im Advent", "an Jom Kippur", "an Diwali"]],
       ["Welches Fest ist ein hinduistisches Lichterfest?", "Diwali", ["Pfingsten", "Zuckerfest", "Ostern"]],
       ["Wie heißt der jüdische Versöhnungstag?", "Jom Kippur", ["Ramadan", "Vesakh", "Pfingsten"]]]],
    ["philo", "Philosophieren", [
      "<h3>Große Fragen 🤔</h3><p>Philosophie heißt „Liebe zur Weisheit“. Philosophen fragen: Was ist gerecht? Was ist Glück?</p>",
      "<h3>Sokrates</h3><p>Der Grieche <b>Sokrates</b> stellte Menschen so lange Fragen, bis sie selbst nachdachten. Ihm wird der Satz zugeschrieben: „Ich weiß, dass ich nichts weiß.“</p>",
      "<h3>Gut argumentieren 🗣️</h3><p>Ein <b>Argument</b> besteht aus einer <b>Behauptung</b> und einer <b>Begründung</b> – am besten mit Beispiel.</p>"],
      [["Was bedeutet „Philosophie“?", "Liebe zur Weisheit", ["Lehre vom Körper", "Kunst des Rechnens", "Lehre von den Sternen"]],
       ["Wem wird der Satz „Ich weiß, dass ich nichts weiß“ zugeschrieben?", "Sokrates", ["Mozart", "Gutenberg", "Picasso"]],
       ["Woraus besteht ein Argument?", "aus Behauptung und Begründung", ["nur aus einer Meinung", "aus einer Frage", "aus einem Bild"]],
       ["Welche Frage ist eine philosophische Frage?", "Was ist Gerechtigkeit?", ["Wie viel ist 3 + 4?", "Wann fährt der Bus?", "Wie heißt die Hauptstadt von Spanien?"]]]]
  ]);

  dazu("schach", [
    ["eroeffnung", "Die Eröffnung", [
      "<h3>Das Zentrum ⭐</h3><p>Besetze die Mitte mit Bauern, zum Beispiel <b>e4</b> oder <b>d4</b>.</p>",
      "<h3>Entwickeln</h3><p>Bring zuerst <b>Springer und Läufer</b> ins Spiel. Zieh nicht dieselbe Figur mehrmals.</p>",
      "<h3>König in Sicherheit 🏰</h3><p>Mach früh die <b>Rochade</b>. Und: Hol die Dame nicht zu früh raus – sie wird sonst gejagt.</p>"],
      [["Was ist am Anfang wichtig?", "die Mitte besetzen und Figuren entwickeln", ["sofort mit der Dame angreifen", "nur Bauern ziehen", "den König in die Mitte stellen"]],
       ["Welche Figuren bringt man zuerst ins Spiel?", "Springer und Läufer", ["Türme", "die Dame", "den König"]],
       ["Wofür ist die Rochade gut?", "Der König kommt in Sicherheit.", ["Man gewinnt eine Figur.", "Die Dame wird stärker.", "Ein Bauer wird umgewandelt."]],
       ["Warum sollte die Dame nicht zu früh ziehen?", "Sie wird von kleineren Figuren gejagt.", ["Sie darf das nicht.", "Sie ist zu langsam.", "Sie kann nur rückwärts ziehen."]]]],
    ["taktik", "Taktik-Tricks", [
      "<h3>Die Gabel 🍴</h3><p>Eine Figur greift <b>zwei gegnerische Figuren gleichzeitig</b> an. Der Springer ist der König der Gabeln!</p>",
      "<h3>Die Fesselung 📌</h3><p>Eine Figur kann nicht ziehen, weil sonst eine <b>wertvollere Figur dahinter</b> geschlagen würde.</p>",
      "<h3>Schach und Matt</h3><p>Prüfe bei jedem Zug: Welche <b>Schachs</b> habe ich? Welche Figuren meines Gegners sind <b>ungeschützt</b>?</p>"],
      [["Was ist eine Gabel?", "Eine Figur greift zwei Figuren gleichzeitig an.", ["Zwei Bauern nebeneinander", "Eine Rochade", "Ein Patt"]],
       ["Welche Figur ist besonders gut für Gabeln?", "der Springer", ["der König", "der Bauer", "der Turm"]],
       ["Was ist eine Fesselung?", "Eine Figur kann nicht ziehen, ohne etwas Wertvolleres dahinter freizugeben.", ["Ein König ohne Züge", "Zwei Türme auf einer Linie", "Ein umgewandelter Bauer"]],
       ["Was solltest du bei jedem Zug prüfen?", "Schachs und ungeschützte Figuren", ["nur die Uhr", "nur die eigenen Bauern", "gar nichts"]]]]
  ]);
})();
