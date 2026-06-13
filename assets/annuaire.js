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
      <button class="ia-models-btn" type="button">Voir les modèles ▾</button>
      <div class="ia-popover">
        <h4>${esc(ia.name)} — versions</h4>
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

  function render(data) {
    tbody.innerHTML = data.map(t => `
      <tr>
        <td data-label="Outil"><a class="tool-name" href="${t.link}" target="_blank" rel="noopener noreferrer">${esc(t.name)} <span class="ext">↗</span></a></td>
        <td data-label="Catégorie"><span class="cat-badge ${CAT_COLORS[t.cat] || ""}">${esc(t.cat)}</span></td>
        <td data-label="Entreprise mère"><span class="parent-tag ${t.parent === "—" ? "none" : ""}">${esc(t.parent)}</span></td>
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
    const n = cat === "all" ? tools.length : tools.filter(t => t.cat === cat).length;
    btn.insertAdjacentHTML("beforeend", ` <span class="filter-count">${n}</span>`);
  });

  function applyFilters() {
    let filtered = tools;
    if (activeFilter !== "all") filtered = filtered.filter(t => t.cat === activeFilter);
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

  grid.innerHTML = data.map(l => `
    <div class="lex-item" data-term="${esc(l.term.toLowerCase())}">
      <div class="lex-cat">${esc(l.cat)}</div>
      <div class="lex-term">${esc(l.term)}</div>
      <p class="lex-def">${esc(l.def)}</p>
    </div>`).join("");

  const countEl = document.getElementById("lexCount");
  if (countEl) countEl.textContent = data.length;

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

/* ════════ INIT ════════ */
async function initAnnuaire() {
  await Promise.allSettled([initModeles(), initOutils(), initActualites(), initLexique()]);
  // ré-observe pour animer le contenu injecté de façon asynchrone
  if (window.ClassAI && window.ClassAI.initReveal) window.ClassAI.initReveal();
}
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", initAnnuaire);
else initAnnuaire();
