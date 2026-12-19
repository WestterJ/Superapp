/* Minha Central v1.3.0 — painel "Uso da IA" (só para o administrador da Central).
   Lê a função central_ia_painel (tabela ai_eventos, gravada pela função dynamic-service). Nada é gravado daqui. */
(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  const APPS = {
    nutri: { nome: "Diário", cor: "#15803d" }, estudos: { nome: "Estudos", cor: "#0a5cad" },
    medi: { nome: "MediControl", cor: "#0f766e" }, compras: { nome: "Compras", cor: "#c2410c" },
    planner: { nome: "Planner", cor: "#6d28d9" }, central: { nome: "Central", cor: "#8a6514" }
  };
  const TIPOS = {
    refeicao_texto: "Refeição por texto", refeicao_foto: "Refeição por foto", relatorio: "Relatório do diário",
    bio: "Bioimpedância (PDF)", edital: "Análise de edital", agenda: "Calendário escolar", nota: "Nota fiscal", outro: "Outro"
  };
  const SIT = {
    ok: ["Sucesso", "ok"], erro: ["Erro", "danger"], timeout: ["Tempo esgotado", "warn"],
    cancelado: ["Cancelado", "muted"], limite: ["Limite atingido", "warn"]
  };
  const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const nf = new Intl.NumberFormat("pt-BR");
  const num = v => nf.format(Number(v || 0));
  const tok = v => { v = Number(v || 0); return v >= 1e6 ? (v / 1e6).toLocaleString("pt-BR", { maximumFractionDigits: 1 }) + " mi" : v >= 1e4 ? Math.round(v / 1000) + " mil" : num(v); };
  const seg = ms => ms == null ? "—" : (ms / 1000).toLocaleString("pt-BR", { maximumFractionDigits: ms < 10000 ? 1 : 0 }) + " s";
  const app = k => APPS[k] || { nome: k, cor: "#64748b" };
  const tipo = k => TIPOS[k] || k;
  const quando = iso => {
    const d = new Date(iso), hoje = new Date(), ontem = new Date(Date.now() - 864e5);
    const h = d.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
    if (d.toDateString() === hoje.toDateString()) return "Hoje, " + h;
    if (d.toDateString() === ontem.toDateString()) return "Ontem, " + h;
    return d.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" }) + ", " + h;
  };
  const td = (rot, html, cls = "") => `<td data-label="${rot}"${cls ? ` class="${cls}"` : ""}><span class="ia-v">${html}</span></td>`;
  const pill = k => `<span class="ia-app"><i style="background:${app(k).cor}"></i>${esc(app(k).nome)}</span>`;

  let sb = null, admin = false, dias = 30, carregado = false, carregando = false;

  async function verificarAdmin(user) {
    admin = false; carregado = false;
    $("navIa").classList.add("hidden");
    if (!user || !(sb = window.centralSupabase)) return;
    const { data, error } = await sb.rpc("central_is_admin");
    admin = !error && data === true;
    $("navIa").classList.toggle("hidden", !admin);
    if (!admin && $("iaView").classList.contains("active")) document.querySelector('.nav-item[data-view="home"]')?.click();
  }

  async function carregar() {
    if (!admin || carregando) return;
    carregando = true;
    $("iaAtualizado").textContent = "Carregando…";
    $("iaRecarregar").disabled = true;
    try {
      const { data, error } = await sb.rpc("central_ia_painel", { p_days: dias });
      if (error) throw error;
      desenhar(data || {});
      carregado = true;
      $("iaAtualizado").textContent = `Últimos ${dias} dias · atualizado às ${new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}`;
    } catch (e) {
      $("iaAtualizado").textContent = "Não foi possível carregar: " + (e.message || e);
    } finally { carregando = false; $("iaRecarregar").disabled = false; }
  }

  function desenhar(d) {
    const resumo = d.resumo || [], lim = d.limites || { geral: 60, edital: 10 };
    $("iaLimGeral").textContent = lim.geral; $("iaLimEdital").textContent = lim.edital;

    // Números do período
    const tot = resumo.reduce((a, r) => ({ c: a.c + r.chamadas, f: a.f + r.falhas, b: a.b + r.bloqueios, t: a.t + Number(r.tokens) }), { c: 0, f: 0, b: 0, t: 0 });
    const ok = tot.c - tot.f - tot.b;
    const msMedio = ok ? resumo.reduce((a, r) => a + (r.ms_medio || 0) * (r.chamadas - r.falhas - r.bloqueios), 0) / ok : null;
    const taxa = tot.c ? Math.round((tot.f / tot.c) * 100) : 0;
    $("iaStats").innerHTML = [
      ["Chamadas", num(tot.c), `${num(ok)} com sucesso`],
      ["Falhas", taxa + "%", `${num(tot.f)} de ${num(tot.c)}` + (tot.b ? ` · ${num(tot.b)} barradas pelo limite` : ""), taxa >= 15 ? "warn" : ""],
      ["Tokens", tok(tot.t), "entrada + saída, só sucessos"],
      ["Tempo médio", seg(msMedio), "das chamadas com sucesso"]
    ].map(([l, v, s, cls]) => `<div class="ia-stat ${cls || ""}"><div class="c-stat__label">${l}</div><div class="c-stat__value">${v}</div><div class="ia-stat__sub">${esc(s)}</div></div>`).join("");

    // Limite das últimas 24 h por conta
    const users = (d.por_usuario || []).filter(u => u.hoje > 0 || u.chamadas > 0);
    $("iaLimites").innerHTML = users.length ? users.map(u => {
      const p = Math.min(100, Math.round((u.hoje / lim.geral) * 100));
      const cls = p >= 90 ? "danger" : p >= 70 ? "warn" : "";
      return `<div class="ia-lim"><div class="ia-lim__top"><b>${esc(u.email)}</b><span>${u.hoje} de ${lim.geral}${u.editais_hoje ? ` · ${u.editais_hoje} de ${lim.edital} editais` : ""}</span></div>
        <div class="ia-bar ${cls}"><i style="width:${p}%"></i></div>
        <div class="ia-lim__sub">${(u.apps || "").split(",").filter(Boolean).map(pill).join("")} <span>${num(u.chamadas)} chamadas no período · ${tok(u.tokens)} tokens</span></div></div>`;
    }).join("") : `<p class="ia-vazio">Nenhum uso no período.</p>`;

    // Gráfico por dia (barras empilhadas por app; falhas em listras)
    const porDia = d.por_dia || [];
    const mapa = {}; const appsVistos = new Set();
    porDia.forEach(r => { (mapa[r.dia] ||= []).push(r); appsVistos.add(r.app); });
    const diasLista = []; const fim = new Date(); fim.setHours(12, 0, 0, 0);
    for (let i = (d.dias || dias) - 1; i >= 0; i--) { const x = new Date(fim - i * 864e5); diasLista.push(x.toLocaleDateString("sv-SE")); }
    const totDia = k => (mapa[k] || []).reduce((a, r) => a + r.ok + r.falhas, 0);
    const max = Math.max(1, ...diasLista.map(totDia));
    $("iaChart").innerHTML = `<div class="ia-chart__grid" style="--n:${diasLista.length}">` + diasLista.map((k, i) => {
      const rs = (mapa[k] || []).sort((a, b) => a.app.localeCompare(b.app));
      const t = totDia(k);
      const blocos = rs.map(r => (r.ok ? `<i style="height:${(r.ok / max) * 100}%;background:${app(r.app).cor}"></i>` : "") + (r.falhas ? `<i class="falha" style="height:${(r.falhas / max) * 100}%;--c:${app(r.app).cor}"></i>` : "")).join("");
      const dt = new Date(k + "T12:00:00");
      const rot = (i === 0 || i === diasLista.length - 1 || (diasLista.length <= 14 || i < diasLista.length - 3) && ( dt.getDate() === 1 || (diasLista.length <= 14) || (diasLista.length <= 31 && i % 7 === 0) || (diasLista.length > 31 && i % 15 === 0))) ? dt.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" }) : "";
      const dica = `${dt.toLocaleDateString("pt-BR")}: ${t} chamada${t === 1 ? "" : "s"}` + rs.map(r => ` · ${app(r.app).nome} ${r.ok}${r.falhas ? ` (+${r.falhas} falha${r.falhas > 1 ? "s" : ""})` : ""}`).join("");
      return `<div class="ia-col" title="${esc(dica)}"><div class="ia-col__bar">${blocos}</div><span>${rot}</span></div>`;
    }).join("") + `</div><div class="ia-chart__max">${max}</div>`;
    $("iaLegenda").innerHTML = [...appsVistos].map(pill).join("") + (porDia.some(r => r.falhas) ? `<span class="ia-app"><i class="falha"></i>Falhas</span>` : "");

    // Tabelas
    $("iaApps").innerHTML = resumo.length ? resumo.map(r => `<tr>${td("App", `${pill(r.app)}`)}${td("Chamadas", `${num(r.chamadas)}`)}
      ${td("Falhas", `${num(r.falhas)}${r.chamadas ? ` <small>(${Math.round(r.falhas / r.chamadas * 100)}%)</small>` : ""}${r.bloqueios ? `<br><small>${r.bloqueios} no limite</small>` : ""}`)}
      ${td("Tokens", `${tok(r.tokens)}`)}${td("Tempo médio", `${seg(r.ms_medio)}`)}</tr>`).join("") : `<tr><td colspan="5" class="ia-vazio">Sem chamadas no período.</td></tr>`;
    const tipos = d.por_tipo || [];
    $("iaTipos").innerHTML = tipos.length ? tipos.map(r => `<tr>${td("Uso", `${pill(r.app)} ${esc(tipo(r.tipo))}`)}${td("Chamadas", `${num(r.chamadas)}`)}
      ${td("Falhas", `${num(r.falhas)}`)}${td("Tokens", `${tok(r.tokens)}`)}</tr>`).join("") : `<tr><td colspan="4" class="ia-vazio">Sem chamadas no período.</td></tr>`;
    const rec = d.recentes || [];
    $("iaRecentes").innerHTML = rec.length ? rec.map(r => {
      const [rot, cls] = SIT[r.status] || [r.status, "muted"];
      return `<tr>${td("Quando", `${quando(r.quando)}`)}${td("App", `${pill(r.app)}`)}${td("Uso", `${esc(tipo(r.tipo))}`)}
        ${td("Conta", `${esc(r.email)}`, "ia-email")}
        ${td("Situação", `<span class="ia-sit ${cls}"${r.erro ? ` title="${esc(r.erro)}"` : ""}>${rot}</span>${r.usou_reserva ? ` <span class="ia-sit muted" title="${esc(r.modelo || "")}">Reserva</span>` : ""}${r.erro && r.status === "erro" ? `<div class="ia-erro">${esc(r.erro)}</div>` : ""}`)}
        ${td("Tokens", `${r.tokens == null ? "—" : num(r.tokens)}`)}${td("Tempo", `${seg(r.ms)}`)}</tr>`;
    }).join("") : `<tr><td colspan="7" class="ia-vazio">Nenhuma chamada registrada.</td></tr>`;
  }

  document.addEventListener("central:user", e => { verificarAdmin(e.detail).catch(() => {}); });
  document.addEventListener("central:view", e => { if (e.detail === "ia" && !carregado) carregar(); });
  document.addEventListener("click", e => {
    const b = e.target.closest(".ia-seg [data-dias]");
    if (b) {
      dias = Number(b.dataset.dias);
      document.querySelectorAll(".ia-seg [data-dias]").forEach(x => x.setAttribute("aria-pressed", String(x === b)));
      carregar();
    }
    if (e.target.closest("#iaRecarregar")) carregar();
  });
})();
