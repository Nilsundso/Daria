# Unser Zuhause 3.0 · Stand vom 30. Dezember 2026

**Meilenstein 7 läuft.** Die drei Welten sind auf dem separaten [Entwicklungsbranch](https://github.com/Nilsundso/Daria/tree/feature/multiverse-v3) integriert. Die sieben Meilensteine haben jeweils einen nutzbaren Teilstand. Die Abnahme aller 27 Phasen steht aus. [Spielen und Modellansichten](docs/welten/SPIELEN.md) · [Prüfbericht](TEST_REPORT.md) · [Offene Arbeiten je Phase](ROADMAP.md).

- Letzter mit Logik-, Szenen- und Verbindungstests geprüfter Code auf GitHub ist `2e59275854c16f533141d6eede0c98327957adbd`. Für diesen Stand fehlt die Prüfung der Browserdarstellung.
- Ausgangspunkt von main und [vollständige Sicherung](https://github.com/Nilsundso/Daria/tree/backup/vor-multiverse-v3-ea027d1f) ist `ea027d1f7ad4f993618b571f06352516b14b1d00`. Zum Vergleich den Stand separat auschecken. Die ursprüngliche Anleitung ist als [WOHNUNG_V2.md](WOHNUNG_V2.md) erhalten.
- Weiter auf `feature/multiverse-v3` arbeiten. Hauptbranch und veröffentlichte Website unverändert lassen. Keine Veröffentlichung, kein Merge, keine kostenpflichtigen Dienste und keine Weitergabe persönlicher Inhalte an neue Anbieter ohne Freigabe.

## Was bereits funktioniert

1. **Einstieg** über index.html, Welten oder F2. Klassik ist die Vorgabe. Eine Startwelt lässt sich auswählen. Ein Direktlink mit `?welt=zuhause`, `?welt=traum` oder `?welt=block` geht vor. Die bisherigen acht Bereiche, der Fotokalender, das Album, Spiele, Tiere, Musik, die Tour und das Regal bleiben über die gemeinsamen Module erreichbar.
2. **Unser Zuhause** behält die frühere Architektur, Möbel, Garten, Kamera und Navigation. Figuren sind zunächst ausgeblendet. **Traumleben** variiert den Grundriss mit eigener Innenausstattung, Licht, Materialien und Terrasse. Der Editor unterstützt zwei frei erfundene Startfiguren mit Gesicht, Haaren, Körper, Eigenschaften und je fünf Outfits.
3. **Alltag und Einrichtung** bieten wählbare Figuren, abgestimmte Wege, abbrechbare Warteschlangen, gemeinsame Gesten, Bedürfnisse, Zeit, Autonomie, Kameras und einen Katalog mit zwölf Objekten. Wohnsofa, Couchtisch und Doppelbett samt Nachttischen lassen sich umstellen. Die Wege richten sich nach dem neuen Standort. Die Möbelvorschau prüft Durchgänge, beide Figuren und die Zugänge zu den wichtigsten Alltagsobjekten.
4. **Blockabenteuer** bietet begehbare Wohnung, veränderbares Gelände, Kreativvorrat, Flug, Kollision, Tiere, Werkbank, Angeln und ein optionales gemeinsames Bauen. Der lokale Server synchronisiert auf der Insel zwei Figuren, Blöcke, Türen und Licht. Der Raum verwirft den gemeinsamen Bauzustand nach dem letzten Austritt. „Bauwerk übernehmen“ sichert ihn im eigenen Spiel. 35 auswählbare Blöcke, Suchfeld und acht gespeicherte Schnellplätze sind aktiv. Unter den zwölf neuen Gegenständen öffnen sieben direkt persönliche Funktionen.
5. **Speichern** umfasst gemeinsame Figuren, Musikposition, Beziehung und Einstellungen sowie separate Kameras, Grafik, Einrichtung und Inseländerungen. Drei manuelle Plätze, automatische und vorherige Kopie, JSON-Import und -Export. Musik lässt sich nach einem Wechsel von Hand fortsetzen.

## Architektur und Dateipfade

| Aufgabe | Einstieg und Entscheidung |
| --- | --- |
| Welten | `index.html`, `wohnung/main.js`, `wohnung/interface.js`. Die vorhandenen Module verwalten Szene, Eingaben und Kamera auf Modulebene. Beim Wechsel speichert die Anwendung, blendet aus und lädt dieselbe Startseite mit der gewählten Szene neu. Das begrenzt die Zahl aktiver Welten. |
| Medien | Bestehende persönliche Dienste, Fotodatenbank und `wohnung/regal/` gemeinsam verwenden. Die 58 fotografierten Hüllen und ihre Pfade beibehalten. Fotos und Musikdateien gehören nicht in Spielstandexporte. |
| Gemeinsame Funktionen | Unter `wohnung/welten/` liegen `menu.js`, `style.css`, `save.js`, `sound.js`, `pad.js`. Version 1 in localStorage pro Herkunft. Nach einem Speicherkonflikt separat sichern. |
| Wohnung und Figuren | `wohnung/house.js`, `wohnung/decor.js` und in `wohnung/welten/` die Module `dream.js`, `furnish.js`, `plan.js`, `walking.js`, `routine.js`, `perspective.js`, `life.js`, `contacts.js`, `avatar.js` und `editor.js`. Auf dem 20-cm-Raster werden Wegsegmente beider Figuren auf derselben Zeitachse reserviert. Die Warteschlangen steuern den gemeinsamen Start, Abbruch und Abschluss. Arm- und Beingelenke folgen Handzielen und Schrittlänge. |
| Insel | `wohnung/welten/coast.js`, `voxel.js`, `chunks.js`, `farm.js`. Der gemeinsame Katalog in `blocks.js` steuert erlaubte Werte und Rezepte. `pixels.js` zeichnet die Motive des Atlas und des Vorrats. `workshop.js` verwaltet Ofen, Vorratstruhe und Wegehinweise. Startwert 818, halbe Meter je Zelle, je 16 × 16 Spalten pro Geländeteil. Nur Änderungen am Ausgangsgelände sichern. |
| Bauraum | `wohnung/welten/paired.js`, `tools/wohnzimmer.py`. Optionaler lokaler WebSocket-Dienst. GitHub Pages bleibt statisch. Zwei lokale Clients erfolgreich geprüft. Kein gehosteter Internetdienst. |

## Letzter Testdurchlauf

32 Logiktests bestanden. 500 Wegpaare, 720 Handhaltungen und 588 Standfußpositionen wurden geprüft. Beide Wohnwelten bestanden den simulierten Menütest für Warten, Abbrechen, Pause, Kochen und gemeinsame Gesten. Die drei simulierten Welten durchliefen 174 Entnahmen und Rückgaben am Regal. Acht getrennte Programmstarts, die zwölf neuen Inselgegenstände und die Platzierungsprüfung in Traumleben wurden erfolgreich getestet. Am lokalen Python-Server wurden zuerst zwei echte WebSocket-Clients und danach zwei getrennte Spielsitzungen mit simulierter Browseroberfläche geprüft. Dabei wurde ein Fehler im Wettermenü behoben. Beide Sitzungen schalten jetzt dasselbe Insellicht, während die privaten Speicherstände bis zur bewussten Übernahme getrennt bleiben. Befehle und Testumfang stehen im [Prüfbericht](TEST_REPORT.md).

## Grenzen und nächste Arbeiten

- **Abnahme im Browser** hat Vorrang. Die aktuelle Umgebung enthält keinen ausführbaren Chromium-Browser. Die fünf Modellbilder sind Software-Renderings. Sichtbare Texturen, Bildrate, Speicherverbrauch, Touch, Audio und Smart-TV warten auf echte Gerätetests. Die Programmprüfung ersetzt diese Sichtprüfung nicht.
- **Spielumfang** bleibt teilweise offen. Bei maximalen Größenunterschieden kann der Handkontakt abreißen. Enge Drehungen, Hinsetzen und Greifen an Gegenständen brauchen eine Sichtprüfung. Die meisten ursprünglich eingebauten Möbel sind noch fest. Ein frei erweiterbarer Grundriss und komplexere Bauobjekte, vielfältigere Landschaften, Langzeitverhalten und fortlaufende Aktionen über den Wechsel fehlen. Online-Spiel in den Wohnungen ist nicht vorhanden.
- **Speicher und Verbindung** weiter prüfen. Bei größeren Bauwerken das Speicherbudget beachten. Persönliche Alben und Favoriten gehören zu ihrer bisherigen Browserherkunft. Das optionale Heimnetzspiel braucht einen Test mit zwei physischen Geräten.

### Bei „Weiter“

1. Aktuellen Stand von `feature/multiverse-v3` abrufen und [Originalauftrag](MASTER_PROMPT.md), diese Datei, [Arbeitsplan](ROADMAP.md), [Änderungen](CHANGELOG.md) und [Prüfbericht](TEST_REPORT.md) abgleichen. Spätere Änderungen erhalten.
2. Wenn WebGL 2 verfügbar ist, die sechs Browserprüfungen im vollständigen Checkout durchführen, Aufnahmen aus beiden Fenstergrößen mit der Vorgängerversion vergleichen und Fehler vor weiteren Erweiterungen beheben.
3. Als Nächstes die Warteschlangen und begonnene Aktionen der beiden Wohnwelten beim Wechsel mitnehmen. Pausierte und laufende Paaraktionen, Abbruch, ältere Spielstände und eine zwischenzeitlich besuchte Insel prüfen. Danach die Hände beim Kochen auf echte Küchenutensilien ausrichten. Nach jeder Etappe Testbericht, Arbeitsplan, Änderungen und diese Übergabe fortschreiben. Den Originalauftrag als unveränderte Referenz behalten.
