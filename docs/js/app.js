/* Hayven – dein Lebenshof. Eine Web-App ohne Framework, wie OffLand.
   Zustand liegt in localStorage (Schlüssel hayven-v1). */
(function () {
  "use strict";
  const D = window.HAYVEN_DATA;
  const LS = "hayven-v1";
  const $ = s => document.querySelector(s);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const uid = () => Math.random().toString(36).slice(2, 9);

  /* ---------- Datum (lokal, nie UTC) ---------- */
  const pad = n => String(n).padStart(2, "0");
  const ymd = d => d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
  const parse = s => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
  const addDays = (s, n) => { const d = parse(s); d.setDate(d.getDate() + n); return ymd(d); };
  let offset = 0;                                   // Testmodus: Tage vorspulen
  const today = () => addDays(ymd(new Date()), offset);
  const fmt = s => { const d = parse(s); return pad(d.getDate()) + "." + pad(d.getMonth() + 1) + "." + d.getFullYear(); };

  /* ---------- Zustand ---------- */
  const fresh = () => ({ v: 1, setup: false, mode: "vegan", farm: "Mein Hof", start: null, days: [], prog: 0, animals: [], comfort: null, test: false, offset: 0, seenKnow: [] });
  let S = load();
  function load() { try { const t = localStorage.getItem(LS); if (t) { const s = JSON.parse(t); if (s && s.v === 1) return Object.assign(fresh(), s); } } catch (e) {} return fresh(); }
  function save() { try { localStorage.setItem(LS, JSON.stringify(S)); } catch (e) {} }
  offset = S.offset || 0;

  /* ---------- Abgeleitete Werte ---------- */
  const rate = () => D.PER_DAY[S.mode];
  const todayEntry = () => S.days.find(d => d.day === today());
  const goodDays = () => S.days.filter(d => d.res !== "nein").length;
  const saved = () => S.days.reduce((a, d) => a + (d.res === "ja" ? 1 : d.res === "fast" ? .5 : 0) * D.PER_DAY[d.mode || S.mode], 0);
  const dayNo = () => S.start ? Math.max(1, Math.round((parse(today()) - parse(S.start)) / 864e5) + 1) : 1;
  const streak = () => { let n = 0, d = todayEntry() ? today() : addDays(today(), -1);
    for (;;) { const e = S.days.find(x => x.day === d); if (!e || e.res === "nein") break; n++; d = addDays(d, -1); } return n; };
  const chOpen = a => D.CH_AT.filter(t => a.good >= t).length;
  const friendOf = a => { let f = S.animals.find(x => x.id === a.friend); if (!f) f = S.animals.find(x => x.id !== a.id); return f ? f.n : "der alte Hofhund vom Nachbarn"; };
  const storyOf = a => D.STORY[a.art][a.var % D.STORY[a.art].length].map(t => t.replaceAll("{n}", a.n).replaceAll("{o}", friendOf(a)));
  const num = x => x >= 10 ? String(Math.round(x)) : x >= 1 ? x.toFixed(1).replace(".", ",") : x.toFixed(2).replace(".", ",");

  /* ---------- Tiere zeichnen ---------- */
  const art = (a, x, y, sc, cls) => `<g transform="translate(${x} ${y}) scale(${sc})"><g class="${cls || "bob"}" style="animation-delay:${(a.id.charCodeAt(0) % 7) * .3}s">${D.ART[a.art].svg(a.col)}</g></g>`;
  const pic = (a, w) => `<svg viewBox="${D.ART[a.art].vb}" width="${w}" height="${Math.round(w * .78)}" aria-hidden="true">${D.ART[a.art].svg(a.col)}</svg>`;

  /* ---------- Einzug ---------- */
  function newAnimal() {
    const pool = Object.keys(D.ART).filter(k => D.ART[k].way === "both" || D.ART[k].way === S.mode);
    let r = Math.random() * pool.reduce((s, k) => s + D.ART[k].w, 0), k = pool[0];
    for (const p of pool) { r -= D.ART[p].w; if (r <= 0) { k = p; break; } }
    const used = new Set(S.animals.map(a => a.n));
    const free = D.NAMES[k].filter(n => !used.has(n));
    const others = S.animals.filter(a => a.art !== "fisch" || k === "fisch");
    const a = { id: uid(), art: k, n: free.length ? pick(free) : pick(D.NAMES[k]) + " " + (S.animals.length + 1), trait: pick(D.TRAITS),
      col: pick(D.ART[k].cols), var: Math.floor(Math.random() * D.STORY[k].length), born: today(), good: 0, friend: others.length ? pick(others).id : null };
    S.animals.push(a);
    return a;
  }

  /* ---------- Szene ---------- */
  const LAND = [[120, 296], [240, 318], [350, 300], [180, 368], [300, 372], [410, 352], [70, 350], [400, 404], [290, 278], [190, 282], [60, 300], [120, 400]];
  const POND = [[470, 318], [520, 326], [495, 340], [548, 310], [452, 332], [512, 304], [538, 340], [478, 300], [560, 326], [500, 316]];
  function scene() {
    const land = S.animals.filter(a => a.art !== "fisch"), fish = S.animals.filter(a => a.art === "fisch");
    const night = new Date().getHours() >= 20 || new Date().getHours() < 6;
    return `<svg viewBox="0 0 640 440" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${esc(S.farm)} mit ${S.animals.length} Tieren">
      <defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${night ? "#1d2c4f" : "#9fd8f0"}"/><stop offset="1" stop-color="${night ? "#3d5584" : "#e6f6fb"}"/></linearGradient></defs>
      <rect width="640" height="440" fill="url(#sky)"/>
      ${night ? `<circle cx="540" cy="70" r="30" fill="#f4f1e6"/><circle cx="552" cy="62" r="28" fill="#1d2c4f"/>` : `<circle cx="540" cy="76" r="40" fill="#ffc94a"/><g fill="#fff" opacity=".85"><ellipse cx="120" cy="86" rx="46" ry="16"/><ellipse cx="150" cy="74" rx="30" ry="16"/><ellipse cx="380" cy="58" rx="38" ry="12"/></g>`}
      <path d="M0 220q160-60 320-20t320-10v250H0z" fill="${night ? "#4f7a3a" : "#a8d880"}"/>
      <path d="M0 240q200-40 360 0t280-6v206H0z" fill="${night ? "#3f6a2e" : "#7cbf55"}"/>
      <g transform="translate(40 118)"><path d="M0 80V30L55 0l55 30v50z" fill="#d1553c"/><path d="M-6 32L55-4l61 36" stroke="#fff" stroke-width="5" fill="none"/><rect x="38" y="40" width="34" height="40" fill="#8f3324"/><path d="M38 40l34 40M72 40L38 80" stroke="#fff" stroke-width="3"/><rect x="20" y="-14" width="70" height="16" rx="4" fill="#fff"/><text x="55" y="-2" text-anchor="middle" font-size="11" font-weight="800" fill="#8f3324" font-family="Nunito, sans-serif">${esc(S.farm.slice(0, 14))}</text></g>
      <g stroke="#c49a6c" stroke-width="5" stroke-linecap="round" opacity=".9"><path d="M0 392h250"/><path d="M0 412h250"/><path d="M20 382v40M90 382v40M160 382v40M230 382v40"/></g>
      <ellipse cx="505" cy="322" rx="100" ry="36" fill="#5fb6d6"/><ellipse cx="495" cy="314" rx="70" ry="18" fill="#86cfe6"/>
      ${fish.slice(-POND.length).map((a, i) => art(a, POND[i][0], POND[i][1], 1.5, "swim")).join("")}
      ${land.slice(-LAND.length).sort((a, b) => 0).map((a, i) => ({ a, p: LAND[i] })).sort((x, y) => x.p[1] - y.p[1]).map(({ a, p }) => `<g data-ani="${a.id}" role="button" aria-label="${esc(a.n)}" class="tap">${art(a, p[0], p[1], 1.6)}</g>`).join("")}
      ${S.animals.length === 0 ? `<text x="320" y="300" text-anchor="middle" font-size="18" font-weight="800" fill="#fff" font-family="Nunito, sans-serif">Dein Hof wartet auf das erste Tier</text>` : ""}
    </svg>`;
  }

  /* ---------- Ansichten ---------- */
  let tab = "hof", kTab = "wissen", kFilter = "all";
  function render() {
    if (!S.setup) return onboarding();
    $("#nav").hidden = false;
    document.querySelectorAll("#nav [data-tab]").forEach(b => b.setAttribute("aria-current", b.dataset.tab === tab ? "page" : "false"));
    $("#view").innerHTML = tab === "hof" ? viewHof() : tab === "tiere" ? viewTiere() : tab === "wissen" ? viewWissen() : viewMehr();
    bind();
  }

  function viewHof() {
    const e = todayEntry(), left = Math.max(1, Math.ceil((1 - S.prog) / rate()));
    const k = dailyKnow();
    const c = S.comfort && S.comfort.day === today() ? S.animals.find(a => a.id === S.comfort.id) : null;
    return `<header class="top"><div><p class="eyebrow">${esc(S.farm)} · Tag ${dayNo()}</p><h1>${S.animals.length} ${S.animals.length === 1 ? "Tier lebt" : "Tiere leben"} auf deinem Hof</h1></div></header>
    <div class="scene" id="scene">${scene()}</div>
    <div class="stats">
      <div><b>${num(saved())}</b><span>Tiere verschont</span></div>
      <div><b>${goodDays()}</b><span>gute Tage</span></div>
      <div><b>${streak()}</b><span>in Folge</span></div>
    </div>
    ${c ? `<div class="card comfort">${pic(c, 56)}<p>${esc(pick(D.COMFORT).replaceAll("{n}", c.n))}</p></div>` : ""}
    <div class="card">
      <div class="row"><h2>Nächstes Tier</h2><span class="muted">${Math.round(S.prog * 100)} %</span></div>
      <div class="bar"><i style="width:${Math.round(S.prog * 100)}%"></i></div>
      <p class="muted">Noch etwa ${left} gute ${left === 1 ? "Tag" : "Tage"}, dann zieht ein Tier ein.</p>
      ${e ? `<p class="done">Heute eingetragen: ${e.res === "ja" ? "geschafft" : e.res === "fast" ? "fast geschafft" : "heute nicht"}.${S.test ? "" : " Bis morgen!"}</p>` : ""}
      ${!e || S.test ? `<button class="btn" id="checkin" type="button">${e ? "Nächsten Tag eintragen (Test)" : "Abendrunde: Wie war dein Tag?"}</button>` : ""}
    </div>
    ${k ? `<div class="card know"><p class="eyebrow">Wissen für heute</p><h3>${esc(k[2])}</h3><p>${esc(k[3])}</p></div>` : ""}`;
  }
  function dailyKnow() {
    const L = D.KNOW.filter(k => k[1] === "both" || k[1] === S.mode); if (!L.length) return null;
    return L[(dayNo() + S.animals.length) % L.length];
  }

  function viewTiere() {
    if (!S.animals.length) return `<header class="top"><h1>Deine Tiere</h1></header><p class="muted">Noch niemand da. Nach deiner ersten Abendrunde zieht das erste Tier ein.</p>`;
    const L = S.animals.slice().reverse();
    return `<header class="top"><h1>Deine Tiere</h1><p class="muted">${S.animals.length} Tiere · tippe eins an, um seine Geschichte zu lesen</p></header>
    <div class="grid">${L.map(a => { const o = chOpen(a); return `<button type="button" class="ani" data-ani="${a.id}" id="ani-${a.id}">${pic(a, 84)}<b>${esc(a.n)}</b><span class="muted">${esc(D.ART[a.art].n)} · ${esc(a.trait)}</span><span class="hearts" aria-label="${o} von 5 Kapiteln">${"♥".repeat(o)}${"♡".repeat(5 - o)}</span></button>`; }).join("")}</div>`;
  }

  function viewWissen() {
    const seg = `<div class="seg" role="tablist">${[["wissen", "Wissen"], ["ersatz", "Ersatz"], ["rezepte", "Rezepte"]].map(([k, n]) => `<button type="button" role="tab" id="kt-${k}" data-kt="${k}" aria-selected="${kTab === k}">${n}</button>`).join("")}</div>`;
    let body = "";
    if (kTab === "wissen") {
      body = `<div class="chips">${[["all", "Alle"], ["tiere", "Tiere"], ["naehr", "Nährstoffe"], ["alltag", "Alltag"]].map(([k, n]) => `<button type="button" class="chip" id="kf-${k}" data-kf="${k}" aria-pressed="${kFilter === k}">${n}</button>`).join("")}</div>
      <div class="list">${D.KNOW.filter(k => (k[1] === "both" || k[1] === S.mode) && (kFilter === "all" || k[0] === kFilter)).map(k => `<div class="card"><p class="eyebrow">${{ tiere: "Tiere", naehr: "Nährstoffe", alltag: "Alltag" }[k[0]]}</p><h3>${esc(k[2])}</h3><p>${esc(k[3])}</p></div>`).join("")}</div>
      <p class="muted small">Die Nährstoff-Karten orientieren sich an der Deutschen Gesellschaft für Ernährung. Bei gesundheitlichen Fragen hol dir bitte ärztlichen Rat.</p>`;
    } else if (kTab === "ersatz") {
      body = `<div class="list">${D.SWAPS.filter(s => s[3] === "both" || S.mode === "vegan").map(s => `<div class="card swap"><p class="eyebrow">Statt ${esc(s[0])}</p><h3>${esc(s[1])}</h3><p class="muted">${esc(s[2])}</p></div>`).join("")}</div>`;
    } else {
      body = `<div class="list">${D.RECIPES.filter(r => r[2] === "vegan" || S.mode === "veggie").map(r => `<details class="card recipe"><summary><span><p class="eyebrow">${r[1]} Min. · ${r[2] === "vegan" ? "vegan" : "vegetarisch"}</p><h3>${esc(r[0])}</h3></span></summary><ul>${r[3].map(i => `<li>${esc(i)}</li>`).join("")}</ul><p>${esc(r[4])}</p></details>`).join("")}</div>`;
    }
    return `<header class="top"><h1>Wissen</h1></header>${seg}${body}`;
  }

  function viewMehr() {
    const y = D.SAVED[S.mode].reduce((s, [, v]) => s + v, 0);
    return `<header class="top"><h1>Mehr</h1></header>
    <div class="card"><h3>Dein Weg</h3><div class="seg">${[["vegan", "Vegan"], ["veggie", "Vegetarisch"]].map(([k, n]) => `<button type="button" id="mode-${k}" data-mode="${k}" aria-selected="${S.mode === k}">${n}</button>`).join("")}</div>
      <p class="muted">Etwa ${y} Tiere im Jahr, ${num(y / 52)} pro Woche, ${num(y / 365)} pro Tag. Weltweiter Durchschnitt laut Animal Charity Evaluators.</p></div>
    <div class="card"><h3>Name deines Hofs</h3><form id="farmF" class="inline"><input id="farmName" maxlength="24" value="${esc(S.farm)}" aria-label="Name deines Hofs"><button class="btn small" type="submit">Speichern</button></form></div>
    <div class="card"><h3>Testmodus</h3><p class="muted">Mehrere Tage hintereinander eintragen, um Einzüge und Kapitel auszuprobieren.</p>
      <label class="toggle"><input type="checkbox" id="testT" ${S.test ? "checked" : ""}> Testmodus an</label></div>
    <div class="card"><h3>Neu anfangen</h3><p class="muted">Löscht deinen Hof mit allen Tieren auf diesem Gerät.</p><button class="btn ghost" type="button" id="reset">Hof zurücksetzen</button><div id="resetAsk" hidden><p><b>Wirklich alles löschen?</b></p><div class="row2"><button class="btn danger" type="button" id="resetYes">Ja, löschen</button><button class="btn ghost" type="button" id="resetNo">Abbrechen</button></div></div></div>
    <p class="muted small">Hayven · Zahlen: Animal Charity Evaluators (2021), Durchschnitt weltweit, nur Wirbeltiere. Schätzungen reichen je nach Methode von etwa 37 bis 200 Tieren im Jahr.</p>`;
  }

  /* ---------- Bedienung ---------- */
  function bind() {
    document.querySelectorAll("[data-ani]").forEach(b => b.onclick = () => animalSheet(b.dataset.ani));
    const ci = $("#checkin"); if (ci) ci.onclick = checkinSheet;
    document.querySelectorAll("[data-kt]").forEach(b => b.onclick = () => { kTab = b.dataset.kt; render(); });
    document.querySelectorAll("[data-kf]").forEach(b => b.onclick = () => { kFilter = b.dataset.kf; render(); });
    document.querySelectorAll("[data-mode]").forEach(b => b.onclick = () => { S.mode = b.dataset.mode; save(); render(); toast(S.mode === "vegan" ? "Weg: vegan" : "Weg: vegetarisch"); });
    const f = $("#farmF"); if (f) f.onsubmit = e => { e.preventDefault(); const v = $("#farmName").value.trim(); if (v) { S.farm = v; save(); toast("Gespeichert"); } };
    const t = $("#testT"); if (t) t.onchange = () => { S.test = t.checked; save(); };
    const r = $("#reset"); if (r) r.onclick = () => { $("#resetAsk").hidden = false; r.hidden = true; };
    const ry = $("#resetYes"); if (ry) ry.onclick = () => { S = fresh(); offset = 0; save(); tab = "hof"; render(); };
    const rn = $("#resetNo"); if (rn) rn.onclick = () => { $("#resetAsk").hidden = true; $("#reset").hidden = false; };
  }
  document.querySelectorAll("#nav [data-tab]").forEach(b => b.onclick = () => { tab = b.dataset.tab; render(); window.scrollTo(0, 0); });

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
    let res = null, hard = null;
    const H = D.HARD[S.mode];
    sheet(`<p class="eyebrow">Abendrunde · Tag ${dayNo()}</p><h2>Hast du heute ${S.mode === "vegan" ? "vegan" : "vegetarisch"} gegessen?</h2>
      <div class="opts">${[["ja", "Ja, geschafft"], ["fast", "Fast, eine Ausnahme"], ["nein", "Heute nicht"]].map(([k, n]) => `<button type="button" class="opt" id="res-${k}" data-res="${k}" aria-pressed="false">${n}</button>`).join("")}</div>
      <p class="muted" style="margin-top:14px">Was war heute schwer? (freiwillig)</p>
      <div class="chips">${H.map(([n], i) => `<button type="button" class="chip" id="hard-${i}" data-hard="${i}" aria-pressed="false">${esc(n)}</button>`).join("")}</div>
      <p class="tip" id="tip" hidden></p>
      <button class="btn" id="ciOk" type="button" disabled>Eintragen</button>
      <button class="btn ghost" type="button" data-close>Später</button>`, () => {
      document.querySelectorAll("[data-res]").forEach(b => b.onclick = () => { res = b.dataset.res; document.querySelectorAll("[data-res]").forEach(x => x.setAttribute("aria-pressed", x === b)); $("#ciOk").disabled = false; });
      document.querySelectorAll("[data-hard]").forEach(b => b.onclick = () => { hard = +b.dataset.hard; document.querySelectorAll("[data-hard]").forEach(x => x.setAttribute("aria-pressed", x === b)); const t = $("#tip"); t.hidden = false; t.textContent = H[hard][1]; });
      $("#ciOk").onclick = () => { $("#modal").innerHTML = ""; closeDay(res, hard); };
    });
  }

  /* Tag abschließen: Fortschritt, Kapitel, Einzug */
  function closeDay(res, hard) {
    const day = todayEntry() && S.test ? (offset++, S.offset = offset, today()) : today();
    if (!S.start) S.start = day;
    S.days = S.days.filter(d => d.day !== day).concat({ day, res, mode: S.mode, hard: hard == null ? null : D.HARD[S.mode][hard][0] });
    const opened = [], arrived = [];
    if (res !== "nein") {
      S.animals.forEach(a => { const before = chOpen(a); a.good++; if (chOpen(a) > before) opened.push(a); });
      S.prog += res === "ja" ? rate() : rate() / 2;
      while (S.prog >= 1) { S.prog -= 1; arrived.push(newAnimal()); }
      S.comfort = null;
    } else if (S.animals.length) S.comfort = { day: addDays(day, 1), id: pick(S.animals).id };
    save(); render();
    queue = [];
    queue.push(() => resultSheet(res, opened));
    arrived.forEach(a => queue.push(() => arrivalSheet(a)));
    next();
  }

  function resultSheet(res, opened) {
    const msg = res === "ja" ? "Wunderbar. Der Balken ist ein Stück gewachsen." : res === "fast" ? "Auch das zählt. Ein halber Schritt nach vorn." : "Kein Problem. Auf dem Hof geht niemand verloren, morgen ist ein neuer Tag.";
    sheet(`<p class="eyebrow">Tag ${dayNo()} eingetragen</p><h2>${res === "nein" ? "Danke, dass du ehrlich bist" : "Gut gemacht!"}</h2><p>${msg}</p>
      ${opened.length ? `<div class="card soft"><p class="eyebrow">Neue Kapitel</p>${opened.map(a => `<button type="button" class="newch" data-open="${a.id}">${pic(a, 44)}<span><b>${esc(a.n)}</b><br><span class="muted">${D.CH_T[chOpen(a) - 1]}: weiterlesen</span></span></button>`).join("")}</div>` : ""}
      <div class="bar"><i style="width:${Math.round(S.prog * 100)}%"></i></div><p class="muted small">Nächstes Tier: ${Math.round(S.prog * 100)} %</p>
      <button class="btn" type="button" data-close>Weiter</button>`, () => {
      document.querySelectorAll("[data-open]").forEach(b => b.onclick = () => { const id = b.dataset.open; queue.unshift(() => animalSheet(id)); close(); });
    });
  }

  function arrivalSheet(a) {
    const st = storyOf(a);
    sheet(`<div class="arrive">${pic(a, 150)}</div><p class="eyebrow">Neu auf ${esc(S.farm)}</p><h2>${esc(D.ART[a.art].n)} ist eingezogen!</h2>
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

  /* ---------- Begrüßung ---------- */
  function onboarding(step) {
    step = step || 1;
    $("#nav").hidden = true;
    const y = D.SAVED[S.mode].reduce((s, [, v]) => s + v, 0);
    if (step === 1) {
      $("#view").innerHTML = `<div class="intro"><div class="scene intro-scene">${introScene()}</div>
        <p class="eyebrow">Willkommen bei Hayven</p><h1>So viele Tiere kannst du retten</h1>
        <div class="count"><b id="cnt">0</b><span>Tiere im Jahr</span></div>
        <div class="mini"><div><b>${num(y / 52)}</b><span>pro Woche</span></div><div><b>${num(y / 365)}</b><span>pro Tag</span></div></div>
        <p class="muted small">Weltweiter Durchschnitt, wenn man sich pflanzlich ernährt (Animal Charity Evaluators). Die meisten davon sind Fische.</p>
        <button class="btn" id="on1" type="button">Weiter</button></div>`;
      const el = $("#cnt"), t0 = performance.now();
      const run = t => { const p = Math.min(1, (t - t0) / 1800); el.textContent = Math.round(y * (1 - (1 - p) ** 3)); if (p < 1) requestAnimationFrame(run); };
      requestAnimationFrame(run);
      $("#on1").onclick = () => onboarding(2);
    } else if (step === 2) {
      $("#view").innerHTML = `<div class="intro"><p class="eyebrow">Schritt 2 von 3</p><h1>Welchen Weg gehst du?</h1>
        <div class="ways">${[["vegan", "Vegan", "Kein Fleisch, kein Fisch, keine Eier, keine Milchprodukte. Etwa 106 Tiere im Jahr."], ["veggie", "Vegetarisch", "Kein Fleisch und kein Fisch. Eier und Milch bleiben. Etwa 105 Tiere im Jahr."]].map(([k, n, t]) => `<button type="button" class="way" id="way-${k}" data-way="${k}" aria-pressed="${S.mode === k}"><b>${n}</b><span>${t}</span></button>`).join("")}</div>
        <p class="muted small">Du kannst den Weg später unter „Mehr“ wechseln.</p>
        <button class="btn" id="on2" type="button">Weiter</button></div>`;
      document.querySelectorAll("[data-way]").forEach(b => b.onclick = () => { S.mode = b.dataset.way; document.querySelectorAll("[data-way]").forEach(x => x.setAttribute("aria-pressed", x === b)); });
      $("#on2").onclick = () => onboarding(3);
    } else {
      $("#view").innerHTML = `<div class="intro"><p class="eyebrow">Schritt 3 von 3</p><h1>Wie soll dein Hof heißen?</h1>
        <form id="on3f"><label class="field" for="farmIn">Name deines Hofs<input id="farmIn" maxlength="24" value="${esc(S.farm)}"></label>
        <p class="muted">Jeden Abend fragt dich Hayven kurz, wie dein Tag war. Mit jedem guten Tag kommt das nächste Tier näher, und die Tiere auf deinem Hof erzählen dir ihre Geschichte.</p>
        <button class="btn" type="submit">Hof eröffnen</button></form></div>`;
      $("#on3f").onsubmit = e => { e.preventDefault(); S.farm = $("#farmIn").value.trim() || "Mein Hof"; S.setup = true; S.start = today();
        const a = newAnimal(); save(); tab = "hof"; render(); queue = []; arrivalSheet(a); };
    }
  }
  function introScene() {
    const L = [["huhn", 210, 300, 1.1], ["schwein", 300, 318, 1.1], ["huhn", 380, 300, 1], ["ente", 140, 300, 1], ["kuh", 460, 290, 1]];
    return `<svg viewBox="0 0 640 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="640" height="400" fill="#bfe6f5"/><circle cx="540" cy="70" r="36" fill="#ffc94a"/>
      <path d="M0 220q160-50 320-14t320-10v204H0z" fill="#a8d880"/><path d="M0 250q200-40 360 0t280-6v156H0z" fill="#7cbf55"/>
      ${L.filter(([k]) => D.ART[k].way === "both" || D.ART[k].way === S.mode || k === "kuh").map(([k, x, y, s], i) => `<g transform="translate(${x} ${y}) scale(${s})"><g class="walk" style="animation-delay:${.2 + i * .3}s">${D.ART[k].svg(null)}</g></g>`).join("")}
      ${[[90, 350], [130, 362], [520, 360], [560, 348]].map(([x, y], i) => `<g transform="translate(${x} ${y})"><g class="pop" style="animation-delay:${1.6 + i * .2}s">${D.ART.fisch.svg(D.ART.fisch.cols[i])}</g></g>`).join("")}</svg>`;
  }

  /* Neuer Tag während die App offen ist */
  document.addEventListener("visibilitychange", () => { if (!document.hidden && S.setup && !$("#modal").innerHTML) render(); });
  if ("serviceWorker" in navigator && location.protocol === "https:") { try { navigator.serviceWorker.register("sw.js").catch(() => {}); } catch (e) {} }

  window.HAYVEN = { get S() { return S; }, render, closeDay, newAnimal, storyOf, chOpen, today };
  render();
})();
