# Prüfbericht · Unser Zuhause 3.0

**Aktuell am 2. Januar 2027** · [Blockwohnung und Küste](#blockwohnung-und-küste) · [Schlafzimmer in Traumleben](#schlafzimmer-in-traumleben) · [Knetküche und Kochbuch](#knetküche-und-kochbuch) · [Objektmenüs und Knetsofa](#wohnung-als-oberfläche) · [App und Anmeldung](#app-und-anmeldung) · [WebGL im Browser](#webgl-im-browser) · [Vergleich und Korrekturen](#browserbilder-und-referenzen) · [Tests wiederholen](#wiederholung-der-prüfungen)

Die älteren Einträge beschreiben den jeweiligen damaligen Stand. Die ersten Browseraufnahmen und die aktuelle Testbilanz stehen am Ende.

## Ausgangsstand ea027d1f

Der rekursive Git-Baum enthält 640 Dateien. Die 365 Kalenderbilder, drei persönlichen Bilder, sechs lokalen Musikdateien und 117 Regaldateien sind im Ausgangsstand verzeichnet. Der ältere 3D-Branch liegt acht Commits hinter main. Die vorhandenen fünf Playwright-Dateien und die frühere Dokumentation wurden übernommen. Frühere Ergebnisse in WOHNUNG_V2.md betreffen ausschließlich die Vorgängerversion.

Beim ersten Durchlauf fehlte die ausführbare Chromium-Datei. Der separate Browser konnte die lokalen Dateien nicht öffnen. Später gelangen [Browseraufnahmen in WebKit](#webgl-im-browser). Lokale Modellprüfungen und Szenenrenderings sind separat zu betrachten.
Vier Node-Prüfungen zur Startwelt, Migration unbekannter Versionen (Ablehnung), Wiederherstellung und Speicherzugriff bestanden.

## Innenräume und Bewegung

Acht Node-Tests bestanden. Der erste Probelauf erkannte einen vom Schreibtischstuhl versperrten Zugang zum Bett. Nach der Korrektur finden beide Figuren Routen zu allen 16 geprüften Zielen. Die Modelle wurden mit der lokalen Three.js-Version und einem Canvas in Node aufgebaut. Die klassische Szene enthält in dieser Prüfung 162 Meshes mit 248 980 Dreiecken, Traumleben mit zwei Figuren 203 Meshes mit 305 758 Dreiecken. Ohne dynamische Regalhüllen, Partikel und WebGL. Diese Zahlen sind keine Messung der Bildrate.

## Erste Integration

14 Node-Tests bestanden. Hinzu kamen drei erfolgreiche Integrationsläufe über tests/simulation/scene.mjs. DOM, WebGL-Ausgabe und Texturlader wurden für diese Tests simuliert, die Anwendungslogik, Three.js-Geometrie und Kameramatrizen ausgeführt. Die drei Bilder unter docs/welten/ sind CPU-Renderings der Szenen ohne Bedienoberfläche. Separat ließen sich alle 117 WebP-Dateien des Regals mit Pillow vollständig dekodieren.

## Regal und Bauraum

Alle 174 Entnahmen und Rückgaben mit simuliertem DOM bestanden. Jedes Mal wurden der zugeordnete Dateipfad, die Seitenwinkel, die Zoomänderung und die wiederhergestellten Instanzmatrizen geprüft. Das ist keine Prüfung der sichtbaren WebGL-Textur. Der neue Playwright-Test tests/worlds.py konnte wegen der fehlenden Chromium-Datei nicht starten.

tests/simulation/room.mjs hat gegen den echten Python-Server auf der Loopback-Adresse zwei JS-Clients verbunden. Eintritt, Begrenzung auf zwei Plätze, Übernahme der ersten Insel, Bewegung, Setzen, Abbau, Mehrblocktür, Lichtschalter, Wiedereintritt und leerer Neustart bestanden. Browser, zwei physische Geräte und HTTPS im Heimnetz sind offen.

## Einrichtung, Kamera, Wiedergabe und Controller

17 Node-Tests, drei Szenenläufe und der lokale Raumtest nach dem Wiederanlauf bestanden. Geprüft wurden auch die Rotation neuer Sitzmöbel, die Wegziele beweglicher Bestandsmöbel, das Zurücksetzen und Wiederherstellen der Einrichtung, die Ich- und Vogelperspektive, Lichtfarbe und Gamepad-Eingaben. In der simulierten Audiooberfläche wurde Lied 5 bei Sekunde 92 gesichert und wiederhergestellt. Die tatsächliche MP3-Wiedergabe und der Test mit einem physischen Controller sind ausstehend.

## Wiederholung der Prüfungen

Im vollständigen Checkout des Entwicklungsbranches aus dem Projektordner starten. Geprüfte Umgebung für die Logik war Node 24.24.0. Der Verbindungstest braucht zusätzlich Python und aiohttp (hier 3.14.5). Die Szenenprüfungen benötigen LinkeDOM und @napi-rs/canvas (hier 0.1.100). Sie laufen getrennt von der Website. Ohne installierte Entwicklungsabhängigkeiten ist zuerst nur der erste Befehl möglich.

```sh
node --test tests/*.mjs
node tests/simulation/room.mjs
node tests/simulation/app.mjs
node tests/simulation/clay-kitchen.mjs
node tests/simulation/bedroom.mjs
node tests/simulation/island.mjs
node tests/simulation/coop.mjs
node tests/simulation/atlas.mjs
node tests/simulation/portraits.mjs
node tests/simulation/looks.mjs
node tests/simulation/objects.mjs
node tests/simulation/pose.mjs
node tests/simulation/quilt.mjs
node tests/simulation/utensils.mjs
for id in zuhause traum
do
  node tests/simulation/life.mjs "$id" || exit 1
  node tests/simulation/recipes.mjs "$id" || exit 1
  node tests/simulation/cinema.mjs "$id" || exit 1
  node tests/simulation/serving.mjs "$id" || exit 1
  node tests/simulation/closeups.mjs "$id" || exit 1
  node tests/simulation/sounds.mjs "$id" || exit 1
  node tests/simulation/snacks.mjs "$id" || exit 1
  node tests/simulation/reading.mjs "$id" || exit 1
  node tests/simulation/dance.mjs "$id" || exit 1
  node tests/simulation/bed.mjs "$id" || exit 1
done
for id in zuhause traum block
do
  node tests/simulation/scene.mjs "$id" || exit 1
  node tests/simulation/personal.mjs "$id" || exit 1
done
node tests/simulation/journey.mjs
```

Die Szenentests verwenden standardmäßig `linkedom/worker`. Für die protokollierten Läufe zeigte `DOM_MODULE` auf die separat geladene worker.js von LinkeDOM als lokales ES-Modul (Git-Blob fa7dc792b82e558ed5265cbe5b175e7a859264cf). Three.js, Anwendungscode, Geometrie, Kamera, Projektion, Bewegungslogik, Eingabe-Handler und Speicherlogik werden ausgeführt. Ersetzt sind Browserfenster, HTML-Darstellung, Uhrsteuerung, WebGL-Ausgabe, Audioplayer und TextureLoader. Beim Laden der Hüllen prüft der Test die Existenz der Dateien und die Texturzuordnung.

### Private App und Server

Aus dem Projektordner mit Python 3, aiohttp, Pillow und der OpenSSL-Kommandozeile ausführen. Der Test erzeugt eine kurzlebige Passphrase und ein lokales Testzertifikat. Er benötigt keine echten Zugangsdaten.

```sh
python3 tests/preview.py
python3 tests/privat.py
```

### Playwright mit Chromium

Vollständige Projektdateien einschließlich der Medien, Python, aiohttp, Pillow, Playwright und eine ausführbare Chromium-Installation mit WebGL 2 werden benötigt. In einem Terminal den Server starten.

```sh
python3 tests/preview.py
python3 tools/vorschau.py
```

Der Vorschau-Server stellt die statischen Spieldateien und MP3-Teilabrufe bereit. Im zweiten Terminal aus demselben Projektordner ausführen. Für abweichende Browserpfade die Umgebungsvariable CHROMIUM setzen.

```sh
export SHOTS=/tmp/daria-v3
for test in check camera objects navigation shelf worlds
do
  python3 "tests/$test.py" || exit 1
done
```

tests/worlds.py sieht Fenster mit 1250 × 800 und 390 × 844 Pixeln vor. Prüfen, ob die Schalter erreichbar bleiben, ob die Spielhüllen scharf sichtbar sind und ob nach mehreren Wechseln jeweils nur eine Spielansicht läuft. Die Aufnahmen der klassischen Wohnung mit docs/wohnung vergleichen. Auf einer echten GPU zusätzlich Bildrate, Spitzen beim Nachladen und Speicher nach fünf Wechseln protokollieren. Unter Software-Rendering gemessene Zeiten wären kein Maßstab für ein Telefon oder den Fernseher.

## Weltenwechsel · 30. Dezember 2026

Acht getrennte Programminstanzen der integrierten Fassung wurden nacheinander gestartet. Die simulierten Dokumente übergeben sich nur die von der Anwendung bestimmte URL und die lokalen Speicherwerte. Fünf Wechsel über F2, ein Aufruf der Grundadresse mit geänderter Startwelt und das Laden von Platz 1 verliefen erfolgreich. Der Test prüft den Unterpfad /Daria/, einen unabhängigen Favoritenschlüssel, den Namen der Figur, die Farbe ihres Winteroutfits, die Position im fünften Lied, ein verschobenes und gedrehtes Sofa, Grafikstufen, einen gebauten Schieferblock und die vorherige Sicherung. Ein erster Test erwartete bei drei Drehungen die falsche Ausrichtung des Sofas. Das Ausgangsmodell ist bereits um 90 Grad gedreht. Nach Korrektur der Testvorgabe bestand der Durchlauf.

Die drei separaten Szenenläufe ergaben in ihrem jeweiligen Testzustand die folgenden Zähler. Die Dreieckszahl summiert die Geometrien aller Meshes je einmal, auch unsichtbare, ohne Multiplikation mit der Instanzzahl. Die Insel lädt weitere Geländeteile beim Bewegen.

| Szene | Meshes | Dreiecke | Zeichen im automatischen Spielstand |
| --- | ---: | ---: | ---: |
| Klassik mit optionalen Figuren | 220 | 267 504 | 3 114 |
| Traumleben | 241 | 322 784 | 3 174 |
| Blockabenteuer | 105 | 23 362 | 2 736 |

Vor dem Ausbau der Insel bestanden außerdem 17 Logiktests, beide WebSocket-Clients und die 174 Regalprüfungen in drei simulierten Szenen.

## Zwischenstand · Inselgegenstände und Bauraum

Geprüfter Code auf dem Entwicklungsbranch ist `1bf76ec7eb45dde20d85720228c5ece7e0678dd1`. Alle folgenden Prüfungen bestanden.

| Prüfung | Beobachtung |
| --- | --- |
| JavaScript, Python und Änderungen | Syntax der Weltmodule und Node-Tests geprüft. Alle sechs Python-Browsertests und der lokale Raumserver ließen sich parsen. Keine Leerraumfehler in der Git-Differenz. |
| 22 Logiktests | Einschließlich neuer Importgrenzen, alter Spielstände ohne Truhen und Schilder, beider Lukenstellungen, gemeinsamer Türänderungen, Materialverbrauch und Schnellzugriff. |
| Drei Szenen | Je 58 Hüllen mit den originalen Dateipfaden, Filter, Suche, Entnahme, Ansichten, Vergrößerung und Rückgabe. Die Summen für Geometrien entsprechen der vorherigen Tabelle. |
| Acht Programmstarts | Zusätzlich Belegung von Platz 5 und Rückkehr in die Verfolgerkamera geprüft. |
| Motive und Objekte | Zwölf eigene Motive als Canvas-Bilddaten geprüft. Im szenenbasierten Test über das Fadenkreuz gebaut. Ofen, Truhe einschließlich Ab- und Wiederaufbau, Beschriftung mit Sonderzeichen, Lichtschalter und sieben persönliche Inhalte einschließlich Regal geöffnet. Die Luke per Strahltest an beiden Modellstellungen betätigt. |
| Verbindung | Zwei echte WebSocket-Clients haben die zwölf neuen Blocktypen und eine aufgeklappte Luke übertragen. Unzulässige Änderungen an Einstieg und Regal blieben aus. |
| Zusammenspiel | Zwei getrennte Instanzen der Blockwelt mit simuliertem DOM verwenden getrennten Speicher und denselben echten lokalen Server. Einer der privaten Spielstände hat einen eigenen Wegweiser. Nach dem Beitritt platziert die erste Person eine Spielekiste. Beide ändern das Insellicht über das Wettermenü. Die zweite übernimmt den Bau, die vorherige Kopie bleibt gespeichert. |

### Befunde und Korrekturen

Der erste Importtest nutzte eine Musterkoordinate im geschützten Einstieg. Die reguläre Speicherung wird jetzt auf einem freien Platz geprüft. Gesonderte Tests lehnen die Koordinaten von Einstieg und Regal sowie ungültige IDs ab. Die Prüfungen zum gemeinsamen Spielen deckten einen echten Fehler auf. Beim Schalten über das Wettermenü blieb die zweite Insel hell. Beide Schalter nutzen jetzt denselben Pfad. Eine zweite, widersprüchliche Kopie der Laternen im allgemeinen Lichtzustand wird für die Insel nicht mehr verwendet.

Der erneute Start von `tests/worlds.py` endete vor dem Laden der Seite. Das Programm hinter dem Starter /usr/bin/chromium fehlt. Somit gibt es für die Entwicklungsfassung noch keine echten WebGL-Aufnahmen, Messungen auf Endgeräten oder Ergebnisse mit zwei Browsern im Heimnetz. Die PNG-Übersicht zeigt die Pixelmotive aus dem Spiel. Die vier JPEGs sind Modellrenderings.

## Vorherige Prüfung · Freie Wege beim Einrichten

Am Code-Stand `7a6a0d712e58243d8d8465fcee266a1f97e12173` bestanden 25 Logiktests sowie die vollständige oben beschriebene Node-Prüffolge. Das umfasst auch die beiden Verbindungstests, den Motivtest, die Objektaktionen, die drei Szenen und die acht aufeinanderfolgenden Programmstarts. Der reale Browserlauf ist weiterhin offen.

- Ein Raumteiler vor der Wohnzimmertür passt geometrisch, sperrt aber den Weg. Die Vorschau lehnt ihn ab. Ein Türbogen am selben Ort lässt den Durchgang frei und wird akzeptiert.
- Ein Hocker im Badzugang und Lampen am Waschbecken und Bett wurden abgelehnt. Ein Sessel an einer freien Stelle war in allen vier Drehungen zulässig.
- Vier Wände um eine Figur oder einen Hocker wurden als Einschluss erkannt. Der Test mit Türbogen, Rückgängig und Wiederholen ließ den Weg zur Wohnung wieder frei.
- Sofa, Bett und Couchtisch wurden versetzt. Am neuen Sofa wurden ein blockierter Terrassendurchgang und ein blockierter Sitzplatz getrennt geprüft. Im Szenentest haben abgelehnte Möbel weder Einrichtung noch Spielstand verändert.

Die Prüfung nutzt das Bewegungsraster mit 20 cm Abstand und die Zugänge zu den wichtigsten Gegenständen. Sie prüft keine dynamischen Begegnungen zweier laufender Figuren. Alte Einrichtungen werden beim Laden nicht eigenmächtig umgebaut.

### Abgleich der Git-Dateien

Kein Pfad aus den 640 Dateien von `ea027d1f` fehlt. 634 Dateien sind anhand ihrer Git-Objektkennungen unverändert, darunter alle 365 Kalenderbilder, 20 Tierfotos, 65 Bilder der Spieleliste, 117 Dateien des 3D-Regals, die privaten Bilder und sechs Musikdateien. Die übrigen sechs Pfade sind die Startseite, vier JS-Module der Wohnung und die Übergabedatei. Der frühere Inhalt der Übergabedatei ist unverändert in WOHNUNG_V2.md erhalten. Der Abgleich prüft den Dateistand, die Darstellung im Browser bleibt gesondert abzunehmen.

## 30. Dezember 2026 · Wege und gemeinsame Gesten

Der Stand `a5bb393f` koordiniert Wege und Aktionen. Der Folgestand `2e59275854c16f533141d6eede0c98327957adbd` ergänzt die Arm- und Beinbewegungen.

| Prüfung | Beobachtung |
| --- | --- |
| tests/routine.mjs | Sieben Tests zu Türwechseln, belegten Zielen, gemeinsamer Warteschlange, Abbruch, unerreichbarem Ziel und reproduzierbaren Wegpaaren. Insgesamt 32 Logiktests bestanden. |
| Grundriss ohne zusätzliche Möbel | Alle 5.164 Kanten an je 19 Zwischenpunkten auf Begehbarkeit geprüft. 500 Wegpaare mit festem Startwert 17127 innerhalb des vom Flur aus erreichbaren Bereichs. Der kleinste Abstand der Figurenmittelpunkte entlang der gemeinsam geplanten Segmente betrug rund 0,566 m. Einzelne versperrte Bereiche außerhalb dieses Bereichs sind keine gültigen Ziele. |
| tests/simulation/life.mjs | Beide Wohnwelten, in Klassik erst Figuren einblenden. Gegenläufige Wege durch die Schlafzimmertür, Warten, Abbrechen einer späteren Paaraktion, Pause, gemeinsames Kochen, Händchenhalten und Abbruch auf dem Sofa. Handkontakt über die Weltmatrizen der tatsächlichen Szenenmodelle geprüft. Abbruch lässt die Figuren zum Boden zurückkehren und erhöht den Zähler nicht. |
| tests/simulation/pose.mjs | 720 geprüfte Handhaltungen aus zwei Stilen, drei Kombinationen von Körpermaßen, der stehenden Geste und vier Sofaausrichtungen mit je 24 Zeitpunkten. Sollabstand der Handmitten 7,2 cm mal kleinerem Figurenmaßstab, Toleranz 3 mm. Dazu 588 Stichproben an Standfüßen auf gerader Strecke und Prüfung der Sitzhöhe auf einem Hocker. |

Der erste Lauf zeigte einen unzulässigen Schritt bei x = 1,6 und z = −5,98 neben dem Baddurchgang. Die Rasterknoten auf den Wandachsen bei z = −6 und z = 0 sind jetzt außerhalb der Öffnungen geschlossen. Die Gehprüfung beschreibt die reservierten Wege am Boden. Sie schließt Überschneidungen von Kleidung oder Gliedmaßen beim Drehen und Hinsetzen nicht aus. Die IK hält die Knochenlängen ein. Bei extremen Größenunterschieden kann der Griff außerhalb der Reichweite bleiben. Beide neuen Figurenbilder sind Software-Renderings der aktuellen Geometrie. Ein Browserbild und eine Messung der Bildrate stehen aus.

## Fortsetzung und Suppe · 30. Dezember 2026

Geprüfter Code auf GitHub ist `b7428a644d410508a5b957ef7148c68c7e588310`. Alle Node-Befehle im Abschnitt zur Wiederholung liefen vollständig durch. Neu sind die Fortsetzung von Aktivitäten ab `1c1feca9`, das Essen für zwei ab `b1696938` und die Porträts in der Figurenleiste.

| Test | Ergebnis |
| --- | --- |
| Syntax und Logik | Alle 38 Tests mit `node --test tests/*.mjs` bestanden. Die JS-Module sowie die sechs Python-Browserprüfungen und der lokale Raumserver wurden auf Syntax geprüft. Git meldete keine Leerraumfehler. |
| Speichern | Sechs Tests in tests/agenda.mjs prüfen unter anderem ältere Spielstände, abweichende Paarzeiten, falsche Ziele, ungültige Mahlzeiten, die vorherige Kopie und das Fortsetzen beim Gehen oder Abbrechen. Es werden höchstens acht Einträge pro Figur angenommen. |
| Acht getrennte Programmstarts | Unterwegs auf der Insel blieb die pausierte Handhaltung in Traumleben mit unveränderter Zeit gespeichert. Nach der Rückkehr wurde der nächste Kochauftrag abgebrochen. Die Figuren kochten anschließend erneut und begannen auf dem versetzten Sofa zu kuscheln. Nach einem weiteren Inselbesuch und dem Öffnen der klassischen Wohnung setzten sie die Sofageste fort und aßen am Tisch. Das manuelle Laden stellte den früheren Stand mit der Pause wieder her. |
| Küche und Essplatz | In beiden Wohnwelten für jede Figur an je 20 Zeitpunkten pro Tätigkeit die Weltposition von Hand und Löffelgriff verglichen. Pro Wohnung wurde mindestens eine Schüssel über den projizierten Bildpunkt im normalen Strahltest getroffen. Weder Doppelreservierung noch Gutschrift beim Abbruch. Nach vollständigem Essen verschwanden die Schüsseln und die Sättigung beider Figuren nahm zu. |
| Aussehen und Bewegung | Der Canvas-Test verglich sechs Frisuren in zwei Stilen, Outfit und Gesichtsdetails. Die Editorwerte blieben unverändert. Die Tests zu 500 Wegpaaren, 720 Handhaltungen und 588 Standfußpositionen liefen erneut durch. |
| Bestand und Insel | 58 Hüllen je Szene mit Filter, Entnahme, Texturpfad, Ansichten und Rückgabe. Kalender mit vier Beispieljahren einschließlich 2000 und 2100, Musikposition, Ideensammlungen und Navigation. Pixelmotive, neue Inselgegenstände und beide lokalen WebSocket-Prüfungen bestanden. |

Die Szenentests meldeten am Ende des jeweiligen Ablaufs 224 Meshes und 267 504 Dreiecke für Klassik, 257 und 337 436 für Traumleben sowie 109 und 23 362 für Blockabenteuer. Die Zählung schließt auch gerade unsichtbare Objekte ein. Sie erlaubt keine Aussage zur Bildrate.

### Erkenntnisse und Grenzen

Eine erste Platzierung hinter dem Stuhl kollidierte im Einrichtungstest mit einem zulässigen Raumteiler. Das seitliche Ziel lässt den Durchgang durch einen Türbogen frei. Eine Lampe auf dem Zugang wird abgelehnt. Die ersten freigestellten Modellansichten zeigten den Löffel zu nah am Gesicht. Die Griffbewegung wurde nach vorn korrigiert und erneut gerendert. Die Modelle unter docs/welten/kochen.jpg und essen.jpg zeigen die betreffende Raumgruppe und die fiktiven Figuren ohne andere Räume und Bedienoberfläche. Eine lückenlose Kollisionsprüfung an Mund und Geschirr steht aus.

Der erneute Start von `python tests/worlds.py` scheiterte vor dem Seitenaufruf. Der Chromium-Starter fand /usr/lib/chromium/chromium nicht und endete mit Code 127. Für Händchenhalten, Kochen und Essen sind im Skript zusätzliche Aufnahmen bei 1250 × 800 und 390 × 844 vorbereitet. Diese Bilder, Touch-Bedienung, WebGL, Audiowiedergabe und die Leistung auf echten Geräten sind weiterhin offen.

### Bestand nach der Erweiterung

Im Git-Baum von `b7428a64` sind alle 640 Ausgangspfade vorhanden. Die Objektkennungen für sämtliche 365 Kalenderbilder, alle 117 Texturen unter assets/games (58 Vorderseiten, 58 Rückseiten, eine gemeinsame Textur der Spielrücken), die sieben Regalmodule und sechs Musikdateien stimmen mit der Sicherung überein. Haupt- und Sicherungsbranch stehen auf `ea027d1f`. Der Originalauftrag ist unverändert. Die vier Verlaufsdateien und die Bedienungsanleitung werden nach dem geprüften Code in einem eigenen Commit aktualisiert.

## 31. Dezember 2026 · Kurven, Sitzplätze und zwölf Gerichte

Geprüfter Code auf dem Entwicklungsbranch ist `c38ac7b72b053caa01726c16625317e4ee738cb2`. Alle oben genannten Node-Befehle liefen durch. Die 46 Logiktests bestanden, alle Projektmodule unter wohnung und wohnung/welten sowie die JavaScript-Tests, sechs Python-Browserprüfungen und der lokale Raumserver bestanden die Syntaxprüfung.

| Bereich | Ergebnis |
| --- | --- |
| Wege | `tests/gait.mjs` prüfte 144 Wege in vier Größenkombinationen. In 455.040 Stichproben blieben die Fußgelenke getrennt und in Reichweite. An 17.412 Übergängen änderten sich die Fußpositionen um weniger als einen Mikrometer unmittelbar vor und nach dem Aufsetzen. Vom Herd zu beiden Tischplätzen folgten die Figuren bei vier Zeitschritten den reservierten Positionen. |
| Hinsetzen | `tests/seating.mjs` prüfte die beiden Stühle und vier Sofarichtungen mit verschiedenen Ankunftswinkeln und Größen. Ein Abbruch an neun Zeitpunkten führte ohne Gutschrift zum Ausgangspunkt zurück. Beim Essen ziehen beide Stühle 40 cm aus und rücken wieder an den Tisch. |
| Gelenke | `tests/simulation/pose.mjs` verglich die berechneten Ziele mit den Weltpositionen und Ausrichtungen an den Three.js-Gelenken in 6.024 Sitz- und 3.852 Kurvenposen. Zusätzlich bestanden die bisherigen 588 Standfuß- und 720 Handmessungen. |
| Küche | In beiden Wohnwelten wurden alle zwölf Rezepte durch die Kategorieauswahl geöffnet, gemeinsam gekocht, gespeichert und gegessen. Der Strahltest traf die zugehörigen Portionen, insgesamt 48 Treffer. Der Test erkannte zwölf verschiedene Geometrie- und Farbkombinationen und die Freigabe der alten Puffer beim Wechsel. Die Wende in der Pfanne wurde während des Flugs und nach der Landung geprüft. |
| Speichern | `tests/meals.mjs` prüft alte und neue Vorräte in einer Reihenfolge, die Schlüssel beider Figuren und ungültige Importe. `tests/simulation/journey.mjs` führt durch acht Programmstarts. Nach der Rückkehr über Insel und Klassik waren die Gnocchi in Traumleben noch vorhanden und wurden einmal verbraucht. |
| Bestand und Verbindung | Drei Szenentests mit 174 Hüllenentnahmen samt Rückgabe, vier Kalenderjahren, Musik und Navigation bestanden. Der lokale WebSocket-Server bestand die Tests mit zwei Clients und zwei getrennten simulierten Spielansichten. Die Prüfungen der Porträts, Pixelmotive und Inselgegenstände bestanden ebenfalls. |

Die Szenentests zählten zum Abschluss 228 Meshes und 267.504 Dreiecke in der klassischen Wohnung, 261 und 337.436 in Traumleben sowie 109 und 23.362 auf der Insel. Die vier zusätzlichen Gruppen in jeder Wohnung erlauben die Bewegung der Stühle. Die Werte enthalten auch ausgeblendete Objekte. Bildrate und Grafikspeicher bleiben offen.

### Korrekturen und Sichtprüfung

- Beim ersten Lauf kreuzten sich die Knöchel beim Betreten von hinten und in engen Wendungen. Die Figuren drehen sich jetzt vor dem Seitwärtsschritt und setzen in einer kurzen Ausweichbewegung zurück. Der Abstand der Knöchel schließt Kollisionen von Schuhspitzen oder Kleidung nicht aus.
- Die klassische Tischplatte liegt bei 0,963 m. In Traumleben liegt das Geschirr auf den Gedecken bei 1,015 m. Die zuvor einheitliche Höhe wurde korrigiert und je Wohnung getestet.
- Die vier neuen Ansichten in der [Spielanleitung](docs/welten/SPIELEN.md) wurden aus den eigenen Three.js-Modellen per Software gerendert. Die Übersicht zeigt alle zwölf Gerichte nebeneinander für den Vergleich. In der Spielsituation stehen zwei Portionen des ersten Vorrats auf dem Tisch. Die Küchenausschnitte zeigen die fiktiven Startfiguren ohne Benutzeroberfläche und ohne die übrigen Räume.
- `python tests/worlds.py` scheiterte vor dem Laden der Seite. Das ausführbare Chromium-Programm hinter dem Starter fehlt weiterhin, Exitcode 127. Für WebKit fehlte ein nutzbarer virtueller Bildschirm. Die Prüfschritte für Rezeptwahl, Wenden, Hinsetzen und Essen sind für beide Fenstergrößen ergänzt. Browserbilder, echte WebGL-Ausgabe, Audiowiedergabe, Touch und Geräteleistung bleiben ausstehend.

### Git-Abgleich

Der rekursive Vergleich mit `ea027d1f` bestätigte alle 640 ursprünglichen Dateipfade. Unveränderte Objektkennungen für 365 Kalenderbilder, 58 Vorderseiten, 58 Rückseiten, die gemeinsame Rückentextur, sieben Regalmodule und sechs lokale Musikdateien. Hauptbranch und Sicherung blieben auf `ea027d1f`. Die vollständige Aufgabenstellung in MASTER_PROMPT.md blieb unverändert.

## 31. Dezember 2026 · Küche und Esstisch

Geprüfter Code `4ada7533` einschließlich `2543758b`. Alle 49 Node-Tests bestanden. Syntaxprüfung der JS-Module und der sieben Python-Dateien sowie `git diff --check` bestanden. Der lokale Test mit zwei WebSocket-Clients und der Test mit zwei getrennten simulierten Anwendungen liefen erfolgreich. Die Browseroberfläche und WebGL-Ausgabe sind in diesen Tests ersetzt.

| Prüfung | Beobachtung |
| --- | --- |
| Arme und Besteck | `utensils.mjs` verwendet die echten Three.js-Gelenke und sieben Kombinationen aus Größe, Beinlänge, Körperbau und Schulterbreite in jedem Wohnstil. 1.400 Messungen beim Rühren, 1.400 beim Mischen, 560 beim Wenden, je 336 an Teller und Mund, 4.032 an den Griffen und 2.800 am Backwagen lagen innerhalb der Toleranz von 0,01 mm. Das misst die Abweichung der definierten Kontaktpunkte. Finger, Stoff und sichtbare Überschneidungen sind separat zu prüfen. |
| Bewegungsablauf | `baking.mjs` prüft je 421 Zeitpunkte für fünf Proportionen bei Vor- und Rücklauf. Die erste Version hob kurz beide Füße an. Nach Korrektur berührt immer mindestens ein Fuß den Boden. Sieben Abbruchzeitpunkte mit erneutem Laden führen zu keiner Gutschrift. Eine ältere Einrichtung mit verdecktem Backwagen behält das Möbel und führt einen bereits geplanten Auftrag am bisherigen Kochplatz zu Ende. |
| Küche und Speicherung | `recipes.mjs` prüfte in beiden Wohnungen zwölf Gerichte einschließlich vier Ofenrezepte mit 39 cm Auszug, Pause, Heizung erst bei geschlossenem Ofen und Abbruch. Ein negativer Zeitschritt hatte einen Bedürfniswert über 100 gesetzt und das Speichern verhindert. Negative, leere und nicht endliche Zeitschritte bleiben jetzt wirkungslos. `journey.mjs` überstand zehn Programmstarts und verglich die Weltposition des pausierten Bissens nach dem Inselbesuch mit 0,001 mm Toleranz. |
| Kleine Figuren | 20 Kleidungsprüfungen in `pose.mjs` bestanden. Dazu 720 Hand-, 588 Standfuß-, 6.024 Sitz- und 3.852 Kurvenmessungen. Die übergroße Tiefe von Oberteilen und Röcken in der klassischen Wohnung wurde verringert. |
| Umfang | 174 Entnahmen und Rückgaben am Regal, Kalender, Navigation, simulierte Musik, Porträts, Pixelmotive und Inselgegenstände bestanden. Szenenende mit ausgeblendeten Objekten in Klassik 231 Meshes und 270.096 Dreiecke, in Traumleben 266 und 340.412, auf der Insel 109 und 23.362. Keine Aussage über die Bildrate. |

Die drei [Modellansichten](docs/welten/SPIELEN.md) zeigen Ausschnitte der Szenengeometrie per Software-Rendering. Vor dem Ofen wurde der verdeckende Vordergrund für die Ansicht ausgeblendet. Das Blech ist bereits belegt. Das Beladen und der Weg mit Tellern zum Esstisch fehlen noch. Der erweiterte Ablauf in `tests/worlds.py` für Gnocchi, Backwagen und Heizung konnte wegen der fehlenden Datei `/usr/lib/chromium/chromium` nicht starten. Exitcode 127. Für eine visuelle Abnahme fehlen Browserbilder beider Größen.

## 31. Dezember 2026 · Kino zu zweit

Stand `18001581`. 52 Logiktests bestanden, zusätzlich alle im Abschnitt „Wiederholung“ aufgeführten Prüfungen. Die drei neuen Tests in `tests/cinema.mjs` prüfen ungültige Paaraktionen, die vier Sofaausrichtungen und sieben Abbruchzeitpunkte. Eine Folgeaktion bleibt beim Abbruch erhalten.

- In beiden Wohnwelten spielte `tests/simulation/cinema.mjs` über die Menüs auf dem normalen Fernseher. Die Bildpunkte auf dem Canvas ändern sich mit der Zeit und bleiben während der Pause gleich. Ein Strahl trifft den Fernseher. Der Test prüft Großbild, Abbruch, Abschluss, Ausblenden der Figuren, vorherigen TV-Zustand, Freigabe von Material und Textur sowie Zugriff auf Filmideen und den Lagerfeuer-Eintrag.
- `tests/simulation/journey.mjs` wechselt während einer pausierten Vorstellung auf der Terrasse zur Insel und zurück. Die PNG-Daten des Zeichenbereichs vor und nach dem Wechsel stimmen bytegenau überein. Nach dem Ende wurde der Bildschirm entfernt und genau ein gemeinsamer Moment gezählt. Die Folge umfasst jetzt zwölf getrennte Programmstarts.
- 174 Regalprüfungen, beide Tests des lokalen Bauraums und alle Küchenprüfungen bestanden. Mesh- und Dreieckszahlen am Ende der drei Szenenläufe blieben gleich. Das Bildschirmbild entsteht nur während der Projektion, mit 18 gezeichneten Bildern pro Spielsekunde. Die Sichtprüfung umfasste vier Zeitpunkte der Canvas-Zeichnung und eine per Software gerenderte Wohnzimmeransicht. Eine doppelte Mondkontur wurde korrigiert.
- Alle sieben Python-Dateien bestanden die Syntaxprüfung. `tests/worlds.py` enthält neue Aufnahmepunkte. Der Chromium-Starter brach vor dem Seitenaufbau mit Exitcode 127 ab. Die Prüfung nativer Dialoge, der Bildausgabe auf dem Grafikprozessor und der Touchbedienung bleibt offen.

## 31. Dezember 2026 · Vom Herd zum Esstisch

Stand `ff9f661e`. Alle 55 Logiktests bestanden. Die drei neuen Tests in `tests/serving.mjs` prüfen unter anderem 7.220 Stellungen an zwei Tischhöhen mit fünf Körpervarianten, die beiden geschützten Servierplätze, ungültige Importe und zwei volle Warteschlangen mit je acht Aktionen.

- `tests/simulation/serving.mjs` hat in Klassik und Traumleben je 552 Handkontakte an den Griffen geprüft. Ein neuer Prozess hat die Pausenstände auf dem Weg und beim Abstellen in beiden Wohnungen geladen. Verglichen wurden alle sechs Tellerkoordinaten, jeweils ohne Toleranz. Die erste Messung hatte beim Abbiegen eine Abweichung von knapp 1,6 cm ergeben. Seit dem Speichern der sichtbaren Richtung stimmen die Werte überein.
- Abbruch beim Abstellen ergibt eine Mahlzeit und keinen Beziehungspunkt. Nach dem Essen ist die Mahlzeit verbraucht. Im regulären Ablauf erhalten beide zusammen einen Punkt für Kochen und Servieren. Bei belegtem Tisch gelangen weitere Gerichte direkt in den Vorrat. Alle zwölf Rezepttests mit geordnetem Verbrauch bestanden in jeder Wohnung.
- Der bisherige Szenentest erwartete den Punkt noch nach 180 Bildern. Er prüft jetzt mit Zeitgrenzen beide Zustände getrennt. Der anschließende Lauf der Traumwohnung, Blockwelt und zwölf aufeinanderfolgenden Programmstarts war erfolgreich. Klassik, Raumtests und weitere Einzelprüfungen liefen bereits zuvor durch. Gemessene Netze und Dreiecke waren 231 / 270.096 in Klassik, 278 / 344.540 in Traumleben und 109 / 23.362 auf der Insel. Das sind Szenenzählungen, keine Bildraten.
- Die [Modellansicht](docs/welten/servieren.jpg) zeigt Geometrien und Posen im Software-Rendering. Die Portionen erscheinen nach der Zubereitung in den Händen. Das Schöpfen aus dem Topf ist offen. `tests/worlds.py` enthält zwei zusätzliche Prüfpunkte. Der Browserstart scheiterte erneut vor der ersten Seite mit Code 127, weil `/usr/lib/chromium/chromium` fehlt. Keine Browserabnahme.

## 31. Dezember 2026 · Formen auflegen und Blech einsetzen

Auf `5e96663e` bestanden 58 Logiktests und alle Szenen- und Verbindungsprüfungen. Nach dem Einsetzen des Blechs auf `6d9f4d7d` bestanden alle 60 Logiktests ohne übersprungene Tests. Der vollständige Lauf umfasste außerdem alle 19 oben aufgeführten einzelnen Prüfaufrufe für Verbindung, Modelle, Handlungen, Szene und Weltenfolge. Die beiden Rezeptläufe wurden nach Hinzunahme der Messung am fertigen 3D-Modell wiederholt.

### Ergebnisse

- Für jede der zwei Formen verfolgt `tests/baking.mjs` 1.040 Schritte. Das Blech wurde an 2.200 weiteren Zeitpunkten geprüft. Die Zwischenräume vor der Glasfront, unter der Arbeitsplatte und vor den vorstehenden Reglern reichen im Modell aus. Die Heizstäbe gehen erst an, wenn das Blech auf dem Rost liegt und der Ofen geschlossen ist. Ein Abbruch an fünf Stellen beim Belegen und elf beim Einsetzen und Backen war auch nach dem Laden wirksam. Kein Abbruch hat eine Mahlzeit oder einen Beziehungspunkt erzeugt.
- Im ersten Versuch verfehlte eine sehr kleine Figur in Klassik einen Griff um bis zu 13,52 cm. Jetzt verlagert sie den Oberkörper und führt den freien Heber näher am Körper. `tests/simulation/utensils.mjs` prüfte mit unveränderter Toleranz von 0,01 mm je sieben Körpervarianten in beiden Stilen. 3.388 Kontakte der Handflächen mit den Formhebern, 1.344 an den Laschen der Formen, 1.414 Blechpositionen und 2.268 Kontakte mit den Blechgriffen bestanden.
- `tests/simulation/recipes.mjs` hat in beiden Wohnungen alle zwölf Gerichte durch das Menü ausgewählt und verbraucht. Bei den vier Ofenrezepten wurden zusätzlich die Abmessungen von Blech und Speisen an der Arbeitsfläche, zwischen Tür und Reglern und unter den Heizstäben aus den Geometrien gemessen. Die Werkzeuge sind bei diesen Maßen ausgenommen. Der Test prüft auch die Freigabe der alten Modellpuffer.
- `tests/simulation/serving.mjs` hat je Wohnung vier neue Prozesse aus angehaltenen Speicherständen gestartet. Formen und Heber, Rost mit Blech und Griffen sowie beide Teller unterwegs und am Tisch wurden an identischen Koordinaten wiedergefunden. Der separate Test über zwölf Programmstarts, die 174 Regalprüfungen, beide Verbindungstests und die übrigen Simulationsprüfungen waren erfolgreich.
- Nach dem zusätzlichen Ofenrost ergab der Szenentest 231 Netze mit 271.024 Dreiecken in Klassik, 278 mit 345.468 in Traumleben und 109 mit 23.362 auf der Insel. Im Vergleich zum Servierstand kommen in beiden Wohnungen jeweils 928 Dreiecke hinzu. Die Zählung umfasst die jeweilige Prüfszene.
- Der Abgleich mit GitHub für `6d9f4d7d` ergab 729 Dateien auf dem Entwicklungsbranch. Sämtliche 640 ursprünglichen Dateipfade sind vorhanden. Die Git-Objekte der 365 Kalenderbilder, 58 Vorder- und 58 Rückseiten, gemeinsamen Rückenabbildung, sieben Regalmodule und sechs Musikdateien entsprechen unverändert der Sicherung. `main` und `backup/vor-multiverse-v3-ea027d1f` stehen beide auf `ea027d1f`.

### Sichtprüfung und Grenzen

Die [Backformen](docs/welten/belegen.jpg) und die [Übergabe auf den Rost](docs/welten/einschieben.jpg) zeigen die eigenen 3D-Modelle im Software-Rendering. Die Bewegungen der Hände und der Abstand zur Ofenfront wurden anhand der Ansichten überarbeitet. Die Körpermessungen decken Stichproben ab. Körper-, Kleidungs- und Möbelkollisionen sind nicht für jede Pose ausgeschlossen. Das heiße Blech wird noch nicht von Hand herausgehoben. Nach Abschluss der Zubereitung erscheinen die Portionen direkt in den Händen oder im Vorrat.

Alle sieben Python-Dateien ließen sich parsen. `tests/worlds.py` hat weitere Prüfpunkte für Belegen und Einsetzen erhalten. Der Start von Playwright endet in dieser Umgebung vor der ersten Seite mit Code 127. Dem Chromium-Starter fehlt `/usr/lib/chromium/chromium`. WebGL, Bedienung im Browser, Bildrate, Ton und reale mobile Geräte bleiben offen.

## 31. Dezember 2026 · Heißes Blech herausheben

Stand `68577353`. Die vorherige Einschränkung beim Herausheben ist behoben. Die Figuren stellen das Blech nach dem Backen wieder auf dem Herd ab. Das Anrichten von der Arbeitsfläche auf die Teller ist weiterhin offen.

- 62 Logiktests ohne Fehler oder ausgelassene Prüfungen. Die zusätzlichen Tests vergleichen 1.501 Zeitpunkte auf Hin- und Rückweg. Sie prüfen außerdem zehn Abbruchzeitpunkte vor und nach dem Aufheizen, alte Spielstände sowie ungültige Kombinationen aus Rezept, Dauer und Rückweg.
- Alle 19 zusätzlichen Aufrufe im Abschnitt „Wiederholung“ bestanden. Gemessen wurden 2.828 Blechpositionen und 4.536 Handkontakte an den Blechgriffen über beide Richtungen mit sieben Körpervarianten in beiden Wohnungen. Beim Servieren ergaben sich in diesem Lauf 548 Handkontakte pro Wohnung. Die Zahl der Wegstichproben ist vom Eintrittszeitpunkt in die Aktion abhängig.
- Je Wohnung wurden fünf pausierte Stände in einem neuen Prozess geöffnet. Beide Formen, das Blech beim Absenken und beim Herausheben sowie die Teller auf dem Weg und beim Abstellen hatten dieselben Koordinaten wie vor der Pause. Auch ein Abbruch beim Herausheben hat den Ofen geschlossen und keine Mahlzeit erzeugt.
- Die vier Ofenrezepte wurden in Klassik und Traumleben auf die Rückkehr zur Herdposition, Bräunung, unveränderte Farbe nach dem Herausnehmen und ausbleibende vorzeitige Gutschrift geprüft. Nach einer Korrektur an der Keramik wurden alle 62 Logiktests und beide vollständigen Rezeptfolgen mit einer zusätzlichen Farbprüfung für die unteren Bereiche wiederholt.
- Die [Modellansicht des Crumbles](docs/welten/crumble.jpg) ist ein Software-Rendering. Die neuen Playwright-Prüfpunkte für Herausheben und Abstellen bleiben wie die übrigen Browserprüfungen offen. Der Chromium-Starter brach vor dem Seitenaufruf mit Code 127 ab. Die sieben Python-Dateien bestanden die Syntaxprüfung.

## 31. Dezember 2026 · Anrichten, Kameras und Wiederaufnahme

Geprüfter Code auf dem Entwicklungsbranch ist `ecee72987c1ff97d8dd1230bd5ad7bdecfc552d2`. Alle 66 Logiktests und alle 21 zusätzlichen Aufrufe im Abschnitt „Wiederholung“ bestanden. Die abschließend erweiterte Prüfung des pausierten Gießens lief noch einmal in beiden Wohnungen.

| Bereich | Ergebnis |
| --- | --- |
| Anrichten | `tests/portion.mjs` prüft die getrennten Wege beider Werkzeuge, den Gießstrahl über dem eigenen Gefäß, den Stand auf der Stufe, die Höhe über der Arbeitsfläche und die Übernahme beim Losgehen. Ungültige Kombinationen aus Auftrag, Paar, Rezept und Zeit wurden zurückgewiesen. Ein Abbruch in der vollen Warteschlange erhielt sieben Folgeaktionen und die schon vorhandene Mahlzeit. |
| Zwölf Rezepte und Suppe | In beiden Wohnwelten gelangten je 24 Rezeptportionen auf das Geschirr und anschließend in der richtigen Reihenfolge zum Essen. Bei der Suppe sank der Topfinhalt während des Schöpfens. Beide Schüsseln wurden zeitversetzt gefüllt. Vor Abschluss war kein neues Essen im Vorrat. Die Geometriepuffer der Station wurden freigegeben. |
| Handkontakte | Bei sieben Körpervarianten in beiden Wohnungen wurden 11.480 Kontakte an Kellen und Hebern, 2.744 beim Aufnehmen und 1.152 beim Servieren gemessen. Bei den Werkzeugen lag die größte gemessene Abweichung unter 0,00001 Metern. Diese Messung prüft die Lage der Griffe. Sie sagt nichts über die endgültige Bildwirkung aus. |
| Neuladen | `serving.mjs` öffnete je Wohnung sieben pausierte Stände in getrennten Prozessen, darunter beim Abheben der Gnocchi und beim Aufnehmen der Teller. Die beobachteten Koordinaten stimmten überein. Abbruch beim Anrichten gab keine Mahlzeit. `closeups.mjs` lud zusätzlich bei 3,32 Sekunden neu. Topfinhalt, beide Portionen, Kellen und Gießstrahlen hatten dieselben Transformationen. Kameraziel und Zoom blieben erhalten. Nach dem Fortsetzen wurde genau eine Mahlzeit gezählt. |
| Nahansichten | Bei 1365 × 768, 390 × 844, 844 × 390 und 320 × 568 wurden 112 Ziele in die simulierte Ansicht projiziert und über die echte Objektauswahl getroffen. Die Prüfung umfasst beide Herdplätze, Kellen, Topf, Backblech und beide Gedecke. Drehung des Geräts wurde als Größenänderung simuliert. Abbruch der Kamerafahrt, Sofortansicht bei reduzierter Bewegung, Zoom und Rückkehr zur Übersicht bestanden. |
| Bestand | Alle 640 Ausgangspfade sind vorhanden. Die Objektkennungen der 365 Kalenderbilder, 58 Vorderseiten, 58 Rückseiten, des Rückenatlas, der sieben Regalmodule und sechs lokalen Musikdateien stimmen mit dem Sicherungsbranch überein. Die drei Szenen prüften insgesamt 174 Entnahmen und Rückgaben. |

[Schöpfen](docs/welten/schoepfen.jpg) und [Gnocchi](docs/welten/anrichten.jpg) sind freigestellte Software-Renderings der eigenen Modelle. Für das tatsächliche Browserbild wurden Prüfpunkte in `tests/worlds.py` ergänzt. Der erneut angestoßene Start scheiterte mit Code 127 vor dem Seitenaufruf. Der Chromium-Starter fand `/usr/lib/chromium/chromium` nicht. Die Syntaxprüfung der sieben Python-Dateien bestand. Sichtprüfung mit WebGL 2, Überlagerungen durch die Bedienelemente, Touch, Ton und Bildrate sind offen.

## 31. Dezember 2026 · Küchenklänge

Stand `06bbfc7b275d3330143f0c5be71d4d77b86c0bd3`. Alle 70 Logiktests, die 23 weiteren Aufrufe und die Syntaxprüfungen liefen durch. Die Playwright-Prüfung blieb mit Code 127 vor dem Browserstart stehen.

- `tests/kitchen-sound.mjs` prüfte die neun tatsächlich berechneten Mono-Signale bei 24 kHz. Die maximalen absoluten Abtastwerte lagen unter 0,39. Die Klangpuffer benötigen zusammen weniger als 800.000 Byte. Die Prüfung umfasst die Zeitpunkte für Backformen, Rost, Rückweg, Gießen und Abstellen.
- `tests/simulation/sounds.mjs` prüfte in beiden Wohnwelten die Wiedergabeaufrufe mit einer nachgebildeten Web-Audio-Schnittstelle. Pro gemeinsamer Aktion startete nur eine Tonspur. Pausieren, Fortsetzen im laufenden Ton, einfache, doppelte und vierfache Geschwindigkeit, Lautstärke, Stummschalten, Abbrechen und Wiederverwenden der Puffer bestanden.
- Eine Hörprobe, das Zusammenspiel mit den Musikdateien und die Tonausgabe auf realen Geräten sind offen. Die Signalprüfung ersetzt keine Hörprobe.

## 31. Dezember 2026 · Snacks für beide Figuren

Stand `2f3daa0ff9fa4b982e47e22389f2d39117b9c662`. Alle 72 Logiktests und die 25 zusätzlichen Aufrufe im Abschnitt „Wiederholung“ bestanden. Die JavaScript- und Python-Syntax wurde geprüft.

- `tests/snacks.mjs` prüfte zwei Warteschlangen mit unterschiedlichen Snacks, einen älteren Eintrag ohne Variante und einen anderen Sofastandort. Unbekannte Werte, falsche Datentypen und Kombinationen mit anderen Aktionen wurden abgewiesen.
- `tests/simulation/snacks.mjs` traf den Kühlschrank über die Kameraprojektion. In der klassischen Wohnung wurde ohne Figuren weiterhin `date` erkannt. Mit Figuren ließen sich in beiden Wohnungen alle drei Varianten auswählen. Ein neuer Prozess stellte beide Teller und die Häppchen an denselben Positionen wieder her. Beim Abbruch in der Pause behielt die andere Figur ihren Teller. Ein bereits serviertes Dal blieb nach dem Obstsnack in beiden Wohnungen erhalten. Die drei Häppchen wurden einzeln verzehrt, die Geometriepuffer nach dem Essen freigegeben.
- `tests/simulation/pose.mjs` prüfte 432 Haltungen mit zwei Figuren, drei Kombinationen von Körpermaßen, zwei Wohnstilen und vier Drehungen des versetzten Wohnsofas. Neben beiden Handkontakten stimmte beim Abbeißen die Position relativ zum Mund.
- Die [Modellansicht](docs/welten/snacks.jpg) ist ein freigestelltes Software-Rendering. Der neue Browserprüfpunkt mit Gurkentalern blieb wegen des fehlenden Chromium-Programms offen. Das Öffnen des Kühlschranks, das Vorbereiten des Snacks und der Transport zum Sofa sind noch nicht umgesetzt.

## 31. Dezember 2026 · Offene Sichtprüfung für Traumleben und Knetmodus

Die [neuen Grafikvorgaben](MASTER_PROMPT.md#grafikstil-und-knetmodus) sind noch nicht abgenommen. In diesem Dokumentationsschritt wurden weder die 3D-Szenen geändert noch neue Browseraufnahmen erstellt.

- Für Traumleben fehlen Vergleiche mit Spielaufnahmen aus Die Sims 4. Für den Knetmodus dienen die frühere [Übersicht](docs/wohnung/day.jpg) und das [Wohnzimmer](docs/wohnung/living.jpg) als Referenzen.
- Beide Wohnwelten in Übersicht, Wohnzimmer und Küche sowie die Figuren in Ganzkörperansicht und Porträt aufnehmen. Pro Ansicht Referenz, Browserbild, Abweichungen und Ergebnis nach der Überarbeitung festhalten.
- Im Weltenmenü die getrennten Vorschauen und die Wahl der Startwelt prüfen. Nach dem Wechsel zur klassischen Wohnung den Direktlink, bestehende Spielstände, die Bedienung ohne Figuren und das Originalregal kontrollieren.

## 1. Januar 2027 · Figuren, Küche und Plattenspieler

Code [dc84e9cf](https://github.com/Nilsundso/Daria/commit/dc84e9cfa9a9cc0bf42f0b8034876f8a1cb0a4b2) auf `feature/multiverse-v3`. Die unter [Wiederholung der Prüfungen](#wiederholung-der-prüfungen) aufgeführten 75 Logiktests und 26 weiteren Aufrufe bestanden. Kein Logiktest wurde übersprungen oder abgebrochen. Die Syntaxprüfung umfasste 96 JavaScript-Dateien in `wohnung` und `tests`, sieben Python-Dateien und 75 konstante JavaScript-Ausdrücke aus `tests/worlds.py`. Der Bilderstand [44e229fa](https://github.com/Nilsundso/Daria/commit/44e229fa08b9b036a94943ced14c8006b87d0116) ergänzt den Spielleitfaden und die Vorschau von Traumleben.

### Was geprüft wurde

| Bereich | Messung und Ergebnis |
| --- | --- |
| Welten und Editor | `looks.mjs` kontrollierte die drei Namen und den bisherigen Direktlink. Bei der kurzhaarigen Ausgangsfigur misst die Höhe vom Boden bis zur Frisur 6,19 Kopfhöhen in Traumleben und 2,74 im Knetmodus. Sechs Frisuren und drei Kombinationen der Editorwerte ergaben 18 Prüfungen von Körpergeometrie, Farbverlauf, Kopfmaßen, Freigabe und unveränderten Eingabedaten. |
| Warteschlangen | `tests/snacks.mjs` prüfte das Speicherformat, unzulässige Kombinationen, die Reihenfolge bei gemeinsamem Zugriff, den Abbruch und volle Warteschlangen. Ein Auftrag wechselt nach dem Anrichten vom Kühlschrank zum Sofa und belegt dabei weiter genau einen Platz. |
| Pausieren und Laden | `snacks.mjs` im Simulationsordner öffnete beide Kühlschränke und prüfte in jeder Wohnung drei Neustarts. Bei offener Tür, beim Tragen und beim Essen waren vor und nach dem Laden die Positionen und die Sichtbarkeit von Teller und Häppchen, der Türwinkel und die Hungerwerte gleich. Der Abbruch eines Auftrags lässt den zweiten unabhängig weiterlaufen. Die Vorräte am Esstisch und der Beziehungswert blieben erhalten. |
| Hand- und Fußkontakte | `utensils.mjs` prüfte bei beiden Figuren in beiden Wohnstilen je 81 Kombinationen aus den Werten 0,75, 1 und 1,25 für Größe, Beinlänge, Körperbau und Schulterbreite. Jeweils 421 Zeitpunkte vom Griff zur Tür bis zum Tragen. 204.444 Vergleiche der Griffziele mit den Handflächen bei vollem Griff und 972 Vergleiche von Teller und Händen beim Übergang zum Tragen bestanden. Die größte Abweichung im gesamten Werkzeugtest lag unter 0,00001 Metern. Die Prüfung umfasst auch die Fußhöhe über der Stufe. Die Zielgenauigkeit sagt allein wenig über Fingerdruck oder natürliche Bewegungen aus. |
| Nahansichten | `closeups.mjs` prüfte Herd, Ofen, Esstisch, Kühlschrank und Plattenspieler bei 1365 × 768, 390 × 844, 844 × 390 und 320 × 568. 68 Treffer im Knetmodus und 76 in Traumleben einschließlich der beiden Messingtasten. Nach dem Wechsel zur Küche verschwinden die Musikschalter. Das Herz am Kühlschrank blieb anwählbar. |
| Musik | Beide Wohnungen bestanden mit nachgebildetem Audioplayer Start, Pause, Wiedereinstieg bei 90 Sekunden, sechs Titelwechsel einschließlich Rücksprung zum ersten Lied. In Traumleben wurden sechs verschiedene Etikettfarben, ein Viertelumlauf in 0,45 Sekunden, Nadelabstand an zwei Liedpositionen, Rückkehr des Tonarms und der Wechsel der Tastensymbole gemessen. `scene.mjs` prüfte zusätzlich die Zuordnung von Fernseher, Konsole, Lautsprecher und Plattenspieler in der Szene. |
| Bestand | Beide Wohnungen durchliefen alle zwölf Rezepte, dazu Film, Servieren, Küchenklänge und die älteren Aktionen. In drei Szenen je 58 Hüllen herausgenommen und zurückgestellt. Kalenderpfade für 2000, 2023, 2024 und 2100 geprüft. Die Abfolge aus zwölf Programmstarts, ein lokaler Raum mit zwei WebSocket-Clients und die zwei simulierten Inselsitzungen bestanden. Externe Dienste und der Ton der MP3-Dateien bleiben ungeprüft. |

### Bildvergleich der Wohnwelten

Die folgenden Modellansichten wurden mit einem separaten Software-Renderer aus der Three.js-Geometrie berechnet. Beide Wohnstile haben pro Bildpaar denselben Blickwinkel und dieselbe Lichtquelle. Das Porträt ist je nach Kopfgröße enger oder weiter eingerahmt. Bildschirmoberfläche, WebGL-Materialien, echte Schattenberechnung und Gerätegeschwindigkeit können abweichen. Die verlinkten Fremdbilder dienten ausschließlich zum Vergleich.

| Ansicht und Referenz | Eigene Modelle | Beobachtung und nächste Prüfung |
| --- | --- | --- |
| Übersicht · [ursprüngliche Wohnung](docs/wohnung/day.jpg), [Raumgestaltung](https://www.pcgamer.com/sims-4-build-tips/) | [Wohnungen nebeneinander](docs/welten/uebersicht.jpg) | Zimmer, Terrasse und Weg zum Teich liegen an denselben Stellen. Den größten Unterschied machen Böden, Wandpaneele und der Überbau der Terrasse. Die Winterbilder haben mit Schnee eine andere Helligkeit als die grüne V2-Referenz. Im Browser bei gleicher Jahreszeit, gleichem Licht und ohne Figuren wiederholen. |
| Wohnzimmer · [V2](docs/wohnung/living.jpg), [Innenausstattung](https://www.pcgamer.com/sims-4-build-tips/) | [Obere Reihe](docs/welten/wohnvergleich.jpg) und [Plattenspieler](docs/welten/plattenspieler.jpg) | Das erste Modell teilte Fernsehmöbel und Plattenspieler mit dem Knetmodus. Nach dem Umbau sind Geflecht, geneigte Beine, die Einfassung der Bildschirmfläche und das Plattenfach mit eigenem Laufwerk erkennbar. Lesesessel und Couchtisch wirken weiterhin ähnlich. Polster, Nähte, Buchdetails und Reflexionen bei Tages- und Kunstlicht nacharbeiten. |
| Kochen · [Küchenfronten und Geräte](https://www.simtimes.de/sims4/sets/kuechen-allerlei-set/), [gemeinsames Kochen](https://www.techradar.com/news/the-sims-4-will-finally-let-you-cook-as-a-family) | [Untere Reihe](docs/welten/wohnvergleich.jpg) und [Kochplätze](docs/welten/kochen.jpg) | Die gerahmten grünen Fronten, Küchenfliesen, Messinggriffe und Arbeitsplatte unterscheiden sich aus der Spielentfernung von der glatten klassischen Küche. Beide Figuren stehen beim gleichen Kochvorgang nach etwa 2,3 Spielsekunden an ihren Plätzen. Die Terrassenbalken störten anfangs den Blick auf die Arbeitsfläche. Sie werden bei Küchenfokus ausgeblendet. Finger, Ellbogen, Licht unter den Hängeschränken und Kollisionen aus anderen Blickwinkeln im Browser prüfen. |
| Ganzkörper · [Figureneditor](https://en.softonic.com/articles/the-sims-4-create-a-sim-trailer) | [Obere Reihe](docs/welten/figurenvergleich.jpg) | Der kleinere Kopf, der längere Rumpf und die geformten Hände ergeben in Traumleben eine andere Silhouette als bei den Knetfiguren. Schultern und Knie wirken noch steif. Die T-Shirts zeigen wenig Faltenwurf. Beim Gehen und Sitzen auf alle Übergänge achten. |
| Porträt · [Haare und Gesicht](https://simscommunity.info/2021/09/07/the-sims-4-has-sneakily-added-a-new-outfit-with-the-latest-update/) | [Untere Reihe](docs/welten/figurenvergleich.jpg) | Modellierte Wangen, Nasen, Augenlider und gebogene Haarpartien lösen die früheren einfachen Formen in Traumleben ab. Die Gesichtsausdrücke ähneln sich noch. Mehr Variation in der Mimik und feinere Übergänge an Haaransatz und Hals sind nötig. Die Vorlagen bleiben fiktiv. |

### Nachprüfung am Kühlschrank

In der ersten Nahansicht verdeckte der Kopf der Knetfigur zeitweise den Teller. Der [neue Blick von der Seite](docs/welten/kuehlschrank.jpg) verbessert die Sicht. Der neue Kamerawinkel liegt bei 1,33 Radiant seitlich und 0,8 Radiant über der Horizontalen. Kleine Figuren richten sich nach dem Herausnehmen etwas auf. Bei der erweiterten Prüfung verfehlte die Hand in drei Kombinationen den Zielpunkt am letzten Häppchen um bis zu 4,54 Millimeter. Eine angepasste Griffposition behob die Abweichung.

Für die Startfigur prüfte `snacks.mjs` nach 2,605, 3,42 und 3,844 Spielsekunden, ob ein Strahl zum Mittelpunkt des jeweiligen Häppchens zuerst dessen eigene Geometrie trifft. Das gelang im Knetmodus für 2, 1 und 2 der drei Häppchen, in Traumleben für 3, 1 und 3. Hände und Kopf können beim Ablegen einzelne Häppchen weiterhin kurz verdecken. Der Test belegt die Sicht an den drei Zeitpunkten. Die Häppchen sind vorbereitet, das Schneiden von Zutaten ist noch offen.

### Vor dem WebKit-Durchlauf

Beim Versuch mit `python3 tests/worlds.py` beendete sich der Chromium-Starter mit Code 127. Das Programm `/usr/lib/chromium/chromium` fehlt. Der getrennte Browser erreichte den lokalen Testserver ebenfalls nicht. **Keine neuen Browseraufnahmen und keine Hörprobe.** Die Erweiterungen des Playwright-Skripts sind syntaktisch geprüft. Beim nächsten Browserlauf mit `SHOTS` sind 28 Vergleichsbilder vorgesehen. Für jede Kombination aus Wohnwelt und Fenstergröße sind dies Übersicht, Wohnzimmer, gemeinsames Kochen, zwei Ganzkörperansichten und zwei Porträts. Zusätzlich den Kühlschrank sowie echte Wiedergabe, Pause und Liedwechsel in der Nahansicht kontrollieren. Die Abnahme des Grafikziels, Leistungsmessungen, Touch, Controller, Smart-TV und zwei echte Geräte für den Bauraum stehen aus.

## WebGL im Browser

**1. Januar 2027** · [Geprüfter Spielcode](https://github.com/Nilsundso/Daria/commit/738ab91c3296603ae45d0b93e1ccd45d4bdb1495) · [Browserbilder und Menükarten](https://github.com/Nilsundso/Daria/commit/3a8f09d9c398eef6ba11ca8e067d81040ff1bd7e)

**79 Logiktests, 30 weitere Node-Aufrufe und ein Python-Test der lokalen Vorschau bestanden.** Die Befehle oben enthalten jetzt die Lese- und Tanzläufe für beide Wohnungen. Im separaten Szenentest enthielt der Knetmodus 235 Meshes mit 271.432 Dreiecken, Traumleben 300 mit 431.028 und die Blockwelt 109 mit 23.362. Gezählt wird die jeweilige Prüfszene einschließlich unsichtbarer Geometrien. Die Werte hängen vom geladenen Zustand ab.

**Browseraufbau.** WebKitGTK 2.54.3 auf virtuellem X-Bildschirm mit Mesa-Softwaregrafik, WebGL 2 und Projektdateien auf der Loopback-Adresse. Getrennte Profile für die Bildpaare. Für die Funktionsprüfungen blieb das Profil beim Wechsel der Welten erhalten. JavaScript im geladenen Spiel steuerte Schaltflächen, Ereignisse und Spielzeit. Die Aufnahmen zeigen das gezeichnete Browserfenster oder den sichtbaren Ausschnitt des Editors. Die nachfolgenden Prüfungen wurden mit einem lokalen WebKit-Testaufbau ausgeführt.

| Bereich | Ergebnis in WebKit |
| --- | --- |
| [Weltenwahl](docs/welten/browser/390-traum-auswahl.jpg) und [Editor](docs/welten/browser/390-traum-editor.jpg) | Alle drei neuen Karten mit je 620 × 400 Pixeln dekodiert. Testweise den Namen im Editor geändert und nach einem Wechsel geprüft. Aus einer pausierten Lesepose über die Insel zurückgekehrt, aus einem pausierten Tanz über die klassische Wohnung. Die Zeiten der Aufträge waren jeweils identisch. Nach Fortsetzung zählte der Tanz genau einmal. |
| Klassische Wohnung | 21 Zielpunkte in sieben Zimmern, Kalenderpfade über vier Jahre, Tagesfoto, drei Galeriebilder mit Vergrößerung, vier Plattformfilter, 25 Brettspiele, Minispiele, beide Tiergruppen mit je zehn Tieren, Quiz, Rezept- und Datefilter. Die Navigation passte in fünf Fenster von 320 × 480 bis 870 × 600. Tour bis zum Ende, Türen, Kameratasten, Mausrad, Nacht und Schnee geprüft. |
| Hüllen | In jeder Welt 58 Entnahmen und Rückgaben mit geladenen Vorder- und Rückseiten. Die Bildbreite der beiden Texturen, Rückgabe ins Regal, Suche, Drehen, Zoom und unterbrochene Übergänge wurden kontrolliert. Insgesamt 174 Entnahmen und 348 geladene Seiten. Die optische Lesbarkeit jeder einzelnen Hülle auf dem Fernseher bleibt offen. |
| [Musik](docs/welten/browser/880-musik-spielt.jpg) | Die Wiedergabezeit aller sechs MP3s lief jeweils über 0,25 Sekunden. Pause, Fortsetzen und Titelsprung von 6 auf 1 funktionierten. OpenAL mit virtueller Ausgabe. Lautstärke, Mischung und Qualität wurden nicht abgehört. |
| Küche und gemeinsamer Abend | Die Kühlschranktür öffnete sich bei den Gurkentalern in beiden Wohnungen. In Traumleben wurden Händchenhalten, Suppe, Pancakes, Ofengericht, Anrichten, Transport, Essen und Filmabend einschließlich Großbild fortgesetzt. Nach dem Film waren acht gemeinsame Momente verbucht. |
| Einrichtung und Insel | Hocker platziert, zurückgenommen und wiederhergestellt. Die eigene Einrichtung blieb beim Wechsel getrennt. Spielekiste über die Suche gewählt und gesetzt, das Regal mit 58 Titeln von dort geöffnet und die Kiste wieder abgebaut. Schiefer und Schnellplatz 4 über einen erneuten Weltenwechsel geprüft. |

**Grenzen.** Alle sechs [Playwright-Skripte](#playwright-mit-chromium) wurden gestartet. Der Chromium-Starter brach jeweils vor dem ersten Seitenaufruf mit Code 127 ab. Die Datei `/usr/lib/chromium/chromium` fehlt. Die WebKit-Prüfungen decken die genannten Aktionen ab. Ein vollständiger Playwright-Durchlauf, echte Touch- und Controller-Eingaben, Lautsprechertest, Smart-TV, Speicher- und Bildratenmessung auf Zielhardware und zwei physische Geräte stehen aus. Die normale Bildrate wurde beim Ansteuern bestimmter Animationsphasen durch gezielte Schritte der Spieluhr umgangen.

### Browserbilder und Referenzen

Die Links **breit** und **schmal** beziehen sich auf Fenster mit 1250 × 800 und 390 × 844 Pixeln. Für Porträts und Ganzkörperansichten wurde jeweils die Zeichenfläche des Editors aufgenommen. Die sieben Vergleichspaare pro Größe zeigen die beiden Standardfiguren mit der Grafikstufe Mittel, bei sommerlichem Tageslicht und ohne Menüs. Die Küche zeigt jeweils 2,2 Spielsekunden nach Beginn des Kochens. Alle externen Links sind reine Bildreferenzen.

| Motiv und Referenz | Traumleben | Knetmodus | Bildbefund und nächste Korrektur |
| --- | --- | --- | --- |
| Übersicht · [V2](docs/wohnung/day.jpg) und [Raumaufteilung](https://www.independent.co.uk/games/the-sims-video-20th-anniversary-ea-video-game-pc-a9315516.html) | [breit](docs/welten/browser/1250-traum-uebersicht.jpg) · [schmal](docs/welten/browser/390-traum-uebersicht.jpg) | [breit](docs/welten/browser/1250-zuhause-uebersicht.jpg) · [schmal](docs/welten/browser/390-zuhause-uebersicht.jpg) | In der [Klassikansicht ohne Figuren](docs/welten/browser/1250-zuhause-uebersicht-v2.jpg) stimmen Lage und Zuschnitt von Wohnung, Terrasse und Garten mit V2 überein. Aus großer Höhe ähneln sich beide Wohnungen stärker als in den Zimmern. Bad und Schlafbereich brauchen eigene Materialien und Möbel. |
| Wohnzimmer · [V2](docs/wohnung/living.jpg) und [Leseecke](https://www.simtimes.de/sims4/sets/leseecke-set/) | [breit](docs/welten/browser/1250-traum-wohnzimmer.jpg) · [schmal](docs/welten/browser/390-traum-wohnzimmer.jpg) | [breit](docs/welten/browser/1250-zuhause-wohnzimmer.jpg) · [schmal](docs/welten/browser/390-zuhause-wohnzimmer.jpg) | Die [klassische Ausgangsansicht](docs/welten/browser/1250-zuhause-wohnen-v2.jpg) behält Sofa, Tisch und Regal. In Traumleben unterscheiden sich jetzt Rückenpolster, Holz, Sessel und Buch. Tageslicht lässt die Kanten der Sitzkissen noch recht gleichmäßig erscheinen. |
| Kochen · [Gemeinsames Kochen](https://www.techradar.com/news/the-sims-4-will-finally-let-you-cook-as-a-family) | [breit](docs/welten/browser/1250-traum-kueche.jpg) · [schmal](docs/welten/browser/390-traum-kueche.jpg) | [breit](docs/welten/browser/1250-zuhause-kueche.jpg) · [schmal](docs/welten/browser/390-zuhause-kueche.jpg) | Grüne Rahmenfronten und Fliesen in Traumleben, weichere Geräte und größere Köpfe im Knetmodus. Aus der Raumkamera verdeckt der Kühlschrank teilweise die Arbeit an der Salatschüssel. Neue zweite Ansicht und Korrektur des Rührarms siehe unten. |
| Daria · [Ganzkörperansicht](https://levelskip.com/simulation/The-Sims-4-Complete-Guide-to-Create-A-Sim-CAS-Mode) | [breit](docs/welten/browser/1250-traum-ganzkoerper-0.jpg) · [schmal](docs/welten/browser/390-traum-ganzkoerper-0.jpg) | [breit](docs/welten/browser/1250-zuhause-ganzkoerper-0.jpg) · [schmal](docs/welten/browser/390-zuhause-ganzkoerper-0.jpg) | Längerer Rumpf, schmalere Schuhe und kleinere Kopfform in Traumleben. Der Übergang an den Ärmeln ist sehr rund. Stoffspannung an Schultern und Saum stärker ausarbeiten. |
| Nils · [Ganzkörperansicht](https://levelskip.com/simulation/The-Sims-4-Complete-Guide-to-Create-A-Sim-CAS-Mode) | [breit](docs/welten/browser/1250-traum-ganzkoerper-1.jpg) · [schmal](docs/welten/browser/390-traum-ganzkoerper-1.jpg) | [breit](docs/welten/browser/1250-zuhause-ganzkoerper-1.jpg) · [schmal](docs/welten/browser/390-zuhause-ganzkoerper-1.jpg) | Die Proportionen trennen die Stile klar. Innerhalb von Traumleben wirken beide T-Shirts sehr ähnlich. Schnitt und Falten beim Anheben der Arme stärker differenzieren. |
| Daria · [Gesichtsansicht](https://1.bp.blogspot.com/--jtqI4W0NSc/U-OxbjI_WmI/AAAAAAAAAo0/ZF4Q3Bem338/s1600/156-140P4100946.jpg) | [breit](docs/welten/browser/1250-traum-portraet-0.jpg) · [schmal](docs/welten/browser/390-traum-portraet-0.jpg) | [breit](docs/welten/browser/1250-zuhause-portraet-0.jpg) · [schmal](docs/welten/browser/390-zuhause-portraet-0.jpg) | Sommersprossen, geformte Brauen und längere Haarpartien sind sichtbar. In der Nahansicht wirkt der Haaransatz hart. Augenlider und die Verbindung zur Schläfe verfeinern. |
| Nils · [Gesichtsansicht](https://1.bp.blogspot.com/--jtqI4W0NSc/U-OxbjI_WmI/AAAAAAAAAo0/ZF4Q3Bem338/s1600/156-140P4100946.jpg) | [breit](docs/welten/browser/1250-traum-portraet-1.jpg) · [schmal](docs/welten/browser/390-traum-portraet-1.jpg) | [breit](docs/welten/browser/1250-zuhause-portraet-1.jpg) · [schmal](docs/welten/browser/390-zuhause-portraet-1.jpg) | Der Seitenscheitel ist erkennbar. Mund, Wangen und Kiefer wirken bei beiden Figuren ähnlich. Die Mimik braucht mehr Variation. Für Knetfiguren gibt es in V2 keine direkte Figurenvorlage. |
| Beide Kochplätze · [Küchenansicht](https://www.techradar.com/news/the-sims-4-will-finally-let-you-cook-as-a-family) | [breit](docs/welten/browser/1250-traum-kochplaetze.jpg) · [schmal](docs/welten/browser/390-traum-kochplaetze.jpg) | [breit](docs/welten/browser/1250-zuhause-kochplaetze.jpg) · [schmal](docs/welten/browser/390-zuhause-kochplaetze.jpg) | Der höhere, seitliche Blick zeigt Salat und Topf gleichzeitig. Die Figuren stehen über Eck und schauen überwiegend von der Kamera weg. Eine Sicht auf Gesicht und Werkzeuge gleichzeitig bleibt schwierig. |
| Tanz am Fenster · [Wohnzimmer V2](docs/wohnung/living.jpg) | [breit](docs/welten/browser/1250-traum-tanz.jpg) · [schmal](docs/welten/browser/390-traum-tanz.jpg) | [breit](docs/welten/browser/1250-zuhause-tanz.jpg) · [schmal](docs/welten/browser/390-zuhause-tanz.jpg) | Beim ersten Blick vom Garten lagen Pflanzen und Lichterkette vor dem Paar. Von der Sofaseite aus sind Hände und Schritte sichtbar. Bei umgestellten Möbeln weiter auf verdeckte Füße achten. |
| Kühlschrank · [frühere Modellansicht](docs/welten/kuehlschrank.jpg) | [breit](docs/welten/browser/1250-traum-snack.jpg) · [schmal](docs/welten/browser/390-traum-snack.jpg) | [breit](docs/welten/browser/1250-zuhause-snack.jpg) · [schmal](docs/welten/browser/390-zuhause-snack.jpg) | Die Tür ist geöffnet, der Teller liegt neben der Figur. Hand und Griff können sich teilweise verdecken. Weitere Blickwinkel für besonders große und kleine Figuren prüfen. |

**Blockabenteuer.** Auf der [Insel ohne Menüs](docs/welten/browser/1250-block-insel.jpg) und in der [Spielansicht](docs/welten/browser/1250-block-start.jpg) sind Holz, Strand und Wasser getrennt lesbar. Die [Küstenreferenz](https://www.sportskeeda.com/minecraft/10-best-minecraft-beach-house-designs) zeigt mehr Abstufungen in Vegetation, Fassaden und Ufer. Im ersten Bild nach dem Start sind die äußeren Geländeteile noch unvollständig. Die gezeigten Aufnahmen entstanden nach 40 weiteren Bildern. Die sichtbaren Randstücke beim Start priorisieren und auf schwacher Hardware messen.

### Korrekturen und erneute Prüfung

| Aufgabe | Vorher | Nachher |
| --- | --- | --- |
| Lesen | [Früherer Sessel](docs/welten/browser/sessel-vorher.jpg) mit direktem Musikzugang. Beim ersten Sitzversuch störten ein Blatt im Blickfeld, offene Knie und der Abstand zum Buch. | [Sessel nach dem Umbau](docs/welten/browser/sessel-nachher.jpg) mit [Leselampe](docs/welten/browser/1250-sessel-leer.jpg), Armlehnen, Nähten, aufeinander abgestimmten Handgriffen und angepasster Kamerarichtung. [Tag](docs/welten/browser/1250-lesen.jpg) und [Nacht](docs/welten/browser/1250-lesen-nacht.jpg) sowie [schmal bei Tag](docs/welten/browser/390-lesen.jpg) und [Nacht](docs/welten/browser/390-lesen-nacht.jpg). |
| Tisch | [Einfarbige Buchstapel](docs/welten/browser/tisch-vorher.jpg) auf dunkler Fläche. | [Gleicher Ausschnitt](docs/welten/browser/tisch-nachher.jpg) mit Maserung, Lesezeichen und aufgeschlagener Doppelseite. Die Nahansicht folgt dem Tisch [breit](docs/welten/browser/1250-couchtisch.jpg) und [schmal](docs/welten/browser/390-couchtisch.jpg). |
| Rühren | [Der Ellbogen trat durch das T-Shirt](docs/welten/browser/kueche-vorher.jpg), obwohl Hand und Löffel korrekt verbunden waren. | [Gleiche Küche nach Korrektur](docs/welten/browser/1250-traum-kueche.jpg) und [neue Kameraposition](docs/welten/browser/1250-traum-kochplaetze.jpg). Bei 2.800 geprüften Stellungen lag der Ellenbogen des Rührarms mehr als 0,21 Einheiten seitlich der Körpermitte im lokalen Koordinatensystem des Rumpfs. Kollisionen des gesamten Stoffs sind damit noch nicht ausgeschlossen. |

- **Leseplatz.** Beide Figuren reservieren denselben Zugang nacheinander. In vier simulierten Fenstergrößen wurden sechs Ziele und der Tisch in allen vier Drehungen geprüft. Zwei neue Prozesse reproduzierten die pausierte Lesepose. Unzulässige gleichzeitige Belegungen und Sesselaufträge im Knetmodus werden verworfen.
- **Tanz.** Für beide Wohnstile und drei Kombinationen von Körpermaßen wurden 6.744 Fußpositionen und 2.052 Handkontakte während der vollen Griffphase gemessen. Weitere Tests prüfen freie und verstellte Tanzflächen, den Standfuß sowie Abbruch vor und nach der Mitte. Je Wohnung gelangen drei Neustarts während Drehung, Schritt und Abbruch.
- **Speichern und Audio.** Beim Einstieg über die Uhr fehlte die Snacksorte. Ein Regressionstest reproduzierte den ungültigen Auftrag. Beide Zugänge wählen jetzt zuerst die Sorte. Der einfache Python-Dateiserver lieferte bei einem MP3-Teilabruf die ganze Datei, worauf WebKit die Wiedergabe abbrach. Die lokale Vorschau nutzt den Dateihandler des Bauraums. Für alle sechs Dateien wurden HTTP 206, der angeforderte Bereich und die tatsächlichen Bytes kontrolliert. Raum und Anmeldung werden in der Vorschau nicht gestartet.

## Wohnung als Oberfläche

**2. Januar 2027** · [Code der Bedienung](https://github.com/Nilsundso/Daria/commit/e7feb0659fab73ded25fedfd94033b6574222ce5) · [Aufnahmen aus WebKit](docs/welten/bedienung) · [Anleitung](docs/welten/SPIELEN.md#direkt-in-der-wohnung)

83 Logiktests, 37 weitere Node-Aufrufe und die beiden Python-Tests für die lokale Vorschau und den privaten Zugang bestanden. Die Szenen im simulierten DOM umfassten in dieser Konfiguration 240 Meshes und 292.348 Dreiecke im Knetmodus, 311 und 473.700 in Traumleben sowie 109 und 23.362 auf der Insel. Das sind Geometriezahlen. Die Bildrate auf dem Handy bleibt zu messen.

### Bildvergleich und Bedienung

| Stil | Vorbild und vorheriger Stand | Beobachtung im Browser |
| --- | --- | --- |
| Traumleben | [Aktionsmenü aus Die Sims 4](https://simscommunity.info/2023/03/03/first-look-at-the-new-social-pie-menu-coming-to-base-game/) und [bisheriges Wohnzimmer](docs/welten/browser/1250-traum-wohnzimmer.jpg) | Helle Einzeltasten bilden einen Ring um den [Plattenspieler](docs/welten/bedienung/1250-traum-personal.jpg). Die Auswahl ist grün markiert. Unten links liegen die Porträts. Auf dem [Handy](docs/welten/bedienung/390-traum-sofa.jpg) bleibt der Blick aufs Sofa frei, weil die Aktionsflächen in zwei Spalten nach unten rücken. |
| Blockabenteuer | [Minecraft mit Werkzeugleiste](https://digitane.jp/online/topics/minecraft/27177/) und [frühere Inselansicht](docs/welten/block.jpg) | Die [acht Plätze](docs/welten/bedienung/1250-block-play.jpg) haben quadratische, kantig schattierte Rahmen. Der aktive Block ist doppelt hervorgehoben. Die [Objektauswahl](docs/welten/bedienung/1250-block-personal.jpg) funktioniert aus der Übersicht. Materialvielfalt und Vegetation bleiben ausbaufähig. |
| Unser Zuhause | [V2](docs/wohnung/living.jpg) und [vorheriges Knetsofa](docs/welten/browser/1250-zuhause-wohnzimmer.jpg) | Die [Raumansicht](docs/welten/bedienung/1250-zuhause-living.jpg) behält die Aufteilung. In der [Nahaufnahme](docs/welten/bedienung/1250-zuhause-couch.jpg) sind die eingedrückten Polster, Kanten, Deckenfalten und Tiergesichter sichtbar. In der ersten Ansicht verdeckten Möbel das Sofa. Der geänderte Blickwinkel hält beide Kissen auch [im Hochformat](docs/welten/bedienung/390-zuhause-couch.jpg) erreichbar. |

WebKitGTK mit WebGL 2 und Softwaregrafik lief unter anderem bei 320 × 568, 390 × 844, 844 × 390 und 1250 × 800. Zum Test des Plattenspielers wurden 3D-Koordinaten auf die Leinwand projiziert und Zeigerereignisse ausgelöst. Die Liedauswahl mit sechs Liedern und Spotify ließ sich in allen drei Stilen öffnen. In den Wohnwelten folgten Filmideen und zwölf Kochideen. Für sieben Objektmenüs wurden zusätzlich die linke obere und rechte untere Ecke vorgegeben. Die Mittelpunkte der Tasten lagen im Fenster und waren anklickbar. Die ausgewählten Aufnahmen enthalten keine privaten Albumfotos.

### Automatische Prüfungen

- `personal.mjs` läuft in allen drei Welten. Geprüft sind unter anderem die unveränderte Kamera nach Liedwahl und Filmidee, das Album, die Pause und die zusätzlichen Inselaktionen. In den Wohnungen bleiben Kochideen, Jahrestag, Quiz und Regal mit 58 Hüllen bei unsichtbaren Figuren und mit acht bereits vergebenen Aktionsplätzen erreichbar. Die Warteschlange bleibt gleich. Die Kissen wurden über Kamerastrahlen ausgewählt.
- Beim ersten Lauf öffneten nur vier von sieben Funktionsblöcken ihre Inhalte direkt. Die übrigen blieben im zusätzlichen Menü hängen. Der Modus „Benutzen“ öffnet jetzt alle sieben direkt. `objects.mjs` und die zwei Bauraumtests bestanden erneut.
- Der Testaufbau führt angeforderte Animationsbilder in Reihenfolge aus und kann sie abbrechen. Die Reise mit zwölf Starts einschließlich Editor, Weltwechsel und Wiederaufnahme lief durch. Beide Wohnstile bestanden die Bettprüfung mit vier unterbrochenen und wieder geladenen Ständen je Welt. `quilt.mjs` prüfte 212 Positionen unter den Decken. Die Porträt-, Lese-, Tanz-, Küchen-, Musik- und Regaltests liefen erneut.

## App und Anmeldung

[Geprüfter Code](https://github.com/Nilsundso/Daria/commit/282ec136679d2a5185030048fdc4cc6aeaeef8e2) · [Einrichtung](PRIVAT.md) · [Anmeldung](docs/welten/bedienung/390-anmeldung.jpg) · [Update](docs/welten/bedienung/390-update.jpg)

- `tests/privat.py` lief auf der Loopback-Adresse über HTTP und HTTPS mit einem dafür erzeugten und vom Client geprüften Testzertifikat. Geprüft wurden öffentliche Symbole und Manifest, Anmeldung auf allen sechs HTML-Seiten, gesperrte Direktlinks zu Medien und Skripten, Zugriff mit Sitzung, MP3-Teilabrufe, zwei unabhängige Sitzungen, Ablauf, Abmeldung, Begrenzung der Anmeldeversuche und Ablehnung von fremdem Host und fremder Herkunft. Ohne gültige Sitzung erhielten direkte Medienanfragen HTTP 401. Mit gültiger Sitzung lieferte der Teilabruf 31 Bytes mit HTTP 206. Ungeschütztes HTTP auf einer Heimnetzadresse wurde beim Start abgelehnt.
- `tests/simulation/app.mjs` prüft die aktuelle und eine abweichende Versionskennung, Verlust der Verbindung, die Anmeldeseite anstelle eines Updates, eine unbekannte Antwort und den Abbruch vor dem Neuladen. Während des Einrichtens, nach einem abgelehnten Verlassen und bei einem echten Konflikt im simulierten Speicher bleibt die Seite offen. Nur der letzte erfolgreiche Durchlauf ruft nach dem Speichern das Neuladen auf.
- Im separaten WebKit-Durchlauf auf dem lokalen Rechner mit 390 × 844 Pixeln wurde der Versionswechsel auf dem Testserver simuliert. Nach **Speichern & aktualisieren** blieb die gewählte Abendbeleuchtung erhalten. Abmeldung und ein im Test vorgezogener Ablauf der Sitzung führten zurück zur Anmeldung. Die Browserprüfung lief über lokales HTTP. HTTPS war Gegenstand des separaten Python-Tests.

### Noch zu prüfen

Auf einem echten Android-Gerät und einem iPhone jeweils per vertrauenswürdigem HTTPS anmelden, installieren, über das Symbol erneut öffnen, den App-Wechsel sowie Hoch- und Querformat testen. Die lokale Datenhaltung im Browser und im App-Fenster vergleichen. Bei einem zweiten Update die App nach Konflikt und veränderter Passphrase wieder öffnen. Eine echte private Adresse ist noch nicht eingerichtet. Die öffentliche Website und das öffentliche GitHub-Projekt sind weiterhin eigenständig erreichbar. Die bisherigen Einschränkungen bei Chromium, physischem Controller, Smart-TV und Messungen auf den Zielgeräten gelten weiter.

## Knetküche und Kochbuch

**2. Januar 2027** · [Code 563bd21b](https://github.com/Nilsundso/Daria/commit/563bd21b8904a120edf8aba962eb07838a287b89) · [Anleitung mit Bildern](docs/welten/SPIELEN.md#in-der-knetküche)

Alle 83 Logiktests, 38 zusätzliche Node-Aufrufe und die zwei Python-Prüfungen für Vorschau und Anmeldung bestanden. Die neue Szene enthält beim Test 243 Meshes und 337.470 Dreiecke im Knetmodus, zuvor 240 und 292.348. In Traumleben und auf der Insel blieben die Zahlen gleich. Die Bildrate auf dem Handy ist noch offen.

| Ansicht | Vor dem Umbau | Nach dem Umbau |
| --- | --- | --- |
| [Küche in V2](docs/wohnung/kitchen.jpg) | [Übersicht](docs/welten/knetkueche/vorher.jpg) mit einfarbigen Arbeitsflächen und wenig Geschirr | [Gleicher Grundriss](docs/welten/knetkueche/kueche.jpg) mit Holzmaserung, weichen Griffen, Blütenfliesen, Kräutern und Schalen mit unregelmäßigen Rändern |
| Herd | [Der Hängeschrank verdeckte zwei Kochfelder teilweise.](docs/welten/knetkueche/herd-vorher.jpg) | [Der Suppentopf ist frei sichtbar.](docs/welten/knetkueche/herd.jpg) Rechts steht das [Kochbuch](docs/welten/knetkueche/kochbuch.jpg). Bei der Zubereitung weicht der Topf den beweglichen Utensilien. |
| Kühlschrank | [Der Blick fiel fast nur auf die Seite.](docs/welten/knetkueche/kuehlschrank-vorher.jpg) | [Die Tür ist von vorn zu sehen.](docs/welten/knetkueche/kuehlschrank.jpg) Bei eingeblendeten Figuren bleibt für ihre Handbewegungen der bisherige Kamerawinkel verfügbar. |

### Eingabe und Rückweg

- WebKitGTK mit WebGL 2 und Softwaregrafik lief in 320 × 568, 390 × 844, 844 × 390 und 1250 × 800. Aus den 3D-Positionen berechnete Berührungspunkte mussten auf der Leinwand liegen und den richtigen Gegenstand treffen. Simulierte Zeigerereignisse öffneten [Herd](docs/welten/knetkueche/auswahl.jpg), Kühlschrank und Kochbuch ohne Figuren. In jedem Fall waren zwölf Bilder und Titel verfügbar. Über „Süßes“ ging es zu den [Bananen-Pancakes](docs/welten/knetkueche/rezept.jpg). Die Rückkehr behielt Filter, gewählte Karte und Kamera. Die beiden Geräte wurden in Traumleben mit Figuren bei 390 × 844 ebenfalls geprüft.
- Im [Querformat](docs/welten/knetkueche/querformat.jpg) meldete WebKit beim Loslassen ungefähr (336,43 / 187,85) auf der Tür, beim Klick hingegen (336 / 187) auf dem Kalenderblatt. Die Auswahl übernimmt jetzt den Punkt vom Loslassen. Der Wiederholungstest für Tür, Jahrestag, Herz und beide [Tiermagnete](docs/welten/knetkueche/magnet.jpg) bestand in allen vier Größen. Die Tierseiten und die Quizfrage ließen sich öffnen.
- Bei 320, 390 und 1250 Pixeln Breite startete der Tastaturtest mit Fokus auf „Menü“. Tab und Eingabe öffneten „Kochideen“, „Süßes“ und „Bananen-Pancakes“. Umschalt-Tab und Eingabe führten über „Zur Auswahl“ und „Zurück zum Menü“ zur Taste „Kochideen“. Esc schloss das Menü und setzte den Fokus zurück auf „Menü“.
- `tests/simulation/clay-kitchen.mjs` prüft die Treffer einschließlich gerundeter Klicks, die Date-Ideen, die Zuordnung aller zwölf Vorschaubilder und den Topf beim Kochen und Backen samt Abbruch. Die vollständigen Rezeptfolgen und Griffprüfungen liefen für beide Wohnwelten durch.
- Der lokale private Dienst lieferte das Rezeptbild ohne Sitzung mit HTTP 401 und mit gültiger Anmeldung mit HTTP 200 über HTTP und HTTPS. In WebKit blieb beim simulierten Wechsel von `3.0.0-20270102.2` auf eine Testversion die Abendbeleuchtung erhalten. Abmeldung und vorgezogener Sitzungsablauf führten zur Anmeldung. Die Prüfungen ersetzen keine Installation auf Android und iPhone. Die öffentliche Website bleibt unabhängig davon erreichbar.

### Rezeptbilder erneuern

Bei Änderungen an Modellen oder Reihenfolge die lokale Vorschau mit `python3 tools/vorschau.py` öffnen. Den Ausdruck aus [tools/rezeptbilder.js](tools/rezeptbilder.js) in der Entwicklerkonsole dieser Vorschau ausführen. Er rendert aus den vorhandenen 3D-Modellen ein transparentes Raster von vier mal drei Tellern. Die heruntergeladene [gerichte.png](docs/welten/gerichte.png) unter `docs/welten/` sichern. Die Schlüssel in `tests/simulation/clay-kitchen.mjs` und das Raster in `wohnung/ideas.js` sowie `wohnung/navigation.css` bei Bedarf anpassen. Übersicht und Detailansicht anschließend auch mit gesetztem Filter vergleichen.

## Schlafzimmer in Traumleben

**2. Januar 2027** · [Code d0072219](https://github.com/Nilsundso/Daria/commit/d00722198d6ac68fc278fdb28c7304661e162038) · [Bedienung](docs/welten/SPIELEN.md#schlafzimmer-in-traumleben)

### Bilder und Gestaltung

Als visuelle Orientierung dienten die [Wohnraumreferenz im Master-Prompt](https://www.simtimes.de/sims4/sets/leseecke-set/) und das [Schlafzimmer aus dem Modern Luxe Kit von EA](https://www.ea.com/en-ca/games/the-sims/the-sims-4-modern-luxe-kit). Beim Vergleich ging es um die Höhe des gepolsterten Kopfteils, Stoffkanten und Lichtinseln neben dem Bett. Das neue Modell verwendet eigene Geometrien und Muster. Die Bilderrahmen zeigen in allen hier gespeicherten Aufnahmen die eingebauten Landschaftsmotive. Der lokale Testserver ließ die drei persönlichen Fotos für diese Aufnahmen aus.

| Ansicht | Früher | Aktueller Stand |
| --- | --- | --- |
| [Raum bei Tag](docs/welten/schlafzimmer/vorher.jpg) | Die Tagesdecke bestand aus einzelnen Quadern. Buch und Brief hatten fast dasselbe Herzmotiv. | [Tagesansicht](docs/welten/schlafzimmer/jetzt.jpg) mit gestepptem Kopfteil, durchgehendem Stoff, gefalteter Kante und Fransen. Das Album trägt die Aufschrift „Fotos“, der Brief das Datum. |
| [Nahaufnahme bei 390 Pixeln Breite](docs/welten/schlafzimmer/vorher-mobil.jpg) | Eine Lampe war angeschnitten, die Schreibtischecke lag vor dem Fußende. Ohne Figuren fehlte die Nahaufnahme. | [Abend](docs/welten/schlafzimmer/bett-mobil.jpg) und [Nacht](docs/welten/schlafzimmer/nacht.jpg) mit zwei Lampen. Die Nahaufnahme übersteht das Öffnen des Albums. Beim Rückweg zur Raumansicht erscheint der Schreibtisch wieder. |
| [Nahaufnahme ohne Figuren](docs/welten/schlafzimmer/abend.jpg) | Die Beleuchtung überstrahlte die Umgebung der Schirme. | Die vorhandenen beiden Lichtquellen arbeiten mit niedrigerer Tageshelligkeit. Am Abend hebt sich der Faltenwurf der Schirme vom Licht auf der Wand ab. Beide Lichtfarben und Helligkeiten sind weiter einstellbar. |

### Treffer, Animation und Bedienung

- Alle 83 Logiktests, 39 zusätzlichen Node-Aufrufe und beide Python-Prüfungen bestanden. In der simulierten Szene enthielt Traumleben 318 Meshes mit 505.636 Dreiecken, vorher 311 mit 473.700. Die Werte für Knetmodus und Insel blieben gleich. Der separate Prüfaufruf für das Schlafzimmer wurde nach der letzten Kamerakorrektur wiederholt.
- `tests/simulation/bedroom.mjs` prüft 216 Treffer in vier Fenstergrößen mit und ohne Figuren. Für vier Drehungen wurde das Bett direkt im 3D-Modell versetzt. Der Test trennt Kamerageometrie und zulässige Stellplätze. `bed.mjs` nutzt separat das echte Einrichtungsmenü, prüft Lesen, Kuscheln, Abbruch, Schlafen und vier Neustarts im pausierten Zustand. `quilt.mjs` prüft 212 Punkte an den Schuhspitzen. Im [WebKit-Bild der Schlafposition](docs/welten/schlafzimmer/schlafen.jpg) bleiben die getrennten Decken und der Platz für beide Erinnerungsstücke sichtbar.
- WebKitGTK mit WebGL 2 und Softwaregrafik lief bei [320 × 568](docs/welten/schlafzimmer/kompakt.jpg), [390 × 844](docs/welten/schlafzimmer/ohne-figuren.jpg), [844 × 390](docs/welten/schlafzimmer/querformat.jpg) und [1100 × 740](docs/welten/schlafzimmer/auswahl.jpg). Simulierte Berührungen erfolgten in allen vier Größen, zusätzliche Mausereignisse am großen Bildschirm. Getestet wurden Bett, Album, Jahrestag, die kleinen Bücher, beide Lampenschalter und die Rückkehr zur vorherigen Ansicht. Auf kleinen Bildschirmen verschwindet die untere Leiste, solange die Objektauswahl davorliegt.
- Die Tastaturprüfung startete bei 390 und 1100 Pixeln Breite mit Fokus auf „18. August“. Tab, Eingabe und Esc öffneten und schlossen Jahrestag, Fotoalbum und Date-Ideen. Der Fokus kehrte jeweils zur Ausgangstaste zurück. Die größte Abweichung der gemessenen Kamerawerte lag unter 0,000001.
- Die Web-App erkannte lokal eine simulierte Folgeversion zu `3.0.0-20270102.3`. Speichern, Neuladen, Abendlicht, Abmeldung und Ablauf der Sitzung bestanden erneut. Die Prüfungen liefen ohne Installation auf einem echten Mobilgerät. Der aktualisierte Playwright-Test `tests/navigation.py` wurde auf Syntax geprüft. Die Chromium-Datei fehlte weiterhin.

## Blockwohnung und Küste

Am 2. Januar 2027 wurden [Ausgangsstand 92df6f18](https://github.com/Nilsundso/Daria/commit/92df6f188519d2154344e8bc810f3b797dc9f7d6) und [f494a585](https://github.com/Nilsundso/Daria/commit/f494a5859ac245c1e354f4f606bfde702e25aaf9) verglichen. Die Bildpaare stammen aus WebKitGTK mit WebGL 2 und Softwaregrafik bei 1152 × 768 Pixeln. Für alle vier Paare waren Winter, Sonne und derselbe Blickwinkel eingestellt. Die Figuren und Tiere bewegen sich frei.

### Vergleich mit den Bildvorlagen

Die [Minecraft-Küstenhäuser](https://www.sportskeeda.com/minecraft/10-best-minecraft-beach-house-designs) dienten als Vorbild für die Farbabstufungen am Strand, Holz und Bepflanzung. Die [Aufnahmen der Werkzeugleiste](https://www.lemon8-app.com/reflectpulse/7217847313774920198?region=us) zeigen die Markierung der aktiven Auswahl und die Materialvorschau. Die eigenen Motive sind im 16 × 16-Raster gezeichnet. Unsere acht gespeicherten Plätze und die offene Wohnung aus der Vogelperspektive bleiben erhalten. Die Referenzbilder sind keine Bestandteile der App.

| Szene | Vorher | Jetzt | Sichtbarer Unterschied |
| --- | --- | --- | --- |
| Wohnen bei Tag | [Ausgangsbild](docs/welten/kueste/wohnen-alt.jpg) | [Wohnung](docs/welten/kueste/wohnen.jpg) | Das Buch auf dem Bett zeigt ein zusammenhängendes Foto über zwei Blöcke. Die unteren Regalreihen sind gefüllt. Dielen und Teppich trennen Wohnbereich und Terrasse. |
| Wohnen am Abend | [Ausgangsbild](docs/welten/kueste/wohnen-abend-alt.jpg) | [Abendlicht](docs/welten/kueste/wohnen-abend.jpg) | Kontaktflächen unter Möbeln sind dunkler. Die Laternen und der warme Farbton bleiben erhalten. Die Leiste lässt die Oberkante des Regals frei. |
| Ufer bei Tag | [Ausgangsbild](docs/welten/kueste/strand-alt.jpg) | [Winter](docs/welten/kueste/strand.jpg) und [Sommer](docs/welten/kueste/sommer.jpg) | Von der hellen Wasserkante über Türkis bis Blau unterscheidet sich die Tiefe. Schilf, Kiesel und Blüten unterbrechen die großen Flächen. Baumkronen wechseln mit der Jahreszeit. |
| Ufer am Abend | [Ausgangsbild](docs/welten/kueste/strand-abend-alt.jpg) | [Ufer](docs/welten/kueste/strand-abend.jpg) | Der Rand des Teichs bleibt gegenüber der Wiese erkennbar. Helle Schneekappen heben sich vom dunklen Laub ab. Die Küste bleibt stufig und bebaubar. |

Beim ersten Versuch wiederholte WebKit die zuletzt gezeichnete Kachel auf allen Flächen. Seit der Korrektur werden die Pixel jeder Kachel beim Erstellen des Texturatlas direkt kopiert. Ein Rand um jedes Motiv reduziert das Überlaufen benachbarter Farben beim Herauszoomen. Zehn Stichproben waren in Node und WebKit jeweils verschieden. Die [Vorschau der Welt](docs/welten/block.jpg) wurde mit der Sommeransicht ohne Bedienelemente erneuert.

### Wege aus der Übersicht

1. Ein separater Teststand enthielt [sieben gesetzte Funktionsblöcke](docs/welten/kueste/umbau.jpg), zwei weitere Bauänderungen, acht selbst belegte Plätze und eine angehaltene Uhr. Nach dem erneuten Laden führten Sofa, Album und Regal zum gewünschten Inhalt. Die Auswahl an der Sofakante traf anfangs vereinzelt den Boden. Die Zuordnung verwendet nun die Mitte des getroffenen Dreiecks. Das [Sofamenü](docs/welten/kueste/sofa.jpg) bleibt am tatsächlichen Berührungspunkt verankert.
2. Fotokalender, Fotoalbum, Plattenspieler, Filmabend, Spieleregal, Jahrestag und Date-Ideen wurden einzeln über die Blöcke und zusätzlich über **Für uns** geöffnet. Dort wurden auch die zwölf Kochideen getestet. Geprüft wurden die jeweilige Ansicht, 58 Einträge im Regal, die Kamerawerte nach der Rückkehr und der gespeicherte Bauzustand. Die privaten Albumfotos waren bei der Browserprüfung gesperrt. Geprüft wurden die drei Albumplätze. Die Bilder im Bericht zeigen keine persönlichen Fotos.
3. Die Mausereignisse liefen bei 1152 × 768, simulierte Berührungen bei 390 × 844, 320 × 568 und 844 × 390. Die Kameraansichten [Sofa & Regal](docs/welten/kueste/regal.jpg) und **Am Wasser** führten zur Filmauswahl, zu den Hüllen und zur Taste **Angeln**. Das [Sofamenü auf dem Handy](docs/welten/kueste/sofa-mobil.jpg) blieb erreichbar. Bei 320 Pixeln Breite verdeckte die obere Leiste anfangs das Bett, im Querformat das Regal. Die Positionen wurden korrigiert.
4. Bei [320 × 568](docs/welten/kueste/fuer-uns.jpg) und im [Querformat](docs/welten/kueste/quer.jpg) sind die zehn Tasten ohne Scrollen zu sehen. Die Prüfung kontrollierte an den Tastenmitten, welches Element einen Klick erhalten würde. Alle [acht Schnellplätze](docs/welten/kueste/leiste.jpg) waren nach dem Wechsel zu **Erkunden** sichtbar. Die zusätzlichen Richtungsfelder wurden zur Platzprüfung in den drei mobilen Fenstergrößen per CSS eingeblendet.
5. In zwei virtuellen WebKit-Fenstern mit 390 und 1152 Pixeln Breite wurden Tab, Eingabe und Esc über die Tastatur ausgelöst. Nach Album, Filmabend, Jahrestag, Kochideen und Regal kehrte der Fokus zu **Für uns** zurück. Die Kamerawerte blieben innerhalb einer Toleranz von 0,000001.

### Wiederholung und Grenzen

- [island.mjs](tests/simulation/island.mjs) lädt den umgebauten Teststand in einem eigenen Prozess. Es prüft die vier Jahreszeiten, die Freigabe alter Pflanzenobjekte, die Kacheln, Menüs und den Rückweg. [objects.mjs](tests/simulation/objects.mjs) prüft getrennt das Platzieren, Benutzen und Entfernen im Erkundungsmodus. Die zusätzlichen Pflanzen belegen keine Bauzellen und können keine Klicks abfangen.
- Im lokalen privaten Dienst erkannte die Version `3.0.0-20270102.4` eine simulierte Folgeversion. Die Abendansicht der Insel blieb nach **Speichern & aktualisieren** erhalten. Abmeldung und simulierter Sitzungsablauf führten zur Anmeldung. Die Simulation war auf den Testserver beschränkt.
- Die Bildrate und die Treffergenauigkeit mit echten Fingern sind offen. Die kleinsten Objekte bleiben aus der [Gesamtansicht auf dem Handy](docs/welten/kueste/mobil.jpg) schwer zu treffen. Die Direktzugriffe und Nahansichten bieten einen größeren Zugang. Die Tests ersetzen keine Installation auf iOS oder Android. Es gab keine Veröffentlichung und keine Änderung der bisherigen öffentlichen Zugänge.
- Der vollständige Durchlauf am 2. Januar bestand aus 83 bestandenen Logiktests, 40 erfolgreichen zusätzlichen Node-Aufrufen einschließlich der zwölf Programmstarts beim Weltenwechsel und zwei erfolgreichen Python-Prüfungen. Die Prüfung des privaten Servers lief lokal über HTTP und HTTPS. Das Programm für Chromium fehlt in dieser Umgebung weiterhin.
