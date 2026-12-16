# Hayven – dein Lebenshof

Handy-App für den Lebenshof **Hayven**, gebaut mit [Expo](https://expo.dev) und React Native.
Die App läuft auf iPhone, Android und im Browser.

## Loslegen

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
dort einfach die echten Tiere eintragen. Statt Fotos zeigt die App vorerst ein Emoji je Tierart.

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

- Echte Fotos in den Tierprofilen
- Patenschaften und Spenden
- Neuigkeiten vom Hof
- Termine für Besuchstage und Helfereinsätze
