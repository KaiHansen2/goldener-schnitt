# Goldener-Schnitt-Rechner – Deployment auf GitHub Pages

## Schritte
1. Auf github.com ein neues öffentliches Repository `goldener-schnitt` anlegen.
2. Alle Dateien aus diesem Ordner (`index.html`, `style.css`, `app.js`, `manifest.json`, `sw.js`, `icons/`) in das lokale Repository-Verzeichnis kopieren.
3. Commit und Push (GitHub Desktop: "Commit to main", dann "Push origin").
4. Im Repository: Settings > Pages > Source "Deploy from a branch", Branch `main`, Ordner `/ (root)`, speichern.
5. Nach 1-2 Minuten erreichbar unter `https://<dein-username>.github.io/goldener-schnitt/`.

## Installation
- Android (Chrome): URL öffnen > Menü (drei Punkte) > "App installieren".
- iPad (Safari): URL öffnen > Teilen > "Zum Home-Bildschirm".

## Änderungen später einspielen
Dateien im Repository ersetzen, committen, pushen. Bei geänderten Dateien in `sw.js` die Zeile `CACHE = "goldener-schnitt-v1"` auf `v2` hochsetzen.
