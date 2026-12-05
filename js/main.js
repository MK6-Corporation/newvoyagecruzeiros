/* =========================================================================
   NEW VOYAGES CRUZEIROS: SCRIPT PRINCIPAL
   ========================================================================= */

/* ======== CONFIGURAÇÕES: AJUSTE AQUI ======== */
const NV_CONFIG = {
  // WhatsApp que recebe os leads (o mesmo do site atual)
  whatsapp: "5542988733944",

  // URL do Web App da planilha de leads (veja LEIA-ME.md, "Leads na planilha").
  // Também aceita n8n, Make, Zapier, RD Station...
  // Os dados vão como formulário (x-www-form-urlencoded). Vazio = não envia.
  webhookUrl: "https://script.google.com/macros/s/AKfycbxbRe2IKe8WJomM9-dwPrtdwfjddmc_0K4uRk0yNC5KRrzA_LK6zB9SVBnFS1SLv92w/exec",

  // Conversão do Google Ads, no formato "AW-18560313982/ROTULO". Vazio = só GA4.
  googleAdsConversao: "",

  redirecionarWhatsapp: true,
  atrasoRedirecionamentoMs: 2200,

  instagram: {
    usuario: "newvoyagescruzeiros",
    // FEED AUTOMÁTICO (recomendado): crie um feed grátis em behold.so conectando
    // o Instagram da New Voyages e cole aqui a URL JSON (https://feeds.behold.so/XXXX).
    // Os posts novos aparecem sozinhos, sem precisar mexer no site.
    beholdFeedUrl: "",
    // ALTERNATIVA: links de posts específicos (embed oficial do Instagram).
    // Ex.: ["https://www.instagram.com/p/ABC123/", "https://www.instagram.com/reel/XYZ/"]
    posts: [],
    quantidade: 6
  }
};

/* Créditos das fotos (licenças Creative Commons exigem atribuição) */
const NV_CREDITOS = {
  "hero.webp": { autor: "Unsplash", licenca: "Licença Unsplash", fonte: "" },
  "navio-msc-divina.webp": { autor: "Site atual New Voyages", licenca: "", fonte: "" }
  /* demais créditos preenchidos abaixo (NV_CREDITOS_COMMONS) */
};

(function () {
  "use strict";

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const esc = (t) => String(t ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const brl = (v, dec) => v.toLocaleString("pt-BR", { minimumFractionDigits: dec, maximumFractionDigits: dec });
  const reduzirMovimento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const desktop = () => window.matchMedia("(min-width: 961px)").matches;

  const PACOTES = window.NV_PACOTES || [];
  const DESTINOS = window.NV_DESTINOS || [];
  const CREDITOS = Object.assign({}, NV_CREDITOS, window.NV_CREDITOS_COMMONS || {});
  const arquivo = (src) => (src || "").split("/").pop();

  $("#ano").textContent = new Date().getFullYear();

  /* =======================================================================
     RENDERIZAÇÃO: OFERTAS, DESTINOS, CRÉDITOS
     ======================================================================= */
  $("#ofertas-lista").innerHTML = PACOTES.map((p, i) => {
    const cred = CREDITOS[arquivo(p.imagem)];
    const dec = p.valor % 1 ? 2 : 0;
    return `
    <article class="oferta" id="oferta-${esc(p.id)}">
      <div class="container oferta__inner">
        <div class="oferta__midia" data-reveal="clip">
          <img src="${esc(p.imagem)}" alt="Navio ${esc(p.navio)}" loading="lazy" data-parallax="0.06">
          <video muted loop playsinline preload="none" data-src="${esc(p.video)}"></video>
          <span class="oferta__selo">${esc(p.selo)}</span>
          <span class="oferta__data"><small>Embarque</small><strong>${esc(p.data)}</strong></span>
          <span class="oferta__num">${String(i + 1).padStart(2, "0")}</span>
          ${cred && cred.autor ? `<span class="oferta__credito">Foto: ${esc(cred.autor)}</span>` : ""}
        </div>
        <div class="oferta__corpo">
          <span class="oferta__companhia" data-reveal="up">${esc(p.companhia)}</span>
          <h3 class="oferta__navio" data-split>${esc(p.navio)}</h3>
          <p class="oferta__titulo" data-reveal="up" style="--d:.15s">${esc(p.titulo)}</p>
          <ol class="rota" aria-label="Roteiro">${p.roteiro.map((c, j) => `<li style="--i:${j}">${esc(c)}</li>`).join("")}</ol>
          <dl class="oferta__ficha" data-reveal="up" style="--d:.2s">
            <div><dt>Duração</dt><dd>${p.noites ? p.noites + " noites" : "A confirmar"}</dd></div>
            <div><dt>Embarque</dt><dd>${esc(p.embarque)}</dd></div>
            <div><dt>Cabine</dt><dd>${esc(p.cabine)}</dd></div>
          </dl>
          <ul class="oferta__inclui" data-reveal="up" style="--d:.3s">${p.inclui.map((c) => `<li>${esc(c)}</li>`).join("")}</ul>
          <div class="oferta__rodape" data-reveal="up" style="--d:.4s">
            <div class="oferta__preco">
              <small>A partir de</small>
              <strong><em class="oferta__moeda">R$</em><span class="oferta__valor" data-contador="${p.valor}" data-dec="${dec}">${brl(p.valor, dec)}</span></strong>
              <span class="oferta__preco-label">${esc(p.precoLabel)}</span>
            </div>
            <button type="button" class="btn btn--gold btn--lg" data-abrir-form data-pacote="${esc(p.id)}">Solicitar cotação</button>
          </div>
          ${p.observacao ? `<p class="oferta__obs" data-reveal="fade" style="--d:.5s">${esc(p.observacao)}</p>` : ""}
        </div>
      </div>
    </article>`;
  }).join("");

  $("#destinos-trilha").innerHTML = DESTINOS.map((d) => `
    <button type="button" class="destino" data-abrir-form data-destino="${esc(d.id)}">
      <img src="${esc(d.imagem)}" alt="" loading="lazy">
      <span class="destino__texto">
        <span class="destino__tag">${esc(d.tag)}</span>
        <span class="destino__nome">${esc(d.nome)}</span>
        <span class="destino__desc">${esc(d.texto)}</span>
        <span class="destino__cta">Quero explorar</span>
      </span>
    </button>`).join("");
  $(".destinos__sticky").insertAdjacentHTML("beforeend", '<div class="destinos__progresso"><span id="destinos-prog"></span></div>');

  $("#creditos").innerHTML = Object.entries(CREDITOS).filter(([, c]) => c.autor).map(([f, c]) =>
    `<span>${esc(f.replace(".webp", ""))}: ${c.fonte ? `<a href="${esc(c.fonte)}" target="_blank" rel="noopener">${esc(c.autor)}</a>` : esc(c.autor)}${c.licenca ? `, ${esc(c.licenca)}` : ""}</span>`
  ).join("");

  /* =======================================================================
     TEXTO EM CASCATA (data-split)
     ======================================================================= */
  function dividir(el) {
    let i = 0;
    (function percorrer(no) {
      Array.from(no.childNodes).forEach((filho) => {
        if (filho.nodeType === 3) {
          const frag = document.createDocumentFragment();
          filho.textContent.split(/(\s+)/).forEach((parte) => {
            if (!parte) return;
            if (/^\s+$/.test(parte)) { frag.appendChild(document.createTextNode(" ")); return; }
            const w = document.createElement("span"); w.className = "p";
            const s = document.createElement("span"); s.textContent = parte; s.style.setProperty("--i", i++);
            w.appendChild(s); frag.appendChild(w);
          });
          filho.replaceWith(frag);
        } else if (filho.nodeType === 1) percorrer(filho);
      });
    })(el);
    el.setAttribute("aria-label", el.textContent.replace(/\s+/g, " ").trim());
  }
  $$("[data-split]").forEach(dividir);

  /* =======================================================================
     PRELOADER + ANIMAÇÕES DE ENTRADA
     ======================================================================= */
  const preloader = $("#preloader");
  let iniciou = false;
  function iniciar() {
    if (iniciou) return; iniciou = true;
    preloader.classList.add("saindo");
    document.body.classList.remove("carregando");
    setTimeout(() => preloader.remove(), 1600);
    observarEntradas();
  }
  const jaVisitou = sessionStorage.getItem("nv_visitou");
  sessionStorage.setItem("nv_visitou", "1");
  // Tempo mínimo da abertura na tela (ms): 1ª visita / visitas seguintes na mesma sessão
  const tempoMin = reduzirMovimento ? 0 : jaVisitou ? 2400 : 4200;
  const t0 = performance.now();
  window.addEventListener("load", () => setTimeout(iniciar, Math.max(0, tempoMin - (performance.now() - t0))));
  setTimeout(iniciar, 7000); // segurança

  function observarEntradas() {
    const alvos = $$("[data-reveal], [data-split], .oferta");
    if (!("IntersectionObserver" in window)) { alvos.forEach((a) => a.classList.add("is-in")); return; }
    const io = new IntersectionObserver((entradas) => {
      entradas.forEach((e) => {
        if (!e.isIntersecting) return;
        e.target.classList.add("is-in");
        $$("[data-contador]", e.target).forEach(contar);
        io.unobserve(e.target);
      });
    }, { threshold: 0.18, rootMargin: "0px 0px -6% 0px" });
    alvos.forEach((a) => io.observe(a));
  }

  function contar(el) {
    if (el.dataset.contou) return; el.dataset.contou = "1";
    const alvo = Number(el.dataset.contador), dec = Number(el.dataset.dec || 0);
    if (reduzirMovimento) return;
    const dur = 1600, ini = performance.now();
    (function passo(t) {
      const k = Math.min(1, (t - ini) / dur), e = 1 - Math.pow(1 - k, 4);
      el.textContent = brl(alvo * e, k < 1 ? 0 : dec);
      if (k < 1) requestAnimationFrame(passo);
    })(ini);
  }

  /* =======================================================================
     SCROLL: HEADER, PROGRESSO, PARALLAX, DESTINOS, LINHA DOS PASSOS
     ======================================================================= */
  const header = $("#header");
  const barraLeitura = $("#progresso-leitura");
  const mobileCta = $(".mobile-cta");
  const hero = $(".hero");
  const paralaxes = $$("[data-parallax]");
  const destinos = $("#destinos");
  const trilha = $("#destinos-trilha");
  const progDestinos = $("#destinos-prog");
  const linhaPassos = $("#passos-linha");
  const passos = $("#passos");
  let ultimoY = 0, pedindo = false;

  function medirDestinos() {
    if (desktop() && !reduzirMovimento) {
      const extra = trilha.scrollWidth - window.innerWidth;
      destinos.style.height = `${window.innerHeight + Math.max(0, extra)}px`;
    } else {
      destinos.style.height = ""; trilha.style.transform = "";
    }
  }

  function aoRolar() {
    pedindo = false;
    const y = window.scrollY, vh = window.innerHeight;
    const max = document.documentElement.scrollHeight - vh;

    header.classList.toggle("solido", y > 40);
    header.classList.toggle("escondido", y > 700 && y > ultimoY && !document.body.classList.contains("menu-aberto"));
    ultimoY = y;
    barraLeitura.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
    if (mobileCta) mobileCta.classList.toggle("visivel", y > hero.offsetHeight * 0.6);

    if (!reduzirMovimento) {
      paralaxes.forEach((el) => {
        const f = parseFloat(el.dataset.parallax) || 0;
        if (el.closest(".hero")) { if (y < vh * 1.2) el.style.transform = `translate3d(0, ${y * f}px, 0)`; return; }
        const r = el.getBoundingClientRect();
        if (r.bottom < -100 || r.top > vh + 100) return;
        el.style.transform = `translate3d(0, ${(r.top + r.height / 2 - vh / 2) * -f}px, 0) scale(1.08)`;
      });
    }

    if (desktop() && !reduzirMovimento) {
      const r = destinos.getBoundingClientRect();
      const total = destinos.offsetHeight - vh;
      const prog = Math.min(1, Math.max(0, -r.top / (total || 1)));
      trilha.style.transform = `translate3d(${-prog * (trilha.scrollWidth - window.innerWidth)}px, 0, 0)`;
      progDestinos.style.transform = `scaleX(${prog})`;
    }

    if (passos) {
      const r = passos.getBoundingClientRect();
      const prog = Math.min(1, Math.max(0, (vh * 0.65 - r.top) / r.height));
      linhaPassos.style.transform = `scaleY(${prog})`;
    }
  }
  const pedirQuadro = () => { if (!pedindo) { pedindo = true; requestAnimationFrame(aoRolar); } };
  window.addEventListener("scroll", pedirQuadro, { passive: true });
  window.addEventListener("resize", () => { medirDestinos(); pedirQuadro(); });
  window.addEventListener("load", () => { medirDestinos(); aoRolar(); });
  medirDestinos(); aoRolar();

  /* Menu mobile */
  const burger = $("#burger"), nav = $("#nav");
  function menu(abrir) {
    nav.classList.toggle("aberto", abrir);
    document.body.classList.toggle("menu-aberto", abrir);
    burger.setAttribute("aria-expanded", String(abrir));
  }
  burger.addEventListener("click", () => menu(!nav.classList.contains("aberto")));
  $$("a, button", nav).forEach((el) => el.addEventListener("click", () => menu(false)));

  /* =======================================================================
     VÍDEOS SOB DEMANDA (a foto fica até o vídeo existir e tocar)
     ======================================================================= */
  const videos = $$("video[data-src]");
  videos.forEach((v) => {
    v.addEventListener("playing", () => {
      if (v.classList.contains("hero__video")) v.classList.add("tocando");
      else v.parentElement.classList.add("tem-video");
    }, { once: true });
    v.addEventListener("error", () => { v.dataset.falhou = "1"; v.removeAttribute("src"); }, { once: true });
  });
  if ("IntersectionObserver" in window) {
    const ioV = new IntersectionObserver((ents) => ents.forEach(({ target: v, isIntersecting }) => {
      if (v.dataset.falhou) return;
      if (isIntersecting) {
        if (!v.getAttribute("src")) v.src = v.dataset.src;
        const p = v.play(); if (p && p.catch) p.catch(() => {});
      } else if (!v.paused) v.pause();
    }), { rootMargin: "250px 0px" });
    videos.forEach((v) => ioV.observe(v));
  }

  /* =======================================================================
     CÉU ESTRELADO (CTA final)
     ======================================================================= */
  (function estrelas() {
    const cv = $("#estrelas"); if (!cv || reduzirMovimento) return;
    const ctx = cv.getContext("2d");
    let w, h, dpr, pts = [], cadente = null, ativo = false;
    function medir() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = cv.offsetWidth; h = cv.offsetHeight; cv.width = w * dpr; cv.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      pts = Array.from({ length: Math.round(w * h / 5500) }, () => ({ x: Math.random() * w, y: Math.random() * h * 0.8, r: Math.random() * 1.3 + .2, f: Math.random() * Math.PI * 2, v: .6 + Math.random() * 1.4, ouro: Math.random() < .18 }));
    }
    function quadro(t) {
      if (!ativo) return;
      ctx.clearRect(0, 0, w, h);
      pts.forEach((p) => {
        const a = .35 + .65 * Math.abs(Math.sin(p.f + t / 1000 * p.v));
        ctx.globalAlpha = a; ctx.fillStyle = p.ouro ? "#E9B253" : "#F7F3EB";
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
      });
      if (!cadente && Math.random() < .004) cadente = { x: Math.random() * w * .7, y: Math.random() * h * .3, vida: 0 };
      if (cadente) {
        cadente.vida += 1; const k = cadente.vida / 50;
        const x = cadente.x + k * 260, y = cadente.y + k * 110;
        const g = ctx.createLinearGradient(x - 90, y - 38, x, y);
        g.addColorStop(0, "rgba(233,178,83,0)"); g.addColorStop(1, `rgba(247,243,235,${1 - k})`);
        ctx.globalAlpha = 1; ctx.strokeStyle = g; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.moveTo(x - 90, y - 38); ctx.lineTo(x, y); ctx.stroke();
        if (k >= 1) cadente = null;
      }
      requestAnimationFrame(quadro);
    }
    medir(); window.addEventListener("resize", medir);
    new IntersectionObserver(([e]) => { const antes = ativo; ativo = e.isIntersecting; if (ativo && !antes) requestAnimationFrame(quadro); }).observe(cv);
  })();

  /* =======================================================================
     INSTAGRAM
     ======================================================================= */
  (function instagram() {
    const cfg = NV_CONFIG.instagram, feed = $("#insta-feed");
    const perfil = `https://www.instagram.com/${cfg.usuario}/`;

    function fallback() {
      const temas = [
        ["destino-caribe.webp", "Dias de sol no Caribe"], ["navio-msc-virtuosa.webp", "Bastidores a bordo"],
        ["destino-grecia.webp", "Roteiros pelas ilhas gregas"], ["destino-fiordes.webp", "Fiordes da Noruega"],
        ["destino-antartica.webp", "Expedições polares"], ["destino-brasil.webp", "O Brasil visto do mar"]
      ];
      feed.innerHTML = temas.map(([img, t], i) =>
        `<a class="insta__post" href="${perfil}" target="_blank" rel="noopener" data-reveal="up" style="--d:${i * 0.07}s"><img src="assets/img/fotos/${img}" alt="" loading="lazy"><span class="insta__post-legenda">${esc(t)}</span></a>`).join("");
      revelarNovos();
    }

    function revelarNovos() {
      const io = new IntersectionObserver((ents) => ents.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); } }), { threshold: .15 });
      $$("[data-reveal]", feed).forEach((el) => io.observe(el));
    }

    if (cfg.beholdFeedUrl) {
      fetch(cfg.beholdFeedUrl).then((r) => r.json()).then((dados) => {
        const posts = (Array.isArray(dados) ? dados : dados.posts || []).slice(0, cfg.quantidade);
        if (!posts.length) return fallback();
        feed.innerHTML = posts.map((p, i) => {
          const img = (p.sizes && p.sizes.medium && p.sizes.medium.mediaUrl) || p.thumbnailUrl || p.mediaUrl;
          const leg = (p.prunedCaption || p.caption || "").slice(0, 140);
          return `<a class="insta__post" href="${esc(p.permalink)}" target="_blank" rel="noopener" data-reveal="up" style="--d:${i * 0.07}s"><img src="${esc(img)}" alt="${esc(leg)}" loading="lazy">${leg ? `<span class="insta__post-legenda">${esc(leg)}</span>` : ""}</a>`;
        }).join("");
        revelarNovos();
      }).catch(fallback);
    } else if (cfg.posts && cfg.posts.length) {
      feed.classList.add("insta__feed--embeds");
      feed.innerHTML = cfg.posts.slice(0, cfg.quantidade).map((u) =>
        `<blockquote class="instagram-media" data-instgrm-permalink="${esc(u)}" data-instgrm-version="14"><a href="${esc(u)}" target="_blank" rel="noopener">Ver no Instagram</a></blockquote>`).join("");
      const s = document.createElement("script"); s.async = true; s.src = "https://www.instagram.com/embed.js"; document.body.appendChild(s);
    } else {
      fallback();
    }
  })();

  /* =======================================================================
     UTMs
     ======================================================================= */
  const UTM = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "gclid", "fbclid"];
  const qs = new URLSearchParams(location.search);
  UTM.forEach((k) => { if (qs.get(k)) sessionStorage.setItem("nv_" + k, qs.get(k)); });

  /* =======================================================================
     POP-UP DE PRÉ-QUALIFICAÇÃO
     ======================================================================= */
  const modal = $("#modal"), form = $("#form-lead");
  const btnVoltar = $("#btn-voltar"), btnAvancar = $("#btn-avancar"), btnEnviar = $("#btn-enviar");
  const barra = $("#progresso"), textoProg = $("#progresso-texto"), erro = $("#form-erro");
  const foto = $("#modal-foto"), ladoTitulo = $("#modal-lado-titulo"), ladoSub = $("#modal-lado-sub");
  const AUTO = ["destino", "passaporte", "momento"];
  let interesse = null; // destino clicado na galeria "Destinos"
  let sequencia = [], posicao = 0, ultimoFoco = null, enviando = false, timerAuto = null;

  // Opções da etapa 1: ofertas + destinos + "ajuda"
  $("#opcoes-destino").innerHTML =
    PACOTES.map((p) => `<label class="opcao opcao--foto"><input type="radio" name="destino" value="p:${esc(p.id)}" data-score="3"><span><img src="${esc(p.imagem)}" alt="" loading="lazy"><span class="txt"><b>${esc(p.navio)}</b><small>${esc(p.data)}${p.noites ? " · " + p.noites + " noites" : ""}</small></span></span></label>`).join("") +
    `<label class="opcao opcao--larga"><input type="radio" name="destino" value="ajuda" data-score="1"><span>Outro roteiro ou ainda quero ajuda para escolher</span></label>`;

  function escolha() {
    const v = valor("destino");
    if (v.startsWith("p:")) return { tipo: "pacote", item: PACOTES.find((p) => p.id === v.slice(2)) };
    // Quem clicou em um card de destino cai em "Outro roteiro", mas o interesse vai junto no resumo
    if (v === "ajuda" && interesse) return { tipo: "destino", item: interesse };
    return { tipo: "ajuda", item: null };
  }

  function montarSequencia() {
    const { item } = escolha();
    sequencia = ["destino", "viajantes"];
    if (item && item.internacional) sequencia.push("passaporte");
    sequencia.push("momento", "investimento", "contato");
  }

  function atualizarLado() {
    const { tipo, item } = escolha();
    if (!item) { foto.src = "assets/img/fotos/hero.webp"; ladoTitulo.textContent = "Seu próximo capítulo começa aqui."; ladoSub.textContent = "Atendimento humano, feito por quem viveu a bordo."; return; }
    if (foto.getAttribute("src") !== item.imagem) { foto.src = item.imagem; foto.style.animation = "none"; void foto.offsetWidth; foto.style.animation = ""; }
    ladoTitulo.textContent = tipo === "pacote" ? item.navio : item.nome;
    ladoSub.textContent = tipo === "pacote" ? `${item.data} · ${item.roteiro.join(" › ")}` : item.texto;
  }

  function etapaEl(nome) { return $(`.etapa[data-etapa="${nome}"]`, form); }

  function mostrar(pos, voltando) {
    clearTimeout(timerAuto);
    posicao = pos;
    const nome = sequencia[pos];
    $$(".etapa", form).forEach((e) => { e.hidden = e.dataset.etapa !== nome; e.classList.toggle("volta", !!voltando); });
    $("#form-nav").hidden = false;
    btnVoltar.hidden = pos === 0;
    const ultima = pos === sequencia.length - 1;
    btnAvancar.hidden = ultima; btnEnviar.hidden = !ultima;
    barra.style.width = `${Math.round(((pos + 1) / sequencia.length) * 100)}%`;
    textoProg.textContent = `Etapa ${pos + 1} de ${sequencia.length}`;
    erro.textContent = "";
    validarBotao();
    $(".modal__conteudo").scrollTop = 0;
  }

  function respondida(nome) {
    const req = { destino: "destino", viajantes: "pessoas", passaporte: "passaporte", momento: "fechamento", investimento: "investimento" }[nome];
    return !req || !!valor(req);
  }
  function validarBotao() { btnAvancar.disabled = !respondida(sequencia[posicao]); }

  function avancar() {
    const nome = sequencia[posicao];
    if (!respondida(nome)) return;
    if (nome === "viajantes") {
      const vazias = $$("#idades input").filter((i) => !i.value.trim());
      vazias.forEach((i) => i.classList.add("invalido"));
      if (vazias.length) { vazias[0].focus(); return; }
    }
    if (nome === "destino") { montarSequencia(); }
    mostrar(Math.min(posicao + 1, sequencia.length - 1));
  }

  function abrirModal(opts = {}) {
    ultimoFoco = document.activeElement;
    form.reset(); $("#idades").hidden = true; $("#idades").innerHTML = "";
    $$(".invalido", form).forEach((i) => i.classList.remove("invalido"));
    enviando = false; btnEnviar.disabled = false; btnEnviar.textContent = "Continuar no WhatsApp ↗";
    let inicio = 0;
    interesse = opts.destino ? DESTINOS.find((d) => d.id === opts.destino) || null : null;
    const pre = opts.pacote ? (opts.pacote === "outro" ? "ajuda" : "p:" + opts.pacote) : opts.destino ? "ajuda" : "";
    if (pre) { const r = $(`input[name="destino"][value="${CSS.escape(pre)}"]`, form); if (r) { r.checked = true; inicio = 1; } }
    montarSequencia(); atualizarLado();
    modal.hidden = false; document.body.classList.add("modal-aberto");
    mostrar(inicio);
    $(".modal__fechar").focus({ preventScroll: true });
    dl("abriu_formulario", { origem: pre || "geral" });
  }

  function fecharModal() {
    clearTimeout(timerAuto);
    modal.hidden = true; document.body.classList.remove("modal-aberto");
    if (ultimoFoco && ultimoFoco.focus) ultimoFoco.focus({ preventScroll: true });
  }

  document.addEventListener("click", (e) => {
    const a = e.target.closest("[data-abrir-form]");
    if (a) { e.preventDefault(); abrirModal({ pacote: a.dataset.pacote, destino: a.dataset.destino }); return; }
    if (e.target.closest("[data-fechar-form]")) { fecharModal(); return; }
    if (e.target.closest("[data-whatsapp-direto]")) { e.preventDefault(); if (typeof window.fbq === "function") window.fbq("track", "Contact"); window.open(`https://wa.me/${NV_CONFIG.whatsapp}`, "_blank", "noopener"); }
  });

  document.addEventListener("keydown", (e) => {
    if (modal.hidden) return;
    if (e.key === "Escape") fecharModal();
    if (e.key === "Tab") {
      const f = $$('button, input:not([type=hidden]), a[href]', $(".modal__conteudo")).filter((el) => !el.disabled && el.offsetParent !== null && !(el.type === "radio" && !el.checked && el.closest(".opcoes, .chips").querySelector(":checked")));
      if (!f.length) return;
      const p = f[0], u = f[f.length - 1];
      if (e.shiftKey && document.activeElement === p) { e.preventDefault(); u.focus(); }
      else if (!e.shiftKey && document.activeElement === u) { e.preventDefault(); p.focus(); }
    }
  });

  form.addEventListener("change", (e) => {
    const t = e.target;
    if (t.name === "destino") { montarSequencia(); atualizarLado(); }
    if (t.name === "criancas") {
      const box = $("#idades"); box.innerHTML = "";
      box.hidden = t.value === "0";
      if (t.value !== "0") {
        const n = t.value === "4+" ? 0 : Number(t.value);
        box.innerHTML = n
          ? Array.from({ length: n }, (_, i) => `<input type="number" min="0" max="17" inputmode="numeric" name="idade_crianca" placeholder="Idade criança ${i + 1}">`).join("")
          : `<input type="text" name="idade_crianca" placeholder="Idades de todas as crianças (ex.: 2, 5, 8, 11)" style="grid-column:1/-1">`;
      }
    }
    if (t.classList) t.classList.remove("invalido");
    validarBotao();
    const nome = sequencia[posicao];
    if (t.type === "radio" && AUTO.includes(nome) && t.closest(".etapa").dataset.etapa === nome) {
      clearTimeout(timerAuto);
      timerAuto = setTimeout(() => { if (!modal.hidden && sequencia[posicao] === nome) avancar(); }, 380);
    }
  });
  form.addEventListener("input", (e) => e.target.classList && e.target.classList.remove("invalido"));

  btnAvancar.addEventListener("click", avancar);
  btnVoltar.addEventListener("click", () => mostrar(Math.max(0, posicao - 1), true));

  const inWhats = form.elements.whatsapp;
  inWhats.addEventListener("input", () => {
    const d = inWhats.value.replace(/\D/g, "").slice(0, 11);
    let v = d;
    if (d.length > 2) v = `(${d.slice(0, 2)}) ${d.slice(2)}`;
    if (d.length > 6) v = `(${d.slice(0, 2)}) ${d.slice(2, d.length - 4)}-${d.slice(-4)}`;
    inWhats.value = v;
  });

  function validarContato() {
    const f = form.elements;
    const email = f.email.value.trim();
    const regras = [
      [f.nome, f.nome.value.trim().length >= 2, "Como podemos chamar você?"],
      [f.whatsapp, /^\d{10,11}$/.test(f.whatsapp.value.replace(/\D/g, "")), "Informe um WhatsApp válido com DDD."],
      [f.cidade, f.cidade.value.trim().length >= 2, "Informe a cidade de saída."],
      [f.email, !email || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email), "Confira o e-mail informado."],
      [f.aceite, f.aceite.checked, "Marque a autorização de contato para continuar."]
    ];
    let msg = "";
    regras.forEach(([el, ok, m]) => { el.classList.toggle("invalido", !ok); if (!ok && !msg) { msg = m; el.focus(); } });
    erro.textContent = msg;
    return !msg;
  }

  function valor(n) { const el = form.querySelector(`input[name="${n}"]:checked`); return el ? el.value : ""; }
  function pontos(n) { const el = form.querySelector(`input[name="${n}"]:checked`); return el ? Number(el.dataset.score || 0) : 0; }
  function dl(evento, dados) { window.dataLayer = window.dataLayer || []; window.dataLayer.push(Object.assign({ event: evento }, dados)); }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (posicao !== sequencia.length - 1) { avancar(); return; }
    if (enviando || !validarContato()) return;
    enviando = true; btnEnviar.disabled = true; btnEnviar.textContent = "Preparando...";

    const f = form.elements;
    const { tipo, item } = escolha();
    const idades = $$("#idades input").map((i) => i.value.trim()).filter(Boolean).join(", ");
    const score = ["destino", "pessoas", "passaporte", "fechamento", "investimento"].reduce((s, n) => s + pontos(n), 0);
    let temperatura = score >= 10 ? "Quente" : score >= 7 ? "Morno" : "Frio";
    if (valor("fechamento") === "Só estou pesquisando" && temperatura === "Quente") temperatura = "Morno";

    const viagem = tipo === "pacote" ? `${item.navio}, ${item.data} (${item.roteiro.join(" › ")})` : tipo === "destino" ? `Outro roteiro, com interesse em ${item.nome}` : "Outro roteiro ou ainda quero ajuda para escolher";
    const lead = {
      nome: f.nome.value.trim(), whatsapp: f.whatsapp.value.replace(/\D/g, ""), email: f.email.value.trim(), cidade: f.cidade.value.trim(),
      viagem, tipo, oferta_id: item ? item.id : "", valor_referencia: tipo === "pacote" ? item.valor : "",
      viajantes: valor("pessoas"), criancas: valor("criancas"), idades_criancas: idades,
      passaporte: valor("passaporte"), fechamento: valor("fechamento"), investimento: valor("investimento"), pagamento: valor("pagamento"),
      score, temperatura, pagina: location.href.split("?")[0], data: new Date().toISOString()
    };
    UTM.forEach((k) => { lead[k] = sessionStorage.getItem("nv_" + k) || ""; });

    if (NV_CONFIG.webhookUrl) {
      try { await fetch(NV_CONFIG.webhookUrl, { method: "POST", mode: "no-cors", keepalive: true, body: new URLSearchParams(lead) }); } catch (_) { /* segue */ }
    }

    dl("lead_pre_qualificado", { viagem, temperatura, score });
    if (typeof window.gtag === "function") {
      window.gtag("event", "generate_lead", { currency: "BRL", value: Number(lead.valor_referencia) || undefined, item_name: viagem });
      if (NV_CONFIG.googleAdsConversao) window.gtag("event", "conversion", { send_to: NV_CONFIG.googleAdsConversao });
    }
    if (typeof window.fbq === "function") window.fbq("track", "Lead", { content_name: viagem });

    const linhas = [
      `Olá! Vim pelo site da New Voyages e quero planejar meu cruzeiro.`, ``,
      `*Nome:* ${lead.nome}`,
      `*Saída de:* ${lead.cidade}`,
      `*Viagem:* ${viagem}`,
      tipo === "pacote" ? `*Valor de referência:* R$ ${brl(item.valor, item.valor % 1 ? 2 : 0)} (${item.precoLabel})` : null,
      `*Viajantes:* ${lead.viajantes}${lead.criancas !== "0" ? ` · Crianças: ${lead.criancas}${idades ? ` (idades: ${idades})` : ""}` : ""}`,
      lead.passaporte ? `*Passaporte:* ${lead.passaporte}` : null,
      `*Quando pretende fechar:* ${lead.fechamento}`,
      `*Investimento para a cabine:* ${lead.investimento}`,
      `*Pagamento:* ${lead.pagamento}`
    ].filter((l) => l !== null);
    const link = `https://wa.me/${NV_CONFIG.whatsapp}?text=${encodeURIComponent(linhas.join("\n"))}`;

    $$(".etapa", form).forEach((et) => { et.hidden = et.dataset.etapa !== "ok"; });
    $("#form-nav").hidden = true;
    $("#sucesso-nome").textContent = lead.nome.split(" ")[0];
    $("#link-whats-final").href = link;
    barra.style.width = "100%"; textoProg.textContent = "Concluído";

    if (NV_CONFIG.redirecionarWhatsapp) setTimeout(() => { if (!modal.hidden) window.location.href = link; }, NV_CONFIG.atrasoRedirecionamentoMs);
  });
})();
