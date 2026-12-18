# Fotografen-Webseite

Statische Portfolio-Seite nach dem Kundenkonzept (Dunkelblau/Off-White, Archivo).
Gebaut mit Jekyll, das GitHub Pages von selbst ausführt: kein Build-Schritt, keine Datenbank.

## Aufbau

| Pfad | Inhalt |
| --- | --- |
| `_projekte/*.md` | ein Projekt pro Datei (Titel, Datum, Typ foto/video, Kunde, Ort, Leistung, Beschreibung, Titelbild, Video-Link, Best-of) |
| `_leistungen/*.md` | Leistungs-Kacheln; jede bekommt eine Seite mit den passenden Projekten |
| `_data/settings.yml` | Name, Porträt, Kontakt, Instagram, Formspree-ID, Google-Titel |
| `_data/about.yml` | Text für about me, Kurz-Fakten, Kundenliste |
| `impressum.md`, `datenschutz.md` | Rechtstexte (Platzhalter, müssen ersetzt werden) |
| `images/uploads/` | alle Fotos (aus dem Redaktionssystem) |
| `.pages.yml` | Einstellungen für Pages CMS |

Adressen: `/` (work, foto), `/video/`, `/projekte/<name>/`, `/about/`, `/leistungen/`, `/leistungen/<name>/`, `/kontakt/`.

## Einrichten

1. **GitHub Pages:** Repository → Settings → Pages → „Deploy from a branch“, Branch `main`, Ordner `/ (root)`.
   Ohne eigene Domain in `_config.yml` `baseurl: "/<repo-name>"` setzen.
2. **Formular:** Bei formspree.io mit der Anfrage-Adresse ein Formular anlegen, die ID (Teil nach `/f/`) in den Einstellungen eintragen.
3. **Redaktion:** Auf app.pagescms.org mit GitHub anmelden, Repository öffnen. Der Fotograf bekommt als Mitarbeiter (Collaborator) Zugriff.
4. **Domain:** Unter Settings → Pages die eigene Domain eintragen, beim Domain-Anbieter die DNS-Einträge von GitHub setzen, danach `baseurl` wieder leeren und `url` setzen.

## Lokal ansehen

```
gem install jekyll
jekyll serve
```

## Fotos

Vor dem Hochladen auf ca. 2.000 px Breite verkleinern (300–500 KB). Originale bleiben auf der Festplatte.
Die Bilder in `images/uploads/` sind Platzhalter und werden durch echte Fotos ersetzt.
