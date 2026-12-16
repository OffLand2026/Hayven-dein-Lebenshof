# Hayven – dein Lebenshof

Jeder vegane oder vegetarische Tag bringt dich einem geretteten Tier näher. Es zieht auf deinen Hof, bekommt einen Namen und erzählt dir mit jedem guten Tag ein neues Kapitel seiner Geschichte.

## Aufbau
- `index.html` – Gerüst, Navigation
- `css/style.css` – Gestaltung (hell und dunkel)
- `js/data.js` – Inhalte: Tiere, Geschichten, Wissen, Ersatz, Rezepte, Tipps
- `js/app.js` – Logik: Begrüßung, Abendrunde, Einzug, Geschichten, Wissen, Einstellungen
- `sw.js`, `manifest.webmanifest`, `icon.svg` – PWA

Kein Framework, kein Build. Zum Ausprobieren: `npx serve .` und im Browser öffnen. Gespeichert wird in `localStorage` (Schlüssel `hayven-v1`).

## Regeln
- Abendrunde einmal am Tag: geschafft = voller Schritt (106 bzw. 105 Tiere/365), fast = halber Schritt, heute nicht = kein Schritt, aber nie ein Verlust.
- Balken voll → ein Tier zieht ein (Fisch häufig, Kuh nur vegan).
- Kapitel öffnen sich nach 0, 3, 7, 14 und 30 guten Tagen seit dem Einzug.
- Testmodus (unter „Mehr“) erlaubt mehrere Tage hintereinander.

## Zahlen
Animal Charity Evaluators (2021), weltweiter Durchschnitt, nur Wirbeltiere: etwa 105 Tiere im Jahr vegetarisch, 106 vegan.
