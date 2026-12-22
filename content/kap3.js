/* Kapitel 3 – Dieter entdeckt Leverage
 * Handout 1, Folien 35–66 (M&M I + II, WACC, Asset-Beta, Kostenschätzung, Comparables) + Problem Set 2 */
(function (G) {
  const L = G.L;

  /* ---------- Widget: Leverage-Slider (M&M II) ---------- */
  G.registerWidget('leverageSlider', (el, st, ctx, ui) => {
    if (ctx.static) { el.append(ui.rich(L('Interaktive Grafik: $r_e$, $r_d$ und WACC in Abhängigkeit von D/E.', 'Interactive chart: $r_e$, $r_d$ and WACC as a function of D/E.'))); return; }
    el.append(ui.rich(st.text));
    const ra = st.ra, rd = st.rd, XMAX = 3;
    const re = (x) => ra + x * (ra - rd);
    const NS = 'http://www.w3.org/2000/svg';
    const W = 560, H = 240, l = 44, r = 96, t = 14, b = 34;
    const YMAX = re(XMAX) * 1.05;
    const X = (x) => l + (x / XMAX) * (W - l - r);
    const Y = (y) => t + (1 - y / YMAX) * (H - t - b);
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    const mk = (tag, attrs, txt) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (txt) e.textContent = txt; svg.append(e); return e; };
    mk('line', { x1: l, x2: W - r, y1: H - b, y2: H - b, style: 'stroke:var(--border)' });
    mk('line', { x1: l, x2: l, y1: t, y2: H - b, style: 'stroke:var(--border)' });
    const line = (f, color, label, dash) => {
      mk('text', { x: l - 6, y: Y(f(0)) + 4, 'text-anchor': 'end', style: 'fill:var(--muted);font-size:11px' }, G.f(f(0) * 100, 0) + '%');
      mk('line', { x1: X(0), y1: Y(f(0)), x2: X(XMAX), y2: Y(f(XMAX)), style: `stroke:${color};stroke-width:2.5${dash ? ';stroke-dasharray:6 4' : ''}` });
      mk('text', { x: X(XMAX) + 6, y: Y(f(XMAX)) + 4, style: `fill:${color};font-size:13px;font-weight:600` }, label);
    };
    line(re, 'var(--c-dieter)', 'r_e');
    line(() => ra, 'var(--accent)', 'WACC = r_a');
    line(() => rd, 'var(--c-kredit)', 'r_d', true);
    for (const v of [0, 1, 2, 3]) mk('text', { x: X(v), y: H - b + 16, 'text-anchor': 'middle', style: 'fill:var(--muted);font-size:11px' }, String(v));
    mk('text', { x: (W - r + l) / 2, y: H - 4, 'text-anchor': 'middle', style: 'fill:var(--muted);font-size:12px' }, 'D/E');
    const dot = mk('circle', { r: 6, style: 'fill:var(--c-dieter);stroke:var(--surface);stroke-width:2' });
    const range = ui.h('input', { type: 'range', min: 0, max: XMAX, step: 0.05, value: 0, 'aria-label': 'D/E' });
    const out = ui.h('div', { class: 'bigval', style: 'font-size:20px' });
    const sub = ui.h('div', { class: 'muted', style: 'font-size:14px' });
    const draw = () => {
      const x = Number(range.value);
      const dv = x / (1 + x), ev = 1 - dv;
      dot.setAttribute('cx', X(x));
      dot.setAttribute('cy', Y(re(x)));
      out.textContent = `D/E = ${G.f(x, 2)} → r_e = ${G.f(re(x) * 100, 1)} %`;
      sub.textContent = `WACC = ${G.f(ev * 100, 0)} % × ${G.f(re(x) * 100, 1)} % + ${G.f(dv * 100, 0)} % × ${G.f(rd * 100, 1)} % = ${G.f((ev * re(x) + dv * rd) * 100, 1)} %`;
    };
    range.addEventListener('input', draw);
    el.append(svg, range, out, sub, ui.h('div', { class: 'actions' }, ui.continueBtn(ctx)));
    draw();
  });

  // EPS-Beispiel (H1, F.49–50)
  const eps = (p) => {
    const P0 = p.C / (0.1 * p.N);
    const B = p.N * p.k;
    const D = B * P0;
    const V = p.C / 0.1;
    const E = V - D;
    const eps1 = (p.C - p.rd * D) / (p.N - B);
    const re = 0.1 + (D / E) * (0.1 - p.rd);
    return { P0, B, D, V, E, eps0: p.C / p.N, eps1, re, pe1: P0 / eps1 };
  };
  // Arbitrage (PS2, Aufgabe 5 – Variante)
  const arb = (p) => {
    const EL = p.VU - p.D;
    const int = 0.1 * p.D;
    const expX = 0.5 * (p.boom + p.slump);
    return { EL, int, ra: expX / p.VU, re: (expX - int) / EL, s: p.inv / p.VU };
  };
  // Schuldenfrei-Boss (PS2, Aufgabe 4 – Variante)
  const sf = (p) => {
    const r0 = p.rf + p.b * p.mrp;
    const be1 = p.b / (1 - p.k);
    const re1 = p.rf + be1 * p.mrp;
    const epsUp = (r0 - p.rf * p.k) / (r0 * (1 - p.k)) - 1;
    return { r0, pe0: 1 / r0, be1, re1, epsUp, pe1: 1 / re1 };
  };
  const gm = (p) => {
    const V = p.E + p.D;
    const ba = (p.E / V) * p.be;
    const ra = p.rf + ba * p.mrp;
    const re = p.rf + p.be * p.mrp;
    return { V, ba, ra, re, wacc: (p.E / V) * re + (p.D / V) * p.rf };
  };

  G.registerChapter({
    id: 'k3',
    nr: 3,
    title: L('Dieter entdeckt Leverage', 'Dieter discovers leverage'),
    subtitle: L('M&M I + II, Homemade Leverage, WACC, Asset-Beta', 'M&M I + II, homemade leverage, WACC, asset beta'),
    handout: L('Handout 1 · Folien 35–66 · PS2', 'Handout 1 · slides 35–66 · PS2'),
    intro: L('Dieter hat entdeckt, dass Fremdkapital «billiger» ist als Eigenkapital. Er will Schulden machen, Aktien zurückkaufen und den Gewinn pro Aktie in die Höhe treiben. Die Geister von Modigliani & Miller sind in Alarmbereitschaft.\n\nLernziele: M&M I (Irrelevanz), Homemade Leverage und Arbitrage, M&M II, WACC, EPS und P/E unter Leverage, Asset-Beta, zwei Methoden für $r_a$, Schulden-Beta, Kapitalkosten mit Vergleichsfirmen.',
      'Dieter has discovered that debt is "cheaper" than equity. He wants to borrow, buy back shares and push up earnings per share. The ghosts of Modigliani & Miller are on high alert.\n\nLearning goals: M&M I (irrelevance), homemade leverage and arbitrage, M&M II, WACC, EPS and P/E under leverage, asset beta, two methods for $r_a$, debt beta, cost of capital from comparables.'),
    outro: L('Die Schuldenfrei AG ist gerettet – und Dieter hat (vorerst) verstanden, dass Leverage allein keinen Wert schafft. Aber Hedgy McFund ruft schon wieder an: Er will eine Sonderdividende. Weiter mit Kapitel 4!', 'Schuldenfrei AG is saved – and Dieter has understood (for now) that leverage alone creates no value. But Hedgy McFund is already calling again: he wants a special dividend. On to chapter 4!'),

    formulas: [
      { id: 'mm1', title: L('M&M Proposition I', 'M&M Proposition I'), slide: 'H1 · F.39–44', tex: 'V_L = V_U', note: L('Bei fixer Investitionspolitik und perfekten Kapitalmärkten ist der Firmenwert unabhängig von der Kapitalstruktur. Der Wert entsteht auf der linken Seite der Bilanz.', 'With fixed investment policy and perfect capital markets, firm value is independent of capital structure. Value is created on the left-hand side of the balance sheet.') },
      { id: 'vperp', after: 'k3s1', title: L('Firmen- und Aktienwert als ewige Rente', 'Firm and share value as a perpetuity'), slide: 'H1 · F.37, 49', tex: 'V_U = \\frac{NOI}{r_a}, \\qquad P = \\frac{EPS}{r_e}, \\qquad \\frac{P}{E} = \\frac{1}{r_e} \; (\\text{volle Ausschüttung, kein Wachstum})' },
      { id: 'epsform', after: 'k3s1', title: L('Gewinn pro Aktie mit Schulden', 'Earnings per share with debt'), slide: 'H1 · F.40, 50', tex: 'EPS = \\frac{NOI - r_d D}{N} \\quad (\\text{ohne Steuern})', note: L('Rückkauf: $N$ sinkt um $D/P$.', 'Buyback: $N$ falls by $D/P$.') },
      { id: 'home', title: 'Homemade leverage', slide: 'H1 · F.41–42', note: L('Investoren können Leverage selbst herstellen (Aktien von U kaufen + privat leihen) oder rückgängig machen (Aktien von L + Anleihen von L kaufen). Deshalb zahlen sie für Leverage weder Aufpreis noch Abschlag. Annahme: Investoren leihen zu gleichen Konditionen wie die Firma, keine Konkurskosten.', 'Investors can create leverage themselves (buy U shares + borrow privately) or undo it (buy L shares + L bonds). So they pay neither a premium nor a discount for leverage. Assumptions: investors borrow on the same terms as the firm, no bankruptcy costs.') },
      { id: 'elvu', after: 'k3s2', title: L('Wert des Eigenkapitals unter M&M', 'Value of equity under M&M'), slide: 'PS2 · Q5', tex: 'E_L = V_U - D, \\qquad r_a = \\frac{E[NOI]}{V_U}' },
      { id: 'replic', after: 'k3s2', title: L('Homemade Leverage: Replikation', 'Homemade leverage: replication'), slide: 'H1 · F.41', tex: '\\alpha\\,(X - r_d D) = \\underbrace{\\alpha X}_{\\alpha \\text{ von U}} - \\underbrace{\\alpha\\, r_d D}_{\\text{Kredit } \\alpha D}', note: L('Anteil $\\alpha$ an L = Anteil $\\alpha$ an U plus privater Kredit $\\alpha D$. Umgekehrt: $\\alpha$ an U = $\\alpha$ an L-Aktien plus $\\alpha$ an L-Anleihen.', 'A stake $\\alpha$ in L = a stake $\\alpha$ in U plus a private loan $\\alpha D$. Conversely: $\\alpha$ of U = $\\alpha$ of L’s shares plus $\\alpha$ of L’s bonds.') },
      { id: 'wacc', title: 'WACC', slide: 'H1 · F.38, 44', tex: 'WACC = \\frac{E}{V}\\,r_e + \\frac{D}{V}\\,r_d = r_a', note: L('Unter M&M ist die WACC unabhängig vom Leverage und gleich den Kapitalkosten bei reiner Eigenfinanzierung.', 'Under M&M the WACC is independent of leverage and equals the all-equity cost of capital.') },
      { id: 'weights', after: 'k3s4', title: L('Kapitalstruktur-Gewichte', 'Capital structure weights'), slide: 'H1 · F.61', tex: 'V = E + D, \\qquad \\frac{E}{V} + \\frac{D}{V} = 1, \\qquad \\frac{D}{E} = \\frac{D/V}{1 - D/V}', note: L('Möglichst Marktwerte; für D oft Buchwert als Proxy.', 'Preferably market values; book value often used as a proxy for D.') },
      { id: 'mm2', title: L('M&M Proposition II', 'M&M Proposition II'), slide: 'H1 · F.45', tex: 'r_e = r_a + \\frac{D}{E}\\,(r_a - r_d)', note: L('Mehr Schulden machen das Eigenkapital riskanter. Linear in D/E, solange $r_d$ konstant ist.', 'More debt makes equity riskier. Linear in D/E as long as $r_d$ is constant.') },
      { id: 'epspe', title: L('Leverage, EPS und P/E', 'Leverage, EPS and P/E'), slide: 'H1 · F.41, 49–50', note: L('Leverage kann den Gewinn pro Aktie erhöhen, aber das EPS wird riskanter, $r_e$ steigt und das P/E sinkt. Der Aktienkurs bleibt gleich.', 'Leverage can raise EPS, but EPS becomes riskier, $r_e$ rises and the P/E falls. The share price stays the same.') },
      { id: 'betaa', title: L('Asset-Beta', 'Asset beta'), slide: 'H1 · F.52–53', tex: '\\beta_a = \\frac{E}{V}\\,\\beta_e + \\frac{D}{V}\\,\\beta_d, \\qquad r_a = r_f + \\beta_a (r_m - r_f)', note: L('«Unlevering»: Das Beta der Aktiven ist der gewichtete Durchschnitt der Betas von Eigen- und Fremdkapital.', '"Unlevering": the asset beta is the weighted average of the equity and debt betas.') },
      { id: 'relever', after: 'k3s4', title: L('Beta des Eigenkapitals (Relevering)', 'Equity beta (relevering)'), tex: '\\beta_e = \\beta_a + \\frac{D}{E}(\\beta_a - \\beta_d) \;\\overset{\\beta_d = 0}{=}\; \\beta_a\\left(1 + \\frac{D}{E}\\right)', note: L('M&M II in Beta-Form (ohne Steuern).', 'M&M II in beta form (no taxes).') },
      { id: 'twom', title: L('Zwei Methoden für $r_a$', 'Two methods for $r_a$'), slide: 'H1 · F.54–56', note: L('**Methode 1:** $\\beta_e$, $\\beta_d$ schätzen → $\\beta_a$ → CAPM. **Methode 2:** $r_e$ und $r_d$ schätzen → WACC $= r_a$. Beide liefern dasselbe Ergebnis.', '**Method 1:** estimate $\\beta_e$, $\\beta_d$ → $\\beta_a$ → CAPM. **Method 2:** estimate $r_e$ and $r_d$ → WACC $= r_a$. Both give the same result.') },
      { id: 'betad', title: L('Kosten und Beta des Fremdkapitals', 'Cost and beta of debt'), slide: 'H1 · F.63–64', tex: '\\beta_d = \\frac{y - r_f}{r_m - r_f}', note: L('$r_d$ = heutige Rendite (Yield) der Anleihen, nicht der historische Coupon. Achtung: Der Spread enthält auch eine Ausfallprämie → $\\beta_d$ eher überschätzt.', '$r_d$ = current yield on the bonds, not the historical coupon. Caution: the spread also contains a default premium → $\\beta_d$ tends to be overestimated.') },
      { id: 'rdcapm', after: 'k3s4', title: L('Kosten des Fremdkapitals (CAPM)', 'Cost of debt (CAPM)'), slide: 'H1 · F.63–64', tex: 'r_d = r_f + \\beta_d\\,(r_m - r_f), \\qquad \\beta_d = 0 \\Rightarrow r_d = r_f' },
      { id: 'comp', title: L('Projekt-Kapitalkosten über Vergleichsfirmen', 'Project cost of capital from comparables'), slide: 'H1 · F.65', note: L('Ein Projekt wird mit dem $r_a$ von Firmen bewertet, die **dasselbe tun** wie das Projekt (Branchen-Asset-Beta), nicht mit dem $r_a$ der eigenen Firma.', 'A project is valued at the $r_a$ of firms that **do the same thing** as the project (industry asset beta), not at the firm’s own $r_a$.') },
    ],

    cards: [
      { id: 'k3c1', after: 'k3s1', q: L('Leverage erhöht den Gewinn pro Aktie von 1.00 auf 1.15. Steigt der Aktienkurs (perfekte Märkte)?', 'Leverage raises EPS from 1.00 to 1.15. Does the share price rise (perfect markets)?'), options: [{ text: L('Nein – höheres $r_e$ senkt das P/E im Gleichschritt', 'No – a higher $r_e$ lowers the P/E in step'), ok: true }, { text: L('Ja, um 15 % – das P/E bleibt unverändert', 'Yes, by 15% – the P/E stays unchanged'), ok: false }, { text: L('Ja, aber weniger als 15 %, weil $r_e$ leicht steigt', 'Yes, but by less than 15%, since $r_e$ rises a bit'), ok: false }] },
      { id: 'k3c2', after: 'k3s3', q: L('$r_a = 10\\%$, $r_d = 5\\%$, D/E = 1. $r_e$? (in %)', '$r_a = 10\\%$, $r_d = 5\\%$, D/E = 1. $r_e$? (in %)'), a: 15, unit: '%', explain: '$10 + 1 \\times (10 - 5) = 15\\%$' },
      { id: 'k3c3', after: 'k3s3', q: L('Unter M&M (ohne Steuern): Was passiert mit der WACC, wenn die Firma mehr «billiges» Fremdkapital aufnimmt?', 'Under M&M (no taxes): what happens to the WACC when the firm takes on more "cheap" debt?'), options: [{ text: L('Bleibt gleich – $r_e$ steigt exakt kompensierend', 'Stays the same – $r_e$ rises to exactly compensate'), ok: true }, { text: L('Sinkt – der Anteil des billigen Fremdkapitals steigt', 'Falls – the share of cheap debt rises'), ok: false }, { text: L('Steigt – das höhere Konkursrisiko verteuert alles', 'Rises – the higher default risk makes everything dearer'), ok: false }], explain: L('Der höhere Anteil billigen Fremdkapitals wird exakt durch das steigende $r_e$ kompensiert (H1, F.47).', 'The larger share of cheap debt is exactly offset by the rising $r_e$ (H1, slide 47).') },
      { id: 'k3c4', after: 'k3s4', q: L('E/V = 0.6, $\\beta_e = 1.5$, $\\beta_d = 0$. Asset-Beta?', 'E/V = 0.6, $\\beta_e = 1.5$, $\\beta_d = 0$. Asset beta?'), a: 0.9, explain: '$0.6 \\times 1.5 = 0.9$' },
      { id: 'k3c5', after: 'k3s4', q: L('Yield einer AA-Anleihe 6.3 %, Staatsanleihe 5.5 %, Marktrisikoprämie 3.5 %. Schulden-Beta?', 'AA bond yield 6.3%, government bond 5.5%, market risk premium 3.5%. Debt beta?'), a: 0.8 / 3.5, explain: '$0.8/3.5 = 0.23$' },
      { id: 'k3c6', after: 'k3s4', q: L('Die Firma hat vor Jahren Anleihen mit 10 % Coupon ausgegeben; heute rentieren sie 5.5 %. Welches $r_d$ gehört in die WACC?', 'Years ago the firm issued bonds with a 10% coupon; today they yield 5.5%. Which $r_d$ goes into the WACC?'), options: [{ text: L('5.5 % – die heutige Rendite', '5.5% – today’s yield'), ok: true }, { text: L('10 % – der vertragliche Coupon', '10% – the contractual coupon'), ok: false }, { text: L('Den Durchschnitt aus Coupon und Rendite', 'The average of coupon and yield'), ok: false }], explain: L('Kapitalkosten sind heutige Opportunitätskosten (H1, F.63).', 'The cost of capital is today’s opportunity cost (H1, slide 63).') },
      { id: 'k3c7', after: 'k3s5', q: L('Microsoft ($r_a = 6\\%$) steigt ins Frühstücksflocken-Geschäft ein. Welcher Diskontsatz?', 'Microsoft ($r_a = 6\\%$) enters the breakfast cereal business. Which discount rate?'), options: [{ text: L('Das $r_a$ der Cerealien-Branche', 'The $r_a$ of the cereal industry'), ok: true }, { text: L('6 % – das $r_a$ von Microsoft selbst', "6% – Microsoft's own $r_a$"), ok: false }, { text: L('Die WACC von Microsoft nach Steuern', "Microsoft's after-tax WACC"), ok: false }, { text: L('Den Zins, zu dem Microsoft leihen kann', 'The rate at which Microsoft can borrow'), ok: false }] },
      { id: 'k3c8', after: 'k3s6', q: L('All-equity-Firma: β = 0.8. Sie ersetzt die Hälfte des Eigenkapitals durch risikoloses Fremdkapital. Neues Eigenkapital-Beta?', 'All-equity firm: β = 0.8. It replaces half its equity with risk-free debt. New equity beta?'), a: 1.6, explain: '$\\beta_e = \\beta_a \\cdot V/E = 0.8 \\times 2 = 1.6$' },
    ],

    scenes: [
      {
        id: 'k3s1', title: L('Die EPS-Maschine', 'The EPS machine'), kind: 'story', minutes: 12,
        blurb: L('Leverage, EPS und P/E – schafft Verschuldung Wert?', 'Leverage, EPS and P/E – does debt create value?'),
        params: (R) => ({ C: R.pick([5, 6, 8]), N: R.pick([5, 10]), k: R.pick([0.2, 0.25]), rd: R.pick([0.04, 0.05]) }),
        steps: [
          { t: 'narr', text: L('Montag. Dieter hat ein Flipchart in dein Büro gerollt. Darauf steht in roter Schrift: «EPS ↑↑↑».', 'Monday. Dieter has wheeled a flip chart into your office. It says in red letters: "EPS ↑↑↑".') },
          { t: 'say', who: 'dieter', text: (p) => L(`Pass auf: Wir verdienen ${p.C} Mio. pro Jahr, für immer. ${p.N} Mio. Aktien. Die Aktionäre wollen 10 %. Jetzt leihen wir Geld zu ${G.f(p.rd * 100, 0)} % und kaufen ${G.f(p.k * 100, 0)} % der Aktien zurück. Weniger Aktien, mehr Gewinn pro Aktie, höherer Kurs!`, `Listen: we earn CHF ${p.C}m per year, forever. ${p.N}m shares. Shareholders require 10%. Now we borrow at ${G.f(p.rd * 100, 0)}% and buy back ${G.f(p.k * 100, 0)}% of the shares. Fewer shares, higher EPS, higher price!`) },
          {
            t: 'num', q: L('Wie hoch ist der **Gewinn pro Aktie (EPS)** heute, ohne Schulden? (CHF)', 'What is **earnings per share (EPS)** today, without debt? (CHF)'),
            a: (p) => eps(p).eps0, xp: 6, explain: (p) => `$${p.C}/${p.N} = ${G.n(eps(p).eps0)}$`,
          },
          {
            t: 'num', q: L('Und der **Aktienkurs** heute? (Ewige Rente, $r_e = r_a = 10\\%$)', 'And the **share price** today? (Perpetuity, $r_e = r_a = 10\\%$)'),
            a: (p) => eps(p).P0, xp: 6, explain: (p) => L(`$${G.n(eps(p).eps0)}/0.10 = ${G.n(eps(p).P0)}$. P/E = 10.`, `$${G.n(eps(p).eps0)}/0.10 = ${G.n(eps(p).P0)}$. P/E = 10.`),
          },
          {
            t: 'num', q: (p) => L(`Die Firma leiht ${G.f(eps(p).D, 1)} Mio. zu ${G.f(p.rd * 100, 0)} % und kauft damit ${G.f(eps(p).B, 2)} Mio. Aktien zum Kurs von ${G.f(eps(p).P0, 2)} zurück. Neuer **EPS**? (CHF)`, `The firm borrows CHF ${G.f(eps(p).D, 1)}m at ${G.f(p.rd * 100, 0)}% and buys back ${G.f(eps(p).B, 2)}m shares at ${G.f(eps(p).P0, 2)}. New **EPS**? (CHF)`),
            a: (p) => eps(p).eps1, xp: 10,
            hints: [L('Neuer Gewinn = operativer Gewinn − Zinsen. Durch die verbleibende Anzahl Aktien teilen.', 'New earnings = operating income − interest. Divide by the remaining number of shares.')],
            mistakes: [{ a: (p) => p.C / (p.N - eps(p).B), fb: L('Die Zinsen fehlen – sie gehen vom Gewinn ab.', 'Interest is missing – it reduces earnings.') }],
            explain: (p) => `$(${p.C} - ${p.rd} \\times ${G.n(eps(p).D, 1)}) / (${p.N} - ${G.n(eps(p).B, 2)}) = ${G.n(eps(p).eps1)}$`,
          },
          { t: 'say', who: 'dieter', text: L('SIEHST DU?! Der Gewinn pro Aktie steigt! Ich lasse schon mal den Champagner kommen.', 'YOU SEE?! EPS goes up! I am ordering the champagne.') },
          {
            t: 'choice', q: L('Steigt dadurch der Wert für die Aktionäre (perfekte Kapitalmärkte)?', 'Does this increase shareholder value (perfect capital markets)?'),
            options: [
              { text: L('Ja – höherer EPS bei gleichem P/E heisst höherer Kurs.', 'Yes – higher EPS at the same P/E means a higher price.'), ok: false, who: 'modi', fb: L('Das P/E bleibt eben **nicht** gleich. Die Aktionäre tragen jetzt mehr Risiko und verlangen eine höhere Rendite. Dieser Champagner ist verfrüht.', "The P/E does **not** stay the same. Shareholders now bear more risk and require a higher return. That champagne is premature.") },
              { text: L('Nein – der höhere EPS ist riskanter, das P/E sinkt im Gleichschritt.', 'No – the higher EPS is riskier, and the P/E falls in step.'), ok: true },
              { text: L('Ja – weil Fremdkapital billiger ist als Eigenkapital.', 'Yes – because debt is cheaper than equity.'), ok: false, who: 'miller', fb: L('Billiger pro Franken, ja. Aber jeder Franken Schulden macht das restliche Eigenkapital riskanter und teurer. Unter M&M heben sich die beiden Effekte exakt auf.', 'Cheaper per franc, yes. But every franc of debt makes the remaining equity riskier and dearer. Under M&M the two effects cancel exactly.') },
            ],
          },
          {
            t: 'concept', title: L('Modigliani-Miller, Proposition I', 'Modigliani-Miller, Proposition I'), slide: L('H1 · Folien 39–44', 'H1 · slides 39–44'), unlock: ['mm1', 'epspe'],
            body: L('Wenn sich der Leverage ändert, ändern sich Eigenkapitalrisiko, Fremdkapitalrisiko, Zinslast und Ausfallwahrscheinlichkeit. **M&M I:** Der Nettoeffekt auf das Aktionärsvermögen ist null, wenn es keine Kapitalmarktfriktionen gibt.', 'When leverage changes, equity risk, debt risk, interest charges and default probability change. **M&M I:** the net effect on shareholder wealth is zero if there are no capital market imperfections.'),
            tex: 'V_L = V_U',
            after: L('Der Wert wird auf der **linken** Seite der Bilanz geschaffen (Aktiven). Wie man die rechte Seite aufteilt, ist egal – solange die Investitionspolitik fix ist.', 'Value is created on the **left-hand** side of the balance sheet (assets). How you slice the right-hand side does not matter – as long as investment policy is fixed.'),
          },
          {
            t: 'num', q: L('Mit M&M II (kommt gleich ausführlich): $r_e = r_a + \\frac{D}{E}(r_a - r_d)$. Wie hoch ist $r_e$ **nach** dem Rückkauf? (in %)', 'With M&M II (coming up in detail): $r_e = r_a + \\frac{D}{E}(r_a - r_d)$. What is $r_e$ **after** the buyback? (in %)'), unit: '%',
            a: (p) => eps(p).re * 100, xp: 10,
            hints: [(p) => L(`D = ${G.n(eps(p).D, 1)}, E = V − D = ${G.n(eps(p).V, 0)} − ${G.n(eps(p).D, 1)} = ${G.n(eps(p).E, 1)}.`, `D = ${G.n(eps(p).D, 1)}, E = V − D = ${G.n(eps(p).V, 0)} − ${G.n(eps(p).D, 1)} = ${G.n(eps(p).E, 1)}.`)],
            explain: (p) => `$10\\% + \\frac{${G.n(eps(p).D, 1)}}{${G.n(eps(p).E, 1)}}(10\\% - ${G.n(p.rd * 100, 0)}\\%) = ${G.n(eps(p).re * 100)}\\%$`,
          },
          {
            t: 'num', q: L('Neuer **Aktienkurs** = neuer EPS / neues $r_e$? (CHF)', 'New **share price** = new EPS / new $r_e$? (CHF)'),
            a: (p) => eps(p).eps1 / eps(p).re, xp: 8,
            explain: (p) => L(`$${G.n(eps(p).eps1)} / ${G.n(eps(p).re, 4)} = ${G.n(eps(p).eps1 / eps(p).re)}$ – genau der alte Kurs!`, `$${G.n(eps(p).eps1)} / ${G.n(eps(p).re, 4)} = ${G.n(eps(p).eps1 / eps(p).re)}$ – exactly the old price!`),
          },
          {
            t: 'num', q: L('Und das neue **P/E**? (2 Dezimalstellen)', 'And the new **P/E**? (2 decimals)'),
            a: (p) => eps(p).pe1, xp: 6,
            explain: (p) => L(`$${G.n(eps(p).P0)} / ${G.n(eps(p).eps1)} = ${G.n(eps(p).pe1)}$ (vorher 10). Der höhere EPS wird durch das tiefere P/E exakt ausgeglichen.`, `$${G.n(eps(p).P0)} / ${G.n(eps(p).eps1)} = ${G.n(eps(p).pe1)}$ (before: 10). The higher EPS is exactly offset by the lower P/E.`),
          },
          { t: 'say', who: 'dieter', text: L('Ich … bestelle den Champagner wieder ab.', 'I … will cancel the champagne.') },
          { t: 'effect', icon: '🍾', text: L('Wertvernichtung durch Champagner verhindert.', 'Value destruction by champagne prevented.'), effect: { trust: 3, xp: 5 } },
        ],
      },

      {
        id: 'k3s2', title: L('Arbitrage Hunter', 'Arbitrage Hunter'), kind: 'story', minutes: 14,
        blurb: L('Homemade Leverage – warum M&M gelten muss', 'Homemade leverage – why M&M must hold'),
        params: (R) => ({ VU: R.pick([500, 600]), D: R.pick([200, 300, 400]), boom: R.pick([150, 180]), slump: R.pick([50, 60]), inv: R.pick([20, 30, 60]), prem: R.pick([10, 20, 30]) }),
        steps: [
          { t: 'say', who: 'lio', text: L('Yo {name}! Ich hab da zwei Firmen gefunden, **U** und **L**. Identisch, nur dass L Schulden hat. Ich glaube, ich kann damit reich werden. Hilfst du mir?', 'Yo {name}! I found two firms, **U** and **L**. Identical, except that L has debt. I think I can get rich with this. Will you help me?') },
          { t: 'narr', text: (p) => L(`Beide verdienen ${p.boom} im Boom und ${p.slump} in der Rezession (je 50 %), jedes Jahr. **U** ist rein eigenfinanziert und ${p.VU} wert. **L** hat ${p.D} risikolose Schulden zu 10 % (Zinsen: ${G.f(0.1 * p.D, 0)}). Keine Steuern; Investoren können zu 10 % leihen und anlegen.`, `Both earn ${p.boom} in a boom and ${p.slump} in a slump (50% each), every year. **U** is all-equity and worth ${p.VU}. **L** has ${p.D} of risk-free debt at 10% (interest: ${G.f(0.1 * p.D, 0)}). No taxes; investors can borrow and lend at 10%.`) },
          {
            t: 'num', q: L('Was ist das Eigenkapital von L nach M&M wert?', 'What is L’s equity worth according to M&M?'), slide: 'PS2 · Q5a',
            a: (p) => arb(p).EL, xp: 8, explain: (p) => `$V_L = V_U = ${p.VU}$ → $E_L = ${p.VU} - ${p.D} = ${arb(p).EL}$`,
          },
          {
            t: 'concept', title: 'Homemade leverage', slide: L('H1 · Folien 41–43', 'H1 · slides 41–43'), unlock: 'home',
            body: L('Ein Investor kann den Leverage von L **selbst nachbauen**: Er kauft Aktien von U und leiht privat Geld. Umgekehrt kann er Leverage **rückgängig machen**, indem er Aktien **und** Anleihen von L kauft.\n\nDeshalb zahlt niemand einen Aufpreis für die Aktien von L (wäre ja selbst gratis machbar) – und niemand verkauft sie mit Abschlag. Sonst gibt es **Arbitrage**.\n\nAnnahmen: Investoren leihen zu denselben Konditionen wie die Firma, keine Konkurskosten.', 'An investor can **replicate** L’s leverage: buy U shares and borrow privately. Conversely, they can **undo** leverage by buying L’s shares **and** L’s bonds.\n\nSo nobody pays a premium for L’s shares (they could do it themselves for free) – and nobody sells them at a discount. Otherwise there is **arbitrage**.\n\nAssumptions: investors borrow on the same terms as the firm, no bankruptcy costs.'),
          },
          {
            t: 'table', xp: 20, slide: 'PS2 · Q5c',
            q: (p) => L(`Lio will ${p.inv} in **L-Aktien** investieren (Anteil ${G.f((p.inv / arb(p).EL) * 100, 1)} % von L). Alternative: Er kauft **denselben Anteil von U** und leiht privat **denselben Anteil von L's Schulden**. Fülle die Auszahlungen aus.`, `Lio wants to invest ${p.inv} in **L shares** (a ${G.f((p.inv / arb(p).EL) * 100, 1)}% stake in L). Alternative: buy **the same stake in U** and borrow privately **the same share of L’s debt**. Fill in the payoffs.`),
            cols: ['', L('Kosten heute', 'Cost today'), 'Boom', L('Rezession', 'Slump')],
            rows: (p) => {
              const s = p.inv / arb(p).EL, i = arb(p).int;
              return [
                { label: L('L-Aktien', 'L shares'), cells: [p.inv, { a: s * (p.boom - i) }, { a: s * (p.slump - i) }] },
                { label: L('U-Aktien', 'U shares'), cells: [{ a: s * p.VU }, { a: s * p.boom }, { a: s * p.slump }] },
                { label: L('Privater Kredit', 'Private loan'), cells: [{ a: -s * p.D }, { a: -s * i }, { a: -s * i }] },
                { label: L('U-Aktien + Kredit', 'U shares + loan'), cells: [{ a: s * (p.VU - p.D) }, { a: s * (p.boom - i) }, { a: s * (p.slump - i) }] },
              ];
            },
            hints: [L('Auszahlung L-Aktien = Anteil × (Gewinn − Zinsen von L). Kredit: Kosten heute negativ (du erhältst Geld), später zahlst du Anteil × Zinsen.', 'Payoff of L shares = stake × (earnings − L’s interest). Loan: negative cost today (you receive money), later you pay stake × interest.')],
            explain: L('Identische Auszahlungen in jedem Zustand → identischer Preis. Homemade leverage repliziert L perfekt.', 'Identical payoffs in every state → identical price. Homemade leverage replicates L perfectly.'),
          },
          { t: 'say', who: 'lio', text: (p) => L(`Moment! An der Börse wird das Eigenkapital von L gerade mit **${arb(p).EL + p.prem}** bewertet, nicht mit ${arb(p).EL}. Leverage ist halt sexy. Was mache ich?`, `Wait! On the exchange L’s equity is currently valued at **${arb(p).EL + p.prem}**, not ${arb(p).EL}. Leverage is just sexy. What do I do?`) },
          {
            t: 'choice', q: L('Wie nutzt Lio die Fehlbewertung aus?', 'How does Lio exploit the mispricing?'),
            options: [
              { text: L('L verkaufen, gleichen Anteil an U kaufen und privat leihen.', 'Sell L, buy the same stake in U and borrow privately.'), ok: true },
              { text: L('L kaufen und dafür U verkaufen – L bietet mehr Rendite pro Aktie.', 'Buy L and sell U for it – L offers more return per share.'), ok: false, fb: L('Dann zahlst du einen Aufpreis für etwas, das du gratis selbst herstellen kannst.', 'Then you pay a premium for something you can make yourself for free.') },
              { text: L('U verkaufen, L kaufen und L privat entschulden (Geld verleihen).', 'Sell U, buy L and undo its leverage privately (lend money).'), ok: false, fb: L('Das wäre die Richtung, wenn U zu teuer wäre. Hier ist L überbewertet – also L verkaufen und die Leverage selbst herstellen.', 'That is the direction if U were overpriced. Here L is overvalued – so sell L and create the leverage yourself.') },
            ],
            explain: L('Teures verkaufen, Billiges (die Replikation) kaufen. Die Auszahlungen heben sich in jedem Zustand auf – übrig bleibt ein **risikoloser Gewinn heute**.', 'Sell the expensive, buy the cheap (the replication). Payoffs cancel in every state – what remains is a **risk-free profit today**.'),
          },
          {
            t: 'num', q: (p) => L(`Lio verkauft 10 % des Eigenkapitals von L zum Marktpreis und baut die Position mit U-Aktien + Kredit nach. Wie gross ist sein **Arbitragegewinn heute**?`, `Lio sells 10% of L’s equity at the market price and replicates the position with U shares + a loan. What is his **arbitrage profit today**?`),
            a: (p) => 0.1 * p.prem, xp: 10,
            hints: [(p) => L(`Er erhält 10 % × ${arb(p).EL + p.prem}. Die Replikation kostet 10 % × (${p.VU} − ${p.D}).`, `He receives 10% × ${arb(p).EL + p.prem}. The replication costs 10% × (${p.VU} − ${p.D}).`)],
            explain: (p) => L(`$0.1 \\times ${arb(p).EL + p.prem} - 0.1 \\times ${arb(p).EL} = ${G.n(0.1 * p.prem)}$ – ohne jedes Risiko. Viele Lios treiben den Preis von L zurück auf ${arb(p).EL}.`, `$0.1 \\times ${arb(p).EL + p.prem} - 0.1 \\times ${arb(p).EL} = ${G.n(0.1 * p.prem)}$ – without any risk. Many Lios push L’s price back to ${arb(p).EL}.`),
          },
          {
            t: 'num', q: L('Kontrolle mit M&M II: Erwartete Rendite auf das Eigenkapital von L (fair bewertet)? (in %)', 'Check with M&M II: expected return on L’s equity (fairly priced)? (in %)'), unit: '%', slide: 'PS2 · Q5d',
            a: (p) => arb(p).re * 100, xp: 10,
            hints: [L('Erwartete Auszahlung an L-Aktionäre / Wert des Eigenkapitals. Vergleiche mit $r_a + \\frac{D}{E}(r_a - r_d)$.', 'Expected payoff to L shareholders / value of equity. Compare with $r_a + \\frac{D}{E}(r_a - r_d)$.')],
            explain: (p) => L(`$r_a = ${G.n(0.5 * (p.boom + p.slump))}/${p.VU} = ${G.n(arb(p).ra * 100)}\\%$. $r_e = (${G.n(0.5 * (p.boom + p.slump))} - ${arb(p).int})/${arb(p).EL} = ${G.n(arb(p).re * 100)}\\%$ $= ${G.n(arb(p).ra * 100)}\\% + \\frac{${p.D}}{${arb(p).EL}}(${G.n(arb(p).ra * 100)}\\% - 10\\%)$ ✓`, `$r_a = ${G.n(0.5 * (p.boom + p.slump))}/${p.VU} = ${G.n(arb(p).ra * 100)}\\%$. $r_e = (${G.n(0.5 * (p.boom + p.slump))} - ${arb(p).int})/${arb(p).EL} = ${G.n(arb(p).re * 100)}\\%$ $= ${G.n(arb(p).ra * 100)}\\% + \\frac{${p.D}}{${arb(p).EL}}(${G.n(arb(p).ra * 100)}\\% - 10\\%)$ ✓`),
          },
          { t: 'say', who: 'miller', text: L('Das ist der Kern unseres Beweises: Wenn $V_L \\neq V_U$, gibt es Geld auf dem Trottoir. Und Geld bleibt nie lange auf dem Trottoir liegen.', 'That is the core of our proof: if $V_L \\neq V_U$, there is money lying on the sidewalk. And money never stays on the sidewalk for long.') },
          { t: 'effect', icon: '🎯', text: L('Lio hat seinen ersten Arbitragegewinn gemacht und kauft sich davon ein neues Skateboard.', 'Lio made his first arbitrage profit and buys a new skateboard with it.'), effect: { xp: 10 } },
        ],
      },

      {
        id: 'k3s3', title: L('M&M II und die WACC', 'M&M II and the WACC'), kind: 'story', minutes: 10,
        blurb: L('Rendite auf Eigenkapital, WACC = r_a, die «billiges Fremdkapital»-Falle', 'Return on equity, WACC = r_a, the "cheap debt" trap'),
        params: (R) => ({ ra: R.pick([0.08, 0.1, 0.12]), rd: R.pick([0.04, 0.05, 0.06]), dv: R.pick([0.3, 0.4, 0.5, 0.6]) }),
        steps: [
          { t: 'say', who: 'dieter', text: L('Okay, EPS war nix. Aber das hier ist todsicher: Fremdkapital kostet 5 %, Eigenkapital 10 %. Wenn wir die Hälfte mit Schulden finanzieren, sinken unsere Kapitalkosten auf 7.5 %!', 'Okay, EPS was a bust. But this is foolproof: debt costs 5%, equity 10%. If we finance half with debt, our cost of capital falls to 7.5%!') },
          {
            t: 'concept', title: L('WACC und M&M Proposition II', 'WACC and M&M Proposition II'), slide: L('H1 · Folien 38, 44–47', 'H1 · slides 38, 44–47'), unlock: ['wacc', 'mm2'],
            body: L('Die Kapitalkosten der Firma sind die gewichteten Kosten ihrer Wertpapiere – die **WACC**. Weil unter M&M der Firmenwert und die Cash Flows fix sind, ist auch die WACC fix:', 'The firm’s cost of capital is the weighted cost of its securities – the **WACC**. Because under M&M firm value and cash flows are fixed, the WACC is fixed too:'),
            tex: 'WACC = \\frac{E}{V} r_e + \\frac{D}{V} r_d = r_a \\quad\\Longrightarrow\\quad r_e = r_a + \\frac{D}{E}(r_a - r_d)',
            after: L('Mehr Schulden → das Eigenkapital wird riskanter → $r_e$ steigt. Der höhere Anteil «billigen» Fremdkapitals und das teurere Eigenkapital **heben sich exakt auf**.', 'More debt → equity becomes riskier → $r_e$ rises. The larger share of "cheap" debt and the more expensive equity **exactly offset each other**.'),
          },
          {
            t: 'worked', title: L('Dieters Beispiel richtig gerechnet', "Dieter's example done right"), slide: L('H1 · Folien 38, 40', 'H1 · slides 38, 40'),
            steps: [
              L('Reine Eigenfinanzierung: $r_a = 10\\%$. Neu 50 % Fremdkapital zu $r_d = 5\\%$, also $D/E = 1$.', 'All equity: $r_a = 10\\%$. Now 50% debt at $r_d = 5\\%$, so $D/E = 1$.'),
              '$r_e = 10\\% + 1 \\times (10\\% - 5\\%) = 15\\%$',
              '$WACC = 0.5 \\times 15\\% + 0.5 \\times 5\\% = 10\\%$',
              L('Nicht 7.5 %: Dieter hat übersehen, dass $r_e$ steigt.', 'Not 7.5%: Dieter overlooked that $r_e$ rises.'),
            ],
          },
          {
            t: 'num', q: (p) => L(`Haju: $r_a = ${G.n(p.ra * 100, 0)}\\%$. Neu ${G.f(p.dv * 100, 0)} % Fremdkapital zu $r_d = ${G.n(p.rd * 100, 0)}\\%$. Wie hoch ist $r_e$? (in %)`, `Haju: $r_a = ${G.n(p.ra * 100, 0)}\\%$. Now ${G.f(p.dv * 100, 0)}% debt at $r_d = ${G.n(p.rd * 100, 0)}\\%$. What is $r_e$? (in %)`), unit: '%',
            a: (p) => (p.ra + (p.dv / (1 - p.dv)) * (p.ra - p.rd)) * 100, xp: 10,
            hints: [(p) => `$D/E = ${p.dv}/${G.n(1 - p.dv, 1)} = ${G.n(p.dv / (1 - p.dv), 3)}$`],
            mistakes: [{ a: (p) => (p.ra + p.dv * (p.ra - p.rd)) * 100, fb: L('Du hast D/V statt D/E verwendet.', 'You used D/V instead of D/E.') }],
            explain: (p) => `$${G.n(p.ra * 100, 0)}\\% + ${G.n(p.dv / (1 - p.dv), 3)} \\times (${G.n(p.ra * 100, 0)}\\% - ${G.n(p.rd * 100, 0)}\\%) = ${G.n((p.ra + (p.dv / (1 - p.dv)) * (p.ra - p.rd)) * 100)}\\%$`,
          },
          {
            t: 'num', q: L('Und die WACC? (in %)', 'And the WACC? (in %)'), unit: '%',
            a: (p) => p.ra * 100, xp: 6,
            mistakes: [{ a: (p) => ((1 - p.dv) * p.ra + p.dv * p.rd) * 100, fb: L('Das ist Dieters Rechnung mit dem alten $r_e$. Verwende das neue, höhere $r_e$!', "That is Dieter's calculation with the old $r_e$. Use the new, higher $r_e$!") }],
            explain: (p) => L(`Genau $r_a = ${G.n(p.ra * 100, 0)}\\%$ – die WACC ändert sich nicht.`, `Exactly $r_a = ${G.n(p.ra * 100, 0)}\\%$ – the WACC does not change.`),
          },
          { t: 'widget', id: 'leverageSlider', ra: 0.1, rd: 0.05, text: L('Verschiebe D/E. Beobachte $r_e$ und die WACC.', 'Move D/E. Watch $r_e$ and the WACC.') },
          {
            t: 'choice', q: L('Welches der folgenden Argumente ist **kein** Grund, warum Leverage in der Realität doch eine Rolle spielen kann?', 'Which of the following is **not** a reason why leverage may matter in reality after all?'), slide: 'H1 · F.47',
            options: [
              { text: L('Leverage erhöht den erwarteten Gewinn pro Aktie.', 'Leverage raises expected earnings per share.'), ok: true, fb: L('Richtig – das ist ein reiner Rechentrick ohne Wertschaffung.', 'Correct – that is a pure arithmetic effect without value creation.') },
              { text: L('Zinsen sind steuerlich abzugsfähig.', 'Interest is tax-deductible.'), ok: false, fb: L('Doch, Steuern sind ein echter Grund (Kapitel 5).', 'Taxes are a real reason (chapter 5).') },
              { text: L('Konkurs- und Financial-Distress-Kosten.', 'Bankruptcy and financial distress costs.'), ok: false, fb: L('Doch, ein echter Grund (Kapitel 6).', 'A real reason (chapter 6).') },
              { text: L('Signalwirkung, Kontrolle, Managementanreize.', 'Signalling, control, managerial incentives.'), ok: false, fb: L('Auch das sind echte Gründe (H1, F.47).', 'These are real reasons too (H1, slide 47).') },
            ],
          },
          { t: 'effect', icon: '⚖️', text: L('Dieter hängt den Leverage-Slider als Bildschirmschoner auf.', 'Dieter sets the leverage slider as his screensaver.'), effect: { trust: 3, xp: 5 } },
        ],
      },

      {
        id: 'k3s4', title: L('Asset-Beta und General Mills', 'Asset beta and General Mills'), kind: 'story', minutes: 14,
        blurb: L('Unlevering, zwei Methoden, Schulden-Beta', 'Unlevering, two methods, debt beta'),
        params: (R) => ({ E: R.pick([8000, 10913, 12000]), D: R.pick([2302, 3000, 4000]), be: R.pick([0.52, 0.7, 0.9]), rf: R.pick([0.04, 0.055]), mrp: R.pick([0.05, 0.06, 0.077]), sp: R.pick([0.006, 0.008, 0.012]), m2: R.pick([0.035, 0.04, 0.05]) }),
        steps: [
          { t: 'say', who: 'bilanz', text: L('{name}, der Verwaltungsrat möchte die Kapitalkosten unseres Konkurrenten **General Mills** verstehen. Man munkelt, Sie kennen zwei Methoden.', '{name}, the board would like to understand the cost of capital of our competitor **General Mills**. Rumour has it you know two methods.') },
          {
            t: 'concept', title: L('M&M und CAPM: das Asset-Beta', 'M&M and CAPM: the asset beta'), slide: L('H1 · Folien 51–54', 'H1 · slides 51–54'), unlock: ['betaa', 'twom'],
            body: L('Die Aktiven sind ein Portfolio aus allen Wertpapieren der Firma. Also ist das Beta der Aktiven (= Beta der unverschuldeten Firma) der gewichtete Durchschnitt:', 'The assets are a portfolio of all the firm’s securities. So the asset beta (= beta of the unlevered firm) is the weighted average:'),
            tex: '\\beta_a = \\frac{E}{V}\\,\\beta_e + \\frac{D}{V}\\,\\beta_d',
            after: L('**Methode 1:** $\\beta_e$, $\\beta_d$ schätzen → $\\beta_a$ → $r_a = r_f + \\beta_a (r_m - r_f)$.\n**Methode 2:** $r_e$ und $r_d$ (je mit CAPM) → WACC. Unter M&M gilt WACC $= r_a$ – beide Methoden liefern dasselbe.\n\nE und D sollten Marktwerte sein; für D nimmt man oft den Buchwert als Proxy.', '**Method 1:** estimate $\\beta_e$, $\\beta_d$ → $\\beta_a$ → $r_a = r_f + \\beta_a (r_m - r_f)$.\n**Method 2:** $r_e$ and $r_d$ (each via CAPM) → WACC. Under M&M, WACC $= r_a$ – both methods give the same answer.\n\nE and D should be market values; book value is often used as a proxy for D.'),
          },
          {
            t: 'worked', title: L('Lehrbuchbeispiel', 'Textbook example'), slide: L('H1 · Folien 55–56', 'H1 · slides 55–56'),
            intro: L('$D/V = 30\\%$, $\\beta_e = 1.0$, $\\beta_d = 0$, $r_f = 7\\%$, $r_m - r_f = 8\\%$.', '$D/V = 30\\%$, $\\beta_e = 1.0$, $\\beta_d = 0$, $r_f = 7\\%$, $r_m - r_f = 8\\%$.'),
            steps: [
              L('Methode 1: $\\beta_a = 0.7 \\times 1 + 0.3 \\times 0 = 0.7$ → $r_a = 7\\% + 0.7 \\times 8\\% = 12.6\\%$', 'Method 1: $\\beta_a = 0.7 \\times 1 + 0.3 \\times 0 = 0.7$ → $r_a = 7\\% + 0.7 \\times 8\\% = 12.6\\%$'),
              L('Methode 2: $r_e = 7\\% + 1 \\times 8\\% = 15\\%$, $r_d = 7\\%$', 'Method 2: $r_e = 7\\% + 1 \\times 8\\% = 15\\%$, $r_d = 7\\%$'),
              '$WACC = 0.7 \\times 15\\% + 0.3 \\times 7\\% = 12.6\\%$ ✓',
            ],
          },
          {
            t: 'table', xp: 25,
            q: (p) => L(`«General Mills» (Variante): E = ${G.f(p.E, 0)}, D = ${G.f(p.D, 0)}, $\\beta_e = ${p.be}$, $\\beta_d = 0$, $r_f = ${G.n(p.rf * 100, 1)}\\%$, Risikoprämie ${G.n(p.mrp * 100, 1)} %. Fülle beide Methoden aus (Renditen in %, Beta 3 Dezimalstellen).`, `"General Mills" (variant): E = ${G.f(p.E, 0)}, D = ${G.f(p.D, 0)}, $\\beta_e = ${p.be}$, $\\beta_d = 0$, $r_f = ${G.n(p.rf * 100, 1)}\\%$, risk premium ${G.n(p.mrp * 100, 1)}%. Fill in both methods (returns in %, beta 3 decimals).`),
            cols: ['', L('Wert', 'Value')],
            rows: (p) => [
              { label: 'E/V', cells: [{ a: p.E / (p.E + p.D), dec: 4, tol: { abs: 0.002 } }] },
              { label: L('Asset-Beta $\\beta_a$', 'Asset beta $\\beta_a$'), cells: [{ a: gm(p).ba, dec: 3, tol: { abs: 0.003 } }] },
              { label: L('M1: $r_a$ (%)', 'M1: $r_a$ (%)'), cells: [{ a: gm(p).ra * 100, tol: { abs: 0.03 } }] },
              { label: L('M2: $r_e$ (%)', 'M2: $r_e$ (%)'), cells: [{ a: gm(p).re * 100, tol: { abs: 0.03 } }] },
              { label: L('M2: $r_d$ (%)', 'M2: $r_d$ (%)'), cells: [{ a: p.rf * 100, tol: { abs: 0.03 } }] },
              { label: L('M2: WACC (%)', 'M2: WACC (%)'), cells: [{ a: gm(p).wacc * 100, tol: { abs: 0.03 } }] },
            ],
            hints: [L('$\\beta_a = \\frac{E}{V}\\beta_e$ (weil $\\beta_d = 0$).', '$\\beta_a = \\frac{E}{V}\\beta_e$ (because $\\beta_d = 0$).'), L('Mit $\\beta_d = 0$ ist $r_d = r_f$.', 'With $\\beta_d = 0$, $r_d = r_f$.')],
            explain: L('Beide Methoden ergeben dasselbe $r_a$. Das heisst aber **nicht**, dass M&M für General Mills «gilt» – nur, dass die beiden Rechenwege äquivalent sind (H1, F.62). Mit Steuern muss man die Formeln anpassen (Kapitel 5).', 'Both methods give the same $r_a$. This does **not** mean M&M "holds" for General Mills – only that the two routes are equivalent (H1, slide 62). With taxes, the formulas must be adjusted (chapter 5).'),
          },
          {
            t: 'choice', q: L('General Mills hat vor Jahren Anleihen mit **10 % Coupon** ausgegeben. War es richtig, 5.5 % (heutiger risikoloser Zins) als $r_d$ zu verwenden?', 'Years ago General Mills issued bonds with a **10% coupon**. Was it right to use 5.5% (today’s risk-free rate) as $r_d$?'), slide: 'H1 · F.63',
            options: [
              { text: L('Ja, im Prinzip – gefragt ist die **heute** erwartete Rendite.', 'Yes, in principle – what matters is the expected return **today**.'), ok: true, fb: L('Genau. 5.5 % ist allerdings nur korrekt, wenn $\\beta_d = 0$ stimmt – besser wäre, die heutige Rendite der Anleihen zu schätzen.', 'Exactly. 5.5% is only correct if $\\beta_d = 0$ holds – better to estimate today’s yield on the bonds.') },
              { text: L('Nein – 10 % ist der Satz, den die Firma tatsächlich bezahlt.', 'No – 10% is the rate the firm actually pays.'), ok: false, fb: L('Kapitalkosten sind Opportunitätskosten von **heute**, nicht historische Coupons.', 'The cost of capital is today’s opportunity cost, not a historical coupon.') },
              { text: L('Nein – man müsste den Buchwert-Zins aus der Bilanz nehmen.', 'No – you would have to take the book interest rate from the balance sheet.'), ok: false, fb: L('Buchwerte sind historisch. Gesucht ist die heute erwartete Rendite der Anleihen.', 'Book values are historical. We need the expected return on the bonds today.') },
            ],
          },
          {
            t: 'concept', title: L('Kosten und Beta des Fremdkapitals', 'Cost and beta of debt'), slide: L('H1 · Folie 64', 'H1 · slide 64'), unlock: 'betad',
            body: L('$r_d$ schätzt man oft über den **Yield to Maturity** $y$. Unternehmensanleihen handeln mit einem Spread über Staatsanleihen. Mit dem CAPM:', '$r_d$ is often estimated with the **yield to maturity** $y$. Corporate bonds trade at a spread over government bonds. With the CAPM:'),
            tex: '\\beta_d = \\frac{r_d - r_f}{r_m - r_f} \\approx \\frac{y - r_f}{r_m - r_f}',
            after: L('Beispiel: 7-jährige Staatsanleihe 5.5 %, AA-Anleihe 6.3 % → Spread 0.8 %. Mit Prämie 3.5 %: $\\beta_d = 0.8/3.5 = 0.23$. **Achtung:** Der Spread enthält auch eine Ausfallprämie – $\\beta_d$ ist damit eher überschätzt.', 'Example: 7-year government bond 5.5%, AA bond 6.3% → spread 0.8%. With a premium of 3.5%: $\\beta_d = 0.8/3.5 = 0.23$. **Caution:** the spread also contains a default premium – so $\\beta_d$ tends to be overestimated.'),
          },
          {
            t: 'num', q: (p) => L(`Die Haju-Anleihe rentiert ${G.n(p.sp * 100, 1)} %-Punkte über der Staatsanleihe. Marktrisikoprämie ${G.n(p.m2 * 100, 1)} %. Schulden-Beta? (2 Dezimalstellen)`, `Haju’s bond yields ${G.n(p.sp * 100, 1)} percentage points above the government bond. Market risk premium ${G.n(p.m2 * 100, 1)}%. Debt beta? (2 decimals)`),
            a: (p) => p.sp / p.m2, xp: 8, explain: (p) => `$${G.n(p.sp * 100, 1)}/${G.n(p.m2 * 100, 1)} = ${G.n(p.sp / p.m2)}$`,
          },
          { t: 'effect', icon: '🥣', text: L('Der Verwaltungsrat versteht jetzt die Kapitalkosten von General Mills besser als General Mills selbst.', 'The board now understands General Mills’ cost of capital better than General Mills itself.'), effect: { trust: 4, xp: 5 } },
        ],
      },

      {
        id: 'k3s5', title: L('Haju macht Müesli', 'Haju makes muesli'), kind: 'story', minutes: 10,
        blurb: L('Projekt-Kapitalkosten mit Vergleichsfirmen', 'Project cost of capital with comparables'),
        params: (R) => ({
          c: [[R.pick([0.7, 0.8, 0.9]), R.pick([0.2, 0.3])], [R.pick([0.6, 0.75]), R.pick([0.1, 0.2])], [R.pick([0.9, 1.0, 1.1]), R.pick([0.3, 0.4])]],
          rf: R.pick([0.02, 0.03]), mrp: R.pick([0.05, 0.06]), own: R.pick([0.07, 0.08]),
        }),
        steps: [
          { t: 'say', who: 'dieter', text: (p) => L(`Grosse Neuigkeiten: **Haju Müesli!** Knusprige Widgets zum Frühstück. Unser $r_a$ ist ${G.n(p.own * 100, 0)} %, also rechnen wir das Projekt mit ${G.n(p.own * 100, 0)} %. Fertig.`, `Big news: **Haju Muesli!** Crunchy widgets for breakfast. Our $r_a$ is ${G.n(p.own * 100, 0)}%, so we value the project at ${G.n(p.own * 100, 0)}%. Done.`) },
          {
            t: 'choice', q: L('Mit welchem Diskontsatz bewertest du das Müesli-Projekt?', 'At which discount rate do you value the muesli project?'), slide: 'H1 · F.65',
            options: [
              { text: L('Mit dem $r_a$ der Müesli-Branche', 'With the $r_a$ of the muesli industry'), ok: true },
              { text: L('Mit unserer WACC – wir finanzieren es ja selbst', 'With our WACC – we finance it ourselves'), ok: false, fb: L('Unsere WACC spiegelt das Risiko von **Widgets**. Für Müesli zählt, was Investoren mit vergleichbar riskanten Müesli-Firmen verdienen.', 'Our WACC reflects the risk of **widgets**. For muesli, what counts is what investors earn on comparably risky muesli firms.') },
              { text: (p) => L(`Mit unserem eigenen $r_a$ von ${G.n(p.own * 100, 0)} %`, `With our own $r_a$ of ${G.n(p.own * 100, 0)}%`), ok: false, who: 'modi', fb: L('Die Opportunitätskosten sind, was Investoren in **Müesli** verdienen könnten – nicht in Widgets. Genauso sollte Microsoft für Cornflakes nicht sein eigenes $r_a$ nehmen.', 'The opportunity cost is what investors could earn in **muesli** – not in widgets. Just as Microsoft should not use its own $r_a$ for cornflakes.') },
            ],
          },
          {
            t: 'concept', title: L('Kapitalkosten über Vergleichsfirmen', 'Cost of capital from comparables'), slide: L('H1 · Folie 65', 'H1 · slide 65'), unlock: 'comp',
            body: L('Das $r_a$ eines Projekts schätzt man mit dem $r_a$ von Firmen, die **Vergleichbares** tun:\n1. Eigenkapital-Betas der Vergleichsfirmen beobachten.\n2. Mit ihrer Kapitalstruktur **unleveren**: $\\beta_a = \\frac{E}{V}\\beta_e + \\frac{D}{V}\\beta_d$.\n3. Branchen-Asset-Beta = Durchschnitt.\n4. $r_a = r_f + \\beta_a (r_m - r_f)$.', 'A project’s $r_a$ is estimated from the $r_a$ of firms doing **comparable** things:\n1. Observe the comparables’ equity betas.\n2. **Unlever** with their capital structure: $\\beta_a = \\frac{E}{V}\\beta_e + \\frac{D}{V}\\beta_d$.\n3. Industry asset beta = average.\n4. $r_a = r_f + \\beta_a (r_m - r_f)$.'),
          },
          {
            t: 'table', xp: 22,
            q: L('Drei börsenkotierte Müesli-Hersteller ($\\beta_d = 0$). Berechne die Asset-Betas und den Durchschnitt (3 Dezimalstellen).', 'Three listed muesli makers ($\\beta_d = 0$). Compute the asset betas and the average (3 decimals).'),
            cols: [L('Firma', 'Firm'), '$\\beta_e$', 'D/V', '$\\beta_a$'],
            rows: (p) => {
              const ba = p.c.map(([b, dv]) => b * (1 - dv));
              return [
                { label: 'Crunchy AG', cells: [p.c[0][0], p.c[0][1], { a: ba[0], dec: 3, tol: { abs: 0.003 } }] },
                { label: 'Flocki SA', cells: [p.c[1][0], p.c[1][1], { a: ba[1], dec: 3, tol: { abs: 0.003 } }] },
                { label: 'Granola Ltd', cells: [p.c[2][0], p.c[2][1], { a: ba[2], dec: 3, tol: { abs: 0.003 } }] },
                { label: L('Durchschnitt', 'Average'), cells: ['', '', { a: (ba[0] + ba[1] + ba[2]) / 3, dec: 3, tol: { abs: 0.004 } }] },
              ];
            },
            hints: [L('$\\beta_a = (1 - D/V) \\times \\beta_e$', '$\\beta_a = (1 - D/V) \\times \\beta_e$')],
          },
          {
            t: 'num', q: (p) => L(`$r_f = ${G.n(p.rf * 100, 0)}\\%$, Marktrisikoprämie ${G.n(p.mrp * 100, 0)} %. Kapitalkosten des Müesli-Projekts? (in %)`, `$r_f = ${G.n(p.rf * 100, 0)}\\%$, market risk premium ${G.n(p.mrp * 100, 0)}%. Cost of capital of the muesli project? (in %)`), unit: '%',
            a: (p) => (p.rf + (p.c.reduce((s, [b, dv]) => s + b * (1 - dv), 0) / 3) * p.mrp) * 100, tol: { abs: 0.04 }, xp: 10,
            mistakes: [{ a: (p) => (p.rf + (p.c.reduce((s, [b]) => s + b, 0) / 3) * p.mrp) * 100, tol: { abs: 0.03 }, fb: L('Du hast die Eigenkapital-Betas genommen – sie enthalten den Leverage der Vergleichsfirmen. Erst unleveren!', 'You used the equity betas – they contain the comparables’ leverage. Unlever first!') }],
            explain: (p) => { const ba = p.c.reduce((s, [b, dv]) => s + b * (1 - dv), 0) / 3; return `$${G.n(p.rf * 100, 0)}\\% + ${G.n(ba, 3)} \\times ${G.n(p.mrp * 100, 0)}\\% = ${G.n((p.rf + ba * p.mrp) * 100)}\\%$`; },
          },
          { t: 'say', who: 'dieter', text: L('Hm. Müesli ist also weniger riskant als Widgets? Dann frühstücke ich ab sofort sicherer.', 'Hm. So muesli is less risky than widgets? Then from now on I’ll have a safer breakfast.') },
          { t: 'effect', icon: '🥣', text: L('Projekt-Kapitalkosten sauber hergeleitet.', 'Project cost of capital derived properly.'), effect: { trust: 3, xp: 5 } },
        ],
      },

      {
        id: 'k3s6', title: L('Boss: Die Schuldenfrei AG', 'Boss: Schuldenfrei AG'), kind: 'boss', minutes: 15,
        blurb: L('Mehrteilige Aufgabe im Stil von PS2, Aufgabe 4', 'Multi-part problem in the style of PS2, question 4'),
        params: (R) => ({ b: R.pick([0.8, 1.0, 1.2]), rf: R.pick([0.04, 0.05]), mrp: R.pick([0.03, 0.04, 0.05]), k: R.pick([0.25, 0.5]) }),
        steps: [
          { t: 'narr', text: L('Haju übernimmt die Schuldenfrei AG, einen Zulieferer. Dieter hat bereits verkündet, man werde «die Bilanz optimieren». Dr. Bilanz will vorher Zahlen sehen.', 'Haju is taking over Schuldenfrei AG, a supplier. Dieter has already announced that they will "optimise the balance sheet". Dr. Bilanz wants to see numbers first.') },
          { t: 'say', who: 'bilanz', text: (p) => L(`Schuldenfrei zahlt keine Steuern und ist rein eigenfinanziert. Beta ${p.b}, die Aktie bietet ${G.f((p.rf + p.b * p.mrp) * 100, 1)} % erwartete Rendite, risikoloser Zins ${G.n(p.rf * 100, 0)} %. Dieter will **${G.f(p.k * 100, 0)} %** der Aktien zurückkaufen und durch gleich viel risikolose Schulden ersetzen. Der operative Gewinn bleibt für immer konstant.`, `Schuldenfrei pays no taxes and is all-equity financed. Beta ${p.b}, the stock offers an expected return of ${G.f((p.rf + p.b * p.mrp) * 100, 1)}%, risk-free rate ${G.n(p.rf * 100, 0)}%. Dieter wants to buy back **${G.f(p.k * 100, 0)}%** of the shares and replace them with the same value of risk-free debt. Operating profit stays constant forever.`) },
          {
            t: 'num', boss: true, q: L('(a) Wie hoch ist das **Beta der Aktie** nach der Refinanzierung?', '(a) What is the **equity beta** after the refinancing?'),
            a: (p) => sf(p).be1, xp: 10,
            hints: [L('$\\beta_a = \\beta_{e,vorher}$ bleibt. $\\beta_e = \\beta_a \\times V/E$ (weil $\\beta_d = 0$).', '$\\beta_a = \\beta_{e,before}$ stays. $\\beta_e = \\beta_a \\times V/E$ (because $\\beta_d = 0$).')],
            explain: (p) => `$${p.b} / ${G.n(1 - p.k, 2)} = ${G.n(sf(p).be1)}$`,
          },
          {
            t: 'num', boss: true, q: L('(b) Risikoprämie der Aktie **vor** der Refinanzierung? (in %)', '(b) Risk premium on the stock **before** the refinancing? (in %)'), unit: '%',
            a: (p) => (sf(p).r0 - p.rf) * 100, xp: 6, explain: (p) => `$${G.n(sf(p).r0 * 100, 1)}\\% - ${G.n(p.rf * 100, 0)}\\% = ${G.n((sf(p).r0 - p.rf) * 100)}\\%$`,
          },
          {
            t: 'num', boss: true, q: L('(c) Geforderte Rendite der Aktie **nach** der Refinanzierung? (in %)', '(c) Required return on the stock **after** the refinancing? (in %)'), unit: '%',
            a: (p) => sf(p).re1 * 100, xp: 10,
            explain: (p) => L(`CAPM: $${G.n(p.rf * 100, 0)}\\% + ${G.n(sf(p).be1)} \\times ${G.n(p.mrp * 100, 0)}\\% = ${G.n(sf(p).re1 * 100)}\\%$. Oder M&M II: $${G.n(sf(p).r0 * 100, 1)}\\% + \\frac{${p.k}}{${1 - p.k}}(${G.n(sf(p).r0 * 100, 1)}\\% - ${G.n(p.rf * 100, 0)}\\%)$ – dasselbe. Risikoprämie jetzt ${G.n((sf(p).re1 - p.rf) * 100)} %.`, `CAPM: $${G.n(p.rf * 100, 0)}\\% + ${G.n(sf(p).be1)} \\times ${G.n(p.mrp * 100, 0)}\\% = ${G.n(sf(p).re1 * 100)}\\%$. Or M&M II: $${G.n(sf(p).r0 * 100, 1)}\\% + \\frac{${p.k}}{${1 - p.k}}(${G.n(sf(p).r0 * 100, 1)}\\% - ${G.n(p.rf * 100, 0)}\\%)$ – the same. Risk premium now ${G.n((sf(p).re1 - p.rf) * 100)}%.`),
          },
          {
            t: 'num', boss: true, q: L('(e) Geforderte Rendite auf die **Firma insgesamt** (Aktien + Schulden) nach der Refinanzierung? (in %)', '(e) Required return on the **company as a whole** (stock + debt) after the refinancing? (in %)'), unit: '%',
            a: (p) => sf(p).r0 * 100, xp: 8,
            mistakes: [{ a: (p) => sf(p).re1 * 100, fb: L('Das ist nur das Eigenkapital. Gefragt ist die WACC.', 'That is equity only. The WACC is required.') }],
            explain: (p) => L(`WACC $= ${G.n(1 - p.k, 2)} \\times ${G.n(sf(p).re1 * 100)}\\% + ${p.k} \\times ${G.n(p.rf * 100, 0)}\\% = ${G.n(sf(p).r0 * 100)}\\%$ – unverändert.`, `WACC $= ${G.n(1 - p.k, 2)} \\times ${G.n(sf(p).re1 * 100)}\\% + ${p.k} \\times ${G.n(p.rf * 100, 0)}\\% = ${G.n(sf(p).r0 * 100)}\\%$ – unchanged.`),
          },
          {
            t: 'num', boss: true, q: L('(f) Um wie viel Prozent steigt der **erwartete Gewinn pro Aktie**? (in %)', '(f) By what percentage do **expected earnings per share** increase? (in %)'), unit: '%',
            a: (p) => sf(p).epsUp * 100, tol: { abs: 0.1 }, xp: 12,
            hints: [L('Rechne mit V = 100: Gewinn vorher = $r \\times 100$. Danach minus Zinsen auf die Schulden; Anzahl Aktien sinkt um den Rückkaufsanteil.', 'Use V = 100: earnings before = $r \\times 100$. Afterwards subtract interest on the debt; the number of shares falls by the buyback fraction.')],
            explain: (p) => `$\\frac{${G.n(sf(p).r0 * 100, 1)} - ${G.n(p.rf * 100, 0)} \\times ${p.k}}{${G.n(sf(p).r0 * 100, 1)} \\times ${G.n(1 - p.k, 2)}} - 1 = ${G.n(sf(p).epsUp * 100)}\\%$`,
          },
          {
            t: 'num', boss: true, q: L('(g) Neues **P/E**-Verhältnis? (2 Dezimalstellen)', '(g) New **P/E** ratio? (2 decimals)'),
            a: (p) => sf(p).pe1, xp: 10,
            hints: [L('Gewinn wird voll ausgeschüttet, ewige Rente: P/E = $1/r_e$.', 'Earnings are fully paid out, perpetuity: P/E = $1/r_e$.')],
            explain: (p) => L(`Vorher $1/${G.n(sf(p).r0, 3)} = ${G.n(sf(p).pe0)}$, nachher $1/${G.n(sf(p).re1, 4)} = ${G.n(sf(p).pe1)}$. Der Kurs bleibt gleich: EPS steigt, P/E fällt.`, `Before $1/${G.n(sf(p).r0, 3)} = ${G.n(sf(p).pe0)}$, after $1/${G.n(sf(p).re1, 4)} = ${G.n(sf(p).pe1)}$. The price stays the same: EPS up, P/E down.`),
          },
          {
            t: 'reflect', boss: true, xp: 10,
            q: L('Dr. Bilanz: «Fassen Sie für den Verwaltungsrat in drei Sätzen zusammen, was die Refinanzierung bewirkt.»', 'Dr. Bilanz: "Summarise for the board in three sentences what the refinancing achieves."'),
            model: L('1. Der **Firmenwert** und die **WACC** ändern sich nicht (M&M I) – die Aktiven sind dieselben.\n2. Das Eigenkapital wird **riskanter**: Beta und geforderte Rendite steigen (M&M II).\n3. Der **EPS steigt**, aber das **P/E sinkt** im gleichen Mass – der Aktienkurs bleibt unverändert. Es entsteht kein Wert.', '1. **Firm value** and the **WACC** do not change (M&M I) – the assets are the same.\n2. Equity becomes **riskier**: beta and required return rise (M&M II).\n3. **EPS rises**, but the **P/E falls** by the same amount – the share price is unchanged. No value is created.'),
          },
          { t: 'say', who: 'bilanz', text: L('Klar und präzise. Der Verwaltungsrat lehnt die «Bilanzoptimierung» ab, bis jemand ein echtes Argument bringt – zum Beispiel Steuern.', 'Clear and precise. The board rejects the "balance sheet optimisation" until someone brings a real argument – for example taxes.') },
          { t: 'say', who: 'abzug', text: L('Hat jemand «Steuern» gesagt? 👀', 'Did someone say "taxes"? 👀') },
          { t: 'effect', icon: '🏆', text: L('Boss besiegt. Die Schuldenfrei AG bleibt vorerst schuldenfrei.', 'Boss defeated. Schuldenfrei AG remains debt-free for now.'), effect: { value: 10, trust: 8, xp: 20 } },
        ],
      },
    ],

    side: [],

    exam: [
      {
        id: 'k3e1', title: L('PS2 · Aufgabe 4: Schuldenfrei a.g.', 'PS2 · Question 4: Schuldenfrei a.g.'), kind: 'exam', minutes: 12,
        blurb: L('Beta, Renditen, EPS und P/E nach Refinanzierung', 'Beta, returns, EPS and P/E after refinancing'),
        steps: [
          { t: 'narr', text: 'Schuldenfrei a.g. pays no taxes and is financed entirely by common stock. The stock has a beta of .8, a price-earnings ratio of 12.5, and is priced to offer an 8 percent expected return. Schuldenfrei now decides to repurchase half the common stock and substitute an equal value of debt. If the debt yields a risk-free 5 percent, calculate … (Assume that the operating profit of the firm is expected to remain constant in perpetuity.)' },
          { t: 'num', q: '(a) The beta of the common stock after the refinancing.', a: 1.6, xp: 6, explain: '$0.8 \\times 2 = 1.6$' },
          { t: 'num', q: '(b) The risk premium on the stock before the refinancing (in %).', a: 3, unit: '%', xp: 4, explain: L('$8\\% - 5\\% = 3\\%$ (geforderte Rendite 8 %).', '$8\\% - 5\\% = 3\\%$ (required return 8%).') },
          { t: 'num', q: '(c) The required return on the stock after the refinancing (in %).', a: 11, unit: '%', xp: 6, explain: L('M&M II: $8\\% + 1 \\times (8\\% - 5\\%) = 11\\%$, Risikoprämie 6 %. (Kontrolle CAPM: Marktprämie $3\\%/0.8 = 3.75\\%$, $5\\% + 1.6 \\times 3.75\\% = 11\\%$.)', 'M&M II: $8\\% + 1 \\times (8\\% - 5\\%) = 11\\%$, risk premium 6%. (CAPM check: market premium $3\\%/0.8 = 3.75\\%$, $5\\% + 1.6 \\times 3.75\\% = 11\\%$.)') },
          { t: 'num', q: '(d) The required return on the debt (in %).', a: 5, unit: '%', xp: 2 },
          { t: 'num', q: '(e) The required return on the company (stock and debt combined) after the refinancing (in %).', a: 8, unit: '%', xp: 4, explain: '$0.5 \\times 11\\% + 0.5 \\times 5\\% = 8\\%$' },
          { t: 'num', q: '(f) The percentage increase in expected earnings per share (in %).', a: 37.5, unit: '%', xp: 8, explain: L('V = 100: Gewinn 8. Danach 8 − 0.05 × 50 = 5.5 auf halb so viele Aktien: $5.5/50 \\div 8/100 = 1.375$ → +37.5 %.', 'V = 100: earnings 8. Afterwards 8 − 0.05 × 50 = 5.5 on half as many shares: $5.5/50 \\div 8/100 = 1.375$ → +37.5%.') },
          { t: 'num', q: '(g) The new price-earnings multiple.', a: 12.5 / 1.375, xp: 6, explain: '$12.5/1.375 = 9.09 = 1/11\\%$' },
        ],
      },
      {
        id: 'k3e2', title: L('PS2 · Aufgabe 5: Firmen U und L', 'PS2 · Question 5: Firms U and L'), kind: 'exam', minutes: 12,
        blurb: L('Homemade Leverage und M&M II', 'Homemade leverage and M&M II'),
        steps: [
          { t: 'narr', text: 'Two firms, U and L, are identical except for their capital structure. Both will earn 150 in a boom and 50 in a slump. There is a 50 percent chance of each event. U is entirely equity-financed, and therefore shareholders receive the entire income. Its shares are valued at 500. L has issued 400 risk-free debt at an interest rate of 10 percent, and therefore 40 of L’s income is paid out as interest. There are no taxes or other market imperfections. Investors can borrow and lend at the risk-free rate of interest.' },
          { t: 'num', q: '(a) What is the value of L’s stock?', a: 100, xp: 6, explain: '$500 - 400 = 100$' },
          { t: 'num', q: '(b) Suppose that you invest 20 in U’s stock (4 % of U). An alternative in L: buy 4 % of L’s stock and lend 4 % of L’s debt. How much do you **lend**?', a: 16, xp: 6, explain: L('$0.04 \\times 400 = 16$; dazu L-Aktien für $0.04 \\times 100 = 4$. Auszahlung: Boom $0.04 \\times 110 + 1.6 = 6$, Rezession $0.04 \\times 10 + 1.6 = 2$ – wie U. Erwartete Auszahlung: 4.', '$0.04 \\times 400 = 16$; plus L shares for $0.04 \\times 100 = 4$. Payoff: boom $0.04 \\times 110 + 1.6 = 6$, slump $0.04 \\times 10 + 1.6 = 2$ – same as U. Expected payoff: 4.') },
          { t: 'num', q: '(b) What is the expected payoff from such a strategy?', a: 4, xp: 4 },
          { t: 'num', q: '(c) Now suppose that you invest 20 in L’s stock (20 % of L). Replicate it by buying 20 % of U and **borrowing** how much?', a: 80, xp: 6, explain: L('Kauf von 20 % von U kostet 100; davon 80 geliehen. Auszahlung: Boom $30 - 8 = 22$, Rezession $10 - 8 = 2$ = 20 % von L (110 bzw. 10).', 'Buying 20% of U costs 100; 80 of it borrowed. Payoff: boom $30 - 8 = 22$, slump $10 - 8 = 2$ = 20% of L (110 resp. 10).') },
          { t: 'num', q: '(d) Expected return on L’s equity (in %)?', a: 60, unit: '%', xp: 6, explain: L('$(0.5 \\times 110 + 0.5 \\times 10)/100 = 60\\%$. M&M II: $r_a = 100/500 = 20\\%$; $20\\% + \\frac{400}{100}(20\\% - 10\\%) = 60\\%$ ✓', '$(0.5 \\times 110 + 0.5 \\times 10)/100 = 60\\%$. M&M II: $r_a = 100/500 = 20\\%$; $20\\% + \\frac{400}{100}(20\\% - 10\\%) = 60\\%$ ✓') },
        ],
      },
      {
        id: 'k3e3', title: L('BMA Q19: Archimedes Levers', 'BMA Q19: Archimedes Levers'), kind: 'exam', minutes: 8,
        blurb: L('Lücken in der Kapitalkostentabelle füllen', 'Fill in the blanks of the cost-of-capital table'),
        steps: [
          { t: 'narr', text: 'Archimedes Levers is financed by a mixture of debt and equity. $r_D = 12\\%$, $\\beta_E = 1.5$, $r_f = 10\\%$, $r_m = 18\\%$, $D/V = 0.5$. Fill in the blanks.' },
          { t: 'num', q: '$r_E$ = ? (in %)', a: 22, unit: '%', xp: 4, explain: '$10 + 1.5 \\times 8 = 22\\%$' },
          { t: 'num', q: '$\\beta_D$ = ?', a: 0.25, xp: 4, explain: '$(12 - 10)/8 = 0.25$' },
          { t: 'num', q: '$\\beta_A$ = ? (3 decimals)', a: 0.875, dec: 3, xp: 4, explain: '$0.5 \\times 1.5 + 0.5 \\times 0.25 = 0.875$' },
          { t: 'num', q: '$r_A$ = ? (in %)', a: 17, unit: '%', xp: 4, explain: '$0.5 \\times 22 + 0.5 \\times 12 = 17\\% = 10 + 0.875 \\times 8$' },
        ],
      },
    ],
  });
})(window.GAME);
