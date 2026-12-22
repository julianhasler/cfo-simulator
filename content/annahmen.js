/* Annahmen-Kompass: welche Annahme steckt dahinter, was folgt daraus, woran erkennt man sie, was gilt sonst.
 *   GAME.debtSwitch  – Weiche «Wie riskant ist der Steuerschild?» (Schuldpolitik wählen)
 *   GAME.assumptions – Gruppen mit rows { a, so, cue, not, tex, ref }
 * Erscheint als Seite und als Reiter «Annahmen» im Formelbuch. */
(function (G) {
  const L = G.L;
  const RISK = L('Steuerschild so riskant wie', 'Tax shield as risky as'), RATE = L('Diskontsatz', 'Discount rate'), PV = L('Wert', 'Value'), BETA = L('Beta entschulden', 'Unlever beta'), MET = L('Methode', 'Method');
  G.debtSwitch = [
    { name: L('Fix für immer', 'Fixed forever'), why: L('Der Betrag D steht fest, egal wie das Geschäft läuft. Also steht auch die Steuerersparnis fest.', 'The amount D is set, however business goes. So the tax saving is set too.'), facts: [
      [RISK, L('die **Schuld**', 'the **debt**')], [RATE, '$r_d$'], [PV, '$PV(TS) = \\frac{T_c r_d D}{r_d} = T_c D$'],
      [BETA, '$\\beta_a = \\frac{E}{V_L - T_c D}\\,\\beta_e + \\frac{D(1-T_c)}{V_L - T_c D}\\,\\beta_d$'], [MET, L('APV: $V_L = V_U + T_c D$', 'APV: $V_L = V_U + T_c D$')]] },
    { name: L('Fixer Fahrplan', 'Fixed schedule'), why: L('Rückzahlung nach Plan, z. B. Kredit über fünf Jahre oder LBO. Jede Schuldenhöhe ist heute schon bekannt.', 'Repayment on a schedule, e.g. a five-year loan or an LBO. Every debt level is already known today.'), facts: [
      [RISK, L('die **Schuld**', 'the **debt**')], [RATE, '$r_d$'], [PV, L('$PV(TS) = \\sum_t \\frac{T_c r_d D_{t-1}}{(1+r_d)^t}$. **Nicht** $T_c D$, das gilt nur für immer.', '$PV(TS) = \\sum_t \\frac{T_c r_d D_{t-1}}{(1+r_d)^t}$. **Not** $T_c D$, which only holds forever.')],
      [BETA, '$\\beta_a = \\frac{E\\,\\beta_e + (D - PV(TS))\\,\\beta_d}{V_L - PV(TS)}$'], [MET, L('APV. Die WACC passt nicht, weil D/V jedes Jahr anders ist.', 'APV. The WACC does not fit because D/V differs every year.')]] },
    { name: L('Konstantes D/V', 'Constant D/V'), why: L('Läuft es gut, nimmt die Firma mehr Schulden auf, läuft es schlecht, weniger. Künftige Steuerschilde schwanken also mit den Aktiven. Nur der erste ist schon bekannt.', 'If business goes well the firm borrows more, if badly less. So future tax shields move with the assets. Only the first is already known.'), facts: [
      [RISK, L('die **Aktiven** (ausser der erste: wie die Schuld)', 'the **assets** (except the first: like the debt)')], [RATE, L('$r_a$, der erste mit $r_d$', '$r_a$, the first at $r_d$')],
      [PV, '$V_L = \\frac{X}{WACC}, \\quad WACC = r_a - T_c r_d L\\,\\frac{1+r_a}{1+r_d}$'], [BETA, '$\\beta_a = \\frac{E}{V}\\,\\beta_e + \\frac{D}{V}\\,\\beta_d$'], [MET, L('WACC / Miles-Ezzell. Den Steuerschild nicht nochmals addieren.', 'WACC / Miles-Ezzell. Do not add the tax shield again.')]] },
    { name: L('Laufend angepasst', 'Continuously rebalanced'), why: L('Wie konstantes D/V, aber die Schuld folgt dem Firmenwert in jedem Augenblick. Auch der erste Steuerschild ist nicht mehr sicher.', 'Like constant D/V, but debt follows firm value at every instant. Even the first tax shield is no longer certain.'), facts: [
      [RISK, L('die **Aktiven**', 'the **assets**')], [RATE, '$r_a$'], [PV, '$WACC = r_a - T_c r_d L$'], [BETA, '$\\beta_a = \\frac{E}{V}\\,\\beta_e + \\frac{D}{V}\\,\\beta_d$'], [MET, L('WACC, vereinfachte Formel', 'WACC, simplified formula')]] },
  ];

  const row = (a, so, cue, not, ref, tex) => ({ a: L(...a), so: L(...so), cue: cue && L(...cue), not: not && L(...not), ref: Array.isArray(ref) ? L(...ref) : ref, tex });
  G.assumptions = [
    { title: L('Steuerschild und Schuldpolitik', 'Tax shield and debt policy'), rows: [
      row(['Die Schuld ist **fix**: Der Steuerschild ist so riskant wie die Schuld.', 'Debt is **fixed**: the tax shield is as risky as the debt.'],
        ['Mit $r_d$ diskontieren. Ist die Schuld zudem ewig, gilt $PV(TS) = T_c D$.', 'Discount at $r_d$. If the debt is also permanent, $PV(TS) = T_c D$.'],
        ['«permanent debt», «fixed amount», «CHF 800m für immer», Rückzahlungsplan', '"permanent debt", "fixed amount", "CHF 800m forever", repayment schedule'],
        ['Bei konstantem D/V wäre $T_c D$ zu hoch, weil der Steuerschild riskanter ist.', 'With constant D/V, $T_c D$ would be too high because the tax shield is riskier.'], 'H3 F./sl. 5–10 · H5 F./sl. 9–13'),
      row(['**D/V ist konstant**: Der Steuerschild ist so riskant wie die Aktiven.', '**D/V is constant**: the tax shield is as risky as the assets.'],
        ['Künftige Steuerschilde mit $r_a$, der nächste noch mit $r_d$. Genau das leistet Miles-Ezzell, also WACC verwenden.', 'Future tax shields at $r_a$, the next one still at $r_d$. That is exactly what Miles-Ezzell does, so use the WACC.'],
        ['«constant leverage ratio», «target D/V», «rebalances every year»', '"constant leverage ratio", "target D/V", "rebalances every year"'],
        ['Bei fixer Schuld ändert sich D/V mit dem Firmenwert, und eine einzige WACC ist falsch.', 'With fixed debt, D/V changes with firm value and a single WACC is wrong.'], 'H5 F./sl. 11–13, 32–34'),
      row(['Die Annahme trifft man **zweimal**: für die Vergleichsfirma und für das Projekt.', 'The assumption is made **twice**: for the comparable and for the project.'],
        ['Vergleichsfirma → Formel für $\\beta_a$ und damit $r_a$. Projekt → Wert des Steuerschilds. Die beiden dürfen verschieden sein.', 'Comparable → formula for $\\beta_a$ and thus $r_a$. Project → value of the tax shield. The two may differ.'],
        ['Zwei Halbsätze: einer über die «comparable firm», einer über das «new project»', 'Two half sentences: one about the "comparable firm", one about the "new project"'],
        ['Wer beides vermischt, bekommt im Folienbeispiel eine APV zwischen 2.9 und 6.2 statt 4.', 'Mixing them up moves the APV in the slide example anywhere between 2.9 and 6.2 instead of 4.'], 'H5 F./sl. 19–27'),
      row(['Die Firma hat **genug steuerbaren Gewinn**, um die Zinsen abzuziehen.', 'The firm has **enough taxable income** to deduct the interest.'],
        ['Nur dann spart jeder Franken Zins wirklich $T_c$.', 'Only then does every franc of interest really save $T_c$.'], null,
        ['Ohne Gewinn kein Steuerschild. Die Zinsen erhöhen nur den Verlustvortrag.', 'No profit, no tax shield. The interest only adds to the loss carry-forward.'], ['PS4 Aufgabe 6', 'PS4 question 6']),
    ] },
    { title: L('WACC, APV und Terminal Value', 'WACC, APV and terminal value'), rows: [
      row(['WACC der Vergleichsfirma direkt verwenden: **gleiches Geschäftsrisiko und gleiches Leverage**.', 'Using the comparable’s WACC directly: **same business risk and same leverage**.'],
        ['Nur dann ist es der richtige Satz. Sonst: WACC → $r_a$ zurückrechnen → mit dem neuen L wieder WACC.', 'Only then is it the right rate. Otherwise: WACC → back out $r_a$ → WACC again with the new L.'],
        ['«similar risk, but different debt ratio»', '"similar risk, but different debt ratio"'], null, 'H5 F./sl. 29–37', 'r_a = \\frac{WACC\\,(1+r_d) + T_c r_d L}{1 + r_d - T_c r_d L}'),
      row(['Der Hurdle Rate der Firma gilt nur für Projekte mit **demselben Risiko wie die ganze Firma**.', 'The firm’s hurdle rate only applies to projects with **the same risk as the whole firm**.'],
        ['Der Diskontsatz gehört zum Projekt, nicht zur Firma.', 'The discount rate belongs to the project, not to the firm.'], null,
        ['Sonst nimmt man zu riskante Projekte an und lehnt sichere ab.', 'Otherwise you accept projects that are too risky and reject safe ones.'], ['PS6 Aufgabe 4d', 'PS6 question 4d']),
      row(['Risikolose Schuld: $\\beta_d = 0$ und $r_d = r_f$.', 'Risk-free debt: $\\beta_d = 0$ and $r_d = r_f$.'],
        ['Der Term mit $\\beta_d$ fällt beim Entschulden weg.', 'The $\\beta_d$ term drops out when unlevering.'], ['«riskfree debt», «debt beta is zero»', '"riskfree debt", "debt beta is zero"'],
        ['$r_d$ mit CAPM und $\\beta_d$ berechnen.', 'Compute $r_d$ via CAPM with $\\beta_d$.'], 'H5 F./sl. 22–23'),
      row(['Terminal Value mit $g > 0$: Neue Investitionen verdienen **für immer mehr als ihre Kapitalkosten**.', 'Terminal value with $g > 0$: new investments earn **more than their cost of capital forever**.'],
        ['ROIC > WACC auf ewig. Ohne gute Begründung ist $g = 0$ oft vernünftiger.', 'ROIC > WACC forever. Without a good reason, $g = 0$ is often more sensible.'], null, null, 'H5 F./sl. 44–46', 'TV_T = \\frac{C_{T+1}}{WACC - g}'),
    ] },
    { title: L('Modigliani-Miller', 'Modigliani-Miller'), rows: [
      row(['**Perfekte Märkte**: keine Steuern, Konkurskosten, Transaktions-, Informations- oder Agency-Kosten.', '**Perfect markets**: no taxes, bankruptcy, transaction, information or agency costs.'],
        ['$V_L = V_U$, WACC $= r_a$ bei jedem Leverage.', '$V_L = V_U$, WACC $= r_a$ at any leverage.'], ['«perfect capital markets», «M&M world», «no taxes»', '"perfect capital markets", "M&M world", "no taxes"'],
        ['Jede Friktion ist ein möglicher Grund, warum Finanzierung zählt. Frag immer: Welche?', 'Every friction is a possible reason why financing matters. Always ask: which one?'], 'H1 F./sl. 42–47'),
      row(['Investoren leihen **zu denselben Bedingungen** wie Firmen.', 'Investors borrow **on the same terms** as firms.'],
        ['Hausgemachtes Leverage funktioniert. Weichen $V_L$ und $V_U$ ab, gibt es Arbitrage.', 'Homemade leverage works. If $V_L$ and $V_U$ differ, there is an arbitrage.'], ['«investors can borrow at the same rate»', '"investors can borrow at the same rate"'],
        ['Ist privater Kredit teurer, kann $V_L$ etwas über $V_U$ liegen, ohne dass sich Arbitrage lohnt.', 'If personal borrowing is more expensive, $V_L$ can lie somewhat above $V_U$ without a profitable arbitrage.'], 'H1 F./sl. 42–43'),
      row(['Die **Investitionspolitik ist fix**.', 'The **investment policy is fixed**.'],
        ['Finanzierung und Ausschüttung verteilen den Kuchen nur um.', 'Financing and payout only redistribute the pie.'], null,
        ['Bei Debt Overhang, Risk Shifting oder Empire Building verändert die Finanzierung die Projekte selbst.', 'With debt overhang, risk shifting or empire building, financing changes the projects themselves.'], 'H1 F./sl. 44 · H4 F./sl. 25–27'),
      row(['$r_d$ bleibt **konstant**, wenn das Leverage steigt.', '$r_d$ stays **constant** as leverage rises.'],
        ['$r_e$ ist eine Gerade in D/E.', '$r_e$ is a straight line in D/E.'], null, ['Wird die Schuld riskant, steigt $r_d$, und die Gerade flacht ab. Die WACC bleibt ohne Steuern trotzdem $r_a$.', 'Once debt is risky, $r_d$ rises and the line flattens. Without taxes the WACC still stays $r_a$.'], 'H1 F./sl. 45–46', 'r_e = r_a + \\frac{D}{E}(r_a - r_d)'),
    ] },
    { title: L('Ausschüttungen', 'Payouts'), rows: [
      row(['Perfekte Märkte und **unveränderte Investitionen**.', 'Perfect markets and **unchanged investment**.'],
        ['Dividende oder Rückkauf ist egal. Jeder kann sich seine Dividende selbst machen.', 'Dividend or buyback does not matter. Everyone can make their own dividend.'], null,
        ['Fällt für die Dividende ein Projekt mit positivem NPV weg, sinkt der Wert um diesen NPV.', 'If a positive-NPV project is dropped for the dividend, value falls by that NPV.'], 'H2 F./sl. 7–14'),
      row(['Der Rückkauf geschieht **zum fairen Marktpreis**.', 'The buyback happens **at the fair market price**.'],
        ['Der Kurs ändert sich nicht. Rückkauf zum Kurs **cum**, privater Nachkauf nach einer Dividende zum Kurs **ex**.', 'The price does not change. Buyback at the **cum** price, private reinvestment after a dividend at the **ex** price.'], null,
        ['Zu teuer zurückgekauft: Vermögen fliesst von den bleibenden zu den verkaufenden Aktionären.', 'If bought back too expensively, wealth moves from remaining to selling shareholders.'], 'H2 F./sl. 11–14'),
      row(['Kapitalgewinne sind **steuerfrei** ($T_g = 0$).', 'Capital gains are **tax-free** ($T_g = 0$).'],
        ['Der Kurs fällt am Ex-Tag um $D(1-T_d)$.', 'On the ex-date the price falls by $D(1-T_d)$.'], null, ['Allgemein mit beiden Steuersätzen rechnen. Bei $T_d = T_g$ fällt der Kurs genau um D.', 'In general use both tax rates. With $T_d = T_g$ the price falls by exactly D.'], ['H2 F. 24 · PS3 Aufgabe 5', 'H2 slide 24 · PS3 question 5'], '\\Delta P = D\\,\\frac{1-T_d}{1-T_g}'),
      row(['Beim Rückkauf wird nur der **Gewinn über dem Kaufpreis** besteuert.', 'In a buyback only the **gain above the purchase price** is taxed.'],
        ['Neue Investoren verlangen einen kleineren Anteil als bei einer Dividende.', 'New investors demand a smaller fraction than with a dividend.'], ['«tax basis», «capital loss is (not) deductible»', '"tax basis", "capital loss is (not) deductible"'],
        ['Ist bei der Dividende der Kapitalverlust abzugsfähig, kommt dasselbe heraus wie beim Rückkauf.', 'If the capital loss is deductible with the dividend, the result is the same as with the buyback.'], ['H2 F. 21 · PS3 Aufgabe 1', 'H2 slide 21 · PS3 question 1']),
      row(['**Klassisches System** oder **Imputation**?', '**Classical system** or **imputation**?'],
        ['Klassisch: doppelt besteuert, $(1-T_c)(1-T_d)$. Volle Imputation: Am Ende zählt nur der persönliche Satz.', 'Classical: taxed twice, $(1-T_c)(1-T_d)$. Full imputation: in the end only the personal rate matters.'], ['«imputation rate», «gross dividend»', '"imputation rate", "gross dividend"'],
        ['Teilweise Imputation: zuerst die Nettodividende durch $1 - T_{imp}$ teilen.', 'Partial imputation: first divide the net dividend by $1 - T_{imp}$.'], 'H2 F./sl. 19–22'),
    ] },
    { title: L('Persönliche Steuern und Miller', 'Personal taxes and Miller'), rows: [
      row(['$T_{pe} = T_{pd}$: Zinsen und Eigenkapitalerträge werden **gleich besteuert**.', '$T_{pe} = T_{pd}$: interest and equity income are **taxed equally**.'],
        ['Maximaler Vorteil, $T^* = T_c$. Diese Annahme steckt in $V_L = V_U + T_c D$.', 'Maximum advantage, $T^* = T_c$. This assumption is built into $V_L = V_U + T_c D$.'], null,
        ['Zinsen höher besteuert: $T^* < T_c$.', 'Interest taxed more heavily: $T^* < T_c$.'], 'H3 F./sl. 12–14', 'T^* = 1 - \\frac{(1-T_c)(1-T_{pe})}{1-T_{pd}}'),
      row(['$T_{pe} = 0$ und $T_{pd} = T_c$ (Gleichgewicht von **Miller**).', '$T_{pe} = 0$ and $T_{pd} = T_c$ (**Miller** equilibrium).'],
        ['$T^* = 0$: Keine einzelne Firma kann mit Schulden Wert schaffen, und $r_d(1-T_c) = r_e$.', '$T^* = 0$: no single firm can create value with debt, and $r_d(1-T_c) = r_e$.'], ['«marginal investor in the corporate tax bracket»', '"marginal investor in the corporate tax bracket"'],
        ['Haben Firmen nur begrenzt Gewinn zum Abschirmen (Kompromiss-Theorie), liegt $T^*$ zwischen 0 und $T_c$.', 'If firms have limited income to shield (compromise theory), $T^*$ lies between 0 and $T_c$.'], 'H3 F./sl. 16–23'),
      row(['Mit persönlichen Steuern ist der Steuerschild so riskant wie die Schuld **nach Steuern**.', 'With personal taxes the tax shield is as risky as the debt **after tax**.'],
        ['Diskontsatz $r_d(1-T_{pd})$. Bei ewiger Schuld: $PV(TS) = T^* D$.', 'Discount rate $r_d(1-T_{pd})$. With permanent debt: $PV(TS) = T^* D$.'], null, null, 'H3 F./sl. 14–15'),
    ] },
    { title: L('Konkurs, Information und Agency', 'Bankruptcy, information and agency'), rows: [
      row(['Gläubiger sind **rational** und preisen alles ein.', 'Creditors are **rational** and price everything in.'],
        ['Erwartete Konkurs- und Agency-Kosten tragen ex ante die **Aktionäre**, über einen höheren Nennwert oder Zins.', 'Expected bankruptcy and agency costs are borne ex ante by the **shareholders**, through a higher face value or rate.'], ['Boom/Slump-Aufgabe: «What face value do they require?»', 'Boom/slump question: "What face value do they require?"'],
        ['Ex post, wenn der Konkurs da ist, trifft es die Gläubiger.', 'Ex post, once bankruptcy happens, creditors bear them.'], ['H3 F. 34–36 · PS4', 'H3 slides 34–36 · PS4'], 'D(1+r) = p_B F + p_S (V_S - BK)'),
      row(['Alte Schulden haben **Vorrang** und werden nicht neu verhandelt.', 'Old debt has **priority** and is not renegotiated.'],
        ['Debt Overhang: Aktionäre investieren nur, wenn NPV > Vermögenstransfer an die Gläubiger.', 'Debt overhang: shareholders only invest if NPV > wealth transfer to creditors.'], null,
        ['Mit einem Vergleich (Workout) oder Chapter 11 lässt sich das Projekt retten.', 'A workout or Chapter 11 can save the project.'], 'H3 F./sl. 37–41'),
      row(['**Beschränkte Haftung**: Aktionäre können nicht unter null fallen.', '**Limited liability**: shareholders cannot fall below zero.'],
        ['Das Eigenkapital ist ein Call auf die Aktiven. Mehr Risiko nützt den Aktionären (Risk Shifting).', 'Equity is a call on the assets. More risk benefits shareholders (risk shifting).'], null,
        ['Ohne beschränkte Haftung ist die Schuld risikolos, $F = D(1+r_f)$.', 'Without limited liability the debt is risk-free, $F = D(1+r_f)$.'], ['PS4 Zusatzaufgabe 1e · W13', 'PS4 further question 1e · W13']),
      row(['Manager **wissen mehr** als Investoren und handeln für die alten Aktionäre.', 'Managers **know more** than investors and act for existing shareholders.'],
        ['Eine Kapitalerhöhung ist ein schlechtes Signal. Pecking Order: intern → Schuld → Eigenkapital.', 'An equity issue is a bad signal. Pecking order: internal → debt → equity.'], null,
        ['Bei gleicher Information gibt es kein Lemons-Problem und keine Rangfolge.', 'With equal information there is no lemons problem and no ranking.'], 'H4 F./sl. 5–17'),
    ] },
    { title: L('Optionen', 'Options'), rows: [
      row(['Die Option lässt sich mit Aktie und Bond **nachbauen**, ohne Arbitrage.', 'The option can be **replicated** with stock and bond, no arbitrage.'],
        ['Mit $q$ gewichten und mit $r_f$ diskontieren. Die echte Wahrscheinlichkeit und die Risikoneigung spielen keine Rolle.', 'Weight with $q$ and discount at $r_f$. True probabilities and risk preferences play no role.'], null,
        ['Es heisst **nicht**, dass Investoren risikoneutral sind.', 'It does **not** mean investors are risk-neutral.'], 'H6a F./sl. 4–16', 'q = \\frac{(1+r_f) - d}{u - d}'),
      row(['**Black-Scholes**: lognormaler Kurs, konstante σ und r, europäisch, keine Dividenden.', '**Black-Scholes**: lognormal price, constant σ and r, European, no dividends.'],
        ['Fünf Inputs reichen: S, K, t, r, σ.', 'Five inputs are enough: S, K, t, r, σ.'], null,
        ['Mit bekannten Dividenden: S durch $S - PV(Div)$ ersetzen.', 'With known dividends: replace S by $S - PV(Div)$.'], 'H6a F./sl. 20–23'),
      row(['**Europäische** Optionen, gleiches K, gleiche Laufzeit, keine Dividenden.', '**European** options, same K, same maturity, no dividends.'],
        ['Put-Call-Parität gilt.', 'Put-call parity holds.'], null, ['Beim amerikanischen Put kann vorzeitige Ausübung lohnen, dann gilt die Gleichung nicht mehr exakt.', 'With an American put early exercise can pay, and the equation no longer holds exactly.'], 'H6a F./sl. 20, 29–30', 'C - P = S - PV(K)'),
      row(['Die Aktie zahlt **keine Dividende**.', 'The stock pays **no dividend**.'],
        ['Einen amerikanischen Call nie vorzeitig ausüben, er ist gleich viel wert wie der europäische.', 'Never exercise an American call early; it is worth the same as the European one.'], null,
        ['Mit Dividende kann Ausüben kurz vor dem Ex-Tag optimal sein.', 'With a dividend, exercising just before the ex-date can be optimal.'], 'H6a F./sl. 29'),
    ] },
    { title: L('Realoptionen und Risikomanagement', 'Real options and risk management'), rows: [
      row(['Passiver NPV: **jetzt oder nie**, und danach keine Entscheidungen mehr.', 'Passive NPV: **now or never**, and no decisions afterwards.'],
        ['Er unterschätzt Projekte mit Flexibilität. Expanded NPV = passiver NPV + Wert der Optionen.', 'It underestimates projects with flexibility. Expanded NPV = passive NPV + value of options.'], ['«can be delayed», «can be sold», «may expand»', '"can be delayed", "can be sold", "may expand"'], null, 'W12 F./sl. 3–5'),
      row(['Kosten beim Warten: **wachsen sie oder bleiben sie gleich?**', 'Cost while waiting: **does it grow or stay the same?**'],
        ['Im Ölbeispiel wächst I mit $r_f$: $I_1 = I(1+r_f)$. Ist ein fester Betrag gegeben, nimm diesen.', 'In the oil example I grows at $r_f$: $I_1 = I(1+r_f)$. If a fixed amount is given, use that.'], null, null, 'W12 F./sl. 11'),
      row(['Derivate sind **fair bewertet** (NPV = 0).', 'Derivatives are **fairly priced** (NPV = 0).'],
        ['Absichern allein schafft keinen Wert.', 'Hedging alone creates no value.'], null,
        ['Wert entsteht erst, wenn dadurch Konkurskosten oder teure externe Finanzierung wegfallen.', 'Value only arises if it avoids bankruptcy costs or expensive external financing.'], 'W12 F./sl. 19–26, 41–45'),
    ] },
    { title: L('Warrants und Wandelanleihen', 'Warrants and convertibles'), rows: [
      row(['Die Firma gibt bei Ausübung **neue Aktien** aus und erhält K.', 'On exercise the firm issues **new shares** and receives K.'],
        ['Verwässerung: Ein Warrant ist der Bruchteil $\\lambda$ eines Calls auf die **Aktiven** mit Ausübungspreis $nK$.', 'Dilution: a warrant is the fraction $\\lambda$ of a call on the **assets** with exercise price $nK$.'], null,
        ['Beim gewöhnlichen Call wechselt eine bestehende Aktie den Besitzer, nichts wird verwässert.', 'With an ordinary call an existing share changes hands and nothing is diluted.'], 'W13 F./sl. 7–8', 'W = \\lambda\\,C(V, t, nK, r, \\sigma_V)'),
      row(['V enthält **alle** Aktiven, auch den Erlös aus neu ausgegebenen Warrants.', 'V includes **all** assets, also the proceeds from newly issued warrants.'],
        ['Zuerst V bestimmen, dann $W$ abziehen, dann durch die alten Aktien teilen.', 'First determine V, then subtract $W$, then divide by the old shares.'], ['«the firm issues warrants for 5 each»', '"the firm issues warrants for 5 each"'], null, ['PS8 Aufgabe 1', 'PS8 question 1'], 'S = \\frac{V - W}{n}'),
      row(['Wandelanleihe ist ein **Zerobond** und wird erst **bei Fälligkeit** gewandelt.', 'The convertible is a **zero-coupon bond**, converted only **at maturity**.'],
        ['Drei Zonen: $V_T$ · F · $\\lambda V_T$. Gewandelt wird bei $V_T > F/\\lambda$.', 'Three zones: $V_T$ · F · $\\lambda V_T$. Conversion if $V_T > F/\\lambda$.'], null,
        ['Mit Coupons oder Dividenden: V um deren Barwert kürzen.', 'With coupons or dividends: reduce V by their present value.'], ['W13 · PS8 Aufgabe 8', 'W13 · PS8 question 8'], 'CB = V - C(V, F) + \\lambda\\,C(V, F/\\lambda)'),
    ] },
    { title: L('Diskontsätze und CAPM', 'Discount rates and the CAPM'), rows: [
      row(['Investoren sind **breit diversifiziert**.', 'Investors are **well diversified**.'],
        ['Nur Marktrisiko (Beta) wird entschädigt, nicht die Gesamtvolatilität.', 'Only market risk (beta) is rewarded, not total volatility.'], null, null, 'H1 F./sl. 15–21', 'E[r_i] = r_f + \\beta_i (E[r_m] - r_f)'),
      row(['**Perfekte und vollständige** Kapitalmärkte (Fisher-Separation).', '**Perfect and complete** capital markets (Fisher separation).'],
        ['Alle Aktionäre wollen dasselbe: den NPV maximieren.', 'All shareholders want the same thing: maximise NPV.'], null,
        ['Sonst zählt, ob jemand das Geld heute oder morgen braucht.', 'Otherwise it matters whether someone needs the money today or tomorrow.'], 'H1 F./sl. 9'),
      row(['«Marktrisikoprämie» oder «Marktrendite»?', '"Market risk premium" or "market return"?'],
        ['Die Prämie ist schon $r_m - r_f$. Ist $r_m$ gegeben, zuerst $r_f$ abziehen.', 'The premium is already $r_m - r_f$. If $r_m$ is given, subtract $r_f$ first.'], null, null, 'H1 F./sl. 21–23'),
    ] },
  ];
  // «F./sl.» je nach Sprache
  const loc = (r) => (typeof r === 'string' ? L(r.replace(/F\.\/sl\./g, 'F.'), r.replace(/F\.\/sl\./g, 'slides')) : r);
  G.assumptions.forEach((g) => g.rows.forEach((r) => { r.ref = loc(r.ref); }));
})(window.GAME);
