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

## Aufbau

- `src/app/` – die Bildschirme der App (jede Datei ist ein Bildschirm, Navigation über Expo Router)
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

- Tierprofile mit Fotos und Geschichten
- Patenschaften und Spenden
- Neuigkeiten vom Hof
- Termine für Besuchstage und Helfereinsätze
