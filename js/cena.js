// Palco em pixel art: sala, bomba, relógio, fios, personagens, faíscas e explosão.
window.Cena = (function () {
  "use strict";
  var cv, cx, fv, fx, fundoCv, S = 3, W = 0, H = 0, piso = 0, t = 0;
  var calmo = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var E = { modo: "menu", area: "geral", tec: "parado", cli: "nervoso", cliente: null, relogio: "03:00", urgente: false, leds: [], falhas: 0, maxFalhas: 3, fios: [], cabos: [], tremor: 0, pinca: 0 };
  var part = [], bolas = [], clarao = 0, casa = null;

  var ACC = { folha: "#00e5ff", fiscal: "#ff2bd6", contabil: "#22d37a", geral: "#ff9a00" };
  var CORES = [["#ff3b5c", "#ff8a9d", "#9c1236"], ["#2f8bff", "#8ec2ff", "#12469c"], ["#ffc21a", "#ffe88a", "#a86400"], ["#22d37a", "#8af5bd", "#0b7a44"], ["#c05cff", "#e2b0ff", "#6a1fa0"]];

  function R(c, x, y, w, h) { cx.fillStyle = c; cx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }
  function caixa(x, y, w, h, c, claro, escuro) {
    R("#0d0722", x + 1, y - 1, w - 2, h + 2); R("#0d0722", x - 1, y + 1, w + 2, h - 2); R("#0d0722", x, y, w, h);
    R(c, x + 1, y, w - 2, h); R(c, x, y + 1, w, h - 2);
    if (claro) { R(claro, x + 1, y, w - 2, 1); R(claro, x, y + 1, 1, h - 2); }
    if (escuro) { R(escuro, x + 1, y + h - 1, w - 2, 1); R(escuro, x + w - 1, y + 1, 1, h - 2); }
  }
  function disco(c, x, y, r) {
    cx.fillStyle = c;
    for (var j = -r; j <= r; j += 2) { var m = Math.floor(Math.sqrt(Math.max(0, r * r - j * j)) / 2) * 2; if (m) cx.fillRect(Math.round(x - m), Math.round(y + j), m * 2, 2); }
  }
  function semente(n) { return function () { n = (n * 16807) % 2147483647; return n / 2147483647; }; }
  function mistura(a, b, k) {
    function p(h, i) { return parseInt(h.substr(i, 2), 16); }
    var s = "#"; [1, 3, 5].forEach(function (i) { s += ("0" + Math.round(p(a, i) + (p(b, i) - p(a, i)) * k).toString(16)).slice(-2); });
    return s;
  }
  function ret(el) {
    var r = el.getBoundingClientRect();
    return { x: Math.round(r.left / S), y: Math.round(r.top / S), w: Math.round(r.width / S), h: Math.round(r.height / S) };
  }

  /* ---------- Sala ---------- */
  function pintarFundo() {
    var tela = cx, rnd = semente(77), i, x, y;
    fundoCv = fundoCv || document.createElement("canvas");
    fundoCv.width = W; fundoCv.height = H; cx = fundoCv.getContext("2d");
    var ceu = ["#07071f", "#0d0a30", "#160d42", "#240f52", "#3a1260", "#5c1a6b", "#86246f"], fx1 = piso / ceu.length;
    for (i = 0; i < ceu.length; i++) {
      R(ceu[i], 0, i * fx1, W, fx1 + 1);
      if (i) for (x = 0; x < W; x += 2) { R(ceu[i], x, i * fx1 - 1, 1, 1); R(ceu[i], x + 1, i * fx1 - 3, 1, 1); R(ceu[i - 1], x, i * fx1 + 1, 1, 1); }
    }
    for (i = 0; i < W * piso / 420; i++) R(rnd() > 0.7 ? "#ffffff" : "#8f86d6", rnd() * W, rnd() * piso * 0.7, 1, 1);
    var raio = Math.min(W * 0.17, piso * 0.42), sy = piso * 0.66;
    for (y = -raio; y < raio; y++) {
      var k = (y + raio) / (raio * 2);
      if (k > 0.45 && Math.floor(y) % 7 < Math.floor(k * 4)) continue;
      var m = Math.sqrt(raio * raio - y * y);
      R(k < 0.5 ? mistura("#ffe14d", "#ff7a00", k * 2) : mistura("#ff7a00", "#ff2bd6", k * 2 - 1), W / 2 - m, sy + y, m * 2, 1);
    }
    [["#1d1150", 0.34, 0.24], ["#120a38", 0.2, 0.26]].forEach(function (c, n) {
      for (x = -6; x < W;) {
        var bw = 12 + rnd() * 20, bh = piso * (c[1] + rnd() * c[2]) * (0.75 + 0.5 * Math.abs(x / W - 0.5) * 2);
        R(c[0], x, piso - bh, bw, bh);
        if (rnd() > 0.6) R(c[0], x + bw / 2, piso - bh - 7, 1, 7);
        if (n) for (var a = x + 3; a < x + bw - 3; a += 4) for (var b = piso - bh + 4; b < piso - 4; b += 5) if (rnd() > 0.62) R(rnd() > 0.75 ? ACC[E.area] : "#ffb648", a, b, 2, 2);
        x += bw + (n ? 1 : -2);
      }
    });
    // Janelão
    R("#0b0726", 0, 0, W, 5); R("#2b1f6b", 0, 5, W, 2);
    var np = Math.max(1, Math.round(W / 210) * 2 - 1), vao = W / np;
    for (x = vao; x < W - 10; x += vao) { R("#0b0726", Math.round(x) - 3, 0, 6, piso); R("#2b1f6b", Math.round(x) - 3, 0, 1, piso); }
    R("#2b1f6b", 0, piso - 7, W, 2); R("#150d42", 0, piso - 5, W, 6);
    // Piso
    for (y = piso; y < H; y++) R(mistura("#1a0f4a", "#090522", (y - piso) / (H - piso)), 0, y, W, 1);
    for (i = 0; i < 9; i++) { y = piso + 2 + Math.pow(i / 9, 1.7) * (H - piso); R(i % 2 ? "#3a1a78" : "#33247c", 0, y, W, 1); }
    cx.fillStyle = "#3a1a78";
    for (i = -16; i <= 16; i++) for (y = piso + 2; y < H; y += 1) cx.fillRect(Math.round(W / 2 + i * (12 + (y - piso) * 0.9) * (W / 300)), y, 1, 1);
    moveis();
    cx = tela;
  }

  function papelada(x, y, n) { for (var i = 0; i < n; i++) { R(i % 3 ? "#d8d4f5" : "#a9a2da", x + (i % 2), y - i * 2, 13, 2); R("#7d74b8", x + (i % 2), y - i * 2 + 1, 13, 1); } }
  function moveis() {
    var y = piso + 5, a = ACC[E.area], i, j;
    if (E.area === "folha") {
      for (i = 0; i < 3; i++) { caixa(4 + i * 17, y - 62, 16, 62, "#2f3a86", "#5a6ad0", "#1a2358"); for (j = 0; j < 3; j++) R("#141b48", 8 + i * 17, y - 56 + j * 3, 8, 1); R(a, 16 + i * 17, y - 34, 1, 5); }
      caixa(W - 40, y - 92, 26, 30, "#3a3180", "#6f63c8", "#1f1850"); R("#0b0826", W - 36, y - 88, 18, 9); R(a, W - 34, y - 86, 3, 5); R(a, W - 29, y - 86, 3, 5); R(a, W - 24, y - 86, 3, 5);
      R("#d8d4f5", W - 33, y - 74, 12, 8); R("#7d74b8", W - 31, y - 72, 8, 1); R("#7d74b8", W - 31, y - 70, 6, 1);
    } else if (E.area === "fiscal") {
      caixa(4, y - 54, 30, 54, "#5a2a78", "#9a56c4", "#34154c");
      for (i = 0; i < 3; i++) { caixa(7, y - 50 + i * 17, 24, 14, "#6d3690", "#b06ae0", "#40195c"); R(a, 16, y - 45 + i * 17, 6, 2); }
      papelada(10, y - 57, 7);
      caixa(W - 34, y - 22, 28, 22, "#a86a2c", "#d99a50", "#6b3d12"); R("#e8c48a", W - 22, y - 22, 4, 22); caixa(W - 30, y - 40, 22, 17, "#b87634", "#e0a45a", "#74440f"); R("#e8c48a", W - 21, y - 40, 4, 17);
      papelada(W - 27, y - 43, 5);
    } else if (E.area === "contabil") {
      caixa(5, y - 46, 40, 44, "#3d4a5c", "#76889e", "#202a38"); caixa(10, y - 41, 30, 34, "#4b5b70", "#8396ae", "#2a3646"); disco("#202a38", 25, y - 24, 8); disco(a, 25, y - 24, 4); R("#c8d4e2", 24, y - 33, 2, 18); R("#c8d4e2", 16, y - 25, 18, 2);
      caixa(W - 46, y - 96, 40, 32, "#e9e6ff", "#ffffff", "#9d95d2"); [8, 13, 10, 18, 22].forEach(function (h, k) { R(k % 2 ? "#22d37a" : "#2f8bff", W - 42 + k * 7, y - 68 - h, 5, h); });
    } else {
      caixa(5, y - 40, 34, 40, "#8f2a1c", "#ff7a4d", "#541008"); R("#ffe14d", 10, y - 34, 24, 4); R("#ffe14d", 20, y - 26, 4, 18); R("#ffe14d", 13, y - 19, 18, 4);
      caixa(W - 38, y - 30, 32, 30, "#2f3a86", "#5a6ad0", "#1a2358"); R("#0b0826", W - 34, y - 26, 24, 12); R("#ff9a00", W - 32, y - 22, 6, 2); R("#ff9a00", W - 24, y - 20, 10, 2);
    }
  }

  /* ---------- Personagens ---------- */
  function tecnico(x, y, est) {
    var b = est === "festa" ? -Math.abs(Math.sin(t * 7)) * 7 : Math.round(Math.sin(t * 2.4) * 0.8), treme = est === "susto" ? (Math.floor(t * 20) % 2) : 0;
    var suja = est === "fuligem", c = suja ? "#6b4a3a" : "#ff8a1f", cl = suja ? "#8d6a55" : "#ffc062", es = suja ? "#3d2820" : "#b84c00", pd = suja ? "#2c2230" : "#3b2a6f";
    R("rgba(0,0,0,.45)", x + 5, y - 2, 36, 4);
    x += treme; y += b;
    caixa(x + 11, y - 20, 11, 17, c, cl, es); caixa(x + 24, y - 20, 11, 17, c, cl, es); R(pd, x + 12, y - 14, 9, 4); R(pd, x + 25, y - 14, 9, 4);
    caixa(x + 8, y - 5, 15, 6, "#241a50", "#4a3b92", "#120a30"); caixa(x + 24, y - 5, 15, 6, "#241a50", "#4a3b92", "#120a30");
    if (est === "festa") { caixa(x - 1, y - 62, 9, 24, c, cl, es); caixa(x - 1, y - 68, 9, 8, pd, "#6a55b8"); }
    else { caixa(x + 1, y - 44, 9, 20, c, cl, es); caixa(x + 1, y - 26, 9, 8, pd, "#6a55b8"); }
    caixa(x + 7, y - 46, 32, 28, c, cl, es); R(pd, x + 13, y - 42, 20, 17); R("#5a47a8", x + 13, y - 42, 20, 1);
    [[4, 0, 4], [3, 2, 4], [2, 4, 7], [4, 6, 4], [3, 8, 4], [2, 10, 2]].forEach(function (l) { R("#ffe14d", x + 18 + l[0], y - 40 + l[1], l[2], 2); });
    R(es, x + 8, y - 21, 30, 2); R("#ffe14d", x + 21, y - 22, 4, 4);
    caixa(x + 6, y - 51, 34, 7, pd, "#6a55b8", "#1c1240");
    caixa(x + 9, y - 74, 28, 25, c, cl, es); R(cl, x + 13, y - 72, 8, 2); caixa(x + 14, y - 67, 22, 14, "#0d0722");
    R(suja ? "#5a4034" : "#e9b48a", x + 15, y - 66, 20, 12); R(suja ? "#3f2c24" : "#c98e66", x + 15, y - 56, 20, 2);
    var pisca = (t % 3.4) < 0.12, ox = est === "trabalha" || est === "parado" ? 1 : 0;
    [20, 29].forEach(function (e) {
      if (pisca) R("#2a1424", x + e, y - 61, 3, 1);
      else if (est === "susto" || suja) { R("#ffffff", x + e - 1, y - 64, 5, 5); R("#0d0722", x + e + 1, y - 62, 2, 2); }
      else if (est === "festa") { R("#2a1424", x + e, y - 62, 3, 1); R("#2a1424", x + e - 1, y - 61, 1, 1); R("#2a1424", x + e + 3, y - 61, 1, 1); }
      else R("#2a1424", x + e + ox, y - 63, 2, 4);
    });
    if (est === "festa") { R("#7a2030", x + 23, y - 58, 7, 2); R("#ffffff", x + 24, y - 58, 5, 1); }
    else if (est === "susto" || suja) R("#7a2030", x + 24, y - 58, 4, 3);
    else R("#7a3a30", x + 24, y - 57, 5, 1);
    R("rgba(150,240,255,.55)", x + 16, y - 65, 2, 7); R("rgba(150,240,255,.35)", x + 19, y - 65, 1, 5);
    if (est === "festa") { caixa(x + 38, y - 62, 9, 24, c, cl, es); caixa(x + 38, y - 68, 9, 8, pd, "#6a55b8"); }
    else if (suja) { caixa(x + 36, y - 44, 9, 20, c, cl, es); caixa(x + 36, y - 26, 9, 8, pd, "#6a55b8"); }
    else {
      var av = Math.round(E.pinca * 6);
      caixa(x + 34 + av, y - 42, 16, 8, c, cl, es); caixa(x + 48 + av, y - 43, 8, 10, pd, "#6a55b8");
      var ab = E.pinca > 0.5 ? 0 : 2; R("#ff3b5c", x + 54 + av, y - 42, 5, 2); R("#ff3b5c", x + 54 + av, y - 36, 5, 2);
      R("#c8d4e2", x + 58 + av, y - 41, 3, 5); R("#eef4ff", x + 61 + av, y - 41 - ab, 6, 2); R("#8b9bb4", x + 61 + av, y - 38 + ab, 6, 2);
    }
    if (suja && Math.random() < 0.12) part.push({ x: x + 23, y: y - 76, vx: (Math.random() - 0.5) * 6, vy: -14, g: 0, v: 1.2, m: 1.2, c: "#6f6a80", s: 3 });
  }

  function cliente(x, y, est, A) {
    var suja = est === "fuligem", feliz = est === "feliz", b = feliz ? -Math.abs(Math.sin(t * 6 + 1)) * 5 : 0, tr = est === "panico" ? Math.floor(t * 18) % 2 : 0;
    var pele = suja ? "#5a4034" : A.pele, som = suja ? "#3f2c24" : mistura(A.pele, "#6a2a30", 0.3), ca = suja ? "#4a4450" : A.camisa, cl = mistura(ca, "#ffffff", 0.35), es = mistura(ca, "#0d0722", 0.45), cab = suja ? "#1c1420" : A.cabelo;
    R("rgba(0,0,0,.45)", x + 3, y - 2, 28, 4);
    x += tr; y += b;
    caixa(x + 8, y - 22, 8, 19, "#2b2a5c", "#4b4a92", "#15143a"); caixa(x + 18, y - 22, 8, 19, "#2b2a5c", "#4b4a92", "#15143a");
    caixa(x + 5, y - 4, 11, 5, "#1a1030", "#43306a"); caixa(x + 18, y - 4, 11, 5, "#1a1030", "#43306a");
    if (A.longo) caixa(x + 5, y - 66, 24, 28, cab, mistura(cab, "#ffffff", 0.2));
    caixa(x + 5, y - 45, 24, 25, ca, cl, es); R("#ffffff", x + 13, y - 45, 8, 4); R(suja ? "#2a2430" : A.gravata, x + 16, y - 42, 3, 14); R(suja ? "#2a2430" : A.gravata, x + 15, y - 34, 5, 6);
    if (feliz) { caixa(x - 2, y - 60, 6, 20, ca, cl, es); caixa(x - 2, y - 65, 6, 6, pele); caixa(x + 30, y - 60, 6, 20, ca, cl, es); caixa(x + 30, y - 65, 6, 6, pele); }
    else if (suja) { caixa(x - 1, y - 43, 6, 18, ca, cl, es); caixa(x - 1, y - 26, 6, 6, pele); caixa(x + 29, y - 43, 6, 18, ca, cl, es); caixa(x + 29, y - 26, 6, 6, pele); }
    else { caixa(x - 1, y - 43, 6, 12, ca, cl, es); caixa(x + 29, y - 43, 6, 12, ca, cl, es); caixa(x + 1, y - 50, 6, 11, pele, null, som); caixa(x + 27, y - 50, 6, 11, pele, null, som); }
    caixa(x + 7, y - 65, 20, 20, pele, mistura(pele, "#ffffff", 0.25), som); R(pele, x + 5, y - 57, 2, 5); R(pele, x + 27, y - 57, 2, 5);
    R(cab, x + 7, y - 69, 20, 6); R(cab, x + 6, y - 66, 3, A.longo ? 16 : 7); R(cab, x + 25, y - 66, 3, A.longo ? 16 : 7); R(mistura(cab, "#ffffff", 0.25), x + 10, y - 68, 8, 1);
    if (suja) [8, 13, 18, 23].forEach(function (k, i) { R(cab, x + k, y - 74 + (i % 2) * 2, 3, 7); });
    [12, 20].forEach(function (e, i) {
      if (feliz) { R("#1c0f28", x + e, y - 57, 3, 1); R("#1c0f28", x + e - 1, y - 56, 1, 1); R("#1c0f28", x + e + 3, y - 56, 1, 1); }
      else { R("#ffffff", x + e - 1, y - 59, 4, 5); R("#1c0f28", x + e - 1, y - 57, 2, 2); R(cab, x + e - 1, y - 62 + (i ? 1 : 0), 2, 1); R(cab, x + e + 1, y - 62 + (i ? 0 : 1), 2, 1); }
      if (A.oculos && !suja) { R("#ff2bd6", x + e - 2, y - 60, 6, 1); R("#ff2bd6", x + e - 2, y - 54, 6, 1); R("#ff2bd6", x + e - 2, y - 60, 1, 6); R("#ff2bd6", x + e + 3, y - 60, 1, 6); }
    });
    if (feliz) { R("#7a2030", x + 13, y - 51, 8, 3); R("#ffffff", x + 14, y - 51, 6, 1); }
    else { R("#7a2030", x + 13, y - 50, 2, 1); R("#7a2030", x + 15, y - 51, 2, 1); R("#7a2030", x + 17, y - 50, 2, 1); R("#7a2030", x + 19, y - 51, 2, 1); }
    if (!feliz && !suja) { var g = (t * (E.urgente ? 2 : 1)) % 1; R("#8ee9ff", x + 29, y - 66 + g * 12, 2, 3); if (E.urgente) R("#8ee9ff", x + 3, y - 64 + ((g + 0.5) % 1) * 12, 2, 3); }
    if (suja && Math.random() < 0.1) part.push({ x: x + 17, y: y - 74, vx: (Math.random() - 0.5) * 6, vy: -14, g: 0, v: 1.2, m: 1.2, c: "#6f6a80", s: 3 });
  }

  /* ---------- Bomba ---------- */
  var SEG = { 0: "abcdef", 1: "bc", 2: "abged", 3: "abgcd", 4: "fgbc", 5: "afgcd", 6: "afgedc", 7: "abc", 8: "abcdefg", 9: "abcdfg", "-": "g" };
  function digito(x, y, n, c, ap) {
    var P = { a: [2, 0, 8, 3], g: [2, 10, 8, 3], d: [2, 20, 8, 3], f: [0, 2, 3, 8], b: [9, 2, 3, 8], e: [0, 12, 3, 8], c: [9, 12, 3, 8] };
    for (var s in P) R((SEG[n] || "").indexOf(s) >= 0 ? c : ap, x + P[s][0], y + P[s][1], P[s][2], P[s][3]);
  }
  function mostrador(cxm, y) {
    var c = E.congelado ? "#22d37a" : E.urgente ? "#ff3b5c" : "#ffb000", ap = E.congelado ? "#08281a" : E.urgente ? "#2c0714" : "#2a1a06", s = E.relogio, w = 0, i;
    for (i = 0; i < s.length; i++) w += s[i] === ":" || s[i] === "," ? 6 : 15;
    var x = Math.round(cxm - w / 2) + 1;
    caixa(x - 6, y - 3, w + 9, 29, "#05030f", "#000000", "#4a4290");
    for (i = 0; i < s.length; i++) {
      if (s[i] === ":") { if (E.modo !== "jogo" || E.congelado || t % 1 < 0.6) { R(c, x, y + 6, 3, 3); R(c, x, y + 14, 3, 3); } x += 6; }
      else if (s[i] === ",") { R(c, x, y + 20, 3, 3); x += 6; }
      else { digito(x, y, s[i], c, ap); x += 15; }
    }
  }
  function bastao(x, y, h) {
    caixa(x, y, 14, h, "#d8283f", "#ff7a8a", "#8f1230"); R("#ff5a6e", x + 3, y + 1, 2, h - 2); R("#f7d9b0", x + 2, y, 10, 3); R("#b98f5c", x + 6, y - 3, 2, 4);
  }
  function lampada(x, y, c, acesa) {
    caixa(x, y, 8, 8, acesa ? c : "#1a143c", acesa ? "#ffffff" : "#3b3278", acesa ? mistura(c, "#0d0722", 0.5) : "#0d0722");
    if (acesa) { cx.globalAlpha = 0.22; R(c, x - 3, y - 3, 14, 14); cx.globalAlpha = 1; }
  }
  function carcaca() {
    var el = document.getElementById("bomba"); if (!el) return;
    var b = ret(el), m = ret(document.getElementById("modulo")), a = ACC[E.area], x, i;
    casa = b;
    var n = Math.floor((b.w - 16) / 17), ini = b.x + Math.round((b.w - n * 17) / 2) + 1;
    for (i = 0; i < n; i++) bastao(ini + i * 17, b.y - 15 - (i % 2) * 3, b.h + 23 + (i % 2) * 5);
    R("#1a1030", b.x + 4, b.y - 7, b.w - 8, 4); R("#3a2a5c", b.x + 4, b.y - 7, b.w - 8, 1);
    caixa(b.x, b.y, b.w, b.h, "#332c66", "#7d72cc", "#17123c"); caixa(b.x + 3, b.y + 3, b.w - 6, b.h - 6, "#2a2456", "#4b4290", "#1a1540");
    for (x = b.x + 15; x < b.x + b.w - 15; x += 1) for (i = 0; i < 4; i++) { cx.fillStyle = (x + i) % 12 < 6 ? "#ffc21a" : "#17123c"; cx.fillRect(x, b.y + b.h - 9 + i, 1, 1); }
    [[6, 6], [b.w - 11, 6], [6, b.h - 10], [b.w - 11, b.h - 10]].forEach(function (p) { caixa(b.x + p[0], b.y + p[1], 5, 5, "#8b83c8", "#d0caff", "#4b4290"); R("#332c66", b.x + p[0] + 1, b.y + p[1] + 2, 3, 1); });
    caixa(m.x, m.y, m.w, m.h, "#0b0826", "#000000", "#4b4290"); R(a, m.x + 2, m.y + 1, m.w - 4, 1); R(a, m.x + 2, m.y + m.h - 2, m.w - 4, 1);
    var rl = ret(document.getElementById("relogio")); mostrador(rl.x + rl.w / 2, rl.y + Math.round((rl.h - 23) / 2));
    var l = ret(document.getElementById("leds")), y = l.y + l.h - 10, passo = Math.min(13, Math.floor(l.w / Math.max(1, E.leds.length)));
    E.leds.forEach(function (s, k) {
      var c = s === "ok" ? "#22d37a" : s === "erro" ? "#ff3b5c" : "#ffe14d", on = s === "ok" || (s === "erro" && t % 0.8 < 0.5) || (s === "atual" && t % 0.6 < 0.4);
      lampada(l.x + k * passo + 1, y, c, on);
    });
    var f = ret(document.getElementById("falhas"));
    for (i = 0; i < E.maxFalhas; i++) lampada(f.x + f.w - 10 - (E.maxFalhas - 1 - i) * 13, y, "#ff3b5c", i < E.falhas);
    fios(m); cabos();
  }
  function trecho(x1, y1, x2, y2, c, barriga) {
    var n = Math.max(1, Math.abs(x2 - x1)), i, y;
    for (i = 0; i <= n; i++) { y = y1 + (y2 - y1) * i / n + Math.sin(i / n * Math.PI) * barriga; R("#0d0722", x1 + (x2 - x1) * i / n, y - 3, 1, 7); }
    for (i = 0; i <= n; i++) { y = y1 + (y2 - y1) * i / n + Math.sin(i / n * Math.PI) * barriga; var x = x1 + (x2 - x1) * i / n; R(c[0], x, y - 2, 1, 5); R(c[1], x, y - 1, 1, 1); R(c[2], x, y + 2, 1, 1); }
  }
  function fios(m) {
    E.fios.forEach(function (f, i) {
      var r = ret(f.el), y = r.y + Math.round(r.h / 2), c = CORES[i % CORES.length], e = m.x + 3, d = m.x + m.w - 4, bal = Math.sin(t * 2 + i) * 0.6;
      [e, d - 4].forEach(function (x) { caixa(x, y - 5, 5, 11, "#8b83c8", "#d0caff", "#4b4290"); });
      trecho(r.x + r.w, y, d - 5, y, c, 2 + bal);
      if (f.corte == null) trecho(e + 5, y, r.x, y, c, 2 + bal);
      else {
        var q = Math.min(1, (t - f.corte) * 5), meio = (e + 5 + r.x) / 2, v = Math.max(2, 4 * q);
        trecho(e + 5, y, meio - v, y + 5 * q, c, 0); trecho(meio + v, y + 6 * q, r.x, y, c, 0);
        R("#ffb35c", meio - v, y + 5 * q - 1, 2, 2); R("#ffb35c", meio + v - 2, y + 6 * q - 1, 2, 2);
        if (f.curto && Math.random() < 0.35) faisca(meio, y + 5, 2, ["#ffffff", "#8ee9ff", "#ffe14d"]);
      }
    });
  }
  function cabos() {
    E.cabos.forEach(function (k) {
      var a = ret(k.a), b = ret(k.b), c = k.cor || CORES[k.i % CORES.length], x1 = a.x + a.w, y1 = a.y + a.h / 2, x2 = b.x, y2 = b.y + b.h / 2, n = 60, p = [], i;
      for (i = 0; i <= n; i++) { var u = i / n, s = u * u * (3 - 2 * u); p.push([x1 + (x2 - x1) * u, y1 + (y2 - y1) * s + Math.sin(u * Math.PI) * 4]); }
      p.forEach(function (q) { R("#0d0722", q[0] - 1, q[1] - 3, 3, 6); });
      p.forEach(function (q) { R(c[0], q[0] - 1, q[1] - 2, 3, 4); });
      p.forEach(function (q) { R(c[1], q[0], q[1] - 2, 1, 1); });
      R("#d0caff", x1 - 1, y1 - 3, 3, 6); R("#d0caff", x2 - 2, y2 - 3, 3, 6);
    });
  }
  function heroi() {
    var el = document.getElementById("heroi"); if (!el) return;
    var r = ret(el), w = 104, x = Math.round(r.x + r.w / 2 - w / 2), y = Math.round(r.y + r.h / 2 - 22 + Math.sin(t * 1.8) * 2), i;
    casa = { x: x, y: y, w: w, h: 50 };
    cx.globalAlpha = 0.16 + Math.sin(t * 3) * 0.05; disco("#ff7a00", x + w / 2, y + 22, 66); cx.globalAlpha = 1;
    for (i = 0; i < 6; i++) bastao(x + 1 + i * 17, y - 8 - (i % 2) * 3, 62 + (i % 2) * 4);
    R("#1a1030", x - 1, y - 1, w + 2, 4); R("#1a1030", x - 1, y + 42, w + 2, 4);
    [0, 1, 2].forEach(function (k) { trecho(x + 2, y + 8 + k * 14, x + 20, y + 10 + k * 10, CORES[k], 5); trecho(x + w - 20, y + 10 + k * 10, x + w - 2, y + 8 + k * 14, CORES[k], 5); });
    caixa(x + 13, y + 3, w - 26, 39, "#332c66", "#7d72cc", "#17123c"); mostrador(x + w / 2, y + 11);
    if (Math.random() < 0.12) faisca(x + 8 + Math.random() * (w - 16), y - 12, 2, ["#ffffff", "#ffe14d", "#ff9a00"]);
  }

  /* ---------- Efeitos ---------- */
  function faisca(x, y, n, cores, forca) {
    for (var i = 0; i < n; i++) { var a = Math.random() * 6.283, v = (forca || 60) * (0.3 + Math.random()); part.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 25, g: 190, v: 0.35 + Math.random() * 0.4, m: 0.75, c: cores[Math.floor(Math.random() * cores.length)], s: Math.random() < 0.3 ? 2 : 1 }); }
  }
  function faiscasEm(el, cores, n, lado) {
    var r = ret(el); faisca(lado === "e" ? r.x - 10 : r.x + r.w / 2, r.y + r.h / 2, n || 26, cores, 90);
  }
  function confete() {
    if (calmo) return;
    for (var i = 0; i < 150; i++) part.push({ x: Math.random() * W, y: -Math.random() * H * 0.8, vx: (Math.random() - 0.5) * 24, vy: 40 + Math.random() * 45, g: 8, v: 5, m: 5, c: ["#ffe14d", "#ff7a00", "#00e5ff", "#ff2bd6", "#22d37a"][i % 5], s: 2 });
  }
  function explodir() {
    var c = casa || { x: W / 2 - 60, y: H / 2 - 40, w: 120, h: 80 }, mx = c.x + c.w / 2, my = c.y + c.h / 2, i;
    clarao = calmo ? 0.35 : 0.9; E.tremor = calmo ? 0 : 9;
    for (i = 0; i < 46; i++) bolas.push({ x: mx + (Math.random() - 0.5) * c.w * 0.9, y: my + (Math.random() - 0.5) * c.h * 0.9, r: 14 + Math.random() * Math.min(46, W * 0.12), at: Math.random() * 0.55, v: 0.6 + Math.random() * 0.5, vy: -10 - Math.random() * 26 });
    for (i = 0; i < 130; i++) { var a = Math.random() * 6.283, v = 70 + Math.random() * 230; part.push({ x: mx + (Math.random() - 0.5) * c.w * 0.6, y: my, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 90, g: 260, v: 0.8 + Math.random() * 1.1, m: 1.9, c: ["#332c66", "#7d72cc", "#ff9a00", "#ffe14d", "#d8283f", "#17123c"][i % 6], s: 2 + Math.floor(Math.random() * 3) }); }
  }
  function efeitos(dt) {
    fx.clearRect(0, 0, W, H);
    var tela = cx; cx = fx;
    bolas = bolas.filter(function (b) {
      if (b.at > 0) { b.at -= dt; return true; }
      b.id = (b.id || 0) + dt; var k = b.id / b.v; if (k >= 1) return false;
      b.y += b.vy * dt; var r = Math.round(b.r * Math.sin(Math.min(1, k * 1.6 + 0.25) * Math.PI / 2) * (1 - Math.max(0, k - 0.6)));
      var c = k < 0.16 ? "#ffffff" : k < 0.34 ? "#ffe14d" : k < 0.54 ? "#ff9a00" : k < 0.72 ? "#e0306a" : k < 0.86 ? "#4a2a6a" : "#2a1c48";
      disco(c, b.x, b.y, r); if (k > 0.1 && k < 0.7) disco(k < 0.34 ? "#ffffff" : k < 0.54 ? "#ffe14d" : "#ff9a00", b.x - r * 0.15, b.y + r * 0.15, Math.round(r * 0.55));
      return true;
    });
    part = part.filter(function (p) {
      p.v -= dt; if (p.v <= 0 || p.y > H + 8) return false;
      p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt;
      cx.globalAlpha = p.v < 0.2 ? 0.5 : 1; R(p.c, p.x, p.y, p.s, p.s); return true;
    });
    cx.globalAlpha = 1;
    if (clarao > 0) { cx.globalAlpha = clarao; R("#fff6d8", 0, 0, W, H); cx.globalAlpha = 1; clarao -= dt * 1.7; }
    cx = tela;
  }

  function vaos() {
    var c = document.querySelector("#bomba, .resultado, .painel-lateral"); if (!c) return null;
    var r = ret(c); return { e: r.x, d: W - r.x - r.w, xd: r.x + r.w };
  }
  function quadro(dt) {
    t += dt; E.pinca = Math.max(0, E.pinca - dt * 3);
    if (E.tremor > 0) { E.tremor = Math.max(0, E.tremor - dt * 7); var d = Math.ceil(E.tremor); document.body.style.transform = "translate(" + ((Math.random() * 2 - 1) * d).toFixed(1) + "px," + ((Math.random() * 2 - 1) * d).toFixed(1) + "px)"; if (!E.tremor) document.body.style.transform = ""; }
    cx.drawImage(fundoCv, 0, 0);
    if (E.urgente && E.modo === "jogo" && !E.congelado) { cx.globalAlpha = 0.1 + 0.08 * Math.sin(t * 5); R("#ff3b5c", 0, 0, W, H); cx.globalAlpha = 1; }
    var v = vaos(), ch = Math.min(H - 8, piso + Math.round((H - piso) * 0.62));
    if (v && v.e >= 62) tecnico(Math.max(2, Math.round(v.e / 2 - 32)), ch, E.tec);
    if (v && v.d >= 44 && E.cliente) cliente(Math.round(v.xd + v.d / 2 - 17), ch, E.cli, E.cliente);
    if (E.modo === "jogo") carcaca(); else if (E.modo === "menu") heroi();
    efeitos(dt);
  }
  function tamanho() {
    S = Math.max(2, Math.min(6, Math.round(Math.min(innerWidth / 440, innerHeight / 250))));
    W = Math.ceil(innerWidth / S); H = Math.ceil(innerHeight / S); piso = Math.round(H * 0.72);
    [cv, fv].forEach(function (c) { c.width = W; c.height = H; c.style.width = W * S + "px"; c.style.height = H * S + "px"; });
    pintarFundo();
  }
  function iniciar() {
    cv = document.getElementById("palco"); fv = document.getElementById("efeitos"); cx = cv.getContext("2d"); fx = fv.getContext("2d");
    tamanho(); addEventListener("resize", tamanho);
  }

  /* ---------- Ícones em pixel ---------- */
  var MAPAS = {
    estrela: ["     #     ", "    #o#    ", "    #o#    ", "#####o#####", "#ooooooooo#", " #ooooooo# ", "  #ooooo#  ", "  #ooooo#  ", " #ooo#ooo# ", " #o##.##o# ", " ##     ## "],
    nota: ["    ooooooo", "    ooooooo", "    o     o", "    o     o", "    o     o", "    o     o", "  ooo   ooo", " oooo  oooo", " ooo   ooo "],
    som: ["    oo     ", "   ooo  o  ", "oooooo   o ", "oooooo o  o", "oooooo o  o", "oooooo o  o", "oooooo   o ", "   ooo  o  ", "    oo     "],
    raio: ["     ####", "    #oo# ", "   #oo#  ", "  #oo####", " #oooooo#", " ####oo# ", "   #oo#  ", "  #oo#   ", "  #o#    ", " #o#     ", " ##      "],
    bomba: ["         ff y", "        f  f ", "     ##f#   y", "   ##oooo##  ", "  #oowwoooo# ", " #oowwooooo# ", " #oowoooooo# ", " #ooooooooo# ", " #ooooooooo# ", "  #ooooooo#  ", "   ##ooo##   ", "     ###     "],
    dupla: ["  ##   ##  ", " #oo# #oo# ", " #oo# #oo# ", "  ##   ##  ", " #### #### ", "#oooo#oooo#", "#oooo#oooo#", "#oooo#oooo#", "###########"]
  };
  function icone(nome, cor, borda) {
    var m = MAPAS[nome], c = document.createElement("canvas"), g; c.width = m[0].length; c.height = m.length; g = c.getContext("2d");
    m.forEach(function (l, y) { for (var x = 0; x < l.length; x++) { var k = l[x]; if (k === " " || k === ".") continue; g.fillStyle = k === "#" ? (borda || "#0d0722") : k === "w" ? "#ffffff" : k === "f" ? "#c9a878" : k === "y" ? "#ffe14d" : cor; g.fillRect(x, y, 1, 1); } });
    return c.toDataURL();
  }
  function cursorAlicate() {
    var c = document.createElement("canvas"); c.width = c.height = 32; var tela = cx; cx = c.getContext("2d"); cx.scale(2, 2);
    [["#0d0722", 0, 0, 5, 5], ["#0d0722", 4, 4, 5, 5], ["#eef4ff", 1, 1, 1, 3], ["#eef4ff", 3, 1, 1, 3], ["#c8d4e2", 1, 4, 4, 1], ["#c8d4e2", 4, 4, 2, 2], ["#ffe14d", 5, 5, 2, 2], ["#0d0722", 6, 6, 9, 3], ["#0d0722", 6, 6, 3, 9], ["#ff3b5c", 7, 6, 7, 2], ["#ff3b5c", 6, 7, 2, 7]].forEach(function (p) { R.apply(null, p); });
    cx = tela; return c.toDataURL();
  }

  return {
    E: E, CORES: CORES, ACC: ACC, iniciar: iniciar, quadro: quadro, refazer: pintarFundo, explodir: explodir, confete: confete, faiscasEm: faiscasEm, icone: icone, cursorAlicate: cursorAlicate,
    agora: function () { return t; }, posCliente: function () { var v = vaos(); return v && v.d >= 62 && E.cliente ? { x: (v.xd + v.d / 2) * S, y: (Math.min(H - 8, piso + Math.round((H - piso) * 0.62)) - 84) * S, w: v.d * S } : null; }
  };
})();
