/* Hayven – Inhalte: Tiere, Geschichten, Wissen, Rezepte, Tipps.
   Alles hier ist reine Daten, die Logik steckt in app.js. */
(function () {
  "use strict";

  /* Gerettete Tiere pro Jahr (Animal Charity Evaluators, weltweiter Durchschnitt, Wirbeltiere).
     Vegetarisch: Fleisch und Fisch. Vegan: zusätzlich etwa eine Legehenne. */
  const SAVED = {
    veggie: [["Wildfische", 79], ["Zuchtfische", 14], ["Fleischtiere", 12]],
    vegan: [["Wildfische", 79], ["Zuchtfische", 14], ["Fleischtiere", 12], ["Legehennen", 1]]
  };
  const PER_DAY = { veggie: 105 / 365, vegan: 106 / 365 };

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

  window.HAYVEN_DATA = { SAVED, PER_DAY, ART, NAMES, TRAITS, STORY, CH_AT, CH_T, HARD, KNOW, SWAPS, RECIPES, COMFORT };
})();
