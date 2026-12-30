# Unser Zuhause 3.0 · Arbeitsplan

Die klassische Wohnung bleibt der Referenzstand für persönliche Daten und Bedienung. Der Entwurf für Traumleben ist ein nordisches Atelier mit Stoffen, Holz, Garten und zwei frei gestaltbaren Figuren. Blockabenteuer bekommt eine eigene bebaubare Küstenlandschaft. Beide verwenden eigenständige Gestaltung und vertraute allgemeine Spielmechaniken. Die Referenzspiele werden nicht nachgebaut.

| Etappe | Abhängigkeit | Ergebnis und Prüfung |
| --- | --- | --- |
| 1 · Bestand und Wechsel | Sicherung von main | Gemeinsamer Einstieg, Startwelt, lokale Speicherstände, Rückkehr zur klassischen Ansicht. Alle bisherigen Tests wiederholen. |
| 2 · Traumleben | 1 | Gemeinsamer Grundriss, eigene Innenausstattung, Licht, Wände und Kameras. Alle persönlichen Aktionen einschließlich Regal erreichbar. |
| 3 · Figuren und Alltag | 1, 2 | Gemeinsame Charakterdaten und passende Modelle. Editor, Wege, Warteschlangen, Bedürfnisse und Pausen mit beiden Figuren prüfen. |
| 4 · Einrichten | 2, 3 | Möbelkatalog, Platzierung mit Prüfung, Materialien, Rückgängig und Wiederholen. Wege nach Änderungen erneut prüfen. |
| 5 · Blockabenteuer | 1, 3 | Eigenes Voxelfeld, Wohnung, Bewegung und Bausteine mit getrenntem Speicher. Gespeicherte Änderung über Weltwechsel prüfen. |
| 6 · Ausflüge | 5 | Reproduzierbare Landschaft, Tiere, Aktivitäten und Rezepte. Grenzen mehrerer Geländeteile in beide Richtungen prüfen. |
| 7 · Zusammenspiel | 1–6 | Gemeinsame Aktionen, optionale private Verbindung, Klang und Qualität. Tests mit zwei Geräten, kleinem Touchscreen und schwacher GPU, Übergabe ohne Veröffentlichung. |

Die Liste im Entwicklungsstand nennt für jede Etappe die noch ausstehenden Teile. Erst bestandene Prüfungen im Testbericht sind Nachweise.

## Bestand und Entwurfsentscheidungen

Der Grundriss und die bisherigen Funktionen sind in [WOHNUNG_V2.md](WOHNUNG_V2.md) dokumentiert. Die Startseite und die importierten Module nutzen Three.js r170 mit Import Map und lokalen Hilfsmodulen. Das Regal hat eine eigene Kameraebene, eine gemeinsame Textur für die Rücken und sechs einzeln vorgehaltene Texturen für Vorder- und Rückseiten. Die ursprünglichen Bildpfade und die Galerie-Datenbank sind unabhängig von Spielständen. Kapitel-Links und der TV-Modus behalten ihre Weiterleitung.

Die Originalszene hält Geometrie, Licht, Bedienelemente und Ereignisse auf Modulebene. Pro Welt wird daher ein eigenes Dokument derselben Startseite unter derselben Herkunft geladen. So können der WebGL-Kontext und alle Listener der vorherigen Welt gemeinsam freigegeben werden. Änderungen werden vor dem Wechsel lokal festgehalten. Detailansichten und persönliche Funktionen sollen aus denselben Modulen kommen.

## Referenzen für die Bedienung

- [EA, Objekte drehen](https://help.ea.com/de/articles/the-sims/the-sims-4/how-to-rotate-sims-4/) und [Baumodus, offizielle Videobeschreibung](https://www.youtube.com/watch?v=9KSFkcKBBMo). Eine gut erkennbare Vorschau und getrennte Bedienung für Platzieren und Ausrichten helfen beim Einrichten.
- [Bildbeispiele zum Einrichten](https://www.pcgamer.com/sims-4-build-tips/) und [Regalgestaltung](https://www.gamestar.de/artikel/die-sims-4-traumhaftes-innendesign-test,3370311.html). Maßstäbe für den eigenen Entwurf sind die Lesbarkeit der Einrichtung bei schrägem Blickwinkel, der Kontrast von Boden und Teppich und die Sichtbarkeit freier Wege.
- [Kreativmodus und Bausteine](https://www.minecraft.net/de-de/article/how-minecraft), [offizielle Videobeschreibung](https://www.youtube.com/watch?v=BLtLrFNRE-E) und [Geländebeispiele](https://www.maketecheasier.com/minecraft-vs-roblox-which-is-better/). Freie Materialauswahl und Flug erleichtern das Bauen. In der eigenen Landschaft sollen Wasser, helle Küste und Baumgruppen die Orientierung erleichtern.

Die Betrachtung umfasste Standbilder, Anleitungen und Videobeschreibungen. Keine Medien aus den Referenzen wurden eingebunden.
