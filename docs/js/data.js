/* Hayven – Inhalte: Tiere, Geschichten, Wissen, Rezepte, Tipps.
   Alles hier ist reine Daten, die Logik steckt in app.js. */
(function () {
  "use strict";

  /* Verschonte Tiere pro Jahr. Grundlage: Animal Charity Evaluators (2021), weltweiter Durchschnitt,
     nur Wirbeltiere: etwa 105 Tiere für ein rein pflanzliches Jahr. Für vegetarisch sind Eier und Milch
     abgezogen (etwa eine Legehenne, ein männliches Küken, anteilig Milchkuh und Kalb). */
  const SAVED = {
    vegan: [["Wildfische", 78], ["Zuchtfische", 14], ["Hühner, Schweine, Rinder", 11], ["Legehenne und Küken", 2]],
    veggie: [["Wildfische", 78], ["Zuchtfische", 14], ["Hühner, Schweine, Rinder", 11]]
  };
  const PER_DAY = { vegan: 105 / 365, veggie: 103 / 365 };
  /* Warum der Unterschied klein ist, und was vegan trotzdem ausmacht */
  const WHY = {
    count: "Gezählt wird jedes Tier einzeln, und die meisten davon sind Fische. Für Eier und Milch werden pro Person und Jahr nur wenige Tiere gehalten, darum liegen vegan und vegetarisch bei der Zahl nah beieinander.",
    time: "Der Unterschied liegt in der Lebenszeit: Eine Legehenne lebt etwa eineinhalb Jahre im Stall, eine Milchkuh oft vier bis fünf Jahre, und jedes Jahr wird sie für die Milch erneut trächtig. Dazu kommen die männlichen Küken und Kälber, die keine Eier oder Milch geben."
  };

  /* Tiere: Zeichnung (Ursprung an den Füßen), Ansichtsfenster, Gewicht beim Einzug, Weg */
  const ART = {
    fisch: {
      n: "Fisch", w: 40, way: "both", vb: "-24 -14 48 28",
      svg: c => `<path d="M-12 0q12-10 24 0q-12 10-24 0z" fill="${c || "#ff9a5a"}"/><path d="M-12 0l-8-6v12z" fill="${c || "#ff7a59"}" opacity=".85"/><circle cx="6" cy="-1.5" r="1.6" fill="#22301c"/>`,
      cols: ["#ff9a5a", "#f5c542", "#7cc6e8", "#e86f6f", "#b9a6ff"]
    },
    huhn: {
      n: "Huhn", w: 30, way: "both", vb: "-32 -44 66 50",
      svg: c => `<ellipse cx="0" cy="2" rx="16" ry="4" fill="#000" opacity=".12"/><path d="M-14-14q0-16 16-16q14 0 14 14q0 14-16 14q-14 0-14-12z" fill="${c || "#fff"}"/><path d="M-14-12q8 8 22 4" stroke="#000" stroke-opacity=".08" stroke-width="3" fill="none"/><circle cx="8" cy="-26" r="9" fill="${c || "#fff"}"/><path d="M6-36q2-6 6-2q2-5 5 0" fill="#e8453c"/><path d="M16-26l7 2-7 3z" fill="#ffb020"/><circle cx="10" cy="-28" r="1.8" fill="#22301c"/><path d="M-4 0v-4M4 0v-4" stroke="#ffb020" stroke-width="2.5" stroke-linecap="round"/>`,
      cols: ["#ffffff", "#d9893f", "#8a5a3b", "#f3e2c2"]
    },
    ente: {
      n: "Ente", w: 12, way: "both", vb: "-32 -44 66 50",
      svg: c => `<ellipse cx="0" cy="2" rx="16" ry="4" fill="#000" opacity=".12"/><path d="M-16-10q0-12 16-12q14 0 14 10q0 10-16 10q-14 0-14-8z" fill="${c || "#f3efe6"}"/><circle cx="10" cy="-26" r="8" fill="#2f8a5a"/><path d="M8-18q-2 4 2 6" stroke="#fff" stroke-width="2" fill="none"/><path d="M17-26l8 1-8 3z" fill="#ffb020"/><circle cx="11" cy="-28" r="1.6" fill="#22301c"/><path d="M-3 0v-3M5 0v-3" stroke="#ffb020" stroke-width="2.5" stroke-linecap="round"/>`,
      cols: ["#f3efe6", "#c9a77a"]
    },
    schwein: {
      n: "Schwein", w: 10, way: "both", vb: "-32 -44 66 50",
      svg: c => `<ellipse cx="0" cy="2" rx="26" ry="5" fill="#000" opacity=".12"/><rect x="-24" y="-30" width="44" height="28" rx="14" fill="${c || "#f7a8b4"}"/><circle cx="20" cy="-20" r="12" fill="${c || "#f7a8b4"}"/><ellipse cx="28" cy="-18" rx="5" ry="4" fill="#ef8a9b"/><circle cx="27" cy="-18" r="1" fill="#b4566a"/><circle cx="30" cy="-18" r="1" fill="#b4566a"/><path d="M14-32l4-8 5 6z" fill="#ef8a9b"/><circle cx="20" cy="-23" r="1.8" fill="#22301c"/><path d="M-26-20q-6-2-4-6" stroke="#ef8a9b" stroke-width="2.5" fill="none"/><path d="M-14 0v-4M10 0v-4" stroke="#e48a99" stroke-width="5" stroke-linecap="round"/>`,
      cols: ["#f7a8b4", "#e9b48f"]
    },
    kuh: {
      n: "Kuh", w: 5, way: "vegan", vb: "-38 -58 82 64",
      svg: () => `<ellipse cx="0" cy="2" rx="32" ry="5" fill="#000" opacity=".12"/><rect x="-30" y="-40" width="52" height="32" rx="12" fill="#fff"/><path d="M-18-40q8 10-2 18q-8 2-10-6v-12z" fill="#2e2b28"/><circle cx="8" cy="-26" r="7" fill="#2e2b28"/><rect x="16" y="-48" width="22" height="24" rx="9" fill="#fff"/><rect x="22" y="-32" width="18" height="11" rx="5.5" fill="#f4b8b0"/><path d="M18-48l-6-6M36-48l5-6" stroke="#d9c7a8" stroke-width="3" stroke-linecap="round"/><circle cx="25" cy="-40" r="1.8" fill="#22301c"/><circle cx="33" cy="-40" r="1.8" fill="#22301c"/><path d="M-22 0v-8M-8 0v-8M6 0v-8M16 0v-8" stroke="#fff" stroke-width="6" stroke-linecap="round"/><path d="M-22 0h.1M-8 0h.1M6 0h.1M16 0h.1" stroke="#2e2b28" stroke-width="6" stroke-linecap="round"/>`,
      cols: [null]
    }
  };

  const NAMES = {
    fisch: ["Kiesel", "Blubb", "Perle", "Flitz", "Glimmer", "Nemo", "Silber", "Tupfer", "Welle", "Krümel", "Funkel", "Splash"],
    huhn: ["Frieda", "Gerda", "Henni", "Lotti", "Paula", "Rosi", "Hilde", "Elsa", "Marlene", "Wilma"],
    ente: ["Erna", "Quentin", "Dotti", "Pelle", "Watschel", "Greta"],
    schwein: ["Bruno", "Mathilda", "Rüssel", "Kurt", "Elfi", "Otto", "Babette"],
    kuh: ["Lotte", "Berta", "Klara", "Mo", "Erika", "Liesel"]
  };

  /* Charakterzüge */
  const TRAITS = ["neugierig", "gemütlich", "frech", "schüchtern", "verträumt", "mutig", "verfressen", "anhänglich"];

  /* Geschichten: je Art mehrere Varianten mit fünf Kapiteln. {n} = Name, {o} = ein anderes Tier vom Hof.
     Kapitel öffnen sich nach 0, 3, 7, 14 und 30 guten Tagen seit dem Einzug. */
  const CH_AT = [0, 3, 7, 14, 30];
  const CH_T = ["Ankunft", "Tag 3", "Tag 7", "Tag 14", "Tag 30"];
  const STORY = {
    fisch: [
      ["{n} ist ein kleiner Fisch, einer von vielen, die du jedes Jahr verschonst. Kaum im Teich, verschwindet {n} zwischen den Wasserpflanzen.",
        "Wenn du lange genug auf den Teich schaust, kommt {n} nach oben und schnappt nach einer Luftblase.",
        "{n} hat einen Schwarm gefunden. Der Teich wird jeden Tag ein bisschen lebendiger.",
        "Bei Sonnenschein glitzert {n} so hell, dass {o} am Ufer stehen bleibt und zuschaut.",
        "{n} kennt jetzt jeden Stein im Teich. Morgens schwimmt {n} immer zuerst zu der Stelle, an der dein Schatten aufs Wasser fällt."],
      ["{n} kommt in einem Eimer an und ist ganz still. Im Teich schwimmt {n} erst einmal drei Runden, ganz schnell.",
        "{n} hat ein Versteck unter dem Seerosenblatt. Nur die Schwanzflosse schaut heraus.",
        "{n} folgt jetzt den Enten, wenn sie über den Teich paddeln. Die Enten tun so, als merkten sie nichts.",
        "Ein Regentag. Alle anderen verstecken sich, nur {n} springt aus Freude über die Tropfen.",
        "{n} ist inzwischen der mutigste Fisch im Teich und begrüßt jeden Neuankömmling."]
    ],
    huhn: [
      ["{n} kommt mit zerzausten Federn und kahlen Stellen am Hals. Sie hat noch nie Gras unter den Füßen gespürt und bleibt die erste Nacht in der Transportkiste sitzen.",
        "Zum ersten Mal pickt {n} nach einem Grashalm. Dann nach noch einem. Am Abend wartet sie am Zaun, als du die App öffnest.",
        "{n} entdeckt das Sandbad hinter der Scheune und wälzt sich, bis sie ganz grau ist.",
        "Die kahlen Stellen wachsen zu. {n} hat beschlossen, dass {o} zu ihr gehört, und weicht nicht mehr von der Seite.",
        "{n} bekommt ihren Namen auf das Stallschild. Nach schweren Tagen sitzt sie morgens vor deiner Tür."],
      ["{n} ist klein, laut und hat sofort eine Meinung zu allem auf dem Hof.",
        "{n} hat herausgefunden, wo die Regenwürmer wohnen, und behält es für sich.",
        "{n} schläft zum ersten Mal oben auf der Stange, ganz stolz, neben den Großen.",
        "{n} und {o} sind jetzt eine Bande. Wo die eine ist, ist die andere nicht weit.",
        "{n} ist die Chefin im Hühnerstall geworden. Aber zu dir ist sie immer freundlich."]
    ],
    ente: [
      ["{n} watschelt vorsichtig aus der Kiste und bleibt am Rand des Teichs stehen. Wasser? So viel davon?",
        "Ein Sprung, ein Platscher: {n} schwimmt. Und schwimmt. Und will gar nicht mehr raus.",
        "{n} hat gelernt, kopfüber nach Wasserpflanzen zu tauchen. Nur das Hinterteil schaut heraus.",
        "{n} bringt {o} jeden Morgen eine Feder vorbei. Niemand weiß, warum.",
        "{n} führt jetzt die Entenparade an: jeden Abend einmal um den ganzen Hof."]
    ],
    schwein: [
      ["{n} ist groß, vorsichtig und versteckt sich hinter dem Heuballen. {n} war noch nie draußen.",
        "{n} findet die Schlammkuhle. Was folgt, ist das glücklichste Grunzen, das der Hof je gehört hat.",
        "{n} lernt den eigenen Namen. Wenn du rufst, kommt {n}: langsam, aber verlässlich.",
        "{n} und {o} haben sich angefreundet. {o} schläft am liebsten an {n}s warmen Bauch gekuschelt.",
        "Zum 30. guten Tag gibt es ein Kürbisfest. {n} frisst den größten Kürbis ganz allein."],
      ["{n} kommt mit einem Ohr, das ein bisschen schief steht. Es steht {n} ausgezeichnet.",
        "{n} gräbt mit dem Rüssel den halben Gemüsegarten um. Es gibt jetzt einen Zaun.",
        "{n} hat einen Lieblingsplatz im Schatten der Eiche und eine feste Mittagspause.",
        "{n} lässt sich von {o} den Rücken kratzen und grunzt dabei leise vor sich hin.",
        "{n} ist inzwischen das ruhigste Tier auf dem Hof. Neue Tiere legen sich gern zuerst neben {n}."]
    ],
    kuh: [
      ["{n} war viele Jahre Milchkuh. Sie kommt müde an und bleibt immer in der Nähe des Tors stehen.",
        "Zum ersten Mal frisst {n} mit den anderen auf der Weide. Die Hühner laufen zwischen ihren Beinen herum, es stört sie nicht.",
        "{n} hat ihre Lieblingsstelle unter der Eiche gefunden und döst dort in der Mittagssonne.",
        "{n} und {o} sind unzertrennlich. Wenn {o} ruft, hebt {n} den Kopf.",
        "{n} ist jetzt im Ruhestand, wie alle Tiere hier. Auf deinem Hof darf sie alt werden."]
    ]
  };

  /* Was war heute schwer? Tipps je Weg */
  const HARD = {
    vegan: [["Käse", "Käse ist oft der schwerste Schritt. Probier den Cashew-Aufstrich aus den Rezepten, der Geschmack gewöhnt sich in ein paar Wochen um."],
      ["Auswärts essen", "Schau vorher auf die Karte und frag nach Gerichten ohne Butter, Sahne und Ei. Viele Küchen passen das gern an."],
      ["Backen", "Ein Ei ersetzt du mit 1 EL geschroteten Leinsamen und 3 EL Wasser, 10 Minuten quellen lassen."],
      ["Heißhunger", "Heißhunger kommt oft von zu wenig Eiweiß oder Kalorien. Linsen, Tofu und Nüsse machen länger satt."],
      ["Familie und Freunde", "Bring etwas mit, das allen schmeckt. Ein gutes Essen überzeugt mehr als jede Diskussion."],
      ["Keine Zeit", "Ein Vorrat an Kichererbsen, Haferflocken und Tiefkühlgemüse rettet hektische Tage."]],
    veggie: [["Lust auf Fleisch", "Oft fehlt der würzige, rauchige Geschmack. Räuchertofu, geröstete Pilze und Sojasoße bringen ihn zurück."],
      ["Grillen", "Halloumi, Gemüsespieße und marinierter Tofu machen am Grill eine gute Figur."],
      ["Fisch und Sushi", "Avocado-, Gurken- und Tofu-Sushi gibt es in fast jedem Sushi-Laden."],
      ["Auswärts essen", "Frag nach, ob Soßen mit Fleischbrühe gemacht sind. Das ist die häufigste versteckte Falle."],
      ["Familie und Freunde", "Bring etwas mit, das allen schmeckt. Ein gutes Essen überzeugt mehr als jede Diskussion."],
      ["Keine Zeit", "Ein Vorrat an Kichererbsen, Eiern, Haferflocken und Tiefkühlgemüse rettet hektische Tage."]]
  };

  /* Wissen: [Thema, Weg, Titel, Text] */
  const KNOW = [
    ["tiere", "both", "Kühe haben Lieblingskühe", "In einer Studie der University of Northampton waren Kühe ruhiger, wenn ihre bevorzugte Partnerin dabei war."],
    ["tiere", "both", "Schweine nutzen Spiegel", "Schweine lernten in Versuchen, über einen Spiegel verstecktes Futter zu finden (Broom und Kollegen, 2009)."],
    ["tiere", "both", "Fische erkennen sich selbst", "Putzerlippfische bestanden 2019 einen Spiegeltest, als erste Fische überhaupt (Kohda und Kollegen)."],
    ["tiere", "both", "Hühner sind kluge Köpfe", "Hühner können sich Artgenossen merken und haben eine feste Rangordnung auf dem Hof."],
    ["tiere", "vegan", "Eier und Milch", "Für Eier und Milch werden Hennen und Kühe gehalten. Wer vegan lebt, verschont darum zusätzlich etwa eine Legehenne im Jahr."],
    ["naehr", "vegan", "Vitamin B12 ergänzen", "Wer vegan isst, braucht ein B12-Präparat. Das empfiehlt auch die Deutsche Gesellschaft für Ernährung."],
    ["naehr", "veggie", "B12 im Blick behalten", "Vegetarisch steckt B12 in Milchprodukten und Eiern. Wer davon wenig isst, lässt den Wert am besten einmal prüfen."],
    ["naehr", "both", "Eisen mit Vitamin C", "Pflanzliches Eisen aus Linsen oder Haferflocken nimmt der Körper besser auf, wenn Paprika, Zitrone oder Orange dabei sind."],
    ["naehr", "both", "Eiweiß aus Pflanzen", "Hülsenfrüchte, Tofu, Getreide und Nüsse zusammen decken den Eiweißbedarf gut ab."],
    ["naehr", "both", "Jod nicht vergessen", "Jodsalz im Alltag nutzen. Ohne Fisch fehlt sonst eine wichtige Jodquelle."],
    ["naehr", "vegan", "Omega-3 aus Pflanzen", "Leinöl, Walnüsse und Chiasamen liefern Omega-3. Algenöl ist die pflanzliche Quelle für die langen Fettsäuren aus Fisch."],
    ["naehr", "vegan", "Calcium ohne Milch", "Calciumreiches Mineralwasser, angereicherte Pflanzendrinks und Tofu mit Calciumsulfat helfen."],
    ["alltag", "both", "Versteckte Zutaten", "Gelatine steckt in vielen Gummibärchen, und manche Säfte werden mit Gelatine geklärt. Ein Blick auf die Packung lohnt sich."],
    ["alltag", "veggie", "Käse und Lab", "Viele Hartkäse wie klassischer Parmesan werden mit tierischem Lab gemacht. Es gibt sie auch mit mikrobiellem Lab."],
    ["alltag", "vegan", "Siegel helfen", "Das V-Label und die Veganblume zeigen auf einen Blick, ob ein Produkt vegan ist."],
    ["alltag", "both", "Klein anfangen", "Viele starten mit einem festen Tag pro Woche oder ersetzen erst das Frühstück. Jeder Schritt zählt auf dem Hof."]
  ];

  const SWAPS = [
    ["Kuhmilch", "Hafer-, Soja- oder Mandeldrink", "Kaffee, Müsli, Backen", "vegan"],
    ["Ei beim Backen", "1 EL Leinsamen + 3 EL Wasser, oder Apfelmus", "Kuchen, Muffins", "vegan"],
    ["Rührei", "Zerbröselter Tofu mit Kurkuma und Kala Namak", "Frühstück", "vegan"],
    ["Butter", "Pflanzenmargarine oder Kokosöl", "Brot, Backen", "vegan"],
    ["Sahne", "Hafer- oder Sojacuisine", "Soßen, Suppen", "vegan"],
    ["Käse über dem Essen", "Hefeflocken oder Cashew-Parmesan", "Pasta, Aufläufe", "vegan"],
    ["Hackfleisch", "Rote Linsen, Sojagranulat oder Walnüsse", "Bolognese, Chili", "both"],
    ["Hähnchen", "Räuchertofu, Seitan oder Kichererbsen", "Pfanne, Salat, Wraps", "both"],
    ["Thunfisch", "Zerdrückte Kichererbsen mit Nori", "Brot, Salat", "both"],
    ["Gelatine", "Agar-Agar", "Pudding, Tortenguss", "both"],
    ["Fleischbrühe", "Gemüsebrühe", "Suppen, Risotto", "both"]
  ];

  const RECIPES = [
    ["Rote-Linsen-Bolognese", 25, "vegan", ["150 g rote Linsen", "1 Dose Tomaten", "1 Zwiebel, 1 Knoblauchzehe", "Oregano, Salz, Pfeffer", "Nudeln nach Wahl"], "Zwiebel und Knoblauch anbraten, Linsen und Tomaten mit 300 ml Wasser 15 Minuten köcheln lassen, würzen, zu Nudeln servieren."],
    ["Kichererbsen-Curry", 20, "vegan", ["1 Dose Kichererbsen", "1 Dose Kokosmilch", "2 EL Currypaste", "1 Handvoll Spinat", "Reis"], "Currypaste kurz anrösten, Kokosmilch und Kichererbsen 10 Minuten köcheln, Spinat unterheben, mit Reis essen."],
    ["Tofu-Rührei", 10, "vegan", ["200 g Naturtofu", "½ TL Kurkuma", "1 Prise Kala Namak", "Schnittlauch", "Etwas Pflanzendrink"], "Tofu in die Pfanne bröseln, mit Kurkuma und einem Schuss Pflanzendrink 5 Minuten braten, mit Kala Namak und Schnittlauch würzen."],
    ["Cashew-Aufstrich", 10, "vegan", ["150 g Cashews, eingeweicht", "2 EL Hefeflocken", "Saft einer halben Zitrone", "1 kleine Knoblauchzehe", "Salz"], "Alles mit 50 ml Wasser cremig pürieren. Hält im Kühlschrank etwa 4 Tage."],
    ["Ofengemüse mit Halloumi", 35, "veggie", ["2 Paprika, 1 Zucchini", "1 rote Zwiebel", "200 g Halloumi", "Olivenöl, Rosmarin", "Fladenbrot"], "Gemüse mit Öl und Rosmarin 20 Minuten backen, Halloumi in Scheiben dazulegen und 10 Minuten mitbacken."],
    ["Spinat-Feta-Omelett", 10, "veggie", ["3 Eier", "1 Handvoll Spinat", "50 g Feta", "Salz, Pfeffer"], "Eier verquirlen, Spinat kurz anbraten, Eier darüber geben, Feta darüberbröseln und stocken lassen."]
  ];

  /* Trost nach einem schweren Tag ({n} = Tiername) */
  const COMFORT = [
    "{n} sitzt heute Morgen vor deiner Tür. Gestern war schwer, heute ist ein neuer Tag.",
    "{n} hat dir ein Gänseblümchen hingelegt. Niemand auf dem Hof ist böse.",
    "{n} stupst dich an. Der Hof bleibt, wie er ist, und wartet auf dich.",
    "{n} hat die ganze Nacht am Zaun gewartet. Schön, dass du wieder da bist."
  ];


  /* Startprogramm: 21 Tage, für alle, die vegan oder vegetarisch werden wollen. [Titel, Text, Aufgabe, Weg] */
  const START = [
    ["Warum willst du starten?", "Wer sein Warum kennt, bleibt dran. Für die Tiere, fürs Klima, für die Gesundheit: Alles zählt.", "Schreib dir einen Satz auf, warum du startest.", "both"],
    ["Ein Frühstück tauschen", "Fang mit der leichtesten Mahlzeit an. Haferflocken mit Obst, Brot mit Hummus oder Erdnussbutter.", "Iss morgen ein pflanzliches Frühstück.", "both"],
    ["Vorräte checken", "Schau in deinen Schrank: Nudeln, Reis, Linsen, Tomaten aus der Dose. Vieles ist schon pflanzlich.", "Finde fünf Dinge zu Hause, die schon passen.", "both"],
    ["Fleisch ersetzen", "Linsen in die Bolognese, Kichererbsen in den Salat, Räuchertofu in die Pfanne.", "Koch ein Gericht, in dem sonst Fleisch wäre.", "both"],
    ["Fisch ersetzen", "Fische sind die meisten Tiere, die du verschonst. Jod bekommst du über Jodsalz, Omega-3 aus Leinöl und Walnüssen.", "Stell auf Jodsalz um, falls du es noch nicht hast.", "both"],
    ["Pflanzendrink probieren", "Hafer, Soja, Mandel: Jeder schmeckt anders. Im Kaffee schäumen Barista-Sorten am besten.", "Probier zwei Pflanzendrinks und such dir einen Liebling.", "vegan"],
    ["Einkaufen mit Blick", "Achte auf das V-Label oder die Zutatenliste. Gelatine, Fischsoße und Fleischbrühe verstecken sich gern.", "Lies beim nächsten Einkauf drei Zutatenlisten.", "both"],
    ["Eier beim Backen", "Ein Ei ersetzt du mit 1 EL Leinsamen und 3 EL Wasser oder mit 3 EL Apfelmus.", "Back etwas ohne Ei, zum Beispiel Bananenbrot.", "vegan"],
    ["Käse ist kein Muss", "Käse ist für viele das Schwerste. Hefeflocken, Cashewcreme und guter Hummus helfen.", "Mach den Cashew-Aufstrich aus den Rezepten.", "vegan"],
    ["Lab im Käse", "Viele Hartkäse wie Parmesan werden mit Lab aus dem Kälbermagen gemacht. Es gibt sie auch mit mikrobiellem Lab.", "Prüf deinen Lieblingskäse auf das Lab.", "veggie"],
    ["Satt bleiben", "Hülsenfrüchte, Vollkorn und Nüsse machen lange satt. Hunger ist oft nur zu wenig Eiweiß.", "Iss heute eine Portion Hülsenfrüchte.", "both"],
    ["B12 klären", "Vitamin B12 steckt fast nur in tierischen Lebensmitteln. Vegan brauchst du ein Präparat, vegetarisch lohnt sich ein Blick auf den Wert.", "Besorg dir B12 oder frag in der Hausarztpraxis nach.", "both"],
    ["Auswärts essen", "Schau vorher auf die Karte. Viele Restaurants passen Gerichte gern an, wenn man freundlich fragt.", "Such dir ein Restaurant mit pflanzlichen Gerichten in deiner Nähe.", "both"],
    ["Familie und Freunde", "Du musst niemanden überzeugen. Ein gutes Essen sagt mehr als jede Diskussion.", "Koch oder bring etwas mit, das allen schmeckt.", "both"],
    ["Eine ganze Woche planen", "Wer plant, greift seltener zu Notlösungen. Drei feste Lieblingsgerichte reichen für den Anfang.", "Schreib drei Gerichte auf, die du diese Woche kochst.", "both"],
    ["Snacks parat haben", "Nüsse, Obst, Gemüsesticks mit Hummus. Hunger unterwegs ist die häufigste Falle.", "Pack dir morgen einen Snack ein.", "both"],
    ["Ausrutscher sind okay", "Ein Ausrutscher ist kein Scheitern. Jede pflanzliche Mahlzeit zählt, auch nach einem schwachen Tag.", "Sei heute nett zu dir.", "both"],
    ["Neues ausprobieren", "Tempeh, Seitan, Jackfruit, Linsennudeln: Es gibt so viel zu entdecken.", "Kauf ein Produkt, das du noch nie probiert hast.", "both"],
    ["Milch im Versteck", "Milchpulver und Molke stecken in Chips, Brot und Schokolade. Dunkle Schokolade ist oft ohne.", "Finde eine Schokolade ohne Milch.", "vegan"],
    ["Rückblick", "Schau, wie viele Tiere schon auf deinem Hof leben. Das hast du geschafft.", "Lies die Geschichte von einem deiner Tiere.", "both"],
    ["Dein neuer Alltag", "Drei Wochen, viele neue Gewohnheiten. Ab jetzt kannst du sagen: Ich lebe so.", "Entscheide, wie es für dich weitergeht.", "both"]
  ];

  /* Wusstest du? Lebensmittel und Getränke, bei denen man es oft nicht weiß.
     [Name, Antwort: vegan | veggie | nein | oft, Erklärung]  oft = kommt auf die Sorte an */
  const DYK = [
    ["Gummibärchen", "nein", "Klassische Gummibärchen enthalten Gelatine aus Schweine- oder Rinderhaut und -knochen. Es gibt sie aber auch mit Pektin oder Stärke."],
    ["Rotwein", "oft", "Wein wird manchmal mit Gelatine, Hühnereiweiß oder Hausenblase (aus Fischblasen) geklärt. Auf dem Etikett steht das nicht immer, das V-Label hilft."],
    ["Apfelsaft (klar)", "oft", "Klarer Saft kann mit Gelatine geklärt sein. Naturtrüber Saft ist meist nicht geklärt."],
    ["Bier", "vegan", "Bier nach dem deutschen Reinheitsgebot besteht aus Wasser, Malz, Hopfen und Hefe und ist damit fast immer vegan."],
    ["Pommes", "oft", "In Belgien und den Niederlanden werden Pommes traditionell oft in Rindertalg frittiert. In Deutschland meist in Pflanzenöl."],
    ["Parmesan", "nein", "Echter Parmigiano Reggiano wird immer mit tierischem Lab aus dem Kälbermagen hergestellt, ist also nicht einmal vegetarisch."],
    ["Worcestershiresauce", "nein", "Die klassische Rezeptur enthält Sardellen. Es gibt vegane Varianten."],
    ["Caesar-Dressing", "nein", "Das Original enthält Sardellen und Parmesan."],
    ["Rote Süßigkeiten (E120)", "nein", "Der Farbstoff Karmin (E120) wird aus Schildläusen gewonnen. Er steckt manchmal in Süßigkeiten, Joghurt und Getränken."],
    ["Glänzende Äpfel und Dragees (E904)", "veggie", "Schellack (E904) ist ein Harz aus den Ausscheidungen der Lackschildlaus. Er sorgt für Glanz auf Dragees und manchmal auf Obst."],
    ["Brot und Brötchen", "oft", "Viele Brote sind vegan, manche enthalten aber Milch, Butter, Joghurt oder Ei. Ein Blick auf die Zutaten hilft."],
    ["Nudeln", "oft", "Trockene Hartweizennudeln sind fast immer vegan. Frische Pasta und Eiernudeln enthalten Ei."],
    ["Chips", "oft", "Gesalzene Chips sind meist vegan. Paprika-, Sour-Cream- oder Käsechips enthalten oft Milchpulver oder Molke."],
    ["Dunkle Schokolade", "oft", "Viele Zartbitterschokoladen sind ohne Milch. Manche enthalten aber Butterreinfett oder Milchpulver."],
    ["Vitamin D in Säften", "veggie", "Vitamin D3 wird oft aus Wollfett (Lanolin) von Schafen gewonnen. Das ist vegetarisch, aber nicht vegan. Vegan ist D3 aus Flechten."],
    ["Pesto", "oft", "Pesto Genovese enthält Parmesan oder Pecorino, oft mit tierischem Lab. Es gibt viele vegane Pestos."],
    ["Marshmallows", "nein", "Klassische Marshmallows enthalten Gelatine."],
    ["Margarine", "oft", "Die meisten Margarinen sind vegan, manche enthalten aber Molke, Joghurt oder Fischöl."],
    ["Ketchup und Senf", "vegan", "Klassischer Ketchup und Senf sind fast immer vegan."],
    ["Fruchtgummi mit Glanz", "oft", "Auch ohne Gelatine kann Bienenwachs (E901) oder Schellack (E904) für den Glanz sorgen. Das ist vegetarisch, aber nicht vegan."],
    ["Sorbet", "oft", "Sorbet ist meist vegan, manchmal wird aber Eiweiß oder Honig verwendet."],
    ["Cola und Limonade", "vegan", "Die meisten Softdrinks sind vegan. Ausnahmen sind rote Getränke mit Karmin (E120)."],
    ["Backwaren mit L-Cystein (E920)", "oft", "L-Cystein macht Teig geschmeidiger. Es kann aus Federn oder Schweineborsten stammen, aber auch pflanzlich oder synthetisch hergestellt sein."],
    ["Instant-Kartoffelpüree", "oft", "Fertigpüree enthält oft Milchpulver. Es gibt Sorten ohne, oder man macht es mit Pflanzendrink selbst."]
  ];

  /* Bald neu: angekündigte Produkte (Stand Dezember 2026, nach Medienberichten, kann sich ändern).
     [Produkt, Marke, Wann, Weg, Info] */
  const SOON = [
    ["Haribo Pommes sauer ohne Gelatine", "Haribo", "Anfang 2027", "vegan", "Eine Rezeptur ohne Gelatine soll in Deutschland, Österreich und der Schweiz starten."],
    ["Pflanzliche Grill-Range „Like On Fire“", "Like", "ab April 2027", "vegan", "Fünf neue oder überarbeitete Grillprodukte, darunter eine Jalapeño-Bratwurst."],
    ["Mimo Cookie Dough", "Mimo", "2027", "vegan", "Veganer Keksteig aus der Tiefkühltruhe, bisher aus den Niederlanden bekannt."],
    ["Aufschnitt „Lachsschinken-Style“", "Billie Green", "zum Veganuary 2027", "vegan", "Pflanzlicher Aufschnitt im Lachsschinken-Stil."],
    ["„AllesGönner“", "Billie Green", "zum Veganuary 2027", "vegan", "Eine Art Tofu-Alternative aus Weizen- und Erbseneiweiß."]
  ];
  const SOON_SRC = "Quellen: This Is Vegan, vegconomist, Lebensmittel Praxis (Stand Dezember 2026). Termine können sich ändern.";

  /* Einstieg: Zahlen weltweit (FAO; Fische: Schätzung fishcount.org.uk) */
  const WORLD = [["über 80 Milliarden", "Landtiere werden jedes Jahr für unser Essen geschlachtet."], ["geschätzt über eine Billion", "Fische werden jedes Jahr gefangen oder gezüchtet."]];


  /* Umwelt: Ersparnis pro Tag gegenüber einer Ernährung mit mittlerem Fleischanteil (50–99 g Fleisch am Tag).
     Scarborough u. a. 2023, Nature Food, 55.504 Menschen in Großbritannien: mittlerer Fleischanteil 7,04 kg CO2e
     und etwa 780 l Wasser am Tag, vegetarisch 4,16 kg und 530 l, vegan 2,47 kg und 410 l. */
  const ENV = {
    co2: { vegan: 7.04 - 2.47, veggie: 7.04 - 4.16 },      // kg CO2-Äquivalente pro Tag
    water: { vegan: 780 - 410, veggie: 780 - 530 },         // Liter Wasser pro Tag (landwirtschaftliche Entnahme)
    src: "CO₂ und Wasser: Scarborough u. a. (2023), Nature Food, Ernährungsdaten von 55.504 Menschen in Großbritannien, verglichen mit einer Ernährung mit 50 bis 99 g Fleisch am Tag. CO₂ als CO₂-Äquivalente, Wasser als Entnahme für die Landwirtschaft.",
    car: 0.15,    // kg CO2 pro Autokilometer (Mittelklasse-Benziner, etwa)
    tub: 150      // Liter pro Badewanne
  };
  window.HAYVEN_DATA = { ENV, WHY, START, DYK, SOON, SOON_SRC, WORLD, SAVED, PER_DAY, ART, NAMES, TRAITS, STORY, CH_AT, CH_T, HARD, KNOW, SWAPS, RECIPES, COMFORT };
})();
