/* Kapitel 8 – APV oder WACC?
 * Handout 5 (Adjusted Present Value, Riskiness des Steuerschilds, Asset-Betas, WACC, Miles-Ezzell, Terminal Value) + Problem Set 6 */
(function (G) {
  const L = G.L;
  const pc = (x, d) => G.pc(x, d);
  const ann = (r, T) => (1 - (1 + r) ** -T) / r;
  // Miles-Ezzell (H5, F.32–33)
  const me = (ra, rd, Tc, Lv) => ra - Tc * rd * Lv * (1 + ra) / (1 + rd);

  // WACC in Abhängigkeit des Leverage (H5, F.33–34, F.40)
  G.registerWidget('waccLeverage', (el, st, ctx, ui) => {
    if (ctx.static) { el.append(ui.rich(L('Interaktive Grafik: WACC in Abhängigkeit des Leverage-Verhältnisses.', 'Interactive chart: WACC as a function of the leverage ratio.'))); return; }
    el.append(ui.rich(st.text));
    const ra = st.ra, rd = st.rd, Tc = st.Tc, LMAX = 0.8;
    const wacc = (x) => me(ra, rd, Tc, x);
    const re = (x) => ra + (ra - rd) * x / (1 - x); // M&M II bei stetiger Anpassung (H5, F.40)
    const NS = 'http://www.w3.org/2000/svg';
    const W = 560, H = 262, l = 50, r = 16, t = 14, b = 44;
    const ymin = Math.floor((wacc(LMAX) - 0.01) * 100) / 100, ymax = ra + 2 * (ra - ymin);
    const X = (x) => l + (x / LMAX) * (W - l - r);
    const Y = (v) => t + (1 - (v - ymin) / (ymax - ymin)) * (H - t - b);
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    const mk = (tag, attrs, txt) => { const e = document.createElementNS(NS, tag); for (const a in attrs) e.setAttribute(a, attrs[a]); if (txt) e.textContent = txt; svg.append(e); return e; };
    mk('line', { x1: l, x2: W - r, y1: H - b, y2: H - b, style: 'stroke:var(--border)' });
    mk('line', { x1: l, x2: l, y1: t, y2: H - b, style: 'stroke:var(--border)' });
    // Kurven enden am oberen Rand, statt flach weiterzulaufen
    const path = (f) => { let d = ''; for (let i = 0; i <= 100; i++) { const x = (LMAX * i) / 100; if (f(x) > ymax) break; d += (i ? 'L' : 'M') + X(x).toFixed(1) + ' ' + Y(f(x)).toFixed(1); } return d; };
    [0, 0.2, 0.4, 0.6, 0.8].forEach((x) => mk('text', { x: X(x), y: H - b + 16, 'text-anchor': 'middle', style: 'fill:var(--muted);font-size:11px' }, (x * 100).toFixed(0) + '%'));
    mk('path', { d: path(re), style: 'fill:none;stroke:var(--c-dieter);stroke-width:2;stroke-dasharray:6 4' });
    mk('text', { x: X(0.12) - 6, y: Y(re(0.12)) - 6, 'text-anchor': 'end', style: 'fill:var(--c-dieter);font-size:12px' }, 'r_e');
    [ymin, ra, ymax].forEach((v) => mk('text', { x: l - 6, y: Y(v) + 4, 'text-anchor': 'end', style: 'fill:var(--muted);font-size:11px' }, (v * 100).toFixed(0) + '%'));
    mk('line', { x1: X(0), x2: X(LMAX), y1: Y(ra), y2: Y(ra), style: 'stroke:var(--muted);stroke-dasharray:4 4' });
    mk('text', { x: X(LMAX) - 4, y: Y(ra) - 6, 'text-anchor': 'end', style: 'fill:var(--muted);font-size:12px' }, 'r_a');
    mk('path', { d: path(wacc), style: 'fill:none;stroke:var(--accent);stroke-width:2.5' });
    mk('text', { x: X(LMAX) - 4, y: Y(wacc(LMAX)) - 8, 'text-anchor': 'end', style: 'fill:var(--accent);font-size:12px' }, 'WACC = r_adj');
    mk('text', { x: (W + l) / 2, y: H - 4, 'text-anchor': 'middle', style: 'fill:var(--muted);font-size:12px' }, ui.T(L('Leverage L = D/V', 'Leverage L = D/V')));
    const gap = mk('line', { style: 'stroke:var(--c-abzug);stroke-width:2' });
    const dot = mk('circle', { r: 6, style: 'fill:var(--accent);stroke:var(--surface);stroke-width:2' });
    const range = ui.h('input', { type: 'range', min: 0, max: 80, step: 1, value: 0, 'aria-label': 'L' });
    const out = ui.h('div', { class: 'bigval', style: 'font-size:20px' });
    const sub = ui.h('div', { class: 'muted', style: 'font-size:14px' });
    const draw = () => {
      const x = Number(range.value) / 100;
      dot.setAttribute('cx', X(x)); dot.setAttribute('cy', Y(wacc(x)));
      gap.setAttribute('x1', X(x)); gap.setAttribute('x2', X(x)); gap.setAttribute('y1', Y(ra)); gap.setAttribute('y2', Y(wacc(x)));
      out.textContent = `L = ${(x * 100).toFixed(0)}% → WACC = ${G.f(wacc(x) * 100, 2)}%`;
      sub.textContent = ui.T(L(`r_a = ${G.f(ra * 100, 2)} % bleibt gleich · r_e = ${G.f(re(x) * 100, 2)} % · Abstand r_a − WACC = ${G.f((ra - wacc(x)) * 100, 2)} %-Punkte (grün)`, `r_a = ${G.f(ra * 100, 2)}% stays put · r_e = ${G.f(re(x) * 100, 2)}% · gap r_a − WACC = ${G.f((ra - wacc(x)) * 100, 2)} pp (green)`));
    };
    range.addEventListener('input', draw);
    el.append(svg, range, out, sub, ui.h('div', { class: 'actions' }, ui.continueBtn(ctx)));
    draw();
  });

  G.registerChapter({
    id: 'k8',
    nr: 8,
    title: L('APV oder WACC?', 'APV or WACC?'),
    subtitle: L('Adjusted Present Value, Riskiness des Steuerschilds, Asset-Betas, Miles-Ezzell, Terminal Value', 'Adjusted present value, riskiness of the tax shield, asset betas, Miles-Ezzell, terminal value'),
    handout: L('Handout 5 · PS6', 'Handout 5 · PS6'),
    intro: L('Haju will eine Solarfabrik in Winterthur bauen. Dieter hat dafür eine Beraterin engagiert: **Vera Wertmann**, die jedes Projekt mit derselben WACC bewertet – und jede Bewertung mit «g = 4 % für immer» abschliesst. Du sollst prüfen, ob ihre Zahlen stimmen.\n\nLernziele: APV-Grundidee, Bewertung des Steuerschilds, Riskiness des Steuerschilds und Schuldenpolitik, Asset-Betas von Vergleichsfirmen, WACC vs. $r_a$, Miles-Ezzell und Relevering, wann WACC funktioniert und wann nicht, Terminal Value und die Wahl von $g$.',
      'Haju wants to build a solar factory in Winterthur. Dieter hired a consultant for it: **Vera Wertmann**, who values every project with the same WACC – and ends every valuation with "g = 4% forever". You are to check whether her numbers hold up.\n\nLearning goals: the APV idea, valuing the tax shield, riskiness of the tax shield and debt policy, asset betas of comparable firms, WACC vs. $r_a$, Miles-Ezzell and relevering, when WACC works and when it doesn’t, terminal value and the choice of $g$.'),
    outro: L('Die Solarfabrik ist sauber bewertet: $r_a$ aus Vergleichsfirmen, Steuerschild passend zur Schuldenpolitik, WACC nur dort, wo das Leverage konstant ist – und $g = 0$, solange niemand den Business Case für ewiges Wachstum liefert. Vera Wertmann schreibt ihr Template um.', 'The solar factory is properly valued: $r_a$ from comparables, a tax shield that matches the debt policy, WACC only where leverage is constant – and $g = 0$ until someone makes the business case for eternal growth. Vera Wertmann rewrites her template.'),
    chars: {
      vera: { name: 'Vera Wertmann', role: L('Unternehmensberaterin', 'Management consultant'), icon: '💼', color: 'var(--c-hedgy)' },
    },

    formulas: [
      { id: 'apv', title: 'Adjusted Present Value', slide: 'H5 · F.3', tex: 'V_L = V_U + PV(\\text{financing side effects}), \\qquad APV = NPV + PV(\\text{financing side effects})', note: L('NPV = Wert bei reiner Eigenfinanzierung ohne jegliche Finanzierungseffekte. Finanzierungseffekte: Steuerschild, erwartete Konkurskosten, Informations- und Agency-Kosten, Emissionskosten (Bankgebühren).', 'NPV = value with all-equity financing and no financing side effects. Side effects: tax shield, expected bankruptcy costs, information and agency costs, issue costs (bankers’ fees).') },
      { id: 'apvex', after: 'k8s1', title: L('APV: Folienbeispiel', 'APV: slide example'), slide: 'H5 · F.4–5', tex: 'APV = 2.5 + 1.5 + 0.5 - 0.35 - 0.6 = 3.55', note: L('NPV $-10 + 2/0.16$, Steuerschild $3 \\times 0.5$, tiefere Konkurskosten $+0.5$, Bankgebühren 5 % von 7, Verwässerung (Lemons) 0.6.', 'NPV $-10 + 2/0.16$, tax shield $3 \\times 0.5$, lower bankruptcy costs $+0.5$, banker fees 5% of 7, dilution (lemons) 0.6.') },
      { id: 'clev', after: 'k8s2', title: L('Cash Flows mit und ohne Schulden', 'Cash flows with and without debt'), slide: 'H5 · F.7', tex: 'C_{unlev} = EBITDA(1 - T_c) + Dep \\times T_c - Capex - \\Delta W + A, \\qquad C_{lev} = C_{unlev} + I \\times T_c', note: L('Der einzige Unterschied ist der Zins-Steuerschild $I \\times T_c$. Amortisation hier nicht abzugsfähig (sonst wie Abschreibung behandeln).', 'The only difference is the interest tax shield $I \\times T_c$. Amortisation is not deductible here (otherwise treat it like depreciation).') },
      { id: 'tsgen', title: L('Barwert des Steuerschilds', 'PV of the tax shield'), slide: 'H5 · F.9', tex: 'PV(TS) = \\sum_t \\frac{I_t \\times T_c}{(1 + r_{ts})^t} = \\sum_t \\frac{r_d D_{t-1} T_c}{(1 + r_{ts})^t}', note: L('Hier ohne persönliche Steuern, also $T_s = T_c$. $r_{ts}$ hängt von der Riskiness des Steuerschilds ab. $D_{t-1}$ ist die **erwartete** Verschuldung in $t-1$.', 'Here without personal taxes, so $T_s = T_c$. $r_{ts}$ depends on the riskiness of the tax shield. $D_{t-1}$ is the **expected** debt level in $t-1$.') },
      { id: 'tsrisk', title: L('Schuldenpolitik und Riskiness des Steuerschilds', 'Debt policy and riskiness of the tax shield'), slide: 'H5 · F.11', note: L('**Fixe Schulden** (vorbestimmter Plan): Steuerschild so riskant wie die Schulden → $r_{ts} = r_d$.\n**Konstantes D/V**: Schulden schwanken mit dem Firmenwert → Steuerschild so riskant wie die Aktiven → $r_{ts} = r_a$.', '**Fixed debt** (predetermined schedule): tax shield as risky as the debt → $r_{ts} = r_d$.\n**Constant D/V**: debt moves with firm value → tax shield as risky as the assets → $r_{ts} = r_a$.') },
      { id: 'tsperm', after: 'k8s2', title: L('Steuerschild bei konstant erwarteter Schuld', 'Tax shield with constant expected debt'), slide: 'H5 · F.13', tex: 'r_{ts} = r_d:\\; PV(TS) = D T_c, \\qquad r_{ts} = r_a:\\; PV(TS) = D T_c \\frac{r_d}{r_a}', note: L('Beispiel mit $D = 3$, $T_c = 50\\%$, $r_d = 4\\%$, $r_a = 16\\%$: 1.5 vs. 0.375. Konstantes D/V macht den Steuerschild riskanter → tieferer Barwert.', 'Example with $D = 3$, $T_c = 50\\%$, $r_d = 4\\%$, $r_a = 16\\%$: 1.5 vs. 0.375. Constant D/V makes the tax shield riskier → lower PV.') },
      { id: 'betaid', title: L('Beta-Identität mit Steuerschild', 'Beta identity with tax shield'), slide: 'H5 · F.17', tex: '\\frac{V_U}{V_L}\\beta_a + \\frac{PV(TS)}{V_L}\\beta_{ts} = \\frac{E}{V_L}\\beta_e + \\frac{D}{V_L}\\beta_d', note: L('Linke Seite: Aktiven der verschuldeten Firma (operative Aktiven + Steuerschild). Rechte Seite: Eigen- und Fremdkapital.', 'Left side: assets of the levered firm (operating assets + tax shield). Right side: equity and debt.') },
      { id: 'betas1', after: 'k8s3', title: L('Asset-Beta, Szenario 1 (Steuerschild wie Schulden)', 'Asset beta, scenario 1 (tax shield like debt)'), slide: 'H5 · F.18', tex: '\\beta_a = \\frac{E}{V_L - PV(TS)}\\beta_e + \\frac{D - PV(TS)}{V_L - PV(TS)}\\beta_d \\;\\overset{PV(TS) = D T_c}{=}\\; \\frac{E}{V_L - D T_c}\\beta_e + \\frac{D(1 - T_c)}{V_L - D T_c}\\beta_d', note: L('Die «klassische» Formel gilt nur bei permanenten Schulden $D$.', 'The "classical" formula only holds with permanent debt $D$.') },
      { id: 'betas2', after: 'k8s3', title: L('Asset-Beta, Szenario 2 (Steuerschild wie Aktiven)', 'Asset beta, scenario 2 (tax shield like assets)'), slide: 'H5 · F.19', tex: '\\beta_a = \\frac{E}{V_L}\\beta_e + \\frac{D}{V_L}\\beta_d', note: L('Dieselbe Formel wie bei M&M ohne Steuern. Beispiel ($\\beta_e = 2$, E 60, D 40, $\\beta_d = 0$, $T_c = 50\\%$): Szenario 1 → 1.5, Szenario 2 → 1.2.', 'The same formula as under M&M without taxes. Example ($\\beta_e = 2$, E 60, D 40, $\\beta_d = 0$, $T_c = 50\\%$): scenario 1 → 1.5, scenario 2 → 1.2.') },
      { id: 'racapm', after: 'k8s3', title: L('All-Equity-Kapitalkosten via CAPM', 'All-equity cost of capital via CAPM'), slide: 'H5 · F.15, 21', tex: 'r_a = r_f + \\beta_a (r_m - r_f)', note: L('$\\beta_a$ aus (dem Durchschnitt) vergleichbarer Firmen schätzen. Das Ergebnis hängt davon ab, welche Riskiness man für deren Steuerschild annimmt: 16 % vs. 13.6 % im Beispiel.', 'Estimate $\\beta_a$ from (the average of) comparable firms. The result depends on the riskiness assumed for their tax shield: 16% vs. 13.6% in the example.') },
      { id: 'apvtwo', after: 'k8s4', title: L('Zwei Annahmen, zwei Wirkungen', 'Two assumptions, two effects'), slide: 'H5 · F.22–25', note: L('Riskiness des Steuerschilds der **Vergleichsfirma** → beeinflusst $\\beta_a$, $r_a$ und damit den NPV.\nRiskiness des Steuerschilds des **neuen Projekts** → beeinflusst nur PV(TS).\nFolienwerte: Basisfall APV 4; Projekt-TS wie Aktiven 2.875; Vergleichs-TS wie Aktiven 6.21.', 'Riskiness of the **comparable firm’s** tax shield → affects $\\beta_a$, $r_a$ and thus the NPV.\nRiskiness of the **new project’s** tax shield → affects only PV(TS).\nSlide values: base case APV 4; project TS like assets 2.875; comparable TS like assets 6.21.') },
      { id: 'waccsens', title: L('WACC ist leverage-sensitiv', 'WACC is sensitive to leverage'), slide: 'H5 · F.27–28', tex: 'V_L = \\sum_t \\frac{C_t}{(1 + r_a)^t} + PV(TS) = \\sum_t \\frac{C_t}{(1 + WACC)^t} \\;\\Rightarrow\\; WACC < r_a \\text{ falls } PV(TS) > 0', note: L('Alles, was PV(TS) erhöht, senkt die WACC. Darum ist die WACC einer Vergleichsfirma nicht einfach auf ein Projekt mit anderem Leverage übertragbar (Beispiel: 12.8 % → 5.625 statt 4).', 'Anything that increases PV(TS) must decrease WACC. So a comparable’s WACC cannot simply be applied to a project with different leverage (example: 12.8% → 5.625 instead of 4).') },
      { id: 'mezzell', title: L('Miles-Ezzell (konstantes D/V)', 'Miles-Ezzell (constant D/V)'), slide: 'H5 · F.32–34', tex: 'r_{adj} = r_a - T_c\\, r_d\\, L \\left(\\frac{1 + r_a}{1 + r_d}\\right) = WACC, \\qquad APV = -I + \\sum_t \\frac{C_t}{(1 + r_{adj})^t}', note: L('$L = D/V$ wird jedes Jahr wiederhergestellt. Der erste Steuerschild ist mit $r_d$ diskontiert, alle späteren mit $r_a$. Gilt für jede Laufzeit.', '$L = D/V$ is restored every year. The first tax shield is discounted at $r_d$, all later ones at $r_a$. Holds for any maturity.') },
      { id: 'mecont', after: 'k8s6', title: L('Miles-Ezzell bei stetiger Anpassung', 'Miles-Ezzell with continuous rebalancing'), slide: 'H5 · F.33, 39–40', tex: 'r_{adj} = r_a - T_c\\, r_d\\, L, \\qquad r_a = (1 - L)\\,r_e + L\\,r_d, \\qquad r_a - WACC = L\\,r_d\\,T_c', note: L('Näherung, die in der Praxis oft reicht (PS6 Q4: 9.05 % statt exakt 9.03 %).', 'An approximation that often suffices in practice (PS6 Q4: 9.05% instead of exactly 9.03%).') },
      { id: 'radjder', after: 'k8s6', title: L('Herleitung: WACC = r_adj', 'Derivation: WACC = r_adj'), slide: 'H5 · F.34', tex: '(1 + r_e)E_0 = C_1 + T_c r_d L V_0 - r_d L V_0 + V_1 - L V_0 \\;\\Rightarrow\\; r_{adj} = (1 - L)\\,r_e + L\\,r_d(1 - T_c)', note: L('Erwartete Rendite des Eigenkapitals = Cash Flow + Steuerschild − Zins + Wert nächste Periode − Rückzahlung. Durch $V_0$ teilen, $E_0 = (1 - L)V_0$ einsetzen.', 'Expected return to equity = cash flow + tax shield − interest + next-period value − repayment. Divide by $V_0$, substitute $E_0 = (1 - L)V_0$.') },
      { id: 'relever', title: L('WACC relevern mit Miles-Ezzell', 'Relevering WACC with Miles-Ezzell'), slide: 'H5 · F.35', tex: 'r_a = \\frac{WACC_{comp}(1 + r_d) + T_c r_d L_{comp}}{1 + r_d - T_c r_d L_{comp}}, \\qquad WACC_{new} = r_a - T_c r_d L_{new}\\left(\\frac{1 + r_a}{1 + r_d}\\right)', note: L('Schritt 1: $r_a$ aus der WACC der Vergleichsfirma zurückrechnen. Schritt 2: mit dem Leverage des neuen Projekts wieder einsetzen. Beispiele: 13.67 %, dann 13.16 % bei $L_{new} = 23.22\\%$.', 'Step 1: back out $r_a$ from the comparable’s WACC. Step 2: plug it back in with the new project’s leverage. Examples: 13.67%, then 13.16% at $L_{new} = 23.22\\%$.') },
      { id: 'releverapx', after: 'k8s7', title: L('Relevern mit der Näherung', 'Relevering with the approximation'), slide: 'H5 · F.39, 41–42', tex: 'r_a = WACC_{old} + T_c r_d L_{old}, \\qquad WACC_{new} = r_a - T_c r_d L_{new}', note: L('General Mills ($r_a = 8.8\\%$, $r_d = 5.5\\%$, $T_c = 35\\%$): L = 0 → 8.80 %, 17.42 % → 8.47 %, 30 % → 8.22 %, 50 % → 7.84 %.', 'General Mills ($r_a = 8.8\\%$, $r_d = 5.5\\%$, $T_c = 35\\%$): L = 0 → 8.80%, 17.42% → 8.47%, 30% → 8.22%, 50% → 7.84%.') },
      { id: 'waccuse', title: L('Wann WACC nützt – und wann nicht', 'When WACC is useful – and when not'), slide: 'H5 · F.43', note: L('**Nützlich:** wenn das Leverage-Verhältnis des Projekts über die Zeit konstant ist – besonders, wenn es dem der Vergleichsfirma entspricht.\n**Nicht nützlich:** permanente fixe Schulden bei wachsendem Cash Flow (Leverage sinkt), **LBO** (Leverage anfangs sehr hoch, sinkt mit der Tilgung). Dann müsste man jedes Jahr eine neue WACC berechnen → besser APV (Zwei-Schritt-Verfahren).', '**Useful:** when the project’s leverage ratio is constant over time – especially if it matches the comparable’s.\n**Not useful:** permanent fixed debt with growing cash flow (leverage falls), **LBO** (leverage very high initially, falling as debt is repaid). Then you would need a new WACC every year → better APV (two-step procedure).') },
      { id: 'tv', title: 'Terminal Value', slide: 'H5 · F.44', tex: 'TV_T = \\frac{C_{T+1}}{WACC - g}, \\qquad PV(TV) = \\frac{PV(C_T)(1 + g)}{WACC - g}', note: L('Gordon-Wachstumsmodell (bei konstantem D/V). Das meistgenutzte Verfahren unter Praktikern.', 'Gordon growth model (with constant D/V). The method practitioners use most.') },
      { id: 'gchoice', after: 'k8s8', title: L('Welches g?', 'Which g?'), slide: 'H5 · F.45–46', note: L('Umfrage (Mukhlynina & Nyborg 2020): am häufigsten 2 %, Inflation oder BIP-Wachstum. Aber: Wachstum braucht Investitionen. $g > 0$ heisst implizit **ROIC > WACC für immer**, also ewig positive NPV-Investitionen. Ohne Business Case ist $g = 0$ oft die vernünftigste Annahme.', 'Survey (Mukhlynina & Nyborg 2020): most common are 2%, inflation or GDP growth. But growth requires investment. $g > 0$ implicitly means **ROIC > WACC forever**, i.e. positive-NPV investments indefinitely. Without a business case, $g = 0$ is often the most reasonable assumption.') },
      { id: 'tsfixedtv', after: 'k8n1', title: L('Steuerschild-Terminal-Value bei fixen Schulden', 'Tax-shield terminal value with fixed debt'), slide: 'H5 · F.8', tex: 'PV(TS_{TV}) = \\frac{PV(TS_T)}{r_d}', note: L('Bei fixer Schuld wächst der Steuerschild nicht mit $g$ – im Worksheet bleibt er bei 2 660, egal ob $g$ = 0, 2 oder 4 %.', 'With fixed debt the tax shield does not grow with $g$ – in the worksheet it stays at 2,660 whether $g$ is 0, 2 or 4%.') },
    ],

    cards: [
      { id: 'k8c1', after: 'k8s1', q: L('NPV 1.2, Schulden 4 (permanent), $T_c = 25\\%$, Emissionskosten 0.3. APV?', 'NPV 1.2, debt 4 (permanent), $T_c = 25\\%$, issue costs 0.3. APV?'), a: 1.9, explain: '$1.2 + 4 \\times 0.25 - 0.3 = 1.9$' },
      { id: 'k8c2', after: 'k8s2', q: L('Die Firma hält D/V konstant. Mit welchem Satz diskontierst du den Steuerschild?', 'The firm keeps D/V constant. At which rate do you discount the tax shield?'), options: [{ text: L('$r_a$ – die Schulden schwanken mit dem Firmenwert', '$r_a$ – debt moves with firm value'), ok: true }, { text: L('$r_d$ – der Schild ist so riskant wie die Zinsen', '$r_d$ – the shield is as risky as the interest'), ok: false }, { text: L('$r_e$ – der Schild fliesst an die Aktionäre', '$r_e$ – the shield accrues to shareholders'), ok: false }] },
      { id: 'k8c3', after: 'k8s2', q: L('Permanente Schuld 10, $T_c = 30\\%$, $r_d = 5\\%$, $r_a = 10\\%$, Steuerschild so riskant wie die Aktiven. PV(TS)?', 'Permanent debt 10, $T_c = 30\\%$, $r_d = 5\\%$, $r_a = 10\\%$, tax shield as risky as the assets. PV(TS)?'), a: 1.5, explain: '$10 \\times 0.3 \\times 0.05/0.10 = 1.5$' },
      { id: 'k8c4', after: 'k8s3', q: L('Vergleichsfirma: $\\beta_e = 1.5$, E 80, D 20, $\\beta_d = 0$. Steuerschild wie Aktiven. $\\beta_a$?', 'Comparable: $\\beta_e = 1.5$, E 80, D 20, $\\beta_d = 0$. Tax shield like assets. $\\beta_a$?'), a: 1.2, explain: '$0.8 \\times 1.5 = 1.2$' },
      { id: 'k8c5', after: 'k8s5', q: L('Warum darf man die WACC einer Vergleichsfirma nicht einfach für ein Projekt mit tieferem Leverage brauchen?', 'Why can’t you simply use a comparable’s WACC for a project with lower leverage?'), options: [{ text: L('Ihre WACC enthält einen grösseren Steuerschild – das Projekt würde überbewertet', 'Its WACC embeds a bigger tax shield – the project would be overvalued'), ok: true }, { text: L('Ihre WACC enthält ein höheres $r_e$ – das Projekt würde unterbewertet', 'Its WACC embeds a higher $r_e$ – the project would be undervalued'), ok: false }, { text: L('Man darf schon – unter M&M ist die WACC unabhängig vom Leverage', 'You may – under M&M the WACC is independent of leverage'), ok: false }] },
      { id: 'k8c6', after: 'k8s6', q: L('Näherung: $r_a = 10\\%$, $r_d = 5\\%$, $T_c = 20\\%$, L = 40 %. WACC? (in %)', 'Approximation: $r_a = 10\\%$, $r_d = 5\\%$, $T_c = 20\\%$, L = 40%. WACC? (in %)'), a: 9.6, unit: '%', explain: '$10\\% - 0.2 \\times 5\\% \\times 0.4 = 9.6\\%$' },
      { id: 'k8c7', after: 'k8s7', q: L('Für welche Bewertung ist die WACC **am wenigsten** geeignet?', 'For which valuation is WACC **least** suitable?'), options: [{ text: L('Leveraged Buyout mit sinkender Verschuldung', 'Leveraged buyout with declining leverage'), ok: true }, { text: L('Projekt mit konstantem D/V wie die Vergleichsfirma', 'Project with constant D/V like the comparable'), ok: false }, { text: L('Firma mit hohem, aber konstantem D/V von 60 %', 'Firm with a high but constant D/V of 60%'), ok: false }, { text: L('Projekt mit wachsenden Cash Flows und konstantem D/V', 'Project with growing cash flows and constant D/V'), ok: false }] },
      { id: 'k8c8', after: 'k8s8', q: L('Cash Flow im Jahr 6 = 105, WACC 9 %, g = 5 %. Terminal Value im Jahr 5?', 'Cash flow in year 6 = 105, WACC 9%, g = 5%. Terminal value in year 5?'), a: 2625, dec: 0, explain: '$105/(0.09 - 0.05) = 2625$' },
      { id: 'k8c9', after: 'k8s8', q: L('Was nimmt man implizit an, wenn man $g > 0$ für immer ansetzt?', 'What do you implicitly assume when you use $g > 0$ forever?'), options: [{ text: L('Dass die Firma für immer Investitionen mit ROIC > WACC findet', 'That the firm finds investments with ROIC > WACC forever'), ok: true }, { text: L('Dass die Firma für immer schneller wächst als die Inflation', 'That the firm grows faster than inflation forever'), ok: false }, { text: L('Dass die Firma ihre Gewinne für immer voll ausschüttet', 'That the firm pays out all its earnings forever'), ok: false }] },
    ],

    scenes: [
      {
        id: 'k8s1', title: L('Die Beraterin', 'The consultant'), kind: 'story', minutes: 10,
        blurb: L('APV = NPV + Finanzierungseffekte', 'APV = NPV + financing side effects'),
        params: (R) => {
          const I = R.pick([8, 10, 12]), ra = R.pick([0.12, 0.16]);
          return { I, ra, C: +(I * R.pick([0.2, 0.22, 0.25])).toFixed(2), D: R.pick([2, 3, 4]), Tc: R.pick([0.3, 0.5]), bk: R.pick([0.3, 0.5]), dil: R.pick([0.4, 0.6]) };
        },
        steps: [
          { t: 'narr', text: L('Sitzungszimmer, 9 Uhr. Auf dem Tisch: Gipfeli und eine 140-seitige Präsentation mit dem Titel «Projekt Sonnenschein».', 'Meeting room, 9 a.m. On the table: croissants and a 140-page deck titled "Project Sunshine".') },
          { t: 'say', who: 'dieter', text: L('Darf ich vorstellen: Vera Wertmann. Sie hat schon 300 Firmen bewertet. Mit **einem** Diskontsatz!', 'May I introduce: Vera Wertmann. She has valued 300 firms. With **one** discount rate!') },
          { t: 'say', who: 'vera', text: L('Eine WACC, ein Excel, fertig. Finanzierung ist Detailarbeit.', 'One WACC, one Excel, done. Financing is a detail.') },
          { t: 'say', who: 'modi', text: L('Ein Detail? Wir haben ein ganzes Theorem darüber geschrieben, **wann** Finanzierung egal ist. Hier ist sie es nicht.', 'A detail? We wrote an entire theorem about **when** financing doesn’t matter. Here it does.') },
          {
            t: 'concept', title: L('Adjusted Present Value: die Grundidee', 'Adjusted present value: the general idea'), slide: L('H5 · Folie 3', 'H5 · slide 3'), unlock: 'apv',
            body: L('Der Wert einer verschuldeten Firma ist der Wert der unverschuldeten Firma plus der Barwert aller **Finanzierungseffekte**: Steuerschild, erwartete Konkurskosten, Informations- und Agency-Kosten, Emissionskosten (Bankgebühren). Analog für ein Projekt:', 'The value of a levered firm equals the value of the unlevered firm plus the PV of all **financing side effects**: the tax shield, expected bankruptcy costs, information and agency costs, issue costs (bankers’ fees). Analogously for a project:'),
            tex: 'APV = NPV + PV(\\text{financing side effects})',
            after: L('Der NPV ist der Wert nach Investitionskosten **bei reiner Eigenfinanzierung** – ohne irgendwelche Finanzierungseffekte. Erst bewerten, dann finanzieren: das **Zwei-Schritt-Verfahren**.', 'The NPV is the value net of investment costs **assuming all-equity financing** – without any financing side effects. Value first, then finance: the **two-step procedure**.'),
          },
          {
            t: 'num', q: (p) => L(`Projekt Sonnenschein: Investition ${p.I} Mio., danach ${G.n(p.C)} Mio. pro Jahr für immer (nach Firmensteuern, eigenfinanziert), $r_a = ${pc(p.ra)}$. NPV? (Mio.)`, `Project Sunshine: investment ${p.I}m, then ${G.n(p.C)}m per year forever (after corporate tax, all-equity), $r_a = ${pc(p.ra)}$. NPV? (m)`),
            a: (p) => -p.I + p.C / p.ra, xp: 8,
            mistakes: [{ a: (p) => p.C / p.ra, fb: L('Die Investition fehlt noch.', 'The investment is still missing.') }],
            explain: (p) => `$-${p.I} + ${G.n(p.C)}/${G.n(p.ra, 2)} = ${G.n(-p.I + p.C / p.ra)}$`,
          },
          {
            t: 'concept', title: L('Die Finanzierungseffekte', 'The financing side effects'), slide: L('H5 · Folien 4–5', 'H5 · slides 4–5'),
            body: (p) => L(`• Das Projekt erlaubt zusätzliche Schulden von **${p.D} Mio.**, fix für immer. Annahme: Der Steuerschild ist so riskant wie die Schulden → $PV(TS) = D \\times T_c$ ($T_c = ${pc(p.Tc)}$, keine persönlichen Steuern).\n• Das Projekt diversifiziert – die erwarteten Konkurskosten sinken um **${G.n(p.bk, 1)} Mio.** (Barwert).\n• Der Rest, ${p.I - p.D} Mio., kommt aus einer Kapitalerhöhung: **5 %** Bankgebühren und **${G.n(p.dil, 1)} Mio.** Verwässerungskosten (Lemons-Problem aus Kapitel 7).`, `• The project allows additional borrowing of **${p.D}m**, fixed in perpetuity. Assumption: the tax shield is as risky as the debt → $PV(TS) = D \\times T_c$ ($T_c = ${pc(p.Tc)}$, no personal taxes).\n• The project diversifies – expected bankruptcy costs fall by **${G.n(p.bk, 1)}m** (PV).\n• The remaining ${p.I - p.D}m comes from an equity issue: **5%** bankers’ fees and **${G.n(p.dil, 1)}m** dilution costs (lemons problem from chapter 7).`),
          },
          {
            t: 'num', q: L('PV(Steuerschild)? (Mio.)', 'PV(tax shield)? (m)'),
            a: (p) => p.D * p.Tc, xp: 6, explain: (p) => `$${p.D} \\times ${G.n(p.Tc, 1)} = ${G.n(p.D * p.Tc)}$`,
          },
          {
            t: 'num', q: L('Bankgebühren der Kapitalerhöhung? (Mio.)', 'Bankers’ fees on the equity issue? (m)'),
            a: (p) => 0.05 * (p.I - p.D), xp: 6,
            mistakes: [{ a: (p) => 0.05 * p.I, fb: L('Die Gebühren fallen nur auf den **Aktien**-Teil an, nicht auf die ganze Investition.', 'The fees apply only to the **equity** part, not the whole investment.') }],
            explain: (p) => `$5\\% \\times ${p.I - p.D} = ${G.n(0.05 * (p.I - p.D))}$`,
          },
          {
            t: 'num', q: L('APV des Projekts? (Mio.)', 'APV of the project? (m)'),
            a: (p) => -p.I + p.C / p.ra + p.D * p.Tc + p.bk - 0.05 * (p.I - p.D) - p.dil, xp: 12,
            mistakes: [{ a: (p) => -p.I + p.C / p.ra + p.D * p.Tc - p.bk - 0.05 * (p.I - p.D) - p.dil, fb: L('Tiefere Konkurskosten sind ein **Vorteil** – mit Plus.', 'Lower bankruptcy costs are a **benefit** – add them.') }],
            explain: (p) => `$APV = ${G.n(-p.I + p.C / p.ra)} + ${G.n(p.D * p.Tc)} + ${G.n(p.bk)} - ${G.n(0.05 * (p.I - p.D))} - ${G.n(p.dil)} = ${G.n(-p.I + p.C / p.ra + p.D * p.Tc + p.bk - 0.05 * (p.I - p.D) - p.dil)}$`,
          },
          {
            t: 'worked', title: L('Folienbeispiel', 'Slide example'), slide: L('H5 · Folien 4–5', 'H5 · slides 4–5'),
            steps: [
              L('Investition 10, Cash Flow 2 ewig, $r_a = 16\\%$, $T_c = 50\\%$: $NPV = -10 + 2/0.16 = 2.5$', 'Investment 10, cash flow 2 forever, $r_a = 16\\%$, $T_c = 50\\%$: $NPV = -10 + 2/0.16 = 2.5$'),
              L('Steuerschild $3 \\times 0.5 = 1.5$, Konkurskosten $+0.5$, Bankgebühren $5\\% \\times 7 = 0.35$, Verwässerung 0.6', 'Tax shield $3 \\times 0.5 = 1.5$, bankruptcy costs $+0.5$, bankers’ fees $5\\% \\times 7 = 0.35$, dilution 0.6'),
              '$APV = 2.5 + 1.5 + 0.5 - 0.35 - 0.6 = 3.55$',
            ],
          },
          { t: 'say', who: 'vera', text: L('Hübsch. Aber in meinem Excel steckt das alles schon in der WACC.', 'Cute. But in my Excel all of that is already in the WACC.') },
          { t: 'say', who: 'miller', text: L('Nur der Steuerschild – und auch der nur unter einer bestimmten Schuldenpolitik. Das schauen wir uns an.', 'Only the tax shield – and only under a particular debt policy. Let’s look at that.') },
          { t: 'effect', text: L('Erstes APV berechnet.', 'First APV computed.'), effect: { trust: 2, xp: 6 } },
        ],
      },

      {
        id: 'k8s2', title: L('Wie riskant ist der Steuerschild?', 'How risky is the tax shield?'), kind: 'story', minutes: 12,
        blurb: L('Zins-Steuerschild, fixe Schulden vs. konstantes D/V', 'Interest tax shield, fixed debt vs. constant D/V'),
        params: (R) => ({ D: R.pick([3, 5, 8]), Tc: R.pick([0.3, 0.5]), rd: R.pick([0.04, 0.05]), ra: R.pick([0.12, 0.16]), Lv: R.pick([0.3, 0.4]) }),
        steps: [
          {
            t: 'concept', title: L('Woher kommt der Steuerschild?', 'Where does the tax shield come from?'), slide: L('H5 · Folie 7', 'H5 · slide 7'),
            body: L('Cash Flow für die Kapitalgeber = EBITDA − Abschreibungen − Steuern auf (EBITDA − Dep − **Zinsen**) + Abschreibungen − Capex − Zunahme Working Capital + Erlöse aus Anlageverkäufen nach Steuern. In Formeln:', 'Cash flow available for capital payments = EBITDA − depreciation − taxes on (EBITDA − Dep − **interest**) + depreciation − capex − increase in working capital + after-tax proceeds from asset sales. In notation:'),
            tex: 'C_{lev} = EBITDA(1 - T_c) + Dep \\times T_c + I \\times T_c - Capex - \\Delta W + A',
          },
          {
            t: 'choice', q: L('Was ist der Unterschied zwischen $C_{lev}$ und $C_{unlev}$?', 'What is the difference between $C_{lev}$ and $C_{unlev}$?'),
            options: [
              { text: L('Der Zins-Steuerschild $I \\times T_c$', 'The interest tax shield $I \\times T_c$'), ok: true },
              { text: L('Die Zinszahlung $I$ an die Gläubiger', 'The interest payment $I$ to creditors'), ok: false, fb: L('Die Zinsen selbst gehen an die Gläubiger – sie sind Teil des Cash Flows für **alle** Kapitalgeber. Der Unterschied ist nur die Steuerersparnis.', 'The interest itself goes to creditors – it is part of the cash flow to **all** capital providers. The difference is only the tax saving.') },
              { text: L('Der Abschreibungs-Steuerschild $Dep \\times T_c$', 'The depreciation tax shield $Dep \\times T_c$'), ok: false, fb: L('Der ist in beiden Varianten drin (Kapitel 5).', 'That is in both versions (chapter 5).') },
            ],
            explain: L('Darum der APV-Ansatz: Cash Flows **ohne** Zins-Steuerschild mit $r_a$ diskontieren, den Steuerschild separat bewerten.', 'Hence the APV approach: discount cash flows **without** the interest tax shield at $r_a$, value the tax shield separately.'),
          },
          {
            t: 'concept', title: L('Zwei Extremfälle', 'Two extreme cases'), slide: L('H5 · Folien 9–11', 'H5 · slides 9–11'), unlock: 'tsgen',
            body: L('Ohne persönliche Steuern ist $T_s = T_c$. Der Diskontsatz $r_{ts}$ hängt von der **Riskiness** des Steuerschilds ab – und die hängt von der **Schuldenpolitik** ab:\n• **Fixe Schulden** (Plan steht fest): Steuerschild so riskant wie die Schulden → $r_{ts} = r_d$.\n• **Konstantes D/V**: Steigt der Firmenwert, nimmt die Firma mehr Schulden auf, sinkt er, zahlt sie zurück. Die künftigen Schulden – und Steuerschilde – schwanken mit den Aktiven → $r_{ts} = r_a$.', 'Without personal taxes, $T_s = T_c$. The discount rate $r_{ts}$ depends on the **riskiness** of the tax shield – which depends on the **debt policy**:\n• **Fixed debt** (schedule set in advance): tax shield as risky as the debt → $r_{ts} = r_d$.\n• **Constant D/V**: if firm value rises, the firm borrows more; if it falls, it repays. Future debt – and tax shields – move with the assets → $r_{ts} = r_a$.'),
            tex: 'PV(TS) = \\sum_{t=1}^{\\infty} \\frac{r_d \\times D_{t-1} \\times T_c}{(1 + r_{ts})^t}',
          },
          {
            t: 'num', q: (p) => L(`Binomialbaum (Folie 12): Aktiven 100 heute, im nächsten Jahr 115 (gut) oder 85 (schlecht). Die Firma hält D/V = ${pc(p.Lv)}. Wie hoch sind die Schulden im **guten** Zustand?`, `Binomial tree (slide 12): assets 100 today, next year 115 (good) or 85 (bad). The firm keeps D/V = ${pc(p.Lv)}. What is the debt in the **good** state?`),
            a: (p) => p.Lv * 115, xp: 6,
            explain: (p) => L(`$${G.n(p.Lv, 1)} \\times 115 = ${G.n(p.Lv * 115)}$, im schlechten Zustand $${G.n(p.Lv * 85)}$. Erwartet: $${G.n(p.Lv * 100)}$ – gleich viel wie bei fixen Schulden, aber **riskant**.`, `$${G.n(p.Lv, 1)} \\times 115 = ${G.n(p.Lv * 115)}$, in the bad state $${G.n(p.Lv * 85)}$. Expected: $${G.n(p.Lv * 100)}$ – the same as with fixed debt, but **risky**.`),
          },
          {
            t: 'concept', title: L('Konstant erwartete Schuld $D$ für immer', 'Constant expected debt $D$ forever'), slide: L('H5 · Folie 13', 'H5 · slide 13'), unlock: 'tsrisk',
            body: L('Ist die **erwartete** Schuld permanent $D$, vereinfacht sich die Summe zu einer ewigen Rente $r_d D T_c / r_{ts}$:', 'If **expected** debt is permanently $D$, the sum simplifies to a perpetuity $r_d D T_c / r_{ts}$:'),
            tex: 'r_{ts} = r_d:\\; PV(TS) = \\frac{r_d D T_c}{r_d} = D\\,T_c, \\qquad r_{ts} = r_a:\\; PV(TS) = D\\,T_c\\,\\frac{r_d}{r_a}',
          },
          {
            t: 'num', q: (p) => L(`Erwartete Schuld ${p.D} Mio. für immer, $T_c = ${pc(p.Tc)}$, $r_d = ${pc(p.rd)}$, $r_a = ${pc(p.ra)}$. PV(TS) bei **fixen** Schulden? (Mio.)`, `Expected debt ${p.D}m forever, $T_c = ${pc(p.Tc)}$, $r_d = ${pc(p.rd)}$, $r_a = ${pc(p.ra)}$. PV(TS) with **fixed** debt? (m)`),
            a: (p) => p.D * p.Tc, xp: 6, explain: (p) => `$${p.D} \\times ${G.n(p.Tc, 1)} = ${G.n(p.D * p.Tc)}$`,
          },
          {
            t: 'num', q: L('Und bei **konstantem D/V**? (Mio.)', 'And with **constant D/V**? (m)'),
            a: (p) => p.D * p.Tc * p.rd / p.ra, xp: 10, dec: 3,
            mistakes: [{ a: (p) => p.D * p.Tc * p.ra / p.rd, fb: L('Umgekehrt: Der Zins $r_d$ steht im Zähler (Steuerschild pro Jahr), $r_a$ im Nenner (Diskontsatz).', 'The other way round: $r_d$ goes in the numerator (annual tax shield), $r_a$ in the denominator (discount rate).') }],
            explain: (p) => `$${p.D} \\times ${G.n(p.Tc, 1)} \\times \\frac{${G.n(p.rd, 2)}}{${G.n(p.ra, 2)}} = ${G.n(p.D * p.Tc * p.rd / p.ra, 3)}$`,
          },
          {
            t: 'choice', q: L('Warum ist der Steuerschild bei konstantem D/V weniger wert, obwohl die **erwartete** Schuld gleich ist?', 'Why is the tax shield worth less under constant D/V even though **expected** debt is the same?'),
            options: [
              { text: L('Er schwankt mit den Aktiven und wird mit dem höheren $r_a$ diskontiert.', 'It moves with the assets and is discounted at the higher $r_a$.'), ok: true },
              { text: L('Weil die Schulden selbst riskant werden und $r_d$ dadurch steigt.', 'Because the debt itself becomes risky, which raises $r_d$.'), ok: false, fb: L('Die Schulden bleiben risikolos – riskant ist die **Höhe** der künftigen Schulden und damit der Steuerschild.', 'The debt stays risk-free – what is risky is the **level** of future debt and hence the tax shield.') },
              { text: L('Weil die Firma bei konstantem D/V weniger Zinsen zahlt.', 'Because the firm pays less interest under constant D/V.'), ok: false, fb: L('Die **erwarteten** Zinsen sind gleich. Der Unterschied liegt nur im Risiko.', 'The **expected** interest is the same. The difference lies only in risk.') },
            ],
          },
          { t: 'say', who: 'vera', text: L('Und welche Schuldenpolitik hat Haju?', 'And which debt policy does Haju have?') },
          { t: 'say', who: 'kredit', text: L('Die Bank hat uns eine fixe Tranche angeboten. Aber Dieter will «immer etwa 30 % Schulden».', 'The bank offered us a fixed tranche. But Dieter wants "always around 30% debt".') },
          { t: 'effect', text: L('Schuldenpolitik ↔ Riskiness des Steuerschilds verstanden.', 'Debt policy ↔ riskiness of the tax shield understood.'), effect: { trust: 2, xp: 6 } },
        ],
      },

      {
        id: 'k8s3', title: L('Die Vergleichsfirma', 'The comparable firm'), kind: 'story', minutes: 14,
        blurb: L('Asset-Betas aus verschuldeten Vergleichsfirmen, zwei Szenarien', 'Asset betas from levered comparables, two scenarios'),
        params: (R) => ({ be: R.pick([1.5, 2, 2.5]), E: R.pick([60, 70, 75]), Tc: R.pick([0.3, 0.5]), rf: 0.04, mrp: 0.08 }),
        steps: [
          { t: 'narr', text: L('Für die Solarfabrik braucht ihr $r_a$. Haju hat keine Solar-Erfahrung – also sucht ihr eine börsenkotierte **Vergleichsfirma**: SunnyPanels AG.', 'For the solar factory you need $r_a$. Haju has no solar experience – so you look for a listed **comparable firm**: SunnyPanels AG.') },
          {
            t: 'concept', title: L('Asset-Beta und Steuerschild', 'Asset beta and tax shield'), slide: L('H5 · Folien 15–17', 'H5 · slides 15–17'), unlock: 'betaid',
            body: L('Für $r_a$ brauchen wir das **Asset-Beta** $\\beta_a$ und dann das CAPM. Problem: Vergleichsfirmen sind meist verschuldet. Ihre Bilanz hat auf der Aktivseite die operativen Aktiven ($\\beta_a$) **und** den Steuerschild ($\\beta_{ts}$):', 'For $r_a$ we need the **asset beta** $\\beta_a$ and then the CAPM. Problem: comparables are usually levered. Their balance sheet has the operating assets ($\\beta_a$) **and** the tax shield ($\\beta_{ts}$) on the asset side:'),
            tex: '\\frac{V_U}{V_L}\\beta_a + \\frac{PV(TS)}{V_L}\\beta_{ts} = \\frac{E}{V_L}\\beta_e + \\frac{D}{V_L}\\beta_d, \\qquad V_L = V_U + PV(TS)',
          },
          {
            t: 'worked', title: L('Zwei Szenarien', 'Two scenarios'), slide: L('H5 · Folien 18–19', 'H5 · slides 18–19'),
            steps: [
              L('**Szenario 1:** Steuerschild der Vergleichsfirma so riskant wie ihre Schulden, $\\beta_{ts} = \\beta_d$. Mal $V_L$: $V_U\\beta_a + PV(TS)\\beta_d = E\\beta_e + D\\beta_d$.', '**Scenario 1:** the comparable’s tax shield as risky as its debt, $\\beta_{ts} = \\beta_d$. Multiply by $V_L$: $V_U\\beta_a + PV(TS)\\beta_d = E\\beta_e + D\\beta_d$.'),
              L('Mit permanenten Schulden, $PV(TS) = D T_c$, folgt die klassische Formel: $\\beta_a = \\frac{E}{V_L - D T_c}\\beta_e + \\frac{D(1 - T_c)}{V_L - D T_c}\\beta_d$', 'With permanent debt, $PV(TS) = D T_c$, the classical formula follows: $\\beta_a = \\frac{E}{V_L - D T_c}\\beta_e + \\frac{D(1 - T_c)}{V_L - D T_c}\\beta_d$'),
              L('**Szenario 2:** Steuerschild so riskant wie die Aktiven, $\\beta_{ts} = \\beta_a$: $\\frac{V_U + PV(TS)}{V_L}\\beta_a = \\ldots$ → $\\beta_a = \\frac{E}{V_L}\\beta_e + \\frac{D}{V_L}\\beta_d$ – dieselbe Formel wie bei M&M ohne Steuern!', '**Scenario 2:** tax shield as risky as the assets, $\\beta_{ts} = \\beta_a$: $\\frac{V_U + PV(TS)}{V_L}\\beta_a = \\ldots$ → $\\beta_a = \\frac{E}{V_L}\\beta_e + \\frac{D}{V_L}\\beta_d$ – the same formula as under M&M without taxes!'),
            ],
          },
          {
            t: 'num', q: (p) => L(`SunnyPanels: $\\beta_e = ${G.n(p.be, 1)}$, E = ${p.E}, D = ${100 - p.E}, $\\beta_d = 0$, $T_c = ${pc(p.Tc)}$. **Szenario 1** (Steuerschild wie Schulden, permanente Schuld). $\\beta_a$?`, `SunnyPanels: $\\beta_e = ${G.n(p.be, 1)}$, E = ${p.E}, D = ${100 - p.E}, $\\beta_d = 0$, $T_c = ${pc(p.Tc)}$. **Scenario 1** (tax shield like debt, permanent debt). $\\beta_a$?`),
            a: (p) => p.E / (100 - (100 - p.E) * p.Tc) * p.be, xp: 10, dec: 3,
            mistakes: [{ a: (p) => p.E / 100 * p.be, fb: L('Das ist Szenario 2. In Szenario 1 steht im Nenner $V_L - D T_c$.', 'That is scenario 2. In scenario 1 the denominator is $V_L - D T_c$.') }],
            explain: (p) => `$\\frac{${p.E}}{100 - ${100 - p.E} \\times ${G.n(p.Tc, 1)}} \\times ${G.n(p.be, 1)} = ${G.n(p.E / (100 - (100 - p.E) * p.Tc) * p.be, 3)}$`,
          },
          {
            t: 'num', q: L('**Szenario 2** (Steuerschild wie Aktiven). $\\beta_a$?', '**Scenario 2** (tax shield like assets). $\\beta_a$?'),
            a: (p) => p.E / 100 * p.be, xp: 8, dec: 3,
            explain: (p) => `$\\frac{${p.E}}{100} \\times ${G.n(p.be, 1)} = ${G.n(p.E / 100 * p.be, 3)}$`,
          },
          {
            t: 'num', q: (p) => L(`$r_f = 4\\%$, Marktrisikoprämie 8 %. Wie gross ist $r_a$ in **Szenario 1**? (in %)`, `$r_f = 4\\%$, market risk premium 8%. What is $r_a$ in **scenario 1**? (in %)`), unit: '%',
            a: (p) => (p.rf + p.E / (100 - (100 - p.E) * p.Tc) * p.be * p.mrp) * 100, xp: 8,
            explain: (p) => { const b1 = p.E / (100 - (100 - p.E) * p.Tc) * p.be, b2 = p.E / 100 * p.be; return L(`$4\\% + ${G.n(b1, 3)} \\times 8\\% = ${G.n((0.04 + b1 * 0.08) * 100)}\\%$. In Szenario 2 wären es nur $${G.n((0.04 + b2 * 0.08) * 100)}\\%$.`, `$4\\% + ${G.n(b1, 3)} \\times 8\\% = ${G.n((0.04 + b1 * 0.08) * 100)}\\%$. In scenario 2 it would be only $${G.n((0.04 + b2 * 0.08) * 100)}\\%$.`); },
          },
          {
            t: 'choice', q: L('Welche Formel solltest du verwenden?', 'Which formula should you use?'), slide: 'H5 · F.16',
            options: [
              { text: L('Die, die zur Schuldenpolitik der **Vergleichsfirma** passt.', 'The one that fits the **comparable’s** debt policy.'), ok: true },
              { text: L('Die, die zur geplanten Schuldenpolitik des **Projekts** passt.', 'The one that fits the **project’s** planned debt policy.'), ok: false, fb: L('Beim Entschulden geht es darum, aus den Daten der **Vergleichsfirma** $\\beta_a$ zu gewinnen. Massgebend ist also deren Schuldenpolitik. Die des Projekts kommt erst bei PV(TS) ins Spiel.', 'Unlevering is about extracting $\\beta_a$ from the **comparable’s** data. So its debt policy is what matters. The project’s policy only enters in PV(TS).') },
              { text: L('Immer die klassische Formel mit $T_c$ – sie berücksichtigt Steuern.', 'Always the classical formula with $T_c$ – it accounts for taxes.'), ok: false, who: 'miller', fb: L('Szenario 2 berücksichtigt Steuern genauso – nur mit einer anderen Annahme zur Riskiness des Steuerschilds.', 'Scenario 2 accounts for taxes just as well – only with a different assumption about the tax shield’s riskiness.') },
            ],
            explain: L('Das Asset-Beta reagiert empfindlich auf diese Annahme – und damit $r_a$ und der NPV.', 'The asset beta is sensitive to this assumption – and so are $r_a$ and the NPV.'),
          },
          { t: 'effect', text: L('$r_a$ aus der Vergleichsfirma geschätzt.', '$r_a$ estimated from the comparable.'), effect: { trust: 2, xp: 6 } },
        ],
      },

      {
        id: 'k8s4', title: L('Vier Bewertungen, ein Projekt', 'Four valuations, one project'), kind: 'story', minutes: 12,
        blurb: L('Welche Annahme wirkt wo? APV-Beispiel aus den Folien', 'Which assumption affects what? APV example from the slides'),
        steps: [
          {
            t: 'concept', title: L('Das Folienbeispiel', 'The slide example'), slide: L('H5 · Folien 22–23', 'H5 · slides 22–23'),
            body: L('**Projekt:** Kosten 10 Mio., 2 Mio. pro Jahr für immer, Schuldenkapazität 3 Mio.\n**Vergleichsfirma:** $\\beta_e = 2$, $\\beta_d = 0$, E = 60, D = 40.\n$r_f = 4\\%$, $r_m = 12\\%$, $T_c = 50\\%$.\n\n**Basisfall:** Bei beiden ist der Steuerschild so riskant wie die (risikolosen) Schulden: $\\beta_a = 1.5$, $r_a = 16\\%$, NPV 2.5, PV(TS) 1.5, **APV 4**.', '**Project:** cost 10m, 2m per year forever, debt capacity 3m.\n**Comparable:** $\\beta_e = 2$, $\\beta_d = 0$, E = 60, D = 40.\n$r_f = 4\\%$, $r_m = 12\\%$, $T_c = 50\\%$.\n\n**Base case:** for both, the tax shield is as risky as the (risk-free) debt: $\\beta_a = 1.5$, $r_a = 16\\%$, NPV 2.5, PV(TS) 1.5, **APV 4**.'),
          },
          {
            t: 'choice', q: L('Neue Annahme: Der Steuerschild des **neuen Projekts** ist so riskant wie die Aktiven. Was ändert sich?', 'New assumption: the tax shield of the **new project** is as risky as the assets. What changes?'), slide: 'H5 · F.24',
            options: [
              { text: L('Nur PV(TS) des Projekts – $\\beta_a$ und $r_a$ bleiben gleich.', 'Only the project’s PV(TS) – $\\beta_a$ and $r_a$ stay the same.'), ok: true },
              { text: L('$\\beta_a$ und $r_a$ – PV(TS) des Projekts bleibt gleich.', '$\\beta_a$ and $r_a$ – the project’s PV(TS) stays the same.'), ok: false, fb: L('$\\beta_a$ schätzen wir aus der **Vergleichsfirma**. Deren Annahmen haben sich nicht geändert.', 'We estimate $\\beta_a$ from the **comparable**. Its assumptions haven’t changed.') },
            ],
          },
          {
            t: 'choice', q: L('Und wenn stattdessen der Steuerschild der **Vergleichsfirma** so riskant wie ihre Aktiven ist?', 'And if instead the **comparable’s** tax shield is as risky as its assets?'), slide: 'H5 · F.25',
            options: [
              { text: L('$\\beta_a$ und $r_a$ – PV(TS) des Projekts bleibt gleich.', '$\\beta_a$ and $r_a$ – the project’s PV(TS) stays the same.'), ok: true },
              { text: L('Nur PV(TS) des Projekts – $\\beta_a$ und $r_a$ bleiben gleich.', 'Only the project’s PV(TS) – $\\beta_a$ and $r_a$ stay the same.'), ok: false, fb: L('Jetzt ändert sich die Annahme bei der **Vergleichsfirma** – also auch das daraus geschätzte $\\beta_a$. Das Projekt hat weiterhin fixe Schulden.', 'Now the assumption changes for the **comparable** – and so does the $\\beta_a$ estimated from it. The project still has fixed debt.') },
              { text: L('Beides: $r_a$ und PV(TS) des Projekts.', 'Both: $r_a$ and the project’s PV(TS).'), ok: false, fb: L('Der Steuerschild des **Projekts** ist weiterhin so riskant wie seine (fixen) Schulden – PV(TS) bleibt.', 'The **project’s** tax shield is still as risky as its (fixed) debt – PV(TS) stays.') },
            ],
          },
          {
            t: 'table', xp: 32, slide: 'H5 · F.22–25',
            q: L('Fülle alle vier Kombinationen aus (in Mio. bzw. %). TS = Steuerschild; «Schulden» = so riskant wie die Schulden ($r_d = 4\\%$), «Aktiven» = so riskant wie die Aktiven.', 'Fill in all four combinations (in m or %). TS = tax shield; "debt" = as risky as the debt ($r_d = 4\\%$), "assets" = as risky as the assets.'),
            cols: [L('TS Vergleich / Projekt', 'TS comp. / project'), '$r_a$ (%)', 'NPV', 'PV(TS)', 'APV'],
            rows: [
              { label: L('Schulden / Schulden', 'Debt / debt'), cells: [{ a: 16 }, { a: 2.5 }, { a: 1.5 }, { a: 4 }] },
              { label: L('Schulden / Aktiven', 'Debt / assets'), cells: [{ a: 16 }, { a: 2.5 }, { a: 0.375, dec: 3 }, { a: 2.875, dec: 3 }] },
              { label: L('Aktiven / Schulden', 'Assets / debt'), cells: [{ a: 13.6 }, { a: -10 + 2 / 0.136 }, { a: 1.5 }, { a: -10 + 2 / 0.136 + 1.5 }] },
              { label: L('Aktiven / Aktiven', 'Assets / assets'), cells: [{ a: 13.6 }, { a: -10 + 2 / 0.136 }, { a: 1.5 * 0.04 / 0.136, dec: 3 }, { a: -10 + 2 / 0.136 + 1.5 * 0.04 / 0.136 }] },
            ],
            hints: [L('Vergleichs-TS «Aktiven» → $\\beta_a = 0.6 \\times 2 = 1.2$ → $r_a = 4\\% + 1.2 \\times 8\\% = 13.6\\%$.', 'Comparable TS "assets" → $\\beta_a = 0.6 \\times 2 = 1.2$ → $r_a = 4\\% + 1.2 \\times 8\\% = 13.6\\%$.'), L('Projekt-TS «Aktiven» → $PV(TS) = 3 \\times 0.5 \\times 0.04 / r_a$.', 'Project TS "assets" → $PV(TS) = 3 \\times 0.5 \\times 0.04 / r_a$.')],
            explain: L('Die vierte Zeile steht nicht auf den Folien: $PV(TS) = 1.5 \\times 0.04/0.136 = 0.441$, APV = 5.15. Spannweite der Bewertung: 2.875 bis 6.21 – nur wegen Annahmen über die Riskiness von Steuerschilden!', 'The fourth row is not on the slides: $PV(TS) = 1.5 \\times 0.04/0.136 = 0.441$, APV = 5.15. The valuation ranges from 2.875 to 6.21 – purely from assumptions about tax-shield riskiness!'),
          },
          { t: 'say', who: 'dieter', text: L('Zwischen 2.9 und 6.2 Millionen? Ich nehme die 6.2.', 'Between 2.9 and 6.2 million? I’ll take the 6.2.') },
          { t: 'say', who: 'bilanz', text: L('Sie nehmen die, deren Annahmen zur tatsächlichen Schuldenpolitik passen, Herr Wachstum.', 'You take the one whose assumptions match the actual debt policy, Mr Wachstum.') },
          { t: 'effect', text: L('Sensitivität der Bewertung verstanden.', 'Valuation sensitivity understood.'), effect: { trust: 3, xp: 6 } },
        ],
      },

      {
        id: 'k8s5', title: L('Die WACC-Falle', 'The WACC trap'), kind: 'story', minutes: 10,
        blurb: L('WACC vs. $r_a$, Leverage-Sensitivität, ein Beispiel, wo WACC versagt', 'WACC vs. $r_a$, sensitivity to leverage, an example where WACC fails'),
        steps: [
          { t: 'say', who: 'vera', text: L('Viel zu kompliziert. Ich nehme die WACC von SunnyPanels und diskontiere. Fertig.', 'Far too complicated. I take SunnyPanels’ WACC and discount. Done.') },
          {
            t: 'num', q: L('Vergleichsfirma aus dem Folienbeispiel: $\\beta_e = 2$, $r_f = 4\\%$, $r_m = 12\\%$. Kosten des Eigenkapitals $r_e$? (in %)', 'Comparable from the slide example: $\\beta_e = 2$, $r_f = 4\\%$, $r_m = 12\\%$. Cost of equity $r_e$? (in %)'), unit: '%',
            a: 20, xp: 6, explain: '$4\\% + 2 \\times 8\\% = 20\\%$',
          },
          {
            t: 'num', q: L('WACC der Vergleichsfirma (E/V = 0.6, $r_d = 4\\%$, $T_c = 50\\%$)? (in %)', 'WACC of the comparable (E/V = 0.6, $r_d = 4\\%$, $T_c = 50\\%$)? (in %)'), unit: '%',
            a: 12.8, xp: 8,
            mistakes: [{ a: 13.6, fb: L('Der Faktor $(1 - T_c)$ beim Fremdkapital fehlt – das ist $r_a$ aus Szenario 2.', 'The factor $(1 - T_c)$ on debt is missing – that is $r_a$ from scenario 2.') }],
            explain: '$0.6 \\times 20\\% + 0.4 \\times 4\\% \\times 0.5 = 12.8\\%$',
          },
          {
            t: 'num', q: L('Veras Bewertung: Projekt (−10, dann 2 ewig) mit 12.8 % diskontiert. Wert? (Mio.)', 'Vera’s valuation: project (−10, then 2 forever) discounted at 12.8%. Value? (m)'),
            a: 5.625, dec: 3, xp: 8, explain: L('$-10 + 2/0.128 = 5.625$ – aber im Basisfall war APV = **4**!', '$-10 + 2/0.128 = 5.625$ – but in the base case APV was **4**!'),
          },
          {
            t: 'choice', q: L('Warum liegt Vera so daneben?', 'Why is Vera so far off?'), slide: 'H5 · F.31',
            options: [
              { text: L('Die Vergleichsfirma hat viel mehr Leverage – ihre WACC enthält mehr Steuerschild.', 'The comparable has far more leverage – its WACC embeds more tax shield.'), ok: true },
              { text: L('Sie hat $r_e$ der Vergleichsfirma statt $r_a$ des Projekts verwendet.', 'She used the comparable’s $r_e$ instead of the project’s $r_a$.'), ok: false, fb: L('Nein, sie hat korrekt die WACC verwendet. Das Problem: Diese WACC gilt für 40 % Leverage – das Projekt hat viel weniger.', 'No, she correctly used the WACC. The problem: that WACC holds for 40% leverage – the project has much less.') },
              { text: L('Sie hat sich beim Entschulden des Betas verrechnet.', 'She made an arithmetic mistake when unlevering the beta.'), ok: false, who: 'vera', fb: L('Ich verrechne mich nie.', 'I never make arithmetic mistakes.') },
              { text: L('Die WACC ignoriert, dass das Projekt ewig läuft.', 'WACC ignores that the project runs forever.'), ok: false, fb: L('Ewige Renten bewertet die WACC problemlos. Das Problem ist das Leverage: 40 % bei der Vergleichsfirma, viel weniger beim Projekt.', 'WACC values perpetuities just fine. The problem is leverage: 40% at the comparable, far less in the project.') },
            ],
          },
          {
            t: 'concept', title: L('WACC ist leverage-sensitiv', 'WACC is sensitive to leverage'), slide: L('H5 · Folien 27–28', 'H5 · slides 27–28'), unlock: 'waccsens',
            body: L('Wir wissen: $V_L = \\sum_t C_t/(1 + r_a)^t + PV(TS)$. Wenn **auch** $V_L = \\sum_t C_t/(1 + WACC)^t$ gelten soll, dann folgt bei $PV(TS) > 0$:\n• $WACC < r_a$\n• Alles, was PV(TS) erhöht, muss die WACC senken.\n• Wenn WACC funktioniert, ist sie **sensitiv auf Leverage**.\n\nDarum: WACC ist vor allem nützlich, wenn das Leverage über die Zeit konstant ist. Offene Fragen: Liefert sie dann den richtigen Wert? Und wie überträgt man die WACC einer Vergleichsfirma auf ein anderes Leverage? → **Miles-Ezzell**.', 'We know: $V_L = \\sum_t C_t/(1 + r_a)^t + PV(TS)$. If **also** $V_L = \\sum_t C_t/(1 + WACC)^t$ is to hold, then with $PV(TS) > 0$:\n• $WACC < r_a$\n• Anything that increases PV(TS) must decrease WACC.\n• If WACC works, it is **sensitive to leverage**.\n\nSo WACC is mostly useful when leverage is constant over time. Open questions: does it then give the right value? And how do you transfer a comparable’s WACC to a different leverage? → **Miles-Ezzell**.'),
          },
          { t: 'say', who: 'vera', text: L('Hm. In meinem Template war das Leverage-Feld immer ausgegraut.', 'Hm. In my template the leverage field was always greyed out.') },
          { t: 'effect', text: L('Vera bewertet nicht mehr blind mit fremder WACC.', 'Vera no longer values blindly with someone else’s WACC.'), effect: { value: 5, trust: 2, xp: 6 } },
        ],
      },

      {
        id: 'k8s6', title: L('Miles und Ezzell', 'Miles and Ezzell'), kind: 'story', minutes: 14,
        blurb: L('Steuerangepasster Diskontsatz, WACC = r_adj', 'Tax-adjusted discount rate, WACC = r_adj'),
        params: (R) => ({ Ln: R.pick([0.2, 0.2322, 0.3]) }),
        steps: [
          { t: 'say', who: 'modi', text: L('1980 haben zwei Kollegen gezeigt, wann die WACC exakt stimmt. Hören Sie gut zu, Frau Wertmann.', 'In 1980 two colleagues showed when WACC is exactly right. Listen carefully, Ms Wertmann.') },
          {
            t: 'concept', title: L('Eine Periode, konstantes D/V = L', 'One period, constant D/V = L'), slide: L('H5 · Folie 32', 'H5 · slide 32'),
            body: L('Die Firma passt ihr Leverage jedes Jahr auf $L$ an. $C_1$ = Cash Flow nach Firmensteuern bei Eigenfinanzierung, $D_0 = L V_0$. Der Steuerschild in Periode 1 ist sicher (die Schuld ist heute bekannt) → mit $r_d$ diskontieren:', 'The firm readjusts its leverage to $L$ every year. $C_1$ = all-equity after-tax cash flow, $D_0 = L V_0$. The tax shield in period 1 is certain (the debt is known today) → discount at $r_d$:'),
            tex: 'V_0 = \\frac{C_1}{1 + r_a} + \\frac{T_c r_d L V_0}{1 + r_d} \\;\\Rightarrow\\; V_0 = \\frac{C_1}{1 + r_{adj}}, \\quad r_{adj} = r_a - T_c r_d L \\left(\\frac{1 + r_a}{1 + r_d}\\right)',
          },
          {
            t: 'concept', title: L('Mehrere Perioden', 'Multiple periods'), slide: L('H5 · Folien 33–34', 'H5 · slides 33–34'), unlock: 'mezzell',
            body: L('Bei konstantem D/V hängen künftige Schulden – und Steuerschilde – von den Aktiven ab. Darum werden alle **späteren** Steuerschilde mit $r_a$ diskontiert. Die Mathematik (Miles & Ezzell) ergibt: Egal wie lange das Projekt läuft,', 'Under constant D/V, future debt levels – and tax shields – depend on the assets. So all **later** tax shields are discounted at $r_a$. The math (Miles & Ezzell) gives: regardless of the project’s maturity,'),
            tex: 'APV = -I + \\sum_t \\frac{C_t}{(1 + r_{adj})^t}, \\qquad r_{adj} = WACC = (1 - L)\\,r_e + L\\,r_d(1 - T_c)',
            after: L('**Miles-Ezzell und WACC sind identisch** (Herleitung auf Folie 34). Bei stetiger Anpassung vereinfacht sich: $r_{adj} = r_a - T_c r_d L$.', '**Miles-Ezzell and WACC are identical** (derivation on slide 34). With continuous rebalancing it simplifies to: $r_{adj} = r_a - T_c r_d L$.'),
          },
          { t: 'widget', id: 'waccLeverage', ra: 0.16, rd: 0.04, Tc: 0.5, text: L('Folienbeispiel: $r_a = 16\\%$, $r_d = 4\\%$, $T_c = 50\\%$. Ziehe am Leverage und beobachte: $r_a$ bleibt, $r_e$ steigt, die WACC sinkt.', 'Slide example: $r_a = 16\\%$, $r_d = 4\\%$, $T_c = 50\\%$. Move the leverage and watch: $r_a$ stays, $r_e$ rises, WACC falls.') },
          {
            t: 'num', q: (p) => L(`Das Projekt (−10, dann 2 ewig) hält ein konstantes D/V von **${G.n(p.Ln * 100, p.Ln === 0.2322 ? 2 : 0)} %**. $r_a = 16\\%$, $r_d = 4\\%$, $T_c = 50\\%$. WACC des Projekts nach Miles-Ezzell? (in %)`, `The project (−10, then 2 forever) keeps a constant D/V of **${G.n(p.Ln * 100, p.Ln === 0.2322 ? 2 : 0)}%**. $r_a = 16\\%$, $r_d = 4\\%$, $T_c = 50\\%$. Project WACC by Miles-Ezzell? (in %)`), unit: '%',
            a: (p) => me(0.16, 0.04, 0.5, p.Ln) * 100, xp: 12, dec: 3, tol: { abs: 0.02, rel: 0.001 },
            mistakes: [{ a: (p) => (0.16 - 0.5 * 0.04 * p.Ln) * 100, fb: L('Das ist die stetige Näherung. Hier ist die exakte Formel mit dem Faktor $(1 + r_a)/(1 + r_d)$ gefragt.', 'That is the continuous approximation. Here the exact formula with the factor $(1 + r_a)/(1 + r_d)$ is asked for.') }],
            explain: (p) => `$16\\% - 0.5 \\times 4\\% \\times ${G.n(p.Ln, 4)} \\times \\frac{1.16}{1.04} = ${G.n(me(0.16, 0.04, 0.5, p.Ln) * 100, 3)}\\%$`,
          },
          {
            t: 'num', q: L('APV des Projekts mit dieser WACC? (Mio.)', 'APV of the project with this WACC? (m)'),
            a: (p) => -10 + 2 / me(0.16, 0.04, 0.5, p.Ln), xp: 8,
            explain: (p) => `$-10 + 2/${G.n(me(0.16, 0.04, 0.5, p.Ln), 5)} = ${G.n(-10 + 2 / me(0.16, 0.04, 0.5, p.Ln))}$`,
          },
          {
            t: 'num', q: L('Wie viel Schulden nimmt das Projekt anfangs auf? (Mio.; Bruttowert des Projekts × L)', 'How much debt does the project take on initially? (m; gross project value × L)'),
            a: (p) => (2 / me(0.16, 0.04, 0.5, p.Ln)) * p.Ln, xp: 8,
            explain: (p) => L(`$${G.n(2 / me(0.16, 0.04, 0.5, p.Ln))} \\times ${G.n(p.Ln, 4)} = ${G.n((2 / me(0.16, 0.04, 0.5, p.Ln)) * p.Ln)}$. Folienfall mit 23.22 %: genau 3 – gleich viel wie bei der fixen Schuld, aber der Projektwert ist mit 2.92 kleiner als 4.`, `$${G.n(2 / me(0.16, 0.04, 0.5, p.Ln))} \\times ${G.n(p.Ln, 4)} = ${G.n((2 / me(0.16, 0.04, 0.5, p.Ln)) * p.Ln)}$. Slide case with 23.22%: exactly 3 – the same as with fixed debt, but the project value of 2.92 is lower than 4.`),
          },
          {
            t: 'choice', q: L('Bei L = 23.22 % startet das Projekt mit **derselben** Schuld (3) wie im Basisfall, ist aber weniger wert (2.92 statt 4). Warum?', 'At L = 23.22% the project starts with the **same** debt (3) as in the base case, but is worth less (2.92 instead of 4). Why?'), slide: 'H5 · F.36',
            options: [
              { text: L('Konstantes D/V macht die Steuerschilde riskanter – höherer Diskontsatz.', 'Constant D/V makes the tax shields riskier – a higher discount rate.'), ok: true },
              { text: L('Bei konstantem D/V sinkt die erwartete Schuld über die Zeit.', 'Under constant D/V expected debt falls over time.'), ok: false, fb: L('Die erwartete Schuld bleibt bei 3 – die Cash Flows sind ja konstant. Der Unterschied liegt im **Risiko** der künftigen Steuerschilde.', 'Expected debt stays at 3 – the cash flows are constant. The difference lies in the **risk** of future tax shields.') },
              { text: L('Bei konstantem D/V liegt die WACC über $r_a$.', 'Under constant D/V the WACC lies above $r_a$.'), ok: false, fb: L('Nein, 15.48 % < 16 %.', 'No, 15.48% < 16%.') },
            ],
          },
          { t: 'say', who: 'vera', text: L('Also stimmt meine WACC – aber nur, wenn ich das richtige Leverage einsetze und es konstant bleibt.', 'So my WACC is right – but only if I plug in the right leverage and it stays constant.') },
          { t: 'effect', text: L('Miles-Ezzell gemeistert.', 'Miles-Ezzell mastered.'), effect: { trust: 3, xp: 8 } },
        ],
      },

      {
        id: 'k8s7', title: L('Relevern', 'Relevering'), kind: 'story', minutes: 14,
        blurb: L('WACC einer Vergleichsfirma auf ein anderes Leverage übertragen, General Mills, LBO', 'Transfer a comparable’s WACC to another leverage, General Mills, LBO'),
        params: (R) => {
          const ra = R.pick([0.09, 0.1]), rd = R.pick([0.05, 0.06]), Tc = R.pick([0.2, 0.3]), Lo = R.pick([0.2, 0.3]), Ln = R.pick([0.4, 0.5]);
          return { ra, rd, Tc, Lo, Ln, wo: Math.round((ra - Tc * rd * Lo) * 10000) / 100 };
        },
        steps: [
          {
            t: 'concept', title: L('In zwei Schritten', 'In two steps'), slide: L('H5 · Folie 35', 'H5 · slide 35'), unlock: 'relever',
            body: L('Die Vergleichsfirma hält konstant $L_{comp}$. Ihre WACC berechnen wir wie üblich. Weil WACC = $r_{adj}$:\n**1.** $r_a$ aus der WACC der Vergleichsfirma zurückrechnen.\n**2.** $r_a$ mit dem Leverage des neuen Projekts wieder in Miles-Ezzell einsetzen.', 'The comparable keeps a constant $L_{comp}$. We compute its WACC as usual. Because WACC = $r_{adj}$:\n**1.** Back out $r_a$ from the comparable’s WACC.\n**2.** Plug $r_a$ back into Miles-Ezzell with the new project’s leverage.'),
            tex: 'r_a = \\frac{WACC_{comp}(1 + r_d) + T_c r_d L_{comp}}{1 + r_d - T_c r_d L_{comp}}',
          },
          {
            t: 'num', q: L('Folienbeispiel 2: Die Vergleichsfirma hält D/V = 40 % konstant, WACC 12.8 %, $r_d = 4\\%$, $T_c = 50\\%$. $r_a$? (in %)', 'Slide example 2: the comparable keeps D/V = 40% constant, WACC 12.8%, $r_d = 4\\%$, $T_c = 50\\%$. $r_a$? (in %)'), unit: '%',
            a: (0.128 * 1.04 + 0.5 * 0.04 * 0.4) / (1.04 - 0.5 * 0.04 * 0.4) * 100, xp: 12,
            explain: '$\\frac{0.128 \\times 1.04 + 0.5 \\times 0.04 \\times 0.4}{1.04 - 0.5 \\times 0.04 \\times 0.4} = 13.67\\%$',
          },
          {
            t: 'num', q: L('Jetzt bewertest du das Projekt aus dem Folienbeispiel mit dem eben berechneten $r_a = 13.67\\%$. Zur Erinnerung: Es kostet **10 Mio.** und bringt **2 Mio. pro Jahr für immer**. Ausserdem trägt es fixe Schulden von **3 Mio. für immer**, $T_c = 50\\%$.\n**1.** NPV ohne Finanzierungseffekte: $-10 + 2 / r_a$\n**2.** Steuerschild: $PV(TS) = D \\times T_c$\n**3.** APV = NPV + PV(TS). Wie hoch ist der APV? (Mio.)', 'Now value the slide-example project with the $r_a = 13.67\\%$ you just computed. Reminder: it costs **10m** and pays **2m per year forever**. It also carries fixed debt of **3m forever**, $T_c = 50\\%$.\n**1.** NPV without financing effects: $-10 + 2 / r_a$\n**2.** Tax shield: $PV(TS) = D \\times T_c$\n**3.** APV = NPV + PV(TS). What is the APV? (m)'),
            a: -10 + 2 / ((0.128 * 1.04 + 0.5 * 0.04 * 0.4) / (1.04 - 0.5 * 0.04 * 0.4)) + 1.5, xp: 8,
            explain: L('$-10 + 2/0.1367 + 3 \\times 0.5 = 4.63 + 1.5 = 6.13$. Höher als 4, weil wir ein viel tieferes $r_a$ geschätzt haben (Folie 37). Hält das Projekt stattdessen L = 23.22 %: WACC 13.16 %, APV 5.19 (Folie 38).', '$-10 + 2/0.1367 + 3 \\times 0.5 = 4.63 + 1.5 = 6.13$. Higher than 4 because we estimated a much lower $r_a$ (slide 37). If the project instead keeps L = 23.22%: WACC 13.16%, APV 5.19 (slide 38).'),
          },
          {
            t: 'concept', title: L('Die Näherung', 'The approximation'), slide: L('H5 · Folien 39–40', 'H5 · slides 39–40'), unlock: 'mecont',
            body: L('Mit der stetigen Version $r_{adj} = r_a - T_c r_d L$ wird Relevern zur Subtraktion:', 'With the continuous version $r_{adj} = r_a - T_c r_d L$, relevering becomes a subtraction:'),
            tex: 'r_a = WACC_{old} + T_c r_d L_{old} = (1 - L_{old})\\,r_e + L_{old}\\,r_d, \\qquad WACC_{new} = r_a - T_c r_d L_{new}',
            after: L('Und der Abstand zwischen $r_a$ und WACC ist einfach $L\\,r_d\\,T_c$.', 'And the gap between $r_a$ and WACC is simply $L\\,r_d\\,T_c$.'),
          },
          {
            t: 'table', xp: 20, slide: 'H5 · F.41–42',
            q: L('General Mills (aus Kapitel 3 und 5): $r_a = 8.8\\%$, $r_d = 5.5\\%$, $T_c = 35\\%$. WACC bei verschiedenen Leverage-Verhältnissen (Näherung, in %)?', 'General Mills (from chapters 3 and 5): $r_a = 8.8\\%$, $r_d = 5.5\\%$, $T_c = 35\\%$. WACC at different leverage ratios (approximation, in %)?'),
            cols: ['L', 'WACC (%)'],
            rows: [
              { label: '0 %', cells: [{ a: 8.8 }] },
              { label: '17.42 %', cells: [{ a: 8.8 - 0.1742 * 5.5 * 0.35 }] },
              { label: '30 %', cells: [{ a: 8.8 - 0.3 * 5.5 * 0.35 }] },
              { label: '50 %', cells: [{ a: 8.8 - 0.5 * 5.5 * 0.35 }] },
            ],
            hints: [L('$WACC = 8.8\\% - L \\times 5.5\\% \\times 0.35$', '$WACC = 8.8\\% - L \\times 5.5\\% \\times 0.35$')],
            explain: L('Folie 42: 8.80, 8.47, 8.22, 7.84. Bei 17.42 % (dem aktuellen Leverage) stimmt das mit der WACC aus Kapitel 5 überein.', 'Slide 42: 8.80, 8.47, 8.22, 7.84. At 17.42% (the current leverage) this matches the WACC from chapter 5.'),
          },
          {
            t: 'num', q: (p) => L(`Haju: WACC heute ${G.n(p.wo)} % bei L = ${G.n(p.Lo * 100, 0)} %, $r_d = ${pc(p.rd)}$, $T_c = ${pc(p.Tc)}$. Dieter will auf L = ${G.n(p.Ln * 100, 0)} % gehen. Neue WACC (Näherung)? (in %)`, `Haju: WACC today ${G.n(p.wo)}% at L = ${G.n(p.Lo * 100, 0)}%, $r_d = ${pc(p.rd)}$, $T_c = ${pc(p.Tc)}$. Dieter wants to go to L = ${G.n(p.Ln * 100, 0)}%. New WACC (approximation)? (in %)`), unit: '%',
            a: (p) => p.wo + p.Tc * p.rd * 100 * (p.Lo - p.Ln), xp: 12,
            mistakes: [{ a: (p) => p.wo - p.Tc * p.rd * 100 * p.Ln, fb: L('Zuerst $r_a$ zurückrechnen: $r_a = WACC_{old} + T_c r_d L_{old}$. Dann erst das neue L abziehen.', 'First back out $r_a$: $r_a = WACC_{old} + T_c r_d L_{old}$. Only then subtract for the new L.') }],
            explain: (p) => { const ra = p.wo + p.Tc * p.rd * 100 * p.Lo; return `$r_a = ${G.n(p.wo)}\\% + ${G.n(p.Tc, 1)} \\times ${G.n(p.rd * 100, 0)}\\% \\times ${G.n(p.Lo, 1)} = ${G.n(ra, 3)}\\%$; $WACC_{new} = ${G.n(ra, 3)}\\% - ${G.n(p.Tc, 1)} \\times ${G.n(p.rd * 100, 0)}\\% \\times ${G.n(p.Ln, 1)} = ${G.n(ra - p.Tc * p.rd * 100 * p.Ln)}\\%$`; },
          },
          { t: 'say', who: 'hedgy', text: L('Wunderbar! Ich plane einen **Leveraged Buyout** von Haju: 85 % Schulden, die wir über zehn Jahre abbauen. Bewerten Sie das mit **einer** WACC, Frau Wertmann.', 'Wonderful! I’m planning a **leveraged buyout** of Haju: 85% debt, paid down over ten years. Value that with **one** WACC, Ms Wertmann.') },
          {
            t: 'choice', q: L('Was antwortest du Hedgy?', 'What do you reply to Hedgy?'), slide: 'H5 · F.43',
            options: [
              { text: L('Eine WACC passt nicht – wir bewerten mit APV entlang des Tilgungsplans.', 'One WACC doesn’t fit – we value with APV along the repayment schedule.'), ok: true },
              { text: L('Kein Problem – wir nehmen die WACC beim Anfangs-Leverage von 85 %.', 'No problem – we use the WACC at the initial 85% leverage.'), ok: false, who: 'kredit', fb: L('Dann unterstellst du 85 % Leverage für immer – und damit viel zu viel Steuerschild.', 'Then you assume 85% leverage forever – and far too much tax shield.') },
              { text: L('Wir nehmen die WACC beim durchschnittlichen Leverage über die Laufzeit.', 'We use the WACC at the average leverage over the life of the deal.'), ok: false, fb: L('Klingt pragmatisch, ist aber nur zufällig richtig: Die Steuerschilde fallen vor allem früh an, wenn die Schuld noch hoch ist. APV bildet den Tilgungsplan exakt ab.', 'Sounds pragmatic, but is only right by chance: the tax shields come mostly early, when the debt is still high. APV captures the repayment schedule exactly.') },
            ],
            explain: L('Dasselbe gilt für permanente fixe Schulden bei **wachsendem** Cash Flow: Das Leverage sinkt über die Zeit. WACC ist nützlich, wenn das Leverage konstant ist – idealerweise gleich wie bei der Vergleichsfirma. Das ist selten, besonders bei mehreren Vergleichsfirmen.', 'The same applies to permanent fixed debt with a **growing** cash flow: leverage falls over time. WACC is useful when leverage is constant – ideally the same as the comparable’s. That is rare, especially with several comparables.'),
          },
          { t: 'effect', text: L('Hedgys LBO-Modell wird nach APV gerechnet.', 'Hedgy’s LBO model will be built with APV.'), effect: { trust: 3, xp: 8 } },
        ],
      },

      {
        id: 'k8s8', title: L('Für immer 4 %', '4% forever'), kind: 'story', minutes: 10,
        blurb: L('Terminal Value, Gordon-Modell, welches g?', 'Terminal value, Gordon model, which g?'),
        params: (R) => ({ C: R.pick([80, 100, 120]), w: R.pick([0.08, 0.09, 0.1]), g: R.pick([0.02, 0.03]) }),
        steps: [
          { t: 'narr', text: L('Seite 138 von Veras Präsentation. Eine einzige Zeile: «Terminal Value (g = 4 %)». Sie macht 71 % des Projektwerts aus.', 'Page 138 of Vera’s deck. A single line: "Terminal value (g = 4%)". It makes up 71% of the project value.') },
          {
            t: 'concept', title: L('Terminal Value', 'Terminal value'), slide: L('H5 · Folie 44', 'H5 · slide 44'), unlock: 'tv',
            body: L('Nach einer expliziten Planungsperiode bis $T$ fasst man den Rest mit dem **Gordon-Wachstumsmodell** zusammen (bei konstantem D/V mit der WACC):', 'After an explicit forecast period up to $T$, the rest is summarised with the **Gordon growth model** (with constant D/V, at the WACC):'),
            tex: 'TV_T = \\frac{C_{T+1}}{WACC - g}',
          },
          {
            t: 'num', q: (p) => L(`Cash Flow im Jahr 8: ${p.C}. WACC ${pc(p.w)}, $g = ${pc(p.g)}$. Terminal Value im Jahr 7?`, `Cash flow in year 8: ${p.C}. WACC ${pc(p.w)}, $g = ${pc(p.g)}$. Terminal value in year 7?`),
            a: (p) => p.C / (p.w - p.g), xp: 8, dec: 1,
            mistakes: [{ a: (p) => p.C * (1 + p.g) / (p.w - p.g), fb: L('$C_8$ ist schon der Cash Flow des Folgejahres – nicht nochmals mit $(1+g)$ multiplizieren.', '$C_8$ is already next year’s cash flow – don’t multiply by $(1+g)$ again.') }],
            explain: (p) => `$${p.C}/(${G.n(p.w, 2)} - ${G.n(p.g, 2)}) = ${G.n(p.C / (p.w - p.g), 1)}$`,
          },
          {
            t: 'num', q: (p) => L(`Und mit Veras $g = 4\\%$? Um wie viel Prozent steigt der Terminal Value gegenüber $g = ${pc(p.g)}$? (in %)`, `And with Vera’s $g = 4\\%$? By what percentage does the terminal value rise compared with $g = ${pc(p.g)}$? (in %)`), unit: '%',
            a: (p) => ((p.w - p.g) / (p.w - 0.04) - 1) * 100, xp: 8, dec: 1,
            explain: (p) => L(`$\\frac{${G.n(p.w, 2)} - ${G.n(p.g, 2)}}{${G.n(p.w, 2)} - 0.04} - 1 = ${G.n(((p.w - p.g) / (p.w - 0.04) - 1) * 100, 1)}\\%$. Ein Prozentpunkt mehr Wachstum verändert den Wert massiv.`, `$\\frac{${G.n(p.w, 2)} - ${G.n(p.g, 2)}}{${G.n(p.w, 2)} - 0.04} - 1 = ${G.n(((p.w - p.g) / (p.w - 0.04) - 1) * 100, 1)}\\%$. One percentage point of growth changes the value massively.`),
          },
          {
            t: 'choice', q: L('Umfrage unter 272 Bewertungsprofis (Mukhlynina & Nyborg 2020): Welche Wachstumsrate wird am häufigsten verwendet?', 'Survey of 272 valuation professionals (Mukhlynina & Nyborg 2020): which growth rate is used most often?'), slide: 'H5 · F.45',
            options: [
              { text: '2 %', ok: true },
              { text: '3 %', ok: false, fb: L('Weniger verbreitet als 2 % (56 %). 2 % entspricht etwa dem Inflationsziel.', 'Less common than 2% (56%). 2% roughly matches the inflation target.') },
              { text: '0 %', ok: false, fb: L('Nur 21 % nutzen das oft (Antwort 3–4). 2 % sind es 56 %.', 'Only 21% use it often (answer 3–4). For 2% it is 56%.') },
              { text: '4 %', ok: false, fb: L('Am seltensten: nur 11 %. Vera ist eine Ausreisserin.', 'The least common: only 11%. Vera is an outlier.') },
            ],
            explain: L('Daneben beliebt: Inflation (54 %) und BIP-Wachstum (47 %). Das Gordon-Modell selbst nutzen 78 % oft.', 'Also popular: inflation (54%) and GDP growth (47%). 78% often use the Gordon model itself.'),
          },
          {
            t: 'concept', title: L('Was sollte g sein?', 'What should g be?'), slide: L('H5 · Folie 46', 'H5 · slide 46'), unlock: 'gchoice',
            body: L('**Wachstum braucht Investitionen.** $g > 0$ anzunehmen heisst, dass ROIC > WACC: Die Rendite neuer Investitionen liegt über den Kapitalkosten – die Firma findet **für immer** positive NPV-Projekte. Ist das realistisch? Was ist der Business Case?\n\nIn vielen Fällen ist **$g = 0$ die vernünftigste Annahme.**', '**Growth requires new investment.** Assuming $g > 0$ means ROIC > WACC: the return on new investment exceeds the cost of capital – the firm keeps finding positive-NPV projects **indefinitely**. Is that reasonable? What is the business case?\n\nIn many cases **$g = 0$ is the most reasonable assumption.**'),
          },
          {
            t: 'reflect', xp: 10, q: L('Vera verteidigt sich: «Die Wirtschaft wächst doch auch!» Was antwortest du?', 'Vera defends herself: "But the economy grows too!" What do you reply?'),
            model: L('Wachstum des **Cash Flows** gibt es nicht gratis: Es braucht Investitionen, die im Cash Flow schon abgezogen sein müssen. Wertsteigernd ist Wachstum nur, wenn ROIC > WACC – und Wettbewerb drückt Überrenditen langfristig gegen null. Dann bringt zusätzliches Wachstum keinen Wert, und $g = 0$ (in realen Grössen) ist konsistent. Wer $g > 0$ will, braucht einen Business Case für dauerhaft positive NPV-Investitionen. Ausserdem ist der Terminal Value extrem sensitiv auf $g$ – ein zu hohes $g$ bläht den Wert auf.', 'Growth in **cash flow** isn’t free: it requires investment that must already be deducted from the cash flow. Growth only creates value if ROIC > WACC – and competition pushes excess returns towards zero in the long run. Then extra growth adds no value, and $g = 0$ (in real terms) is consistent. Anyone who wants $g > 0$ needs a business case for permanently positive-NPV investments. Moreover, the terminal value is extremely sensitive to $g$ – too high a $g$ inflates the value.'),
          },
          { t: 'say', who: 'vera', text: L('Ich ändere das Template-Feld auf «g = 0 % (Begründung erforderlich)».', 'I’m changing the template field to "g = 0% (justification required)".') },
          { t: 'effect', text: L('Terminal Value entzaubert.', 'Terminal value demystified.'), effect: { value: 5, trust: 2, xp: 6 } },
        ],
      },

      {
        id: 'k8s9', title: L('Boss: Die Solarfabrik', 'Boss: The solar factory'), kind: 'boss', minutes: 18,
        blurb: L('Vergleichsfirma → $r_a$ → zwei Schuldenpolitiken (wie PS6 Q6)', 'Comparable → $r_a$ → two debt policies (like PS6 Q6)'),
        params: (R) => {
          const E = R.pick([1200, 1500, 1600]), D = R.pick([300, 400, 500]);
          return { E, D, be: R.pick([1, 1.2]), C: R.pick([120, 150, 160]), Tc: 0.3, rf: 0.04, rm: R.pick([0.09, 0.1]), D2: R.pick([500, 600, 800]) };
        },
        steps: [
          { t: 'narr', text: L('Verwaltungsratssitzung. Dr. Bilanz hat Veras Präsentation auf drei Seiten gekürzt und reicht dir den Stift.', 'Board meeting. Dr. Bilanz has cut Vera’s deck down to three pages and hands you the pen.') },
          { t: 'say', who: 'bilanz', text: (p) => L(`Vergleichsfirma SunnyPanels: Börsenwert ${p.E}, Schulden ${p.D} (Marktwert), $\\beta_e = ${G.n(p.be, 1)}$, $\\beta_d = 0$. Ihr Steuerschild ist so riskant wie ihre Aktiven. Die Solarfabrik – vorerst eigenfinanziert – bringt ${p.C} pro Jahr nach Steuern, für immer. $T_c = 30\\%$, $r_f = 4\\%$, $r_m = ${pc(p.rm)}$. Zeigen Sie mir alles.`, `Comparable SunnyPanels: market cap ${p.E}, debt ${p.D} (market value), $\\beta_e = ${G.n(p.be, 1)}$, $\\beta_d = 0$. Its tax shield is as risky as its assets. The solar factory – all-equity for now – yields ${p.C} per year after tax, forever. $T_c = 30\\%$, $r_f = 4\\%$, $r_m = ${pc(p.rm)}$. Show me everything.`) },
          {
            t: 'table', boss: true, xp: 24, q: L('Fülle die Tabelle für die eigenfinanzierte Solarfabrik aus.', 'Fill in the table for the all-equity solar factory.'),
            cols: ['', L('Wert', 'Value')],
            rows: (p) => {
              const ba = p.E / (p.E + p.D) * p.be, ra = p.rf + ba * (p.rm - p.rf);
              return [
                { label: L('Asset-Beta $\\beta_a$', 'Asset beta $\\beta_a$'), cells: [{ a: ba, dec: 3 }] },
                { label: '$r_a$ (%)', cells: [{ a: ra * 100 }] },
                { label: '$V_U$', cells: [{ a: p.C / ra, dec: 1 }] },
              ];
            },
            hints: [L('Steuerschild wie Aktiven → Szenario 2: $\\beta_a = \\frac{E}{V}\\beta_e$.', 'Tax shield like assets → scenario 2: $\\beta_a = \\frac{E}{V}\\beta_e$.')],
          },
          { t: 'say', who: 'kredit', text: (p) => L(`Zwei Angebote der Bank. **Politik 1:** konstantes D/V von 40 %, risikolose Schulden. **Politik 2:** fixe Schuld von ${p.D2} für immer, zum Nennwert mit 4 % Coupon.`, `Two offers from the bank. **Policy 1:** constant D/V of 40%, risk-free debt. **Policy 2:** fixed debt of ${p.D2} forever, at par with a 4% coupon.`) },
          {
            t: 'num', boss: true, q: L('Politik 1: Diskontsatz $r_{adj}$ nach Miles-Ezzell? (in %)', 'Policy 1: discount rate $r_{adj}$ by Miles-Ezzell? (in %)'), unit: '%', dec: 3, xp: 14,
            a: (p) => { const ra = p.rf + p.E / (p.E + p.D) * p.be * (p.rm - p.rf); return me(ra, p.rf, p.Tc, 0.4) * 100; },
            explain: (p) => { const ra = p.rf + p.E / (p.E + p.D) * p.be * (p.rm - p.rf); return `$${G.n(ra * 100, 3)}\\% - 0.3 \\times 4\\% \\times 0.4 \\times \\frac{${G.n(1 + ra, 4)}}{1.04} = ${G.n(me(ra, p.rf, p.Tc, 0.4) * 100, 3)}\\%$`; },
          },
          {
            t: 'table', boss: true, xp: 34, q: L('Marktwerte unmittelbar nach der Änderung der Kapitalstruktur:', 'Market values immediately after the change in capital structure:'),
            cols: ['', L('Politik 1 (konstantes D/V)', 'Policy 1 (constant D/V)'), L('Politik 2 (fixe Schuld)', 'Policy 2 (fixed debt)')],
            rows: (p) => {
              const ra = p.rf + p.E / (p.E + p.D) * p.be * (p.rm - p.rf), V1 = p.C / me(ra, p.rf, p.Tc, 0.4), V2 = p.C / ra + p.Tc * p.D2;
              return [
                { label: L('Firma', 'Firm'), cells: [{ a: V1, dec: 1 }, { a: V2, dec: 1 }] },
                { label: L('Eigenkapital', 'Equity'), cells: [{ a: 0.6 * V1, dec: 1 }, { a: V2 - p.D2, dec: 1 }] },
                { label: L('Schulden', 'Debt'), cells: [{ a: 0.4 * V1, dec: 1 }, p.D2] },
              ];
            },
            hints: [L('Politik 1: $V_L = C / r_{adj}$, dann $D = 0.4\\,V_L$.', 'Policy 1: $V_L = C / r_{adj}$, then $D = 0.4\\,V_L$.'), L('Politik 2: $V_L = V_U + T_c D$ (Steuerschild wie Schulden, ewige Rente).', 'Policy 2: $V_L = V_U + T_c D$ (tax shield like debt, perpetuity).')],
          },
          {
            t: 'choice', boss: true, q: L('Warum unterscheiden sich die Firmenwerte der beiden Politiken – abgesehen von der Schuldenhöhe?', 'Why do the firm values of the two policies differ – apart from the amount of debt?'),
            options: [
              { text: L('Wegen des Risikos der Steuerschilde: $r_a$ bei konstantem D/V, $r_d$ bei fixer Schuld.', 'Because of tax shield risk: $r_a$ under constant D/V, $r_d$ under fixed debt.'), ok: true },
              { text: L('Weil bei konstantem D/V die Schulden selbst riskant sind und $r_d$ steigt.', 'Because under constant D/V the debt itself is risky and $r_d$ rises.'), ok: false, fb: L('Die Schulden sind in beiden Fällen risikolos. Riskant ist die **Höhe** der künftigen Schulden – und damit der Steuerschild.', 'The debt is risk-free in both cases. What is risky is the **level** of future debt – and so the tax shield.') },
              { text: L('Weil Miles-Ezzell nur eine Näherung für den wahren Firmenwert ist.', 'Because Miles-Ezzell is only an approximation of the true firm value.'), ok: false, fb: L('Die Formel mit $(1 + r_a)/(1 + r_d)$ ist exakt. Die Näherung ist $r_a - T_c r_d L$.', 'The formula with $(1 + r_a)/(1 + r_d)$ is exact. The approximation is $r_a - T_c r_d L$.') },
            ],
          },
          {
            t: 'reflect', boss: true, xp: 14,
            q: L('Dr. Bilanz: «Wann würden Sie dem Verwaltungsrat eine Bewertung mit WACC empfehlen und wann mit APV?»', 'Dr. Bilanz: "When would you recommend a WACC valuation to the board, and when an APV?"'),
            model: L('**WACC** (= $r_{adj}$ nach Miles-Ezzell), wenn das Projekt ein **konstantes D/V** hält – idealerweise dasselbe wie die Vergleichsfirma; sonst relevern. Die WACC enthält den Steuerschild im Diskontsatz.\n**APV**, wenn die Schulden einem **fixen Plan** folgen (permanente Schuld, Tilgungsplan, LBO) oder das Leverage sich über die Zeit ändert (wachsende Cash Flows bei fixer Schuld). Ausserdem macht APV weitere Finanzierungseffekte sichtbar: Emissionskosten, Konkurskosten, Lemons-Kosten, Subventionen.\nIn **beiden** Fällen braucht man $r_a$ aus Vergleichsfirmen – mit einer Annahme zur Riskiness ihres Steuerschilds – und ein vernünftiges $g$ im Terminal Value.', '**WACC** (= $r_{adj}$ by Miles-Ezzell) if the project keeps a **constant D/V** – ideally the same as the comparable; otherwise relever. WACC puts the tax shield into the discount rate.\n**APV** if debt follows a **fixed schedule** (permanent debt, repayment plan, LBO) or leverage changes over time (growing cash flows with fixed debt). APV also makes other side effects visible: issue costs, bankruptcy costs, lemons costs, subsidies.\nIn **both** cases you need $r_a$ from comparables – with an assumption about the riskiness of their tax shield – and a sensible $g$ in the terminal value.'),
          },
          { t: 'say', who: 'bilanz', text: L('Genehmigt. Die Solarfabrik wird gebaut – und Frau Wertmanns Rechnung um 20 % gekürzt.', 'Approved. The solar factory will be built – and Ms Wertmann’s invoice cut by 20%.') },
          { t: 'say', who: 'modi', text: L('Wert entsteht auf der Aktivseite. Die Finanzierung verschiebt ihn nur – aber wer das ignoriert, verrechnet sich. Gut gemacht, {name}.', 'Value is created on the asset side. Financing only moves it around – but whoever ignores that gets the numbers wrong. Well done, {name}.') },
          { t: 'effect', text: L('Boss besiegt. Die Solarfabrik ist bewertet.', 'Boss defeated. The solar factory is valued.'), effect: { value: 20, trust: 8, xp: 25 } },
        ],
      },
    ],

    side: [
      {
        id: 'k8n1', title: L('Das APV-Worksheet', 'The APV worksheet'), kind: 'side', minutes: 10,
        blurb: L('Steuerschild über 7 Jahre plus Terminal Value (Folie 8)', 'Tax shield over 7 years plus terminal value (slide 8)'),
        steps: [
          {
            t: 'concept', title: L('Das Worksheet', 'The worksheet'), slide: L('H5 · Folie 8', 'H5 · slide 8'),
            body: L('Ein Projekt: Investition 10 000, Cash Flows bei reiner Eigenfinanzierung für die Jahre 1–7 (MACRS-Abschreibung, Anlageverkauf, Working Capital). Diskontiert mit $r_a = 13.6\\%$ ergibt sich **NPV 8 708** (Jahre 0–7). Dazu Zinsen von 400 pro Jahr, $T_c = 35\\%$, $r_{ts} = r_d = 4\\%$.\n\nFragen auf der Folie: Woher kommen 13.6 % (→ $\\beta_a = 1.2$, Szenario 2 aus diesem Kapitel)? Warum $r_{ts} = r_d$ (fixe Schulden)?', 'A project: investment 10,000, all-equity cash flows for years 1–7 (MACRS depreciation, asset sale, working capital). Discounted at $r_a = 13.6\\%$ this gives **NPV 8,708** (years 0–7). Plus interest of 400 per year, $T_c = 35\\%$, $r_{ts} = r_d = 4\\%$.\n\nQuestions on the slide: where does 13.6% come from (→ $\\beta_a = 1.2$, scenario 2 from this chapter)? Why $r_{ts} = r_d$ (fixed debt)?'),
          },
          { t: 'num', q: L('Steuerschild pro Jahr?', 'Tax shield per year?'), a: 140, xp: 4, explain: '$400 \\times 0.35 = 140$' },
          {
            t: 'num', q: L('Barwert der Steuerschilde der Jahre 1–7 bei 4 %?', 'PV of the tax shields for years 1–7 at 4%?'), a: 140 * ann(0.04, 7), dec: 0, xp: 8,
            explain: L('$140 \\times \\frac{1 - 1.04^{-7}}{0.04} = 840$', '$140 \\times \\frac{1 - 1.04^{-7}}{0.04} = 840$'),
          },
          {
            t: 'num', q: L('Terminal Value des Steuerschilds: Der Barwert des Steuerschilds im Jahr 7 ist 106.4. Die Schuld bleibt danach fix. Barwert aller Steuerschilde ab Jahr 8?', 'Terminal value of the tax shield: the PV of the year-7 tax shield is 106.4. Debt stays fixed afterwards. PV of all tax shields from year 8 on?'),
            a: 106.4 / 0.04, dec: 0, tol: { abs: 12 }, xp: 8,
            explain: L('$106.4/0.04 = 2\\,660$. Er wächst **nicht** mit $g$: Die Schuld ist fix.', '$106.4/0.04 = 2{,}660$. It does **not** grow with $g$: the debt is fixed.'),
          },
          {
            t: 'num', q: L('Der Barwert des Cash Flows im Jahr 7 ist 1 807 (bei 13.6 %). Barwert des Terminal Values mit $g = 2\\%$?', 'The PV of the year-7 cash flow is 1,807 (at 13.6%). PV of the terminal value with $g = 2\\%$?'),
            a: 1807 * 1.02 / (0.136 - 0.02), dec: 0, tol: { abs: 10 }, xp: 8,
            explain: L('$1807 \\times 1.02/(0.136 - 0.02) = 15\\,889$ (Folie: 15 893, Rundung). Mit $g = 0$: 13 290.', '$1807 \\times 1.02/(0.136 - 0.02) = 15{,}889$ (slide: 15,893, rounding). With $g = 0$: 13,290.'),
          },
          {
            t: 'num', q: L('APV mit $g = 2\\%$? (NPV 0–7: 8 708; PV TV: 15 893; PV(TS) 1–7: 840; PV(TS) TV: 2 660)', 'APV with $g = 2\\%$? (NPV 0–7: 8,708; PV TV: 15,893; PV(TS) 1–7: 840; PV(TS) TV: 2,660)'),
            a: 8708 + 15893 + 840 + 2660, dec: 0, xp: 8, explain: '$8708 + 15893 + 840 + 2660 = 28\\,101$',
          },
          { t: 'effect', text: L('Worksheet nachgerechnet.', 'Worksheet recomputed.'), effect: { xp: 4 } },
        ],
      },
    ],

    exam: [
      {
        id: 'k8e1', title: L('PS6 · Aufgabe 4: Blue-Chip Corp', 'PS6 · Question 4: Blue-Chip Corp'), kind: 'exam', minutes: 12,
        blurb: L('r_a, WACC, Vergleich und Hurdle Rate', 'r_a, WACC, comparison and hurdle rate'),
        steps: [
          { t: 'narr', text: 'Blue-Chip Corp (BCC) is involved in many lines of businesses and has a debt to value ratio of 25%. The equity beta of BCC is 1.2 and its debt beta is 0. The corporate tax rate is 35%, and there is no personal tax. The expected rate of return on the market portfolio is 10%, and the riskfree rate is 4%. The riskiness of the tax shield of BCC’s debt equals the riskiness of assets.' },
          { t: 'num', q: '(a) What is the all equity opportunity cost of capital, $r_a$, of BCC? (in %)', unit: '%', a: 9.4, xp: 10, explain: '$\\beta_a = 0.75 \\times 1.2 = 0.9$; $r_a = 4\\% + 0.9 \\times 6\\% = 9.4\\%$' },
          {
            t: 'num', q: '(b) What is the weighted average cost of capital (WACC) of BCC? (in %)', unit: '%', a: 9.05, xp: 10,
            explain: L('$r_e = 4\\% + 1.2 \\times 6\\% = 11.2\\%$, $r_d = 4\\%$. $WACC = 0.75 \\times 11.2\\% + 0.25 \\times 4\\% \\times 0.65 = 9.05\\%$. Exakt nach Miles-Ezzell: $9.4\\% - 0.35 \\times 4\\% \\times 0.25 \\times \\frac{1.094}{1.04} = 9.03\\%$.', '$r_e = 4\\% + 1.2 \\times 6\\% = 11.2\\%$, $r_d = 4\\%$. $WACC = 0.75 \\times 11.2\\% + 0.25 \\times 4\\% \\times 0.65 = 9.05\\%$. Exactly by Miles-Ezzell: $9.4\\% - 0.35 \\times 4\\% \\times 0.25 \\times \\frac{1.094}{1.04} = 9.03\\%$.'),
          },
          {
            t: 'reflect', xp: 12, q: '(c) Compare the $r_a$ and the WACC. Are they different? Why? (d) Should BCC use the WACC or the all equity opportunity cost of capital as a hurdle rate for projects? Or should it use neither?',
            model: L('**(c)** $r_a = 9.4\\% > WACC = 9.05\\%$. Die WACC enthält den Steuervorteil der Schulden (Fremdkapitalkosten nach Steuern): $r_a - WACC \\approx L\\,r_d\\,T_c = 0.25 \\times 4\\% \\times 0.35 = 0.35\\%$. Die WACC ist leverage-sensitiv.\n**(d)** Eigentlich **keine von beiden**: BCC ist in vielen Geschäftsfeldern tätig. $r_a$ und WACC spiegeln das Risiko des **Portfolios** von BCC, nicht eines einzelnen Projekts. Jedes Projekt sollte mit Kapitalkosten bewertet werden, die **sein** Risiko widerspiegeln ($\\beta_a$ aus Vergleichsfirmen derselben Branche) – und mit WACC nur, wenn es ein konstantes Leverage hält, sonst APV.', '**(c)** $r_a = 9.4\\% > WACC = 9.05\\%$. WACC includes the tax advantage of debt (after-tax cost of debt): $r_a - WACC \\approx L\\,r_d\\,T_c = 0.25 \\times 4\\% \\times 0.35 = 0.35\\%$. WACC is sensitive to leverage.\n**(d)** Really **neither**: BCC is in many lines of business. $r_a$ and WACC reflect the risk of BCC’s **portfolio**, not of a single project. Each project should be valued at a cost of capital reflecting **its** risk ($\\beta_a$ from comparables in the same industry) – and with WACC only if it keeps constant leverage, otherwise APV.'),
          },
        ],
      },
      {
        id: 'k8e2', title: L('PS6 · Aufgabe 5: XYZ und ABC', 'PS6 · Question 5: XYZ and ABC'), kind: 'exam', minutes: 10,
        blurb: L('Falscher Vergleich, Miles-Ezzell mit Kreditlimite', 'Wrong comparable, Miles-Ezzell with a credit limit'),
        steps: [
          { t: 'narr', text: 'The cost of equity of XYZ Corporation is 30% and it is paying 10% on its debt. XYZ Corporation is currently considering whether to invest in a project. It has been estimated that the (all equity) expected cash flows from this project are 20 per year in perpetuity, starting a year after investment. The project has a cost of 100. The all equity financed firm, ABC Corporation, consists of a similar project. ABC’s cost of equity is 20%. ABC’s bank has told ABC that the bank would be willing to extend a loan not to exceed 40% of ABC’s market value at any time. The borrowing rate for ABC would also be 10%.' },
          {
            t: 'num', q: '(a) Suppose there are no taxes and markets are perfect. What is the NPV of the project?', a: 0, xp: 8,
            mistakes: [{ a: -100 + 20 / 0.3, fb: L('XYZs Eigenkapitalkosten spiegeln XYZs Risiko und Leverage, nicht das des Projekts. Die richtige Vergleichsfirma ist ABC (eigenfinanziert): $r_a = 20\\%$.', 'XYZ’s cost of equity reflects XYZ’s risk and leverage, not the project’s. The right comparable is ABC (all equity): $r_a = 20\\%$.') }],
            explain: L('M&M gilt: $NPV = -100 + 20/0.2 = 0$. XYZ ist indifferent.', 'M&M holds: $NPV = -100 + 20/0.2 = 0$. XYZ is indifferent.'),
          },
          {
            t: 'num', q: '(b) Now the corporate tax rate is 30% (no personal taxes; 20 is after corporate tax). Assume XYZ can lever the project like ABC, i.e. at 40% of value at all times. Discount rate by Miles-Ezzell? (in %)', unit: '%', dec: 3, a: me(0.2, 0.1, 0.3, 0.4) * 100, xp: 12,
            explain: '$20\\% - 0.3 \\times 10\\% \\times 0.4 \\times \\frac{1.2}{1.1} = 18.69\\%$',
          },
          { t: 'num', q: 'APV of the project? Should XYZ invest?', a: -100 + 20 / me(0.2, 0.1, 0.3, 0.4), xp: 10, explain: L('$-100 + 20/0.18691 = 7.00 > 0$ → ja, wegen des Steuerschilds (konstantes Leverage → Steuerschild so riskant wie die Aktiven → genau der Fall für Miles-Ezzell).', '$-100 + 20/0.18691 = 7.00 > 0$ → yes, thanks to the tax shield (constant leverage → tax shield as risky as the assets → exactly the Miles-Ezzell case).') },
        ],
      },
      {
        id: 'k8e3', title: L('PS6 · Aufgabe 6: NewABC und zwei Schuldenpolitiken', 'PS6 · Question 6: NewABC and two debt policies'), kind: 'exam', minutes: 14,
        blurb: L('Asset-Beta, Wert, konstantes D/V vs. fixe Schuld', 'Asset beta, value, constant D/V vs. fixed debt'),
        steps: [
          { t: 'narr', text: 'The firm ABC has a market capitalization of 1600 and debt with a market value of 400. The equity beta is 1, the debt beta is 0, and the riskiness of the tax shield equals the riskiness of the assets. The all equity firm NewABC is in a similar line of business and has expected cash flows after tax of 160 in perpetuity (starting next year). The corporate tax rate is 30%, and there are no personal taxes. The riskfree rate is 4% and the expected rate of return on the market portfolio is 9%.' },
          {
            t: 'table', xp: 14, q: '(a) Complete the table for NewABC.',
            cols: ['', 'NewABC'],
            rows: [
              { label: 'Asset beta', cells: [{ a: 0.8 }] },
              { label: '$r_a$ (%)', cells: [{ a: 8 }] },
              { label: 'Value', cells: [{ a: 2000, dec: 0 }] },
            ],
            explain: '$\\beta_a = 0.8 \\times 1 = 0.8$; $r_a = 4\\% + 0.8 \\times 5\\% = 8\\%$; $V = 160/0.08 = 2000$',
          },
          { t: 'narr', text: 'Policy 1 involves having a constant debt to value ratio of 40%. The debt will be risk free. Policy 2 involves having a fixed amount of debt of 800 in perpetuity, which can be issued at par with a coupon of 4%.' },
          {
            t: 'table', xp: 24, q: '(b) Fill in the table of market values immediately after the change in capital structure.',
            cols: ['', 'Policy 1 (constant leverage ratio)', 'Policy 2 (constant debt)'],
            rows: [
              { label: 'Firm', cells: [{ a: 160 / me(0.08, 0.04, 0.3, 0.4), dec: 1 }, { a: 2240, dec: 0 }] },
              { label: 'Equity', cells: [{ a: 0.6 * 160 / me(0.08, 0.04, 0.3, 0.4), dec: 1 }, { a: 1440, dec: 0 }] },
              { label: 'Debt', cells: [{ a: 0.4 * 160 / me(0.08, 0.04, 0.3, 0.4), dec: 1 }, 800] },
            ],
            hints: [L('Politik 1: $r_{adj} = 8\\% - 0.3 \\times 4\\% \\times 0.4 \\times 1.08/1.04 = 7.50\\%$.', 'Policy 1: $r_{adj} = 8\\% - 0.3 \\times 4\\% \\times 0.4 \\times 1.08/1.04 = 7.50\\%$.')],
            explain: L('Politik 1: $V = 160/0.07502 = 2132.9$, D = 853.2, E = 1279.7. Politik 2: $V = 2000 + 0.3 \\times 800 = 2240$, E = 1440.\n(Mit dem Zwei-Schritt-Verfahren und allen Steuerschilden zu $r_a$ käme 2127.7 heraus – Miles-Ezzell diskontiert den ersten Steuerschild mit $r_d$, weil er schon bekannt ist.)', 'Policy 1: $V = 160/0.07502 = 2132.9$, D = 853.2, E = 1279.7. Policy 2: $V = 2000 + 0.3 \\times 800 = 2240$, E = 1440.\n(With the two-step procedure and all tax shields at $r_a$ you would get 2127.7 – Miles-Ezzell discounts the first tax shield at $r_d$ because it is already known.)'),
          },
          {
            t: 'reflect', xp: 10, q: '(c) What is the reason behind the difference (if any) in firm value under the two debt policies?',
            model: L('Zum einen ist die Schuld unter Politik 2 grösser (800 vs. ca. 853 – hier ähnlich). Der Hauptgrund ist die **Riskiness des Steuerschilds**: Bei fixer Schuld ist er so riskant wie die (risikolosen) Schulden und wird mit $r_d = 4\\%$ diskontiert → $PV(TS) = T_c D = 240$. Bei konstantem D/V schwankt die künftige Schuld mit dem Firmenwert; die Steuerschilde (ab dem zweiten) sind so riskant wie die Aktiven und werden mit $r_a = 8\\%$ diskontiert → nur ca. 133 Wertzuwachs.', 'Partly, the debt amount differs (800 vs. about 853 – similar here). The main reason is the **riskiness of the tax shield**: with fixed debt it is as risky as the (risk-free) debt and is discounted at $r_d = 4\\%$ → $PV(TS) = T_c D = 240$. With constant D/V, future debt moves with firm value; the tax shields (from the second one on) are as risky as the assets and are discounted at $r_a = 8\\%$ → only about 133 of added value.'),
          },
        ],
      },
      {
        id: 'k8e4', title: L('PS6 · Aufgaben 1–3: APV mit Tilgungsplan (BMA)', 'PS6 · Questions 1–3: APV with a repayment schedule (BMA)'), kind: 'exam', minutes: 14,
        blurb: L('Emissionskosten, Schulden in Raten, Solarboiler', 'Issue costs, debt in instalments, solar water heaters'),
        steps: [
          { t: 'narr', text: L('**Q1 (BMA 18.15):** Ein Projekt kostet 1 Mio. und hat einen Basis-NPV von genau null.', '**Q1 (BMA 18.15):** A project costs USD 1 million and has a base-case NPV of exactly zero.') },
          { t: 'num', q: L('(a) Die Firma muss 500 000 über eine Aktienemission aufnehmen. Emissionskosten: 15 % des **Nettoerlöses**. APV? (in Tausend)', '(a) The firm must raise USD 500,000 through a stock issue. Issue costs are 15% of **net proceeds**. APV? (in thousands)'), a: -75, xp: 6, explain: '$0 - 0.15 \\times 500 = -75$' },
          { t: 'num', q: L('(b) Keine Emissionskosten, aber die Schuldenkapazität steigt um 500 000. Barwert der Steuerschilde: 76 000. APV? (in Tausend)', '(b) No issue costs, but debt capacity rises by USD 500,000. PV of the interest tax shields: USD 76,000. APV? (in thousands)'), a: 76, xp: 4, explain: '$0 + 76 = 76$' },
          { t: 'narr', text: L('**Q2 (BMA 18.17), Digital Organics:** Investition 1 000 (Tausend) heute, Cash Flows nach Steuern 600 im Jahr 1 und 700 im Jahr 2. $r_a = 12\\%$, Zins 8 %. Die Firma leiht 300 und zahlt sie in zwei gleichen Raten von 150 zurück. Steuerschild: 0.30 pro Dollar Zins, so riskant wie die Schulden.', '**Q2 (BMA 18.17), Digital Organics:** investment 1,000 (thousand) today, after-tax cash flows 600 in year 1 and 700 in year 2. $r_a = 12\\%$, borrowing rate 8%. The firm borrows 300 and repays it in two equal instalments of 150. Tax shield: USD 0.30 per dollar of interest, as risky as the debt.') },
          {
            t: 'table', xp: 22, q: L('Fülle aus (in Tausend).', 'Fill in (in thousands).'),
            cols: ['', L('Jahr 1', 'Year 1'), L('Jahr 2', 'Year 2')],
            rows: [
              { label: L('Schuld zu Jahresbeginn', 'Debt at start of year'), cells: [300, 150] },
              { label: L('Zins', 'Interest'), cells: [{ a: 24 }, { a: 12 }] },
              { label: L('Steuerschild', 'Tax shield'), cells: [{ a: 7.2 }, { a: 3.6 }] },
              { label: L('PV (8 %)', 'PV (8%)'), cells: [{ a: 7.2 / 1.08 }, { a: 3.6 / 1.08 ** 2 }] },
            ],
          },
          {
            t: 'num', q: L('APV von Digital Organics? (in Tausend)', 'APV of Digital Organics? (in thousands)'), a: -1000 + 600 / 1.12 + 700 / 1.12 ** 2 + 7.2 / 1.08 + 3.6 / 1.08 ** 2, xp: 10,
            explain: L('$NPV = -1000 + 600/1.12 + 700/1.12^2 = 93.75$; $PV(TS) = 6.67 + 3.09 = 9.75$; APV = 103.50. Der Steuerschild wird mit $r_d$ diskontiert, weil die Schulden einem fixen Plan folgen.', '$NPV = -1000 + 600/1.12 + 700/1.12^2 = 93.75$; $PV(TS) = 6.67 + 3.09 = 9.75$; APV = 103.50. The tax shield is discounted at $r_d$ because the debt follows a fixed schedule.'),
          },
          { t: 'narr', text: L('**Q3 (BMA 18.20), Solarboiler:** Investition 10 Mio., 1.75 Mio. pro Jahr nach Steuern für 10 Jahre, $r_a = 12\\%$. Finanziert mit 5 Mio. Schulden zu 8 % und 5 Mio. Eigenkapital, $T_c = 21\\%$. Die Schuld wird in gleichen Raten von 0.5 Mio. pro Jahr getilgt.', '**Q3 (BMA 18.20), solar water heaters:** investment USD 10m, USD 1.75m per year after tax for 10 years, $r_a = 12\\%$. Financed with USD 5m of debt at 8% and USD 5m of equity, $T_c = 21\\%$. The debt is repaid in equal instalments of USD 0.5m per year.') },
          { t: 'num', q: L('Basis-NPV? (in Tausend)', 'Base-case NPV? (in thousands)'), a: -10000 + 1750 * ann(0.12, 10), xp: 8, dec: 1, explain: '$-10\\,000 + 1750 \\times \\frac{1 - 1.12^{-10}}{0.12} = -112.1$' },
          {
            t: 'num', q: L('PV der Steuerschilde (Jahr $t$: Schuld $5000 - 500(t-1)$, Zins 8 %, $T_c = 21\\%$, diskontiert mit 8 %)? (in Tausend)', 'PV of the tax shields (year $t$: debt $5000 - 500(t-1)$, interest 8%, $T_c = 21\\%$, discounted at 8%)? (in thousands)'),
            a: Array.from({ length: 10 }, (_, i) => (5000 - 500 * i) * 0.08 * 0.21 / 1.08 ** (i + 1)).reduce((s, x) => s + x, 0), xp: 12, dec: 1,
            explain: L('Jahr 1: $5000 \\times 0.08 \\times 0.21 = 84$ → 77.78; Jahr 2: 75.6 → 64.81; … Jahr 10: 8.4 → 3.89. Summe 345.4. APV = −112.1 + 345.4 = **233.3** → annehmen.', 'Year 1: $5000 \\times 0.08 \\times 0.21 = 84$ → 77.78; year 2: 75.6 → 64.81; … year 10: 8.4 → 3.89. Total 345.4. APV = −112.1 + 345.4 = **233.3** → accept.'),
          },
          { t: 'num', q: L('(b) Emissionskosten von 400 auf die 5 Mio. Eigenkapital. Neue APV? (in Tausend)', '(b) Issue costs of USD 400,000 on the USD 5m of equity. New APV? (in thousands)'), a: -10000 + 1750 * ann(0.12, 10) + Array.from({ length: 10 }, (_, i) => (5000 - 500 * i) * 0.08 * 0.21 / 1.08 ** (i + 1)).reduce((s, x) => s + x, 0) - 400, xp: 6, dec: 1, explain: L('$233.3 - 400 = -166.7$ → ablehnen.', '$233.3 - 400 = -166.7$ → reject.') },
        ],
      },
    ],
  });
})(window.GAME);
