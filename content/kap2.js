/* Kapitel 2 – Das Risiko-Meeting
 * Handout 1, Folien 10–34 (Risiko & Rendite, Portfolios, Diversifikation, CAPM, Beta, APT, Fama-French) */
(function (G) {
  const L = G.L;
  const pc = (x, d) => G.pc(x, d);

  // Kovarianzmatrix der sechs Aktien (H1, Folie 17)
  const STOCKS = ['Boeing', 'Disney', 'Exxon', 'Gen Mills', 'Gen Motors', 'Microsoft'];
  const COV = [
    [0.0685, 0.0273, 0.0109, 0.0140, 0.0264, 0.0118],
    [0.0273, 0.0652, 0.0059, 0.0064, 0.0317, 0.0182],
    [0.0109, 0.0059, 0.0208, 0.0031, 0.0018, 0.0130],
    [0.0140, 0.0064, 0.0031, 0.0318, 0.0040, 0.0141],
    [0.0264, 0.0317, 0.0018, 0.0040, 0.0844, 0.0228],
    [0.0118, 0.0182, 0.0130, 0.0141, 0.0228, 0.1062],
  ];
  const BETAS = [0.41, 0.51, 0.31, 0.25, 0.56, 1.52];
  const pvar = (p) => p.w * p.w * COV[p.i][p.i] + (1 - p.w) * (1 - p.w) * COV[p.j][p.j] + 2 * p.w * (1 - p.w) * COV[p.i][p.j];
  const nvar = (p) => p.v / p.N + ((p.N - 1) / p.N) * p.c;

  /* ---------- Widget: Diversifikation ---------- */
  G.registerWidget('diversSlider', (el, st, ctx, ui) => {
    if (ctx.static) { el.append(ui.rich(L('Interaktive Grafik: Portfoliorisiko in Abhängigkeit der Anzahl Aktien.', 'Interactive chart: portfolio risk as a function of the number of stocks.'))); return; }
    el.append(ui.rich(st.text));
    const v = st.v, c = st.c, NMAX = 60;
    const NS = 'http://www.w3.org/2000/svg';
    const W = 560, H = 240, l = 46, r = 14, t = 14, b = 34;
    const sd = (N) => Math.sqrt(v / N + ((N - 1) / N) * c);
    const ymax = Math.sqrt(v) * 1.05;
    const X = (N) => l + ((N - 1) / (NMAX - 1)) * (W - l - r);
    const Y = (s) => t + (1 - s / ymax) * (H - t - b);
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    const mk = (tag, attrs, txt) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (txt) e.textContent = txt; svg.append(e); return e; };
    mk('line', { x1: l, x2: W - r, y1: H - b, y2: H - b, style: 'stroke:var(--border)' });
    mk('line', { x1: l, x2: l, y1: t, y2: H - b, style: 'stroke:var(--border)' });
    mk('line', { x1: l, x2: W - r, y1: Y(Math.sqrt(c)), y2: Y(Math.sqrt(c)), style: 'stroke:var(--bad);stroke-dasharray:5 4' });
    mk('text', { x: W - r, y: Y(Math.sqrt(c)) - 6, 'text-anchor': 'end', style: 'fill:var(--bad);font-size:12px' }, ui.T(L('nicht diversifizierbar (Marktrisiko)', 'non-diversifiable (market risk)')));
    let d = '';
    for (let N = 1; N <= NMAX; N++) d += (N === 1 ? 'M' : 'L') + X(N).toFixed(1) + ' ' + Y(sd(N)).toFixed(1);
    mk('path', { d, style: 'fill:none;stroke:var(--accent);stroke-width:2.5' });
    mk('text', { x: l - 6, y: Y(Math.sqrt(v)) + 4, 'text-anchor': 'end', style: 'fill:var(--muted);font-size:11px' }, G.f(Math.sqrt(v) * 100, 0) + '%');
    mk('text', { x: l - 6, y: Y(Math.sqrt(c)) + 4, 'text-anchor': 'end', style: 'fill:var(--muted);font-size:11px' }, G.f(Math.sqrt(c) * 100, 0) + '%');
    mk('text', { x: (W + l) / 2, y: H - 8, 'text-anchor': 'middle', style: 'fill:var(--muted);font-size:12px' }, ui.T(L('Anzahl Aktien N', 'Number of stocks N')));
    const dot = mk('circle', { r: 6, style: 'fill:var(--accent);stroke:var(--surface);stroke-width:2' });
    const range = ui.h('input', { type: 'range', min: 1, max: NMAX, step: 1, value: 1, 'aria-label': 'N' });
    const out = ui.h('div', { class: 'bigval' });
    const sub = ui.h('div', { class: 'muted', style: 'font-size:14px' });
    const draw = () => {
      const N = Number(range.value);
      dot.setAttribute('cx', X(N));
      dot.setAttribute('cy', Y(sd(N)));
      out.textContent = `N = ${N}: σ = ${G.f(sd(N) * 100, 1)} %`;
      const div = (v / N - c / N) / (v / N + ((N - 1) / N) * c);
      sub.textContent = ui.T(L(`Davon noch diversifizierbar: ${G.f(div * 100, 0)} % der Varianz`, `Still diversifiable: ${G.f(div * 100, 0)}% of the variance`));
    };
    range.addEventListener('input', draw);
    el.append(svg, range, out, sub, ui.h('div', { class: 'actions' }, ui.continueBtn(ctx)));
    draw();
  });

  G.registerChapter({
    id: 'k2',
    nr: 2,
    title: L('Das Risiko-Meeting', 'The risk meeting'),
    subtitle: L('Portfolio, Diversifikation, CAPM, Beta, Faktormodelle', 'Portfolios, diversification, CAPM, beta, factor models'),
    handout: L('Handout 1 · Folien 10–34', 'Handout 1 · slides 10–34'),
    intro: L('Kurt aus der Risikoabteilung ist in den Ferien – und hat niemandem gesagt, woher die «10 %» immer kamen. Diese Woche leitest du den Diskontsatz selbst her: Wie wird Risiko gemessen, was lässt sich wegdiversifizieren, und welches Risiko wird am Markt bezahlt?\n\nLernziele: Portfoliorendite und -varianz, Diversifikation, CAPM und Beta, Portfoliobeta, praktische Fragen (r_f, Marktrisikoprämie), Faktormodelle.',
      'Kurt from the risk department is on holiday – and never told anyone where the "10%" always came from. This week you derive the discount rate yourself: how is risk measured, what can be diversified away, and which risk does the market pay for?\n\nLearning goals: portfolio return and variance, diversification, CAPM and beta, portfolio beta, practical issues (r_f, market risk premium), factor models.'),
    outro: L('Hedgy McFund legt auf. Du kannst jetzt Kapitalkosten selbst herleiten. Nächste Woche will Dieter aber Schulden machen – auf zu Kapitel 3!', 'Hedgy McFund hangs up. You can now derive the cost of capital yourself. But next week Dieter wants to borrow – on to chapter 3!'),
    chars: {
      kurt: { name: 'Kurt', role: L('Risikoabteilung (Ferien)', 'Risk department (on holiday)'), icon: '🏝️', color: 'var(--c-kredit)' },
    },

    formulas: [
      { id: 'rr', title: L('Risiko und Rendite', 'Risk and return'), slide: 'H1 · F.11–12', note: L('Höhere erwartete Renditen gibt es nur gegen höheres Risiko. Risiko wird mit Varianz/Standardabweichung gemessen – für die Bewertung zählt aber die **Kovarianz** mit dem Portfolio.', 'Higher expected returns only come with higher risk. Risk is measured by variance/standard deviation – but for pricing what matters is the **covariance** with the portfolio.') },
      { id: 'meanvar', after: 'k2s1', title: L('Erwartete Rendite, Varianz, Standardabweichung', 'Expected return, variance, standard deviation'), slide: 'H1 · F.11–12', tex: 'E[r] = \\sum_s p_s r_s, \\qquad \\sigma^2 = E\\big[(r - E[r])^2\\big], \\qquad \\sigma = \\sqrt{\\sigma^2}' },
      { id: 'corr', after: 'k2s1', title: L('Kovarianz und Korrelation', 'Covariance and correlation'), slide: 'H1 · F.13', tex: '\\sigma_{12} = Cov(r_1, r_2) = \\rho_{12}\\,\\sigma_1\\,\\sigma_2, \\qquad -1 \\leq \\rho \\leq 1', note: L('Bei $\\rho = 1$ kein Diversifikationseffekt; je tiefer $\\rho$, desto mehr Risikoreduktion.', 'With $\\rho = 1$ no diversification benefit; the lower $\\rho$, the more risk reduction.') },
      { id: 'p2', title: L('Portfolio aus zwei Anlagen', 'Two-asset portfolio'), slide: 'H1 · F.13', tex: '\\begin{aligned} r_p &= w_1 r_1 + w_2 r_2 \\\\ \\sigma_p^2 &= w_1^2\\sigma_1^2 + w_2^2\\sigma_2^2 + 2 w_1 w_2 \\sigma_{12} \\end{aligned}' },
      { id: 'pgen', after: 'k2s2', title: L('Portfoliovarianz allgemein', 'Portfolio variance in general'), slide: 'H1 · F.14', tex: '\\sigma_p^2 = \\sum_i \\sum_j w_i w_j \\sigma_{ij} = w^\\top \\Sigma\\, w', note: L('$N$ Varianzen und $N(N-1)$ Kovarianzen.', '$N$ variances and $N(N-1)$ covariances.') },
      { id: 'pn', title: L('Gleichgewichtetes Portfolio mit N Aktien', 'Equally weighted portfolio of N stocks'), slide: 'H1 · F.15–16', tex: '\\sigma_p^2 = \\frac{1}{N}\\,\\overline{\\sigma^2} + \\frac{N-1}{N}\\,\\overline{\\sigma_{ij}} \\;\\xrightarrow{N\\to\\infty}\\; \\overline{\\sigma_{ij}}', note: L('Varianzen verschwinden, die durchschnittliche Kovarianz bleibt.', 'Variances vanish, the average covariance remains.') },
      { id: 'sys', title: L('Diversifizierbares vs. Marktrisiko', 'Diversifiable vs. market risk'), slide: 'H1 · F.18', note: L('Unsystematisches (firmenspezifisches) Risiko lässt sich wegdiversifizieren und wird nicht entschädigt. Systematisches (Markt-)Risiko bleibt.', 'Unsystematic (firm-specific) risk can be diversified away and is not rewarded. Systematic (market) risk remains.') },
      { id: 'cml', after: 'k2n1', title: L('Kombination mit der risikolosen Anlage (CML)', 'Combination with the risk-free asset (CML)'), slide: 'H1 · F.20–21', tex: 'r_p = (1-x)\\,r_f + x\\,r_T, \\qquad \\sigma_p = x\\,\\sigma_T', note: L('$x > 1$: Leihen zum risikolosen Satz.', '$x > 1$: borrowing at the risk-free rate.') },
      { id: 'sharpe', after: 'k2n1', title: L('Sharpe Ratio (Steigung der CML)', 'Sharpe ratio (slope of the CML)'), tex: 'SR = \\frac{E[r_T] - r_f}{\\sigma_T}', note: L('Das Tangentialportfolio hat die höchste Sharpe Ratio aller riskanten Portfolios.', 'The tangency portfolio has the highest Sharpe ratio of all risky portfolios.') },
      { id: 'capm', title: 'CAPM', slide: 'H1 · F.21', tex: 'r_i = r_f + \\beta_i\\,(r_m - r_f), \\qquad \\beta_i = \\frac{Cov(r_i, r_m)}{Var(r_m)}', note: L('Alle Investoren halten die Tangentialportfolio-Kombination mit der risikolosen Anlage → Tangentialportfolio = Marktportfolio.', 'All investors hold the tangency portfolio combined with the risk-free asset → tangency portfolio = market portfolio.') },
      { id: 'betacov', after: 'k2s3', title: L('Beta über die Kovarianzmatrix', 'Beta from the covariance matrix'), slide: 'H1 · F.22–24', tex: 'Cov(r_i, r_m) = \\sum_j w_j \\sigma_{ij}, \\qquad \\beta_i = \\frac{\\sum_j w_j \\sigma_{ij}}{\\sigma_m^2}, \\qquad \\sigma_m^2 = w^\\top \\Sigma\\, w' },
      { id: 'sml', after: 'k2s3', title: L('Security Market Line', 'Security market line'), slide: 'H1 · F.25', tex: 'E[r_i] = r_f + \\beta_i\\,(E[r_m] - r_f), \\qquad \\beta_m = 1, \; \\beta_{r_f} = 0', note: L('Alle Anlagen liegen auf der SML; nur systematisches Risiko wird entschädigt.', 'All assets lie on the SML; only systematic risk is rewarded.') },
      { id: 'betap', title: L('Portfoliobeta', 'Portfolio beta'), slide: 'H1 · F.22, 26', tex: '\\beta_p = \\sum_j \\alpha_j \\beta_j' },
      { id: 'regress', after: 'k2s4', title: L('Beta als Regressionskoeffizient', 'Beta as a regression coefficient'), slide: 'H1 · F.29', tex: 'r_{i,t} - r_{f,t} = \\alpha_i + \\beta_i\\,(r_{m,t} - r_{f,t}) + \\varepsilon_{i,t}', note: L('Meist 5 Jahre Monatsdaten gegen einen nationalen Index.', 'Usually 5 years of monthly data against a national index.') },
      { id: 'ke', after: 'k2s4', title: L('Kosten des Eigenkapitals (CAPM)', 'Cost of equity (CAPM)'), slide: 'H1 · F.28', tex: 'r_e = r_f + \\beta_e\\,(r_m - r_f)', note: L('Beispiel: $r_f = 3\\%$, Prämie 5 %, $\\beta = 1.14$ → 8.7 %.', 'Example: $r_f = 3\\%$, premium 5%, $\\beta = 1.14$ → 8.7%.') },
      { id: 'prac', after: 'k2s4', title: L('CAPM in der Praxis', 'CAPM in practice'), slide: 'H1 · F.29–30, 57–60', note: L('Beta per Regression der Überschussrenditen auf den Markt (oft 5 Jahre Monatsdaten). $r_f$: Laufzeit passend zu den Cash Flows (kurz: T-Bills, lang: Staatsanleihen). Marktrisikoprämie: Schätzungen ca. 3.5–5.5 %.', 'Beta from a regression of excess returns on the market (often 5 years of monthly data). $r_f$: match the maturity of the cash flows (short: T-bills, long: government bonds). Market risk premium: estimates roughly 3.5–5.5%.') },
      { id: 'apt', title: L('APT / Faktormodelle', 'APT / factor models'), slide: 'H1 · F.31–32', tex: 'r_i - r_f = \\sum_{k=1}^{K} \\beta_{i,k}\\,\\lambda_k', note: L('Fama-French: Markt, SMB (klein − gross), HML (Value − Growth), RMW (robust − schwach), CMA (konservativ − aggressiv).', 'Fama-French: market, SMB (small − big), HML (value − growth), RMW (robust − weak), CMA (conservative − aggressive).') },
      { id: 'ff5', after: 'k2s5', title: L('Fama-French-5-Faktor-Modell', 'Fama-French five-factor model'), slide: 'H1 · F.32–33', tex: 'R_i - R_f = a_i + b_i(R_M - R_f) + s_i\\,SMB + h_i\\,HML + r_i\\,RMW + c_i\\,CMA + e_i', note: L('Erwartete Rendite = $R_f$ + Summe (Ladung × Prämie). Coca-Cola: 0.24 % + 1.96 % = 2.2 %.', 'Expected return = $R_f$ + sum of (loading × premium). Coca-Cola: 0.24% + 1.96% = 2.2%.') },
    ],

    cards: [
      { id: 'k2c1', after: 'k2s1', q: L('Zwei Aktien, je 50 %: $\\sigma_1^2 = 0.04$, $\\sigma_2^2 = 0.09$, $\\sigma_{12} = 0.01$. Portfoliovarianz? (4 Dezimalstellen)', 'Two stocks, 50% each: $\\sigma_1^2 = 0.04$, $\\sigma_2^2 = 0.09$, $\\sigma_{12} = 0.01$. Portfolio variance? (4 decimals)'), a: 0.25 * 0.04 + 0.25 * 0.09 + 0.5 * 0.01, dec: 4, explain: '$0.25 \\cdot 0.04 + 0.25 \\cdot 0.09 + 2 \\cdot 0.25 \\cdot 0.01 = 0.0375$' },
      { id: 'k2c2', after: 'k2s2', q: L('Was bleibt vom Risiko eines gleichgewichteten Portfolios übrig, wenn N → ∞?', 'What remains of the risk of an equally weighted portfolio as N → ∞?'), options: [{ text: L('Die durchschnittliche Kovarianz', 'The average covariance'), ok: true }, { text: L('Die durchschnittliche Varianz geteilt durch N', 'The average variance divided by N'), ok: false }, { text: L('Nichts – das Risiko geht gegen null', 'Nothing – risk goes to zero'), ok: false }, { text: L('Die Varianz der riskantesten Aktie', 'The variance of the riskiest stock'), ok: false }] },
      { id: 'k2c3', after: 'k2s2', q: L('N = 10 Aktien, Ø-Varianz 0.08, Ø-Kovarianz 0.02. Portfoliovarianz?', 'N = 10 stocks, avg variance 0.08, avg covariance 0.02. Portfolio variance?'), a: 0.008 + 0.9 * 0.02, dec: 4, explain: '$0.08/10 + 0.9 \\cdot 0.02 = 0.026$' },
      { id: 'k2c4', after: 'k2s3', q: L('$r_f = 3\\%$, $r_m - r_f = 5\\%$, $\\beta = 1.2$. Erwartete Rendite nach CAPM? (in %)', '$r_f = 3\\%$, $r_m - r_f = 5\\%$, $\\beta = 1.2$. CAPM expected return? (in %)'), a: 9, unit: '%', explain: '$3 + 1.2 \\times 5 = 9\\%$' },
      { id: 'k2c5', after: 'k2s3', q: L('$Cov(r_i, r_m) = 0.03$, $Var(r_m) = 0.04$. Beta?', '$Cov(r_i, r_m) = 0.03$, $Var(r_m) = 0.04$. Beta?'), a: 0.75, explain: '$0.03/0.04 = 0.75$' },
      { id: 'k2c6', after: 'k2s3', q: L('Aktie A hat eine höhere Volatilität als Aktie B, aber ein tieferes Beta. Welche hat laut CAPM die höhere erwartete Rendite?', 'Stock A has higher volatility than stock B but a lower beta. Which has the higher expected return under the CAPM?'), options: [{ text: L('B – das höhere Beta zählt', 'B – the higher beta counts'), ok: true }, { text: L('A – mehr Gesamtrisiko verlangt mehr Rendite', 'A – more total risk requires more return'), ok: false }, { text: L('Hängt von der Korrelation von A und B ab', 'Depends on the correlation of A and B'), ok: false }], explain: L('Nur das Beta (systematisches Risiko) wird entschädigt – wie Exxon vs. General Mills.', 'Only beta (systematic risk) is rewarded – like Exxon vs. General Mills.') },
      { id: 'k2c7', after: 'k2s4', q: L('Portfolio: 50 % β = 0.4, 30 % β = 1.0, 20 % β = 1.5. Portfoliobeta?', 'Portfolio: 50% β = 0.4, 30% β = 1.0, 20% β = 1.5. Portfolio beta?'), a: 0.8, explain: '$0.2 + 0.3 + 0.3 = 0.8$' },
      { id: 'k2c8', after: 'k2s4', q: L('Welchen risikolosen Zins nimmst du für ein Projekt mit Cash Flows über 15 Jahre?', 'Which risk-free rate do you use for a project with cash flows over 15 years?'), options: [{ text: L('Rendite langfristiger Staatsanleihen', 'Yield on long-term government bonds'), ok: true }, { text: L('3-Monats-T-Bill, jährlich neu angepasst', '3-month T-bill, reset every year'), ok: false }, { text: L('Den Zins unseres langfristigen Bankkredits', 'The rate on our long-term bank loan'), ok: false }], explain: 'H1, F.57' },
      { id: 'k2c9', after: 'k2s5', q: L('Was misst der HML-Faktor im Fama-French-Modell?', 'What does the HML factor in the Fama-French model measure?'), options: [{ text: L('Value- minus Growth-Aktien (hohes vs. tiefes Buch-Markt-Verhältnis)', 'Value minus growth stocks (high vs. low book-to-market)'), ok: true }, { text: L('Aktien mit hohem minus tiefem Beta (High minus Low Beta)', 'Stocks with high minus low beta (High minus Low beta)'), ok: false }, { text: L('Firmen mit hoher minus tiefer Profitabilität (Gewinn/Buchwert)', 'Firms with high minus low profitability (earnings/book)'), ok: false }] },
    ],

    scenes: [
      {
        id: 'k2s1', title: L('Kurt ist in den Ferien', 'Kurt is on holiday'), kind: 'story', minutes: 12,
        blurb: L('Risiko & Rendite, Portfolio aus zwei Aktien', 'Risk & return, two-stock portfolio'),
        params: (R) => {
          const i = R.int(0, 5);
          let j = R.int(0, 4);
          if (j >= i) j++;
          return { i, j, w: R.pick([0.3, 0.4, 0.6, 0.7]) };
        },
        steps: [
          { t: 'narr', text: L('Montag, 08:30. In deinem Postfach: eine automatische Abwesenheitsnotiz.', 'Monday, 08:30. In your inbox: an automatic out-of-office reply.') },
          { t: 'say', who: 'kurt', text: L('Bin bis Ende Monat in den Ferien. Kapitalkosten bitte selbst berechnen. Die Excel-Datei liegt auf dem Desktop (irgendwo). Grüsse von den Malediven 🐠', "I'm on holiday until the end of the month. Please compute the cost of capital yourselves. The Excel file is on the desktop (somewhere). Greetings from the Maldives 🐠") },
          { t: 'say', who: 'dieter', text: L('Kein Problem! Wir nehmen einfach die Rendite der Aktien mit der höchsten Rendite. Mehr ist immer besser!', 'No problem! We just take the return of the stocks with the highest return. More is always better!') },
          {
            t: 'concept', title: L('Risiko und Rendite: die Daten', 'Risk and return: the data'), slide: L('H1 · Folien 11–12', 'H1 · slides 11–12'), unlock: 'rr',
            body: L('Jährliche Renditen 1926–2024 (arithm. Mittel / Standardabweichung):\n• Small Stocks: 22.7 % / 45.9 %\n• Medium Stocks: 14.3 % / 28.4 %\n• Large Stocks: 11.5 % / 18.8 %\n• US T-Bonds (20 J.): 5.6 % / 11.0 %\n• US T-Bills (3 M.): 3.7 % / 3.4 %\n• Inflation: 3.0 % / 3.9 %\n\nUm höhere Renditen zu erzielen, müssen Investoren mehr Risiko tragen. Risiko misst man mit Varianz bzw. Standardabweichung. Weil Investoren **diversifizieren** können, zählt für die Bewertung aber, wie eine Anlage mit dem Rest des Portfolios **kovariiert**.',
              'Annual returns 1926–2024 (arithmetic mean / standard deviation):\n• Small stocks: 22.7% / 45.9%\n• Medium stocks: 14.3% / 28.4%\n• Large stocks: 11.5% / 18.8%\n• US T-bonds (20y): 5.6% / 11.0%\n• US T-bills (3m): 3.7% / 3.4%\n• Inflation: 3.0% / 3.9%\n\nTo earn higher returns, investors must bear more risk. Risk is measured by variance or standard deviation. Because investors can **diversify**, what matters for pricing is how an asset **covaries** with the rest of the portfolio.'),
          },
          {
            t: 'choice', q: L('Dieter will die Rendite von Small Stocks (22.7 %) als Diskontsatz für alle Projekte. Was sagst du?', 'Dieter wants to use the small-stock return (22.7%) as the discount rate for all projects. What do you say?'),
            options: [
              { text: L('Gute Idee – ein hoher Satz ist vorsichtig und schützt vor Fehlinvestitionen.', 'Good idea – a high rate is prudent and protects against bad investments.'), ok: false, fb: L('Ein höherer Diskontsatz macht Projekte nicht rentabler – er lässt sie nur schlechter aussehen. Und 22.7 % gibt es nur mit 45.9 % Volatilität.', "A higher discount rate doesn't make projects more profitable – it just makes them look worse. And 22.7% only comes with 45.9% volatility.") },
              { text: L('Nein – der Diskontsatz muss zum **Risiko** des jeweiligen Projekts passen.', 'No – the discount rate must match the **risk** of each project.'), ok: true },
              { text: L('Nein – lieber den Durchschnitt aller Anlageklassen, also etwa 10 %.', 'No – better the average of all asset classes, about 10%.'), ok: false, fb: L('Auch ein Durchschnitt ist ein Satz für alles. Ein sicheres Projekt braucht einen tiefen, ein riskantes einen hohen Satz.', 'An average is still one rate for everything. A safe project needs a low rate, a risky one a high rate.') },
            ],
          },
          {
            t: 'concept', title: L('Portfolio aus zwei Aktien', 'Portfolio of two stocks'), slide: L('H1 · Folie 13', 'H1 · slide 13'), unlock: 'p2',
            body: L('Gewichte $w_1 + w_2 = 1$. Die Rendite ist der gewichtete Durchschnitt, die Varianz aber nicht:', 'Weights $w_1 + w_2 = 1$. The return is the weighted average, but the variance is not:'),
            tex: '\\begin{aligned} r_p &= w_1 r_1 + w_2 r_2 \\\\ \\sigma_p^2 &= w_1^2\\sigma_1^2 + w_2^2\\sigma_2^2 + 2 w_1 w_2 \\sigma_{12} \\end{aligned}',
            after: L('Die Varianz ist eine gewichtete Summe aus **Varianzen und Kovarianzen**. Solange die Korrelation unter 1 liegt, ist das Portfolio weniger riskant als der Durchschnitt seiner Teile.', 'The variance is a weighted sum of **variances and covariances**. As long as correlation is below 1, the portfolio is less risky than the average of its parts.'),
          },
          {
            t: 'worked', title: L('Boeing und Disney, je 50 %', 'Boeing and Disney, 50% each'), slide: L('H1 · Folie 17', 'H1 · slide 17'),
            intro: L('Aus Kurts Excel: $\\sigma^2_{Boeing} = 0.0685$, $\\sigma^2_{Disney} = 0.0652$, $\\sigma_{B,D} = 0.0273$.', "From Kurt's Excel: $\\sigma^2_{Boeing} = 0.0685$, $\\sigma^2_{Disney} = 0.0652$, $\\sigma_{B,D} = 0.0273$."),
            steps: [
              '$\\sigma_p^2 = 0.5^2 \\cdot 0.0685 + 0.5^2 \\cdot 0.0652 + 2 \\cdot 0.5 \\cdot 0.5 \\cdot 0.0273$',
              '$= 0.0171 + 0.0163 + 0.0137 = 0.0471$',
              L('$\\sigma_p = \\sqrt{0.0471} = 21.7\\%$ – weniger als Boeing (26.2 %) und Disney (25.5 %) allein.', '$\\sigma_p = \\sqrt{0.0471} = 21.7\\%$ – less than Boeing (26.2%) or Disney (25.5%) alone.'),
            ],
          },
          {
            t: 'num', q: (p) => L(`Pensionskassen-Test: ${G.f(p.w * 100, 0)} % **${STOCKS[p.i]}** und ${G.f((1 - p.w) * 100, 0)} % **${STOCKS[p.j]}**. Varianzen: $${G.n(COV[p.i][p.i], 4)}$ und $${G.n(COV[p.j][p.j], 4)}$, Kovarianz $${G.n(COV[p.i][p.j], 4)}$. Portfoliovarianz? (4 Dezimalstellen)`, `Pension fund test: ${G.f(p.w * 100, 0)}% **${STOCKS[p.i]}** and ${G.f((1 - p.w) * 100, 0)}% **${STOCKS[p.j]}**. Variances: $${G.n(COV[p.i][p.i], 4)}$ and $${G.n(COV[p.j][p.j], 4)}$, covariance $${G.n(COV[p.i][p.j], 4)}$. Portfolio variance? (4 decimals)`),
            a: pvar, dec: 4, tol: { rel: 0.01 }, xp: 12,
            hints: [L('Drei Terme: zwei gewichtete Varianzen und den Kovarianz-Term mal 2.', 'Three terms: two weighted variances and twice the covariance term.')],
            mistakes: [{ a: (p) => p.w * p.w * COV[p.i][p.i] + (1 - p.w) * (1 - p.w) * COV[p.j][p.j], tol: { rel: 0.005 }, fb: L('Der Kovarianz-Term $2 w_1 w_2 \\sigma_{12}$ fehlt.', 'The covariance term $2 w_1 w_2 \\sigma_{12}$ is missing.') }, { a: (p) => p.w * COV[p.i][p.i] + (1 - p.w) * COV[p.j][p.j], tol: { rel: 0.005 }, fb: L('Das ist der gewichtete Durchschnitt der Varianzen – die Gewichte müssen quadriert werden, und die Kovarianz fehlt.', 'That is the weighted average of variances – weights must be squared, and the covariance is missing.') }],
            explain: (p) => `$${p.w}^2 \\cdot ${COV[p.i][p.i]} + ${G.n(1 - p.w, 1)}^2 \\cdot ${COV[p.j][p.j]} + 2 \\cdot ${p.w} \\cdot ${G.n(1 - p.w, 1)} \\cdot ${COV[p.i][p.j]} = ${G.n(pvar(p), 4)}$`,
          },
          {
            t: 'num', q: L('Und die **Standardabweichung** des Portfolios? (in %, 1 Dezimalstelle)', 'And the portfolio **standard deviation**? (in %, 1 decimal)'), unit: '%', dec: 1,
            a: (p) => Math.sqrt(pvar(p)) * 100, tol: { abs: 0.15 }, xp: 6,
            explain: (p) => L(`$\\sqrt{${G.n(pvar(p), 4)}} = ${G.n(Math.sqrt(pvar(p)) * 100, 1)}\\%$. Zum Vergleich: gewichteter Durchschnitt der Einzel-Volatilitäten = ${G.f((p.w * Math.sqrt(COV[p.i][p.i]) + (1 - p.w) * Math.sqrt(COV[p.j][p.j])) * 100, 1)} %.`, `$\\sqrt{${G.n(pvar(p), 4)}} = ${G.n(Math.sqrt(pvar(p)) * 100, 1)}\\%$. For comparison: weighted average of the individual volatilities = ${G.f((p.w * Math.sqrt(COV[p.i][p.i]) + (1 - p.w) * Math.sqrt(COV[p.j][p.j])) * 100, 1)}%.`),
          },
          {
            t: 'choice', q: L('Wann wäre die Portfolio-Volatilität **gleich** dem gewichteten Durchschnitt der Einzel-Volatilitäten?', 'When would portfolio volatility **equal** the weighted average of the individual volatilities?'),
            options: [
              { text: L('Bei perfekter Korrelation (ρ = 1)', 'With perfect correlation (ρ = 1)'), ok: true },
              { text: L('Bei unkorrelierten Renditen (ρ = 0)', 'With uncorrelated returns (ρ = 0)'), ok: false, fb: L('Bei ρ = 0 ist der Diversifikationseffekt sogar besonders gross.', 'With ρ = 0 the diversification effect is particularly large.') },
              { text: L('Bei gleichen Gewichten (je 50 %)', 'With equal weights (50% each)'), ok: false, fb: L('Die Gewichte spielen keine Rolle – entscheidend ist die Korrelation. Nur bei ρ = 1 gibt es keinen Diversifikationseffekt.', "The weights don't matter – correlation does. Only at ρ = 1 is there no diversification effect.") },
              { text: L('Bei perfekt negativer Korrelation (ρ = −1)', 'With perfect negative correlation (ρ = −1)'), ok: false, fb: L('Bei ρ = −1 kann man das Risiko sogar ganz eliminieren – die Volatilität ist dann viel kleiner als der Durchschnitt.', 'At ρ = −1 risk can even be eliminated entirely – volatility is then far below the average.') },
            ],
            explain: L('Nur bei ρ = 1 gibt es keinen Diversifikationseffekt. Sonst gilt: Portfolios sind weniger riskant als ihre Bestandteile (H1, F.16).', 'Only with ρ = 1 is there no diversification benefit. Otherwise portfolios are less risky than their constituents (H1, slide 16).'),
          },
          { t: 'effect', icon: '📊', text: L('Du hast Kurts Excel gefunden (in einem Ordner namens «Neuer Ordner (7)»).', 'You found Kurt’s Excel (in a folder called "New folder (7)").'), effect: { trust: 2, xp: 5 } },
        ],
      },

      {
        id: 'k2s2', title: L('Mehr Aktien, weniger Sorgen', 'More stocks, fewer worries'), kind: 'story', minutes: 10,
        blurb: L('Diversifikation mit N Aktien, Marktrisiko', 'Diversification with N stocks, market risk'),
        params: (R) => ({ N: R.pick([5, 10, 20, 50]), v: R.pick([0.06, 0.08, 0.1]), c: R.pick([0.01, 0.015, 0.02]) }),
        steps: [
          { t: 'say', who: 'dieter', text: L('Zwei Aktien sind besser als eine. Dann sind tausend Aktien besser als zwei! Wir diversifizieren das Risiko einfach komplett weg!', 'Two stocks are better than one. So a thousand are better than two! We just diversify risk away completely!') },
          {
            t: 'concept', title: L('Varianz eines gleichgewichteten Portfolios', 'Variance of an equally weighted portfolio'), slide: L('H1 · Folien 14–16', 'H1 · slides 14–16'), unlock: 'pn',
            body: L('Mit $N$ Aktien gibt es $N$ Varianzen, aber $N(N-1)$ Kovarianzen. Bei Gewichten $1/N$:', 'With $N$ stocks there are $N$ variances but $N(N-1)$ covariances. With weights $1/N$:'),
            tex: '\\sigma_p^2 = \\frac{1}{N}\\,\\overline{\\sigma^2} + \\frac{N-1}{N}\\,\\overline{\\sigma_{ij}}',
            after: L('Für $N \\to \\infty$ verschwindet der Varianz-Term – übrig bleibt die **durchschnittliche Kovarianz**.', 'As $N \\to \\infty$ the variance term vanishes – what remains is the **average covariance**.'),
          },
          { t: 'widget', id: 'diversSlider', v: 0.063, c: 0.014, text: L('Kurts sechs Aktien haben eine Ø-Varianz von 0.063 und eine Ø-Kovarianz von 0.014. Schieb N nach rechts.', "Kurt's six stocks have an average variance of 0.063 and an average covariance of 0.014. Slide N to the right.") },
          {
            t: 'num', q: (p) => L(`Ein gleichgewichtetes Portfolio aus **N = ${p.N}** Aktien, Ø-Varianz ${p.v}, Ø-Kovarianz ${p.c}. Portfoliovarianz? (4 Dezimalstellen)`, `An equally weighted portfolio of **N = ${p.N}** stocks, avg variance ${p.v}, avg covariance ${p.c}. Portfolio variance? (4 decimals)`),
            a: nvar, dec: 4, tol: { rel: 0.01 }, xp: 10,
            mistakes: [{ a: (p) => p.v / p.N, fb: L('Die Kovarianzen fehlen – und die machen den Grossteil aus!', 'The covariances are missing – and they make up most of it!') }],
            explain: (p) => `$${p.v}/${p.N} + \\frac{${p.N - 1}}{${p.N}} \\cdot ${p.c} = ${G.n(nvar(p), 4)}$`,
          },
          {
            t: 'num', q: L('Wie hoch ist die Standardabweichung, wenn $N \\to \\infty$? (in %, 1 Dezimalstelle)', 'What is the standard deviation as $N \\to \\infty$? (in %, 1 decimal)'), unit: '%', dec: 1,
            a: (p) => Math.sqrt(p.c) * 100, tol: { abs: 0.15 }, xp: 8,
            mistakes: [{ a: 0, fb: L('Genau Dieters Irrtum: Die Kovarianzen lassen sich nicht wegdiversifizieren.', "Exactly Dieter's mistake: covariances cannot be diversified away.") }],
            explain: (p) => `$\\sqrt{${p.c}} = ${G.n(Math.sqrt(p.c) * 100, 1)}\\%$`,
          },
          {
            t: 'concept', title: L('Diversifizierbares vs. nicht diversifizierbares Risiko', 'Diversifiable vs. non-diversifiable risk'), slide: L('H1 · Folien 18–20', 'H1 · slides 18–20'), unlock: 'sys',
            body: L('• **Unsystematisches Risiko** (firmenspezifisch): verschwindet im diversifizierten Portfolio.\n• **Systematisches Risiko** (Marktrisiko): bleibt, weil sich alle Aktien mit der Wirtschaft bewegen.\n\nMit einer risikolosen Anlage wählen alle Investoren dasselbe riskante Portfolio – das **Tangentialportfolio** – und mischen es je nach Risikoappetit mit Leihen oder Anlegen zum risikolosen Satz.',
              '• **Unsystematic risk** (firm-specific): disappears in a diversified portfolio.\n• **Systematic risk** (market risk): remains because all stocks move with the economy.\n\nWith a risk-free asset, all investors choose the same risky portfolio – the **tangency portfolio** – and mix it with borrowing or lending at the risk-free rate according to their risk appetite.'),
          },
          {
            t: 'choice', q: L('Dieter: «Also können wir mit genug Aktien jedes Risiko eliminieren?»', 'Dieter: "So with enough stocks we can eliminate all risk?"'),
            options: [
              { text: L('Nein – das Marktrisiko (die Kovarianzen) bleibt.', 'No – market risk (the covariances) remains.'), ok: true, fb: L('Dieter murmelt etwas von «dann halt nur 999 Aktien».', 'Dieter mutters something about "only 999 stocks, then".') },
              { text: L('Ja – ab etwa 30 Aktien ist das Risiko praktisch weg.', 'Yes – from about 30 stocks risk is practically gone.'), ok: false, fb: L('Ab 30 Aktien ist das **diversifizierbare** Risiko grösstenteils weg – das Marktrisiko nicht.', 'From 30 stocks most **diversifiable** risk is gone – but not market risk.') },
              { text: L('Nein – die Varianzen der Einzelaktien bleiben.', 'No – the variances of the single stocks remain.'), ok: false, fb: L('Umgekehrt: Der Varianz-Term verschwindet mit $1/N$. Was bleibt, ist die durchschnittliche **Kovarianz** – das Marktrisiko.', 'The other way round: the variance term vanishes with $1/N$. What remains is the average **covariance** – market risk.') },
            ],
            explain: L('Nur wenn die Ø-Kovarianz null wäre, würde das Risiko ganz verschwinden (H1, F.15).', 'Only if the average covariance were zero would risk disappear completely (H1, slide 15).'),
          },
          { t: 'say', who: 'modi', text: L('Und jetzt die entscheidende Frage: Wenn sich firmenspezifisches Risiko gratis wegdiversifizieren lässt – wird der Markt dich dafür bezahlen?', 'And now the crucial question: if firm-specific risk can be diversified away for free – will the market pay you for bearing it?') },
          { t: 'effect', icon: '🧺', text: L('Du hast verstanden, warum man nicht alle Eier in einen Korb legt – und warum es trotzdem Eier-Risiko gibt.', "You understand why you don't put all eggs in one basket – and why egg risk remains anyway."), effect: { xp: 5 } },
        ],
      },

      {
        id: 'k2s3', title: L('CAPM und Beta', 'CAPM and beta'), kind: 'story', minutes: 12,
        blurb: L('Beta berechnen, CAPM-Rendite, nur Marktrisiko zählt', 'Compute beta, CAPM return, only market risk counts'),
        params: (R) => ({ vm: R.pick([0.03, 0.04, 0.05]), b: R.pick([0.6, 0.8, 1.2, 1.4, 1.6]), rf: R.pick([0.02, 0.03, 0.04]), mrp: R.pick([0.05, 0.06, 0.07]) }),
        steps: [
          {
            t: 'concept', title: 'Capital Asset Pricing Model', slide: L('H1 · Folien 21–25', 'H1 · slides 21–25'), unlock: 'capm',
            body: L('Wenn alle Investoren die Varianz minimieren und die erwartete Rendite maximieren, halten alle das Tangentialportfolio – das **Marktportfolio**. Dann gilt:', 'If all investors minimise variance and maximise expected return, everyone holds the tangency portfolio – the **market portfolio**. Then:'),
            tex: 'r_i = r_f + \\beta_i\\,(r_m - r_f), \\qquad \\beta_i = \\frac{Cov(r_i, r_m)}{Var(r_m)}',
            after: L('Beta misst den Beitrag einer Aktie zum Risiko des Marktportfolios. Grafisch liegen alle Anlagen auf der **Security Market Line (SML)**.', "Beta measures a stock's contribution to the risk of the market portfolio. Graphically, all assets lie on the **security market line (SML)**."),
          },
          {
            t: 'worked', title: L('Microsoft im Sechs-Aktien-Markt', 'Microsoft in the six-stock market'), slide: L('H1 · Folien 23–24', 'H1 · slides 23–24'),
            steps: [
              L('Marktgewichte: Boeing 5 %, Disney 10 %, Exxon 22.2 %, Gen Mills 1.7 %, GM 7.6 %, Microsoft 53.5 %. Marktvarianz: $Var(r_m) = w^\\top \\Sigma w = 0.0421$.', 'Market weights: Boeing 5%, Disney 10%, Exxon 22.2%, Gen Mills 1.7%, GM 7.6%, Microsoft 53.5%. Market variance: $Var(r_m) = w^\\top \\Sigma w = 0.0421$.'),
              L('Kovarianz Microsoft mit dem Markt: $\\sum_j w_j \\sigma_{MSFT,j} = 0.0641$', 'Covariance of Microsoft with the market: $\\sum_j w_j \\sigma_{MSFT,j} = 0.0641$'),
              '$\\beta_{MSFT} = 0.0641 / 0.0421 = 1.52$',
              L('Mit $r_f = 4.52\\%$ und $r_m - r_f = 12\\%$: $r_{MSFT} = 4.52\\% + 1.52 \\times 12\\% = 22.8\\%$', 'With $r_f = 4.52\\%$ and $r_m - r_f = 12\\%$: $r_{MSFT} = 4.52\\% + 1.52 \\times 12\\% = 22.8\\%$'),
            ],
          },
          {
            t: 'num', q: (p) => L(`Die Haju-Aktie hat eine Kovarianz mit dem Markt von ${G.n(p.b * p.vm, 3)}; die Marktvarianz beträgt ${p.vm}. **Beta**?`, `Haju stock has a covariance with the market of ${G.n(p.b * p.vm, 3)}; the market variance is ${p.vm}. **Beta**?`),
            a: (p) => +G.n(p.b * p.vm, 3) / p.vm, xp: 8,
            mistakes: [{ a: (p) => p.vm / +G.n(p.b * p.vm, 3), fb: L('Umgekehrt: Kovarianz geteilt durch Marktvarianz.', 'The other way round: covariance divided by market variance.') }],
            explain: (p) => `$\\beta = ${G.n(p.b * p.vm, 3)} / ${p.vm} = ${G.n(+G.n(p.b * p.vm, 3) / p.vm)}$`,
          },
          {
            t: 'num', q: (p) => L(`$r_f = ${G.n(p.rf * 100, 0)}\\%$, Marktrisikoprämie ${G.n(p.mrp * 100, 0)} %. Erwartete Rendite der Haju-Aktie nach CAPM? (in %)`, `$r_f = ${G.n(p.rf * 100, 0)}\\%$, market risk premium ${G.n(p.mrp * 100, 0)}%. CAPM expected return of Haju stock? (in %)`), unit: '%',
            a: (p) => (p.rf + (+G.n(p.b * p.vm, 3) / p.vm) * p.mrp) * 100, xp: 10,
            mistakes: [{ a: (p) => (p.rf + (+G.n(p.b * p.vm, 3) / p.vm) * (p.mrp - p.rf)) * 100, fb: L('Die Marktrisikoprämie ist schon $r_m - r_f$ – nicht nochmals $r_f$ abziehen.', 'The market risk premium is already $r_m - r_f$ – do not subtract $r_f$ again.') }],
            explain: (p) => `$${G.n(p.rf * 100, 0)}\\% + ${G.n(+G.n(p.b * p.vm, 3) / p.vm)} \\times ${G.n(p.mrp * 100, 0)}\\% = ${G.n((p.rf + (+G.n(p.b * p.vm, 3) / p.vm) * p.mrp) * 100)}\\%$`,
          },
          { t: 'say', who: 'dieter', text: L('Exxon schwankt mit 14.4 % Volatilität weniger als General Mills mit 17.8 %. Also muss General Mills die höhere Rendite bieten. Logisch!', 'Exxon, with 14.4% volatility, fluctuates less than General Mills with 17.8%. So General Mills must offer the higher return. Logical!') },
          {
            t: 'choice', q: L('Betas laut Kurts Datei: Exxon 0.31, General Mills 0.25. Welche Aktie hat laut CAPM die höhere erwartete Rendite?', "Betas from Kurt's file: Exxon 0.31, General Mills 0.25. Which stock has the higher CAPM expected return?"), slide: 'H1 · F.23',
            options: [
              { text: L('Exxon – höheres Beta', 'Exxon – higher beta'), ok: true, fb: L('Genau. General Mills hat zwar mehr Gesamtrisiko, aber viel davon ist firmenspezifisch und lässt sich wegdiversifizieren.', 'Exactly. General Mills has more total risk, but much of it is firm-specific and can be diversified away.') },
              { text: L('General Mills – höhere Volatilität', 'General Mills – higher volatility'), ok: false, who: 'modi', fb: L('Risiko, das man gratis loswerden kann, bezahlt niemand. Nur der Beitrag zum Marktrisiko – das Beta – wird entschädigt.', 'Nobody pays you for risk you can get rid of for free. Only the contribution to market risk – beta – is rewarded.') },
              { text: L('Beide gleich – die Betas sind fast gleich', 'Both equal – the betas are almost equal'), ok: false, fb: L('Fast gleich ist nicht gleich: Im CAPM steigt die erwartete Rendite linear mit dem Beta. 0.31 > 0.25.', 'Almost equal is not equal: in the CAPM expected return rises linearly with beta. 0.31 > 0.25.') },
            ],
            explain: L('$4.52\\% + 0.31 \\times 12\\% = 8.2\\%$ vs. $4.52\\% + 0.25 \\times 12\\% = 7.5\\%$. Im CAPM zählt nur das **systematische** Risiko.', '$4.52\\% + 0.31 \\times 12\\% = 8.2\\%$ vs. $4.52\\% + 0.25 \\times 12\\% = 7.5\\%$. In the CAPM only **systematic** risk counts.'),
          },
          {
            t: 'choice', q: L('Welche erwartete Rendite hat eine Anlage mit $\\beta = 0$?', 'What expected return does an asset with $\\beta = 0$ have?'),
            options: [{ text: L('Den risikolosen Zins $r_f$', 'The risk-free rate $r_f$'), ok: true }, { text: L('Null – ohne Risiko keine Prämie', 'Zero – no risk, no premium'), ok: false, fb: L('Keine Risikoprämie, richtig – aber es bleibt der Zeitwert des Geldes: $r_f$.', 'No risk premium, right – but the time value of money remains: $r_f$.') }, { text: L('Weniger als $r_f$, weil sie nicht schwankt', 'Less than $r_f$, because it does not fluctuate'), ok: false, fb: L('Bei $\\beta = 0$ sagt das CAPM genau $r_f$. Weniger als $r_f$ gäbe es nur bei negativem Beta (eine Versicherung gegen den Markt).', 'At $\\beta = 0$ the CAPM says exactly $r_f$. Less than $r_f$ only applies to a negative beta (insurance against the market).') }],
            explain: L('Die SML schneidet die y-Achse bei $r_f$. Das Marktportfolio selbst hat $\\beta = 1$.', 'The SML intercepts the y-axis at $r_f$. The market portfolio itself has $\\beta = 1$.'),
          },
          { t: 'effect', icon: '📈', text: L('Du kennst jetzt die wichtigste Formel des Kurses («Main model throughout the course»).', 'You now know the most important formula of the course ("main model throughout the course").'), effect: { trust: 3, xp: 5 } },
        ],
      },

      {
        id: 'k2s4', title: L('Portfoliobeta und die Praxis', 'Portfolio beta and practice'), kind: 'story', minutes: 12,
        blurb: L('Portfoliobeta, Beta schätzen, r_f und Marktrisikoprämie', 'Portfolio beta, estimating beta, r_f and the market risk premium'),
        params: (R) => {
          const w1 = R.pick([0.2, 0.3, 0.4, 0.5]);
          const w2 = R.pick([0.2, 0.3]);
          return { w: [w1, w2, +(1 - w1 - w2).toFixed(2)], b: [R.pick([0.41, 0.63, 1.14]), R.pick([0.31, 1.0]), R.pick([0.92, 1.52])], rf: R.pick([0.02, 0.03]), mrp: R.pick([0.05, 0.06]) };
        },
        steps: [
          { t: 'say', who: 'vreni', text: L('Hallo {name}! Ich bin zurück von der Kreuzfahrt. Mein Enkel sagt, ich soll mein Depot «auf Beta prüfen». Was ist ein Beta, und tut es weh?', "Hello {name}! I'm back from my cruise. My grandson says I should have my portfolio 'checked for beta'. What is a beta, and does it hurt?") },
          {
            t: 'concept', title: L('Beta eines Portfolios', 'Beta of a portfolio'), slide: L('H1 · Folien 22, 26–27', 'H1 · slides 22, 26–27'), unlock: 'betap',
            body: L('Weil die Kovarianz linear ist, ist das Portfoliobeta einfach der gewichtete Durchschnitt der Einzelbetas:', 'Because covariance is linear, the portfolio beta is simply the weighted average of the individual betas:'),
            tex: '\\beta_p = \\sum_j \\alpha_j \\beta_j',
          },
          {
            t: 'table', xp: 20,
            q: (p) => L(`Oma Vrenis Depot. Berechne die Beiträge zum Portfoliobeta und das Portfoliobeta (2 Dezimalstellen).`, `Grandma Vreni's portfolio. Compute the contributions to the portfolio beta and the portfolio beta (2 decimals).`),
            cols: [L('Aktie', 'Stock'), L('Gewicht', 'Weight'), 'Beta', L('Beitrag', 'Contribution')],
            rows: (p) => [
              { label: 'Boeing', cells: [p.w[0], p.b[0], { a: p.w[0] * p.b[0], tol: { abs: 0.006 } }] },
              { label: 'Exxon', cells: [p.w[1], p.b[1], { a: p.w[1] * p.b[1], tol: { abs: 0.006 } }] },
              { label: 'Microsoft', cells: [p.w[2], p.b[2], { a: p.w[2] * p.b[2], tol: { abs: 0.006 } }] },
              { label: L('Portfolio', 'Portfolio'), cells: [1, '', { a: p.w[0] * p.b[0] + p.w[1] * p.b[1] + p.w[2] * p.b[2], tol: { abs: 0.011 } }] },
            ],
            hints: [L('Beitrag = Gewicht × Beta. Portfoliobeta = Summe der Beiträge.', 'Contribution = weight × beta. Portfolio beta = sum of contributions.')],
          },
          {
            t: 'num', q: (p) => L(`$r_f = ${G.n(p.rf * 100, 0)}\\%$, $r_m - r_f = ${G.n(p.mrp * 100, 0)}\\%$. Welche Rendite darf Vreni von ihrem Depot erwarten? (in %)`, `$r_f = ${G.n(p.rf * 100, 0)}\\%$, $r_m - r_f = ${G.n(p.mrp * 100, 0)}\\%$. What return can Vreni expect from her portfolio? (in %)`), unit: '%',
            a: (p) => (p.rf + (p.w[0] * p.b[0] + p.w[1] * p.b[1] + p.w[2] * p.b[2]) * p.mrp) * 100, tol: { abs: 0.06 }, xp: 8,
            explain: (p) => `$${G.n(p.rf * 100, 0)}\\% + ${G.n(p.w[0] * p.b[0] + p.w[1] * p.b[1] + p.w[2] * p.b[2])} \\times ${G.n(p.mrp * 100, 0)}\\% = ${G.n((p.rf + (p.w[0] * p.b[0] + p.w[1] * p.b[1] + p.w[2] * p.b[2]) * p.mrp) * 100)}\\%$`,
          },
          {
            t: 'concept', title: L('Beta in der Praxis schätzen', 'Estimating beta in practice'), slide: L('H1 · Folien 29–30', 'H1 · slides 29–30'),
            body: L('Beta ist ein **Regressionskoeffizient**: Überschussrendite der Aktie auf Überschussrendite des Marktes regressieren. Umfrage unter Bewertungsprofis (Mukhlynina & Nyborg): ca. 50 % rechnen Betas selbst, meist mit **Monatsrenditen** über **5 Jahre** gegen einen nationalen Index; sonst Bloomberg (56 % der publizierten Quellen).', 'Beta is a **regression coefficient**: regress the stock’s excess return on the market’s excess return. Survey of valuation professionals (Mukhlynina & Nyborg): about 50% compute betas in-house, mostly with **monthly returns** over **5 years** against a national index; otherwise Bloomberg (56% of published sources).'),
          },
          {
            t: 'choice', q: L('Haju bewertet ein Werk mit Cash Flows über 20 Jahre. Welchen risikolosen Zins nimmst du für das CAPM?', 'Haju is valuing a plant with cash flows over 20 years. Which risk-free rate do you use in the CAPM?'), slide: 'H1 · F.57, 59',
            options: [
              { text: L('Rendite langfristiger Staatsanleihen', 'Yield on long-term government bonds'), ok: true, fb: L('Richtig: Die Laufzeit des risikolosen Zinses sollte zu den Cash Flows passen. Das machen auch 70 % der befragten Profis.', 'Correct: the maturity of the risk-free rate should match the cash flows. 70% of the surveyed professionals do the same.') },
              { text: L('Die 3-Monats-T-Bill – die ist wirklich risikolos', 'The 3-month T-bill – it is truly risk-free'), ok: false, fb: L('T-Bills passen zu kurzfristigen Cash Flows, nicht zu einem 20-Jahres-Projekt.', 'T-bills fit short-term cash flows, not a 20-year project.') },
              { text: L('Den Zins unseres 20-jährigen Bankkredits', 'The rate on our 20-year bank loan'), ok: false, fb: L('Der Bankzins enthält eine Kreditrisikoprämie – er ist nicht risikolos.', 'The bank rate contains a credit risk premium – it is not risk-free.') },
            ],
          },
          {
            t: 'choice', q: L('Und die Marktrisikoprämie $r_m - r_f$? Welche Grössenordnung ist laut Umfragen üblich?', 'And the market risk premium $r_m - r_f$? What order of magnitude is common according to surveys?'), slide: 'H1 · F.57–60',
            options: [
              { text: L('Etwa 3.5–5.5 %', 'About 3.5–5.5%'), ok: true },
              { text: L('Etwa 12 %', 'About 12%'), ok: false, fb: L('12 % war die Annahme im Lehrbuch-Beispiel – deutlich zu hoch für die Praxis.', '12% was the assumption in the textbook example – far too high for practice.') },
              { text: L('Etwa 0.5–1 %', 'About 0.5–1%'), ok: false, fb: L('Das wäre eher die Grössenordnung eines realen risikolosen Zinses. Die befragten Profis nehmen 3.5–5.5 %.', 'That is more the size of a real risk-free rate. The surveyed professionals use 3.5–5.5%.') },
              { text: L('Etwa 7–9 %', 'About 7–9%'), ok: false, fb: L('Zu hoch – das wäre eher die gesamte erwartete Marktrendite, nicht die Prämie über $r_f$.', 'Too high – that is more like the total expected market return, not the premium over $r_f$.') },
            ],
            explain: L('Welch (2000): 5 %; Donaldson et al. (2010): 3.5 %; Mukhlynina & Nyborg (2020): 5.4 %; CFA Institute (2023): 4 %. Historische Durchschnitte (1926–2024) liegen höher (ca. 7–9 % über T-Bills).', 'Welch (2000): 5%; Donaldson et al. (2010): 3.5%; Mukhlynina & Nyborg (2020): 5.4%; CFA Institute (2023): 4%. Historical averages (1926–2024) are higher (about 7–9% over T-bills).'),
          },
          { t: 'say', who: 'vreni', text: L('Also ein Beta tut nicht weh. Es sagt nur, wie stark mein Depot mit dem Markt mitschwingt. Wie beim Tanzen!', "So a beta doesn't hurt. It just says how strongly my portfolio swings with the market. Like dancing!") },
          { t: 'effect', icon: '💃', text: L('Oma Vreni ist zufrieden und empfiehlt dich im Seniorenturnverein weiter.', 'Grandma Vreni is pleased and recommends you at her seniors’ gym club.'), effect: { trust: 2, xp: 5 } },
        ],
      },

      {
        id: 'k2s5', title: L('Fama-French bei Coca-Cola', 'Fama-French at Coca-Cola'), kind: 'story', minutes: 10,
        blurb: L('APT, Faktormodelle, Vergleich mit dem CAPM', 'APT, factor models, comparison with the CAPM'),
        steps: [
          { t: 'say', who: 'kredit', text: L('Frau Kredit hier. Unsere Analysten verwenden für Getränkehersteller kein CAPM mehr, sondern **fünf Faktoren**. Ich dachte, das interessiert Sie.', 'Frau Kredit here. Our analysts no longer use the CAPM for beverage makers but **five factors**. I thought you might be interested.') },
          {
            t: 'concept', title: L('Arbitrage Pricing Theory und Faktormodelle', 'Arbitrage pricing theory and factor models'), slide: L('H1 · Folien 31–32', 'H1 · slides 31–32'), unlock: 'apt',
            body: L('Die APT nimmt an: (i) Renditen folgen einem Faktormodell, (ii) keine Arbitrage, (iii) firmenspezifisches Risiko ist wegdiversifizierbar. Dann hängt die Risikoprämie von den Sensitivitäten zu den Faktoren ab:', 'The APT assumes: (i) returns follow a factor model, (ii) no arbitrage, (iii) firm-specific risk can be diversified away. Then the risk premium depends on the sensitivities to the factors:'),
            tex: 'r_i - r_f = \\sum_k \\beta_{i,k}\\,\\lambda_k',
            after: L('**Fama-French 5-Faktor-Modell:** Markt $(R_M - R_f)$, SMB (small minus big), HML (high minus low book-to-market: Value − Growth), RMW (robust minus weak profitability), CMA (conservative minus aggressive investment).', '**Fama-French 5-factor model:** market $(R_M - R_f)$, SMB (small minus big), HML (high minus low book-to-market: value − growth), RMW (robust minus weak profitability), CMA (conservative minus aggressive investment).'),
          },
          {
            t: 'table', xp: 18, slide: 'H1 · F.33',
            q: L('Coca-Cola (Februar 2017): Berechne die Produkte aus Faktorladung × Prämie (in %) und deren Summe.', 'Coca-Cola (February 2017): compute the products of factor loading × premium (in %) and their sum.'),
            cols: ['', L('Prämie (%)', 'Premium (%)'), L('Ladung', 'Loading'), L('Produkt', 'Product')],
            rows: [
              { label: L('Markt', 'Market'), cells: [6.62, 0.56, { a: 0.56 * 6.62, tol: { abs: 0.011 } }] },
              { label: 'SMB', cells: [3.79, 0.16, { a: 0.16 * 3.79, tol: { abs: 0.011 } }] },
              { label: 'HML', cells: [5.04, -0.16, { a: -0.16 * 5.04, tol: { abs: 0.011 } }] },
              { label: 'RMW', cells: [3.18, 0.34, { a: 0.34 * 3.18, tol: { abs: 0.011 } }] },
              { label: 'CMA', cells: [4.02, -0.67, { a: -0.67 * 4.02, tol: { abs: 0.011 } }] },
              { label: L('Summe', 'Sum'), cells: ['', '', { a: 0.56 * 6.62 + 0.16 * 3.79 - 0.16 * 5.04 + 0.34 * 3.18 - 0.67 * 4.02, tol: { abs: 0.06 } }] },
            ],
            explain: L('Auf der Folie werden gerundete Produkte (3.73, 0.62, −0.80, 1.09, −2.69) zu 1.96 % addiert.', 'The slide adds the rounded products (3.73, 0.62, −0.80, 1.09, −2.69) to 1.96%.'),
          },
          {
            t: 'num', q: L('Mit $r_f = 0.24\\%$: Kosten des Eigenkapitals von Coca-Cola nach **Fama-French**? (in %)', 'With $r_f = 0.24\\%$: Coca-Cola’s cost of equity according to **Fama-French**? (in %)'), unit: '%',
            a: 0.24 + 1.96, tol: { abs: 0.1 }, xp: 6, explain: '$0.24\\% + 1.96\\% = 2.2\\%$',
          },
          {
            t: 'num', q: L('Und nach dem **CAPM** mit $\\beta = 0.54$ und Marktprämie 6.62 %? (in %)', 'And according to the **CAPM** with $\\beta = 0.54$ and market premium 6.62%? (in %)'), unit: '%',
            a: 0.24 + 0.54 * 6.62, tol: { abs: 0.05 }, xp: 6, explain: '$0.24\\% + 0.54 \\times 6.62\\% = 3.8\\%$',
          },
          {
            t: 'reflect', xp: 10,
            q: L('Warum liefert Fama-French für Coca-Cola eine deutlich tiefere Rendite als das CAPM? Und welches Modell nutzen Praktiker?', 'Why does Fama-French give Coca-Cola a much lower required return than the CAPM? And which model do practitioners use?'),
            model: L('Coca-Cola hat eine stark **negative CMA-Ladung** (−0.67): Die Aktie verhält sich wie eine «aggressiv investierende» Firma, und dieser Faktor hat eine positive Prämie – das senkt die erwartete Rendite um 2.69 %-Punkte. Die positive RMW-Ladung (Profitabilität) erhöht sie wieder etwas.\n\nIn der Praxis dominiert trotzdem das **CAPM**: Laut Umfrage verwenden es 87 % der Profis zumindest teilweise, Fama-French nur 24 % (H1, F.34, 59).', 'Coca-Cola has a strongly **negative CMA loading** (−0.67): the stock behaves like an "aggressively investing" firm, and this factor carries a positive premium – which lowers the expected return by 2.69 percentage points. The positive RMW loading (profitability) raises it somewhat.\n\nIn practice the **CAPM** still dominates: according to the survey, 87% of professionals use it at least sometimes, Fama-French only 24% (H1, slides 34, 59).'),
          },
          { t: 'say', who: 'kredit', text: L('Interessant. Ich bleibe dann wohl beim CAPM. Fünf Faktoren sind mir zu viele Formulare.', "Interesting. I think I'll stick with the CAPM. Five factors means too many forms.") },
          { t: 'effect', icon: '🥤', text: L('Faktormodelle verstanden. Dieter will jetzt einen «Widget-Faktor» erfinden.', 'Factor models understood. Dieter now wants to invent a "widget factor".'), effect: { xp: 5 } },
        ],
      },

      {
        id: 'k2s6', title: L('Boss: Der Analysten-Call', 'Boss: The analyst call'), kind: 'boss', minutes: 15,
        blurb: L('Hedgy McFund testet dein CAPM-Wissen', 'Hedgy McFund tests your CAPM knowledge'),
        params: (R) => {
          const i = R.int(0, 5);
          return {
            w: [R.pick([0.4, 0.5, 0.6]), 0], b: [R.pick([0.8, 0.9, 1.1]), R.pick([1.3, 1.5, 1.8])], i,
            rf: R.pick([0.02, 0.025, 0.03]), mrp: R.pick([0.045, 0.05, 0.055]), sd: R.pick([0.35, 0.4, 0.45]),
          };
        },
        steps: [
          { t: 'narr', text: L('Donnerstag, 16:00. Telefonkonferenz mit Investoren. Eine Stimme mit sehr viel Hall meldet sich.', 'Thursday, 16:00. Investor conference call. A voice with a lot of echo speaks up.') },
          { t: 'say', who: 'hedgy', text: L('Hedgy McFund, McFund Capital. Ich halte 4.9 % an Haju. Ich will wissen, ob Sie Ihre Kapitalkosten im Griff haben. Drei Fragen. Keine Ausreden.', 'Hedgy McFund, McFund Capital. I own 4.9% of Haju. I want to know whether you have your cost of capital under control. Three questions. No excuses.') },
          { t: 'say', who: 'hedgy', text: (p) => L(`Frage 1: Haju hat zwei Sparten. **Widgets** (${G.f(p.w[0] * 100, 0)} % des Werts, Beta ${p.b[0]}) und **Smart-Widgets** (Rest, Beta ${p.b[1]}). Risikoloser Zins ${G.f(p.rf * 100, 1)} %, Marktrisikoprämie ${G.f(p.mrp * 100, 1)} %.`, `Question 1: Haju has two divisions. **Widgets** (${G.f(p.w[0] * 100, 0)}% of value, beta ${p.b[0]}) and **Smart Widgets** (the rest, beta ${p.b[1]}). Risk-free rate ${G.f(p.rf * 100, 1)}%, market risk premium ${G.f(p.mrp * 100, 1)}%.`) },
          {
            t: 'num', boss: true, q: L('Wie gross ist das Beta der **gesamten Haju AG**?', 'What is the beta of **Haju AG as a whole**?'),
            a: (p) => p.w[0] * p.b[0] + (1 - p.w[0]) * p.b[1], xp: 10,
            mistakes: [{ a: (p) => (p.b[0] + p.b[1]) / 2, fb: L('Ungewichteter Durchschnitt – die Sparten sind nicht gleich gross.', 'Unweighted average – the divisions are not the same size.') }],
            explain: (p) => `$${p.w[0]} \\times ${p.b[0]} + ${G.n(1 - p.w[0], 1)} \\times ${p.b[1]} = ${G.n(p.w[0] * p.b[0] + (1 - p.w[0]) * p.b[1])}$`,
          },
          {
            t: 'num', boss: true, q: L('Welche Rendite verlangen Investoren von der Haju-Aktie? (in %)', 'What return do investors require on Haju stock? (in %)'), unit: '%',
            a: (p) => (p.rf + (p.w[0] * p.b[0] + (1 - p.w[0]) * p.b[1]) * p.mrp) * 100, tol: { abs: 0.06 }, xp: 10,
            explain: (p) => `$${G.n(p.rf * 100, 1)}\\% + ${G.n(p.w[0] * p.b[0] + (1 - p.w[0]) * p.b[1])} \\times ${G.n(p.mrp * 100, 1)}\\% = ${G.n((p.rf + (p.w[0] * p.b[0] + (1 - p.w[0]) * p.b[1]) * p.mrp) * 100)}\\%$`,
          },
          {
            t: 'choice', boss: true, q: (p) => L(`Frage 2: «Sie planen ein neues Smart-Widget-Werk. Verwenden Sie dafür die ${G.f((p.rf + (p.w[0] * p.b[0] + (1 - p.w[0]) * p.b[1]) * p.mrp) * 100, 2)} % der Gesamtfirma?»`, `Question 2: "You are planning a new Smart Widget plant. Do you use the company-wide ${G.f((p.rf + (p.w[0] * p.b[0] + (1 - p.w[0]) * p.b[1]) * p.mrp) * 100, 2)}% for it?"`),
            options: (p) => [
              { text: L(`Nein – ${G.f((p.rf + p.b[1] * p.mrp) * 100, 2)} %, das Risiko der Smart-Widget-Sparte.`, `No – ${G.f((p.rf + p.b[1] * p.mrp) * 100, 2)}%, the risk of the Smart Widget division.`), ok: true, fb: L('Hedgy grunzt zustimmend. Das ist sein freundlichstes Geräusch.', 'Hedgy grunts in agreement. That is his friendliest noise.') },
              { text: L('Ja – das Werk wird ja aus der Gesamtfirma finanziert.', 'Yes – the plant is financed by the firm as a whole.'), ok: false, fb: L('Dann würden Sie riskante Projekte zu billig und sichere zu teuer bewerten. Jedes Projekt braucht den Satz für **sein** Risiko.', 'Then you would value risky projects too cheaply and safe ones too expensively. Each project needs the rate for **its** risk.') },
            ],
            explain: L('Der Diskontsatz hängt am Risiko des **Projekts**, nicht der Firma (H1, F.4, 34). In Kapitel 3 lernst du, wie man das mit Vergleichsfirmen macht.', 'The discount rate depends on the risk of the **project**, not the firm (H1, slides 4, 34). In chapter 3 you learn how to do this with comparable firms.'),
          },
          { t: 'say', who: 'hedgy', text: (p) => L(`Frage 3: Ihr neues Werk steht in einem Land mit chaotischer Politik. Die Cash Flows haben eine Volatilität von ${G.f(p.sd * 100, 0)} %! Da muss der Diskontsatz doch bei 20 % liegen!`, `Question 3: your new plant is in a country with chaotic politics. The cash flows have a volatility of ${G.f(p.sd * 100, 0)}%! The discount rate must surely be 20%!`) },
          {
            t: 'reflect', boss: true, xp: 14,
            q: L('Was antwortest du Hedgy? Muss die hohe Volatilität in den Diskontsatz?', 'What do you answer Hedgy? Does the high volatility have to go into the discount rate?'),
            model: L('**Nicht automatisch.** Im CAPM wird nur das **systematische** Risiko (Beta) bezahlt. Wenn die politische Unsicherheit firmen- bzw. länderspezifisch ist und nicht mit dem Weltmarkt kovariiert, können gut diversifizierte Investoren sie wegdiversifizieren – sie verlangen dafür keine Prämie.\n\nRichtig ist: (1) die **erwarteten** Cash Flows sauber schätzen (inkl. Wahrscheinlichkeit schlechter Szenarien), (2) mit dem Satz für das **Beta** des Projekts diskontieren. Hohe Volatilität ≠ hohes Beta (vgl. Exxon vs. General Mills).', '**Not automatically.** In the CAPM only **systematic** risk (beta) is priced. If the political uncertainty is firm- or country-specific and does not covary with the world market, well-diversified investors can diversify it away – they demand no premium for it.\n\nThe right approach: (1) estimate the **expected** cash flows properly (including the probability of bad scenarios), (2) discount at the rate for the project’s **beta**. High volatility ≠ high beta (cf. Exxon vs. General Mills).'),
          },
          { t: 'say', who: 'hedgy', text: L('Hmpf. Sie sind besser als Ihr Vorgänger. Der hat «Bauchgefühl» als Diskontsatz angegeben. Ich behalte Sie im Auge, {name}.', "Hmph. You're better than your predecessor. He gave 'gut feeling' as the discount rate. I'll keep an eye on you, {name}.") },
          { t: 'effect', icon: '🦈', text: L('Der Analysten-Call war ein Erfolg. Der Aktienkurs steigt leicht.', 'The analyst call was a success. The share price rises slightly.'), effect: { value: 15, trust: 8, xp: 20 } },
          { t: 'say', who: 'dieter', text: L('{name}! Grossartig! Und weisst du, was noch grossartiger wäre? **Schulden!** Die Bank gibt uns Geld zu 4 %, und unsere Aktionäre wollen 10 %. Wenn wir nur noch Schulden machen, sparen wir 6 %!', "{name}! Brilliant! And you know what would be even more brilliant? **Debt!** The bank gives us money at 4% and our shareholders want 10%. If we only use debt, we save 6%!") },
          { t: 'say', who: 'miller', text: L('Oh, oh. Das ist mein Stichwort. Bis nächste Woche.', "Uh-oh. That's my cue. See you next week.") },
        ],
      },
    ],

    side: [
      {
        id: 'k2n1', title: L('Die Effizienzgrenze', 'The efficient frontier'), kind: 'side', minutes: 8,
        blurb: L('Tangentialportfolio, Leihen und Anlegen', 'Tangency portfolio, borrowing and lending'),
        params: (R) => ({ rf: R.pick([0.02, 0.03]), rt: R.pick([0.08, 0.09, 0.1]), st: R.pick([0.15, 0.18, 0.2]), x: R.pick([0.5, 1.5]) }),
        steps: [
          {
            t: 'concept', title: L('Kombination aus Tangentialportfolio und risikoloser Anlage', 'Combining the tangency portfolio and the risk-free asset'), slide: L('H1 · Folien 19–21', 'H1 · slides 19–21'),
            body: L('Investiert man den Anteil $x$ ins Tangentialportfolio T und $1-x$ risikolos (bei $x > 1$: Leihen), dann gilt:', 'If you invest a fraction $x$ in the tangency portfolio T and $1-x$ risk-free (with $x > 1$: borrowing), then:'),
            tex: 'r_p = (1-x)\\,r_f + x\\,r_T, \\qquad \\sigma_p = x\\,\\sigma_T',
            after: L('Alle effizienten Portfolios liegen auf der Geraden durch $r_f$ und T. Wer vorsichtig ist, legt teilweise risikolos an; wer mutig ist, leiht und investiert mehr als 100 % in T.', 'All efficient portfolios lie on the line through $r_f$ and T. Cautious investors lend part of their money risk-free; bold ones borrow and invest more than 100% in T.'),
          },
          {
            t: 'num', q: (p) => L(`$r_f = ${G.n(p.rf * 100, 0)}\\%$, Tangentialportfolio: $r_T = ${G.n(p.rt * 100, 0)}\\%$, $\\sigma_T = ${G.n(p.st * 100, 0)}\\%$. Lio investiert **${G.n(p.x * 100, 0)} %** seines Vermögens in T. Erwartete Rendite? (in %)`, `$r_f = ${G.n(p.rf * 100, 0)}\\%$, tangency portfolio: $r_T = ${G.n(p.rt * 100, 0)}\\%$, $\\sigma_T = ${G.n(p.st * 100, 0)}\\%$. Lio invests **${G.n(p.x * 100, 0)}%** of his wealth in T. Expected return? (in %)`), unit: '%',
            a: (p) => ((1 - p.x) * p.rf + p.x * p.rt) * 100, xp: 8,
            explain: (p) => `$(1 - ${p.x}) \\cdot ${G.n(p.rf * 100, 0)}\\% + ${p.x} \\cdot ${G.n(p.rt * 100, 0)}\\% = ${G.n(((1 - p.x) * p.rf + p.x * p.rt) * 100)}\\%$`,
          },
          {
            t: 'num', q: L('Und die Standardabweichung? (in %)', 'And the standard deviation? (in %)'), unit: '%',
            a: (p) => p.x * p.st * 100, xp: 6,
            explain: (p) => `$${p.x} \\times ${G.n(p.st * 100, 0)}\\% = ${G.n(p.x * p.st * 100)}\\%$`,
          },
          {
            t: 'choice', q: L('Warum halten im CAPM alle Investoren dasselbe riskante Portfolio?', 'Why do all investors hold the same risky portfolio in the CAPM?'),
            options: [
              { text: L('Weil die Gerade durch $r_f$ und T alles dominiert; den Risikoappetit regelt der Anteil x.', 'Because the line through $r_f$ and T dominates; risk appetite is set via the fraction x.'), ok: true },
              { text: L('Weil das Minimum-Varianz-Portfolio für jeden Investor das effizienteste ist.', 'Because the minimum-variance portfolio is the most efficient one for every investor.'), ok: false, fb: L('Das Minimum-Varianz-Portfolio hat zwar das kleinste Risiko, aber nicht die beste Sharpe Ratio. Alle halten das **Tangentialportfolio** T.', 'The minimum-variance portfolio has the lowest risk, but not the best Sharpe ratio. Everyone holds the **tangency portfolio** T.') },
              { text: L('Weil alle Investoren dieselbe Risikoaversion haben und dasselbe Risiko wollen.', 'Because all investors have the same risk aversion and want the same risk.'), ok: false, fb: L('Nein – die Risikopräferenzen unterscheiden sich, aber das riskante Portfolio ist trotzdem dasselbe.', 'No – risk preferences differ, but the risky portfolio is still the same.') },
            ],
            explain: L('Wenn alle dasselbe riskante Portfolio halten, muss es das **Marktportfolio** sein – Grundlage des CAPM (H1, F.21).', 'If everyone holds the same risky portfolio, it must be the **market portfolio** – the foundation of the CAPM (H1, slide 21).'),
          },
          { t: 'effect', icon: '📐', text: L('Nebenquest erledigt.', 'Side quest complete.'), effect: { xp: 10 } },
        ],
      },
    ],

    exam: [
      {
        id: 'k2e1', title: L('Folien-Check: Portfolio & CAPM', 'Slide check: portfolio & CAPM'), kind: 'exam', minutes: 8,
        blurb: L('Beispiele aus H1, Folien 17, 23, 26, 28', 'Examples from H1, slides 17, 23, 26, 28'),
        steps: [
          { t: 'num', q: L('Gleichgewichtetes Portfolio aus Boeing ($\\sigma^2 = 0.0685$) und Disney ($\\sigma^2 = 0.0652$), $\\sigma_{BD} = 0.0273$. Varianz? (4 Dezimalstellen)', 'Equally weighted portfolio of Boeing ($\\sigma^2 = 0.0685$) and Disney ($\\sigma^2 = 0.0652$), $\\sigma_{BD} = 0.0273$. Variance? (4 decimals)'), a: 0.047075, dec: 4, tol: { abs: 0.0002 }, xp: 8, explain: '$0.0171 + 0.0163 + 0.0137 = 0.0471$' },
          { t: 'num', q: L('$\\beta_{MSFT} = 1.52$, $r_f = 4.52\\%$, $r_m - r_f = 12\\%$. Erwartete Rendite? (in %)', '$\\beta_{MSFT} = 1.52$, $r_f = 4.52\\%$, $r_m - r_f = 12\\%$. Expected return? (in %)'), a: 4.52 + 1.52 * 12, unit: '%', tol: { abs: 0.06 }, xp: 6, explain: '$4.52 + 1.52 \\times 12 = 22.8\\%$' },
          { t: 'num', q: L('Portfolio: 50 % Boeing (β = 0.41), 30 % Exxon (β = 0.31), 20 % Microsoft (β = 1.52). Portfoliobeta? (3 Dezimalstellen)', 'Portfolio: 50% Boeing (β = 0.41), 30% Exxon (β = 0.31), 20% Microsoft (β = 1.52). Portfolio beta? (3 decimals)'), a: 0.602, dec: 3, xp: 6, explain: '$0.205 + 0.093 + 0.304 = 0.602$' },
          { t: 'num', q: L('Boeing mit β = 1.14, $r_f = 3\\%$, $r_m - r_f = 5\\%$. Kosten des Eigenkapitals? (in %)', 'Boeing with β = 1.14, $r_f = 3\\%$, $r_m - r_f = 5\\%$. Cost of equity? (in %)'), a: 8.7, unit: '%', tol: { abs: 0.02 }, xp: 6, explain: '$3 + 1.14 \\times 5 = 8.7\\%$' },
          {
            t: 'reflect', xp: 10, q: L('H1, Folie 34: «You are asked to use the CAPM to calculate the cost of capital for a project you are considering. How do you proceed?»', 'H1, slide 34: "You are asked to use the CAPM to calculate the cost of capital for a project you are considering. How do you proceed?"'),
            model: L('1. **Risiko des Projekts** bestimmen, nicht der ganzen Firma: Beta schätzen – meist über **Vergleichsfirmen** derselben Branche (Kapitel 3: Asset-Betas, also um die Verschuldung bereinigt).\n2. **Risikolosen Zins** passend zur Laufzeit der Cash Flows wählen.\n3. **Marktrisikoprämie** schätzen (ca. 3.5–5.5 %).\n4. $r = r_f + \\beta (r_m - r_f)$ und damit die erwarteten (all-equity) Cash Flows diskontieren.', '1. Determine the **project’s risk**, not the whole firm’s: estimate beta – usually from **comparable firms** in the same industry (chapter 3: asset betas, i.e. adjusted for leverage).\n2. Choose the **risk-free rate** matching the maturity of the cash flows.\n3. Estimate the **market risk premium** (about 3.5–5.5%).\n4. $r = r_f + \\beta (r_m - r_f)$, and discount the expected (all-equity) cash flows at it.'),
          },
        ],
      },
    ],
  });
})(window.GAME);
