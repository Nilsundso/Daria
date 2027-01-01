# Unser Zuhause 3.0 ausprobieren

Dieser Stand läuft auf dem Entwicklungsbranch. Die bisherige Website bleibt unverändert. Im entpackten Repository reicht ein lokaler Webserver, etwa mit Python 3 im Projektordner.

```sh
python3 -m http.server 8111 --bind 127.0.0.1
```

[Unser Zuhause – Knetmodus (Klassik)](http://127.0.0.1:8111/?welt=zuhause) · [Traumleben](http://127.0.0.1:8111/?welt=traum) · [Blockabenteuer](http://127.0.0.1:8111/?welt=block)

Für die 3D-Ansicht wird ein aktueller Browser mit WebGL 2 benötigt. Beim direkten Öffnen der index.html vom Datenträger können Browser Modulimporte sperren. Der Link „Klassische Website“ führt zur früheren 2D-Oberfläche. „Unser Zuhause“ ist die bisherige 3D-Wohnung.

## Bildvergleich

**Links seht ihr Traumleben, rechts den Knetmodus.** Die beiden Figuren verwenden jeweils dieselben Einstellungen aus dem Editor. Es sind frei gestaltbare Entwürfe. Die Bilder zeigen die 3D-Modelle vom 1. Januar 2027, mit einem Software-Renderer berechnet. Licht, Schatten, Oberflächen und Kamera können im Browser anders wirken. Die Prüfung mit echten Spielaufnahmen steht aus.

![Beide Startfiguren in voller Größe und als Porträt](figurenvergleich.jpg)

Im Wohnzimmer unterscheiden sich unter anderem Sofa, Fernsehmöbel und Plattenspieler. In der Küche seht ihr beide Figuren im selben Moment beim Kochen. Oben steht das Wohnzimmer, unten die Küche.

![Wohnzimmer und gemeinsames Kochen in beiden Wohnstilen](wohnvergleich.jpg)

Der Grundriss und die Wege zwischen den Zimmern bleiben in beiden Welten erhalten. Zum Vergleich gibt es auch die ursprüngliche [Übersicht](../wohnung/day.jpg) und das [Wohnzimmer](../wohnung/living.jpg).

![Beide Wohnungen mit winterlichem Garten](uebersicht.jpg)

Die Bilder zum Kühlschrank und zum Plattenspieler weiter unten zeigen ebenfalls den aktuellen Stand. Die übrigen freigestellten Bewegungsbeispiele stammen aus früheren Entwicklungsständen und zeigen teilweise noch die früheren Figuren.

## Bedienung

![Unser Zuhause, Software-Rendering](zuhause.jpg)

**Welten** oder **F2** öffnet die Auswahl. Hier stellst du die Startwelt für die Grundadresse ohne Weltparameter ein. Ein direkter Link mit `?welt=…` hat Vorrang. Beim Wechsel wird gespeichert und dieselbe Startseite mit der gewählten Welt neu geladen. Die Musik pausiert dabei. Beim nächsten Öffnen des Plattenspielers kannst du einen lokalen Titel an der gesicherten Position fortsetzen. Die Fotosammlung und die persönlichen Funktionen bleiben über das Menü zugänglich. Die 3D-Ansichten auf dieser Seite sind Software-Renderings der Modelle ohne Bedienoberfläche.

**Unser Zuhause – Knetmodus (Klassik)** startet mit den bisherigen Räumen. Ziehen dreht, die rechte Maustaste oder zwei Finger verschieben, das Mausrad oder zwei Finger zoomen. Mit **0** geht es zur Übersicht. Über **Gaming → Spieleregal** erscheinen alle Hüllen. Suche oder filtere, wähle eine Hülle und drehe sie durch Ziehen. Mit **Esc** legst du sie zurück. Das Personen-Symbol am Kameramenü schaltet die optionalen Figuren ein.

![Traumleben, Software-Rendering](traum.jpg)

**Traumleben** startet im Wohnzimmer. Tippe auf ein Porträt, um die Figur zu steuern. Die goldene Umrandung zeigt deine Auswahl. Über die schmale Linie unter dem Aktionsnamen siehst du den Fortschritt. Ein freier Platz auf dem Boden ist ein Bewegungsziel. Tippe auf das Sofa, den Herd oder den Plattenspieler, um eine Aktion auszuwählen. Über die Uhr erreichst du gemeinsame Aktionen, Kamera, Geschwindigkeit und Bedürfnisse. Mit **Welten → Figuren gestalten** bearbeitest du die zwei fiktiven Startfiguren. **Übernehmen** speichert beide Entwürfe. Der Editor unterstützt fünf Outfits je Figur. Beim Weltenwechsel bleibt die Auswahl erhalten.

![Fiktive Startfiguren in Traumleben, Software-Rendering](figuren.jpg)

Die kleinen Porträts folgen den Einstellungen im Editor, unter anderem Frisur, Brille, Bart und Kleidung. Die obere Reihe zeigt Beispiele für Traumleben, die untere für die klassische Wohnung.

![Beispiele für die Porträts in der Figurenleiste](portraets.png)

### Musik am Plattenspieler

Öffne **Kamerawinkel → Plattenspieler aus der Nähe**. Mit **Lied 1 abspielen** startest du das erste Lied. Wenn du schon Musik gehört hast, zeigt die Taste die gespeicherte Liednummer. Zum Weiterschalten tippe auf **Nächstes Lied**. Nach dem sechsten folgt wieder das erste. **Plattenspieler** öffnet die sechs Lieder mit ihren persönlichen Begleittexten und dem Link zur Playlist.

In Traumleben kannst du auch die beiden Messingtasten direkt am Gerät antippen. Die Platte hat für jedes Lied ein anderes Etikett mit der Liednummer und dem 18. August. Die Nadel wandert im Laufe des Lieds nach innen. Beim Pausieren fährt der Tonarm zurück. Für Musik aus Spotify nutzt du weiterhin die separate Playlist.

![Plattenspieler von Traumleben mit der ersten Platte und zwei Bedientasten](plattenspieler.jpg)

### Etwas zu zweit machen

Wähle am Plattenspieler **Händchen halten** oder über die Uhr **Zusammen kuscheln**. Beide beenden zuerst frühere Aufgaben. In der Figurenleiste siehst du, wer noch unterwegs ist, Platz macht oder wartet. Die gemeinsame Zeit beginnt, wenn beide angekommen sind. Erst nach dem Abschluss zählt die Aktion als gemeinsamer Moment.

Über die Uhr siehst du die Reihenfolge der Aktionen für die ausgewählte Figur. **Abbrechen** entfernt den gewählten Auftrag. Bei einer gemeinsamen Aktivität endet er für beide. Spätere Einträge bleiben erhalten. **Aktionen beenden** leert beide Listen. Über **Pause** hältst du die Zeit für beide an. Das gilt auch in der klassischen Wohnung, sobald du die Figuren einblendest.

![Händchenhalten mit den fiktiven Startfiguren, Software-Rendering](haende.jpg)

### Kino zu zweit

Tippe bei eingeblendeten Figuren auf den Fernseher, das Wohnsofa oder die Uhr und wähle **Kino zu zweit**. Beide gehen zum Sofa und setzen sich. Im Kurzfilm **Abend am See** fährt ein kleines Papierboot in die Dämmerung. Eine Kuh und ein Nilpferd beobachten die Glühwürmchen.

![Die beiden Figuren auf dem Sofa vor dem Fernsehbild, freigestellte Modellansicht](filmabend.jpg)

Der Film läuft bei normalem Tempo 20 Sekunden. Mit **Großbild** kannst du ihn aus der Nähe sehen und pausieren. **Zurück zum Sofa** schließt die Vergrößerung. Wenn ihr das Sofa zum Beispiel auf die Terrasse gestellt habt, erscheint ein kleiner Klappbildschirm. Die Aktion lässt sich über die Uhr abbrechen. **Filmabend** öffnet weiterhin die bisherige Auswahl mit Filmideen und Lagerfeuer-Videos.

### Ein Snack auf dem Sofa

Blende die Figuren ein, tippe auf ein Porträt und dann auf den **Kühlschrank**. Über **Snack auswählen** bestellst du **Obstspieße**, **Käsebrote** oder **Gurkentaler**. Die Figur öffnet die Tür, nimmt die vorbereiteten Häppchen heraus, richtet sie auf der Arbeitsfläche an und trägt den Teller zum Sofa. Dort isst sie drei Bissen.

Wähle **Kamerawinkel → Kühlschrank aus der Nähe**, um die Handgriffe zu sehen. Wenn beide Figuren einen Snack möchten, nutzen sie den Kühlschrank nacheinander. Du kannst einen Auftrag einzeln abbrechen. Die gemeinsamen Mahlzeiten am Esstisch bleiben im Vorrat.

![Käsebrote holen, anrichten und mitnehmen, oben Traumleben und unten Knetmodus](kuehlschrank.jpg)

![Käsebrote auf dem Sofa, zwei freigestellte Modellansichten](snacks.jpg)

Bei ausgeblendeten Figuren öffnet der Kühlschrank im Knetmodus weiterhin die **Date-Ideen**. Ältere Spielstände mit einem begonnenen Snack setzen die Aktion direkt am Sofa fort.

### Kochen und zusammen essen

Über **Kamerawinkel** kommst du direkt zu **Herd von oben**, **Backofen von der Seite** und **Esstisch aus der Nähe**. Mit den Figuren kannst du die passenden Ansichten auch am Herd und am servierten Essen auswählen. Ziehen oder Zoomen gibt dir die freie Steuerung zurück. Mit **0** geht es zur Übersicht.

Tippe in **Traumleben** auf den Herd und dann auf **Rezept auswählen**. In der klassischen Wohnung blendest du vorher die Figuren ein. Wähle eine Kategorie, öffne das Rezept und tippe auf **Dieses Rezept zusammen kochen**. Du kannst auch über **Kochideen** oder **Überrasch uns** zur passenden Rezeptseite kommen. Auf der Insel und bei ausgeblendeten Figuren kannst du weiterhin alle Rezepte lesen.

![Die zwölf Gerichte in der Reihenfolge der Kochideen, Software-Rendering](rezepte.jpg)

Für Bananen-Pancakes wählst du **Süßes**. Eine Figur wendet den Pancake in der Pfanne. Die zweite bereitet die Zutaten vor.

![Bananen-Pancake beim Wenden, freigestellte Modellansicht](pfanne.jpg)

Bei **Gnocchi vom Blech**, **Flammkuchen zu zweit**, **Süßkartoffeln mit Kräuterdip** und **Apfel-Zimt-Crumble** siehst du zuerst **Backblech belegen**. Eine Figur hebt die beiden Formen nacheinander auf das Blech. Die andere mischt die Zutaten.

![Die beiden Backformen auf dem Weg zum Blech, freigestellte Modellansichten](belegen.jpg)

Beim **Backen** zieht die Figur den Backwagen heraus, hebt das Blech vom Herd und senkt es auf den Rost. Lass vor dem Ofen Platz zum Zurücktreten. Im Menü **Einrichten** kannst du ein Möbelstück verschieben, falls es im Weg steht.

![Vom Herd auf den Ofenrost in vier Schritten, freigestellte Modellansichten](einschieben.jpg)

Wenn das Gericht gebräunt ist, holt die Figur das Blech zurück auf den Herd. Das siehst du zum Beispiel bei **Süßes** und **Apfel-Zimt-Crumble**.

![Das heiße Blech mit zwei Portionen Apfel-Zimt-Crumble auf dem Rückweg zum Herd, freigestellte Modellansichten](crumble.jpg)

Beim Absenken und Herausheben kannst du pausieren und die Welt wechseln. Über **Tagesablauf** kannst du die Aktion abbrechen. Solange das Gericht noch nicht fertig ist, gibt es dann kein Essen am Tisch.

Unter **Welten → Klang → Effekte** regelst du auch das Brutzeln, den Backwagen und die Geräusche beim Eingießen und Abstellen. Die Küchenklänge folgen dem Spieltempo.

Eine kleinere Figur bekommt beim Rühren automatisch eine passende Stufe.

![Kleine Figur auf der Küchenstufe, freigestellte Modellansicht](stufe.jpg)

Für die bisherige Suppe mit Salat wähle am Herd oder über die Uhr **Zusammen kochen**. Eine Figur rührt im Topf, die zweite bereitet Salat zu. Das einzelne **Kochen** bleibt eine Aktivität für eine Person.

![Die beiden Kochplätze in der neuen Küche von Traumleben](kochen.jpg)

Nach dem gemeinsamen Kochen oder Backen beginnt **Anrichten** automatisch. Bei der Suppe tauchen beide ihre Kelle in den Topf und füllen die Schüsseln leicht zeitversetzt. Mit **Pause** könnt ihr die Bewegung anhalten und später sogar mitten im Gießen weitermachen.

![Die beiden Kellen beim Schöpfen und Eingießen, freigestellte Modellansichten](schoepfen.jpg)

Bei den Gnocchi heben beide ihre Portion aus der Form und setzen sie auf den Teller. Beim Crumble kommt das ganze Förmchen mit. Ein Abbruch während **Anrichten** lässt das Essen am Tisch und schon fertige Mahlzeiten im Vorrat unangetastet. Das gerade zubereitete Gericht wird dann verworfen.

![Die Gnocchi kommen vom Blech auf die Teller, freigestellte Modellansichten](anrichten.jpg)

Ist der Esstisch frei, tragen beide Figuren je eine Portion dorthin und stellen sie ab. Du kannst unterwegs pausieren und später weiterspielen. Wenn du **Servieren** abbrichst, wartet das fertige Gericht auf dem Tisch. Steht dort schon eine Mahlzeit, reiht sich die neue im Vorrat dahinter ein.

![Auf dem Weg zum Tisch und beim Abstellen der Teller, freigestellte Modellansichten](servieren.jpg)

Tippe auf das angerichtete Essen, den Herd oder die Uhr und wähle **Zusammen essen**. Die beiden treten an ihre Plätze, setzen sich und rücken die Stühle heran.

![Das Hinsetzen in drei Phasen, freigestellte Modellansichten](sitzen.jpg)

Jede Figur nimmt drei Bissen. Über **Pause** könnt ihr auch mitten in der Bewegung anhalten, die Welt wechseln und später weiteressen.

![Ein Bissen auf dem Weg zum Mund, freigestellte Modellansicht](bissen.jpg)

Wenn ihr mehrere Gerichte vorbereitet, esst ihr sie in der Reihenfolge der Zubereitung. Die Uhr zeigt die geplanten Gerichte an. Das Essen bleibt in der Wohnung, in der ihr gekocht habt. Erst am Ende verbrauchen sie die Mahlzeit und werden satt. Bei einem Abbruch bleibt das Essen für später stehen. Ist die letzte Mahlzeit schon eingeplant, erscheint die Auswahl erst nach einem Abbruch oder der nächsten Zubereitung wieder.

![Gemeinsame Mahlzeit am Esstisch als freigestellte Modellansicht](essen.jpg)

![Pancakes am Esstisch, freigestellte Modellansicht](pancakes.jpg)

### Kamera und Einrichtung

Über den Kompass stellst du die Isometrie, Vogelperspektive oder einen flacheren Blickwinkel ein. Mit eingeblendeten Figuren kannst du aus ihren Augen schauen und dich durch Ziehen umsehen. Mit Esc oder dem Kompass verlässt du die Ich-Perspektive. Bei den Steh-, Tisch- und Pendelleuchten in Traumleben kannst du Lichtfarbe und Helligkeit einstellen.

Über das Stiftsymbol **Einrichten** kannst du ein zusätzliches Möbelstück aussuchen, färben und drehen. Grün zeigt einen freien Platz. Bei Rot steht im Bedienfeld, was im Weg ist. Das Spiel prüft auch den Zugang zu Türen, Sitzmöbeln, Bett, Herd und Bad. Steht ein Raumteiler im Weg, kannst du zum Beispiel einen Türbogen an derselben Stelle ausprobieren. Zum Umstellen ein hinzugefügtes Stück anklicken. Bei Hocker, Sessel und Sofa gibt es auch die Wahl zwischen Sitzen, Lesen und Spielen. Einrichtungsänderungen lassen sich im laufenden Spiel rückgängig machen. Unter **Typ → Bestand** kannst du auch das Wohnsofa, den Couchtisch und das Doppelbett mit den Nachttischen umstellen und drehen. Die übrige Grundausstattung ist fest eingebaut. **Ausgangszustand** setzt die Einrichtung zurück.

![Blockabenteuer, Software-Rendering](block.jpg)

**Blockabenteuer** öffnet die Inselübersicht. Über **Erkunden** steuerst du eine Figur. Ziehe zum Umschauen und richte das Fadenkreuz auf eine Fläche. Wähle **Benutzen**, **Bauen** oder **Abbauen** und tippe in die Szene oder drücke **E**. **Hilfe → Zum Eingang** bringt dich bei Bedarf wieder in die Wohnung.

| Eingabe | Funktion |
| --- | --- |
| W, A, S, D | Bewegen |
| R halten, Umschalt halten | Rennen, schleichen |
| Leertaste | Springen oder im Flug aufsteigen |
| F, Umschalt im Flug | Flug umschalten, absteigen |
| V | Zwischen Ich- und Verfolgerkamera wechseln |
| I, 1 bis 8 | Vorrat und Materialwahl |
| Rechte Maustaste | Abbau |
| Esc | Inselübersicht |

Am Touchscreen gibt es Richtungstasten. Die kreative Auswahl ist unbegrenzt. Beim Abbauen sammelst du zusätzlich Material für vier Werkbankrezepte. Das Originalregal und die Einstiegsfläche bleiben geschützt. Das Namensfeld wechselt zwischen den beiden Figuren im Einzelspiel.

Ein Controller mit Standardbelegung steuert die Wohnungsansicht über beide Sticks und die beiden Auslöser. Die Schultertasten wechseln den Raum, die Starttaste öffnet die Weltenauswahl. Auf der Insel im Erkundungsmodus ist der linke Stick für die Bewegung und der rechte für die Blickrichtung zuständig. A springt, Y schaltet den Flug um, X öffnet den Vorrat und RT nutzt das Werkzeug. Die Belegung wurde simuliert. Ein Test mit echter Hardware steht aus.

## Gegenstände auf der Insel

![Die zwölf neuen Gegenstände mit den tatsächlich im Spiel verwendeten Pixelmotiven](gegenstaende.png)

Öffne **Vorrat** mit **I** und suche nach einem Material oder Gegenstand. Unter **Schnellzugriff** kannst du vor der Auswahl einen festen Platz von 1 bis 8 vorgeben. Ist ein Gegenstand schon in der Leiste, tauscht er mit dem bisherigen Inhalt des gewählten Platzes. Bei **Automatisch** belegen neue Gegenstände Platz 8. Die Belegung und die gewählte Perspektive bleiben im Spielstand erhalten.

**Ein Beispiel für eure eigene Spielecke** ist die Spielekiste. Wähle sie im Vorrat, ziele auf eine freie Seite eines Blocks und drücke **E** zum Bauen. Richte das Fadenkreuz auf die Kiste. Ihr Name erscheint unter dem Kreuz. Wechsle oben zu **Benutzen** und drücke erneut **E**. Jetzt kannst du eine der 58 fotografierten Hüllen herausnehmen. Du kannst Gegenstände auch in der Übersicht anklicken.

| Gegenstand | Was du damit machen kannst |
| --- | --- |
| Fotokalender, Bilderrahmen, Jahrestagsherz | Das heutige Bild, euer Fotoalbum oder den Countdown zum 18. August öffnen |
| Musikbox, Heimkino, Ideenbuch | Lokale Musik und Playlist aufrufen, einen Filmabend planen, Lagerfeuer-Videos öffnen oder Date-Ideen aussuchen |
| Falltür | Die Luke auf- und zuklappen. Zum Schließen die hochgeklappte Seite anvisieren. Figuren im Durchgang verhindern das Schließen. |
| Lichtschalter | Alle Laternen der Insel zusammen umschalten |
| Wegweiser | Im Einzelspiel bis zu 64 Zeichen eintragen und beim Anvisieren lesen. Der Text bleibt lokal und wird beim Abbau entfernt. |
| Vorratstruhe | Gesammeltes Material einlagern und an jeder Truhe wieder abholen. Auch nach dem Abbau der letzten Truhe bleibt der Vorrat erhalten. |
| Backofen | Sand zu Glas schmelzen, Erde zu Backstein oder Schiefer zu Fliesen brennen. Jeder Durchgang verbraucht einen Rohstoff und ein Stück Eiche oder Kiefer. Außerdem kannst du Kochideen öffnen. |

Im Kreativmodus ist das Bauen unbegrenzt. Für Ofen, Werkbank und Truhe zählen die beim Abbauen gesammelten Materialien. Im Bauraum erscheinen die Gegenstände bei beiden Personen. Gepäck und Truhenvorrat bleiben pro Spielstand lokal. Die Beschriftungen der Wegweiser erscheinen nur im Einzelspiel. Auch die neuen Blöcke öffnen eure bisherigen Medien direkt aus den bestehenden Funktionen.

## Sichern und übertragen

Die beiden Wohnungen behalten ihre eigenen Aktionsfolgen und fertigen Mahlzeiten. Beim Weltenwechsel ruht der Ablauf in der verlassenen Wohnung. Bei der Rückkehr geht er an derselben Stelle weiter. Die Geschwindigkeit und die Pause gelten für beide Wohnungen. Wer die Figuren ausblendet oder den Einrichtungsmodus startet, beendet die laufenden Aufträge dieser Wohnung.

Unter **Welten → Spielstände** gibt es drei Plätze und den vorherigen automatisch gesicherten Stand. Vor einem Browser- oder Gerätewechsel eine Datei exportieren. Nur eigene Spielstände importieren. Speicherstände gelten pro Browser und Adresse einschließlich Port. Beispielsweise sind GitHub Pages und ein lokaler Server voneinander getrennt. Persönliche Bilder, eigene Album-Uploads, Musik und Anmeldedaten sind nicht Teil der JSON-Datei. Ein Wechsel des Servers überträgt diese Inhalte nicht. Beim Löschen der Browserdaten können lokale Spielstände und lokale Album-Uploads verloren gehen.

## Optionaler gemeinsamer Bauraum

Die statische Startseite baut keine Verbindung zum Bauraum auf. Für gemeinsames Bauen läuft ein eigener Python-Prozess. Er stellt die Spielseite einschließlich der vorhandenen Projektmedien für eingeladene Personen bereit. **Den Einladungslink nur direkt mit der zweiten Person teilen.** Er gewährt Zugriff auf die Projektmedien. Keine Portfreigabe im Router einrichten. Das Fenster mit dem Server zum Schluss mit Strg+C schließen.

Für den lokalen Test auf einem Rechner Python 3.11 oder neuer und aiohttp verwenden. Das folgende Beispiel startet den Raum an der Adresse 127.0.0.1 auf Port 8112.

```sh
python3 -m pip install "aiohttp>=3.12,<4"
python3 tools/wohnzimmer.py
```

Den ausgegebenen Link in zwei getrennten Browserprofilen öffnen. Zwei Tabs desselben Profils können sich beim automatischen Speichern in die Quere kommen.

Für zwei Geräte im Heimnetz muss der Server an der privaten IPv4-Adresse des Rechners lauschen. Dafür benötigt er ein passendes HTTPS-Zertifikat, dem beide Geräte vertrauen. Schlüssel und Zertifikat außerhalb des Repositorys halten. Adresse und Pfade im Beispiel ersetzen.

```sh
python3 tools/wohnzimmer.py --host 192.168.1.25 --cert /pfad/zum/zertifikat.pem --key /pfad/zum/schluessel.pem
```

1. Den neu ausgegebenen Link auf beiden Geräten öffnen und zur Blockwelt gehen. Ein zuvor exportierter Stand lässt sich vor dem Beitritt importieren.
2. Auf dem ersten Gerät **Zu zweit → Raum betreten** wählen. Dieses Gerät gibt den Bauzustand vor und spielt Figur 1.
3. Auf dem zweiten Gerät ebenfalls beitreten. **Raum · 2/2** zeigt zwei verbundene Plätze. Jeder steuert seine Figur. Blöcke, Türen, Laternen und Positionen werden übertragen.
4. Zum Behalten auf jedem gewünschten Gerät **Raum → Bauwerk übernehmen** wählen. Das ersetzt den jeweiligen lokalen Inselbau nach Rückfrage. Einen bisherigen Stand bei Bedarf zuerst separat sichern.
5. Mit **Zum eigenen Spiel zurück** den Raum verlassen. Wenn beide den Raum verlassen, verwirft der Server den gemeinsamen Stand. Beim Neuladen oder Weltenwechsel wird die Verbindung getrennt.

Die Figurenentwürfe, das Inventar, Tiernamen und persönliche Menüs bleiben je Gerät lokal. Der Raum sendet keine Fotoalben oder Musik über die Spielverbindung. Der Zugangscode gilt bis zum Ende des Serverprozesses. Kein Konto, keine Vermittlungsstelle und kein Internet-Spielserver. Der Test mit zwei lokalen Clients ist beschrieben in [TEST_REPORT.md](../../TEST_REPORT.md). Der Einsatz mit zwei physischen Geräten und die Browserdarstellung sind noch offen.
