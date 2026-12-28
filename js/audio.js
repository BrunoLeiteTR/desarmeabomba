(function () {
  var ctx = null;
  function lerBool(k, d) { try { var v = localStorage.getItem(k); return v === null ? d : v === "1"; } catch (e) { return d; } }
  function gravar(k, v) { try { localStorage.setItem(k, v ? "1" : "0"); } catch (e) {} }
  var mudo = lerBool("bomba-mudo", false);
  var musicaLigada = lerBool("bomba-musica", true);

  function garantir() {
    if (!ctx) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === "suspended" && !document.hidden) ctx.resume();
    return ctx;
  }

  function tom(freq, inicio, dur, tipo, vol) {
    var c = garantir();
    if (!c || mudo) return;
    var t0 = c.currentTime + inicio;
    var osc = c.createOscillator();
    var g = c.createGain();
    osc.type = tipo || "square";
    osc.frequency.setValueAtTime(freq, t0);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol || 0.08, t0 + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g);
    g.connect(c.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  function deslizar(f1, f2, inicio, dur, tipo, vol) {
    var c = garantir();
    if (!c || mudo) return;
    var t0 = c.currentTime + inicio;
    var osc = c.createOscillator();
    var g = c.createGain();
    osc.type = tipo || "sawtooth";
    osc.frequency.setValueAtTime(f1, t0);
    osc.frequency.exponentialRampToValueAtTime(f2, t0 + dur);
    g.gain.setValueAtTime(vol || 0.09, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g);
    g.connect(c.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  function hz(m) { return 440 * Math.pow(2, (m - 69) / 12); }

  // Trilhas da partida: tom = nota mais grave; graus = acorde de cada um dos 8 compassos.
  var TEMAS = {
    menu: { bpm: 84, ganho: 0.21, acordes: [[52, 55, 59, 64], [48, 52, 55, 60], [45, 48, 52, 57], [47, 51, 54, 59]], baixo: [40, 36, 33, 35] },
    folha: { acao: true, bpm: 132, ganho: 0.54, tom: 40, graus: [0, 0, 1, 0, 0, 3, 1, -5], frase: [2, 1, 0, 1, 2, 3] },
    fiscal: { acao: true, bpm: 136, ganho: 0.54, tom: 42, graus: [0, 0, -4, -2, 0, 0, -4, -1], frase: [0, 1, 2, 3, 2, 1] },
    contabil: { acao: true, bpm: 128, ganho: 0.54, tom: 38, graus: [0, 0, 0, 1, -4, -4, -2, -1], frase: [3, 2, 1, 2, 0, 1] },
    geral: { acao: true, bpm: 140, ganho: 0.54, tom: 41, graus: [0, 1, 0, -1, 0, 3, 1, -5], frase: [2, 3, 1, 2, 0, 2] }
  };
  ["folha", "fiscal", "contabil", "geral"].forEach(function (a) {
    TEMAS[a + "-especialista"] = Object.assign({}, TEMAS[a], { bpm: TEMAS[a].bpm + 20 });
  });

  var ruidoBuf = new WeakMap();
  function bufferRuido(c) {
    var b = ruidoBuf.get(c);
    if (!b) {
      b = c.createBuffer(1, c.sampleRate * 2, c.sampleRate);
      var d = b.getChannelData(0);
      for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      ruidoBuf.set(c, b);
    }
    return b;
  }
  var impulsoBuf = new WeakMap();
  function impulso(c) {
    var b = impulsoBuf.get(c);
    if (!b) {
      var len = Math.floor(c.sampleRate * 1.8);
      b = c.createBuffer(2, len, c.sampleRate);
      for (var ch = 0; ch < 2; ch++) {
        var d = b.getChannelData(ch);
        for (var i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6);
      }
      impulsoBuf.set(c, b);
    }
    return b;
  }

  function sinte(c, bus, freq, t, dur, vol, o) {
    var f = c.createBiquadFilter();
    f.type = "lowpass";
    f.Q.value = o.q || 3;
    f.frequency.setValueAtTime(o.f0, t);
    f.frequency.exponentialRampToValueAtTime(Math.max(80, o.f1), t + dur * (o.fdur || 0.8));
    var g = c.createGain();
    var atk = o.atk || 0.006;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + atk);
    if (o.sustenta) g.gain.setValueAtTime(vol, t + Math.max(atk, dur - (o.rel || 0.3)));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    f.connect(g);
    g.connect(bus);
    [-1, 1].forEach(function (lado) {
      var os = c.createOscillator();
      os.type = o.tipo || "sawtooth";
      os.frequency.setValueAtTime(freq, t);
      os.detune.value = lado * (o.det || 8);
      os.connect(f);
      os.start(t);
      os.stop(t + dur + 0.05);
    });
  }

  function nota(c, bus, tipo, freq, t, dur, vol) {
    var o = c.createOscillator();
    var g = c.createGain();
    o.type = tipo;
    o.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g);
    g.connect(bus);
    o.start(t);
    o.stop(t + dur + 0.03);
  }

  function bumbo(c, bus, t, vol) {
    var o = c.createOscillator();
    var g = c.createGain();
    o.type = "sine";
    o.frequency.setValueAtTime(140, t);
    o.frequency.exponentialRampToValueAtTime(46, t + 0.1);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
    o.connect(g);
    g.connect(bus);
    o.start(t);
    o.stop(t + 0.25);
  }

  function ruido(c, bus, t, dur, vol, tipoFiltro, freqFiltro) {
    var s = c.createBufferSource();
    s.buffer = bufferRuido(c);
    var f = c.createBiquadFilter();
    f.type = tipoFiltro;
    f.frequency.value = freqFiltro;
    var g = c.createGain();
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f);
    f.connect(g);
    g.connect(bus);
    s.start(t, Math.random());
    s.stop(t + dur + 0.02);
  }

  var eco = null;
  function ecoDe(c, destino) {
    if (!eco || eco.context !== c) {
      eco = c.createConvolver();
      eco.buffer = impulso(c);
      var g = c.createGain();
      g.gain.value = 0.3;
      eco.connect(g);
      g.connect(destino);
    }
    return eco;
  }

  function criarBus(c, destino, tema) {
    var entrada = c.createGain();
    var filtro = c.createBiquadFilter();
    filtro.type = "lowpass";
    filtro.frequency.value = TEMAS[tema].acao ? FILTRO[0] : 5200;
    var master = c.createGain();
    var atraso = c.createDelay(1.5);
    atraso.delayTime.value = (60 / TEMAS[tema].bpm) * 0.75;
    var realim = c.createGain();
    realim.gain.value = 0.3;
    var wetAtraso = c.createGain();
    wetAtraso.gain.value = 0.26;
    entrada.connect(filtro);
    filtro.connect(master);
    filtro.connect(atraso);
    atraso.connect(realim);
    realim.connect(atraso);
    atraso.connect(wetAtraso);
    wetAtraso.connect(master);
    master.connect(ecoDe(c, destino));
    master.connect(destino);
    return { entrada: entrada, filtro: filtro, gain: master, nos: [entrada, filtro, master, atraso, realim, wetAtraso] };
  }

  function agendarPasso(c, bus, tema, passo, t, dp) {
    if (TEMAS[tema].acao) acao(c, bus.entrada, TEMAS[tema], passo, t, dp);
    else calma(c, bus.entrada, TEMAS[tema], passo, t, dp);
  }

  function calma(c, b, T, passo, t, dp) {
    var G = T.ganho, s = passo % 16, barra = dp * 16;
    var compasso = Math.floor(passo / 16) % 4, acorde = T.acordes[compasso];
    if (s === 0) {
      [0, 1, 2].forEach(function (k) { sinte(c, b, hz(acorde[k] + 12), t, barra * 1.02, 0.05 * G, { f0: 700, f1: 1500, fdur: 1, q: 1, atk: 0.9, rel: 0.8, sustenta: true, det: 9 }); });
      sinte(c, b, hz(T.baixo[compasso]), t, barra, 0.17 * G, { f0: 260, f1: 200, q: 1, atk: 0.05, rel: 0.6, sustenta: true, det: 5 });
      bumbo(c, b, t, 0.16 * G);
    }
    if (s % 2 === 0) {
      var idx = [0, 1, 2, 3, 2, 1, 3, 2][s / 2];
      sinte(c, b, hz(acorde[idx] + 12), t, dp * 3.2, (s % 8 === 0 ? 0.095 : 0.07) * G, { f0: 2600, f1: 520, fdur: 0.7, q: 5, det: 7 });
    }
  }

  // Níveis: 0 lendo a explicação · 1 em jogo · 2 metade do tempo ou já errou · 3 últimos segundos.
  var FILTRO = [1300, 4600, 6200, 8500];
  var GRAVE = [0, 0, 12, 0, 0, 12, 0, 0, 12, 0, 0, 12, 0, 0, 12, 10];
  var GOLPES = [0, 3, 6, 10];
  var RITMO = [0, 3, 6, 8, 11, 14];
  function acao(c, b, T, passo, t, dp) {
    var G = T.ganho, s = passo % 16, bar = Math.floor(passo / 16) % 8, volta = Math.floor(passo / 128) % 2, barra = dp * 16;
    if (s % 4 === 0) M.nivel = M.alvo;
    if (s === 0) M.sobe = M.nivel === 3 ? 2 : 0;
    if (M.nivel === 3) G *= 1.15;
    var L = M.nivel, grau = T.graus[bar], r = T.tom + grau + M.sobe;
    var ac = grau === 0 ? [0, 3, 7, 12] : grau === -1 ? [0, 3, 6, 12] : [0, 4, 7, 12];

    if (L === 0) {
      if (s % 2 === 0) sinte(c, b, hz(r), t, dp * 1.5, (s % 8 === 0 ? 0.2 : 0.13) * G, { f0: 420, f1: 130, fdur: 0.6, q: 4, atk: 0.004, det: 4 });
      if (s === 0 || s === 3) bumbo(c, b, t, (s ? 0.2 : 0.3) * G);
      if (s === 0) [0, 1, 2].forEach(function (k) { sinte(c, b, hz(r + 12 + ac[k]), t, barra, 0.028 * G, { f0: 500, f1: 1000, fdur: 1, q: 1, atk: 0.3, rel: 0.4, sustenta: true, det: 10 }); });
      if (s % 4 === 0) ruido(c, b, t, 0.03, 0.03 * G, "highpass", 7000);
      return;
    }

    var forte = s % 8 === 0 || GOLPES.indexOf(s) >= 0;
    sinte(c, b, hz(r + GRAVE[s]), t, dp * 0.92, (forte ? 0.25 : 0.17) * G, { f0: forte ? 1300 : 800, f1: 170, fdur: 0.6, q: 7, atk: 0.003, det: 5 });

    if (s % 4 === 0) bumbo(c, b, t, 0.46 * G);
    if (L >= 2 && (s === 7 || s === 14)) bumbo(c, b, t, 0.3 * G);
    if (s === 4 || s === 12) { ruido(c, b, t, 0.16, 0.24 * G, "bandpass", 1900); nota(c, b, "triangle", 200, t, 0.11, 0.13 * G); }
    if (bar === 7 && s >= (L >= 2 ? 8 : 12)) ruido(c, b, t, 0.09, (0.08 + (s - 8) * 0.018) * G, "bandpass", 1500 + s * 70);
    if (L >= 2 || s % 2 === 0) ruido(c, b, t, s % 4 === 2 ? 0.06 : 0.025, (s % 4 === 2 ? 0.075 : 0.04) * G, "highpass", 8000);

    if (GOLPES.indexOf(s) >= 0 && (L >= 2 || bar % 2 === 0)) [0, 1, 2].forEach(function (k) { sinte(c, b, hz(r + 12 + ac[k]), t, dp * 1.7, 0.062 * G, { f0: 3200, f1: 600, fdur: 0.5, q: 2, atk: 0.004, det: 12 }); });

    if (L >= 2 || bar >= 4) sinte(c, b, hz(r + 24 + ac[[0, 1, 2, 1, 3, 1, 2, 1][s % 8]]), t, dp * 0.85, 0.045 * G, { tipo: "square", f0: 3400, f1: 900, fdur: 0.5, q: 4, det: 5 });

    var n = RITMO.indexOf(s);
    if (n >= 0 && (volta === 1 || L >= 2) && bar % 4 !== 3) sinte(c, b, hz(r + 24 + ac[T.frase[bar % 2 ? 5 - n : n]]), t, dp * (n === 5 ? 1.8 : 2.4), 0.085 * G, { f0: 4200, f1: 1300, fdur: 0.7, q: 2, atk: 0.006, det: 9 });

    if (L === 3 && s % 2 === 0) nota(c, b, "square", hz(T.tom + M.sobe + 36 + (s % 4 ? 1 : 0)), t, dp * 1.6, 0.04 * G);
  }

  var M = { tema: null, pedido: null, bus: null, passo: 0, proximo: 0, timer: null, volume: 0.4, alvo: 0, nivel: 0, sobe: 0, vel: 1 };

  function duracaoPasso(tema) {
    var T = TEMAS[tema], bpm = T.bpm;
    if (T.acao) bpm *= (1 + (M.vel - 1) * 0.16) * (M.nivel === 3 ? 1.08 : 1);
    return 60 / bpm / 4;
  }

  function tique() {
    if (!ctx || !M.bus || !M.tema || ctx.state !== "running") return;
    while (M.proximo < ctx.currentTime + 0.3) {
      var dp = duracaoPasso(M.tema);
      agendarPasso(ctx, M.bus, M.tema, M.passo, M.proximo, dp);
      M.proximo += dp;
      M.passo++;
    }
  }

  function aplicarFiltro() {
    if (!M.bus || !ctx || !TEMAS[M.tema].acao) return;
    M.bus.filtro.frequency.setTargetAtTime(FILTRO[M.alvo], ctx.currentTime, 0.18);
  }

  function pararMusica() {
    if (M.timer) { clearInterval(M.timer); M.timer = null; }
    if (M.bus && ctx) {
      var antigo = M.bus;
      var agora = ctx.currentTime;
      antigo.gain.gain.cancelScheduledValues(agora);
      antigo.gain.gain.setValueAtTime(antigo.gain.gain.value, agora);
      antigo.gain.gain.linearRampToValueAtTime(0.0001, agora + 0.5);
      setTimeout(function () { antigo.nos.forEach(function (n) { try { n.disconnect(); } catch (e) {} }); }, 1000);
    }
    M.bus = null;
    M.tema = null;
  }

  function iniciarMusica(tema) {
    var c = ctx;
    if (!c || !musicaLigada) return;
    pararMusica();
    M.bus = criarBus(c, c.destination, tema);
    M.bus.gain.gain.setValueAtTime(0.0001, c.currentTime);
    M.bus.gain.gain.linearRampToValueAtTime(M.volume, c.currentTime + 0.8);
    M.tema = tema;
    M.passo = 0;
    M.nivel = 0;
    M.sobe = 0;
    M.proximo = c.currentTime + 0.06;
    M.timer = setInterval(tique, 40);
    aplicarFiltro();
    tique();
  }

  function aplicarTema() {
    if (!ctx || ctx.state !== "running") return;
    if (!musicaLigada) { pararMusica(); return; }
    if (M.pedido && M.pedido !== M.tema) iniciarMusica(M.pedido);
  }

  var amb = { src: null, gain: null, ligado: false };
  function ligarAmbiente() {
    var c = garantir();
    if (!c || amb.src || mudo) return;
    var s = c.createBufferSource();
    s.buffer = bufferRuido(c);
    s.loop = true;
    var f = c.createBiquadFilter();
    f.type = "lowpass";
    f.frequency.value = 380;
    var g = c.createGain();
    g.gain.setValueAtTime(0.0001, c.currentTime);
    g.gain.linearRampToValueAtTime(0.05, c.currentTime + 1.2);
    s.connect(f); f.connect(g); g.connect(c.destination);
    s.start();
    amb.src = s; amb.gain = g;
  }
  function desligarAmbiente() {
    if (!amb.src || !ctx) return;
    var s = amb.src, g = amb.gain;
    g.gain.cancelScheduledValues(ctx.currentTime);
    g.gain.setValueAtTime(g.gain.value, ctx.currentTime);
    g.gain.linearRampToValueAtTime(0.0001, ctx.currentTime + 0.6);
    setTimeout(function () { try { s.stop(); } catch (e) {} }, 800);
    amb.src = null; amb.gain = null;
  }

  var VOZES = {
    insegura: { tipo: "sine", min: 380, max: 470, dur: 0.06, vol: 0.05, f: 2200 },
    comparador: { tipo: "square", min: 150, max: 205, dur: 0.055, vol: 0.03, f: 1300 },
    apressada: { tipo: "triangle", min: 470, max: 600, dur: 0.035, vol: 0.05, f: 3000 },
    curioso: { tipo: "sine", min: 290, max: 420, dur: 0.05, vol: 0.055, f: 2600 },
    tecnico: { tipo: "triangle", min: 260, max: 320, dur: 0.045, vol: 0.035, f: 1800 }
  };

  document.addEventListener("visibilitychange", function () {
    if (!ctx) return;
    if (document.hidden) ctx.suspend();
    else ctx.resume().then(aplicarTema);
  });

  window.Som = {
    destravar: function () {
      var c = garantir();
      if (c && c.state !== "running") c.resume().then(aplicarTema);
      else aplicarTema();
    },
    estaMudo: function () { return mudo; },
    alternarMudo: function () {
      mudo = !mudo;
      gravar("bomba-mudo", mudo);
      if (mudo) desligarAmbiente(); else if (amb.ligado) ligarAmbiente();
      if (!mudo) this.clique();
      return mudo;
    },
    musicaLigada: function () { return musicaLigada; },
    alternarMusica: function () {
      musicaLigada = !musicaLigada;
      gravar("bomba-musica", musicaLigada);
      garantir();
      if (musicaLigada) aplicarTema(); else pararMusica();
      return musicaLigada;
    },
    tema: function (nome) { M.pedido = nome; aplicarTema(); },
    tensao: function (nivel, vel) {
      M.vel = vel || 1;
      if (nivel === M.alvo) return;
      M.alvo = nivel;
      aplicarFiltro();
    },
    ambiente: function (sim) { amb.ligado = !!sim; if (sim) ligarAmbiente(); else desligarAmbiente(); },
    voz: function (perfil) {
      var v = VOZES[perfil] || VOZES.tecnico;
      var c = garantir();
      if (!c || mudo) return;
      var t = c.currentTime;
      var o = c.createOscillator();
      var f = c.createBiquadFilter();
      var g = c.createGain();
      o.type = v.tipo;
      o.frequency.setValueAtTime(v.min + Math.random() * (v.max - v.min), t);
      f.type = "lowpass";
      f.frequency.value = v.f;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(v.vol, t + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, t + v.dur);
      o.connect(f); f.connect(g); g.connect(c.destination);
      o.start(t); o.stop(t + v.dur + 0.02);
    },
    corte: function () { var c = garantir(); if (!c || mudo) return; ruido(c, c.destination, c.currentTime, 0.05, 0.25, "highpass", 3000); tom(1800, 0.03, 0.05, "square", 0.05); tom(900, 0.06, 0.05, "square", 0.05); },
    plugue: function (i) { tom(392 + (i || 0) * 70, 0, 0.05, "square", 0.05); tom(784 + (i || 0) * 90, 0.05, 0.08, "square", 0.045); },
    alavanca: function () { tom(220, 0, 0.04, "square", 0.07); tom(330, 0.04, 0.05, "square", 0.06); },
    tecla: function () { tom(1175, 0, 0.05, "square", 0.045); },
    curto: function () { var c = garantir(); if (!c || mudo) return; [0, 0.09, 0.2].forEach(function (d) { ruido(c, c.destination, c.currentTime + d, 0.08, 0.22, "bandpass", 2600); }); deslizar(420, 70, 0, 0.45, "sawtooth", 0.09); },
    bipe: function (urgente) { tom(urgente ? 1480 : 980, 0, 0.045, "square", urgente ? 0.05 : 0.022); },
    disparada: function () { for (var i = 0, d = 0; i < 12; i++) { tom(1200 + i * 60, d, 0.05, "square", 0.06); d += 0.16 - i * 0.011; } },
    explosao: function () {
      var c = garantir(); if (!c || mudo) return; var t = c.currentTime;
      ruido(c, c.destination, t, 0.35, 0.5, "lowpass", 2600); ruido(c, c.destination, t + 0.03, 1.5, 0.5, "lowpass", 420);
      deslizar(190, 28, 0, 1.1, "square", 0.16); deslizar(90, 24, 0.05, 1.3, "triangle", 0.3);
    },
    desarmada: function () { deslizar(900, 160, 0, 0.35, "square", 0.05); [523, 659, 784, 1047, 1319, 1047, 1319, 1568].forEach(function (f, i) { tom(f, 0.42 + i * 0.11, 0.16, "square", 0.07); }); },
    clique: function () { tom(660, 0, 0.06, "square", 0.05); },
    marcar: function () { tom(880, 0, 0.05, "square", 0.05); tom(1320, 0.05, 0.06, "square", 0.04); },
    desmarcar: function () { tom(520, 0, 0.06, "square", 0.04); },
    ping: function () { tom(1568, 0, 0.09, "sine", 0.06); tom(2093, 0.07, 0.14, "sine", 0.05); },
    chamando: function () {
      [0, 1.2].forEach(function (t0) {
        tom(784, t0, 0.18, "sine", 0.07); tom(988, t0 + 0.2, 0.18, "sine", 0.07);
        tom(784, t0 + 0.4, 0.18, "sine", 0.07); tom(988, t0 + 0.6, 0.22, "sine", 0.07);
      });
    },
    entrou: function () { tom(523, 0, 0.12, "triangle", 0.08); tom(784, 0.1, 0.12, "triangle", 0.08); tom(1047, 0.2, 0.25, "triangle", 0.08); },
    iniciar: function () { tom(392, 0, 0.1, "square", 0.07); tom(523, 0.1, 0.1, "square", 0.07); tom(784, 0.2, 0.18, "square", 0.07); },
    bom: function (combo) {
      var base = 523 + Math.min(combo || 0, 6) * 40;
      tom(base, 0, 0.1, "square", 0.08); tom(base * 1.25, 0.09, 0.1, "square", 0.08); tom(base * 1.5, 0.18, 0.22, "square", 0.08);
    },
    ok: function () { tom(440, 0, 0.12, "triangle", 0.08); tom(494, 0.12, 0.18, "triangle", 0.08); },
    armadilha: function () { deslizar(300, 110, 0, 0.35, "sawtooth", 0.1); },
    tempoEsgotado: function () { deslizar(420, 160, 0, 0.18, "sawtooth", 0.08); deslizar(320, 90, 0.2, 0.3, "sawtooth", 0.08); },
    tique: function () { tom(880, 0, 0.04, "triangle", 0.06); },
    alarme: function () {
      deslizar(600, 900, 0, 0.25, "square", 0.05); deslizar(900, 600, 0.25, 0.25, "square", 0.05);
      deslizar(600, 900, 0.5, 0.25, "square", 0.05); deslizar(900, 600, 0.75, 0.3, "square", 0.05);
    },
    evitada: function () { [659, 784, 988, 1319].forEach(function (f, i) { tom(f, i * 0.09, 0.14, "square", 0.06); }); },
    sobe: function () { tom(988, 0, 0.05, "square", 0.035); tom(1319, 0.05, 0.07, "square", 0.035); },
    desce: function () { tom(330, 0, 0.07, "square", 0.04); tom(262, 0.06, 0.09, "square", 0.04); },
    vitoria: function () { [523, 659, 784, 1047, 784, 1047, 1319].forEach(function (f, i) { tom(f, i * 0.12, 0.16, "square", 0.07); }); },
    fimFraco: function () { tom(392, 0, 0.18, "triangle", 0.08); tom(330, 0.2, 0.18, "triangle", 0.08); tom(262, 0.4, 0.3, "triangle", 0.08); },
    saiu: function () { tom(784, 0, 0.12, "triangle", 0.07); tom(523, 0.12, 0.2, "triangle", 0.07); },
    momento: function (tipo) {
      if (tipo === "relampago") {
        [523, 659, 784, 1047, 1319, 1568].forEach(function (f, i) { tom(f, i * 0.05, 0.07, "square", 0.06); });
        deslizar(180, 2600, 0.3, 0.35, "sawtooth", 0.05);
        tom(2093, 0.66, 0.2, "square", 0.05);
      } else if (tipo === "duvida") {
        tom(440, 0, 0.16, "sine", 0.08);
        deslizar(520, 760, 0.18, 0.32, "sine", 0.07);
        tom(1319, 0.55, 0.3, "sine", 0.04);
      } else if (tipo === "crise") {
        this.alarme();
        deslizar(900, 120, 1.05, 0.5, "sawtooth", 0.06);
      } else {
        [523, 659, 784].forEach(function (f, i) { tom(f, i * 0.1, 0.22, "triangle", 0.08); });
        tom(1568, 0.32, 0.25, "sine", 0.04);
      }
    },
    relBom: function (combo) { var b = 880 + Math.min(combo || 0, 8) * 60; tom(b, 0, 0.06, "square", 0.06); tom(b * 1.5, 0.05, 0.1, "square", 0.06); },
    relErro: function () { tom(200, 0, 0.14, "square", 0.07); tom(150, 0.12, 0.2, "square", 0.07); }
  };
})();
