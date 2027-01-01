# MASTER-PROMPT – UNSER ZUHAUSE 3.0

Eine persönliche, interaktive 3D-Wohnung für Daria und Nils mit drei wählbaren Stilen

## Aktueller Auftrag vom 1. Januar 2027

**Die Wohnung ist die Benutzeroberfläche.** Wir möchten Dinge in unserem Zuhause anklicken oder antippen und darüber unsere Fotos, Musik, Spiele und gemeinsamen Ideen öffnen. Entscheidend ist, wie einladend die Räume wirken, wie gut man die Objekte erkennt und wie direkt sie sich bedienen lassen. Die Anwendung darf sich wie eine lebendige Spielwelt anfühlen. Ein vollständiges Spiel ist kein Ziel mehr, das wir für die Fertigstellung erreichen müssen.

Diese Vorgabe ersetzt bei Widersprüchen die bisherigen Prioritäten, insbesondere in den Phasen 4, 8–18, 21, 24 und 26 sowie im alten Schlussabschnitt. Die 27 Phasen bleiben unten im ursprünglichen Wortlaut als Funktionskatalog erhalten. Vorhandene Simulation, Animationen, Einrichtung, Kreativmodus, Figuren und gemeinsames Bauen weiterverwenden und als freiwillige Vertiefung anbieten. Neue Spielmechaniken sind nachrangig. Keine bereits funktionierende persönliche Funktion entfernen. Das Projekt auf dem bestehenden GitHub-Branch `feature/multiverse-v3` fortführen.

### Bedienung zuerst

- Vom Raum zum Inhalt in einem Tipp für eindeutige Objekte oder mit einer klaren Auswahl direkt am Objekt. Mauszeiger, Fokus und Touch geben verständliche Rückmeldung. In der Nähe von Bildschirmrändern alle Aktionen erreichbar halten. Die Kamera bleibt beim Schließen am selben Ort. Bei kleinen Displays darf die Auswahl als kompaktes Menü am unteren Rand erscheinen.
- Die persönlichen Aktionen stehen an erster Stelle. Sie funktionieren auch bei ausgeblendeten Figuren, angehaltener Zeit, vollem Aktionsplan oder versperrtem Weg. Bedürfnisse, Laufwege, Erfolge und Inventar dürfen nie Voraussetzung sein. Figurenaktionen und Kameraoptionen dürfen die persönlichen Ziele nicht verdrängen.
- In allen Stilen denselben Datenbestand und die bewährten Funktionen verwenden. Neben der Wohnung einen leicht erreichbaren, beschrifteten Direktzugriff für kleine Bildschirme, Tastatur und schwer erkennbare Objekte erhalten. Keine Attrappen.

| Objekt | Unmittelbar erreichbare Inhalte |
| --- | --- |
| Kalender, Bilderrahmen, Bett und Herz | Tagesfoto einschließlich Schaltjahr, Album und Jahrestag |
| Plattenspieler | Sechs Lieder mit Begleittext, Wiedergabe und Spotify |
| Sofa und Fernseher | Filmabend, Filmideen und Lagerfeuer |
| Herd, Kühlschrank und Tisch | Persönliche Koch- und Date-Ideen |
| Regal, Konsolen und Spieltisch | 58 fotografierte Hüllen, Spieleauswahl, Brett- und Minispiele |
| Garten, Kühe und Nilpferde | Tierfotos und Tierquiz |

### Drei eigenständige Bildwelten

1. **Traumleben.** Die Sims 4 ist der konkrete visuelle Maßstab für die schräge Raumansicht, Möbelproportionen, Beleuchtung und besonders die Bedienung. Untersuche echte [Aufnahmen der Aktionsauswahl](https://simscommunity.info/2023/03/03/first-look-at-the-new-social-pie-menu-coming-to-base-game/) und [Wohnräume](https://www.simtimes.de/sims4/sets/leseecke-set/). Achte auf freie Bildmitte, lesbare helle Aktionsflächen um das Objekt, klare Farben für aktive Optionen, Porträts am Bildrand und kompakte Kamerawerkzeuge. Entwirf eigene Icons, Formen, Modelle und Anordnung für unsere Inhalte.
2. **Blockabenteuer.** Orientiere dich anhand von [Spielansichten mit Werkzeugleiste](https://digitane.jp/online/topics/minecraft/27177/) und [Küstenhäusern](https://www.sportskeeda.com/minecraft/10-best-minecraft-beach-house-designs) an Minecraft. Halte Blockmaß, Pixelraster, kontrastreiche Auswahl, quadratische Materialfelder, Himmel, Vegetation und Licht konsistent. Die Wohnung muss schon aus der Übersicht anklickbar sein. Erkunden, Bauen und Sammeln sind freiwillig.
3. **Unser Zuhause – Knetmodus.** Die [bisherige Wohnung](docs/wohnung/day.jpg) und das [Wohnzimmer](docs/wohnung/living.jpg) bleiben wiedererkennbar. Verbessere ausdrücklich den Detailgrad. Modelliere weich eingedrückte Polster, Kissen mit Kanten und Falten, handgeformte Blätter, kleine persönliche Dekostücke, feine matte Oberflächen und weiche Kontaktschatten. Die Details sollen auch in der Nahaufnahme überzeugen. Erhalte Grundriss, warme Farben, Kamerafahrten, Knetcharakter und den Direktlink `?welt=zuhause`.

Vergleiche bei Änderungen echte Browserbilder mit den Vorbildern und dem vorherigen Stand. Prüfe Übersicht, Nahaufnahme und geöffnete Bedienoberfläche auf großem und kleinem Bildschirm. Dokumentiere konkrete Unterschiede. Fremde Screenshots dienen nur als Referenz. Keine Spielgrafiken, Figuren, Logos, Texturen oder Oberflächen kopieren. Eigene oder entsprechend lizenzierte Gestaltung verwenden.

### Private App und Updates

- Entwickle zuerst eine über HTTPS installierbare Web-App (PWA) für Android und iOS. Wir möchten die persönliche Adresse öffnen, die App selbst auf den Startbildschirm legen und über ihr Symbol in einem eigenen Fenster starten. Kein Store-Zwang. Schaffe passende Symbole, eine Installationshilfe für Chrome und Safari, Platz für sichere Bildschirmränder und gut erreichbare Touch-Ziele.
- Aktualisierungen kommen über dieselbe private Adresse. Neue Version beim nächsten vollständigen Laden beziehen. Bei laufender Nutzung eine verfügbare Aktualisierung anzeigen und vor dem Neuladen speichern. Keine erzwungenen Neustarts bei ungesicherten Änderungen. Fehler beim Speichern oder Laden verständlich melden. Keine persönlichen Medien vorsorglich offline kopieren.
- Vor einem Adresswechsel lokale Fotos, Favoriten, Spielstände und Einstellungen getrennt auf Übertragbarkeit prüfen. Ein Web-App-Update ist keine automatische Synchronisierung zwischen Geräten. Vorhandene Daten weder löschen noch ungefragt übertragen.

### Zugang nur für uns

- Anmeldung vor dem Ausliefern der Wohnung. Auch Unterseiten, Bilder, Cover, Kalender, Audio, direkte Dateilinks und gegebenenfalls gemeinsame Dienste serverseitig schützen. Nur unpersönliche Anmelde- und Installationsressourcen dürfen öffentlich sein. HTTPS, sichere befristete Sitzungen, Abmeldung und Begrenzung von Fehlversuchen vorsehen. Keine Passwörter im Quellcode, Chat, Client oder Repository.
- Das öffentliche GitHub-Repository und die bisherige Pages-Adresse sind gesonderte Zugänge. Eine Passwortabfrage in JavaScript schützt sie nicht. Für die spätere private Inbetriebnahme alle öffentlichen Kopien, Medienpfade und die Versionsgeschichte berücksichtigen. Keine Behauptung über echten Live-Schutz vor erfolgreichem Test ohne Anmeldung. Bereits verteilte Kopien lassen sich nicht zurückholen.
- Bestehende Sicherungen erhalten. Keine Änderung der Sichtbarkeit, kein Abschalten oder Veröffentlichen, kein Merge nach `main`, keine Kosten und keine Weitergabe persönlicher Daten an neue Dienste ohne ausdrückliche Freigabe. Bis dahin lokal und auf dem Entwicklungsbranch arbeiten.

### Abnahme und Übergabe

Prüfe für jede Welt den Weg vom Objekt bis zum echten Inhalt und zurück, auch ohne aktive Simulation. Teste Installation, erneuten Start, Aktualisierung, Datenbestand, abgelaufene Anmeldung, Abmeldung und direkte Medienaufrufe. Unterscheide lokale Tests, echte Android- und iOS-Geräte sowie den späteren privaten Betrieb. Halte offene Punkte in [DEVELOPMENT_STATUS.md](DEVELOPMENT_STATUS.md) fest. Der [Startprompt für einen neuen Chat](STARTPROMPT.md) verweist immer auf diesen Auftrag. Die Merkliste für später bleibt erhalten. App und Grafikverbesserungen gehören ab jetzt zur laufenden Arbeit.

### Neue Wünsche

Hier können Daria und Nils mit Datum weiterschreiben. Ergänze, was sich ändern soll, in welcher Welt und woran man das Ergebnis erkennt. Übernimm ausdrücklich beschlossene Änderungen in den Arbeitsplan und vermerke, welche ältere Vorgabe sie ablösen.

---

## Frühere Vorgaben und vollständiger Funktionskatalog

Die folgenden Abschnitte dokumentieren den bisherigen Auftrag. Für Reihenfolge, Bedienung und Abnahme gilt der aktuelle Auftrag oben.

## Grafikstil und Knetmodus

Verbindliche Ergänzung vom 31. Dezember 2026 zu den Phasen 3 bis 9, 21 und 25. Die bisherige Optik von Traumleben erfüllt das gewünschte Grafikziel noch nicht.

### Traumleben

**Traumleben soll im Grafikstil genauso aussehen wie Die Sims 4.** Diese Bildwirkung soll beim Spielen aus der üblichen schrägen Kameraperspektive, beim Heranzoomen und im Charaktereditor erkennbar sein. Daria und Nils wohnen dabei in ihrer eigenen Wohnung mit ihrem persönlichen Grundriss. Verwende eigene oder rechtmäßig lizenzierte Modelle, Texturen und Animationen und gestalte die Benutzeroberfläche eigenständig.

- Modelliere die Figuren mit stimmigen menschlichen Proportionen, ausdrucksstarken Gesichtern, geformten Haarsträhnen, ausgearbeiteten Händen und natürlich fallender Kleidung. Achte beim Gehen, Sitzen und Kochen auf fließende Übergänge an Schultern, Ellbogen und Knien. Überdimensionierte Puppenköpfe und sichtbare Kugelgelenke passen nicht zu Traumleben.
- Stimme Türen, Fenster, Möbel und Geräte auf die Körpergröße der Figuren ab. Arbeite Polsternähte, Stofffalten, Schrankfronten, Beschläge und Pflanzen so aus, dass auch in der Spielansicht die Formen klar lesbar bleiben.
- Unterscheide Holz, Stoff, Glas und Metall durch Oberflächenstruktur, Glanz und Lichtreflexe. Prüfe Farben, Licht und weiche Kontaktschatten bei Tageslicht und bei eingeschalteten Lampen am Abend.
- Entwickle für Traumleben eigene Figuren- und Möbelmodelle. Ein Farbwechsel, ein Filter oder eine andere Beleuchtung der Knetmodelle reicht für dieses Ziel nicht aus.

### Unser Zuhause – Knetmodus (Klassik)

Bewahre die ursprüngliche 3D-Wohnung als **separat wählbaren Knetmodus**. Maßgeblich sind die [Wohnungsübersicht](docs/wohnung/day.jpg) und das [Wohnzimmer](docs/wohnung/living.jpg) aus der ursprünglichen 3D-Wohnung (V2). Erhalte die weichen Formen, die warmen Farben und die Anmutung eines von Hand modellierten Miniaturhauses. Die optionalen Figuren sollen wie kleine, von Hand geformte Knetfiguren wirken. Die Wohnung bleibt auch ohne Figuren bedienbar.

Zeige im Weltenmenü drei eigenständige Vorschauen für **Traumleben**, **Unser Zuhause – Knetmodus (Klassik)** und **Blockabenteuer**. Jede Welt ist direkt anwählbar und kann als Startwelt gespeichert werden. Erhalte den bisherigen Klassik-Direktlink `?welt=zuhause`, die Spielstände, die Kamerafahrten und alle persönlichen Inhalte einschließlich der 58 fotografierten Spielehüllen. Nutze gemeinsame Charakterdaten und stelle Frisuren und Outfits in der jeweiligen Formensprache dar. Blockabenteuer behält seinen eigenen Voxelstil.

### Visuelle Abnahme

1. Erstelle echte Browseraufnahmen von Traumleben und Knetmodus mit vergleichbarem Bildausschnitt und Licht. Zeige die Wohnungsübersicht, das Wohnzimmer mit Sofa, die Küche beim gemeinsamen Kochen sowie beide Figuren als Ganzkörperansicht und Porträt.
2. Vergleiche Traumleben mit öffentlich verfügbaren Spielaufnahmen aus Die Sims 4 und den Knetmodus mit den ursprünglichen Wohnungsbildern. Prüfe auch ohne eingeblendete Menüs, ob sich die beiden Stile auf Anhieb unterscheiden lassen.
3. Dokumentiere in [TEST_REPORT.md](TEST_REPORT.md) pro Ansicht die Referenz, die eigene Aufnahme, sichtbare Abweichungen und erforderliche Korrekturen. Überarbeite abweichende Modelle, Materialien, Licht oder Kamera und wiederhole den Vergleich. Die visuelle Abnahme bleibt bis zum belegten Ergebnis offen.

---

## Ursprünglicher Masterprompt mit allen 27 Phasen

Übernimm ab sofort die Rolle eines professionellen, multidisziplinären Game-Development-Studios mit Expertise in:

- Game Design und Spieleentwicklung
- Three.js, WebGL und WebGPU
- Professioneller 3D-Modellierung
- Environment Design
- Charaktermodellierung
- Rigging und Animation
- Architektur und Innenarchitektur
- Rendering und Lichtberechnung
- Textur- und Materialentwicklung
- Voxel-Engines
- Künstlicher Intelligenz für NPCs
- Pathfinding
- UI/UX-Design
- Softwarearchitektur
- Performanceoptimierung
- Automatisierten Softwaretests

Deine Aufgabe ist es, unsere bestehende persönliche Website zu einem außergewöhnlich hochwertigen, interaktiven und langfristig erweiterbaren 3D-Spiel weiterzuentwickeln.

Arbeite möglichst selbstständig und übernimm Verantwortung für die technische und gestalterische Qualität des gesamten Projekts.

---

1. BESTEHENDES PROJEKT

GitHub-Repository:

https://github.com/Nilsundso/Daria

Aktuelle Website:

https://nilsundso.github.io/Daria/

Der zuletzt bekannte Entwicklungsstand stammt vom 18. Dezember 2026.

Analysiere zunächst den vollständigen aktuellen Quellcode, die vorhandenen Assets, die Dokumentation, die Branches und die bisherigen Commits.

Die bestehende Website enthält bereits:

- Eine interaktive 3D-Wohnung.
- Einen individuellen Wohnungsgrundriss.
- Frei bewegliche Kameras.
- Interaktive Möbel und Gegenstände.
- Ein 3D-Spieleregal mit 58 fotografierten Nintendo-Spielehüllen.
- Eine 92 Sekunden lange Wohnungstour aus der Ich-Perspektive.
- Ein Wohnungsmenü mit acht Bereichen.
- Einen persönlichen Fotokalender.
- Ein Fotoalbum.
- Einen Liebes-Countdown.
- Einen Plattenspieler.
- Spotify-Integration.
- Filmabende und Lagerfeuer.
- Minispiele und Brettspiele.
- Date-Ideen und Kochideen.
- Einen Garten mit Kühen und Nilpferden.
- Jahreszeiten, Beleuchtung und Wettereffekte.

Beginne ausdrücklich NICHT wieder von vorne.

Nutze den tatsächlich vorhandenen Entwicklungsstand als Grundlage.

---

2. ÜBERGEORDNETES ZIEL

Entwickle die bestehende Website zu einer persönlichen, browserbasierten Lebenssimulation für Daria und Nils.

Die Anwendung soll drei vollständig unterschiedliche, hochwertige und interaktive 3D-Welten enthalten:

1. Eine möglichst originalgetreue Annäherung an den Grafikstil und die Spielmechaniken von Die Sims 4.
2. Die bisherige, bereits entwickelte 3D-Traumwohnung.
3. Eine möglichst originalgetreue Annäherung an den Grafikstil und die Spielmechaniken von Minecraft.

Alle drei Welten sollen jederzeit über ein gemeinsames Menü erreichbar sein.

Es handelt sich nicht um drei unabhängige Websites, sondern um drei Darstellungs- und Spielwelten innerhalb einer gemeinsamen Anwendung.

Die jeweiligen Spiele dienen als zentrale visuelle und funktionale Qualitätsmaßstäbe. Verwende eigene oder rechtmäßig lizenzierte Modelle, Texturen, Sounds, Animationen und Benutzeroberflächen. Extrahiere keine geschützten Originaldateien aus den Spielen.

Die Anwendung soll nicht wie eine gewöhnliche Website mit einigen 3D-Effekten aussehen, sondern wie ein eigenständiges, hochwertiges Videospiel.

---

PHASE 1 – ANALYSE UND SICHERUNG

Analysiere ausführlich:

- Die aktuelle Website.
- Die bestehende 3D-Engine.
- Alle vorhandenen Modelle und Texturen.
- Die Softwarearchitektur.
- Sämtliche persönlichen Inhalte.
- Das bestehende Spieleregal.
- Die Kamerasteuerung.
- Die bisherigen Animationen.
- Die vorhandenen automatisierten Tests.
- Die aktuelle Performance.

Erstelle vor größeren Änderungen eine vollständige Sicherung.

Lege einen separaten Entwicklungsbranch an, beispielsweise:

"feature/multiverse-v3"

Die bisherige Website muss jederzeit wiederherstellbar sein.

Untersuche anschließend öffentlich verfügbare Gameplay-Videos, Screenshots und technische Informationen zu Die Sims 4 und Minecraft.

Erstelle daraus einen konkreten Entwicklungsplan mit technischen Abhängigkeiten, Qualitätsanforderungen und nachvollziehbaren Meilensteinen.

Setze diesen Plan anschließend tatsächlich um.

---

PHASE 2 – GEMEINSAME SOFTWAREARCHITEKTUR

Entwickle eine modulare Architektur, die alle drei Welten unterstützt.

Trenne insbesondere:

- Persönliche Inhalte
- Spielstände
- Charakterdaten
- Inventare
- Interaktionslogik
- Spielmechaniken
- Zeitsteuerung
- Raumdaten
- Objektdefinitionen
- Benutzeroberflächen
- Rendering
- Modelle
- Texturen
- Animationen
- Weltenspezifische Funktionen

Verwende gemeinsame Datenmodelle für Funktionen, die in allen drei Welten verfügbar sein sollen.

Ein Sofa soll beispielsweise in allen drei Welten dieselbe grundlegende Funktion besitzen, aber jeweils ein eigenes Modell, eine eigene Darstellung und passende Animationen verwenden.

Entwickle eine zentrale Schnittstelle für die unterschiedlichen Welten.

Vermeide unnötige Duplikate im Quellcode.

Berücksichtige, dass später weitere Welten und Grafikstile hinzugefügt werden können.

---

PHASE 3 – WELTENAUSWAHL UND STILWECHSEL

Entwickle ein hochwertiges Weltenauswahlmenü.

Die drei Welten erhalten zunächst folgende Namen:

- Traumleben – Sims-Welt
- Unser Zuhause – Klassische Welt
- Blockabenteuer – Minecraft-Welt

Das Menü soll animierte Vorschauen oder echte gerenderte Szenen der jeweiligen Welt zeigen.

Implementiere:

- Auswahl der bevorzugten Startwelt.
- Jederzeit erreichbaren Weltenwechsel.
- Flüssige Übergangsanimationen.
- Ladeanimationen.
- Automatische Speicherung vor einem Wechsel.
- Wiederherstellung des letzten Spielstands.
- Separate Grafikeinstellungen für jede Welt.
- Eine gemeinsame Übersicht über persönliche Inhalte.

Der Wechsel darf keine persönlichen Inhalte löschen.

Synchronisiere, soweit sinnvoll:

- Charaktere
- Kleidungsauswahl
- Fotoalben
- Kalender
- Musik
- Lieblingsspiele
- Persönliche Einstellungen
- Beziehungen
- Fortschritte
- Freigeschaltete Inhalte

Weltenspezifische Bauwerke, Einrichtungen und Inventare sollen separat gespeichert werden, wenn eine direkte Übertragung technisch oder spielerisch nicht sinnvoll ist.

Behalte beispielsweise den individuellen Baufortschritt der Minecraft-Welt unabhängig von der Einrichtung der Sims-Welt.

Lade immer nur die tatsächlich benötigten 3D-Assets und entlade nicht mehr benötigte Ressourcen.

---

PHASE 4 – DIE BISHERIGE 3D-WELT ERHALTEN

Die bisherige 3D-Traumwohnung muss vollständig erhalten bleiben.

Sie ist eine eigenständige, dauerhaft auswählbare Welt.

Behalte insbesondere:

- Den bisherigen Grafikstil.
- Die vorhandenen Möbelmodelle.
- Die Raumaufteilung.
- Die bisherigen Farben.
- Die bestehenden Materialien.
- Die bisherigen Animationen.
- Die Kamerafahrten.
- Die Beleuchtung.
- Die persönlichen Gegenstände.
- Die bisherige Gartenlandschaft.
- Das vollständige Nintendo-Spieleregal.

Verändere das visuelle Erscheinungsbild dieser Welt nicht grundlegend.

Technische Verbesserungen, Fehlerbehebungen und Performanceoptimierungen sind ausdrücklich erwünscht, solange der ursprüngliche Charakter erhalten bleibt.

Ergänze nach Möglichkeit die neuen Charaktere und gemeinsamen Interaktionssysteme in einer zum bisherigen Grafikstil passenden Form.

Die ursprüngliche Welt muss auch ohne Charaktersteuerung weiterhin wie bisher funktionieren.

---

PHASE 5 – SIMS-WELT: VISUELLE QUALITÄT

Entwickle eine vollständig neue Darstellung der Wohnung, die sich visuell so eng wie technisch und rechtlich möglich an Die Sims 4 orientiert.

Die Sims 4 ist nicht nur eine grobe Inspiration, sondern der zentrale Qualitätsmaßstab dieser Welt.

Analysiere und berücksichtige:

- Modellierungsqualität
- Charakteristische Proportionen
- Stilisierte Materialien
- Farbgebung
- Beleuchtung
- Schatten
- Vegetation
- Kameraperspektive
- Architektur
- Möbelgestaltung
- Charakterdesign
- Animationen
- Benutzeroberfläche
- Spielgefühl

Vermeide:

- Primitive geometrische Platzhalter.
- Detailarme Möbel.
- Unnatürlich kantige Oberflächen.
- Einfarbige, sterile Räume.
- Generische KI-Ästhetik.
- Unpassende Größenverhältnisse.
- Unnatürliche Beleuchtung.
- Eine bloße Nachahmung durch einfache Farbänderungen.

Erstelle oder integriere hochwertige, rechtmäßig lizenzierte 3D-Modelle.

Überarbeite sämtliche Einrichtungsgegenstände:

- Sofas und Sessel
- Betten und Bettwäsche
- Kissen und Decken
- Schränke und Regale
- Fernseher
- Computer
- Spielekonsolen
- Küchenmöbel
- Küchengeräte
- Badezimmerausstattung
- Pflanzen
- Teppiche
- Lampen
- Fenster
- Türen
- Vorhänge
- Dekorationsgegenstände
- Bücher
- Plattenspieler
- Terrasse
- Gartenmöbel

Jeder Raum soll wie ein individuell eingerichteter Raum aus einem hochwertigen Lebenssimulationsspiel aussehen.

Behalte den bisherigen persönlichen Wohnungsgrundriss als Ausgangspunkt bei.

---

PHASE 6 – SIMS-WELT: RENDERING UND BELEUCHTUNG

Entwickle eine hochwertige Rendering-Pipeline.

Implementiere, soweit technisch sinnvoll:

- Physically Based Rendering
- Ambient Occlusion
- Weiche dynamische Schatten
- Kontaktverschattung
- Realistische Lichtreflexionen
- Normal Maps
- Roughness Maps
- Hochwertige Materialtexturen
- Environment Maps
- Antialiasing
- Tone Mapping
- Dezentes Bloom
- Transparenzeffekte
- Indirekte Beleuchtung
- Dynamische Lichtquellen
- Adaptive Grafikqualität

Die Wohnung soll tagsüber natürlich und freundlich wirken.

Nachts soll eine warme, gemütliche Atmosphäre entstehen.

Berücksichtige die charakteristische stilisierte Ästhetik von Die Sims 4.

Vermeide übertriebene Effekte und unnötigen Fotorealismus.

---

PHASE 7 – SIMS-WELT: KAMERASYSTEM

Implementiere ein professionelles Kamerasystem mit:

- Frei drehbarer Kamera.
- Stufenlosem Zoom.
- Verschieben der Kamera.
- Isometrischer Perspektive.
- Vogelperspektive.
- Nahansichten.
- Automatischen Kamerafahrten.
- Weichen Übergängen.
- Bewegungsträgheit.
- Kollisionsvermeidung.
- Raumfokussierung.
- Ich-Perspektive.
- Charakterverfolgung.

Implementiere verschiedene Wanddarstellungen:

- Alle Wände sichtbar.
- Teilweise ausgeblendete Wände.
- Abgesenkte Wände.
- Automatisches Ausblenden störender Wände.

Die Steuerung soll mit Maus, Tastatur, Touchscreen und möglichst auch Controller funktionieren.

---

PHASE 8 – CHARAKTEREDITOR

Der Charaktereditor ist eine zentrale Funktion des gesamten Projekts.

Entwickle einen umfangreichen Charaktereditor, der sich funktional am Erstelle-einen-Sim-Modus von Die Sims 4 orientiert.

Daria und Nils sollen ihre eigenen Charaktere erstellen und individuell gestalten können.

Implementiere:

Gesicht

- Gesichtsform
- Augenform
- Augenfarbe
- Augenbrauen
- Nasenform
- Mundform
- Lippen
- Ohren
- Hautfarbe
- Sommersprossen
- Gesichtsdetails
- Make-up
- Bartvarianten

Körper

- Körpergröße
- Körperbau
- Schulterbreite
- Körperproportionen
- Muskeldefinition

Haare

- Verschiedene Frisuren
- Haarfarben
- Haarlängen
- Unterschiedliche Haarstrukturen

Kleidung

- Oberteile
- Hosen
- Kleider
- Röcke
- Schuhe
- Jacken
- Schlafkleidung
- Sportkleidung
- Festliche Kleidung
- Winterkleidung
- Accessoires
- Brillen
- Schmuck

Persönlichkeit

Ermögliche die Auswahl verschiedener Charaktereigenschaften, beispielsweise:

- Romantisch
- Sportlich
- Kreativ
- Tierlieb
- Abenteuerlustig
- Gemütlich
- Verspielt
- Musikliebend
- Kochbegeistert
- Gaming-begeistert

Persönlichkeitseigenschaften sollen optional das autonome Verhalten beeinflussen.

Bedienung

Implementiere:

- Frei drehbare Charaktervorschau.
- Nahansicht des Gesichts.
- Ganzkörperansicht.
- Kategorien.
- Farbwahl.
- Zufallsgenerator.
- Speichern.
- Bearbeiten.
- Mehrere Outfits.
- Zurücksetzen einzelner Einstellungen.

Persönliche Gesichtszüge sollen auf Wunsch anhand später bereitgestellter Referenzbilder angenähert werden können.

Verwende keine erfundenen persönlichen Merkmale als angeblich realistische Darstellung.

Weltenübergreifende Charaktere

Erstelle für jeden Charakter drei stilistisch passende Darstellungen:

1. Einen hochwertigen stilisierten Charakter für die Sims-Welt.
2. Einen zur bisherigen Wohnung passenden Miniaturcharakter.
3. Einen individuell gestaltbaren Minecraft-Blockcharakter.

Alle drei Darstellungen sollen auf gemeinsamen Charakterdaten basieren.

Haarfarbe, Kleidung, Name und Persönlichkeit sollen beim Weltenwechsel möglichst wiedererkennbar bleiben.

---

PHASE 9 – CHARAKTERANIMATIONEN

Implementiere ein professionelles Rigging- und Animationssystem.

Die Charaktere sollen sich glaubwürdig durch die Wohnung bewegen und Gegenstände tatsächlich benutzen können.

Erstelle oder integriere Animationen für:

- Stehen
- Gehen
- Laufen
- Drehen
- Hinsetzen
- Aufstehen
- Schlafen
- Aufwachen
- Lesen
- Essen
- Trinken
- Kochen
- Duschen
- Zähneputzen
- Tanzen
- Winken
- Lachen
- Umarmen
- Händchenhalten
- Küssen
- Kuscheln
- Spielen
- Gartenarbeit
- Tierinteraktionen

Implementiere:

- Animation Blending
- Inverse Kinematics, soweit sinnvoll
- Interaktionspositionen
- Navigation Mesh
- Pathfinding
- Kollisionsvermeidung
- Animationsübergänge
- Aktionswarteschlangen

Verhindere, dass Charaktere durch Möbel laufen, in Gegenständen stecken oder unnatürlich über den Boden gleiten.

Gemeinsame Animationen müssen räumlich und zeitlich aufeinander abgestimmt sein.

---

PHASE 10 – SIMS-WELT: LIVE-MODUS

Entwickle einen vollständigen, optionalen Live-Modus.

Implementiere:

- Auswahl des aktiven Charakters.
- Klickbasierte Bewegungssteuerung.
- Kontextabhängige Interaktionen.
- Aktionswarteschlangen.
- Autonome Aktivitäten.
- Tagesabläufe.
- Charakterbeziehungen.
- Gemeinsame Aktivitäten.
- Emotionen.
- Stimmungen.
- Persönlichkeitsabhängiges Verhalten.

Ergänze ein optionales Bedürfnissystem:

- Hunger
- Energie
- Hygiene
- Spaß
- Sozialbedürfnis
- Harndrang

Implementiere eine Zeitsteuerung mit:

- Pause
- Normaler Geschwindigkeit
- Doppelter Geschwindigkeit
- Beschleunigtem Zeitablauf

Die Simulation soll entspannend sein.

Es soll keine Verpflichtung bestehen, Bedürfnisse regelmäßig zu erfüllen.

Autonomie, Bedürfnisse und Zeitablauf müssen vollständig deaktivierbar sein.

Implementiere zusätzlich einen freien Sandbox-Modus ohne negative Konsequenzen.

---

PHASE 11 – INTERAKTIVE GEGENSTÄNDE

Mache möglichst viele Gegenstände tatsächlich benutzbar.

Beim Anklicken eines Gegenstandes soll ein kontextabhängiges Interaktionsmenü erscheinen, das sich funktional an Die Sims 4 orientiert.

Beispiele:

Sofa

- Hinsetzen
- Entspannen
- Kuscheln
- Fernsehen
- Filmabend starten

Bett

- Schlafen
- Entspannen
- Lesen
- Kuscheln
- Fotoalbum ansehen

Kühlschrank

- Essen auswählen
- Snack zubereiten
- Kochideen anzeigen

Herd

- Gemeinsam kochen
- Rezept auswählen
- Kochanimation starten

Fernseher

- Filmabend
- Lagerfeuer
- Videos ansehen

Plattenspieler

- Musik abspielen
- Schallplatte wechseln
- Gemeinsam tanzen
- Spotify öffnen

Spielekonsole

- Spiele auswählen
- Spieleregal öffnen
- Gemeinsam spielen

Badezimmer

- Duschen
- Hände waschen
- Zähneputzen

Pflanzen

- Gießen
- Pflegen
- Einpflanzen

Türen und Fenster

- Öffnen
- Schließen

Lampen

- Ein- und ausschalten
- Helligkeit ändern
- Lichtfarbe ändern

Tiere

- Beobachten
- Füttern
- Streicheln
- Mit ihnen spielen
- Fotos ansehen
- Tierquiz starten

Alle Interaktionen sollen durch passende Animationen und visuelle Rückmeldungen unterstützt werden.

---

PHASE 12 – SIMS-WELT: BAU- UND KAUFMODUS

Entwickle einen umfangreichen Bau- und Einrichtungsmodus.

Dieser soll ermöglichen:

- Möbel auswählen.
- Möbel verschieben.
- Möbel drehen.
- Möbel platzieren.
- Möbel entfernen.
- Möbel austauschen.
- Farben und Materialien ändern.
- Wände gestalten.
- Wände hinzufügen und entfernen.
- Bodenbeläge ändern.
- Fenster und Türen platzieren.
- Dekoration platzieren.
- Beleuchtung verändern.
- Pflanzen hinzufügen.
- Räume individuell einrichten.
- Die Wohnung erweitern.

Implementiere:

- Platzierungsraster.
- Freie Platzierung.
- Kollisionsprüfung.
- Rückgängig-Funktion.
- Wiederholen-Funktion.
- Möbelkatalog.
- Kategorien.
- Suchfunktion.
- Objektvorschau.
- Materialvarianten.
- Speicherung eigener Einrichtungen.

Ergänze einen Kreativmodus mit unbegrenzt verfügbaren Möbeln.

Es sollen keine echten Käufe, Mikrotransaktionen oder kostenpflichtigen Spielinhalte erforderlich sein.

Die ursprüngliche Wohnung muss jederzeit wiederherstellbar sein.

---

PHASE 13 – MINECRAFT-WELT: VISUELLES DESIGN

Entwickle eine zusätzliche, vollständig interaktive Minecraft-inspirierte Welt.

Diese Welt soll sich nicht auf einige würfelförmige Möbel beschränken.

Ziel ist eine hochwertige, eigenständige Voxel-Sandbox, die sich visuell und funktional möglichst eng an Minecraft orientiert.

Analysiere insbesondere:

- Blockgrößen
- Blockproportionen
- Pixeltexturen
- Beleuchtung
- Vegetation
- Landschaftsgenerierung
- Charaktermodelle
- Kreativmodus
- Inventarsystem
- Bausystem
- Kameraperspektiven
- Benutzeroberfläche
- Interaktionsmechaniken

Erstelle eine Blockversion unserer bestehenden Traumwohnung.

Übertrage dabei:

- Den Wohnungsgrundriss.
- Das Wohnzimmer.
- Das Schlafzimmer.
- Die Küche.
- Das Badezimmer.
- Die Gaming-Ecke.
- Die Leseecke.
- Den Flur.
- Die Terrasse.
- Den Garten.

Erstelle passende Blockvarianten aller wichtigen Möbel und persönlichen Gegenstände.

Verwende hochwertige, selbst erstellte oder rechtmäßig lizenzierte Pixeltexturen.

Ergänze optionale Shader-Effekte:

- Dynamische Schatten
- Sonnenlicht
- Mondlicht
- Animiertes Wasser
- Bewegtes Gras
- Bewegte Blätter
- Atmosphärischer Nebel
- Wolken
- Sonnenaufgänge
- Sonnenuntergänge
- Leuchtende Gegenstände

Die Welt soll auch ohne aufwendige Shader flüssig funktionieren.

---

PHASE 14 – MINECRAFT-WELT: SPIELMECHANIKEN

Entwickle eine tatsächlich spielbare Voxel-Welt.

Implementiere:

- Blockbasierte Weltgeometrie.
- Platzieren von Blöcken.
- Entfernen von Blöcken.
- Blockauswahl.
- Inventar.
- Schnellzugriffsleiste.
- Ich-Perspektive.
- Third-Person-Perspektive.
- Bewegung mit WASD.
- Springen.
- Rennen.
- Schleichen.
- Fliegen im Kreativmodus.
- Schwerkraft.
- Kollisionsprüfung.
- Reichweitenbegrenzung für Interaktionen.
- Blockmarkierung.
- Speichern und Laden der Welt.

Entwickle verschiedene Blockkategorien:

- Holz
- Stein
- Erde
- Gras
- Sand
- Glas
- Beton
- Wolle
- Pflanzen
- Lichtquellen
- Wasser
- Dekoration
- Möbel

Ergänze funktionale Gegenstände:

- Türen
- Falltüren
- Schalter
- Lampen
- Betten
- Truhen
- Öfen
- Werkbänke
- Schilder
- Bilderrahmen

Implementiere einen vollständigen Kreativmodus als primären Spielmodus.

Daria und Nils sollen gemeinsam ihre Traumwohnung umbauen, erweitern und neue Gebäude errichten können.

Die Welt darf nicht nur aus einer statischen, vorgebauten Wohnung bestehen.

---

PHASE 15 – MINECRAFT-WELT: LANDSCHAFT UND ABENTEUER

Erweitere die Umgebung zu einer erkundbaren Blockwelt.

Ergänze:

- Wälder
- Wiesen
- Seen
- Flüsse
- Berge
- Strände
- Höhlen
- Blumenfelder
- Kleine Inseln
- Unterschiedliche Biome

Entwickle ein effizientes Chunk-System mit bedarfsgerechtem Laden der Umgebung.

Implementiere eine reproduzierbare Weltgenerierung über Seeds, sofern dies technisch sinnvoll ist.

Ergänze friedliche Aktivitäten:

- Erkunden
- Gartenarbeit
- Angeln
- Sammeln
- Crafting
- Bauen
- Dekorieren
- Tierhaltung
- Schatzsuche
- Gemeinsame kleine Aufgaben

Ein optionaler Überlebensmodus kann später ergänzt werden.

Die friedliche, kreative Spielweise hat zunächst Vorrang.

Es sollen keine Gegner oder gefährlichen Situationen notwendig sein, um Fortschritte zu erzielen.

---

PHASE 16 – MINECRAFT-WELT: CHARAKTERE UND TIERE

Erstelle Minecraft-inspirierte Blockversionen von Daria und Nils.

Implementiere:

- Individuelle Skins.
- Anpassbare Haare.
- Anpassbare Kleidung.
- Verschiedene Farben.
- Geh- und Laufanimationen.
- Sprunganimationen.
- Sitzanimationen.
- Schlafanimationen.
- Interaktionen mit Gegenständen.
- Einfache gemeinsame Animationen.

Die Charaktere sollen auf den gemeinsamen Daten des Charaktereditors basieren.

Ergänze animierte Tiere:

- Kühe
- Nilpferde
- Schafe
- Schweine
- Hühner
- Katzen
- Hunde
- Pferde

Kühe und Nilpferde sollen einen besonders liebevoll gestalteten Bereich erhalten.

Ermögliche:

- Tiere füttern.
- Tiere beobachten.
- Tiere benennen.
- Tiere streicheln.
- Gehege bauen.
- Tierfotos und Informationen ansehen.

---

PHASE 17 – MINECRAFT-WELT: PERSÖNLICHE FUNKTIONEN

Übertrage sämtliche persönlichen Website-Funktionen sinnvoll in die Blockwelt.

Beispiele:

- Ein interaktiver Kalenderblock öffnet den Fotokalender.
- Ein Bilderrahmen öffnet das Fotoalbum.
- Eine Jukebox oder ein Plattenspieler öffnet die Musiksammlung.
- Ein Fernseher öffnet Filmabende und Lagerfeuer.
- Eine Spielekonsole öffnet die Spieleauswahl.
- Ein Bücherregal öffnet Date-Ideen.
- Eine Küche öffnet Kochideen.
- Ein besonderes Herz öffnet den Liebes-Countdown.
- Tiere öffnen die Tierwelt und das Tierquiz.

Erstelle auch eine Minecraft-Version des Nintendo-Spieleregals.

Die Regalstruktur darf blockartig gestaltet sein, aber die fotografierten Originalcover müssen erhalten bleiben.

Beim Herausnehmen eines Spiels soll weiterhin eine detaillierte, frei drehbare 3D-Spielehülle angezeigt werden können.

Die persönlichen Fotos dürfen nicht durch generierte Pixelbilder ersetzt werden.

---

PHASE 18 – GEMEINSAME AKTIVITÄTEN UND MULTIPLAYER

Die Website ist in erster Linie ein gemeinsames Projekt für Daria und Nils.

Entwickle daher Möglichkeiten für gemeinsame Aktivitäten.

Implementiere zunächst:

- Steuerung beider Charaktere.
- Wechsel zwischen den Charakteren.
- Gemeinsame Aktionen.
- Gemeinsames Kochen.
- Gemeinsame Filmabende.
- Gemeinsames Musikhören.
- Gemeinsames Tanzen.
- Gemeinsames Spielen.
- Gemeinsame Gartenarbeit.
- Gemeinsames Erkunden.
- Gemeinsames Bauen in der Minecraft-Welt.

Untersuche anschließend die technische Machbarkeit eines echten Online-Multiplayers für zwei Personen.

Ziel wäre:

- Zwei unterschiedliche Geräte.
- Gleichzeitiger Aufenthalt in derselben Welt.
- Individuelle Charaktersteuerung.
- Synchronisierte Bewegungen.
- Synchronisierte Objektinteraktionen.
- Gemeinsame Bauprojekte.
- Gemeinsame Spielstände.
- Private Räume.
- Einladungen oder Raumcodes.

Bevorzuge kostenlose oder lokal betreibbare Lösungen.

Beachte, dass GitHub Pages selbst keine serverseitige Multiplayer-Logik ausführen kann.

Entwickle zunächst eine geeignete Architektur und implementiere eine tatsächlich funktionierende Lösung, sofern dies mit den verfügbaren Ressourcen möglich ist.

Frage mich vor der Nutzung kostenpflichtiger Dienste oder vor der Übertragung persönlicher Daten an neue externe Anbieter.

Behaupte nicht, dass Multiplayer funktioniert, wenn lediglich eine Benutzeroberfläche dafür existiert.

---

PHASE 19 – SCHUTZ ALLER PERSÖNLICHEN FUNKTIONEN

Keine der bisherigen persönlichen Funktionen darf verloren gehen.

Erhalte vollständig:

- Den Fotokalender mit 365 Bildern.
- Die Schaltjahrfunktion.
- Den Liebes-Countdown zum 18. August.
- Das persönliche Fotoalbum.
- Die Spotify-Playlist.
- Die sechs lokalen Musikdateien und ihre Begleittexte.
- Den Plattenspieler.
- Die Filmabend-Funktion.
- Die Lagerfeuer-Videos.
- Die zwölf Date-Ideen.
- Die zwölf Kochideen.
- Die Brettspiele.
- Die Minispiele.
- Die Spieleauswahl.
- Die Tierwelt.
- Die Kühe und Nilpferde.
- Das Tierquiz.
- Die Jahreszeiten.
- Die Wettereffekte.
- Die Wohnungstour.
- Die bisherige Navigation.

Alle persönlichen Inhalte sollen zentral verwaltet und aus jeder Welt erreichbar sein.

BESONDERS WICHTIG: DAS NINTENDO-SPIELEREGAL

Das bereits entwickelte Spieleregal enthält 58 fotografierte Original-Spielehüllen:

- 10 Wii-U-Spiele.
- 13 Wii-Spiele.
- 30 Nintendo-Switch-Spiele.
- 5 Nintendo-Switch-2-Spiele.

Erhalte vollständig:

- Originale Vorderseiten.
- Originale Rückseiten.
- Originale Spielrücken.
- Die hochauflösenden Cover.
- Die individuellen Regalpositionen.
- Die Konsolenzuordnung.
- Die Suchfunktion.
- Die Filter.
- Die Animation zum Herausnehmen.
- Das Drehen der Hüllen.
- Das Zoomen.
- Das Zurückstellen der Hüllen.
- Die bestehende Texturverwaltung.

Ersetze diese Fotos niemals durch KI-generierte Cover oder generische Platzhalter.

Das Spieleregal soll in allen drei Welten erreichbar sein.

Die ursprüngliche Detailqualität der einzelnen Spielehüllen muss erhalten bleiben.

---

PHASE 20 – GARTEN, WETTER UND JAHRESZEITEN

Entwickle für jede Welt einen passenden Außenbereich.

Ergänze:

- Hochwertige Bäume.
- Pflanzen.
- Blumenbeete.
- Animiertes Gras.
- Wasseroberflächen.
- Gartenmöbel.
- Gartenbeleuchtung.
- Schmetterlinge.
- Glühwürmchen.
- Animierte Kühe.
- Animierte Nilpferde.
- Wolken.
- Sonnenaufgänge.
- Sonnenuntergänge.
- Regen.
- Schnee.
- Nebel.
- Jahreszeiten.

Erhalte und erweitere die bisherigen saisonalen Besonderheiten:

- Weihnachten.
- Halloween.
- Valentinstag.
- Jahrestag am 18. August.
- Weitere persönliche Ereignisse.

Die Umgebung soll sich lebendig anfühlen.

Jede Welt erhält eine zum jeweiligen Grafikstil passende Darstellung dieser Effekte.

---

PHASE 21 – BENUTZEROBERFLÄCHE

Entwickle eine hochwertige Benutzeroberfläche für jede Welt.

Gemeinsames Hauptmenü

- Weltenauswahl
- Charaktereditor
- Persönliche Inhalte
- Spielstände
- Einstellungen
- Grafikoptionen
- Steuerung
- Vollbildmodus

Sims-Welt

- Charakterporträts
- Aktionswarteschlange
- Bedürfnisse
- Emotionen
- Zeitsteuerung
- Kontextmenüs
- Kamerasteuerung
- Bau- und Kaufmodus
- Möbelkatalog

Klassische Welt

- Erhalte die bisherige Navigation.
- Ergänze einen optionalen Charaktermodus.
- Ergänze den Weltenwechsel.
- Behalte das bisherige Erscheinungsbild.

Minecraft-Welt

- Inventar
- Schnellzugriffsleiste
- Blockauswahl
- Kreativmenü
- Crafting
- Charakteransicht
- Perspektivenwechsel
- Spielmodusauswahl

Die jeweiligen Benutzeroberflächen sollen funktional zu ihren Vorbildern passen, aber eigenständig gestaltet werden.

Vermeide typische KI-Webdesign-Muster:

- Übermäßig viele Karten.
- Unnötige Farbverläufe.
- Riesige Überschriften.
- Übertriebene Rundungen.
- Unnötige Textboxen.
- Generische Symbole ohne Funktion.

Die Benutzeroberfläche soll sich wie die Oberfläche eines professionellen Videospiels anfühlen.

---

PHASE 22 – SOUND UND MUSIK

Entwickle ein passendes Audiosystem.

Ergänze:

- Schritte auf unterschiedlichen Untergründen.
- Türgeräusche.
- Schaltergeräusche.
- Umgebungsgeräusche.
- Vogelstimmen.
- Regen.
- Wind.
- Wasser.
- Tiergeräusche.
- Kaminfeuer.
- Kochgeräusche.
- Blockplatzierungsgeräusche.
- Blockabbaugeräusche.
- Dezente Menügeräusche.

Verwende eigene oder rechtmäßig lizenzierte Sounds.

Implementiere getrennte Lautstärkeregler für:

- Musik
- Umgebung
- Effekte
- Benutzeroberfläche

Erhalte sämtliche bisherigen persönlichen Musikfunktionen.

Beachte die technischen Einschränkungen von Spotify und YouTube.

---

PHASE 23 – SPEICHERSYSTEM

Entwickle ein robustes Speichersystem.

Speichere:

- Charaktere.
- Charaktereinstellungen.
- Outfits.
- Beziehungen.
- Persönliche Einstellungen.
- Bevorzugte Welt.
- Kamerapositionen.
- Spielstände.
- Möbelpositionen.
- Individuelle Einrichtungen.
- Minecraft-Bauwerke.
- Minecraft-Inventare.
- Freigeschaltete Inhalte.
- Grafikoptionen.

Implementiere:

- Automatische Speicherung.
- Manuelle Speicherung.
- Mehrere Spielstände.
- Export von Spielständen.
- Import von Spielständen.
- Versionskompatibilität.
- Wiederherstellung beschädigter Speicherstände, soweit möglich.

Verwende geeignete lokale Speichertechniken wie IndexedDB.

Entwickle optional eine sichere Synchronisierung zwischen Geräten.

Speichere keine persönlichen Fotos oder sensiblen Daten bei neuen externen Diensten ohne meine Zustimmung.

---

PHASE 24 – TECHNISCHE OPTIMIERUNG

Die Website soll weiterhin möglichst über GitHub Pages oder eine vergleichbare kostenlose Hosting-Lösung funktionieren.

Optimiere für:

- Desktop-PCs
- Laptops
- Smartphones
- Tablets
- Philips Smart-TVs, soweit deren Browser die benötigten Funktionen unterstützt

Berücksichtige:

- Maus und Tastatur.
- Touchscreen.
- Controller.
- Fernbedienung, soweit technisch möglich.

Verwende geeignete Techniken:

- GLTF und GLB
- Komprimierte Texturen
- KTX2
- Mesh-Kompression
- Instanced Rendering
- Level of Detail
- Frustum Culling
- Occlusion Culling, soweit sinnvoll
- Lazy Loading
- Texture Atlases
- Adaptive Auflösung
- Effiziente Animationen
- Web Workers
- Chunk-Systeme
- Greedy Meshing für die Voxel-Welt
- Effiziente Speicherverwaltung

Implementiere Grafikstufen:

- Niedrig
- Mittel
- Hoch
- Ultra
- Automatisch

Die drei Welten dürfen nicht gleichzeitig vollständig im Arbeitsspeicher geladen sein.

Optimiere Ladezeiten und Speicherverbrauch.

Implementiere geeignete Fallbacks für schwächere Geräte.

Priorisiere auf leistungsfähigen Geräten eine hochwertige Darstellung.

---

PHASE 25 – QUALITÄTSKONTROLLE

Teste die Anwendung nach jeder größeren Entwicklungsphase tatsächlich.

Erstelle automatisierte Tests für:

- Weltenwechsel
- Kamerasteuerung
- Charaktereditor
- Charakterbewegungen
- Animationen
- Pathfinding
- Objektinteraktionen
- Bedürfnissystem
- Bau- und Kaufmodus
- Minecraft-Bausystem
- Inventar
- Chunk-System
- Speicherung
- Spieleregal
- Fotokalender
- Musik
- Navigation
- Mobile Darstellung
- Performance
- Fehlerfreiheit

Erstelle regelmäßig echte Browser-Screenshots.

Vergleiche die Sims-Welt mit öffentlich verfügbaren Referenzbildern aus Die Sims 4.

Vergleiche die Minecraft-Welt mit öffentlich verfügbaren Referenzbildern aus Minecraft.

Vergleiche die klassische Welt mit Screenshots der bisherigen Website.

Bewerte kritisch:

- Modellqualität
- Materialqualität
- Beleuchtung
- Schatten
- Animationen
- Charakterdesign
- Raumgestaltung
- Benutzeroberfläche
- Spielmechaniken
- Bedienbarkeit
- Performance
- Visuelle Ähnlichkeit zum jeweiligen Vorbild

Verwende für die Bewertung nachvollziehbare Kriterien.

Unterscheide klar zwischen implementierten, getesteten, teilweise funktionierenden und noch nicht umgesetzten Funktionen.

Verbessere erkannte Schwächen iterativ.

Eine Funktion gilt nicht als fertig, nur weil ein entsprechender Button existiert.

---

PHASE 26 – ENTWICKLUNGSPRIORITÄTEN

Arbeite in sinnvoller Reihenfolge.

Meilenstein 1

- Repository analysieren.
- Sicherung erstellen.
- Bestehende Funktionen dokumentieren.
- Gemeinsame Softwarearchitektur entwickeln.
- Weltenauswahl implementieren.
- Klassische Welt vollständig erhalten.

Meilenstein 2

- Hochwertige Sims-Welt erstellen.
- Modelle und Materialien verbessern.
- Rendering optimieren.
- Kamerasystem entwickeln.
- Persönliche Funktionen integrieren.

Meilenstein 3

- Charaktereditor entwickeln.
- Daria und Nils erstellbar machen.
- Charakterbewegungen implementieren.
- Gegenstandsinteraktionen entwickeln.
- Live-Modus umsetzen.

Meilenstein 4

- Bau- und Kaufmodus entwickeln.
- Einrichtung speicherbar machen.
- Gemeinsame Charakteraktivitäten ergänzen.

Meilenstein 5

- Minecraft-Welt entwickeln.
- Blockwohnung erstellen.
- Blockplatzierung und Blockabbau implementieren.
- Inventar und Kreativmodus entwickeln.
- Persönliche Funktionen integrieren.

Meilenstein 6

- Minecraft-Landschaft erweitern.
- Charaktere und Tiere integrieren.
- Crafting und friedliche Aktivitäten ergänzen.

Meilenstein 7

- Weltenübergreifende Speicherung optimieren.
- Multiplayer-Möglichkeiten umsetzen.
- Performance verbessern.
- Umfangreiche Tests durchführen.
- Sämtliche Welten gestalterisch optimieren.

Jeder Meilenstein soll einen tatsächlich nutzbaren und getesteten Entwicklungsstand ergeben.

Priorisiere funktionierende Systeme gegenüber einer großen Anzahl unfertiger Funktionen.

---

PHASE 27 – SELBSTSTÄNDIGE ARBEITSWEISE

Arbeite sämtliche Phasen möglichst selbstständig ab.

Dabei gelten folgende verbindliche Regeln:

1. Analysiere den tatsächlichen aktuellen Repository-Stand.
2. Sichere die bisherige Website.
3. Erstelle einen separaten Entwicklungsbranch.
4. Entwickle tatsächlich im Quellcode.
5. Erstelle regelmäßig nachvollziehbare Commits.
6. Teste jede größere Änderung.
7. Dokumentiere Fortschritte.
8. Hinterfrage bisherige technische Entscheidungen kritisch.
9. Nutze verfügbare Werkzeuge und rechtmäßig lizenzierte Assets.
10. Frage mich ausschließlich bei wichtigen Entscheidungen.
11. Beende die Arbeit nicht bereits nach der Planung.
12. Ersetze funktionierende Features nicht durch Attrappen.
13. Entferne keine bestehenden persönlichen Inhalte.
14. Verwende keine kostenpflichtigen Dienste ohne meine Zustimmung.
15. Veröffentliche nichts ohne meine Zustimmung.
16. Führe keinen Merge in den Hauptbranch ohne meine Zustimmung durch.
17. Dokumentiere verwendete externe Assets und deren Lizenzen.
18. Vermeide unnötige Abhängigkeiten.
19. Überprüfe regelmäßig die tatsächliche grafische Qualität.
20. Bevorzuge hochwertige Modelle gegenüber primitiven Platzhaltern.
21. Führe nach Möglichkeit mehrere Verbesserungszyklen pro Entwicklungsphase durch.
22. Verändere die klassische Welt nicht grundlegend.
23. Erhalte die vollständige Funktionalität des Spieleregals.
24. Erstelle bei wichtigen Meilensteinen echte Screenshots und Testberichte.

Wenn technische Ausführungsgrenzen erreicht werden, dokumentiere den exakten Zwischenstand.

Erstelle dafür eine zentrale Datei:

"DEVELOPMENT_STATUS.md"

Diese Datei soll enthalten:

- Aktueller Meilenstein
- Abgeschlossene Aufgaben
- Aktuell bearbeitete Aufgaben
- Offene Aufgaben
- Bekannte Fehler
- Getroffene Architekturentscheidungen
- Relevante Dateipfade
- Letzter funktionierender Commit
- Ergebnisse der letzten Tests
- Unmittelbar nächste Arbeitsschritte

Bei einer späteren Fortsetzung muss anhand dieser Datei ohne erneute Grundsatzplanung weitergearbeitet werden können.

---

ABSCHLIESSENDER QUALITÄTSANSPRUCH

Mein Ziel ist ausdrücklich nicht eine einfache Website im Sims-Stil oder Minecraft-Stil.

Mein Ziel ist eine außergewöhnlich hochwertige, persönliche Lebenssimulation mit drei unterschiedlichen, vollständig interaktiven Welten.

Die Sims-Welt soll sich in Grafik, Kameraführung, Charaktereditor, Animationen, Bau- und Kaufmodus und Lebenssimulation möglichst eng an Die Sims 4 orientieren.

Die Minecraft-Welt soll sich in Grafik, Blockmechaniken, Inventar, Charaktersteuerung, Kreativmodus und Erkundung möglichst eng an Minecraft orientieren.

Die bisherige klassische Traumwohnung soll als eigenständige Welt vollständig erhalten bleiben.

Daria und Nils sollen ihre eigenen Charaktere erstellen, gestalten und in allen drei Welten wiederfinden können.

Wir sollen gemeinsam:

- Wohnen.
- Bauen.
- Einrichten.
- Kochen.
- Musik hören.
- Filme ansehen.
- Spiele auswählen.
- Tiere versorgen.
- Die Welt erkunden.
- Gemeinsame Aktivitäten erleben.

Alle bisherigen persönlichen Inhalte sollen erhalten bleiben.

Die Anwendung soll langfristig erweiterbar sein und sich wie ein eigenes kleines Videospiel anfühlen.

Priorisiere Qualität vor Geschwindigkeit.

Wenn eine Umsetzung grafisch oder funktional nicht überzeugt, überarbeite sie.

Nutze die verfügbaren technischen Möglichkeiten möglichst umfassend, ohne unnötige Kosten zu verursachen.

Beginne jetzt mit der Analyse des aktuellen GitHub-Repositorys und anschließend mit der tatsächlichen Implementierung.

Liefere nicht ausschließlich einen Entwicklungsplan.

Speichere diesen vollständigen Master-Prompt dauerhaft im GitHub-Repository unter MASTER_PROMPT.md.

Verwende folgende Dateien als dauerhaftes Projektgedächtnis:

- MASTER_PROMPT.md – sämtliche Anforderungen.
- DEVELOPMENT_STATUS.md – aktueller Entwicklungsstand.
- ROADMAP.md – alle Meilensteine und offenen Aufgaben.
- CHANGELOG.md – bisherige Änderungen.
- TEST_REPORT.md – Testergebnisse und bekannte Fehler.

Aktualisiere diese Dateien regelmäßig, damit die Entwicklung jederzeit auch in einem vollständig neuen Chat nahtlos fortgesetzt werden kann.

Wenn ich zukünftig lediglich „Weiter“ schreibe, bedeutet dies, dass du diese Dateien prüfst und die tatsächliche Entwicklung selbstständig fortsetzt.
