# Prüfbericht · Unser Zuhause 3.0

## Ausgangsstand ea027d1f

Der rekursive Git-Baum enthält 640 Dateien. Die 365 Kalenderbilder, drei persönlichen Bilder, sechs lokalen Musikdateien und 117 Regaldateien sind im Ausgangsstand verzeichnet. Der ältere 3D-Branch liegt acht Commits hinter main. Die vorhandenen fünf Playwright-Dateien und die frühere Dokumentation wurden übernommen. Frühere Ergebnisse in WOHNUNG_V2.md betreffen ausschließlich die Vorgängerversion.

Die aktuelle Arbeitsumgebung enthält einen Chromium-Starter ohne auszuführende Browserdatei. Das Öffnen lokaler Dateien im separaten Cloud-Browser ist gesperrt. Echte Browseraufnahmen stehen noch aus. Lokale Modellprüfungen und Szenenrenderings sind separat zu betrachten.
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
