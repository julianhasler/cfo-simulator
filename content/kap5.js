/* Kapitel 5 – Der Steuerberater
 * Handout 3, Folien 1–28 (Steuerschild, M&M mit Steuern, persönliche Steuern, Miller, WACC nach Steuern) */
(function (G) {
  const L = G.L;
  const pc = (x, d) => G.pc(x, d);

  // M&M mit Firmensteuern, sichere Cash Flows (H3, F.10)
  const ex = (p) => {
    const I = p.rd * p.D;
    return { I, ebtL: p.E - I, taxU: p.E * p.Tc, taxL: (p.E - I) * p.Tc, niU: p.E * (1 - p.Tc), niL: (p.E - I) * (1 - p.Tc), VU: (p.E * (1 - p.Tc)) / p.rd, EL: ((p.E - I) * (1 - p.Tc)) / p.rd };
  };
  // Boss: riskante Cash Flows, permanente Schulden
  const bs = (p) => {
    const VU = (p.E * (1 - p.Tc)) / p.ra;
    const VL = VU + p.D * p.Tc;
    const E = VL - p.D;
    const NI = (p.E - p.rd * p.D) * (1 - p.Tc);
    const re = NI / E;
    const Ts = 1 - ((1 - p.Tc) * (1 - p.Tpe)) / (1 - p.Tpd);
    return { VU, VL, E, NI, re, wacc: (E / VL) * re + (p.D / VL) * p.rd * (1 - p.Tc), Ts, pvts2: p.D * Ts };
  };
  const tstar = (Tc, Tpd, Tpe) => 1 - ((1 - Tc) * (1 - Tpe)) / (1 - Tpd);

  G.registerChapter({
    id: 'k5',
    nr: 5,
    title: L('Der Steuerberater', 'The tax adviser'),
    subtitle: L('Steuerschild, persönliche Steuern, Miller, WACC nach Steuern', 'Tax shield, personal taxes, Miller, after-tax WACC'),
    handout: L('Handout 3 · Folien 1–28', 'Handout 3 · slides 1–28'),
    intro: L('Herr Abzug hat ein neues Lieblingsthema: Zinsen sind steuerlich abzugsfähig, Dividenden nicht. Plötzlich hat Dieter doch ein Argument für Schulden. Aber wie viel ist der Steuervorteil wirklich wert – und was sagt Merton Miller dazu?\n\nLernziele: Zinssteuerschild, $V_L = V_U + PV(TS)$, Barwert des Steuerschilds, persönliche Steuern und $T^*$, Millers Gleichgewicht, Kompromisstheorie, WACC nach Steuern.',
      'Herr Abzug has a new favourite topic: interest is tax-deductible, dividends are not. Suddenly Dieter has an argument for debt after all. But how much is the tax advantage really worth – and what does Merton Miller say?\n\nLearning goals: interest tax shield, $V_L = V_U + PV(TS)$, present value of the tax shield, personal taxes and $T^*$, Miller’s equilibrium, compromise theory, after-tax WACC.'),
    outro: L('Steuern sprechen für Schulden – zumindest auf Firmenebene. Aber Dieter hat schon wieder übertrieben: Haju hat jetzt so viele Schulden, dass die Bank nervös wird. Weiter mit Kapitel 6: Krise!', 'Taxes favour debt – at least at the corporate level. But Dieter overdid it again: Haju now has so much debt that the bank is getting nervous. On to chapter 6: Crisis!'),

    formulas: [
      { id: 'ts', title: L('Zinssteuerschild', 'Interest tax shield'), slide: 'H3 · F.5–7', tex: 'C_{levered} = C_{all\\,equity} + I_t \\times T_c, \\qquad V_L = V_U + PV(\\text{tax shield})', note: L('Pro Franken Zinsen spart die Firma $T_c$ an Steuern. Der Steuerschild ist ein zusätzlicher Vermögenswert.', 'For every franc of interest the firm saves $T_c$ in taxes. The tax shield is an additional asset.') },
      { id: 'vulev', after: 'k5s2', title: L('Unverschuldeter und verschuldeter Firmenwert', 'Unlevered and levered firm value'), slide: 'H3 · F.7–10', tex: 'V_U = \\frac{EBIT(1-T_c)}{r_a}, \\qquad V_L = V_U + D T_c, \\qquad E = V_L - D', note: L('Permanente Schulden, $r_{ts} = r_d$, nur Firmensteuern.', 'Permanent debt, $r_{ts} = r_d$, corporate taxes only.') },
      { id: 'pvts', title: L('Barwert des Steuerschilds', 'Present value of the tax shield'), slide: 'H3 · F.8–10', tex: 'PV(TS) = \\sum_t \\frac{r_d D T_c}{(1+r_d)^t} = D \\times T_c', note: L('Annahmen: Schulden D permanent, Risiko des Steuerschilds = Risiko der Schulden ($r_{ts} = r_d$). Wenn das Risiko dem der Aktiven entspricht: mit $r_a$ diskontieren.', 'Assumptions: debt D permanent, riskiness of the tax shield = riskiness of the debt ($r_{ts} = r_d$). If its risk equals that of the assets: discount at $r_a$.') },
      { id: 'mm2t', title: L('M&M II mit Firmensteuern', 'M&M II with corporate taxes'), slide: L('permanente Schulden', 'permanent debt'), tex: 'r_e = r_a + \\frac{D}{E}(r_a - r_d)(1 - T_c)', note: L('Gilt für permanente Schulden mit $r_{ts} = r_d$.', 'Holds for permanent debt with $r_{ts} = r_d$.') },
      { id: 'hamada', after: 'k5s2', title: L('Beta des Eigenkapitals mit Steuern', 'Equity beta with taxes'), tex: '\\beta_e = \\beta_a\\left[1 + (1 - T_c)\\frac{D}{E}\\right] \\quad (\\beta_d = 0,\; r_{ts} = r_d,\; \\text{permanente Schulden})', note: L('Lehrbuchformel (Hamada); passt zu M&M II mit Steuern.', 'Textbook formula (Hamada); consistent with M&M II with taxes.') },
      { id: 'tstar', title: L('Persönliche Steuern: effektiver Steuervorteil', 'Personal taxes: effective tax advantage'), slide: 'H3 · F.12–16', tex: 'T_s = (1-T_{pd}) - (1-T_c)(1-T_{pe}), \\qquad PV(TS) = D \\left(1 - \\frac{(1-T_c)(1-T_{pe})}{1-T_{pd}}\\right) = D\\,T^*', note: L('Max: $T_{pd} = T_{pe}$ → $T^* = T_c$. Null z. B. bei $T_{pe} = 0$ und $T_{pd} = T_c$. Diskontsatz des Steuerschilds: $r_d(1-T_{pd})$.', 'Max: $T_{pd} = T_{pe}$ → $T^* = T_c$. Zero e.g. with $T_{pe} = 0$ and $T_{pd} = T_c$. Discount rate of the tax shield: $r_d(1-T_{pd})$.') },
      { id: 'tsnope', after: 'k5s3', title: L('Spezialfall ohne Steuer auf Aktienerträge', 'Special case with untaxed equity income'), slide: 'H3 · F.12, 14', tex: 'T_{pe} = 0: \\quad T_s = T_c - T_{pd}, \\qquad T^* = \\frac{T_c - T_{pd}}{1 - T_{pd}}' },
      { id: 'rts', after: 'k5s3', title: L('Diskontsatz des Steuerschilds', 'Discount rate of the tax shield'), slide: 'H3 · F.9, 15', tex: 'r_{ts} = r_d \;(\\text{nur Firmensteuern}), \\qquad r_{ts} = r_d(1 - T_{pd}) \;(\\text{mit persönlichen Steuern})', note: L('Wenn das Risiko des Steuerschilds dem der Aktiven entspricht: $r_{ts} = r_a$.', 'If the tax shield is as risky as the assets: $r_{ts} = r_a$.') },
      { id: 'miller', title: L('Millers Gleichgewicht', "Miller's equilibrium"), slide: 'H3 · F.17–23', tex: 'r_d = \\frac{r_e}{1 - T_c} \\quad (T_{pe} = 0), \\qquad T_{pd}^{marginal} = T_c \\Rightarrow V_L = V_U', note: L('Firmen bieten Schulden an, bis der marginale Investor im Firmensteuer-Bracket ist. Der höhere Vorsteuerzins kompensiert den Steuervorteil exakt. Kompromisstheorie: $0 < T_s < T_c$.', 'Firms supply debt until the marginal investor is in the corporate tax bracket. The higher pre-tax rate exactly offsets the tax advantage. Compromise theory: $0 < T_s < T_c$.') },
      { id: 'margin', after: 'k5s4', title: L('Marginaler Investor im Miller-Gleichgewicht', 'Marginal investor in the Miller equilibrium'), slide: 'H3 · F.19–20', tex: 'r_d(1 - T_{pd}) = r_e \\quad \\text{und} \\quad r_d(1 - T_c) = r_e \;\\Rightarrow\; T_{pd} = T_c' },
      { id: 'wacct', title: L('WACC nach Steuern', 'After-tax WACC'), slide: 'H3 · F.26–28', tex: 'WACC = \\frac{E}{V}\\,r_e + \\frac{D}{V}\\,r_d\\,(1 - T_c)', note: L('In der Praxis Standard. Mit permanenten Schulden und $r_{ts} = r_d$ gilt: $WACC = r_a (1 - T_c D/V)$.', 'The standard in practice. With permanent debt and $r_{ts} = r_d$: $WACC = r_a (1 - T_c D/V)$.') },
      { id: 'rdat', after: 'k5s5', title: L('Fremdkapitalkosten nach Steuern', 'After-tax cost of debt'), slide: 'H3 · F.26', tex: 'r_d^{after\\,tax} = r_d\\,(1 - T_c)' },
      { id: 'waccra', after: 'k5s5', title: L('WACC mit Steuern über r_a', 'WACC with taxes via r_a'), tex: 'WACC = r_a\\left(1 - T_c\\frac{D}{V}\\right) \\quad (\\text{permanente Schulden},\; r_{ts} = r_d)', note: L('Kontrolle für die WACC-Formel nach Steuern (Kapitel-5-Boss).', 'Check for the after-tax WACC formula (chapter 5 boss).') },
    ],

    cards: [
      { id: 'k5c1', after: 'k5s1', q: L('Zinsen 8, Firmensteuersatz 25 %. Jährlicher Zinssteuerschild?', 'Interest 8, corporate tax rate 25%. Annual interest tax shield?'), a: 2, explain: '$8 \\times 0.25 = 2$' },
      { id: 'k5c2', after: 'k5s2', q: L('Permanente Schulden 200, $T_c = 30\\%$, $r_{ts} = r_d$. Barwert des Steuerschilds?', 'Permanent debt 200, $T_c = 30\\%$, $r_{ts} = r_d$. PV of the tax shield?'), a: 60, explain: '$D \\times T_c = 60$' },
      { id: 'k5c3', after: 'k5s2', q: L('$V_U = 500$, Schulden 100 permanent, $T_c = 25\\%$. $V_L$?', '$V_U = 500$, permanent debt 100, $T_c = 25\\%$. $V_L$?'), a: 525, explain: '$500 + 100 \\times 0.25 = 525$' },
      { id: 'k5c4', after: 'k5s3', q: L('$T_c = 35\\%$, $T_{pd} = 20\\%$, $T_{pe} = 0$. $T^*$? (in %)', '$T_c = 35\\%$, $T_{pd} = 20\\%$, $T_{pe} = 0$. $T^*$? (in %)'), a: 18.75, unit: '%', explain: '$1 - 0.65/0.8 = 18.75\\%$' },
      { id: 'k5c5', after: 'k5s3', q: L('Wann ist der Steuervorteil von Schulden null (Beispiel der Folien)?', 'When is the tax advantage of debt zero (example from the slides)?'), options: [{ text: L('$T_{pe} = 0$ und $T_{pd} = T_c$', '$T_{pe} = 0$ and $T_{pd} = T_c$'), ok: true }, { text: L('$T_{pd} = T_{pe}$ (gleiche persönliche Sätze)', '$T_{pd} = T_{pe}$ (equal personal rates)'), ok: false }, { text: L('Nur bei $T_c = 0$, sonst nie', 'Only if $T_c = 0$, otherwise never'), ok: false }] },
      { id: 'k5c6', after: 'k5s4', q: L('Miller: $r_e = 9\\%$ (keine Steuer auf Aktienrenditen), $T_c = 25\\%$. Vorsteuerzins auf Schulden im Gleichgewicht? (in %)', 'Miller: $r_e = 9\\%$ (no tax on equity returns), $T_c = 25\\%$. Equilibrium pre-tax rate on debt? (in %)'), a: 12, unit: '%', explain: '$9/0.75 = 12\\%$' },
      { id: 'k5c7', after: 'k5s5', q: L('E/V = 0.8, $r_e = 10\\%$, $r_d = 5\\%$, $T_c = 20\\%$. WACC nach Steuern? (in %)', 'E/V = 0.8, $r_e = 10\\%$, $r_d = 5\\%$, $T_c = 20\\%$. After-tax WACC? (in %)'), a: 8.8, unit: '%', explain: '$0.8 \\times 10 + 0.2 \\times 5 \\times 0.8 = 8.8\\%$' },
    ],

    scenes: [
      {
        id: 'k5s1', title: L('Zinsen sind abzugsfähig', 'Interest is deductible'), kind: 'story', minutes: 12,
        blurb: L('Zinssteuerschild, M&M mit Firmensteuern', 'Interest tax shield, M&M with corporate taxes'),
        params: (R) => ({ E: R.pick([10, 20, 30]), D: R.pick([40, 50, 80]), rd: 0.1, Tc: R.pick([0.25, 0.3, 0.34]) }),
        steps: [
          { t: 'say', who: 'abzug', text: L('{name}, Sie haben Dieter erklärt, dass Schulden keinen Wert schaffen. Darf ich Sie korrigieren? **In einer Welt mit Steuern** stimmt das nicht.', '{name}, you told Dieter that debt creates no value. May I correct you? **In a world with taxes** that is not true.') },
          { t: 'say', who: 'dieter', text: L('HA! Ich wusste es! Herr Abzug, Sie sind ab sofort mein Lieblingsmitarbeiter.', 'HA! I knew it! Herr Abzug, you are my favourite employee from now on.') },
          {
            t: 'concept', title: L('Was passiert mit einem Franken Betriebsgewinn?', 'What happens to one franc of operating income?'), slide: L('H3 · Folien 3–7', 'H3 · slides 3–7'), unlock: 'ts',
            body: L('• Als **Zins** an Gläubiger: keine Firmensteuer → die Gläubiger erhalten **1**.\n• Als **Eigenkapitalertrag**: Firmensteuer $T_c$ → die Aktionäre erhalten **$1 - T_c$**.\n\nNettovorteil von Schulden pro Franken Zinsen: $T_c$. Mit Schulden steigt der Cash Flow an alle Kapitalgeber um $I_t \\times T_c$:', '• As **interest** to creditors: no corporate tax → creditors receive **1**.\n• As **equity income**: corporate tax $T_c$ → shareholders receive **$1 - T_c$**.\n\nNet advantage of debt per franc of interest: $T_c$. With debt, the cash flow to all providers of capital rises by $I_t \\times T_c$:'),
            tex: 'C_{levered} = EBITDA(1-T_c) + Dep \\times T_c + I \\times T_c - Capex - \\Delta W + A \\quad\\Rightarrow\\quad V_L = V_U + PV(\\text{tax shield})',
            after: L('Der M&M-«Beweis» (Wert = linke Bilanzseite) bricht zusammen: Mit Schulden gibt es auf der linken Seite einen zusätzlichen Vermögenswert – den **Steuerschild**.', 'The M&M "proof" (value = left-hand side) breaks down: with debt there is an additional asset on the left-hand side – the **tax shield**.'),
          },
          {
            t: 'table', xp: 24, slide: 'H3 · F.10',
            q: (p) => L(`Sichere Cash Flows (also $r_e = r_d = 10\\%$), ewige Rente. EBIT ${p.E}, $T_c = ${pc(p.Tc)}$. Vergleiche reine Eigenfinanzierung mit ${p.D} Schulden zu 10 %.`, `Certain cash flows (so $r_e = r_d = 10\\%$), perpetuity. EBIT ${p.E}, $T_c = ${pc(p.Tc)}$. Compare all-equity with ${p.D} of debt at 10%.`),
            cols: ['', L('Eigenfinanziert', 'All equity'), L('Mit Schulden', 'Levered')],
            rows: (p) => {
              const x = ex(p);
              return [
                { label: 'EBIT', cells: [p.E, p.E] },
                { label: L('Zinsen', 'Interest'), cells: [0, { a: x.I }] },
                { label: L('Steuern', 'Taxes'), cells: [{ a: x.taxU }, { a: x.taxL }] },
                { label: L('Reingewinn', 'Net earnings'), cells: [{ a: x.niU }, { a: x.niL }] },
                { label: L('Wert Eigenkapital', 'Value of equity'), cells: [{ a: x.VU }, { a: x.EL }] },
                { label: L('Wert Schulden', 'Value of debt'), cells: [0, p.D] },
                { label: L('Firmenwert', 'Firm value'), cells: [{ a: x.VU }, { a: x.EL + p.D }] },
              ];
            },
            hints: [L('Wert Eigenkapital = Reingewinn / 10 %.', 'Value of equity = net earnings / 10%.')],
            explain: (p) => L(`Der Firmenwert steigt um ${G.n(ex(p).EL + p.D - ex(p).VU)} = $D \\times T_c = ${p.D} \\times ${p.Tc}$. Grund: Die Steuern sinken jedes Jahr um $I \\times T_c = ${G.n(ex(p).I * p.Tc)}$.`, `Firm value rises by ${G.n(ex(p).EL + p.D - ex(p).VU)} = $D \\times T_c = ${p.D} \\times ${p.Tc}$. Reason: taxes fall each year by $I \\times T_c = ${G.n(ex(p).I * p.Tc)}$.`),
          },
          {
            t: 'num', q: L('Wie gross ist der **jährliche** Zinssteuerschild?', 'How large is the **annual** interest tax shield?'),
            a: (p) => ex(p).I * p.Tc, xp: 6, explain: (p) => `$I \\times T_c = ${G.n(ex(p).I)} \\times ${p.Tc} = ${G.n(ex(p).I * p.Tc)}$`,
          },
          { t: 'effect', icon: '💸', text: L('Herr Abzug lächelt zum ersten Mal sichtbar.', 'Herr Abzug smiles visibly for the first time.'), effect: { xp: 5 } },
        ],
      },

      {
        id: 'k5s2', title: L('Was ist der Steuerschild wert?', 'What is the tax shield worth?'), kind: 'story', minutes: 12,
        blurb: L('PV(TS) = D·T_c, V_L, Rendite auf Eigenkapital mit Steuern', 'PV(TS) = D·T_c, V_L, return on equity with taxes'),
        params: (R) => ({ E: R.pick([20, 30]), Tc: R.pick([0.2, 0.25, 0.3]), ra: R.pick([0.08, 0.1]), rd: R.pick([0.04, 0.05]), D: R.pick([40, 60, 80]), Tpd: 0, Tpe: 0 }),
        steps: [
          {
            t: 'concept', title: L('Barwert des Steuerschilds', 'Present value of the tax shield'), slide: L('H3 · Folien 8–9', 'H3 · slides 8–9'), unlock: 'pvts',
            body: L('Die Steuerersparnis kommt den Aktionären zugute. Mit welchem Satz $r_{ts}$ diskontiert man sie? Er muss das **Risiko des Steuerschilds** widerspiegeln. Übliche Annahme: Es entspricht dem Risiko der Schulden, die ihn erzeugen ($r_{ts} = r_d$). Sind die Schulden fix bei D und **permanent**:', 'The tax saving accrues to shareholders. At which rate $r_{ts}$ do we discount it? It must reflect the **riskiness of the tax shield**. Common assumption: it equals the riskiness of the debt generating it ($r_{ts} = r_d$). If debt is fixed at D and **permanent**:'),
            tex: 'PV(TS) = \\sum_{t=1}^{\\infty} \\frac{r_d D T_c}{(1+r_d)^t} = \\frac{r_d D T_c}{r_d} = D\\,T_c \\quad\\Rightarrow\\quad V_L = V_U + D\\,T_c',
          },
          { t: 'narr', text: (p) => L(`Haju (riskante Cash Flows): EBIT ${p.E} pro Jahr, für immer. $r_a = ${G.n(p.ra * 100, 0)}\\%$, $T_c = ${pc(p.Tc)}$. Dieter will permanent ${p.D} Schulden zu $r_d = ${G.n(p.rd * 100, 0)}\\%$ aufnehmen und damit Aktien zurückkaufen.`, `Haju (risky cash flows): EBIT ${p.E} per year, forever. $r_a = ${G.n(p.ra * 100, 0)}\\%$, $T_c = ${pc(p.Tc)}$. Dieter wants to take on ${p.D} of permanent debt at $r_d = ${G.n(p.rd * 100, 0)}\\%$ and use it to buy back shares.`) },
          {
            t: 'num', q: L('Wert der **unverschuldeten** Firma $V_U$?', 'Value of the **unlevered** firm $V_U$?'),
            a: (p) => bs(p).VU, xp: 6,
            mistakes: [{ a: (p) => p.E / p.ra, fb: L('Die Firmensteuer fehlt: Cash Flow = EBIT × (1 − $T_c$).', 'Corporate tax is missing: cash flow = EBIT × (1 − $T_c$).') }],
            explain: (p) => `$${p.E} \\times ${G.n(1 - p.Tc)} / ${p.ra} = ${G.n(bs(p).VU)}$`,
          },
          {
            t: 'num', q: L('Barwert des Steuerschilds?', 'Present value of the tax shield?'),
            a: (p) => p.D * p.Tc, xp: 6, explain: (p) => `$${p.D} \\times ${p.Tc} = ${G.n(p.D * p.Tc)}$`,
          },
          {
            t: 'num', q: L('Wert der verschuldeten Firma $V_L$?', 'Value of the levered firm $V_L$?'),
            a: (p) => bs(p).VL, xp: 6, explain: (p) => `$${G.n(bs(p).VU)} + ${G.n(p.D * p.Tc)} = ${G.n(bs(p).VL)}$`,
          },
          {
            t: 'num', q: L('Erwartete Rendite auf das **Eigenkapital** danach? (in %; Tipp: Reingewinn / Wert des Eigenkapitals)', 'Expected return on **equity** afterwards? (in %; tip: net income / value of equity)'), unit: '%',
            a: (p) => bs(p).re * 100, xp: 12,
            hints: [(p) => L(`E = ${G.n(bs(p).VL)} − ${p.D} = ${G.n(bs(p).E)}. Reingewinn = (EBIT − Zinsen)(1 − $T_c$).`, `E = ${G.n(bs(p).VL)} − ${p.D} = ${G.n(bs(p).E)}. Net income = (EBIT − interest)(1 − $T_c$).`)],
            explain: (p) => L(`$\\frac{(${p.E} - ${G.n(p.rd * p.D)}) \\times ${G.n(1 - p.Tc)}}{${G.n(bs(p).E)}} = ${G.n(bs(p).re * 100)}\\%$. Dasselbe liefert M&M II mit Steuern: $r_e = r_a + \\frac{D}{E}(r_a - r_d)(1 - T_c)$.`, `$\\frac{(${p.E} - ${G.n(p.rd * p.D)}) \\times ${G.n(1 - p.Tc)}}{${G.n(bs(p).E)}} = ${G.n(bs(p).re * 100)}\\%$. M&M II with taxes gives the same: $r_e = r_a + \\frac{D}{E}(r_a - r_d)(1 - T_c)$.`),
          },
          {
            t: 'concept', title: L('M&M II mit Firmensteuern', 'M&M II with corporate taxes'), unlock: 'mm2t',
            body: L('Für permanente Schulden mit $r_{ts} = r_d$ steigt $r_e$ langsamer als ohne Steuern – ein Teil des Risikos trägt der Staat:', 'For permanent debt with $r_{ts} = r_d$, $r_e$ rises more slowly than without taxes – the state bears part of the risk:'),
            tex: 'r_e = r_a + \\frac{D}{E}(r_a - r_d)(1 - T_c)',
          },
          { t: 'say', who: 'dieter', text: L('Jeder Franken Schulden bringt $T_c$ Rappen Wert! Also 100 % Schulden! Wir schaffen das Eigenkapital komplett ab!', 'Every franc of debt brings $T_c$ in value! So 100% debt! We abolish equity entirely!') },
          {
            t: 'choice', q: L('Was ist an Dieters Schlussfolgerung problematisch?', 'What is problematic about Dieter’s conclusion?'),
            options: [
              { text: L('Er übersieht persönliche Steuern und Konkurskosten.', 'He overlooks personal taxes and bankruptcy costs.'), ok: true },
              { text: L('Nichts – bei $T_c > 0$ ist 100 % Fremdkapital tatsächlich optimal.', 'Nothing – with $T_c > 0$, 100% debt really is optimal.'), ok: false, who: 'miller', fb: L('Wenn das stimmen würde, wären alle Firmen zu 100 % fremdfinanziert. Sind sie nicht. Irgendetwas fehlt also in der Rechnung …', 'If that were true, all firms would be 100% debt-financed. They are not. So something is missing from the calculation …') },
              { text: L('Er müsste den Steuerschild mit $r_e$ statt mit $r_d$ abzinsen.', 'He should discount the tax shield at $r_e$ instead of $r_d$.'), ok: false, fb: L('Der Diskontsatz ist hier nicht das Hauptproblem – der Schild ist so riskant wie die Zinsen, also passt $r_d$. Das Problem: Persönliche Steuern und Konkurskosten fehlen ganz.', 'The discount rate is not the main problem here – the shield is as risky as the interest, so $r_d$ fits. The problem: personal taxes and bankruptcy costs are missing entirely.') },
            ],
            explain: L('Der Steuerschild kann kleiner als $I \\times T_c$ sein (persönliche Steuern, nicht genug Gewinn) – und hohe Schulden verursachen Financial-Distress-Kosten (Kapitel 6).', 'The tax shield may be smaller than $I \\times T_c$ (personal taxes, insufficient profits) – and high debt causes financial distress costs (chapter 6).'),
          },
          { t: 'effect', icon: '🛡️', text: L('Steuerschild bewertet. Dieter bestellt trotzdem schon mal einen Kreditrahmen.', 'Tax shield valued. Dieter orders a credit line anyway.'), effect: { trust: 2, xp: 5 } },
        ],
      },

      {
        id: 'k5s3', title: L('Persönliche Steuern', 'Personal taxes'), kind: 'story', minutes: 12,
        blurb: L('Effektiver Steuervorteil T*, Szenarien', 'Effective tax advantage T*, scenarios'),
        params: (R) => ({ Tc: R.pick([0.25, 0.3, 0.35]), Tpd: R.pick([0.1, 0.15, 0.2]), Tpe: R.pick([0, 0.05, 0.1]), D: R.pick([100, 200]) }),
        steps: [
          { t: 'say', who: 'abzug', text: L('Ich muss mich korrigieren. Ich habe nur an die **Firmensteuer** gedacht. Die Investoren zahlen aber auch Steuern – auf Zinsen ($T_{pd}$) und auf Aktienerträge ($T_{pe}$).', 'I must correct myself. I only thought of **corporate tax**. But investors also pay taxes – on interest ($T_{pd}$) and on equity income ($T_{pe}$).') },
          {
            t: 'concept', title: L('Firmen- und persönliche Steuern', 'Corporate and personal taxes'), slide: L('H3 · Folien 11–16', 'H3 · slides 11–16'), unlock: 'tstar',
            body: L('Ein Franken Betriebsgewinn:\n• als Zins: $(1 - T_{pd})$ nach allen Steuern\n• als Eigenkapitalertrag: $(1 - T_c)(1 - T_{pe})$\n\nNettovorteil pro Franken Zinsen:', 'One franc of operating income:\n• as interest: $(1 - T_{pd})$ after all taxes\n• as equity income: $(1 - T_c)(1 - T_{pe})$\n\nNet advantage per franc of interest:'),
            tex: 'T_s = (1 - T_{pd}) - (1 - T_c)(1 - T_{pe}), \\qquad PV(TS) = D \\left(1 - \\frac{(1-T_c)(1-T_{pe})}{1-T_{pd}}\\right) = D\\,T^*',
            after: L('Diskontiert wird mit dem Satz nach persönlicher Steuer, $r_d(1 - T_{pd})$, weil der Steuerschild aus Sicht der Investoren so riskant ist wie die Schulden.', 'It is discounted at the after-personal-tax rate $r_d(1 - T_{pd})$, because from the investors’ perspective the tax shield is as risky as the debt.'),
          },
          {
            t: 'table', xp: 20, slide: 'H3 · F.13',
            q: (p) => L(`Fülle die drei Szenarien aus ($T_c = ${pc(p.Tc)}$). $T_s$ und $T^*$ in %.`, `Fill in the three scenarios ($T_c = ${pc(p.Tc)}$). $T_s$ and $T^*$ in %.`),
            cols: ['', 'Maximum', L('Kompromiss', 'Compromise'), 'Minimum'],
            rows: (p) => [
              { label: '$T_{pd}$', cells: [0, p.Tpd, p.Tc] },
              { label: '$T_{pe}$', cells: [0, 0, 0] },
              { label: '$T_s$ (%)', cells: [{ a: p.Tc * 100 }, { a: (p.Tc - p.Tpd) * 100 }, { a: 0 }] },
              { label: '$T^*$ (%)', cells: [{ a: p.Tc * 100 }, { a: tstar(p.Tc, p.Tpd, 0) * 100, tol: { abs: 0.02 } }, { a: 0 }] },
            ],
            hints: [L('Mit $T_{pe} = 0$: $T_s = T_c - T_{pd}$ und $T^* = T_s / (1 - T_{pd})$.', 'With $T_{pe} = 0$: $T_s = T_c - T_{pd}$ and $T^* = T_s / (1 - T_{pd})$.')],
            explain: L('Maximum: keine persönlichen Steuern (oder gleiche Sätze auf Zinsen und Aktienerträge) → voller Vorteil $T_c$. Minimum: Aktienerträge steuerfrei, und der Zinsempfänger ist im Firmensteuer-Bracket → kein Vorteil.', 'Maximum: no personal taxes (or equal rates on interest and equity income) → full advantage $T_c$. Minimum: equity income untaxed and the interest recipient in the corporate tax bracket → no advantage.'),
          },
          {
            t: 'num', q: (p) => L(`Haju: $T_c = ${pc(p.Tc)}$, $T_{pd} = ${pc(p.Tpd)}$, $T_{pe} = ${pc(p.Tpe)}$, permanente Schulden ${p.D}. **Barwert des Steuerschilds**?`, `Haju: $T_c = ${pc(p.Tc)}$, $T_{pd} = ${pc(p.Tpd)}$, $T_{pe} = ${pc(p.Tpe)}$, permanent debt ${p.D}. **PV of the tax shield**?`),
            a: (p) => p.D * tstar(p.Tc, p.Tpd, p.Tpe), xp: 12,
            mistakes: [{ a: (p) => p.D * p.Tc, fb: L('Das wäre ohne persönliche Steuern.', 'That would be without personal taxes.') }, { a: (p) => p.D * ((1 - p.Tpd) - (1 - p.Tc) * (1 - p.Tpe)), fb: L('Das ist $D \\times T_s$. Noch durch $(1 - T_{pd})$ teilen – der Diskontsatz ist $r_d(1 - T_{pd})$.', 'That is $D \\times T_s$. Still divide by $(1 - T_{pd})$ – the discount rate is $r_d(1 - T_{pd})$.') }],
            explain: (p) => `$T^* = 1 - \\frac{${G.n(1 - p.Tc)} \\times ${G.n(1 - p.Tpe)}}{${G.n(1 - p.Tpd)}} = ${G.n(tstar(p.Tc, p.Tpd, p.Tpe), 4)}$ → $PV(TS) = ${G.n(p.D * tstar(p.Tc, p.Tpd, p.Tpe))}$`,
          },
          {
            t: 'choice', q: L('Warum ist $r_{ts} = r_d(1 - T_{pd})$ und nicht einfach $r_d$?', 'Why is $r_{ts} = r_d(1 - T_{pd})$ and not simply $r_d$?'), slide: 'H3 · F.15',
            options: [
              { text: L('Weil alle Cash Flows nach persönlichen Steuern gemessen werden – der Diskontsatz also auch.', 'Because all cash flows are measured after personal taxes – so the discount rate is too.'), ok: true },
              { text: L('Weil der Steuerschild sicherer ist als die Zinszahlung und deshalb tiefer diskontiert wird.', 'Because the tax shield is safer than the interest payment and is therefore discounted at a lower rate.'), ok: false, fb: L('Der Schild ist genau so riskant wie die Zinsen. Der Unterschied kommt allein daher, dass wir konsequent **nach** persönlichen Steuern rechnen.', 'The shield is exactly as risky as the interest. The difference comes solely from consistently working **after** personal taxes.') },
              { text: L('Weil die Firma die Zinsen vom steuerbaren Gewinn abziehen kann, also $T_c$ abzieht.', 'Because the firm deducts interest from taxable profit, so $T_c$ is subtracted.'), ok: false, fb: L('Dann stünde $T_c$ in der Formel. In $r_{ts}$ steht $T_{pd}$ – die **persönliche** Steuer der Anleihegläubiger.', 'Then $T_c$ would be in the formula. $r_{ts}$ contains $T_{pd}$ – the **personal** tax of bondholders.') },
            ],
          },
          { t: 'effect', icon: '📉', text: L('Der Steuervorteil ist kleiner als gedacht. Dieter streicht «100 % Schulden» und schreibt «90 %?».', 'The tax advantage is smaller than thought. Dieter crosses out "100% debt" and writes "90%?".'), effect: { xp: 5 } },
        ],
      },

      {
        id: 'k5s4', title: L('Millers Gleichgewicht', "Miller's equilibrium"), kind: 'story', minutes: 12,
        blurb: L('Angebot und Nachfrage nach Steuerschilden', 'Supply and demand for tax shields'),
        params: (R) => ({ Tc: R.pick([0.25, 0.3, 0.34]), re: R.pick([0.08, 0.1]), E: R.pick([10, 20]), D: R.pick([40, 50]) }),
        steps: [
          { t: 'say', who: 'miller', text: L('Jetzt bin ich dran. 1977 habe ich gezeigt, dass der Steuervorteil von Schulden im Gleichgewicht **ganz verschwinden** kann. Man muss nur den ganzen Markt betrachten, nicht eine Firma allein.', "Now it's my turn. In 1977 I showed that the tax advantage of debt can **disappear entirely** in equilibrium. You just have to look at the whole market, not one firm in isolation.") },
          {
            t: 'concept', title: L('Millers Argument', "Miller's argument"), slide: L('H3 · Folien 18–21', 'H3 · slides 18–21'), unlock: 'miller',
            body: L('Annahme: Aktienerträge sind steuerfrei ($T_{pe} = 0$), Investoren haben unterschiedliche $T_{pd}$.\n• **Nachfrage:** Wer Anleihen kaufen soll, muss nach Steuern so viel verdienen wie mit Aktien: $r_d(1 - T_{pd}) \\geq r_e$. Je mehr Anleihen, desto höher besteuerte Investoren müssen überzeugt werden → steigende Nachfragekurve.\n• **Angebot:** Firmen geben Schulden aus, solange $r_d(1 - T_c) \\leq r_e$. Unbegrenzte Kapazität → flache Angebotskurve bei $r_e/(1 - T_c)$.\n\nIm Gleichgewicht ist der **marginale Investor im Firmensteuer-Bracket**: $T_{pd} = T_c$ → $T_s = 0$.', 'Assumption: equity income untaxed ($T_{pe} = 0$), investors have different $T_{pd}$.\n• **Demand:** bond buyers must earn as much after tax as with stocks: $r_d(1 - T_{pd}) \\geq r_e$. The more bonds, the more highly taxed the investors who must be persuaded → rising demand curve.\n• **Supply:** firms issue debt as long as $r_d(1 - T_c) \\leq r_e$. Unlimited capacity → flat supply curve at $r_e/(1 - T_c)$.\n\nIn equilibrium the **marginal investor is in the corporate tax bracket**: $T_{pd} = T_c$ → $T_s = 0$.'),
            tex: 'r_d = \\frac{r_e}{1 - T_c}',
          },
          {
            t: 'num', q: (p) => L(`Millers Welt: $r_e = ${G.n(p.re * 100, 0)}\\%$, $T_c = ${pc(p.Tc)}$. Vorsteuerzins auf Schulden? (in %)`, `Miller’s world: $r_e = ${G.n(p.re * 100, 0)}\\%$, $T_c = ${pc(p.Tc)}$. Pre-tax rate on debt? (in %)`), unit: '%',
            a: (p) => (p.re / (1 - p.Tc)) * 100, xp: 8, explain: (p) => `$${G.n(p.re * 100, 0)}\\% / ${G.n(1 - p.Tc)} = ${G.n((p.re / (1 - p.Tc)) * 100)}\\%$`,
          },
          {
            t: 'table', xp: 22, slide: 'H3 · F.17',
            q: (p) => L(`Sichere Cash Flows: EBIT ${p.E}, $T_c = ${pc(p.Tc)}$, Eigenkapitalrendite ${G.n(p.re * 100, 0)} %. Die Firma nimmt ${p.D} Schulden zum Miller-Zins auf. Fülle die verschuldete Spalte aus.`, `Certain cash flows: EBIT ${p.E}, $T_c = ${pc(p.Tc)}$, return on equity ${G.n(p.re * 100, 0)}%. The firm borrows ${p.D} at the Miller rate. Fill in the levered column.`),
            cols: ['', L('Eigenfinanziert', 'All equity'), L('Verschuldet', 'Levered')],
            rows: (p) => {
              const rd = p.re / (1 - p.Tc), I = rd * p.D, ni = (p.E - I) * (1 - p.Tc);
              return [
                { label: 'EBIT', cells: [p.E, p.E] },
                { label: L('Zinsen', 'Interest'), cells: [0, { a: I }] },
                { label: L('Steuern', 'Taxes'), cells: [p.E * p.Tc, { a: (p.E - I) * p.Tc }] },
                { label: L('Reingewinn', 'Net earnings'), cells: [p.E * (1 - p.Tc), { a: ni }] },
                { label: L('Wert Eigenkapital', 'Value of equity'), cells: [(p.E * (1 - p.Tc)) / p.re, { a: ni / p.re }] },
                { label: L('Firmenwert', 'Firm value'), cells: [(p.E * (1 - p.Tc)) / p.re, { a: ni / p.re + p.D }] },
              ];
            },
            explain: L('Der Firmenwert ist mit und ohne Schulden gleich: $V_L = V_U$. Der höhere Vorsteuerzins frisst den Steuervorteil genau auf.', 'Firm value is the same with and without debt: $V_L = V_U$. The higher pre-tax rate exactly eats up the tax advantage.'),
          },
          {
            t: 'choice', q: L('Ordne zu: In welcher Welt **kann** Verschuldung den Firmenwert erhöhen, und um wie viel pro Franken Zinsen?', 'Match up: in which world **can** debt increase firm value, and by how much per franc of interest?'), slide: 'H3 · F.23',
            options: [
              { text: L('M&M mit Firmensteuern: ja, $T_s = T_c$ · Miller: nein, $T_s = 0$ · Kompromiss: ja, $0 < T_s < T_c$', 'M&M with corporate taxes: yes, $T_s = T_c$ · Miller: no, $T_s = 0$ · Compromise: yes, $0 < T_s < T_c$'), ok: true },
              { text: L('M&M mit Firmensteuern: ja, $T_s = T_c$ · Miller: ja, $T_s = T_c - T_{pd}$ · Kompromiss: nein, $T_s = 0$', 'M&M with corporate taxes: yes, $T_s = T_c$ · Miller: yes, $T_s = T_c - T_{pd}$ · Compromise: no, $T_s = 0$'), ok: false, fb: L('Bei Miller passt sich das Angebot an Schulden an, bis der Grenzinvestor indifferent ist: $T_s = 0$. Der Kompromiss liegt dazwischen.', 'In Miller the supply of debt adjusts until the marginal investor is indifferent: $T_s = 0$. The compromise lies in between.') },
              { text: L('M&M mit Firmensteuern: ja, $T_s = T_c$ · Miller: nein, $T_s = 0$ · Kompromiss: ja, $T_s > T_c$', 'M&M with corporate taxes: yes, $T_s = T_c$ · Miller: no, $T_s = 0$ · Compromise: yes, $T_s > T_c$'), ok: false, fb: L('Persönliche Steuern auf Zinsen **schmälern** den Vorteil – mehr als $T_c$ ist nie möglich. Im Kompromiss gilt $0 < T_s < T_c$.', 'Personal taxes on interest **reduce** the advantage – more than $T_c$ is never possible. In the compromise $0 < T_s < T_c$.') },
            ],
            explain: L('Kompromisstheorie: Firmen haben unterschiedliche Steuersätze und begrenzte Kapazität für Steuerschilde (nicht genug Gewinn) → fallende Angebotskurve, Gleichgewicht mit $r_d < r_e/(1 - T_c)$. Wie gross der Vorteil ist, hängt von Gewinnen und Vermögen in den verschiedenen Steuerklassen ab.', 'Compromise theory: firms have different tax rates and limited capacity for tax shields (not enough profit) → falling supply curve, equilibrium with $r_d < r_e/(1 - T_c)$. The size of the advantage depends on earnings and wealth in the different tax brackets.'),
          },
          { t: 'say', who: 'modi', text: L('Merton, du Spielverderber. Aber zugegeben – die Wahrheit liegt vermutlich irgendwo dazwischen.', 'Merton, you spoilsport. But admittedly – the truth probably lies somewhere in between.') },
          { t: 'effect', icon: '⚖️', text: L('Drei Theorien, ein Thema. Du kennst jetzt alle.', 'Three theories, one topic. You now know them all.'), effect: { xp: 5 } },
        ],
      },

      {
        id: 'k5s5', title: L('Die WACC nach Steuern', 'The after-tax WACC'), kind: 'story', minutes: 10,
        blurb: L('WACC-Formel mit (1 − T_c), General Mills', 'WACC formula with (1 − T_c), General Mills'),
        params: (R) => ({ ev: R.pick([0.6, 0.7, 0.8]), re: R.pick([0.09, 0.1, 0.12]), rd: R.pick([0.04, 0.05, 0.06]), Tc: R.pick([0.2, 0.25, 0.3]) }),
        steps: [
          {
            t: 'concept', title: L('WACC und Steuern', 'WACC and taxes'), slide: L('H3 · Folien 26–28', 'H3 · slides 26–28'), unlock: 'wacct',
            body: L('Weil Zinsen abzugsfähig sind, sind die Fremdkapitalkosten **nach Steuern** tiefer als vor Steuern: $r_d(1 - T_c)$. Die Standard-WACC in der Praxis:', 'Because interest is deductible, the **after-tax** cost of debt is lower than the pre-tax cost: $r_d(1 - T_c)$. The standard WACC in practice:'),
            tex: 'WACC = \\frac{E}{V}\\,r_e + \\frac{D}{V}\\,r_d\\,(1 - T_c)',
            after: L('Der Steuervorteil steckt hier im **Diskontsatz** (statt im Cash Flow). Diskontiert werden die Cash Flows bei reiner Eigenfinanzierung.', 'Here the tax advantage sits in the **discount rate** (instead of the cash flow). The all-equity cash flows are discounted.'),
          },
          {
            t: 'worked', title: 'General Mills', slide: L('H3 · Folie 27', 'H3 · slide 27'),
            steps: [
              L('Aus Kapitel 3: E/V = 0.8258, D/V = 0.1742, $r_e = 9.5\\%$, $r_d = 5.5\\%$, $r_a = 8.8\\%$.', 'From chapter 3: E/V = 0.8258, D/V = 0.1742, $r_e = 9.5\\%$, $r_d = 5.5\\%$, $r_a = 8.8\\%$.'),
              L('$T_c = 35\\%$ → Fremdkapitalkosten nach Steuern: $5.5\\% \\times 0.65 = 3.575\\%$', '$T_c = 35\\%$ → after-tax cost of debt: $5.5\\% \\times 0.65 = 3.575\\%$'),
              '$WACC = 0.8258 \\times 9.5\\% + 0.1742 \\times 3.575\\% = 8.47\\%$',
            ],
          },
          {
            t: 'num', q: (p) => L(`Haju: E/V = ${p.ev}, $r_e = ${G.n(p.re * 100, 0)}\\%$, $r_d = ${G.n(p.rd * 100, 0)}\\%$, $T_c = ${pc(p.Tc)}$. WACC nach Steuern? (in %)`, `Haju: E/V = ${p.ev}, $r_e = ${G.n(p.re * 100, 0)}\\%$, $r_d = ${G.n(p.rd * 100, 0)}\\%$, $T_c = ${pc(p.Tc)}$. After-tax WACC? (in %)`), unit: '%',
            a: (p) => (p.ev * p.re + (1 - p.ev) * p.rd * (1 - p.Tc)) * 100, xp: 10,
            mistakes: [{ a: (p) => (p.ev * p.re + (1 - p.ev) * p.rd) * 100, fb: L('Der Faktor $(1 - T_c)$ beim Fremdkapital fehlt.', 'The factor $(1 - T_c)$ on debt is missing.') }],
            explain: (p) => `$${p.ev} \\times ${G.n(p.re * 100, 0)}\\% + ${G.n(1 - p.ev, 1)} \\times ${G.n(p.rd * 100, 0)}\\% \\times ${G.n(1 - p.Tc)} = ${G.n((p.ev * p.re + (1 - p.ev) * p.rd * (1 - p.Tc)) * 100)}\\%$`,
          },
          {
            t: 'choice', q: L('General Mills: WACC 8.47 % < $r_a$ 8.8 %. Beweist das einen Steuervorteil von Schulden?', 'General Mills: WACC 8.47% < $r_a$ 8.8%. Does this prove a tax advantage of debt?'), slide: 'H3 · F.27',
            options: [
              { text: L('Nein – die WACC-Formel **unterstellt** den vollen Vorteil $T_c$ bereits.', 'No – the WACC formula already **assumes** the full advantage $T_c$.'), ok: true },
              { text: L('Ja – eine tiefere WACC heisst bei gleichem Cash Flow höherer Wert.', 'Yes – a lower WACC means higher value for the same cash flow.'), ok: false, fb: L('Die Rechnung setzt voraus, was sie beweisen soll. In Millers Welt wäre $r_d$ höher, und der Effekt verschwände.', 'The calculation assumes what it is supposed to prove. In Miller’s world $r_d$ would be higher and the effect would vanish.') },
            ],
          },
          {
            t: 'reflect', xp: 12,
            q: L('Fasse Kapitalstruktur und Steuern in vier Punkten zusammen (H3, Folie 28).', 'Summarise capital structure and taxes in four points (H3, slide 28).'),
            model: L('1. Zinsen sind abzugsfähig → Schulden erzeugen einen Vermögenswert, den **Steuerschild**: $V_L = V_U + PV(TS)$.\n2. Sein Wert hängt von seinem **Risiko** und vom **Nettovorteil pro Franken Zinsen** ab. Permanente Schulden, $r_{ts} = r_d$: $PV(TS) = D \\cdot T^*$, $T^* = 1 - (1-T_c)(1-T_{pe})/(1-T_{pd})$.\n3. **Maximum** ohne persönliche Steuern (oder gleiche Sätze): $T^* = T_c$. **Minimum (null)** z. B. wenn Aktienerträge steuerfrei sind und der marginale Anleiheninvestor im Firmensteuer-Bracket ist (Miller).\n4. In der Praxis: **WACC mit Fremdkapitalkosten nach Steuern**, $WACC = \\frac{E}{V} r_e + \\frac{D}{V} r_d (1 - T_c)$.', '1. Interest is deductible → debt creates an asset, the **tax shield**: $V_L = V_U + PV(TS)$.\n2. Its value depends on its **riskiness** and the **net advantage per franc of interest**. Permanent debt, $r_{ts} = r_d$: $PV(TS) = D \\cdot T^*$, $T^* = 1 - (1-T_c)(1-T_{pe})/(1-T_{pd})$.\n3. **Maximum** without personal taxes (or equal rates): $T^* = T_c$. **Minimum (zero)** e.g. when equity income is untaxed and the marginal bond investor is in the corporate tax bracket (Miller).\n4. In practice: **WACC with after-tax cost of debt**, $WACC = \\frac{E}{V} r_e + \\frac{D}{V} r_d (1 - T_c)$.'),
          },
          { t: 'effect', icon: '🧮', text: L('WACC nach Steuern gemeistert.', 'After-tax WACC mastered.'), effect: { trust: 3, xp: 5 } },
        ],
      },

      {
        id: 'k5s6', title: L('Boss: Die Kapitalstruktur-Review', 'Boss: The capital structure review'), kind: 'boss', minutes: 15,
        blurb: L('Steuerschild, V_L, r_e und WACC in einer Aufgabe', 'Tax shield, V_L, r_e and WACC in one problem'),
        params: (R) => ({ E: R.pick([20, 30, 40]), Tc: R.pick([0.2, 0.25, 0.3]), ra: R.pick([0.08, 0.1]), rd: R.pick([0.04, 0.05]), D: R.pick([40, 60, 80]), Tpd: R.pick([0.1, 0.15]), Tpe: 0 }),
        steps: [
          { t: 'say', who: 'bilanz', text: (p) => L(`{name}, Herr Abzug und Dieter haben dem Verwaltungsrat einen Plan vorgelegt: ${p.D} Mio. permanente Schulden zu ${G.n(p.rd * 100, 0)} %, Erlös für Aktienrückkäufe. Haju erzielt ein EBIT von ${p.E} pro Jahr, für immer; $r_a = ${G.n(p.ra * 100, 0)}\\%$, $T_c = ${pc(p.Tc)}$. Ich will Zahlen.`, `{name}, Herr Abzug and Dieter have presented a plan to the board: CHF ${p.D}m of permanent debt at ${G.n(p.rd * 100, 0)}%, proceeds used for share buybacks. Haju earns EBIT of ${p.E} per year, forever; $r_a = ${G.n(p.ra * 100, 0)}\\%$, $T_c = ${pc(p.Tc)}$. I want numbers.`) },
          {
            t: 'table', boss: true, xp: 30,
            q: L('Bewerte den Plan (nur Firmensteuern, $r_{ts} = r_d$). Renditen in %.', 'Value the plan (corporate taxes only, $r_{ts} = r_d$). Returns in %.'),
            cols: ['', L('Wert', 'Value')],
            rows: (p) => [
              { label: '$V_U$', cells: [{ a: bs(p).VU }] },
              { label: 'PV(TS)', cells: [{ a: p.D * p.Tc }] },
              { label: '$V_L$', cells: [{ a: bs(p).VL }] },
              { label: L('Eigenkapital E', 'Equity E'), cells: [{ a: bs(p).E }] },
              { label: '$r_e$ (%)', cells: [{ a: bs(p).re * 100, tol: { abs: 0.03 } }] },
              { label: L('WACC nach Steuern (%)', 'After-tax WACC (%)'), cells: [{ a: bs(p).wacc * 100, tol: { abs: 0.03 } }] },
            ],
            hints: [L('$V_U = EBIT(1 - T_c)/r_a$; $V_L = V_U + D T_c$; $E = V_L - D$.', '$V_U = EBIT(1 - T_c)/r_a$; $V_L = V_U + D T_c$; $E = V_L - D$.'), L('$r_e$ = Reingewinn / E, oder M&M II mit Steuern.', '$r_e$ = net income / E, or M&M II with taxes.'), L('Kontrolle: WACC $= r_a (1 - T_c D/V_L)$.', 'Check: WACC $= r_a (1 - T_c D/V_L)$.')],
            explain: (p) => L(`Der Steuerschild erhöht den Firmenwert um ${G.n(p.D * p.Tc)}. Die WACC sinkt unter $r_a$, weil der Steuervorteil im Diskontsatz steckt: $${G.n(p.ra * 100, 0)}\\% \\times (1 - ${p.Tc} \\times ${G.n(p.D / bs(p).VL, 4)}) = ${G.n(bs(p).wacc * 100)}\\%$.`, `The tax shield raises firm value by ${G.n(p.D * p.Tc)}. The WACC falls below $r_a$ because the tax advantage sits in the discount rate: $${G.n(p.ra * 100, 0)}\\% \\times (1 - ${p.Tc} \\times ${G.n(p.D / bs(p).VL, 4)}) = ${G.n(bs(p).wacc * 100)}\\%$.`),
          },
          { t: 'say', who: 'bilanz', text: (p) => L(`Und wenn die Gläubiger auf ihre Zinsen ${pc(p.Tpd)} persönliche Steuer zahlen, Aktienerträge aber steuerfrei sind?`, `And if creditors pay ${pc(p.Tpd)} personal tax on their interest, while equity income is untaxed?`) },
          {
            t: 'num', boss: true, q: L('Barwert des Steuerschilds **mit persönlichen Steuern**?', 'PV of the tax shield **with personal taxes**?'),
            a: (p) => bs(p).pvts2, xp: 12,
            mistakes: [{ a: (p) => p.D * p.Tc, fb: L('Das ist ohne persönliche Steuern.', 'That is without personal taxes.') }],
            explain: (p) => `$T^* = 1 - \\frac{${G.n(1 - p.Tc)}}{${G.n(1 - p.Tpd)}} = ${G.n(bs(p).Ts, 4)}$, $PV(TS) = ${p.D} \\times ${G.n(bs(p).Ts, 4)} = ${G.n(bs(p).pvts2)}$`,
          },
          {
            t: 'choice', boss: true, q: L('Dieter: «Wenn jeder Franken Schulden Wert schafft, nehmen wir nächstes Jahr 500 Mio. auf!» Deine Antwort?', 'Dieter: "If every franc of debt creates value, next year we borrow CHF 500m!" Your answer?'),
            options: [
              { text: L('Vorsicht: Irgendwann überwiegen die Financial-Distress-Kosten den Steuervorteil.', 'Careful: at some point financial distress costs outweigh the tax advantage.'), ok: true, fb: L('Dr. Bilanz: «Genau das wollte ich hören. Nächste Woche reden wir über Risiken.»', 'Dr. Bilanz: "Exactly what I wanted to hear. Next week we talk about risks."') },
              { text: L('Einverstanden – solange $T_c > 0$, steigt der Wert mit jedem Franken Schulden.', 'Agreed – as long as $T_c > 0$, value rises with every franc of debt.'), ok: false, fb: L('Ohne Gewinn kein Steuerschild – und hohe Schulden machen Konkurs wahrscheinlicher.', 'No profit, no tax shield – and high debt makes bankruptcy more likely.') },
              { text: L('Nein – laut Miller bringt Fremdkapital nie einen Steuervorteil.', 'No – according to Miller, debt never brings a tax advantage.'), ok: false, fb: L('Millers Extremfall ($T_s = 0$) gilt nur im Gleichgewicht seines Modells. Die Folien landen beim Kompromiss: Ein Vorteil existiert, wird aber durch persönliche Steuern und Distress-Kosten begrenzt.', "Miller's extreme case ($T_s = 0$) only holds in his model's equilibrium. The slides end up at the compromise: an advantage exists but is limited by personal taxes and distress costs.") },
            ],
          },
          { t: 'effect', icon: '🏆', text: (p) => L(`Der Verwaltungsrat genehmigt eine moderate Verschuldung. Der Steuerschild erhöht den Firmenwert.`, `The board approves moderate leverage. The tax shield raises firm value.`), effect: (p) => ({ value: Math.round(bs(p).pvts2), trust: 8, xp: 20 }) },
          { t: 'narr', text: L('Drei Monate später. Der Widget-Markt bricht ein. Frau Kredit ruft an – zum ersten Mal ohne «Grüezi».', 'Three months later. The widget market collapses. Frau Kredit calls – for the first time without "Grüezi".') },
        ],
      },
    ],

    side: [],

    exam: [
      {
        id: 'k5e1', title: L('Folien-Check: M&M mit Steuern', 'Slide check: M&M with taxes'), kind: 'exam', minutes: 10,
        blurb: L('H3, Folien 10, 13, 17, 27', 'H3, slides 10, 13, 17, 27'),
        steps: [
          { t: 'narr', text: L('Folie 10: Sichere Cash Flows, $r_f = 10\\%$, EBIT 10, $T_c = 34\\%$. Verglichen werden reine Eigenfinanzierung und 50 Schulden zu 10 %.', 'Slide 10: certain cash flows, $r_f = 10\\%$, EBIT 10, $T_c = 34\\%$. All-equity is compared with 50 of debt at 10%.') },
          { t: 'num', q: L('Wert des Eigenkapitals der verschuldeten Firma?', 'Value of equity of the levered firm?'), a: 33, xp: 6, explain: '$(10 - 5)(1 - 0.34)/0.1 = 33$' },
          { t: 'num', q: L('Firmenwert der verschuldeten Firma?', 'Value of the levered firm?'), a: 83, xp: 6, explain: '$66 + 50 \\times 0.34 = 83$' },
          { t: 'num', q: L('Folie 13: $T_c = 35\\%$, Kompromiss-Szenario $T_{pd} = 20\\%$, $T_{pe} = 0$. Nettovorteil pro Franken Zinsen $T_s$? (in %)', 'Slide 13: $T_c = 35\\%$, compromise scenario $T_{pd} = 20\\%$, $T_{pe} = 0$. Net advantage per franc of interest $T_s$? (in %)'), a: 15, unit: '%', xp: 6, explain: '$0.8 - 0.65 = 15\\%$' },
          { t: 'num', q: L('Folie 17 (Miller): $r_e = 10\\%$, $T_c = 34\\%$. Vorsteuerzins auf Schulden? (in %)', 'Slide 17 (Miller): $r_e = 10\\%$, $T_c = 34\\%$. Pre-tax rate on debt? (in %)'), a: 10 / 0.66, unit: '%', xp: 6, explain: '$10/0.66 = 15.15\\%$' },
          { t: 'num', q: L('… und der Wert des Eigenkapitals bei 50 Schulden (EBIT 10)?', '… and the value of equity with 50 of debt (EBIT 10)?'), a: ((10 - 50 * (0.1 / 0.66)) * 0.66) / 0.1, xp: 8, explain: L('Zinsen 7.58, EBT 2.42, Steuern 0.82, Reingewinn 1.60 → E = 16, V = 66 = $V_U$.', 'Interest 7.58, EBT 2.42, taxes 0.82, net 1.60 → E = 16, V = 66 = $V_U$.') },
          { t: 'num', q: L('Folie 27: General Mills, E/V = 0.8258, $r_e = 9.5\\%$, $r_d = 5.5\\%$, $T_c = 35\\%$. WACC? (in %)', 'Slide 27: General Mills, E/V = 0.8258, $r_e = 9.5\\%$, $r_d = 5.5\\%$, $T_c = 35\\%$. WACC? (in %)'), a: 0.8258 * 9.5 + 0.1742 * 5.5 * 0.65, unit: '%', xp: 6, explain: '$7.845 + 0.623 = 8.47\\%$' },
        ],
      },
    ],
  });
})(window.GAME);
