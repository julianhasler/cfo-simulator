/* Profilbilder der Figuren: selbst gezeichnete Mini-Karikaturen (48×48), keine Emoji.
   Neue Figur: Eintrag mit demselben Schlüssel wie in chars ergänzen. Ohne Eintrag zeigt das Spiel Initialen. */
(function () {
  const INK = '#141a24';
  const svg = (bg, inner) => `<svg viewBox="0 0 48 48" aria-hidden="true"><rect width="48" height="48" fill="${bg}"/>${inner}</svg>`;
  const line = (d, w = 1.5, c = INK) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const fill = (d, c) => `<path d="${d}" fill="${c}"/>`;
  const dot = (x, y, r, c = INK) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
  const body = (c) => fill('M5 48c0-9.5 7.5-14 19-14s19 4.5 19 14Z', c);
  const head = (skin, cy = 22, r = 10.5) => `<circle cx="${24 - r}" cy="${cy + 1}" r="2.1" fill="${skin}"/><circle cx="${24 + r}" cy="${cy + 1}" r="2.1" fill="${skin}"/><circle cx="24" cy="${cy}" r="${r}" fill="${skin}"/>`;
  const ghostShape = fill('M11 47V21a13 13 0 0 1 26 0v26l-4.3-3.4-4.4 3.4-4.3-3.4-4.3 3.4-4.4-3.4Z', '#f4f1ea');

  const portraits = {
    // Du: der frischgebackene CFO. Krawatte schief, Augenringe, Angstschweiss.
    me: svg('#c9d6e6',
      body('#17324f') + fill('M19 34.5h10L24 42Z', '#fff') + fill('M22.6 37l3.2-.6 2.6 8.6-3 2.4-3.6-3Z', '#b98a45') +
      head('#f0c9a6') + fill('M13.5 20c-.8-7 3-11.5 10.5-11.5S35.3 13 34.5 20l-2-4-2.5 2-2.3-3-2.7 2.5-2.6-2.7-2.5 3-2.4-2.3-2.2 4.5Z', '#3a2a20') +
      line('M17.5 21.5h3.6M26.9 21.5h3.6') + dot(19.4, 23.3, 1.1) + dot(28.6, 23.3, 1.1) +
      line('M17.8 26c1 .7 2.2.7 3.2 0M27 26c1 .7 2.2.7 3.2 0', 1, '#a9794f') +
      line('M19.6 30c1.2-1.2 2.2.4 3.2-.4s2-1 3.2-.1 1.6.2 2.4-.3', 1.3) +
      fill('M37.2 11c1.6 2.3 2.4 3.6 2.4 4.7a2.4 2.4 0 0 1-4.8 0c0-1.1.8-2.4 2.4-4.7Z', '#5aa9e6')),

    // Dieter: alles muss wachsen, auch die Tolle. Krawatte als Pfeil nach oben.
    dieter: svg('#f6dcc3',
      body('#3d4652') + fill('M19 34h10l-5 7Z', '#fff') + fill('M24 33.5l5.4 6.2h-3V48h-4.8v-8.3h-3Z', '#d4552a') +
      head('#efc09a', 23) + fill('M13 20c-2-8 2-16 13-17 2 2 6 2 9 1-1 2-.6 3.4 1 5-.8 4 0 7-.9 11-2.5-4.5-7-6.5-11-6-4 .4-8.5 1.5-11.1 6Z', '#c88a2e') +
      line('M16.5 18.8l4.4-1.5M31.5 18.8l-4.4-1.5') + dot(19.4, 21.6, 1.5) + dot(28.6, 21.6, 1.5) +
      dot(20, 21, .5, '#fff') + dot(29.2, 21, .5, '#fff') +
      fill('M15.8 25.4h16.4c0 5-3.6 7.6-8.2 7.6s-8.2-2.6-8.2-7.6Z', '#fff') + line('M15.8 25.4h16.4c0 5-3.6 7.6-8.2 7.6s-8.2-2.6-8.2-7.6Z', 1.2) +
      line('M20 25.6v6.4M24 25.6v7.2M28 25.6v6.4', .9)),

    // Geist von Modigliani: Heiligenschein, Hornbrille, flüstert hinter dem Gummibaum.
    modi: svg('#2d2850',
      `<ellipse cx="24" cy="5.6" rx="8.4" ry="2.3" fill="none" stroke="#e6c56f" stroke-width="1.8"/>` + ghostShape +
      `<circle cx="18.8" cy="21" r="4.4" fill="#fff" stroke="${INK}" stroke-width="1.6"/><circle cx="29.2" cy="21" r="4.4" fill="#fff" stroke="${INK}" stroke-width="1.6"/>` +
      line('M23.2 21h1.6', 1.6) + dot(19.8, 21.4, 1.4) + dot(30.2, 21.4, 1.4) +
      `<ellipse cx="24" cy="30.6" rx="2.8" ry="3.6" fill="${INK}"/>`),

    // Geist von Miller: Doktorhut, Fliege, sehr zufrieden mit sich.
    miller: svg('#332a57',
      ghostShape + fill('M24 2.5l14.5 6L24 14.5 9.5 8.5Z', INK) + fill('M16 11.5h16v3.4c-4.6 2-11.4 2-16 0Z', '#232a3a') + line('M36.5 8.6v6.2', 1.2, '#e6c56f') + dot(36.5, 15.6, 1.3, '#e6c56f') +
      line('M16.6 22.4c1.3-1.8 3.3-1.8 4.6 0M26.8 22.4c1.3-1.8 3.3-1.8 4.6 0', 1.7) +
      line('M19.5 27.6c2.4 2.6 6.6 2.6 9 0', 1.6) +
      fill('M24 34.6l-6.2-3.2v6.4ZM24 34.6l6.2-3.2v6.4Z', '#c0392b') + dot(24, 34.6, 1.5, '#8e2a20')),

    // Frau Kredit: Dutt, Perlen, eine Augenbraue. Die Antwort ist Nein.
    kredit: svg('#d3e1ee',
      body('#2d5a86') + fill('M19 34.5h10L24 41Z', '#fff') +
      [17.6, 20.4, 23.9 + .1, 27.6, 30.4].map((x, i) => dot(x, [37, 39.4, 40.4, 39.4, 37][i], 1.3, '#fbf6e8')).join('') +
      `<circle cx="24" cy="6.8" r="5" fill="#6b2f22"/>` + head('#e8b892') + fill('M13.2 21c-.6-7 3.4-11.3 10.8-11.3S35.4 14 34.8 21c-2-3.8-6-6-10.8-6s-8.8 2.2-10.8 6Z', '#6b2f22') +
      `<rect x="15.8" y="19.8" width="7" height="5" rx=".8" fill="#fff" stroke="${INK}" stroke-width="1.3"/><rect x="25.2" y="19.8" width="7" height="5" rx=".8" fill="#fff" stroke="${INK}" stroke-width="1.3"/>` + line('M22.8 21.6h2.4', 1.3) +
      dot(19.3, 22.4, 1.1) + dot(28.7, 22.4, 1.1) + line('M16 17.6l6.4.5', 1.5) + line('M25.8 15.6c2-1.8 4.4-1.8 6.2-.2', 1.5) + line('M20.4 29h7.2', 1.5) +
      dot(13.6, 26.4, 1.2, '#e6c56f') + dot(34.4, 26.4, 1.2, '#e6c56f')),

    // Herr Abzug: Buchhalterschirm, Riesenbrille, Bleistift. Der Beleg hört nie auf.
    abzug: svg('#e0e7c9',
      body('#56702a') + fill('M20 34.5h8l-4 5Z', '#fff') + head('#f2d2b4') +
      fill('M12.5 15.5c2-5 6-7.5 11.5-7.5s9.5 2.5 11.5 7.5Z', '#2f8f5b') + fill('M11 15h26v2.5c-7.5 2-18.5 2-26 0Z', '#1f6b43') +
      `<g transform="rotate(-24 35 14)"><rect x="30" y="12.6" width="13" height="2.2" fill="#e6b53c"/><path d="M43 12.6l2.6 1.1L43 14.8Z" fill="${INK}"/></g>` +
      `<circle cx="18.8" cy="23" r="4.6" fill="#fff" stroke="${INK}" stroke-width="1.8"/><circle cx="29.2" cy="23" r="4.6" fill="#fff" stroke="${INK}" stroke-width="1.8"/>` + line('M23.4 23h1.2', 1.5) +
      dot(18.8, 23, .9) + dot(29.2, 23, .9) + line('M22.5 29.7c1 .7 2 .7 3 0', 1.4) +
      fill('M31 38h9.5v10H31Z', '#fff') + line('M33 40.6h5.5M33 43h5.5M33 45.4h3.6', .9, '#7d8a64') + line('M31 38h9.5', 1, '#7d8a64')),

    // Hedgy McFund: ein Hai im Anzug. Die Sonnenbrille bleibt auf.
    hedgy: svg('#bde3ec',
      body('#232a3a') + fill('M18 34h12l-6 8Z', '#fff') + fill('M22.4 35.6h3.2l1.4 9-3 3-3-3Z', '#c0392b') +
      fill('M24 2l8 11H17Z', '#6f8798') +
      `<rect x="10.5" y="10" width="27" height="25" rx="12.5" fill="#86a0b2"/>` + fill('M13 26h22c0 5.5-4.6 9-11 9s-11-3.5-11-9Z', '#eef3f5') +
      fill('M14.4 26.2h19.2c-.5 3.6-4.4 6-9.6 6s-9.1-2.4-9.6-6Z', '#2a1520') +
      fill('M14.6 26.2l2.2 2.8 2-2.8 2.1 3 2-3 2.1 3 2-3 2.1 2.9 2.2-2.9Z', '#fff') + fill('M18.4 31.4l1.5-2 1.6 2.4 1.6-2.4 1.8 2.4 1.6-2.4 1.6 2.4 1.5-2c-1.5 1-3.5 1-5.6 1s-4-.3-5.6-1.4Z', '#fff') +
      `<rect x="13" y="16" width="9.6" height="6" rx="1.6" fill="${INK}"/><rect x="25.4" y="16" width="9.6" height="6" rx="1.6" fill="${INK}"/>` + line('M22 18h4', 1.5) + line('M15 18l2.4 2M27.4 18l2.4 2', .9, '#7f8da3')),

    // Oma Vreni: Stricknadeln im Dutt, Katzenaugenbrille. Zwinkert, kennt deine Dividende.
    vreni: svg('#f1dcea',
      body('#87487b') + fill('M18 34.5l6 5 6-5 1 3-7 6-7-6Z', '#f6e7f1') +
      line('M14 3.5l11 11M34 3.5l-11 11', 1.5, '#b98a45') + dot(14, 3.5, 1.4, '#c0392b') + dot(34, 3.5, 1.4, '#2d5a86') +
      `<circle cx="24" cy="8.4" r="5.4" fill="#f4f2ee"/>` + head('#f3d3bb', 23) +
      [[13, 17, 4.4], [12, 23, 3.8], [16.6, 13.4, 4], [22, 11.8, 4], [27.4, 12, 4], [32, 14, 4], [35.4, 18, 4.2], [36, 23.4, 3.6]].map(([x, y, r]) => dot(x, y, r, '#f4f2ee')).join('') +
      fill('M15 24.4c1.6-2.4 6-3 7.8-.8l-1 3.2c-2.8.8-5.4.2-6.8-2.4ZM33 24.4c-1.6-2.4-6-3-7.8-.8l1 3.2c2.8.8 5.4.2 6.8-2.4Z', '#fff') + line('M13.8 22.6c2.4-1.6 6.6-1.6 9 .8h2.4c2.4-2.4 6.6-2.4 9-.8', 1.4) +
      dot(19.2, 24.8, 1.2) + line('M26.8 25.2c1.2-.9 2.8-.9 4 0', 1.5) +
      dot(15.6, 28.8, 1.9, '#f0a3a0') + dot(32.4, 28.8, 1.9, '#f0a3a0') + line('M20 30c2.6 2.4 6 2.2 8.4-.6', 1.5)),

    // Dr. Bilanz: Halbmondbrille, Hammer griffbereit. Der Verwaltungsrat tagt immer.
    bilanz: svg('#dfe2e8',
      body('#232a3a') + fill('M18.5 34.5h11L27 44h-6Z', '#fff') + line('M24 35.5V44', 1, '#b8bdc8') +
      fill('M12 30c-1.2-11 3-20.5 12-20.5S37.2 19 36 30c-1 2-3 2.4-4.6 1.4V21H16.6v10.4C15 32.4 13 32 12 30Z', '#8d94a1') +
      head('#a8734f') + fill('M14 18c1.6-5 5-7.6 10-7.6s8.4 2.6 10 7.6c-3.6-3-6.4-4-10-4s-6.4 1-10 4Z', '#8d94a1') +
      line('M16.6 19.2l5.2 1.8M31.4 19.2l-5.2 1.8', 1.6) + dot(19.6, 23, 1.2) + dot(28.4, 23, 1.2) +
      `<path d="M15.8 24.4h6.6c0 2.6-1.4 3.8-3.3 3.8s-3.3-1.2-3.3-3.8ZM25.6 24.4h6.6c0 2.6-1.4 3.8-3.3 3.8s-3.3-1.2-3.3-3.8Z" fill="#ffffff55" stroke="${INK}" stroke-width="1.1"/>` + line('M22.4 24.8h3.2', 1) + line('M21 30.2h6', 1.5) +
      `<g transform="rotate(-32 37 41)"><rect x="31.5" y="35.5" width="11" height="5.6" rx="1" fill="#7a4a24"/><rect x="36" y="40.5" width="2" height="10" fill="#a56d3a"/></g>`),

    // Lio: Mütze verkehrt, Kaugummi kurz vor dem Platzen, 200 Franken Aktien.
    lio: svg('#ffe2ad',
      body('#3f8a79') + line('M20 35.5c-.4 3 .2 5 1 6.5M28 35.5c.4 3-.2 5-1 6.5', 1.2, '#f4f1ea') +
      head('#f4cda8') + fill('M13.4 19c0-6.4 4.4-10.4 10.6-10.4S34.6 12.6 34.6 19c-6-2.2-15.2-2.2-21.2 0Z', '#c0392b') + fill('M13.4 19c-2.8-.4-5.2.4-7 1.8 1.4-3 4-4.4 7.2-4.6Z', '#96281c') +
      fill('M31 18.6c1.4-1.8 3-1.8 3.8 0 .2 1.6-.6 3-1.8 3.4Z', '#d9a441') +
      `<ellipse cx="19.6" cy="23.4" rx="1.8" ry="2.2" fill="#fff"/><ellipse cx="28.4" cy="23.4" rx="1.8" ry="2.2" fill="#fff"/>` + dot(20, 23.8, 1.1) + dot(28.8, 23.8, 1.1) +
      dot(16.8, 27.2, .5, '#c98a5e') + dot(18.2, 27.8, .5, '#c98a5e') + dot(31.2, 27.2, .5, '#c98a5e') +
      line('M21 29.8c1.4.8 2.4.8 3.6.2', 1.4) +
      `<circle cx="32" cy="32" r="7.4" fill="#f39ac0"/><circle cx="29.6" cy="29.4" r="1.5" fill="#fff" fill-opacity=".8"/>`),

    // Frau Präzis: Helm, Schutzbrille, ein Auge kneift: Das sind 0,2 mm zu viel.
    praezis: svg('#f6e3a4',
      body('#2d5a86') + fill('M16 34.6h3.6V48H16ZM28.4 34.6H32V48h-3.6Z', '#1f4266') +
      fill('M31 24c4 1 6 5 5 11-2-1.4-4-1.8-5.6-1.4Z', '#6b3a22') + head('#d9a27a') +
      fill('M12.2 18c0-7 5-11.6 11.8-11.6S35.8 11 35.8 18Z', '#f2b632') + fill('M9.6 17.2h28.8v2.6H9.6Z', '#d39a1d') + fill('M22 4.6h4v6h-4Z', '#d39a1d') +
      `<rect x="16" y="11.4" width="16" height="4.2" rx="2" fill="#7fc4dc" stroke="${INK}" stroke-width="1"/>` +
      line('M17 24c1.2-.8 2.8-.8 4 0', 1.6) + `<circle cx="28.6" cy="23.8" r="2.3" fill="#fff" stroke="${INK}" stroke-width="1"/>` + dot(28.6, 23.8, 1) + line('M26 20.8c1.6-.8 3.6-.8 5 .2', 1.3) +
      line('M20.6 29.6c2.2.6 4.6.2 6.6-1.2', 1.5) +
      `<g transform="rotate(-38 36 41)"><rect x="34.7" y="35" width="2.8" height="13" fill="#9aa4ad"/><path d="M36.1 28.8a4.2 4.2 0 0 1 4.2 4.2c0 2-1.4 3.4-2.8 3.9h-2.8c-1.4-.5-2.8-1.9-2.8-3.9 0-1 .4-2 1-2.8v3.2h4.2V30c-.3-.7-.6-1-1-1.2Z" fill="#9aa4ad"/></g>`),

    // Kurt: Risikoabteilung, aktuell auf einer Insel. Sonnenbrand, Drink, keine Erreichbarkeit.
    kurt: svg('#a8e0dd',
      dot(41, 7, 4.6, '#f7c948') +
      body('#ee7b3a') + dot(13, 42, 2, '#ffd9a0') + dot(19, 46, 1.6, '#fff0d0') + dot(29, 44, 1.8, '#ffd9a0') + fill('M19.5 34.5h9L24 40Z', '#f0c9a6') +
      head('#f0c09a') + `<ellipse cx="24" cy="15.4" rx="17.5" ry="3.4" fill="#e3c578"/>` + fill('M14.5 15c.4-6 4-9 9.5-9s9.1 3 9.5 9Z', '#edd48e') + fill('M14.6 12.6h18.8l.1 2.6H14.5Z', '#c0392b') +
      `<rect x="14.6" y="19.6" width="8" height="5" rx="2" fill="${INK}"/><rect x="25.4" y="19.6" width="8" height="5" rx="2" fill="${INK}"/>` + line('M22.6 21h2.8', 1.4) + line('M16.4 21.2l2.2 2M27.2 21.2l2.2 2', .9, '#7fc4dc') +
      `<circle cx="24" cy="26.4" r="1.9" fill="#ef6a5a"/>` + line('M18.4 28.8c2.8 3 8.4 3 11.2 0', 1.5) +
      fill('M32.4 35.5h9.6l-4.8 6Z', '#fff5d6') + fill('M34.2 37.2h6l-3 3.6Z', '#f0642f') + line('M37.2 41.5V47M34 47.6h6.4', 1.2, '#fff') +
      fill('M38 32.2c1-2.2 4.4-2.2 5.8 0Z', '#e8467c') + line('M40.8 32.2l-2.4 4.4', 1, '#8a5a2b')),

    // Greta Grün: Ihr wächst buchstäblich etwas aus dem Kopf.
    greta: svg('#d6efcb',
      body('#56702a') + fill('M18 36l6 3.4 6-3.4 1.6 2.4-7.6 4.4-7.6-4.4Z', '#b2cc7a') +
      fill('M12.2 30c-1.4-5.6-.6-20 11.8-20s13.2 14.4 11.8 20c-1 1.6-2.6 1.6-3.4.8V20H15.6v10.8c-.8.8-2.4.8-3.4-.8Z', '#7a4a24') +
      line('M24 11V4.5', 1.6, '#3f8a3f') + fill('M24 7c-1-3.6-4.4-5-7.8-4.2C17 6.4 20.4 8 24 7Z', '#59b35c') + fill('M24 5.4c.6-2.8 3.6-4.2 6.8-3.4-.6 3-3.6 4.6-6.8 3.4Z', '#3f8a3f') +
      head('#f3cfae') + fill('M14.4 19.5c1.6-5 5-7.6 9.6-7.6s8 2.6 9.6 7.6c-3-2.6-6-3.6-9.6-3.6s-6.6 1-9.6 3.6Z', '#7a4a24') +
      line('M17.4 23.4c1.2-1.4 3.2-1.4 4.4 0M26.2 23.4c1.2-1.4 3.2-1.4 4.4 0', 1.5) +
      [[16.8, 26.8], [18.4, 27.4], [20, 26.8], [28, 26.8], [29.6, 27.4], [31.2, 26.8]].map(([x, y]) => dot(x, y, .55, '#c98a5e')).join('') +
      fill('M19.4 28.4h9.2c-.2 3-2.2 4.2-4.6 4.2s-4.4-1.2-4.6-4.2Z', '#fff') + line('M19.4 28.4h9.2c-.2 3-2.2 4.2-4.6 4.2s-4.4-1.2-4.6-4.2Z', 1.1)),

    // Vera Wertmann: Headset, Grinsen, 2×2-Matrix. Rechnung folgt.
    vera: svg('#f1d6dc',
      body('#8e2a40') + fill('M18.5 34.5h11L24 42.5Z', '#fff') + fill('M13 37l6-2.6 5 8.1-3.6 2.6ZM35 37l-6-2.6-5 8.1 3.6 2.6Z', '#6e1e30') +
      fill('M12 29.6C11 18 15 9.6 24 9.6S37 18 36 29.6c-1 1.6-3 1.6-4 .6V20H16v10.2c-1 1-3 1-4-.6Z', '#1c1a22') +
      head('#d9a27a') + fill('M13.8 21c0-6 3.6-10.2 10.2-10.2 3 3 8 5 10.2 5.6.2 1.4.2 3 0 4.6-5-.4-10-2.4-13-5.4-2.4 1.4-5.6 3-7.4 5.4Z', '#1c1a22') +
      line('M17 21.4l4.6-.8M31 21.4l-4.6-.8', 1.5) + dot(19.4, 24, 1.2) + dot(28.6, 24, 1.2) + line('M20.4 29.4c3 1.4 5.4.8 7.6-1.8', 1.5) +
      line('M13.4 21.6c-.2-5.6 4.2-11.8 10.6-11.8', 1.5, '#55596a') + `<rect x="11.4" y="20.4" width="3.8" height="6" rx="1.6" fill="#55596a"/>` + line('M13.4 26.4c.4 3.4 2.6 5 6 5', 1.2, '#55596a') + dot(19.8, 31.4, 1.2, '#55596a') +
      `<g transform="rotate(8 37 40)"><rect x="29.6" y="33" width="14" height="13.6" fill="#fff" stroke="${INK}" stroke-width=".9"/>` + line('M36.6 34.6v10.4M31.2 39.8h10.8', .9) + dot(39.6, 36.8, 1.4, '#c0392b') + `</g>`),

    // Dora Delta: Bob, Charts in den Brillengläsern (links grün, rechts rot – gehedgt), Delta-Pin, zwei Kaffees.
    dora: svg('#d6ebe3',
      body('#24324a') + fill('M19 34.5h10L24 41Z', '#fff') + fill('M30.6 40.6l2.4-4.4 2.4 4.4Z', '#b98a45') +
      fill('M11.5 30c-1.5-12 2.5-20.5 12.5-20.5S38 18 36.5 30c-1 1.4-3 1.6-4 .6L32 22H16l-.5 8.6c-1 1-3 .8-4-.6Z', '#20161a') +
      head('#e8b48e') + fill('M13.6 20.5c.4-6 4.4-10 10.4-10s10 4 10.4 10c-3.2-.4-6.6-2-8.4-4.4-2 2.6-7.6 4.2-12.4 4.4Z', '#20161a') +
      `<rect x="16" y="20.4" width="6.8" height="4.8" rx="1.2" fill="#eef6f2" stroke="${INK}" stroke-width="1.1"/><rect x="25.2" y="20.4" width="6.8" height="4.8" rx="1.2" fill="#eef6f2" stroke="${INK}" stroke-width="1.1"/>` +
      line('M22.8 22.4h2.4', 1.1) + line('M16.9 24.2l1.6-1.3 1.3.7 2.2-2.3', .9, '#1f9d55') + line('M26.1 21.4l1.6 1.4 1.3-.6 2.2 2.3', .9, '#c0392b') +
      line('M21 29.4c1.8.9 3.8.7 5.8-.8', 1.3) +
      `<rect x="4.6" y="38" width="6.4" height="7.4" rx="1" fill="#fff" stroke="${INK}" stroke-width=".9"/><rect x="11.6" y="38" width="6.4" height="7.4" rx="1" fill="#7a4a2a" stroke="${INK}" stroke-width=".9"/>` +
      line('M6.6 36.4c-.6-1 .6-1.6 0-2.6M15 36.4c-.6-1 .6-1.6 0-2.6', .8, '#8a8f99')),
  };
  if (window.GAME) GAME.portraits = portraits;
})();
