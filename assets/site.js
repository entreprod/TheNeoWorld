/* ════════════════════════════════════════════════════════════════
   ClassAI — site.js
   UI partagée par toutes les pages : thèmes, nav mobile, curseur
   personnalisé, scroll-reveal. Aucune dépendance aux données.
   ════════════════════════════════════════════════════════════════ */

/* ════════ THÈMES ════════ */
const THEMES = [
  { id: "or",       name: "Or",       sub: "Sombre · chic", c1: "#080a0f", c2: "#c9a84c" },
  { id: "slate",    name: "Slate",    sub: "Clair · pro",   c1: "#F8FAFC", c2: "#0369A1" },
  { id: "deco",     name: "Pink",     sub: "Clair · pop",   c1: "#FAFAFA", c2: "#EC4899" },
  { id: "terminal", name: "Terminal", sub: "Sombre · tech", c1: "#060A06", c2: "#22C55E" },
];

let _animTimer;
function startThemeAnim() {
  document.body.classList.add("nw-anim");
  clearTimeout(_animTimer);
  _animTimer = setTimeout(() => document.body.classList.remove("nw-anim"), 650);
}

function applyTheme(id, persist = true) {
  const t = THEMES.find(x => x.id === id) || THEMES[0];
  if (persist) startThemeAnim();
  if (t.id === "or") document.body.removeAttribute("data-theme");
  else document.body.dataset.theme = t.id;
  if (persist) { try { localStorage.setItem("nw-theme", t.id); } catch (e) {} }
  const label = document.getElementById("themeLabel");
  if (label) label.textContent = t.name;
  document.querySelectorAll(".theme-opt").forEach(o => o.classList.toggle("active", o.dataset.id === t.id));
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
  applyTheme(initial || "or", false);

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

/* ════════ INIT UI ════════ */
function initSite() {
  initTheme();
  initNav();
  initCursor();
  initReveal();
}
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", initSite);
else initSite();
