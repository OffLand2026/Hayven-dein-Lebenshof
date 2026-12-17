/* Hayven – dein Lebenshof. Eine Web-App ohne Framework.
   Zustand liegt in localStorage (Schlüssel hayven-v1). */
(function () {
  "use strict";
  const D = window.HAYVEN_DATA;
  const LS = "hayven-v1";
  const MAX_PRE = 30;                               // so viele Tiere ziehen beim Start höchstens auf einmal ein
  const $ = s => document.querySelector(s);
  const $$ = s => document.querySelectorAll(s);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const uid = () => Math.random().toString(36).slice(2, 9);
  const reduce = () => window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Datum (lokal, nie UTC) ---------- */
  const pad = n => String(n).padStart(2, "0");
  const ymd = d => d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
  const parse = s => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
  const addDays = (s, n) => { const d = parse(s); d.setDate(d.getDate() + n); return ymd(d); };
  const diff = (a, b) => Math.round((parse(b) - parse(a)) / 864e5);
  let offset = 0;                                   // Testmodus: Tage vorspulen
  const today = () => addDays(ymd(new Date()), offset);
  const fmt = s => { const d = parse(s); return pad(d.getDate()) + "." + pad(d.getMonth() + 1) + "." + d.getFullYear(); };

  /* ---------- Zustand ---------- */
  const fresh = () => ({ v: 2, setup: false, path: "bin", mode: "vegan", farm: "Mein Hof", since: null, pre: 0, preDays: 0, start: null,
    days: [], prog: 0, animals: [], comfort: null, test: false, offset: 0, tasks: [], notes: {}, done: {}, why: "", dykDay: null, dyk: {}, backup: null, shop: null, geo: false, name: "", pin: null, ava: null, locked: false, seen: null });
  let S = load();
  function load() {
    try {
      const t = localStorage.getItem(LS);
      if (t) { const s = upgrade(JSON.parse(t)); if (s) return s; }
    } catch (e) {}
    return fresh();
  }
  /* Prüft einen gespeicherten oder importierten Stand und bringt ihn auf v2; null, wenn er nicht passt */
  function upgrade(s) {
    if (!s || typeof s !== "object" || Array.isArray(s)) return null;
    if (s.v === 1) { s.v = 2; s.path = "bin"; (s.days || []).forEach(d => { if (d.f == null) d.f = d.res === "ja" ? 1 : d.res === "fast" ? .5 : 0; }); }
    if (s.v !== 2 || !Array.isArray(s.animals) || !Array.isArray(s.days)) return null;
    if (!s.animals.every(a => a && typeof a === "object" && D.ART[a.art])) return null;
    return Object.assign(fresh(), s);
  }
  function save() { S.seen = Date.now(); try { localStorage.setItem(LS, JSON.stringify(S)); } catch (e) {} }
  /* Anmeldung: mit PIN, nach Abmelden oder nach längerer Pause zeigt Hayven den Willkommens-Bildschirm */
  const AWAY = 6 * 36e5;
  let unlocked = !(S.setup && (S.pin || S.locked || (S.seen && Date.now() - S.seen > AWAY)));
  let landed = false, hiddenAt = 0;
  offset = S.offset || 0;

  /* ---------- Abgeleitete Werte ---------- */
  const rate = m => D.PER_DAY[m || S.mode];
  const yearOf = m => D.SAVED[m || S.mode].reduce((s, [, v]) => s + v, 0);
  const wayWord = m => (m || S.mode) === "vegan" ? "vegan" : "vegetarisch";
  const Cap = s => s[0].toUpperCase() + s.slice(1);
  const todayEntry = () => S.days.find(d => d.day === today());
  const goodDays = () => S.preDays + S.days.filter(d => d.f > 0).length;
  const saved = () => S.pre + S.days.reduce((a, d) => a + d.f * rate(d.mode), 0);
  const dayNo = () => S.start ? Math.max(1, diff(S.start, today()) + 1) : 1;
  const streak = () => {
    let n = 0, d = todayEntry() ? today() : addDays(today(), -1);
    for (;;) { const e = S.days.find(x => x.day === d); if (!e) { if (S.preDays && d < S.start) n += S.preDays; break; } if (!(e.f > 0)) break; n++; d = addDays(d, -1); }
    return n;
  };
  const chOpen = a => D.CH_AT.filter(t => a.good >= t).length;
  const friendOf = a => { let f = S.animals.find(x => x.id === a.friend); if (!f) f = S.animals.find(x => x.id !== a.id); return f ? f.n : "der alte Hofhund vom Nachbarn"; };
  const storyOf = a => D.STORY[a.art][a.var % D.STORY[a.art].length].map(t => t.replaceAll("{n}", a.n).replaceAll("{o}", friendOf(a)));
  const num = x => x >= 10 ? Math.round(x).toLocaleString("de-DE") : x >= 1 ? x.toFixed(1).replace(".", ",") : x.toFixed(2).replace(".", ",");
  const envDay = (k, m) => D.ENV[k][m || S.mode];
  const envSaved = k => S.preDays * envDay(k) + S.days.reduce((a, d) => a + d.f * envDay(k, d.mode), 0);
  const fCO2 = kg => kg >= 1000 ? (kg / 1000).toFixed(kg >= 10000 ? 0 : 1).replace(".", ",") + " t" : Math.round(kg).toLocaleString("de-DE") + " kg";
  const fL = l => l >= 1e6 ? (l / 1e6).toFixed(1).replace(".", ",") + " Mio. l" : Math.round(l).toLocaleString("de-DE") + " l";
  const steps = () => D.START.filter(s => s[3] === "both" || s[3] === S.mode);

  /* ---------- Tiere zeichnen ---------- */
  const art = (a, x, y, sc, cls) => `<g transform="translate(${x} ${y}) scale(${sc})"><g class="${cls || "bob"}" style="animation-delay:${(a.id.charCodeAt(0) % 7) * .3}s">${D.ART[a.art].svg(a.col)}</g></g>`;
  const pic = (a, w) => `<svg viewBox="${D.ART[a.art].vb}" width="${w}" height="${Math.round(w * .78)}" aria-hidden="true">${D.ART[a.art].svg(a.col)}</svg>`;

  /* ---------- Einzug ---------- */
  function newAnimal(born) {
    const pool = Object.keys(D.ART).filter(k => D.ART[k].way === "both" || D.ART[k].way === S.mode);
    let r = Math.random() * pool.reduce((s, k) => s + D.ART[k].w, 0), k = pool[0];
    for (const p of pool) { r -= D.ART[p].w; if (r <= 0) { k = p; break; } }
    const used = new Set(S.animals.map(a => a.n));
    const free = D.NAMES[k].filter(n => !used.has(n));
    const a = { id: uid(), art: k, n: free.length ? pick(free) : pick(D.NAMES[k]) + " " + (S.animals.length + 1), trait: pick(D.TRAITS),
      col: pick(D.ART[k].cols), var: Math.floor(Math.random() * D.STORY[k].length), born: born || today(), good: 0, friend: S.animals.length ? pick(S.animals).id : null };
    if (born) a.good = Math.max(0, diff(born, today()));
    S.animals.push(a);
    return a;
  }

  /* Schon vegan/vegetarisch seit …: verschonte Tiere nachtragen, die letzten ziehen auf den Hof */
  function applySince(since) {
    const days = Math.max(0, diff(since, today()));
    S.since = since; S.preDays = days; S.pre = days * rate();
    const want = Math.min(MAX_PRE, Math.floor(S.pre));
    const have = S.animals.filter(a => a.pre).length;
    const made = [];
    for (let i = have; i < want; i++) {
      const back = Math.round(days * (1 - (i + 1) / (want + 1)));      // gleichmäßig über die Zeit verteilt
      const a = newAnimal(addDays(today(), -back)); a.pre = true; made.push(a);
    }
    S.animals.sort((x, y) => x.born < y.born ? -1 : x.born > y.born ? 1 : 0);
    S.prog = S.pre % 1;
    return made;
  }

  /* ---------- Icons, Gruß, Profilbild ---------- */
  const IC = {
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>',
    home: '<path d="M3 20V10l9-6 9 6v10M9 20v-6h6v6"/>',
    heart: '<path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10z"/>',
    paw: '<circle cx="6.5" cy="11" r="2"/><circle cx="17.5" cy="11" r="2"/><circle cx="9.5" cy="6.5" r="2"/><circle cx="14.5" cy="6.5" r="2"/><path d="M8 18c0-3 2-5.5 4-5.5s4 2.5 4 5.5c0 2-2 2-4 2s-4 0-4-2z"/>',
    lock: '<rect x="5" y="11" width="14" height="10" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    refresh: '<path d="M20 12a8 8 0 1 1-2.3-5.7M20 4v5h-5"/>',
    play: '<circle cx="12" cy="12" r="9"/><path d="M10 8.5l5 3.5-5 3.5z"/>',
    flask: '<path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 1.7 3h10.6a2 2 0 0 0 1.7-3l-5-9V3"/>',
    out: '<path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 16l-4-4 4-4M6 12h10"/>',
    trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
    chev: '<path d="M9 6l6 6-6 6"/>',
    flame: '<path d="M12 21c-4 0-7-3-7-7 0-4 4-6 4-10 3 2 4 4 4 6 1-1 2-2 2-4 2 2 4 5 4 8 0 4-3 7-7 7z"/>',
    cal: '<rect x="4" y="5" width="16" height="16" rx="3"/><path d="M4 10h16M9 3v4M15 3v4"/>',
    leaf: '<path d="M5 19C5 9 11 4 20 4c0 9-5 15-15 15zM5 19l8-8"/>',
    drop: '<path d="M12 3s7 8 7 12a7 7 0 0 1-14 0c0-4 7-12 7-12z"/>',
    sprout: '<path d="M12 21v-9M12 12c0-4-3-6-7-6 0 4 3 6 7 6zM12 12c0-4 3-7 8-7 0 5-3 7-8 7z"/>',
    bulb: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.6.6 1 1.4 1 2.5h6c0-1.1.4-1.9 1-2.5A6 6 0 0 0 12 3z"/>',
    pill: '<path d="M10.5 3.5a5 5 0 0 1 7 7l-7 7a5 5 0 0 1-7-7z"/><path d="M7 7l7 7"/>',
    bag: '<path d="M6 8h12l-1 12H7zM9 8V6a3 3 0 0 1 6 0v2"/>',
    quest: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .9-1 1.7M12 17h.01"/>',
    save: '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',
    quote: '<path d="M7 7h4v4c0 3-1.5 5-4 6M14 7h4v4c0 3-1.5 5-4 6"/>'
  };
  const I = (k, c) => `<svg class="i ${c || ""}" viewBox="0 0 24 24" aria-hidden="true">${IC[k]}</svg>`;
  const hello = () => { const h = new Date().getHours(); return h < 5 ? "Gute Nacht" : h < 11 ? "Guten Morgen" : h < 17 ? "Schön, dass du da bist" : h < 22 ? "Guten Abend" : "Gute Nacht"; };
  const avaOf = () => S.animals.find(a => a.id === S.ava) || S.animals[0] || null;
  const avatar = (w, cls) => { const a = avaOf();
    return `<span class="ava ${cls || ""}" style="width:${w}px;height:${w}px">${a ? `<svg viewBox="${D.ART[a.art].vb}" aria-hidden="true">${D.ART[a.art].svg(a.col)}</svg>` : `<b>${esc((S.name || S.farm || "H").trim().charAt(0).toUpperCase())}</b>`}</span>`; };
  /* PIN nur als Sperre auf diesem Gerät, nicht als echte Verschlüsselung */
  const pinHash = p => { let h = 5381; for (const c of "hayven:" + p) h = ((h << 5) + h + c.charCodeAt(0)) >>> 0; return h.toString(36); };

  /* ---------- Szene ---------- */
  const LAND = [[120, 296], [240, 318], [350, 300], [180, 368], [300, 372], [410, 352], [70, 350], [400, 404], [290, 278], [190, 282], [60, 300], [120, 400]];
  const POND = [[470, 318], [520, 326], [495, 340], [548, 310], [452, 332], [512, 304], [538, 340], [478, 300], [560, 326], [500, 316]];
  const BARN = name => `<g transform="translate(40 118)"><path d="M0 80V30L55 0l55 30v50z" fill="#d1553c"/><path d="M0 80V30L55 0v80z" fill="#b8452f"/><path d="M-6 32L55-4l61 36" stroke="#fff" stroke-width="5" fill="none"/><rect x="38" y="40" width="34" height="40" fill="#5c2117"/><g class="gate"><g class="gl"><rect x="38" y="40" width="17" height="40" fill="#8f3324"/><path d="M38 40l17 40M55 40L38 80" stroke="#fff" stroke-width="2.5"/></g><g class="gr"><rect x="55" y="40" width="17" height="40" fill="#8f3324"/><path d="M55 40l17 40M72 40L55 80" stroke="#fff" stroke-width="2.5"/></g></g><rect x="20" y="-14" width="70" height="16" rx="4" fill="#fff"/><text x="55" y="-2" text-anchor="middle" font-size="11" font-weight="800" fill="#8f3324" font-family="Nunito, sans-serif">${esc(name.slice(0, 14))}</text></g>`;
  const HILLS = night => `<path d="M0 220q160-60 320-20t320-10v250H0z" fill="${night ? "#4f7a3a" : "#a8d880"}"/><path d="M0 240q200-40 360 0t280-6v206H0z" fill="${night ? "#3f6a2e" : "#7cbf55"}"/>`;
  const FENCE = `<g stroke="#c49a6c" stroke-width="5" stroke-linecap="round" opacity=".9"><path d="M0 392h250"/><path d="M0 412h250"/><path d="M20 382v40M90 382v40M160 382v40M230 382v40"/></g>`;
  const POND_SVG = `<ellipse cx="505" cy="322" rx="100" ry="36" fill="#5fb6d6"/><ellipse cx="495" cy="314" rx="70" ry="18" fill="#86cfe6"/>`;
  function scene() {
    const land = S.animals.filter(a => a.art !== "fisch"), fish = S.animals.filter(a => a.art === "fisch");
    const h = new Date().getHours(), night = h >= 20 || h < 6;
    return `<svg viewBox="0 0 640 440" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${esc(S.farm)} mit ${S.animals.length} Tieren">
      <defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${night ? "#1d2c4f" : "#9fd8f0"}"/><stop offset="1" stop-color="${night ? "#3d5584" : "#e6f6fb"}"/></linearGradient></defs>
      <rect width="640" height="440" fill="url(#sky)"/>
      ${night ? `<circle cx="540" cy="70" r="30" fill="#f4f1e6"/><circle cx="552" cy="62" r="28" fill="#1d2c4f"/>` : `<circle cx="540" cy="76" r="40" fill="#ffc94a"/><g fill="#fff" opacity=".85" class="drift"><ellipse cx="120" cy="86" rx="46" ry="16"/><ellipse cx="150" cy="74" rx="30" ry="16"/><ellipse cx="380" cy="58" rx="38" ry="12"/></g>`}
      ${HILLS(night)}${BARN(S.farm)}${FENCE}${POND_SVG}
      ${fish.slice(-POND.length).map((a, i) => art(a, POND[i][0], POND[i][1], 1.5, "swim")).join("")}
      ${land.slice(-LAND.length).map((a, i) => ({ a, p: LAND[i] })).sort((x, y) => x.p[1] - y.p[1]).map(({ a, p }) => `<g data-ani="${a.id}" role="button" aria-label="${esc(a.n)}" class="tap">${art(a, p[0], p[1], 1.6)}</g>`).join("")}
      ${S.animals.length === 0 ? `<text x="320" y="300" text-anchor="middle" font-size="18" font-weight="800" fill="#fff" font-family="Nunito, sans-serif">Dein Hof wartet auf das erste Tier</text>` : ""}
    </svg>`;
  }

  /* ---------- Ansichten ---------- */
  let tab = "hof", kTab = "wissen", kFilter = "all", rCat = "all", tFilter = "all";
  function render() {
    if (!S.setup) return landed ? onboarding("story") : landing();
    if (!unlocked) return login();
    $("#nav").hidden = false;
    document.body.classList.remove("dark-intro", "auth");
    $$("#nav [data-tab]").forEach(b => b.setAttribute("aria-current", b.dataset.tab === tab ? "page" : "false"));
    try {
      $("#view").innerHTML = tab === "hof" ? viewHof() : tab === "tiere" ? viewTiere() : tab === "wissen" ? viewWissen() : tab === "rechner" ? `<header class="top"><p class="eyebrow">Deine Wirkung</p><h1>Rechner</h1></header>${calc()}` : tab === "alltag" ? viewAlltag() : viewMehr();
      bind();
    } catch (e) { broken(e); }
  }
  /* Passt etwas nicht zusammen (meist halb geladenes Update), alles frisch laden. Dein Hof bleibt dabei erhalten. */
  function broken(e) {
    $("#view").innerHTML = `<header class="top"><h1>Kurz neu laden</h1></header><div class="card"><p>Hayven hat gerade ein Update bekommen und ist noch nicht ganz fertig geladen. Deine Tiere und Daten bleiben erhalten.</p>
      <button class="btn" type="button" id="hardReload">Jetzt neu laden</button><p class="muted small">${esc(e && e.message || "")}</p></div>`;
    $("#hardReload").onclick = hardReload;
  }
  async function hardReload() {
    try { if (window.caches) for (const k of await caches.keys()) await caches.delete(k); } catch (e) {}
    try { if (navigator.serviceWorker) for (const r of await navigator.serviceWorker.getRegistrations()) await r.update(); } catch (e) {}
    location.reload();
  }

  const ANS = { vegan: ["Vegan", "ok"], veggie: ["Vegetarisch, aber nicht vegan", "mid"], nein: ["Nicht vegetarisch", "no"], oft: ["Kommt auf die Sorte an", "mid"] };
  const recipesFor = () => D.RECIPES.filter(r => r[2] === "vegan" || S.mode === "veggie");
  function stepInput(st) {
    const k = st[0], inp = st[4], v = S.notes[k];
    if (!inp) { const done = !!S.done[k]; return `<button type="button" class="task" id="task" aria-pressed="${done}"><span class="box">${done ? "✓" : ""}</span><span>${esc(st[2])}</span></button>`; }
    if (inp.t === "text") return `<form id="stepF" class="stepf"><label class="field" for="stepIn">${esc(st[2])}<textarea id="stepIn" rows="2" maxlength="200" placeholder="${esc(inp.ph)}">${esc(v || "")}</textarea></label><button class="btn small" type="submit">${v ? "Ändern" : "Speichern"}</button></form>`;
    const opts = inp.o === "rezepte" ? recipesFor().map(r => r[0]) : inp.o, sel = Array.isArray(v) ? v : v ? [v] : [];
    return `<p class="q">${esc(st[2])}${inp.t === "multi" ? ` <span class="muted small">(${sel.length} von ${inp.n})</span>` : ""}</p><div class="chips">${opts.map((o, i) => `<button type="button" class="chip" id="opt-${i}" data-opt="${esc(o)}" aria-pressed="${sel.includes(o)}">${esc(o)}</button>`).join("")}</div>`;
  }
  function startCard() {
    if (S.path !== "werden") return "";
    const L = steps(), i = Math.min(dayNo(), L.length) - 1, st = L[i];
    const nDone = L.filter(x => S.done[x[0]]).length;
    if (dayNo() > L.length) return `<div class="card start"><p class="eyebrow">Dein Start ist geschafft</p><h3>${L.length} Tage liegen hinter dir</h3><p>Fühlt es sich schon nach Alltag an? Dann stell um, und Hayven zählt ab jetzt jeden Tag als ganzen ${wayWord()}en Tag.</p><button class="btn" type="button" id="becomeBin">Ich lebe jetzt ${wayWord()}</button><button class="btn ghost" type="button" id="moreStart">Noch eine Runde üben</button></div>`;
    return `<div class="card start"><div class="row"><p class="eyebrow">Dein ${S.mode === "vegan" ? "Vegan" : "Veggie"}-Start · Tag ${i + 1} von ${L.length}</p><span class="muted small">${nDone} erledigt</span></div>
      <div class="dots" aria-hidden="true">${L.map((x, j) => `<i class="${S.done[x[0]] ? "on" : j === i ? "now" : ""}"></i>`).join("")}</div>
      <h3>${esc(st[0])}</h3><p>${esc(st[1])}</p>
      ${stepInput(st)}
      ${S.done[st[0]] && st[4] ? `<p class="done">Erledigt, super!</p>` : ""}
      ${nDone ? `<details class="notes"><summary>Deine Antworten bisher</summary>${L.filter(x => S.notes[x[0]]).map(x => `<p><b>${esc(x[0])}:</b> ${esc([].concat(S.notes[x[0]]).join(", "))}</p>`).join("") || "<p class=\"muted\">Noch keine Antworten.</p>"}</details>` : ""}</div>`;
  }
  const whyCard = () => S.why ? `<div class="card dc why-card"><p class="eyebrow">${I("quote")}Dein Warum</p><p class="quote">„${esc(S.why)}“</p></div>` : "";

  /* Frage des Tages aus „Wusstest du?“ */
  function dykToday() {
    if (S.dykDay && S.dykDay.day === today()) { const d = D.DYK.find(x => x[0] === S.dykDay.n); if (d) return d; }
    const open = D.DYK.filter(x => !(x[0] in S.dyk)), L = open.length ? open : D.DYK;
    const d = L[(dayNo() * 7 + S.animals.length) % L.length];
    S.dykDay = { day: today(), n: d[0] }; save();
    return d;
  }
  function dykCard() {
    const d = dykToday(), i = D.DYK.indexOf(d), g = S.dyk[d[0]], a = ANS[d[1]];
    return `<div class="card dc dyk today"><p class="eyebrow">${I("quest")}Frage des Tages</p><h3>${esc(d[0])}: vegan, vegetarisch oder weder noch?</h3>
      ${g === undefined ? `<div class="chips">${[["vegan", "Vegan"], ["veggie", "Vegetarisch"], ["nein", "Weder noch"]].map(([k, t]) => `<button type="button" class="chip" id="qd-${k}" data-dyk="${i}" data-g="${k}">${t}</button>`).join("")}</div>`
        : `<p class="ans ${a[1]}"><b>${a[0]}</b>${d[1] === "oft" ? "" : g ? " · richtig!" : " · knapp daneben"}</p><p>${esc(d[2])}</p>`}</div>`;
  }

  function viewHof() {
    const e = todayEntry(), left = Math.max(1, Math.ceil((1 - S.prog) / rate()));
    const k = dailyKnow();
    const c = S.comfort && S.comfort.day === today() ? S.animals.find(a => a.id === S.comfort.id) : null;
    const sub = S.path === "bin" && S.since && S.since < S.start ? Cap(wayWord()) + " seit " + fmt(S.since) : "Tag " + dayNo();
    const pct = Math.round(S.prog * 100), R = 34, C = 2 * Math.PI * R;
    const card = (cls, icon, eyebrow, inner) => `<div class="card dc ${cls}"><p class="eyebrow">${I(icon)}${eyebrow}</p>${inner}</div>`;
    const disc = [dykCard(), k ? card("know", "bulb", "Wissen für heute", `<h3>${esc(k[2])}</h3><p>${esc(k[3])}</p>`) : "", whyCard()].filter(Boolean);
    return `<header class="hello"><div><p class="eyebrow">${hello()}${S.name ? ", " + esc(S.name) : ""}</p><h1>${esc(S.farm)}</h1></div>
      <button type="button" class="ava-btn" id="toProfile" aria-label="Dein Profil">${avatar(46)}</button></header>
    <div class="scene hero" id="scene">${scene()}<div class="scene-tags"><span class="pill">${I("paw")}${S.animals.length} ${S.animals.length === 1 ? "Tier" : "Tiere"}</span><span class="pill">${I("sprout")}${sub}</span></div></div>
    <section class="impact" aria-label="Deine Wirkung">
      <div class="imp-main"><span class="imp-ic">${I("heart")}</span><div><b data-count="${saved()}" data-f="num">${num(saved())}</b><span>Tiere verschont</span></div></div>
      <div class="imp-grid">
        <div class="g1">${I("cal")}<b>${goodDays().toLocaleString("de-DE")}</b><span>gute Tage</span></div>
        <div class="g2">${I("flame")}<b>${streak().toLocaleString("de-DE")}</b><span>in Folge</span></div>
        <div class="g3">${I("leaf")}<b data-count="${envSaved("co2")}" data-f="co2">${fCO2(envSaved("co2"))}</b><span>CO₂ gespart</span></div>
        <div class="g4">${I("drop")}<b data-count="${envSaved("water")}" data-f="l">${fL(envSaved("water"))}</b><span>Wasser gespart</span></div>
      </div>
    </section>
    <h2 class="sh">Heute</h2>
    <div class="card today-card">
      <div class="ring" role="img" aria-label="Nächstes Tier zu ${pct} Prozent">
        <svg viewBox="0 0 80 80"><circle cx="40" cy="40" r="${R}" class="rbg"/><circle cx="40" cy="40" r="${R}" class="rfg" stroke-dasharray="${C.toFixed(1)}" stroke-dashoffset="${(C * (1 - S.prog)).toFixed(1)}"/></svg><b>${pct}%</b></div>
      <div class="tc-t"><h3>Nächstes Tier</h3><p>${e ? (e.f >= 1 ? "Heute geschafft." : e.f > 0 ? (S.path === "werden" ? Math.round(e.f * 3) + " von 3 Mahlzeiten heute." : "Heute fast geschafft.") : "Heute nicht, morgen wieder.") + " " : ""}Noch etwa ${left} gute ${left === 1 ? "Tag" : "Tage"}, dann zieht es ein.</p></div>
      ${!e || S.test ? `<button class="btn" id="checkin" type="button">${e ? "Nächsten Tag eintragen (Test)" : "Abendrunde: Wie war dein Tag?"}</button>` : `<p class="done tc-done">${I("heart")}Bis morgen!</p>`}
    </div>
    ${c ? `<div class="card comfort">${pic(c, 56)}<p>${esc(pick(D.COMFORT).replaceAll("{n}", c.n))}${S.why ? `<br><span class="muted">Und denk an dein Warum: „${esc(S.why)}“</span>` : ""}</p></div>` : ""}
    ${startCard()}
    ${backupDue() ? `<button type="button" class="banner" id="bkGo">${I("save")}<span><b>Hof sichern</b><small>${S.animals.length} Tiere leben schon hier. Sichere sie, damit keins verloren geht.</small></span>${I("chev")}</button>` : ""}
    ${!S.name ? `<button type="button" class="banner soft" id="toProfile2">${I("user")}<span><b>Profil vervollständigen</b><small>Name, Profilbild und PIN für deinen Hof</small></span>${I("chev")}</button>` : ""}
    <h2 class="sh">Entdecken</h2>
    <div class="carousel">${disc.join("")}</div>`;
  }
  function dailyKnow() {
    const L = D.KNOW.filter(k => k[1] === "both" || k[1] === S.mode); if (!L.length) return null;
    return L[(dayNo() + S.animals.length) % L.length];
  }

  function viewTiere() {
    if (!S.animals.length) return `<header class="top"><h1>Deine Tiere</h1></header><p class="muted">Noch niemand da. Nach deiner ersten Abendrunde zieht das erste Tier ein.</p>`;
    const kinds = [...new Set(S.animals.map(a => a.art))];
    if (tFilter !== "all" && !kinds.includes(tFilter)) tFilter = "all";
    const L = S.animals.slice().reverse().filter(a => tFilter === "all" || a.art === tFilter), pre = S.animals.filter(a => a.pre).length, more = Math.round(S.pre) - pre;
    return `<header class="top"><p class="eyebrow">${esc(S.farm)}</p><h1>Deine Tiere</h1><p class="muted">${S.animals.length} Tiere · tippe eins an, um seine Geschichte zu lesen</p></header>
    ${kinds.length > 1 ? `<div class="chips scroll">${[["all", "Alle", S.animals.length]].concat(kinds.map(k => [k, D.ART[k].n, S.animals.filter(a => a.art === k).length])).map(([k, n, c]) => `<button type="button" class="chip" data-tf="${k}" aria-pressed="${tFilter === k}">${esc(n)}<span class="cnt">${c}</span></button>`).join("")}</div>` : ""}
    ${more > 0 ? `<div class="card soft"><p>Seit ${fmt(S.since)} hast du etwa ${Math.round(S.pre).toLocaleString("de-DE")} Tiere verschont. ${pre} von ihnen leben stellvertretend auf deinem Hof, die anderen ${more.toLocaleString("de-DE")} leben irgendwo da draußen weiter.</p></div>` : ""}
    <div class="grid">${L.map(a => { const o = chOpen(a); return `<button type="button" class="ani" data-ani="${a.id}" id="ani-${a.id}">${pic(a, 84)}<b>${esc(a.n)}</b><span class="muted">${esc(D.ART[a.art].n)} · ${esc(a.trait)}</span><span class="hearts" aria-label="${o} von 5 Kapiteln">${"♥".repeat(o)}${"♡".repeat(5 - o)}</span></button>`; }).join("")}</div>`;
  }

  function viewWissen() {
    const T = [["wissen", "Wissen"], ["dyk", "Wusstest du?"], ["bald", "Bald neu"], ["ersatz", "Ersatz"], ["rezepte", "Rezepte"]];
    const seg = `<div class="tabs" role="tablist">${T.map(([k, n]) => `<button type="button" role="tab" id="kt-${k}" data-kt="${k}" aria-selected="${kTab === k}">${n}</button>`).join("")}</div>`;
    let body = "";
    if (kTab === "wissen") {
      body = `<div class="chips">${[["all", "Alle"], ["tiere", "Tiere"], ["naehr", "Nährstoffe"], ["alltag", "Alltag"]].map(([k, n]) => `<button type="button" class="chip" id="kf-${k}" data-kf="${k}" aria-pressed="${kFilter === k}">${n}</button>`).join("")}</div>
      <div class="list kn-list">
        <details class="kn kn-why"><summary><span class="kic">${I("bulb")}</span><span class="kt"><small>Gut zu wissen</small><b>Warum ist vegan kaum mehr als vegetarisch?</b></span>${I("chev", "chev")}</summary><div class="kb"><p>${esc(D.WHY.count)}</p><p>${esc(D.WHY.time)}</p></div></details>
        ${D.KNOW.filter(k => (k[1] === "both" || k[1] === S.mode) && (kFilter === "all" || k[0] === kFilter)).map(k => `<details class="kn kn-${k[0]}"><summary><span class="kic">${I({ tiere: "paw", naehr: "pill", alltag: "bag" }[k[0]])}</span><span class="kt"><small>${{ tiere: "Tiere", naehr: "Nährstoffe", alltag: "Alltag" }[k[0]]}</small><b>${esc(k[2])}</b></span>${I("chev", "chev")}</summary><div class="kb"><p>${esc(k[3])}</p></div></details>`).join("")}</div>
      <p class="muted small">Die Nährstoff-Karten orientieren sich an der Deutschen Gesellschaft für Ernährung. Bei gesundheitlichen Fragen hol dir bitte ärztlichen Rat.</p>`;
    } else if (kTab === "dyk") {
      const n = Object.keys(S.dyk).length, ok = Object.values(S.dyk).filter(Boolean).length;
      body = `<p class="muted">Bei diesen Lebensmitteln und Getränken weiß man es oft nicht. Tipp auf deine Vermutung.${n ? ` Bisher ${ok} von ${n} richtig.` : ""}</p>
      <div class="list">${D.DYK.map((d, i) => { const g = S.dyk[d[0]]; const a = ANS[d[1]];
        return `<div class="card dyk" id="dyk-${i}"><h3>${esc(d[0])}</h3>${g === undefined ? `<div class="chips">${[["vegan", "Vegan"], ["veggie", "Vegetarisch"], ["nein", "Weder noch"]].map(([k, t]) => `<button type="button" class="chip" id="dyk-${i}-${k}" data-dyk="${i}" data-g="${k}">${t}</button>`).join("")}</div>`
          : `<p class="ans ${a[1]}"><b>${a[0]}</b>${d[1] === "oft" ? "" : g ? " · richtig!" : " · knapp daneben"}</p><p>${esc(d[2])}</p>`}</div>`; }).join("")}</div>
      ${n ? `<button class="btn ghost" type="button" id="dykReset">Quiz neu starten</button>` : ""}`;
    } else if (kTab === "bald") {
      body = `<p class="muted">Angekündigte Neuheiten, die bald in den Handel kommen sollen.</p>
      <div class="list">${D.SOON.filter(s => s[3] === "vegan" || S.mode === "veggie").map(s => `<div class="card soon"><div class="row"><p class="eyebrow">${esc(s[1])}</p><span class="tag">${esc(s[2])}</span></div><h3>${esc(s[0])}</h3><p class="muted">${esc(s[4])}</p></div>`).join("")}</div>
      <p class="muted small">${esc(D.SOON_SRC)}</p>`;
    } else if (kTab === "ersatz") {
      body = `<div class="list">${D.SWAPS.filter(s => s[3] === "both" || S.mode === "vegan").map(s => `<div class="card swap"><p class="eyebrow">Statt ${esc(s[0])}</p><h3>${esc(s[1])}</h3><p class="muted">${esc(s[2])}</p></div>`).join("")}</div>`;
    } else {
      const C = [["all", "Alle"], ["fr", "Frühstück"], ["ha", "Mittag & Abend"], ["sn", "Snacks"], ["su", "Süßes"]];
      body = `<div class="chips">${C.map(([k, n]) => `<button type="button" class="chip" id="rc-${k}" data-rc="${k}" aria-pressed="${rCat === k}">${n}</button>`).join("")}</div>
      <p class="muted small">${recipesFor().filter(r => rCat === "all" || r[5] === rCat).length} Rezepte${S.mode === "veggie" ? ", vegane und vegetarische" : ", alle vegan"}</p>
      <div class="list">${recipesFor().filter(r => rCat === "all" || r[5] === rCat).map(r => `<details class="card recipe"><summary><span><p class="eyebrow">${r[1]} Min. · ${r[2] === "vegan" ? "vegan" : "vegetarisch"}</p><h3>${esc(r[0])}</h3></span></summary><ul>${r[3].map(i => `<li>${esc(i)}</li>`).join("")}</ul><p>${esc(r[4])}</p><button type="button" class="btn small ghost" data-rshop="${recipesFor().indexOf(r)}">Auf den Einkaufszettel</button></details>`).join("")}</div>`;
    }
    return `<header class="top"><p class="eyebrow">Lernen & Kochen</p><h1>Wissen</h1></header>${seg}${body}`;
  }

  /* Rechner: was man in einer Zeitspanne schont */
  const SPANS = [[1, "1 Tag"], [7, "1 Woche"], [30, "1 Monat"], [365, "1 Jahr"], [1826, "5 Jahre"]];
  let cMode = null, cDays = 365;
  function calc() {
    const m = cMode || S.mode, mine = goodDays();
    const t = cDays, co2 = t * envDay("co2", m), w = t * envDay("water", m), an = t * rate(m);
    const L = SPANS.concat(mine > 0 ? [[-1, "So lange wie du"]] : []);
    return `<p class="muted">Was du schonst, wenn du ${m === "vegan" ? "vegan" : "vegetarisch"} lebst statt mit durchschnittlich viel Fleisch.</p>
      <div class="seg">${[["vegan", "Vegan"], ["veggie", "Vegetarisch"]].map(([k, n]) => `<button type="button" id="cm-${k}" data-cm="${k}" aria-selected="${m === k}">${n}</button>`).join("")}</div>
      <div class="chips">${L.map(([d, n]) => `<button type="button" class="chip" id="cs-${d < 0 ? "mine" : d}" data-cs="${d < 0 ? mine : d}" aria-pressed="${(d < 0 ? mine : d) === t}">${n}</button>`).join("")}</div>
      <div class="calc">
        <div class="ct an"><div><b data-count="${an}" data-f="num">${num(an)}</b><span>Tiere verschont</span></div>
          <div class="herd" aria-hidden="true">${herd(an, m)}</div></div>
        <div class="ct co"><div><b data-count="${co2}" data-f="co2">${fCO2(co2)}</b><span>CO₂ weniger</span><small>so viel wie etwa ${Math.round(co2 / D.ENV.car).toLocaleString("de-DE")} km Autofahrt, die nicht stattfinden</small></div>
          <svg class="vis" viewBox="0 0 120 80" aria-hidden="true"><g class="puffs" fill="#9bb3c4">${[0, 1, 2].map(i => `<circle class="puff" cx="20" cy="50" r="${6 + i * 2}" style="animation-delay:${i * .7}s"/>`).join("")}</g>
            <path d="M0 66h120" stroke="#9bb3c4" stroke-width="3" stroke-dasharray="10 8" class="road"/>
            <g class="tree"><rect x="88" y="40" width="5" height="22" fill="#8a5a3b"/><circle cx="90.5" cy="34" r="16" fill="#5ea53e"/><circle cx="83" cy="40" r="9" fill="#7cbf55"/></g>
            <g class="car"><rect x="22" y="46" width="34" height="13" rx="5" fill="#ff7a59"/><path d="M28 46l5-8h14l5 8z" fill="#ff9a7c"/><circle cx="30" cy="61" r="5" fill="#22301c"/><circle cx="48" cy="61" r="5" fill="#22301c"/></g></svg></div>
        <div class="ct wa"><div><b data-count="${w}" data-f="l">${fL(w)}</b><span>Wasser gespart</span><small>etwa ${num(w / D.ENV.tub)} volle Badewannen</small></div>
          <svg class="vis" viewBox="0 0 120 80" aria-hidden="true"><defs><clipPath id="tubc"><path d="M14 34h92v18a20 20 0 0 1-20 20H34a20 20 0 0 1-20-20z"/></clipPath></defs>
            <g clip-path="url(#tubc)"><g class="fill"><path class="wave" d="M-40 40q15-6 30 0t30 0t30 0t30 0t30 0t30 0v40h-180z" fill="#5fb6d6"/></g></g>
            <path d="M14 34h92v18a20 20 0 0 1-20 20H34a20 20 0 0 1-20-20z" fill="none" stroke="#14465a" stroke-width="3"/>
            <path d="M10 34h100" stroke="#14465a" stroke-width="4" stroke-linecap="round"/><path d="M98 34V14q0-6 6-6h4" stroke="#14465a" stroke-width="3" fill="none"/>
            <g class="drops" fill="#5fb6d6">${[0, 1, 2].map(i => `<ellipse class="drop" cx="108" cy="14" rx="2.5" ry="3.5" style="animation-delay:${i * .4}s"/>`).join("")}</g>
            <g fill="#fff" opacity=".8">${[[40, 1.2], [62, .5], [80, 1.8]].map(([x, d]) => `<circle class="bub" cx="${x}" cy="66" r="3" style="animation-delay:${d}s"/>`).join("")}</g></svg></div>
      </div>
      <div class="card soft"><h3>Und Getreide oder Wald?</h3><p>Manche Online-Rechner nennen dafür sehr hohe Zahlen pro Tag, oft ohne nachvollziehbare Quelle. Hayven zeigt nur Werte aus einer großen, begutachteten Studie. Klar ist: Eine vegane Ernährung braucht laut derselben Studie nur etwa ein Viertel der Fläche einer fleischreichen Ernährung.</p></div>
      <p class="muted small">${esc(D.ENV.src)} Tiere: Animal Charity Evaluators (2021). Alles sind Durchschnittswerte, im Einzelfall kann es mehr oder weniger sein.</p>`;
  }

  function herd(n, m) {
    const pool = ["fisch", "huhn", "fisch", "schwein", "fisch", "ente", "fisch", "huhn"].concat(m === "vegan" ? ["kuh"] : []);
    const k = Math.max(1, Math.min(12, Math.round(n)));
    return Array.from({ length: k }, (_, i) => { const a = pool[i % pool.length], A = D.ART[a];
      return `<svg viewBox="${A.vb}" class="pop" style="animation-delay:${.15 + i * .09}s">${A.svg(A.cols[i % A.cols.length])}</svg>`; }).join("") + (n > 12 ? `<span class="plus">+${Math.round(n - 12).toLocaleString("de-DE")}</span>` : "");
  }
  function animateCounts() {
    const F = { num, co2: fCO2, l: fL };
    $$("[data-count]").forEach(el => countUp(el, +el.dataset.count, 1400, F[el.dataset.f]));
  }

  const lrow = (ic, t, v, id, cls) => `<button type="button" class="lrow ${cls || ""}" id="${id}"><span class="lic">${I(ic)}</span><span class="lt"><b>${t}</b>${v ? `<small>${esc(v)}</small>` : ""}</span>${I("chev", "chev")}</button>`;
  function viewMehr() {
    const y = yearOf(), a = avaOf();
    const since = S.path === "bin" && S.since ? Cap(wayWord()) + " seit " + fmt(S.since) : "Im " + (S.mode === "vegan" ? "Vegan" : "Veggie") + "-Start, Tag " + dayNo();
    return `<header class="top"><h1>Mehr</h1></header>
    <button type="button" class="card profile" id="pfAva2">${avatar(68, "big")}<span class="pf-t"><b>${esc(S.name || "Dein Profil")}</b><small>${esc(S.farm)} · ${esc(since)}</small><small>${S.animals.length} Tiere · ${goodDays().toLocaleString("de-DE")} gute Tage</small></span>${I("chev", "chev")}</button>
    <h2 class="sh">Profil</h2>
    <div class="group">
      ${lrow("user", "Dein Name", S.name || "Noch nicht festgelegt", "pfName")}
      ${lrow("paw", "Profilbild", a ? a.n + " (" + D.ART[a.art].n + ")" : "Erscheint mit deinem ersten Tier", "pfAva")}
      ${lrow("home", "Name deines Hofs", S.farm, "pfFarm")}
      ${lrow("quote", "Dein Warum", S.why || "Noch nicht festgelegt", "pfWhy")}
      ${lrow("lock", "PIN-Schutz", S.pin ? "An: Hayven fragt beim Öffnen nach deiner PIN" : "Aus", "pfPin")}
    </div>
    <h2 class="sh">Dein Weg</h2>
    <div class="card"><div class="seg">${[["vegan", "Vegan"], ["veggie", "Vegetarisch"]].map(([k, n]) => `<button type="button" id="mode-${k}" data-mode="${k}" aria-selected="${S.mode === k}">${n}</button>`).join("")}</div>
      <p class="muted small">Etwa ${y} Tiere im Jahr, ${num(y / 52)} pro Woche, ${num(y / 365)} pro Tag.</p>
      <div class="seg">${[["bin", "Ich lebe schon so"], ["werden", "Ich fange gerade an"]].map(([k, n]) => `<button type="button" id="path-${k}" data-path="${k}" aria-selected="${S.path === k}">${n}</button>`).join("")}</div>
      ${S.path === "bin" ? `<form id="sinceF" class="inline end"><label class="field grow" for="sinceIn">Seit wann?<input type="date" id="sinceIn" max="${today()}" value="${S.since || today()}"></label><button class="btn small" type="submit">Speichern</button></form><p class="muted small">Ein früheres Datum holt weitere Tiere auf deinen Hof. Tiere, die schon da sind, bleiben.</p>` : ""}</div>
    <h2 class="sh">Daten & Sicherung</h2>
    ${backupCard()}
    <h2 class="sh">App</h2>
    <div class="group">
      ${lrow("refresh", "App neu laden", "Hilft, wenn nach einem Update etwas hakt", "hardReload2")}
      ${lrow("play", "Einstieg noch einmal ansehen", "", "replay")}
      <label class="lrow"><span class="lic">${I("flask")}</span><span class="lt"><b>Testmodus</b><small>Mehrere Tage hintereinander eintragen</small></span><input type="checkbox" class="sw" id="testT" ${S.test ? "checked" : ""}></label>
    </div>
    <div class="group">
      ${lrow("out", "Abmelden", "Zurück zum Anmeldebildschirm", "logout")}
      ${lrow("trash", "Hof zurücksetzen", "Löscht alles auf diesem Gerät", "reset", "danger")}
    </div>
    <p class="muted small">Restaurants: © OpenStreetMap-Mitwirkende. Produkte und Preise: Open Prices (Open Food Facts), beide unter ODbL. Preise sind von Nutzern erfasst und können abweichen.</p>
    <p class="muted small">Hayven · Zahlen: Animal Charity Evaluators (2021), weltweiter Durchschnitt, nur Wirbeltiere: etwa 105 Tiere im Jahr bei rein pflanzlicher Ernährung. Für vegetarisch sind Legehennen, Küken und anteilig Milchkühe abgezogen. Schätzungen reichen je nach Methode von etwa 37 bis 200 Tieren im Jahr.</p>`;
  }

  /* ---------- Profil-Blätter ---------- */
  function textSheet(title, hint, val, max, multi, onSave) {
    sheet(`<h2>${title}</h2>${hint ? `<p class="muted">${hint}</p>` : ""}<form id="tsF" class="stepf">${multi ? `<textarea id="tsIn" rows="3" maxlength="${max}" aria-label="${title}">${esc(val)}</textarea>` : `<input id="tsIn" maxlength="${max}" value="${esc(val)}" aria-label="${title}">`}
      <div class="row2"><button class="btn" type="submit">Speichern</button><button class="btn ghost" type="button" data-close>Abbrechen</button></div></form>`, () => {
      $("#tsF").onsubmit = e => { e.preventDefault(); onSave($("#tsIn").value.trim()); save(); close(); toast("Gespeichert"); };
    });
  }
  function avaSheet() {
    if (!S.animals.length) return toast("Dein erstes Tier wird dein Profilbild");
    const cur = avaOf();
    sheet(`<h2>Profilbild</h2><p class="muted">Wähle eins deiner Tiere. Es begrüßt dich beim Öffnen.</p>
      <div class="avagrid">${S.animals.slice().reverse().map(a => `<button type="button" class="avapick" data-av="${a.id}" aria-pressed="${cur && cur.id === a.id}">${pic(a, 64)}<small>${esc(a.n)}</small></button>`).join("")}</div>
      <button class="btn ghost" type="button" data-close>Fertig</button>`, () => {
      $$("[data-av]").forEach(b => b.onclick = () => { S.ava = b.dataset.av; save(); $$("[data-av]").forEach(x => x.setAttribute("aria-pressed", x === b)); toast("Profilbild gespeichert"); });
    });
  }
  function pinSheet() {
    if (S.pin) return sheet(`<h2>PIN-Schutz</h2><p class="muted">Hayven fragt beim Öffnen nach deiner PIN. Die PIN schützt deinen Hof auf diesem Gerät vor neugierigen Blicken.</p>
      <div class="row2"><button class="btn" type="button" id="pinNew">PIN ändern</button><button class="btn ghost" type="button" id="pinOff">PIN entfernen</button></div><button class="btn ghost" type="button" data-close>Abbrechen</button>`, () => {
      $("#pinNew").onclick = () => { S.pin = null; pinSheet(); };
      $("#pinOff").onclick = () => { S.pin = null; save(); close(); toast("PIN entfernt"); };
    });
    sheet(`<h2>PIN festlegen</h2><p class="muted">Vier Ziffern. Hayven fragt beim Öffnen danach. Sie liegt nur auf diesem Gerät. Wenn du sie vergisst, hilft deine Sicherung.</p>
      <form id="pinF" class="stepf"><label class="field" for="pin1">Neue PIN<input id="pin1" type="password" inputmode="numeric" pattern="[0-9]{4}" maxlength="4" autocomplete="new-password" required></label>
      <label class="field" for="pin2">PIN wiederholen<input id="pin2" type="password" inputmode="numeric" pattern="[0-9]{4}" maxlength="4" autocomplete="new-password" required></label>
      <p class="warn" id="pinMsg" aria-live="polite"></p>
      <div class="row2"><button class="btn" type="submit">PIN speichern</button><button class="btn ghost" type="button" data-close>Abbrechen</button></div></form>`, () => {
      $("#pinF").onsubmit = e => { e.preventDefault(); const a = $("#pin1").value, b = $("#pin2").value;
        if (!/^\d{4}$/.test(a)) { $("#pinMsg").textContent = "Bitte genau vier Ziffern."; return; }
        if (a !== b) { $("#pinMsg").textContent = "Die beiden PINs sind verschieden."; return; }
        S.pin = pinHash(a); save(); close(); toast("PIN ist aktiv"); };
    });
  }
  function resetSheet() {
    sheet(`<h2>Hof zurücksetzen?</h2><p>Das löscht ${esc(S.farm)} mit allen ${S.animals.length} Tieren auf diesem Gerät. Das lässt sich nur mit einer Sicherung rückgängig machen.</p>
      <div class="row2"><button class="btn danger" type="button" id="resetYes">Ja, alles löschen</button><button class="btn ghost" type="button" data-close>Abbrechen</button></div>`, () => {
      $("#resetYes").onclick = () => { S = fresh(); offset = 0; save(); tab = "hof"; landed = false; unlocked = true; $("#modal").innerHTML = ""; render(); };
    });
  }

  /* ---------- Willkommen und Anmeldung ---------- */
  function landing() {
    $("#nav").hidden = true;
    document.body.classList.add("dark-intro");
    const W = [["schwein", 180, 330, 1.5, "#f3b6b0"], ["huhn", 290, 344, 1.35, "#fff"], ["kuh", 410, 322, 1.4, "#fff"], ["ente", 520, 340, 1.2, "#fff"]];
    $("#view").innerHTML = `<div class="story landing">
      <div class="brand line" style="animation-delay:.1s"><b>Hayven</b><span>dein Lebenshof</span></div>
      <div class="scene land-scene line" style="animation-delay:.5s"><svg viewBox="0 0 640 440" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <defs><linearGradient id="lsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1d2c4f"/><stop offset="1" stop-color="#e9a66b"/></linearGradient></defs>
        <rect width="640" height="440" fill="url(#lsky)"/><circle cx="520" cy="210" r="46" fill="#ffc94a" opacity=".95"/>
        <g fill="#fff">${[[60, 40], [140, 90], [250, 30], [330, 80], [430, 50], [590, 36], [600, 110]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.8"/>`).join("")}</g>
        ${HILLS(false)}${BARN("Hayven")}${FENCE}
        ${W.map(([k, x, y, sc], i) => D.ART[k] ? `<g transform="translate(${x} ${y}) scale(${sc})"><g class="pop" style="animation-delay:${1 + i * .25}s"><g class="bob">${D.ART[k].svg(D.ART[k].cols[0])}</g></g></g>` : "").join("")}
      </svg></div>
      <p class="line lead" style="animation-delay:1s">Jeder vegane oder vegetarische Tag bringt ein gerettetes Tier auf deinen Hof.</p>
      <div class="line land-btns" style="animation-delay:1.5s">
        <button class="btn light" id="lNew" type="button">Neu hier? Hof gründen</button>
        <button class="btn ghost-l" id="lOld" type="button">Ich habe schon einen Hof</button></div>
    </div>`;
    $("#lNew").onclick = () => { landed = true; onboarding("story"); };
    $("#lOld").onclick = restoreSheet;
  }
  let pinBuf = "";
  function login() {
    $("#nav").hidden = true;
    document.body.classList.remove("dark-intro"); document.body.classList.add("auth");
    window.scrollTo(0, 0);
    pinBuf = "";
    const pinMode = !!S.pin;
    $("#view").innerHTML = `<div class="auth-wrap ${pinMode ? "auth-pin" : ""}">
      <div class="scene auth-scene">${scene()}</div>
      <div class="auth-card">
        ${avatar(88, "big ring-ava")}
        <p class="eyebrow">${hello()}</p>
        <h1>Willkommen zurück${S.name ? ",<br>" + esc(S.name) : ""}</h1>
        <p class="muted">${esc(S.farm)} · ${S.animals.length} ${S.animals.length === 1 ? "Tier wartet" : "Tiere warten"} auf dich</p>
        ${pinMode ? `<p class="small muted">Gib deine PIN ein</p><div class="pin" id="pinDots" aria-hidden="true">${"<i></i>".repeat(4)}</div><p class="warn" id="pinErr" aria-live="polite"></p>
          <div class="keys">${["1", "2", "3", "4", "5", "6", "7", "8", "9", "", "0", "del"].map(k => k === "" ? "<span></span>" : `<button type="button" class="key" data-key="${k}" aria-label="${k === "del" ? "Löschen" : k}">${k === "del" ? "⌫" : k}</button>`).join("")}</div>`
          : `<button class="btn" id="enter" type="button">Zu meinem Hof</button>`}
        <div class="auth-links">${pinMode ? `<button class="linkbtn" id="forgot" type="button">PIN vergessen?</button>` : ""}<button class="linkbtn" id="other" type="button">Anderen Hof laden</button></div>
      </div></div>`;
    const enter = () => { unlocked = true; S.locked = false; save(); document.body.classList.remove("auth"); tab = "hof"; render(); animateCounts(); };
    if ($("#enter")) $("#enter").onclick = enter;
    $("#other").onclick = restoreSheet;
    if ($("#forgot")) $("#forgot").onclick = () => sheet(`<h2>PIN vergessen?</h2><p>Deine PIN liegt nur auf diesem Gerät, darum kann Hayven sie nicht zurücksetzen.</p><p class="muted">Hast du eine Sicherung, lade sie über „Anderen Hof laden“. Sonst kannst du den Hof auf diesem Gerät zurücksetzen und neu beginnen.</p>
      <button class="btn ghost" type="button" id="fgReset">Hof zurücksetzen</button><button class="btn" type="button" data-close>Zurück</button>`, () => { $("#fgReset").onclick = resetSheet; });
    const dots = () => $$("#pinDots i").forEach((d, i) => d.classList.toggle("on", i < pinBuf.length));
    const press = k => {
      if (!$("#pinDots")) return;
      if (k === "del") pinBuf = pinBuf.slice(0, -1); else if (pinBuf.length < 4) pinBuf += k;
      dots();
      if (pinBuf.length === 4) {
        if (pinHash(pinBuf) === S.pin) { $("#pinDots").classList.add("ok"); setTimeout(enter, 220); }
        else { const p = $("#pinDots"); p.classList.remove("shake"); void p.offsetWidth; p.classList.add("shake"); $("#pinErr").textContent = "Die PIN stimmt nicht."; pinBuf = ""; setTimeout(dots, 300); }
      }
    };
    $$("[data-key]").forEach(b => b.onclick = () => press(b.dataset.key));
    login.press = press;
  }
  document.addEventListener("keydown", e => { if (!login.press || !$("#pinDots") || $("#modal").innerHTML) return; if (/^\d$/.test(e.key)) login.press(e.key); else if (e.key === "Backspace") login.press("del"); });

  /* ---------- Alltag: Einkaufszettel und Karte ---------- */
  let aTab = "liste", mapView = null, mapFilter = "all", mapHits = [], mapMsg = "";
  const shop = () => { if (!S.shop || typeof S.shop !== "object") S.shop = { store: "lidl", auto: true, lists: {} }; if (!S.shop.lists) S.shop.lists = {}; return S.shop; };
  const storeOf = k => D.STORES.find(s => s[0] === k) || D.STORES[D.STORES.length - 1];
  const listOf = () => { const sh = shop(); return sh.lists[sh.store] || (sh.lists[sh.store] = []); };
  const plantRe = new RegExp(D.PLANT, "i");
  /* Findet eine pflanzliche (oder vegetarische) Alternative; null, wenn das Produkt bleiben darf */
  function autoSwap(t, mode) {
    const low = t.toLowerCase();
    if (plantRe.test(low)) return null;
    for (const [p, v, g] of D.AUTO) if (new RegExp(p, "i").test(low)) { const alt = mode === "vegan" ? v : g; return alt ? alt : null; }
    return null;
  }
  const aisleOf = t => { const low = " " + t.toLowerCase() + " "; const a = D.AISLES.find(([, p]) => new RegExp(p, "i").test(low)); return a ? a[0] : "Sonstiges"; };
  /* "1 Zwiebel, 1 Knoblauchzehe" wird zu zwei Einträgen */
  const splitItems = t => String(t).split(/\s*[,;\n]\s*(?=\S)/).map(x => x.trim()).filter(Boolean);
  function addItems(raw, from) {
    const L = listOf(), sh = shop(), out = { added: 0, swapped: 0 };
    splitItems(raw).forEach(t => {
      t = t.slice(0, 80);
      if (L.some(i => !i.done && i.t.toLowerCase() === t.toLowerCase())) return;
      const alt = sh.auto ? autoSwap(t, S.mode) : null;
      L.push({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), t: alt || t, orig: alt ? t : null, done: false, from: from || null });
      out.added++; if (alt) out.swapped++;
    });
    save(); return out;
  }
  function viewAlltag() {
    const seg = `<div class="seg">${[["liste", "Einkaufszettel"], ["karte", "Restaurants"]].map(([k, n]) => `<button type="button" id="at-${k}" data-at="${k}" aria-selected="${aTab === k}">${n}</button>`).join("")}</div>`;
    return `<header class="top"><h1>Alltag</h1></header>${seg}${aTab === "liste" ? viewListe() : viewKarte()}`;
  }
  function viewListe() {
    const sh = shop(), st = storeOf(sh.store), L = listOf(), open = L.filter(i => !i.done), done = L.filter(i => i.done);
    const groups = {}; open.forEach(i => { const g = i.a || aisleOf(i.t); (groups[g] = groups[g] || []).push(i); });
    const order = ["Obst & Gemüse", "Brot & Backwaren", "Kühlregal", "Vorrat", "Süßes & Snacks", "Getränke", "Tiefkühl", "Drogerie & Haushalt", "Sonstiges"].filter(g => groups[g]);
    const row = i => `<li class="item${i.done ? " done" : ""}"><button type="button" class="tick" data-tick="${i.id}" aria-pressed="${i.done}" aria-label="${esc(i.t)} abhaken"></button>
      <span class="it"><b>${i.brand ? `<span class="brand">${esc(i.brand)}</span> ` : ""}${esc(i.t)}${i.n > 1 ? ` <span class="cntx">${i.n}×</span>` : ""}</b>${i.price ? `<small>${esc(i.pack || "")}${i.pack ? " · " : ""}${euro(i.price * (i.n || 1))}${i.date ? "" : " (Preis geschätzt)"}${i.k && CAT && productsAt(shop().store, i.k).length > 1 ? ` · <button type="button" class="linkbtn" data-alt="${i.id}">Andere Marke</button>` : ""}</small>` : ""}${i.orig ? `<small>statt ${esc(i.orig)} · <button type="button" class="linkbtn" data-keep="${i.id}">Original behalten</button></small>` : ""}${i.from ? `<small>für ${esc(i.from)}</small>` : ""}</span>
      <button type="button" class="del" data-del="${i.id}" aria-label="${esc(i.t)} löschen">×</button></li>`;
    return `${planCard()}<div class="card">
      <p class="eyebrow">Laden</p>
      <div class="chips scroll">${D.STORES.map(([k, n]) => `<button type="button" class="chip" data-store="${k}" aria-pressed="${sh.store === k}">${n}${sh.lists[k] && sh.lists[k].some(i => !i.done) ? ` <span class="cnt">${sh.lists[k].filter(i => !i.done).length}</span>` : ""}</button>`).join("")}</div>
      ${st[2] ? `<p class="muted small">Tipp für ${esc(st[1])}: Die vegane Eigenmarke heißt „${esc(st[2])}“.</p>` : ""}
      <form id="addF" class="inline"><input id="addIn" maxlength="200" autocomplete="off" placeholder="Noch etwas dazu, z. B. Milch" aria-label="Was brauchst du noch?"><button class="btn small" type="submit">Dazu</button></form>
      <label class="toggle"><input type="checkbox" id="autoT" ${sh.auto ? "checked" : ""}> Automatisch ${S.mode === "vegan" ? "vegan" : "vegetarisch"} tauschen</label>
      <p class="muted small">Schreibst du zum Beispiel „${S.mode === "vegan" ? "Milch" : "Hackfleisch"}“, landet gleich „${S.mode === "vegan" ? "Haferdrink" : "Erbsenhack oder Sojagranulat"}“ auf dem Zettel. Mehrere Sachen trennst du mit Komma.</p>
      <button type="button" class="btn ghost" id="fromRecipe">Zutaten aus einem Rezept holen</button></div>
    ${open.length ? order.map(g => `<div class="card shopgrp"><p class="eyebrow">${g}</p><ul class="items">${groups[g].map(row).join("")}</ul></div>`).join("") : `<div class="card soft"><p>Dein Zettel für ${esc(st[1])} ist noch leer.</p></div>`}
    ${done.length ? `<div class="card shopgrp"><p class="eyebrow">Im Korb (${done.length})</p><ul class="items">${done.map(row).join("")}</ul><button type="button" class="btn small ghost" id="clearDone">Erledigte löschen</button></div>` : ""}
    ${open.length ? `<button type="button" class="btn" id="shareList">Zettel teilen</button>` : ""}`;
  }
  function recipeSheet() {
    sheet(`<h2>Welches Rezept?</h2><p class="muted">Die Zutaten kommen auf deinen Zettel für ${esc(storeOf(shop().store)[1])}.</p>
      <div class="list rpick">${recipesFor().map((r, i) => `<button type="button" class="rp" data-rp="${i}"><b>${esc(r[0])}</b><small>${r[1]} Min. · ${r[3].length} Zutaten</small></button>`).join("")}</div>
      <button class="btn ghost" type="button" data-close>Schließen</button>`, () => {
      $$("#modal [data-rp]").forEach(b => b.onclick = () => { const r = recipesFor()[+b.dataset.rp]; const o = addItems(r[3].join(", "), r[0]); close(); toast(o.added ? `${o.added} Zutaten dazu` : "Steht schon alles drauf"); });
    });
  }
  function listText() {
    const st = storeOf(shop().store), open = listOf().filter(i => !i.done);
    return `Einkauf bei ${st[1]} (Hayven)\n` + open.map(i => "☐ " + i.t).join("\n");
  }
  async function shareList() {
    const t = listText();
    try { if (navigator.share) { await navigator.share({ text: t }); return; } } catch (e) { if (e && e.name === "AbortError") return; }
    try { await navigator.clipboard.writeText(t); toast("Zettel kopiert"); } catch (e) { toast("Teilen geht hier leider nicht"); }
  }

  /* Karte: Daten von OpenStreetMap (Overpass), Kacheln von openstreetmap.org */
  const OVERPASS = ["https://overpass-api.de/api/interpreter", "https://overpass.kumi.systems/api/interpreter"];
  const PLACE = { restaurant: "Restaurant", cafe: "Café", fast_food: "Imbiss", ice_cream: "Eisdiele", bar: "Bar", pub: "Kneipe", biergarten: "Biergarten" };
  function viewKarte() {
    const F = [["all", S.mode === "vegan" ? "Mit veganem Angebot" : "Vegan & vegetarisch"], ["only", "Nur 100 % vegan"]];
    return `<div class="card mapcard">
      <form id="placeF" class="inline"><input id="placeIn" maxlength="80" autocomplete="off" placeholder="Stadt oder Adresse" aria-label="Ort suchen"><button class="btn small" type="submit">Suchen</button></form>
      <div class="row2"><button type="button" class="btn ghost" id="locate">In meiner Nähe</button>
      <div class="seg mini">${F.map(([k, n]) => `<button type="button" data-mf="${k}" aria-selected="${mapFilter === k}">${n}</button>`).join("")}</div></div>
      <div id="map" class="map" role="region" aria-label="Karte mit Restaurants"></div>
      <p class="muted small" id="mapMsg" aria-live="polite">${esc(mapMsg || "Suche einen Ort oder tippe auf „In meiner Nähe“.")}</p>
      <p class="legend small"><span class="dot only"></span>100 % vegan <span class="dot yes"></span>vegane Gerichte${S.mode === "veggie" ? ` <span class="dot veg"></span>vegetarisch` : ""}</p></div>
    <div id="mapList" class="list"></div>
    <p class="muted small">Daten von OpenStreetMap-Mitwirkenden, jede Woche aktualisiert. Die Angaben pflegen Freiwillige, manches fehlt oder ist veraltet. Fehlt dein Lieblingsort, kannst du ihn auf openstreetmap.org selbst eintragen.</p>`;
  }
  function loadLeaflet() {
    if (window.L) return Promise.resolve();
    if (loadLeaflet.p) return loadLeaflet.p;
    const css = document.createElement("link"); css.rel = "stylesheet"; css.href = "vendor/leaflet/leaflet.css"; document.head.appendChild(css);
    return loadLeaflet.p = new Promise((ok, no) => { const s = document.createElement("script"); s.src = "vendor/leaflet/leaflet.js"; s.onload = ok; s.onerror = () => { loadLeaflet.p = null; no(); }; document.head.appendChild(s); });
  }
  const setMsg = t => { mapMsg = t; const el = $("#mapMsg"); if (el) el.textContent = t; };
  let map = null, layer = null, mapTimer = 0, mapAbort = null, mapAll = [], mapBox = null, mapFor = "";
  function initMap() {
    loadLeaflet().then(() => {
      const el = $("#map"); if (!el) return;
      if (map) { map.remove(); map = null; }
      map = L.map(el, { zoomControl: true, attributionControl: true, preferCanvas: true }).setView(mapView ? mapView.c : [51.2, 10.4], mapView ? mapView.z : 6);
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' }).addTo(map);
      layer = L.layerGroup().addTo(map);
      map.on("moveend", () => { const c = map.getCenter(); mapView = { c: [c.lat, c.lng], z: map.getZoom() }; clearTimeout(mapTimer); mapTimer = setTimeout(searchMap, 700); });
      mapBox = null; if (mapView) searchMap(); else locate();
    }).catch(() => setMsg("Die Karte konnte nicht geladen werden. Bist du online?"));
  }
  function locate() {
    if (!navigator.geolocation) { setMsg("Dein Gerät kann den Standort nicht teilen. Suche lieber nach einem Ort."); return; }
    setMsg("Suche deinen Standort …");
    navigator.geolocation.getCurrentPosition(p => { S.geo = true; save(); if (map) map.setView([p.coords.latitude, p.coords.longitude], 14); },
      err => setMsg(err && err.code === 1 ? "Standort nicht freigegeben. Gib oben einen Ort ein, oder erlaube den Standort: iPhone-Einstellungen > Datenschutz > Ortungsdienste > Safari-Websites." : "Standort gerade nicht gefunden. Gib oben einen Ort ein."), { enableHighAccuracy: false, timeout: 15000, maximumAge: 300000 });
  }
  async function findPlace(q) {
    setMsg("Suche „" + q + "“ …");
    try {
      const r = await fetch("https://nominatim.openstreetmap.org/search?format=json&limit=1&accept-language=de&q=" + encodeURIComponent(q));
      const j = await r.json();
      if (!j.length) { setMsg("„" + q + "“ nicht gefunden."); return; }
      if (map) map.setView([+j[0].lat, +j[0].lon], 14);
    } catch (e) { setMsg("Die Suche geht gerade nicht. Bist du online?"); }
  }
  /* Lädt die Orte für einen etwas größeren Bereich; bleibt die Karte darin, wird nur neu sortiert */
  async function searchMap() {
    if (!map) return;
    if (map.getZoom() < 12) { layer.clearLayers(); mapHits = []; listMap(); setMsg("Zoome etwas näher heran, dann zeige ich die Restaurants."); return; }
    if (mapBox && mapFor === S.mode && mapBox.contains(map.getBounds())) return drawMap(false);
    const b = map.getBounds().pad(.4), tok = ++mapTok;
    if (mapAbort) mapAbort.abort();
    setMsg("Suche Restaurants …");
    const local = await localPlaces(b);
    if (tok !== mapTok || !map) return;
    if (local) { mapAll = local; mapBox = b; mapFor = S.mode; return drawMap(true); }
    const bb = [b.getSouth(), b.getWest(), b.getNorth(), b.getEast()].map(x => x.toFixed(4)).join(",");
    const am = '["amenity"~"^(restaurant|cafe|fast_food|ice_cream|bar|pub|biergarten)$"]';
    const q = `[out:json][timeout:20];(nwr["diet:vegan"~"^(yes|only)$"]${am}(${bb});${S.mode === "veggie" ? `nwr["diet:vegetarian"~"^(yes|only)$"]${am}(${bb});` : ""});out center 400;`;
    if (mapAbort) mapAbort.abort();
    const ctl = mapAbort = new AbortController();
    setMsg("Suche Restaurants …");
    let data = null;
    for (const u of OVERPASS) {
      /* jeder Server bekommt 12 Sekunden, dann der nächste */
      const one = new AbortController(), stop = () => one.abort(), tm = setTimeout(stop, 12000);
      ctl.signal.addEventListener("abort", stop);
      try { const r = await fetch(u, { method: "POST", body: "data=" + encodeURIComponent(q), headers: { "Content-Type": "application/x-www-form-urlencoded" }, signal: one.signal }); if (r.ok) { data = await r.json(); } }
      catch (e) {}
      clearTimeout(tm); ctl.signal.removeEventListener("abort", stop);
      if (ctl.signal.aborted) return;
      if (data) break;
    }
    if (ctl !== mapAbort || !map) return;
    if (!data) { setMsg("Die Restaurant-Daten sind gerade nicht erreichbar. Versuch es gleich noch einmal."); return; }
    mapAll = (data.elements || []).map(e => {
      const t = e.tags || {}, lat = e.lat != null ? e.lat : e.center && e.center.lat, lon = e.lon != null ? e.lon : e.center && e.center.lon;
      const lvl = t["diet:vegan"] === "only" ? "only" : /^(yes|only)$/.test(t["diet:vegan"] || "") ? "yes" : "veg";
      return { id: e.type + e.id, n: t.name || PLACE[t.amenity] || "Ohne Namen", k: PLACE[t.amenity] || "", lvl, lat, lon,
        a: [t["addr:street"] && (t["addr:street"] + " " + (t["addr:housenumber"] || "")).trim(), t["addr:city"]].filter(Boolean).join(", "),
        web: t.website || t["contact:website"] || "" };
    }).filter(h => h.lat != null && h.lon != null);
    mapBox = b; mapFor = S.mode;
    drawMap(true);
  }
  /* Deutschland, Österreich, Schweiz: Orte liegen als Kacheln in der App (wöchentlich aus OpenStreetMap) */
  let placeIdx, mapTok = 0;
  const cellCache = {};
  const cellRows = k => cellCache[k] || (cellCache[k] = fetch("data/places/" + k + ".json").then(r => r.ok ? r.json() : []).catch(() => { delete cellCache[k]; return []; }));
  async function localPlaces(b) {
    const c = b.getCenter();
    if (c.lat < 45.5 || c.lat > 55.3 || c.lng < 5.5 || c.lng > 17.5) return null;
    if (placeIdx === undefined) { try { const r = await fetch("data/places/index.json", { cache: "no-cache" }); placeIdx = r.ok ? await r.json() : null; } catch (e) { placeIdx = undefined; return null; } }
    if (!placeIdx || !placeIdx.cells) return null;
    const have = new Set(placeIdx.cells), keys = [];
    for (let la = Math.floor(b.getSouth()); la <= Math.floor(b.getNorth()); la++) for (let lo = Math.floor(b.getWest()); lo <= Math.floor(b.getEast()); lo++) if (have.has(la + "_" + lo)) keys.push(la + "_" + lo);
    const rows = (await Promise.all(keys.map(cellRows))).flat();
    return rows.filter(r => S.mode === "veggie" || r[2] !== "v").map(r => ({ id: r[0] + "," + r[1], n: r[3] || r[4] || "Ohne Namen", k: r[4] || "", lvl: r[2] === "o" ? "only" : r[2] === "y" ? "yes" : "veg", lat: r[0], lon: r[1], a: r[5] || "", web: r[6] || "" }));
  }
  function drawMap(markers) {
    const c = map.getCenter(), view = map.getBounds();
    const pool = mapAll.filter(h => mapFilter === "all" || h.lvl === "only");
    if (markers) {
      layer.clearLayers();
      const col = { only: "#2e7d32", yes: "#7cbf55", veg: "#f0a43a" };
      pool.forEach(h => { h.m = L.circleMarker([h.lat, h.lon], { radius: h.lvl === "only" ? 9 : 7, color: "#fff", weight: 2, fillColor: col[h.lvl], fillOpacity: 1 }).bindPopup(popup(h)).addTo(layer); });
    }
    mapHits = pool.filter(h => view.contains([h.lat, h.lon])).map(h => Object.assign(h, { d: map.distance(c, [h.lat, h.lon]) })).sort((x, y) => x.d - y.d);
    setMsg(mapHits.length ? `${mapHits.length} ${mapHits.length === 1 ? "Ort" : "Orte"} in diesem Ausschnitt.` : "Hier ist noch nichts eingetragen. Verschiebe die Karte oder zoome heraus.");
    listMap();
  }
  const lvlText = h => h.lvl === "only" ? "100 % vegan" : h.lvl === "yes" ? "vegane Gerichte" : "vegetarische Gerichte";
  const safeUrl = u => /^https?:\/\//i.test(u) ? u : u ? "https://" + u : "";
  const route = h => `https://maps.apple.com/?daddr=${h.lat},${h.lon}&q=${encodeURIComponent(h.n)}`;
  const popup = h => `<b>${esc(h.n)}</b><br>${esc([h.k, lvlText(h)].filter(Boolean).join(" · "))}${h.a ? `<br>${esc(h.a)}` : ""}<br><a href="${esc(route(h))}" target="_blank" rel="noopener">Route</a>${h.web ? ` · <a href="${esc(safeUrl(h.web))}" target="_blank" rel="noopener">Webseite</a>` : ""}`;
  function listMap() {
    const el = $("#mapList"); if (!el) return;
    el.innerHTML = mapHits.slice(0, 25).map((h, i) => `<button type="button" class="card place" data-hit="${i}"><span class="dot ${h.lvl}"></span><span><b>${esc(h.n)}</b><small>${esc([h.k, lvlText(h), h.d < 1000 ? Math.round(h.d / 10) * 10 + " m" : (h.d / 1000).toFixed(1).replace(".", ",") + " km"].filter(Boolean).join(" · "))}</small></span></button>`).join("");
    $$("#mapList [data-hit]").forEach(b => b.onclick = () => { const h = mapHits[+b.dataset.hit]; map.setView([h.lat, h.lon], Math.max(map.getZoom(), 16)); window.scrollTo({ top: 0, behavior: "smooth" });
      setTimeout(() => h.m && h.m.openPopup(), 700); });
  }
  function bindAlltag() {
    $$("[data-at]").forEach(b => b.onclick = () => { aTab = b.dataset.at; render(); });
    bindPlan();
    $$("[data-store]").forEach(b => b.onclick = () => { shop().store = b.dataset.store; save(); render(); });
    const af = $("#addF"); if (af) af.onsubmit = e => { e.preventDefault(); const v = $("#addIn").value.trim(); if (!v) return; const o = addItems(v); render(); const i = $("#addIn"); if (i) i.focus();
      toast(o.swapped ? (o.swapped === 1 ? "Automatisch getauscht" : o.swapped + " Sachen automatisch getauscht") : o.added ? "Steht drauf" : "Steht schon drauf"); };
    const at = $("#autoT"); if (at) at.onchange = () => { shop().auto = at.checked; save(); };
    const find = id => listOf().find(i => i.id === id), keepY = () => { const y = window.scrollY; render(); window.scrollTo(0, y); };
    $$("[data-tick]").forEach(b => b.onclick = () => { const i = find(b.dataset.tick); if (i) { i.done = !i.done; save(); keepY(); } });
    $$("[data-del]").forEach(b => b.onclick = () => { const sh = shop(); sh.lists[sh.store] = listOf().filter(i => i.id !== b.dataset.del); save(); keepY(); });
    $$("[data-keep]").forEach(b => b.onclick = () => { const i = find(b.dataset.keep); if (i) { i.t = i.orig; i.orig = null; save(); keepY(); } });
    const on = (id, f) => { const el = $("#" + id); if (el) el.onclick = f; };
    on("clearDone", () => { const sh = shop(); sh.lists[sh.store] = listOf().filter(i => !i.done); save(); keepY(); });
    on("fromRecipe", recipeSheet);
    on("shareList", shareList);
    on("locate", locate);
    const pf = $("#placeF"); if (pf) pf.onsubmit = e => { e.preventDefault(); const v = $("#placeIn").value.trim(); if (v) findPlace(v); };
    $$("[data-mf]").forEach(b => b.onclick = () => { mapFilter = b.dataset.mf; $$("[data-mf]").forEach(x => x.setAttribute("aria-selected", x === b)); if (map) drawMap(true); });
    if ($("#map")) initMap(); else if (map) { map.remove(); map = null; }
  }


  /* ---------- Wochen-Einkauf planen: Budget, Laden, Wünsche → Plan und Zettel mit Produkten ---------- */
  let CAT = null;
  const loadCat = () => CAT ? Promise.resolve(CAT) : fetch("data/catalog.json?v=9").then(r => r.json()).then(c => (CAT = c));
  const euro = x => x.toFixed(2).replace(".", ",") + " €";
  const MEALS = [["fr", "Frühstück"], ["mi", "Mittag"], ["ab", "Abend"], ["sn", "Snacks"]];
  const WISH = [["quick", "Schnell (bis 20 Min.)"], ["protein", "Viel Eiweiß"], ["sweet", "Auch mal süß"]];
  const PROTEIN = /tofu|linsen|kichererbsen|soja|bohnen|eier?\b|halloumi|feta|erdnuss|tahini|cashew/i;
  const planOf = () => { const sh = shop(); if (!sh.plan) sh.plan = { budget: 50, persons: 1, days: 7, meals: ["fr", "ab"], wish: [], must: "" }; return sh.plan; };
  function typeOfIng(line) {
    for (const [k, t] of Object.entries(CAT.types)) if (t[6] && new RegExp(t[6], "i").test(line)) return k;
    return null;
  }
  function amountOf(line, t) {
    const pack = t[2], grams = pack > 30;
    const m = line.match(/(\d+(?:[.,]\d+)?)\s*(kg|g|ml|l)\b/i);
    if (m) { let v = parseFloat(m[1].replace(",", ".")); if (/^(kg|l)$/i.test(m[2])) v *= 1000; return grams ? v / pack : 1 / pack; }
    const c = line.match(/^(\d+|½)\s/);
    if (c) { const n = c[1] === "½" ? .5 : +c[1]; return grams ? .25 * n : n / pack; }
    return grams ? .25 : 1 / pack;
  }
  /* Bedarf eines Rezepts: {typ: Anteil einer Packung} */
  const NEED = {};
  function needsOf(r) {
    if (NEED[r[0]]) return NEED[r[0]];
    const out = NEED[r[0]] = {};
    r[3].forEach(i => splitItems(i).forEach(line => { const k = typeOfIng(line); if (!k) return; const t = CAT.types[k]; out[k] = (out[k] || 0) + amountOf(line, t); }));
    return out;
  }
  const productsAt = (store, k) => (CAT.stores[store] && CAT.stores[store][k]) || [];
  function priceOf(store, k, pick) { const P = productsAt(store, k); const p = P[pick || 0]; return p ? p[3] : CAT.types[k][4]; }
  function slotPool(slot, p) {
    const cat = slot === "fr" ? ["fr"] : slot === "sn" ? (p.wish.includes("sweet") ? ["sn", "su"] : ["sn"]) : ["ha"];
    let R = recipesFor().filter(r => cat.includes(r[5]));
    if (p.wish.includes("quick")) { const q = R.filter(r => r[1] <= 20); if (q.length >= 2) R = q; }
    return R;
  }
  function mustTypes(p) {
    const ks = [], free = [];
    splitItems(p.must || "").forEach(w => {
      const low = w.toLowerCase();
      const k = Object.keys(CAT.types).find(k => { const t = CAT.types[k]; return !t[5] && (new RegExp(t[6], "i").test(low) || t[0].toLowerCase().includes(low) || low.includes(t[0].toLowerCase().split(" ")[0])); });
      if (k && (S.mode === "veggie" || !CAT.types[k][7])) ks.push(k); else free.push(w);
    });
    return { ks, free };
  }
  function costPlan(store, picks, extra) {
    const need = {};
    picks.forEach(r => Object.entries(needsOf(r)).forEach(([k, v]) => need[k] = (need[k] || 0) + v));
    extra.forEach(k => need[k] = Math.max(need[k] || 0, 1));
    let sum = 0; const rows = [];
    Object.entries(need).forEach(([k, v]) => { const t = CAT.types[k]; if (t[5]) { rows.push({ k, n: 0, pantry: true }); return; }
      const n = Math.max(1, Math.ceil(v - .08)); sum += n * priceOf(store, k); rows.push({ k, n }); });
    return { sum, rows };
  }
  function makePlan() {
    const p = planOf(), store = shop().store, { ks, free } = mustTypes(p);
    const slots = MEALS.map(m => m[0]).filter(m => p.meals.includes(m));
    const cooks = Math.ceil(p.days * p.persons / 2), maxRep = Math.max(2, Math.ceil(cooks / 3));
    const pools = {}; slots.forEach(s => pools[s] = slotPool(s, p));
    const hasMust = r => ks.some(k => needsOf(r)[k]) ? 1 : 0;
    const prot = r => p.wish.includes("protein") && PROTEIN.test(r[3].join(" ")) ? 1 : 0;
    /* Bewertung: im Budget bleiben zählt am meisten, dann Abwechslung und Wünsche, dann Preis */
    const judge = picks => {
      const { sum, rows } = costPlan(store, picks.map(x => x[1]), ks);
      const variety = slots.reduce((a, s) => a + Math.min(4, new Set(picks.filter(x => x[0] === s).map(x => x[1][0])).size), 0);
      const wish = picks.reduce((a, x) => a + hasMust(x[1]) + prot(x[1]), 0);
      const cnt = {}; picks.forEach(x => cnt[x[1][0]] = (cnt[x[1][0]] || 0) + 1);
      const rep = Object.values(cnt).reduce((a, c) => a + Math.max(0, c - maxRep), 0);
      const score = (sum <= p.budget ? 1000 : -(sum - p.budget) * 40) - rep * 300 + variety * 6 + wish * 2 - sum;
      return { score, sum, rows };
    };
    let best = null;
    for (let i = 0; i < 60; i++) {
      const picks = [];
      slots.forEach(s => {
        const pool = pools[s]; if (!pool.length) return;
        const order = pool.map(r => [r, (1 + 3 * hasMust(r) + 3 * prot(r)) * Math.random()]).sort((a, b) => b[1] - a[1]).map(x => x[0]);
        const lo = Math.min(cooks, Math.ceil(cooks / maxRep)), d = Math.min(order.length, lo + Math.floor(Math.random() * (cooks - lo + 1)));
        for (let c = 0; c < cooks; c++) picks.push([s, order[c % d]]);
      });
      const j = judge(picks);
      if (!best || j.score > best.score) best = Object.assign(j, { picks });
    }
    /* Feinschliff: einzelne Mahlzeiten tauschen, solange es besser wird */
    for (let pass = 0; pass < 3; pass++) {
      let better = false;
      best.picks.forEach((x, idx) => pools[x[0]].forEach(r => {
        if (r === best.picks[idx][1]) return;
        const t = best.picks.slice(); t[idx] = [x[0], r];
        const j = judge(t); if (j.score > best.score + .01) { best = Object.assign(j, { picks: t }); better = true; }
      }));
      if (!better) break;
    }
    return { sum: best.sum, rows: best.rows, plan: best.picks.map(x => [x[0], x[1][0]]), free };
  }
  function applyPlan(res) {
    const sh = shop(), store = sh.store, p = planOf();
    sh.lists[store] = listOf().filter(i => !i.plan);
    const L = sh.lists[store];
    res.rows.filter(r => !r.pantry).forEach(r => {
      const t = CAT.types[r.k], P = productsAt(store, r.k), pr = P[0];
      L.push({ id: Math.random().toString(36).slice(2, 9), plan: true, k: r.k, a: t[1], n: r.n, pick: 0, t: pr ? pr[1] : t[0], brand: pr ? pr[0] : "", pack: pr ? pr[2] : t[3], price: pr ? pr[3] : t[4], date: pr ? pr[4] : "", done: false });
    });
    res.free.forEach(w => { const alt = sh.auto ? autoSwap(w, S.mode) : null; L.push({ id: Math.random().toString(36).slice(2, 9), plan: true, t: alt || w, orig: alt ? w : null, done: false }); });
    p.result = { at: today(), store, sum: res.sum, plan: res.plan, pantry: res.rows.filter(r => r.pantry).map(r => r.k) };
    save();
  }
  function planSheet() {
    const p = planOf(), sh = shop();
    sheet(`<h2>Wochen-Einkauf planen</h2><p class="muted">Sag mir Budget und Wünsche. Ich stelle Rezepte für die Woche zusammen und mache daraus deinen Zettel für ${esc(storeOf(sh.store)[1])}, mit Produkten und Preisen.</p>
      <form id="planF" class="planf">
        <label class="field">Laden<select id="plStore">${D.STORES.filter(s => s[0] !== "andere" && s[0] !== "markt").map(([k, n]) => `<option value="${k}" ${sh.store === k ? "selected" : ""}>${n}</option>`).join("")}</select></label>
        <label class="field"><span>Budget: <b id="plBv">${p.budget} €</b></span><input type="range" id="plBudget" min="15" max="200" step="5" value="${p.budget}"></label>
        <div class="field">Für wie viele?<div class="seg">${[1, 2, 3, 4].map(n => `<button type="button" data-pp="${n}" aria-selected="${p.persons === n}">${n === 1 ? "Mich" : n}</button>`).join("")}</div></div>
        <div class="field">Wie viele Tage?<div class="seg">${[3, 5, 7].map(n => `<button type="button" data-pd="${n}" aria-selected="${p.days === n}">${n} Tage</button>`).join("")}</div></div>
        <div class="field">Welche Mahlzeiten?<div class="chips">${MEALS.map(([k, n]) => `<button type="button" class="chip" data-pm="${k}" aria-pressed="${p.meals.includes(k)}">${n}</button>`).join("")}</div></div>
        <div class="field">Wünsche<div class="chips">${WISH.map(([k, n]) => `<button type="button" class="chip" data-pw="${k}" aria-pressed="${p.wish.includes(k)}">${n}</button>`).join("")}</div></div>
        <label class="field">Das soll auf jeden Fall drin sein<input id="plMust" maxlength="160" value="${esc(p.must)}" placeholder="z. B. Tofu, Bananen, Haferdrink"></label>
        <button class="btn" type="submit">Einkaufszettel erstellen</button>
        <button class="btn ghost" type="button" data-close>Abbrechen</button></form>`, () => {
      const seg = (attr, key) => $$(`#modal [${attr}]`).forEach(b => b.onclick = () => { p[key] = +b.getAttribute(attr); $$(`#modal [${attr}]`).forEach(x => x.setAttribute("aria-selected", x === b)); });
      seg("data-pp", "persons"); seg("data-pd", "days");
      const multi = (attr, key) => $$(`#modal [${attr}]`).forEach(b => b.onclick = () => { const v = b.getAttribute(attr), on = !p[key].includes(v); p[key] = on ? p[key].concat(v) : p[key].filter(x => x !== v); b.setAttribute("aria-pressed", on); });
      multi("data-pm", "meals"); multi("data-pw", "wish");
      const rb = $("#plBudget"); rb.oninput = () => $("#plBv").textContent = rb.value + " €";
      $("#planF").onsubmit = e => {
        e.preventDefault();
        if (!p.meals.length) { toast("Wähle mindestens eine Mahlzeit"); return; }
        p.budget = +rb.value; p.must = $("#plMust").value.trim(); sh.store = $("#plStore").value;
        const btn = e.target.querySelector("[type=submit]"); btn.disabled = true; btn.textContent = "Ich plane …";
        loadCat().then(() => { const res = makePlan(); applyPlan(res); aTab = "liste"; close(); window.scrollTo(0, 0);
          toast(res.sum <= p.budget ? `Fertig: ${euro(res.sum)} von ${p.budget} €` : `Knapp: ${euro(res.sum)}, etwas über deinem Budget`); })
          .catch(() => { btn.disabled = false; btn.textContent = "Einkaufszettel erstellen"; toast("Produktdaten nicht geladen. Bist du online?"); });
      };
    });
  }
  /* Kopf des Zettels: Budget, Summe, Wochenplan */
  function planCard() {
    const sh = shop(), p = sh.plan, r = p && p.result;
    if (!r || r.store !== sh.store) return `<div class="card plancta"><h3>Wochen-Einkauf planen</h3><p class="muted">Budget, Personen und Wünsche angeben, und ich stelle dir Rezepte und einen Zettel mit Produkten und Preisen zusammen.</p><button class="btn" type="button" id="planGo">Jetzt planen</button></div>`;
    const items = listOf().filter(i => i.plan && i.price), sum = items.reduce((a, i) => a + i.price * i.n, 0), pct = Math.min(100, Math.round(sum / p.budget * 100));
    const byMeal = MEALS.filter(([k]) => r.plan.some(x => x[0] === k)).map(([k, n]) => { const c = {}; r.plan.filter(x => x[0] === k).forEach(x => c[x[1]] = (c[x[1]] || 0) + 1);
      return `<p><b>${n}:</b> ${Object.entries(c).map(([t, m]) => esc(t) + (m > 1 ? ` (${m}×)` : "")).join(", ")}</p>`; }).join("");
    return `<div class="card plancard"><div class="row-sb"><h3>Dein Wochen-Einkauf</h3><b class="${sum > p.budget ? "warn" : ""}">${euro(sum)}</b></div>
      <div class="bar" role="img" aria-label="${pct} % vom Budget"><i style="width:${pct}%" class="${sum > p.budget ? "over" : ""}"></i></div>
      <p class="muted small">von ${p.budget} € Budget · ${p.days} Tage · ${p.persons === 1 ? "1 Person" : p.persons + " Personen"} · ${items.filter(i => i.date).length} von ${items.length} Preisen echt (Open Prices), der Rest geschätzt</p>
      ${sum > p.budget ? `<p class="small warn">Das ist der günstigste Plan, den ich mit diesen Wünschen finde. Mit weniger Tagen oder Mahlzeiten wird es billiger.</p>` : ""}
      <details class="bk"><summary>Rezepte der Woche</summary>${byMeal}<p class="muted small">Jedes Rezept reicht für 2 Portionen. Die Rezepte findest du unter Wissen → Rezepte.</p></details>
      ${r.pantry.length ? `<p class="muted small">Hast du da? ${r.pantry.map(k => CAT ? CAT.types[k][0] : k).join(", ")}</p>` : ""}
      <div class="row2"><button class="btn small ghost" type="button" id="planAgain">Neu mischen</button><button class="btn small ghost" type="button" id="planGo">Anpassen</button></div></div>`;
  }
  function bindPlan() {
    const on = (id, f) => { const el = $("#" + id); if (el) el.onclick = f; };
    on("planGo", () => loadCat().then(planSheet).catch(() => toast("Produktdaten nicht geladen. Bist du online?")));
    on("planAgain", () => loadCat().then(() => { const res = makePlan(); applyPlan(res); render(); toast(`Neu gemischt: ${euro(res.sum)}`); }));
    $$("[data-alt]").forEach(b => b.onclick = () => loadCat().then(() => {
      const i = listOf().find(x => x.id === b.dataset.alt); if (!i) return; const P = productsAt(shop().store, i.k); if (P.length < 2) return;
      i.pick = ((i.pick || 0) + 1) % P.length; const pr = P[i.pick]; Object.assign(i, { t: pr[1], brand: pr[0], pack: pr[2], price: pr[3], date: pr[4] }); save(); const y = window.scrollY; render(); window.scrollTo(0, y); }));
    if (!CAT && shop().plan && shop().plan.result) loadCat().catch(() => {});
  }

  /* ---------- Sicherung ---------- */
  const B64 = { enc: t => btoa(String.fromCharCode(...new TextEncoder().encode(t))), dec: b => new TextDecoder().decode(Uint8Array.from(atob(b), c => c.charCodeAt(0))) };
  const backupAge = () => S.backup ? diff(S.backup, today()) : null;
  const backupDue = () => S.animals.length >= 5 && (backupAge() == null || backupAge() >= 30);
  function backupData() { const o = Object.assign({}, S); delete o.backup; return JSON.stringify({ app: "hayven", at: today(), state: o }); }
  function backupCard() {
    const a = backupAge();
    const when = a == null ? "Noch nie gesichert." : a === 0 ? "Zuletzt gesichert: heute." : a === 1 ? "Zuletzt gesichert: gestern." : `Zuletzt gesichert: vor ${a} Tagen.`;
    return `<div class="card" id="backupCard"><h3>Sicherung</h3>
      <p class="muted">Dein Hof liegt nur auf diesem Gerät. Speichere ab und zu eine Sicherung, zum Beispiel vor einem Handywechsel, und lade sie auf dem neuen Gerät wieder.</p>
      <p class="small ${a == null || a >= 30 ? "warn" : "muted"}">${when}</p>
      <div class="row2"><button class="btn" type="button" id="bkSave">Sicherung speichern</button><button class="btn ghost" type="button" id="bkLoad">Sicherung laden</button></div>
      <input type="file" id="bkFile" accept=".json,application/json" hidden>
      <details class="bk"><summary>Ohne Datei: Sicherungscode</summary>
        <p class="muted small">Kopiere den Code und bewahre ihn auf, etwa in einer Notiz oder einer Mail an dich selbst. Zum Laden fügst du ihn unten ein.</p>
        <button class="btn small ghost" type="button" id="bkCopy">Code kopieren</button>
        <textarea id="bkCode" rows="3" aria-label="Sicherungscode einfügen" placeholder="Sicherungscode hier einfügen"></textarea>
        <button class="btn small" type="button" id="bkRead">Code einlesen</button></details></div>`;
  }
  function backupDone() { S.backup = today(); save(); const y = window.scrollY; render(); window.scrollTo(0, y); toast("Sicherung gespeichert"); }
  async function backupSave() {
    const name = `hayven-sicherung-${today()}.json`, txt = backupData();
    try {
      const file = new File([txt], name, { type: "application/json" });
      if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: "Hayven-Sicherung" }); backupDone(); return; }
    } catch (e) { if (e && e.name === "AbortError") return; }
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([txt], { type: "application/json" })); a.download = name;
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); backupDone();
  }
  async function backupCopy() {
    const code = "HAYVEN1:" + B64.enc(backupData());
    try { await navigator.clipboard.writeText(code); backupDone(); toast("Code kopiert"); }
    catch (e) { const t = $("#bkCode"); t.value = code; t.select(); toast("Code markiert, bitte selbst kopieren"); }
  }
  function backupRead(txt) {
    let s = null;
    try {
      txt = String(txt).trim();
      const o = JSON.parse(txt.startsWith("HAYVEN1:") ? B64.dec(txt.slice(8).replace(/\s+/g, "")) : txt);
      s = upgrade(o && o.app === "hayven" ? o.state : o);
    } catch (e) {}
    if (!s || !s.setup) { toast("Das ist keine gültige Hayven-Sicherung"); return; }
    sheet(`<h2>Sicherung laden?</h2><p>„${esc(s.farm)}“ mit ${s.animals.length} ${s.animals.length === 1 ? "Tier" : "Tieren"} und ${s.days.length} eingetragenen Tagen.</p>
      <p class="muted">Dein jetziger Hof auf diesem Gerät wird dabei ersetzt.</p>
      <div class="row2"><button class="btn" type="button" id="bkYes">Ja, laden</button><button class="btn ghost" type="button" id="bkNo">Abbrechen</button></div>`,
      () => { $("#bkNo").onclick = () => { $("#modal").innerHTML = ""; if (S.setup) render(); }; $("#bkYes").onclick = () => { S = s; S.backup = today(); S.locked = false; unlocked = true; landed = true; offset = S.offset || 0; save(); queue = []; tab = "hof"; close(); window.scrollTo(0, 0); toast("Dein Hof ist wieder da"); }; });
  }

  /* Neues Gerät: Sicherung schon im Einstieg laden */
  function restoreSheet() {
    sheet(`<h2>Mit deinem Hof anmelden</h2><p class="muted">Hayven speichert deinen Hof auf deinem Gerät. Auf einem neuen Gerät meldest du dich mit deiner Sicherungsdatei oder deinem Sicherungscode an. Beides findest du unter Mehr → Sicherung.</p>
      <button class="btn" type="button" id="rsFile">Sicherungsdatei wählen</button><input type="file" id="rsIn" accept=".json,application/json" hidden>
      <textarea id="rsCode" rows="3" aria-label="Sicherungscode einfügen" placeholder="Sicherungscode hier einfügen"></textarea>
      <div class="row2"><button class="btn ghost" type="button" id="rsRead">Code einlesen</button><button class="btn ghost" type="button" id="rsNo">Abbrechen</button></div>`, () => {
      const inp = $("#rsIn");
      $("#rsFile").onclick = () => inp.click();
      inp.onchange = () => { const fl = inp.files[0]; if (fl) fl.text().then(backupRead); };
      $("#rsRead").onclick = () => backupRead($("#rsCode").value);
      $("#rsNo").onclick = () => { $("#modal").innerHTML = ""; };
    });
  }

  /* ---------- Bedienung ---------- */
  function bind() {
    $$("[data-ani]").forEach(b => b.onclick = () => animalSheet(b.dataset.ani));
    const on = (id, f) => { const el = $("#" + id); if (el) el.onclick = f; };
    on("checkin", checkinSheet);
    $$("[data-kt]").forEach(b => b.onclick = () => { kTab = b.dataset.kt; render(); animateCounts(); });
    $$("[data-kf]").forEach(b => b.onclick = () => { kFilter = b.dataset.kf; render(); });
    $$("[data-dyk]").forEach(b => b.onclick = () => { const d = D.DYK[+b.dataset.dyk]; S.dyk[d[0]] = d[1] === "oft" || b.dataset.g === d[1]; save(); const y = window.scrollY; render(); window.scrollTo(0, y); });
    $$("[data-cm]").forEach(b => b.onclick = () => { cMode = b.dataset.cm; render(); animateCounts(); });
    $$("[data-cs]").forEach(b => b.onclick = () => { cDays = +b.dataset.cs; render(); animateCounts(); });
    on("dykReset", () => { S.dyk = {}; save(); render(); });
    $$("[data-mode]").forEach(b => b.onclick = () => { S.mode = b.dataset.mode; save(); render(); toast("Weg: " + wayWord()); });
    $$("[data-path]").forEach(b => b.onclick = () => { if (S.path === b.dataset.path) return; S.path = b.dataset.path; if (S.path === "werden") { S.start = today(); S.done = {}; } else if (!S.since) S.since = today(); save(); render(); });
    const curStep = () => steps()[Math.min(dayNo(), steps().length) - 1];
    on("task", () => { const k = curStep()[0]; S.done[k] = !S.done[k]; save(); render(); if (S.done[k]) toast("Super, erledigt!"); });
    const stf = $("#stepF"); if (stf) stf.onsubmit = e => { e.preventDefault(); const st = curStep(), v = $("#stepIn").value.trim(); if (!v) return;
      S.notes[st[0]] = v; S.done[st[0]] = true; if (st === D.START[0]) S.why = v; save(); render(); toast("Gespeichert"); };
    $$("[data-opt]").forEach(b => b.onclick = () => { const st = curStep(), inp = st[4], o = b.dataset.opt;
      if (inp.t === "pick") { S.notes[st[0]] = o; S.done[st[0]] = true; }
      else { let v = [].concat(S.notes[st[0]] || []); v = v.includes(o) ? v.filter(x => x !== o) : v.concat(o).slice(-inp.n); S.notes[st[0]] = v; S.done[st[0]] = v.length >= inp.n; }
      save(); const y = window.scrollY; render(); window.scrollTo(0, y); if (S.done[st[0]]) toast("Super, erledigt!"); });
    $$("[data-rc]").forEach(b => b.onclick = () => { rCat = b.dataset.rc; render(); });
    const wf = $("#whyF"); if (wf) wf.onsubmit = e => { e.preventDefault(); S.why = $("#whyIn").value.trim(); S.notes[D.START[0][0]] = S.why || undefined; save(); toast("Gespeichert"); };
    on("becomeBin", () => { S.path = "bin"; S.since = S.since || S.start; save(); render(); toast("Willkommen auf deinem neuen Weg!"); });
    on("moreStart", () => { S.start = today(); S.done = {}; save(); render(); });
    on("replay", () => onboarding("story", true));
    on("hardReload2", hardReload);
    on("bkSave", backupSave);
    on("bkCopy", backupCopy);
    on("bkLoad", () => $("#bkFile").click());
    on("bkRead", () => backupRead($("#bkCode").value));
    on("bkGo", () => { tab = "mehr"; render(); const c = $("#backupCard"); if (c) c.scrollIntoView({ block: "center" }); });
    const bf = $("#bkFile"); if (bf) bf.onchange = () => { const fl = bf.files[0]; if (!fl) return; fl.text().then(backupRead); bf.value = ""; };
    const f = $("#farmF"); if (f) f.onsubmit = e => { e.preventDefault(); const v = $("#farmName").value.trim(); if (v) { S.farm = v; save(); toast("Gespeichert"); } };
    const sf = $("#sinceF"); if (sf) sf.onsubmit = e => { e.preventDefault(); const v = $("#sinceIn").value; if (!v || v > today()) return; const made = applySince(v); save(); render(); toast(made.length ? made.length + " Tiere sind neu eingezogen" : "Gespeichert"); };
    const t = $("#testT"); if (t) t.onchange = () => { S.test = t.checked; save(); };
    on("reset", resetSheet);
    on("logout", () => { S.locked = true; unlocked = false; save(); render(); });
    on("toProfile", () => { tab = "mehr"; render(); window.scrollTo(0, 0); });
    on("toProfile2", () => { tab = "mehr"; render(); window.scrollTo(0, 0); });
    on("pfName", () => textSheet("Dein Name", "So begrüßt dich Hayven.", S.name, 20, false, v => { S.name = v; }));
    on("pfFarm", () => textSheet("Name deines Hofs", "", S.farm, 24, false, v => { if (v) S.farm = v; }));
    on("pfWhy", () => textSheet("Dein Warum", "Erscheint auf deinem Hof und erinnert dich an schweren Tagen.", S.why, 200, true, v => { S.why = v; S.notes[D.START[0][0]] = v || undefined; }));
    on("pfAva", avaSheet);
    on("pfAva2", avaSheet);
    on("pfPin", pinSheet);
    $$("[data-tf]").forEach(b => b.onclick = () => { tFilter = b.dataset.tf; render(); });
    $$("[data-rshop]").forEach(b => b.onclick = e => { e.preventDefault(); const r = recipesFor()[+b.dataset.rshop]; const o = addItems(r[3].join(", "), r[0]); toast(o.added ? `${o.added} Zutaten auf dem Zettel für ${storeOf(shop().store)[1]}` : "Steht schon alles drauf"); });
    bindAlltag();
  }
  $$("#nav [data-tab]").forEach(b => b.onclick = () => { tab = b.dataset.tab; render(); window.scrollTo(0, 0); if (tab === "hof" || tab === "rechner") animateCounts(); });

  /* ---------- Blätter (Modal) ---------- */
  function sheet(html, after) {
    $("#modal").innerHTML = `<div class="backdrop"><div class="sheet" role="dialog" aria-modal="true">${html}</div></div>`;
    $("#modal").querySelectorAll("[data-close]").forEach(b => b.onclick = close);
    if (after) after();
    const f = $("#modal").querySelector("button, input"); if (f) f.focus({ preventScroll: true });
  }
  function close() { $("#modal").innerHTML = ""; render(); next(); }
  let queue = [];
  function next() { const q = queue.shift(); if (q) q(); }
  function toast(t) { const el = $("#toast"); el.textContent = t; el.classList.add("on"); clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove("on"), 2200); }

  function checkinSheet() {
    let f = null, hard = null;
    const H = D.HARD[S.mode], meals = [false, false, false];
    const q = S.path === "werden"
      ? `<h2>Welche Mahlzeiten waren heute ${wayWord()}?</h2><p class="muted">Jede einzelne zählt.</p>
         <div class="opts three">${["Frühstück", "Mittag", "Abend"].map((n, i) => `<button type="button" class="opt" id="meal-${i}" data-meal="${i}" aria-pressed="false">${n}</button>`).join("")}</div>
         <button type="button" class="linkbtn" id="meal-none">Heute keine</button>`
      : `<h2>Hast du heute ${wayWord()} gegessen?</h2>
         <div class="opts">${[["1", "ja", "Ja, geschafft"], [".5", "fast", "Fast, eine Ausnahme"], ["0", "nein", "Heute nicht"]].map(([k, id, n]) => `<button type="button" class="opt" id="res-${id}" data-res="${k}" aria-pressed="false">${n}</button>`).join("")}</div>`;
    sheet(`<p class="eyebrow">Abendrunde · Tag ${dayNo()}</p>${q}
      <p class="muted" style="margin-top:14px">Was war heute schwer? (freiwillig)</p>
      <div class="chips">${H.map(([n], i) => `<button type="button" class="chip" id="hard-${i}" data-hard="${i}" aria-pressed="false">${esc(n)}</button>`).join("")}</div>
      <p class="tip" id="tip" hidden></p>
      <button class="btn" id="ciOk" type="button" disabled>Eintragen</button>
      <button class="btn ghost" type="button" data-close>Später</button>`, () => {
      $$("[data-res]").forEach(b => b.onclick = () => { f = +b.dataset.res; $$("[data-res]").forEach(x => x.setAttribute("aria-pressed", x === b)); $("#ciOk").disabled = false; });
      $$("[data-meal]").forEach(b => b.onclick = () => { const i = +b.dataset.meal; meals[i] = !meals[i]; b.setAttribute("aria-pressed", meals[i]); f = meals.filter(Boolean).length / 3; $("#ciOk").disabled = false; });
      const none = $("#meal-none"); if (none) none.onclick = () => { meals.fill(false); $$("[data-meal]").forEach(x => x.setAttribute("aria-pressed", "false")); f = 0; $("#ciOk").disabled = false; };
      $$("[data-hard]").forEach(b => b.onclick = () => { hard = +b.dataset.hard; $$("[data-hard]").forEach(x => x.setAttribute("aria-pressed", x === b)); const t = $("#tip"); t.hidden = false; t.textContent = H[hard][1]; });
      $("#ciOk").onclick = () => { $("#modal").innerHTML = ""; closeDay(f, hard); };
    });
  }

  /* Tag abschließen: Fortschritt, Kapitel, Einzug. f = Anteil des Tages (0 bis 1) */
  function closeDay(f, hard) {
    if (typeof f === "string") f = f === "ja" ? 1 : f === "fast" ? .5 : 0;
    const day = todayEntry() && S.test ? (offset++, S.offset = offset, today()) : today();
    if (!S.start) S.start = day;
    S.days = S.days.filter(d => d.day !== day).concat({ day, f, mode: S.mode, hard: hard == null ? null : D.HARD[S.mode][hard][0] });
    const opened = [], arrived = [];
    if (f > 0) {
      S.animals.forEach(a => { const before = chOpen(a); a.good++; if (chOpen(a) > before) opened.push(a); });
      S.prog += f * rate();
      while (S.prog >= 1) { S.prog -= 1; arrived.push(newAnimal()); }
      S.comfort = null;
    } else if (S.animals.length) S.comfort = { day: addDays(day, 1), id: pick(S.animals).id };
    save(); render();
    queue = [];
    queue.push(() => resultSheet(f, opened));
    arrived.forEach(a => queue.push(() => arrivalSheet(a)));
    next();
  }

  function resultSheet(f, opened) {
    const msg = f >= 1 ? "Wunderbar. Der Balken ist ein Stück gewachsen." : f > 0 ? "Auch das zählt. Jede Mahlzeit bringt das nächste Tier näher." : "Kein Problem. Auf dem Hof geht niemand verloren, morgen ist ein neuer Tag.";
    sheet(`<p class="eyebrow">Tag ${dayNo()} eingetragen</p><h2>${f > 0 ? "Gut gemacht!" : "Danke, dass du ehrlich bist"}</h2><p>${msg}</p>
      ${opened.length ? `<div class="card soft"><p class="eyebrow">Neue Kapitel</p>${opened.slice(0, 6).map(a => `<button type="button" class="newch" data-open="${a.id}">${pic(a, 44)}<span><b>${esc(a.n)}</b><br><span class="muted">${D.CH_T[chOpen(a) - 1]}: weiterlesen</span></span></button>`).join("")}</div>` : ""}
      <div class="bar"><i style="width:${Math.round(S.prog * 100)}%"></i></div><p class="muted small">Nächstes Tier: ${Math.round(S.prog * 100)} %</p>
      <button class="btn" type="button" data-close>Weiter</button>`, () => {
      $$("[data-open]").forEach(b => b.onclick = () => { const id = b.dataset.open; queue.unshift(() => animalSheet(id)); close(); });
    });
  }

  const hearts = () => `<div class="floaters" aria-hidden="true">${[12, 30, 52, 70, 86].map((x, i) => `<span style="left:${x}%;animation-delay:${i * .25}s">♥</span>`).join("")}</div>`;
  function arrivalSheet(a) {
    const st = storyOf(a);
    sheet(`<div class="arrive">${hearts()}${pic(a, 150)}</div><p class="eyebrow">Neu auf ${esc(S.farm)}</p><h2>${esc(D.ART[a.art].n)} ist eingezogen!</h2>
      <p>${esc(st[0])}</p>
      <label class="field" for="aniName">Name<input id="aniName" maxlength="16" value="${esc(a.n)}"></label>
      <p class="muted small">Charakter: ${esc(a.trait)}. Mit jedem guten Tag öffnet sich ein neues Kapitel seiner Geschichte.</p>
      <button class="btn" id="aniOk" type="button">Willkommen, ${esc(a.n)}!</button>`, () => {
      const inp = $("#aniName"), ok = $("#aniOk");
      inp.oninput = () => { ok.textContent = "Willkommen, " + (inp.value.trim() || a.n) + "!"; };
      ok.onclick = () => { const v = inp.value.trim(); if (v) a.n = v; save(); close(); };
    });
  }

  function animalSheet(id) {
    const a = S.animals.find(x => x.id === id); if (!a) return;
    const st = storyOf(a), o = chOpen(a);
    sheet(`<div class="arrive">${pic(a, 130)}</div><h2>${esc(a.n)}</h2><p class="muted">${esc(D.ART[a.art].n)} · ${esc(a.trait)} · seit ${fmt(a.born)}</p>
      <p class="hearts big" aria-label="${o} von 5 Herzen">${"♥".repeat(o)}${"♡".repeat(5 - o)}</p>
      <div class="chaps">${st.map((t, i) => i < o ? `<div class="chap"><p class="eyebrow">${D.CH_T[i]}</p><p>${esc(t)}</p></div>` : `<div class="chap lock"><p class="eyebrow">${D.CH_T[i]}</p><p>Noch ${D.CH_AT[i] - a.good} gute ${D.CH_AT[i] - a.good === 1 ? "Tag" : "Tage"}, dann geht die Geschichte weiter.</p></div>`).join("")}</div>
      <button class="btn" type="button" data-close>Schließen</button>`);
  }

  /* ---------- Musik für den Einstieg (Web Audio, selbst komponiert) ----------
     Traurig: d-Moll, Klavier mit Melodie über einer Streicherfläche, leiser Herzschlag.
     Hoffnung: F-Dur, heller und etwas schneller. */
  const Music = (() => {
    let ctx = null, master = null, rev = null, timer = 0, bar = 0, next = 0, mood = "sad", on = false;
    const P = {
      sad: { bpm: 60, ch: [[50, 53, 57], [46, 50, 53], [53, 57, 60], [48, 52, 55]],
        mel: [[[0, 74, 1], [1, 72, 1], [2, 69, 2]], [[0, 70, 1.5], [1.5, 69, .5], [2, 65, 2]], [[0, 72, 1], [1, 69, 1], [2, 65, 2]], [[0, 67, 1], [1, 64, 1], [2, 67, 1], [3, 69, 1]]] },
      hope: { bpm: 72, ch: [[53, 57, 60], [48, 52, 55], [50, 53, 57], [46, 50, 53]],
        mel: [[[0, 72, 1], [1, 74, 1], [2, 77, 2]], [[0, 76, 1.5], [1.5, 74, .5], [2, 72, 2]], [[0, 74, 1], [1, 77, 1], [2, 81, 2]], [[0, 79, 1], [1, 77, 1], [2, 76, 1], [3, 72, 1]]] }
    };
    const hz = m => 440 * 2 ** ((m - 69) / 12);
    function init() {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      master = ctx.createGain(); master.gain.value = 0; master.connect(ctx.destination);
      rev = ctx.createDelay(); rev.delayTime.value = .31;
      const fb = ctx.createGain(), lp = ctx.createBiquadFilter(); fb.gain.value = .42; lp.frequency.value = 1500;
      rev.connect(lp); lp.connect(fb); fb.connect(rev); lp.connect(master);
    }
    function env(g, t, a, peak, dur) { g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(.0004, t + dur); }
    function piano(m, t, vol, dur) {
      const out = ctx.createGain(); env(out, t, .006, vol, dur || 2.8); out.connect(master); out.connect(rev);
      [[1, 1], [2, .35], [3, .12], [4, .05]].forEach(([h, v]) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = "sine"; o.frequency.value = hz(m) * h; g.gain.value = v; o.connect(g); g.connect(out); o.start(t); o.stop(t + (dur || 2.8) + .1); });
    }
    function pad(ch, t, dur, vol) {
      const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 700; const g = ctx.createGain();
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + dur * .4); g.gain.linearRampToValueAtTime(0, t + dur + .3);
      lp.connect(g); g.connect(master); g.connect(rev);
      ch.forEach(m => [-6, 6].forEach(det => { const o = ctx.createOscillator(); o.type = "sawtooth"; o.frequency.value = hz(m); o.detune.value = det; o.connect(lp); o.start(t); o.stop(t + dur + .4); }));
    }
    function beat(t, vol) {
      [[0, 1], [.28, .7]].forEach(([dt, v]) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = "sine";
        o.frequency.setValueAtTime(70, t + dt); o.frequency.exponentialRampToValueAtTime(38, t + dt + .18);
        g.gain.setValueAtTime(0, t + dt); g.gain.linearRampToValueAtTime(vol * v, t + dt + .01); g.gain.exponentialRampToValueAtTime(.0004, t + dt + .25);
        o.connect(g); g.connect(master); o.start(t + dt); o.stop(t + dt + .3); });
    }
    function playBar(t) {
      const p = P[mood], i = bar % 4, c = p.ch[i], b = 60 / p.bpm;
      pad(c.map(m => m - 12), t, b * 4, mood === "sad" ? .028 : .022);
      [0, 1, 2, 1, 0, 1, 2, 1].forEach((k, j) => piano(c[k] - 12 + (j > 3 && k === 0 ? 12 : 0), t + j * b / 2, .07, 2.2));
      if (bar >= 4 || mood === "hope") p.mel[i].forEach(([o, m, l]) => piano(m, t + o * b, .15, Math.max(1.6, l * b * 1.6)));
      if (mood === "sad") { beat(t, .5); beat(t + 2 * b, .35); }
      bar++; return b * 4;
    }
    function tick() { while (next < ctx.currentTime + 1.2) next += playBar(next); }
    return {
      get on() { return on; },
      start(m) {
        try {
          if (!ctx) init();
          if (ctx.resume) ctx.resume();
          if (m && m !== mood) { mood = m; bar = 0; }
          on = true; const t = ctx.currentTime;
          master.gain.cancelScheduledValues(t); master.gain.setValueAtTime(master.gain.value, t); master.gain.linearRampToValueAtTime(.9, t + 2.5);
          if (!timer) { next = t + .1; timer = setInterval(tick, 250); tick(); }
        } catch (e) { on = false; }
      },
      mood(m) { if (m !== mood) { mood = m; bar = 0; } },
      stop() {
        on = false; if (!ctx) return;
        const t = ctx.currentTime; master.gain.cancelScheduledValues(t); master.gain.setValueAtTime(master.gain.value, t); master.gain.linearRampToValueAtTime(0, t + 2.5);
        setTimeout(() => { if (!on) { clearInterval(timer); timer = 0; } }, 2700);
      }
    };
  })();

  /* ---------- Bilder zur Geschichte von Rosa und Lumi ---------- */
  function taleSvg(k) {
    const sad = !["birth", "close"].includes(k);
    const cow = (x, y, s, o) => `<g transform="translate(${x} ${y}) scale(${s})" opacity="${o == null ? 1 : o}">${D.ART.kuh.svg(null, sad)}</g>`;
    const hearts = (x, y) => `<g fill="#ff7a59">${[0, 1, 2].map(i => `<text class="heart" x="${x + i * 18 - 18}" y="${y}" font-size="18" text-anchor="middle" style="animation-delay:${.4 + i * .5}s;animation-iteration-count:infinite">♥</text>`).join("")}</g>`;
    const bars = x => `<g stroke="#4a3220" stroke-width="7" stroke-linecap="round">${[0, 1, 2, 3, 4].map(i => `<path d="M${x + i * 22} 200v150"/>`).join("")}<path d="M${x - 6} 210h100M${x - 6} 340h100"/></g>`;
    if (k.startsWith("p-")) return pigSvg(k);
    const dark = { birth: 0, close: 0, apart: .15, call: .3, boy: .4, again: .5, end: .72 }[k];
    let fig = "";
    if (k === "birth") fig = cow(230, 340, 2.9) + cow(450, 345, 1.6) + hearts(350, 150);
    else if (k === "close") fig = cow(250, 340, 2.9) + cow(370, 352, 1.6) + hearts(320, 140);
    else if (k === "apart") fig = cow(170, 340, 2.9) + bars(360) + cow(530, 348, 1.6);
    else if (k === "call") fig = cow(200, 340, 2.9) + `<g fill="none" stroke="#f4f1e6" stroke-width="4" stroke-linecap="round">${[0, 1, 2].map(i => `<path class="callw" style="animation-delay:${i * .45}s" d="M${340 + i * 26} ${190 - i * 14}q${18 + i * 6} ${26 + i * 10} 0 ${52 + i * 26}"/>`).join("")}</g>` + bars(440);
    else if (k === "boy") fig = bars(230) + cow(420, 350, 1.7) + `<rect x="300" y="352" width="220" height="10" fill="#4a3220"/>`;
    else if (k === "again") fig = cow(170, 340, 2.9) + [0, 1, 2].map(i => cow(380 + i * 95, 350, 1.4, .55 - i * .17)).join("");
    else fig = `<ellipse cx="320" cy="350" rx="120" ry="12" fill="#000" opacity=".15"/>`;
    return `<svg viewBox="0 0 640 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect width="640" height="400" fill="#7a5638"/>${[0, 1, 2, 3, 4, 5, 6].map(i => `<path d="M0 ${30 + i * 42}h640" stroke="#634429" stroke-width="3"/>`).join("")}
      <rect x="470" y="50" width="110" height="80" rx="6" fill="#1d2c4f"/><circle cx="545" cy="80" r="16" fill="#f4f1e6"/><path d="M525 50v80M470 90h110" stroke="#634429" stroke-width="5"/>
      <rect y="330" width="640" height="70" fill="#d9b45a"/>${[40, 120, 210, 300, 390, 480, 570].map(x => `<path d="M${x} 352l18-8M${x + 20} 366l14 6M${x - 10} 378l20-4" stroke="#b8923e" stroke-width="3" stroke-linecap="round"/>`).join("")}
      <ellipse cx="320" cy="345" rx="260" ry="14" fill="#000" opacity=".1"/>
      ${fig}
      <rect width="640" height="400" fill="#000" opacity="${dark}"/>
    </svg>`;
  }

  function pigSvg(k) {
    const sad = !["p-born", "p-dream"].includes(k);
    const pig = (x, y, s, c, o) => `<g transform="translate(${x} ${y}) scale(${s})" opacity="${o == null ? 1 : o}">${D.ART.schwein.svg(c || "#f7a8b4", sad)}</g>`;
    const crate = (x, w) => `<g fill="none" stroke="#b9c0c7" stroke-width="5" stroke-linecap="round"><rect x="${x}" y="200" width="${w}" height="148" rx="4"/>${[1, 2, 3, 4, 5, 6].map(i => `<path d="M${x + i * w / 7} 200v148"/>`).join("")}<path d="M${x} 270h${w}"/></g>`;
    const heart = (x, y) => `<text class="heart" x="${x}" y="${y}" font-size="22" text-anchor="middle" fill="#ff7a59" style="animation-iteration-count:infinite">♥</text>`;
    const dark = { "p-born": .05, "p-crate": .15, "p-apart": .25, "p-crowd": .35, "p-dream": .3, "p-end": .72 }[k];
    let fig = "";
    if (k === "p-born") fig = crate(110, 260) + pig(230, 340, 3) + [0, 1, 2, 3].map(i => pig(420 + i * 62, 356 + (i % 2) * 8, 1.35, i === 1 ? "#ffb9c6" : "#f2a0ae")).join("") + heart(486, 290);
    else if (k === "p-crate") fig = pig(300, 345, 3.6) + crate(180, 250);
    else if (k === "p-apart") fig = pig(220, 340, 3) + crate(110, 250) + `<g stroke="#b9c0c7" stroke-width="6">${[0, 1, 2, 3].map(i => `<path d="M${400 + i * 20} 220v130"/>`).join("")}</g>` + pig(540, 350, 1.2, "#ffb9c6");
    else if (k === "p-crowd") fig = [[90, 330], [180, 340], [270, 328], [360, 342], [450, 330], [540, 344], [140, 365], [240, 372], [340, 368], [440, 374], [530, 370]].map(([x, y], i) => pig(x, y, 1.5, i === 8 ? "#ffb9c6" : i % 3 ? "#e9a3ae" : "#d7949f")).join("");
    else if (k === "p-dream") fig = pig(260, 352, 2.2, "#ffb9c6") + `<g><circle cx="350" cy="238" r="7" fill="#fff" opacity=".85"/><circle cx="378" cy="208" r="11" fill="#fff" opacity=".85"/>
      <ellipse cx="470" cy="140" rx="110" ry="78" fill="#fff" opacity=".92"/><clipPath id="drm"><ellipse cx="470" cy="140" rx="100" ry="68"/></clipPath>
      <g clip-path="url(#drm)"><rect x="360" y="60" width="220" height="160" fill="#9fd8f0"/><circle cx="520" cy="100" r="22" fill="#ffc94a"/><path d="M360 170q60-30 110-6t110-6v60H360z" fill="#7cbf55"/><ellipse cx="430" cy="184" rx="30" ry="8" fill="#8a5a3b" opacity=".7"/>${pig(440, 182, .7, "#ffb9c6")}</g></g>`;
    else fig = `<ellipse cx="320" cy="352" rx="120" ry="12" fill="#000" opacity=".2"/>`;
    return `<svg viewBox="0 0 640 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect width="640" height="400" fill="#8a9096"/>${[0, 1, 2, 3, 4, 5].map(i => `<path d="M${i * 120 - 20} 0v320" stroke="#7d8389" stroke-width="3"/>`).join("")}
      <rect x="60" y="40" width="160" height="34" rx="4" fill="#c9ced3" opacity=".6"/><rect x="420" y="40" width="160" height="34" rx="4" fill="#c9ced3" opacity=".6"/>
      ${k === "p-born" || k === "p-crate" ? `<circle cx="500" cy="120" r="60" fill="#ff9a5a" opacity=".18"/><path d="M500 0v80" stroke="#5b5f63" stroke-width="4"/><path d="M482 80h36l-8 18h-20z" fill="#5b5f63"/>` : ""}
      <rect y="320" width="640" height="80" fill="#5b5f63"/>${Array.from({ length: 22 }, (_, i) => `<path d="M${i * 30} 320v80" stroke="#43464a" stroke-width="5"/>`).join("")}
      ${fig}
      <rect width="640" height="400" fill="#000" opacity="${dark}"/>
    </svg>`;
  }

  /* ---------- Einstieg ---------- */
  const ob = { path: "bin", since: null, replay: false };
  function countUp(el, to, ms, f) {
    if (!el) return;
    f = f || (x => Math.round(x).toLocaleString("de-DE"));
    if (reduce()) { el.textContent = f(to); return; }
    const t0 = performance.now();
    const run = t => { const p = Math.min(1, (t - t0) / ms); el.textContent = f(to * (1 - (1 - p) ** 3)); if (p < 1) requestAnimationFrame(run); };
    requestAnimationFrame(run);
  }
  function sunrise(walkers) {
    return `<svg viewBox="0 0 640 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs><linearGradient id="dsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7cc8ec"/><stop offset="1" stop-color="#ffe6b8"/></linearGradient>
      <linearGradient id="nsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#121c36"/><stop offset="1" stop-color="#34446e"/></linearGradient></defs>
      <rect width="640" height="400" fill="url(#dsky)"/><rect class="night" width="640" height="400" fill="url(#nsky)"/>
      <g class="stars" fill="#fff">${[[60, 40], [140, 90], [230, 30], [320, 70], [420, 40], [500, 100], [590, 50], [270, 120]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.8"/>`).join("")}</g>
      <g class="sun"><circle cx="520" cy="90" r="64" fill="#ffd56b" opacity=".35"/><circle cx="520" cy="90" r="40" fill="#ffc94a"/></g>
      <path d="M0 210q160-50 320-14t320-10v214H0z" fill="#a8d880"/><path d="M0 240q200-40 360 0t280-6v166H0z" fill="#7cbf55"/>
      ${BARN(S.farm === "Mein Hof" ? "Hayven" : S.farm)}
      <rect class="night" width="640" height="400" fill="#0b1226" opacity=".5"/>
      ${walkers.map(([k, x, y, s, c], i) => `<g transform="translate(${x} ${y}) scale(${s})"><g class="walk" style="animation-delay:${2 + i * .45}s">${D.ART[k].svg(c || null)}<text class="heart" x="0" y="-46" text-anchor="middle" font-size="16" fill="#ff7a59" style="animation-delay:${3.4 + i * .45}s">♥</text></g></g>`).join("")}
    </svg>`;
  }

  function onboarding(step, replay) {
    if (replay) ob.replay = true;
    $("#nav").hidden = true;
    document.body.classList.toggle("dark-intro", ["story", "gate", "tale", "facts"].includes(step));
    const V = $("#view"), go = s => () => onboarding(s);
    window.scrollTo(0, 0);
    if (step === "story") {
      V.innerHTML = `<div class="story opener">
        <svg class="pulse" viewBox="0 0 320 120" aria-hidden="true"><path class="ekg" d="M0 60h90l12-22 14 48 14-70 14 64 10-20h166" fill="none" stroke="#ff7a59" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
          <g class="beat"><path d="M160 104s-34-20-34-42a18 18 0 0 1 34-8 18 18 0 0 1 34 8c0 22-34 42-34 42z" fill="#ff7a59"/></g></svg>
        <p class="line" style="animation-delay:1.2s">Jedes Tier hat ein Herz.</p>
        <p class="line" style="animation-delay:3s">Es schlägt genau wie deins.</p>
        <p class="line" style="animation-delay:4.8s">Es spürt Angst und Freude, es sucht Nähe und will leben.</p>
        <div class="line brand" style="animation-delay:6.8s"><b>Hayven</b><span>dein Lebenshof</span></div>
        <button class="btn line light" style="animation-delay:7.8s" id="begin" type="button">Beginnen</button></div>`;
      $("#begin").onclick = go("gate");
    } else if (step === "gate") {
      V.innerHTML = `<div class="story gate">
        <p class="line" style="animation-delay:.2s">Bevor dein Hof entsteht, möchten wir dir von Rosa und Fanny erzählen.</p>
        <p class="line muted-l" style="animation-delay:1s">Ihre Geschichten sind traurig, aber nicht blutig. Sie dauern etwa zwei Minuten.</p>
        <button class="btn line light" style="animation-delay:1.8s" id="withSound" type="button">Mit Musik erleben</button>
        <button class="btn line ghost-l" style="animation-delay:2s" id="noSound" type="button">Ohne Ton</button>
        <button class="linkbtn skip line" style="animation-delay:2.2s" id="skip" type="button">Geschichte überspringen</button>
        ${ob.replay ? "" : `<button class="linkbtn skip line" style="animation-delay:2.4s" id="restore" type="button">Ich habe schon einen Hof (Sicherung laden)</button>`}</div>`;
      if ($("#restore")) $("#restore").onclick = restoreSheet;
      $("#withSound").onclick = () => { Music.start("sad"); onboarding("tale"); };
      $("#noSound").onclick = go("tale");
      $("#skip").onclick = () => onboarding("rise");
    } else if (step === "tale") {
      let i = 0, timer = 0;
      const show = () => {
        clearTimeout(timer);
        if (i >= D.TALE.length) return onboarding("facts");
        const [k, t] = D.TALE[i];
        V.innerHTML = `<div class="tale">
          <div class="bars" aria-hidden="true">${D.TALE.map((_, j) => `<i class="${j < i ? "full" : j === i ? "run" : ""}"></i>`).join("")}</div>
          <div class="tale-top"><button type="button" class="linkbtn" id="snd">${Music.on ? "Ton aus" : "Ton an"}</button><button type="button" class="linkbtn" id="skip">Überspringen</button></div>
          <div class="scene tale-scene" id="taleImg">${taleSvg(k)}</div>
          <p class="tale-text" aria-live="polite">${esc(t)}</p>
          <button class="btn light" type="button" id="tnext">Weiter</button></div>`;
        $("#tnext").onclick = $("#taleImg").onclick = () => { i++; show(); };
        $("#skip").onclick = () => { clearTimeout(timer); onboarding("facts"); };
        $("#snd").onclick = () => { if (Music.on) Music.stop(); else Music.start("sad"); $("#snd").textContent = Music.on ? "Ton aus" : "Ton an"; };
        timer = setTimeout(() => { if ($("#taleImg")) { i++; show(); } }, reduce() ? 60000 : 7000);
      };
      document.body.classList.add("dark-intro");
      show();
    } else if (step === "facts") {
      V.innerHTML = `<div class="story facts">
        ${D.FACTS.map(([n, t], i) => `<p class="line" style="animation-delay:${.3 + i * 2.6}s"><b>${n}</b> ${t}</p>`).join("")}
        <p class="line big" style="animation-delay:${.3 + D.FACTS.length * 2.6}s">Aber es gibt einen anderen Weg.</p>
        <button class="btn line light" style="animation-delay:${1.3 + D.FACTS.length * 2.6}s" id="st1" type="button">Zeig mir wie</button>
        <p class="line src" style="animation-delay:${1.5 + D.FACTS.length * 2.6}s">Übliche Werte in Deutschland. Lebenserwartung wie auf Lebenshöfen. Weltweit: FAO, etwa 80 Milliarden Landtiere im Jahr.</p></div>`;
      document.body.classList.add("dark-intro");
      $("#st1").onclick = () => { if (Music.on) Music.mood("hope"); onboarding("rise"); };
    } else if (step === "rise") {
      const W = [["huhn", 200, 310, 1.15], ["schwein", 300, 326, 1.15], ["ente", 130, 300, 1], ["kuh", 470, 300, 1.05], ["kuh", 545, 318, .6]];
      V.innerHTML = `<div class="intro"><div class="scene intro-scene sr" id="sr">${sunrise(W)}</div>
        <p class="eyebrow">Willkommen bei Hayven</p><p class="rosa">Auf einem Lebenshof dürfen Rosa, Lumi und Fanny in Ruhe alt werden.</p><h1>So viele Tiere kannst du verschonen</h1>
        <div class="seg" role="tablist">${[["vegan", "Vegan"], ["veggie", "Vegetarisch"]].map(([k, n]) => `<button type="button" id="rm-${k}" data-rm="${k}" aria-selected="${S.mode === k}">${n}</button>`).join("")}</div>
        <div class="count"><b id="cnt">0</b><span>Tiere im Jahr</span></div>
        <div class="mini"><div><b id="cw">${num(yearOf() / 52)}</b><span>Tiere pro Woche</span></div><div><b id="cd">${num(yearOf() / 365)}</b><span>Tiere pro Tag</span></div>
          <div class="co"><b id="cc">${fCO2(365 * envDay("co2"))}</b><span>CO₂ weniger im Jahr</span></div><div class="wa"><b id="cwa">${fL(365 * envDay("water"))}</b><span>Wasser im Jahr</span></div></div>
        <details class="why card soft"><summary>Warum ist vegan kaum mehr als vegetarisch?</summary><p>${esc(D.WHY.count)}</p><p>${esc(D.WHY.time)}</p></details>
        <p class="muted small">Tiere: weltweiter Durchschnitt, nur Wirbeltiere (Animal Charity Evaluators), die meisten davon Fische. CO₂ und Wasser: verglichen mit einer Ernährung mit durchschnittlich viel Fleisch (Scarborough u. a. 2023).</p>
        <button class="btn" id="on1" type="button">${ob.replay ? "Zurück zu meinem Hof" : "Weiter"}</button></div>`;
      requestAnimationFrame(() => requestAnimationFrame(() => { const sr = $("#sr"); if (sr) sr.classList.add("day"); }));
      setTimeout(() => countUp($("#cnt"), yearOf(), 2200), reduce() ? 0 : 1600);
      $$("[data-rm]").forEach(b => b.onclick = () => { S.mode = b.dataset.rm; $$("[data-rm]").forEach(x => x.setAttribute("aria-selected", x === b)); countUp($("#cnt"), yearOf(), 600); $("#cw").textContent = num(yearOf() / 52); $("#cd").textContent = num(yearOf() / 365); $("#cc").textContent = fCO2(365 * envDay("co2")); $("#cwa").textContent = fL(365 * envDay("water")); });
      $("#on1").onclick = () => { if (ob.replay) { ob.replay = false; Music.stop(); save(); render(); } else onboarding("path"); };
    } else if (step === "path") {
      V.innerHTML = `<div class="intro"><p class="eyebrow">Schritt 1 von 3</p><h1>Wo stehst du gerade?</h1>
        <div class="ways">
          <button type="button" class="way" id="p-bin" data-p="bin" aria-pressed="${ob.path === "bin"}"><b>Ich lebe schon vegan oder vegetarisch</b><span>Sag uns, seit wann. Die Tiere, die du seitdem verschont hast, warten schon auf deinem Hof.</span></button>
          <button type="button" class="way" id="p-werden" data-p="werden" aria-pressed="${ob.path === "werden"}"><b>Ich möchte vegan oder vegetarisch werden</b><span>Hayven begleitet dich drei Wochen lang mit kleinen Schritten, Tipps und Rezepten. Jede pflanzliche Mahlzeit zählt.</span></button>
        </div>
        <button class="btn" id="on2" type="button">Weiter</button></div>`;
      $$("[data-p]").forEach(b => b.onclick = () => { ob.path = b.dataset.p; $$("[data-p]").forEach(x => x.setAttribute("aria-pressed", x === b)); });
      $("#on2").onclick = go("mode");
    } else if (step === "mode") {
      V.innerHTML = `<div class="intro"><p class="eyebrow">Schritt 2 von 3</p><h1>${ob.path === "bin" ? "Wie lebst du?" : "Was ist dein Ziel?"}</h1>
        <div class="ways">${[["vegan", "Vegan", "Kein Fleisch, kein Fisch, keine Eier, keine Milchprodukte."], ["veggie", "Vegetarisch", "Kein Fleisch und kein Fisch. Eier und Milch bleiben."]].map(([k, n, t]) => `<button type="button" class="way" id="way-${k}" data-way="${k}" aria-pressed="${S.mode === k}"><b>${n}</b><span>${t} Etwa ${yearOf(k)} Tiere im Jahr.</span></button>`).join("")}</div>
        ${ob.path === "bin" ? `<label class="field" for="sinceIn">Seit wann?<input type="date" id="sinceIn" max="${today()}" value="${ob.since || today()}"></label>
        <div class="chips">${[[0, "Ab heute"], [1, "Seit 1 Jahr"], [3, "Seit 3 Jahren"], [5, "Seit 5 Jahren"]].map(([y, t]) => `<button type="button" class="chip" id="y-${y}" data-y="${y}">${t}</button>`).join("")}</div>
        <p class="preview" id="pv"></p>` : ""}
        <button class="btn" id="on3" type="button">Weiter</button></div>`;
      const si = $("#sinceIn");
      const pv = () => { const el = $("#pv"); if (!el) return; const v = si.value; const d = v && v <= today() ? diff(v, today()) : 0;
        el.innerHTML = d > 0 ? `Dann hast du schon etwa <b>${num(d * rate())}</b> Tiere verschont.` : "Dein Hof startet heute mit dem ersten Tier."; };
      $$("[data-way]").forEach(b => b.onclick = () => { S.mode = b.dataset.way; $$("[data-way]").forEach(x => x.setAttribute("aria-pressed", x === b)); pv(); });
      $$("[data-y]").forEach(b => b.onclick = () => { const d = parse(today()); d.setFullYear(d.getFullYear() - +b.dataset.y); si.value = ymd(d); pv(); });
      if (si) { si.oninput = pv; pv(); }
      $("#on3").onclick = () => { if (si) { const v = si.value; ob.since = v && v <= today() ? v : today(); } onboarding("name"); };
    } else if (step === "name") {
      V.innerHTML = `<div class="intro"><p class="eyebrow">Schritt 3 von 3</p><h1>Wie soll dein Hof heißen?</h1>
        <form id="on4f" class="stepf"><label class="field" for="nameIn">Dein Vorname <span class="muted small">(freiwillig)</span><input id="nameIn" maxlength="20" autocomplete="given-name" value="${esc(S.name)}"></label><label class="field" for="farmIn">Name deines Hofs<input id="farmIn" maxlength="24" value="${esc(S.farm)}"></label>
        <p class="muted">Jeden Abend fragt dich Hayven kurz, wie dein Tag war. Mit jedem guten Tag kommt das nächste Tier näher, und die Tiere auf deinem Hof erzählen dir ihre Geschichte.</p>
        <button class="btn" type="submit">Hof eröffnen</button></form></div>`;
      $("#on4f").onsubmit = e => { e.preventDefault(); S.name = $("#nameIn").value.trim(); S.farm = $("#farmIn").value.trim() || "Mein Hof"; finish(); };
    }
  }
  function finish() {
    Music.stop();
    S.setup = true; S.path = ob.path; S.start = today(); S.tasks = []; unlocked = true;
    let made = [];
    if (S.path === "bin" && ob.since && ob.since < today()) made = applySince(ob.since);
    else if (S.path === "bin") S.since = today();
    tab = "hof";
    if (made.length > 1) { save(); return welcome(made); }
    const a = made[0] || newAnimal(); save(); render(); queue = []; arrivalSheet(a);
  }
  /* Alle bisherigen Tiere ziehen ein: Animation mit Zähler */
  function welcome(made) {
    $("#nav").hidden = true;
    const land = made.filter(a => a.art !== "fisch").slice(-LAND.length), fish = made.filter(a => a.art === "fisch").slice(-POND.length);
    $("#view").innerHTML = `<div class="intro"><div class="scene intro-scene">
      <svg viewBox="0 0 640 440" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="640" height="440" fill="#bfe6f5"/><circle cx="540" cy="76" r="40" fill="#ffc94a"/>${HILLS(false)}${BARN(S.farm)}${FENCE}${POND_SVG}
      ${fish.map((a, i) => `<g transform="translate(${POND[i][0]} ${POND[i][1]}) scale(1.5)"><g class="pop" style="animation-delay:${.3 + i * .12}s">${D.ART.fisch.svg(a.col)}</g></g>`).join("")}
      ${land.map((a, i) => ({ a, p: LAND[i], i })).sort((x, y) => x.p[1] - y.p[1]).map(({ a, p, i }) => `<g transform="translate(${p[0]} ${p[1]}) scale(1.6)"><g class="pop" style="animation-delay:${.5 + i * .22}s">${D.ART[a.art].svg(a.col)}</g></g>`).join("")}
      </svg></div>
      <p class="eyebrow">${Cap(wayWord())} seit ${fmt(S.since)}</p>
      <h1>Schau, wer schon auf dich wartet</h1>
      <div class="count"><b id="cnt">0</b><span>Tiere hast du schon verschont</span></div>
      <div class="env"><div><b>${fCO2(envSaved("co2"))}</b><span>CO₂ gespart</span></div><div><b>${fL(envSaved("water"))}</b><span>Wasser gespart</span></div></div>
      <p>${made.length} von ihnen leben ab heute auf ${esc(S.farm)}. Jedes hat einen Namen und eine Geschichte, die du lesen kannst.</p>
      <button class="btn" id="wel" type="button">Zu meinem Hof</button></div>`;
    countUp($("#cnt"), Math.floor(S.pre), 2600);
    $("#wel").onclick = () => render();
  }

  /* Neuer Tag während die App offen ist */
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) { hiddenAt = Date.now(); if (S.setup) save(); return; }
    if (S.setup && unlocked && hiddenAt && (S.pin ? Date.now() - hiddenAt > 5 * 6e4 : Date.now() - hiddenAt > AWAY)) { unlocked = false; $("#modal").innerHTML = ""; }
    if (S.setup && !$("#modal").innerHTML) render(); });
  if ("serviceWorker" in navigator && location.protocol === "https:") { try { navigator.serviceWorker.register("sw.js").catch(() => {}); } catch (e) {} }

  window.HAYVEN = { get S() { return S; }, unlock() { unlocked = true; render(); }, Music, render, closeDay, newAnimal, applySince, storyOf, chOpen, today };
  render();
})();
