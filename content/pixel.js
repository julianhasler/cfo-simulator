/* Pixel-Art: kleine Sprites, die das Spiel lebendiger machen.
   Jedes Sprite ist ein Raster aus Zeichen; jedes Zeichen steht für eine Farbe der Palette (Punkt = leer).
   Kapitel-Icons: GAME.pixel.chapter(nr). Neues Kapitel: Eintrag in CH ergänzen (sonst Münze).
   Gerendert als SVG mit crispEdges, damit die Pixel auf jeder Grösse scharf bleiben. */
(function () {
  const PAL = {
    k: '#141a24', w: '#f4f1ea', W: '#ffffff', G: '#8a8f99', D: '#5a6170', g: '#3f9a5b', l: '#8fd18a',
    r: '#c0392b', R: '#e8705f', y: '#f2c94c', Y: '#fff1a8', o: '#d98a2b', b: '#b98a45', B: '#e2c28a',
    n: '#17324f', N: '#3b6a9e', c: '#9fd3ef', s: '#f0c9a6', h: '#3a2a20', p: '#8e2a40',
  };

  // Raster -> SVG; gleiche Farben in einer Zeile werden zu einem Rechteck zusammengefasst
  const svg = (rows, cls = '', extra = '') => {
    const H = rows.length, W = rows[0].length;
    let out = '';
    rows.forEach((row, y) => {
      let x = 0;
      while (x < W) {
        const ch = row[x];
        let e = x + 1;
        while (e < W && row[e] === ch) e++;
        if (ch !== '.' && PAL[ch]) out += `<rect x="${x}" y="${y}" width="${e - x}" height="1" fill="${PAL[ch]}"/>`;
        x = e;
      }
    });
    return `<svg class="px ${cls}" viewBox="0 0 ${W} ${H}" shape-rendering="crispEdges" aria-hidden="true">${out}${extra}</svg>`;
  };

  // Kleine Zeichenfläche mit automatischer Kontur
  const canvas = (w, h) => {
    const g = Array.from({ length: h }, () => Array(w).fill('.'));
    const o = {
      set(x, y, c) { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < w && y < h) g[y][x] = c; return o; },
      rect(x, y, ww, hh, c) { for (let j = 0; j < hh; j++) for (let i = 0; i < ww; i++) o.set(x + i, y + j, c); return o; },
      ell(cx, cy, rx, ry, c, test) { for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2 <= 1 && (!test || test(x, y))) o.set(x, y, c); return o; },
      draw(x, y, rows) { rows.forEach((s, j) => [...s].forEach((c, i) => { if (c !== '.') o.set(x + i, y + j, c); })); return o; },
      line(x0, y0, x1, y1, c) { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)); for (let i = 0; i <= n; i++) o.set(x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n, c); return o; },
      outline(c = 'k') {
        const src = g.map((r) => r.slice());
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
          if (src[y][x] !== '.') continue;
          const nb = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => src[y + dy] && src[y + dy][x + dx] && src[y + dy][x + dx] !== '.');
          if (nb) g[y][x] = c;
        }
        return o;
      },
      rows() { return g.map((r) => r.join('')); },
    };
    return o;
  };

  /* ---------- Kapitel-Icons (16 × 16) ---------- */
  const coins = () => {
    const c = canvas(16, 16);
    for (let i = 0; i < 4; i++) { c.rect(1, 13 - 3 * i, 8, 2, 'b'); c.rect(1, 13 - 3 * i, 8, 1, 'y'); }
    c.ell(11.5, 8.5, 3.6, 4.6, 'y').outline();
    c.draw(10, 6, ['ooo', 'o..', 'oo.', 'o..', 'o..']).set(13, 6, 'Y').set(13, 7, 'Y');
    return c.rows();
  };
  const CH = {
    1: coins,
    2: () => ['................', '................', '...kkkkkkkkkk...', '..kWwwwwwwwwwk..', '..kwnnwwwwnnwk..', '..kwnnwwwwnnwk..', '..kwwwwwwwwwwk..', '..kwwwwnnwwwwk..', '..kwwwwnnwwwwk..', '..kwwwwwwwwwwk..', '..kwnnwwwwnnwk..', '..kwnnwwwwnnwk..', '..kGwwwwwwwwGk..', '...kkkkkkkkkk...', '................', '................'],
    3: () => ['................', '.......kk.......', '......kBBk......', '.kkkkkkbbkkkkkk.', '.BbbbbbbbbbbbbB.', '.k.....bb.....k.', 'k.k....bb....k.k', 'k..k...bb...k..k', 'kkkkk..bb..kkkkk', '.kyyk..bb..kcck.', '..kk...bb...kk..', '.......bb.......', '.......bb.......', '.....kbbbbk.....', '....kbbbbbbk....', '....kkkkkkkk....'],
    4: () => {
      const c = canvas(16, 16);
      const inQ = (x, y) => x >= 7 && y < 9;
      c.ell(7, 9, 6, 6, 'N', (x, y) => !inQ(x, y));
      c.ell(9, 7, 6, 6, 'y', (x, y) => x >= 9 && y < 7);
      c.outline();
      c.set(4, 6, 'c').set(3, 7, 'c').set(3, 8, 'c').set(12, 3, 'Y');
      return c.rows();
    },
    5: () => {
      const c = canvas(16, 16);
      c.rect(3, 1, 10, 12, 'w');
      for (let x = 3; x < 13; x += 2) c.set(x, 13, 'w');
      c.outline();
      c.rect(5, 3, 6, 1, 'G').rect(5, 5, 4, 1, 'G').rect(5, 7, 6, 1, 'G').rect(5, 9, 2, 1, 'G');
      c.draw(8, 9, ['r..r', '..r.', '.r..', 'r..r']);
      return c.rows();
    },
    6: () => {
      const c = canvas(16, 16);
      c.rect(1, 1, 14, 13, 'w').outline();
      for (let x = 2; x < 15; x += 3) for (let y = 2; y < 14; y += 2) c.set(x, y, 'B');
      [0, 1].forEach((o) => c.line(2, 4 + o, 5, 3 + o, 'g').line(5, 3 + o, 7, 6 + o, 'g').line(7, 6 + o, 9, 5 + o, 'R').line(9, 5 + o, 11, 10 + o, 'r'));
      c.draw(10, 10, ['..r.', '..rr', 'rrrr']);
      return c.rows();
    },
    7: () => {
      const c = canvas(16, 16);
      c.ell(8, 9.5, 6.2, 4.6, 'y').set(1, 9, 'y').set(14, 9, 'y').set(14, 10, 'y');
      c.draw(8, 2, ['..gg', '.ggl', 'ggl.']);
      c.outline();
      c.set(7, 5, 'h').set(5, 7, 'Y').set(6, 7, 'Y').set(4, 8, 'Y').set(11, 12, 'o').set(12, 11, 'o');
      return c.rows();
    },
    8: () => {
      const c = canvas(16, 16);
      c.ell(11.5, 4, 2.6, 2.6, 'y');
      c.rect(1, 9, 13, 4, 'N');
      c.rect(6, 13, 2, 2, 'G');
      c.outline();
      [[11, 0], [15, 4], [8, 2], [14, 1], [8, 6], [14, 7]].forEach(([x, y]) => c.set(x, y, 'o'));
      for (let x = 4; x < 14; x += 3) for (let y = 9; y < 13; y++) c.set(x, y, 'c');
      c.rect(1, 10, 13, 1, 'c');
      c.set(10, 3, 'Y');
      return c.rows();
    },
    9: () => {
      const c = canvas(16, 16);
      c.rect(1, 4, 14, 8, 'B');
      c.set(1, 7, '.').set(1, 8, '.').set(14, 7, '.').set(14, 8, '.');
      c.outline();
      for (let y = 5; y < 11; y += 2) c.set(10, y, 'b');
      c.draw(3, 6, ['nnn', 'n..', 'n..', 'nnn']).rect(7, 6, 2, 1, 'b').rect(7, 9, 2, 1, 'b').draw(11, 6, ['r.r', '.r.', 'r.r']).set(12, 9, 'r');
      return c.rows();
    },
    10: () => {
      // Entscheidungsbaum: ein Ast nach oben (grün), einer nach unten (rot), Knoten in Gold
      const c = canvas(16, 16);
      c.line(2, 8, 7, 8, 'n').line(2, 9, 7, 9, 'n');
      c.line(7, 8, 12, 3, 'g').line(7, 9, 12, 4, 'g');
      c.line(7, 8, 12, 13, 'r').line(7, 9, 12, 14, 'r');
      c.ell(2.5, 8.5, 1.8, 1.8, 'y').ell(7.5, 8.5, 1.8, 1.8, 'y');
      c.rect(12, 2, 3, 3, 'l').rect(12, 12, 3, 3, 'R');
      c.outline();
      return c.rows();
    },
    11: () => {
      // Anleihe-Urkunde mit Pfeil zur Aktie
      const c = canvas(16, 16);
      c.rect(1, 3, 8, 10, 'w');
      c.rect(10, 6, 5, 7, 'B');
      c.outline();
      c.rect(2, 5, 6, 1, 'G').rect(2, 7, 4, 1, 'G').rect(2, 9, 5, 1, 'G').set(6, 11, 'r').set(7, 11, 'r');
      c.rect(11, 8, 3, 1, 'b').rect(11, 10, 3, 1, 'b');
      c.draw(7, 1, ['..y.', 'yyyy', '..y.']);
      return c.rows();
    },
  };
  const cache = {};
  const chapter = (nr) => cache[nr] || (cache[nr] = svg((CH[nr] || coins)(), 'px-ch'));

  /* ---------- Figuren und Belohnungen ---------- */
  const walkerTop = ['....hhhh....', '...hhhhhh...', '...hssssh...', '...skssks...', '...ssssss...', '....ssss....', '...nnwwnn...', '..nnnwbnnn..', '..snnnbnnns.', '...nnnnnn...'];
  const walkerA = walkerTop.concat(['...nn..nn...', '...nn..nn...', '...kk..kk...']);
  const walkerB = walkerTop.concat(['..nn....nn..', '..nn....nn..', '..kk....kk..']);
  const g2 = (rows, cls) => svg(rows).replace(/^<svg[^>]*>/, `<g class="${cls}">`).replace(/<\/svg>$/, '</g>');
  const walker = () => `<svg class="px px-walker" viewBox="0 0 12 13" shape-rendering="crispEdges" aria-hidden="true">${g2(walkerA, 'wa')}${g2(walkerB, 'wb')}</svg>`;

  const coin = () => {
    const c = canvas(10, 10);
    c.ell(5, 5, 4, 4, 'y').outline();
    c.draw(4, 3, ['oo', 'o.', 'oo', 'o.']).set(3, 2, 'Y');
    return svg(c.rows(), 'px-coin');
  };
  const trophy = () => svg(['....kkkkkkkk....', '.kkkyyyyyyyykkk.', 'kyykyYyyyyyykyyk', 'ky.kyYyyyyyykyk.', '.kykyyyyyyyykyk.', '..kkyyyyyyyykk..', '....kyyyyyyk....', '.....kyyyyk.....', '......kook......', '......kook......', '.....kyyyyk.....', '....kkkkkkkk....', '....kbbbbbbk....', '....kbBBBBbk....', '....kkkkkkkk....'], 'px-trophy');
  const star = () => svg(['.......k.......', '......kyk......', '......kyk......', '.....kyYyk.....', 'kkkkkkyYyykkkkk', '.kyyyyyyyyyyyk.', '..kyyyyyyyyyk..', '...kyyyyyyyk...', '...kyyykyyyk...', '..kyyyk.kyyyk..', '..kyyk...kyyk..', '.kyk.......kyk.', '.kk.........kk.'], 'px-star');

  if (window.GAME) GAME.pixel = { svg, chapter, walker, coin, trophy, star };
})();
