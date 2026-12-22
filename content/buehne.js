/* Bühne: animierte Pixel-Szenen (eine pro Kapitel), die Stadt im Titelfeld, Konfetti und Icons.
   Neues Kapitel: Eintrag in SCENES ergänzen: { s(p) zeichnet das ruhige Bild, a(p, t) die Bewegung }.
   Fehlt einer, bleibt das Spiel ohne Bild voll benutzbar. Bühne 360 × 112 Pixel, Boden bei y = 96;
   Wichtiges in die mittleren 240 Spalten und unter Zeile 26 setzen, weil die Ränder beschnitten werden. */
(function () {
  if (!window.GAME) return;
  const W = 360, H = 112, GY = 96;
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
  const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const rng = (seed) => () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

  // Pixel-Pinsel auf einer kleinen Zeichenfläche
  function brush(cv) {
    const c = cv.getContext('2d');
    const p = {
      c, w: cv.width, h: cv.height,
      r(x, y, w, h, col) { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); return p; },
      a(alpha, fn) { const o = c.globalAlpha; c.globalAlpha = o * alpha; fn(); c.globalAlpha = o; return p; },
      disc(cx, cy, r, col) { for (let y = -r; y <= r; y++) { const hw = Math.round(Math.sqrt(Math.max(0, r * r + r - y * y))); if (hw) p.r(cx - hw, cy + y, hw * 2, 1, col); } return p; },
      line(x0, y0, x1, y1, col, w = 1) { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); for (let i = 0; i <= n; i++) p.r(x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n, w, w, col); return p; },
      // Lichtschein in Stufen statt weichem Verlauf
      glow(cx, cy, r, col, alpha = 0.1) { for (let i = 4; i > 0; i--) p.a(alpha, () => p.disc(cx, cy, Math.round((r * i) / 4), col)); return p; },
      // Himmel mit gerastertem Verlauf
      sky(cols, y0 = 0, y1 = p.h) {
        const cs = cols.map(rgb), im = c.getImageData(0, y0, p.w, y1 - y0), d = im.data;
        for (let y = 0; y < y1 - y0; y++) for (let x = 0; x < p.w; x++) {
          const t = (y / (y1 - y0)) * (cs.length - 1), i = Math.min(cs.length - 2, Math.floor(t));
          const q = cs[t - i > (BAYER[(y % 4) * 4 + (x % 4)] + 0.5) / 16 ? i + 1 : i], k = (y * p.w + x) * 4;
          d[k] = q[0]; d[k + 1] = q[1]; d[k + 2] = q[2]; d[k + 3] = 255;
        }
        c.putImageData(im, 0, y0);
        return p;
      },
      stars(n, seed, maxY, col = '#e2c28a') { const f = rng(seed); for (let i = 0; i < n; i++) p.a(0.25 + f() * 0.6, () => p.r(Math.floor(f() * p.w), Math.floor(f() * maxY), 1, 1, col)); return p; },
      town(gy, seed, min, max, cols, lit = 0.22, win = '#d9b06a') {
        const f = rng(seed); let x = -3;
        while (x < p.w) {
          const w = 9 + Math.floor(f() * 14), h = min + Math.floor(f() * (max - min)), col = cols[Math.floor(f() * cols.length)];
          p.r(x, gy - h, w, h, col);
          if (f() < 0.3) p.r(x + 2, gy - h - 3, 2, 3, col);
          for (let y = gy - h + 2; y < gy - 2; y += 3) for (let i = x + 2; i < x + w - 1; i += 3) if (f() < lit) p.r(i, y, 1, 1, win);
          x += w + (f() < 0.25 ? 1 : 0);
        }
        return p;
      },
    };
    return p;
  }

  /* ---------- Figuren (rund 12 × 28) ---------- */
  const CAST = {
    me: { hair: '#4a3427', coat: '#2f5f96', tie: '#e2b45f' },
    dieter: { hair: '#e8b04a', coat: '#66717f', tie: '#e8672f', quiff: 1 },
    kredit: { hair: '#6b3a30', coat: '#4a80b8', bob: 1 },
    abzug: { hair: '#8a7a60', coat: '#75943f', tie: '#2c3a18', bald: 1, glasses: 1 },
    hedgy: { hair: '#1b1f27', coat: '#a5324c', tie: '#141a24', glasses: 1 },
    vreni: { hair: '#ddd8ce', coat: '#a9639b', bun: 1, skirt: 1 },
    bilanz: { hair: '#a7adb8', coat: '#39434f', bob: 1, tie: '#d9b06a' },
    kurt: { hair: '#7a5636', coat: '#2fa39b', hat: 1 },
    vera: { hair: '#b8503c', coat: '#d8c7a8', bob: 1 },
  };
  let act = null; // Szene, die gerade gezeichnet wird: { hits, hop, t }
  const mark = (who, x, y, w, h) => {
    if (!act) return 0;
    act.hits.push({ who, x, y, w, h });
    const k = (act.t - (act.hop[who] ?? -9)) / 0.7;
    return k >= 0 && k < 1 ? Math.round(Math.abs(Math.sin(k * Math.PI * 2)) * 7 * (1 - k / 2)) : 0;
  };
  function man(p, who, x, gy, o = {}) {
    const m = CAST[who], skin = '#f0c9a6', y = gy - 28 - (o.up || 0) - mark(who, x - 2, gy - 31, 16, 32);
    if (m.skirt) { p.r(x + 1, y + 19, 10, 6, m.coat).r(x + 3, y + 25, 2, 2, skin).r(x + 7, y + 25, 2, 2, skin); }
    else p.r(x + 2, y + 19, 3, 8, '#1b2431').r(x + 7, y + 19, 3, 8, '#1b2431');
    p.r(x + 1, y + 27, 4, 1, '#0a0e15').r(x + 7, y + 27, 4, 1, '#0a0e15');
    p.r(x + 1, y + 9, 10, 11, m.coat);
    if (o.arm) p.r(x + 11, y + 4, 2, 7, m.coat).r(x + 11, y + 2, 2, 2, skin); else p.r(x + 11, y + 10, 2, 7, m.coat).r(x + 11, y + 17, 2, 2, skin);
    p.r(x - 1, y + 10, 2, 7, m.coat).r(x - 1, y + 17, 2, 2, skin);
    p.a(0.22, () => p.r(x + 1, y + 9, 2, 11, '#000000'));
    p.r(x + 4, y + 9, 4, 4, '#f4f1ea'); if (m.tie) p.r(x + 5, y + 9, 2, 7, m.tie);
    p.r(x + 2, y + 1, 8, 8, skin);
    if (m.bald) p.r(x + 1, y + 3, 1, 4, m.hair).r(x + 10, y + 3, 1, 4, m.hair); else p.r(x + 2, y, 8, 3, m.hair).r(x + 1, y + 1, 1, 4, m.hair).r(x + 10, y + 1, 1, 3, m.hair);
    if (m.bob) p.r(x + 1, y + 1, 2, 8, m.hair).r(x + 9, y + 1, 2, 8, m.hair);
    if (m.bun) p.r(x + 4, y - 3, 4, 3, m.hair);
    if (m.quiff) p.r(x + 5, y - 2, 5, 2, m.hair).r(x + 8, y - 3, 3, 2, m.hair);
    if (m.hat) p.r(x, y + 1, 12, 1, '#e8cf94').r(x + 2, y - 2, 8, 3, '#e8cf94').r(x + 2, y, 8, 1, '#b0603a');
    p.r(x + 4, y + 5, 1, 1, '#141a24').r(x + 7, y + 5, 1, 1, '#141a24');
    if (m.glasses) p.r(x + 3, y + 5, 3, 1, '#141a24').r(x + 6, y + 5, 3, 1, '#141a24');
  }
  function ghost(p, x, y, t, hat) {
    const o = Math.round(Math.sin(t * 1.8 + x) * 2), yy = y + o - mark(hat ? 'miller' : 'modi', x - 1, y - 6, 16, 30);
    p.glow(x + 7, yy + 9, 18, '#b9a9ee', 0.05);
    p.a(0.9, () => {
      p.r(x + 3, yy, 8, 1, '#ece7fa').r(x + 1, yy + 1, 12, 3, '#ece7fa').r(x, yy + 4, 14, 14, '#ece7fa');
      for (let i = 0; i < 3; i++) p.r(x + i * 5, yy + 18, 4, 2 + ((i + Math.floor(t * 3)) % 2), '#ece7fa');
      p.r(x + 11, yy + 4, 3, 14, '#c9bfe8').r(x + 4, yy + 6, 2, 3, '#2d2850').r(x + 8, yy + 6, 2, 3, '#2d2850').r(x + 6, yy + 12, 3, 1, '#2d2850');
      if (hat) p.r(x + 1, yy - 1, 12, 1, '#2d2850').r(x + 4, yy - 5, 6, 4, '#2d2850');
    });
  }

  /* ---------- Bausteine ---------- */
  const room = (p, wall, floor, trim = '#8f6c3c') => { p.r(0, 0, W, GY - 6, wall); for (let x = 0; x < W; x += 24) p.a(0.12, () => p.r(x, 0, 1, GY - 22, '#000000')); p.r(0, GY - 22, W, 1, trim).a(0.18, () => p.r(0, GY - 21, W, 15, '#000000')); p.r(0, GY - 6, W, H - GY + 6, floor).r(0, GY - 6, W, 1, trim); for (let x = -20; x < W; x += 30) p.a(0.18, () => p.line(x + 14, GY - 5, x, H, '#000000')); };
  const windowTo = (p, x, y, w, h, fn, bars = 3) => { p.r(x - 2, y - 2, w + 4, h + 4, '#8f6c3c'); p.c.save(); p.c.beginPath(); p.c.rect(x, y, w, h); p.c.clip(); fn(); p.c.restore(); for (let i = 1; i < bars; i++) p.r(x + (w * i) / bars, y, 1, h, '#8f6c3c'); p.r(x - 4, y + h + 2, w + 8, 2, '#b98a45'); };
  const plant = (p, x, gy) => { p.r(x, gy - 8, 9, 8, '#a8623a').r(x - 1, gy - 9, 11, 2, '#c47a4a'); [[4, -26], [0, -22], [9, -21], [-3, -16], [12, -15]].forEach(([dx, dy], i) => p.line(x + 4, gy - 9, x + dx, gy + dy, i % 2 ? '#3f8f5a' : '#5fb37a', 2)); };
  const tower = (p, x, gy, w, h, lit = 0.7, seed = 5) => {
    const f = rng(seed);
    p.r(x, gy - h, w, h, '#2f5082').r(x + w - 4, gy - h, 4, h, '#24406b').r(x, gy - h, w, 2, '#d9b06a');
    ['k...k', 'k...k', 'kkkkk', 'k...k', 'k...k'].forEach((r, j) => [...r].forEach((ch, i) => ch === 'k' && p.r(x + (w - 9) / 2 + i, gy - h + 5 + j, 1, 1, '#ffe2a0')));
    for (let y = gy - h + 14; y < gy - 4; y += 4) for (let i = x + 3; i < x + w - 5; i += 4) p.r(i, y, 2, 2, f() < lit ? '#f2cf85' : '#1b3153');
  };
  const cloud = (p, x, y, col, s = 1) => p.r(x + 4 * s, y, 12 * s, 2, col).r(x, y + 2, 24 * s, 3, col).r(x + 9 * s, y - 2, 6 * s, 2, col);
  const wrap = (v, a, b) => a + ((((v - a) % (b - a)) + (b - a)) % (b - a));

  /* ---------- Die elf Kapitelbilder ---------- */
  const SCENES = {
    // 1 · Erster Tag: Büro im Morgenlicht
    1: {
      s(p) {
        room(p, '#22354f', '#5a4230');
        windowTo(p, 92, 14, 150, 52, () => { p.c.save(); p.sky(['#33548a', '#7f7fa6', '#e59a6c', '#ffd08a'], 14, 66); p.c.restore(); p.r(0, 14, 90, 52, '#22354f'); p.disc(196, 56, 9, '#ffe9b0').glow(196, 56, 26, '#ffd98a', 0.14); p.town(67, 12, 8, 24, ['#4a4a70', '#5b557c'], 0.12, '#ffd98a'); }, 4);
        // Wand neben dem Fenster nachziehen (der Himmel füllt ganze Zeilen)
        [[0, 90], [244, W - 244]].forEach(([x, w]) => { p.r(x, 10, w, 58, '#22354f'); });
        p.r(90, 12, 2, 56, '#8f6c3c').r(242, 12, 2, 56, '#8f6c3c').r(88, 68, 158, 2, '#b98a45');
        p.a(0.1, () => { for (let i = 0; i < 4; i++) for (let y = 0; y < 34; y++) p.r(104 + i * 38 - y * 0.8, 74 + y, 26, 1, '#ffd98a'); });
        p.r(262, 22, 30, 22, '#8f6c3c').r(264, 24, 26, 18, '#efe6d2').line(267, 38, 274, 33, '#a5552a').line(274, 33, 279, 35, '#a5552a').line(279, 35, 287, 27, '#a5552a');
        p.r(150, 74, 70, 4, '#c08d55').r(150, 78, 70, 2, '#8a6038').r(154, 80, 4, 18, '#7a5230').r(212, 80, 4, 18, '#7a5230').r(196, 80, 16, 14, '#94683c').r(202, 86, 4, 1, '#e2c28a');
        p.r(178, 58, 24, 14, '#141a24').r(180, 60, 20, 10, '#9fd3ef').r(188, 72, 4, 2, '#141a24').line(182, 68, 187, 64, '#2b6a48').line(187, 64, 191, 66, '#2b6a48').line(191, 66, 197, 61, '#2b6a48');
        p.r(160, 69, 6, 5, '#f4f1ea').r(166, 70, 2, 3, '#f4f1ea');
        p.r(226, 86, 18, 12, '#b08a58').r(226, 86, 18, 2, '#c9a46b').r(230, 80, 4, 6, '#3f8f5a').r(236, 78, 6, 8, '#c0392b');
        plant(p, 64, 98); plant(p, 300, 98);
      },
      a(p, t) {
        man(p, 'me', 124, 100);
        man(p, 'dieter', 252, 100, { arm: 1, up: Math.floor(t * 2) % 2 });
        for (let i = 0; i < 3; i++) { const k = (t * 0.7 + i / 3) % 1; p.a((1 - k) * 0.7, () => p.r(162 + Math.round(Math.sin(k * 6 + i) * 1.5), 67 - k * 12, 1, 2, '#ffffff')); }
      },
    },
    // 2 · Risiko-Meeting: Sitzungszimmer, Streudiagramm, Kurts leerer Stuhl
    2: {
      s(p) {
        room(p, '#1c2c44', '#2f2a35');
        p.r(98, 8, 146, 58, '#0a111c').r(100, 10, 142, 54, '#12243d');
        for (let x = 112; x < 240; x += 13) p.r(x, 12, 1, 48, '#1b3353'); for (let y = 18; y < 60; y += 9) p.r(106, y, 132, 1, '#1b3353');
        p.r(108, 14, 1, 46, '#e2c28a').r(108, 59, 130, 1, '#e2c28a').line(108, 50, 234, 18, '#d9b06a', 1);
        const f = rng(31); for (let i = 0; i < 34; i++) { const x = 114 + f() * 114; p.r(x, 50 - (x - 108) * 0.25 + (f() - 0.5) * 18, 2, 2, ['#6fb3e0', '#8fd18a', '#e8705f'][i % 3]); }
        p.glow(170, 40, 70, '#6fb3e0', 0.03);
        p.r(258, 20, 28, 20, '#f4f1ea').r(260, 22, 24, 10, '#7cc7e8').r(260, 30, 24, 8, '#f0d48c').disc(279, 25, 2, '#f2b63c').line(267, 34, 268, 26, '#7a5636').line(268, 26, 264, 25, '#3f8f5a').line(268, 26, 272, 25, '#3f8f5a');
        p.r(88, 82, 184, 5, '#b07d48').r(88, 87, 184, 2, '#7a5230').r(104, 89, 5, 12, '#5f4027').r(251, 89, 5, 12, '#5f4027');
        p.r(166, 60, 20, 24, '#8e3a34').r(168, 62, 16, 20, '#a84a40').r(170, 56, 14, 1, '#e8cf94').r(173, 53, 8, 3, '#e8cf94');
        [[204, 75], [214, 76]].forEach(([x, y], i) => { p.r(x, y, 7, 7, '#f4f1ea').r(x + 6, y, 1, 7, '#b9b4a8'); (i ? [[1, 1], [4, 4]] : [[1, 1], [4, 1], [1, 4], [4, 4]]).forEach(([a, b]) => p.r(x + a, y + b, 1, 1, '#141a24')); });
        p.r(120, 79, 12, 3, '#f4f1ea').r(134, 78, 3, 4, '#9fd3ef');
        plant(p, 58, 98); plant(p, 304, 98);
      },
      a(p, t) {
        const k = (t * 0.16) % 1, x = 108 + k * 126, y = 50 - k * 32;
        p.glow(x + 1, y + 1, 7, '#ffe2a0', 0.16).r(x, y, 3, 3, '#fff1c4');
        man(p, 'bilanz', 74, 100); man(p, 'me', 280, 100, { arm: Math.floor(t) % 3 === 0 });
      },
    },
    // 3 · Leverage: Dieter hebt den Turm mit einem Hebel, die Geister schauen zu
    3: {
      s(p) {
        p.sky(['#121e38', '#22365c', '#4c5480', '#a8706a', '#e8a56c'], 0, GY); p.stars(46, 9, 44); p.town(GY, 21, 6, 20, ['#23325a', '#2b3a63'], 0.16);
        p.r(0, GY, W, H - GY, '#26334a').r(0, GY, W, 1, '#6f7ea0'); for (let i = 0; i < 40; i++) p.r((i * 53) % W, GY + 4 + ((i * 7) % 11), 3, 1, '#33435f');
        for (let i = 0; i < 16; i++) p.r(186 - i, 80 + i, 2 * i + 2, 1, '#b98a45'); p.r(184, 82, 4, 2, '#e2c28a');
      },
      a(p, t) {
        const d = Math.round(Math.sin(t * 1.2) * 4);
        p.line(92, 90 - 6 + d, 262, 68 - d, '#e2c28a', 3).line(92, 93 - 6 + d, 262, 71 - d, '#8f6c3c', 1);
        tower(p, 232, 68 - d, 30, 52, 0.75);
        man(p, 'dieter', 96, 84 + d, { arm: 1 });
        p.r(84, 78 + d - 2, 11, 8, '#5a4a8c').r(86, 76 + d - 2, 7, 2, '#7a69b0');
        ghost(p, 142, 30, t); ghost(p, 164, 24, t + 1.4, 1);
      },
    },
    // 4 · Generalversammlung
    4: {
      s(p) {
        p.r(0, 0, W, H, '#1a1f33').r(70, 0, 220, 78, '#2a2440');
        for (let i = 0; i < 9; i++) p.a(0.25, () => p.r(82 + i * 24, 0, 8, 70, '#4a3560'));
        for (const x of [40, 272]) for (let i = 0; i < 6; i++) p.r(x + i * 8, 0, 8, 80, i % 2 ? '#7c2336' : '#983048');
        for (let x = 40; x < 320; x += 16) p.r(x, 0, 16, 6, '#983048').r(x + 3, 6, 10, 3, '#7c2336').r(x, 9, 16, 1, '#d9b06a');
        p.r(150, 18, 60, 32, '#17324f').r(150, 18, 60, 1, '#d9b06a').r(150, 49, 60, 1, '#d9b06a');
        ['k...k', 'k...k', 'k...k', 'kkkkk', 'k...k', 'k...k', 'k...k'].forEach((r, j) => [...r].forEach((ch, i) => ch === 'k' && p.r(170 + i * 4, 21 + j * 4 - 1, 4, 4, '#e2c28a')));
        p.r(60, 78, 240, 10, '#8a5f38').r(60, 78, 240, 2, '#c08d55');
        p.a(0.08, () => { for (let y = 0; y < 72; y++) { p.r(178 - y * 0.35, 6 + y, 8 + y * 0.7, 1, '#ffe2a0'); } });
      },
      a(p, t) {
        man(p, 'bilanz', 174, 78, { arm: Math.floor(t * 1.5) % 4 === 0 }); p.r(170, 60, 20, 18, '#b07d48').r(168, 58, 24, 3, '#d9a566').r(178, 65, 4, 4, '#e2c28a').line(184, 57, 187, 52, '#c9ced6');
        man(p, 'hedgy', 116, 78); man(p, 'vreni', 230, 78); man(p, 'dieter', 134, 78, { up: Math.floor(t * 2) % 2 });
        const f = rng(77);
        for (let row = 0; row < 2; row++) for (let x = 6 + row * 7; x < W; x += 15) {
          const y = 91 + row * 9, col = ['#0f1626', '#141d31', '#192338'][Math.floor(f() * 3)], v = f();
          if (v < 0.3 && (Math.floor(t * 0.9 + v * 40) % 4) < 2) p.r(x + 9, y - 11, 1, 9, '#c9a27e').r(x + 6, y - 17, 8, 7, v < 0.16 ? '#8fd18a' : '#e2c28a');
          p.r(x + 2, y - 3, 7, 7, col).r(x, y + 4, 12, 12, col).a(0.5, () => p.r(x + 3, y - 3, 5, 1, '#d9b06a'));
        }
      },
    },
    // 5 · Steuerberater: Aktenberge, grüne Lampe, Regen, der Steuerschild an der Wand
    5: {
      s(p) {
        room(p, '#23302f', '#3a2b22');
        p.r(74, 12, 48, 50, '#8f6c3c').r(76, 14, 44, 46, '#16283f'); p.town(60, 7, 6, 18, ['#1d3452'], 0.2); p.r(0, 41, 74, 20, '#23302f').r(122, 41, W - 122, 20, '#23302f').r(97, 14, 2, 46, '#8f6c3c').r(72, 61, 52, 3, '#b98a45');
        p.glow(180, 34, 30, '#d9b06a', 0.05);
        p.r(166, 16, 28, 22, '#d9b06a'); for (let i = 0; i < 13; i++) p.r(167 + i, 38 + i, 26 - 2 * i, 1, '#d9b06a');
        p.r(169, 19, 22, 18, '#2f5f96'); for (let i = 0; i < 10; i++) p.r(170 + i, 37 + i, 20 - 2 * i, 1, '#2f5f96');
        p.r(175, 24, 3, 3, '#ffe2a0').r(184, 34, 3, 3, '#ffe2a0').line(184, 24, 176, 36, '#ffe2a0', 2);
        const stack = (x, n, w) => { const f = rng(x * 7 + 1); for (let i = 0; i < n; i++) { const o = Math.floor(f() * 4) - 2; p.r(x + o, 97 - i * 4, w, 4, ['#efe6d2', '#d9c9a4', '#c4553f', '#5a8f6a', '#5d86b5'][Math.floor(f() * 5)]).a(0.25, () => p.r(x + o, 100 - i * 4, w, 1, '#000000')); } };
        stack(60, 9, 24); stack(88, 13, 22); stack(256, 15, 24); stack(284, 8, 24); stack(310, 11, 20); stack(30, 6, 22);
        p.r(134, 76, 106, 5, '#8a5a35').r(134, 81, 106, 2, '#5f3d24').r(140, 83, 5, 17, '#5f3d24').r(229, 83, 5, 17, '#5f3d24');
        p.r(150, 68, 1, 8, '#d9b06a').r(146, 75, 9, 1, '#d9b06a').r(143, 63, 15, 5, '#3f9a5b').r(145, 62, 11, 1, '#6cc487');
        p.r(200, 72, 22, 4, '#efe6d2').r(204, 69, 18, 3, '#d9c9a4').r(166, 71, 14, 5, '#2b313b').r(168, 72, 6, 2, '#8fd18a');
        p.glow(150, 74, 26, '#ffe9a8', 0.08);
      },
      a(p, t) {
        for (let i = 0; i < 12; i++) p.a(0.5, () => p.r(77 + ((i * 17) % 42), 14 + ((t * 40 + i * 13) % 44), 1, 3, '#8fb6dc'));
        man(p, 'abzug', 184, 77); p.r(180, 76, 24, 1, '#8a5a35').r(134, 77, 106, 4, '#8a5a35').r(134, 81, 106, 2, '#5f3d24').r(178, 83, 24, 14, '#6b4529');
        man(p, 'me', 118, 100);
        for (let i = 0; i < 3; i++) { const k = (t * 0.22 + i / 3) % 1; p.a(k < 0.9 ? 1 : 0, () => p.r(236 + i * 9 + Math.sin(k * 9 + i) * 6, 12 + k * 84, 5, 3, '#f4f1ea')); }
        if (Math.floor(t * 2) % 8 < 1) p.r(174, 34, 1, 1, '#ffffff');
      },
    },
    // 6 · Krise: Gewitter, dunkler Turm, fallender Kurs
    6: {
      s(p) {
        p.sky(['#0b0f18', '#1a2030', '#333449', '#5a4450'], 0, GY); p.town(GY, 44, 8, 26, ['#141a2a', '#1a2133'], 0.05, '#a87a4a');
        tower(p, 206, GY, 34, 70, 0.1); p.r(0, GY, W, H - GY, '#10151f').r(0, GY, W, 1, '#39425a');
        [[222, 26], [218, 38], [224, 50], [217, 60]].reduce((a, b) => (p.line(a[0], a[1], b[0], b[1], '#0a0e15', 2), b));
        let q = [86, 34]; [[102, 42], [112, 38], [126, 56], [138, 52], [156, 78], [168, 74], [186, 94]].forEach((b) => { p.line(q[0], q[1], b[0], b[1], '#e8705f', 2); q = b; }); p.r(180, 92, 9, 2, '#e8705f').r(187, 86, 2, 8, '#e8705f');
        p.a(0.35, () => { for (let i = 0; i < 9; i++) p.r(30 + i * 40, GY + 4 + (i % 3) * 4, 22, 1, '#6b7894'); });
      },
      a(p, t) {
        for (let i = 0; i < 6; i++) cloud(p, wrap(i * 74 + t * 5, -60, W + 10), 4 + (i % 3) * 6, ['#262c3d', '#2f3549', '#1f2534'][i % 3], 2);
        const fl = t % 5.2;
        if (fl < 0.14 || (fl > 0.26 && fl < 0.36)) { p.a(0.22, () => p.r(0, 0, W, GY, '#dfe6ff')); [[266, 14], [258, 34], [268, 36], [256, 62]].reduce((a, b) => (p.line(a[0], a[1], b[0], b[1], '#fff6d0', 2), b)); }
        man(p, 'kredit', 116, 100); p.line(130, 90, 130, 66, '#c9ced6'); for (let i = 0; i < 6; i++) p.r(119 + 5 - i * 3, 64 + i, 14 + i * 6 - 2, 1, i % 2 ? '#7c2336' : '#a5324c');
        man(p, 'me', 158, 100);
        for (let i = 0; i < 80; i++) { const y = (t * 130 + i * 29) % (GY + 8); p.a(0.42, () => p.r((i * 47 + Math.floor(y / 8)) % W, y, 1, 4, '#9db4d8')); }
      },
    },
    // 7 · Gebrauchtwagenmarkt: ein Pfirsich, eine Zitrone, ein Privatjet
    7: {
      s(p) {
        p.sky(['#1a2350', '#3f3f78', '#96567c', '#e88a6a', '#ffc37e'], 0, 80); p.stars(26, 3, 24); p.town(80, 61, 5, 16, ['#4a3a66', '#5a446e'], 0.2, '#ffd98a');
        p.r(0, 80, W, 32, '#3a3a50').r(0, 80, W, 1, '#7c7896'); for (let x = 10; x < W; x += 58) p.line(x + 10, 84, x, H, '#8d88a4');
        p.r(96, 26, 3, 56, '#6b6480').r(258, 26, 3, 56, '#6b6480').r(146, 28, 68, 22, '#17324f').r(146, 28, 68, 1, '#ffe2a0').r(146, 49, 68, 1, '#ffe2a0').r(178, 50, 3, 30, '#6b6480');
        p.disc(164, 39, 6, '#ffa983').r(163, 31, 2, 3, '#3f8f5a').r(164, 34, 1, 10, '#e07f5c'); p.disc(196, 39, 6, '#ffe05c').r(188, 38, 2, 3, '#ffe05c').r(202, 38, 2, 3, '#ffe05c').r(178, 39, 1, 1, '#ffe2a0');
        const car = (x, y, col, dk, hi) => { p.a(0.3, () => p.r(x - 2, y + 15, 54, 3, '#000000')); p.r(x + 12, y - 8, 26, 9, dk).r(x + 14, y - 6, 10, 7, '#bfe3f2').r(x + 26, y - 6, 10, 7, '#bfe3f2').r(x, y, 50, 10, col).r(x, y, 50, 2, hi).r(x + 47, y + 3, 3, 3, '#fff6d0').r(x, y + 3, 2, 3, '#d9453a').r(x + 25, y + 3, 1, 6, dk); [9, 38].forEach((w) => p.disc(x + w, y + 11, 4, '#141a24').disc(x + w, y + 11, 1, '#c9ced6')); };
        car(108, 84, '#f59a78', '#c8694c', '#ffc3a8'); car(212, 84, '#f2cf4a', '#c09a24', '#fff0a0');
        p.line(214, 92, 224, 86, '#8a6a1c').r(244, 88, 3, 4, '#a5782a');
      },
      a(p, t) {
        const n = 20; for (let i = 0; i <= n; i++) { const x = 98 + i * 8.1, y = 27 + Math.sin((i / n) * Math.PI) * 9 - 0; if (i % 2 === 0) { const on = (i / 2 + Math.floor(t * 2)) % 3; p.r(x, y, 2, 2, ['#ffe9a8', '#ffb36b', '#fff6d0'][on]); if (!on) p.glow(x + 1, y + 1, 5, '#ffe9a8', 0.12); } }
        const jx = wrap(300 - t * 13, -50, W + 40); p.r(jx, 12, 26, 4, '#f4f1ea').r(jx - 3, 13, 3, 2, '#d8d4ca').r(jx + 22, 7, 4, 5, '#d9b06a').r(jx + 9, 16, 9, 2, '#c9ced6').r(jx + 4, 13, 14, 1, '#3b6a9e').a(0.35, () => p.r(jx + 28, 14, 34, 1, '#ffffff'));
        for (let i = 0; i < 4; i++) { const k = (t * 0.45 + i / 4) % 1; p.a((1 - k) * 0.6, () => p.disc(220 - k * 8, 80 - k * 22, 2 + Math.round(k * 4), '#c9c6d6')); }
        man(p, 'hedgy', 190, 104, { arm: 1, up: Math.floor(t * 2) % 2 }); man(p, 'me', 164, 104);
      },
    },
    // 8 · Solarfabrik Winterthur
    8: {
      s(p) {
        p.sky(['#4a86b8', '#86b4cc', '#f0cf9c', '#ffdf9c'], 0, 74); p.disc(118, 38, 12, '#fff3c4').glow(118, 38, 38, '#fff3c4', 0.13);
        for (let x = 0; x < W; x++) { const a = 58 + Math.sin(x / 34) * 5 + Math.sin(x / 13) * 2, b = 68 + Math.sin(x / 47 + 2) * 5; p.r(x, a, 1, 50, '#6f9a98').r(x, b, 1, 50, '#4f8566'); }
        p.r(0, 80, W, 32, '#3f7355').r(0, 80, W, 1, '#7fb07c');
        p.r(204, 48, 68, 34, '#e9e2d2').r(204, 48, 68, 2, '#b98a45').r(262, 50, 10, 32, '#cfc6b2'); for (let i = 0; i < 4; i++) for (let k = 0; k < 10; k++) p.r(204 + i * 17 + k, 47 - k * 0.7, 17 - k, 1, '#2f5f96');
        for (let x = 210; x < 258; x += 10) p.r(x, 56, 6, 5, '#7cc7e8'); p.r(228, 68, 14, 14, '#17324f').r(230, 70, 10, 12, '#2f5f96').r(249, 65, 7, 9, '#e2c28a');
        [[70, 88], [104, 88], [138, 88], [56, 102], [94, 102], [132, 102], [170, 102], [236, 102], [274, 102]].forEach(([x, y]) => { for (let k = 0; k < 9; k++) p.r(x + k * 0.6, y - k, 27, 1, k % 4 === 3 ? '#8fc3e6' : '#24508a'); for (let i = 1; i < 4; i++) p.line(x + i * 7, y, x + i * 7 + 5, y - 8, '#8fc3e6'); p.r(x + 5, y + 1, 2, 3, '#c9ced6').r(x + 20, y + 1, 2, 3, '#c9ced6'); });
        p.r(299, 34, 2, 48, '#f4f1ea').r(60, 44, 2, 34, '#f4f1ea');
      },
      a(p, t) {
        [[300, 34, 15], [61, 44, 10]].forEach(([x, y, l], j) => { for (let i = 0; i < 3; i++) { const a = t * 1.3 + j + (i * 2 * Math.PI) / 3; p.line(x, y, x + Math.cos(a) * l, y + Math.sin(a) * l, '#ffffff'); } p.r(x - 1, y - 1, 3, 3, '#d9b06a'); });
        cloud(p, wrap(150 + t * 3, -30, W), 16, '#ffffff'); cloud(p, wrap(290 + t * 2, -30, W), 9, '#eef4f4');
        const k = (t * 0.35) % 1; p.a(0.7, () => p.line(70 + k * 220, 88, 74 + k * 220, 81, '#ffffff', 1));
        man(p, 'vera', 186, 90, { arm: 1 }); man(p, 'me', 208, 104);
      },
    },
    // 9 · Optionen: Pedalo im Sturm, der Payoff als Sternbild
    9: {
      s(p) {
        p.sky(['#0d1730', '#1a2c52', '#33507c', '#6f7f9c'], 0, 70); p.stars(60, 15, 40, '#cfdcf2');
        const s = [[208, 42], [226, 42], [244, 42], [258, 30], [272, 18]]; s.reduce((a, b) => (p.a(0.6, () => p.line(a[0], a[1], b[0], b[1], '#d9b06a')), b)); s.forEach(([x, y]) => p.r(x - 1, y - 1, 3, 3, '#ffe9b0').glow(x, y, 6, '#ffe9b0', 0.08));
        for (let y = -10; y <= 10; y++) { const o = Math.round(Math.sqrt(110 - y * y)), i = (y + 3) ** 2 <= 72 ? Math.round(Math.sqrt(72 - (y + 3) ** 2)) : -5; p.r(108 - o, 26 + y, Math.min(o * 2, i < 0 ? o * 2 : 4 - i + o), 1, '#f3ead2'); } // Sichel
        for (let x = 0; x < W; x++) { const a = 50 + Math.abs(((x + 30) % 92) - 46) * 0.42; p.r(x, a, 1, 24, '#22385f'); if (a < 56) p.r(x, a, 1, 3, '#c8d4e8'); }
        p.r(0, 70, W, 42, '#1c3a62');
      },
      a(p, t) {
        const wv = (x, k, sp) => Math.sin(x / 17 + t * sp + k) * 3 + Math.sin(x / 7 + t * sp * 1.4) * 1.2;
        for (let x = 0; x < W; x += 2) { const y = 74 + wv(x, 0, 1.4); p.r(x, y, 2, 40, '#24497a'); if (Math.sin(x / 17 + t * 1.4) < -0.7) p.r(x, y, 2, 1, '#a9c8e8'); }
        const by = 80 + wv(184, 2, 1.7);
        p.r(160, by - 2, 50, 7, '#f2c94c').r(160, by - 2, 50, 2, '#fff1a8').r(156, by, 4, 5, '#d98a2b').r(210, by, 4, 5, '#d98a2b').r(200, by - 9, 9, 7, '#d98a2b').r(207, by - 13, 5, 5, '#f2c94c').r(211, by - 11, 4, 2, '#e8672f').r(209, by - 12, 1, 1, '#141a24');
        man(p, 'kurt', 168, by + 6); man(p, 'me', 184, by + 6, { arm: 1 }); p.r(160, by, 42, 5, '#e0b53a');
        for (let x = 0; x < W; x += 2) { const y = 86 + wv(x, 2, 1.7); p.r(x, y, 2, 30, '#2f5d95'); if (Math.sin(x / 17 + t * 1.7 + 2) < -0.6) p.r(x, y, 2, 1, '#d6e8f8'); const z = 99 + wv(x, 4, 2); p.r(x, z, 2, 20, '#1d4070'); if (Math.sin(x / 17 + t * 2 + 4) < -0.75) p.r(x, z, 2, 1, '#8fb6dc'); }
        for (let i = 0; i < 40; i++) { const y = (t * 100 + i * 31) % 104; p.a(0.28, () => p.r(wrap(i * 53 - y * 0.4, 0, W), y, 1, 3, '#cfe0f4')); }
      },
    },
    // 10 · Realoptionen: Dieters Ölfeld am Scheideweg
    10: {
      s(p) {
        p.sky(['#2a2350', '#6a3f6c', '#c8665a', '#f4a45e', '#ffd58a'], 0, 72); p.disc(156, 58, 14, '#fff0b8').glow(156, 58, 44, '#ffdf9a', 0.1);
        for (let x = 0; x < W; x++) { const m = (x % 120) > 64 && (x % 120) < 108 ? 52 : 66; p.r(x, m, 1, 40, '#8f4a4c'); p.r(x, 70 + Math.sin(x / 40) * 2, 1, 44, '#b5694a'); }
        p.r(0, 80, W, 32, '#c98352').a(0.4, () => { for (let i = 0; i < 40; i++) p.r((i * 71) % W, 82 + ((i * 13) % 28), 5, 1, '#e0a06a'); });
        for (let y = 80; y < H; y++) { const k = (y - 80) / 32, w = 4 + k * 14; if (y > 93) p.r(180 - w * 1.2, y, w * 2.4, 1, '#f0cf9c'); else { const o = (93 - y) * 4.2; p.r(180 - o - w, y, w * 1.7, 1, '#f0cf9c').r(180 + o - w * 0.7, y, w * 1.7, 1, '#f0cf9c'); } }
        p.r(179, 64, 3, 32, '#6b4529').r(182, 66, 26, 7, '#3f8f5a').r(208, 68, 2, 3, '#3f8f5a').r(153, 76, 26, 7, '#b5443a').r(151, 78, 2, 3, '#b5443a').r(186, 69, 14, 1, '#f4f1ea').r(160, 79, 13, 1, '#f4f1ea');
        [[62, 88], [290, 90]].forEach(([x, y]) => { p.r(x, y - 5, 5, 5, '#5f8f55').r(x + 1, y - 18, 3, 18, '#5f8f55').r(x - 4, y - 13, 5, 2, '#5f8f55').r(x - 4, y - 17, 2, 5, '#5f8f55').r(x + 4, y - 10, 5, 2, '#5f8f55').r(x + 7, y - 15, 2, 6, '#5f8f55'); });
      },
      a(p, t) {
        [[90, 84, 0], [246, 82, 1.5]].forEach(([x, y, o]) => { const d = Math.round(Math.sin(t * 1.6 + o) * 5); p.line(x + 14, y - 22, x + 7, y, '#2a2230', 2).line(x + 14, y - 22, x + 22, y, '#2a2230', 2).line(x - 2, y - 22 + d, x + 30, y - 22 - d, '#2a2230', 3).r(x - 5, y - 25 + d, 6, 9, '#2a2230').r(x - 3, y - 16 + d, 1, 16 - d, '#2a2230').r(x + 27, y - 20 - d, 6, 6, '#d9b06a').r(x - 6, y, 40, 2, '#2a2230'); });
        man(p, 'dieter', 146, 106, { arm: 1 }); man(p, 'me', 168, 110); man(p, 'vera', 206, 106);
        p.r(wrap(t * 9, -10, W), 100 + Math.sin(t * 3) * 2, 5, 4, '#a8743f');
      },
    },
    // 11 · Finale: Feuerwerk über dem fertigen Haju-Turm
    11: {
      s(p) {
        p.sky(['#0a1226', '#14223f', '#26365c', '#54507a'], 0, GY); p.stars(70, 8, 56); p.town(GY, 88, 8, 24, ['#1a2c4c', '#203557'], 0.35); p.glow(180, 40, 60, '#d9b06a', 0.05); tower(p, 162, GY, 36, 72, 0.95); p.r(179, 14, 1, 10, '#c9ced6');
        p.r(0, GY - 2, W, H - GY + 2, '#2a2f45').r(0, GY - 2, W, 1, '#d9b06a').r(168, GY - 14, 24, 14, '#17324f').r(170, GY - 12, 9, 12, '#ffe2a0').r(181, GY - 12, 9, 12, '#ffe2a0'); p.r(174, GY - 2, 12, 16, '#983048');
      },
      a(p, t) {
        [[100, 34, 0, '#ffd27a'], [252, 28, 0.9, '#8fd1f0'], [70, 52, 1.7, '#f08a7e'], [288, 50, 2.3, '#b3e39a'], [134, 22, 2.9, '#d9b0f0'], [226, 44, 3.4, '#ffe9b0']].forEach(([x, y, o, col]) => {
          const k = ((t + o * 1.1) % 4) / 1.5;
          if (k < 0.3) p.r(x, y + 50 * (1 - k / 0.3), 1, 4, col);
          else if (k < 1) { const q = (k - 0.3) / 0.7, r = 20 * (1 - (1 - q) ** 3); p.a(1 - q * q, () => { for (let i = 0; i < 16; i++) { const a = (i * Math.PI) / 8; [1, 0.62].forEach((s) => p.r(x + Math.cos(a) * r * s, y + Math.sin(a) * r * s + q * q * 7, 1 + (s === 1 ? 1 : 0), 2, i % 3 ? col : '#ffffff')); } }); if (q < 0.35) p.glow(x, y, 26, col, 0.05); }
        });
        if (Math.floor(t * 1.6) % 2) p.r(178, 13, 3, 2, '#ff7a66');
        const b = (i) => (Math.floor(t * 3 + i * 1.7) % 3 === 0 ? 2 : 0);
        ['kurt', 'abzug', 'kredit', 'dieter', 'me'].forEach((w, i) => man(p, w, 82 + i * 17, 104, { up: b(i), arm: i % 2 === 0 || w === 'me' }));
        ['vreni', 'bilanz', 'hedgy', 'vera'].forEach((w, i) => man(p, w, 194 + i * 17, 104, { up: b(i + 5), arm: i % 2 === 1 }));
        ghost(p, 60, 66, t); ghost(p, 266, 62, t + 1, 1);
      },
    },
  };

  /* ---------- Taktgeber: 10 Bilder pro Sekunde, nur was sichtbar ist ---------- */
  const live = new Map();
  let timer = 0;
  const seen = 'IntersectionObserver' in window ? new IntersectionObserver((es) => { es.forEach((e) => { const o = live.get(e.target); if (o) o.vis = e.isIntersecting; }); wake(); }) : null;
  function tick() {
    timer = 0;
    let any = false;
    const t = performance.now() / 1000;
    live.forEach((o, cv) => {
      if (cv.isConnected) o.was = true;
      else { if (o.was) { live.delete(cv); if (seen) seen.unobserve(cv); if (o.off) o.off(); } return; }
      if (o.vis && !document.hidden && (!o.when || o.when())) { any = true; o.draw(t); }
    });
    if (any) timer = setTimeout(tick, 100);
  }
  function wake() { if (!timer && !calm.matches) timer = setTimeout(tick, 60); }
  document.addEventListener('visibilitychange', wake);
  const animate = (cv, draw, when, off) => { if (calm.matches) return; live.set(cv, { draw, when, off, vis: !seen, was: false }); if (seen) seen.observe(cv); };

  /* ---------- Antippen: Figuren hüpfen und sagen etwas ---------- */
  const QUIPS = {
    me: [['Ich habe einen Plan. Er hat drei Szenarien und eine Sensitivitätsanalyse.', 'I have a plan. It has three scenarios and a sensitivity analysis.'], ['Erst der NPV, dann der Kaffee. Meistens.', 'NPV first, then coffee. Usually.'], ['Sunk costs? Welche sunk costs?', 'Sunk costs? What sunk costs?']],
    dieter: [['Wachstum! Wohin, klären wir unterwegs.', 'Growth! Where to, we will figure out on the way.'], ['Mein Bauchgefühl hat eine IRR von 40 %.', 'My gut feeling has an IRR of 40%.'], ['Negativer NPV? Dann drehen wir die Tabelle halt um.', 'Negative NPV? Then we just turn the table upside down.']],
    kredit: [['Ich leihe Ihnen gern einen Schirm. Bei Regen hätte ich ihn gern zurück.', 'I am happy to lend you an umbrella. When it rains, I want it back.'], ['Covenants sind wie Hausregeln: Man liest sie erst, wenn es zu spät ist.', 'Covenants are like house rules: you only read them when it is too late.'], ['Haben Sie Sicherheiten? Ich meine: ausser Dieter.', 'Do you have collateral? Other than Dieter, I mean.']],
    abzug: [['Zinsen sind abzugsfähig. Mein schönster Satz.', 'Interest is deductible. My favourite sentence.'], ['Für diesen Klick schreibe ich Ihnen eine Quittung.', 'I will write you a receipt for that click.'], ['Dividenden? Aus versteuertem Gewinn. Tut mir jedes Mal weh.', 'Dividends? Paid from taxed profit. It hurts every time.']],
    hedgy: [['Nettes Unternehmen. Wäre schade, wenn es jemand restrukturiert.', 'Nice company. Shame if someone restructured it.'], ['Viel Cash haben Sie da. Schütten Sie es aus, bevor Dieter es findet.', 'Lots of cash you have there. Pay it out before Dieter finds it.'], ['Ich bin langfristig orientiert. Bis Donnerstag.', 'I am a long-term investor. Until Thursday.']],
    vreni: [['Schätzli, streust du auch schön dein Risiko?', 'Dear, are you diversifying properly?'], ['Wenn ich Dividende will, verkaufe ich eine Aktie. Hat mir ein Geist erklärt.', 'If I want a dividend, I sell a share. A ghost explained that to me.'], ['Iss etwas, du siehst aus wie ein Zerobond.', 'Eat something, you look like a zero-coupon bond.']],
    bilanz: [['Aktiven gleich Passiven. Alles andere besprechen wir im Ausschuss.', 'Assets equal liabilities. Everything else goes to the committee.'], ['Das kommt ins Protokoll.', 'That goes in the minutes.'], ['Bitte bringen Sie eine Bewertung mit, keine Stimmung.', 'Please bring a valuation, not a mood.']],
    kurt: [['Ich war in den Ferien. Das Marktrisiko leider nicht.', 'I was on holiday. Market risk, sadly, was not.'], ['Idiosynkratisches Risiko? Wegdiversifiziert. Sonnenbrand? Leider nicht.', 'Idiosyncratic risk? Diversified away. Sunburn? Sadly not.'], ['Ein Put ist wie eine Schwimmweste: langweilig, bis er es nicht mehr ist.', 'A put is like a life jacket: boring until it is not.']],
    vera: [['g = 4 %, für immer. Was soll schon passieren?', 'g = 4%, forever. What could go wrong?'], ['Eine WACC für alles. Spart enorm Zeit.', 'One WACC for everything. Saves so much time.'], ['Warten hat auch einen Wert. Darum kommt meine Rechnung später.', 'Waiting has value too. That is why my invoice comes later.']],
    modi: [['Die Pizza wird nicht grösser, wenn man sie anders schneidet.', 'The pizza does not get bigger because you slice it differently.'], ['Ohne Steuern und Friktionen wäre ich längst im Ruhestand.', 'Without taxes and frictions I would have retired long ago.'], ['Buh. Das war ein Arbitrage-Argument.', 'Boo. That was an arbitrage argument.']],
    miller: [['Persönliche Steuern vergisst jeder. Ich nicht. Ich bin tot, nicht vergesslich.', 'Everyone forgets personal taxes. Not me. I am dead, not forgetful.'], ['Pferd-und-Hase-Ragout: ein Pferd Steuern, ein Hase Konkurskosten.', 'Horse and rabbit stew: one horse of taxes, one rabbit of bankruptcy costs.'], ['Schweben ist auch nur Leverage ohne Boden.', 'Floating is just leverage without a floor.']],
  };
  const said = {};
  function talk(cv, me, redraw) {
    const at = (e) => {
      const r = cv.getBoundingClientRect(), s = Math.max(r.width / W, r.height / H), ox = (r.width - W * s) / 2, oy = r.height - H * s;
      const x = (e.clientX - r.left - ox) / s, y = (e.clientY - r.top - oy) / s, pad = e.pointerType === 'mouse' ? 0 : 5;
      const hit = [...me.hits].reverse().find((q) => x >= q.x - pad && x <= q.x + q.w + pad && y >= q.y - pad && y <= q.y + q.h + pad);
      return { hit, s, ox, oy, r };
    };
    cv.addEventListener('pointermove', (e) => { cv.style.cursor = at(e).hit ? 'pointer' : ''; });
    cv.addEventListener('click', (e) => {
      const { hit, s, ox, oy, r } = at(e), box = cv.parentElement;
      box.querySelectorAll('.quip').forEach((q) => q.remove());
      if (!hit) return;
      me.tip = false; me.hop[hit.who] = performance.now() / 1000; redraw();
      const list = QUIPS[hit.who], n = (said[hit.who] = ((said[hit.who] ?? -1) + 1) % list.length);
      const q = document.createElement('div'), b = document.createElement('b'), nm = GAME.chars[hit.who].name;
      q.className = 'quip'; b.textContent = nm[GAME.lang] || nm;
      q.append(b, list[n][GAME.lang === 'en' ? 1 : 0]);
      box.append(q);
      const x = ox + (hit.x + hit.w / 2) * s, y = oy + hit.y * s, w = q.offsetWidth;
      const left = Math.max(8, Math.min(r.width - w - 8, x - w / 2));
      q.style.left = left + 'px'; q.style.top = Math.max(6, y - q.offsetHeight - 10) + 'px'; q.style.setProperty('--tip', Math.max(12, Math.min(w - 12, x - left)) + 'px');
      if (y - q.offsetHeight - 10 < 6) { // oben kein Platz: neben die Figur
        const gap = (hit.w / 2) * s + 8, fitsR = x + gap + w < r.width - 8, fitsL = x - gap - w > 8;
        q.classList.add('side');
        if (fitsR || fitsL) { q.style.left = (fitsR ? x + gap : x - gap - w) + 'px'; q.style.top = Math.max(6, y) + 'px'; }
        else q.style.top = Math.min(r.height - q.offsetHeight - 6, y + hit.h * s + 4) + 'px'; // schmal: darunter
      }
      sfx('talk');
      setTimeout(() => q.remove(), 5000);
    });
  }

  /* ---------- Töne: aus, bis man sie in den Einstellungen einschaltet ---------- */
  const SKEY = 'cfo-sim-sound';
  let loud = false, ac = null;
  try { loud = localStorage.getItem(SKEY) === '1'; } catch (e) { /* privater Modus */ }
  const TUNES = { ok: [523, 784], no: [196, 156], talk: [392, 440, 370], bell: [1319, 1319], win: [523, 659, 784, 1047] };
  function sfx(k, up = 0) {
    if (!loud) return;
    try {
      ac = ac || new AudioContext();
      ac.resume();
      TUNES[k].forEach((f, i) => {
        const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + i * 0.09;
        o.type = k === 'bell' ? 'sine' : 'square'; o.frequency.value = f * 2 ** (Math.min(up, 8) / 12);
        g.gain.setValueAtTime(0.045, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
        o.connect(g).connect(ac.destination); o.start(t); o.stop(t + 0.17);
      });
    } catch (e) { /* kein Ton möglich */ }
  }
  // ohne Argument: Zustand lesen
  function sound(on) {
    if (on != null) { loud = on; try { localStorage.setItem(SKEY, on ? '1' : '0'); } catch (e) { /* ignorieren */ } sfx('win'); }
    return loud;
  }

  const stills = {};
  // Bild zu einem Kapitel; hover: bewegt sich nur unter der Maus (für die Kapitelliste)
  function scene(nr, hover) {
    const sc = SCENES[nr];
    if (!sc) return null;
    const cv = document.createElement('canvas');
    cv.width = W; cv.height = H; cv.className = 'stage-cv'; cv.setAttribute('aria-hidden', 'true');
    if (!stills[nr]) { const b = document.createElement('canvas'); b.width = W; b.height = H; sc.s(brush(b)); stills[nr] = b; }
    const p = brush(cv);
    const me = { hits: [], hop: {}, t: 0, tip: !hover };
    const draw = (t) => {
      me.hits = []; me.t = t; act = me;
      p.c.drawImage(stills[nr], 0, 0); sc.a(p, t);
      act = null;
      const q = me.tip && me.hits[0]; // Sprechzeichen, bis man zum ersten Mal jemanden antippt
      if (q) { const x = q.x + 4, y = q.y - 11 - (Math.floor(t * 2) % 2); p.r(x, y, 13, 8, '#f4f1ea').r(x + 2, y + 8, 3, 2, '#f4f1ea'); for (let i = 0; i < 3; i++) p.r(x + 2 + i * 4, y + 3, 2, 2, '#17324f'); }
    };
    draw(3.1);
    if (hover) {
      let on = false;
      setTimeout(() => { const host = cv.closest('button'); if (!host) return; const set = (v) => () => { on = v; wake(); }; host.addEventListener('pointerenter', set(true)); host.addEventListener('pointerleave', set(false)); host.addEventListener('focus', set(true)); host.addEventListener('blur', set(false)); }, 0);
      animate(cv, draw, () => on);
    } else { animate(cv, draw); talk(cv, me, () => { if (calm.matches) draw(me.t); }); }
    return cv;
  }

  /* ---------- Titelfeld: Oerlikon bei Nacht. Der Haju-Turm wächst um ein Stockwerk pro abgeschlossenem Kapitel ---------- */
  function city(done, total, rooms) { // rooms: [{ label, go }] von unten nach oben, macht die Stadt anklickbar
    const cv = document.createElement('canvas');
    cv.className = 'city-cv'; cv.setAttribute('aria-hidden', 'true');
    const CH = 88, G = 80, FL = 5;
    let base = null, p = null, w = 0, tx = 0, hot = -1, boost = 0, extra = 0, tram = 0, last = 4;
    const top = () => G - 7 - done * FL;
    const free = (x, y) => y > 40 || x < w / 2 - 50 || x > w / 2 + 124; // keine Sterne hinter dem Text
    function build() {
      const host = cv.parentElement; if (!host) return;
      const cssW = host.clientWidth; if (!cssW) return;
      const px = cssW < 640 ? 2 : 3;
      w = Math.ceil(cssW / px); cv.width = w; cv.height = CH; cv.style.width = w * px + 'px'; cv.style.height = CH * px + 'px';
      tx = Math.round((cssW < 640 ? 62 : Math.max(24, cssW / 2 - 370) + 70) / px) - 14; // unter der Rosette
      base = document.createElement('canvas'); base.width = w; base.height = CH;
      const b = brush(base), f = rng(19);
      [['#c9a46b', 8, 0.05], ['#c9a46b', 18, 0.045], ['#d98a5a', 28, 0.035]].forEach(([c, h, a]) => b.a(a, () => b.r(0, G - h - 8, w, h + 8, c)));
      const sf = rng(7);
      for (let i = 0; i < w / 6; i++) { const x = Math.floor(sf() * w), y = Math.floor(sf() * 48), al = 0.25 + sf() * 0.6; if (free(x, y)) b.a(al, () => b.r(x, y, 1, 1, '#e2c28a')); }
      b.a(0.5, () => b.town(G, 5, 16, 34, ['#1a2a46', '#1d3050'], 0.05));
      b.town(G, 17, 8, 22, ['#1b2f4d', '#213a5e', '#182943'], 0.24);
      for (let x = 6; x < w; x += 23 + Math.floor(f() * 9)) if (x < tx - 8 || x > tx + 34) { if (f() < 0.6) b.r(x, G - 5, 1, 5, '#3a2f2c').disc(x, G - 7, 3, '#1f4a42').r(x - 2, G - 9, 2, 1, '#2f6a5a'); else { b.r(x, G - 11, 1, 11, '#4a5873').r(x, G - 11, 3, 1, '#4a5873').r(x + 2, G - 10, 1, 1, '#ffe2a0').glow(x + 2, G - 8, 5, '#ffe2a0', 0.07); } }
      // Haju-Turm: fertige Stockwerke, darüber das Stahlgerüst der offenen Kapitel
      const TW = 28, t0 = top(), full = G - 7 - total * FL;
      b.glow(tx + 14, t0 + 12, 34, '#d9b06a', 0.035);
      if (done < total) { for (const x of [tx, tx + 9, tx + 18, tx + TW - 1]) b.r(x, full, 1, t0 - full, '#6f7d96'); for (let y = full; y < t0; y += FL) b.r(tx, y, TW, 1, '#6f7d96'); for (let y = full; y + FL <= t0; y += FL * 2) b.a(0.6, () => b.line(tx + 1, y + 1, tx + 9, y + FL, '#6f7d96').line(tx + 19, y + FL, tx + TW - 2, y + 1, '#6f7d96')); }
      b.r(tx - 2, G - 7, TW + 4, 7, '#35568a').r(tx - 2, G - 8, TW + 4, 1, '#d9b06a').r(tx + 10, G - 5, 8, 5, '#ffe2a0').r(tx + 13.5, G - 5, 1, 5, '#8f6c3c');
      for (let k = 0; k < done; k++) { const y = G - 7 - (k + 1) * FL; b.r(tx, y, TW, FL, '#2f5082').r(tx + TW - 4, y, 4, FL, '#24406b').r(tx, y + FL - 1, TW, 1, '#22406c'); for (let x = tx + 2; x < tx + TW - 5; x += 3) b.r(x, y + 1, 2, 2, f() < 0.72 ? '#f2cf85' : '#1b3153'); }
      if (done) b.r(tx - 1, t0 - 1, TW + 2, 1, '#d9b06a');
      if (done >= total) { b.r(tx + 6, t0 - 11, 16, 10, '#24406b').r(tx + 6, t0 - 12, 16, 1, '#d9b06a').r(tx + 14, t0 - 18, 1, 6, '#c9ced6'); ['k...k', 'k...k', 'kkkkk', 'k...k', 'k...k'].forEach((r, j) => [...r].forEach((ch, i) => ch === 'k' && b.r(tx + 12 + i, t0 - 9 + j, 1, 1, '#ffe9b0'))); }
      b.r(0, G, w, CH - G, '#0b1524').r(0, G, w, 1, '#3f5474').r(0, G + 4, w, 1, '#33445e');
      p = brush(cv);
      draw(4);
    }
    function draw(t) {
      if (!p) return;
      last = t;
      p.c.clearRect(0, 0, w, CH); p.c.drawImage(base, 0, 0);
      const f = rng(23); for (let i = 0; i < 14; i++) { const x = Math.floor(f() * w), y = Math.floor(f() * 44); if (free(x, y) && Math.floor(t * 1.5 + i) % 5 === 0) p.r(x, y, 1, 1, '#ffffff'); }
      cloud(p, wrap(w * 0.55 + t * 1.4, -30, w), 40, '#22334f'); cloud(p, wrap(w * 0.1 + t, -30, w), 30, '#1d2c46');
      if (done < total) { // Kran mit schwebendem Träger
        const y = G - 7 - total * FL - 9, x = tx + 32, hx = x - 8 - Math.round((Math.sin(t * 0.35) + 1) * 9), hy = y + 8 + Math.round((Math.sin(t * 0.5) + 1) * 4);
        p.r(x, y, 2, G - y, '#d9a441'); for (let k = y + 3; k < G; k += 4) p.r(x + 1, k, 2, 1, '#a5782a');
        p.r(x - 32, y, 46, 1, '#f2c45c').r(x - 30, y + 2, 40, 1, '#a5782a').r(x + 9, y + 1, 5, 4, '#6f7d96').r(x - 1, y - 4, 4, 4, '#d9a441').r(hx, y + 2, 1, hy - y - 2, '#c9ced6').r(hx - 4, hy, 9, 2, '#e8705f');
        if (Math.floor(t * 1.4) % 2) p.r(x - 32, y - 1, 1, 1, '#ff7a66');
      } else if (Math.floor(t * 1.4) % 2) p.r(tx + 14, top() - 19, 1, 1, '#ff7a66');
      if (boost > 0) { boost--; extra += 5; }
      if (hot >= 0) { const y = G - 7 - (hot + 1) * FL; p.a(0.35, () => p.r(tx, y, 28, FL, '#ffe2a0')).r(tx - 2, y, 32, 1, '#ffe9b0').r(tx - 2, y + FL - 1, 32, 1, '#ffe9b0').r(tx + 30, y + 2, 6, 1, '#ffe9b0'); }
      const x = (tram = Math.round(wrap(w * 0.35 + t * 11 + extra, -70, w + 40))), y = G - 7; // Tram
      p.a(0.14, () => { for (let i = 0; i < 16; i++) p.r(x + 41 + i, y + 3 - i * 0.12, 1, 3 + i * 0.25, '#ffe9b0'); });
      for (const o of [0, 21]) { p.r(x + o, y, 20, 9, '#3b6a9e').r(x + o, y, 20, 1, '#8fb6dc').r(x + o, y + 6, 20, 1, '#f4f1ea'); for (let i = 1; i < 18; i += 4) p.r(x + o + i, y + 2, 3, 3, '#ffe9a8'); p.r(x + o + 3, y + 9, 3, 2, '#0a0e15').r(x + o + 14, y + 9, 3, 2, '#0a0e15'); }
      p.r(x + 20, y + 2, 1, 6, '#141a24').line(x + 28, y - 1, x + 31, y - 5, '#8a97ad').line(x + 31, y - 5, x + 34, y - 1, '#8a97ad').a(0.6, () => p.r(0, y - 5, w, 1, '#33445e'));
    }
    if (rooms) {
      const tag = document.createElement('button');
      tag.className = 'floor-tag'; tag.tabIndex = -1; tag.hidden = true;
      tag.onclick = () => hot >= 0 && rooms[hot].go();
      setTimeout(() => cv.after(tag), 0);
      const at = (e) => { const r = cv.getBoundingClientRect(), s = r.width / w; return { s, x: (e.clientX - r.left) / s, y: (e.clientY - r.top) / s }; };
      const floorAt = ({ x, y }) => { const k = Math.floor((G - 7 - y) / FL); return x >= tx - 3 && x <= tx + 31 && k >= 0 && k < total ? k : -1; };
      const pick = (k, s) => {
        if (k === hot) return;
        hot = k; tag.hidden = k < 0;
        if (k >= 0) { tag.textContent = rooms[k].label; tag.style.left = (tx + 38) * s + 'px'; tag.style.bottom = (CH - G + 7 + k * FL) * s - 8 + 'px'; }
        draw(last);
      };
      const tramAt = ({ x, y }) => x >= tram - 2 && x <= tram + 43 && y >= G - 12;
      cv.addEventListener('pointermove', (e) => { const q = at(e), k = floorAt(q); if (e.pointerType === 'mouse') pick(k, q.s); cv.style.cursor = k >= 0 || tramAt(q) ? 'pointer' : ''; });
      setTimeout(() => cv.parentElement && cv.parentElement.addEventListener('pointerleave', () => pick(-1, 1)), 0);
      cv.addEventListener('click', (e) => {
        const q = at(e), k = floorAt(q);
        if (k >= 0) { if (e.pointerType === 'mouse') rooms[k].go(); else pick(k, q.s); return; } // Touch: erst Schild, dann öffnen
        pick(-1, 1);
        if (tramAt(q)) { boost = 24; sfx('bell'); } else burst({ left: e.clientX, top: e.clientY, width: 0, height: 0 }, 30);
      });
    }
    const ro = new ResizeObserver(build);
    setTimeout(() => { if (cv.parentElement) ro.observe(cv.parentElement); build(); }, 0);
    animate(cv, draw, null, () => ro.disconnect());
    return cv;
  }

  /* ---------- Konfetti aus Pixeln ---------- */
  function burst(el, n = 26) {
    if (calm.matches || !el || el.isConnected === false) return; // el: Element oder Punkt auf dem Bildschirm
    const b = el.getBoundingClientRect ? el.getBoundingClientRect() : el, cv = document.createElement('canvas'), S = 3;
    cv.className = 'fx-cv'; cv.setAttribute('aria-hidden', 'true');
    cv.width = Math.ceil(innerWidth / S); cv.height = Math.ceil(innerHeight / S);
    document.body.append(cv);
    const c = cv.getContext('2d'), cols = ['#e2b45f', '#ffe2a0', '#c9a46b', '#5d8fc4', '#7cc39a', '#f4f1ea'];
    const cx = Math.min(b.left + b.width / 2, innerWidth) / S, cy = Math.max(60, Math.min(b.top + Math.min(b.height / 2, 120), innerHeight - 60)) / S;
    const bits = Array.from({ length: n }, (_, i) => { const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.5, v = 40 + Math.random() * 95; return { x: cx + (Math.random() - 0.5) * Math.min(b.width / S, 120), y: cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v, c: cols[i % cols.length], s: Math.random() < 0.35 ? 2 : 1 }; });
    let last = performance.now(), age = 0;
    (function step(now) {
      const dt = Math.max(0, Math.min(0.05, (now - last) / 1000)); last = now; age += dt;
      c.clearRect(0, 0, cv.width, cv.height);
      c.globalAlpha = Math.max(0, Math.min(1, (1.5 - age) * 2));
      bits.forEach((q) => { q.vy += 170 * dt; q.vx *= 1 - dt; q.x += q.vx * dt; q.y += q.vy * dt; c.fillStyle = q.c; c.fillRect(Math.round(q.x), Math.round(q.y), q.s, q.s + (Math.floor(age * 10 + q.vx) % 2)); });
      if (age < 1.5) requestAnimationFrame(step); else cv.remove();
    })(last);
  }

  /* ---------- Icons der Werkzeuge (16 × 16) ---------- */
  const ICONS = {
    sign: ['.......kk.......', '..kkkkkkkkkkkk..', '..kyyyyyyyyyyyk.', '..kynnnnnnnyyyyk', '..kyyyyyyyyyyyk.', '..kkkkkkkkkkkk..', '.......kk.......', '..kkkkkkkkkkkk..', '.kwwwwwwwwwwwk..', 'kwwwwnnnnnnnwk..', '.kwwwwwwwwwwwk..', '..kkkkkkkkkkkk..', '......kBBk......', '......kBBk......', '......kBBk......', '....kkkkkkkk....'],
    coffee: ['.....G...G......', '......G...G.....', '.....G...G......', '................', '..kkkkkkkkkkk...', '..kBhhhhhhhBk...', '..kwwwwwwwwwkkk.', '..kwwwwwwwwwk.k.', '..kwwwyywwwwk.k.', '..kwwwyywwwwkkk.', '..kwwwwwwwwGk...', '...kwwwwwwGk....', '....kkkkkkk.....', '.kbbbbbbbbbbbk..', '..kkkkkkkkkkk...', '................'],
    reel: ['...kkkkkkkkkk...', '..kDDDDDDDDDDk..', '..kDnnnnnnnnDk..', '..kDnnwnnnnnDk..', '..kDnnwwnnnnDk..', '..kDnnwwwnnnDk..', '..kDnnwwwwnnDk..', '..kDnnwwwnnnDk..', '..kDnnwwnnnnDk..', '..kDnnwnnnnnDk..', '..kDnnnnnnnnDk..', '..kDnyyynrrnDk..', '..kDnnnnnnnnDk..', '..kDDDDkkDDDDk..', '...kkkkkkkkkk...', '................'],
    book: ['................', '..kkkkkkkkkkkk..', '.krrrrrrrrrrrrk.', '.kprrrrrrrrrrrk.', '.kprryyyyyyyrrk.', '.kprrrrrrrrrrrk.', '.kprrryyyyyrrrk.', '.kprrrrrrrrrrrk.', '.kprrrrrrrrrrrk.', '.kprrrrrrrrrrrk.', '.kprrrrrrrrrrrk.', '.kpkkkkkkkkkkkk.', '.kkwwwwwwwwwwGk.', '.kprrrrrrrrrrrk.', '..kkkkkkkkkkkk..', '................'],
    ladder: ['................', '...........kkkk.', '..........kyyYyk', '..........kyyyyk', '...........kkkk.', '...........kkkk.', '...........kBBk.', '........kkkkBbk.', '........kBBBBbk.', '.....kkkkBbbbbk.', '.....kBBBBbbbbk.', '..kkkkBbbbbbbbk.', '..kBBBBbbbbbbbk.', '..kBbbbbbbbbbbk.', '..kkkkkkkkkkkkk.', '................'],
    onion: ['.......gg.......', '......glg.......', '.......gg.......', '......kBBk......', '.....kBppBk.....', '...kkBpWWpBkk...', '..kBBpWppWpBBk..', '.kBppWpWWpWppBk.', '.kBpWpWppWpWpBk.', '.kBpWpWppWpWpBk.', '.kBpWppWWppWpBk.', '..kBpWWppWWpBk..', '...kBppWWppBk...', '....kkBBBBkk....', '......kbbk......', '.......kk.......'],
    paper: ['...kkkkkkkkk....', '...kWWWWWWWkk...', '...kWWWWWWWkGk..', '...kWnnnnWWkkkk.', '...kWWWWWWWWWWk.', '...kWGGGGGGGGWk.', '...kWWWWWWWWWWk.', '...kWGGGGGGWWWk.', '...kWWWWWWWWWWk.', '...kWyyyyyyyyWk.', '...kWWWWWWWWWWk.', '...kWGGGGGWWWWk.', '...kWWWWWWWrrWk.', '...kWWWWWWWrrWk.', '...kkkkkkkkkkkk.', '................'],
  };
  const icon = (k) => (ICONS[k] && GAME.pixel ? GAME.pixel.svg(ICONS[k], 'px-tool') : '');

  GAME.stage = { scene, city, burst, icon, sfx, sound, has: (nr) => !!SCENES[nr] };
})();
