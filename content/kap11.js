/* Kapitel 11 – Warrants und Wandelanleihen (Schlusskapitel)
 * Folien Woche 13 (Warrants and Convertible Bonds): Verwässerung, Auszahlung und Bewertung von Warrants
 * (W = λ·C(V, nK)), neue Warrants, Wandelanleihen als Straight Bond + Warrant, Convertible Fallacy,
 * Kündigungsrecht, Delayed Equity, Sweeten Debt (Uneinigkeit über Volatilität, Asset Substitution) + Problem Set 8. */
(function (G) {
  const L = G.L;
  const pc = (x, d) => G.pc(x, d);
  const n = (x, d = 2) => G.n(x, d);

  const Nd = (x) => {
    const z = Math.abs(x) / Math.SQRT2, t = 1 / (1 + 0.5 * z);
    const r = t * Math.exp(-z * z - 1.26551223 + t * (1.00002368 + t * (0.37409196 + t * (0.09678418 + t * (-0.18628806 + t * (0.27886807 + t * (-1.13520398 + t * (1.48851587 + t * (-0.82215223 + t * 0.17087277)))))))));
    return x >= 0 ? 1 - r / 2 : r / 2;
  };
  const bs = (S, K, t, r, s) => {
    const PV = K / (1 + r) ** t, v = s * Math.sqrt(t), d1 = Math.log(S / PV) / v + v / 2, d2 = d1 - v;
    return { PV, v, d1, d2, N1: Nd(d1), N2: Nd(d2), C: Nd(d1) * S - Nd(d2) * PV };
  };
  // Warrants (W13, F.8–11): λ = mR/(n + mR), W = λ · C(V, nK)
  const war = (p) => {
    const lam = p.m / (p.n + p.m), o = bs(p.V, p.n * p.K, p.t, p.r, p.s), W = lam * o.C;
    return { lam, ...o, W, per: W / p.m, CS: p.V - W, S: (p.V - W) / p.n };
  };
  // Neue Warrants (W13, F.13): W = λ · C(V0 + W, nK) → Fixpunkt
  const newWar = (p) => { let X = 0.8; for (let i = 0; i < 60; i++) X = (p.m / (p.n + p.m)) * bs(p.V0 + X, p.n * p.K, p.t, p.r, p.s).C; return X; };
  // Wandelanleihe Hospitality Franchise (W13, F.21–30)
  const HF = { n: 45.20758, F: 130.5, R: 26.225, m: 0.1305, cpn: 0.045 * 130.5 }; // R wie auf der Folie gerundet
  HF.lam = (HF.m * HF.R) / (HF.n + HF.m * HF.R);
  HF.SB = [1, 2, 3, 4, 5].reduce((a, t) => a + (t < 5 ? HF.cpn : HF.cpn + HF.F) / 1.077 ** t, 0);
  HF.pvc = [1, 2, 3, 4, 5].reduce((a, t) => a + HF.cpn / 1.073 ** t, 0);
  HF.V = HF.n * 31 + HF.F;
  const hfW = (s) => HF.lam * bs(HF.V - HF.pvc, HF.F / HF.lam, 5, 0.073, s).C;
  // Nullcoupon-Wandelanleihe (W13, F.40): SB = V − C(V, F), Warrant = λ·C(V, F/λ)
  const cb = (V, F, lam, t, r, s) => { const SB = V - bs(V, F, t, r, s).C, W = lam * bs(V, F / lam, t, r, s).C; return { SB, W, CB: SB + W }; };

  G.registerChapter({
    id: 'k11',
    nr: 11,
    title: L('Warrants und Wandelanleihen', 'Warrants and convertible bonds'),
    subtitle: L('Verwässerung, Bewertung von Warrants, Wandelanleihe = Anleihe + Warrant, Convertible Fallacy, Kündigung, Delayed Equity, Sweeten Debt', 'Dilution, valuing warrants, convertible = bond + warrant, the convertible fallacy, call feature, delayed equity, sweeten debt'),
    handout: L('Woche 13 · PS8', 'Week 13 · PS8'),
    intro: L('Das letzte Kapitel. Haju braucht Geld für das Werk in Oerlikon und das Smart-Widget der zweiten Generation. Hedgy McFund bietet an, Warrants zu kaufen. Die Bank schlägt eine **Wandelanleihe** vor – «billiges Eigenkapital oder billige Schulden, Sie gewinnen immer». Oma Vreni will wissen, wie stark ihre Aktien verwässert werden. Und die Geister von Modigliani und Miller haben das Wort «billig» gehört.\n\nLernziele: Warrants und Verwässerung, Ausübungsentscheid, Warrant als Bruchteil eines Calls auf die Aktiven, Bewertung mit Black-Scholes, Wert der Aktien, konsistente Bewertung und Arbitrage, neue Warrants (Iteration), Wandelanleihen: Wandlungspreis, -verhältnis und -wert, Convertible Fallacy, Auszahlung bei Fälligkeit, Zerlegung in Straight Bond und Warrant, Kündigungsrecht und erzwungene Wandlung, Gründe für Wandelanleihen: Delayed Equity und Sweeten Debt (Uneinigkeit über das Risiko, Asset Substitution).',
      'The final chapter. Haju needs money for the Oerlikon plant and the second-generation smart widget. Hedgy McFund offers to buy warrants. The bank proposes a **convertible bond** – "cheap equity or cheap debt, you always win". Grandma Vreni wants to know how much her shares will be diluted. And the ghosts of Modigliani and Miller have heard the word "cheap".\n\nLearning goals: warrants and dilution, the exercise decision, a warrant as a fraction of a call on the assets, valuation with Black-Scholes, value of the common stock, consistent valuation and arbitrage, new warrants (iteration), convertible bonds: conversion price, ratio and value, the convertible fallacy, payoff at maturity, decomposition into straight bond and warrant, call feature and forced conversion, reasons for issuing convertibles: delayed equity and sweeten debt (disagreement about risk, asset substitution).'),
    outro: L('Die Wandelanleihe ist platziert – fair bewertet, mit klarer Kündigungspolitik, und so strukturiert, dass sich ein Streit über die Volatilität gar nicht erst lohnt. Billiges Geld gab es nicht, aber auch kein teures. Damit hast du alle elf Kapitel von Haju durchgespielt: vom ersten NPV über M&M, Steuern, Konkurs und Agency bis zu APV, Optionen, Realoptionen und Wandelanleihen. Die Probeprüfung, die Kaffeepause und die Readings bleiben offen, solange du willst.', 'The convertible is placed – fairly valued, with a clear call policy, and structured so that a dispute about volatility is not even worth having. There was no cheap money, but no expensive money either. With that you have played through all eleven chapters of Haju: from the first NPV via M&M, taxes, bankruptcy and agency to APV, options, real options and convertibles. The mock exam, the coffee break and the readings stay open for as long as you like.'),
    chars: {
      dora: { name: 'Dora Delta', role: L('Derivatehändlerin', 'Derivatives trader'), icon: '📉', color: 'var(--c-vreni)' },
      vera: { name: 'Vera Wertmann', role: L('Unternehmensberaterin', 'Management consultant'), icon: '📊', color: 'var(--c-hedgy)' },
    },

    formulas: [
      { id: 'wdil', title: L('Warrants und Verwässerung', 'Warrants and dilution'), slide: 'W13 · F.5–6, 8', tex: '\\lambda = \\frac{mR}{n + mR}', note: L('$n$ Aktien, $m$ Warrants, jeder Warrant gibt $R$ **neue** Aktien zum Ausübungspreis $K$ je Aktie. Bei Ausübung gibt die Firma neue Aktien aus und erhält $mRK$ in Cash. Folie: $n = 1$ Mio., $m = 100\\,000$, $R = 1$, $K = 10$ → $\\lambda = 1/11$.', '$n$ shares, $m$ warrants, each warrant gives $R$ **new** shares at exercise price $K$ per share. On exercise the firm issues new shares and receives $mRK$ in cash. Slide: $n = 1$ m, $m = 100{,}000$, $R = 1$, $K = 10$ → $\\lambda = 1/11$.') },
      { id: 'wpay', title: L('Auszahlung an die Warrants', 'Payoff to warrants'), slide: 'W13 · F.6–8', tex: '\\lambda (V_T + mRK) - mRK = \\lambda (V_T - nK), \\qquad W_T = \\lambda \\max[V_T - nK,\\, 0]', note: L('$V_T$ = Firmenwert bei Fälligkeit, **wenn nicht ausgeübt** wird. Ausgeübt wird genau dann, wenn $V_T > nK$ (Folie: 10 Mio.). Ein Warrant ist ein Bruchteil $\\lambda$ eines Calls auf die Aktiven (bei verschuldeten Firmen: auf das Eigenkapital).', '$V_T$ = firm value at maturity **if not exercised**. Exercise happens exactly when $V_T > nK$ (slide: 10 m). A warrant is a fraction $\\lambda$ of a call on the assets (for levered firms: on the equity).') },
      { id: 'wbs', title: L('Wert der Warrants', 'Value of warrants'), slide: 'W13 · F.8–10', tex: 'W = \\lambda \\times C(V, t, nK, r, \\sigma) = \\lambda\\,[N(d_1)\\,V - N(d_2)\\,PV(nK)], \\quad d_1 = \\frac{\\ln[V/PV(nK)]}{\\sigma\\sqrt{t}} + \\frac{\\sigma\\sqrt{t}}{2}', note: L('$V$ = Wert der Aktiven (verschuldete Firma: Eigenkapital), $\\sigma$ = deren Volatilität. Mit Dividenden: $PV(Div)$ von $V$ abziehen. Folie: $V = 12$, $t = 4$, $nK = 10$, $r = 10\\%$, $\\sigma = 40\\%$ → $W = 0.0909 \\times 6.15 = 0.559$ Mio.', '$V$ = value of the assets (levered firm: equity), $\\sigma$ = their volatility. With dividends: subtract $PV(Div)$ from $V$. Slide: $V = 12$, $t = 4$, $nK = 10$, $r = 10\\%$, $\\sigma = 40\\%$ → $W = 0.0909 \\times 6.15 = 0.559$ m.') },
      { id: 'wcs', title: L('Wert der Aktien', 'Value of common stock'), slide: 'W13 · F.11–12', tex: 'CS = V - W, \\qquad \\text{price} = CS/n', note: L('Zuerst die Warrants bewerten, dann vom Wert der Aktiven abziehen. Folie: $12 - 0.559 = 11.441$ Mio. → 11.44 pro Aktie. Beobachtete Marktwerte, die nicht zusammenpassen (z. B. CS = 11, W = 1), wären eine Arbitragemöglichkeit.', 'Value the warrants first, then subtract from the value of the assets. Slide: $12 - 0.559 = 11.441$ m → 11.44 per share. Observed market values that don’t fit together (e.g. CS = 11, W = 1) would be an arbitrage opportunity.') },
      { id: 'wnew', title: L('Neue Warrants bewerten', 'Pricing new warrants'), slide: 'W13 · F.13–14', tex: 'W = \\lambda \\times C(V_0 + X, t, nK, r, \\sigma), \\quad \\text{iterate until } W = X; \\qquad W = \\lambda\\,n\\,C(\\hat S = V/n, t, K, r, \\sigma)', note: L('Der Emissionserlös $X$ fliesst in die Firma und erhöht $V$. Fairer Preis: iterieren, bis $W = X$ (Solver/Zielwertsuche). Folie: $V_0 = 11.44$: $X = 0.8$ → 0.578, $X = 0.578$ → 0.561. Pro Aktie geschrieben: $\\hat S$ ist **nicht** der Aktienkurs, sondern der Wert der Aktiven pro Aktie (12 statt 11.44).', 'The issue proceeds $X$ flow into the firm and raise $V$. Fair price: iterate until $W = X$ (solver/goal seek). Slide: $V_0 = 11.44$: $X = 0.8$ → 0.578, $X = 0.578$ → 0.561. Written per share: $\\hat S$ is **not** the stock price but the value of the assets per share (12 instead of 11.44).') },
      { id: 'cbdef', title: L('Wandelanleihe: Begriffe', 'Convertible: terms'), slide: 'W13 · F.17, 21', tex: 'R = \\frac{\\text{face value}}{\\text{conversion price}}, \\qquad \\text{conversion value} = R \\times S', note: L('Anleihe, die nach Wahl des Gläubigers in eine vorab festgelegte Anzahl neuer Aktien gewandelt werden kann. Folie (Hospitality Franchise): 1000 Nennwert, Wandlungspreis 38.131 → $R = 26.225$; bei $S = 31$ ist der Wandlungswert 812.98. Paket aus **Straight Bond + Warrant**.', 'Bond that can be converted at the holder’s discretion into a pre-specified number of new shares. Slide (Hospitality Franchise): face value 1,000, conversion price 38.131 → $R = 26.225$; at $S = 31$ the conversion value is 812.98. A package of **straight bond + warrant**.') },
      { id: 'cbfall', title: L('Convertible Fallacy', 'Convertible fallacy'), slide: 'W13 · F.22–23', note: L('Der «Pitch»: weniger Verwässerung als eine Aktienemission, tieferer Coupon als eine Anleihe → immer billig. **Falsch** (M&M): Die geringere Verwässerung spiegelt die **Option, nicht zu wandeln** (Wandelanleihe = Aktien + Put, die Aktien an die Firma zurückzugeben); der tiefere Coupon spiegelt die **Option zu wandeln** (Straight Bond + Call/Warrant).', 'The "pitch": less dilution than an equity issue, lower coupon than a bond → always cheap. **Wrong** (M&M): the lower dilution reflects the **option not to convert** (convertible = equity + put to sell the shares back to the firm); the lower coupon reflects the **option to convert** (straight bond + call/warrant).') },
      { id: 'cbpay', title: L('Auszahlung bei Fälligkeit', 'Payoff at maturity'), slide: 'W13 · F.24–27', tex: '\\text{Payoff} = \\begin{cases} V_T & V_T \\le F \\\\ F & F < V_T \\le F/\\lambda \\\\ \\lambda V_T & V_T > F/\\lambda \\end{cases}, \\qquad \\lambda = \\frac{mR}{n + mR}', note: L('Wandeln, wenn $\\lambda V_T > F$, also $V_T > F/\\lambda$. Folie: $\\lambda = 7.038\\%$, $F/\\lambda = 1854.34$ Mio. Zerlegung: Straight Bond (Steigung 1 bis $F$, dann flach) + Warrant (Steigung $\\lambda$ ab $F/\\lambda$).', 'Convert if $\\lambda V_T > F$, i.e. $V_T > F/\\lambda$. Slide: $\\lambda = 7.038\\%$, $F/\\lambda = 1854.34$ m. Decomposition: straight bond (slope 1 up to $F$, then flat) + warrant (slope $\\lambda$ above $F/\\lambda$).') },
      { id: 'cbval', title: L('Bewertung der Wandelanleihe', 'Valuing the convertible'), slide: 'W13 · F.28–30, 38', tex: 'W = \\lambda \\times C(V - PV(\\text{coupons}) - PV(\\text{div}),\\, t,\\, F/\\lambda,\\, r,\\, \\sigma), \\qquad CB = SB + W', note: L('Straight Bond per DCF (Folie: Rendite 7.7 % → 113.694) oder mit Optionen: $SB = V_{net} + PV(\\text{coupons}) - C(V_{net}, F)$. Warrant: $V_{net} = 1531.935 - 23.886 = 1508.049$, $F/\\lambda = 1854.335$, $t = 5$, $r = 7.3\\%$, $\\sigma = 20\\%$ → 25.598. Total 139.292 – verkauft für 130.5: guter Deal für die Käufer.', 'Straight bond by DCF (slide: yield 7.7% → 113.694) or with options: $SB = V_{net} + PV(\\text{coupons}) - C(V_{net}, F)$. Warrant: $V_{net} = 1531.935 - 23.886 = 1508.049$, $F/\\lambda = 1854.335$, $t = 5$, $r = 7.3\\%$, $\\sigma = 20\\%$ → 25.598. Total 139.292 – sold for 130.5: a good deal for the buyers.') },
      { id: 'cbcall', title: L('Kündigungsrecht', 'Call feature'), slide: 'W13 · F.31–32', note: L('Kündigt die Firma, müssen die Gläubiger wählen: Kündigungspreis oder Wandlung. Sie wandeln, wenn Wandlungswert > Kündigungspreis (**erzwungene Wandlung**). Das Kündigungsrecht senkt den Wert der Wandelanleihe. Optimal (perfekte Märkte, Aktionärsvermögen maximieren): kündigen, wenn der Wert «lebendig» > «tot» = max[Wandlungswert, Kündigungspreis]; bei konstantem Zins etwa, wenn Wandlungswert = Kündigungspreis. In der Praxis wird **spät** gekündigt.', 'If the firm calls, holders must choose: call price or conversion. They convert if conversion value > call price (**forced conversion**). The call feature reduces the value of the convertible. Optimal (perfect markets, maximise shareholder wealth): call when value alive > dead = max[conversion value, call price]; with constant rates roughly when conversion value = call price. In practice convertibles are called **late**.') },
      { id: 'cbwhy', title: L('Warum Wandelanleihen?', 'Why issue convertibles?'), slide: 'W13 · F.33–35, 39–46', note: L('**Delayed Equity:** Eigenkapital gewünscht, aber nur zu schlechten Bedingungen emittierbar → Wandelanleihe, später Wandlung erzwingen. Ankündigungseffekte: Straight Debt 0, Wandelanleihe −2.07 %, Aktien −3.14 %. **Sweeten Debt:** Höheres Risiko senkt den Wert des Straight Bonds und erhöht den des Warrants → Wert **lokal unabhängig vom Risiko**. Löst Streit über die Volatilität (ABC: 143.0 bei 50 % und 65 %) und das Asset-Substitution-Problem.', '**Delayed equity:** equity wanted but only issuable on bad terms → convertible, force conversion later. Announcement effects: straight debt 0, convertible −2.07%, equity −3.14%. **Sweeten debt:** higher risk lowers the straight bond and raises the warrant → value **locally independent of risk**. Resolves disputes about volatility (ABC: 143.0 at 50% and 65%) and the asset substitution problem.') },
      { id: 'eqcall', title: L('Eigenkapital als Call', 'Equity as a call'), slide: 'W13 · F.36–38', tex: 'E_T = \\max[0,\\, V_T - F], \\qquad D = V - C(V, F)', note: L('Bei Nullcoupon-Schulden mit Nennwert $F$ ist Eigenkapital ein Call auf die Aktiven. Schulden = Aktiven minus Short Call. Mehr Volatilität erhöht den Wert des Eigenkapitals und senkt den der Schulden (Asset Substitution, Risk Shifting).', 'With zero-coupon debt of face value $F$, equity is a call on the assets. Debt = assets minus a short call. More volatility raises the value of equity and lowers that of debt (asset substitution, risk shifting).') },
    ],

    cards: [
      { id: 'k11c1', after: 'k11s1', q: L('2 Mio. Aktien, 500 000 Warrants mit je 1 neuen Aktie. Verwässerungsfaktor $\\lambda$? (in %)', '2 m shares, 500,000 warrants for 1 new share each. Dilution factor $\\lambda$? (in %)'), a: 20, unit: '%', explain: '$0.5/(2 + 0.5) = 20\\%$' },
      { id: 'k11c2', after: 'k11s1', q: L('$n = 1$ Mio., $K = 15$. Ab welchem Firmenwert $V_T$ (Mio.) werden die Warrants ausgeübt?', '$n = 1$ m, $K = 15$. Above which firm value $V_T$ (m) are the warrants exercised?'), a: 15, explain: L('$V_T > nK = 15$ Mio.', '$V_T > nK = 15$ m.') },
      { id: 'k11c3', after: 'k11s2', q: L('$\\lambda = 0.1$, $C(V, nK) = 8$ Mio. Gesamtwert der Warrants (Mio.)?', '$\\lambda = 0.1$, $C(V, nK) = 8$ m. Total value of the warrants (m)?'), a: 0.8, explain: '$0.1 \\times 8 = 0.8$' },
      { id: 'k11c4', after: 'k11s2', q: L('Aktiven 50 Mio., Warrants 3 Mio., 2 Mio. Aktien. Aktienkurs?', 'Assets 50 m, warrants 3 m, 2 m shares. Share price?'), a: 23.5, explain: '$(50 - 3)/2 = 23.5$' },
      { id: 'k11c5', after: 'k11s4', q: L('Nennwert 1000, Wandlungspreis 40, Aktienkurs 32. Wandlungswert einer Anleihe?', 'Face value 1,000, conversion price 40, share price 32. Conversion value of one bond?'), a: 800, dec: 0, explain: '$R = 1000/40 = 25$; $25 \\times 32 = 800$' },
      { id: 'k11c6', after: 'k11s6', q: L('$F = 200$, $\\lambda = 25\\%$. Ab welchem $V_T$ wird gewandelt?', '$F = 200$, $\\lambda = 25\\%$. Above which $V_T$ do holders convert?'), a: 800, dec: 0, explain: '$F/\\lambda = 200/0.25 = 800$' },
      { id: 'k11c7', after: 'k11s7', q: L('Die Firma kündigt. Kündigungspreis 1010, Wandlungswert 1150. Was tun die Gläubiger?', 'The firm calls. Call price 1,010, conversion value 1,150. What do holders do?'), options: [{ text: L('Wandeln – die Firma erzwingt so die Wandlung', 'Convert – the firm thereby forces conversion'), ok: true }, { text: L('Den Kündigungspreis nehmen und die Aktien am Markt kaufen', 'Take the call price and buy the shares in the market'), ok: false }, { text: L('Die Kündigung ablehnen und die Anleihe weiter halten', 'Reject the call and keep holding the bond'), ok: false }] },
      { id: 'k11c8', after: 'k11s8', q: L('Das Risiko der Aktiven steigt. Was passiert mit den beiden Komponenten einer Wandelanleihe?', 'The riskiness of the assets rises. What happens to the two components of a convertible?'), options: [{ text: L('Straight Bond sinkt, Warrant steigt', 'Straight bond falls, warrant rises'), ok: true }, { text: L('Beide steigen, weil Optionen von Risiko profitieren', 'Both rise, because options benefit from risk'), ok: false }, { text: L('Straight Bond steigt, Warrant sinkt', 'Straight bond rises, warrant falls'), ok: false }] },
    ],

    scenes: [
      {
        id: 'k11s1', title: L('Hedgys Warrants', 'Hedgy’s warrants'), kind: 'story', minutes: 12,
        blurb: L('Verwässerung, Auszahlung, Ausübungsentscheid', 'Dilution, payoff, exercise decision'),
        params: (R) => ({ m: R.pick([0.1, 0.25]), K: R.pick([10, 12]), VT: R.pick([15, 20]) }),
        steps: [
          { t: 'narr', text: L('Hedgy McFund sitzt im Besucherstuhl, die Füsse auf dem Tisch. Er hat ein Angebot: Er kauft Warrants auf Haju-Aktien – «als Zeichen meines Vertrauens».', 'Hedgy McFund is sitting in the visitor’s chair, feet on the desk. He has an offer: he’ll buy warrants on Haju shares – "as a sign of my confidence".') },
          { t: 'say', who: 'hedgy', text: L('Ein Warrant ist nur ein Call, den Sie selbst ausgeben. Ganz harmlos. Kleine Sache unter Freunden.', 'A warrant is just a call that you issue yourselves. Totally harmless. A little thing between friends.') },
          { t: 'say', who: 'vreni', text: L('Unter Freunden? Wenn er ausübt, druckt die Firma neue Aktien. Und wem gehört dann mein Stück vom Kuchen, Schätzli?', 'Between friends? When he exercises, the firm prints new shares. And then who owns my slice of the cake, dear?') },
          {
            t: 'concept', title: L('Die Grundzutaten', 'The basic ingredients'), slide: L('W13 · Folien 5–6', 'W13 · slides 5–6'), unlock: 'wdil',
            body: (p) => L(`Haju (ohne Schulden) hat $n = 1$ Mio. Aktien. Hedgy kauft $m = ${n(p.m * 1e6, 0)}$ europäische Warrants, je einer für $R = 1$ neue Aktie zum Ausübungspreis $K = ${p.K}$, Fälligkeit in $t$ Jahren.\nWerden die Warrants ausgeübt, gibt Haju $${n(p.m * 1e6, 0)}$ **neue** Aktien aus und erhält $K \\times m = ${n(p.K * p.m, 2)}$ Mio. Cash. Die Warrant-Inhaber besitzen dann den Anteil $\\lambda$ der Firma.`, `Haju (no debt) has $n = 1$ m shares. Hedgy buys $m = ${n(p.m * 1e6, 0)}$ European warrants, each for $R = 1$ new share at exercise price $K = ${p.K}$, maturity in $t$ years.\nIf the warrants are exercised, Haju issues $${n(p.m * 1e6, 0)}$ **new** shares and receives $K \\times m = ${n(p.K * p.m, 2)}$ m in cash. The warrant holders then own the fraction $\\lambda$ of the firm.`),
            tex: '\\lambda = \\frac{mR}{n + mR}',
          },
          { t: 'num', q: L('Verwässerungsfaktor $\\lambda$? (4 Dezimalstellen)', 'Dilution factor $\\lambda$? (4 decimals)'), a: (p) => p.m / (1 + p.m), dec: 4, xp: 6, mistakes: [{ a: (p) => p.m, fb: L('Im Nenner stehen **alle** Aktien nach der Ausübung: alte plus neue.', 'The denominator is **all** shares after exercise: old plus new.') }], explain: (p) => `$\\frac{${p.m}}{1 + ${p.m}} = ${n(p.m / (1 + p.m), 4)}$` },
          {
            t: 'num', q: (p) => L(`Bei Fälligkeit sind die Aktiven (ohne Ausübung) $V_T = ${p.VT}$ Mio. wert. Hedgy übt aus. Was ist sein Anteil an der Firma wert, $\\lambda(V_T + mK)$ (Mio.)?`, `At maturity the assets (without exercise) are worth $V_T = ${p.VT}$ m. Hedgy exercises. What is his share of the firm worth, $\\lambda(V_T + mK)$ (m)?`),
            a: (p) => (p.m / (1 + p.m)) * (p.VT + p.m * p.K), xp: 8,
            explain: (p) => `$${n(p.m / (1 + p.m), 4)} \\times (${p.VT} + ${n(p.m * p.K)}) = ${n((p.m / (1 + p.m)) * (p.VT + p.m * p.K), 3)}$`,
          },
          {
            t: 'num', q: L('Netto-Auszahlung an alle Warrants (nach Bezahlung von $mK$, Mio.)?', 'Net payoff to all warrants (after paying $mK$, m)?'),
            a: (p) => (p.m / (1 + p.m)) * (p.VT - p.K), xp: 8,
            mistakes: [{ a: (p) => p.m * (p.VT - p.K), fb: L('Das wäre ein gewöhnlicher Call auf $m$ Aktien ohne Verwässerung.', 'That would be an ordinary call on $m$ shares without dilution.') }],
            explain: (p) => L(`$${n((p.m / (1 + p.m)) * (p.VT + p.m * p.K), 3)} - ${n(p.m * p.K)} = ${n((p.m / (1 + p.m)) * (p.VT - p.K), 3)} = \\lambda(V_T - nK)$`, `$${n((p.m / (1 + p.m)) * (p.VT + p.m * p.K), 3)} - ${n(p.m * p.K)} = ${n((p.m / (1 + p.m)) * (p.VT - p.K), 3)} = \\lambda(V_T - nK)$`),
          },
          {
            t: 'concept', title: L('Bruchteil eines Calls', 'A fraction of a call'), slide: L('W13 · Folien 6–8', 'W13 · slides 6–8'), unlock: 'wpay',
            body: L('Die Warrant-Inhaber bekommen $\\lambda$ der Firma inklusive des eingezahlten Geldes und zahlen $mRK$. Netto: $\\lambda(V_T - nK)$. Sie üben nur aus, wenn das positiv ist – also genau dann, wenn $V_T > nK$ (beachte: $nK$, nicht $mK$).\nEin Warrant ist darum ein **Bruchteil $\\lambda$ eines Calls auf die Aktiven** der Firma mit Ausübungspreis $nK$. Bei einer verschuldeten Firma: auf das Eigenkapital.', 'The warrant holders get $\\lambda$ of the firm including the cash paid in, and pay $mRK$. Net: $\\lambda(V_T - nK)$. They only exercise if that is positive – exactly when $V_T > nK$ (note: $nK$, not $mK$).\nA warrant is therefore a **fraction $\\lambda$ of a call on the assets** of the firm with exercise price $nK$. For a levered firm: on the equity.'),
            tex: 'W_T = \\lambda \\times \\max[V_T - nK,\\, 0]',
          },
          {
            t: 'choice', q: (p) => L(`Die Aktiven sind bei Fälligkeit $${p.K - 2}$ Mio. wert. Was tun die Warrant-Inhaber?`, `At maturity the assets are worth $${p.K - 2}$ m. What do the warrant holders do?`),
            options: [
              { text: (p) => L(`Nicht ausüben: $V_T$ liegt unter $nK = ${p.K}$ Mio., die Ausübung kostete mehr, als sie brächte`, `Not exercise: $V_T$ is below $nK = ${p.K}$ m, exercising would cost more than it brings`), ok: true },
              { text: (p) => L(`Ausüben: $V_T$ liegt über $mK = ${n(p.m * p.K)}$ Mio., also lohnt sich die Ausübung`, `Exercise: $V_T$ is above $mK = ${n(p.m * p.K)}$ m, so exercising pays`), ok: false, fb: L('Die Schwelle ist $nK$: $\\lambda(V_T - nK)$ muss positiv sein.', 'The threshold is $nK$: $\\lambda(V_T - nK)$ must be positive.') },
              { text: L('Ausüben: Europäische Warrants müssen bei Fälligkeit immer ausgeübt werden', 'Exercise: European warrants must always be exercised at maturity'), ok: false, fb: L('Ein Warrant ist ein Recht, keine Pflicht.', 'A warrant is a right, not an obligation.') },
            ],
          },
          { t: 'say', who: 'vreni', text: L('Also teile ich den Kuchen nur, wenn er gross genug ist. Und bekomme dafür etwas Geld in die Kasse. Das klingt schon weniger nach Diebstahl.', 'So I only share the cake if it is big enough. And get some cash into the till in return. That sounds less like theft already.') },
          { t: 'effect', text: L('Warrants und Verwässerung verstanden.', 'Warrants and dilution understood.'), effect: { trust: 2, xp: 6 } },
        ],
      },

      {
        id: 'k11s2', title: L('Was ist Hedgys Angebot wert?', 'What is Hedgy’s offer worth?'), kind: 'story', minutes: 14,
        blurb: L('Ausstehende Warrants mit Black-Scholes, Wert der Aktien, Arbitrage', 'Outstanding warrants with Black-Scholes, value of the stock, arbitrage'),
        params: (R) => ({ n: 1, m: 0.1, K: 10, t: 4, r: 0.1, V: R.pick([12, 13, 14]), s: R.pick([0.3, 0.4]) }),
        steps: [
          { t: 'say', who: 'dora', text: L('Hedgy bietet 4 Franken pro Warrant. Bevor Sie Ja sagen: rechnen wir. Der Warrant ist $\\lambda$ Calls auf die Aktiven, also nehmen wir Black-Scholes – mit $V$ statt $S$ und $nK$ statt $K$.', 'Hedgy offers 4 francs per warrant. Before you say yes: let’s do the maths. The warrant is $\\lambda$ calls on the assets, so we use Black-Scholes – with $V$ instead of $S$ and $nK$ instead of $K$.') },
          {
            t: 'concept', title: L('Warrants und Black-Scholes', 'Warrants and Black-Scholes'), slide: L('W13 · Folien 8–10', 'W13 · slides 8–10'), unlock: 'wbs',
            body: (p) => L(`Wert der europäischen Warrants (keine Dividende): $\\lambda$ mal ein Call auf die Aktiven $V$ mit Ausübungspreis $nK$. $\\sigma$ ist die Volatilität der Aktiven (bei einer Firma ohne Schulden; sonst des Eigenkapitals). Mit Dividenden $PV(Div)$ von $V$ abziehen.\nHaju: $n = 1$ Mio., $m = 100\\,000$, $K = 10$, $t = 4$ Jahre, $V = ${p.V}$ Mio., $\\sigma = ${pc(p.s)}$, $r = 10\\%$.`, `Value of the European warrants (no dividend): $\\lambda$ times a call on the assets $V$ with exercise price $nK$. $\\sigma$ is the volatility of the assets (for an all-equity firm; otherwise of the equity). With dividends subtract $PV(Div)$ from $V$.\nHaju: $n = 1$ m, $m = 100{,}000$, $K = 10$, $t = 4$ years, $V = ${p.V}$ m, $\\sigma = ${pc(p.s)}$, $r = 10\\%$.`),
            tex: 'W = \\lambda\\,[N(d_1)\\,V - N(d_2)\\,PV(nK)]',
          },
          { t: 'num', q: L('Barwert des gesamten Ausübungspreises (Mio.)?', 'Present value of the total exercise price (m)?'), a: 10 / 1.1 ** 4, dec: 3, xp: 4, hints: [L('$nK$: Anzahl Aktien mal Ausübungspreis pro Aktie.', '$nK$: number of shares times the exercise price per share.'), L('Dann abzinsen: $PV(nK) = nK/(1 + r)^t$.', 'Then discount: $PV(nK) = nK/(1 + r)^t$.')], explain: '$10/1.4641 = 6.830$' },
          { t: 'num', q: '$d_1$?', a: (p) => war(p).d1, dec: 3, tol: { abs: 0.01 }, xp: 8, explain: (p) => { const o = war(p); return `$\\sigma\\sqrt{4} = ${n(o.v, 2)}$; $d_1 = \\frac{\\ln(${p.V}/6.830)}{${n(o.v, 2)}} + \\frac{${n(o.v, 2)}}{2} = ${n(o.d1, 3)}$; $d_2 = ${n(o.d2, 3)}$`; } },
          {
            t: 'num', q: L('Gesamtwert der Warrants (Mio.)?', 'Total value of the warrants (m)?'), a: (p) => war(p).W, dec: 3, tol: { rel: 0.01 }, xp: 10,
            mistakes: [{ a: (p) => war(p).C, fb: L('Das ist der ganze Call. Die Warrants sind nur der Bruchteil $\\lambda = 1/11$ davon.', 'That is the whole call. The warrants are only the fraction $\\lambda = 1/11$ of it.') }],
            explain: (p) => { const o = war(p); return L(`$C = ${n(o.N1, 4)} \\times ${p.V} - ${n(o.N2, 4)} \\times 6.830 = ${n(o.C, 3)}$; $W = ${n(o.C, 3)}/11 = ${n(o.W, 3)}$. Folie ($V = 12$, $\\sigma = 40\\%$): 0.559.`, `$C = ${n(o.N1, 4)} \\times ${p.V} - ${n(o.N2, 4)} \\times 6.830 = ${n(o.C, 3)}$; $W = ${n(o.C, 3)}/11 = ${n(o.W, 3)}$. Slide ($V = 12$, $\\sigma = 40\\%$): 0.559.`); },
          },
          { t: 'num', q: L('Wert pro Warrant (CHF)?', 'Value per warrant (CHF)?'), a: (p) => war(p).per, tol: { rel: 0.01 }, xp: 4, explain: (p) => `$${n(war(p).W, 3)}\\text{ m}/100\\,000 = ${n(war(p).per)}$` },
          {
            t: 'concept', title: L('Wert der Aktien', 'Value of the common stock'), slide: L('W13 · Folie 11', 'W13 · slide 11'), unlock: 'wcs',
            body: L('Die Aktiven $V$ gehören Aktionären **und** Warrant-Inhabern. Darum zuerst die Warrants bewerten und dann abziehen.', 'The assets $V$ belong to shareholders **and** warrant holders. So first value the warrants and then subtract them.'),
            tex: 'CS = V - W, \\qquad \\text{price per share} = CS/n',
          },
          { t: 'num', q: L('Aktienkurs von Haju?', 'Haju’s share price?'), a: (p) => war(p).S, tol: { rel: 0.002 }, xp: 6, mistakes: [{ a: (p) => p.V, fb: L('Ein Teil der Aktiven gehört den Warrant-Inhabern.', 'Part of the assets belongs to the warrant holders.') }], explain: (p) => `$(${p.V} - ${n(war(p).W, 3)})/1 = ${n(war(p).S, 3)}$` },
          {
            t: 'choice', q: L('Folie 12: Bei $V = 12$ beobachtet man am Markt $CS = 11$ und $W = 1$ (Mio.). Was stimmt?', 'Slide 12: with $V = 12$ the market shows $CS = 11$ and $W = 1$ (m). What is correct?'),
            options: [
              { text: L('Inkonsistent: Der Markt überschätzt die Warrants relativ zu den Aktien, es gibt eine Arbitrage', 'Inconsistent: the market overvalues the warrants relative to the stock, there is an arbitrage'), ok: true },
              { text: L('Konsistent: $11 + 1 = 12$, also ist alles korrekt bewertet', 'Consistent: $11 + 1 = 12$, so everything is correctly priced'), ok: false, fb: L('Die Summe passt, die Aufteilung nicht: Bei $V = 12$ muss $W = 0.559$ und $CS = 11.441$ sein.', 'The sum fits, the split does not: with $V = 12$, $W = 0.559$ and $CS = 11.441$.') },
              { text: L('Inkonsistent: Die Aktien sind relativ zu den Warrants zu teuer', 'Inconsistent: the stock is too expensive relative to the warrants'), ok: false, fb: L('Umgekehrt: Die Aktien sind mit 11 zu billig (11.441), die Warrants mit 1 zu teuer (0.559).', 'The other way round: at 11 the stock is too cheap (11.441), at 1 the warrants too expensive (0.559).') },
            ],
          },
          { t: 'say', who: 'dora', text: (p) => L(`Hedgy bietet 4, der faire Wert ist ${n(war(p).per)}. Er ist ein Hai, aber ein gut rechnender.`, `Hedgy offers 4, the fair value is ${n(war(p).per)}. He is a shark, but one who can count.`) },
          { t: 'say', who: 'hedgy', text: L('Ich nenne es nicht Hai. Ich nenne es Marktineffizienz-Beseitigungsdienst.', 'I don’t call it shark. I call it a market inefficiency removal service.') },
          { t: 'effect', text: L('Warrants mit Black-Scholes bewertet.', 'Warrants valued with Black-Scholes.'), effect: { value: 3, trust: 2, xp: 8 } },
        ],
      },

      {
        id: 'k11s3', title: L('Neue Warrants: die Katze im Kreis', 'New warrants: chasing one’s tail'), kind: 'story', minutes: 11,
        blurb: L('Der Emissionserlös erhöht V: iterieren bis W = X; Formel pro Aktie', 'The issue proceeds raise V: iterate until W = X; per-share formula'),
        params: (R) => ({ n: 1, m: 0.1, K: 10, t: 4, r: 0.1, s: 0.4, V0: R.pick([11.44, 12]) }),
        steps: [
          { t: 'say', who: 'praezis', text: L('Moment. Wenn wir die Warrants **neu** ausgeben, bekommen wir doch Geld dafür. Das Geld liegt dann in der Firma. Dann ist $V$ grösser. Dann ist der Warrant mehr wert. Dann bekommen wir mehr Geld. Dann …', 'Wait. If we issue the warrants **new**, we get money for them. The money then sits in the firm. Then $V$ is larger. Then the warrant is worth more. Then we get more money. Then …') },
          {
            t: 'concept', title: L('Neue Warrants bewerten', 'Pricing new warrants'), slide: L('W13 · Folie 13', 'W13 · slide 13'), unlock: 'wnew',
            body: L('Eigenkapital vor der Emission $V_0$, Emissionserlös $X$, danach $V = V_0 + X$. Der faire Preis erfüllt $W = X$ – er steht auf beiden Seiten. Lösung: **iterieren**, bis $W = X$ (in Excel mit Solver oder Zielwertsuche).\nFolie: $V_0 = 11.44$: Rate $X = 0.8$ → $W = 0.578$; dann $X = 0.578$ → $W = 0.561$; …', 'Equity before the issue $V_0$, proceeds $X$, afterwards $V = V_0 + X$. The fair price satisfies $W = X$ – it appears on both sides. Solution: **iterate** until $W = X$ (in Excel with solver or goal seek).\nSlide: $V_0 = 11.44$: guess $X = 0.8$ → $W = 0.578$; then $X = 0.578$ → $W = 0.561$; …'),
            tex: 'W = \\lambda \\times C(V_0 + X,\\; t,\\; nK,\\; r,\\; \\sigma)',
          },
          { t: 'num', q: (p) => L(`$V_0 = ${p.V0}$. Erster Versuch $X = 0.8$: Was ergibt $W = \\frac{1}{11} C(V_0 + 0.8, 4, 10, 10\\%, 40\\%)$ (Mio.)?`, `$V_0 = ${p.V0}$. First guess $X = 0.8$: what is $W = \\frac{1}{11} C(V_0 + 0.8, 4, 10, 10\\%, 40\\%)$ (m)?`), a: (p) => bs(p.V0 + 0.8, 10, 4, 0.1, 0.4).C / 11, dec: 3, tol: { rel: 0.01 }, xp: 8, explain: (p) => `$C(${n(p.V0 + 0.8)}, \\ldots) = ${n(bs(p.V0 + 0.8, 10, 4, 0.1, 0.4).C, 3)}$ → $W = ${n(bs(p.V0 + 0.8, 10, 4, 0.1, 0.4).C / 11, 3)}$` },
          { t: 'num', q: L('Und der Fixpunkt, an dem $W = X$ gilt (Mio.)?', 'And the fixed point where $W = X$ (m)?'), a: (p) => newWar(p), dec: 3, tol: { rel: 0.01 }, xp: 10, hints: [L('Setze das letzte Resultat wieder als $X$ ein. Nach zwei, drei Runden ändert sich die dritte Nachkommastelle nicht mehr.', 'Plug the last result back in as $X$. After two or three rounds the third decimal stops changing.')], explain: (p) => L(`Iteration konvergiert zu $W = X = ${n(newWar(p), 3)}$ Mio.`, `The iteration converges to $W = X = ${n(newWar(p), 3)}$ m.`) },
          {
            t: 'concept', title: L('Eine andere Schreibweise', 'Another way to write the formula'), slide: L('W13 · Folie 14', 'W13 · slide 14'),
            body: L('Warrants sind **keine** gewöhnlichen Calls auf die Aktie – das wird oft falsch gemacht. Pro Aktie geschrieben ist die Auszahlung aber $\\lambda \\, n \\max[V_T/n - K, 0]$. Also: $\\lambda n$ Calls auf einen **hypothetischen** Kurs $\\hat S = V/n$.\n$\\hat S$ ist nicht der Aktienkurs, sondern der Wert der Aktiven pro Aktie. Folie: Kurs 11.44, aber $\\hat S = 12$.', 'Warrants are **not** standard calls on the common stock – this is often done wrong. Written per share, though, the payoff is $\\lambda \\, n \\max[V_T/n - K, 0]$. So: $\\lambda n$ calls on a **hypothetical** price $\\hat S = V/n$.\n$\\hat S$ is not the stock price but the value of the assets per share. Slide: price 11.44, but $\\hat S = 12$.'),
            tex: 'W = \\lambda \\times n \\times C(\\hat S = V/n,\\; t,\\; K,\\; r,\\; \\sigma)',
          },
          {
            t: 'choice', q: L('Dieter: «Ich bewerte die Warrants einfach mit Black-Scholes auf den aktuellen Aktienkurs.» Was ist falsch?', 'Dieter: "I’ll just value the warrants with Black-Scholes on the current share price." What is wrong?'),
            options: [
              { text: L('Er ignoriert die Verwässerung und das einbezahlte Geld; richtig ist $\\hat S = V/n$ und der Faktor $\\lambda$', 'He ignores dilution and the cash paid in; correct is $\\hat S = V/n$ and the factor $\\lambda$'), ok: true },
              { text: L('Nichts, solange die Firma keine Dividende zahlt', 'Nothing, as long as the firm pays no dividend'), ok: false, fb: L('Auch ohne Dividende fehlen die Verwässerung und das Geld aus der Ausübung.', 'Even without dividends, dilution and the exercise cash are missing.') },
              { text: L('Er müsste die Volatilität des Marktes statt der Aktie nehmen', 'He should use the market’s volatility instead of the stock’s'), ok: false, fb: L('Es zählt die Volatilität der Aktiven (bzw. des Eigenkapitals) der Firma, nicht des Markts.', 'What counts is the volatility of the firm’s assets (or equity), not of the market.') },
            ],
          },
          { t: 'say', who: 'praezis', text: L('Ein Kreis, der aufhört. Ich mag Kreise, die aufhören.', 'A circle that stops. I like circles that stop.') },
          { t: 'effect', text: L('Neue Warrants bewertet.', 'New warrants valued.'), effect: { trust: 2, xp: 7 } },
        ],
      },

      {
        id: 'k11s4', title: L('Der Pitch der Bank', 'The bank’s pitch'), kind: 'story', minutes: 12,
        blurb: L('Wandlungspreis, -verhältnis, -wert und das «Win-win»-Argument', 'Conversion price, ratio, value and the "win-win" argument'),
        params: (R) => ({ S: R.pick([28, 31, 34]) }),
        steps: [
          { t: 'narr', text: L('Ein Investmentbanker mit sehr weissen Zähnen präsentiert. Titelfolie: «Die Wandelanleihe – billiges Geld, garantiert». Als Vorlage dient der Prospekt von Hospitality Franchise Systems aus dem Jahr 1994.', 'An investment banker with very white teeth is presenting. Title slide: "The convertible – cheap money, guaranteed". As a template he uses the 1994 prospectus of Hospitality Franchise Systems.') },
          {
            t: 'concept', title: L('Wandelanleihen', 'Convertible bonds'), slide: L('W13 · Folien 17, 21', 'W13 · slides 17, 21'), unlock: 'cbdef',
            body: L('Anleihe, die der Gläubiger in eine vorab festgelegte Anzahl **neuer** Aktien wandeln kann. Viele haben zusätzlich ein **Kündigungsrecht** der Firma. Eine Wandelanleihe ist ein **Paket aus Straight Bond und Warrant**.\nBeispiel: 5-jährige Anleihe zu pari (1000 pro Anleihe), Coupon 4.5 %, Nennwert total $F = 130.5$ Mio. (130 500 Anleihen), **Wandlungspreis** 38.131.', 'Bond that the holder can convert into a pre-specified number of **new** shares. Many also have a **call feature** for the firm. A convertible is a **package of a straight bond and a warrant**.\nExample: 5-year bond issued at par (1,000 per bond), coupon 4.5%, total face value $F = 130.5$ m (130,500 bonds), **conversion price** 38.131.'),
          },
          { t: 'num', q: L('**Wandlungsverhältnis** $R$ = Aktien pro Anleihe?', '**Conversion ratio** $R$ = shares per bond?'), a: 1000 / 38.131, dec: 3, xp: 6, explain: '$1000/38.131 = 26.225$' },
          { t: 'num', q: (p) => L(`Aktienkurs bei Emission ${p.S}. **Wandlungswert** einer Anleihe?`, `Share price at issue ${p.S}. **Conversion value** of one bond?`), a: (p) => (1000 / 38.131) * p.S, xp: 6, explain: (p) => L(`$26.225 \\times ${p.S} = ${n((1000 / 38.131) * p.S)}$. Folie (31): 812.98. Erst bei einem Kurs von 38.131 wäre der Wandlungswert 1000.`, `$26.225 \\times ${p.S} = ${n((1000 / 38.131) * p.S)}$. Slide (31): 812.98. Only at a price of 38.131 would the conversion value be 1,000.`) },
          {
            t: 'table', xp: 10, q: (p) => L(`Alternativen, um 130.5 Mio. aufzunehmen (5-jährige Staatsanleihe: 7.30 %). Wie viele neue Aktien (Mio.)?`, `Alternatives for raising 130.5 m (5-year Treasury yield: 7.30%). How many new shares (m)?`),
            cols: ['', L('Aktien', 'Equity'), 'Straight Bond', L('Wandelanleihe', 'Convertible')],
            rows: (p) => [
              { label: L('Neue Aktien', 'New shares'), cells: [{ a: 130.5 / p.S }, 'n. a.', { a: 130.5 / 38.131 }] },
              { label: 'Coupon', cells: ['n. a.', '7.30 % + spread', '4.5 %'] },
            ],
            explain: (p) => `$130.5/${p.S} = ${n(130.5 / p.S)}$ · $130.5/38.131 = 3.42$`,
          },
          { t: 'say', who: 'dieter', text: L('Weniger Verwässerung als mit Aktien UND tieferer Zins als mit einer Anleihe? Wo ist der Haken? Ach, egal, ich unterschreibe!', 'Less dilution than with shares AND a lower rate than with a bond? Where’s the catch? Oh, never mind, I’ll sign!') },
          {
            t: 'choice', q: L('Der Banker sagt: «Wird gewandelt, war es billiges Eigenkapital. Wird nicht gewandelt, war es eine billige Anleihe. Sie gewinnen immer.» Wie reagierst du?', 'The banker says: "If it converts, it was cheap equity. If not, it was a cheap bond. You always win." How do you react?'),
            options: [
              { text: L('Skeptisch: Beide «Vorteile» sind Optionen, die die Käufer erhalten – sie sind nicht gratis', 'Sceptical: both "advantages" are options the buyers receive – they are not free'), ok: true },
              { text: L('Zustimmend: Der tiefere Coupon spart sicher Geld, die Wandlung ist ein Zusatznutzen', 'Agreeing: the lower coupon surely saves money, conversion is an extra benefit'), ok: false, fb: L('Der tiefere Coupon ist der Preis für den Warrant, den die Käufer bekommen.', 'The lower coupon is the price of the warrant the buyers receive.') },
              { text: L('Zustimmend: Weniger Verwässerung heisst automatisch mehr Wert für die Altaktionäre', 'Agreeing: less dilution automatically means more value for existing shareholders'), ok: false, fb: L('Die geringere Verwässerung hat einen Grund: die Option der Käufer, **nicht** zu wandeln.', 'The lower dilution has a reason: the buyers’ option **not** to convert.') },
            ],
          },
          { t: 'effect', text: L('Den Pitch der Bank durchschaut.', 'Saw through the bank’s pitch.'), effect: { trust: 2, xp: 6 } },
        ],
      },

      {
        id: 'k11s5', title: L('Die Geister und das Wort «billig»', 'The ghosts and the word "cheap"'), kind: 'story', minutes: 8,
        blurb: L('Die Convertible Fallacy: Put-Sicht und Call-Sicht', 'The convertible fallacy: put view and call view'),
        steps: [
          { t: 'narr', text: L('Das Licht im Sitzungszimmer flackert. Zwei durchsichtige Herren setzen sich neben den Banker, der davon nichts merkt.', 'The light in the meeting room flickers. Two translucent gentlemen sit down next to the banker, who notices nothing.') },
          { t: 'say', who: 'miller', text: L('Billig. Er hat «billig» gesagt. Franco, hast du das gehört?', 'Cheap. He said "cheap". Franco, did you hear that?') },
          { t: 'say', who: 'modi', text: L('Ich habe es gehört, Merton. Es spielt keine Rolle, wie sich eine Firma finanziert – ausser wir finden eine Marktunvollkommenheit. Eine Verpackung allein macht nichts billig.', 'I heard it, Merton. It doesn’t matter how a firm finances itself – unless we find a market imperfection. Packaging alone makes nothing cheap.') },
          {
            t: 'concept', title: L('Die Convertible Fallacy', 'The convertible fallacy'), slide: L('W13 · Folie 23', 'W13 · slide 23'), unlock: 'cbfall',
            body: L('• **M&M:** Wandelanleihen sind keine billige Finanzierung, auch wenn sie weniger verwässern als Aktien und einen tieferen Coupon haben als Anleihen.\n• **Weniger Verwässerung** spiegelt die **Option, nicht zu wandeln**: Die Wandelanleihe ist wie **Aktien plus ein Put**, die Aktien an die Firma zurückzuverkaufen. Dieser Put erklärt die 0.8 Mio. Aktien Unterschied zur Aktienemission.\n• **Tieferer Coupon** spiegelt die **Option zu wandeln**: Die Wandelanleihe ist ein **Straight Bond plus ein Call (Warrant)** auf neue Aktien. Dieser Warrant erklärt die 2.80 % + Spread Unterschied im Coupon.', '• **M&M:** convertibles are not a cheap source of financing, even though they dilute less than equity and pay a lower coupon than bonds.\n• **Lower dilution** reflects the **option not to convert**: the convertible is like **equity plus a put** to sell the shares back to the firm. That put explains the 0.8 m share difference to the equity issue.\n• **Lower coupon** reflects the **option to convert**: the convertible is a **straight bond plus a call (warrant)** on new shares. That warrant explains the 2.80% + spread difference in coupon.'),
          },
          {
            t: 'choice', q: L('Wann wandeln die Gläubiger – und was heisst das für Haju?', 'When do holders convert – and what does that mean for Haju?'),
            options: [
              { text: L('Wenn die Firma viel wert ist: Haju gibt Aktien genau dann billig ab, wenn sie teuer wären', 'When the firm is worth a lot: Haju hands over shares cheaply exactly when they would be expensive'), ok: true },
              { text: L('Wenn die Firma wenig wert ist: Haju wird die Schulden los, wenn es eng wird', 'When the firm is worth little: Haju gets rid of the debt when things get tight'), ok: false, fb: L('Genau dann wandelt niemand – Aktien einer schwachen Firma sind weniger wert als der Nennwert.', 'That is exactly when nobody converts – shares of a weak firm are worth less than the face value.') },
              { text: L('Immer bei Fälligkeit: Haju spart darum sicher die Rückzahlung', 'Always at maturity: so Haju surely saves the repayment'), ok: false, fb: L('Gewandelt wird nur, wenn $\\lambda V_T > F$. Sonst muss Haju zurückzahlen.', 'Conversion happens only if $\\lambda V_T > F$. Otherwise Haju must repay.') },
            ],
          },
          { t: 'say', who: 'miller', text: L('Die Gläubiger wandeln, wenn du es am wenigsten willst, und lassen es bleiben, wenn du es dir am meisten wünschen würdest. Das nennt man Option, nicht Geschenk.', 'Holders convert when you want it least and refrain when you would wish for it most. That is called an option, not a gift.') },
          { t: 'effect', text: L('Convertible Fallacy entlarvt.', 'Convertible fallacy exposed.'), effect: { trust: 3, xp: 6 } },
        ],
      },

      {
        id: 'k11s6', title: L('Die Wandelanleihe zerlegen', 'Taking the convertible apart'), kind: 'story', minutes: 16,
        blurb: L('Verwässerung, Wandlungsschwelle, Straight Bond und Warrant bewerten', 'Dilution, conversion threshold, valuing straight bond and warrant'),
        steps: [
          { t: 'say', who: 'dora', text: L('Statt zu glauben, rechnen wir. Rezept: die Wandelanleihe in ihre zwei Teile zerlegen, jeden separat bewerten, addieren.', 'Instead of believing, we calculate. Recipe: split the convertible into its two parts, value each separately, add them up.') },
          {
            t: 'concept', title: L('Verwässerung und Wandlungsentscheid', 'Dilution and the conversion decision'), slide: L('W13 · Folien 24–25', 'W13 · slides 24–25'), unlock: 'cbpay',
            body: L('Bestehende Aktien $n = 45.20758$ Mio., $m = 130\\,500$ Anleihen mit Nennwert 1000 (total $F = 130.5$ Mio.), Wandlungsverhältnis $R = 26.225$.\nBei Fälligkeit (Aktiven abzüglich anderer Schulden $V_T$): Wandeln bringt $\\lambda V_T$, nicht wandeln $\\min[F, V_T]$. Gewandelt wird, wenn $V_T > F/\\lambda$.', 'Existing shares $n = 45.20758$ m, $m = 130{,}500$ bonds with face value 1,000 (total $F = 130.5$ m), conversion ratio $R = 26.225$.\nAt maturity (assets less other debt $V_T$): converting gives $\\lambda V_T$, not converting $\\min[F, V_T]$. Holders convert if $V_T > F/\\lambda$.'),
            tex: '\\lambda = \\frac{m \\times R}{n + m \\times R}',
          },
          { t: 'num', q: L('Verwässerungsfaktor $\\lambda$ (in %)?', 'Dilution factor $\\lambda$ (in %)?'), a: HF.lam * 100, unit: '%', dec: 3, xp: 8, explain: '$\\frac{130\\,500 \\times 26.225}{45\\,207\\,580 + 130\\,500 \\times 26.225} = 7.038\\%$' },
          { t: 'num', q: L('Ab welchem Wert der Aktiven $V_T$ wird gewandelt (Mio.)?', 'Above which asset value $V_T$ do holders convert (m)?'), a: HF.F / HF.lam, xp: 6, explain: '$F/\\lambda = 130.5/0.07038 = 1854.34$' },
          {
            t: 'table', xp: 10, q: L('Auszahlung an die Wandelanleihe bei Fälligkeit (Mio.).', 'Payoff to the convertible at maturity (m).'),
            cols: ['$V_T$', '100', '1000', '3000'],
            rows: [{ label: L('Auszahlung', 'Payoff'), cells: [{ a: 100 }, { a: 130.5 }, { a: HF.lam * 3000 }] }],
            explain: L('100 < F: alles an die Gläubiger. 1000: zwischen $F$ und $F/\\lambda$ → $F = 130.5$. 3000 > 1854: wandeln → $0.07038 \\times 3000 = 211.13$.', '100 < F: everything goes to the holders. 1,000: between $F$ and $F/\\lambda$ → $F = 130.5$. 3,000 > 1,854: convert → $0.07038 \\times 3000 = 211.13$.'),
          },
          {
            t: 'concept', title: L('Zerlegung', 'Decomposition'), slide: L('W13 · Folien 26–28', 'W13 · slides 26–28'), unlock: 'cbval',
            body: L('Die geknickte Auszahlung ist **Straight Bond** (Steigung 1 bis $F$, dann flach) **plus Warrant** (null bis $F/\\lambda$, dann Steigung $\\lambda$).\n**Straight Bond:** Nennwert 130.5, Coupon 4.5 % (5.8725 pro Jahr), 5 Jahre, Rendite vergleichbarer Anleihen 7.7 % → DCF.', 'The kinked payoff is a **straight bond** (slope 1 up to $F$, then flat) **plus a warrant** (zero up to $F/\\lambda$, then slope $\\lambda$).\n**Straight bond:** face value 130.5, coupon 4.5% (5.8725 a year), 5 years, yield on similar straight bonds 7.7% → DCF.'),
            tex: 'W = \\lambda \\times C(V - PV(\\text{coupons}) - PV(\\text{div}),\\; t,\\; F/\\lambda,\\; r,\\; \\sigma)',
          },
          { t: 'num', q: L('Wert der Straight-Bond-Komponente (Mio.)?', 'Value of the straight bond component (m)?'), a: HF.SB, dec: 3, xp: 10, mistakes: [{ a: 130.5, fb: L('Der Coupon von 4.5 % liegt unter den geforderten 7.7 % – der Straight Bond ist weniger als pari wert.', 'The 4.5% coupon is below the required 7.7% – the straight bond is worth less than par.') }], explain: '$\\sum_{t=1}^{4} \\frac{5.8725}{1.077^t} + \\frac{136.3725}{1.077^5} = 113.694$' },
          { t: 'num', q: L('45.2 Mio. bestehende Aktien, Aktienkurs 31, Emissionserlös der Wandelanleihe 130.5 Mio. Wert der Aktiven (Mio.)?', '45.2 m existing shares, share price 31, proceeds of the convertible issue 130.5 m. Value of the assets (m)?'), a: HF.V, dec: 3, xp: 4, hints: [L('Wert der Aktiven = Börsenwert der Aktien + Erlös der Emission.', 'Value of the assets = market value of the shares + issue proceeds.')], explain: '$45.20758 \\times 31 + 130.5 = 1531.935$' },
          { t: 'num', q: L('$PV$ der Coupons zu 7.3 % (Mio.)?', '$PV$ of the coupons at 7.3% (m)?'), a: HF.pvc, dec: 3, xp: 6, explain: L('$5.8725 \\times AF_{7.3\\%,5} = 23.886$. Dividenden: keine. $V_{net} = 1531.935 - 23.886 = 1508.049$.', '$5.8725 \\times AF_{7.3\\%,5} = 23.886$. Dividends: none. $V_{net} = 1531.935 - 23.886 = 1508.049$.') },
          { t: 'num', q: L('Warrant-Komponente mit $t = 5$, $r = 7.3\\%$, $\\sigma = 20\\%$ (Mio.)?', 'Warrant component with $t = 5$, $r = 7.3\\%$, $\\sigma = 20\\%$ (m)?'), a: hfW(0.2), dec: 3, tol: { rel: 0.01 }, xp: 12, explain: L(`$W = 0.07038 \\times C(1508.049;\\, 5;\\, 1854.335;\\, 7.3\\%;\\, 20\\%) = 0.07038 \\times ${n(hfW(0.2) / HF.lam)} = 25.598$`, `$W = 0.07038 \\times C(1508.049;\\, 5;\\, 1854.335;\\, 7.3\\%;\\, 20\\%) = 0.07038 \\times ${n(hfW(0.2) / HF.lam)} = 25.598$`) },
          { t: 'num', q: L('Wert der Wandelanleihen total (Mio.)?', 'Total value of the convertibles (m)?'), a: HF.SB + hfW(0.2), dec: 3, tol: { rel: 0.005 }, xp: 6, explain: '$113.694 + 25.598 = 139.292$' },
          {
            t: 'choice', q: L('Verkauft wurden die Anleihen für 130.5 Mio. Was heisst das?', 'The bonds were sold for 130.5 m. What does that mean?'),
            options: [
              { text: L('Die Käufer haben ein gutes Geschäft gemacht: Wert von den Altaktionären zu den Gläubigern', 'The buyers got a good deal: value moved from existing shareholders to bondholders'), ok: true },
              { text: L('Die Firma hat billiges Geld bekommen, wie der Pitch versprochen hat', 'The firm got cheap money, as the pitch promised'), ok: false, fb: L('Umgekehrt: Sie hat Papiere im Wert von 139.3 für 130.5 verkauft.', 'The opposite: it sold paper worth 139.3 for 130.5.') },
              { text: L('Nichts: Abweichungen unter 10 % sind innerhalb der Bewertungsungenauigkeit', 'Nothing: deviations below 10% are within valuation error'), ok: false, fb: L('8.8 Mio. sind kein Rundungsfehler. Das Kündigungsrecht senkt den Wert zwar etwas – dazu gleich mehr.', '8.8 m is not a rounding error. The call feature does lower the value somewhat – more on that next.') },
            ],
          },
          { t: 'say', who: 'dieter', text: L('Wir hätten also fast 9 Millionen verschenkt. Ich unterschreibe heute nichts mehr.', 'So we would have given away almost 9 million. I’m not signing anything else today.') },
          { t: 'effect', text: L('Wandelanleihe zerlegt und bewertet.', 'Convertible decomposed and valued.'), effect: { value: 5, trust: 3, xp: 9 } },
        ],
      },

      {
        id: 'k11s7', title: L('Kündigen oder nicht?', 'To call or not to call?'), kind: 'story', minutes: 9,
        blurb: L('Kündigungsrecht, erzwungene Wandlung, optimale Kündigungspolitik', 'Call feature, forced conversion, optimal call policy'),
        params: (R) => ({ S: R.pick([36, 40, 45]) }),
        steps: [
          { t: 'say', who: 'kredit', text: L('Im Vertrag steht noch etwas Kleingedrucktes: Haju darf die Anleihen nach 3 Jahren zu 1011.25 und nach 4 Jahren zu 1000 zurückkaufen, jeweils plus Marchzins.', 'There is some small print in the contract: Haju may call the bonds after 3 years at 1,011.25 and after 4 years at 1,000, each plus accrued interest.') },
          {
            t: 'concept', title: L('Das Kündigungsrecht', 'The call feature'), slide: L('W13 · Folien 31–32', 'W13 · slides 31–32'), unlock: 'cbcall',
            body: L('Kündigt die Firma, **müssen** die Gläubiger wählen: Kündigungspreis nehmen oder in Aktien wandeln. Sie wählen die Aktien, wenn **Wandlungswert > Kündigungspreis** – die Firma **erzwingt die Wandlung**.\nDas Kündigungsrecht ist eine Option der Firma und **senkt** den Wert der Wandelanleihe (Bewertung braucht numerische Methoden).\nOptimal, um das Aktionärsvermögen zu maximieren: kündigen, sobald der Wert «lebendig» grösser ist als «tot» = max[Wandlungswert, Kündigungspreis]. Bei konstantem Zins ungefähr, **wenn Wandlungswert = Kündigungspreis**. In der Praxis wird **spät** gekündigt.', 'If the firm calls, holders **must** choose: take the call price or convert into shares. They choose the shares if **conversion value > call price** – the firm **forces conversion**.\nThe call feature is the firm’s option and **reduces** the value of the convertible (valuation needs numerical methods).\nOptimal for maximising shareholder wealth: call as soon as the value alive exceeds the value dead = max[conversion value, call price]. With a constant interest rate roughly **when conversion value = call price**. In practice convertibles are called **late**.'),
          },
          { t: 'num', q: (p) => L(`Nach 4 Jahren steht die Aktie bei ${p.S}. Wandlungswert einer Anleihe ($R = 26.225$)?`, `After 4 years the stock is at ${p.S}. Conversion value of one bond ($R = 26.225$)?`), a: (p) => (1000 / 38.131) * p.S, xp: 6, explain: (p) => `$26.225 \\times ${p.S} = ${n((1000 / 38.131) * p.S)}$` },
          {
            t: 'choice', q: (p) => L(`Haju kündigt zu 1000. Was tun die Gläubiger?`, `Haju calls at 1,000. What do the holders do?`),
            options: (p) => { const cv = (1000 / 38.131) * p.S; return [
              { text: L(`Wandeln, weil ${n(cv)} > 1000`, `Convert, because ${n(cv)} > 1,000`), ok: cv > 1000 },
              { text: L(`Die 1000 nehmen, weil ${n(cv)} < 1000`, `Take the 1,000, because ${n(cv)} < 1,000`), ok: cv <= 1000 },
              { text: L('Die Kündigung ignorieren und die Anleihe bis zur Fälligkeit behalten', 'Ignore the call and keep the bond until maturity'), ok: false, fb: L('Bei einer Kündigung gibt es nur zwei Wahlmöglichkeiten.', 'Once called, there are only two choices.') },
            ]; },
          },
          {
            t: 'choice', q: L('Warum wird in der Praxis oft erst spät gekündigt, obwohl die Theorie früher kündigen würde?', 'Why are convertibles often called late in practice, although theory would call earlier?'),
            options: [
              { text: L('Eine Kündigung wird als schlechtes Signal gelesen, und Kündigungsfristen bergen das Risiko, dass der Kurs unter den Kündigungspreis fällt', 'A call is read as a bad signal, and call notice periods carry the risk that the price falls below the call price'), ok: true },
              { text: L('Weil das Kündigungsrecht den Wert der Wandelanleihe erhöht, je länger man wartet', 'Because the call feature raises the convertible’s value the longer one waits'), ok: false, fb: L('Das Kündigungsrecht senkt den Wert der Wandelanleihe – es ist eine Option der Firma.', 'The call feature lowers the convertible’s value – it is the firm’s option.') },
              { text: L('Weil vor der Fälligkeit gar nicht gekündigt werden darf', 'Because calling is not allowed before maturity'), ok: false, fb: L('Der Vertrag erlaubt die Kündigung ab Jahr 3.', 'The contract allows calling from year 3.') },
            ],
            explain: L('Die Folie nennt nur die Beobachtung «typischerweise spät». Gründe wie Signal und Kündigungsfrist (Folie 32: exakt optimal nur ohne Kündigungsfrist) passen dazu.', 'The slide only states the observation "typically late". Reasons such as signalling and the notice period (slide 32: exactly optimal only without a notice period) fit with it.'),
          },
          { t: 'effect', text: L('Kündigungsrecht verstanden.', 'Call feature understood.'), effect: { trust: 2, xp: 6 } },
        ],
      },

      {
        id: 'k11s8', title: L('Warum überhaupt eine Wandelanleihe?', 'Why a convertible at all?'), kind: 'story', minutes: 16,
        blurb: L('Delayed Equity, Uneinigkeit über das Risiko, Asset Substitution', 'Delayed equity, disagreement about risk, asset substitution'),
        params: (R) => ({ s: R.pick([0.5, 0.65]) }),
        steps: [
          { t: 'say', who: 'dieter', text: L('Wenn sie nicht billig sind – warum gibt es Wandelanleihen dann überhaupt? Ist das nur Banker-Theater?', 'If they aren’t cheap – why do convertibles exist at all? Is it just banker theatre?') },
          {
            t: 'concept', title: L('Delayed Equity', 'Delayed equity'), slide: L('W13 · Folien 33–34', 'W13 · slides 33–34'), unlock: 'cbwhy',
            body: L('Umfragen nennen meist **Delayed Equity** (Pilcher 1955: 82 %), danach **Sweeten Debt** (9 %; Brigham 1966: 68 % / 27 %; Hoffmeister 1977: 40 % / 37 %).\nIdee: Die Firma will Eigenkapital, kann es aber nur zu schlechten Bedingungen emittieren (Lemons). Sie gibt eine Wandelanleihe aus und erzwingt später die Wandlung. Ankündigungseffekte: **Straight Debt 0, Wandelanleihe −2.07 %, Aktien −3.14 %**.\nAber: Es gibt keine Garantie, dass der Kurs genug steigt, damit gewandelt wird.', 'Surveys mostly cite **delayed equity** (Pilcher 1955: 82%), then **sweeten debt** (9%; Brigham 1966: 68% / 27%; Hoffmeister 1977: 40% / 37%).\nIdea: the firm wants equity but can only issue it on bad terms (lemons). It issues a convertible and later forces conversion. Announcement effects: **straight debt 0, convertible −2.07%, equity −3.14%**.\nBut: there is no guarantee the price rises enough for conversion to happen.'),
          },
          {
            t: 'concept', title: L('Sweeten Debt: Streit über die Volatilität', 'Sweeten debt: disagreement about volatility'), slide: L('W13 · Folien 35, 39–40', 'W13 · slides 35, 39–40'),
            body: L('ABC Corp (nur Eigenkapital, Wert 250) braucht 143 für ein neues Projekt. Investoren schätzen die Volatilität der Aktiven auf 60–65 %, das Management auf 50–55 %. Über eine Straight-Bond-Emission einigt man sich nicht.\nLösung: eine Wandelanleihe mit $F = 130.5$, ohne Coupon, $\\lambda = 30\\%$, 5 Jahre, «No dividend»-Klausel, $r = 6.5\\%$. Nach der Emission $V = 250 + 143 = 393$.\nHöheres Risiko **senkt** den Straight Bond und **erhöht** den Warrant: Der Wert wird **lokal unabhängig vom Risiko**.', 'ABC Corp (all equity, value 250) needs 143 for a new project. Investors estimate asset volatility at 60–65%, management at 50–55%. They cannot agree on a straight bond issue.\nSolution: a convertible with $F = 130.5$, no coupon, $\\lambda = 30\\%$, 5 years, "no dividend" covenant, $r = 6.5\\%$. After the issue $V = 250 + 143 = 393$.\nHigher risk **lowers** the straight bond and **raises** the warrant: the value becomes **locally independent of risk**.'),
            tex: 'SB = 393 - C(393;\\, 5;\\, 130.5;\\, 6.5\\%;\\, \\sigma), \\qquad W = 0.3 \\times C(393;\\, 5;\\, 435;\\, 6.5\\%;\\, \\sigma)',
          },
          {
            t: 'table', xp: 14, q: (p) => L(`Berechne die beiden Komponenten bei $\\sigma = ${pc(p.s)}$.`, `Compute both components at $\\sigma = ${pc(p.s)}$.`),
            cols: [L('Volatilität', 'Volatility'), 'Straight Bond', 'Warrant', L('Wandelanleihe', 'Convertible')],
            rows: (p) => { const o = cb(393, 130.5, 0.3, 5, 0.065, p.s); return [{ label: pc(p.s), cells: [{ a: o.SB, tol: { rel: 0.01 } }, { a: o.W, tol: { rel: 0.01 } }, { a: o.CB, tol: { rel: 0.01 } }] }]; },
            explain: L('Folie: 50 % → 85.8 + 57.2 = 143.0 · 57.5 % → 80.4 + 63.1 = 143.5 · 65 % → 74.4 + 68.6 = 143.0. Beide Seiten finden den Preis von 143 fair.', 'Slide: 50% → 85.8 + 57.2 = 143.0 · 57.5% → 80.4 + 63.1 = 143.5 · 65% → 74.4 + 68.6 = 143.0. Both sides find the price of 143 fair.'),
          },
          {
            t: 'concept', title: L('Asset Substitution', 'Asset substitution'), slide: L('W13 · Folien 41–43', 'W13 · slides 41–43'),
            body: L('Zwei sich ausschliessende Projekte, je Investition 70, Diskontsatz 8 %, $q = 0.4$. **Riskant:** 180 oder 60 (PV 100, NPV 30). **Sicher:** 110 sicher (PV 101.85, NPV 31.85). Optimal ist das sichere Projekt.\nDie Firma leiht 70 zu 8 % → $F = 75.6$. Danach lohnt sich für die Aktionäre das **riskante** Projekt: Eigenkapital ist ein Call auf die Aktiven. Sehen die Gläubiger das voraus, verlangen sie $F = 99$ (41.42 % Zins). Dann wählen die Aktionäre riskant (Equity 30) statt sicher (31.85): **Kosten 1.85**.', 'Two mutually exclusive projects, each investment 70, discount rate 8%, $q = 0.4$. **Risky:** 180 or 60 (PV 100, NPV 30). **Safe:** a certain 110 (PV 101.85, NPV 31.85). The safe project is optimal.\nThe firm borrows 70 at 8% → $F = 75.6$. Afterwards the **risky** project pays for shareholders: equity is a call on the assets. If creditors anticipate this, they demand $F = 99$ (41.42% interest). Then shareholders choose risky (equity 30) over safe (31.85): **cost 1.85**.'),
          },
          { t: 'num', q: L('Mit $F = 75.6$: Wert des Eigenkapitals beim **riskanten** Projekt?', 'With $F = 75.6$: value of equity under the **risky** project?'), a: (0.4 * (180 - 75.6)) / 1.08, xp: 8, explain: '$\\frac{0.4 \\times 104.4 + 0.6 \\times 0}{1.08} = 38.67$ > $\\frac{34.4}{1.08} = 31.85$' },
          {
            t: 'num', q: L('Lösung mit Wandelanleihe: $F = 43.53$, $\\lambda = 68.73\\%$. Wert der Wandelanleihe beim riskanten Projekt? (Oben wandeln, unten $F$.)', 'Solution with a convertible: $F = 43.53$, $\\lambda = 68.73\\%$. Value of the convertible under the risky project? (Convert up, take $F$ down.)'),
            a: (0.4 * 0.6873 * 180 + 0.6 * 43.53) / 1.08, xp: 10,
            explain: L('Oben: $0.6873 \\times 180 = 123.71$ > 43.53 → wandeln. Unten: $0.6873 \\times 60 = 41.24$ < 43.53 → $F$. Wert $= \\frac{0.4 \\times 123.71 + 0.6 \\times 43.53}{1.08} = 70.00$ – genau gleich wie beim sicheren Projekt (75.60/1.08).', 'Up: $0.6873 \\times 180 = 123.71$ > 43.53 → convert. Down: $0.6873 \\times 60 = 41.24$ < 43.53 → $F$. Value $= \\frac{0.4 \\times 123.71 + 0.6 \\times 43.53}{1.08} = 70.00$ – exactly the same as under the safe project (75.60/1.08).'),
          },
          {
            t: 'choice', q: L('Warum löst die Wandelanleihe das Asset-Substitution-Problem?', 'Why does the convertible solve the asset substitution problem?'),
            options: [
              { text: L('Ihr Wert hängt nicht vom gewählten Projekt ab, also gewinnen die Aktionäre nichts durch das riskante Projekt', 'Its value does not depend on the project chosen, so shareholders gain nothing from the risky project'), ok: true },
              { text: L('Sie verbietet der Firma vertraglich, riskante Projekte zu wählen', 'It contractually forbids the firm from choosing risky projects'), ok: false, fb: L('Das wäre ein Covenant. Die Wandelanleihe wirkt über die Anreize, nicht über ein Verbot.', 'That would be a covenant. The convertible works through incentives, not a ban.') },
              { text: L('Sie hat einen tieferen Zins, darum ist die Firma weniger verschuldet', 'It has a lower rate, so the firm is less levered'), ok: false, fb: L('Entscheidend ist die Unabhängigkeit vom Risiko: Was die Aktionäre beim Straight Bond gewinnen, verlieren sie über den Warrant.', 'What matters is the independence from risk: what shareholders gain on the straight bond they lose via the warrant.') },
            ],
          },
          { t: 'say', who: 'vera', text: L('Zusammengefasst: Wandelanleihen lohnen sich nicht, weil sie billig sind, sondern wenn sie ein echtes Problem lösen – Lemons, Streit über das Risiko oder Risk Shifting.', 'In short: convertibles pay not because they are cheap, but when they solve a real problem – lemons, disputes about risk or risk shifting.') },
          { t: 'effect', text: L('Gründe für Wandelanleihen verstanden.', 'Reasons for convertibles understood.'), effect: { trust: 3, xp: 8 } },
        ],
      },

      {
        id: 'k11s9', title: L('Boss: Hajus Wandelanleihe', 'Boss: Haju’s convertible'), kind: 'boss', minutes: 20,
        blurb: L('Eine Nullcoupon-Wandelanleihe strukturieren, bewerten und verteidigen', 'Structure, value and defend a zero-coupon convertible'),
        params: (R) => { const V0 = R.pick([300, 400]); return { V0, X: 100, F: 85, lam: V0 === 300 ? 0.2 : 0.17, s: R.pick([0.3, 0.4]), n: 10 }; },
        steps: [
          { t: 'narr', text: L('Ausserordentliche Generalversammlung. Der Saal ist voll. Oma Vreni sitzt in der ersten Reihe, Hedgy in der letzten, mit Sonnenbrille. Dr. Bilanz eröffnet.', 'Extraordinary general meeting. The hall is full. Grandma Vreni sits in the front row, Hedgy in the back, wearing sunglasses. Dr. Bilanz opens the meeting.') },
          { t: 'say', who: 'bilanz', text: (p) => { const F = p.F; return L(`Haju ist heute ${p.V0} Mio. wert (10 Mio. Aktien, keine Schulden). Wir nehmen ${p.X} Mio. mit einer Nullcoupon-Wandelanleihe auf: Nennwert ${F} Mio., Laufzeit 5 Jahre, Verwässerung bei Wandlung ${pc(p.lam)}, keine Dividenden bis zur Fälligkeit. Risikoloser Zins 5 %, Volatilität der Aktiven ${pc(p.s)}. Ist das fair?`, `Haju is worth ${p.V0} m today (10 m shares, no debt). We are raising ${p.X} m with a zero-coupon convertible: face value ${F} m, maturity 5 years, dilution on conversion ${pc(p.lam)}, no dividends until maturity. Risk-free rate 5%, asset volatility ${pc(p.s)}. Is this fair?`); } },
          { t: 'num', boss: true, q: L('Wert der Aktiven nach der Emission (Mio.)?', 'Value of the assets after the issue (m)?'), a: (p) => p.V0 + p.X, xp: 6, explain: (p) => `$${p.V0} + ${p.X} = ${p.V0 + p.X}$` },
          { t: 'num', boss: true, q: L('Ab welchem $V_T$ wird bei Fälligkeit gewandelt (Mio.)?', 'Above which $V_T$ do holders convert at maturity (m)?'), a: (p) => p.F / p.lam, xp: 8, explain: (p) => `$F/\\lambda = ${p.F}/${p.lam} = ${n(p.F / p.lam)}$` },
          {
            t: 'table', boss: true, xp: 24, q: L('Bewerte die Komponenten (Mio.).', 'Value the components (m).'),
            cols: ['Straight Bond', 'Warrant', L('Wandelanleihe', 'Convertible')],
            rows: (p) => { const o = cb(p.V0 + p.X, p.F, p.lam, 5, 0.05, p.s); return [{ label: L('Wert', 'Value'), cells: [{ a: o.SB, tol: { rel: 0.01 } }, { a: o.W, tol: { rel: 0.015 } }, { a: o.CB, tol: { rel: 0.01 } }] }]; },
            hints: [L('$SB = V - C(V, F)$, Warrant $= \\lambda\\,C(V, F/\\lambda)$, beide mit $t = 5$, $r = 5\\%$.', '$SB = V - C(V, F)$, warrant $= \\lambda\\,C(V, F/\\lambda)$, both with $t = 5$, $r = 5\\%$.')],
            explain: (p) => { const F = p.F, V = p.V0 + p.X, o = cb(V, F, p.lam, 5, 0.05, p.s); return `$SB = ${V} - C(${V}; 5; ${F}) = ${n(o.SB)}$ · $W = ${p.lam} \\times C(${V}; 5; ${n(F / p.lam)}) = ${n(o.W)}$ · $CB = ${n(o.CB)}$`; },
          },
          {
            t: 'num', boss: true, q: L('Um wie viel ist die Anleihe mehr (+) oder weniger (−) wert, als die Käufer bezahlen (Mio.)?', 'By how much is the bond worth more (+) or less (−) than buyers pay (m)?'),
            a: (p) => cb(p.V0 + p.X, p.F, p.lam, 5, 0.05, p.s).CB - p.X, tol: { rel: 0.03, abs: 0.5 }, xp: 10,
            explain: (p) => { const d = cb(p.V0 + p.X, p.F, p.lam, 5, 0.05, p.s).CB - p.X; return L(`$${n(d + p.X)} - ${p.X} = ${n(d)}$. ${d > 0 ? 'Wert fliesst von den Altaktionären zu den Käufern.' : 'Die Altaktionäre gewinnen auf Kosten der Käufer.'}`, `$${n(d + p.X)} - ${p.X} = ${n(d)}$. ${d > 0 ? 'Value flows from existing shareholders to the buyers.' : 'Existing shareholders gain at the buyers’ expense.'}`); },
          },
          { t: 'num', boss: true, q: L('Aktienkurs nach der Emission, $(V - CB)/n$?', 'Share price after the issue, $(V - CB)/n$?'), a: (p) => (p.V0 + p.X - cb(p.V0 + p.X, p.F, p.lam, 5, 0.05, p.s).CB) / 10, tol: { rel: 0.005 }, xp: 8, explain: (p) => { const o = cb(p.V0 + p.X, p.F, p.lam, 5, 0.05, p.s); return `$(${p.V0 + p.X} - ${n(o.CB)})/10 = ${n((p.V0 + p.X - o.CB) / 10)}$`; } },
          {
            t: 'choice', boss: true, q: L('Hedgy ruft von hinten: «Ihr Volatilitätsschätzer ist viel zu tief!» Warum lässt dich das relativ kalt?', 'Hedgy shouts from the back: "Your volatility estimate is far too low!" Why does that leave you relatively unmoved?'),
            options: [
              { text: L('Mehr Volatilität senkt den Straight Bond und erhöht den Warrant – der Gesamtwert ändert sich kaum', 'Higher volatility lowers the straight bond and raises the warrant – the total barely changes'), ok: true },
              { text: L('Die Volatilität spielt für Wandelanleihen keine Rolle, weil sie Anleihen sind', 'Volatility plays no role for convertibles because they are bonds'), ok: false, fb: L('Beide Komponenten hängen stark von $\\sigma$ ab – nur gegenläufig.', 'Both components depend strongly on $\\sigma$ – just in opposite directions.') },
              { text: L('Mehr Volatilität erhöht beide Komponenten, also profitiert auch Haju', 'Higher volatility raises both components, so Haju benefits too'), ok: false, fb: L('Der Straight Bond verliert mit mehr Risiko an Wert.', 'The straight bond loses value with more risk.') },
            ],
          },
          {
            t: 'choice', boss: true, q: L('Oma Vreni: «Und wann kündigt ihr die Anleihe, falls ihr ein Kündigungsrecht einbaut?»', 'Grandma Vreni: "And when would you call the bond if you add a call feature?"'),
            options: [
              { text: L('Sobald ihr Wert lebendig über max[Wandlungswert, Kündigungspreis] liegt – bei konstantem Zins etwa, wenn Wandlungswert = Kündigungspreis', 'As soon as its value alive exceeds max[conversion value, call price] – with constant rates roughly when conversion value = call price'), ok: true },
              { text: L('Erst wenn der Wandlungswert doppelt so hoch ist wie der Kündigungspreis, um sicher zu sein', 'Only once the conversion value is twice the call price, to be safe'), ok: false, fb: L('So spät zu kündigen überlässt den Gläubigern unnötig viel Wert.', 'Calling that late leaves unnecessary value with the holders.') },
              { text: L('Nie: Eine Kündigung senkt immer den Aktienkurs und schadet den Aktionären', 'Never: a call always lowers the share price and harms shareholders'), ok: false, fb: L('Das Kündigungsrecht ist eine Option der Aktionäre. Richtig eingesetzt minimiert es den Wert der Wandelanleihe.', 'The call feature is the shareholders’ option. Used correctly it minimises the convertible’s value.') },
            ],
          },
          {
            t: 'reflect', boss: true, xp: 16,
            q: L('Dr. Bilanz: «Erklären Sie der Versammlung in wenigen Sätzen, warum diese Wandelanleihe kein billiges Geld ist – und warum wir sie trotzdem ausgeben könnten.»', 'Dr. Bilanz: "Explain to the meeting in a few sentences why this convertible is not cheap money – and why we might still issue it."'),
            model: L('**Nicht billig:** Die Wandelanleihe ist Straight Bond plus Warrant. Der tiefe (hier: null) Coupon ist der Preis für den Warrant, die geringe Verwässerung der Preis für die Option der Gläubiger, nicht zu wandeln (Aktien plus Put). Gewandelt wird genau dann, wenn Haju viel wert ist. Nach M&M zählt nur, ob der faire Wert dem Erlös entspricht – sonst fliesst Wert zwischen Alt-Aktionären und Gläubigern. **Trotzdem sinnvoll:** wenn sie eine Unvollkommenheit löst. (1) **Delayed Equity:** schwächere negative Kursreaktion als eine Aktienemission (−2.07 % statt −3.14 %), später Wandlung erzwingen. (2) **Sweeten Debt:** Der Wert ist lokal unabhängig vom Risiko – das entschärft Streit über die Volatilität und das Asset-Substitution-Problem, weil die Aktionäre durch riskantere Projekte nichts mehr gewinnen.', '**Not cheap:** the convertible is a straight bond plus a warrant. The low (here: zero) coupon is the price of the warrant, the low dilution the price of the holders’ option not to convert (equity plus put). Conversion happens exactly when Haju is worth a lot. Under M&M all that matters is whether fair value equals the proceeds – otherwise value moves between existing shareholders and holders. **Still sensible:** if it solves an imperfection. (1) **Delayed equity:** a weaker negative price reaction than an equity issue (−2.07% instead of −3.14%), force conversion later. (2) **Sweeten debt:** the value is locally independent of risk – this defuses disputes about volatility and the asset substitution problem, because shareholders no longer gain from riskier projects.'),
          },
          { t: 'say', who: 'vreni', text: L('Ich habe nicht alles verstanden, Schätzli. Aber zum ersten Mal hat mir jemand erklärt, warum etwas nicht gratis ist, statt mir zu sagen, dass es gratis ist. Ich stimme zu.', 'I didn’t understand everything, dear. But for the first time someone explained to me why something isn’t free, instead of telling me it is. I vote yes.') },
          { t: 'say', who: 'bilanz', text: L('Angenommen. Mit grossem Mehr, bei einer Gegenstimme aus der letzten Reihe.', 'Approved. By a large majority, with one vote against from the back row.') },
          { t: 'effect', text: L('Boss besiegt. Die Wandelanleihe ist platziert.', 'Boss defeated. The convertible is placed.'), effect: { value: 15, trust: 8, xp: 25 } },
        ],
      },

      {
        id: 'k11s10', title: L('Finale: Jahresabschluss', 'Finale: year-end'), kind: 'story', minutes: 8,
        blurb: L('Ein letzter Rundgang durch alle Kapitel – und Abschied', 'One last tour through all chapters – and farewell'),
        steps: [
          { t: 'narr', text: L('Dezember. Auf dem Dach des Haju-Gebäudes in Oerlikon steht ein Fondue-Caquelon. Unten fährt das Tram vorbei. Alle sind gekommen.', 'December. On the roof of the Haju building in Oerlikon there is a fondue pot. Below, the tram rolls past. Everyone has come.') },
          { t: 'say', who: 'dieter', text: L('{name}, als du angefangen hast, wollte ich alles mit Schulden finanzieren, jedes Projekt mit positivem Bauchgefühl machen und Gewinn mit Cash verwechseln. Inzwischen verwechsle ich nur noch Gruyère mit Vacherin.', '{name}, when you started I wanted to finance everything with debt, do every project with a positive gut feeling and confuse profit with cash. Now I only confuse Gruyère with Vacherin.') },
          {
            t: 'choice', q: L('Kurze Schlussrunde, Frage 1: Wann schafft eine Änderung der Kapitalstruktur in perfekten Märkten Wert?', 'Quick final round, question 1: when does a change in capital structure create value in perfect markets?'),
            options: [
              { text: L('Nie – erst Unvollkommenheiten wie Steuern, Konkurskosten oder Informationsasymmetrie machen sie relevant', 'Never – only imperfections such as taxes, bankruptcy costs or asymmetric information make it relevant'), ok: true },
              { text: L('Immer dann, wenn sie die Eigenkapitalkosten senkt, weil mehr billiges Fremdkapital dazukommt', 'Whenever it lowers the cost of equity because more cheap debt is added'), ok: false, fb: L('M&M II: Mehr Schulden erhöhen die Eigenkapitalkosten genau so, dass die WACC gleich bleibt.', 'M&M II: more debt raises the cost of equity exactly so that the WACC stays the same.') },
              { text: L('Wenn sie den Gewinn pro Aktie (EPS) erhöht', 'When it raises earnings per share (EPS)'), ok: false, fb: L('Ein höherer EPS kommt mit mehr Risiko – der Kurs bleibt gleich.', 'Higher EPS comes with more risk – the price stays the same.') },
            ],
          },
          {
            t: 'choice', q: L('Frage 2: Was haben M&M, die Optionsbewertung und das Hedging gemeinsam?', 'Question 2: what do M&M, option pricing and hedging have in common?'),
            options: [
              { text: L('Arbitrage und Replikation: Zwei Wege zur selben Auszahlung haben denselben Preis', 'Arbitrage and replication: two routes to the same payoff have the same price'), ok: true },
              { text: L('Alle drei zeigen, dass mehr Risiko immer mehr Wert schafft', 'All three show that more risk always creates more value'), ok: false, fb: L('Nur Optionen profitieren von Volatilität – und auch dort folgt das aus Replikation.', 'Only options benefit from volatility – and even there it follows from replication.') },
              { text: L('Alle drei brauchen die echten Wahrscheinlichkeiten der Investoren', 'All three need investors’ true probabilities'), ok: false, fb: L('Gerade nicht: Replikation macht Präferenzen und Wahrscheinlichkeiten überflüssig.', 'Quite the opposite: replication makes preferences and probabilities unnecessary.') },
            ],
          },
          { t: 'say', who: 'vreni', text: L('Ich habe übrigens meine Haju-Aktien behalten. Alle. Trotz Verwässerung.', 'By the way, I kept my Haju shares. All of them. Despite dilution.') },
          { t: 'say', who: 'praezis', text: L('Das Smart-Widget der zweiten Generation piept nicht mehr. Ausser man baut es falsch ein. Präzise so, wie es sein soll.', 'The second-generation smart widget no longer beeps. Unless you install it wrongly. Precisely as it should be.') },
          { t: 'say', who: 'kurt', text: L('Ich habe nur noch ein Risiko auf meiner Liste: dass der Käse ausgeht. Dagegen gibt es leider kein Derivat.', 'I have only one risk left on my list: that we run out of cheese. Sadly there is no derivative for that.') },
          { t: 'say', who: 'miller', text: L('Für uns wird es Zeit, Franco.', 'It’s time for us, Franco.') },
          { t: 'say', who: 'modi', text: L('{name}, denk daran: Wert entsteht links in der Bilanz. Rechts verteilt man ihn nur – ausser die Welt ist unvollkommen. Und das ist sie, zum Glück für alle CFOs.', '{name}, remember: value is created on the left of the balance sheet. On the right you only split it up – unless the world is imperfect. Which it is, luckily for all CFOs.') },
          { t: 'narr', text: L('Die beiden Geister lösen sich im Fonduedampf auf. Dr. Bilanz hebt das Glas.', 'The two ghosts dissolve into the fondue steam. Dr. Bilanz raises her glass.') },
          { t: 'say', who: 'bilanz', text: L('Auf unsere CFO. Haju hat überlebt, ist gewachsen und hat dabei nie an billiges Geld geglaubt. Das ist mehr, als die meisten Verwaltungsräte von sich sagen können.', 'To our CFO. Haju has survived, grown, and never believed in cheap money along the way. That is more than most boards can say of themselves.') },
          { t: 'effect', text: L('🏆 Alle elf Kapitel abgeschlossen. Danke fürs Spielen!', '🏆 All eleven chapters completed. Thanks for playing!'), effect: { value: 10, trust: 5, xp: 20 } },
        ],
      },
    ],

    side: [
      {
        id: 'k11n1', title: L('Eigenkapital als Call', 'Equity as a call'), kind: 'side', minutes: 9,
        blurb: L('Schulden mit Optionen bewerten und warum Volatilität den Gläubigern schadet', 'Valuing debt with options and why volatility hurts creditors'),
        steps: [
          { t: 'say', who: 'kredit', text: L('Mich interessiert vor allem eine Frage: Was sind meine Kredite eigentlich wert, wenn die Firma riskanter wird?', 'I’m mainly interested in one question: what are my loans actually worth when the firm becomes riskier?') },
          {
            t: 'concept', title: L('Eigenkapital als Call auf die Aktiven', 'Equity as a call on the firm’s assets'), slide: L('W13 · Folien 36–38', 'W13 · slides 36–38'), unlock: 'eqcall',
            body: L('Verschuldete Firma $V = D + E$ mit Nullcoupon-Schulden, Nennwert $F$, fällig in $T$. Bei Fälligkeit erhalten die Aktionäre $\\max[0, V_T - F]$: ein **Call** auf die Aktiven. Die Schulden sind **Aktiven minus Short Call**.\nMit Coupons und Dividenden: $SB = V_{net} + PV(\\text{coupons}) - C(V_{net}, t, F, r, \\sigma)$ mit $V_{net} = V - PV(\\text{coupons}) - PV(\\text{div})$.\nFolgen: Uneinigkeit über die Volatilität heisst Uneinigkeit über den Wert der Schulden. Und Aktionäre können den Wert des Eigenkapitals auf Kosten der Gläubiger erhöhen, indem sie riskantere Aktiven wählen (**Asset Substitution**).', 'Levered firm $V = D + E$ with zero-coupon debt, face value $F$, maturing at $T$. At maturity shareholders receive $\\max[0, V_T - F]$: a **call** on the assets. The debt is **assets minus a short call**.\nWith coupons and dividends: $SB = V_{net} + PV(\\text{coupons}) - C(V_{net}, t, F, r, \\sigma)$ with $V_{net} = V - PV(\\text{coupons}) - PV(\\text{div})$.\nConsequences: disagreement about volatility means disagreement about the value of debt. And shareholders can raise the value of equity at the creditors’ expense by choosing riskier assets (**asset substitution**).'),
            tex: 'D = V - C(V, t, F, r, \\sigma)',
          },
          { t: 'num', q: L('Aktiven 100, Nullcoupon-Schulden mit Nennwert 80, 1 Jahr, $r = 5\\%$, $\\sigma = 30\\%$. Wert des Eigenkapitals?', 'Assets 100, zero-coupon debt with face value 80, 1 year, $r = 5\\%$, $\\sigma = 30\\%$. Value of equity?'), a: bs(100, 80, 1, 0.05, 0.3).C, tol: { rel: 0.01 }, xp: 8, explain: `$C(100; 1; 80; 5\\%; 30\\%) = ${n(bs(100, 80, 1, 0.05, 0.3).C)}$` },
          { t: 'num', q: L('Und der Wert der Schulden?', 'And the value of the debt?'), a: 100 - bs(100, 80, 1, 0.05, 0.3).C, tol: { rel: 0.005 }, xp: 6, explain: `$100 - ${n(bs(100, 80, 1, 0.05, 0.3).C)} = ${n(100 - bs(100, 80, 1, 0.05, 0.3).C)}$` },
          { t: 'num', q: L('Die Firma tauscht ihre Aktiven gegen gleich viel wert, aber mit $\\sigma = 60\\%$. Neuer Wert der Schulden?', 'The firm swaps its assets for assets of equal value but with $\\sigma = 60\\%$. New value of the debt?'), a: 100 - bs(100, 80, 1, 0.05, 0.6).C, tol: { rel: 0.005 }, xp: 8, explain: L(`$100 - ${n(bs(100, 80, 1, 0.05, 0.6).C)} = ${n(100 - bs(100, 80, 1, 0.05, 0.6).C)}$ – die Gläubiger verlieren ${n(bs(100, 80, 1, 0.05, 0.6).C - bs(100, 80, 1, 0.05, 0.3).C)}, die Aktionäre gewinnen genau so viel.`, `$100 - ${n(bs(100, 80, 1, 0.05, 0.6).C)} = ${n(100 - bs(100, 80, 1, 0.05, 0.6).C)}$ – creditors lose ${n(bs(100, 80, 1, 0.05, 0.6).C - bs(100, 80, 1, 0.05, 0.3).C)}, shareholders gain exactly that.`) },
          { t: 'say', who: 'kredit', text: L('Darum will ich Covenants. Oder eine Wandelanleihe. Dann gehört mir ein Stück vom Aufwärtspotenzial, wenn ihr schon zockt.', 'That’s why I want covenants. Or a convertible. Then I own a piece of the upside if you gamble anyway.') },
          { t: 'effect', text: L('Eigenkapital als Option verstanden.', 'Equity as an option understood.'), effect: { xp: 6 } },
        ],
      },
    ],

    exam: [
      {
        id: 'k11e1', title: L('PS8 · Aufgabe 1: Steinbock Stores', 'PS8 · Question 1: Steinbock Stores'), kind: 'exam', minutes: 10,
        blurb: L('Neue Warrants bewerten, Aktienkurs danach', 'Valuing new warrants, share price afterwards'),
        steps: [
          { t: 'narr', text: 'Steinbock Stores has one million shares outstanding, worth 40 million in total. It plans to sell one million warrants for 5 apiece. Until they expire in five years, each one lets its holder buy one new share for 30. No dividends will be paid during that time. Steinbock’s equity returns have a volatility of 20 percent a year, and the interest rate is 8 percent.\n(a) How much is one warrant worth?\n(b) How much is one share worth once the warrants are sold? (Tip: total equity minus the warrants is what belongs to the shares.)' },
          { t: 'num', q: L('Wert des Eigenkapitals nach der Emission (Erlös 5 Mio.), in Mio.?', 'Value of equity after the issue (proceeds 5 m), in m?'), a: 45, xp: 4, explain: '$40 + 1 \\times 5 = 45$' },
          { t: 'num', q: L('Verwässerungsfaktor $\\lambda$?', 'Dilution factor $\\lambda$?'), a: 0.5, dec: 3, xp: 4, explain: '$1/(1 + 1) = 0.5$' },
          {
            t: 'num', q: L('(a) Wert pro Warrant, $W = \\lambda\\,C(V = 45, t = 5, nK = 30, 8\\%, 20\\%)/m$ (Folienformel)?', '(a) Value per warrant, $W = \\lambda\\,C(V = 45, t = 5, nK = 30, 8\\%, 20\\%)/m$ (slide formula)?'), a: 0.5 * bs(45, 30, 5, 0.08, 0.2).C, tol: { rel: 0.01 }, xp: 12,
            mistakes: [{ a: bs(45, 30, 5, 0.08, 0.2).C, fb: L('Ohne $\\lambda$: Das wäre ein Call auf den Wert pro Aktie ohne Verwässerung.', 'Without $\\lambda$: that would be a call on value per share without dilution.') }],
            explain: L(`$PV(30) = 30/1.08^5 = 20.42$; $C(45, 30) = ${n(bs(45, 30, 5, 0.08, 0.2).C)}$; $W = 0.5 \\times ${n(bs(45, 30, 5, 0.08, 0.2).C)} = ${n(0.5 * bs(45, 30, 5, 0.08, 0.2).C)}$ pro Warrant – weit mehr als die 5, zu denen sie ausgegeben werden. Der Call ist hier fast so viel wert wie die Untergrenze $45 - 20.42$, weil die Laufzeit lang ist.`, `$PV(30) = 30/1.08^5 = 20.42$; $C(45, 30) = ${n(bs(45, 30, 5, 0.08, 0.2).C)}$; $W = 0.5 \\times ${n(bs(45, 30, 5, 0.08, 0.2).C)} = ${n(0.5 * bs(45, 30, 5, 0.08, 0.2).C)}$ per warrant – far more than the 5 at which they are issued. The call is almost at its lower bound $45 - 20.42$ here because maturity is long.`),
          },
          { t: 'num', q: L('(b) Wert pro Aktie nach der Emission?', '(b) Value per share after the issue?'), a: 45 - 0.5 * bs(45, 30, 5, 0.08, 0.2).C, tol: { rel: 0.005 }, xp: 8, explain: `$(45 - ${n(0.5 * bs(45, 30, 5, 0.08, 0.2).C)})/1 = ${n(45 - 0.5 * bs(45, 30, 5, 0.08, 0.2).C)}$` },
          { t: 'reflect', xp: 6, q: L('PS8 · Aufgabe 2: Manchmal verlängern Firmen die Laufzeit von Warrants, die sonst unausgeübt verfallen würden. Was kostet das?', 'PS8 · Question 2: Some companies prolong warrants that are about to lapse worthless. Who pays for this, and how much?'), model: L('Eine längere Laufzeit erhöht den Wert der Warrants (mehr Zeitwert, tieferes $PV(nK)$). Da $V = CS + W$ gleich bleibt, ist dieser Wertzuwachs ein **Vermögenstransfer von den Aktionären zu den Warrant-Inhabern**: Die Kosten sind der Anstieg des Warrant-Werts.', 'A longer life raises the value of the warrants (more time value, lower $PV(nK)$). Since $V = CS + W$ is unchanged, this gain is a **wealth transfer from shareholders to warrant holders**: the cost is the increase in warrant value.') },
        ],
      },
      {
        id: 'k11e2', title: L('PS8 · Aufgaben 6–7: Warrants im Baum', 'PS8 · Questions 6–7: warrants in the tree'), kind: 'exam', minutes: 16,
        blurb: L('Black-Scholes, Binomialbaum über zwei Perioden, Rückgaberecht', 'Black-Scholes, two-period binomial tree, put-back right'),
        steps: [
          { t: 'narr', text: 'A company worth 1000 has issued 150 shares and 50 European warrants that expire in 2 years. One warrant buys one share for 4. The company’s value has a yearly volatility of 60%, risk-free money earns 10% a year, and no dividends are paid.\n(a) Find the value of the warrants and of the shares.' },
          { t: 'num', q: L('(a) Wert pro Warrant (Black-Scholes, $\\lambda = 50/200$, $nK = 600$)?', '(a) Value per warrant (Black-Scholes, $\\lambda = 50/200$, $nK = 600$)?'), a: (0.25 * bs(1000, 600, 2, 0.1, 0.6).C) / 50, tol: { rel: 0.01 }, xp: 10, explain: `$W = 0.25 \\times C(1000; 2; 600; 10\\%; 60\\%) = 0.25 \\times ${n(bs(1000, 600, 2, 0.1, 0.6).C)} = ${n(0.25 * bs(1000, 600, 2, 0.1, 0.6).C)}$ → ${n((0.25 * bs(1000, 600, 2, 0.1, 0.6).C) / 50)}` },
          { t: 'num', q: L('(a) Wert pro Aktie?', '(a) Value per share?'), a: (1000 - 0.25 * bs(1000, 600, 2, 0.1, 0.6).C) / 150, tol: { rel: 0.005 }, xp: 6, explain: `$(1000 - ${n(0.25 * bs(1000, 600, 2, 0.1, 0.6).C)})/150 = ${n((1000 - 0.25 * bs(1000, 600, 2, 0.1, 0.6).C) / 150)}$` },
          { t: 'narr', text: '(b) Keep the data from (a), but now model the company’s value as a tree with two periods: in each one it rises by 60% or falls by 50%. Find the value of the warrants and of the shares again.' },
          {
            t: 'table', xp: 12, q: L('(b) Firmenwerte und Auszahlung an **alle** Warrants in Periode 2, $\\lambda \\max[V_2 - 600, 0]$.', '(b) Firm values and payoff to **all** warrants in period 2, $\\lambda \\max[V_2 - 600, 0]$.'),
            cols: ['', 'uu', 'ud', 'dd'],
            rows: [
              { label: '$V_2$', cells: ['2560', '800', '250'] },
              { label: L('Warrants', 'Warrants'), cells: [{ a: 490 }, { a: 50 }, { a: 0 }] },
            ],
            explain: '$0.25 \\times (2560 - 600) = 490$, $0.25 \\times (800 - 600) = 50$, 0',
          },
          { t: 'num', q: L('(b) Wert pro Warrant heute ($q = 0.6/1.1$)?', '(b) Value per warrant today ($q = 0.6/1.1$)?'), a: (() => { const q = 0.6 / 1.1, Wu = (q * 490 + (1 - q) * 50) / 1.1, Wd = (q * 50) / 1.1; return (q * Wu + (1 - q) * Wd) / 1.1 / 50; })(), tol: { rel: 0.01 }, xp: 12, explain: L('$q = (1.1 - 0.5)/(1.6 - 0.5) = 0.5455$. Periode 1: $W_u = 263.64$, $W_d = 24.79$ (total). Heute: $W = 140.97$ → 2.82 pro Warrant. Aktie: $(1000 - 140.97)/150 = 5.73$.', '$q = (1.1 - 0.5)/(1.6 - 0.5) = 0.5455$. Period 1: $W_u = 263.64$, $W_d = 24.79$ (total). Today: $W = 140.97$ → 2.82 per warrant. Stock: $(1000 - 140.97)/150 = 5.73$.') },
          { t: 'narr', text: 'Question 7: Keep the tree from (b). In addition, holders may now return each warrant to the company in period 1 and receive 4 for it. How does this change the value of the warrants and of the shares?' },
          {
            t: 'table', xp: 10, q: L('Periode 1: Wert pro Warrant, wenn man ihn behält, und mit Rückgaberecht.', 'Period 1: value per warrant if kept, and with the put-back right.'),
            cols: ['', L('behalten', 'keep'), L('mit Rückgabe', 'with put-back')],
            rows: [
              { label: 'u', cells: [{ a: 263.6364 / 50 }, { a: 263.6364 / 50 }] },
              { label: 'd', cells: [{ a: 24.7934 / 50 }, { a: 4 }] },
            ],
            explain: L('Oben: 5.27 > 4 → behalten. Unten: 0.50 < 4 → an die Firma zurückverkaufen.', 'Up: 5.27 > 4 → keep. Down: 0.50 < 4 → sell back to the firm.'),
          },
          { t: 'num', q: L('Wert pro Warrant heute mit Rückgaberecht?', 'Value per warrant today with the put-back right?'), a: ((0.6 / 1.1) * 263.6364 + (1 - 0.6 / 1.1) * 200) / 1.1 / 50, tol: { rel: 0.01 }, xp: 10, explain: L('$\\frac{0.5455 \\times 263.64 + 0.4545 \\times 200}{1.1} = 213.37$ total → 4.27 pro Warrant. Aktie: $(1000 - 213.37)/150 = 5.24$. Das Rückgaberecht ist ein Put, den die Aktionäre den Warrant-Inhabern schenken.', '$\\frac{0.5455 \\times 263.64 + 0.4545 \\times 200}{1.1} = 213.37$ total → 4.27 per warrant. Stock: $(1000 - 213.37)/150 = 5.24$. The put-back right is a put that shareholders give to the warrant holders.') },
        ],
      },
      {
        id: 'k11e3', title: L('PS8 · Aufgabe 8: Gletscherflug', 'PS8 · Question 8: Gletscherflug'), kind: 'exam', minutes: 12,
        blurb: L('Nullcoupon-Wandelanleihe: Straight Bond, Warrant, Aktienkurs', 'Zero-coupon convertible: straight bond, warrant, share price'),
        steps: [
          { t: 'narr', text: 'Gletscherflug AG owns assets worth 2 billion, with a volatility of 30%. It is financed with 100 million shares and 100 million European convertible bonds without coupons. Each bond matures in 8 years, repays 10 and can be exchanged for 3 shares. Risk-free money earns 8% a year, and no dividends are paid. Find the total value of the convertibles and the share price.' },
          { t: 'num', q: L('Verwässerungsfaktor $\\lambda$?', 'Dilution factor $\\lambda$?'), a: 0.75, dec: 3, xp: 4, explain: '$\\frac{100 \\times 3}{100 + 100 \\times 3} = 0.75$' },
          {
            t: 'table', xp: 20, q: L('Fülle die Tabelle aus (Mio., Kurs in CHF).', 'Fill in the table (m, price per share).'),
            cols: ['Straight Bond', 'Warrant', L('Wandelanleihen total', 'Total convertibles'), L('Aktienkurs', 'Stock price')],
            rows: (() => { const o = cb(2000, 1000, 0.75, 8, 0.08, 0.3); return [{ label: 'Gletscherflug', cells: [{ a: o.SB, tol: { rel: 0.01 } }, { a: o.W, tol: { rel: 0.01 } }, { a: o.CB, tol: { rel: 0.01 } }, { a: (2000 - o.CB) / 100, tol: { rel: 0.01 } }] }]; })(),
            hints: [L('$F = 100 \\times 10 = 1000$ Mio. $SB = V - C(V, F)$; Warrant $= \\lambda\\,C(V, F/\\lambda = 1333.33)$.', '$F = 100 \\times 10 = 1000$ m. $SB = V - C(V, F)$; warrant $= \\lambda\\,C(V, F/\\lambda = 1333.33)$.')],
            explain: (() => { const o = cb(2000, 1000, 0.75, 8, 0.08, 0.3); return L(`$SB = 2000 - C(2000; 8; 1000) = ${n(o.SB)}$ · $W = 0.75 \\times C(2000; 8; 1333.33) = ${n(o.W)}$ · $CB = ${n(o.CB)}$ · Kurs $= (2000 - ${n(o.CB)})/100 = ${n((2000 - o.CB) / 100)}$`, `$SB = 2000 - C(2000; 8; 1000) = ${n(o.SB)}$ · $W = 0.75 \\times C(2000; 8; 1333.33) = ${n(o.W)}$ · $CB = ${n(o.CB)}$ · price $= (2000 - ${n(o.CB)})/100 = ${n((2000 - o.CB) / 100)}$`); })(),
          },
          { t: 'reflect', xp: 6, q: L('PS8 · Aufgabe 5: Steigt das Risiko der Aktiven, steigt oder fällt dann der Wert der Wandelanleihe – oder kann man es nicht sagen?', 'PS8 · Question 5: The company’s assets become riskier. Does its convertible gain value, lose value, or is there no general answer?'), model: L('**Man kann es nicht allgemein sagen.** Die Straight-Bond-Komponente verliert an Wert (mehr Ausfallrisiko, Schulden = Aktiven minus Call), die Warrant-Komponente gewinnt (Optionen profitieren von Volatilität). Welcher Effekt überwiegt, hängt von der Ausgestaltung ab; bei geeignetem Design ist der Wert lokal unabhängig vom Risiko (W13, F.35, 40).', '**You can’t say in general.** The straight bond component loses value (more default risk, debt = assets minus a call), the warrant component gains (options benefit from volatility). Which effect dominates depends on the design; with a suitable design the value is locally independent of risk (W13, slides 35, 40).') },
          { t: 'reflect', xp: 6, q: L('PS8 · Aufgabe 9 (Bonus): Gletscherflug darf die Wandelanleihen bei Fälligkeit für 1.5 Mrd. zurückkaufen. Wie würdest du sie bewerten (ohne zu rechnen)?', 'PS8 · Question 9 (bonus): Gletscherflug may buy the convertibles back at maturity for 1.5 billion. How would you value them (without solving)?'), model: L('Bei Fälligkeit kauft Gletscherflug zurück, wenn der Wert für die Gläubiger (max[min(F, V_T), λV_T]) über 1.5 Mrd. liegt. Die Auszahlung an die Gläubiger wird damit $\\min[\\text{Auszahlung ohne Rückkauf}, 1500]$: Wandelanleihe **minus** einen Call der Firma mit Ausübungspreis 1500 auf diese Auszahlung. Konkret: $\\lambda V_T$ ist ab $V_T = 1500/0.75 = 2000$ gedeckelt → man zieht $\\lambda\\,C(V, 2000)$ von der Warrant-Komponente ab (Straight Bond + Warrant mit Ausübungspreis $F/\\lambda$ − Call mit Ausübungspreis $1500/\\lambda$).', 'At maturity Gletscherflug buys back if the value to holders (max[min(F, V_T), λV_T]) exceeds 1.5 bn. The payoff to holders thus becomes $\\min[\\text{payoff without buyback}, 1500]$: convertible **minus** a call held by the firm with exercise price 1,500 on that payoff. Concretely: $\\lambda V_T$ is capped from $V_T = 1500/0.75 = 2000$ → subtract $\\lambda\\,C(V, 2000)$ from the warrant component (straight bond + warrant with exercise price $F/\\lambda$ − call with exercise price $1500/\\lambda$).') },
        ],
      },
    ],
  });
})(window.GAME);
