# Unser Zuhause 3.0 · Arbeitsplan

## Aktuelle Prioritäten ab 2. Januar 2027

Der [aktuelle Master-Prompt](MASTER_PROMPT.md#aktueller-auftrag-vom-1-januar-2027) stellt die Wohnung als Benutzeroberfläche in den Mittelpunkt. Die Spielmöglichkeiten aus den sieben Etappen bleiben erhalten. [Bedienung und Bilder](docs/welten/SPIELEN.md#direkt-in-der-wohnung) · [App einrichten](PRIVAT.md) · [Fortsetzung](DEVELOPMENT_STATUS.md#bei-weiter)

| Bereich | Geprüfter Stand | Nächster Schritt |
| --- | --- | --- |
| Persönliche Inhalte | Auswahl am Objekt oder am unteren Rand. Direkter Zugang zu den bewährten Funktionen ohne Figuren. | Herd und Kühlschrank auf kleinen Bildschirmen bis zur Rezeptseite und zurück testen. Tastatur und Fokusführung prüfen. |
| Knetmodus | Sofa, Nähte, Decke, Tierkissen und bewegliche Nahansicht | Zuerst die Küche detaillieren und Handgriffe, Bedienung und Nahansichten nachprüfen. |
| Traumleben | Helle Tasten, Porträts am Bildrand, eigene Einrichtung und Figuren | Schlafzimmer, Bad und Beleuchtung mit den verlinkten Wohnraumfotos vergleichen. |
| Blockabenteuer | Pixelmuster, kontrastreiche Werkzeugleiste und sieben direkt nutzbare persönliche Blöcke | Materialdetails, Licht und Vegetation verfeinern. |
| Installation und Updates | Web-App mit eigenen Symbolen, Installationshilfe, Versionsprüfung und Sicherung vor dem Laden | Auf Android und iPhone installieren, wieder öffnen und aktualisieren. Eigene Fotos und Favoriten vor einem Umzug übertragen können. |
| Zugang | Lokale Anmeldung mit befristeten Sitzungen und Schutz der Medien, HTTPS-Test auf dem lokalen Rechner | Vertrauenswürdiges HTTPS im Heimnetz testen. Öffentliche Kopien und Zugang von unterwegs mit Nils klären. |

## Frühere Etappen

Die [Bildreferenzen für die drei Stile](MASTER_PROMPT.md#drei-eigenständige-bildwelten) geben Aussehen und Bedienung vor. Eigene Figuren, Küche und Wohnzimmermöbel sind im [ersten Bildvergleich](docs/welten/SPIELEN.md#bildvergleich) zu sehen. Die [WebGL-Aufnahmen](TEST_REPORT.md#browserbilder-und-referenzen) zeigen, wo bei Gesichtern, Ärmeln und Materialien weitere Modellarbeit nötig ist. Die klassische Wohnung bleibt als separat wählbarer Knetmodus erhalten und dient weiter als Referenz für persönliche Daten und Bedienung. Blockabenteuer behält seine bebaubare Küstenlandschaft im Voxelstil.

| Etappe | Abhängigkeit | Ergebnis und Prüfung |
| --- | --- | --- |
| 1 · Bestand und Wechsel | Sicherung von main | Gemeinsamer Einstieg, Startwelt, lokale Speicherstände, Rückkehr zur klassischen Ansicht. Alle bisherigen Tests wiederholen. |
| 2 · Traumleben | 1 | Gemeinsamer Grundriss, eigene Innenausstattung, Licht, Wände und Kameras. Alle persönlichen Aktionen einschließlich Regal erreichbar. |
| 3 · Figuren und Alltag | 1, 2 | Gemeinsame Charakterdaten und passende Modelle. Editor, Wege, Warteschlangen, Bedürfnisse und Pausen mit beiden Figuren prüfen. |
| 4 · Einrichten | 2, 3 | Möbelkatalog, Platzierung mit Prüfung, Materialien, Rückgängig und Wiederholen. Wege nach Änderungen erneut prüfen. |
| 5 · Blockabenteuer | 1, 3 | Eigenes Voxelfeld, Wohnung, Bewegung und Bausteine mit getrenntem Speicher. Gespeicherte Änderung über Weltwechsel prüfen. |
| 6 · Ausflüge | 5 | Reproduzierbare Landschaft, Tiere, Aktivitäten und Rezepte. Grenzen mehrerer Geländeteile in beide Richtungen prüfen. |
| 7 · Zusammenspiel | 1–6 | Gemeinsame Aktionen, optionale private Verbindung, Klang und Qualität. Tests mit zwei Geräten, kleinem Touchscreen und schwacher GPU, Übergabe ohne Veröffentlichung. |

Die Tabelle unter „Abgleich mit den 27 Phasen“ nennt die noch ausstehenden Teile. Erst bestandene Prüfungen im Testbericht sind Nachweise.

## Bestand und Entwurfsentscheidungen

Der Grundriss und die bisherigen Funktionen sind in [WOHNUNG_V2.md](WOHNUNG_V2.md) dokumentiert. Die Startseite und die importierten Module nutzen Three.js r170 mit Import Map und lokalen Hilfsmodulen. Das Regal hat eine eigene Kameraebene, eine gemeinsame Textur für die Rücken und sechs einzeln vorgehaltene Texturen für Vorder- und Rückseiten. Die ursprünglichen Bildpfade und die Galerie-Datenbank sind unabhängig von Spielständen. Kapitel-Links und der TV-Modus behalten ihre Weiterleitung.

Die Originalszene hält Geometrie, Licht, Bedienelemente und Ereignisse auf Modulebene. Pro Welt wird daher ein eigenes Dokument derselben Startseite unter derselben Herkunft geladen. So können der WebGL-Kontext und alle Listener der vorherigen Welt gemeinsam freigegeben werden. Änderungen werden vor dem Wechsel lokal festgehalten. Detailansichten und persönliche Funktionen sollen aus denselben Modulen kommen.

## Referenzen für die Bedienung

- [EA, Objekte drehen](https://help.ea.com/de/articles/the-sims/the-sims-4/how-to-rotate-sims-4/) und [Baumodus, offizielle Videobeschreibung](https://www.youtube.com/watch?v=9KSFkcKBBMo). Eine gut erkennbare Vorschau und getrennte Bedienung für Platzieren und Ausrichten helfen beim Einrichten.
- [Bildbeispiele zum Einrichten](https://www.pcgamer.com/sims-4-build-tips/) und [Regalgestaltung](https://www.gamestar.de/artikel/die-sims-4-traumhaftes-innendesign-test,3370311.html). Maßstäbe für den eigenen Entwurf sind die Lesbarkeit der Einrichtung bei schrägem Blickwinkel, der Kontrast von Boden und Teppich und die Sichtbarkeit freier Wege.
- [Kreativmodus und Bausteine](https://www.minecraft.net/de-de/article/how-minecraft), [offizielle Videobeschreibung](https://www.youtube.com/watch?v=BLtLrFNRE-E) und [Geländebeispiele](https://www.maketecheasier.com/minecraft-vs-roblox-which-is-better/). Freie Materialauswahl und Flug erleichtern das Bauen. In der eigenen Landschaft sollen Wasser, helle Küste und Baumgruppen die Orientierung erleichtern.

Die Betrachtung umfasste Standbilder, Anleitungen und Videobeschreibungen. Keine Medien aus den Referenzen wurden eingebunden.

## Abgleich mit den 27 Phasen · 1. Januar 2027

Alle sieben Etappen haben ausführbaren Code. Die Abnahme ist noch offen. Weltenwechsel, Sammlung und zentrale Aktionen wurden in WebKit mit WebGL 2 geprüft. Die Reihenfolge der offenen Arbeiten steht oben. Die ursprünglichen Spielphasen dienen als Katalog. Maßgeblich sind [Prüfbericht](TEST_REPORT.md) und [Entwicklungsstand](DEVELOPMENT_STATUS.md). Der [Masterprompt](MASTER_PROMPT.md) enthält die [ursprünglichen Anforderungen](https://github.com/Nilsundso/Daria/blob/dc2b963f6a08dd7ae4a895f8cdc70a064ecbe764/MASTER_PROMPT.md) und die Ergänzung zum Grafikstil.

| Phase | Umgesetzt oder untersucht | Noch zu tun |
| --- | --- | --- |
| 1 · Bestand | Git-Baum und Quelltexte, historische Dokumentation, Sicherungsbranch, Bildbeispiele und Anleitungen | Live-Vergleich, Videoabläufe ansehen und Geräte messen |
| 2 · Architektur | Gemeinsames Datenmodell, Einstieg, Menü, Figuren und Weltmodule | Persönliche Dienste weiter aus der Oberfläche herauslösen, Lebenszyklus für nahtlose Wechsel vereinheitlichen |
| 3 · Weltenwahl | Drei Vorschaubilder aus WebKit, Knetmodus in Weltenwahl, Startwelt und Editor gekennzeichnet, Grafikstufe, Speichern vor dem Wechsel, Überblendung | Vorschauen und Wechsel auf langsamen Geräten mit knappem Speicher prüfen |
| 4 · Knetmodus (Klassik) | Ausgangsgrundriss, Originalregal, Kamerafahrten und Navigation übernommen, Figuren optional, Direktlink und bisherige Speicherkennung erhalten. Übersicht und Wohnzimmer in WebKit mit V2 verglichen, interaktive Kissen und Sofa-Nahaufnahme ergänzt | V2-Playwright-Tests in Chromium ausführen und Bedienung auf echten Geräten prüfen |
| 5 · Traumleben | Eigene Küche mit Rahmenfronten, Beschlägen, Fliesen und Arbeitsplatte, Sideboard mit Geflecht, Lautsprecher und Plattenmöbel, Stoffsofa, Wanddetails, Tischdekoration, Parkett, Textilien, Terrassenüberbau, Lesesessel mit Leuchte und Couchtisch mit Buch | Licht und Proportionen anhand der [Vergleiche](TEST_REPORT.md#browserbilder-und-referenzen) weiter verfeinern. Bad, Schlaf- und Arbeitsbereich weiter differenzieren |
| 6 · Rendering | Standardmaterialien, Relief, Kontaktflächen, Schatten, Tageslicht und Lampen | Umgebungslicht und Reflexionen verbessern, AO und Nachbearbeitung anhand gemessener Kosten bewerten |
| 7 · Kamera | Orbit, Raumfokus, Folgemodus, Ich-Kamera, Isometrie, Aufsicht, Wandstufen und wählbare Nahansichten für Herd, beide Kochplätze, Ofen, Esstisch, Kühlschrank, Sofa, Plattenspieler, Tanz, Sessel und Buch | Hindernisse vor der Kamera und enge Räume, Controller und Mobilgeräte prüfen |
| 8 · Editor | Zwei fiktive Entwürfe, sechs Frisuren, Gesicht, Körper, Eigenschaften, fünf Outfits, drei Stile und 3D-Vorschau. Eigene Körperproportionen, modellierte Gesichtszüge, Haarkonturen und Kleidung für Traumleben | Schultern, Knie und Stofffalten in Bewegung verfeinern. Mehr Schnitte, Haarstrukturen und Mimik, reale Ähnlichkeit nur nach Referenz |
| 9 · Animation | Gemeinsame Wegeplanung, Türöffnung, abgestimmte Paaraktionen, Arm- und Beinbewegungen mit inverser Kinematik, Händchenhalten, Paartanz mit Drehung, acht Schritten und zwei Handkontakten, blätternde Lesefigur, Sofa in vier Drehungen, Standfuß in Kurven, Sitzbewegung und bewegliche Stühle, gemessene Kontakte an Besteck, Formhebern, Backblech, Backwagen, Kellen, Hebern, Serviergriffen, Kühlschrank und Snackteller, Hinlegen und Aufstehen mit beweglichen Bettdecken | Übergänge bei Routenwechsel, Übergang ins Bett und extreme Körperproportionen im Bild prüfen |
| 10 · Alltag | Zeit, Pause, Bedürfnisse, Autonomie, einfache Stimmung, einzeln abbrechbare Warteschlangen mit Fortschritt, gemeinsamen Momenten und Wiederaufnahme nach einem Weltenwechsel. Kühlschrank und Lesesessel werden nacheinander benutzt | Tagesroutinen, feinere Stimmungen, langfristige Beziehungen und Handlungsfolgen mit verschiedenen Rollen |
| 11 · Objekte | Kontextmenüs, gemeinsame Aktionen, verstellbare Leuchten, nutzbare neue Sitzmöbel, zwölf auswählbare Rezepte mit eigenen Modellen, Pfanne mit Wendebewegung, Gabel, Löffel, drei Bissen, Küchenstufe, Formen auflegen, vier Ofengerichte einsetzen, bräunen und wieder herausheben, Schöpfen mit sichtbarem Gießstrahl, Anrichten mit Hebern, Transport und Abstellen zweier Portionen, Vorrat am Tisch, Kühlschrank mit beweglicher Tür, drei Snacks zum Anrichten und Mitnehmen, Film auf dem Fernseher oder einem Klappbildschirm, Leselampe, Buch und Tanz am Plattenspieler | Weitere Vorbereitungsschritte für einzelne Zutaten, zusätzliche Pflanzen, Leuchten und Fenster bedienbar machen |
| 12 · Einrichten | Zwölf Katalogobjekte, drei bewegliche Bestandsmöbel, Drehung, freie Platzierung und Raster, Suche, Farben, Boden, Wand, Rückgängig und Wiederholen. Vorschau prüft wichtige Laufwege und erkennt eingeschlossene Figuren | Weitere Originalmöbel, echter Grundrisseditor mit Wandöffnungen und Erweiterungen. Raumteiler und Türbögen sind einzelne Möbel |
| 13 · Blockgestaltung | Eigene Küste, Pixelatlas, Blockwohnung, Wasserbewegung und Nebel | Feinere Pixelmaterialien und Möbel, Tageslicht, bewegte Vegetation und Wolken |
| 14 · Bauen | Kreativvorrat, 8 belegbare Schnellplätze, Suche und 35 auswählbare Blöcke, Flug, Schwerkraft, Kollision, Reichweite, zwei Perspektiven, Türen, Werkbank, Truhe, Ofen, Falltür, Wegweiser und Lichtschalter | Lokale Wegweiser auch aus der Entfernung lesbar machen, Ausrichtung beim Platzieren erlauben und Kollision der dünnen Bauteile präzisieren |
| 15 · Landschaft | Fester Startwert 818, Geländeteile, Wiesen, Bäume, Hügel, Höhlen, Ufer, Inseln, Grundformen von Angeln und Handwerk | Vielfältigere Biome, Gartenarbeit, Schatzsuche und gemeinsame Ziele |
| 16 · Tiere | Acht eigene Blocktiermodelle, Namen, einfache Reaktionen, Kühe und Nilpferde mit Fotos | Frei bewegliche Tiere und Tierhaltung, detailliertere Futter- und Pflegehandlungen |
| 17 · Persönliche Insel | Räume, Originalregal und sieben frei platzierbare Zugänge zu persönlichen Inhalten mit eigenen Pixelmotiven | Mehr Möbel, platzierbare Konsole zur Spieleauswahl, sichtbare Wiedergabe am Modell |
| 18 · Zusammenspiel | Wechsel zwischen Figuren, Paartanz, koordiniertes Warten, Ausweichen, Abbrechen, Auswahl der Kochideen, Backen, gemeinsames Anrichten und Servieren, gemeinsame Mahlzeiten und Kino zu zweit, optionaler Zweipersonenraum für die Insel mit echtem WebSocket-Server und zwei im Test verbundenen Spielszenen | Zwei Geräte im LAN, Browser, Abbrüche und Konflikte prüfen. Keine Raumsynchronisierung für Traumleben oder Klassik, kein Internetdienst |
| 19 · Bestandsschutz | Vorhandene Medien, Regalmodule und alte Website erhalten. 58 Hüllen je Welt in WebKit beidseitig geladen und zurückgestellt | Sichtprüfung der Lesbarkeit auf Handy und TV sowie der persönlichen Medien auf den Zielgeräten |
| 20 · Außenwelt | Bestehender Garten und Wetter, saisonale Inselpalette, Wasser, acht Tierarten | Mehr jahreszeitliche und persönliche Anlässe, Außenbeleuchtung, Insekten und Wetter außerhalb der Wohnung |
| 21 · Oberfläche | Weltenwahl, Figurenleiste mit dynamischen Porträts und Aktionsfortschritt, Musiksteuerung in der Nahansicht, Einrichten, Vorrat und Eingabehilfen | Fokusführung, kleine Querformate, TV und Touch testen |
| 22 · Klang | Sechs lokale Titel mit Fortsetzen und Titelsprung, rotierender Plattenteller, Tonarm und sechs Etiketten in Traumleben, vier Regler, eigene synthetische Geräusche, neun zeitlich abgestimmte Küchenklänge, sechs MP3s in WebKit bei virtueller Ausgabe geprüft | Wiedergabe und Mischung auf echten Geräten, Schritte je Untergrund, vielfältigere Natur- und Objektgeräusche |
| 23 · Sichern | Lokaler Versionsstand 1, drei Plätze, vorherige Kopie, JSON-Import und -Export, Konflikterkennung, optionale Aktionslisten und geordneter Vorrat mit Rezeptschlüsseln je Wohnung, pausiertes Belegen, Einsetzen, Backen, Herausheben, Anrichten, Servieren, Essen sowie individuelle Snacks mit Vorbereitung und Transport | Größere Welten in IndexedDB, Migrationen zukünftiger Formate, Langzeittests und Wiederherstellung unter Speicherknappheit |
| 24 · Leistung | Ein aktives Dokument, Objektbündelung, Instanzen im Regal, Geländeteile, verdeckte Blockflächen entfernt und adaptive Auflösung | Belastbare GPU-Messungen, Speicherverlauf, Streaming verbessern, ggf. Worker und Zusammenfassen benachbarter Flächen |
| 25 · Qualität | 83 Logiktests, 144 Kameratreffer in vier simulierten Fenstergrößen, 500 Wegpaare, 144 vermessene Routen, Gelenk-, Porträt-, Küchen- und Warteschlangentests, 81 Körpervarianten pro Wohnstil am Kühlschrank, drei simulierte Szenen, zwölf aufeinanderfolgende Programmstarts, zwölf neue Gegenstände, lokaler Raumtest auf Protokoll- und Anwendungsebene, 37 Node-Prüfaufrufe zusätzlich zu den Logiktests, Python-Tests für Vorschau und privaten Server, WebKit mit WebGL 2 und [Bildvergleich](TEST_REPORT.md#browserbilder-und-referenzen) | Sechs Playwright-Durchläufe in Chromium, visuelle Abnahme, Bildrate, Controller, Mobilgerät und Smart-TV |
| 26–27 · Fortführung | Commits, Übergabe, Startprompt und App-Anleitung auf separatem Branch | Nach jeder Änderung Abnahmekriterien, Tests und offenen Stand fortschreiben |

## Herkunft der neuen Inhalte

Die Figuren, Möbel, Blockgeometrie, Pixelmuster, Materialien und synthetischen Klänge entstehen in den eigenen Projektmodulen. Die drei Vorschaubilder im Menü, die 59 Bilder unter `docs/welten/browser/` und die neun Bilder unter `docs/welten/bedienung/` stammen aus der eigenen laufenden Anwendung in WebKit. Frühere freigestellte Ansichten wurden separat aus den Three.js-Geometrien gerendert. Der stumme Kurzfilm „Abend am See“ wird in `wohnung/welten/lake.js` aus eigenen Canvas-Zeichnungen animiert. Die Porträtübersicht entsteht mit `node tests/simulation/portraits.mjs docs/welten/portraets.png` aus den eigenen Canvas-Pfaden. Die Übersicht der zwölf neuen Blockmotive entsteht mit `node tests/simulation/atlas.mjs docs/welten/gegenstaende.png` aus demselben Zeichenprogramm wie im Spiel. Die Fotos, Spieleabbildungen, Musik und eingebetteten Dienste gehören zum bestehenden Projekt. Es wurden keine fremden Spielmodelle, Texturen oder Tondateien aus Referenzspielen übernommen. Für vorhandene Medien wurde keine neue Lizenzprüfung durchgeführt.

Das Spiel verwendet weiterhin die vorhandene lokale Three.js-Version und die Hilfsmodule aus wohnung/vendor (MIT). Für den optionalen lokalen Server dient aiohttp (Apache-2.0 und MIT). Entwicklungswerkzeuge sind Playwright (Apache-2.0), LinkeDOM (ISC), @napi-rs/canvas (MIT), Pillow (MIT-CMU) und Prettier (MIT). Diese Werkzeuge sind keine zusätzlichen Laufzeitdownloads der statischen Website.
