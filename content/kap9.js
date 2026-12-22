/* Kapitel 9 – Optionen
 * Handout 6a (Calls und Puts, Binomialmodell, Replikation, Arbitrage, risikoneutrale Wahrscheinlichkeiten,
 * Put-Call-Parität, Black-Scholes, vorzeitige Ausübung) + Problem Set 7 */
(function (G) {
  const L = G.L;
  const pc = (x, d) => G.pc(x, d);
  const n = (x, d = 2) => G.n(x, d);

  // Standardnormalverteilung N(x) über eine erfc-Näherung (Fehler < 1.2e-7)
  const Nd = (x) => {
    const z = Math.abs(x) / Math.SQRT2, t = 1 / (1 + 0.5 * z);
    const r = t * Math.exp(-z * z - 1.26551223 + t * (1.00002368 + t * (0.37409196 + t * (0.09678418 + t * (-0.18628806 + t * (0.27886807 + t * (-1.13520398 + t * (1.48851587 + t * (-0.82215223 + t * 0.17087277)))))))));
    return x >= 0 ? 1 - r / 2 : r / 2;
  };
  // Binomialmodell, eine Periode (H6a, F.8, 14, 19)
  const one = (S, u, d, R, K, put) => {
    const pay = (s) => Math.max(0, put ? K - s : s - K);
    const Cu = pay(u * S), Cd = pay(d * S), q = (R - d) / (u - d);
    const D = (Cu - Cd) / ((u - d) * S), B = (u * Cd - d * Cu) / ((u - d) * R);
    return { Cu, Cd, q, D, B, V: D * S + B };
  };
  // Binomialmodell, zwei Perioden, europäisch (H6a, F.12–13, 16)
  const two = (S, u, d, R, K, put) => {
    const pay = (s) => Math.max(0, put ? K - s : s - K);
    const q = (R - d) / (u - d), uu = pay(u * u * S), ud = pay(u * d * S), dd = pay(d * d * S);
    const Vu = (q * uu + (1 - q) * ud) / R, Vd = (q * ud + (1 - q) * dd) / R;
    return {
      q, uu, ud, dd, Vu, Vd, V: (q * Vu + (1 - q) * Vd) / R,
      Du: (uu - ud) / (u * S * (u - d)), Bu: (u * ud - d * uu) / ((u - d) * R),
      Dd: (ud - dd) / (d * S * (u - d)), Bd: (u * dd - d * ud) / ((u - d) * R),
      D0: (Vu - Vd) / (S * (u - d)), B0: (u * Vd - d * Vu) / ((u - d) * R),
    };
  };
  // Black-Scholes mit PV(K) = K/(1+r)^t wie auf den Folien (H6a, F.23)
  const bs = (S, K, t, r, s) => {
    const PV = K / (1 + r) ** t, v = s * Math.sqrt(t), d1 = Math.log(S / PV) / v + v / 2, d2 = d1 - v;
    const C = Nd(d1) * S - Nd(d2) * PV;
    return { PV, v, d1, d2, N1: Nd(d1), N2: Nd(d2), C, P: C - S + PV };
  };
  const r4 = (x) => Math.round(x * 1e4) / 1e4;

  // Black-Scholes-Callwert als Kurve (H6a, F.5, 26–27)
  G.registerWidget('bsCurve', (el, st, ctx, ui) => {
    if (ctx.static) { el.append(ui.rich(L('Interaktive Grafik: Black-Scholes-Wert eines Calls in Abhängigkeit vom Aktienkurs.', 'Interactive chart: Black-Scholes value of a call as a function of the stock price.'))); return; }
    el.append(ui.rich(st.text));
    const K = st.K || 100, r = st.r ?? 0.1, SMAX = 200, YMAX = 120;
    const NS = 'http://www.w3.org/2000/svg';
    const W = 560, H = 270, l = 44, rr = 16, t = 14, b = 40;
    const X = (s) => l + (s / SMAX) * (W - l - rr);
    const Y = (v) => t + (1 - v / YMAX) * (H - t - b);
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    const mk = (tag, attrs, txt) => { const e = document.createElementNS(NS, tag); for (const a in attrs) e.setAttribute(a, attrs[a]); if (txt) e.textContent = txt; svg.append(e); return e; };
    mk('line', { x1: l, x2: W - rr, y1: H - b, y2: H - b, style: 'stroke:var(--border)' });
    mk('line', { x1: l, x2: l, y1: t, y2: H - b, style: 'stroke:var(--border)' });
    [0, 50, 100, 150, 200].forEach((s) => mk('text', { x: X(s), y: H - b + 16, 'text-anchor': 'middle', style: 'fill:var(--muted);font-size:11px' }, String(s)));
    [0, 40, 80, 120].forEach((v) => mk('text', { x: l - 6, y: Y(v) + 4, 'text-anchor': 'end', style: 'fill:var(--muted);font-size:11px' }, String(v)));
    mk('text', { x: (W + l) / 2, y: H - 4, 'text-anchor': 'middle', style: 'fill:var(--muted);font-size:12px' }, ui.T(L('Aktienkurs S', 'Stock price S')));
    mk('line', { x1: X(0), y1: Y(0), x2: X(YMAX), y2: Y(YMAX), style: 'stroke:var(--muted);stroke-dasharray:4 4' });
    mk('text', { x: X(62), y: Y(88), 'text-anchor': 'end', style: 'fill:var(--muted);font-size:12px' }, ui.T(L('Obergrenze C ≤ S', 'upper bound C ≤ S')));
    mk('path', { d: `M${X(0)} ${Y(0)}L${X(K)} ${Y(0)}L${X(SMAX)} ${Y(SMAX - K)}`, style: 'fill:none;stroke:var(--c-dieter);stroke-width:2;stroke-dasharray:6 4' });
    mk('text', { x: X(116), y: Y(5), 'text-anchor': 'start', style: 'fill:var(--c-dieter);font-size:12px' }, ui.T(L('innerer Wert max(S − K, 0)', 'intrinsic value max(S − K, 0)')));
    const curve = mk('path', { style: 'fill:none;stroke:var(--accent);stroke-width:2.5' });
    const gap = mk('line', { style: 'stroke:var(--c-abzug);stroke-width:3' });
    const dot = mk('circle', { r: 6, style: 'fill:var(--accent);stroke:var(--surface);stroke-width:2' });
    const slider = (min, max, step, value, label) => {
      const inp = ui.h('input', { type: 'range', min, max, step, value, 'aria-label': label });
      const lab = ui.h('span', { class: 'muted', style: 'font-size:13px;min-width:7.5em;display:inline-block' });
      return { inp, lab, row: ui.h('div', { style: 'display:flex;align-items:center;gap:10px' }, lab, inp) };
    };
    const sS = slider(1, 200, 1, st.S || 100, 'S'), sV = slider(5, 80, 1, 40, 'σ'), sT = slider(1, 40, 1, 10, 't');
    [sS, sV, sT].forEach((x) => { x.inp.style.flex = '1'; });
    const out = ui.h('div', { class: 'bigval', style: 'font-size:20px' });
    const sub = ui.h('div', { class: 'muted', style: 'font-size:14px' });
    const draw = () => {
      const S = +sS.inp.value, sig = +sV.inp.value / 100, tt = +sT.inp.value / 10;
      sS.lab.textContent = `S = ${S}`;
      sV.lab.textContent = `σ = ${sV.inp.value}%`;
      sT.lab.textContent = ui.T(L(`t = ${G.f(tt, 1)} J.`, `t = ${G.f(tt, 1)} yrs`));
      let d = '';
      for (let i = 0; i <= 100; i++) { const s = Math.max(0.5, (SMAX * i) / 100); const c = Math.min(YMAX, bs(s, K, tt, r, sig).C); d += (i ? 'L' : 'M') + X(s).toFixed(1) + ' ' + Y(c).toFixed(1); }
      curve.setAttribute('d', d);
      const v = bs(S, K, tt, r, sig), intr = Math.max(0, S - K);
      dot.setAttribute('cx', X(S)); dot.setAttribute('cy', Y(Math.min(YMAX, v.C)));
      gap.setAttribute('x1', X(S)); gap.setAttribute('x2', X(S)); gap.setAttribute('y1', Y(intr)); gap.setAttribute('y2', Y(Math.min(YMAX, v.C)));
      out.textContent = ui.T(L(`C = ${G.f(v.C, 2)} · Delta N(d₁) = ${G.f(v.N1, 3)}`, `C = ${G.f(v.C, 2)} · delta N(d₁) = ${G.f(v.N1, 3)}`));
      sub.textContent = ui.T(L(`K = ${K}, r = ${G.f(r * 100, 0)} % · innerer Wert ${G.f(intr, 2)} · Zeitwert ${G.f(v.C - intr, 2)} (grün)`, `K = ${K}, r = ${G.f(r * 100, 0)}% · intrinsic value ${G.f(intr, 2)} · time value ${G.f(v.C - intr, 2)} (green)`));
    };
    [sS, sV, sT].forEach((x) => x.inp.addEventListener('input', draw));
    el.append(svg, sS.row, sV.row, sT.row, out, sub, ui.h('div', { class: 'actions' }, ui.continueBtn(ctx)));
    draw();
  });

  G.registerChapter({
    id: 'k9',
    nr: 9,
    title: L('Optionen', 'Options'),
    subtitle: L('Calls und Puts, Binomialmodell, Replikation und Arbitrage, risikoneutrale Bewertung, Put-Call-Parität, Black-Scholes, vorzeitige Ausübung', 'Calls and puts, binomial model, replication and arbitrage, risk-neutral valuation, put-call parity, Black-Scholes, early exercise'),
    handout: L('Handout 6a · PS7', 'Handout 6a · PS7'),
    intro: L('Haju hält ein Aktienpaket ihres wichtigsten Zulieferers, der **Zahnrad AG**. Dieter hat in der Lobby einen Prospekt der Bank gefunden: «Calls – das Lottoticket für Profis». Kurt aus der Risikoabteilung ist seit zwanzig Minuten aus den Ferien zurück und will das Gegenteil: eine Versicherung. Am Derivate-Desk der Bank wartet **Dora Delta**, die alles hedgt – sogar ihre Kaffeebestellung.\n\nLernziele: Calls und Puts, Auszahlungen und Wertgrenzen, Bewertung im Binomialmodell durch Replikation und Arbitrage, Delta, Rolle von Volatilität und Laufzeit, risikoneutrale Wahrscheinlichkeiten (eine und mehrere Perioden), Puts und Put-Call-Parität, Black-Scholes und Volatilität aus historischen Daten, amerikanische Optionen und vorzeitige Ausübung, die sechs Werttreiber.',
      'Haju holds a stake in its most important supplier, **Zahnrad AG**. Dieter found a bank brochure in the lobby: "Calls – the lottery ticket for professionals". Kurt from the risk department has been back from holiday for twenty minutes and wants the opposite: insurance. At the bank’s derivatives desk, **Dora Delta** is waiting – she hedges everything, even her coffee order.\n\nLearning goals: calls and puts, payoffs and value bounds, valuation in the binomial model by replication and arbitrage, delta, the role of volatility and time to maturity, risk-neutral probabilities (one and several periods), puts and put-call parity, Black-Scholes and volatility from historical data, American options and early exercise, the six determinants of option value.'),
    outro: L('Die Zahnrad-Optionen sind sauber bewertet: Replikation und Arbitrage statt Bauchgefühl, Volatilität statt erwarteter Rendite, Black-Scholes für europäische Calls und ein Binomialbaum, sobald Dividenden und vorzeitige Ausübung ins Spiel kommen. Dieter weiss jetzt, dass ein Call kein Lottoticket ist, sondern ein gehebelter Aktienkauf. Kurt hat seine Versicherung und ist schon wieder in den Ferien.', 'The Zahnrad options are properly valued: replication and arbitrage instead of gut feeling, volatility instead of expected return, Black-Scholes for European calls and a binomial tree as soon as dividends and early exercise come into play. Dieter now knows that a call is not a lottery ticket but a levered stock purchase. Kurt has his insurance and is already back on holiday.'),
    chars: {
      dora: { name: 'Dora Delta', role: L('Derivatehändlerin', 'Derivatives trader'), icon: '📉', color: 'var(--c-vreni)' },
      kurt: { name: 'Kurt', role: L('Risikoabteilung', 'Risk department'), icon: '🏝️', color: 'var(--c-kredit)' },
    },

    formulas: [
      { id: 'opdef', title: L('Call und Put', 'Call and put'), slide: 'H6a · F.3', note: L('**Call:** Recht, eine Anlage zu einem vorab vereinbarten Ausübungspreis $K$ an vorab vereinbarten Daten zu **kaufen**. **Put:** Recht, sie zu **verkaufen**.\n**Europäisch:** nur am Verfalltag ausübbar. **Amerikanisch:** jederzeit bis zum Verfall.', '**Call:** right to **buy** an asset at a pre-arranged exercise price $K$ on pre-arranged date(s). **Put:** right to **sell** it.\n**European:** exercisable on the maturity date only. **American:** at any time before maturity.') },
      { id: 'payoff', title: L('Auszahlung bei Verfall', 'Payoff at expiry'), slide: 'H6a · F.4', tex: 'C_T = \\max[0,\\, S_T - K], \\qquad P_T = \\max[0,\\, K - S_T]', note: L('Long Call: Steigung 1 über $K$. Long Put: Steigung −1 unter $K$. Der Verkäufer (short) hat genau die negative Auszahlung.', 'Long call: slope 1 above $K$. Long put: slope −1 below $K$. The writer (short) has exactly the negative payoff.') },
      { id: 'bounds', title: L('Wertgrenzen eines Calls', 'Bounds on a call'), slide: 'H6a · F.5', tex: '\\max[0,\\, S - PV(K)] \\;\\le\\; C \\;\\le\\; S', note: L('Untergrenze für einen europäischen Call auf eine Aktie ohne Dividende. Für den amerikanischen Call steht auf der Folie $\\max[S - K, 0]$. Die Differenz zwischen Wert und innerem Wert ist der **Zeitwert**, er steigt mit der Volatilität. Der Wert hängt **nicht** von Präferenzen oder der erwarteten Rendite der Aktie ab.', 'Lower bound for a European call on a non-dividend paying stock. For the American call the slide shows $\\max[S - K, 0]$. The gap between value and intrinsic value is the **time value**, which rises with volatility. The value does **not** depend on preferences or the expected return on the stock.') },
      { id: 'repl', title: L('Replikation im Binomialmodell', 'Replication in the binomial model'), slide: 'H6a · F.6–8', tex: '\\Delta\\, uS + R\\,B = C_u, \\qquad \\Delta\\, dS + R\\,B = C_d, \\qquad C = \\Delta\\, S + B', note: L('$u$, $d$ = 1 + Rendite im Up- bzw. Down-Zustand, $R$ = 1 + risikoloser Zins. $\\Delta$ Aktien plus $B$ im Bond bilden die Option exakt nach.', '$u$, $d$ = 1 + return in the up and down state, $R$ = 1 + risk-free rate. $\\Delta$ shares plus $B$ in bonds replicate the option exactly.') },
      { id: 'deltaB', title: L('Delta und Bondposition', 'Delta and bond position'), slide: 'H6a · F.8–9', tex: '\\Delta = \\frac{C_u - C_d}{uS - dS}, \\qquad B = \\frac{u\\,C_d - d\\,C_u}{(u - d)\\,R}', note: L('Folienbeispiel: $\\Delta = 45/76 = 0.592$, $B = -32.7$, $C = 26.5$. Beim Call ist $\\Delta \\ge 0$ und $B \\le 0$: Ein Call ist eine **gehebelte Long-Position** in der Aktie.', 'Slide example: $\\Delta = 45/76 = 0.592$, $B = -32.7$, $C = 26.5$. For a call $\\Delta \\ge 0$ and $B \\le 0$: a call is a **levered long position** in the stock.') },
      { id: 'arb', after: 'k9s3', title: L('Replikation und Arbitrage', 'Replication and arbitrage'), slide: 'H6a · F.10', note: L('Kostet der Call mehr als das Replikationsportfolio: Call verkaufen, Portfolio kaufen → risikoloser Gewinn heute, in jedem Zustand null danach (Folie: 30 statt 26.5 → +3.5). Kostet er weniger: umgekehrt. Ohne Arbitrage muss der Optionspreis dem Wert des Replikationsportfolios entsprechen.', 'If the call costs more than the replicating portfolio: sell the call, buy the portfolio → riskless profit today, zero in every state afterwards (slide: 30 instead of 26.5 → +3.5). If it costs less: the reverse. Without arbitrage the option price must equal the value of the replicating portfolio.') },
      { id: 'rnq', title: L('Risikoneutrale Wahrscheinlichkeit', 'Risk-neutral probability'), slide: 'H6a · F.14–15', tex: 'q = \\frac{R - d}{u - d}, \\qquad C = \\frac{q\\,C_u + (1 - q)\\,C_d}{R}', note: L('Folge der Replikation, keine Annahme über Investoren. Folienbeispiel: $q = 0.737$, $C = 0.737 \\times 45/1.25 = 26.5$. Unter $q$ verdient auch die Aktie genau $r_f$: $S = [q\\,uS + (1 - q)\\,dS]/R$.', 'A consequence of replication, not an assumption about investors. Slide example: $q = 0.737$, $C = 0.737 \\times 45/1.25 = 26.5$. Under $q$ the stock also earns exactly $r_f$: $S = [q\\,uS + (1 - q)\\,dS]/R$.') },
      { id: 'rnmulti', title: L('Mehrere Perioden (europäisch)', 'Several periods (European)'), slide: 'H6a · F.12–13, 16', tex: 'C = \\frac{q^2 C_{uu} + 2q(1 - q)\\,C_{ud} + (1 - q)^2 C_{dd}}{R^2}', note: L('Risikoneutrale Wahrscheinlichkeiten der Endknoten, risikoneutral erwartete Auszahlung mit $r_f$ abzinsen. Folie: $0.737^2 \\times 110.25/1.25^2 = 38.3$ > 26.5 – mehr Laufzeit, mehr Wert. Rückwärts im Baum ändert sich $\\Delta$ (1 nach Boom, 0 nach Slump, 0.855 heute): **dynamisch angepasste** gehebelte Long-Position.', 'Risk-neutral probabilities of the end nodes, discount the risk-neutral expected payoff at $r_f$. Slide: $0.737^2 \\times 110.25/1.25^2 = 38.3$ > 26.5 – more time, more value. Backwards in the tree $\\Delta$ changes (1 after boom, 0 after slump, 0.855 today): a **dynamically rebalanced** levered long position.') },
      { id: 'putrepl', title: L('Put im Binomialmodell', 'Put in the binomial model'), slide: 'H6a · F.17–19', tex: 'P = \\frac{q\\,P_u + (1 - q)\\,P_d}{R}, \\qquad \\Delta = \\frac{P_u - P_d}{uS - dS} \\le 0, \\quad B = \\frac{u\\,P_d - d\\,P_u}{(u - d)\\,R} \\ge 0', note: L('Folie: $P = 0.263 \\times 31/1.25 = 6.5$, $\\Delta = -0.408$, $B = 47.3$. Ein Put ist ein Leerverkauf der Aktie plus eine risikolose Anlage.', 'Slide: $P = 0.263 \\times 31/1.25 = 6.5$, $\\Delta = -0.408$, $B = 47.3$. A put is a short position in the stock plus a risk-free investment.') },
      { id: 'pcp', title: L('Put-Call-Parität', 'Put-call parity'), slide: 'H6a · F.20–21', tex: 'C - P = S - PV(K), \\qquad \\text{with dividends: } C - P = S - PV(Div) - PV(K)', note: L('Für europäische Calls und Puts auf dieselbe Aktie mit gleichem $K$ und gleicher Laufzeit. Beweis: Aktie kaufen + $PV(K)$ leihen hat dieselbe Auszahlung wie Call kaufen + Put verkaufen. Folie: $26.5 - 6.5 = 100 - 80$.', 'For European calls and puts on the same stock with the same $K$ and maturity. Proof: buying the share and borrowing $PV(K)$ has the same payoff as buying a call and selling a put. Slide: $26.5 - 6.5 = 100 - 80$.') },
      { id: 'bs', title: L('Black-Scholes (europäischer Call)', 'Black-Scholes (European call)'), slide: 'H6a · F.22–23', tex: 'C = N(d_1)\\,S - N(d_2)\\,PV(K), \\qquad d_1 = \\frac{\\ln[S/PV(K)]}{\\sigma\\sqrt{t}} + \\frac{\\sigma\\sqrt{t}}{2}, \\quad d_2 = d_1 - \\sigma\\sqrt{t}', note: L('Grenzfall des Binomialmodells mit unendlich vielen Schritten (lognormale Kurse). $N(d_1) = \\Delta$, $PV(K)\\,N(d_2) = -B$. Gilt auch für **amerikanische Calls ohne Dividende**. Mit Dividenden: $S$ überall durch $S - PV(Div)$ ersetzen.', 'Limit of the binomial model with infinitely many steps (lognormal prices). $N(d_1) = \\Delta$, $PV(K)\\,N(d_2) = -B$. Also valid for **American calls without dividends**. With dividends: replace $S$ by $S - PV(Div)$ everywhere.') },
      { id: 'vol', title: L('Volatilität aus historischen Daten', 'Volatility from historical data'), slide: 'H6a · F.24–25', tex: 'U_i = \\ln(S_t/S_{t-1}), \\qquad \\sigma = \\sqrt{250} \\times \\sigma_{daily}', note: L('Standardabweichung der täglichen Log-Renditen, mal Wurzel aus rund 250 Handelstagen. Folie: $\\sqrt{250} \\times 2.32\\% = 36.7\\%$.', 'Standard deviation of daily log returns, times the square root of about 250 trading days. Slide: $\\sqrt{250} \\times 2.32\\% = 36.7\\%$.') },
      { id: 'bsput', after: 'k9s7', title: L('Black-Scholes für Puts', 'Black-Scholes for puts'), slide: 'H6a · F.28', tex: 'P = C - S + PV(K)', note: L('Nur für **europäische** Puts. Bei amerikanischen Puts gilt die Parität nicht zwingend, weil vorzeitige Ausübung optimal sein kann.', 'Only for **European** puts. For American puts parity need not hold, because early exercise can be optimal.') },
      { id: 'early', title: L('Vorzeitige Ausübung', 'Early exercise'), slide: 'H6a · F.29–30', note: L('**Amerikanischer Call:** Gewinn = Dividenden; Verlust = Zins auf $K$ und die Option selbst. Ohne Dividende nie vorzeitig ausüben → amerikanisch = europäisch. Mit Dividende: amerikanisch ≥ europäisch, Black-Scholes nicht anwendbar.\n**Amerikanischer Put:** Gewinn = Zins auf $K$; Verlust = Dividenden und die Option. Vorzeitige Ausübung kann sich bei hohem Zins lohnen – auch ohne Dividende. Amerikanischer Put ≥ europäischer Put.', '**American call:** gain = dividends; lose = interest on $K$ and the option itself. Without dividends never exercise early → American = European. With dividends: American ≥ European, Black-Scholes not applicable.\n**American put:** gain = interest on $K$; lose = dividends and the option. Early exercise may pay if the interest rate is high enough – even without dividends. American put ≥ European put.') },
      { id: 'amdiv', after: 'k9s8', title: L('Amerikanischer Call im Baum', 'American call in the tree'), slide: 'H6a · F.35–36', tex: 'C_u = \\max[\\,C_u(\\text{alive}),\\; C_u(\\text{dead})\\,], \\qquad C_u(\\text{dead}) = S_u^{cum} - K', note: L('In jedem Knoten prüfen: Weiterleben (risikoneutral erwarteter Wert) oder jetzt ausüben (vor der Dividende). Folie: alive 68 < dead 72 → $C_{Am} = 0.4 \\times 72/1.08 = 26.7$ vs. $C_{Eu} = 25.19$.', 'Check at every node: stay alive (risk-neutral expected value) or exercise now (before the dividend). Slide: alive 68 < dead 72 → $C_{Am} = 0.4 \\times 72/1.08 = 26.7$ vs. $C_{Eu} = 25.19$.') },
      { id: 'six', title: L('Sechs Werttreiber', 'Six determinants'), slide: 'H6a · F.31', note: L('Steigt die Grösse, dann … **Aktienkurs:** Call ↑, Put ↓. **Ausübungspreis:** Call ↓, Put ↑. **Laufzeit:** Call ↑, Put ↑ (beim europäischen Put mehrdeutig). **Volatilität:** Call ↑, Put ↑. **Zins:** Call ↑, Put ↓. **Dividenden:** Call ↓, Put ↑.', 'If the variable rises … **stock price:** call ↑, put ↓. **Exercise price:** call ↓, put ↑. **Time to maturity:** call ↑, put ↑ (ambiguous for the European put). **Volatility:** call ↑, put ↑. **Interest rate:** call ↑, put ↓. **Dividends:** call ↓, put ↑.') },
    ],

    cards: [
      { id: 'k9c1', after: 'k9s1', q: L('Du hast einen Put mit $K = 50$ **verkauft**. Bei Verfall steht die Aktie bei 38. Deine Auszahlung?', 'You **wrote** a put with $K = 50$. At expiry the stock is at 38. Your payoff?'), a: -12, explain: L('Der Käufer übt aus: Du kaufst für 50, was 38 wert ist. $-\\max[0, 50 - 38] = -12$.', 'The holder exercises: you buy for 50 what is worth 38. $-\\max[0, 50 - 38] = -12$.') },
      { id: 'k9c2', after: 'k9s1', q: L('Europäischer Call ohne Dividende: $S = 60$, $K = 55$, $r = 10\\%$, $t = 1$. Untergrenze des Callwerts?', 'European call, no dividends: $S = 60$, $K = 55$, $r = 10\\%$, $t = 1$. Lower bound on the call value?'), a: 10, explain: '$\\max[0, 60 - 55/1.1] = 60 - 50 = 10$' },
      { id: 'k9c3', after: 'k9s2', q: L('$uS = 130$, $dS = 80$, $C_u = 30$, $C_d = 0$. Delta des Calls?', '$uS = 130$, $dS = 80$, $C_u = 30$, $C_d = 0$. Delta of the call?'), a: 0.6, explain: '$30/(130 - 80) = 0.6$' },
      { id: 'k9c4', after: 'k9s3', q: L('Ein Call kostet an der Börse **weniger** als sein Replikationsportfolio. Wie machst du Arbitrage?', 'A call trades **below** the value of its replicating portfolio. How do you make arbitrage?'), options: [{ text: L('Call kaufen, $\\Delta$ Aktien leerverkaufen, den Rest risikolos anlegen', 'Buy the call, short $\\Delta$ shares, invest the rest risk-free'), ok: true }, { text: L('Call verkaufen, $\\Delta$ Aktien kaufen, den Rest risikolos leihen', 'Sell the call, buy $\\Delta$ shares, borrow the rest risk-free'), ok: false }, { text: L('Call kaufen, $\\Delta$ Aktien kaufen, den Rest risikolos leihen', 'Buy the call, buy $\\Delta$ shares, borrow the rest risk-free'), ok: false }] },
      { id: 'k9c5', after: 'k9s5', q: L('$u = 1.2$, $d = 0.9$, $R = 1.05$. Risikoneutrale Wahrscheinlichkeit $q$ des Up-Zustands?', '$u = 1.2$, $d = 0.9$, $R = 1.05$. Risk-neutral probability $q$ of the up state?'), a: 0.5, explain: '$(1.05 - 0.9)/(1.2 - 0.9) = 0.5$' },
      { id: 'k9c6', after: 'k9s6', q: L('Europäische Optionen, keine Dividende: $C = 8$, $S = 50$, $PV(K) = 45$. Put-Preis?', 'European options, no dividends: $C = 8$, $S = 50$, $PV(K) = 45$. Put price?'), a: 3, explain: '$P = C - S + PV(K) = 8 - 50 + 45 = 3$' },
      { id: 'k9c7', after: 'k9s7', q: L('Tägliche Volatilität 1.5 %. Annualisierte Volatilität (250 Handelstage)? (in %)', 'Daily volatility 1.5%. Annualized volatility (250 trading days)? (in %)'), a: Math.sqrt(250) * 1.5, unit: '%', explain: '$\\sqrt{250} \\times 1.5\\% = 23.72\\%$' },
      { id: 'k9c8', after: 'k9s8', q: L('Wann haben ein amerikanischer und ein europäischer Call (sonst identisch) denselben Wert?', 'When do an American and a European call (otherwise identical) have the same value?'), options: [{ text: L('Wenn die Aktie bis zum Verfall keine Dividende zahlt', 'When the stock pays no dividend before maturity'), ok: true }, { text: L('Wenn der risikolose Zins bis zum Verfall null ist', 'When the risk-free rate is zero until maturity'), ok: false }, { text: L('Wenn der Call bei Verfall sicher im Geld sein wird', 'When the call is certain to end in the money'), ok: false }] },
      { id: 'k9c9', after: 'k9s8', q: L('Die Volatilität der Aktie steigt. Was passiert mit Call und Put?', 'The stock’s volatility rises. What happens to the call and the put?'), options: [{ text: L('Beide werden wertvoller', 'Both become more valuable'), ok: true }, { text: L('Call steigt, Put sinkt', 'Call rises, put falls'), ok: false }, { text: L('Call sinkt, Put steigt', 'Call falls, put rises'), ok: false }, { text: L('Beide bleiben gleich', 'Both stay the same'), ok: false }] },
    ],

    scenes: [
      {
        id: 'k9s1', title: L('Ein Recht, keine Pflicht', 'A right, not an obligation'), kind: 'story', minutes: 10,
        blurb: L('Calls, Puts, Auszahlungen und Wertgrenzen', 'Calls, puts, payoffs and value bounds'),
        params: (R) => {
          const K = R.pick([90, 100, 110]);
          return { K, up: K + R.pick([15, 25, 40]), dn: K - R.pick([10, 20, 30]), S: K + R.pick([0, 5, 10]), r: R.pick([0.05, 0.1]), prem: R.pick([5, 6, 8]), near: R.pick([2, 3, 4]) };
        },
        steps: [
          { t: 'narr', text: L('Montag, 7:45 Uhr. Dieter stürmt mit einem Hochglanzprospekt ins Büro. Auf dem Titel: ein Lottoschein mit Krawatte.', 'Monday, 7:45 a.m. Dieter storms into the office with a glossy brochure. On the cover: a lottery ticket wearing a tie.') },
          { t: 'say', who: 'dieter', text: (p) => L(`Für ${p.prem} Franken bekomme ich das Recht, eine Zahnrad-Aktie in einem Jahr zu ${p.K} zu kaufen! Steigt sie auf 200, verdienen wir ${200 - p.K - p.prem}. Und wenn nicht … reden wir nicht drüber.`, `For ${p.prem} francs I get the right to buy a Zahnrad share in one year at ${p.K}! If it goes to 200, we make ${200 - p.K - p.prem}. And if not … we don’t talk about it.`) },
          { t: 'say', who: 'kurt', text: L('Ich bin seit zwanzig Minuten aus den Ferien zurück und will schon wieder gehen. Ich hätte lieber das Gegenteil: eine Versicherung, falls die Zahnrad-Aktie abstürzt.', 'I’ve been back from holiday for twenty minutes and already want to leave again. I’d rather have the opposite: insurance in case the Zahnrad share crashes.') },
          { t: 'say', who: 'dora', text: L('Grüezi mitenand. Dora Delta, Derivate-Desk. Sie wollen beide dasselbe Produkt, nur andersrum. Bei uns heisst das **Call** und **Put**.', 'Hello everyone. Dora Delta, derivatives desk. You both want the same product, just the other way round. We call it a **call** and a **put**.') },
          {
            t: 'concept', title: L('Definitionen', 'Definitions'), slide: L('H6a · Folie 3', 'H6a · slide 3'), unlock: 'opdef',
            body: L('Ein **Call** ist das Recht, eine Anlage zu einem vorab vereinbarten **Ausübungspreis** $K$ (Strike) an vorab vereinbarten Daten zu **kaufen**. Ein **Put** ist das Recht, sie zu **verkaufen**.\n• **Europäische** Optionen kann man nur am Verfalltag ausüben.\n• **Amerikanische** Optionen jederzeit bis zum Verfall.\nEin Recht, keine Pflicht: Der Halter übt nur aus, wenn es sich lohnt. Wer die Option **verkauft** (short), muss liefern, wenn der Halter das will.', 'A **call** is the right to **buy** an asset at a pre-arranged **exercise price** $K$ (strike) on pre-arranged date(s). A **put** is the right to **sell** it.\n• **European** options can be exercised on the maturity date only.\n• **American** options at any time before maturity.\nA right, not an obligation: the holder only exercises if it pays. Whoever **writes** the option (short) must deliver whenever the holder wants.'),
          },
          {
            t: 'concept', title: L('Auszahlung bei Verfall', 'Payoff at expiry'), slide: L('H6a · Folie 4', 'H6a · slide 4'), unlock: 'payoff',
            body: L('$S_T$ ist der Kurs der Aktie bei Verfall. Der Long Call ist unter $K$ flach bei null und steigt darüber mit Steigung 1; der Long Put ist spiegelverkehrt. Der Short Call ist das Negativ des Long Calls.', '$S_T$ is the stock price at maturity. The long call is flat at zero below $K$ and rises with slope 1 above it; the long put is the mirror image. The short call is the negative of the long call.'),
            tex: 'C_T = \\max[0,\\, S_T - K], \\qquad P_T = \\max[0,\\, K - S_T]',
          },
          {
            t: 'num', q: (p) => L(`Call mit $K = ${p.K}$. Bei Verfall steht Zahnrad bei ${p.up}. Auszahlung des Calls (ohne Prämie)?`, `Call with $K = ${p.K}$. At expiry Zahnrad trades at ${p.up}. Payoff of the call (ignoring the premium)?`),
            a: (p) => p.up - p.K, xp: 4,
            explain: (p) => `$\\max[0, ${p.up} - ${p.K}] = ${p.up - p.K}$`,
          },
          {
            t: 'num', q: (p) => L(`Kurts Put mit $K = ${p.K}$. Zahnrad fällt auf ${p.dn}. Auszahlung des Puts?`, `Kurt’s put with $K = ${p.K}$. Zahnrad falls to ${p.dn}. Payoff of the put?`),
            a: (p) => p.K - p.dn, xp: 4,
            explain: (p) => `$\\max[0, ${p.K} - ${p.dn}] = ${p.K - p.dn}$`,
          },
          {
            t: 'num', q: (p) => L(`Dora hat Dieter den Call **verkauft** (short call). Zahnrad steht bei Verfall bei ${p.up}. Doras Auszahlung (ohne Prämie)?`, `Dora **wrote** the call to Dieter (short call). At expiry Zahnrad is at ${p.up}. Dora’s payoff (ignoring the premium)?`),
            a: (p) => -(p.up - p.K), xp: 5,
            mistakes: [{ a: (p) => p.up - p.K, fb: L('Das ist die Auszahlung des **Käufers**. Dora muss die Aktie für $K$ liefern, obwohl sie mehr wert ist – für sie ist das ein Verlust.', 'That is the **buyer’s** payoff. Dora must deliver the share for $K$ although it is worth more – for her that is a loss.') }],
            explain: (p) => `$-\\max[0, ${p.up} - ${p.K}] = -${p.up - p.K}$`,
          },
          {
            t: 'choice', q: (p) => L(`Dieter: «Der Call hat ${p.prem} gekostet. Steht Zahnrad bei Verfall bei ${p.K + p.near}, lasse ich ihn verfallen – sonst mache ich ja Verlust.» Stimmt das?`, `Dieter: "The call cost ${p.prem}. If Zahnrad is at ${p.K + p.near} at expiry, I’ll let it lapse – otherwise I make a loss." Is he right?`),
            options: [
              { text: (p) => L(`Nein: Ausüben bringt ${p.near} und senkt den Verlust, denn die Prämie ist so oder so weg`, `No: exercising brings ${p.near} and cuts the loss, since the premium is gone either way`), ok: true },
              { text: (p) => L(`Ja: Ausüben lohnt sich erst, wenn $S_T$ über $K$ plus die Prämie von ${p.prem} steigt`, `Yes: exercising only pays once $S_T$ rises above $K$ plus the premium of ${p.prem}`), ok: false, fb: L('Die Prämie ist bei Verfall eine versunkene Kosten. Jeder Franken über $K$ verbessert das Ergebnis – ausüben, sobald $S_T > K$.', 'At expiry the premium is a sunk cost. Every franc above $K$ improves the result – exercise as soon as $S_T > K$.') },
              { text: L('Ja: Einen europäischen Call darf man am Verfalltag nur ausüben, wenn er Gewinn bringt', 'Yes: a European call may only be exercised on the maturity date if it is profitable'), ok: false, fb: L('Diese Regel gibt es nicht. Europäisch heisst nur: Ausübung am Verfalltag – und der ist heute.', 'There is no such rule. European only means: exercise on the maturity date – which is today.') },
            ],
          },
          {
            t: 'concept', title: L('Was ist ein Call vor Verfall wert?', 'What is a call worth before expiry?'), slide: L('H6a · Folie 5', 'H6a · slide 5'), unlock: 'bounds',
            body: L('Der Wert $C(S, t, K, \\sigma)$ liegt zwischen zwei Grenzen. **Obergrenze:** nie mehr als die Aktie selbst. **Untergrenze** (europäischer Call, keine Dividende): mindestens $S - PV(K)$, denn Aktie kaufen und $PV(K)$ leihen ist nie besser als der Call. Die Differenz zum inneren Wert $\\max[S - K, 0]$ ist der **Zeitwert**.\n• Der Wert steigt mit dem Aktienkurs, dem Zins, der Laufzeit und der **Volatilität**.\n• Er hängt **nicht** von persönlichen Präferenzen oder der **erwarteten Rendite** der Aktie ab.', 'The value $C(S, t, K, \\sigma)$ lies between two bounds. **Upper bound:** never more than the stock itself. **Lower bound** (European call, no dividends): at least $S - PV(K)$, since buying the share and borrowing $PV(K)$ is never better than the call. The gap to the intrinsic value $\\max[S - K, 0]$ is the **time value**.\n• The value rises with the stock price, the interest rate, time to maturity and **volatility**.\n• It does **not** depend on personal preferences or the **expected return** on the stock.'),
            tex: '\\max[0,\\, S - PV(K)] \\;\\le\\; C \\;\\le\\; S',
          },
          {
            t: 'num', q: (p) => L(`Europäischer Call auf Zahnrad (keine Dividende): $S = ${p.S}$, $K = ${p.K}$, Laufzeit 1 Jahr, $r = ${pc(p.r)}$. Untergrenze des Callwerts?`, `European call on Zahnrad (no dividend): $S = ${p.S}$, $K = ${p.K}$, maturity 1 year, $r = ${pc(p.r)}$. Lower bound on the call value?`),
            a: (p) => Math.max(0, p.S - p.K / (1 + p.r)), xp: 6,
            mistakes: [{ a: (p) => Math.max(0, p.S - p.K), fb: L('Das ist der innere Wert $\\max[S - K, 0]$. Der europäische Call ist mehr wert: $K$ zahlt man erst später, also zählt $PV(K)$.', 'That is the intrinsic value $\\max[S - K, 0]$. The European call is worth more: $K$ is paid only later, so $PV(K)$ counts.') }],
            explain: (p) => `$\\max[0, ${p.S} - ${p.K}/${n(1 + p.r)}] = ${n(Math.max(0, p.S - p.K / (1 + p.r)))}$`,
          },
          {
            t: 'choice', q: L('Welche Grösse beeinflusst den heutigen Wert des Calls gemäss Folie 5 **nicht**?', 'According to slide 5, which variable does **not** affect today’s call value?'),
            options: [
              { text: L('Die erwartete Rendite der Aktie', 'The expected return on the stock'), ok: true },
              { text: L('Der risikolose Zinssatz', 'The risk-free interest rate'), ok: false, fb: L('Höherer Zins → $PV(K)$ sinkt → Call steigt.', 'Higher rate → $PV(K)$ falls → call rises.') },
              { text: L('Die Volatilität der Aktie', 'The volatility of the stock'), ok: false, fb: L('Volatilität ist der wichtigste Treiber des Zeitwerts.', 'Volatility is the key driver of time value.') },
              { text: L('Die Restlaufzeit der Option', 'The time to maturity'), ok: false, fb: L('Mehr Zeit: mehr Volatilität bis Verfall und tieferes $PV(K)$.', 'More time: more volatility until expiry and a lower $PV(K)$.') },
            ],
          },
          { t: 'say', who: 'dieter', text: L('Keine erwartete Rendite? Aber ich **erwarte** doch, dass Zahnrad steigt!', 'No expected return? But I **expect** Zahnrad to go up!') },
          { t: 'say', who: 'dora', text: L('Das erwarten alle, die Calls kaufen. Alle, die sie verkaufen, erwarten das Gegenteil. Der Preis kümmert sich um keinen von beiden. Ich zeige Ihnen nach dem Kaffee, warum.', 'Everyone who buys calls expects that. Everyone who sells them expects the opposite. The price cares about neither. I’ll show you why after coffee.') },
          { t: 'effect', text: L('Calls, Puts und Wertgrenzen sitzen.', 'Calls, puts and value bounds are in place.'), effect: { trust: 2, xp: 6 } },
        ],
      },

      {
        id: 'k9s2', title: L('Die Serviette', 'The napkin'), kind: 'story', minutes: 14,
        blurb: L('Binomialmodell: Call durch Aktie und Bond nachbauen', 'Binomial model: replicate a call with stock and bond'),
        params: (R) => ({ u: R.pick([1.4, 1.45, 1.5]), d: R.pick([0.7, 0.75, 0.8]), R: R.pick([1.05, 1.1]), K: R.pick([90, 100]) }),
        steps: [
          { t: 'narr', text: L('Kaffeeküche. Dora Delta zeichnet auf eine Serviette: Zahnrad heute 100, in einem Jahr entweder Boom oder Slump. Daneben ein Bond, der sicher verzinst.', 'Coffee kitchen. Dora Delta draws on a napkin: Zahnrad at 100 today, in a year either boom or slump. Next to it a bond that pays a safe interest rate.') },
          { t: 'say', who: 'dora', text: L('Ich verkaufe jeden Tag Calls und schlafe trotzdem wie ein Baby. Wissen Sie warum? Ich baue sie nach.', 'I sell calls every day and still sleep like a baby. Do you know why? I replicate them.') },
          {
            t: 'concept', title: L('Das Binomialmodell', 'The binomial model'), slide: L('H6a · Folie 6', 'H6a · slide 6'),
            body: (p) => L(`Zahnrad steht bei $S = 100$. In einem Jahr ist die Aktie $uS = ${n(p.u * 100, 0)}$ (Boom) oder $dS = ${n(p.d * 100, 0)}$ (Slump). Ein Bond für 100 zahlt sicher $100R = ${n(p.R * 100, 0)}$. Der Call hat $K = ${p.K}$.\nFolienbeispiel: $u = 1.45$, $d = 0.69$, $R = 1.25$, $K = 100$.`, `Zahnrad trades at $S = 100$. In a year the share is $uS = ${n(p.u * 100, 0)}$ (boom) or $dS = ${n(p.d * 100, 0)}$ (slump). A bond costing 100 pays a safe $100R = ${n(p.R * 100, 0)}$. The call has $K = ${p.K}$.\nSlide example: $u = 1.45$, $d = 0.69$, $R = 1.25$, $K = 100$.`),
            tex: 'u = 1 + r_{up}, \\qquad d = 1 + r_{down}, \\qquad R = 1 + r_f',
          },
          {
            t: 'num', q: L('Auszahlung des Calls im Boom, $C_u$?', 'Payoff of the call in the boom, $C_u$?'),
            a: (p) => p.u * 100 - p.K, xp: 4, explain: (p) => `$\\max[0, ${n(p.u * 100, 0)} - ${p.K}] = ${n(p.u * 100 - p.K, 0)}$; $C_d = \\max[0, ${n(p.d * 100, 0)} - ${p.K}] = 0$`,
          },
          {
            t: 'concept', title: L('Bewertung durch Replikation', 'Pricing through replication'), slide: L('H6a · Folien 7–8', 'H6a · slides 7–8'), unlock: 'repl',
            body: L('Idee: ein Portfolio aus $\\Delta$ Aktien und $B$ Franken im Bond finden, das in **beiden** Zuständen genau gleich viel auszahlt wie der Call. Dann muss es heute auch gleich viel kosten.', 'Idea: find a portfolio of $\\Delta$ shares and $B$ francs in bonds that pays exactly the same as the call in **both** states. Then it must cost the same today.'),
            tex: '\\Delta\\, uS + R\\,B = C_u, \\qquad \\Delta\\, dS + R\\,B = C_d, \\qquad C = \\Delta\\, S + B',
            after: L('Zieh die zweite Gleichung von der ersten ab: $B$ fällt weg und $\\Delta$ bleibt übrig.', 'Subtract the second equation from the first: $B$ drops out and $\\Delta$ remains.'),
          },
          {
            t: 'num', q: L('Wie viele Aktien $\\Delta$ braucht das Replikationsportfolio?', 'How many shares $\\Delta$ does the replicating portfolio need?'),
            a: (p) => one(100, p.u, p.d, p.R, p.K).D, dec: 3, xp: 8,
            mistakes: [{ a: (p) => (p.u * 100 - p.K) / (p.u * 100), fb: L('Im Nenner steht die **Differenz** der Aktienkurse, $uS - dS$: Wie stark ändert sich der Call, wenn die Aktie von Slump auf Boom springt?', 'The denominator is the **difference** in stock prices, $uS - dS$: how much does the call change when the stock jumps from slump to boom?') }],
            explain: (p) => `$\\Delta = \\frac{${n(p.u * 100 - p.K, 0)} - 0}{${n(p.u * 100, 0)} - ${n(p.d * 100, 0)}} = ${n(one(100, p.u, p.d, p.R, p.K).D, 3)}$`,
          },
          {
            t: 'num', q: L('Und die Bondposition $B$ (Franken heute; negativ = Kredit)?', 'And the bond position $B$ (francs today; negative = borrowing)?'),
            a: (p) => one(100, p.u, p.d, p.R, p.K).B, xp: 8,
            mistakes: [{ a: (p) => -one(100, p.u, p.d, p.R, p.K).B, fb: L('Vorzeichen: Beim Call **leiht** man Geld, $B$ ist negativ.', 'Sign: for a call you **borrow**, $B$ is negative.') }, { a: (p) => one(100, p.u, p.d, p.R, p.K).B * p.R, fb: L('Das ist die Rückzahlung in einem Jahr. $B$ ist der Betrag **heute**: noch durch $R$ teilen.', 'That is the repayment in a year. $B$ is the amount **today**: divide by $R$.') }],
            explain: (p) => { const o = one(100, p.u, p.d, p.R, p.K); return L(`Aus der Slump-Gleichung: $${n(o.D, 3)} \\times ${n(p.d * 100, 0)} + ${n(p.R)}\\,B = 0$ → $B = ${n(o.B)}$`, `From the slump equation: $${n(o.D, 3)} \\times ${n(p.d * 100, 0)} + ${n(p.R)}\\,B = 0$ → $B = ${n(o.B)}$`); },
          },
          {
            t: 'num', q: L('Wert des Calls heute, $C = \\Delta S + B$?', 'Value of the call today, $C = \\Delta S + B$?'),
            a: (p) => one(100, p.u, p.d, p.R, p.K).V, xp: 8,
            explain: (p) => { const o = one(100, p.u, p.d, p.R, p.K); return `$${n(o.D, 3)} \\times 100 ${o.B < 0 ? '-' : '+'} ${n(Math.abs(o.B))} = ${n(o.V)}$`; },
          },
          {
            t: 'worked', title: L('Folienbeispiel', 'Slide example'), slide: L('H6a · Folien 7–8', 'H6a · slides 7–8'),
            steps: [
              L('(1) $\\Delta \\times 145 + 1.25\\,B = 45$ und (2) $\\Delta \\times 69 + 1.25\\,B = 0$', '(1) $\\Delta \\times 145 + 1.25\\,B = 45$ and (2) $\\Delta \\times 69 + 1.25\\,B = 0$'),
              L('(1) − (2): $76\\,\\Delta = 45$ → $\\Delta = 0.592$; in (2): $B = -0.592 \\times 69/1.25 = -32.7$', '(1) − (2): $76\\,\\Delta = 45$ → $\\Delta = 0.592$; into (2): $B = -0.592 \\times 69/1.25 = -32.7$'),
              L('$C = 0.592 \\times 100 - 32.7 = 26.5$: 0.592 Aktien kaufen, 32.7 leihen', '$C = 0.592 \\times 100 - 32.7 = 26.5$: buy 0.592 shares, borrow 32.7'),
            ],
          },
          {
            t: 'concept', title: L('Delta und B', 'Delta and B'), slide: L('H6a · Folie 9', 'H6a · slide 9'), unlock: 'deltaB',
            body: L('• Die Anzahl Aktien im Replikationsportfolio ist das **Delta** der Option – zugleich ihre Sensitivität gegenüber dem Aktienkurs.\n• Beim Call ist $\\Delta \\ge 0$ und $B \\le 0$.\n• Ein Call ist also eine Kurzform für «Geld leihen und Aktien kaufen»: eine **gehebelte Long-Position** in der Aktie.', '• The number of shares in the replicating portfolio is the option’s **delta** – also its sensitivity to the stock price.\n• For a call $\\Delta \\ge 0$ and $B \\le 0$.\n• So a call is shorthand for "borrow money and buy shares": a **levered long position** in the stock.'),
            tex: '\\Delta = \\frac{C_u - C_d}{uS - dS}, \\qquad B = \\frac{u\\,C_d - d\\,C_u}{(u - d)\\,R}',
          },
          {
            t: 'choice', q: L('Was ist ein Call also wirklich?', 'So what is a call really?'),
            options: [
              { text: L('Ein Aktienkauf, der teilweise mit einem risikolosen Kredit finanziert ist', 'A share purchase partly financed with a risk-free loan'), ok: true },
              { text: L('Ein Leerverkauf der Aktie, kombiniert mit einer risikolosen Geldanlage', 'A short sale of the share combined with a risk-free investment'), ok: false, fb: L('Das ist der Put (Szene 6). Beim Call ist $\\Delta \\ge 0$.', 'That is the put (scene 6). For a call $\\Delta \\ge 0$.') },
              { text: L('Eine Wette, deren Wert von der Wahrscheinlichkeit eines Booms abhängt', 'A bet whose value depends on the probability of a boom'), ok: false, fb: L('In der Replikation kommt keine Wahrscheinlichkeit vor – nur $u$, $d$, $R$ und $K$.', 'No probability appears in the replication – only $u$, $d$, $R$ and $K$.') },
            ],
          },
          { t: 'say', who: 'dieter', text: L('Moment. Mein Lottoticket ist also … ein Kredit mit ein paar Aktien drin?', 'Hang on. So my lottery ticket is … a loan with a few shares in it?') },
          { t: 'say', who: 'modi', text: L('Homemade Leverage, mein Lieber. Kommt Ihnen das bekannt vor? Kapitel 3 lässt grüssen – nur dass Dora jetzt auch noch eine Prämie dafür kassiert.', 'Homemade leverage, my dear. Sound familiar? Greetings from chapter 3 – except that Dora now also collects a premium for it.') },
          { t: 'effect', text: L('Erste Option repliziert.', 'First option replicated.'), effect: { trust: 2, xp: 8 } },
        ],
      },

      {
        id: 'k9s3', title: L('Hedgys Angebot', 'Hedgy’s offer'), kind: 'story', minutes: 10,
        blurb: L('Arbitrage, wenn der Preis vom Replikationswert abweicht', 'Arbitrage when the price deviates from the replication value'),
        params: (R) => ({ u: R.pick([1.4, 1.45, 1.5]), d: R.pick([0.7, 0.75]), R: R.pick([1.05, 1.1]), K: 100, x: R.pick([2, 3, 3.5, 4]) }),
        steps: [
          { t: 'narr', text: L('Das Telefon klingelt. Hedgy McFund, hörbar am Golfplatz.', 'The phone rings. Hedgy McFund, audibly on a golf course.') },
          { t: 'say', who: 'hedgy', text: (p) => { const C = one(100, p.u, p.d, p.R, p.K).V; return L(`Ich will Zahnrad-Calls, Strike 100, ein Jahr. Ich **zahle** Ihnen ${n(C + p.x)} pro Stück. Heute noch. Fragen Sie nicht warum.`, `I want Zahnrad calls, strike 100, one year. I’ll **pay** you ${n(C + p.x)} apiece. Today. Don’t ask why.`); } },
          { t: 'say', who: 'dora', text: (p) => L(`Zahnrad: 100 heute, ${n(p.u * 100, 0)} oder ${n(p.d * 100, 0)} in einem Jahr, risikoloser Zins ${pc(p.R - 1)}. Rechnen Sie nach, ob das ein Geschenk ist.`, `Zahnrad: 100 today, ${n(p.u * 100, 0)} or ${n(p.d * 100, 0)} in a year, risk-free rate ${pc(p.R - 1)}. Work out whether this is a gift.`) },
          {
            t: 'num', q: L('Wert des Replikationsportfolios für einen Call?', 'Value of the replicating portfolio for one call?'),
            a: (p) => one(100, p.u, p.d, p.R, p.K).V, xp: 8,
            explain: (p) => { const o = one(100, p.u, p.d, p.R, p.K); return `$\\Delta = ${n(o.Cu, 0)}/${n((p.u - p.d) * 100, 0)} = ${n(o.D, 3)}$, $B = ${n(o.B)}$, $C = ${n(o.V)}$`; },
          },
          {
            t: 'concept', title: L('Replikation und Arbitrage', 'Replication and arbitrage'), slide: L('H6a · Folie 10', 'H6a · slide 10'), unlock: 'arb',
            body: L('Folie: Der Call wird für 30 statt 26.50 gehandelt. Dann: **Call verkaufen** und das **Replikationsportfolio kaufen** (0.592 Aktien kaufen, 32.7 zu 25 % leihen). Im Boom zahlst du 45 an den Call-Käufer und bekommst 45 aus dem Portfolio, im Slump ist beides null. Heute bleiben $30 - 26.5 = 3.5$ übrig – risikolos.\nDas kann kein Gleichgewicht sein. Ohne Arbitrage muss der Optionspreis gleich dem Wert des Replikationsportfolios sein. **Der Schlüssel zur Optionsbewertung: Replikation und Arbitrage.**', 'Slide: the call trades at 30 instead of 26.50. Then: **sell the call** and **buy the replicating portfolio** (buy 0.592 shares, borrow 32.7 at 25%). In the boom you pay 45 to the call buyer and receive 45 from the portfolio; in the slump both are zero. Today you keep $30 - 26.5 = 3.5$ – risk-free.\nThis cannot be an equilibrium. Without arbitrage the option price must equal the value of the replicating portfolio. **The key to option pricing: replication and arbitrage.**'),
          },
          {
            t: 'choice', q: L('Wie nutzt du Hedgys Angebot risikolos aus?', 'How do you exploit Hedgy’s offer without risk?'),
            options: [
              { text: L('Call an Hedgy verkaufen, $\\Delta$ Aktien kaufen und $|B|$ leihen', 'Sell the call to Hedgy, buy $\\Delta$ shares and borrow $|B|$'), ok: true },
              { text: L('Call an Hedgy verkaufen und die ganze Prämie risikolos anlegen', 'Sell the call to Hedgy and invest the whole premium risk-free'), ok: false, fb: L('Ungehedgt: Im Boom musst du die Aktie für 100 liefern und verlierst.', 'Unhedged: in the boom you must deliver the share for 100 and lose.') },
              { text: L('Call an Hedgy verkaufen, $\\Delta$ Aktien leerverkaufen und $|B|$ anlegen', 'Sell the call to Hedgy, short $\\Delta$ shares and invest $|B|$'), ok: false, fb: L('Falsche Richtung: Als Call-Verkäufer bist du short in der Aktie. Zum Absichern musst du Aktien **kaufen**.', 'Wrong direction: as the call writer you are short the stock. To hedge you must **buy** shares.') },
            ],
          },
          {
            t: 'table', xp: 20, q: L('Fülle die Cash Flows pro Call aus (+ = Einnahme, − = Ausgabe).', 'Fill in the cash flows per call (+ = inflow, − = outflow).'),
            cols: ['', L('Heute', 'Today'), 'Boom', 'Slump'],
            rows: (p) => {
              const o = one(100, p.u, p.d, p.R, p.K), X = o.V + p.x;
              return [
                { label: L('Call an Hedgy verkaufen', 'Sell call to Hedgy'), cells: [n(X), { a: -o.Cu }, 0] },
                { label: L('$\\Delta$ Aktien kaufen', 'Buy $\\Delta$ shares'), cells: [{ a: -o.D * 100 }, { a: o.D * p.u * 100 }, { a: o.D * p.d * 100 }] },
                { label: L('$|B|$ leihen', 'Borrow $|B|$'), cells: [{ a: -o.B }, { a: o.B * p.R }, { a: o.B * p.R }] },
                { label: L('**Total**', '**Total**'), cells: [{ a: p.x }, { a: 0 }, { a: 0 }] },
              ];
            },
            hints: [L('Heute: Prämie rein, Aktien kosten $\\Delta \\times 100$, der Kredit bringt $|B|$. In einem Jahr: Kredit mit $|B|\\,R$ zurückzahlen.', 'Today: premium in, shares cost $\\Delta \\times 100$, the loan brings $|B|$. In a year: repay the loan with $|B|\\,R$.')],
            explain: (p) => L(`Heute bleibt die Differenz zwischen Hedgys Preis und dem Replikationswert: $+${n(p.x)}$ pro Call. Danach ist alles null – egal ob Boom oder Slump.`, `Today you keep the difference between Hedgy’s price and the replication value: $+${n(p.x)}$ per call. Afterwards everything is zero – boom or slump.`),
          },
          {
            t: 'choice', q: L('Und wenn Hedgy stattdessen Calls **unter** dem Replikationswert anbieten würde?', 'And if Hedgy instead **offered** calls below the replication value?'),
            options: [
              { text: L('Call kaufen, $\\Delta$ Aktien leerverkaufen und den Erlös risikolos anlegen', 'Buy the call, short $\\Delta$ shares and invest the proceeds risk-free'), ok: true },
              { text: L('Call kaufen und zusätzlich $\\Delta$ Aktien kaufen, um den Gewinn zu verdoppeln', 'Buy the call and also buy $\\Delta$ shares to double the profit'), ok: false, fb: L('Das verdoppelt das **Risiko**, nicht den sicheren Gewinn. Gegen den Long Call sichert man mit einer Short-Position ab.', 'That doubles the **risk**, not the safe profit. A long call is hedged with a short position.') },
              { text: L('Nichts tun: Arbitrage funktioniert nur, wenn eine Option zu teuer ist', 'Do nothing: arbitrage only works when an option is too expensive'), ok: false, fb: L('Arbitrage funktioniert in beide Richtungen: das Billige kaufen, das Teure (hier: das Replikationsportfolio) verkaufen.', 'Arbitrage works both ways: buy the cheap one, sell the expensive one (here: the replicating portfolio).') },
            ],
          },
          { t: 'say', who: 'dora', text: L('Vielen Dank, Herr McFund. Ihr Geld nehme ich gerne. Ihr Risiko nicht.', 'Thank you, Mr McFund. I’ll gladly take your money. Not your risk.') },
          { t: 'say', who: 'hedgy', text: L('Moment … wer hat hier gerade wen …? Ich ruf zurück.', 'Wait … who just did what to whom …? I’ll call you back.') },
          { t: 'effect', text: L('Risikoloser Gewinn für Haju.', 'Risk-free profit for Haju.'), effect: { value: 3, trust: 2, xp: 8 } },
        ],
      },

      {
        id: 'k9s4', title: L('Pedalo im Sturm', 'Pedalo in a storm'), kind: 'story', minutes: 14,
        blurb: L('Volatilität, zwei Perioden, Delta im Zeitablauf', 'Volatility, two periods, delta over time'),
        params: (R) => ({ u: R.pick([1.4, 1.5]), d: R.pick([0.7, 0.75]), R: R.pick([1.05, 1.1]) }),
        steps: [
          { t: 'say', who: 'kurt', text: L('In meinen Ferien war das Meer spiegelglatt. Die Zahnrad-Aktie dagegen schaukelt wie ein Pedalo im Sturm. Schadet das Dieters Call?', 'On my holiday the sea was flat as a mirror. The Zahnrad share, on the other hand, rocks like a pedalo in a storm. Does that hurt Dieter’s call?') },
          {
            t: 'concept', title: L('Die Rolle der Volatilität', 'The role of volatility'), slide: L('H6a · Folie 11', 'H6a · slide 11'),
            body: L('Folie: Statt 145/69 springt die Aktie auf 160 oder 62.5. Der Call mit $K = 100$ ist dann $C = 0.615 \\times 100 - 30.8 = 30.7$ wert statt 26.5.\nDer Grund: Im Slump ist der Call so oder so null – mehr Absturz kostet nichts. Im Boom zahlt er mehr. **Der Callwert steigt mit der Volatilität.**', 'Slide: instead of 145/69 the stock jumps to 160 or 62.5. The call with $K = 100$ is then worth $C = 0.615 \\times 100 - 30.8 = 30.7$ instead of 26.5.\nThe reason: in the slump the call is zero anyway – a deeper crash costs nothing. In the boom it pays more. **Call value increases with volatility.**'),
          },
          {
            t: 'num', q: (p) => L(`Zahnrad: 100 heute, ${n(p.u * 100, 0)} oder ${n(p.d * 100, 0)}, $R = ${n(p.R)}$, $K = 100$. Callwert?`, `Zahnrad: 100 today, ${n(p.u * 100, 0)} or ${n(p.d * 100, 0)}, $R = ${n(p.R)}$, $K = 100$. Call value?`),
            a: (p) => one(100, p.u, p.d, p.R, 100).V, xp: 6,
            explain: (p) => { const o = one(100, p.u, p.d, p.R, 100); return `$\\Delta = ${n(o.D, 3)}$, $B = ${n(o.B)}$, $C = ${n(o.V)}$`; },
          },
          {
            t: 'num', q: (p) => L(`Dieselbe Aktie, aber stürmischer: ${n((p.u + 0.15) * 100, 0)} oder ${n((p.d - 0.1) * 100, 0)}. Callwert?`, `Same stock, but stormier: ${n((p.u + 0.15) * 100, 0)} or ${n((p.d - 0.1) * 100, 0)}. Call value?`),
            a: (p) => one(100, p.u + 0.15, p.d - 0.1, p.R, 100).V, xp: 8,
            explain: (p) => { const a = one(100, p.u, p.d, p.R, 100).V, o = one(100, p.u + 0.15, p.d - 0.1, p.R, 100); return L(`$\\Delta = ${n(o.D, 3)}$, $B = ${n(o.B)}$, $C = ${n(o.V)}$ > ${n(a)}.`, `$\\Delta = ${n(o.D, 3)}$, $B = ${n(o.B)}$, $C = ${n(o.V)}$ > ${n(a)}.`); },
          },
          {
            t: 'choice', q: L('Warum ist der Call bei mehr Volatilität mehr wert?', 'Why is the call worth more with more volatility?'),
            options: [
              { text: L('Mehr Upside, während der Verlust im Slump bei null gekappt bleibt', 'More upside, while the loss in the slump stays capped at zero'), ok: true },
              { text: L('Mehr Volatilität erhöht die erwartete Rendite der Aktie und damit den Call', 'More volatility raises the stock’s expected return and thus the call'), ok: false, fb: L('Die erwartete Rendite kommt in der Bewertung gar nicht vor (Folie 5).', 'The expected return does not appear in the valuation at all (slide 5).') },
              { text: L('Mehr Volatilität senkt den Diskontsatz, mit dem man den Call abzinst', 'More volatility lowers the discount rate used for the call'), ok: false, fb: L('Abgezinst wird mit $R$ – und der hängt nicht von der Volatilität ab.', 'Discounting uses $R$ – which does not depend on volatility.') },
            ],
          },
          {
            t: 'concept', title: L('Zwei Perioden', 'Two periods'), slide: L('H6a · Folien 12–13', 'H6a · slides 12–13'),
            body: (p) => L(`Jetzt läuft der Call zwei Jahre ($K = 100$). Zahnrad: 100 → ${n(p.u * 100, 1)} oder ${n(p.d * 100, 1)} → ${n(p.u * p.u * 100, 2)}, ${n(p.u * p.d * 100, 2)} oder ${n(p.d * p.d * 100, 2)}. $R = ${n(p.R)}$ pro Jahr.\nMan löst **rückwärts**: zuerst in jedem Knoten von Datum 1 einen Ein-Perioden-Baum, dann mit diesen Werten Datum 0.\nFolie (145/69, $R = 1.25$): Boom $\\Delta = 1$, $B = -80$, $C_u = 65$; Slump alles 0; heute $\\Delta = 0.855$, $B = -47.21$, $C = 38.3$.`, `Now the call runs for two years ($K = 100$). Zahnrad: 100 → ${n(p.u * 100, 1)} or ${n(p.d * 100, 1)} → ${n(p.u * p.u * 100, 2)}, ${n(p.u * p.d * 100, 2)} or ${n(p.d * p.d * 100, 2)}. $R = ${n(p.R)}$ per year.\nYou solve **backwards**: first a one-period tree at each node of date 1, then date 0 with those values.\nSlide (145/69, $R = 1.25$): boom $\\Delta = 1$, $B = -80$, $C_u = 65$; slump all 0; today $\\Delta = 0.855$, $B = -47.21$, $C = 38.3$.`),
          },
          {
            t: 'table', xp: 30, q: L('Fülle die Tabelle für den zweijährigen Call aus.', 'Fill in the table for the two-year call.'),
            cols: ['', '$\\Delta$', '$B$', L('Optionswert', 'Option value')],
            rows: (p) => {
              const o = two(100, p.u, p.d, p.R, 100);
              return [
                { label: L(`Datum 1, Boom ($S = ${n(p.u * 100, 0)}$)`, `Date 1, boom ($S = ${n(p.u * 100, 0)}$)`), cells: [{ a: o.Du, dec: 3 }, { a: o.Bu }, { a: o.Vu }] },
                { label: L(`Datum 1, Slump ($S = ${n(p.d * 100, 0)}$)`, `Date 1, slump ($S = ${n(p.d * 100, 0)}$)`), cells: [{ a: o.Dd, dec: 3 }, { a: o.Bd }, { a: o.Vd }] },
                { label: L('Datum 0 ($S = 100$)', 'Date 0 ($S = 100$)'), cells: [{ a: o.D0, dec: 3 }, { a: o.B0 }, { a: o.V }] },
              ];
            },
            hints: [L('Boom-Knoten: $\\Delta = (C_{uu} - C_{ud})/(u^2S - udS)$, $B$ aus $\\Delta \\cdot udS + R\\,B = C_{ud}$.', 'Boom node: $\\Delta = (C_{uu} - C_{ud})/(u^2S - udS)$, $B$ from $\\Delta \\cdot udS + R\\,B = C_{ud}$.'), L('Datum 0: dieselben Formeln mit $C_u$ und $C_d$ aus Datum 1 als «Auszahlungen».', 'Date 0: the same formulas with $C_u$ and $C_d$ from date 1 as "payoffs".')],
            explain: (p) => { const o = two(100, p.u, p.d, p.R, 100), a = one(100, p.u, p.d, p.R, 100).V; return L(`Zwei Jahre: $C = ${n(o.V)}$ statt ${n(a)} für ein Jahr – mehr Laufzeit, mehr Wert (Volatilitäts- und Zinseffekt).`, `Two years: $C = ${n(o.V)}$ instead of ${n(a)} for one year – more time, more value (volatility and interest rate effect).`); },
          },
          {
            t: 'choice', q: L('Wie verändert sich $\\Delta$, wenn Zahnrad nach Jahr 1 gestiegen ist?', 'How does $\\Delta$ change if Zahnrad has risen after year 1?'),
            options: [
              { text: L('Es steigt: Der Call wird der Aktie ähnlicher, man kauft Aktien nach', 'It rises: the call becomes more like the stock, you buy more shares'), ok: true },
              { text: L('Es sinkt: Der Hebel nimmt ab, man verkauft einen Teil der Aktien', 'It falls: leverage declines, you sell part of the shares'), ok: false, fb: L('Im Boom-Knoten wird der Call wahrscheinlicher ausgeübt → $\\Delta$ steigt Richtung 1.', 'At the boom node the call is more likely to be exercised → $\\Delta$ rises towards 1.') },
              { text: L('Es bleibt gleich: Delta ist eine feste Eigenschaft jedes Calls', 'It stays the same: delta is a fixed property of every call'), ok: false, fb: L('Gerade nicht: Folie 13 zeigt 0.855 heute, 1 nach Boom, 0 nach Slump.', 'Precisely not: slide 13 shows 0.855 today, 1 after a boom, 0 after a slump.') },
            ],
            explain: L('Ein Call ist eine **dynamisch angepasste** gehebelte Long-Position: Wer ihn kauft, kauft implizit eine Strategie, die bei steigenden Kursen nachkauft und bei fallenden verkauft.', 'A call is a **dynamically rebalanced** levered long position: buying one implicitly buys a strategy that buys more as the price rises and sells as it falls.'),
          },
          { t: 'say', who: 'dieter', text: L('Ein Call kauft automatisch nach, wenn es steigt, und verkauft, wenn es fällt? Das ist ja genau meine Anlagestrategie!', 'A call automatically buys more when prices rise and sells when they fall? That’s exactly my investment strategy!') },
          { t: 'say', who: 'kurt', text: L('Nur dass deine nicht automatisch ist, Dieter. Sondern emotional.', 'Except yours isn’t automatic, Dieter. It’s emotional.') },
          { t: 'effect', text: L('Volatilität und Laufzeit verstanden.', 'Volatility and time to maturity understood.'), effect: { trust: 2, xp: 8 } },
        ],
      },

      {
        id: 'k9s5', title: L('Dieters Bauchgefühl', 'Dieter’s gut feeling'), kind: 'story', minutes: 12,
        blurb: L('Risikoneutrale Wahrscheinlichkeiten, eine und zwei Perioden', 'Risk-neutral probabilities, one and two periods'),
        params: (R) => ({ u: R.pick([1.4, 1.45, 1.5]), d: R.pick([0.7, 0.75]), R: R.pick([1.05, 1.1]), K2: R.pick([110, 120]), pb: R.pick([0.7, 0.8, 0.9]) }),
        steps: [
          { t: 'say', who: 'dieter', text: (p) => L(`Ich sag dir was: Die Wahrscheinlichkeit für einen Boom bei Zahnrad ist ${pc(p.pb)}. Mindestens! Das muss doch in den Preis.`, `I’ll tell you something: the probability of a boom at Zahnrad is ${pc(p.pb)}. At least! That has to go into the price.`) },
          {
            t: 'concept', title: L('Risikoneutrale Wahrscheinlichkeiten', 'Risk-neutral probabilities'), slide: L('H6a · Folien 14–15', 'H6a · slides 14–15'), unlock: 'rnq',
            body: L('Setzt man $\\Delta$ und $B$ in $C = \\Delta S + B$ ein, entsteht eine Formel, die **aussieht** wie ein Erwartungswert, abgezinst mit $r_f$. Das Gewicht $q$ heisst **risikoneutrale Wahrscheinlichkeit** des Up-Zustands.', 'Plugging $\\Delta$ and $B$ into $C = \\Delta S + B$ gives a formula that **looks like** an expected value discounted at $r_f$. The weight $q$ is called the **risk-neutral probability** of the up state.'),
            tex: 'C = \\frac{q\\,C_u + (1 - q)\\,C_d}{R}, \\qquad q = \\frac{R - d}{u - d}, \\quad 1 - q = \\frac{u - R}{u - d}',
            after: L('Wir behaupten **nicht**, dass Investoren risikoneutral sind. Wir können Optionen nur so bewerten, **als ob** sie es wären – weil sich die Auszahlung perfekt replizieren und damit absichern lässt. Das Risiko lässt sich eliminieren.', 'We are **not** saying investors are risk neutral. We can only value options **as if** they were – because the payoff can be perfectly replicated and therefore hedged. The risk can be eliminated.'),
          },
          {
            t: 'num', q: (p) => L(`$u = ${n(p.u)}$, $d = ${n(p.d)}$, $R = ${n(p.R)}$. Risikoneutrale Wahrscheinlichkeit $q$?`, `$u = ${n(p.u)}$, $d = ${n(p.d)}$, $R = ${n(p.R)}$. Risk-neutral probability $q$?`),
            a: (p) => (p.R - p.d) / (p.u - p.d), dec: 3, xp: 6,
            mistakes: [{ a: (p) => (p.u - p.R) / (p.u - p.d), fb: L('Das ist $1 - q$, die Wahrscheinlichkeit des Down-Zustands.', 'That is $1 - q$, the probability of the down state.') }],
            explain: (p) => `$q = \\frac{${n(p.R)} - ${n(p.d)}}{${n(p.u)} - ${n(p.d)}} = ${n((p.R - p.d) / (p.u - p.d), 3)}$`,
          },
          {
            t: 'num', q: L('Ein-Jahres-Call mit $K = 100$ ($S = 100$). Wert mit $q$?', 'One-year call with $K = 100$ ($S = 100$). Value using $q$?'),
            a: (p) => one(100, p.u, p.d, p.R, 100).V, xp: 6,
            explain: (p) => { const o = one(100, p.u, p.d, p.R, 100); const e = `$\\frac{${n(o.q, 3)} \\times ${n(o.Cu, 0)} + ${n(1 - o.q, 3)} \\times 0}{${n(p.R)}} = ${n(o.V)}$`; return L(`${e} – dasselbe wie mit der Replikation.`, `${e} – the same as with replication.`); },
          },
          {
            t: 'num', q: (p) => L(`Dieters Rechnung: erwartete Auszahlung mit **seiner** Wahrscheinlichkeit von ${pc(p.pb)}, abgezinst mit dem risikolosen Zins. Welchen Wert bekommt er?`, `Dieter’s calculation: expected payoff with **his** probability of ${pc(p.pb)}, discounted at the risk-free rate. What value does he get?`),
            a: (p) => p.pb * (p.u * 100 - 100) / p.R, xp: 6,
            explain: (p) => { const o = one(100, p.u, p.d, p.R, 100); return L(`$${n(p.pb, 1)} \\times ${n(o.Cu, 0)}/${n(p.R)} = ${n(p.pb * o.Cu / p.R)}$ – ${p.pb > o.q ? 'zu hoch' : 'nicht'} gegenüber dem arbitragefreien Wert ${n(o.V)}. Mit echten Wahrscheinlichkeiten müsste man mit der (hohen und sich ständig ändernden) Rendite der Option abzinsen, nicht mit $r_f$.`, `$${n(p.pb, 1)} \\times ${n(o.Cu, 0)}/${n(p.R)} = ${n(p.pb * o.Cu / p.R)}$ – ${p.pb > o.q ? 'too high' : 'not equal'} compared with the arbitrage-free value ${n(o.V)}. With real probabilities you would have to discount at the option’s (high and constantly changing) expected return, not at $r_f$.`); },
          },
          {
            t: 'choice', q: L('Warum gehört Dieters Wahrscheinlichkeit nicht in den Optionspreis?', 'Why does Dieter’s probability not belong in the option price?'),
            options: [
              { text: L('Weil sich die Option mit Aktie und Bond exakt nachbauen lässt und ihr Preis daraus folgt', 'Because the option can be replicated exactly with stock and bond, and its price follows from them'), ok: true },
              { text: L('Weil Investoren an der Börse im Durchschnitt tatsächlich risikoneutral handeln', 'Because investors in the market do in fact act risk-neutrally on average'), ok: false, fb: L('Folie 15: «which we are not saying that they are». $q$ ist ein Rechentrick, keine Aussage über Präferenzen.', 'Slide 15: "which we are not saying that they are". $q$ is a computational device, not a statement about preferences.') },
              { text: L('Weil Dieters Wahrscheinlichkeit zu optimistisch und darum unbrauchbar ist', 'Because Dieter’s probability is too optimistic and therefore useless'), ok: false, fb: L('Auch eine **korrekte** Wahrscheinlichkeit gehört nicht hinein. Die Erwartungen der Investoren stecken schon im Aktienkurs $S$.', 'Even a **correct** probability does not belong in it. Investors’ expectations are already embedded in the stock price $S$.') },
            ],
          },
          {
            t: 'concept', title: L('Mehrere Perioden', 'Several periods'), slide: L('H6a · Folie 16', 'H6a · slide 16'), unlock: 'rnmulti',
            body: L('Für **europäische** Optionen: risikoneutrale Wahrscheinlichkeiten der Endknoten berechnen ($q^2$, $2q(1-q)$, $(1-q)^2$ bei zwei Perioden), die risikoneutral erwartete Auszahlung bilden und mit dem risikolosen Zins abzinsen.', 'For **European** options: compute the risk-neutral probabilities of the end nodes ($q^2$, $2q(1-q)$, $(1-q)^2$ for two periods), take the risk-neutral expected payoff and discount at the risk-free rate.'),
            tex: 'C = \\frac{q^2 C_{uu} + 2q(1 - q)\\,C_{ud} + (1 - q)^2 C_{dd}}{R^2}',
          },
          {
            t: 'num', q: (p) => L(`Europäischer Call, 2 Jahre, $K = ${p.K2}$, gleicher Baum (Endkurse ${n(p.u * p.u * 100, 2)}, ${n(p.u * p.d * 100, 2)}, ${n(p.d * p.d * 100, 2)}). Wert?`, `European call, 2 years, $K = ${p.K2}$, same tree (end prices ${n(p.u * p.u * 100, 2)}, ${n(p.u * p.d * 100, 2)}, ${n(p.d * p.d * 100, 2)}). Value?`),
            a: (p) => two(100, p.u, p.d, p.R, p.K2).V, xp: 10,
            mistakes: [{ a: (p) => { const o = two(100, p.u, p.d, p.R, p.K2); return (o.q * o.q * o.uu + 2 * o.q * (1 - o.q) * o.ud + (1 - o.q) ** 2 * o.dd) / p.R; }, fb: L('Zwei Perioden: mit $R^2$ abzinsen, nicht mit $R$.', 'Two periods: discount with $R^2$, not $R$.') }],
            explain: (p) => { const o = two(100, p.u, p.d, p.R, p.K2); return `$\\frac{${n(o.q * o.q, 4)} \\times ${n(o.uu)} + ${n(2 * o.q * (1 - o.q), 4)} \\times ${n(o.ud)} + ${n((1 - o.q) ** 2, 4)} \\times ${n(o.dd)}}{${n(p.R)}^2} = ${n(o.V)}$`; },
          },
          {
            t: 'worked', title: L('Folienbeispiel', 'Slide example'), slide: L('H6a · Folien 15–16', 'H6a · slides 15–16'),
            steps: [
              '$q = \\frac{1.25 - 0.69}{1.45 - 0.69} = 0.737$, $C = \\frac{0.737 \\times 45 + 0}{1.25} = 26.5$',
              L('Kontrolle mit der Aktie: $\\frac{0.737 \\times 145 + 0.263 \\times 69}{1.25} = 100$ – unter $q$ verdient auch die Aktie genau $r_f$.', 'Check with the stock: $\\frac{0.737 \\times 145 + 0.263 \\times 69}{1.25} = 100$ – under $q$ the stock also earns exactly $r_f$.'),
              L('Zwei Perioden, $K = 100$: Nur der Knoten 210.25 ist im Geld. $C = \\frac{0.737^2 \\times 110.25}{1.25^2} = 38.3$', 'Two periods, $K = 100$: only the 210.25 node is in the money. $C = \\frac{0.737^2 \\times 110.25}{1.25^2} = 38.3$'),
            ],
          },
          { t: 'say', who: 'dieter', text: L('Also ist mein Bauchgefühl … egal?', 'So my gut feeling is … irrelevant?') },
          { t: 'say', who: 'miller', text: L('Für den Optionspreis ja. Für den Aktienkurs nicht – dort steckt es schon drin, zusammen mit dem Bauchgefühl aller anderen.', 'For the option price, yes. Not for the stock price – it is already in there, together with everybody else’s gut feeling.') },
          { t: 'effect', text: L('Risikoneutrale Bewertung gemeistert.', 'Risk-neutral valuation mastered.'), effect: { trust: 2, xp: 8 } },
        ],
      },

      {
        id: 'k9s6', title: L('Kurts Versicherung', 'Kurt’s insurance'), kind: 'story', minutes: 12,
        blurb: L('Puts bewerten und replizieren, Put-Call-Parität', 'Valuing and replicating puts, put-call parity'),
        params: (R) => ({ u: R.pick([1.4, 1.45, 1.5]), d: R.pick([0.65, 0.7, 0.75]), R: R.pick([1.05, 1.1, 1.25]), div: R.pick([2, 3, 5]) }),
        steps: [
          { t: 'say', who: 'kurt', text: L('Haju hält Zahnrad-Aktien. Ich will das Recht, sie in einem Jahr für 100 zu verkaufen, egal was passiert. Dann kann ich beruhigt zurück in die Ferien.', 'Haju holds Zahnrad shares. I want the right to sell them for 100 in a year, whatever happens. Then I can go back on holiday with peace of mind.') },
          { t: 'say', who: 'vreni', text: L('Das ist ja wie meine Hausratversicherung, Schätzli! Nur ohne den netten Herrn, der jedes Jahr zum Kaffee vorbeikommt.', 'That’s just like my home contents insurance, dear! Only without the nice gentleman who drops by for coffee every year.') },
          {
            t: 'concept', title: L('Der Put im Binomialmodell', 'The put in the binomial model'), slide: L('H6a · Folien 17–18', 'H6a · slides 17–18'),
            body: (p) => L(`Gleicher Baum wie beim Call: Zahnrad 100 → ${n(p.u * 100, 0)} oder ${n(p.d * 100, 0)}, $R = ${n(p.R)}$. Der Put mit $K = 100$ zahlt im Boom $\\max[0, 100 - ${n(p.u * 100, 0)}] = 0$ und im Slump $\\max[0, 100 - ${n(p.d * 100, 0)}]$.\nMan kann ihn replizieren wie den Call – oder direkt mit $q$ bewerten. Folie: $P = \\frac{0.737 \\times 0 + 0.263 \\times 31}{1.25} = 6.5$.`, `Same tree as for the call: Zahnrad 100 → ${n(p.u * 100, 0)} or ${n(p.d * 100, 0)}, $R = ${n(p.R)}$. The put with $K = 100$ pays $\\max[0, 100 - ${n(p.u * 100, 0)}] = 0$ in the boom and $\\max[0, 100 - ${n(p.d * 100, 0)}]$ in the slump.\nIt can be replicated like the call – or valued directly with $q$. Slide: $P = \\frac{0.737 \\times 0 + 0.263 \\times 31}{1.25} = 6.5$.`),
          },
          {
            t: 'num', q: L('Wert des Puts heute?', 'Value of the put today?'),
            a: (p) => one(100, p.u, p.d, p.R, 100, true).V, xp: 8,
            mistakes: [{ a: (p) => { const o = one(100, p.u, p.d, p.R, 100, true); return o.q * o.Cd / p.R; }, fb: L('Der Put zahlt im **Down**-Zustand – gewichte ihn mit $1 - q$, nicht mit $q$.', 'The put pays in the **down** state – weight it with $1 - q$, not $q$.') }],
            explain: (p) => { const o = one(100, p.u, p.d, p.R, 100, true); return `$q = ${n(o.q, 3)}$, $P = \\frac{${n(1 - o.q, 3)} \\times ${n(o.Cd, 0)}}{${n(p.R)}} = ${n(o.V)}$`; },
          },
          {
            t: 'concept', title: L('Den Put replizieren', 'Replicating the put'), slide: L('H6a · Folie 19', 'H6a · slide 19'), unlock: 'putrepl',
            body: L('Dieselben zwei Gleichungen, nur mit $P_u$ und $P_d$. Folie: $\\Delta = -31/76 = -0.408$, $B = 47.3$, $P = -0.408 \\times 100 + 47.3 = 6.5$.', 'The same two equations, just with $P_u$ and $P_d$. Slide: $\\Delta = -31/76 = -0.408$, $B = 47.3$, $P = -0.408 \\times 100 + 47.3 = 6.5$.'),
            tex: '\\Delta = \\frac{P_u - P_d}{uS - dS}, \\qquad B = \\frac{u\\,P_d - d\\,P_u}{(u - d)\\,R}, \\qquad P = \\Delta\\,S + B',
          },
          {
            t: 'num', q: L('Delta des Puts?', 'Delta of the put?'),
            a: (p) => one(100, p.u, p.d, p.R, 100, true).D, dec: 3, xp: 6,
            mistakes: [{ a: (p) => -one(100, p.u, p.d, p.R, 100, true).D, fb: L('Vorzeichen: $P_u - P_d$ ist negativ – der Put verliert, wenn die Aktie steigt.', 'Sign: $P_u - P_d$ is negative – the put loses when the stock rises.') }],
            explain: (p) => { const o = one(100, p.u, p.d, p.R, 100, true); return `$\\Delta = \\frac{0 - ${n(o.Cd, 0)}}{${n(p.u * 100, 0)} - ${n(p.d * 100, 0)}} = ${n(o.D, 3)}$`; },
          },
          {
            t: 'num', q: L('Und $B$?', 'And $B$?'),
            a: (p) => one(100, p.u, p.d, p.R, 100, true).B, xp: 6,
            explain: (p) => { const o = one(100, p.u, p.d, p.R, 100, true); return `$B = \\frac{${n(p.u)} \\times ${n(o.Cd, 0)}}{(${n(p.u)} - ${n(p.d)}) \\times ${n(p.R)}} = ${n(o.B)}$; $P = ${n(o.D, 3)} \\times 100 + ${n(o.B)} = ${n(o.V)}$`; },
          },
          {
            t: 'choice', q: L('Ein Put ist also …', 'So a put is …'),
            options: [
              { text: L('ein Leerverkauf der Aktie, kombiniert mit einer risikolosen Anlage', 'a short sale of the stock combined with a risk-free investment'), ok: true },
              { text: L('ein Aktienkauf, der teilweise mit einem risikolosen Kredit finanziert ist', 'a share purchase partly financed with a risk-free loan'), ok: false, fb: L('Das ist der Call. Beim Put ist $\\Delta \\le 0$ und $B \\ge 0$.', 'That is the call. For a put $\\Delta \\le 0$ and $B \\ge 0$.') },
              { text: L('ein Aktienkauf, kombiniert mit einer zusätzlichen risikolosen Anlage', 'a share purchase combined with an additional risk-free investment'), ok: false, fb: L('Aktie plus Bond steigt mit der Aktie. Ein Put muss fallen, wenn die Aktie steigt.', 'Stock plus bond rises with the stock. A put must fall when the stock rises.') },
            ],
          },
          {
            t: 'concept', title: L('Put-Call-Parität', 'Put-call parity'), slide: L('H6a · Folien 20–21', 'H6a · slides 20–21'), unlock: 'pcp',
            body: L('**Aktie kaufen und $PV(K)$ leihen** zahlt bei Verfall $S_T - K$. **Call kaufen und Put verkaufen** zahlt ebenfalls $S_T - K$: über $K$ über den Call, unter $K$ über den Put, den man bedienen muss. Gleiche Auszahlung → gleicher Preis heute. Für europäische Optionen auf dieselbe Aktie, mit gleichem $K$ und gleicher Laufzeit:', '**Buying the share and borrowing $PV(K)$** pays $S_T - K$ at maturity. **Buying a call and selling a put** also pays $S_T - K$: above $K$ via the call, below $K$ via the put you must honour. Same payoff → same price today. For European options on the same stock, with the same $K$ and maturity:'),
            tex: 'C - P = S - PV(K), \\qquad \\text{with dividends: } C - P = S - PV(Div) - PV(K)',
            after: L('Folie: $26.5 - 6.5 = 100 - 80$.', 'Slide: $26.5 - 6.5 = 100 - 80$.'),
          },
          {
            t: 'num', q: (p) => L(`Der Call auf denselben Baum kostet ${n(one(100, p.u, p.d, p.R, 100).V)}. Put-Preis nach Put-Call-Parität?`, `The call on the same tree costs ${n(one(100, p.u, p.d, p.R, 100).V)}. Put price by put-call parity?`),
            a: (p) => one(100, p.u, p.d, p.R, 100).V - 100 + 100 / p.R, xp: 6,
            mistakes: [{ a: (p) => one(100, p.u, p.d, p.R, 100).V - 100 + 100, fb: L('$K$ muss abgezinst werden: $PV(K) = K/R$.', '$K$ must be discounted: $PV(K) = K/R$.') }],
            explain: (p) => { const e = `$P = ${n(one(100, p.u, p.d, p.R, 100).V)} - 100 + 100/${n(p.R)} = ${n(one(100, p.u, p.d, p.R, 100).V - 100 + 100 / p.R)}$`; return L(`${e} – derselbe Wert wie mit $q$.`, `${e} – the same value as with $q$.`); },
          },
          {
            t: 'num', q: (p) => L(`Andere Situation: Zahnrad zahlt vor Verfall eine Dividende mit Barwert ${p.div}. $S = 100$, $PV(K) = ${n(100 / p.R)}$. Wie gross ist $C - P$ jetzt?`, `A different situation: Zahnrad pays a dividend with PV ${p.div} before maturity. $S = 100$, $PV(K) = ${n(100 / p.R)}$. What is $C - P$ now?`),
            a: (p) => 100 - p.div - 100 / p.R, xp: 6,
            mistakes: [{ a: (p) => 100 - 100 / p.R, fb: L('Die Dividende fehlt: Der Call-Halter bekommt sie nicht, darum $S - PV(Div)$.', 'The dividend is missing: the call holder does not receive it, hence $S - PV(Div)$.') }],
            explain: (p) => `$100 - ${p.div} - ${n(100 / p.R)} = ${n(100 - p.div - 100 / p.R)}$`,
          },
          {
            t: 'choice', q: L('Für welche Optionen gilt die Put-Call-Parität **nicht** zwingend?', 'For which options does put-call parity **not** necessarily hold?'),
            options: [
              { text: L('Für amerikanische Puts, die man vorzeitig ausüben kann', 'For American puts, which can be exercised early'), ok: true },
              { text: L('Für europäische Optionen auf Aktien mit Dividende', 'For European options on dividend-paying stocks'), ok: false, fb: L('Die gilt – mit $S - PV(Div)$ statt $S$.', 'It holds – with $S - PV(Div)$ instead of $S$.') },
              { text: L('Für europäische Optionen mit $K$ über dem Aktienkurs', 'For European options with $K$ above the stock price'), ok: false, fb: L('Die Parität gilt für jedes $K$ – das Argument verwendet nur die Auszahlung bei Verfall.', 'Parity holds for any $K$ – the argument only uses the payoff at maturity.') },
            ],
            explain: L('Der Beweis setzt voraus, dass alle Positionen bis zum Verfall gehalten werden (Folie 30). Beim amerikanischen Put kann vorzeitige Ausübung optimal sein.', 'The proof assumes all positions are held until maturity (slide 30). For an American put, early exercise can be optimal.'),
          },
          { t: 'say', who: 'kurt', text: L('Versichert. Ich buche die Malediven.', 'Insured. I’m booking the Maldives.') },
          { t: 'effect', text: L('Puts und Put-Call-Parität sitzen.', 'Puts and put-call parity are in place.'), effect: { trust: 3, xp: 8 } },
        ],
      },

      {
        id: 'k9s7', title: L('Black und Scholes', 'Black and Scholes'), kind: 'story', minutes: 14,
        blurb: L('Black-Scholes-Formel, Volatilität schätzen, Puts via Parität', 'Black-Scholes formula, estimating volatility, puts via parity'),
        params: (R) => ({ S: R.pick([90, 100, 110, 120]), t: R.pick([0.5, 1, 2]), s: R.pick([0.2, 0.3, 0.4]), r: R.pick([0.05, 0.08, 0.1]), sd: R.pick([0.015, 0.02, 0.025]) }),
        steps: [
          { t: 'narr', text: L('Dora legt die Serviette weg und dreht ihren Bildschirm um. Sechs Monitore, alle rot und grün.', 'Dora puts the napkin away and turns her screen around. Six monitors, all red and green.') },
          { t: 'say', who: 'dora', text: L('Im echten Leben gibt es nicht zwei Zustände, sondern unendlich viele. Dafür haben wir eine Formel. Sie ist älter als ich, aber schneller.', 'In real life there aren’t two states but infinitely many. For that we have a formula. It’s older than me, but faster.') },
          {
            t: 'concept', title: L('Vom Binomialmodell zu Black-Scholes', 'From the binomial model to Black-Scholes'), slide: L('H6a · Folien 22–23', 'H6a · slides 22–23'), unlock: 'bs',
            body: L('Teilt man die Laufzeit in immer mehr Binomialschritte, wird der Aktienkurs am Ende **lognormalverteilt**. Die Option lässt sich weiterhin durch eine dynamische Handelsstrategie replizieren. Heraus kommt die **Black-Scholes-Formel** für einen europäischen Call auf eine Aktie ohne Dividende:', 'Dividing the time to maturity into ever more binomial steps makes the final stock price **lognormally distributed**. The option can still be replicated by a dynamic trading strategy. The result is the **Black-Scholes formula** for a European call on a non-dividend paying stock:'),
            tex: 'C = N(d_1)\\,S - N(d_2)\\,PV(K), \\qquad d_1 = \\frac{\\ln[S/PV(K)]}{\\sigma\\sqrt{t}} + \\frac{\\sigma\\sqrt{t}}{2}, \\quad d_2 = d_1 - \\sigma\\sqrt{t}',
            after: L('$N(\\cdot)$ ist die Standardnormalverteilung, $\\sigma$ die Volatilität der stetigen Renditen, $t$ die Laufzeit in Jahren, $PV(K) = K/(1 + r)^t$. Es ist wieder $C = \\Delta S + B$: $N(d_1) = \\Delta$ und $PV(K)\\,N(d_2) = -B$. Gilt auch für **amerikanische Calls ohne Dividende**. Mit Dividenden: $S$ überall durch $S - PV(Div)$ ersetzen.', '$N(\\cdot)$ is the standard normal distribution, $\\sigma$ the volatility of continuously compounded returns, $t$ the time to maturity in years, $PV(K) = K/(1 + r)^t$. Again $C = \\Delta S + B$: $N(d_1) = \\Delta$ and $PV(K)\\,N(d_2) = -B$. Also valid for **American calls without dividends**. With dividends: replace $S$ by $S - PV(Div)$ everywhere.'),
          },
          {
            t: 'concept', title: L('Volatilität schätzen', 'Estimating volatility'), slide: L('H6a · Folien 24–25', 'H6a · slides 24–25'), unlock: 'vol',
            body: L('Aus den täglichen Schlusskursen die Log-Renditen $U_i = \\ln(S_t/S_{t-1})$ berechnen, davon die Standardabweichung. Folie: 2.32 % pro Tag. Annualisieren mit der Wurzel aus rund **250** Handelstagen.', 'From daily closing prices compute the log returns $U_i = \\ln(S_t/S_{t-1})$ and their standard deviation. Slide: 2.32% per day. Annualize with the square root of about **250** trading days.'),
            tex: '\\sigma = \\sqrt{250} \\times 2.32\\% = 36.7\\%',
          },
          {
            t: 'num', q: (p) => L(`Die Log-Renditen der Zahnrad-Aktie schwanken mit ${G.f(p.sd * 100, 1)} % pro Tag. Annualisierte Volatilität? (in %)`, `Zahnrad’s log returns have a daily standard deviation of ${G.f(p.sd * 100, 1)}%. Annualized volatility? (in %)`), unit: '%',
            a: (p) => Math.sqrt(250) * p.sd * 100, xp: 5,
            mistakes: [{ a: (p) => 250 * p.sd * 100, fb: L('Die **Varianz** wächst mit der Zeit, die Standardabweichung mit der **Wurzel** der Zeit.', 'The **variance** grows with time, the standard deviation with the **square root** of time.') }],
            explain: (p) => `$\\sqrt{250} \\times ${G.n(p.sd * 100, 1)}\\% = ${n(Math.sqrt(250) * p.sd * 100)}\\%$`,
          },
          {
            t: 'narr', text: (p) => L(`Für die Bewertung nimmt Dora eine Volatilität von $\\sigma = ${pc(p.s)}$. Zahnrad: $S = ${p.S}$, europäischer Call mit $K = 100$, Laufzeit $t = ${G.f(p.t, 1)}$ Jahre, $r = ${pc(p.r)}$ pro Jahr, keine Dividende.`, `For the valuation Dora uses a volatility of $\\sigma = ${pc(p.s)}$. Zahnrad: $S = ${p.S}$, European call with $K = 100$, maturity $t = ${G.f(p.t, 1)}$ years, $r = ${pc(p.r)}$ per year, no dividend.`),
          },
          {
            t: 'num', q: L('$PV(K)$?', '$PV(K)$?'),
            a: (p) => bs(p.S, 100, p.t, p.r, p.s).PV, xp: 4,
            explain: (p) => `$100/${n(1 + p.r)}^{${G.n(p.t, 1)}} = ${n(bs(p.S, 100, p.t, p.r, p.s).PV)}$`,
          },
          {
            t: 'num', q: L('$d_1$?', '$d_1$?'),
            a: (p) => bs(p.S, 100, p.t, p.r, p.s).d1, dec: 3, tol: { abs: 0.006 }, xp: 8,
            mistakes: [{ a: (p) => Math.log(p.S / 100) / (p.s * Math.sqrt(p.t)) + p.s * Math.sqrt(p.t) / 2, tol: { abs: 0.003 }, fb: L('Im Logarithmus steht $S/PV(K)$, nicht $S/K$.', 'The logarithm contains $S/PV(K)$, not $S/K$.') }],
            explain: (p) => { const b = bs(p.S, 100, p.t, p.r, p.s); return `$\\sigma\\sqrt{t} = ${n(b.v, 4)}$; $d_1 = \\frac{\\ln(${p.S}/${n(b.PV)})}{${n(b.v, 4)}} + \\frac{${n(b.v, 4)}}{2} = ${n(b.d1, 4)}$`; },
          },
          {
            t: 'num', q: L('$d_2$?', '$d_2$?'),
            a: (p) => bs(p.S, 100, p.t, p.r, p.s).d2, dec: 3, tol: { abs: 0.006 }, xp: 4,
            explain: (p) => { const b = bs(p.S, 100, p.t, p.r, p.s); return `$${n(b.d1, 4)} - ${n(b.v, 4)} = ${n(b.d2, 4)}$`; },
          },
          {
            t: 'num', q: (p) => { const b = bs(p.S, 100, p.t, p.r, p.s); return L(`Aus der Tabelle: $N(d_1) = ${n(b.N1, 4)}$, $N(d_2) = ${n(b.N2, 4)}$. Wert des Calls?`, `From the table: $N(d_1) = ${n(b.N1, 4)}$, $N(d_2) = ${n(b.N2, 4)}$. Value of the call?`); },
            a: (p) => { const b = bs(p.S, 100, p.t, p.r, p.s); return r4(b.N1) * p.S - r4(b.N2) * b.PV; }, xp: 10,
            mistakes: [{ a: (p) => { const b = bs(p.S, 100, p.t, p.r, p.s); return r4(b.N1) * p.S - r4(b.N2) * 100; }, fb: L('Mit $PV(K)$ rechnen, nicht mit $K$.', 'Use $PV(K)$, not $K$.') }],
            explain: (p) => { const b = bs(p.S, 100, p.t, p.r, p.s); return `$${n(b.N1, 4)} \\times ${p.S} - ${n(b.N2, 4)} \\times ${n(b.PV)} = ${n(r4(b.N1) * p.S - r4(b.N2) * b.PV)}$`; },
          },
          {
            t: 'num', q: L('Wert des europäischen Puts mit gleichem $K$ und gleicher Laufzeit?', 'Value of the European put with the same $K$ and maturity?'),
            a: (p) => { const b = bs(p.S, 100, p.t, p.r, p.s); return r4(b.N1) * p.S - r4(b.N2) * b.PV - p.S + b.PV; }, xp: 6,
            explain: (p) => { const b = bs(p.S, 100, p.t, p.r, p.s), C = r4(b.N1) * p.S - r4(b.N2) * b.PV; return L(`Folie 28: $P = C - S + PV(K) = ${n(C)} - ${p.S} + ${n(b.PV)} = ${n(C - p.S + b.PV)}$. Nur für europäische Puts.`, `Slide 28: $P = C - S + PV(K) = ${n(C)} - ${p.S} + ${n(b.PV)} = ${n(C - p.S + b.PV)}$. Only for European puts.`); },
          },
          { t: 'widget', id: 'bsCurve', K: 100, r: 0.1, S: 100, text: L('Folien 26–27: $K = 100$, $r = 10\\%$. Ziehe am Aktienkurs, an der Volatilität und an der Laufzeit. Achte auf den grünen Zeitwert: Er ist am grössten, wenn $S$ nahe bei $K$ liegt, und wächst mit $\\sigma$ und $t$.', 'Slides 26–27: $K = 100$, $r = 10\\%$. Move the stock price, volatility and time to maturity. Watch the green time value: it is largest when $S$ is close to $K$, and grows with $\\sigma$ and $t$.') },
          {
            t: 'choice', q: L('Was misst $N(d_1)$ in der Black-Scholes-Formel?', 'What does $N(d_1)$ measure in the Black-Scholes formula?'),
            options: [
              { text: L('Das Delta: die Anzahl Aktien im Replikationsportfolio', 'The delta: the number of shares in the replicating portfolio'), ok: true },
              { text: L('Den Anteil des Callwerts, der auf den Zeitwert entfällt', 'The share of the call value that is time value'), ok: false, fb: L('Der Zeitwert ist $C - \\max[S - K, 0]$. $N(d_1)$ ist laut Folie 23 das $\\Delta$.', 'Time value is $C - \\max[S - K, 0]$. By slide 23, $N(d_1)$ is $\\Delta$.') },
              { text: L('Die Wahrscheinlichkeit, dass die Aktie in einem Jahr steigt', 'The probability that the stock will rise within a year'), ok: false, fb: L('Echte Wahrscheinlichkeiten kommen in Black-Scholes nicht vor. $N(d_1) = \\Delta$ (Folie 23, 27).', 'Real probabilities do not appear in Black-Scholes. $N(d_1) = \\Delta$ (slides 23, 27).') },
            ],
            explain: L('Folie 27: Das Delta steigt S-förmig von 0 (tief aus dem Geld) gegen 1 (tief im Geld).', 'Slide 27: delta rises in an S-shape from 0 (deep out of the money) towards 1 (deep in the money).'),
          },
          { t: 'say', who: 'abzug', text: L('Und was, wenn Zahnrad Dividenden zahlt? Die zahlen nämlich gern. Ich weiss das, ich mache ihre Steuern.', 'And what if Zahnrad pays dividends? They like to, you know. I know because I do their taxes.') },
          { t: 'say', who: 'dora', text: L('Europäisch: $S - PV(Div)$ einsetzen. Amerikanisch: Dann wird es spannend. Nach dem Kaffee.', 'European: plug in $S - PV(Div)$. American: that’s when it gets interesting. After coffee.') },
          { t: 'effect', text: L('Black-Scholes gerechnet.', 'Black-Scholes computed.'), effect: { trust: 2, xp: 8 } },
        ],
      },

      {
        id: 'k9s8', title: L('Früher ausüben?', 'Exercise early?'), kind: 'story', minutes: 12,
        blurb: L('Amerikanische Optionen, Dividenden, sechs Werttreiber', 'American options, dividends, six determinants'),
        params: (R) => ({ K: R.pick([100, 108, 120]) }),
        steps: [
          {
            t: 'concept', title: L('Amerikanisch oder europäisch?', 'American or European?'), slide: L('H6a · Folien 29–30', 'H6a · slides 29–30'), unlock: 'early',
            body: L('**Amerikanischer Call**, vorzeitig ausgeübt: Du **gewinnst** die Dividenden (du hältst jetzt die Aktie). Du **verlierst** den Zins auf $K$ (du zahlst früher) und die Option selbst (ihren Zeitwert).\n• **Keine Dividenden:** nie vorzeitig ausüben. Amerikanischer und europäischer Call haben denselben Wert → Black-Scholes gilt auch für amerikanische Calls.\n• **Dividenden:** Amerikanischer Call ≥ europäischer Call. Vorzeitige Ausübung kann sich bei grossen Dividenden lohnen → Black-Scholes nicht anwendbar.\n**Amerikanischer Put**, vorzeitig ausgeübt: Du gewinnst den Zins auf $K$ (du bekommst es früher). Du verlierst Dividenden und die Option. Vorzeitige Ausübung kann sich bei hohem Zins lohnen – auch ganz ohne Dividende. Amerikanischer Put ≥ europäischer Put.', '**American call**, exercised early: you **gain** the dividends (you now hold the share). You **lose** the interest on $K$ (you pay earlier) and the option itself (its time value).\n• **No dividends:** never exercise early. American and European call have the same value → Black-Scholes also works for American calls.\n• **Dividends:** American call ≥ European call. Early exercise may pay if dividends are large → Black-Scholes cannot be used.\n**American put**, exercised early: you gain the interest on $K$ (you receive it earlier). You lose dividends and the option. Early exercise may pay if the interest rate is high – even without any dividend. American put ≥ European put.'),
          },
          {
            t: 'choice', q: L('Zahnrad zahlt keine Dividende, Dieters amerikanischer Call ist tief im Geld. Er will sofort ausüben, «um den Gewinn zu sichern». Dein Rat?', 'Zahnrad pays no dividend, Dieter’s American call is deep in the money. He wants to exercise now "to lock in the profit". Your advice?'),
            options: [
              { text: L('Verkaufen statt ausüben: Der Call ist mehr wert als $S - K$', 'Sell rather than exercise: the call is worth more than $S - K$'), ok: true },
              { text: L('Ausüben: Tief im Geld ist der Zeitwert ohnehin praktisch null', 'Exercise: deep in the money the time value is practically zero anyway'), ok: false, fb: L('Auch tief im Geld gilt $C \\ge S - PV(K) > S - K$: Mindestens der Zins auf $K$ ginge verloren.', 'Even deep in the money $C \\ge S - PV(K) > S - K$: at least the interest on $K$ would be lost.') },
              { text: L('Ausüben: Sonst könnte der Call bis zum Verfall wertlos werden', 'Exercise: otherwise the call might become worthless before expiry'), ok: false, fb: L('Wer den Gewinn sichern will, **verkauft** den Call oder hedgt mit Aktien – das Ausüben verschenkt Zeitwert.', 'To lock in the gain, **sell** the call or hedge with shares – exercising throws away time value.') },
            ],
          },
          { t: 'say', who: 'abzug', text: L('Jetzt aber: Zahnrad hat eine Dividendenrendite von 10 %. Fett. Wer die Aktie vor dem Ex-Tag hält, kassiert.', 'But now: Zahnrad has a 10% dividend yield. Juicy. Whoever holds the share before the ex-date cashes in.') },
          {
            t: 'concept', title: L('Amerikanischer Call im Baum', 'American call in the tree'), slide: L('H6a · Folie 35', 'H6a · slide 35'), unlock: 'amdiv',
            body: (p) => L(`Zahnrad: 100 → 180 oder 60 (vor der Dividende). Nach 10 % Dividende: 162 bzw. 54. Danach × 1.8 oder × 0.6: **291.6**, **97.2** oder **32.4**. Risikoloser Zins 8 %. Amerikanischer Call mit $K = ${p.K}$, Laufzeit 2 Perioden.\nIn jedem Knoten fragt man: Ist der Call **lebendig** (weiterhalten) oder **tot** (jetzt ausüben, noch vor der Dividende) mehr wert?`, `Zahnrad: 100 → 180 or 60 (before the dividend). After the 10% dividend: 162 or 54. Then × 1.8 or × 0.6: **291.6**, **97.2** or **32.4**. Risk-free rate 8%. American call with $K = ${p.K}$, maturity 2 periods.\nAt each node you ask: is the call worth more **alive** (keep holding) or **dead** (exercise now, before the dividend)?`),
          },
          {
            t: 'num', q: L('Risikoneutrale Wahrscheinlichkeit $q$ ($u = 1.8$, $d = 0.6$, $R = 1.08$)?', 'Risk-neutral probability $q$ ($u = 1.8$, $d = 0.6$, $R = 1.08$)?'),
            a: 0.4, dec: 3, xp: 4, explain: '$\\frac{1.08 - 0.6}{1.8 - 0.6} = 0.4$',
          },
          {
            t: 'num', q: L('Im Boom-Knoten (Kurs 180 vor Dividende): Wert des Calls **lebendig**?', 'At the boom node (price 180 before the dividend): value of the call **alive**?'),
            a: (p) => 0.4 * (291.6 - p.K) / 1.08, xp: 8,
            explain: (p) => `$C_u(\\text{alive}) = \\frac{0.4 \\times (291.6 - ${p.K})}{1.08} = ${n(0.4 * (291.6 - p.K) / 1.08)}$`,
          },
          {
            t: 'num', q: L('Und **tot** (jetzt ausüben, vor der Dividende)?', 'And **dead** (exercise now, before the dividend)?'),
            a: (p) => 180 - p.K, xp: 6,
            mistakes: [{ a: (p) => 162 - p.K, fb: L('Ausüben **vor** dem Ex-Tag: Man bekommt die Aktie samt Dividende, also 180.', 'Exercise **before** the ex-date: you get the share including the dividend, so 180.') }],
            explain: (p) => `$C_u(\\text{dead}) = 180 - ${p.K} = ${180 - p.K}$`,
          },
          {
            t: 'num', q: L('Wert des **amerikanischen** Calls heute?', 'Value of the **American** call today?'),
            a: (p) => 0.4 * Math.max(0.4 * (291.6 - p.K) / 1.08, 180 - p.K) / 1.08, xp: 8,
            explain: (p) => { const al = 0.4 * (291.6 - p.K) / 1.08, de = 180 - p.K; return L(`${de > al ? 'Tot' : 'Lebendig'} ist mehr wert: $C_u = \\max(${n(al)}, ${de}) = ${n(Math.max(al, de))}$. $C_{Am} = 0.4 \\times ${n(Math.max(al, de))}/1.08 = ${n(0.4 * Math.max(al, de) / 1.08)}$`, `${de > al ? 'Dead' : 'Alive'} is worth more: $C_u = \\max(${n(al)}, ${de}) = ${n(Math.max(al, de))}$. $C_{Am} = 0.4 \\times ${n(Math.max(al, de))}/1.08 = ${n(0.4 * Math.max(al, de) / 1.08)}$`); },
          },
          {
            t: 'num', q: L('Und des **europäischen** Calls (nur am Ende ausübbar)?', 'And of the **European** call (exercisable only at the end)?'),
            a: (p) => 0.4 * 0.4 * (291.6 - p.K) / 1.08 / 1.08, xp: 6,
            explain: (p) => { const al = 0.4 * (291.6 - p.K) / 1.08, de = 180 - p.K; return L(`$C_{Eu} = 0.4 \\times ${n(al)}/1.08 = ${n(0.4 * al / 1.08)}$. ${de > al ? 'Der amerikanische Call ist mehr wert, weil sich vorzeitige Ausübung vor der Dividende lohnt (Folie 36: 26.7 vs. 25.19).' : 'Bei diesem $K$ lohnt sich vorzeitige Ausübung nicht – amerikanisch und europäisch sind gleich viel wert.'}`, `$C_{Eu} = 0.4 \\times ${n(al)}/1.08 = ${n(0.4 * al / 1.08)}$. ${de > al ? 'The American call is worth more because early exercise before the dividend pays (slide 36: 26.7 vs. 25.19).' : 'At this $K$ early exercise does not pay – American and European are worth the same.'}`); },
          },
          {
            t: 'choice', q: L('Wann kann es sich lohnen, einen amerikanischen **Put** vorzeitig auszuüben?', 'When can it pay to exercise an American **put** early?'),
            options: [
              { text: L('Wenn der Zins hoch genug ist: Man erhält $K$ früher und kann es anlegen', 'When the interest rate is high enough: you receive $K$ earlier and can invest it'), ok: true },
              { text: L('Wenn die Dividende hoch genug ist: Man kassiert sie noch vor dem Ex-Tag', 'When the dividend is large enough: you collect it before the ex-date'), ok: false, fb: L('Das ist die Logik des **Calls**. Wer einen Put ausübt, gibt die Aktie ab – Dividenden sprechen gegen vorzeitige Ausübung.', 'That is the **call** logic. Exercising a put means handing over the share – dividends argue against early exercise.') },
              { text: L('Nie: Wie beim Call ohne Dividende lohnt sich Warten immer', 'Never: as with a call without dividends, waiting always pays'), ok: false, fb: L('Folie 30: Beim Put kann vorzeitige Ausübung bei hohem Zins optimal sein – unabhängig von Dividenden.', 'Slide 30: for a put, early exercise can be optimal when interest rates are high – regardless of dividends.') },
            ],
          },
          {
            t: 'concept', title: L('Sechs Werttreiber', 'Six fundamental determinants'), slide: L('H6a · Folie 31', 'H6a · slide 31'), unlock: 'six',
            body: L('Was passiert, wenn die Grösse **steigt**?\n• Aktienkurs: Call ↑, Put ↓\n• Ausübungspreis: Call ↓, Put ↑\n• Laufzeit: Call ↑, Put ↑ (beim europäischen Put mehrdeutig; bei grossen Dividenden kann auch der europäische Call fallen)\n• Volatilität: Call ↑, Put ↑\n• Zins: Call ↑, Put ↓\n• Dividenden: Call ↓, Put ↑', 'What happens when the variable **rises**?\n• Stock price: call ↑, put ↓\n• Exercise price: call ↓, put ↑\n• Time to maturity: call ↑, put ↑ (ambiguous for the European put; with large dividends the European call can also fall)\n• Volatility: call ↑, put ↑\n• Interest rate: call ↑, put ↓\n• Dividends: call ↓, put ↑'),
          },
          {
            t: 'choice', q: L('Die Zinsen steigen. Was passiert mit Call und Put?', 'Interest rates rise. What happens to the call and the put?'),
            options: [
              { text: L('Call steigt, Put sinkt', 'Call rises, put falls'), ok: true },
              { text: L('Call sinkt, Put steigt', 'Call falls, put rises'), ok: false, fb: L('Höherer Zins senkt $PV(K)$: Der Call (zahlt $K$ später) profitiert, der Put (erhält $K$ später) verliert.', 'A higher rate lowers $PV(K)$: the call (pays $K$ later) benefits, the put (receives $K$ later) loses.') },
              { text: L('Call und Put steigen', 'Call and put both rise'), ok: false },
              { text: L('Call und Put sinken', 'Call and put both fall'), ok: false },
            ],
          },
          {
            t: 'choice', q: L('Zahnrad erhöht die Dividende, die vor Verfall bezahlt wird. Wirkung?', 'Zahnrad raises the dividend paid before maturity. Effect?'),
            options: [
              { text: L('Call sinkt, Put steigt', 'Call falls, put rises'), ok: true },
              { text: L('Call steigt, Put sinkt', 'Call rises, put falls'), ok: false, fb: L('Die Dividende senkt den Kurs am Ex-Tag – $S - PV(Div)$ wird kleiner.', 'The dividend lowers the price on the ex-date – $S - PV(Div)$ gets smaller.') },
              { text: L('Call und Put steigen', 'Call and put both rise'), ok: false },
              { text: L('Beide bleiben gleich', 'Both stay the same'), ok: false },
            ],
          },
          { t: 'say', who: 'dieter', text: L('Sechs Pfeile, zwei Spalten. Das tätowiere ich mir neben die NPV-Regel.', 'Six arrows, two columns. I’m getting that tattooed next to the NPV rule.') },
          { t: 'effect', text: L('Vorzeitige Ausübung und Werttreiber verstanden.', 'Early exercise and determinants understood.'), effect: { trust: 2, xp: 8 } },
        ],
      },

      {
        id: 'k9s9', title: L('Boss: Kurts Absicherungsprogramm', 'Boss: Kurt’s hedging programme'), kind: 'boss', minutes: 18,
        blurb: L('Zwei-Perioden-Put, Parität, Doras Offerte, amerikanisch oder europäisch', 'Two-period put, parity, Dora’s quote, American or European'),
        params: (R) => ({ u: R.pick([1.25, 1.3]), d: R.pick([0.75, 0.8]), R: R.pick([1.04, 1.05]), K: R.pick([100, 105]), mark: R.pick([1.5, 2, 2.5]) }),
        steps: [
          { t: 'narr', text: L('Verwaltungsratssitzung. Kurt hat sich für den Anlass eine Krawatte mit Palmen angezogen. Er will das Absicherungsprogramm für Hajus Zahnrad-Aktien genehmigt haben.', 'Board meeting. For the occasion, Kurt is wearing a tie with palm trees. He wants the hedging programme for Haju’s Zahnrad shares approved.') },
          { t: 'say', who: 'bilanz', text: (p) => { const P = two(100, p.u, p.d, p.R, p.K, true).V; return L(`Zahnrad steht bei 100 und steigt pro Jahr um ${pc(p.u - 1)} oder fällt um ${pc(1 - p.d)}. Risikoloser Zins ${pc(p.R - 1)}. Wir wollen einen europäischen Put, Laufzeit 2 Jahre, Strike ${p.K}. Frau Delta verlangt ${n(P + p.mark)} pro Aktie. Zeigen Sie mir, ob das fair ist.`, `Zahnrad is at 100 and rises by ${pc(p.u - 1)} or falls by ${pc(1 - p.d)} each year. Risk-free rate ${pc(p.R - 1)}. We want a European put, maturity 2 years, strike ${p.K}. Ms Delta is asking ${n(P + p.mark)} per share. Show me whether that is fair.`); } },
          {
            t: 'table', boss: true, xp: 30, q: L('Fülle den Baum für den Put aus.', 'Fill in the tree for the put.'),
            cols: ['', L('oben', 'up'), L('Mitte', 'middle'), L('unten', 'down')],
            rows: (p) => {
              const o = two(100, p.u, p.d, p.R, p.K, true);
              return [
                { label: L('Aktie, Datum 2', 'Stock, date 2'), cells: [n(p.u * p.u * 100), n(p.u * p.d * 100), n(p.d * p.d * 100)] },
                { label: L('Put, Datum 2', 'Put, date 2'), cells: [{ a: o.uu }, { a: o.ud }, { a: o.dd }] },
                { label: L('Put, Datum 1', 'Put, date 1'), cells: [{ a: o.Vu }, '–', { a: o.Vd }] },
              ];
            },
            hints: [L('$q = (R - d)/(u - d)$. Datum 1: $P_u = [q\\,P_{uu} + (1 - q)\\,P_{ud}]/R$.', '$q = (R - d)/(u - d)$. Date 1: $P_u = [q\\,P_{uu} + (1 - q)\\,P_{ud}]/R$.')],
          },
          {
            t: 'num', boss: true, q: L('Fairer Wert des Puts heute?', 'Fair value of the put today?'),
            a: (p) => two(100, p.u, p.d, p.R, p.K, true).V, xp: 14,
            explain: (p) => { const o = two(100, p.u, p.d, p.R, p.K, true); return `$q = ${n(o.q, 3)}$; $P = \\frac{${n(o.q, 3)} \\times ${n(o.Vu)} + ${n(1 - o.q, 3)} \\times ${n(o.Vd)}}{${n(p.R)}} = ${n(o.V)}$`; },
          },
          {
            t: 'num', boss: true, q: L('Dieter will den passenden europäischen Call (gleiches $K$, 2 Jahre). Wert nach Put-Call-Parität?', 'Dieter wants the matching European call (same $K$, 2 years). Value by put-call parity?'),
            a: (p) => two(100, p.u, p.d, p.R, p.K, true).V + 100 - p.K / p.R ** 2, xp: 12,
            mistakes: [{ a: (p) => two(100, p.u, p.d, p.R, p.K, true).V + 100 - p.K / p.R, fb: L('Zwei Jahre: $PV(K) = K/R^2$.', 'Two years: $PV(K) = K/R^2$.') }],
            explain: (p) => { const P = two(100, p.u, p.d, p.R, p.K, true).V; const e = `$C = P + S - PV(K) = ${n(P)} + 100 - ${p.K}/${n(p.R)}^2 = ${n(P + 100 - p.K / p.R ** 2)}$`; return L(`${e} – Kontrolle im Baum: ${n(two(100, p.u, p.d, p.R, p.K).V)}.`, `${e} – check in the tree: ${n(two(100, p.u, p.d, p.R, p.K).V)}.`); },
          },
          {
            t: 'num', boss: true, q: L('Wie viele Zahnrad-Aktien enthält das Replikationsportfolio des Puts **heute** (Delta, pro Put)?', 'How many Zahnrad shares does the put’s replicating portfolio contain **today** (delta, per put)?'),
            a: (p) => two(100, p.u, p.d, p.R, p.K, true).D0, dec: 3, xp: 10,
            explain: (p) => { const o = two(100, p.u, p.d, p.R, p.K, true); return `$\\Delta = \\frac{P_u - P_d}{uS - dS} = \\frac{${n(o.Vu)} - ${n(o.Vd)}}{${n(p.u * 100)} - ${n(p.d * 100)}} = ${n(o.D0, 3)}$`; },
          },
          {
            t: 'choice', boss: true, q: (p) => L(`Frau Delta verlangt ${n(p.mark)} mehr als den fairen Wert. Was sagst du dem Verwaltungsrat?`, `Ms Delta asks ${n(p.mark)} more than the fair value. What do you tell the board?`),
            options: [
              { text: L('Zu teuer: Haju kann den Put selbst nachbauen – Aktien verkaufen, Erlös anlegen, laufend anpassen', 'Too expensive: Haju can build the put itself – sell shares, invest the proceeds, rebalance over time'), ok: true },
              { text: L('Fair: Der Aufpreis entschädigt Frau Delta für die hohe Wahrscheinlichkeit eines Absturzes', 'Fair: the mark-up compensates Ms Delta for the high probability of a crash'), ok: false, fb: L('Wahrscheinlichkeiten stecken schon im Aktienkurs. Der Optionspreis folgt aus Replikation und Arbitrage.', 'Probabilities are already in the stock price. The option price follows from replication and arbitrage.') },
              { text: L('Fair: Versicherungen werden immer über ihrem Replikationswert gehandelt', 'Fair: insurance always trades above its replication value'), ok: false, fb: L('Bei einer replizierbaren Option wäre jeder Aufpreis eine Arbitragemöglichkeit – für Frau Delta.', 'For a replicable option, any mark-up would be an arbitrage opportunity – for Ms Delta.') },
            ],
            explain: L('Haju hält die Aktien schon. Delta ist negativ: Haju verkauft den Teil $|\\Delta|$ der Position, legt den Erlös risikolos an und passt nach einem Jahr an. Die Bankgebühren und Handelskosten sind in der Praxis ein Grund, trotzdem bei Dora zu kaufen – aber nicht zu jedem Aufpreis und nicht ohne Verhandlung.', 'Haju already holds the shares. Delta is negative: Haju sells $|\\Delta|$ of its position, invests the proceeds risk-free and rebalances after a year. In practice, fees and trading costs are a reason to buy from Dora anyway – but not at any mark-up without negotiating.'),
          },
          {
            t: 'choice', boss: true, q: L('Kurt will den Put lieber **amerikanisch**. Wie verhält sich dessen Wert zum europäischen?', 'Kurt would rather have an **American** put. How does its value compare with the European one?'),
            options: [
              { text: L('Mindestens gleich hoch: Vorzeitige Ausübung kann sich bei Puts lohnen', 'At least as high: early exercise can pay for puts'), ok: true },
              { text: L('Genau gleich hoch: Ohne Dividende übt man nie vorzeitig aus', 'Exactly the same: without dividends you never exercise early'), ok: false, fb: L('Das gilt für **Calls**. Beim Put gewinnt man durch frühe Ausübung den Zins auf $K$.', 'That holds for **calls**. With a put, early exercise gains the interest on $K$.') },
              { text: L('Tiefer: Die zusätzliche Flexibilität kostet den Halter etwas', 'Lower: the extra flexibility costs the holder something'), ok: false, fb: L('Ein zusätzliches Recht kann nie weniger wert sein: Amerikanisch ≥ europäisch.', 'An additional right can never be worth less: American ≥ European.') },
            ],
          },
          {
            t: 'reflect', boss: true, xp: 14,
            q: L('Dr. Bilanz: «Erklären Sie dem Verwaltungsrat in wenigen Sätzen, warum der Preis dieser Option nicht davon abhängt, ob wir an Zahnrad glauben – wohl aber davon, wie stark die Aktie schwankt.»', 'Dr. Bilanz: "Explain to the board in a few sentences why the price of this option does not depend on whether we believe in Zahnrad – but does depend on how much the share fluctuates."'),
            model: L('Die Option lässt sich mit Aktie und risikolosem Bond **exakt replizieren** (und laufend anpassen). Ohne Arbitrage muss sie gleich viel kosten wie dieses Portfolio. Dessen Preis hängt nur von $S$, $K$, Zins, Laufzeit, Dividenden und der Spannweite der möglichen Kurse ($u$, $d$ bzw. $\\sigma$) ab – nicht von den Wahrscheinlichkeiten. Die Erwartungen aller Investoren stecken bereits im heutigen Kurs $S$. Deshalb kann man rechnen, **als ob** alle risikoneutral wären ($q$, Abzinsung mit $r_f$). Die Volatilität zählt, weil die Auszahlung asymmetrisch ist: Beim Put ist der Verlust bei steigendem Kurs auf die Prämie begrenzt, der Schutz bei einem Absturz wird umso wertvoller, je weiter die Aktie fallen kann.', 'The option can be **replicated exactly** with the stock and a risk-free bond (rebalanced over time). Without arbitrage it must cost the same as that portfolio. Its price depends only on $S$, $K$, the interest rate, maturity, dividends and the spread of possible prices ($u$, $d$ or $\\sigma$) – not on probabilities. All investors’ expectations are already in today’s price $S$. That is why we can calculate **as if** everyone were risk neutral ($q$, discounting at $r_f$). Volatility matters because the payoff is asymmetric: for a put, the loss when the price rises is limited to the premium, while the protection in a crash is worth more the further the stock can fall.'),
          },
          { t: 'say', who: 'bilanz', text: L('Genehmigt. Herr Kurt, gute Ferien. Und Herr Wachstum: Lottoscheine kaufen Sie bitte privat.', 'Approved. Mr Kurt, enjoy your holiday. And Mr Wachstum: please buy lottery tickets in your own name.') },
          { t: 'say', who: 'modi', text: L('Replikation und Arbitrage – genau unser Argument bei M&M. Wir waren unserer Zeit voraus, {name}. Black und Scholes haben nur die Formel dazu geliefert.', 'Replication and arbitrage – exactly our argument for M&M. We were ahead of our time, {name}. Black and Scholes merely supplied the formula.') },
          { t: 'effect', text: L('Boss besiegt. Haju ist abgesichert.', 'Boss defeated. Haju is hedged.'), effect: { value: 15, trust: 8, xp: 25 } },
        ],
      },
    ],

    side: [
      {
        id: 'k9n1', title: L('Frau Präzis und die N(d)-Tabelle', 'Ms Präzis and the N(d) table'), kind: 'side', minutes: 10,
        blurb: L('Black-Scholes mit der Normalverteilungstabelle (Folien 33–34)', 'Black-Scholes with the normal distribution table (slides 33–34)'),
        steps: [
          { t: 'say', who: 'praezis', text: L('Ich habe das Black-Scholes-Beispiel aus dem Anhang nachgerechnet. Von Hand. Mit Tabelle. Da stimmt etwas nicht.', 'I recomputed the Black-Scholes example from the appendix. By hand. With a table. Something is off.') },
          {
            t: 'concept', title: L('Die Tabelle lesen', 'Reading the table'), slide: L('H6a · Folien 33–34', 'H6a · slides 33–34'),
            body: L('Die Tabelle gibt $N(x)$ für $x \\ge 0$ in Schritten von 0.01. Für negative Werte gilt $N(x) = 1 - N(-x)$. Dazwischen wird **linear interpoliert**:\n$N(0.0207) = N(0.02) + 0.07 \\times [N(0.03) - N(0.02)] = 0.5080 + 0.07 \\times 0.0040 = 0.5083$.\nIn Excel: `NORMSDIST(d)`.\n\nBeispiel der Folie: $S = 140$, $K = 160$, $t = 4$ Jahre, $\\sigma = 40\\%$, $r = 12.47\\%$ p. a.', 'The table gives $N(x)$ for $x \\ge 0$ in steps of 0.01. For negative values $N(x) = 1 - N(-x)$. In between you **interpolate linearly**:\n$N(0.0207) = N(0.02) + 0.07 \\times [N(0.03) - N(0.02)] = 0.5080 + 0.07 \\times 0.0040 = 0.5083$.\nIn Excel: `NORMSDIST(d)`.\n\nSlide example: $S = 140$, $K = 160$, $t = 4$ years, $\\sigma = 40\\%$, $r = 12.47\\%$ p.a.'),
          },
          { t: 'num', q: L('Aufwärmen: $N(0.12) = 0.5478$. Wie gross ist $N(-0.12)$?', 'Warm-up: $N(0.12) = 0.5478$. What is $N(-0.12)$?'), a: 0.4522, dec: 4, xp: 4, explain: '$1 - 0.5478 = 0.4522$' },
          { t: 'num', q: L('$PV(K) = 160/1.1247^4$?', '$PV(K) = 160/1.1247^4$?'), a: 160 / 1.1247 ** 4, xp: 4, explain: L('$1.1247^4 = 1.6001$ → $PV(K) = 99.99 \\approx 100$. Der Zins wurde so gewählt, dass es aufgeht.', '$1.1247^4 = 1.6001$ → $PV(K) = 99.99 \\approx 100$. The rate was chosen to make it come out round.') },
          { t: 'num', q: L('Totale Volatilität $\\sigma\\sqrt{t}$?', 'Total volatility $\\sigma\\sqrt{t}$?'), a: 0.8, xp: 4, explain: '$0.40 \\times \\sqrt{4} = 0.80$' },
          { t: 'num', q: '$d_1$?', a: Math.log(140 / (160 / 1.1247 ** 4)) / 0.8 + 0.4, dec: 4, tol: { abs: 0.0015 }, xp: 6, explain: '$\\frac{\\ln(140/100)}{0.8} + \\frac{0.8}{2} = 0.4206 + 0.4 = 0.8206$' },
          { t: 'num', q: L('$N(d_1)$ mit Interpolation: $N(0.82) = 0.7939$, $N(0.83) = 0.7967$, $d_1 = 0.8207$.', '$N(d_1)$ by interpolation: $N(0.82) = 0.7939$, $N(0.83) = 0.7967$, $d_1 = 0.8207$.'), a: 0.7939 + 0.07 * 0.0028, dec: 4, xp: 6, explain: '$0.7939 + 0.07 \\times 0.0028 = 0.7941$' },
          {
            t: 'choice', q: L('In der Schlussrechnung der Folie steht $0.7491 \\times 140$. Was ist los?', 'The final line on the slide says $0.7491 \\times 140$. What is going on?'),
            options: [
              { text: L('Ein Zahlendreher: Gemeint ist $N(d_1) = 0.7941$, das Resultat 60.35 stimmt', 'A transposition typo: $N(d_1) = 0.7941$ is meant, the result 60.35 is right'), ok: true },
              { text: L('Rundung: 0.7491 ist $N(d_1)$ ohne Interpolation aus der Tabelle gelesen', 'Rounding: 0.7491 is $N(d_1)$ read from the table without interpolating'), ok: false, fb: L('Ohne Interpolation wäre es $N(0.82) = 0.7939$, nicht 0.7491.', 'Without interpolation it would be $N(0.82) = 0.7939$, not 0.7491.') },
              { text: L('Absicht: Im letzten Schritt verwendet man $N(d_1)$ für eine andere Laufzeit', 'Intentional: the last step uses $N(d_1)$ for a different maturity'), ok: false, fb: L('$d_1$ und $N(d_1)$ ändern sich zwischen den Zeilen nicht. Mit 0.7491 käme 54.04 heraus, nicht 60.35.', '$d_1$ and $N(d_1)$ do not change between lines. With 0.7491 you would get 54.04, not 60.35.') },
            ],
          },
          { t: 'num', q: L('Wert des Calls mit $N(d_1) = 0.7941$ und $N(d_2) = 0.5083$?', 'Value of the call with $N(d_1) = 0.7941$ and $N(d_2) = 0.5083$?'), a: 0.7941 * 140 - 0.5083 * 160 / 1.1247 ** 4, xp: 8, explain: '$0.7941 \\times 140 - 0.5083 \\times 99.99 = 111.17 - 50.83 = 60.35$' },
          { t: 'say', who: 'praezis', text: L('Ein Zahlendreher! In meiner Produktion hiesse das: Zahnrad mit 47 statt 74 Zähnen. Das Getriebe würde es merken.', 'A transposed digit! In my production line that would mean a gear with 47 teeth instead of 74. The gearbox would notice.') },
          { t: 'effect', text: L('Tabelle gemeistert, Tippfehler gefunden.', 'Table mastered, typo found.'), effect: { trust: 2, xp: 6 } },
        ],
      },
    ],

    exam: [
      {
        id: 'k9e1', title: L('PS7 · Aufgabe 7: Travelling Salmon', 'PS7 · Question 7: Travelling Salmon'), kind: 'exam', minutes: 14,
        blurb: L('Parität und Arbitrage, Binomialmodell über ein und zwei Jahre', 'Parity and arbitrage, binomial model over one and two years'),
        steps: [
          { t: 'narr', text: 'The current stock price of the non-dividend paying company Travelling Salmon is 80. The riskfree rate is 5%. (These two numbers are valid for all parts of this question.)\n(a) Consider a European call option on one Travelling Salmon share and a European put option on one Travelling Salmon share. Each option has an exercise price of 105 and matures in one year. Suppose that the call option just described sells for 3 and the put option sells for 18. Can you make riskfree arbitrage? If so, describe how to make it. If not, explain why.' },
          {
            t: 'choice', q: L('(a) Gibt es eine Arbitrage?', '(a) Is there an arbitrage?'),
            options: [
              { text: L('Ja: Call verkaufen, Put kaufen, Aktie kaufen und 100 leihen', 'Yes: sell the call, buy the put, buy the share and borrow 100'), ok: true },
              { text: L('Ja: Call kaufen, Put verkaufen, Aktie leerverkaufen und 100 anlegen', 'Yes: buy the call, sell the put, short the share and invest 100'), ok: false, fb: L('Umgekehrte Richtung: Das kostet heute 5 und bringt später nichts.', 'Wrong direction: this costs 5 today and pays nothing later.') },
              { text: L('Nein: $C - P = -15$ ist negativ, die Parität kann so nicht verletzt sein', 'No: $C - P = -15$ is negative, so parity cannot be violated'), ok: false, fb: L('Ein negatives $C - P$ ist erlaubt (Put im Geld). Vergleiche mit $S - PV(K) = -20$.', 'A negative $C - P$ is allowed (put in the money). Compare with $S - PV(K) = -20$.') },
            ],
            explain: L('$C - P = 3 - 18 = -15$, aber $S - PV(K) = 80 - 105/1.05 = -20$. Die linke Seite ist zu teuer: Call (relativ zu teuer) verkaufen, Put (zu billig) kaufen; dazu Aktie kaufen und $PV(K) = 100$ leihen. Heute: $+3 - 18 - 80 + 100 = +5$. In einem Jahr: Aktie + Put − Call $= 105$ in jedem Fall, Kredit $-105$ → 0.', '$C - P = 3 - 18 = -15$, but $S - PV(K) = 80 - 105/1.05 = -20$. The left side is too expensive: sell the call (relatively expensive), buy the put (too cheap); also buy the share and borrow $PV(K) = 100$. Today: $+3 - 18 - 80 + 100 = +5$. In a year: share + put − call $= 105$ in every case, loan $-105$ → 0.'),
          },
          { t: 'num', q: L('Risikoloser Gewinn heute pro Paket?', 'Riskless profit today per package?'), a: 5, xp: 8, explain: '$3 - 18 - 80 + 105/1.05 = 5$' },
          { t: 'narr', text: '(b) Suppose now that Travelling Salmon’s stock price follows a binomial process. In particular, each year the stock price moves up by 25% or down by 25% (so that next year Travelling Salmon’s stock price is either 100 or 60, etc.). The probability that the stock price moves up in a given year is 80%. Calculate the value of a 1 year European call option on 1 Travelling Salmon share with exercise price 80. Additionally, report the hedge ratio (delta) of this call option.' },
          {
            t: 'num', q: L('(b) Wert des Ein-Jahres-Calls?', '(b) Value of the one-year call?'), a: 0.6 * 20 / 1.05, xp: 10,
            mistakes: [{ a: 0.8 * 20 / 1.05, fb: L('Die 80 % sind eine Falle: Echte Wahrscheinlichkeiten gehören nicht in den Optionspreis. Nimm $q = (1.05 - 0.75)/(1.25 - 0.75) = 0.6$.', 'The 80% is a trap: real probabilities do not belong in the option price. Use $q = (1.05 - 0.75)/(1.25 - 0.75) = 0.6$.') }],
            explain: '$q = 0.6$; $C = 0.6 \\times 20/1.05 = 11.43$',
          },
          { t: 'num', q: L('Delta des Calls?', 'Delta of the call?'), a: 0.5, dec: 3, xp: 6, explain: L('$\\Delta = (20 - 0)/(100 - 60) = 0.5$; $B = -0.5 \\times 60/1.05 = -28.57$; $C = 40 - 28.57 = 11.43$ ✓', '$\\Delta = (20 - 0)/(100 - 60) = 0.5$; $B = -0.5 \\times 60/1.05 = -28.57$; $C = 40 - 28.57 = 11.43$ ✓') },
          { t: 'narr', text: '(c) Continue with the binomial set up from part b. Consider now a two year European call option on 1 Travelling Salmon share, with exercise price 80. Is the two year call option worth more or less than the one year call option?' },
          {
            t: 'num', q: L('(c) Wert des Zwei-Jahres-Calls?', '(c) Value of the two-year call?'), a: 0.36 * 45 / 1.05 ** 2, xp: 10,
            explain: L('Endkurse 125, 75, 45 → Auszahlungen 45, 0, 0. $C = 0.6^2 \\times 45/1.05^2 = 14.69$ > 11.43: mehr Laufzeit, mehr Wert (keine Dividende).', 'End prices 125, 75, 45 → payoffs 45, 0, 0. $C = 0.6^2 \\times 45/1.05^2 = 14.69$ > 11.43: more time, more value (no dividend).'),
          },
        ],
      },
      {
        id: 'k9e2', title: L('PS7 · Aufgabe 8: Rabbit und Hawk', 'PS7 · Question 8: Rabbit and Hawk'), kind: 'exam', minutes: 10,
        blurb: L('Option auf ein Übernahmeangebot, Delta-Hedge, Wahrscheinlichkeiten', 'Option on a takeover bid, delta hedge, probabilities'),
        steps: [
          { t: 'narr', text: 'Rabbit Inc. is the subject of a takeover bid from Hawk Corporation of 90 per share. Rabbit’s management are currently deciding whether to accept the offer. If the offer is accepted the share price will go to 90. If the offer is rejected, the share price will fall back to 50 per share. The decision will be announced tomorrow. The current share price of Rabbit is 60. There are call options on Rabbit with an exercise price of 80 which expire tomorrow evening (after the announcement).' },
          {
            t: 'table', xp: 8, q: '(a) What will be the value of the option tomorrow evening if the bid succeeds / if it fails?',
            cols: ['', L('Angebot angenommen', 'Bid succeeds'), L('Angebot abgelehnt', 'Bid fails')],
            rows: [{ label: L('Call ($K = 80$)', 'Call ($K = 80$)'), cells: [{ a: 10 }, { a: 0 }] }],
            explain: '$\\max[0, 90 - 80] = 10$, $\\max[0, 50 - 80] = 0$',
          },
          {
            t: 'num', q: '(b) If you write calls on 100 Rabbit shares, how many Rabbit shares would you have to buy to become indifferent as to whether the bid succeeds or fails?', a: 25, dec: 0, xp: 10,
            explain: L('$\\Delta = (10 - 0)/(90 - 50) = 0.25$ pro Call → $100 \\times 0.25 = 25$ Aktien.', '$\\Delta = (10 - 0)/(90 - 50) = 0.25$ per call → $100 \\times 0.25 = 25$ shares.'),
          },
          {
            t: 'table', xp: 10, q: '(c) If you write the call and hedge with shares, how much will the portfolio be worth if the bid succeeds / if it fails?',
            cols: ['', L('Angebot angenommen', 'Bid succeeds'), L('Angebot abgelehnt', 'Bid fails')],
            rows: [{ label: L('25 Aktien − 100 Calls', '25 shares − 100 calls'), cells: [{ a: 1250, dec: 0 }, { a: 1250, dec: 0 }] }],
            explain: '$25 \\times 90 - 100 \\times 10 = 1250$; $25 \\times 50 - 0 = 1250$',
          },
          {
            t: 'num', q: '(d) How much would you have to be paid (per call) to make it worthwhile to write the option? (Ignore interest over one day.)', a: 2.5, xp: 10,
            explain: L('Die 25 Aktien kosten heute $25 \\times 60 = 1500$, das Portfolio ist morgen sicher 1250 wert. Die 100 Calls müssen also 250 einbringen → **2.50 pro Call**.', 'The 25 shares cost $25 \\times 60 = 1500$ today; the portfolio is worth a sure 1,250 tomorrow. So the 100 calls must bring in 250 → **2.50 per call**.'),
          },
          {
            t: 'reflect', xp: 10, q: '(e) If you believed that the probability of the bid succeeding was 25% / 50% / 75%, how would that affect your answer to part (d)?',
            model: L('**Gar nicht.** Die Position aus 25 Aktien und 100 geschriebenen Calls ist in beiden Fällen 1250 wert – risikolos. Ihr Preis folgt allein aus dem Aktienkurs von 60, nicht aus der eigenen Wahrscheinlichkeit. Der Markt hat seine Einschätzung bereits in den Kurs gepackt: $60 = q \\times 90 + (1 - q) \\times 50$ → $q = 25\\%$ (ohne Zins). Damit ist auch $C = 0.25 \\times 10 = 2.50$. Wer glaubt, die Wahrscheinlichkeit sei 75 %, sollte Aktien kaufen – der Optionspreis relativ zur Aktie ändert sich dadurch nicht.', '**Not at all.** The position of 25 shares and 100 written calls is worth 1,250 in both cases – riskless. Its price follows from the share price of 60 alone, not from your own probability. The market has already put its assessment into the price: $60 = q \\times 90 + (1 - q) \\times 50$ → $q = 25\\%$ (ignoring interest). Hence $C = 0.25 \\times 10 = 2.50$. If you think the probability is 75%, buy the shares – the option price relative to the share does not change.'),
          },
        ],
      },
      {
        id: 'k9e3', title: L('PS7 · Aufgabe 6: Buffelhead (BMA 22.6)', 'PS7 · Question 6: Buffelhead (BMA 22.6)'), kind: 'exam', minutes: 12,
        blurb: L('Zwei Perioden à sechs Monate, Delta, Aktie mit Calls nachbauen', 'Two six-month periods, delta, replicating the stock with calls'),
        steps: [
          { t: 'narr', text: L('**Two-step binomial model (BMA S22-2):** Buffelheads Aktie kostet 220 und kann sich in jeder Sechs-Monats-Periode halbieren oder verdoppeln (entspricht einer Standardabweichung von 98 %). Ein Call mit Laufzeit einem Jahr hat einen Ausübungspreis von 165. Der Zins beträgt 21 % pro Jahr.', '**Two-step binomial model (BMA S22-2):** Buffelhead’s stock price is 220 and could halve or double in each six-month period (equivalent to a standard deviation of 98%). A one-year call option has an exercise price of 165. The interest rate is 21% a year.') },
          {
            t: 'num', q: L('(a) Wert des Buffelhead-Calls?', '(a) Value of the Buffelhead call?'), a: (0.16 * 715 + 2 * 0.4 * 0.6 * 55) / 1.21, xp: 14,
            hints: [L('Pro Periode (6 Monate): $R = \\sqrt{1.21} = 1.1$.', 'Per period (6 months): $R = \\sqrt{1.21} = 1.1$.')],
            mistakes: [{ a: (() => { const q = (1.21 - 0.5) / 1.5; return (q * q * 715 + 2 * q * (1 - q) * 55) / 1.21 ** 2; })(), fb: L('21 % gilt pro **Jahr**. Pro Halbjahr ist $R = 1.1$, also $q = (1.1 - 0.5)/(2 - 0.5) = 0.4$.', '21% is per **year**. Per half-year $R = 1.1$, so $q = (1.1 - 0.5)/(2 - 0.5) = 0.4$.') }],
            explain: L('Endkurse 880, 220, 55 → Auszahlungen 715, 55, 0. $q = 0.4$. $C = \\frac{0.4^2 \\times 715 + 2 \\times 0.4 \\times 0.6 \\times 55}{1.21} = \\frac{114.4 + 26.4}{1.21} = 116.36$', 'End prices 880, 220, 55 → payoffs 715, 55, 0. $q = 0.4$. $C = \\frac{0.4^2 \\times 715 + 2 \\times 0.4 \\times 0.6 \\times 55}{1.21} = \\frac{114.4 + 26.4}{1.21} = 116.36$'),
          },
          {
            t: 'table', xp: 12, q: L('(b) Delta für die zweiten sechs Monate, wenn die Aktie (1) auf 440 gestiegen bzw. (2) auf 110 gefallen ist.', '(b) Option delta for the second six months if the stock price (1) rises to 440 or (2) falls to 110.'),
            cols: ['', '$S = 440$', '$S = 110$'],
            rows: [{ label: '$\\Delta$', cells: [{ a: 1, dec: 3 }, { a: 1 / 3, dec: 3 }] }],
            explain: '$\\Delta_u = (715 - 55)/(880 - 220) = 1$; $\\Delta_d = (55 - 0)/(220 - 55) = 0.333$',
          },
          {
            t: 'reflect', xp: 8, q: L('(c) Wie verändert sich das Delta mit dem Aktienkurs? Erkläre intuitiv.', '(c) How does the call option delta vary with the level of the stock price? Explain intuitively why.'),
            model: L('Bei 440 wird der Call **sicher** ausgeübt (beide Endkurse über 165) → er verhält sich wie die Aktie, $\\Delta = 1$. Wäre er sicher wertlos, wäre $\\Delta = 0$. Dazwischen, wenn unklar ist, ob ausgeübt wird, liegt $\\Delta$ zwischen 0 und 1. Steigt der Kurs, wird Ausübung wahrscheinlicher → $\\Delta$ steigt; fällt er, sinkt $\\Delta$.', 'At 440 the call is **certain** to be exercised (both end prices above 165) → it behaves like the stock, $\\Delta = 1$. If it were certain to expire worthless, $\\Delta = 0$. In between, when exercise is uncertain, $\\Delta$ lies between 0 and 1. As the price rises, exercise becomes more likely → $\\Delta$ rises; as it falls, $\\Delta$ falls.'),
          },
          { t: 'narr', text: L('(d) Im Monat 6 steht Buffelhead bei 110. Wie kannst du jetzt eine Investition in die Aktie mit Calls und risikoloser Anlage nachbauen?', '(d) Suppose that in month 6 the Buffelhead stock price is 110. How, at that point, could you replicate an investment in the stock by a combination of call options and risk-free lending?') },
          { t: 'num', q: L('Wie viele Calls brauchst du pro Aktie?', 'How many calls do you need per share?'), a: 3, dec: 0, xp: 6, explain: L('$1/\\Delta = 1/(1/3) = 3$ Calls.', '$1/\\Delta = 1/(1/3) = 3$ calls.') },
          {
            t: 'num', q: L('Ein Call ist im Monat 6 bei $S = 110$ $0.4 \\times 55/1.1 = 20$ wert. Wie viel legst du risikolos an?', 'At month 6 with $S = 110$ a call is worth $0.4 \\times 55/1.1 = 20$. How much do you lend risk-free?'), a: 50, xp: 8,
            explain: L('$110 - 3 \\times 20 = 50$. Kontrolle: Aktie steigt auf 220 → $3 \\times 55 + 50 \\times 1.1 = 220$ ✓; fällt auf 55 → $0 + 55 = 55$ ✓.', '$110 - 3 \\times 20 = 50$. Check: stock rises to 220 → $3 \\times 55 + 50 \\times 1.1 = 220$ ✓; falls to 55 → $0 + 55 = 55$ ✓.'),
          },
        ],
      },
    ],
  });
})(window.GAME);
