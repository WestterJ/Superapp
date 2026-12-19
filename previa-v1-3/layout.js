/* Minha Central v1.3.0 — base comum: ícones, tema claro/escuro e menu no celular. */
(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  const root = document.documentElement;
  /* Ícone do cartão: o banco guarda um emoji; aqui ele vira o ícone desenhado da família */
  const EMOJI = { "🥗": "leaf", "💊": "pill", "📚": "book", "🛒": "cart", "🎒": "backpack", "💰": "chart", "🧰": "grid", "⭐": "sparkles" };
  const fill = () => {
    document.querySelectorAll("[data-icon]:empty").forEach(el => { el.innerHTML = CoreIcons.icon(el.dataset.icon); });
    document.querySelectorAll(".app-icon, .table-icon").forEach(el => {
      const name = EMOJI[el.textContent.trim()];
      if (name && !el.querySelector("svg")) { el.setAttribute("aria-hidden", "true"); el.innerHTML = CoreIcons.icon(name); }
    });
  };
  fill();
  new MutationObserver(fill).observe(document.body, { childList: true, subtree: true });

  const isDark = () => { const t = root.getAttribute("data-theme"); return t ? t === "dark" : matchMedia("(prefers-color-scheme: dark)").matches; };
  const paint = () => { const m = document.querySelector('meta[name="theme-color"]'); if (m) m.setAttribute("content", isDark() ? "#001f3d" : "#003a70"); };
  paint();
  $("themeToggle").addEventListener("click", () => { const n = isDark() ? "light" : "dark"; root.setAttribute("data-theme", n); try { localStorage.setItem("core.theme", n); } catch (e) {} paint(); });
  $("sideBackdrop").addEventListener("click", () => $("sidebar").classList.remove("open"));
})();
