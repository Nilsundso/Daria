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
