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
 "hauptzutat": "Magerquark",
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

### Hauptzutat (bestimmt die Gesamtmenge)
Jedes Rezept hat `"hauptzutat"`: den Namen der Zutat, die die Gesamtmenge bestimmt (bei gleichem Namen mehrfach die erste; Schlüssel wie in der App, z. B. `"Skyr#2"` nur wenn die zweite gemeint ist).
- Menge der Hauptzutat ändern → alle anderen Zutaten skalieren mit (auch einzeln geänderte behalten ihr neues Verhältnis). Die Portionsauswahl skaliert ebenfalls alles.
- Menge einer anderen Zutat ändern → nur diese Zutat ändert sich; verrechnet wird nur ihre Differenz (neue minus bisherige Menge).
- Wahl nach dem Gericht: Quark-/Skyr-Desserts und Bowls → Quark/Skyr; Overnight Oats und Baked Oats → Haferflocken; Fleischgerichte → Fleisch/Hack; Pasta → Pasta; Kuchen/Gebäck → Quark/Skyr-Teigmasse bzw. Mehl oder Hauptmasse; sonst die namensgebende Zutat.
- Die Zutat muss eine änderbare Menge haben (nicht ohne Menge, nicht `fix`, nicht `mengeBis`) und in jeder Variante vorhanden sein. Fehlt das Feld, nimmt die App die erste änderbare Zutat.
- Bei jedem **neuen Rezept** `hauptzutat` setzen. `rezept.py pruefen` meldet fehlende oder ungültige Angaben.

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

### Mengen zum Abwiegen
Zutaten, die im PDF in EL, TL, Scoop oder Cup stehen, werden in der App in g angegeben (Flüssigkeiten in ml, wenn das Rezept ml nennt), sofern eine Grammzahl bekannt ist: aus dem Rezept/PDF (`ca. {10} g`), aus `nw.g` oder aus `gTL`/`gEL` der Datenbank. Die Löffelmenge steht klein im `zusatz` (z. B. `1 EL`). Nicht umgestellt wird ohne verlässliche Grammzahl (Gewürze, Salz in TL, „Süße nach Wahl“, Scoops ohne Grammangabe). Bei solchen Zutaten muss `nw` gesetzt und nicht `unsicher` sein, sonst passen sich die Nährwerte beim Ändern nicht an.

## Umrechnung
- Portionszahl ändern → alle Mengen und Gesamtwerte ändern sich, Werte pro Portion bleiben.
- Hauptzutat ändern → alle anderen Zutaten im gleichen Verhältnis, Portionszahl bleibt, Werte pro Portion ändern sich. „So aufteilen“ passt die Portionszahl an.
- Andere Zutat ändern → nur diese Zutat; Nährwerte ändern sich nur um die Differenz dieser Zutat. Die einzeln geänderte Zutat ist mit „einzeln geändert“ markiert und skaliert später mit Hauptzutat/Portionen im neuen Verhältnis.
- Einzeln auf 0 → wie Weglassen (mit Hinweis, wenn die Zutat nicht weggelassen werden kann).
- Eigene Zutaten rechnen bei Hauptzutat und Portionen mit. Wird eine eigene Zutat selbst geändert, bleibt der Rest gleich.
- Zurücksetzen stellt das Original wieder her (auch Einzeländerungen).
- Favoriten, Mengen und eigene Zutaten liegen nur auf dem jeweiligen Gerät (localStorage). Einzeländerungen stehen dort unter `einzeln`; ältere gespeicherte Stände ohne dieses Feld funktionieren weiter.

### Nährwerte-Rechner
Eigener Reiter „Rechner“ unten (zwischen Zutaten und Filter). Zutat über die Suche aus der Datenbank wählen (auch eigene Produkte) oder per Barcode scannen, Menge in g (bei Flüssigkeiten mit `dichte` auch ml) eintragen. Liste mit änderbarer Menge und ✕, Summe kcal/Eiweiß/KH/Fett plus gesättigte Fettsäuren und Ballaststoffe, wenn hinterlegt („mind.“, wenn nicht bei allen Zutaten). Die Liste liegt auf dem Gerät unter `rz.rechner`, bis „Leeren“ gedrückt wird.

### Kokosraspeln
Seit 2026-12-24 gelten die Packungswerte der EDEKA-Kokosraspeln: 680 kcal, 7,4 g Eiweiß, 8,4 g KH, 65,2 g Fett, 61,6 g gesättigt, 14,8 g Ballaststoffe je 100 g. Die Basiswerte der Rezepte mit eingerechneten Kokosraspeln wurden nur um die Differenz angepasst.

### Klärung unklarer Nährwerte (2026-12-24)
- Frischkäse: Standard ist Exquisa Fitline 0,2 % (exquisa.de: 62 kcal, 10,4 g Eiweiß, 3,5 g KH, 0,2 g Fett, 0,1 g gesättigt je 100 g). Light-/fettreduzierter Frischkäse wurde darauf umgestellt. Ausdrücklich genannter Balance-Frischkäse (statt Schmand, statt Mascarpone) bleibt Milbona Frischkäse Balance. Alle Frischkäse-Einträge (Fitline und Balance) haben `"frischwahl": true` und zeigen darunter eine Auswahl „Exquisa Fitline 0,2 %“ / „Lidl Frischkäse Balance (30 % weniger Fett)“; die Wahl wird als Tausch in `rz.rezepte` gespeichert. Körniger Frischkäse ist Hüttenkäse und hat keine Auswahl.
- `"schluessel"`: optionaler alter Name, unter dem gespeicherte Änderungen (Weglassen, Tausch, Einzeländerung) auf dem Gerät liegen. Bei Umbenennungen setzen, sonst gehen gespeicherte Änderungen verloren.
- Streukäse/Light-Käse überall Light-Streukäse (270/30/0,5/16). Bagels: Kochschinken vom Lidl (Dulano, 115/20/2/3), Käse Light-Cheddar in Scheiben (250/30/0,5/14).
- Scoops: 1 Scoop More Chunky Flavour = 1 Scoop ESN Flavor Powder = 3 g (Herstellerangaben).
- Toppings ohne Mengenangabe bekommen eine angenommene Grammmenge (`zusatz` „ca. {n} g angenommen“), sind eingerechnet und abwählbar.
- Weiße-Bohnen-Protein-Dessert: PDF-Werte sind Schätzwerte und liegen 10–41 % über der Zutatensumme; Ursache unklar, deshalb unverändert und Tausch/Weglassen gesperrt.

### Meine Notizen (seit 2026-12-24)
In jedem Rezept ganz unten der Bereich „Meine Notizen“: freier Text, wird beim Tippen automatisch gespeichert („✓ Gespeichert“), je Rezept auf dem Gerät unter `rz.notizen`. Wird das Feld geleert, bleibt die gespeicherte Notiz erhalten (Hinweis erscheint). Löschen nur über „Löschen“ und Bestätigung im Dialog („Abbrechen“ / „Löschen“).
