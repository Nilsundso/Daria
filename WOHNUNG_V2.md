# Darias Traumwohnung 2.0

**Veröffentlichung auf `main`** · [3D-Startseite](https://nilsundso.github.io/Daria/) und [klassische Website](https://nilsundso.github.io/Daria/klassisch.html). Die bisherige Adresse `traumwohnung.html` führt zur neuen Startseite. Der letzte klassische Stand liegt auf `backup/vor-traumwohnung-a45b967`.

![Sommeransicht der Wohnung mit Garten](docs/wohnung/day.jpg)

[Nachtansicht](docs/wohnung/night.jpg) · [Wohnzimmer](docs/wohnung/living.jpg) · [Leseecke](docs/wohnung/reading.jpg) · [Küche](docs/wohnung/kitchen.jpg) · [Flur](docs/wohnung/hall.jpg) · [Gaming-Ecke](docs/wohnung/consoles.jpg) · [Garten](docs/wohnung/garden.jpg) · [Hochformat](docs/wohnung/phone.jpg)

Die Aufnahmen stammen aus dem Browser. Für die grüne Wiese wurde Sommer gewählt. Die Bilderrahmen zeigen zunächst Landschaften. Beim Besuch des Schlafzimmers oder beim Start der Tour laden die persönlichen Fotos direkt aus dem Projekt.

[Spieleregal mit 58 Nintendo-Spielen](docs/spieleregal.md) · Über **Gaming → Spieleregal** die Sammlung öffnen. Die Anleitung enthält alle Cover, die Bedienung und die Schritte zum Ergänzen neuer Titel.

## Menü und Wohnungstour

[Alle Funktionen](docs/wohnung/menue.jpg) · [Kochideen](docs/wohnung/kochideen.jpg) · [Wohnzimmer aus der Ich-Perspektive](docs/wohnung/tour.jpg)

Das Menü oben rechts zeigt acht Räume. Ein Klick auf eine Überschrift führt in den Raum, die Einträge darunter öffnen die einzelnen Funktionen. Unter „Wohnen“ bleiben die drei Spiele-Schnellzugriffe erhalten. Im Menü stehen sie zusammen unter „Gaming“.

Über **Flur → Wohnungstour** oder das Menü startet ein 92 Sekunden langer Rundgang. Während der Tour sind die Innentüren offen. Die Leertaste pausiert, die Pfeile wechseln die Station und der Zeitregler springt an eine beliebige Stelle. Bei reduzierter Bewegung startet die Tour im Stand. „Beenden“ oder Esc stellt die vorherige Ansicht mit den ursprünglichen Türstellungen wieder her.

Unter **Küche** gibt es je zwölf Date-Ideen und Rezepte für zwei. Nach einer Kategorie filtern, einen Vorschlag auswählen oder „Überrasch uns“ anklicken. Die Zufallsauswahl bleibt in der gewählten Kategorie.

Die Vorschläge stehen in [ideas.js](wohnung/ideas.js), der Kamerapfad und die Stationen in [tour.js](wohnung/tour.js). Mit laufendem lokalem Server auf Port 8111 prüft `python3 tests/navigation.py` die Navigation, die Aktionsleisten, alle Vorschläge und die Tour.

## Wohnung mit Terrasse

Die Aufteilung folgt dem Grundriss mit einem Rücksprung neben dem Bad. Zimmergrößen, Möbel und Blickwinkel sind für die spielbare Miniatur angenähert. Vom Flur geht es ins Schlafzimmer, ins Bad und in den Wohnbereich. In der kleinen Kammer stehen Regale. Der Hauswirtschaftsraum ist über „Flur“ erreichbar. Die Terrasse vor den drei Fenstertüren führt zum Fantasiegarten. Bei Nahansichten werden Wände auf der Kameraseite ausgeblendet.

Die neuen Wohnungsfotos und der Originalgrundriss wurden nur als Vorlage verwendet. Die Räume entstehen aus 3D-Geometrien. Die Rücklinks in Spielewelt, Tierwelt und beim Lagerfeuer schließen innerhalb der Wohnung das Fenster und behalten den aktuellen Blickwinkel bei. Als eigenständige Seiten führen sie zum Eingang der 3D-Wohnung.

## Lokal ausprobieren

Mit installiertem Git und Python 3 in einem freien Ordner ausführen.

```sh
git clone --branch main --single-branch --depth 1 https://github.com/Nilsundso/Daria.git Daria-Vorschau
cd Daria-Vorschau
python3 -m http.server 8111 --bind 127.0.0.1
```

[Wohnung im Browser öffnen](http://127.0.0.1:8111/traumwohnung.html). Unter Windows geht auch `py -m http.server 8111 --bind 127.0.0.1`. Ein Doppelklick auf die HTML-Datei kann an den Browserregeln für JavaScript-Module scheitern. Ein aktueller Browser mit WebGL 2 und Import Maps ist erforderlich.

- Zum Drehen ziehen, zum Verschieben rechts ziehen und zum Zoomen das Mausrad benutzen. Auf dem Handy mit einem Finger seitlich drehen und nach oben oder unten neigen. Zwei Finger verschieben und zoomen.
- Die Pfeile verschieben die Ansicht. A und D drehen, Plus und Minus zoomen, 0 setzt die Ansicht zurück.
- Die Leiste unten führt in die Räume. Die zweite Reihe zeigt die dortigen Aktionen. Auch Gegenstände, Türen und Lampen reagieren direkt.
- Oben rechts öffnet das Wettersymbol Tageszeit, Wetter, Jahreszeit und die gemeinsame Lichtsteuerung. Der Start erfolgt bei Tageslicht. „Automatisch“ folgt der lokalen Uhr in vier Phasen. Über das Menü lassen sich Auflösung, Musik, Kalender und die klassische Website erreichen.

## Funktionen und Herkunft

| Ort | Was sich ausprobieren lässt |
| --- | --- |
| Wohnzimmer | Fernseher mit Filmideen, Kerze auf dem Couchtisch, vier vorhandene Lagerfeuer-Videos, Minispiele am Couchtisch |
| Schlafzimmer | Album, lokale Fotoverwaltung, drei persönliche Bilderrahmen und Countdown zum 18. August mit eigener Anzeige am Jahrestag |
| Musik in der Leseecke | Sechs lokale MP3s mit den bisherigen Begleittexten, rotierende Platte bei lokaler Wiedergabe, separate Spotify-Playlist |
| Gaming am Schreibtisch | Spieleregal, Minispiele und Brettspiele. Die Geräte in der Wohnung öffnen weiter die jeweiligen Plattformfilter. |
| Flur | Tagesbild aus `kalender`, Sondertext am 29. Februar, Wohnungstour, Weltkarte mit Date-Ideen und Zugang zum Hauswirtschaftsraum |
| Küche und Bad | Date-Ideen, Kochideen, Regendusche, versteckte Herzen |
| Garten | Zwei Kühe, zwei Nilpferde, Schmetterlinge, Glühwürmchen, Teich, Tierfotos und Quiz. Beide Tierarten nacheinander besuchen. |

Die Jahreszeit folgt beim Start dem Gerätemonat. Farben und Schneedecke können manuell geändert werden. Im Dezember steht ein geschmückter Baum im Garten, im Oktober ein Kürbis. Am 14. Februar und am 18. August erscheint ein Herz.

Die Geometrien und Muster entstehen prozedural. Three.js r170 und drei Hilfsmodule liegen unter [wohnung/vendor](wohnung/vendor) mit der [MIT-Lizenz](wohnung/vendor/LICENSE). Für die 3D-Szene ist kein CDN erforderlich. Die bisherigen Medien und Daten blieben an ihren bisherigen Orten. Die Rechte der vorhandenen Medien wurden nicht neu geprüft.

Spotify verbindet sich nach Wahl des Players oder des externen Links. YouTube wird bei Auswahl eines Videos auf der bestehenden Lagerfeuer-Seite eingebettet. Streaming, Verfügbarkeit und Autoplay bestimmt der jeweilige Anbieter zusammen mit dem Browser. Der Schallplattenteller folgt nur der lokalen Wiedergabe. Fotos aus dem Datei-Dialog liegen wie bisher in IndexedDB. Der Speicher gehört zur jeweiligen Browser-Origin. Eine lokale Vorschau hat deshalb keinen Zugriff auf Uploads der Live-Domain. Vorhandene Bilder im öffentlichen GitHub-Repository bleiben öffentlich.

## Prüfungen

- JavaScript-Syntax mit Node, lokale Verweise in den HTML-Dateien, JPEG-Dateien mit Pillow, alle sechs MP3-Laufzeiten mit ffprobe.
- Die 365 Dateipfade einschließlich Großschreibung wurden geprüft. Der Browser verglich die Datumszuordnung für jeden Tag in 2000, 2023, 2024 und 2100 mit der erwarteten Reihenfolge. Nur der 29. Februar erhält keinen Bildpfad.
- Chromium mit Playwright und SwiftShader lud das Tagesbild, die drei Galeriebilder und spielte alle sechs Lieder an. Die Musik lief nach Schließen des Dialogs weiter.
- Die vier Gerätefilter ergaben 10 PC-, 10 Switch-, 10 Switch-2- und 7 PS5-Einträge. Dazu kamen 25 Brettspiele. Für alle 62 Einträge wurde die Coverdatei geprüft. Beide Tiergruppen enthalten jeweils zehn Bilder. Geprüft wurden auch eine Quizantwort, ein Zug im Zweispielermodus und das Vorhandensein der 16 Memory-Felder. Die Rücklinks aus Spielewelt, Tierwelt und Lagerfeuer werden mit der laufenden 3D-Szene getestet.
- Kamerafahrten, Touch-Treffer auf Fernseher und Kerze, Wischen, Pinch-Zoom, Mausrad, Tastaturverschiebung und Nacht mit Schnee wurden in Chromium getestet. Zusätzlich prüft der Test für 20 Punkte, was der Auswahlstrahl durch einen projizierten Bildschirmpunkt trifft.
- Screenshots für Desktop und simuliertes Hochformat wurden ausgewertet. Korrigiert wurden unter anderem zurückbleibende Tierschatten, ein sich sofort schließender Touch-Dialog, verdeckte Konsolen und die weiße Wiese nach einem Jahreszeitenwechsel.
- Im automatisierten Test wurden externe Requests abgefangen und die Spotify-URL sowie alle vier YouTube-Einbettungen geprüft. Ein separater HTTP-Abruf des Spotify-Embeds ergab 200. Der Netzwerkzugang zu YouTube oEmbed wurde mit HTTP 403 blockiert. Die Wiedergabe bei beiden Anbietern ist offen.

### Tests wiederholen

Den lokalen Server laufen lassen. In einem zweiten Terminal im Projektordner mit Python 3, Playwright, Pillow und Chromium ausführen. Die Umgebungsvariable `CHROMIUM` kann den Standardpfad `/usr/bin/chromium` ersetzen.

```sh
python3 tests/check.py
python3 tests/shelf.py
python3 tests/camera.py
python3 tests/objects.py
```

## Grenzen und nächste Schritte für weitere Verbesserungen

1. **Echte Geräte prüfen.** Die Touch-Tests liefen in der Emulation. Auf iOS Safari und Android Chrome Hoch- und Querformat, Pinch, Vollbild, Ton, Galerie-Upload und Wiederherstellung nach App-Wechsel prüfen. Auch Desktop-Firefox und Safari stehen aus.
2. **Rendering messen.** In der Cloud benötigte die lokale Desktop-Ansicht mit Software-WebGL rund fünf bis sieben Sekunden bis zum ersten gerenderten Bild. Die Animation war dort langsam. Das ist keine Messung auf einem echten Smartphone oder einer Hardware-GPU. Auf Zielgeräten Bildzeiten und Speicher bei Kamerafahrt, Niederschlag und Nacht erfassen. Bei Bedarf die gleichzeitigen Punktlichter und die Detailstufe kleiner Pflanzen weiter reduzieren. Die aktuelle Automatik senkt bei langen Bildzeiten die Auflösung.
3. **Grafik und Bedienung verfeinern.** Die Tiere sind stilisierte eigene Modelle mit festgelegten Laufbahnen. Die Kamera blendet Wände und bei Nahansicht der hinteren Räume die vordere Einrichtung aus. Bei extrem flachen Winkeln können Möbel und Bäume noch die Sicht verdecken. Schatten sind überwiegend statisch, die Tiere verwenden mitbewegte Kontaktschatten.
4. **Dienste testen.** In einem normalen Browser die Playlist und die vier Videos inklusive Vollbild und externem Link mit den gewünschten Konten testen. Eine vollständige Wiedergabe ist weder durch einen erfolgreichen HTTP-Abruf noch durch korrekt erzeugte Frames belegt.
5. **Rückkehr zur klassischen Ansicht.** Über das Menü „Zur klassischen Website“ wählen. Vorhandene Kapitel-Links und `?tv=1` führen ebenfalls zur klassischen Ansicht.

## Orientierung im Code

`wohnung/main.js` verwaltet Kamera, Eingabe, Licht, Wetter und Bildrate. `model.js` enthält Raumdaten und Geometrie-Bündelung mit Trefferzuordnung. `decor.js`, `house.js` und `garden.js` bauen die Spielwelt auf. `interface.js` und `home.css` steuern Navigation, Medien und Dialoge. Spiele, Tierwelt und Lagerfeuer werden jeweils von der bisherigen HTML-Seite in einem Dialog bereitgestellt. Dadurch behalten sie ihre ursprüngliche Gestaltung und Daten.
