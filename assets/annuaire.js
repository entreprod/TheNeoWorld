/* ════════════════════════════════════════════════════════════════
   ClassAI — annuaire.js
   Charge les données (data/*.json) et rend les sections présentes
   sur la page. Chaque bloc ne s'active que si sa cible existe.
   ════════════════════════════════════════════════════════════════ */

function esc(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

async function getJSON(file) {
  const res = await fetch(file, { cache: "no-cache" });
  if (!res.ok) throw new Error(`${file} → HTTP ${res.status}`);
  return res.json();
}

/* ════════ MODÈLES (grille des grandes IA) ════════ */
async function initModeles() {
  const wrap = document.getElementById("iaCards");
  if (!wrap) return;
  let data;
  try { data = await getJSON("data/modeles.json"); }
  catch (e) { wrap.innerHTML = `<p class="page-intro">Données indisponibles (${esc(e.message)}).</p>`; return; }

  wrap.innerHTML = data.map(ia => `
    <div class="ia-card" style="--ia-color:${ia.color}">
      <div class="ia-logo ${ia.cls}">${esc(ia.logo)}</div>
      <div class="ia-name">${esc(ia.name)}</div>
      <div class="ia-maker">${esc(ia.maker)}</div>
      <p class="ia-desc">${esc(ia.desc)}</p>
      <span class="ia-badge">${esc(ia.badge)}</span>
      ${ia.stats ? `<div class="ia-stats">
        <div><b>${esc(ia.stats.elo)}</b><span>Elo</span></div>
        <div><b>${esc(ia.stats.swe)}</b><span>SWE-bench</span></div>
        <div><b>${esc(ia.stats.ctx)}</b><span>Contexte</span></div>
      </div>` : ""}
      <button class="ia-models-btn" type="button">Voir les modèles ▾</button>
      <div class="ia-popover">
        <h4>Versions de ${esc(ia.name)}</h4>
        ${ia.models.map(m => `
          <div class="ia-pop-row${m.current ? " current" : ""}">
            <span class="ia-pop-name">${esc(m.name)}</span>
            <span class="ia-pop-year">${esc(m.year)}</span>
          </div>`).join("")}
      </div>
    </div>`).join("");

  wrap.querySelectorAll(".ia-models-btn").forEach(btn => {
    btn.addEventListener("click", e => {
      e.stopPropagation();
      const card = btn.closest(".ia-card");
      const wasOpen = card.classList.contains("pop-open");
      wrap.querySelectorAll(".ia-card").forEach(c => c.classList.remove("pop-open"));
      if (!wasOpen) card.classList.add("pop-open");
    });
  });
  document.addEventListener("click", () => {
    document.querySelectorAll(".ia-card.pop-open").forEach(c => c.classList.remove("pop-open"));
  });
}

/* ════════ OUTILS (tableau interactif) ════════ */
const CAT_COLORS = {
  "Vibe Coding": "cat-vibe",
  "Chat IA": "cat-chat",
  "Coding IA": "cat-coding",
  "Média / Créa": "cat-media",
  "Automatisation": "cat-auto",
  "Déploiement": "cat-deploy",
  "No-Code": "cat-nocode",
  "RAG / Recherche": "cat-rag",
  "Infrastructure": "cat-infra",
  "Productivité": "cat-prod",
};
function pillClass(val) {
  if (!val || val === "N/A") return "pill-na";
  const v = val.toLowerCase();
  if (v === "oui") return "pill-yes";
  if (v === "non") return "pill-no";
  if (v.includes("partiel") || v.includes("local")) return "pill-partial";
  return "pill-na";
}
function pillText(val) { return (!val || val === "N/A") ? "N/A" : val; }

async function initOutils() {
  const tbody = document.getElementById("tbody");
  if (!tbody) return;
  let tools;
  try { tools = await getJSON("data/outils.json"); }
  catch (e) {
    tbody.innerHTML = `<tr><td colspan="12" style="padding:2rem">Données indisponibles (${esc(e.message)}).</td></tr>`;
    return;
  }

  const countEl = document.getElementById("count");
  const noRes = document.getElementById("no-results");
  let activeFilter = "all", searchVal = "", sortKey = null, sortDir = 1;

  // favoris (persistés dans le navigateur)
  const FAV_KEY = "classai-fav";
  let favs = new Set();
  try { favs = new Set(JSON.parse(localStorage.getItem(FAV_KEY) || "[]")); } catch (e) {}
  const saveFavs = () => { try { localStorage.setItem(FAV_KEY, JSON.stringify([...favs])); } catch (e) {} };

  // sélection express pour le comparateur
  const cmpSel = new Set();
  const CMP_MAX = 4;

  function render(data) {
    tbody.innerHTML = data.map(t => `
      <tr>
        <td data-label="Outil"><button class="fav-btn ${favs.has(t.name) ? "on" : ""}" data-fav="${esc(t.name)}" aria-label="Ajouter aux favoris" aria-pressed="${favs.has(t.name)}">★</button><a class="tool-name" href="${t.link}" target="_blank" rel="noopener noreferrer">${esc(t.name)} <span class="ext">↗</span></a><button class="cmp-btn ${cmpSel.has(t.name) ? "on" : ""}" data-cmp="${esc(t.name)}" aria-label="Ajouter au comparateur" aria-pressed="${cmpSel.has(t.name)}" title="Comparer">⇄</button></td>
        <td data-label="Catégorie"><span class="cat-badge ${CAT_COLORS[t.cat] || ""}">${esc(t.cat)}</span></td>
        <td data-label="Entreprise mère"><span class="parent-tag ${t.parent === "Indépendant" ? "none" : ""}">${esc(t.parent)}</span></td>
        <td data-label="Modèle IA"><span class="model-tag">${esc(t.model)}</span></td>
        <td data-label="Usage"><span class="level-badge">${esc(t.usage)}</span></td>
        <td data-label="Niveau"><span class="level-badge">${esc(t.level)}</span></td>
        <td data-label="Gratuit"><span class="pill ${pillClass(t.free)}">${esc(pillText(t.free))}</span></td>
        <td data-label="Prix payant"><span class="price-tag">${esc(t.price)}</span></td>
        <td data-label="Export code"><span class="pill ${pillClass(t.export)}">${esc(pillText(t.export))}</span></td>
        <td data-label="Backend"><span class="pill ${pillClass(t.backend)}">${esc(pillText(t.backend))}</span></td>
        <td data-label="Hébergement"><span class="pill ${pillClass(t.hosting)}">${esc(pillText(t.hosting))}</span></td>
        <td data-label="À quoi ça sert"><div class="desc-cell">${esc(t.desc)}</div></td>
      </tr>`).join("");
    if (countEl) countEl.textContent = data.length;
    if (noRes) noRes.style.display = data.length === 0 ? "block" : "none";
  }

  // compteur par catégorie sur chaque bouton de filtre
  document.querySelectorAll(".filter-btn").forEach(btn => {
    const cat = btn.dataset.cat;
    const n = cat === "all" ? tools.length : cat === "__fav" ? favs.size : tools.filter(t => t.cat === cat).length;
    btn.insertAdjacentHTML("beforeend", ` <span class="filter-count">${n}</span>`);
  });

  // étoile favoris (délégation : marche aussi sur les lignes re-rendues)
  tbody.addEventListener("click", e => {
    const b = e.target.closest(".fav-btn");
    if (!b) return;
    const name = b.dataset.fav;
    if (favs.has(name)) favs.delete(name); else favs.add(name);
    saveFavs();
    b.classList.toggle("on", favs.has(name));
    b.setAttribute("aria-pressed", favs.has(name));
    const favCount = document.querySelector('.filter-btn[data-cat="__fav"] .filter-count');
    if (favCount) favCount.textContent = favs.size;
    if (activeFilter === "__fav") applyFilters();
  });

  // barre flottante « comparer » alimentée depuis le tableau
  const bar = document.createElement("div");
  bar.className = "cmp-bar";
  bar.innerHTML = `<span class="cnt"></span><a class="cmp-go" href="#">Comparer →</a><button class="cmp-clear" aria-label="Vider la sélection">✕</button>`;
  document.body.appendChild(bar);
  const barCnt = bar.querySelector(".cnt");
  const barGo = bar.querySelector(".cmp-go");

  function updateBar() {
    if (!cmpSel.size) { bar.classList.remove("show"); return; }
    bar.classList.add("show");
    const s = cmpSel.size > 1 ? "s" : "";
    barCnt.innerHTML = `<b>${cmpSel.size}</b> outil${s} sélectionné${s}`;
    if (cmpSel.size >= 2) { barGo.classList.remove("disabled"); barGo.href = `comparateur.html?tools=${encodeURIComponent([...cmpSel].join(","))}`; }
    else { barGo.classList.add("disabled"); barGo.href = "#"; }
  }

  tbody.addEventListener("click", e => {
    const b = e.target.closest(".cmp-btn");
    if (!b) return;
    const name = b.dataset.cmp;
    if (cmpSel.has(name)) cmpSel.delete(name);
    else { if (cmpSel.size >= CMP_MAX) return; cmpSel.add(name); }
    b.classList.toggle("on", cmpSel.has(name));
    b.setAttribute("aria-pressed", cmpSel.has(name));
    updateBar();
  });
  bar.querySelector(".cmp-clear").addEventListener("click", () => {
    cmpSel.clear();
    tbody.querySelectorAll(".cmp-btn.on").forEach(x => { x.classList.remove("on"); x.setAttribute("aria-pressed", "false"); });
    updateBar();
  });

  function applyFilters() {
    let filtered = tools;
    if (activeFilter === "__fav") filtered = filtered.filter(t => favs.has(t.name));
    else if (activeFilter !== "all") filtered = filtered.filter(t => t.cat === activeFilter);
    if (searchVal) filtered = filtered.filter(t =>
      t.name.toLowerCase().includes(searchVal) ||
      t.desc.toLowerCase().includes(searchVal) ||
      t.cat.toLowerCase().includes(searchVal) ||
      t.parent.toLowerCase().includes(searchVal) ||
      t.model.toLowerCase().includes(searchVal)
    );
    if (sortKey) {
      filtered = [...filtered].sort((a, b) => {
        const av = (a[sortKey] || "").toLowerCase(), bv = (b[sortKey] || "").toLowerCase();
        return av < bv ? -sortDir : av > bv ? sortDir : 0;
      });
    }
    render(filtered);
  }

  document.querySelectorAll(".filter-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".filter-btn").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      activeFilter = btn.dataset.cat;
      applyFilters();
    });
  });

  document.querySelectorAll("th[data-key]").forEach(th => {
    th.addEventListener("click", () => {
      const key = th.dataset.key;
      if (sortKey === key) sortDir *= -1; else { sortKey = key; sortDir = 1; }
      document.querySelectorAll("th").forEach(t => {
        t.classList.remove("sorted");
        const icon = t.querySelector(".sort-icon");
        if (icon) icon.textContent = "↕";
      });
      th.classList.add("sorted");
      const icon = th.querySelector(".sort-icon");
      if (icon) icon.textContent = sortDir === 1 ? "↑" : "↓";
      applyFilters();
    });
  });

  const searchEl = document.getElementById("search");
  if (searchEl) searchEl.addEventListener("input", e => { searchVal = e.target.value.toLowerCase(); applyFilters(); });

  // préremplissage depuis la recherche globale (outils.html?q=…)
  const q0 = new URLSearchParams(location.search).get("q");
  if (q0) {
    searchVal = q0.toLowerCase();
    if (searchEl) searchEl.value = q0;
    applyFilters();
  } else {
    render(tools);
  }
}

/* ════════ ACTUALITÉS (carrousel) ════════ */
async function initActualites() {
  const track = document.getElementById("carouselTrack");
  if (!track) return;
  let data;
  try { data = await getJSON("data/actualites.json"); }
  catch (e) { track.innerHTML = `<p class="page-intro" style="padding:2rem">Données indisponibles (${esc(e.message)}).</p>`; return; }

  track.innerHTML = data.map(n => `
    <article class="news-card${n.featured ? " featured" : ""}">
      <div class="news-meta"><span class="news-company">${esc(n.company)}</span><span class="news-date">${esc(n.date)}</span></div>
      <h3 class="news-headline">${esc(n.headline)}</h3>
      <p class="news-body">${esc(n.body)}</p>
      <span class="news-tag"><span>${esc(n.tag)}</span></span>
    </article>`).join("");

  const dotsWrap = document.getElementById("carouselDots");
  const cards = Array.from(track.children);
  if (!cards.length) return;

  let current = 0;
  const DELAY = 5000;

  if (dotsWrap) {
    cards.forEach((_, i) => {
      const dot = document.createElement("div");
      dot.className = "carousel-dot" + (i === 0 ? " active" : "");
      dot.addEventListener("click", () => { goTo(i); resume(); });
      dotsWrap.appendChild(dot);
    });
  }
  const dots = dotsWrap ? Array.from(dotsWrap.children) : [];

  function goTo(i) {
    current = Math.max(0, Math.min(i, cards.length - 1));
    track.scrollTo({ left: cards[current].offsetLeft - track.offsetLeft, behavior: "smooth" });
    updateDots();
  }
  function updateDots() { dots.forEach((d, i) => d.classList.toggle("active", i === current)); }

  const next = document.getElementById("carNext");
  const prev = document.getElementById("carPrev");
  if (next) next.addEventListener("click", () => { goTo(current + 1); resume(); });
  if (prev) prev.addEventListener("click", () => { goTo(current - 1); resume(); });

  let raf;
  track.addEventListener("scroll", () => {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => {
      const x = track.scrollLeft + track.offsetLeft;
      let best = 0, bestDist = Infinity;
      cards.forEach((c, i) => {
        const d = Math.abs(c.offsetLeft - x);
        if (d < bestDist) { bestDist = d; best = i; }
      });
      current = best;
      updateDots();
    });
  }, { passive: true });

  let timer = null;
  function tick() { goTo(current + 1 >= cards.length ? 0 : current + 1); }
  function resume() { clearInterval(timer); timer = setInterval(tick, DELAY); }
  function pause() { clearInterval(timer); }

  track.addEventListener("mouseenter", pause);
  track.addEventListener("mouseleave", resume);
  track.addEventListener("touchstart", pause, { passive: true });
  track.addEventListener("touchend", resume, { passive: true });
  document.addEventListener("visibilitychange", () => document.hidden ? pause() : resume());

  resume();
}

/* ════════ LEXIQUE ════════ */
async function initLexique() {
  const grid = document.getElementById("lexGrid");
  if (!grid) return;
  let data;
  try { data = await getJSON("data/lexique.json"); }
  catch (e) { grid.innerHTML = `<p class="page-intro" style="padding:2rem">Données indisponibles (${esc(e.message)}).</p>`; return; }

  const controls = document.getElementById("lexControls");
  const countEl = document.getElementById("lexCount");
  const noRes = document.getElementById("lex-no-results");
  const CATS = [...new Set(data.flatMap(l => l.cats || [l.cat]))].sort((a, b) => a.localeCompare(b, "fr"));
  let activeCat = "all", sortDir = 1;

  if (controls) {
    controls.innerHTML =
      `<button class="filter-btn active" data-cat="all">Tous <span class="filter-count">${data.length}</span></button>` +
      CATS.map(c => `<button class="filter-btn" data-cat="${esc(c)}">${esc(c)} <span class="filter-count">${data.filter(l => (l.cats || [l.cat]).includes(c)).length}</span></button>`).join("") +
      `<button class="lex-sort" id="lexSort" type="button" title="Inverser le tri">A → Z</button>`;
  }

  function render() {
    let list = data.filter(l => activeCat === "all" || (l.cats || [l.cat]).includes(activeCat));
    list = list.slice().sort((a, b) => sortDir * a.term.localeCompare(b.term, "fr", { sensitivity: "base" }));
    grid.innerHTML = list.map(l => `
      <div class="lex-item" data-term="${esc(l.term.toLowerCase())}">
        <div class="lex-cats">${(l.cats || [l.cat]).map(c => `<span class="lex-badge">${esc(c)}</span>`).join("")}</div>
        <div class="lex-term">${esc(l.term)}</div>
        <p class="lex-def">${esc(l.def)}</p>
      </div>`).join("");
    if (countEl) countEl.textContent = list.length;
    if (noRes) noRes.style.display = list.length ? "none" : "block";
  }

  render();

  if (controls) {
    controls.addEventListener("click", e => {
      const f = e.target.closest(".filter-btn");
      if (f) {
        controls.querySelectorAll(".filter-btn").forEach(x => x.classList.remove("active"));
        f.classList.add("active");
        activeCat = f.dataset.cat;
        render();
        return;
      }
      const s = e.target.closest(".lex-sort");
      if (s) { sortDir = -sortDir; s.textContent = sortDir === 1 ? "A → Z" : "Z → A"; render(); }
    });
  }

  // ancrage depuis la recherche globale (lexique.html?term=…)
  const term = new URLSearchParams(location.search).get("term");
  if (term) {
    const target = grid.querySelector(`.lex-item[data-term="${CSS.escape(term.toLowerCase())}"]`);
    if (target) {
      setTimeout(() => {
        target.scrollIntoView({ behavior: "smooth", block: "center" });
        target.classList.add("flash");
        setTimeout(() => target.classList.remove("flash"), 1800);
      }, 120);
    }
  }
}

/* ════════ COMPARATEUR ════════ */
async function initComparateur() {
  const addSel = document.getElementById("cmpAdd");
  if (!addSel) return;
  const chips = document.getElementById("cmpChips");
  const wrap = document.getElementById("cmpWrap");
  const table = document.getElementById("cmpTable");
  const empty = document.getElementById("cmpEmpty");

  let tools;
  try { tools = await getJSON("data/outils.json"); }
  catch (e) { if (empty) empty.textContent = `Données indisponibles (${esc(e.message)}).`; return; }

  const byName = Object.fromEntries(tools.map(t => [t.name, t]));
  const sorted = [...tools].sort((a, b) => a.name.localeCompare(b.name, "fr"));
  const MAX = 4;
  let selected = [];

  const CRIT = [
    ["Catégorie", "cat"], ["Entreprise mère", "parent"], ["Modèle IA", "model"], ["Usage", "usage"],
    ["Niveau", "level"], ["Gratuit", "free"], ["Prix payant", "price"], ["Export code", "export"],
    ["Backend", "backend"], ["Hébergement", "hosting"], ["À quoi ça sert", "desc"],
  ];
  const PILL = new Set(["free", "export", "backend", "hosting"]);

  function cell(t, key) {
    const v = t[key];
    if (key === "cat") return `<span class="cat-badge ${CAT_COLORS[v] || ""}">${esc(v)}</span>`;
    if (key === "desc") return `<div class="desc-cell">${esc(v)}</div>`;
    if (PILL.has(key)) return `<span class="pill ${pillClass(v)}">${esc(pillText(v))}</span>`;
    if (key === "price" || key === "model") return `<span class="model-tag">${esc(v)}</span>`;
    return esc(v);
  }

  function sync() {
    const u = new URL(location);
    if (selected.length) u.searchParams.set("tools", selected.join(",")); else u.searchParams.delete("tools");
    history.replaceState(null, "", u);
  }

  function rebuild() {
    addSel.innerHTML = `<option value="">+ Ajouter un outil…</option>` +
      sorted.filter(t => !selected.includes(t.name))
            .map(t => `<option value="${esc(t.name)}">${esc(t.name)} · ${esc(t.cat)}</option>`).join("");
    addSel.disabled = selected.length >= MAX;

    chips.innerHTML = selected.map(n =>
      `<span class="cmp-chip">${esc(n)}<button data-rm="${esc(n)}" aria-label="Retirer ${esc(n)}">×</button></span>`).join("");

    if (selected.length < 2) {
      wrap.style.display = "none";
      empty.style.display = "block";
      empty.textContent = selected.length === 0
        ? "Ajoutez au moins deux outils pour lancer la comparaison."
        : "Ajoutez un deuxième outil pour comparer.";
      return;
    }
    empty.style.display = "none";
    wrap.style.display = "";
    const cols = selected.map(n => byName[n]);
    table.innerHTML = `
      <thead><tr>
        <th class="cmp-crit">Critère</th>
        ${cols.map(t => `<th class="cmp-toolhead"><a href="${t.link}" target="_blank" rel="noopener noreferrer">${esc(t.name)} ↗</a></th>`).join("")}
      </tr></thead>
      <tbody>
        ${CRIT.map(([label, key]) => `
          <tr>
            <td class="cmp-crit">${label}</td>
            ${cols.map(t => `<td>${cell(t, key)}</td>`).join("")}
          </tr>`).join("")}
      </tbody>`;
  }

  addSel.addEventListener("change", () => {
    const n = addSel.value;
    if (n && !selected.includes(n) && selected.length < MAX) selected.push(n);
    addSel.value = "";
    rebuild(); sync();
  });
  chips.addEventListener("click", e => {
    const b = e.target.closest("[data-rm]");
    if (!b) return;
    selected = selected.filter(n => n !== b.dataset.rm);
    rebuild(); sync();
  });

  const pre = new URLSearchParams(location.search).get("tools");
  if (pre) selected = pre.split(",").map(s => s.trim()).filter(n => byName[n]).slice(0, MAX);

  rebuild();
}

/* ════════ INIT ════════ */
/* ════════ ASSISTANT (quel outil IA pour toi ?) ════════ */
async function initAssistant() {
  const mount = document.getElementById("quizMount");
  if (!mount) return;
  const results = document.getElementById("recoResults");
  let tools;
  try { tools = await getJSON("data/outils.json"); }
  catch (e) { mount.innerHTML = '<p class="no-results" style="display:block">Données indisponibles.</p>'; return; }

  const QUESTIONS = [
    { key: "goal", label: "1 · Que veux-tu faire ?", opts: [
      { v: "app",    label: "Créer une app ou un site", cats: ["Vibe Coding", "No-Code", "Déploiement"] },
      { v: "code",   label: "Coder plus vite",          cats: ["Coding IA", "Infrastructure"] },
      { v: "chat",   label: "Discuter avec une IA",     cats: ["Chat IA"] },
      { v: "media",  label: "Images, vidéo, audio",     cats: ["Média / Créa"] },
      { v: "search", label: "Chercher & résumer",       cats: ["RAG / Recherche"] },
      { v: "auto",   label: "Automatiser & m'organiser", cats: ["Automatisation", "Productivité"] },
    ] },
    { key: "level", label: "2 · Ton niveau en code ?", opts: [
      { v: "nocode", label: "Débutant (sans code)",      match: "No-code" },
      { v: "low",    label: "À l'aise (un peu de code)", match: "Low-code" },
      { v: "dev",    label: "Développeur",               match: "Dev" },
      { v: "any",    label: "Peu importe",               match: null },
    ] },
    { key: "budget", label: "3 · Budget ?", opts: [
      { v: "free", label: "Gratuit / freemium", free: true },
      { v: "any",  label: "Peu importe",        free: false },
    ] },
    { key: "licence", label: "4 · Préférence de licence ?", opts: [
      { v: "oss", label: "Open source / auto-hébergeable" },
      { v: "any", label: "Peu importe" },
    ] },
    { key: "code", label: "5 · Récupérer le code produit ?", opts: [
      { v: "oui", label: "Oui, pouvoir exporter le code" },
      { v: "any", label: "Peu importe" },
    ] },
    { key: "team", label: "6 · Usage ?", opts: [
      { v: "solo", label: "Perso / solo" },
      { v: "pro",  label: "Pro / en équipe" },
      { v: "any",  label: "Peu importe" },
    ] },
  ];

  const answers = {};
  const isFree = t => (t.free || "").startsWith("Oui") || t.free === "Partiel";

  function recommend() {
    const g  = QUESTIONS[0].opts.find(o => o.v === answers.goal);
    const lv = QUESTIONS[1].opts.find(o => o.v === answers.level);
    const bg = QUESTIONS[2].opts.find(o => o.v === answers.budget);
    return tools.map(t => {
      let s = 0;
      if (g && g.cats.includes(t.cat)) s += 4;
      if (lv && lv.match && (t.level || "").includes(lv.match)) s += 2;
      if (bg && bg.free) s += isFree(t) ? 2 : -4;
      if (answers.licence === "oss") s += t.eco === "Open source" ? 3 : 0;
      if (answers.code === "oui") s += t.export === "Oui" ? 2 : t.export === "Partiel" ? 1 : 0;
      if (answers.team === "pro") s += (t.backend === "Oui" || t.hosting === "Oui") ? 2 : 0;
      if (answers.team === "solo") s += isFree(t) ? 1 : 0;
      return { t, s };
    }).filter(x => x.s > 0)
      .sort((a, b) => b.s - a.s || a.t.name.localeCompare(b.t.name))
      .slice(0, 6);
  }

  function renderResults(list) {
    if (!list.length) {
      results.innerHTML = '<p class="no-results" style="display:block">Aucun outil ne colle vraiment. Élargis le budget ou le niveau, puis relance.</p>';
      return;
    }
    const cards = list.map(({ t }) => {
      const tag = t.free === "Non" ? esc(t.price || "Payant") : ((t.free || "").startsWith("Oui") ? "Gratuit" : "Freemium");
      return `<a class="reco-card" href="${t.link}" target="_blank" rel="noopener noreferrer">
        <div class="reco-card-top"><span class="reco-name">${esc(t.name)} <span class="ext">↗</span></span><span class="reco-badge">${esc(t.cat)}</span></div>
        <p class="reco-desc">${esc(t.desc)}</p>
        <div class="reco-meta"><span>${esc(t.usage)}</span><span>${esc(t.level)}</span><span class="reco-price">${tag}</span></div>
      </a>`;
    }).join("");
    results.innerHTML = `<h3 class="reco-title">${list.length} outil${list.length > 1 ? "s" : ""} pour toi</h3>
      <div class="reco-grid">${cards}</div>
      <p class="reco-foot">Astuce : compare-les côte à côte dans le <a href="comparateur.html">comparateur</a>.</p>`;
  }

  mount.innerHTML = QUESTIONS.map(q => `
    <div class="quiz-step">
      <h3 class="quiz-q">${q.label}</h3>
      <div class="quiz-opts" data-key="${q.key}">${q.opts.map(o => `<button class="quiz-opt" type="button" data-v="${o.v}">${esc(o.label)}</button>`).join("")}</div>
    </div>`).join("") + `
    <div class="quiz-actions">
      <button class="quiz-go" type="button" id="quizGo" disabled>Voir mes recommandations →</button>
      <button class="quiz-reset" type="button" id="quizReset" hidden>Recommencer</button>
    </div>`;

  const go = mount.querySelector("#quizGo");
  const reset = mount.querySelector("#quizReset");

  mount.querySelectorAll(".quiz-opts").forEach(grp => {
    grp.addEventListener("click", e => {
      const b = e.target.closest(".quiz-opt");
      if (!b) return;
      grp.querySelectorAll(".quiz-opt").forEach(x => x.classList.remove("on"));
      b.classList.add("on");
      answers[grp.dataset.key] = b.dataset.v;
      go.disabled = Object.keys(answers).length < QUESTIONS.length;
    });
  });

  go.addEventListener("click", () => {
    renderResults(recommend());
    reset.hidden = false;
    results.scrollIntoView({ behavior: "smooth", block: "start" });
  });

  reset.addEventListener("click", () => {
    Object.keys(answers).forEach(k => delete answers[k]);
    mount.querySelectorAll(".quiz-opt.on").forEach(x => x.classList.remove("on"));
    go.disabled = true;
    reset.hidden = true;
    results.innerHTML = "";
    mount.scrollIntoView({ behavior: "smooth", block: "start" });
  });
}

/* ════════ STATISTIQUES (panorama chiffré, accueil) ════════ */
async function initStats() {
  const grid = document.getElementById("statsGrid");
  if (!grid) return;
  let tools;
  try { tools = await getJSON("data/outils.json"); } catch (e) { return; }

  const tally = fn => {
    const m = {};
    tools.forEach(t => { const k = fn(t); if (k) m[k] = (m[k] || 0) + 1; });
    return Object.entries(m).sort((a, b) => b[1] - a[1]);
  };

  const byCat = tally(t => t.cat);
  const ecoOrder = ["Freemium", "Gratuit", "Open source", "Payant"];
  const byEco = tally(t => t.eco || "Freemium").sort((a, b) => ecoOrder.indexOf(a[0]) - ecoOrder.indexOf(b[0]));
  // niveau d'accès : un outil peut compter dans plusieurs (No-code ET Dev, etc.)
  const byLevel = [
    ["Accessible sans code", "No-code"],
    ["Low-code", "Low-code"],
    ["Pour développeurs", "Dev"],
  ].map(([label, m]) => [label, tools.filter(t => (t.level || "").includes(m)).length])
    .sort((a, b) => b[1] - a[1]);

  const PAL = ["#c9a84c", "#4f8ef7", "#10b981", "#8b5cf6", "#f5a623", "#06b6d4", "#ff4d6d", "#e8c96a", "#a3e635", "#f472b6"];
  const ECO_PAL = { "Freemium": "#4f8ef7", "Gratuit": "#10b981", "Open source": "#a3e635", "Payant": "#f5a623" };

  function donut(title, rows, color) {
    const total = rows.reduce((s, r) => s + r[1], 0);
    const C = 2 * Math.PI * 52;
    let off = 0;
    const seg = rows.map((row, i) => {
      const len = row[1] / total * C;
      const col = typeof color === "function" ? color(i) : color[row[0]];
      const s = `<circle cx="70" cy="70" r="52" fill="none" stroke="${col}" stroke-width="18" stroke-linecap="butt" stroke-dasharray="${len.toFixed(2)} ${(C - len).toFixed(2)}" stroke-dashoffset="${(-off).toFixed(2)}" transform="rotate(-90 70 70)"/>`;
      off += len; return s;
    }).join("");
    const legend = rows.map((row, i) => {
      const col = typeof color === "function" ? color(i) : color[row[0]];
      const pct = Math.round(row[1] / total * 100);
      return `<li><span class="dot" style="background:${col}"></span><span class="lg-name">${esc(row[0])}</span><span class="lg-val">${row[1]} · ${pct}%</span></li>`;
    }).join("");
    return `<div class="stat-chart"><h3 class="stat-chart-title">${title}</h3>
      <div class="donut-wrap">
        <svg class="donut" viewBox="0 0 140 140" aria-hidden="true">
          <circle cx="70" cy="70" r="52" fill="none" stroke="var(--row-hover)" stroke-width="18"/>
          ${seg}
          <text x="70" y="66" text-anchor="middle" class="donut-total">${total}</text>
          <text x="70" y="84" text-anchor="middle" class="donut-cap">outils</text>
        </svg>
        <ul class="donut-legend">${legend}</ul>
      </div></div>`;
  }

  function stackbar(title, rows, color) {
    const total = rows.reduce((s, r) => s + r[1], 0);
    const seg = rows.map(row => {
      const pct = (row[1] / total * 100).toFixed(2);
      return `<span class="sb-seg" style="width:0;background:${color[row[0]]}" data-w="${pct}" title="${esc(row[0])} : ${row[1]}"></span>`;
    }).join("");
    const legend = rows.map(row => {
      const pct = Math.round(row[1] / total * 100);
      return `<li><span class="dot" style="background:${color[row[0]]}"></span><span class="lg-name">${esc(row[0])}</span><span class="lg-val">${row[1]} · ${pct}%</span></li>`;
    }).join("");
    return `<div class="stat-chart"><h3 class="stat-chart-title">${title}</h3>
      <div class="stackbar">${seg}</div>
      <ul class="donut-legend sb-legend">${legend}</ul></div>`;
  }

  const bars = (title, rows, note) => {
    const max = Math.max(...rows.map(r => r[1]));
    const b = rows.map(([k, v]) => `<div class="stat-bar-row">
        <span class="stat-bar-label">${esc(k)}</span>
        <span class="stat-bar-track"><span class="stat-bar-fill" style="width:0" data-w="${(v / max * 100).toFixed(1)}"></span></span>
        <span class="stat-bar-val">${v}</span>
      </div>`).join("");
    return `<div class="stat-chart"><h3 class="stat-chart-title">${title}</h3><div class="stat-bars">${b}</div>${note ? `<p class="stat-note">${note}</p>` : ""}</div>`;
  };

  grid.innerHTML =
    donut("Par catégorie", byCat, i => PAL[i % PAL.length]) +
    stackbar("Par modèle économique", byEco, ECO_PAL) +
    bars("Par niveau d'accès", byLevel);

  requestAnimationFrame(() => grid.querySelectorAll(".stat-bar-fill, .sb-seg").forEach(f => { f.style.width = f.dataset.w + "%"; }));
}

async function initAnnuaire() {
  await Promise.allSettled([initModeles(), initOutils(), initActualites(), initLexique(), initComparateur(), initAssistant(), initStats()]);
  // ré-observe pour animer le contenu injecté de façon asynchrone
  if (window.ClassAI && window.ClassAI.initReveal) window.ClassAI.initReveal();
}
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", initAnnuaire);
else initAnnuaire();
