/**
 * Tierprofile des Lebenshofs.
 *
 * ACHTUNG: Das sind Beispieldaten zum Ausprobieren der App.
 * Bitte durch die echten Tiere von Hayven ersetzen.
 */

export type Species = 'Schwein' | 'Rind' | 'Huhn' | 'Ziege' | 'Schaf' | 'Pferd';

export type Sponsorship = 'gesucht' | 'vergeben';

/**
 * Ein Foto: entweder eine Bilddatei aus dem Projekt,
 *   z. B. require('@/assets/images/tiere/rosalie.jpg'),
 * oder eine Internetadresse,
 *   z. B. 'https://example.org/fotos/rosalie.jpg'.
 */
export type Photo = number | string;

export type Animal = {
  id: string;
  name: string;
  species: Species;
  sex: 'weiblich' | 'männlich';
  /** Geburtsjahr, falls bekannt (sonst geschätzt) */
  birthYear: number;
  birthYearEstimated?: boolean;
  /** Ankunft auf dem Hof im Format JJJJ-MM-TT */
  arrivedOn: string;
  origin: string;
  traits: string[];
  story: string;
  specialNeeds?: string;
  sponsorship: Sponsorship;
  /** Hauptfoto für Liste und Profil. Ohne Foto wird ein Emoji angezeigt. */
  photo?: Photo;
  /** Weitere Fotos, die im Profil unter „Fotos“ erscheinen. */
  gallery?: Photo[];
};

export const speciesEmoji: Record<Species, string> = {
  Schwein: '🐷',
  Rind: '🐮',
  Huhn: '🐔',
  Ziege: '🐐',
  Schaf: '🐑',
  Pferd: '🐴',
};

/** Hintergrundfarbe für den Avatar je Tierart (hell, dunkel) */
export const speciesColor: Record<Species, { light: string; dark: string }> = {
  Schwein: { light: '#FBE1E6', dark: '#4A2A31' },
  Rind: { light: '#E8E2D6', dark: '#3D372D' },
  Huhn: { light: '#FCEFD2', dark: '#4A3D1E' },
  Ziege: { light: '#E3EEDD', dark: '#2C3B26' },
  Schaf: { light: '#ECECF4', dark: '#33343F' },
  Pferd: { light: '#EFE3D9', dark: '#43342A' },
};

export const animals: Animal[] = [
  {
    id: 'rosalie',
    name: 'Rosalie',
    species: 'Schwein',
    sex: 'weiblich',
    birthYear: 2019,
    arrivedOn: '2020-04-12',
    origin: 'Aus einem Mastbetrieb freigekauft',
    traits: ['verschmust', 'neugierig', 'liebt Schlammbäder'],
    story:
      'Rosalie kam als junges Schwein zu uns und war anfangs sehr scheu. Heute begrüßt sie jeden Besuch mit fröhlichem Grunzen und lässt sich am liebsten hinter den Ohren kraulen.',
    sponsorship: 'gesucht',
  },
  {
    id: 'bruno',
    name: 'Bruno',
    species: 'Rind',
    sex: 'männlich',
    birthYear: 2016,
    arrivedOn: '2018-09-03',
    origin: 'Ehemaliges Milchkalb',
    traits: ['ruhig', 'sanfter Riese', 'Chef der Herde'],
    story:
      'Bruno wäre als männliches Kalb eines Milchbetriebs nicht alt geworden. Bei uns hat er ein Zuhause gefunden und passt heute geduldig auf die jüngeren Rinder auf.',
    specialNeeds: 'Regelmäßige Klauenpflege',
    sponsorship: 'vergeben',
  },
  {
    id: 'henni',
    name: 'Henni',
    species: 'Huhn',
    sex: 'weiblich',
    birthYear: 2022,
    arrivedOn: '2023-06-20',
    origin: 'Aus einer Legehennen-Rettung',
    traits: ['mutig', 'frech', 'immer zuerst am Futter'],
    story:
      'Henni hatte bei ihrer Ankunft kaum Federn. Inzwischen ist ihr Gefieder nachgewachsen, und sie erkundet jeden Tag den ganzen Hof.',
    sponsorship: 'gesucht',
  },
  {
    id: 'flocke',
    name: 'Flocke',
    species: 'Schaf',
    sex: 'weiblich',
    birthYear: 2015,
    birthYearEstimated: true,
    arrivedOn: '2019-11-02',
    origin: 'Von einer Privatperson abgegeben',
    traits: ['gemütlich', 'anhänglich', 'Seniorin'],
    story:
      'Flocke ist unsere älteste Schafdame. Sie genießt ihren Ruhestand, lässt sich gern bürsten und verbringt die Mittagszeit im Schatten der großen Linde.',
    specialNeeds: 'Weiches Seniorenfutter, Gelenkpflege',
    sponsorship: 'gesucht',
  },
  {
    id: 'kasimir',
    name: 'Kasimir',
    species: 'Ziege',
    sex: 'männlich',
    birthYear: 2020,
    arrivedOn: '2021-03-15',
    origin: 'Aus schlechter Haltung übernommen',
    traits: ['verspielt', 'Kletterkünstler', 'Ausbruchsexperte'],
    story:
      'Kasimir findet jede Lücke im Zaun. Er klettert auf alles, was höher ist als er, und hat sich mit Bruno angefreundet.',
    sponsorship: 'vergeben',
  },
  {
    id: 'luna',
    name: 'Luna',
    species: 'Pferd',
    sex: 'weiblich',
    birthYear: 2008,
    arrivedOn: '2022-08-27',
    origin: 'Ausgemustertes Schulpferd',
    traits: ['sanft', 'vorsichtig', 'liebt Karotten'],
    story:
      'Luna hat viele Jahre Reitschülern geholfen. Jetzt darf sie einfach Pferd sein: grasen, dösen und mit ihrer Herde über die Weide ziehen.',
    specialNeeds: 'Leichte Arthrose, wird nicht mehr geritten',
    sponsorship: 'gesucht',
  },
];

/** Alle Fotos eines Tiers: zuerst das Hauptfoto, dann die Galerie. */
export function allPhotos(animal: Animal): Photo[] {
  return [...(animal.photo ? [animal.photo] : []), ...(animal.gallery ?? [])];
}

export function getAnimal(id: string): Animal | undefined {
  return animals.find((animal) => animal.id === id);
}

export function ageText(animal: Animal, today = new Date()): string {
  const years = today.getFullYear() - animal.birthYear;
  const label = years === 1 ? '1 Jahr' : `${years} Jahre`;
  return animal.birthYearEstimated ? `ca. ${label}` : label;
}

export function formatDate(isoDate: string): string {
  const [year, month, day] = isoDate.split('-');
  return `${day}.${month}.${year}`;
}
