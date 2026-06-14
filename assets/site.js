/* ════════════════════════════════════════════════════════════════
   ClassAI — site.js
   UI partagée par toutes les pages : thèmes, nav mobile, curseur
   personnalisé, scroll-reveal. Aucune dépendance aux données.
   ════════════════════════════════════════════════════════════════ */

/* ════════ THÈMES ════════ */
const THEMES = [
  { id: "auto",     name: "Auto",     sub: "Selon le système", c1: "#080a0f", c2: "#0EA5E9" },
  { id: "or",       name: "Or",       sub: "Sombre · chic", c1: "#080a0f", c2: "#c9a84c" },
  { id: "slate",    name: "Slate",    sub: "Clair · pro",   c1: "#F8FAFC", c2: "#0369A1" },
  { id: "deco",     name: "Pink",     sub: "Clair · pop",   c1: "#FAFAFA", c2: "#EC4899" },
  { id: "terminal", name: "Terminal", sub: "Sombre · tech", c1: "#060A06", c2: "#22C55E" },
];

const _darkMql = window.matchMedia("(prefers-color-scheme: dark)");
const resolveAuto = () => (_darkMql.matches ? "or" : "slate");

let _animTimer;
function startThemeAnim() {
  document.body.classList.add("nw-anim");
  clearTimeout(_animTimer);
  _animTimer = setTimeout(() => document.body.classList.remove("nw-anim"), 650);
}

function applyTheme(id, persist = true) {
  const storeId = id;                                    // ce qu'on retient (peut être "auto")
  const concreteId = id === "auto" ? resolveAuto() : id; // le thème réellement appliqué
  const t = THEMES.find(x => x.id === concreteId) || THEMES[1];
  if (persist) startThemeAnim();
  if (t.id === "or") document.body.removeAttribute("data-theme");
  else document.body.dataset.theme = t.id;
  // barre du navigateur (theme-color) = couleur de fond du thème actif
  const tcMeta = document.querySelector('meta[name="theme-color"]');
  if (tcMeta) tcMeta.setAttribute("content", t.c1);
  if (persist) { try { localStorage.setItem("nw-theme", storeId); } catch (e) {} }
  const label = document.getElementById("themeLabel");
  if (label) label.textContent = storeId === "auto" ? "Auto" : t.name;
  document.querySelectorAll(".theme-opt").forEach(o => o.classList.toggle("active", o.dataset.id === storeId));
  paintBg();
  // informe une éventuelle page parente (galerie d'aperçus)
  try { if (window.parent !== window) window.parent.postMessage({ nwTheme: t.id }, "*"); } catch (e) {}
}

/* Fond fiable multi-appareils : on écrit la couleur --bg résolue en inline
   sur <html> ET <body> (évite le cache de repaint de Safari iOS). */
function paintBg() {
  const bg = getComputedStyle(document.body).getPropertyValue("--bg").trim();
  if (!bg) return;
  document.documentElement.style.backgroundColor = bg;
  document.body.style.backgroundColor = bg;
  void document.body.offsetHeight;
}

function initTheme() {
  const sw = document.getElementById("themeSwitch");
  const btn = document.getElementById("themeBtn");
  const menu = document.getElementById("themeMenu");

  if (menu) {
    menu.innerHTML = THEMES.map(t => `
      <button class="theme-opt" data-id="${t.id}" role="menuitem">
        <span class="sw" style="background:${t.c1}"><span style="position:absolute;right:0;top:0;bottom:0;width:42%;background:${t.c2}"></span></span>
        <span class="nm">${t.name}<small>${t.sub}</small></span>
        <span class="chk">✓</span>
      </button>`).join("");
  }

  if (sw && btn && menu) {
    btn.addEventListener("click", e => {
      e.stopPropagation();
      const open = sw.classList.toggle("open");
      btn.setAttribute("aria-expanded", open ? "true" : "false");
    });
    document.addEventListener("click", () => { sw.classList.remove("open"); btn.setAttribute("aria-expanded", "false"); });
    menu.querySelectorAll(".theme-opt").forEach(o =>
      o.addEventListener("click", e => { e.stopPropagation(); applyTheme(o.dataset.id); sw.classList.remove("open"); })
    );
  }

  // thème initial : ?theme= > localStorage > défaut
  const params = new URLSearchParams(location.search);
  let initial = params.get("theme");
  if (!initial) { try { initial = localStorage.getItem("nw-theme"); } catch (e) {} }
  applyTheme(initial || "auto", false);

  // si le thème est en mode « Auto », suit les changements clair/sombre du système
  _darkMql.addEventListener("change", () => {
    let cur; try { cur = localStorage.getItem("nw-theme"); } catch (e) {}
    if ((cur || "auto") === "auto") applyTheme("auto", false);
  });

  if (params.get("embed") === "1") document.body.classList.add("embed");
}

/* ════════ NAV MOBILE ════════ */
function initNav() {
  const burger = document.getElementById("navBurger");
  const links = document.getElementById("navLinks");
  if (!burger || !links) return;
  burger.addEventListener("click", () => {
    const open = links.classList.toggle("open");
    burger.classList.toggle("open", open);
    burger.setAttribute("aria-expanded", open ? "true" : "false");
  });
  links.querySelectorAll("a").forEach(a => a.addEventListener("click", () => {
    links.classList.remove("open");
    burger.classList.remove("open");
    burger.setAttribute("aria-expanded", "false");
  }));
}

/* ════════ CURSEUR PERSONNALISÉ (desktop pointeur fin uniquement) ════════ */
function initCursor() {
  const finePointer = window.matchMedia("(pointer: fine)").matches && window.matchMedia("(hover: hover)").matches;
  if (!finePointer || window.innerWidth <= 860) return;

  const cursor = document.getElementById("cursor");
  const ring = document.getElementById("cursorRing");
  if (!cursor || !ring) return;
  document.body.classList.add("custom-cursor");

  let mouseX = 0, mouseY = 0, ringX = 0, ringY = 0;
  document.addEventListener("mousemove", e => {
    mouseX = e.clientX; mouseY = e.clientY;
    cursor.style.left = mouseX + "px";
    cursor.style.top = mouseY + "px";
  });
  (function loop() {
    ringX += (mouseX - ringX) * 0.12;
    ringY += (mouseY - ringY) * 0.12;
    ring.style.left = ringX + "px";
    ring.style.top = ringY + "px";
    requestAnimationFrame(loop);
  })();

  const INTERACTIVE = "a, button, input, .ia-card, .news-card, .hub-card, th, .filter-btn, .carousel-dot";
  document.addEventListener("mouseover", e => {
    if (e.target.closest(INTERACTIVE)) {
      ring.style.width = "54px"; ring.style.height = "54px"; ring.style.borderColor = "rgba(201,168,76,0.9)";
    }
  });
  document.addEventListener("mouseout", e => {
    if (e.target.closest(INTERACTIVE) && !(e.relatedTarget && e.relatedTarget.closest(INTERACTIVE))) {
      ring.style.width = "36px"; ring.style.height = "36px"; ring.style.borderColor = "rgba(201,168,76,0.5)";
    }
  });
}

/* ════════ SCROLL REVEAL ════════ */
function initReveal() {
  const reveals = document.querySelectorAll(".reveal");
  if (!reveals.length) return;
  const observer = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add("visible");
        const children = e.target.querySelectorAll(".news-card, .ia-card, .lex-item, .hub-card");
        children.forEach((child, i) => {
          child.style.opacity = "0";
          child.style.transform = "translateY(20px)";
          child.style.transition = "opacity 0.5s ease, transform 0.5s ease";
          setTimeout(() => { child.style.opacity = "1"; child.style.transform = "translateY(0)"; }, 80 + i * 50);
        });
        observer.unobserve(e.target);
      }
    });
  }, { threshold: 0.08 });
  reveals.forEach(el => observer.observe(el));
}

/* expose pour annuaire.js (ré-observe après injection async de contenu) */
window.ClassAI = window.ClassAI || {};
window.ClassAI.initReveal = initReveal;

/* ════════ RECHERCHE GLOBALE ════════ */
function escHtml(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function initSearch() {
  const btn = document.getElementById("searchBtn");

  // overlay injecté une fois, présent sur toutes les pages
  const overlay = document.createElement("div");
  overlay.className = "search-overlay";
  overlay.innerHTML = `
    <div class="search-panel" role="dialog" aria-modal="true" aria-label="Recherche">
      <div class="search-head">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/></svg>
        <input class="search-input" id="globalSearchInput" type="text" placeholder="Chercher un outil, un modèle, un terme…" autocomplete="off" spellcheck="false">
        <span class="search-esc">Échap</span>
      </div>
      <div class="search-results" id="globalSearchResults"></div>
    </div>`;
  document.body.appendChild(overlay);

  const input = overlay.querySelector("#globalSearchInput");
  const results = overlay.querySelector("#globalSearchResults");
  const panel = overlay.querySelector(".search-panel");

  let data = null, loading = false, hits = [], active = -1;
  const placeholder = `<div class="search-empty">Cherchez dans les outils, les modèles et le lexique…</div>`;

  async function ensureData() {
    if (data || loading) return;
    loading = true;
    try {
      const [outils, modeles, lexique] = await Promise.all([
        fetch("data/outils.json").then(r => r.json()),
        fetch("data/modeles.json").then(r => r.json()),
        fetch("data/lexique.json").then(r => r.json()),
      ]);
      data = { outils, modeles, lexique };
    } catch (e) { data = { outils: [], modeles: [], lexique: [] }; }
    loading = false;
    if (input.value.trim()) renderResults(input.value);
  }

  function renderResults(raw) {
    const q = raw.trim().toLowerCase();
    active = -1;
    if (!q) { results.innerHTML = placeholder; hits = []; return; }
    if (!data) { results.innerHTML = `<div class="search-empty">Chargement…</div>`; return; }

    const outils = data.outils.filter(t =>
      [t.name, t.desc, t.cat, t.parent, t.model].some(v => (v || "").toLowerCase().includes(q))
    ).slice(0, 6).map(t => ({ kind: "Outil", name: t.name, desc: t.desc, href: `outils.html?q=${encodeURIComponent(t.name)}` }));

    const modeles = data.modeles.filter(m =>
      [m.name, m.maker, m.desc, m.badge].some(v => (v || "").toLowerCase().includes(q))
    ).slice(0, 6).map(m => ({ kind: "Modèle", name: m.name, desc: m.desc, href: "modeles.html" }));

    const lexique = data.lexique.filter(l =>
      [l.term, l.def, l.cat].some(v => (v || "").toLowerCase().includes(q))
    ).slice(0, 8).map(l => ({ kind: "Lexique", name: l.term, desc: l.def, href: `lexique.html?term=${encodeURIComponent(l.term)}` }));

    const groups = [["Outils", outils], ["Modèles", modeles], ["Lexique", lexique]].filter(g => g[1].length);
    hits = groups.flatMap(g => g[1]);

    if (!hits.length) { results.innerHTML = `<div class="search-empty">Aucun résultat pour «&nbsp;${escHtml(raw)}&nbsp;».</div>`; return; }

    let i = 0;
    results.innerHTML = groups.map(([title, arr]) => `
      <div class="search-group-title">${title}</div>
      ${arr.map(h => `
        <a class="search-hit" href="${h.href}" data-i="${i++}">
          <span class="hit-name">${escHtml(h.name)}</span>
          <span class="hit-desc">${escHtml(h.desc)}</span>
          <span class="hit-kind">${h.kind}</span>
        </a>`).join("")}`).join("");
  }

  function setActive(n) {
    const nodes = results.querySelectorAll(".search-hit");
    if (!nodes.length) return;
    active = (n + nodes.length) % nodes.length;
    nodes.forEach((el, idx) => el.classList.toggle("active", idx === active));
    nodes[active].scrollIntoView({ block: "nearest" });
  }

  function open() {
    overlay.classList.add("open");
    document.body.style.overflow = "hidden";
    if (!input.value) results.innerHTML = placeholder;
    ensureData();
    setTimeout(() => input.focus(), 50);
  }
  function close() {
    overlay.classList.remove("open");
    document.body.style.overflow = "";
  }

  if (btn) btn.addEventListener("click", open);
  input.addEventListener("input", () => renderResults(input.value));
  overlay.addEventListener("click", e => { if (!panel.contains(e.target)) close(); });

  input.addEventListener("keydown", e => {
    if (e.key === "ArrowDown") { e.preventDefault(); setActive(active + 1); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setActive(active - 1); }
    else if (e.key === "Enter") {
      const nodes = results.querySelectorAll(".search-hit");
      if (active >= 0 && nodes[active]) nodes[active].click();
      else if (nodes[0]) nodes[0].click();
    }
  });

  document.addEventListener("keydown", e => {
    if (e.key === "Escape" && overlay.classList.contains("open")) { close(); return; }
    if (overlay.classList.contains("open")) return;
    const tag = (e.target.tagName || "").toLowerCase();
    const typing = tag === "input" || tag === "textarea" || e.target.isContentEditable;
    if (!typing && (e.key === "/" || ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k"))) {
      e.preventDefault();
      open();
    }
  });
}

/* ════════ PARTAGE ════════ */
function initShare() {
  const btn = document.getElementById("shareBtn");
  if (!btn) return;

  const toast = document.createElement("div");
  toast.className = "toast";
  document.body.appendChild(toast);
  let tt;
  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add("show");
    clearTimeout(tt);
    tt = setTimeout(() => toast.classList.remove("show"), 2200);
  }

  btn.addEventListener("click", async () => {
    const url = location.href;
    const title = document.title;
    if (navigator.share) {
      try { await navigator.share({ title, url }); } catch (e) {}
    } else if (navigator.clipboard) {
      try { await navigator.clipboard.writeText(url); showToast("Lien copié dans le presse-papier"); }
      catch (e) { showToast(url); }
    } else {
      showToast(url);
    }
  });
}

/* ════════ INIT UI ════════ */
function initSite() {
  initTheme();
  initNav();
  initSearch();
  initShare();
  initCursor();
  initReveal();
}
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", initSite);
else initSite();
