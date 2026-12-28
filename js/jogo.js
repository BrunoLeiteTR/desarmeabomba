// Regras do jogo: telas, módulos, relógio, pontos, resultado e progresso salvo.
(function () {
  "use strict";
  var B = window.BOMBAS, C = window.Cena, S = window.Som, E = C.E;
  var $ = function (s) { return document.querySelector(s); }, $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var app = $("#app"), jan = $("#janela"), url = new URLSearchParams(location.search), J = null, tela = "", timerFala = 0;

  var MODOS = {
    normal: { nome: "NORMAL", n: 5, fios: 3, erros: 3, tempo: 180, mais: 10, mult: 1, txt: "5 etapas, 3 fios e 3 chances. A cada erro, o relógio acelera." },
    especialista: { nome: "ESPECIALISTA", n: 6, fios: 4, erros: 1, tempo: 150, mais: 8, mult: 1.5, txt: "6 etapas, 4 fios e menos tempo. Um erro e a bomba explode." },
    dupla: { nome: "EM DUPLA", n: 5, fios: 4, erros: 3, tempo: 140, mais: 8, mult: 1.2, txt: "Você vê a bomba e um colega consulta o Manual. Conversem rápido!" }
  };
  var AREAS = { folha: "Folha", fiscal: "Fiscal", contabil: "Contábil", geral: "Todas as áreas" };
  var SURPRESA = { id: "surpresa", area: "geral", nome: "Bomba surpresa", cliente: "Central de Emergências", caso: "Ninguém sabe o que tem dentro. As etapas vêm de qualquer treinamento.", boom: "A Central ficou no escuro e o telefone do suporte não para de tocar.", salvo: "Folha, Fiscal e Contábil: você deu conta de tudo.", etapas: [] };
  var PATENTES = [[0, "Aprendiz"], [6, "Desarmador"], [18, "Veterano"], [32, "Comandante"], [48, "Super Técnico"]];
  var FALAS = {
    inicio: ["Me ajuda! Isso vai explodir!", "Cuidado com esses fios...", "Confio em você!"],
    ok: ["Isso! Continua!", "Ufa, menos um.", "Boa! Já respiro melhor.", "Você é bom nisso!"],
    erro: ["Ai! O relógio disparou!", "Esse não era!", "Calma, ainda dá tempo!"],
    urgente: ["O tempo está acabando!", "Rápido, rápido!"]
  };
  var IC = { estrela: C.icone("estrela", "#ffe14d", "#a24b00"), vazia: C.icone("estrela", "#241c5c", "#4b3f9a"), raio: C.icone("raio", "#ffb000", "#6d2400"), raio0: C.icone("raio", "#241c5c", "#4b3f9a"), nota: C.icone("nota", "#ffe14d"), som: C.icone("som", "#ffe14d"), dupla: C.icone("dupla", "#00e5ff", "#0b5568"), dupla0: C.icone("dupla", "#241c5c", "#4b3f9a") };
  Object.keys(C.ACC).forEach(function (a) { IC["b_" + a] = C.icone("bomba", C.ACC[a], "#0d0722"); });

  /* ---------- Utilidades ---------- */
  function esc(x) { return String(x == null ? "" : x).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
  function fmt(n) { return Math.round(n).toLocaleString("pt-BR"); }
  function img(k, alt) { return '<img class="px" src="' + IC[k] + '" alt="' + (alt || "") + '">'; }
  function sorteio(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), x = a[i]; a[i] = a[j]; a[j] = x; } return a; }
  function um(a) { return a[Math.floor(Math.random() * a.length)]; }
  function relogio(s) {
    if (s <= 0) return "00:00";
    if (s < 10) { var d = Math.floor(s * 10); return "0" + Math.floor(d / 10) + "," + d % 10; }
    s = Math.ceil(s); return ("0" + Math.floor(s / 60)).slice(-2) + ":" + ("0" + s % 60).slice(-2);
  }
  function aviso(x) { $("#aviso").textContent = x; }

  var CHAVE = "desarme-bomba-v1", P = { nome: "", rec: {}, ult: {}, viu: false };
  try { var lido = JSON.parse(localStorage.getItem(CHAVE)); if (lido && typeof lido === "object") Object.keys(P).forEach(function (k) { if (typeof lido[k] === typeof P[k]) P[k] = lido[k]; }); } catch (e) {}
  if (url.get("jogador")) P.nome = url.get("jogador").trim().slice(0, 24);
  function salvar() { try { localStorage.setItem(CHAVE, JSON.stringify(P)); } catch (e) {} }
  function rec(id, m) { return (P.rec[id] || {})[m] || null; }
  function estrelas() { var n = 0; B.forEach(function (b) { var r = rec(b.id, "normal"); n += r ? r.e : 0; if (rec(b.id, "especialista")) n++; }); return n; }
  function patente(n) { var p = PATENTES[0]; PATENTES.forEach(function (x) { if (n >= x[0]) p = x; }); return p[1]; }

  function clienteDe(b) {
    var i = B.indexOf(b), peles = ["#e9b48a", "#c98a5e", "#8a5638", "#f2c9a4"], cab = ["#3b2414", "#1c1420", "#7a3b16", "#c9a24a", "#5a5668"], cam = ["#1fc9bf", "#8a5cff", "#e0457a", "#3f7de0", "#e08a2a"], gr = ["#ffe14d", "#ff3b5c", "#ffffff", "#ff9a00"];
    if (i < 0) i = 13;
    return { pele: peles[(i * 3 + 1) % 4], cabelo: cab[(i * 2) % 5], camisa: cam[i % 5], gravata: gr[(i + 1) % 4], longo: i % 2 === 0, oculos: i % 3 === 1 };
  }

  /* ---------- Telas ---------- */
  function trocar(nome, html, area) {
    tela = nome; app.className = "t-" + nome; app.innerHTML = html; app.scrollTop = 0;
    calar(); E.fios = []; E.cabos = []; E.congelado = false; E.urgente = false;
    var a = area || "geral"; if (E.area !== a) { E.area = a; C.refazer(); }
    document.body.style.setProperty("--area", C.ACC[a]);
    pintarSom();
  }
  function botoesSom() { return '<button class="ic" data-som="musica" type="button" aria-label="Música" title="Música">' + img("nota") + '</button><button class="ic" data-som="efeitos" type="button" aria-label="Efeitos sonoros" title="Efeitos sonoros">' + img("som") + '</button>'; }
  function pintarSom() { $$("[data-som]").forEach(function (b) { b.classList.toggle("off", b.dataset.som === "musica" ? !S.musicaLigada() : S.estaMudo()); }); }
  function abrir(html, classe) { jan.innerHTML = '<div class="caixa ' + (classe || "") + '">' + html + "</div>"; jan.hidden = false; }
  function fechar() { jan.hidden = true; jan.innerHTML = ""; }
  function clicar(s, f) { var e = $(s); if (e) e.addEventListener("click", function () { S.destravar(); f(e); }); }

  function menu() {
    J = null; fechar(); E.modo = "menu"; E.cliente = null; E.relogio = "03:00";
    var n = estrelas();
    trocar("menu", '<div class="canto">' + botoesSom() + '</div><div class="topo-menu"><p class="selo">' + img("raio") + ' Super Técnico</p><h1>DESARME<br>A BOMBA</h1></div><div id="heroi"></div>' +
      '<div class="painel entrada"><label for="nome">SEU NOME</label><input id="nome" maxlength="24" autocomplete="off" spellcheck="false" placeholder="Digite seu nome" value="' + esc(P.nome) + '">' +
      '<button id="m-jogar" class="btn" type="button">JOGAR</button><div class="dupla-btn"><button id="m-como" class="btn sec" type="button">COMO JOGAR</button><a id="m-manual" class="btn sec" href="manual.html" target="_blank" rel="noopener">MANUAL</a></div>' +
      '<p class="linha">' + img("estrela") + " " + n + " de 48 · " + patente(n) + "</p></div>");
    S.tema("menu");
    clicar("#m-jogar", entrar); clicar("#m-como", function () { S.clique(); como(); });
    $("#nome").addEventListener("keydown", function (e) { if (e.key === "Enter") { S.destravar(); entrar(); } });
    function entrar() {
      P.nome = $("#nome").value.trim() || "Técnico"; salvar(); S.iniciar();
      if (P.viu) mapa(); else como(mapa);
    }
  }

  function como(depois) {
    P.viu = true; salvar();
    abrir('<h2>COMO JOGAR</h2><ul class="regras">' +
      '<li><b class="c0">FIO CERTO</b>Cada fio é uma resposta. Corte só o que está certo.</li>' +
      '<li><b class="c1">ORDEM</b>Clique nos passos na ordem correta para ligar os cabos.</li>' +
      '<li><b class="c2">CHAVES</b>Ligue as informações verdadeiras e deixe as falsas desligadas.</li>' +
      '<li><b class="c3">SENHA</b>Monte o caminho de tela do Domínio no teclado.</li></ul>' +
      "<p>Acertou, ganha tempo. Errou, o relógio acelera e a etapa volta no final. Enquanto você lê a explicação, o tempo fica parado.</p>" +
      '<p class="fraco">No teclado: números para escolher, Enter para confirmar e Esc para pausar.</p><button id="c-ok" class="btn" type="button">ENTENDI</button>');
    $("#c-ok").focus(); clicar("#c-ok", function () { S.clique(); fechar(); if (depois) depois(); });
  }

  function marcas(id) {
    var r = rec(id, "normal"), h = '<span class="marcas">', i;
    for (i = 1; i <= 3; i++) h += img(r && r.e >= i ? "estrela" : "vazia");
    return h + img(rec(id, "especialista") ? "raio" : "raio0") + img(rec(id, "dupla") ? "dupla" : "dupla0") + "</span>";
  }
  function mapa() {
    J = null; fechar(); E.modo = "mapa"; E.cliente = null; var n = estrelas();
    var col = ["folha", "fiscal", "contabil"].map(function (a) {
      return '<section class="coluna" style="--c:' + C.ACC[a] + '"><h2>' + AREAS[a] + "</h2>" + B.filter(function (b) { return b.area === a; }).map(function (b) {
        return '<button class="carta" type="button" data-b="' + b.id + '">' + img("b_" + a) + '<span class="cn"><b>' + esc(b.nome) + "</b><small>" + esc(b.cliente) + "</small>" + marcas(b.id) + "</span></button>";
      }).join("") + "</section>";
    }).join("");
    trocar("mapa", '<header class="hud"><button id="p-volta" class="ic largo" type="button" aria-label="Menu">◀<span class="pl"> MENU</span></button><div class="ht"><b>CENTRAL DE CHAMADOS</b><small>' + esc(P.nome) + " · " + patente(n) + " · " + n + ' de 48</small></div><div class="hb">' + botoesSom() + "</div></header>" +
      '<div class="colunas">' + col + '</div><button class="carta surpresa" type="button" data-b="surpresa" style="--c:' + C.ACC.geral + '">' + img("b_geral") + '<span class="cn"><b>Bomba surpresa</b><small>Etapas sorteadas de todos os treinamentos</small></span>' + marcas("surpresa") + "</button>" +
      '<p class="legenda">' + img("estrela") + " Normal: até 3 estrelas " + img("raio") + " Especialista " + img("dupla") + " Em dupla</p>");
    S.tema("menu"); clicar("#p-volta", function () { S.clique(); menu(); });
    $$("[data-b]").forEach(function (b) { b.addEventListener("click", function () { S.destravar(); S.clique(); chamado(b.dataset.b === "surpresa" ? SURPRESA : B.filter(function (x) { return x.id === b.dataset.b; })[0]); }); });
  }

  function chamado(b) {
    abrir('<p class="selo2" style="--c:' + C.ACC[b.area] + '">Chamado · ' + AREAS[b.area] + "</p><h2>" + esc(b.nome) + '</h2><p class="caso"><b>' + esc(b.cliente) + "</b><br>" + esc(b.caso) + '</p><div class="modos">' +
      Object.keys(MODOS).map(function (m) { var r = rec(b.id, m); return '<button class="modo m-' + m + '" type="button" data-m="' + m + '"><b>' + MODOS[m].nome + "</b><span>" + MODOS[m].txt + "</span><small>" + (r ? "Recorde: " + fmt(r.p) : "Sem recorde") + "</small></button>"; }).join("") +
      '</div><button id="ch-x" class="btn sec" type="button">VOLTAR</button>', "larga");
    $(".modo").focus(); clicar("#ch-x", function () { S.clique(); fechar(); });
    $$(".modo").forEach(function (x) { x.addEventListener("click", function () { S.destravar(); if (x.dataset.m === "dupla") avisoDupla(b); else comecar(b, x.dataset.m); }); });
  }
  function avisoDupla(b) {
    S.clique();
    abrir('<h2>JOGO EM DUPLA</h2><p>Peça ao colega para abrir o Manual, de preferência em outro computador, no treinamento <b>' + esc(b.nome) + '</b>.</p><p>Leia a etapa em voz alta. Ele procura a resposta e dita para você. Sem olhar a tela dele!</p><a class="btn sec" href="manual.html' + (b.id === "surpresa" ? "" : "#" + b.id) + '" target="_blank" rel="noopener">ABRIR O MANUAL</a><button id="d-ok" class="btn" type="button">ESTAMOS PRONTOS</button><button id="d-x" class="btn sec" type="button">VOLTAR</button>');
    $("#d-ok").focus(); clicar("#d-ok", function () { comecar(b, "dupla"); }); clicar("#d-x", function () { S.clique(); chamado(b); });
  }

  /* ---------- Partida ---------- */
  function escolher(b, n) {
    var tipos = { fio: [], ordem: [], chaves: [], senha: [] }, ant = P.ult[b.id] || [], usadas = [], lista = [];
    (b.id === "surpresa" ? B : [b]).forEach(function (x) { x.etapas.forEach(function (e, i) { tipos[e.t].push({ e: e, k: x.id + i, dono: x.id }); }); });
    function tirar(t, q) {
      var s = sorteio(tipos[t]).sort(function (x, y) { return (ant.indexOf(x.k) >= 0) - (ant.indexOf(y.k) >= 0); });
      for (var i = 0; q && i < s.length; i++) { if (b.id === "surpresa" && usadas.indexOf(s[i].dono) >= 0) continue; usadas.push(s[i].dono); lista.push(s[i]); q--; }
    }
    ["ordem", "chaves", "senha"].forEach(function (t) { tirar(t, 1); }); tirar("fio", n - 3);
    P.ult[b.id] = lista.map(function (x) { return x.k; }); salvar();
    lista = sorteio(lista); var f = lista.findIndex(function (x) { return x.e.t === "fio"; }); lista.unshift(lista.splice(f, 1)[0]);
    return lista.map(function (x, i) { return { e: x.e, i: i, vez: 1 }; });
  }
  function montar(q) {
    var e = q.e, m = { e: e, q: q, t: e.t, ini: J.usado }, i;
    if (e.t === "fio") m.ops = sorteio(e.o.slice(0, J.m.fios).map(function (x, k) { return { x: x, ok: k === 0 }; }));
    else if (e.t === "ordem") { do { m.ops = sorteio(e.o); } while (m.ops.every(function (x, k) { return x === e.o[k]; })); m.sel = e.o.map(function () { return -1; }); }
    else if (e.t === "chaves") { var v = 1 + Math.floor(Math.random() * 3); m.ops = sorteio(sorteio(e.v).slice(0, v).map(function (x) { return { x: x, ok: true, on: false }; }).concat(sorteio(e.x).slice(0, 4 - v).map(function (x) { return { x: x, ok: false, on: false }; }))); }
    else { m.ops = sorteio(e.c.concat(e.d)); m.sel = []; }
    return m;
  }
  function gabarito(m) {
    var e = m.e;
    if (e.t === "fio") return e.o[0];
    if (e.t === "ordem") return e.o.join(" → ");
    if (e.t === "senha") return e.c.join(" > ");
    return "Verdadeiras: " + m.ops.filter(function (o) { return o.ok; }).map(function (o) { return o.x; }).join("; ") + ".";
  }

  function comecar(b, modo) {
    fechar(); var m = MODOS[modo];
    J = { b: b, modo: modo, m: m, fila: [], resta: m.tempo, vel: 1, usado: 0, erros: 0, pontos: 0, combo: 0, maior: 0, primeira: 0, parado: true, pausa: false, fim: false, rever: [], mod: null, enter: null, bip: 0 };
    J.fila = escolher(b, m.n);
    trocar("jogo", '<header class="hud"><button id="g-pausa" class="ic largo" type="button" aria-label="Pausa">❚❚<span class="pl"> PAUSA</span></button><div class="ht"><b>' + esc(b.nome) + "</b><small>" + esc(b.cliente) + " · " + m.nome + '</small></div><div class="placar"><span id="g-combo"></span><span id="g-pts">0</span></div><div class="hb">' + botoesSom() + "</div></header>" +
      '<section id="bomba"><div id="visor"><div id="leds"><span>ETAPAS</span></div><div id="relogio"></div><div id="falhas"><span>' + (m.erros === 1 ? "SEM ERRO" : "ERROS") + '</span></div></div><div id="modulo"></div></section>', b.area);
    E.modo = "jogo"; E.tec = "parado"; E.cli = "nervoso"; E.cliente = clienteDe(b); E.falhas = 0; E.maxFalhas = m.erros; E.leds = J.fila.map(function () { return ""; }); E.relogio = relogio(J.resta);
    clicar("#g-pausa", pausar); S.tensao(0, 1); S.tema(b.area + (modo === "especialista" ? "-especialista" : ""));
    $("#modulo").innerHTML = '<div class="armando"><b>BOMBA ARMADA</b><span id="cont">3</span></div>'; falar("inicio");
    var partida = J, k = 3; S.bipe(true);
    (function conta() { setTimeout(function () { if (J !== partida) return; if (J.pausa) return conta(); if (--k) { $("#cont").textContent = k; S.bipe(true); conta(); } else { S.iniciar(); proximo(); } }, 650); })();
  }

  function proximo() {
    if (!J.fila.length) return desarmada();
    var q = J.fila.shift(); J.mod = montar(q); E.leds[q.i] = "atual"; E.congelado = false; J.parado = false; J.enter = null; E.tec = "trabalha"; E.fios = []; E.cabos = [];
    desenhar(J.mod);
  }
  var NOMES = { fio: "CORTE O FIO CERTO", ordem: "LIGUE NA ORDEM", chaves: "ACIONE AS CHAVES", senha: "DIGITE A SENHA" };
  function desenhar(m) {
    var corpo = "", acao = "";
    if (m.t === "fio") corpo = m.ops.map(function (o, i) { return '<button class="fio f' + i + '" type="button" data-o="' + i + '"><kbd>' + (i + 1) + "</kbd><span>" + esc(o.x) + "</span></button>"; }).join("");
    else if (m.t === "ordem") {
      corpo = '<div class="itens">' + m.ops.map(function (o, i) { return '<button class="item" type="button" data-o="' + i + '"><kbd>' + (i + 1) + "</kbd><span>" + esc(o) + "</span></button>"; }).join("") + '</div><div class="bornes">' + m.ops.map(function (o, i) { return '<div class="borne">' + (i + 1) + "º</div>"; }).join("") + "</div>";
      acao = '<button id="a-limpa" class="btn sec" type="button">SOLTAR TUDO</button><button id="a-ok" class="btn" type="button" disabled>ENERGIZAR</button>';
    } else if (m.t === "chaves") {
      corpo = m.ops.map(function (o, i) { return '<button class="chave" type="button" role="switch" aria-checked="false" data-o="' + i + '"><kbd>' + (i + 1) + '</kbd><i class="alav"></i><span>' + esc(o.x) + "</span></button>"; }).join("");
      acao = '<button id="a-ok" class="btn" type="button">ACIONAR</button>';
    } else {
      corpo = '<div id="lcd"></div><div class="teclas">' + m.ops.map(function (o, i) { return '<button class="tecla" type="button" data-o="' + i + '"><kbd>' + (i + 1) + "</kbd><span>" + esc(o) + "</span></button>"; }).join("") + "</div>";
      acao = '<button id="a-limpa" class="btn sec" type="button">APAGAR</button><button id="a-ok" class="btn" type="button" disabled>CONFIRMAR</button>';
    }
    $("#modulo").innerHTML = '<div class="enun"><p class="tipo">' + NOMES[m.t] + (m.q.vez > 1 ? ' <em>NOVA TENTATIVA</em>' : "") + "</p><p class=\"perg\">" + esc(m.e.p) + '</p></div><div class="corpo k-' + m.t + '">' + corpo + '</div><div class="acao">' + acao + "</div>";
    if (m.t === "fio") E.fios = $$(".fio").map(function (el) { return { el: el, corte: null }; });
    if (m.t === "senha") lcd(m);
    $$("#modulo [data-o]").forEach(function (b) { b.addEventListener("click", function () { S.destravar(); tocar(+b.dataset.o); }); });
    clicar("#a-ok", confirmar); clicar("#a-limpa", function () { limpar(m.t === "ordem"); });
  }
  function lcd(m, certo) {
    var c = certo ? m.e.c : m.sel.map(function (i) { return m.ops[i]; }), h = "";
    for (var i = 0; i < m.e.c.length; i++) h += (i ? "<i>&gt;</i>" : "") + "<span" + (c[i] ? "" : ' class="vz"') + ">" + (c[i] ? esc(c[i]) : "____") + "</span>";
    $("#lcd").innerHTML = h; $("#lcd").classList.toggle("certo", !!certo);
  }
  function religar(m) {
    var it = $$(".item"), bo = $$(".borne"); E.cabos = [];
    m.sel.forEach(function (o, i) { if (o >= 0) E.cabos.push({ a: it[o], b: bo[i], i: i }); bo[i].classList.toggle("on", o >= 0); });
    it.forEach(function (el, i) { el.classList.toggle("on", m.sel.indexOf(i) >= 0); });
    $("#a-ok").disabled = m.sel.indexOf(-1) >= 0;
  }
  function tocar(i) {
    var m = J && J.mod; if (!m || J.parado || J.pausa || !m.ops[i]) return;
    E.pinca = 1;
    if (m.t === "fio") {
      E.fios[i].corte = C.agora(); E.fios[i].curto = !m.ops[i].ok; S.corte(); m.escolha = i;
      C.faiscasEm(E.fios[i].el, m.ops[i].ok ? ["#ffffff", "#22d37a", "#ffe14d"] : ["#ffffff", "#ff3b5c", "#ffe14d"], 24, "e");
      responder(m.ops[i].ok);
    } else if (m.t === "ordem") {
      var p = m.sel.indexOf(i); if (p >= 0) { m.sel[p] = -1; S.desmarcar(); } else { p = m.sel.indexOf(-1); m.sel[p] = i; S.plugue(p); }
      religar(m);
    } else if (m.t === "chaves") {
      m.ops[i].on = !m.ops[i].on; S.alavanca(); var el = $$(".chave")[i]; el.classList.toggle("on", m.ops[i].on); el.setAttribute("aria-checked", m.ops[i].on);
    } else {
      var q = m.sel.indexOf(i); if (q >= 0) m.sel.splice(q, 1); else if (m.sel.length < m.e.c.length) m.sel.push(i); else return;
      S.tecla(); teclas(m);
    }
  }
  function teclas(m) { lcd(m); $$(".tecla").forEach(function (el, k) { el.classList.toggle("on", m.sel.indexOf(k) >= 0); }); $("#a-ok").disabled = m.sel.length < m.e.c.length; }
  function limpar(tudo) {
    var m = J && J.mod; if (!m || J.parado || J.pausa) return; S.desmarcar();
    if (m.t === "ordem") { if (tudo) m.sel = m.sel.map(function () { return -1; }); else { var u = -1; m.sel.forEach(function (v, i) { if (v >= 0) u = i; }); if (u >= 0) m.sel[u] = -1; } religar(m); }
    else if (m.t === "senha") { m.sel.pop(); teclas(m); }
  }
  function confirmar() {
    var m = J && J.mod; if (!m || J.parado || J.pausa || m.t === "fio" || $("#a-ok").disabled) return;
    E.pinca = 1;
    if (m.t === "ordem") responder(m.sel.every(function (o, i) { return m.ops[o] === m.e.o[i]; }));
    else if (m.t === "chaves") responder(m.ops.every(function (o) { return o.on === o.ok; }));
    else responder(m.sel.every(function (o, i) { return m.ops[o] === m.e.c[i]; }));
  }

  function revelar(m) {
    $$("#modulo [data-o]").forEach(function (b) { b.disabled = true; });
    if (m.t === "fio") $$(".fio").forEach(function (b, i) { b.classList.add(m.ops[i].ok ? "certo" : i === m.escolha ? "errado" : "apagado"); });
    else if (m.t === "ordem") {
      var it = $$(".item"), bo = $$(".borne"); E.cabos = m.e.o.map(function (x, i) { return { a: it[m.ops.indexOf(x)], b: bo[i], i: 3, cor: m.sel[i] === m.ops.indexOf(x) ? C.CORES[3] : C.CORES[2] }; });
      bo.forEach(function (b) { b.classList.add("on"); }); it.forEach(function (b) { b.classList.add("certo"); });
    } else if (m.t === "chaves") $$(".chave").forEach(function (b, i) { var o = m.ops[i]; b.classList.add(o.on === o.ok ? "certo" : "errado"); b.insertAdjacentHTML("beforeend", '<em class="vf ' + (o.ok ? "v" : "x") + '">' + (o.ok ? "VERDADEIRA" : "FALSA") + "</em>"); });
    else { lcd(m, true); $$(".tecla").forEach(function (b, i) { b.classList.remove("on"); b.classList.add(m.e.c.indexOf(m.ops[i]) >= 0 ? "certo" : "apagado"); }); }
  }
  function responder(ok) {
    var m = J.mod, q = m.q, tit, ganho = 0; J.parado = true; E.congelado = true; revelar(m);
    if (ok) {
      E.leds[q.i] = "ok"; var base = m.t === "fio" ? 500 : 700;
      if (q.vez === 1) { ganho = Math.round((base + Math.max(0, 300 * (1 - (J.usado - m.ini) / 40))) * (1 + 0.25 * Math.min(4, J.combo)) / 10) * 10; J.primeira++; J.combo++; J.maior = Math.max(J.maior, J.combo); }
      else ganho = base / 2;
      J.pontos += ganho; J.resta = Math.min(J.m.tempo + 30, J.resta + J.m.mais); S.bom(J.combo); E.cli = "feliz"; falar("ok");
      C.faiscasEm($("#leds"), ["#22d37a", "#8af5bd", "#ffffff"], 18);
      tit = "ETAPA DESARMADA <small>+" + fmt(ganho) + " pontos · +" + J.m.mais + " s</small>";
    } else {
      J.erros++; J.combo = 0; E.falhas = J.erros; E.leds[q.i] = "erro"; E.tec = "susto"; E.cli = "panico"; E.tremor = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 3; S.curto();
      C.faiscasEm($("#modulo"), ["#ffffff", "#8ee9ff", "#ffe14d", "#ff3b5c"], 60);
      if (!J.rever.some(function (r) { return r.p === m.e.p; })) J.rever.push({ p: m.e.p, r: gabarito(m), e: m.e.e, f: m.e.f });
      if (J.erros >= J.m.erros) return detonar("erro");
      J.vel += 0.25; J.fila.push({ e: m.e, i: q.i, vez: q.vez + 1 }); falar("erro");
      tit = "CURTO-CIRCUITO! <small>Tempo " + String(J.vel).replace(".", ",") + "x · esta etapa volta no final</small>";
    }
    E.relogio = relogio(J.resta); placar();
    var en = $(".enun"); en.className = "enun " + (ok ? "bom" : "ruim"); en.innerHTML = '<p class="tipo">' + tit + '</p><p class="expl">' + esc(m.e.e) + "</p>";
    $(".acao").innerHTML = '<span class="fonte">Ficha: ' + esc(m.e.f) + '</span><button id="a-seg" class="btn" type="button">' + (J.fila.length ? "SEGUIR" : "FINALIZAR") + "</button>";
    aviso((ok ? "Etapa desarmada. " : "Errado. Resposta: " + gabarito(m) + ". ") + m.e.e);
    var livre = performance.now() + 450; J.enter = function () { if (performance.now() < livre || J.pausa) return; J.enter = null; if (!ok) E.tec = "parado"; E.cli = "nervoso"; S.clique(); proximo(); };
    clicar("#a-seg", function () { if (J.enter) J.enter(); });
  }
  function placar() {
    $("#g-pts").textContent = fmt(J.pontos); var c = $("#g-combo"); c.textContent = J.combo > 1 ? "COMBO " + J.combo : J.vel > 1 ? "TEMPO " + String(J.vel).replace(".", ",") + "x" : ""; c.className = J.combo > 1 ? "co" : "ve";
  }

  function detonar(causa) {
    var partida = J; J.parado = true; J.fim = true; J.causa = causa; J.enter = null; J.restaFim = J.resta; E.congelado = false; E.urgente = true; E.tec = "susto"; E.cli = "panico"; S.tema(null); S.disparada();
    if (causa === "tempo" && J.mod) { revelar(J.mod); if (!J.rever.some(function (r) { return r.p === J.mod.e.p; })) J.rever.push({ p: J.mod.e.p, r: gabarito(J.mod), e: J.mod.e.e, f: J.mod.e.f }); }
    var ini = J.resta, t0 = performance.now(); placar();
    (function cai() {
      if (J !== partida) return; var k = Math.min(1, (performance.now() - t0) / 1150); E.relogio = relogio(ini * (1 - k) * (1 - k));
      if (k < 1) return setTimeout(cai, 30);
      S.explosao(); $("#bomba").style.visibility = "hidden"; E.modo = "boom"; E.tec = "fuligem"; E.cli = "fuligem"; calar();
      C.explodir(); setTimeout(function () { if (J === partida) resultado(false); }, 1500);
    })();
  }
  function desarmada() {
    var partida = J; J.parado = true; J.fim = true; J.enter = null; J.mod = null; E.congelado = true; E.fios = []; E.cabos = []; E.tec = "festa"; E.cli = "feliz"; S.tema(null); S.desarmada(); C.confete();
    $("#modulo").innerHTML = '<div class="armando ok"><b>BOMBA DESARMADA</b><span>' + relogio(J.resta) + "</span></div>";
    setTimeout(function () { if (J === partida) resultado(true); }, 1900);
  }

  function resultado(venceu) {
    var b = J.b, m = J.m, antes = estrelas(), pat = patente(antes), tempo = venceu ? Math.round(J.resta) : 0;
    var bonus = venceu ? tempo * 10 + (J.erros ? 0 : 1000) : 0, total = Math.round((J.pontos + bonus) * m.mult), est = venceu ? Math.max(1, 3 - J.erros) : 0, r = rec(b.id, J.modo), novo = false;
    if (venceu) {
      novo = !r || total > r.p; var x = P.rec[b.id] = P.rec[b.id] || {}; x[J.modo] = { p: Math.max(total, r ? r.p : 0), e: Math.max(est, r ? r.e : 0) }; salvar();
    }
    var dep = patente(estrelas()), modo = J.modo, sim = venceu && modo === "normal" && b.id !== "surpresa" && !rec(b.id, "especialista");
    var trofeu = !venceu ? "" : modo === "normal" ? [1, 2, 3].map(function (i) { return img(est >= i ? "estrela" : "vazia"); }).join("") : img(modo === "especialista" ? "raio" : "dupla");
    trocar("fim", '<div class="resultado painel ' + (venceu ? "venceu" : "perdeu") + '"><h1>' + (venceu ? "BOMBA DESARMADA" : "A BOMBA EXPLODIU") + "</h1>" + (trofeu ? '<div class="trofeu">' + trofeu + "</div>" : "") +
      '<p class="caso">' + (venceu ? "" : J.causa === "tempo" ? "O tempo acabou. " : "") + esc(venceu ? b.salvo : b.boom) + "</p>" + (dep !== pat ? '<p class="promo">Nova patente: ' + dep + "</p>" : "") +
      '<div class="nums"><div><b>' + fmt(total) + "</b>PONTOS" + (novo ? " · RECORDE" : "") + "</div><div><b>" + J.primeira + "/" + m.n + "</b>DE PRIMEIRA</div><div><b>" + J.maior + "</b>MAIOR COMBO</div><div><b>" + (venceu ? relogio(tempo) : "00:00") + "</b>TEMPO RESTANTE</div></div>" +
      (J.rever.length ? '<h2>PARA REVISAR</h2><div class="rever">' + J.rever.map(function (q) { return '<article><p class="rp">' + esc(q.p) + '</p><p class="rr">' + esc(q.r) + "</p><p>" + esc(q.e) + "</p><small>Ficha: " + esc(q.f) + "</small></article>"; }).join("") + "</div>" : "") +
      '<div class="fins"><button id="r-de" class="btn' + (sim ? " sec" : "") + '" type="button">JOGAR DE NOVO</button>' + (sim ? '<button id="r-es" class="btn" type="button">MODO ESPECIALISTA</button>' : "") + '<button id="r-ma" class="btn sec" type="button">OUTRA BOMBA</button></div></div>', b.area);
    E.modo = "fim"; E.cliente = clienteDe(b); S.tema("menu"); if (dep !== pat) S.vitoria(); else if (!venceu) S.fimFraco();
    aviso((venceu ? "Bomba desarmada. " : "A bomba explodiu. ") + fmt(total) + " pontos.");
    clicar("#r-de", function () { comecar(b, modo); }); clicar("#r-es", function () { comecar(b, "especialista"); }); clicar("#r-ma", function () { S.clique(); mapa(); });
  }

  /* ---------- Pausa, falas, teclado e laço ---------- */
  function pausar() {
    if (tela !== "jogo" || !J || J.fim || J.pausa) return;
    J.pausa = true; $("#bomba").classList.add("oculta"); S.clique();
    abrir('<h2>PAUSA</h2><p>O relógio está parado e a etapa fica escondida.</p><button id="p-c" class="btn" type="button">CONTINUAR</button><button id="p-r" class="btn sec" type="button">REINICIAR</button><button id="p-s" class="btn sec" type="button">SAIR</button>');
    $("#p-c").focus(); clicar("#p-c", retomar); clicar("#p-r", function () { comecar(J.b, J.modo); }); clicar("#p-s", function () { S.clique(); mapa(); });
  }
  function retomar() { if (!J || !J.pausa) return; J.pausa = false; $("#bomba").classList.remove("oculta"); fechar(); S.clique(); }
  function calar() { clearTimeout(timerFala); $("#fala").hidden = true; }
  function falar(k) {
    var p = C.posCliente(), f = $("#fala"); calar(); if (!p) return;
    f.textContent = um(FALAS[k]); f.style.maxWidth = Math.min(210, p.w - 16) + "px"; f.style.left = p.x + "px"; f.style.top = p.y + "px"; f.hidden = false; timerFala = setTimeout(calar, 2600);
  }
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("[data-som]"); if (!b) return;
    S.destravar(); if (b.dataset.som === "musica") S.alternarMusica(); else S.alternarMudo(); pintarSom();
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") { if (J && J.pausa) retomar(); else if (tela === "jogo") pausar(); else if (!jan.hidden) { var v = $("#ch-x, #d-x, #c-ok"); if (v) v.click(); } return; }
    if (e.ctrlKey || e.altKey || e.metaKey || e.repeat || !jan.hidden || tela !== "jogo" || !J || J.fim) return;
    if (/^[1-9]$/.test(e.key)) { S.destravar(); tocar(+e.key - 1); }
    else if (e.key === "Backspace") { e.preventDefault(); limpar(false); }
    else if (e.key === "Enter") {
      var a = document.activeElement; if (a && a.closest && a.closest(".hud, #modulo [data-o]:not(:disabled), #a-limpa")) return;
      e.preventDefault(); if (J.enter) J.enter(); else confirmar();
    }
  });
  document.addEventListener("visibilitychange", function () { if (document.hidden) pausar(); });
  document.addEventListener("pointerdown", function () { S.destravar(); }, { once: true });

  var ult = 0;
  function passo(dt) {
    if (!J || J.parado || J.pausa || J.fim || tela !== "jogo") return;
    J.usado += dt; J.resta -= dt * J.vel; var urg = J.resta <= 30;
    if (urg && !E.urgente) { E.cli = "panico"; S.alarme(); falar("urgente"); }
    E.urgente = urg; if (!urg && E.cli === "panico") E.cli = "nervoso";
    J.bip -= dt * J.vel; if (J.bip <= 0) { J.bip = J.resta < 10 ? 0.5 : 1; S.bipe(urg); }
    if (J.resta <= 0) { J.resta = 0; detonar("tempo"); return; }
    E.relogio = relogio(J.resta);
  }
  function tensao() {
    if (tela !== "jogo" || !J || J.fim) return;
    S.tensao(J.pausa || J.parado ? 0 : J.resta <= 30 ? 3 : J.erros || J.resta <= J.m.tempo / 2 ? 2 : 1, J.vel);
  }
  function andar() { var agora = performance.now(), dt = Math.min(1, (agora - ult) / 1000); ult = agora; passo(dt); tensao(); C.quadro(Math.min(0.1, dt)); }
  function laco() { andar(); requestAnimationFrame(laco); }
  setInterval(function () { if (!document.hidden && performance.now() - ult > 180) andar(); }, 100);

  C.iniciar(); document.documentElement.style.setProperty("--alicate", "url(" + C.cursorAlicate() + ") 2 2, pointer");
  ult = performance.now(); menu(); requestAnimationFrame(laco);
  if (url.get("teste")) window.TESTE = { J: function () { return J; }, P: P, E: E, MODOS: MODOS, comecar: comecar, bombas: B, surpresa: SURPRESA, tela: function () { return tela; }, passo: passo };
})();
