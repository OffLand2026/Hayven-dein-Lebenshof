# Fotos der Tiere

Hier kommen die Fotos der Hof-Tiere hinein.

## So fügst du ein Foto hinzu

1. Foto in diesen Ordner legen, am besten mit dem Namen des Tiers, z. B. `rosalie.jpg`.
   - Format: `.jpg` oder `.png`
   - Größe: etwa 1200 Pixel breit reicht völlig; größere Bilder machen die App nur unnötig schwer.
   - Querformat (4:3) passt am besten zum großen Bild im Profil.
2. In `src/data/animals.ts` beim passenden Tier eintragen:

   ```ts
   {
     id: 'rosalie',
     name: 'Rosalie',
     // ...
     photo: require('@/assets/images/tiere/rosalie.jpg'),
     gallery: [
       require('@/assets/images/tiere/rosalie-2.jpg'),
       require('@/assets/images/tiere/rosalie-3.jpg'),
     ],
   },
   ```

- `photo` ist das Hauptfoto. Es erscheint rund in der Tierliste und groß oben im Profil.
- `gallery` ist optional. Diese Fotos erscheinen im Profil unter „Fotos“.
- Ein Tipp auf ein Foto öffnet es im Vollbild.

Statt einer Datei geht auch eine Internetadresse, z. B. `photo: 'https://example.org/rosalie.jpg'`.
Hat ein Tier kein Foto, zeigt die App weiterhin das Emoji der Tierart.
