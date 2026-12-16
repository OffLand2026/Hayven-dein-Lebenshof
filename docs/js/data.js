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

  /* Tiere: Zeichnung (Ursprung an den Füßen, Blick nach rechts), Ansichtsfenster, Gewicht beim Einzug, Weg.
     Jedes Tier hat Augen mit Glanzpunkt, rosige Wangen und ein kleines Lächeln. */
  const shade = (hex, f) => {                                   // f < 0 dunkler, f > 0 heller
    const n = parseInt(hex.slice(1), 16), ch = s => { let v = (n >> s) & 255; v = f < 0 ? v * (1 + f) : v + (255 - v) * f; return Math.round(v); };
    return "#" + [16, 8, 0].map(s => ch(s).toString(16).padStart(2, "0")).join("");
  };
  const eye = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#22301c"/><circle cx="${x + r * .35}" cy="${y - r * .4}" r="${r * .38}" fill="#fff"/>`;
  const blush = (x, y, rx) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${rx * .6}" fill="#ff8fa3" opacity=".55"/>`;
  const smile = (x, y, w) => `<path d="M${x - w} ${y}q${w} ${w * .9} ${w * 2} 0" fill="none" stroke="#22301c" stroke-width="1.3" stroke-linecap="round"/>`;
  /* traurige Variante für die Geschichte: Mund nach unten, Brauen hoch, keine Wangenröte */
  const frown = (x, y, w) => `<path d="M${x - w} ${y + w * .5}q${w} ${-w * .9} ${w * 2} 0" fill="none" stroke="#22301c" stroke-width="1.3" stroke-linecap="round"/>`;
  const brow = (x, y, r) => `<path d="M${x - r * 1.3} ${y - r * 1.7}l${r * 2.4} ${-r * .9}" stroke="#22301c" stroke-width="1.1" stroke-linecap="round"/>`;
  const ART = {
    fisch: {
      n: "Fisch", w: 40, way: "both", vb: "-24 -14 48 28",
      svg: c => { c = c || "#ff9a5a"; const d = shade(c, -.18), l = shade(c, .35);
        return `<path d="M-11 0l-9-8q-2 8 0 16z" fill="${d}"/><path d="M-12 0q4-11 14-11q11 0 15 11q-4 11-15 11q-10 0-14-11z" fill="${c}"/>
        <path d="M-4-9q4-6 10-3l-2 4z" fill="${d}"/><path d="M-2 4q4 4 8 1" fill="none" stroke="${d}" stroke-width="2" stroke-linecap="round"/>
        <path d="M-6-4q3 3 0 8M-1-6q3 5 0 11" fill="none" stroke="${l}" stroke-width="1.4" opacity=".8"/>
        ${eye(8, -2.5, 2.2)}${blush(7, 2.5, 1.8)}${smile(12, 3, 1.4)}`; },
      cols: ["#ff9a5a", "#f5c542", "#7cc6e8", "#e86f6f", "#b9a6ff"]
    },
    huhn: {
      n: "Huhn", w: 30, way: "both", vb: "-32 -44 66 50",
      svg: c => { c = c || "#ffffff"; const d = shade(c, -.14), l = shade(c, .4);
        return `<ellipse cx="0" cy="2" rx="15" ry="3.5" fill="#000" opacity=".12"/>
        <path d="M-4-6v7M4-6v7M-7 1h6M1 1h6" stroke="#e8a33d" stroke-width="2.4" stroke-linecap="round"/>
        <path d="M-14-18q-10-6-9-18q6 5 13 8z" fill="${d}"/>
        <ellipse cx="-1" cy="-15" rx="16" ry="12.5" fill="${c}" stroke="${d}" stroke-width="1"/><ellipse cx="2" cy="-10" rx="9" ry="5.5" fill="${l}" opacity=".5"/>
        <path d="M-10-16q6-6 13-1q-5 8-13 1z" fill="${d}"/>
        <circle cx="10" cy="-28" r="9.5" fill="${c}" stroke="${d}" stroke-width="1"/>
        <path d="M4-36q1-6 5-3q2-6 6-1q4-3 4 4q-7 3-15 0z" fill="#e2483d"/>
        <path d="M18.5-29.5l6.5 2.5-6.5 2.5z" fill="#f5a623"/><ellipse cx="17" cy="-22.5" rx="2" ry="3" fill="#e2483d"/>
        ${eye(13.5, -30, 2.2)}${blush(11, -24.5, 2.6)}`; },
      cols: ["#ffffff", "#d9893f", "#8a5a3b", "#f3e2c2"]
    },
    ente: {
      n: "Ente", w: 12, way: "both", vb: "-32 -44 66 50",
      svg: c => { c = c || "#f3efe6"; const d = shade(c, -.14), l = shade(c, .4);
        return `<ellipse cx="0" cy="2" rx="17" ry="3.5" fill="#000" opacity=".12"/>
        <path d="M-3-4v5M5-4v5" stroke="#f08a24" stroke-width="2.6" stroke-linecap="round"/><path d="M-6 1.5h6M2 1.5h7" stroke="#f08a24" stroke-width="2.6" stroke-linecap="round"/>
        <path d="M-19-12q-8-8-4-14q6 6 10 8z" fill="${d}"/>
        <path d="M-20-10q0-11 18-11q16 0 18 9q0 9-18 9q-18 0-18-7z" fill="${c}" stroke="${d}" stroke-width="1"/><ellipse cx="-1" cy="-6" rx="11" ry="3.5" fill="${l}" opacity=".5"/>
        <path d="M-12-11q8-6 16-1q-8 6-16 1z" fill="${d}"/>
        <path d="M8-14q-2-10 4-14" stroke="${c}" stroke-width="9" stroke-linecap="round" fill="none"/>
        <circle cx="13" cy="-27" r="8.5" fill="${c}" stroke="${d}" stroke-width="1"/>
        <path d="M19-27q9-1 11 2q-3 3-11 2z" fill="#f5a623"/><path d="M19-25q5 1 10 0" stroke="#d9861a" stroke-width="1" fill="none"/>
        ${eye(15.5, -29.5, 2)}${blush(13.5, -23.5, 2.4)}`; },
      cols: ["#f3efe6", "#c9a77a"]
    },
    schwein: {
      n: "Schwein", w: 10, way: "both", vb: "-32 -44 66 50",
      svg: (c, sad) => { c = c || "#f7a8b4"; const d = shade(c, -.14), dd = shade(c, -.28), l = shade(c, .35);
        return `<ellipse cx="0" cy="2" rx="25" ry="4.5" fill="#000" opacity=".12"/>
        <rect x="-19" y="-10" width="7" height="11" rx="3" fill="${d}"/><rect x="-8" y="-10" width="7" height="11" rx="3" fill="${d}"/><rect x="5" y="-10" width="7" height="11" rx="3" fill="${d}"/><rect x="13" y="-10" width="6" height="11" rx="3" fill="${d}"/>
        <path d="M-24-20q-7-3-6 3q1 5 5 1" fill="none" stroke="${d}" stroke-width="2.2" stroke-linecap="round"/>
        <rect x="-25" y="-31" width="46" height="25" rx="12.5" fill="${c}"/><ellipse cx="-4" cy="-24" rx="14" ry="5" fill="${l}" opacity=".45"/>
        <circle cx="19" cy="-21" r="12" fill="${c}"/>
        <path d="M10-31l-3-10 9 5z" fill="${d}"/><path d="M19-33l2-10 6 8z" fill="${d}"/>
        <ellipse cx="29" cy="-18" rx="5.5" ry="4.5" fill="${d}"/><ellipse cx="27.5" cy="-18" rx="1" ry="1.6" fill="${dd}"/><ellipse cx="30.5" cy="-18" rx="1" ry="1.6" fill="${dd}"/>
        ${eye(21, -25, 2.1)}${sad ? brow(21, -25, 2.1) + frown(25, -11.5, 2) : blush(17, -16, 3) + smile(25, -12, 2)}`; },
      cols: ["#f7a8b4", "#e9b48f"]
    },
    kuh: {
      n: "Kuh", w: 5, way: "vegan", vb: "-38 -58 82 64",
      svg: (c, sad) => `<ellipse cx="0" cy="2" rx="31" ry="5" fill="#000" opacity=".12"/>
        <g fill="#f4f1ea"><rect x="-26" y="-14" width="8" height="15" rx="3"/><rect x="-14" y="-14" width="8" height="15" rx="3"/><rect x="5" y="-14" width="8" height="15" rx="3"/><rect x="15" y="-14" width="8" height="15" rx="3"/></g>
        <g fill="#5b4a42"><rect x="-26" y="-2" width="8" height="4" rx="1.5"/><rect x="-14" y="-2" width="8" height="4" rx="1.5"/><rect x="5" y="-2" width="8" height="4" rx="1.5"/><rect x="15" y="-2" width="8" height="4" rx="1.5"/></g>
        <path d="M-30-34q-8 6-6 20" fill="none" stroke="#e3ddd2" stroke-width="2.4" stroke-linecap="round"/><path d="M-36-15q-2 4 1 6q3-2 1-6z" fill="#3a3330"/>
        <rect x="-31" y="-42" width="56" height="32" rx="13" fill="#fbf8f2" stroke="#e3ddd2" stroke-width="1"/>
        <path d="M-22-42q10 4 6 14q-8 4-14-4v-6q2-4 8-4z" fill="#3a3330"/><path d="M4-26q8-6 14 0q2 10-8 12q-8-2-6-12z" fill="#3a3330"/><ellipse cx="-8" cy="-16" rx="5" ry="3.5" fill="#3a3330"/>
        <ellipse cx="-2" cy="-36" rx="16" ry="4" fill="#fff" opacity=".7"/>
        <g transform="translate(-2 5)"><path d="M16-46q-6-6-10-2q2 5 10 4z" fill="#d9d2c6"/><path d="M35-46q6-6 10-2q-2 5-10 4z" fill="#d9d2c6"/>
        <path d="M19-52q-2-6 2-7M33-52q2-6-2-7" stroke="#e8d7a8" stroke-width="3" stroke-linecap="round" fill="none"/>
        <rect x="14" y="-54" width="24" height="26" rx="11" fill="#fbf8f2"/><path d="M14-46q6-6 12-2q-2 6-12 6z" fill="#3a3330"/>
        <ellipse cx="27" cy="-31" rx="12" ry="8" fill="#f4b6b6"/><ellipse cx="23" cy="-31" rx="1.6" ry="2.2" fill="#c97f86"/><ellipse cx="31" cy="-31" rx="1.6" ry="2.2" fill="#c97f86"/>
        ${eye(21, -43, 2.4)}${eye(33, -43, 2.4)}${sad ? frown(27, -25.5, 3) + brow(21, -43, 2.4) + `<path d="M35.9-47.2l-2.9-1.1" stroke="#22301c" stroke-width="1.1" stroke-linecap="round"/>` : smile(27, -26.5, 3) + blush(17, -36, 2.6) + blush(37, -36, 2.6)}</g>`,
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

  /* Rezepte: [Name, Minuten, Weg, Zutaten, Zubereitung, Kategorie]  fr = Frühstück, ha = Mittag und Abend, sn = Snacks und Aufstriche, su = Süßes */
  const RECIPES = [
    ["Rote-Linsen-Bolognese", 25, "vegan", ["150 g rote Linsen", "1 Dose Tomaten", "1 Zwiebel, 1 Knoblauchzehe", "Oregano, Salz, Pfeffer", "Nudeln nach Wahl"], "Zwiebel und Knoblauch anbraten, Linsen und Tomaten mit 300 ml Wasser 15 Minuten köcheln lassen, würzen, zu Nudeln servieren.", "ha"],
    ["Kichererbsen-Curry", 20, "vegan", ["1 Dose Kichererbsen", "1 Dose Kokosmilch", "2 EL Currypaste", "1 Handvoll Spinat", "Reis"], "Currypaste kurz anrösten, Kokosmilch und Kichererbsen 10 Minuten köcheln, Spinat unterheben, mit Reis essen.", "ha"],
    ["Chili sin Carne", 35, "vegan", ["100 g Sojagranulat", "300 ml Gemüsebrühe", "1 Zwiebel, 1 Paprika", "1 Dose Kidneybohnen, 1 Dose Mais", "1 Dose Tomaten", "Chili, Kreuzkümmel, Salz"], "Sojagranulat 10 Minuten in heißer Brühe quellen lassen. Zwiebel und Paprika anbraten, Granulat kurz mitbraten, Tomaten, Bohnen und Mais dazu und 20 Minuten köcheln. Kräftig würzen.", "ha"],
    ["Linsen-Dal", 30, "vegan", ["200 g rote Linsen", "1 Dose Kokosmilch", "1 Dose Tomaten", "1 Zwiebel, 1 Stück Ingwer, 2 Knoblauchzehen", "2 TL Currypulver, 1 TL Kurkuma", "Reis oder Fladenbrot"], "Zwiebel, Ingwer und Knoblauch anbraten, Gewürze kurz mitrösten. Linsen, Tomaten, Kokosmilch und 300 ml Wasser dazu und 20 Minuten köcheln, bis die Linsen zerfallen.", "ha"],
    ["Erdnuss-Nudeln", 15, "vegan", ["250 g Nudeln", "3 EL Erdnussmus", "3 EL Sojasoße", "Saft einer Limette", "1 TL Ahornsirup", "Gurke, Möhre, Frühlingszwiebel"], "Nudeln kochen. Erdnussmus, Sojasoße, Limette, Sirup und etwas Nudelwasser glatt rühren, mit den Nudeln mischen, Gemüse in Streifen darüber.", "ha"],
    ["Gemüsepfanne mit Räuchertofu", 20, "vegan", ["200 g Räuchertofu", "1 Brokkoli", "1 Paprika", "2 EL Sojasoße", "1 TL Sesamöl", "Reis"], "Tofu würfeln und knusprig braten. Gemüse dazu und 6 bis 8 Minuten mitbraten, mit Sojasoße und Sesamöl ablöschen, mit Reis essen.", "ha"],
    ["Pasta mit Brokkoli und Knoblauch", 15, "vegan", ["250 g Spaghetti", "1 Brokkoli", "3 Knoblauchzehen", "4 EL Olivenöl", "Chiliflocken, Zitronenschale", "2 EL Hefeflocken"], "Brokkoliröschen die letzten 4 Minuten mit den Nudeln kochen. Knoblauch in Öl sanft anbraten, Nudeln und Brokkoli darin schwenken, mit Chili, Zitrone und Hefeflocken würzen.", "ha"],
    ["Ofenkartoffeln mit Kräuter-Dip", 40, "vegan", ["1 kg Kartoffeln", "2 EL Öl, Rosmarin, Salz", "250 g Sojajoghurt natur", "1 Bund Kräuter", "1 Knoblauchzehe, Zitronensaft"], "Kartoffeln vierteln, mit Öl und Gewürzen 35 Minuten bei 200 °C backen. Joghurt mit gehackten Kräutern, Knoblauch, Zitrone und Salz verrühren.", "ha"],
    ["Kichererbsen-Wrap", 10, "vegan", ["1 Dose Kichererbsen", "1 EL Senf, 2 EL Sojajoghurt", "1 Gurke, Salat", "4 Weizen-Tortillas", "Salz, Pfeffer, Dill"], "Kichererbsen grob zerdrücken, mit Senf, Joghurt und Gewürzen mischen. Mit Gurke und Salat in die Tortillas wickeln.", "ha"],
    ["Tofu-Rührei", 10, "vegan", ["200 g Naturtofu", "½ TL Kurkuma", "1 Prise Kala Namak", "Schnittlauch", "Etwas Pflanzendrink"], "Tofu in die Pfanne bröseln, mit Kurkuma und einem Schuss Pflanzendrink 5 Minuten braten, mit Kala Namak und Schnittlauch würzen.", "fr"],
    ["Overnight Oats", 5, "vegan", ["50 g Haferflocken", "150 ml Pflanzendrink", "1 EL Chiasamen", "1 Handvoll Beeren", "1 TL Ahornsirup"], "Alles in einem Glas verrühren und über Nacht in den Kühlschrank stellen. Morgens mit frischem Obst essen.", "fr"],
    ["Bananen-Pancakes", 20, "vegan", ["150 g Mehl", "1 reife Banane", "200 ml Pflanzendrink", "1 TL Backpulver", "1 Prise Salz", "Öl zum Braten"], "Banane zerdrücken und mit den übrigen Zutaten glatt rühren. Kleine Pancakes in wenig Öl von beiden Seiten goldbraun backen.", "fr"],
    ["Hummus", 10, "vegan", ["1 Dose Kichererbsen", "2 EL Tahini", "Saft einer Zitrone", "1 Knoblauchzehe", "½ TL Kreuzkümmel, Salz"], "Kichererbsen abgießen, etwas Wasser auffangen. Alles mit 3 bis 4 EL davon cremig pürieren.", "sn"],
    ["Cashew-Aufstrich", 10, "vegan", ["150 g Cashews, eingeweicht", "2 EL Hefeflocken", "Saft einer halben Zitrone", "1 kleine Knoblauchzehe", "Salz"], "Alles mit 50 ml Wasser cremig pürieren. Hält im Kühlschrank etwa 4 Tage.", "sn"],
    ["Geröstete Kichererbsen", 30, "vegan", ["1 Dose Kichererbsen", "1 EL Öl", "1 TL Paprikapulver", "Salz"], "Kichererbsen gut trocken tupfen, mit Öl und Gewürzen mischen und 25 Minuten bei 200 °C knusprig rösten.", "sn"],
    ["Schoko-Mousse aus Aquafaba", 20, "vegan", ["Flüssigkeit aus 1 Dose Kichererbsen", "100 g Zartbitterschokolade ohne Milch", "1 EL Zucker", "1 Prise Salz"], "Kichererbsenwasser mit Zucker steif schlagen wie Eischnee. Geschmolzene, leicht abgekühlte Schokolade vorsichtig unterheben, 2 Stunden kühlen.", "su"],
    ["Bananen-Eis", 5, "vegan", ["2 gefrorene Bananen in Scheiben", "1 Schuss Pflanzendrink", "1 EL Kakao oder Erdnussmus"], "Alles im Mixer cremig pürieren und sofort essen.", "su"],
    ["Ofengemüse mit Halloumi", 35, "veggie", ["2 Paprika, 1 Zucchini", "1 rote Zwiebel", "200 g Halloumi (mit mikrobiellem Lab)", "Olivenöl, Rosmarin", "Fladenbrot"], "Gemüse mit Öl und Rosmarin 20 Minuten backen, Halloumi in Scheiben dazulegen und 10 Minuten mitbacken.", "ha"],
    ["Shakshuka", 25, "veggie", ["4 Eier", "1 Dose Tomaten", "1 Paprika, 1 Zwiebel", "1 TL Kreuzkümmel, 1 TL Paprikapulver", "Petersilie, Brot"], "Zwiebel und Paprika anbraten, Gewürze und Tomaten dazu und 10 Minuten einkochen. Mulden drücken, Eier hineinschlagen und zugedeckt stocken lassen.", "ha"],
    ["Griechischer Salat", 10, "veggie", ["1 Gurke, 3 Tomaten", "1 rote Zwiebel, Oliven", "200 g Feta (mit mikrobiellem Lab)", "Olivenöl, Oregano"], "Gemüse grob schneiden, Feta darüberbröseln, mit Öl und Oregano anmachen.", "ha"],
    ["Spinat-Feta-Omelett", 10, "veggie", ["3 Eier", "1 Handvoll Spinat", "50 g Feta (mit mikrobiellem Lab)", "Salz, Pfeffer"], "Eier verquirlen, Spinat kurz anbraten, Eier darüber geben, Feta darüberbröseln und stocken lassen.", "fr"],
    ["Joghurt-Bowl", 5, "veggie", ["200 g Naturjoghurt", "3 EL Müsli", "1 Handvoll Obst", "1 TL Honig"], "Joghurt in eine Schale geben, mit Müsli, Obst und Honig belegen.", "fr"],
    ["Pfannkuchen", 20, "veggie", ["200 g Mehl", "2 Eier", "350 ml Milch", "1 Prise Salz", "Butter zum Braten"], "Alles glatt rühren, 10 Minuten quellen lassen und dünne Pfannkuchen in wenig Butter backen. Süß mit Apfelmus oder herzhaft mit Spinat.", "su"]
  ];


  /* Trost nach einem schweren Tag ({n} = Tiername) */
  const COMFORT = [
    "{n} sitzt heute Morgen vor deiner Tür. Gestern war schwer, heute ist ein neuer Tag.",
    "{n} hat dir ein Gänseblümchen hingelegt. Niemand auf dem Hof ist böse.",
    "{n} stupst dich an. Der Hof bleibt, wie er ist, und wartet auf dich.",
    "{n} hat die ganze Nacht am Zaun gewartet. Schön, dass du wieder da bist."
  ];


  /* Startprogramm: drei Wochen, für alle, die vegan oder vegetarisch werden wollen.
     [Titel, Text, Aufgabe, Weg, Eingabe]  Eingabe: null = abhaken, {t:"text", ph}, {t:"pick", o:[…]}, {t:"multi", o:"rezepte"|[…], n} */
  const START = [
    ["Warum willst du starten?", "Wer sein Warum kennt, bleibt dran. Für die Tiere, fürs Klima, für die Gesundheit: Alles zählt. Dein Satz erscheint ab jetzt auf deinem Hof und erinnert dich an schweren Tagen.", "Schreib auf, warum du startest.", "both", { t: "text", ph: "Ich mache das, weil …" }],
    ["Ein Frühstück tauschen", "Fang mit der leichtesten Mahlzeit an. Viele Frühstücke sind schon pflanzlich oder fast.", "Welches pflanzliche Frühstück probierst du morgen?", "both", { t: "pick", o: ["Haferflocken mit Obst", "Brot mit Hummus", "Erdnussbutter-Toast", "Smoothie", "Tofu-Rührei", "Overnight Oats"] }],
    ["Vorräte checken", "Schau in deinen Schrank: Nudeln, Reis, Linsen, Tomaten aus der Dose. Vieles ist schon pflanzlich.", "Was hast du gefunden, das schon passt?", "both", { t: "text", ph: "z. B. Nudeln, Reis, Linsen, passierte Tomaten …" }],
    ["Fleisch ersetzen", "Linsen in die Bolognese, Kichererbsen in den Salat, Räuchertofu in die Pfanne.", "Womit ersetzt du diese Woche Fleisch?", "both", { t: "pick", o: ["Linsen", "Kichererbsen", "Räuchertofu", "Sojagranulat", "Seitan", "Tempeh"] }],
    ["Fisch ersetzen", "Fische sind die meisten Tiere, die du verschonst. Jod bekommst du über Jodsalz, Omega-3 aus Leinöl und Walnüssen.", "Ich nutze Jodsalz.", "both", null],
    ["Pflanzendrink probieren", "Hafer, Soja, Mandel: Jeder schmeckt anders. Im Kaffee schäumen Barista-Sorten am besten.", "Welcher Pflanzendrink ist dein Liebling?", "vegan", { t: "pick", o: ["Hafer", "Soja", "Mandel", "Erbse", "Reis", "Kokos"] }],
    ["Einkaufen mit Blick", "Achte auf das V-Label oder die Zutatenliste. Gelatine, Fischsoße und Fleischbrühe verstecken sich gern.", "Was hast du beim Einkaufen entdeckt?", "both", { t: "text", ph: "z. B. Gelatine in Gummibärchen …" }],
    ["Eier beim Backen", "Ein Ei ersetzt du mit 1 EL Leinsamen und 3 EL Wasser oder mit 3 EL Apfelmus.", "Ich habe etwas ohne Ei gebacken.", "vegan", null],
    ["Käse ist kein Muss", "Käse ist für viele das Schwerste. Hefeflocken, Cashewcreme und guter Hummus helfen.", "Was hilft dir gegen Lust auf Käse?", "vegan", { t: "pick", o: ["Hefeflocken", "Cashew-Aufstrich", "Hummus", "Veganer Käse", "Avocado"] }],
    ["Lab im Käse", "Viele Hartkäse wie Parmesan werden mit Lab aus dem Kälbermagen gemacht. Es gibt sie auch mit mikrobiellem Lab.", "Ich habe meinen Lieblingskäse auf das Lab geprüft.", "veggie", null],
    ["Satt bleiben", "Hülsenfrüchte, Vollkorn und Nüsse machen lange satt. Hunger ist oft nur zu wenig Eiweiß.", "Ich habe heute eine Portion Hülsenfrüchte gegessen.", "both", null],
    ["B12 klären", "Vitamin B12 steckt fast nur in tierischen Lebensmitteln. Vegan brauchst du ein Präparat, vegetarisch lohnt sich ein Blick auf den Wert.", "Ich habe mich um B12 gekümmert.", "both", null],
    ["Auswärts essen", "Schau vorher auf die Karte. Viele Restaurants passen Gerichte gern an, wenn man freundlich fragt.", "Welches Restaurant in deiner Nähe hat pflanzliche Gerichte?", "both", { t: "text", ph: "Name des Restaurants" }],
    ["Familie und Freunde", "Du musst niemanden überzeugen. Ein gutes Essen sagt mehr als jede Diskussion.", "Was kochst oder bringst du mit?", "both", { t: "text", ph: "z. B. Chili sin Carne für alle" }],
    ["Eine Woche planen", "Wer plant, greift seltener zu Notlösungen. Drei feste Lieblingsgerichte reichen für den Anfang.", "Such dir drei Rezepte für diese Woche aus.", "both", { t: "multi", o: "rezepte", n: 3 }],
    ["Snacks parat haben", "Hunger unterwegs ist die häufigste Falle. Mit einem Snack in der Tasche passiert das nicht.", "Welchen Snack packst du dir ein?", "both", { t: "pick", o: ["Nüsse", "Obst", "Gemüsesticks mit Hummus", "Reiswaffeln", "Studentenfutter"] }],
    ["Ausrutscher sind okay", "Ein Ausrutscher ist kein Scheitern. Jede pflanzliche Mahlzeit zählt, auch nach einem schwachen Tag.", "Was sagst du dir, wenn mal etwas schiefgeht?", "both", { t: "text", ph: "z. B. Morgen ist ein neuer Tag." }],
    ["Neues ausprobieren", "Tempeh, Seitan, Jackfruit, Linsennudeln: Es gibt so viel zu entdecken.", "Was probierst du als Nächstes?", "both", { t: "pick", o: ["Tempeh", "Seitan", "Jackfruit", "Linsennudeln", "Lupinen", "Seidentofu"] }],
    ["Milch im Versteck", "Milchpulver und Molke stecken in Chips, Brot und Schokolade. Dunkle Schokolade ist oft ohne.", "Ich habe eine Schokolade ohne Milch gefunden.", "vegan", null],
    ["Rückblick", "Schau, wie viele Tiere schon auf deinem Hof leben. Das hast du geschafft.", "Was hat sich für dich verändert?", "both", { t: "text", ph: "z. B. Ich koche viel mehr selbst." }],
    ["Dein neuer Alltag", "Drei Wochen, viele neue Gewohnheiten. Ab morgen kannst du sagen: Ich lebe so.", "Ich bin bereit für meinen neuen Alltag.", "both", null]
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

  /* Einstieg: die Geschichte von Rosa und ihrem Kalb Lumi. [Bild, Text] */
  const TALE = [
    ["birth", "Das ist Rosa. Heute Nacht hat sie ihr erstes Kalb bekommen. Wir nennen es Lumi."],
    ["close", "Rosa leckt Lumi trocken und lässt ihn nicht aus den Augen. Kühe sind fürsorgliche Mütter."],
    ["apart", "Nach wenigen Stunden wird Lumi von ihr getrennt. Ihre Milch ist für uns bestimmt."],
    ["call", "Rosa ruft nach ihrem Kind. Oft tagelang."],
    ["boy", "Lumi ist ein Junge. Er wird nie Milch geben. Nach wenigen Monaten wird er geschlachtet."],
    ["again", "Rosa wird jedes Jahr wieder trächtig, damit die Milch weiter fließt. Jedes Mal verliert sie ihr Kalb."],
    ["end", "Mit etwa fünf Jahren gibt sie weniger Milch. Dann wird auch Rosa geschlachtet. Kühe könnten 20 Jahre alt werden."],
    ["p-born", "Rosa ist nicht allein. Das ist Fanny. Sie kommt mit vielen Geschwistern zur Welt."],
    ["p-crate", "Ihre Mutter liegt in einem engen Metallkäfig, dem Kastenstand. Umdrehen kann sie sich dort nicht."],
    ["p-apart", "Nach drei bis vier Wochen wird Fanny von ihrer Mutter getrennt."],
    ["p-crowd", "Danach lebt sie mit vielen anderen Schweinen auf hartem Spaltenboden. Draußen war sie nie."],
    ["p-dream", "Schweine sind klug und neugierig, sie spielen gern und wälzen sich in der Sonne. Für Fanny gibt es das nicht."],
    ["p-end", "Mit etwa sechs Monaten wird Fanny geschlachtet. Schweine könnten 15 Jahre alt werden."]
  ];
  /* Danach: Fakten. [große Zahl, Text] Übliche Werte in Deutschland, Lebenserwartung wie auf Lebenshöfen, weltweit nach FAO */
  const FACTS = [
    ["5 Wochen", "So kurz lebt ein Masthuhn. Hühner können bis zu 8 Jahre alt werden."],
    ["über 1 Billion", "Fische werden geschätzt jedes Jahr gefangen oder gezüchtet. Auch sie empfinden Schmerz."],
    ["über 200 Millionen", "Landtiere werden weltweit geschlachtet, an jedem einzelnen Tag. Dazu kommen Milliarden Fische."]
  ];

  /* Einkaufszettel: Läden mit ihrer veganen Eigenmarke (Stand 2026, kann sich ändern) */
  const STORES = [
    ["aldi", "Aldi", "My Vay"], ["lidl", "Lidl", "Vemondo"], ["rewe", "Rewe", "Rewe Bio + vegan"], ["edeka", "Edeka", "Edeka My Veggie"],
    ["penny", "Penny", "Food For Future"], ["kaufland", "Kaufland", "K-take it veggie"], ["netto", "Netto", null], ["dm", "dm", null],
    ["bio", "Bioladen", null], ["markt", "Wochenmarkt", null], ["andere", "Anderer Laden", null]
  ];
  /* Automatisch tauschen: [Muster, vegane Alternative, vegetarische Alternative (null = bleibt)]. Reihenfolge zählt. */
  const AUTO = [
    ["gelatine", "Agar-Agar", "Agar-Agar"],
    ["gummibär|fruchtgummi|weingummi", "Fruchtgummi ohne Gelatine", "Fruchtgummi ohne Gelatine"],
    ["worcester", "vegane Worcestersauce", "vegane Worcestersauce"],
    ["rinderbrühe|hühnerbrühe|fleischbrühe|rinderfond|kalbsfond", "Gemüsebrühe", "Gemüsebrühe"],
    ["fischstäbchen", "vegane Fischstäbchen", "vegane Fischstäbchen"],
    ["thunfisch", "veganer Thunfisch", "veganer Thunfisch"],
    ["lachs", "Räuchertofu oder Karotten-Lachs", "Räuchertofu oder Karotten-Lachs"],
    ["fisch|garnele|shrimp|scampi|krabbe|sardelle|hering|forelle", "Tofu und Nori-Algen", "Tofu und Nori-Algen"],
    ["hack", "Erbsenhack oder Sojagranulat", "Erbsenhack oder Sojagranulat"],
    ["speck|bacon", "Räuchertofu", "Räuchertofu"],
    ["würstchen|bratwurst|wiener|currywurst", "vegane Würstchen", "vegane Würstchen"],
    ["schinken|salami|wurst|aufschnitt|mortadella|leberwurst|chorizo", "veganer Aufschnitt", "veganer Aufschnitt"],
    ["schnitzel", "veganes Schnitzel", "veganes Schnitzel"],
    ["hähnchen|huhn|hühn|chicken|pute|geflügel|nuggets", "Soja-Schnetzel oder vegane Chicken-Stücke", "Soja-Schnetzel oder vegane Chicken-Stücke"],
    ["steak|rind|schwein|fleisch|gulasch|filet|lamm|kalb|burger-patty|frikadelle", "Seitan, Tofu oder Soja-Medaillons", "Seitan, Tofu oder Soja-Medaillons"],
    ["eiernudel", "Hartweizennudeln (ohne Ei)", null],
    ["^(\\d+\\s*)?eier?$|\\beier\\b", "Ei-Ersatz oder Seidentofu", null],
    ["parmesan|grana padano|pecorino|gorgonzola", "Hefeflocken oder veganer Hartkäse", "Hartkäse mit mikrobiellem Lab"],
    ["frischkäse", "veganer Frischkäse", null],
    ["mozzarella", "vegane Mozzarella-Alternative", null],
    ["käse", "veganer Käse", "Käse mit mikrobiellem Lab"],
    ["crème fraîche|creme fraiche|schmand|saure sahne", "vegane Crème-fraîche-Alternative", null],
    ["sahne", "Hafer- oder Soja-Kochcreme", null],
    ["quark", "Sojaquark", null],
    ["joghurt", "Soja- oder Haferjoghurt", null],
    ["milchschoko", "Zartbitterschokolade (oft vegan)", null],
    ["butter", "Pflanzenmargarine", null],
    ["milch", "Haferdrink", null],
    ["honig", "Agavendicksaft oder Ahornsirup", null],
    ["mayo", "vegane Mayo", null]
  ];
  /* Wörter, die schon pflanzlich sind und nie getauscht werden */
  const PLANT = "vegan|pflanz|hafer|soja|mandel|kokos|reisdrink|reismilch|erbsen|tofu|seitan|cashew|erdnuss|kakaobutter|dinkel|linsen|gemüse|agar|ohne ei|ohne gelatine|lupine|tempeh|jackfruit";
  /* Regale: [Name, Muster] – das erste passende gewinnt */
  const AISLES = [
    ["Tiefkühl", "\\btk\\b|tiefkühl|gefroren"],
    ["Vorrat", "\\bdosen?\\b|\\bglas\\b|passata|tomatenmark|getrocknet|hefeflocken"],
    ["Obst & Gemüse", "apfel|äpfel|banane|birne|beere|zitrone|limette|orange|mandarine|traube|mango|avocado|tomate(?!nmark)|gurke|paprika|zwiebel|knoblauch|karotte|möhre|kartoffel|süßkartoffel|salat|spinat|brokkoli|blumenkohl|zucchini|aubergine|pilz|champignon|kürbis|lauch|sellerie|ingwer|kräuter|petersilie|basilikum|koriander|rucola|kohl|rote bete|radieschen|frühlingszwiebel|chili(?!pulver)|obst|gemüse(?!brühe)"],
    ["Kühlregal", "tofu|tempeh|seitan|joghurt|quark|käse|frischkäse|mozzarella|margarine|butter|aufschnitt|würstchen|schnitzel|hack|kochcreme|sahne|crème|schmand|hafer.*drink|haferdrink|sojadrink|drink|milch|ei-ersatz|chicken|schnetzel|medaillon|lachs|thunfisch|teig|hefe(?!flocken)|räuchertofu"],
    ["Tiefkühl", "tk |tiefkühl|gefroren|pizza|eis\\b|eiscreme|pommes|fischstäbchen|erbsen tk|beeren tk"],
    ["Brot & Backwaren", "brot|brötchen|toast|baguette|wrap|tortilla|fladen|knäcke|croissant"],
    ["Vorrat", "nudel|spaghetti|penne|reis|linsen|bohne|kichererbse|mais|dose|tomatenmark|passata|mehl|zucker|haferflocken|müsli|granola|öl|essig|salz|pfeffer|gewürz|curry|paprikapulver|kreuzkümmel|oregano|zimt|brühe|sojasauce|senf|ketchup|mayo|sirup|agave|nuss|nüsse|mandeln|samen|kerne|erdnussbutter|tahin|hummus|kokosmilch|sojagranulat|hefeflocken|agar|couscous|bulgur|quinoa|polenta|grieß|backpulver|vanille|kakao|marmelade|aufstrich|nori|currypaste|sauce|soße"],
    ["Getränke", "saft|wasser|limo|tee|kaffee|bier|wein|sekt|cola|schorle"],
    ["Süßes & Snacks", "schoko|keks|chips|gummi|riegel|kuchen|cracker|popcorn|praline|süß"],
    ["Drogerie & Haushalt", "zahnpasta|shampoo|duschgel|seife|spülmittel|waschmittel|deo|creme(?! fraîche)|klopapier|toilettenpapier|müllbeutel|schwamm"]
  ];

  window.HAYVEN_DATA = { TALE, FACTS, ENV, WHY, START, DYK, SOON, SOON_SRC, WORLD, SAVED, PER_DAY, ART, NAMES, TRAITS, STORY, CH_AT, CH_T, HARD, KNOW, SWAPS, RECIPES, COMFORT, STORES, AUTO, PLANT, AISLES };
})();
