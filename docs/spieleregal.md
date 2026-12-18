# Die Nintendo-Sammlung in der Leseecke

Unter **Musik → Spieleregal** fährt die Kamera zur Spielereihe über dem Lesesessel. Auch ein Klick auf die Hüllen in der Wohnung oder die Aktion „Spieleregal“ unter „Wohnen“ und „Gaming“ führt dorthin. Die übrigen Regalfächer verschwinden aus der Nahansicht.

![Das Spielefach](wohnung/regal.jpg)

[Hochformat auf dem Smartphone](wohnung/regal-mobil.jpg)

## Vor der Veröffentlichung ausprobieren

In einem freien Ordner mit Git und Python 3 den Branch lokal starten.

```sh
git clone --branch feature/nintendo-spieleregal --depth 1 --single-branch https://github.com/Nilsundso/Daria.git Daria-Regal
cd Daria-Regal
python3 -m http.server 8111 --bind 127.0.0.1
```

[Wohnung lokal ansehen](http://127.0.0.1:8111/) und **Musik → Spieleregal** wählen. Unter Windows funktioniert auch `py -m http.server 8111 --bind 127.0.0.1`. Nach Übernahme in `main` und dem GitHub-Pages-Deployment ist die Sammlung auf der [bestehenden Startseite](https://nilsundso.github.io/Daria/) erreichbar.

## Eine Hülle ansehen

- Im Hochformat startet die Ansicht links bei den Wii-U-Spielen. Ziehen bewegt die Reihe seitlich. „Alle“ zeigt das ganze Fach.
- Mit der Maus über die Rücken fahren, um Titel und Konsole zu lesen. Antippen oder anklicken nimmt das Spiel heraus. Über die Suche und die Konsolenfilter lassen sich Spiele eingrenzen.
- Mit einem Finger oder der Maus die Hülle drehen. Mit zwei Fingern oder dem Mausrad zoomen. Mit zwei Fingern oder Umschalt und Ziehen den Ausschnitt verschieben.
- „Vorderseite“, „Rücken“ und „Rückseite“ richten die Hülle gerade aus. Die Pfeile und ein Wisch über den Titel wechseln zum Nachbarspiel in der Reihe.
- Per Tastatur mit ← und → auswählen, mit Eingabe herausnehmen, mit W, A, S und D drehen. Plus und Minus zoomen, 0 setzt die Ansicht zurück. Esc schließt zuerst die Suche, stellt eine Hülle zurück oder beendet die Regalansicht.
- Unter „Bedienung“ gibt es die Anleitung auch in der Wohnung.

![Mario Kart World in der Detailansicht](wohnung/huelle.jpg)

## So funktioniert das Regal

Das mittlere Fach in der zweiten Reihe von oben gehört zum bestehenden Regal in `wohnung/house.js`. Die Kamera, die Lichtquellen und die Render-Schleife der Wohnung bleiben in Gebrauch. Beim Anfahren speichert die Anwendung den Blickwinkel. In der Nahansicht beschränkt eine Kameraebene den Blick auf das Spielefach. Bei einer Änderung des Bildschirmformats berechnet die Wohnung den passenden Rückkehrblick erneut.

Die Module liegen in [wohnung/regal](../wohnung/regal). `furniture.js` gestaltet das Fach. `collection.js` enthält Titel, Konsole, Abmessungen, Farben, Texturpfade und die Position jedes Spiels. `cases.js` zeichnet alle geschlossenen Hüllen im Fach als 3D-Instanzen. Eine eigene, wiederverwendbare Geometrie zeigt beim Herausnehmen die Verschlüsse, abgerundeten Kanten, Schutzfolie und Einleger. `shelf.js` steuert Auswahl, Animation, Drehung und Kamera. Die Oberfläche steckt in `ui.js` und `shelf.css`.

[Die 58 Rücken](../assets/games/spines.webp) sind perspektivisch entzerrte Ausschnitte des gemeinsamen Regalfotos. Die Buchreihen des Fotos bleiben außen vor. Die individuellen Cover sind je 1720 Pixel hoch. Ein Teil der Lichtreflexe bleibt sichtbar, besonders auf „New Super Mario Bros. Wii“. Die Ausschnitte bewahren unter anderem die fremdsprachigen Ausgaben, Aufkleber und den Downloadhinweis auf „Split Fiction“.

Beim Start lädt `textures.js` für die Sammlung nur das gemeinsame Rückenbild. Vorder- und Rückseiten kommen paarweise bei Auswahl dazu. Der Zwischenspeicher hält höchstens sechs Covertexturen. Ältere Texturen werden freigegeben.

## Ein weiteres Spiel hinzufügen

1. Einen Ordner unter `assets/games/` im passenden Konsolenverzeichnis anlegen. Die Verzeichnisse heißen `wii-u`, `wii`, `switch` und `switch-2`.
2. Im neuen Ordner die Dateien `front.webp`, `back.webp` und `spine.webp` ablegen. Alle Bilder hochkant und ohne Hintergrund zuschneiden. Den Rücken so ausrichten, wie er im Regal steht.
3. In [collection.js](../wohnung/regal/collection.js) an der gewünschten Stelle der jeweiligen Konsole einen Eintrag ergänzen. Für den Beispielordner `assets/games/switch/mein-spiel/` lautet der Eintrag

   ```js
   ['mein-spiel', 'Mein Spiel', null],
   ```

Der erste Wert ist der Ordnername, der zweite der Titel. Der dritte Wert ist die feste Bildnummer im vorhandenen Rückenbild. Mit `null` wird stattdessen die einzelne Datei `spine.webp` verwendet. Zum Austauschen eines vorhandenen Rückens genügt es, die Datei einzufügen und dessen Nummer auf `null` zu setzen. Beim Umsortieren die bisherigen Bildnummern beibehalten. Die Reihe passt sich der verfügbaren Breite an.

## Alle 58 Hüllen in Regalreihenfolge

Die beiden Links pro Titel öffnen die in der 3D-Ansicht eingesetzten Fotos.

| Platz | Konsole | Spiel | Einleger |
| ---: | --- | --- | --- |
| 1 | Wii U | New Super Mario Bros. U | [Vorne](../assets/games/wii-u/new-super-mario-bros-u/front.webp) · [Hinten](../assets/games/wii-u/new-super-mario-bros-u/back.webp) |
| 2 | Wii U | Mario Kart 8 | [Vorne](../assets/games/wii-u/mario-kart-8/front.webp) · [Hinten](../assets/games/wii-u/mario-kart-8/back.webp) |
| 3 | Wii U | Skylanders SWAP Force | [Vorne](../assets/games/wii-u/skylanders-swap-force/front.webp) · [Hinten](../assets/games/wii-u/skylanders-swap-force/back.webp) |
| 4 | Wii U | Captain Toad: Treasure Tracker | [Vorne](../assets/games/wii-u/captain-toad/front.webp) · [Hinten](../assets/games/wii-u/captain-toad/back.webp) |
| 5 | Wii U | Nintendo Land | [Vorne](../assets/games/wii-u/nintendo-land/front.webp) · [Hinten](../assets/games/wii-u/nintendo-land/back.webp) |
| 6 | Wii U | Super Mario 3D World | [Vorne](../assets/games/wii-u/super-mario-3d-world/front.webp) · [Hinten](../assets/games/wii-u/super-mario-3d-world/back.webp) |
| 7 | Wii U | Wii Party U | [Vorne](../assets/games/wii-u/wii-party-u/front.webp) · [Hinten](../assets/games/wii-u/wii-party-u/back.webp) |
| 8 | Wii U | Skylanders Trap Team | [Vorne](../assets/games/wii-u/skylanders-trap-team/front.webp) · [Hinten](../assets/games/wii-u/skylanders-trap-team/back.webp) |
| 9 | Wii U | Hyrule Warriors | [Vorne](../assets/games/wii-u/hyrule-warriors/front.webp) · [Hinten](../assets/games/wii-u/hyrule-warriors/back.webp) |
| 10 | Wii U | Pikmin 3 | [Vorne](../assets/games/wii-u/pikmin-3/front.webp) · [Hinten](../assets/games/wii-u/pikmin-3/back.webp) |
| 11 | Wii | New Super Mario Bros. Wii | [Vorne](../assets/games/wii/new-super-mario-bros-wii/front.webp) · [Hinten](../assets/games/wii/new-super-mario-bros-wii/back.webp) |
| 12 | Wii | Mario Kart Wii | [Vorne](../assets/games/wii/mario-kart-wii/front.webp) · [Hinten](../assets/games/wii/mario-kart-wii/back.webp) |
| 13 | Wii | Wii Party | [Vorne](../assets/games/wii/wii-party/front.webp) · [Hinten](../assets/games/wii/wii-party/back.webp) |
| 14 | Wii | Donkey Kong Country Returns | [Vorne](../assets/games/wii/donkey-kong-country-returns/front.webp) · [Hinten](../assets/games/wii/donkey-kong-country-returns/back.webp) |
| 15 | Wii | Mario & Sonic bei den Olympischen Winterspielen | [Vorne](../assets/games/wii/mario-sonic-winter/front.webp) · [Hinten](../assets/games/wii/mario-sonic-winter/back.webp) |
| 16 | Wii | Wii Play | [Vorne](../assets/games/wii/wii-play/front.webp) · [Hinten](../assets/games/wii/wii-play/back.webp) |
| 17 | Wii | Wii Fit Plus | [Vorne](../assets/games/wii/wii-fit-plus/front.webp) · [Hinten](../assets/games/wii/wii-fit-plus/back.webp) |
| 18 | Wii | Mario & Sonic bei den Olympischen Spielen | [Vorne](../assets/games/wii/mario-sonic/front.webp) · [Hinten](../assets/games/wii/mario-sonic/back.webp) |
| 19 | Wii | Kirby und das magische Garn | [Vorne](../assets/games/wii/kirby/front.webp) · [Hinten](../assets/games/wii/kirby/back.webp) |
| 20 | Wii | Mario Party 9 | [Vorne](../assets/games/wii/mario-party-9/front.webp) · [Hinten](../assets/games/wii/mario-party-9/back.webp) |
| 21 | Wii | Monopoly Streets | [Vorne](../assets/games/wii/monopoly-streets/front.webp) · [Hinten](../assets/games/wii/monopoly-streets/back.webp) |
| 22 | Wii | Phineas und Ferb: Quer durch die 2. Dimension | [Vorne](../assets/games/wii/phineas-und-ferb/front.webp) · [Hinten](../assets/games/wii/phineas-und-ferb/back.webp) |
| 23 | Wii | Wii Sports | [Vorne](../assets/games/wii/wii-sports/front.webp) · [Hinten](../assets/games/wii/wii-sports/back.webp) |
| 24 | Nintendo Switch | Yoshi's Crafted World | [Vorne](../assets/games/switch/yoshis-crafted-world/front.webp) · [Hinten](../assets/games/switch/yoshis-crafted-world/back.webp) |
| 25 | Nintendo Switch | Mario Kart 8 Deluxe | [Vorne](../assets/games/switch/mario-kart-8-deluxe/front.webp) · [Hinten](../assets/games/switch/mario-kart-8-deluxe/back.webp) |
| 26 | Nintendo Switch | WarioWare: Get It Together! | [Vorne](../assets/games/switch/warioware/front.webp) · [Hinten](../assets/games/switch/warioware/back.webp) |
| 27 | Nintendo Switch | Super Mario Bros. Wonder | [Vorne](../assets/games/switch/super-mario-bros-wonder/front.webp) · [Hinten](../assets/games/switch/super-mario-bros-wonder/back.webp) |
| 28 | Nintendo Switch | New Super Mario Bros. U Deluxe | [Vorne](../assets/games/switch/new-super-mario-bros-u-deluxe/front.webp) · [Hinten](../assets/games/switch/new-super-mario-bros-u-deluxe/back.webp) |
| 29 | Nintendo Switch | Super Mario 3D World + Bowser's Fury | [Vorne](../assets/games/switch/super-mario-3d-world-bowser-s-fury/front.webp) · [Hinten](../assets/games/switch/super-mario-3d-world-bowser-s-fury/back.webp) |
| 30 | Nintendo Switch | Donkey Kong Country: Tropical Freeze | [Vorne](../assets/games/switch/donkey-kong-country-tropical-freeze/front.webp) · [Hinten](../assets/games/switch/donkey-kong-country-tropical-freeze/back.webp) |
| 31 | Nintendo Switch | Hasbro Game Night | [Vorne](../assets/games/switch/hasbro-game-night/front.webp) · [Hinten](../assets/games/switch/hasbro-game-night/back.webp) |
| 32 | Nintendo Switch | 51 Worldwide Games | [Vorne](../assets/games/switch/51-worldwide-games/front.webp) · [Hinten](../assets/games/switch/51-worldwide-games/back.webp) |
| 33 | Nintendo Switch | Hyrule Warriors: Zeit der Verheerung | [Vorne](../assets/games/switch/hyrule-warriors-zeit-der-verheerung/front.webp) · [Hinten](../assets/games/switch/hyrule-warriors-zeit-der-verheerung/back.webp) |
| 34 | Nintendo Switch | Overcooked! All You Can Eat | [Vorne](../assets/games/switch/overcooked/front.webp) · [Hinten](../assets/games/switch/overcooked/back.webp) |
| 35 | Nintendo Switch | Unravel Two | [Vorne](../assets/games/switch/unravel-two/front.webp) · [Hinten](../assets/games/switch/unravel-two/back.webp) |
| 36 | Nintendo Switch | Pikmin 4 | [Vorne](../assets/games/switch/pikmin-4/front.webp) · [Hinten](../assets/games/switch/pikmin-4/back.webp) |
| 37 | Nintendo Switch | Captain Toad: Treasure Tracker | [Vorne](../assets/games/switch/captain-toad/front.webp) · [Hinten](../assets/games/switch/captain-toad/back.webp) |
| 38 | Nintendo Switch | Super Mario Party | [Vorne](../assets/games/switch/super-mario-party/front.webp) · [Hinten](../assets/games/switch/super-mario-party/back.webp) |
| 39 | Nintendo Switch | Mario Party Superstars | [Vorne](../assets/games/switch/mario-party-superstars/front.webp) · [Hinten](../assets/games/switch/mario-party-superstars/back.webp) |
| 40 | Nintendo Switch | LEGO Harry Potter Collection | [Vorne](../assets/games/switch/lego-harry-potter/front.webp) · [Hinten](../assets/games/switch/lego-harry-potter/back.webp) |
| 41 | Nintendo Switch | Hyrule Warriors: Definitive Edition | [Vorne](../assets/games/switch/hyrule-warriors-definitive/front.webp) · [Hinten](../assets/games/switch/hyrule-warriors-definitive/back.webp) |
| 42 | Nintendo Switch | Super Smash Bros. Ultimate | [Vorne](../assets/games/switch/super-smash-bros-ultimate/front.webp) · [Hinten](../assets/games/switch/super-smash-bros-ultimate/back.webp) |
| 43 | Nintendo Switch | Super Monkey Ball Banana Mania – Launch Edition | [Vorne](../assets/games/switch/super-monkey-ball/front.webp) · [Hinten](../assets/games/switch/super-monkey-ball/back.webp) |
| 44 | Nintendo Switch | Just Dance 2021 | [Vorne](../assets/games/switch/just-dance-2021/front.webp) · [Hinten](../assets/games/switch/just-dance-2021/back.webp) |
| 45 | Nintendo Switch | Let’s Sing 2019 mit deutschen Hits | [Vorne](../assets/games/switch/lets-sing-2019/front.webp) · [Hinten](../assets/games/switch/lets-sing-2019/back.webp) |
| 46 | Nintendo Switch | Just Dance 2020 | [Vorne](../assets/games/switch/just-dance-2020/front.webp) · [Hinten](../assets/games/switch/just-dance-2020/back.webp) |
| 47 | Nintendo Switch | Just Dance 2022 | [Vorne](../assets/games/switch/just-dance-2022/front.webp) · [Hinten](../assets/games/switch/just-dance-2022/back.webp) |
| 48 | Nintendo Switch | Mario & Sonic bei den Olympischen Spielen Tokyo 2020 | [Vorne](../assets/games/switch/mario-sonic-tokyo/front.webp) · [Hinten](../assets/games/switch/mario-sonic-tokyo/back.webp) |
| 49 | Nintendo Switch | Let’s Sing 2020 mit deutschen Hits | [Vorne](../assets/games/switch/lets-sing-2020/front.webp) · [Hinten](../assets/games/switch/lets-sing-2020/back.webp) |
| 50 | Nintendo Switch | Let’s Sing 2021 mit deutschen Hits | [Vorne](../assets/games/switch/lets-sing-2021/front.webp) · [Hinten](../assets/games/switch/lets-sing-2021/back.webp) |
| 51 | Nintendo Switch | Sonic Mania Plus | [Vorne](../assets/games/switch/sonic-mania-plus/front.webp) · [Hinten](../assets/games/switch/sonic-mania-plus/back.webp) |
| 52 | Nintendo Switch | Puyo Puyo Tetris 2 | [Vorne](../assets/games/switch/puyo-puyo-tetris-2/front.webp) · [Hinten](../assets/games/switch/puyo-puyo-tetris-2/back.webp) |
| 53 | Nintendo Switch | Mario vs. Donkey Kong | [Vorne](../assets/games/switch/mario-vs-donkey-kong/front.webp) · [Hinten](../assets/games/switch/mario-vs-donkey-kong/back.webp) |
| 54 | Nintendo Switch 2 | Split Fiction | [Vorne](../assets/games/switch-2/split-fiction/front.webp) · [Hinten](../assets/games/switch-2/split-fiction/back.webp) |
| 55 | Nintendo Switch 2 | Kirby und das vergessene Land – Nintendo Switch 2 Edition + Die Sternensplitter-Welt | [Vorne](../assets/games/switch-2/kirby-und-das-vergessene-land-switch-2-edition/front.webp) · [Hinten](../assets/games/switch-2/kirby-und-das-vergessene-land-switch-2-edition/back.webp) |
| 56 | Nintendo Switch 2 | Super Mario Party Jamboree – Nintendo Switch 2 Edition + Jamboree TV | [Vorne](../assets/games/switch-2/super-mario-party-jamboree/front.webp) · [Hinten](../assets/games/switch-2/super-mario-party-jamboree/back.webp) |
| 57 | Nintendo Switch 2 | Mario Kart World | [Vorne](../assets/games/switch-2/mario-kart-world/front.webp) · [Hinten](../assets/games/switch-2/mario-kart-world/back.webp) |
| 58 | Nintendo Switch 2 | Orbitals | [Vorne](../assets/games/switch-2/orbitals/front.webp) · [Hinten](../assets/games/switch-2/orbitals/back.webp) |
