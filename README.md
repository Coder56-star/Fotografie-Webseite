# Fotografen-Webseite

Statische Portfolio-Seite nach den Anforderungen vom 21.12.2026 (Dunkelblau/Off-White, Orange, Archivo).
Gebaut mit Jekyll, gehostet bei Netlify (baut bei jedem Speichern automatisch neu). Keine Datenbank.

## Aufbau

| Pfad | Inhalt |
| --- | --- |
| `_projekte/*.md` | ein Projekt pro Datei (Titel, Datum, Typ foto/video, Kunde, Ort, Leistung, Beschreibung, Titelbild, Video-Link, Best-of) |
| `_leistungen/*.md` | Leistungs-Kacheln; jede bekommt eine Seite mit den passenden Projekten |
| `_data/settings.yml` | Name, Porträt, Kontakt, Instagram, Google-Titel |
| `_data/startseite.yml` | Titelbild, Überschrift, Projektzahl und Kundenbewertungen der Startseite |
| `_data/about.yml` | Text für „Über mich“ |
| `_data/referenzen.yml` | Firmen (mit Logo) und DJs |
| `_plugins/jahresseiten.rb` | erzeugt `/projekte/<jahr>/` für jedes Jahr mit Projekten |
| `impressum.md`, `datenschutz.md` | Rechtstexte (Platzhalter, müssen ersetzt werden) |
| `images/uploads/` | alle Fotos (aus dem Redaktionssystem) |
| `.pages.yml` | Einstellungen für Pages CMS |

Adressen: `/`, `/leistungen/`, `/leistungen/<name>/`, `/projekte/`, `/projekte/<jahr>/`, `/projekte/<name>/`, `/referenzen/`, `/ueber-mich/`, `/kontakt/`. Alte Adressen leitet `netlify.toml` weiter.

## Einrichten

1. **Netlify:** „Add new site“ → „Import an existing project“ → GitHub → dieses Repo. Build-Einstellungen kommen aus `netlify.toml`.
2. **Formular:** läuft über Netlify Forms (Formular `anfrage`). In Netlify unter Forms die Formularerkennung aktivieren und unter „Form notifications“ die E-Mail-Adresse für Anfragen eintragen.
3. **Redaktion:** Auf app.pagescms.org mit GitHub anmelden, Repository öffnen. Der Fotograf bekommt als Mitarbeiter (Collaborator) Zugriff.
4. **Domain:** In Netlify unter Domain management die eigene Domain hinzufügen, DNS beim Anbieter wie angezeigt setzen, danach in `_config.yml` `url` setzen.

## Anfrage-Mail und automatische Bestätigung

`netlify/functions/bestaetigung.mjs` verschickt nach jeder Anfrage zwei E-Mails:

- an den Fotografen die Anfrage als übersichtliche Tabelle (leere Felder entfallen, Knopf zum Antworten)
- an den Absender eine kurze Bestätigung

Beides bleibt inaktiv, bis in Netlify unter „Environment variables“ `MAIL_ADRESSE` und `MAIL_PASSWORT` gesetzt sind (bei Gmail ein App-Passwort, dafür muss die Bestätigung in zwei Schritten aktiv sein). Die Anfragen gehen an `MAIL_ADRESSE`, oder an `MAIL_EMPFAENGER`, falls gesetzt. Nach dem Eintragen einmal neu veröffentlichen und eine Testanfrage schicken. Kommt die Tabelle an, unter Forms → Submission notifications die alte Benachrichtigung löschen, sonst kommt jede Anfrage doppelt. Zugangsdaten nie ins Repository schreiben.

## Lokal ansehen

```
bundle install
bundle exec jekyll serve
```

## Projekte als Geschichte und Videoloop

Hat ein Projekt im Feld `geschichte` Bausteine (`breit`, `paar`, `bildtext`, `text`, `zitat`), erscheint es als Geschichte (`_includes/geschichte.html`), sonst als normale Projektseite. In `_data/startseite.yml` kann bei `video` ein kurzes, stummes MP4 stehen, das über dem Titelbild läuft.

## Fotos

Vor dem Hochladen auf ca. 2.000 px Breite verkleinern (300–500 KB). Originale bleiben auf der Festplatte.
Die Bilder in `images/uploads/` sind Platzhalter und werden durch echte Fotos ersetzt.
