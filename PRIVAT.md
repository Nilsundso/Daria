# Unser Zuhause auf dem Handy

Stand 2. Januar 2027 · [Anmeldung](docs/welten/bedienung/390-anmeldung.jpg) · [Update im Menü](docs/welten/bedienung/390-update.jpg) · [Bedienung der Wohnung](docs/welten/SPIELEN.md)

**Der private Zugang läuft bisher nur bei euch, wenn ihr den Server selbst startet.** Auf dem Entwicklungsbranch liegen die installierbare Web-App und der Zugangsschutz. Es gibt noch keine eingerichtete private Internetadresse. GitHub und die bisherige Website sind weiterhin öffentlich. Wer einen alten Direktlink zu einer öffentlichen Datei hat, kann sie darüber weiterhin aufrufen.

## Was ihr im Alltag macht

Öffnet auf jedem Gerät einmal die eingerichtete private HTTPS-Adresse im Heimnetz. Meldet euch mit eurer gemeinsamen Passphrase an und legt die Wohnung über das Browsermenü auf den Startbildschirm. Die App hat ein eigenes Symbol und startet in einem eigenen Fenster. Sie braucht eine Verbindung zu eurem eingeschalteten Rechner. Die Installation über einen App-Store entfällt.

| Gerät | Installation |
| --- | --- |
| Android mit Chrome | Im Dreipunkt-Menü „Installieren und Verknüpfung erstellen“ und dann „Installieren“ wählen. Je nach Version heißt der Eintrag „Zum Startbildschirm hinzufügen“. Falls Chrome es anbietet, geht es auch über **Menü → App & Zugang → App installieren**. |
| iPhone mit Safari | Über „Teilen“ die Aktion „Zu Home-Bildschirm hinzufügen“ wählen, „Als Web-App öffnen“ aktivieren und hinzufügen. |
| Beide | Das Haussymbol öffnen. Bei Bedarf noch einmal anmelden. Unter **Welten** könnt ihr eure Startwelt wählen. Über **Menü → App & Zugang → Abmelden** die aktuelle Sitzung beenden. |

Die Sitzung gilt bis zu zwölf Stunden. Ein Neustart des Servers beendet alle Sitzungen. Bei der Rückkehr aus dem Hintergrund prüft die App den Zugang erneut. Auf gemeinsam genutzten Geräten auch die Gerätesperre verwenden. Die Abmeldung löscht keine lokalen Fotos, Favoriten oder Spielstände.

[Anleitung für Chrome](https://support.google.com/chrome/answer/9658361?co=GENIE.Platform%3DAndroid&hl=de-DE) · [Anleitung für Safari](https://support.apple.com/de-de/guide/iphone/iphea86e5236/ios) · [Voraussetzungen für eine Web-App](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Making_PWAs_installable)

## Einrichtung am eigenen Rechner

Ausgangspunkt ist eine vollständige lokale Kopie des Branches `feature/multiverse-v3` einschließlich der Medien. Im Projektordner werden Python 3 mit OpenSSL und das Paket `aiohttp` benötigt. Bei Bedarf in einer virtuellen Umgebung installieren.

```sh
python3 -m pip install aiohttp
python3 tools/privat.py
```

Die Passphrase mit mindestens 15 Zeichen zweimal direkt im Terminal eingeben. Dafür ein langes, nur hier verwendetes Passwort wählen. Die Eingabe bleibt unsichtbar. Weder in eine Startdatei noch in GitHub oder einen Chat schreiben. [Auf diesem Rechner anmelden](http://127.0.0.1:8113/). Diese erste Adresse ist nur auf demselben Rechner erreichbar. Mit Strg+C beenden.

### Auf beiden Handys im eigenen WLAN

Der Rechner braucht eine feste private IPv4-Adresse und ein HTTPS-Zertifikat, dem beide Geräte vertrauen. Die verwendete IP muss im Zertifikat als IP-Adresse unter Subject Alternative Name stehen. Den zugehörigen Schlüssel außerhalb des Projektordners aufbewahren. Beispieladresse und Dateipfade durch die tatsächlichen Werte ersetzen.

```sh
python3 tools/privat.py --host 192.168.1.23 --cert /sicher/wohnung.crt --key /sicher/wohnung.key
```

Im Beispiel lautet die Adresse auf beiden Handys `https://192.168.1.23:8113/`. Bei einer Zertifikatswarnung die Einrichtung korrigieren. In der Firewall nur das eigene Heimnetz zulassen. Keine Portfreigabe am Router einrichten. Für den Zugriff unterwegs ist eine separate Lösung erforderlich.

## Wie Updates ankommen

Ein GitHub-Commit allein ändert die installierte Version noch nicht. Für ein Update die Versionskennung `zuhause-version` in `index.html` erhöhen und den **geprüften vollständigen Stand** am gleichen privaten Ort bereitstellen. Vorher sichern und gerade laufende Bearbeitungen abschließen. Beim Austausch der Serverdateien den Dienst neu starten und erneut anmelden. Die Adresse einschließlich Port beibehalten.

Die App lädt beim nächsten vollständigen Start den Stand des Servers. Bei laufender Nutzung prüft sie nach Rückkehr in die App und im Vordergrund alle 15 Minuten auf eine geänderte Kennung. Über **Menü → App & Zugang → Auf Updates prüfen** geht das sofort. **Speichern & aktualisieren** prüft die Verbindung erneut und speichert vor dem Neuladen. Bei einem Konflikt zuerst unter **Welten → Spielstände** separat sichern. Es gibt keinen erzwungenen Neustart für Updates und keinen Offline-Vorrat persönlicher Medien.

## Vor einem Adresswechsel

- In jedem bisher genutzten Browser unter **Welten → Spielstände → Datei exportieren** eine eigene Sicherung anlegen. Den Import und die Rückkehr zur richtigen Wohnung prüfen, bevor eine alte Kopie aufgegeben wird.
- Diese Datei umfasst Figuren, Einrichtung und Einstellungen. Sie enthält keine hochgeladenen Albumfotos, Musikdateien oder Favoriten der älteren Seiten. Originale und eigene Ergänzungen getrennt sichern. Die Übertragung aller lokalen Daten zwischen Browser, installierter App und zweitem Gerät ist noch offen.
- Ein Serverwechsel, ein anderer Port oder der Wechsel von HTTP zu HTTPS kann für den Browser einen neuen Speicherort bedeuten. Nichts aus der bisherigen Umgebung löschen, bevor alles in der neuen geprüft wurde.

## Was der Zugang schützt

Der private Server prüft jede Anfrage. Ohne Sitzung gibt er nur die Anmeldung, die App-Symbole und das Manifest frei. Das gilt auch beim direkten Öffnen der alten Unterseiten. Für Fotos, Kalender, Cover, Musik, Skripte und Teilabrufe der Musik verlangt er eine gültige Sitzung. Passwörter werden mit scrypt geprüft. Der Prüfwert und die widerrufbaren Sitzungen liegen nur im Arbeitsspeicher. Bei HTTPS ist das Sitzungscookie mit Secure, HttpOnly und SameSite Strict versehen. Der Server begrenzt Fehlversuche und sendet `Cache-Control: private, no-store`.

Der separate Bauraum mit Einladung und die ungeschützte lokale Vorschau sind eigenständige Programme. Der private Server öffnet keinen Bauraum. Externe Dienste wie Spotify und YouTube behalten ihre eigenen Zugangsregeln.

**Vor einer privaten Umstellung im Internet** mit Nils über die bisherige Veröffentlichung und das öffentliche GitHub-Projekt entscheiden. GitHub Pages liefert statische Dateien aus. Der Python-Zugang läuft dort nicht. Alle öffentlichen Kopien einschließlich Sicherungszweigen, Dateiverlauf und alter Medienlinks berücksichtigen. Nach Freigabe den öffentlichen Zugriff auf Website und Repository getrennt beenden oder die privaten Inhalte vollständig in einen geschützten Bereich umziehen. Bereits fremdgespeicherte Kopien lassen sich damit nicht zurückholen. Abschließend ohne Anmeldung von einem anderen Gerät aus die alten und neuen Direktlinks prüfen.

[GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages) · [Sichtbarkeit von Pages](https://docs.github.com/en/enterprise-cloud@latest/pages/getting-started-with-github-pages/changing-the-visibility-of-your-github-pages-site) · [OWASP zu Passwörtern](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html) · [Prüfbericht und offene Gerätetests](TEST_REPORT.md#app-und-anmeldung)
