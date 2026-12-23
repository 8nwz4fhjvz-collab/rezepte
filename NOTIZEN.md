# Mein Rezeptbuch – Notizen

Statische Web-App (GitHub Pages, Branch `main`, Hauptordner). Kein Build-Schritt: was hier liegt, ist die App.

| Datei | Inhalt |
|---|---|
| `data/rezepte.json` | alle Rezepte (einzige Quelle für die App) |
| `data/naehrwerte-db.json` | Richtwerte je 100 g für „+ Zutat hinzufügen“ |
| `fotos/`, `fotos/klein/` | Foto groß (900 px) und Vorschau (240 px) |
| `app.js`, `style.css`, `index.html` | Oberfläche |
| `sw.js` | Offline-Speicher |

## Neues Rezept hinzufügen

1. In `data/rezepte.json` unter `rezepte` einen Eintrag ergänzen (Beispiel unten), `stand` auf das heutige Datum setzen. Doppelte Rezepte vermeiden.
2. Foto: `python3 werkzeuge/rezept.py foto /pfad/zum/Rezept.pdf meine-rezept-id` (geht auch mit einer Bilddatei).
3. Prüfen: `python3 werkzeuge/rezept.py pruefen`
4. `git add -A && git commit -m "Rezept: …" && git push`. Nach 1–2 Minuten ist es online. Die App lädt neue Rezepte beim nächsten Öffnen selbst.

```json
{
 "id": "meine-rezept-id",
 "titel": "Mein Rezept",
 "kategorie": "Hauptgerichte",
 "tags": ["Thermomix", "Familie", "Backofen"],
 "foto": "meine-rezept-id.jpg",
 "hinzugefuegt": "2026-12-24",
 "quelle": "name (TikTok)",
 "info": ["ca. 30 Min. · 180 °C Umluft"],
 "portionen": {"anzahl": 4, "einheit": "Portion", "mehrzahl": "Portionen"},
 "naehrwerte": {
  "portion": {"kcal": 400, "eiweiss": 40, "kh": 30, "fett": 10, "gesFett": 4, "ballast": 5},
  "gesamt": {"kcal": 1600, "eiweiss": 160, "kh": 120, "fett": 40, "gesFett": 16, "ballast": 20}
 },
 "zutaten": [
  {"menge": 250, "einheit": "g", "name": "Magerquark", "gruppe": "Teig"},
  {"menge": 100, "einheit": "g", "name": "Light-Streukäse", "zusatz": "{p:25} g pro Portion", "gruppe": "Belag"},
  {"name": "Salz, Pfeffer", "zusatz": "Menge nicht angegeben"}
 ],
 "zubereitung": [{"titel": "Thermomix TM6", "schritte": [{"text": "{250} g Magerquark in den Mixtopf geben …", "tm": true}, {"text": "Backen.", "tm": false}]}],
 "tipps": ["…"],
 "hinweis": "Womit die Nährwerte berechnet wurden."
}
```

### Regeln
- **Kategorien:** Frühstück, Hauptgerichte, Herzhafte Snacks, Desserts, Kuchen & Gebäck. **Tags:** Familie, Thermomix, Backofen, Pfanne, Ohne Backen, Meal Prep, Overnight Oats.
- **Mengen in Texten:** `{100}` wird mit der Gesamtmenge umgerechnet, `{p:25}` ist eine Menge je Stück/Portion. Zahlen ohne Klammern bleiben fest.
- **Zutaten:** ohne `menge` = wird nie umgerechnet. `"fix": true` = Menge anzeigen, aber nicht umrechnen (z. B. 1 Prise). `"ca"`, `"optional"`, `"mengeBis"` (2–3 TL) sind möglich.
- **Nährwerte:** unbekannt → Feld `naehrwerte` ganz weglassen; die App zeigt dann „nicht angegeben“. Nichts schätzen, ohne es im `hinweis` zu sagen.
- **Weitere Portionsgröße:** `"weiterePortion": {"name": "Portion (4 Stück)", "faktor": 4}`.
- **Varianten:** `varianten: [{"titel", "naehrwerte": {…pro Portion}, "dazu": [Zutaten], "ohne": ["Name"], "text"}]`; die erste Variante ist voreingestellt.
- **Zwei Zubereitungen** (z. B. mit/ohne Thermomix): zwei Einträge in `zubereitung` ergeben zwei Reiter.
- Wird ein **vorhandenes Foto ausgetauscht**, einen neuen Dateinamen nehmen (Fotos bleiben auf dem Handy gespeichert).
- Das Repo ist öffentlich: keine privaten Angaben eintragen.

### Ersetzen & Weglassen (Felder je Zutat in `rezepte.json`)
Bei jedem neuen Rezept für **jede** Zutat setzen:
- `"nw": {"db": "Magerquark", "g": 250}` – feste Zuordnung zum Eintrag in `naehrwerte-db.json` (genauer Name, richtige Fettstufe!) und Gewicht in g. Fehlt der Eintrag, zuerst in der Datenbank anlegen. `"unsicher": true`, wenn Produkt oder Menge nicht eindeutig ist: Weglassen geht, Nährwerte bleiben aber unverändert und die App sagt das.
- `"tausch": "joghurt"` – nur wenn der Tausch im Rezept wirklich funktioniert; Name aus `tauschgruppen`. Sonst weglassen.
- `"weg": true` (weglassbar), `"struktur"` (Mehl, Ei, Bindemittel …) oder `"basis"` (Hauptzutat).
- `"ohneNw": true` – Gewürze, Wasser usw.: praktisch keine Nährwerte.

Rechnung: PDF-Werte − Original + Ersatz. Das Rezept wird nie aus der Datenbank neu berechnet. `rezept.py pruefen` vergleicht die Zutatensumme mit den PDF-Werten und meldet Abweichungen.

### Produktbilder
`fotos/zutaten/`, eingetragen als `"bild": {"datei","code","produkt","marke"}`. Nur echte Fotos des passenden Produkts (Open Food Facts, CC BY-SA 3.0), sonst Feld weglassen → Symbol.

### Barcode-Scan
`lib/` enthält zxing-wasm 3.1.9 (MIT). Produktdaten kommen beim Scannen von Open Food Facts; eigene Produkte liegen nur auf dem Gerät (`rz.produkte`).
Nach Änderungen an `app.js`/`style.css` die Nummer `rezepte-shell-vN` in `sw.js` erhöhen.

## Umrechnung
- Portionszahl ändern → alle Mengen und Gesamtwerte ändern sich, Werte pro Portion bleiben.
- Eine Zutat ändern → alle anderen im gleichen Verhältnis, Portionszahl bleibt, Werte pro Portion ändern sich. „So aufteilen“ passt die Portionszahl an.
- Eigene Zutaten rechnen bei beidem mit. Wird eine eigene Zutat selbst geändert, bleibt der Rest gleich.
- Favoriten, Mengen und eigene Zutaten liegen nur auf dem jeweiligen Gerät (localStorage).
