# Änderungen auf dem Entwicklungsbranch

## 30. Dezember 2026

- Sicherung von ea027d1f und separater Arbeitsbranch. V2-Anleitung als WOHNUNG_V2.md erhalten.
- Bestand erfasst, Abhängigkeiten, Entwurfsziele und Prüfungen festgehalten.
- Versionierte lokale Speicherstände, getrennte Weltdaten, mobile Weltenauswahl und synthetischer Ton als eigenständige Module vorbereitet.
- Traumleben als eigene Einrichtung auf dem vorhandenen Grundriss vorbereitet. Stoffsofa, Küche, Terrasse und Wand- und Bodenmaterialien nutzen wählbare Varianten.
- Zwei editierbare Figuren, Bewegungsabläufe, gemeinsame Aktionen, Tageszeit und Möbelkatalog mit Platzierungsprüfung ergänzt. Die Anbindung der neuen Welten an die Startseite folgt separat.
- Blockabenteuer mit prozeduraler Küste, editierbarer Wohnung, Werkbank, Bewegung und acht Tierarten eingebunden. Das Originalregal wird unverändert an einer neuen Halterung verwendet.
- Drei Welten auf derselben Startseite erreichbar gemacht. Vorschaubilder stammen aus der Szenengeometrie. Drei Integrationstests prüfen die Startseite mit simuliertem DOM.
- Optionalen Bauraum mit Einladungslink, zwei getrennten Figuren, synchronisierten Bewegungen, Bauwerken, Türen und Laternen umgesetzt. Der Raum bleibt außerhalb von GitHub Pages und wird nur manuell lokal gestartet.
- Das Regal pro Welt mit allen 58 Hüllen geprüft und eine Anleitung mit den Szenenvorschauen unter docs/welten/SPIELEN.md ergänzt. Playwright-Test für Desktop und Touch vorbereitet.
- Figuren in Traumleben mit eigens profilierten Oberkörpern und Gliedmaßen, feineren Haaren, Händen, Schuhen und Kleidung überarbeitet. Buch, Controller, Becher und Zahnbürste folgen der Figur.
- Ich-Kamera, Vogelperspektive, Isometrie, erste Gamepad-Steuerung und animiertes Wasser ergänzt. Neu gesetzte Sitzmöbel lassen sich benutzen. Helligkeit und Lichtfarbe ausgewählter Lampen sind speicherbar.
- Unveränderte automatische Speicherungen lassen die letzte abweichende Sicherung stehen. Module und Tests einheitlich formatiert.
- In Traumleben lassen sich das vorhandene Wohnsofa, der Couchtisch und das Doppelbett einschließlich beider Nachttische umstellen und drehen. Zugänge, Laufwege und Aktionsorte berücksichtigen die geänderte Einrichtung. Beim Zurücksetzen werden Figuren aus belegten Flächen versetzt.
- Der Plattenspieler merkt sich Nummer und Wiedergabeposition des lokalen Titels. Nach einem Wechsel kann die Wiedergabe mit einem Klick fortgesetzt werden.
- Speichern und Wiederherstellen über acht getrennte Programmstarts geprüft. Reproduzierbare Testanleitung und Stand der 27 Phasen ergänzt.
- Zwölf zusätzliche, frei platzierbare Inselobjekte mit eigenen Pixelmotiven eingebaut. Fotokalender, Album, Musik, Heimkino, Originalregal, Jahrestag und Date-Ideen sind über die jeweiligen Blöcke erreichbar.
- Ofen mit drei Rezepten, persönliche Truhe, Wegweiser mit lokalen Beschriftungen, Lichtschalter und aufklappbare Luke ergänzt. Türänderungen werden als zusammengehörige Gruppe validiert. Auch Nachbarbereiche an den Rändern werden aktualisiert.
- Der Kreativvorrat durchsucht 35 Blöcke. Acht Plätze, Blickneigung und Perspektive werden gespeichert. Der Import prüft jetzt auch die geschützten Zellen an Einstieg und Regal.
- Einen Fehler beim gemeinsamen Bauen behoben. Wettermenü und Lichtschalter steuern dasselbe Raumlicht. Automatisches Speichern hält die Einzelinsel getrennt, „Bauwerk übernehmen“ ersetzt sie nach Bestätigung.
- Die getrennten Zustände mit zwei vollständigen Spiellogiken und echten WebSocket-Verbindungen lokal geprüft. Vorschau der Motive und Anleitung unter docs/welten ergänzt.
- Traumleben erkennt schon in der Möbelvorschau blockierte Türen, unzugängliche Sitzplätze, unbenutzbare Alltagsgegenstände und eingeschlossene Figuren. Das Bedienfeld nennt den betroffenen Weg. Das Grundraster wird beim Verschieben eines Möbelstücks wiederverwendet.

## 30. Dezember 2026 · Gemeinsame Wege und Händchenhalten

- In beiden Wohnwelten stimmen die Figuren ihre Wege zeitlich ab. Sie können warten, Platz machen und denselben Gegenstand nacheinander benutzen. Der Grundriss schließt nun zwei zuvor durchlässige Wandachsen außerhalb der Türen.
- Gemeinsame Aktionen starten und enden zusammen. Die Uhr zeigt die einzelnen Aufträge an. Abbrechen beendet einen gemeinsamen Auftrag für beide und erhält spätere Aufgaben. Ein abgebrochener Auftrag bringt keinen gemeinsamen Moment.
- Neue gemeinsame Aktion „Händchen halten“ an der Uhr und am Plattenspieler. Am Sofa bewegen sich die inneren Hände beim Kuscheln aufeinander zu. Die Gelenke passen die Haltung an Körpermaße und Sofadrehung an. Sitzhöhe, Gehschritte, Augen und Kleidung wurden überarbeitet.
- Neue Tests für die Wege, das Menü und die 3D-Gelenke. Die Anleitung enthält aktualisierte Modellansichten.

## 30. Dezember 2026 · Fortsetzen, gemeinsames Essen und Figurenleiste

- Die Wohnwelten speichern angefangene Aktionen, Folgeaufträge, Gehziele und Pausen. Beim Laden entstehen die Wege und die Ziele der Sitzmöbel aus der Einrichtung. Frühere Spielstände ohne diese Zusatzfelder bleiben lesbar.
- Beide Figuren können gemeinsam Suppe und Salat zubereiten. Die Schüsseln auf dem Esstisch lassen sich anklicken. Ein Essen wird pro Paar genau einmal verbraucht. Im Baumodus bleibt der seitliche Zugang zu beiden Stühlen frei.
- Die Figurenleiste zeigt eigene gezeichnete Porträts aus den Editordaten. Auswahl und Fortschritt der laufenden Aktivität sind direkt erkennbar. Sieben Modellansichten und eine Übersicht der Porträts stehen in der [Spielanleitung](docs/welten/SPIELEN.md).
- Zusätzliche Tests prüfen unter anderem fehlerhafte gespeicherte Paare, die Wiederaufnahme nach einem Inselbesuch, den Kontakt zu Koch- und Esslöffeln sowie das Auswählen der Schüsseln. Die Browserprüfung enthält zusätzliche Aufnahmepunkte. Der Browserstart ist in der aktuellen Umgebung weiterhin blockiert.

## 31. Dezember 2026 · Rezepte und Bewegungen

- `275bb7f5` teilt die Sitzbewegung in Schritte, Drehung, Absetzen und Heranrücken auf. Beim Abbrechen spielen die Figuren die Bewegung rückwärts ab.
- `8c80d8fd` verbindet die zwölf bisherigen Kochideen mit dem Alltag der beiden Wohnungen. Die Warteschlange und der Vorrat speichern die Auswahl. Alte Mahlzeiten bleiben erhalten.
- `d93b3713` ergänzt zwölf eigene Gerichte, Zutaten an beiden Arbeitsplätzen, unterschiedliche Gefäße, Besteck und das Wenden der Bananen-Pancakes. Der Esstisch in der klassischen Wohnung hat eine eigene Auflagehöhe.
- `c38ac7b7` hält den Standfuß auch in Kurven fest und lässt die Figuren bei kurzen Ausweichmanövern rückwärts treten. Neue Prüfungen messen Fußkontakte, Stuhlpositionen und die Rückkehr mit einem gespeicherten Gericht. Vier zusätzliche Modellansichten stehen in der [Spielanleitung](docs/welten/SPIELEN.md).

## 31. Dezember 2026 · Küche und Esstisch

- `2543758b` passt den Griffwinkel an die Reichweite der Arme an, ergänzt eine Küchenstufe für kleine Figuren und verbindet drei einzelne Bissen mit der Bewegung vom Teller zum Mund. Der Stand eines Bissens bleibt bei einer Pause mit Weltenwechsel erhalten. Die Tiefe der Kleidung der klassischen Miniaturfiguren wurde korrigiert.
- `4ada7533` ergänzt einen ausziehbaren Backofen für Gnocchi, Flammkuchen, Süßkartoffeln und Crumble. Im Baumodus bleibt der Platz vor dem Ofen frei. Alte Einrichtungen werden beim Laden erhalten. Rückwärts laufende und ungültige Zeitschritte verändern keine Bedürfniswerte mehr.
- Drei neue Modellansichten und Prüfungen von Griffen, Standfüßen, Spielständen und Abbruch ergänzt.

## 31. Dezember 2026 · Kino zu zweit

- `18001581` verbindet den Fernseher, das Wohnsofa und den Tagesablauf mit einem gemeinsamen Filmabend. Die beiden Figuren sitzen zusammen und sehen sich an, wenn sich das Herz bildet. Der eigene Kurzfilm „Abend am See“ läuft mit der Spielzeit und lässt sich vergrößern. Bei ungünstiger Sofa-Ausrichtung kommt ein Klappbildschirm zum Einsatz.
- Hörbare Musik und fremde Videos sind für diese Sequenz nicht erforderlich. Die bisherigen Filmideen und der Zugang zum Lagerfeuer bleiben erhalten. Die [Modellansicht](docs/welten/filmabend.jpg) zeigt das Bild aus dem Spiel auf dem Fernseher.

## 31. Dezember 2026 · Gemeinsam servieren

- `ff9f661e` ergänzt den [Weg zum Esstisch](docs/welten/servieren.jpg) in beiden Wohnungen. Die Figuren tragen die Portionen, stellen sie ab und ziehen die Servierhilfen zurück. Ein Abbruch lässt das fertige Gericht für später stehen.
- Die gespeicherte Blickrichtung beim Abbiegen entspricht jetzt der sichtbaren Drehung. Der Einrichtungsmodus schützt die beiden Abstellplätze. Die Warteschlange bleibt auch bei acht Einträgen pro Person erhalten.

## 31. Dezember 2026 · Backblech und Ofenrost

- `5e96663e` ergänzt [zwei Backformen](docs/welten/belegen.jpg) für Gnocchi, Flammkuchen, Süßkartoffeln und Crumble. Während eine Figur die Zutaten mischt, hebt die andere beide Formen nacheinander aufs Blech. Die Bewegungen passen sich der Größe und Reichweite an.
- `6d9f4d7d` verbindet Herd und [ausziehbaren Ofenrost](docs/welten/einschieben.jpg). Die Figur öffnet den Backwagen, hebt das Blech an, tritt zurück und senkt es auf den Rost. Beim Pausieren und Abbrechen bleibt der Bewegungsablauf erhalten. Früher gespeicherte Backvorgänge können ohne erneutes Vorbereiten fortgesetzt werden.

## 31. Dezember 2026 · Nach dem Backen

- `68577353` ergänzt das Herausheben des gebräunten Gerichts und das Abstellen auf dem Herd in beiden Wohnungen. Nur die Oberseite der Speisen bekommt Farbe. Töpfe, Keramik und Metallgriffe behalten ihre Farben. Siehe [Apfel-Zimt-Crumble](docs/welten/crumble.jpg).
- Der Rückweg wird aus der gespeicherten Spielzeit rekonstruiert. Laufende Backaufträge aus älteren Spielständen behalten ihren bisherigen Ablauf. Die Vorratsbuchung erfolgt auch nach mehreren Unterbrechungen nur einmal.

## 31. Dezember 2026 · Anrichten und Nahansichten

- `3f9a6148` ergänzt in beiden Wohnungen das Anrichten für die zwölf Rezepte und die gemeinsame Suppe. Das Geschirr wird gefüllt, angehoben und bei freiem Tisch dorthin getragen. Die neue Aktion belegt dieselben Plätze im Tagesablauf und zählt vor ihrem Abschluss keine Mahlzeit.
- `ecee7298` ergänzt Nahansichten am Herd, am Backofen und am Esstisch. Sie sind über **Kamerawinkel** erreichbar. Die bisherige Kameraführung bleibt die Vorgabe. Die [Anleitung](docs/welten/SPIELEN.md) zeigt das Schöpfen und Anrichten.

## 31. Dezember 2026 · Klang in der Küche

- `06bbfc7b` ergänzt neun selbst erzeugte Geräusche. Sie folgen der Spielzeit beim Kochen, Backen, Anrichten und Servieren. Beim Fortsetzen setzt ein laufender Ton an der gespeicherten Stelle ein. Es werden keine Audiodateien heruntergeladen. Die sechs persönlichen Musiktitel bleiben unverändert.

## 31. Dezember 2026 · Snackauswahl

- `2f3daa0f` ergänzt im Kühlschrankmenü beider Wohnungen Obstspieße, Käsebrote und Gurkentaler. Jede Figur kann unabhängig auf dem Wohnsofa essen. Teller, Häppchen und Armbewegungen folgen der gespeicherten Aktionszeit. Die gemeinsame Mahlzeit wird dabei nicht verbraucht.
- Bei ausgeblendeten Figuren öffnet der Kühlschrank weiterhin die Date-Ideen. Die Auswahl im Tagesablauf und ältere Spielstände ohne Snackangabe bleiben nutzbar.

## 31. Dezember 2026 · Grafikstil und Knetmodus

- [Masterprompt ergänzt](MASTER_PROMPT.md#grafikstil-und-knetmodus). Für Traumleben ist der Grafikstil von Die Sims 4 verbindlich. Die klassische Wohnung soll als eigener Knetmodus wählbar bleiben. Blockabenteuer bleibt die dritte Welt.
- Die Anforderungen an den Bildvergleich sind in Arbeitsplan, Übergabe und Prüfbericht vermerkt. Diese Änderung betrifft ausschließlich die Dokumentation.

## 1. Januar 2027 · Traumleben und Knetmodus

- [823d6697](https://github.com/Nilsundso/Daria/commit/823d6697d1121413b763a10f770c1c4c4be194fa) gibt den Figuren in Traumleben eigene Proportionen, modellierte Gesichtszüge, sechs Frisuren, Hände und Kleidung. Der Editor und die Weltenwahl kennzeichnen den Knetmodus. Der Direktlink und die bisherigen Speicherdaten bleiben gültig.
- [5df44763](https://github.com/Nilsundso/Daria/commit/5df4476317710a4c367f9d91bce3dadd66690ae5) ergänzt in Traumleben eine eigene Küche mit Keramik, Arbeitsfläche aus Stein, gerahmten Fronten und Messingbeschlägen. Am Kühlschrank erinnern das Kalenderblatt und das Herz an den 18. August.
- [421e8fdc](https://github.com/Nilsundso/Daria/commit/421e8fdc60e19d56717408e0e3bd61fc5b67a038) verbindet die Auswahl am Kühlschrank in beiden Wohnungen mit Öffnen der Tür, Anrichten und Tragen zum Sofa. Beide Figuren benutzen den Platz abwechselnd. Abbruch und Fortsetzung im Spielstand sind getrennt möglich.
- [e6ae7b64](https://github.com/Nilsundso/Daria/commit/e6ae7b64250bb202a50fdf755b87f73187ab43a1) ergänzt ein Sideboard, Lautsprecher und einen Plattenspieler mit animiertem Tonarm und sechs Etiketten in Traumleben. Beide Wohnwelten erhalten eine Nahansicht für die lokale Musiksammlung.
- [dc84e9cf](https://github.com/Nilsundso/Daria/commit/dc84e9cfa9a9cc0bf42f0b8034876f8a1cb0a4b2) korrigiert Sicht und Haltung am Kühlschrank und erweitert die Griffprüfungen auf 81 Kombinationen je Figur und Wohnstil.
- [44e229fa](https://github.com/Nilsundso/Daria/commit/44e229fa08b9b036a94943ced14c8006b87d0116) aktualisiert die Vorschau und den [Spielleitfaden](docs/welten/SPIELEN.md#bildvergleich). Die Bilder zeigen Software-Renderings. [Testergebnisse und offene Sichtprüfung](TEST_REPORT.md#bildvergleich-der-wohnwelten).

## 1. Januar 2027 · Lesen, Tanzen und Browserprüfung

- [939117cd](https://github.com/Nilsundso/Daria/commit/939117cd8a4e42d8f7c292312696afd8cf36a8e7) behebt einen Speicherfehler. Auch über den Tagesablauf lässt sich erst nach Wahl einer Sorte ein Snack einplanen.
- [7356dff6](https://github.com/Nilsundso/Daria/commit/7356dff6df54587bd9096afb31391c90539df40c) ergänzt den gepolsterten Lesesessel mit Leuchte und den beweglichen Couchtisch mit einem Buch zum 18. August. In Traumleben reservieren Daria und Nils den Sessel nacheinander. Das Buch in den Händen hat eine bewegliche Seite. Knie, Handhaltung und zwei Kameraansichten wurden anhand der ersten Browserbilder korrigiert.
- [eea93495](https://github.com/Nilsundso/Daria/commit/eea9349552e9617584e8ccd540c03adb3f5b3016) ergänzt den gemeinsamen Tanz am Fenster in beiden Wohnungen. Die Figuren drehen sich ein, fassen einander an den Händen und machen acht Schritte. Bei wenig Platz treten sie auf der Stelle. Die Bewegungen bleiben bei Pause, Abbruch und Wiederaufnahme nachvollziehbar.
- [cb0a76d6](https://github.com/Nilsundso/Daria/commit/cb0a76d6a38382b02875e964132faec4f08bf9df) stellt über `python3 tools/vorschau.py` eine lokale Vorschau mit MP3-Teilabrufen bereit. Dafür wird der bereits vorhandene Dateihandler des Bauraums genutzt.
- [738ab91c](https://github.com/Nilsundso/Daria/commit/738ab91c3296603ae45d0b93e1ccd45d4bdb1495) korrigiert die Ellbogenführung beim Rühren und ergänzt die Ansicht **Beide Kochplätze**. Der Geometrietest misst jetzt auch die Position des Ellbogens.
- [3a8f09d9](https://github.com/Nilsundso/Daria/commit/3a8f09d9c398eef6ba11ca8e067d81040ff1bd7e) aktualisiert die drei Vorschauen der Weltenauswahl. 59 [Browserbilder](docs/welten/browser) zeigen die beiden Wohnungen, Editor, Insel und Interaktionen. [Spielen](docs/welten/SPIELEN.md#lesen-und-tanzen) · [Prüfergebnisse und Grenzen](TEST_REPORT.md#webgl-im-browser)

## 1. Januar 2027 · Neuer Auftrag

- Die Arbeiten bis [12308046](https://github.com/Nilsundso/Daria/commit/123080467b8a6781c22ea817eb33dbd32f384598) umfassen Gesichtsausdrücke, Aktionen am verschiebbaren Bett, getrennte Decken und die Rückkehr aus der Blockwelt. Die zugehörigen Prüfungen sind in die aktuelle Testfolge aufgenommen.
- [36581c24](https://github.com/Nilsundso/Daria/commit/36581c2465148c3ac01d7d0f5707a64588124544) priorisiert im [Master-Prompt](MASTER_PROMPT.md) den direkten Zugang zu persönlichen Inhalten in drei eigenständigen Stilen. Die früheren Phasen bleiben verfügbar. Der [Startprompt](STARTPROMPT.md) enthält den Auftrag für einen neuen Chat. Im Master-Prompt können Daria und Nils eigene Wünsche ergänzen.

## 2. Januar 2027 · Die Wohnung als Oberfläche und private App

- [e7feb065](https://github.com/Nilsundso/Daria/commit/e7feb0659fab73ded25fedfd94033b6574222ce5) öffnet persönliche Aktionen direkt am Objekt, auf kleinen Bildschirmen am unteren Rand. Die Figurenaktionen bleiben freiwillig. In Traumleben liegen die Porträts am Bildrand. Blockabenteuer bekommt eine kontrastreichere Werkzeugleiste. Die sieben persönlichen Funktionsblöcke führen im Modus „Benutzen“ direkt zum Inhalt.
- Das Knetsofa hat neue Polster, eine Decke, kleine persönliche Details und zwei antippbare Tierkissen. **Kamerawinkel → Sofa aus der Nähe** funktioniert auch nach dem Umstellen.
- [43a1ae49](https://github.com/Nilsundso/Daria/commit/43a1ae495645e6de94915e516a5607705f5e1fea) dokumentiert die Änderungen mit [Browserbildern der drei Stile](docs/welten/SPIELEN.md#direkt-in-der-wohnung).
- [282ec136](https://github.com/Nilsundso/Daria/commit/282ec136679d2a5185030048fdc4cc6aeaeef8e2) ergänzt die Web-App, eigene Symbole, Installationshilfe, Updateprüfung und Sicherung vor dem Aktualisieren. Der zusätzliche private Server prüft auch Medienaufrufe und Unterseiten. Er unterstützt HTTPS im Heimnetz, zeitlich begrenzte Sitzungen, Abmeldung und eine Begrenzung der Anmeldeversuche.
- [Einrichtung und Grenzen](PRIVAT.md) · [Prüfergebnisse](TEST_REPORT.md#wohnung-als-oberfläche) · [Nächster Arbeitsschritt](DEVELOPMENT_STATUS.md#bei-weiter). Die öffentliche Website und die Sichtbarkeit des Projekts blieben unverändert.

## 2. Januar 2027 · Knetküche und Kochbuch

- [563bd21b](https://github.com/Nilsundso/Daria/commit/563bd21b8904a120edf8aba962eb07838a287b89) ergänzt ein antippbares Kochbuch, handgeformtes Geschirr und neue Nahansichten. Die Magnete am Kühlschrank öffnen Tierfotos, Quiz, Countdown und eine Nachricht.
- Die zwölf Rezeptkarten zeigen die Gerichte aus der 3D-Wohnung. Beim Zurückgehen bleiben Filter, Fokus und Kameraposition erhalten. Kleine Ziele reagieren auf den genauen Berührungspunkt, auch wenn der Browser den Klick rundet.
- App-Kennung auf `3.0.0-20270102.2` erhöht. Das Rezeptbild ist in der Prüfung des privaten Dienstes enthalten. [Bilder und Bedienung](docs/welten/SPIELEN.md#in-der-knetküche) · [Vergleich und Tests](TEST_REPORT.md#knetküche-und-kochbuch).

## 2. Januar 2027 · Schlafzimmer in Traumleben

- [d0072219](https://github.com/Nilsundso/Daria/commit/d00722198d6ac68fc278fdb28c7304661e162038) ergänzt ein gestepptes Kopfteil, Stoffkissen, eine Tagesdecke mit Fransen, zwei einzeln einstellbare Nachttischlampen und gerahmte Pflanzenmotive. Die zwei beweglichen Schlafdecken und die Leseposen bleiben erhalten.
- Album und Brief sind am Einband und am Datum erkennbar. **Kamerawinkel → Doppelbett aus der Nähe** funktioniert in Traumleben auch ohne Figuren. Auf kleinen Bildschirmen liegen Jahrestag, Fotoalbum und Date-Ideen nebeneinander.
- Die Web-App trägt die Kennung `3.0.0-20270102.3`. [Ansichten und Bedienung](docs/welten/SPIELEN.md#schlafzimmer-in-traumleben) · [Prüfbericht](TEST_REPORT.md#schlafzimmer-in-traumleben). Die bisherige Website bleibt unverändert.

## 2. Januar 2027 · Blockwohnung und Küste

- [f494a585](https://github.com/Nilsundso/Daria/commit/f494a5859ac245c1e354f4f606bfde702e25aaf9) ergänzt [Für uns](docs/welten/SPIELEN.md#direktzugriff-in-blockabenteuer) mit acht persönlichen Zielen sowie den Ansichten **Sofa & Regal** und **Am Wasser**. Die Auswahl erkennt die angeklickte Fläche auch an Blockkanten. Die unteren Schachteln öffnen die Brettspiele, der Regalrahmen führt zu den 58 Hüllen.
- Das Album trägt ein Landschaftsbild. Dielen, Stoffe, Teppich, Rinde und Sand haben eigene Pixelmuster. Schnee liegt auf den Baumkronen. Am Wasser stehen Schilf und Blumen. Die Vorschau im Weltenmenü zeigt die neue Sommerinsel.
- Die Web-App trägt die Kennung `3.0.0-20270102.4`. Die bisherigen Inseländerungen und Schnellplätze bleiben im selben Speicherformat. [Bilder, Bedienung und Prüfungen](TEST_REPORT.md#blockwohnung-und-küste)
