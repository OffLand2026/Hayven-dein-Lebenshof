# Hayven – dein Lebenshof

Handy-App für den Lebenshof **Hayven**, gebaut mit [Expo](https://expo.dev) und React Native.
Die App läuft auf iPhone, Android und im Browser.

## Web-App (spielbar)

Im Ordner `docs/` liegt die erste spielbare Version von Hayven als Web-App ohne Framework (HTML, CSS, JavaScript). GitHub Pages veröffentlicht diesen Ordner. Auf dem iPhone die Seite in Safari öffnen und über Teilen → „Zum Home-Bildschirm“ als App ablegen. Details in `docs/LIESMICH.md`.

## Expo-App: Loslegen

1. Abhängigkeiten installieren:

   ```bash
   npm install
   ```

2. App starten:

   ```bash
   npx expo start
   ```

   Danach den QR-Code mit der App **Expo Go** auf dem Handy scannen,
   oder im Terminal `a` (Android-Emulator), `i` (iOS-Simulator, nur macOS) bzw. `w` (Browser) drücken.

## Tierprofile

Der Tab **Tiere** zeigt alle Tiere des Hofs als Liste mit Filter nach Tierart.
Ein Tipp auf ein Tier öffnet sein Profil mit Steckbrief, Charakter, Geschichte,
besonderen Bedürfnissen und Patenschafts-Status.

Die Tiere stehen in `src/data/animals.ts`. **Das sind im Moment Beispieldaten** –
dort einfach die echten Tiere eintragen.

**Fotos:** Jedes Tier kann ein Hauptfoto und weitere Galerie-Fotos haben; ein Tipp darauf
öffnet sie im Vollbild. Wie das geht, steht in [`assets/images/tiere/README.md`](assets/images/tiere/README.md).
Ohne Foto zeigt die App ein Emoji der Tierart.

## Aufbau

- `src/app/` – die Bildschirme der App (jede Datei ist ein Bildschirm, Navigation über Expo Router)
- `src/app/tiere/` – Tierliste (`index.tsx`) und Tierprofil (`[id].tsx`)
- `src/data/animals.ts` – die Tierdaten
- `src/components/` – wiederverwendbare Bausteine
- `src/constants/theme.ts` – Farben und Abstände
- `assets/` – Bilder, App-Icon, Splash-Screen

## Nützliche Befehle

```bash
npx expo install <paket>   # Paket in passender Version hinzufügen
npx expo lint              # Code prüfen
npx tsc --noEmit           # TypeScript prüfen
```

## Nächste Schritte (Ideen)

- Echte Fotos der Tiere einfügen
- Patenschaften und Spenden
- Neuigkeiten vom Hof
- Termine für Besuchstage und Helfereinsätze
