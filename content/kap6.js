/* Kapitel 6 – Krise!
 * Handout 3, Folien 29–44 (Konkurskosten, Debt Overhang, Trade-off-Theorie) + Problem Set 4 */
(function (G) {
  const L = G.L;
  const pc = (x, d) => G.pc(x, d);

  // AWidget (H3, F.34–36; PS4 Q1)
  const aw = (p) => {
    const need = p.I * 1.08;
    const npv = (p.q * 180 + (1 - p.q) * 60) / 1.08 - p.I;
    const F0 = (need - (1 - p.q) * 60) / p.q;
    const E0 = (p.q * (180 - F0)) / 1.08;
    const F1 = (need - (1 - p.q) * (60 - p.BC)) / p.q;
    const E1 = (p.q * (180 - F1)) / 1.08;
    return { npv, F0, E0, F1, E1, loss: ((1 - p.q) * p.BC) / 1.08 };
  };
  // Debt Overhang (H3, F.37–40)
  const dov = (p) => {
    const V = p.A + 100 + p.NPV;
    const E = V - p.F;
    return { V, E, net: E - 100, transfer: p.F - p.A };
  };
  // Grundstück (PS4 Q2)
  const land = (p) => ({
    D0: Math.min(p.L, p.F) / 1.1,
    E0: Math.max(p.L - p.F, 0) / 1.1,
    npv: (p.W - p.L) / 1.1 - p.C,
    E1: (p.W - p.F) / 1.1,
    D1: p.F / 1.1,
    transfer: (p.F - p.L) / 1.1,
    minW: p.F + 1.1 * p.C,
  });

  /* ---------- Widget: Trade-off-Kurve ---------- */
  G.registerWidget('tradeoffCurve', (el, st, ctx, ui) => {
    if (ctx.static) { el.append(ui.rich(L('Interaktive Grafik: Firmenwert in Abhängigkeit der Verschuldung.', 'Interactive chart: firm value as a function of debt.'))); return; }
    el.append(ui.rich(st.text));
    const VU = st.VU, Tc = st.Tc, k = st.k, DMAX = st.DMAX;
    const V = (D) => VU + Tc * D - k * D * D;
    const VT = (D) => VU + Tc * D;
    const NS = 'http://www.w3.org/2000/svg';
    const W = 560, H = 250, l = 50, r = 16, t = 14, b = 34;
    const ymin = VU * 0.9, ymax = VT(DMAX) * 1.02;
    const X = (d) => l + (d / DMAX) * (W - l - r);
    const Y = (v) => t + (1 - (v - ymin) / (ymax - ymin)) * (H - t - b);
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    const mk = (tag, attrs, txt) => { const e = document.createElementNS(NS, tag); for (const a in attrs) e.setAttribute(a, attrs[a]); if (txt) e.textContent = txt; svg.append(e); return e; };
    mk('line', { x1: l, x2: W - r, y1: H - b, y2: H - b, style: 'stroke:var(--border)' });
    mk('line', { x1: l, x2: l, y1: t, y2: H - b, style: 'stroke:var(--border)' });
    const path = (f) => { let d = ''; for (let i = 0; i <= 100; i++) { const D = (DMAX * i) / 100; d += (i ? 'L' : 'M') + X(D).toFixed(1) + ' ' + Y(f(D)).toFixed(1); } return d; };
    mk('line', { x1: X(0), x2: X(DMAX), y1: Y(VU), y2: Y(VU), style: 'stroke:var(--muted);stroke-dasharray:4 4' });
    mk('text', { x: l + 6, y: Y(VU) + 16, 'text-anchor': 'start', style: 'fill:var(--muted);font-size:12px' }, ui.T(L('Wert unverschuldet', 'Unlevered value')));
    mk('path', { d: path(VT), style: 'fill:none;stroke:var(--c-abzug);stroke-width:2;stroke-dasharray:6 4' });
    mk('text', { x: X(DMAX * 0.6), y: Y(VT(DMAX * 0.6)) - 10, 'text-anchor': 'end', style: 'fill:var(--c-abzug);font-size:12px' }, ui.T(L('+ PV(Steuerschild)', '+ PV(tax shield)')));
    mk('path', { d: path(V), style: 'fill:none;stroke:var(--accent);stroke-width:2.5' });
    mk('text', { x: (W + l) / 2, y: H - 6, 'text-anchor': 'middle', style: 'fill:var(--muted);font-size:12px' }, ui.T(L('Schulden D', 'Debt D')));
    const gap = mk('line', { style: 'stroke:var(--bad);stroke-width:2' });
    const dot = mk('circle', { r: 6, style: 'fill:var(--accent);stroke:var(--surface);stroke-width:2' });
    const range = ui.h('input', { type: 'range', min: 0, max: DMAX, step: 1, value: 0, 'aria-label': 'D' });
    const out = ui.h('div', { class: 'bigval', style: 'font-size:20px' });
    const sub = ui.h('div', { class: 'muted', style: 'font-size:14px' });
    const draw = () => {
      const D = Number(range.value);
      dot.setAttribute('cx', X(D)); dot.setAttribute('cy', Y(V(D)));
      gap.setAttribute('x1', X(D)); gap.setAttribute('x2', X(D)); gap.setAttribute('y1', Y(VT(D))); gap.setAttribute('y2', Y(V(D)));
      out.textContent = `D = ${D} → V_L = ${G.f(V(D), 1)}`;
      sub.textContent = ui.T(L(`PV(Steuerschild) = ${G.f(Tc * D, 1)} · PV(Konkurskosten) = ${G.f(k * D * D, 1)} (rot)`, `PV(tax shield) = ${G.f(Tc * D, 1)} · PV(bankruptcy costs) = ${G.f(k * D * D, 1)} (red)`));
    };
    range.addEventListener('input', draw);
    el.append(svg, range, out, sub, ui.h('div', { class: 'actions' }, ui.continueBtn(ctx)));
    draw();
  });

  G.registerChapter({
    id: 'k6',
    nr: 6,
    title: L('Krise!', 'Crisis!'),
    subtitle: L('Konkurskosten, Debt Overhang, Trade-off-Theorie', 'Bankruptcy costs, debt overhang, trade-off theory'),
    handout: L('Handout 3 · Folien 29–44 · PS4', 'Handout 3 · slides 29–44 · PS4'),
    intro: L('Der Widget-Markt bricht ein, Haju ist hoch verschuldet, und Frau Kredit wird nervös. Zeit, die dunkle Seite der Schulden kennenzulernen: Financial Distress.\n\nLernziele: Financial vs. Economic Distress, Formen und Kosten des Konkurses, wer die Kosten trägt (ex post vs. ex ante), Debt Overhang und Vermögenstransfer, Auswege, Trade-off-Theorie.',
      'The widget market collapses, Haju is highly levered, and Frau Kredit is getting nervous. Time to learn about the dark side of debt: financial distress.\n\nLearning goals: financial vs. economic distress, forms and costs of bankruptcy, who bears the costs (ex post vs. ex ante), debt overhang and wealth transfers, ways out, trade-off theory.'),
    outro: L('Haju hat die Krise überstanden – mit einer Kapitalstruktur, die Steuervorteile und Konkurskosten abwägt. Aber warum sind profitable Firmen so wenig verschuldet, und warum fällt der Kurs bei Aktienemissionen? Weiter mit Kapitel 7: Information und Anreize.', 'Haju has survived the crisis – with a capital structure that balances tax benefits and bankruptcy costs. But why do profitable firms have so little debt, and why do share prices fall on equity issues? On to chapter 7: information and incentives.'),
    chars: {
      kurt: { name: 'Kurt', role: L('Risikoabteilung', 'Risk department'), icon: '🏝️', color: 'var(--c-kredit)' },
    },

    formulas: [
      { id: 'fd', title: L('Financial Distress', 'Financial distress'), slide: 'H3 · F.30–31', note: L('Eine Firma ist in Financial Distress, wenn ihre Cash Flows nicht für den Schuldendienst reichen. Nicht dasselbe wie **ökonomischer** Distress: Eine Firma kann als Going Concern lebensfähig sein. Ausgänge: Workout, Chapter 11 (Reorganisation), Chapter 7 (Liquidation).', 'A firm is in financial distress if its cash flows are insufficient to service its debt. Not the same as **economic** distress: a firm can be viable as a going concern. Outcomes: workout, Chapter 11 (reorganisation), Chapter 7 (liquidation).') },
      { id: 'bc', title: L('Konkurskosten: Arten und Träger', 'Bankruptcy costs: types and who bears them'), slide: 'H3 · F.32–33', note: L('Direkt: Anwalts- und Beratungskosten. Indirekt: Kunden, Lieferanten und Talente gehen, Management abgelenkt, entgangene positive NPV-Projekte, ineffiziente Liquidation/Fortführung. **Ex post** tragen sie die Gläubiger, **ex ante** die Aktionäre (über höhere Zinsen). Grösse: ca. 10–20 % (Andrade & Kaplan) bis 45 % (Glover) des Firmenwerts.', 'Direct: legal and advisory fees. Indirect: customers, suppliers and talent leave, management distracted, foregone positive-NPV projects, inefficient liquidation/continuation. **Ex post** creditors bear them, **ex ante** shareholders (through higher interest). Size: about 10–20% (Andrade & Kaplan) to 45% (Glover) of firm value.') },
      { id: 'exante', title: L('Ex-ante-Kosten des Konkurses', 'Ex-ante cost of bankruptcy'), slide: 'H3 · F.34–36', tex: '\\Delta E_0 = -\\frac{\\Pr(\\text{Konkurs}) \\times BC}{1 + r_f}', note: L('Gläubiger preisen erwartete Konkurskosten in den Zins ein. Die Aktionäre verlieren genau den Barwert der erwarteten Konkurskosten.', 'Creditors price expected bankruptcy costs into the interest rate. Shareholders lose exactly the PV of expected bankruptcy costs.') },
      { id: 'rnval', after: 'k6s2', title: L('Risikoneutrale Bewertung', 'Risk-neutral valuation'), slide: 'H3 · F.34–36', tex: 'PV = \\frac{q\\,X_{boom} + (1-q)\\,X_{slump}}{1 + r_f}', note: L('$q$ = risikoneutrale Wahrscheinlichkeit.', '$q$ = risk-neutral probability.') },
      { id: 'facev', after: 'k6s2', title: L('Nennwert einer riskanten Nullcoupon-Anleihe', 'Face value of a risky zero-coupon bond'), slide: 'H3 · F.35–36 · PS4 Q1', tex: 'q\\,F + (1-q)\\,\\text{Recovery} = D_0\\,(1 + r_f)', note: L('Recovery = Wert der Aktiven im Ausfall minus Konkurskosten. Eigenkapital: $E_0 = q\\,(V_{boom} - F)/(1 + r_f)$.', 'Recovery = asset value in default minus bankruptcy costs. Equity: $E_0 = q\\,(V_{boom} - F)/(1 + r_f)$.') },
      { id: 'dov', title: 'Debt overhang', slide: 'H3 · F.37–41', tex: '\\text{Equity invests} \\iff NPV \\geq \\text{Wealth transfer} = D_{with} - D_{without}', note: L('In der Krise kommen neue Projekte zuerst den Gläubigern zugute. Aktionäre verweigern frisches Kapital, selbst für positive NPV-Projekte. Auswege: Gläubiger übernehmen, Workout, Chapter 11 – alles teuer.', 'In distress, new projects benefit creditors first. Shareholders refuse fresh capital, even for positive-NPV projects. Ways out: creditors take over, workout, Chapter 11 – all costly.') },
      { id: 'payoffs', after: 'k6s3', title: L('Auszahlungen bei beschränkter Haftung', 'Payoffs with limited liability'), slide: 'H3 · F.38–40', tex: 'E = \\max(V - F,\\, 0), \\qquad D = \\min(V,\\, F)' },
      { id: 'devland', after: 'k6s5', title: L('NPV mit entgangenem Alternativwert', 'NPV with forgone alternative value'), slide: 'PS4 · Q2', tex: 'NPV = \\frac{W - L}{1 + r} - I, \\qquad \\text{Equity invests} \\iff \\frac{W - F}{1 + r} \\geq I', note: L('Beim Grundstück: $W$ = Wert bebaut, $L$ = Wert unbebaut, $F$ = Schulden.', 'For the land: $W$ = developed value, $L$ = vacant value, $F$ = debt.') },
      { id: 'tradeoff', title: L('Trade-off-Theorie', 'Trade-off theory'), slide: 'H3 · F.42–43', tex: 'V_L = V_U + PV(\\text{tax shield}) - PV(\\text{bankruptcy costs})', note: L('Optimale Kapitalstruktur: dort, wo der marginale Steuervorteil gleich den marginalen erwarteten Konkurskosten ist.', 'Optimal capital structure: where the marginal tax benefit equals the marginal expected bankruptcy cost.') },
      { id: 'dstar', after: 'k6s4', title: L('Optimale Verschuldung (Beispielmodell)', 'Optimal debt (example model)'), slide: 'H3 · F.43', tex: '\\frac{\\partial PV(TS)}{\\partial D} = \\frac{\\partial PV(BC)}{\\partial D}; \\quad V = V_U + T_c D - kD^2 \\Rightarrow D^* = \\frac{T_c}{2k}' },
    ],

    cards: [
      { id: 'k6c1', after: 'k6s1', q: L('Wer trägt die Konkurskosten **ex ante**, also beim Aufnehmen der Schulden?', 'Who bears bankruptcy costs **ex ante**, i.e. when the debt is raised?'), options: [{ text: L('Die Aktionäre (über einen höheren Zins)', 'The shareholders (through a higher interest rate)'), ok: true }, { text: L('Die Gläubiger (sie verlieren im Konkurs)', 'The creditors (they lose in bankruptcy)'), ok: false }, { text: L('Niemand – erst im Konkurs fallen Kosten an', 'Nobody – costs only arise in bankruptcy'), ok: false }] },
      { id: 'k6c2', after: 'k6s1', q: L('Ist eine Firma in Financial Distress immer auch ökonomisch nicht lebensfähig?', 'Is a firm in financial distress always economically unviable?'), options: [{ text: L('Nein – sie kann als Going Concern wertvoll sein', 'No – it can be valuable as a going concern'), ok: true }, { text: L('Ja – sonst könnte sie ihre Schulden bedienen', 'Yes – otherwise it could service its debt'), ok: false }, { text: L('Ja, sobald das Eigenkapital negativ ist', 'Yes, as soon as equity is negative'), ok: false }] },
      { id: 'k6c3', after: 'k6s2', q: L('Konkurswahrscheinlichkeit (risikoneutral) 0.5, Konkurskosten 20, $r_f = 8\\%$. Wie viel verlieren die Aktionäre heute?', 'Probability of bankruptcy (risk-neutral) 0.5, bankruptcy costs 20, $r_f = 8\\%$. How much do shareholders lose today?'), a: 10 / 1.08, explain: '$0.5 \\times 20 / 1.08 = 9.26$' },
      { id: 'k6c4', after: 'k6s3', q: L('Debt Overhang: Wert der Schulden ohne Investition 40, mit Investition 110. Ab welchem NPV investieren die Aktionäre?', 'Debt overhang: value of debt without investment 40, with investment 110. From which NPV will shareholders invest?'), a: 70, explain: L('NPV ≥ Vermögenstransfer = 110 − 40 = 70', 'NPV ≥ wealth transfer = 110 − 40 = 70') },
      { id: 'k6c5', after: 'k6s4', q: L('Trade-off-Theorie: Was bestimmt die optimale Verschuldung?', 'Trade-off theory: what determines optimal leverage?'), options: [{ text: L('Grenz-Steuervorteil = erwartete Grenz-Konkurskosten', 'Marginal tax benefit = marginal expected bankruptcy cost'), ok: true }, { text: L('Gesamter Steuervorteil = gesamte erwartete Konkurskosten', 'Total tax benefit = total expected bankruptcy costs'), ok: false }, { text: L('Der Punkt, an dem der Gewinn pro Aktie maximal ist', 'The point at which earnings per share are maximised'), ok: false }] },
      { id: 'k6c6', after: 'k6s4', q: L('$V(D) = V_U + 0.3D - 0.001D^2$. Optimale Verschuldung D*?', '$V(D) = V_U + 0.3D - 0.001D^2$. Optimal debt D*?'), a: 150, explain: '$0.3 = 0.002 D \\Rightarrow D^* = 150$' },
    ],

    scenes: [
      {
        id: 'k6s1', title: L('Frau Kredit ruft an', 'Frau Kredit calls'), kind: 'story', minutes: 10,
        blurb: L('Financial Distress, Formen und Kosten des Konkurses', 'Financial distress, forms and costs of bankruptcy'),
        steps: [
          { t: 'say', who: 'kredit', text: L('{name}. Kredit. Ihr Zinsdeckungsgrad ist unter 1 gefallen. Wir müssen reden. Heute.', '{name}. Kredit. Your interest coverage has fallen below 1. We need to talk. Today.') },
          { t: 'say', who: 'dieter', text: L('Panik! Sind wir pleite?! Ist Haju jetzt wertlos?!', 'Panic! Are we bankrupt?! Is Haju worthless now?!') },
          {
            t: 'concept', title: L('Financial Distress', 'Financial distress'), slide: L('H3 · Folien 30–31', 'H3 · slides 30–31'), unlock: 'fd',
            body: L('Eine Firma ist in **Financial Distress**, wenn ihre Cash Flows nicht reichen, um die Schulden zu bedienen. Das ist **nicht** dasselbe wie ökonomischer Distress: Eine Firma kann als Going Concern lebensfähig sein und trotzdem ihre Schulden nicht zahlen können. Mit genug Schulden gerät jede Firma in Distress.\n\nMögliche Ausgänge: **Workout** (Verhandlung mit Gläubigern), formeller Konkurs: **Chapter 11** (Reorganisation) oder **Chapter 7** (Liquidation). Viele formelle Verfahren folgen auf gescheiterte Workouts.', 'A firm is in **financial distress** if its cash flows are insufficient to service its debt. That is **not** the same as economic distress: a firm can be viable as a going concern and still be unable to pay its debts. With enough debt, any firm ends up in distress.\n\nPossible outcomes: **workout** (negotiation with creditors), formal bankruptcy: **Chapter 11** (reorganisation) or **Chapter 7** (liquidation). Many formal proceedings follow failed workouts.'),
          },
          {
            t: 'choice', q: L('Ist Haju jetzt wertlos?', 'Is Haju worthless now?'),
            options: [
              { text: L('Nicht unbedingt – das Problem ist die Finanzierung, nicht das Geschäft.', 'Not necessarily – the problem is the financing, not the business.'), ok: true },
              { text: L('Für die Aktionäre ja – das Eigenkapital ist in Distress immer null.', 'For shareholders yes – equity is always zero in distress.'), ok: false, fb: L('Beschränkte Haftung: Das Eigenkapital hat einen Optionswert, solange die Firma eine Chance hat. Und als Going Concern kann die Fabrik viel wert sein (H3, F.30).', 'Limited liability: equity has option value as long as the firm has a chance. And as a going concern the plant can be worth a lot (H3, slide 30).') },
              { text: L('Ja – Distress heisst, das Geschäft schafft keinen Wert mehr.', 'Yes – distress means the business no longer creates value.'), ok: false, fb: L('Firmen in Distress sind oft besser dran, wenn sie restrukturiert statt liquidiert werden (H3, F.30).', 'Firms in distress are often better off restructured than liquidated (H3, slide 30).') },
            ],
          },
          {
            t: 'concept', title: L('Konkurskosten: Was sind sie und wer trägt sie?', 'Bankruptcy costs: what are they and who bears them?'), slide: L('H3 · Folien 32–33', 'H3 · slides 32–33'), unlock: 'bc',
            body: L('• Anwalts- und Beratungskosten (direkt)\n• Kunden springen ab (wer kauft einen Lastwagen von einer Firma, die es nächstes Jahr vielleicht nicht mehr gibt?)\n• Talente gehen, Management ist mit der Krise beschäftigt\n• Entgangene positive NPV-Projekte, weil niemand Kapital gibt\n• Ineffiziente Liquidation (immaterielle Werte gehen verloren) oder ineffiziente Fortführung (Eastern Airlines: 50 % Wertverlust)\n\n**Ex post** (in der Krise) tragen vor allem die **Gläubiger** die Kosten. **Ex ante** (bei der Finanzierung) preisen die Gläubiger sie in den Zins ein – letztlich zahlen die **Aktionäre**.\n\nGrösse: Andrade & Kaplan (1998): 10–20 % des Firmenwerts; Glover (2016): Ø 45 %.', '• Legal and advisory fees (direct)\n• Customers leave (who buys a truck from a firm that may not exist next year?)\n• Talent leaves, management is busy with the crisis\n• Foregone positive-NPV projects because nobody provides capital\n• Inefficient liquidation (intangible assets lost) or inefficient continuation (Eastern Airlines: 50% value loss)\n\n**Ex post** (in the crisis) mainly the **creditors** bear the costs. **Ex ante** (when financing) creditors price them into the interest rate – ultimately the **shareholders** pay.\n\nSize: Andrade & Kaplan (1998): 10–20% of firm value; Glover (2016): avg. 45%.'),
          },
          {
            t: 'choice', q: L('Warum sind Schätzungen der Konkurskosten, die nur Firmen betrachten, die tatsächlich in Konkurs gingen, wahrscheinlich zu tief?', 'Why are bankruptcy cost estimates based only on firms that actually went bankrupt probably too low?'), slide: 'H3 · F.33',
            options: [
              { text: L('Firmen mit hohen Konkurskosten verschulden sich gar nicht erst so stark.', 'Firms with high bankruptcy costs do not borrow that much in the first place.'), ok: true },
              { text: L('Weil man nur die Anwaltskosten zählt, nicht die verlorene Zeit.', 'Because only legal fees are counted, not the lost time.'), ok: false, fb: L('Direkte vs. indirekte Kosten ist ein echter Punkt – aber nicht die Frage hier. Es geht um **Selektion**: Wer hohe Konkurskosten hätte, verschuldet sich gar nicht erst so stark.', 'Direct vs. indirect costs is a real point – but not the question here. It is about **selection**: those who would face high bankruptcy costs do not borrow that much in the first place.') },
              { text: L('Weil in Konkurs gegangene Firmen ihre Kosten meist überschätzen.', 'Because bankrupt firms usually overestimate their costs.'), ok: false, fb: L('Dafür gibt es keinen Grund. Das Problem ist die Stichprobe: Sie enthält nur Firmen, für die sich hohe Verschuldung «gelohnt» hat.', 'There is no reason for that. The problem is the sample: it only contains firms for which high debt "paid off".') },
            ],
            explain: L('Selektionseffekt (Glover 2016). Zudem fallen viele Kosten schon **vor** dem Ausfall an – Kunden und Talente gehen, wenn der Kurs fällt (Titman 1985; Elkhami et al. 2012).', 'Selection effect (Glover 2016). In addition, many costs arise **before** default – customers and talent leave as the share price falls (Titman 1985; Elkhami et al. 2012).'),
          },
          { t: 'effect', icon: '📞', text: L('Du beruhigst Frau Kredit mit einem Liquiditätsplan. Vorerst.', 'You calm Frau Kredit down with a liquidity plan. For now.'), effect: { trust: 2, xp: 5 } },
        ],
      },

      {
        id: 'k6s2', title: L('AWidget: Wer zahlt die Zeche?', 'AWidget: who picks up the bill?'), kind: 'story', minutes: 14,
        blurb: L('Ex-ante-Kosten des Konkurses (H3 Beispiel, PS4 Q1)', 'Ex-ante cost of bankruptcy (H3 example, PS4 Q1)'),
        params: (R) => ({ q: R.pick([0.4, 0.5, 0.6]), BC: R.pick([10, 20]), I: 70 }),
        steps: [
          { t: 'narr', text: (p) => L(`Die Tochter «AWidget» hat ein neues Widget entwickelt und braucht 70 für die Investition. In einem Boom bringt das Projekt nächstes Jahr 180, in einer Rezession 60. Risikoneutrale Wahrscheinlichkeit des Booms: ${p.q}. Risikoloser Zins 8 %. Finanzierung mit einer Nullcoupon-Anleihe.`, `Subsidiary "AWidget" has developed a new widget and needs 70 for the investment. In a boom the project returns 180 next year, in a slump 60. Risk-neutral probability of a boom: ${p.q}. Risk-free rate 8%. Financed with a zero-coupon bond.`) },
          {
            t: 'num', q: L('NPV des Projekts?', 'NPV of the project?'),
            a: (p) => aw(p).npv, xp: 6, explain: (p) => `$-70 + \\frac{180 \\times ${p.q} + 60 \\times ${G.n(1 - p.q, 1)}}{1.08} = ${G.n(aw(p).npv)}$`,
          },
          {
            t: 'num', q: L('**Ohne Konkurskosten:** Welchen Nennwert F muss die Anleihe haben, damit Gläubiger heute 70 zahlen? (Im Rezessionsfall erhalten sie nur 60.)', '**Without bankruptcy costs:** what face value F must the bond have so that creditors pay 70 today? (In a slump they only get 60.)'),
            a: (p) => aw(p).F0, xp: 10,
            hints: [(p) => L(`Bedingung: $\\frac{${p.q} F + ${G.n(1 - p.q, 1)} \\times 60}{1.08} = 70$`, `Condition: $\\frac{${p.q} F + ${G.n(1 - p.q, 1)} \\times 60}{1.08} = 70$`)],
            mistakes: [{ a: 75.6, fb: L('Das wäre der Nennwert einer risikolosen Anleihe. Hier fällt die Anleihe in der Rezession aus.', 'That would be the face value of a risk-free bond. Here the bond defaults in a slump.') }],
            explain: (p) => `$F = \\frac{75.6 - ${G.n(1 - p.q, 1)} \\times 60}{${p.q}} = ${G.n(aw(p).F0)}$`,
          },
          {
            t: 'num', q: L('Wert des Eigenkapitals heute (ohne Konkurskosten)?', 'Value of equity today (without bankruptcy costs)?'),
            a: (p) => aw(p).E0, xp: 8, explain: (p) => L(`$\\frac{${p.q}(180 - ${G.n(aw(p).F0)})}{1.08} = ${G.n(aw(p).E0)}$ = NPV. Ohne Konkurskosten erhalten die Aktionäre den ganzen NPV.`, `$\\frac{${p.q}(180 - ${G.n(aw(p).F0)})}{1.08} = ${G.n(aw(p).E0)}$ = NPV. Without bankruptcy costs, shareholders get the full NPV.`),
          },
          {
            t: 'num', q: (p) => L(`**Mit Konkurskosten von ${p.BC}** im Ausfall: Gläubiger erhalten in der Rezession nur 60 − ${p.BC}. Neuer Nennwert F?`, `**With bankruptcy costs of ${p.BC}** in default: creditors receive only 60 − ${p.BC} in a slump. New face value F?`),
            a: (p) => aw(p).F1, xp: 10,
            explain: (p) => L(`$F = \\frac{75.6 - ${G.n(1 - p.q, 1)} \\times ${60 - p.BC}}{${p.q}} = ${G.n(aw(p).F1)}$ – die Gläubiger verlangen mehr.`, `$F = \\frac{75.6 - ${G.n(1 - p.q, 1)} \\times ${60 - p.BC}}{${p.q}} = ${G.n(aw(p).F1)}$ – creditors demand more.`),
          },
          {
            t: 'num', q: L('Wert des Eigenkapitals heute mit Konkurskosten?', 'Value of equity today with bankruptcy costs?'),
            a: (p) => aw(p).E1, xp: 8, explain: (p) => `$\\frac{${p.q}(180 - ${G.n(aw(p).F1)})}{1.08} = ${G.n(aw(p).E1)}$`,
          },
          {
            t: 'concept', title: L('Ex ante zahlen die Aktionäre', 'Ex ante the shareholders pay'), slide: L('H3 · Folien 34–36', 'H3 · slides 34–36'), unlock: 'exante',
            body: (p) => L(`Der Verlust der Aktionäre: ${G.n(aw(p).E0)} − ${G.n(aw(p).E1)} = **${G.n(aw(p).E0 - aw(p).E1)}**. Genau der Barwert der erwarteten Konkurskosten: $${G.n(1 - p.q, 1)} \\times ${p.BC} / 1.08 = ${G.n(aw(p).loss)}$.\n\nEx post (in der Rezession) trifft es die Gläubiger. Aber weil sie das vorhersehen und einen höheren Zins verlangen, tragen **ex ante die Aktionäre** die Kosten.`, `Shareholders’ loss: ${G.n(aw(p).E0)} − ${G.n(aw(p).E1)} = **${G.n(aw(p).E0 - aw(p).E1)}**. Exactly the PV of expected bankruptcy costs: $${G.n(1 - p.q, 1)} \\times ${p.BC} / 1.08 = ${G.n(aw(p).loss)}$.\n\nEx post (in a slump) the creditors are hit. But because they anticipate it and demand a higher rate, **ex ante the shareholders** bear the cost.`),
          },
          {
            t: 'choice', q: L('Was ändert sich, wenn die Aktionäre **unbeschränkt** haften (und genug Vermögen haben)?', 'What changes if shareholders have **unlimited liability** (and enough wealth)?'), slide: 'PS4 · Q1e',
            options: [
              { text: L('Die Anleihe wird risikolos – die Aktionäre erhalten den vollen NPV.', 'The bond becomes risk-free – shareholders get the full NPV.'), ok: true },
              { text: L('Nichts – der Firmenwert ist unabhängig von der Haftung.', 'Nothing – firm value is independent of liability.'), ok: false, fb: L('Doch: Ohne beschränkte Haftung zahlen die Aktionäre in der Rezession nach (60 − 75.6 = −15.6). Kein Ausfall, keine Konkurskosten.', 'It does: without limited liability shareholders pay in during a slump (60 − 75.6 = −15.6). No default, no bankruptcy costs.') },
            ],
          },
          { t: 'effect', icon: '🧮', text: L('Ex ante vs. ex post verstanden.', 'Ex ante vs. ex post understood.'), effect: { trust: 3, xp: 5 } },
        ],
      },

      {
        id: 'k6s3', title: 'Debt overhang', kind: 'story', minutes: 14,
        blurb: L('Warum Aktionäre gute Projekte ablehnen', 'Why shareholders reject good projects'),
        params: (R) => ({ A: R.pick([40, 50]), F: R.pick([110, 120]), NPV: R.pick([20, 30]) }),
        steps: [
          { t: 'narr', text: (p) => L(`Die Krise verschärft sich. Hajus bestehende Anlagen sind nur noch **${p.A}** wert. Die Schulden mit Nennwert **${p.F}** sind sofort fällig. Gleichzeitig gibt es ein fantastisches Projekt: Investition 100, NPV ${p.NPV}. (Alle Cash Flows fallen der Einfachheit halber jetzt an.)`, `The crisis deepens. Haju’s existing assets are only worth **${p.A}**. Debt with face value **${p.F}** is due now. At the same time there is a fantastic project: investment 100, NPV ${p.NPV}. (For simplicity, all cash flows occur now.)`) },
          { t: 'say', who: 'dieter', text: L('Super Projekt! Wir holen einfach 100 frisches Eigenkapital von den Aktionären!', 'Great project! We just raise 100 of fresh equity from the shareholders!') },
          {
            t: 'num', q: L('Ohne Investition: Wie viel ist das **Fremdkapital** wert?', 'Without the investment: what is the **debt** worth?'),
            a: (p) => p.A, xp: 6, explain: (p) => L(`Die Gläubiger erhalten alles, was da ist: ${p.A}. Das Eigenkapital ist 0 wert (beschränkte Haftung).`, `Creditors get everything there is: ${p.A}. Equity is worth 0 (limited liability).`),
          },
          {
            t: 'num', q: L('Mit Investition (100 neues Eigenkapital): Firmenwert?', 'With the investment (100 of new equity): firm value?'),
            a: (p) => dov(p).V, xp: 6, explain: (p) => `$${p.A} + 100 + ${p.NPV} = ${dov(p).V}$`,
          },
          {
            t: 'num', q: L('… und der Wert des Eigenkapitals danach?', '… and the value of equity afterwards?'),
            a: (p) => dov(p).E, xp: 6, explain: (p) => L(`$${dov(p).V} - ${p.F} = ${dov(p).E}$ (die Schulden haben Vorrang)`, `$${dov(p).V} - ${p.F} = ${dov(p).E}$ (debt has priority)`),
          },
          {
            t: 'num', q: L('**Netto-Auszahlung** an die Aktionäre (Eigenkapital danach − Einlage)?', '**Net payoff** to shareholders (equity afterwards − injection)?'),
            a: (p) => dov(p).net, xp: 10,
            explain: (p) => L(`$${dov(p).E} - 100 = ${dov(p).net}$. Die Aktionäre verlieren Geld – trotz positivem NPV!`, `$${dov(p).E} - 100 = ${dov(p).net}$. Shareholders lose money – despite a positive NPV!`),
          },
          {
            t: 'concept', title: 'Debt overhang', slide: L('H3 · Folien 37–40', 'H3 · slides 37–40'), unlock: 'dov',
            body: (p) => L(`Neues Eigenkapital senkt den Leverage und führt zu einem **Vermögenstransfer an die Gläubiger**: Ihre Forderung steigt von ${p.A} auf ${p.F}, also um **${dov(p).transfer}**.\n\nDie Aktionäre investieren nur, wenn NPV ≥ Vermögenstransfer. Hier: ${p.NPV} < ${dov(p).transfer} → das Projekt verfällt, und die Gläubiger finden auch keine neuen Kreditgeber. Das ist ein **indirekter Konkurskostenfaktor**: entgangene gute Projekte.`, `New equity reduces leverage and causes a **wealth transfer to creditors**: their claim rises from ${p.A} to ${p.F}, i.e. by **${dov(p).transfer}**.\n\nShareholders only invest if NPV ≥ wealth transfer. Here: ${p.NPV} < ${dov(p).transfer} → the project is lost, and creditors cannot find new lenders either. This is an **indirect bankruptcy cost**: foregone good projects.`),
          },
          {
            t: 'num', q: L('Wie gross müsste der NPV **mindestens** sein, damit die Aktionäre freiwillig investieren?', 'How large would the NPV need to be **at least** for shareholders to invest voluntarily?'),
            a: (p) => dov(p).transfer, xp: 8, explain: (p) => `$NPV \\geq ${p.F} - ${p.A} = ${dov(p).transfer}$`,
          },
          {
            t: 'choice', q: L('Wie könnte das Projekt trotzdem gerettet werden?', 'How could the project still be saved?'), slide: 'H3 · F.41',
            options: [
              { text: L('Schuldenschnitt, Übernahme durch Gläubiger oder Chapter 11 – alles teuer.', 'Write-down, creditor takeover or Chapter 11 – all costly.'), ok: true },
              { text: L('Die Aktionäre per GV-Beschluss zum Nachschiessen verpflichten.', 'Oblige shareholders to pay in via an AGM resolution.'), ok: false, fb: L('Beschränkte Haftung – niemand muss nachschiessen.', 'Limited liability – nobody has to contribute more.') },
              { text: L('Neue Aktien zu einem tieferen Kurs an Investoren ausgeben.', 'Issue new shares to investors at a lower price.'), ok: false, fb: L('Auch neue Aktionäre würden zahlen, ohne genug zu bekommen – ein Grossteil des NPV fliesst an die Altgläubiger. Das Debt Overhang bleibt (H3, F.41).', 'New shareholders too would pay without getting enough – much of the NPV flows to the old creditors. The debt overhang remains (H3, slide 41).') },
            ],
          },
          { t: 'say', who: 'kredit', text: L('Okay. Wir verzichten auf einen Teil unserer Forderung, wenn Sie das Projekt umsetzen. Lieber ein kleineres Stück von einem grösseren Kuchen.', 'Okay. We will waive part of our claim if you carry out the project. Better a smaller slice of a bigger cake.') },
          { t: 'effect', icon: '🤝', text: L('Workout erfolgreich verhandelt. Das Projekt wird umgesetzt.', 'Workout negotiated successfully. The project goes ahead.'), effect: (p) => ({ value: p.NPV, trust: 5, xp: 10 }) },
        ],
      },

      {
        id: 'k6s4', title: L('Die Trade-off-Theorie', 'The trade-off theory'), kind: 'story', minutes: 10,
        blurb: L('Steuerschild vs. Konkurskosten, optimale Verschuldung', 'Tax shield vs. bankruptcy costs, optimal leverage'),
        params: (R) => ({ VU: R.pick([400, 500]), Tc: R.pick([0.2, 0.25, 0.3]), k: R.pick([0.0005, 0.001]) }),
        steps: [
          { t: 'say', who: 'bilanz', text: L('Die Krise ist überstanden. Ich will nie wieder so etwas erleben. {name}, wie viel Schulden sollte Haju haben?', 'The crisis is over. I never want to go through that again. {name}, how much debt should Haju have?') },
          {
            t: 'concept', title: L('Trade-off-Theorie der Kapitalstruktur', 'Trade-off theory of capital structure'), slide: L('H3 · Folien 42–43', 'H3 · slides 42–43'), unlock: 'tradeoff',
            body: L('Schulden schaffen zwei «Vermögenswerte»: den **Steuerschild** (positiv) und die **erwarteten Konkurskosten** (negativ). Beide wachsen mit dem Leverage – die Konkurskosten aber immer schneller.', 'Debt creates two "assets": the **tax shield** (positive) and **expected bankruptcy costs** (negative). Both grow with leverage – but bankruptcy costs grow ever faster.'),
            tex: 'V_L = V_U + PV(\\text{tax shield}) - PV(\\text{bankruptcy costs})',
            after: L('Die **optimale Kapitalstruktur** liegt dort, wo der zusätzliche Steuervorteil eines weiteren Frankens Schulden gerade durch die zusätzlichen erwarteten Konkurskosten aufgewogen wird.', 'The **optimal capital structure** is where the extra tax benefit of one more franc of debt is just offset by the extra expected bankruptcy costs.'),
          },
          { t: 'widget', id: 'tradeoffCurve', VU: 500, Tc: 0.3, k: 0.001, DMAX: 300, text: L('Modell: $V(D) = 500 + 0.3 D - 0.001 D^2$. Suche das Maximum.', 'Model: $V(D) = 500 + 0.3 D - 0.001 D^2$. Find the maximum.') },
          {
            t: 'num', q: (p) => L(`Haju: $V(D) = ${p.VU} + ${p.Tc} D - ${p.k} D^2$ (Steuerschild $T_c D$, Konkurskosten $k D^2$). Optimale Verschuldung D*?`, `Haju: $V(D) = ${p.VU} + ${p.Tc} D - ${p.k} D^2$ (tax shield $T_c D$, bankruptcy costs $k D^2$). Optimal debt D*?`),
            a: (p) => p.Tc / (2 * p.k), xp: 12,
            hints: [L('Ableiten und null setzen: marginaler Steuervorteil = marginale Konkurskosten.', 'Differentiate and set to zero: marginal tax benefit = marginal bankruptcy cost.')],
            explain: (p) => `$${p.Tc} - 2 \\times ${p.k} D = 0 \\Rightarrow D^* = ${G.n(p.Tc / (2 * p.k), 0)}$`,
          },
          {
            t: 'num', q: L('Firmenwert bei D*?', 'Firm value at D*?'),
            a: (p) => p.VU + (p.Tc * p.Tc) / (4 * p.k), xp: 8,
            explain: (p) => `$${p.VU} + ${p.Tc} \\times ${G.n(p.Tc / (2 * p.k), 0)} - ${p.k} \\times ${G.n(p.Tc / (2 * p.k), 0)}^2 = ${G.n(p.VU + (p.Tc * p.Tc) / (4 * p.k))}$`,
          },
          {
            t: 'choice', q: L('Dow-Jones-Daten (H3, F.44): Korrelation zwischen D/V und P/E ≈ −0.66. Was passt dazu?', 'Dow Jones data (H3, slide 44): correlation between D/V and P/E ≈ −0.66. What fits?'),
            options: [
              { text: L('Mehr Leverage → riskanteres Eigenkapital → höheres $r_e$ → tieferes P/E', 'More leverage → riskier equity → higher $r_e$ → lower P/E'), ok: true },
              { text: L('Mehr Leverage → höhere Konkurskosten → tieferer Firmenwert → tieferes P/E', 'More leverage → higher bankruptcy costs → lower firm value → lower P/E'), ok: false, fb: L('Das P/E sagt nichts über den Firmenwert – es sinkt schon rein mechanisch mit dem Leverage.', 'The P/E says nothing about firm value – it falls mechanically with leverage.') },
            ],
          },
          { t: 'effect', icon: '📐', text: L('Der Verwaltungsrat beschliesst eine Zielverschuldung nach Trade-off-Theorie.', 'The board adopts a target leverage based on the trade-off theory.'), effect: { trust: 4, xp: 5 } },
        ],
      },

      {
        id: 'k6s5', title: L('Boss: Das Grundstück', 'Boss: The plot of land'), kind: 'boss', minutes: 15,
        blurb: L('Debt Overhang im Stil von PS4, Aufgabe 2', 'Debt overhang in the style of PS4, question 2'),
        params: (R) => {
          const L0 = R.pick([10, 12]), F = R.pick([15, 20]);
          const lo = L0 + 23, hi = F + 21;
          return { L: L0, F, C: 20, W: lo + R.int(0, Math.max(0, hi - lo)) };
        },
        steps: [
          { t: 'narr', text: L('Die letzte Probe dieser Krise. Haju besitzt eine Tochter, deren einziger Vermögenswert ein **unbebautes Grundstück** in Oerlikon ist. Dr. Bilanz, Frau Kredit, Hedgy und Dieter sitzen am Tisch. Die Geister schweben über dem Beamer.', 'The final test of this crisis. Haju owns a subsidiary whose only asset is a **vacant plot of land** in Oerlikon. Dr. Bilanz, Frau Kredit, Hedgy and Dieter sit at the table. The ghosts hover above the projector.') },
          { t: 'say', who: 'bilanz', text: (p) => L(`Einzige Verbindlichkeit: Schulden von **${p.F} Mio.**, fällig in einem Jahr. Unbebaut ist das Land in einem Jahr **${p.L} Mio.** wert. Bebauen kostet heute **${p.C} Mio.**, danach ist das Land in einem Jahr **${p.W} Mio.** wert. Risikoloser Zins 10 %, alle Cash Flows sicher, keine Steuern.`, `Only liability: debt of **CHF ${p.F}m**, due in one year. Left vacant, the land is worth **CHF ${p.L}m** in one year. Developing it costs **CHF ${p.C}m** today; then the land will be worth **CHF ${p.W}m** in one year. Risk-free rate 10%, all cash flows certain, no taxes.`) },
          {
            t: 'table', boss: true, xp: 26,
            q: L('(a)–(c) Fülle die Bewertung heute aus.', '(a)–(c) Fill in the valuation today.'),
            cols: ['', L('Eigenkapital', 'Equity'), L('Fremdkapital', 'Debt')],
            rows: (p) => [
              { label: L('Ohne Bebauung', 'Not developed'), cells: [{ a: land(p).E0 }, { a: land(p).D0 }] },
              { label: L('Mit Bebauung (20 neues EK)', 'Developed (20 new equity)'), cells: [{ a: land(p).E1 }, { a: land(p).D1 }] },
            ],
            hints: [L('Ohne Bebauung reicht das Land nicht für die Schulden → Eigenkapital 0, Gläubiger erhalten das Land.', 'Without development the land does not cover the debt → equity 0, creditors get the land.'), L('Alles mit 1.1 diskontieren.', 'Discount everything at 1.1.')],
          },
          {
            t: 'num', boss: true, q: L('(b) Wie hoch ist der **NPV** der Bebauung? (Achtung: Was geht verloren, wenn man bebaut?)', '(b) What is the **NPV** of developing? (Careful: what is given up by developing?)'),
            a: (p) => land(p).npv, xp: 12,
            mistakes: [{ a: (p) => p.W / 1.1 - p.C, fb: L('Du hast vergessen, dass das unbebaute Land (Wert in einem Jahr: L) wegfällt.', 'You forgot that the vacant land (value in one year: L) is given up.') }],
            explain: (p) => `$\\frac{${p.W} - ${p.L}}{1.1} - ${p.C} = ${G.n(land(p).npv)}$`,
          },
          {
            t: 'choice', boss: true, q: L('(d) Sind die Aktionäre bereit, die 20 Mio. einzuschiessen?', '(d) Are shareholders willing to inject the CHF 20m?'),
            options: (p) => [
              { text: L(`Nein: Sie zahlen ${p.C}, ihr Eigenkapital steigt nur um ${G.f(land(p).E1)}.`, `No: they pay ${p.C}, but their equity only rises by ${G.f(land(p).E1)}.`), ok: true },
              { text: L('Ja: Der NPV des Projekts ist positiv, also lohnt es sich.', "Yes: the project's NPV is positive, so it pays off."), ok: false, who: 'miller', fb: L('Der NPV ist positiv – aber ein Teil davon (und mehr!) geht an die Gläubiger. Für die Aktionäre lohnt es sich nicht.', 'The NPV is positive – but part of it (and more!) goes to the creditors. It does not pay off for shareholders.') },
            ],
          },
          {
            t: 'num', boss: true, q: L('(e) Wie gross ist der **Vermögenstransfer an die Gläubiger** durch die Bebauung?', '(e) How large is the **wealth transfer to creditors** from developing?'),
            a: (p) => land(p).transfer, xp: 10,
            explain: (p) => L(`$${G.n(land(p).D1)} - ${G.n(land(p).D0)} = ${G.n(land(p).transfer)}$. Kontrolle: Netto-Auszahlung Aktionäre ${G.n(land(p).E1 - p.C)} + Transfer ${G.n(land(p).transfer)} = NPV ${G.n(land(p).npv)} ✓`, `$${G.n(land(p).D1)} - ${G.n(land(p).D0)} = ${G.n(land(p).transfer)}$. Check: net payoff to shareholders ${G.n(land(p).E1 - p.C)} + transfer ${G.n(land(p).transfer)} = NPV ${G.n(land(p).npv)} ✓`),
          },
          {
            t: 'num', boss: true, q: L('(f) Wie viel müsste das bebaute Land in einem Jahr **mindestens** wert sein, damit die Aktionäre die 20 Mio. einschiessen?', '(f) How much would the developed land have to be worth in one year **at least** for shareholders to inject the CHF 20m?'),
            a: (p) => land(p).minW, xp: 10,
            explain: (p) => `$\\frac{W - ${p.F}}{1.1} \\geq ${p.C} \\Rightarrow W \\geq ${p.F} + 22 = ${G.n(land(p).minW, 0)}$`,
          },
          {
            t: 'reflect', boss: true, xp: 14,
            q: L('Dr. Bilanz: «Erklären Sie dem Verwaltungsrat in eigenen Worten, was hier passiert – und was das für unsere Kapitalstruktur bedeutet.»', 'Dr. Bilanz: "Explain to the board in your own words what is happening here – and what it means for our capital structure."'),
            model: L('**Debt Overhang:** Weil die Schulden das Vermögen übersteigen, fliesst ein grosser Teil jedes neuen Projektwerts zuerst an die Gläubiger. Die Aktionäre tragen die ganzen Kosten, erhalten aber nur den Rest. Ist der Vermögenstransfer grösser als der NPV, lehnen sie ein **wertschaffendes** Projekt ab. Das ist ein indirekter Konkurskostenfaktor.\n\n**Konsequenz (Trade-off-Theorie):** Hohe Verschuldung hat Kosten – nicht nur Anwaltskosten im Konkurs, sondern auch entgangene Investitionen. Die optimale Kapitalstruktur wägt den Steuervorteil gegen diese erwarteten Distress-Kosten ab: $V_L = V_U + PV(TS) - PV(BC)$.', '**Debt overhang:** because debt exceeds assets, a large part of any new project’s value flows to creditors first. Shareholders bear the full cost but receive only the remainder. If the wealth transfer exceeds the NPV, they reject a **value-creating** project. This is an indirect bankruptcy cost.\n\n**Consequence (trade-off theory):** high leverage is costly – not only legal fees in bankruptcy but also foregone investment. The optimal capital structure balances the tax benefit against these expected distress costs: $V_L = V_U + PV(TS) - PV(BC)$.'),
          },
          { t: 'say', who: 'hedgy', text: L('… Ich habe nichts auszusetzen. Das ist mir noch nie passiert.', '… I have nothing to criticise. That has never happened to me before.') },
          { t: 'say', who: 'dieter', text: L('{name}, Haju hat die Krise überlebt – dank dir. Und ich dachte immer, das Schwierigste an Finanzen sei das Excel-Passwort.', '{name}, Haju has survived the crisis – thanks to you. And I always thought the hardest part of finance was the Excel password.') },
          { t: 'say', who: 'modi', text: L('Die Krise ist vorbei, die Fragen nicht. Warum sind gerade die profitabelsten Firmen so wenig verschuldet? Und warum fällt der Kurs, wenn eine Firma Aktien ausgibt? Das schauen wir uns als Nächstes an.', 'The crisis is over, the questions are not. Why are the most profitable firms the least indebted? And why does the share price fall when a firm issues shares? That is what we look at next.') },
          { t: 'effect', icon: '🏆', text: L('Boss besiegt. Haju hat die Krise überstanden.', 'Boss defeated. Haju has survived the crisis.'), effect: { value: 20, trust: 10, xp: 30 } },
        ],
      },
    ],

    side: [],

    exam: [
      {
        id: 'k6e1', title: L('PS4 · Aufgabe 1: AWidget', 'PS4 · Question 1: AWidget'), kind: 'exam', minutes: 12,
        blurb: L('Payoffs bei verschiedenen Boom-Wahrscheinlichkeiten', 'Payoffs for different boom probabilities'),
        steps: [
          { t: 'narr', text: 'You, the shareholders of AWidget Corp, need to raise 70 for a new widget. If the economy booms, the project returns 180 next year; if it slumps, 60. The risk free rate is 8%. Markets are perfect. The project is financed with a debt issue.' },
          { t: 'num', q: '(a) Risk-neutral probability of a boom = 1. Face value of debt F?', a: 75.6, xp: 4, explain: '$70 \\times 1.08 = 75.6$ (risk-free)' },
          { t: 'num', q: '(a) Value of equity today?', a: (180 - 75.6) / 1.08, xp: 4, explain: L('$104.4/1.08 = 96.67$ = NPV', '$104.4/1.08 = 96.67$ = NPV') },
          { t: 'num', q: '(b) Probability of a boom = 0.8. Face value F?', a: (75.6 - 12) / 0.8, xp: 6, explain: '$(75.6 - 0.2 \\times 60)/0.8 = 79.5$' },
          { t: 'num', q: '(b) Value of equity today?', a: (0.8 * (180 - 79.5)) / 1.08, xp: 6, explain: L('$0.8 \\times 100.5 / 1.08 = 74.44$ = NPV (c): Ohne Konkurskosten erhalten die Aktionäre immer den NPV.', '$0.8 \\times 100.5 / 1.08 = 74.44$ = NPV (c): without bankruptcy costs shareholders always get the NPV.') },
          { t: 'num', q: '(d) As in (b), but with direct bankruptcy costs of 20. Value of equity today?', a: (0.8 * (180 - 84.5)) / 1.08, xp: 8, explain: L('$F = (75.6 - 0.2 \\times 40)/0.8 = 84.5$; $E = 0.8 \\times 95.5/1.08 = 70.74$. Verlust $3.70 = 0.2 \\times 20/1.08$.', '$F = (75.6 - 0.2 \\times 40)/0.8 = 84.5$; $E = 0.8 \\times 95.5/1.08 = 70.74$. Loss $3.70 = 0.2 \\times 20/1.08$.') },
          { t: 'num', q: '(d) Lecture case (boom probability 0.4) with bankruptcy costs 20: value of equity today?', a: 18.9, tol: { abs: 0.02 }, xp: 6, explain: '$F = 129$; $E = 0.4 \\times 51/1.08 = 18.89$' },
          { t: 'reflect', xp: 8, q: '(e) How would your results change if you (the shareholders) did not have limited liability (and always had enough wealth to pay the debtholders)?', model: L('Die Anleihe wird **risikolos** (F = 75.6). Im schlechten Zustand zahlen die Aktionäre nach (60 − 75.6 = −15.6). Es kommt nie zum Ausfall → **keine Konkurskosten**, die Aktionäre erhalten in allen Fällen den vollen NPV.', 'The bond becomes **risk-free** (F = 75.6). In the bad state shareholders pay in (60 − 75.6 = −15.6). Default never occurs → **no bankruptcy costs**, shareholders receive the full NPV in all cases.') },
        ],
      },
      {
        id: 'k6e2', title: L('PS4 · Aufgabe 2: Das Grundstück (Berk/DeMarzo)', 'PS4 · Question 2: Vacant land (Berk/DeMarzo)'), kind: 'exam', minutes: 10,
        blurb: L('Debt Overhang mit Originalzahlen', 'Debt overhang with the original numbers'),
        steps: [
          { t: 'narr', text: 'A firm’s only asset is a plot of vacant land; its only liability is debt of 15 million due in one year. If left vacant, the land will be worth 10 million in one year. Alternatively, the firm can develop the land at an upfront cost of 20 million; the developed land will be worth 35 million in one year. The risk-free rate is 10%, all cash flows are risk-free, no taxes.' },
          { t: 'num', q: '(a) Not developed: value of equity today?', a: 0, xp: 3 },
          { t: 'num', q: '(a) Not developed: value of debt today?', a: 10 / 1.1, xp: 4, explain: '$10/1.1 = 9.09$' },
          { t: 'num', q: '(b) NPV of developing the land?', a: 35 / 1.1 - 20 - 10 / 1.1, xp: 8, explain: '$(35 - 10)/1.1 - 20 = 2.73$' },
          { t: 'num', q: '(c) Raise 20 from equity holders and develop: value of equity today?', a: 20 / 1.1, xp: 4, explain: '$(35 - 15)/1.1 = 18.18$' },
          { t: 'num', q: '(c) … value of debt today?', a: 15 / 1.1, xp: 4, explain: '$15/1.1 = 13.64$' },
          { t: 'choice', q: '(d) Would equity holders be willing to provide the 20 million?', options: [{ text: L('Nein – ihr Anteil am Mehrwert ist kleiner als 20', 'No – their share of the added value is below 20'), ok: true }, { text: L('Ja – das Projekt hat einen positiven NPV', 'Yes – the project has a positive NPV'), ok: false }, { text: L('Ja – sonst geht die Firma sicher in Konkurs', 'Yes – otherwise the firm surely goes bankrupt'), ok: false }], explain: L('$18.18 - 20 = -1.82 < 0$', '$18.18 - 20 = -1.82 < 0$') },
          { t: 'num', q: '(e) Wealth transfer to debt holders?', a: 15 / 1.1 - 10 / 1.1, xp: 4, explain: L('$13.64 - 9.09 = 4.55$; Aktionäre netto −1.82; Summe = NPV 2.73.', '$13.64 - 9.09 = 4.55$; shareholders net −1.82; sum = NPV 2.73.') },
          { t: 'num', q: '(f) How big would the value of the land after investment have to be to make the shareholders willing to inject the 20 million?', a: 37, xp: 6, explain: '$(W - 15)/1.1 \\geq 20 \\Rightarrow W \\geq 37$' },
        ],
      },
    ],
  });
})(window.GAME);
