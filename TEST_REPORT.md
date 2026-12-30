# Prüfbericht · Unser Zuhause 3.0

## Ausgangsstand ea027d1f

Der rekursive Git-Baum enthält 640 Dateien. Die 365 Kalenderbilder, drei persönlichen Bilder, sechs lokalen Musikdateien und 117 Regaldateien sind im Ausgangsstand verzeichnet. Der ältere 3D-Branch liegt acht Commits hinter main. Die vorhandenen fünf Playwright-Dateien und die frühere Dokumentation wurden übernommen. Frühere Ergebnisse in WOHNUNG_V2.md betreffen ausschließlich die Vorgängerversion.

Die aktuelle Arbeitsumgebung enthält einen Chromium-Starter ohne auszuführende Browserdatei. Das Öffnen lokaler Dateien im separaten Cloud-Browser ist gesperrt. Echte Browseraufnahmen stehen noch aus. Lokale Modellprüfungen und Szenenrenderings sind separat zu betrachten.
Vier Node-Prüfungen zur Startwelt, Migration unbekannter Versionen (Ablehnung), Wiederherstellung und Speicherzugriff bestanden.

## Innenräume und Bewegung

Acht Node-Tests bestanden. Der erste Probelauf erkannte einen vom Schreibtischstuhl versperrten Zugang zum Bett. Nach der Korrektur finden beide Figuren Routen zu allen 16 geprüften Zielen. Die Modelle wurden mit der lokalen Three.js-Version und einem Canvas in Node aufgebaut. Die klassische Szene enthält in dieser Prüfung 162 Meshes mit 248 980 Dreiecken, Traumleben mit zwei Figuren 203 Meshes mit 305 758 Dreiecken. Ohne dynamische Regalhüllen, Partikel und WebGL. Diese Zahlen sind keine Messung der Bildrate.

## Erste Integration

14 Node-Tests bestanden. Hinzu kamen drei erfolgreiche Integrationsläufe über tests/simulation/scene.mjs. DOM, WebGL-Ausgabe und Texturlader wurden für diese Tests simuliert, die Anwendungslogik, Three.js-Geometrie und Kameramatrizen ausgeführt. Die drei Bilder unter docs/welten/ sind CPU-Renderings der Szenen ohne Bedienoberfläche. Separat ließen sich alle 117 WebP-Dateien des Regals mit Pillow vollständig dekodieren.
