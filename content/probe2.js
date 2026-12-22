/* Probeprüfung 2 – gleiches Format wie Probeprüfung 1 (20 W/F + vier Blöcke, 90 P.), andere Aufgabentypen:
 *   Kapital beschaffen mit persönlichen Steuern, Schuldpolitik (fix vs. konstantes D/V), Ausbau und Abbruch, Wandelanleihe.
 * ladder: Lösungsschritte zum Herausziehen (Worum geht es? · Idee · Rezept · Zahlen einsetzen). Schritt 1 gratis, danach höchstens halbe Punkte. */
(function (G) {
  const L = G.L;
  const f = (x, d = 2) => G.f(x, d);
  const pc = (x, d = 0) => G.pc(x, d);
  const pq = (x, d = 2) => `${f(x * 100, d)}\\%`;

  /* ---------- Teil 1: Wahr/Falsch, Schwerpunkt Annahmen. n = Denkanstoss, verrät die Antwort nicht ---------- */
  const W = (ok, de, en, wde, wen, nde, nen) => ({ ok, s: L(de, en), why: L(wde, wen), n: L(nde, nen) });
  const TF = [
    W(true, 'Bleibt der Schuldenbetrag für immer fix, ist der Steuerschild so riskant wie die Schuld und wird mit $r_d$ diskontiert.', 'If the amount of debt is fixed forever, the tax shield is as risky as the debt and is discounted at $r_d$.',
      'Wahr. Der Zins steht fest, also auch die Steuerersparnis. Bei ewiger Schuld folgt $PV(TS) = T_c D$ (H5 F.11–13).', 'True. The interest is set, and so is the tax saving. With perpetual debt $PV(TS) = T_c D$ (H5 slides 11–13).',
      'Wovon hängt der Zins im Jahr 5 ab: vom Geschäftsgang oder vom Kreditvertrag?', 'What does the interest in year 5 depend on: on how business goes, or on the loan contract?'),
    W(false, 'Weil die Steuerersparnis den Aktionären zugutekommt, muss man den Steuerschild mit $r_e$ diskontieren.', 'Because the tax savings accrue to shareholders, the tax shield must be discounted at $r_e$.',
      'Falsch. Der Satz richtet sich nach dem Risiko des Cash Flows, nicht danach, wer ihn bekommt.', 'False. The rate depends on the risk of the cash flow, not on who receives it.',
      'Gehört ein Diskontsatz zum Empfänger des Geldes oder zum Risiko des Geldes?', 'Does a discount rate belong to whoever gets the money, or to how risky the money is?'),
    W(false, 'Für einen Kredit über fünf Jahre gilt $PV(TS) = T_c D$.', 'For a five-year loan, $PV(TS) = T_c D$.',
      'Falsch. Die Kurzformel gilt nur bei **ewiger** fixer Schuld. Bei fünf Jahren summiert man fünf einzelne Steuerschilde.', 'False. The shortcut only holds for **perpetual** fixed debt. With five years you add up five separate tax shields.',
      'Die Kurzformel ist eine ewige Rente: $T_c r_d D / r_d$. Passt das zur Laufzeit?', 'The shortcut is a perpetuity: $T_c r_d D / r_d$. Does that fit the maturity?'),
    W(false, 'Bei Miles-Ezzell werden alle Steuerschilde, auch der erste, mit $r_a$ diskontiert.', 'In Miles-Ezzell all tax shields, including the first, are discounted at $r_a$ throughout.',
      'Falsch. Die heutige Schuld ist bekannt, darum ist der **erste** Steuerschild so sicher wie die Schuld. Daher der Faktor $\\frac{1+r_a}{1+r_d}$.', 'False. Today’s debt is known, so the **first** tax shield is as safe as the debt. Hence the factor $\\frac{1+r_a}{1+r_d}$.',
      'Kennt man die Schuld, die den Zins in einem Jahr bestimmt, schon heute?', 'Do you already know today the debt that sets next year’s interest?'),
    W(true, 'Passt die Firma ihre Schulden laufend an ein konstantes D/V an, gilt $WACC = r_a - T_c r_d L$.', 'If the firm continuously rebalances to a constant D/V, then $WACC = r_a - T_c r_d L$.',
      'Wahr. Bei stetiger Anpassung fällt der Faktor $\\frac{1+r_a}{1+r_d}$ weg.', 'True. With continuous rebalancing the factor $\\frac{1+r_a}{1+r_d}$ disappears.',
      'Woher kommt der Korrekturfaktor bei Miles-Ezzell, und was passiert, wenn die Periode winzig wird?', 'Where does the correction factor in Miles-Ezzell come from, and what happens when the period becomes tiny?'),
    W(false, 'Die Formel $\\beta_a = \\frac{E}{V}\\beta_e + \\frac{D}{V}\\beta_d$ darf man nur ohne Steuern verwenden.', 'The formula $\\beta_a = \\frac{E}{V}\\beta_e + \\frac{D}{V}\\beta_d$ may only be used without taxes.',
      'Falsch. Sie gilt auch mit Steuern, wenn der Steuerschild so riskant ist wie die Aktiven (konstantes D/V).', 'False. It also holds with taxes if the tax shield is as risky as the assets (constant D/V).',
      'Hat der Steuerschild dasselbe Beta wie die Aktiven, verändert er dann den Durchschnitt?', 'If the tax shield has the same beta as the assets, does it change the average?'),
    W(true, 'Ändert sich nur die Schuldpolitik des neuen Projekts, bleibt das aus der Vergleichsfirma geschätzte $r_a$ gleich.', 'If only the debt policy of the new project changes, the $r_a$ estimated from the comparable stays the same.',
      'Wahr. Die Annahme trifft man zweimal: einmal für die Vergleichsfirma (Beta), einmal für das Projekt (Wert des Steuerschilds).', 'True. The assumption is made twice: once for the comparable (beta), once for the project (value of the tax shield).',
      'An welcher Firma misst du das Beta?', 'On which firm do you measure the beta?'),
    W(false, 'Für ein LBO mit schneller Rückzahlung eignet sich die WACC mit dem Leverage beim Start.', 'For an LBO with fast repayment, the WACC with the initial leverage is suitable.',
      'Falsch. D/V ändert sich jedes Jahr. Schulden nach Fahrplan → APV.', 'False. D/V changes every year. Debt on a schedule → APV.',
      'Welche eine Grösse muss konstant bleiben, damit ein einziger Diskontsatz reicht?', 'Which single quantity must stay constant for one discount rate to be enough?'),
    W(true, 'Wer im Terminal Value für immer $g > 0$ annimmt, unterstellt, dass neue Investitionen mehr verdienen als ihre Kapitalkosten.', 'Assuming $g > 0$ forever in the terminal value implies that new investments earn more than their cost of capital.',
      'Wahr laut Vorlesung (H5 F.44–46): ROIC > WACC für immer. Ohne Begründung ist $g = 0$ oft vernünftiger.', 'True according to the lecture (H5 slides 44–46): ROIC > WACC forever. Without a business case, $g = 0$ is often more reasonable.',
      'Wachstum kostet Investitionen. Was müssen diese bringen, damit der Wert steigt?', 'Growth costs investment. What must that investment earn for value to rise?'),
    W(true, 'Sind die persönlichen Steuersätze auf Zinsen und Eigenkapitalerträge gleich, beträgt der Nettosteuervorteil der Schuld $T^* = T_c$.', 'If personal tax rates on interest and equity income are equal, the net tax advantage of debt is $T^* = T_c$.',
      'Wahr. In $T^* = 1 - \\frac{(1-T_c)(1-T_{pe})}{1-T_{pd}}$ kürzen sich die persönlichen Steuern weg.', 'True. In $T^* = 1 - \\frac{(1-T_c)(1-T_{pe})}{1-T_{pd}}$ the personal taxes cancel.',
      'Setze $T_{pe} = T_{pd}$ in die Formel für $T^*$ ein.', 'Set $T_{pe} = T_{pd}$ in the formula for $T^*$.'),
    W(false, 'Im Gleichgewicht von Miller kann eine einzelne Firma ihren Wert steigern, indem sie mehr Schulden aufnimmt.', 'In Miller’s equilibrium a single firm can raise its value by taking on more debt.',
      'Falsch. Der Zins ist so weit gestiegen, dass $r_d(1-T_c) = r_e$ gilt. Der Vorteil ist wegkonkurriert, $T^* = 0$.', 'False. The interest rate has risen until $r_d(1-T_c) = r_e$. The advantage is competed away, $T^* = 0$.',
      'Was würden alle Firmen tun, wenn der Vorteil noch da wäre?', 'What would every firm do if the advantage were still there?'),
    W(false, 'Bei $T_{pe} = 0$ und $T_{pd} = T_c$ ist der Steuervorteil der Schuld am grössten.', 'With $T_{pe} = 0$ and $T_{pd} = T_c$ the tax advantage of debt is at its maximum.',
      'Falsch. Dann ist er genau null: Was die Firma spart, zahlt der Obligationär.', 'False. Then it is exactly zero: what the firm saves, the bondholder pays.',
      'Verfolge einen Franken als Zins und einen Franken als Gewinn bis zum Investor. Wer zahlt wo?', 'Follow one franc as interest and one franc as profit all the way to the investor. Who pays where?'),
    W(true, 'Mit persönlichen Steuern und einem Steuerschild, der so riskant ist wie die Schuld, diskontiert man ihn mit $r_d(1-T_{pd})$.', 'With personal taxes and a tax shield as risky as the debt, you discount it at $r_d(1-T_{pd})$.',
      'Wahr. Der Cash Flow ist nach persönlichen Steuern gerechnet, also muss es auch der Satz sein.', 'True. The cash flow is after personal taxes, so the rate must be too.',
      'Cash Flow und Diskontsatz müssen auf derselben Stufe stehen: vor oder nach persönlichen Steuern?', 'Cash flow and discount rate must be on the same level: before or after personal taxes?'),
    W(true, 'Der Beweis von M&M I braucht die Annahme, dass Investoren zu denselben Bedingungen Geld leihen können wie Firmen.', 'The proof of M&M I needs the assumption that investors can borrow on the same terms as firms.',
      'Wahr. Nur dann können sie das Leverage der Firma selbst nachbauen (hausgemachtes Leverage).', 'True. Only then can they replicate the firm’s leverage themselves (homemade leverage).',
      'Wie funktioniert hausgemachtes Leverage, und was wäre, wenn dein Kredit 12 % kostet und der der Firma 4 %?', 'How does homemade leverage work, and what if your loan costs 12% and the firm’s 4%?'),
    W(false, 'M&M I gilt nur, wenn die Investoren risikoneutral sind.', 'M&M I only holds if investors are risk-neutral.',
      'Falsch. Der Beweis ist ein Arbitrage-Argument und braucht keine Annahme über die Risikoneigung.', 'False. The proof is an arbitrage argument and needs no assumption about risk preferences.',
      'Hängt eine Arbitrage davon ab, wie ängstlich jemand ist?', 'Does an arbitrage depend on how fearful someone is?'),
    W(false, 'Auch wenn die Schuld riskant wird und $r_d$ steigt, bleibt $r_e$ linear in D/E.', 'Even when debt becomes risky and $r_d$ rises, $r_e$ stays linear in D/E.',
      'Falsch. $r_e = r_a + \\frac{D}{E}(r_a - r_d)$ ist nur bei konstantem $r_d$ eine Gerade. Steigt $r_d$, flacht die Kurve ab.', 'False. $r_e = r_a + \\frac{D}{E}(r_a - r_d)$ is a straight line only for constant $r_d$. If $r_d$ rises, the curve flattens.',
      'Was ist in M&M II die Steigung, und bleibt sie gleich?', 'What is the slope in M&M II, and does it stay the same?'),
    W(true, 'Die Irrelevanz der Dividenden setzt voraus, dass die Investitionspolitik nicht von der Ausschüttung abhängt.', 'Dividend irrelevance presupposes that investment policy does not depend on the payout.',
      'Wahr. Nur die Verpackung ändert sich, nicht die Projekte (H2).', 'True. Only the packaging changes, not the projects (H2).',
      'Was passiert mit dem Kuchen, wenn für die Dividende ein gutes Projekt gestrichen wird?', 'What happens to the pie if a good project is cancelled to pay the dividend?'),
    W(false, 'Streicht eine Firma ein Projekt mit positivem NPV, um eine Dividende zu zahlen, ist das nach M&M irrelevant.', 'If a firm cancels a positive-NPV project to pay a dividend, M&M says this is irrelevant.',
      'Falsch. Damit ändert sich die Investitionspolitik, und die Firma verliert genau diesen NPV.', 'False. This changes investment policy, and the firm loses exactly that NPV.',
      'Welche Annahme von M&M wird hier verletzt?', 'Which M&M assumption is violated here?'),
    W(false, 'Die erwarteten Konkurskosten tragen aus heutiger Sicht (ex ante) die Gläubiger.', 'From today’s perspective (ex ante), the expected bankruptcy costs are borne by the creditors.',
      'Falsch. Rationale Gläubiger preisen sie ein und verlangen einen höheren Nennwert oder Zins. Ex ante zahlen die **Aktionäre**.', 'False. Rational creditors price them in and demand a higher face value or rate. Ex ante the **shareholders** pay.',
      'Weiss die Bank beim Unterschreiben, dass ein Konkurs teuer wird? Was tut sie dann?', 'Does the bank know when signing that bankruptcy is costly? What does it do about it?'),
    W(true, 'Konkurskosten, die man an tatsächlich bankrotten Firmen misst, unterschätzen wahrscheinlich die Kosten einer typischen Firma.', 'Bankruptcy costs measured on firms that actually went bankrupt probably underestimate the costs of a typical firm.',
      'Wahr. Firmen mit hohen Konkurskosten verschulden sich wenig und fehlen darum in der Stichprobe (Glover).', 'True. Firms with high bankruptcy costs borrow little and are therefore missing from the sample (Glover).',
      'Welche Firmen landen gar nicht erst in dieser Stichprobe?', 'Which firms never make it into this sample?'),
    W(true, 'Aktionäre finanzieren ein Projekt trotz Debt Overhang, wenn sein NPV grösser ist als der Vermögenstransfer an die Gläubiger.', 'Despite debt overhang, shareholders fund a project if its NPV exceeds the wealth transfer to creditors.',
      'Wahr. Genau das ist die Bedingung aus PS4: NPV − Transfer > 0.', 'True. That is exactly the condition from PS4: NPV − transfer > 0.',
      'Was bleibt den Aktionären, nachdem die alten Gläubiger ihren Teil bekommen haben?', 'What is left for shareholders after the old creditors have taken their part?'),
    W(false, 'Eine Firma in finanzieller Notlage (financial distress) ist immer auch wirtschaftlich nicht überlebensfähig.', 'A firm in financial distress is always economically unviable.',
      'Falsch. Jede gute Firma lässt sich mit genug Schulden in Not bringen. Das Geschäft kann trotzdem gesund sein.', 'False. Any good firm can be pushed into distress with enough debt. The business can still be healthy.',
      'Liegt das Problem auf der linken oder auf der rechten Seite der Bilanz?', 'Is the problem on the left or on the right side of the balance sheet?'),
    W(false, 'Nach der Pecking-Order-Theorie bewegt sich jede Firma auf ein Ziel-D/V zu.', 'According to the pecking order theory every firm moves towards a target D/V.',
      'Falsch. Das sagt die Trade-off-Theorie. In der Pecking Order ergibt sich das Leverage aus dem vergangenen Finanzierungsbedarf.', 'False. That is the trade-off theory. In the pecking order, leverage results from past financing needs.',
      'Welche der beiden Theorien kennt ein Optimum?', 'Which of the two theories has an optimum?'),
    W(true, 'Das Lemons-Problem ist bei Schulden kleiner als bei Aktien, weil der Wert der Schuld weniger vom wahren Firmenwert abhängt.', 'The lemons problem is smaller for debt than for equity because the value of debt depends less on the true firm value.',
      'Wahr. Risikolose Schuld ist für jeden Firmentyp gleich viel wert und hat gar kein Lemons-Problem.', 'True. Risk-free debt is worth the same for every firm type and has no lemons problem at all.',
      'Wessen Auszahlung ändert sich stärker, wenn sich herausstellt, dass die Firma schlechter ist als gedacht?', 'Whose payoff changes more when the firm turns out worse than expected?'),
    W(false, 'Die risikoneutrale Bewertung nimmt an, dass Investoren tatsächlich risikoneutral sind.', 'Risk-neutral valuation assumes that investors actually are risk-neutral.',
      'Falsch. Sie funktioniert, weil man die Option nachbauen kann. Dann ist der Preis für alle derselbe.', 'False. It works because the option can be replicated. Then the price is the same for everyone.',
      'Ist $q$ eine Meinung über die Zukunft oder ein Rechentrick aus der Replikation?', 'Is $q$ an opinion about the future or a computational trick from replication?'),
    W(true, 'Black-Scholes nimmt an, dass der Aktienkurs lognormal verteilt ist.', 'Black-Scholes assumes that the stock price is lognormally distributed.',
      'Wahr (H6a). Es ist das Binomialmodell mit unendlich vielen kleinen Schritten.', 'True (H6a). It is the binomial model with infinitely many small steps.',
      'Kann ein Aktienkurs unter null fallen? Welche Verteilung passt dazu?', 'Can a stock price fall below zero? Which distribution fits that?'),
    W(false, 'Für den Black-Scholes-Wert eines Calls braucht man die erwartete Rendite der Aktie.', 'To compute the Black-Scholes value of a call you need the expected return of the stock.',
      'Falsch. Man braucht S, K, t, r und σ. Die erwartete Rendite steckt bereits im Kurs S.', 'False. You need S, K, t, r and σ. The expected return is already reflected in the price S.',
      'Zähle die fünf Inputs auf.', 'List the five inputs.'),
    W(false, 'Die Put-Call-Parität $C - P = S - PV(K)$ gilt auch für amerikanische Puts immer exakt.', 'Put-call parity $C - P = S - PV(K)$ always holds exactly for American puts too.',
      'Falsch. Sie gilt für europäische Optionen. Beim amerikanischen Put kann vorzeitige Ausübung lohnen, dann ist er mehr wert.', 'False. It holds for European options. With an American put, early exercise can pay, so it is worth more.',
      'Das Argument hält beide Portfolios bis zum Ende. Darf jemand vorher aussteigen?', 'The argument holds both portfolios to the end. Can someone get out earlier?'),
    W(true, 'Einen amerikanischen Put vorzeitig auszuüben kann sich auch ohne Dividenden lohnen.', 'Exercising an American put early can be optimal even without dividends.',
      'Wahr. Man bekommt K früher und verdient darauf Zinsen.', 'True. You receive K earlier and earn interest on it.',
      'Bekommst oder bezahlst du K bei einem Put? Was ist früher besser?', 'With a put, do you receive or pay K? What is better sooner?'),
    W(false, 'Das Beta eines Calls bleibt über die Laufzeit konstant.', 'The beta of a call stays constant over its life.',
      'Falsch. Es ändert sich mit Kurs und Restlaufzeit. Darum gibt es keinen einen richtigen DCF-Satz für Optionen (W12 F.15–16).', 'False. It changes with the price and remaining time. So there is no single correct DCF rate for options (W12 slides 15–16).',
      'Wie stark gehebelt ist ein Call tief im Geld, wie stark einer weit aus dem Geld?', 'How levered is a call deep in the money, and one far out of the money?'),
    W(true, 'Der passive NPV unterstellt, dass man das Projekt nur jetzt starten kann und danach unverändert durchzieht.', 'The passive NPV assumes that the project can only be started now and is then carried through unchanged.',
      'Wahr. Genau diese Annahmen lockern Realoptionen (W12 F.3–5).', 'True. Real options relax exactly these assumptions (W12 slides 3–5).',
      'Wo kommen in einer gewöhnlichen DCF-Tabelle spätere Entscheidungen vor?', 'Where do later decisions appear in an ordinary DCF table?'),
    W(false, 'Bei einer Folgeinvestition ist der Basiswert der Option der **NPV** des Folgeprojekts.', 'For a follow-on investment, the underlying of the option is the **NPV** of the follow-on project.',
      'Falsch. Basiswert ist der **Bruttowert** der Cash Flows. Die Investition ist der Ausübungspreis und darf nicht doppelt zählen.', 'False. The underlying is the **gross value** of the cash flows. The investment is the exercise price and must not count twice.',
      'Welche Rolle spielt die Investition, wenn die Option ein Call ist?', 'What role does the investment play if the option is a call?'),
    W(false, 'In $W = \\lambda\\,C(V, \\cdot)$ ist der Ausübungspreis des Calls $mK$, also was die Warrant-Inhaber bezahlen.', 'In $W = \\lambda\\,C(V, \\cdot)$ the exercise price of the call is $mK$, i.e. what the warrant holders pay.',
      'Falsch. Er ist $nK$: Ausgeübt wird, wenn die Aktiven pro **alter** Aktie mehr wert sind als K.', 'False. It is $nK$: they exercise when the assets per **old** share are worth more than K.',
      'Ab welchem $V_T$ ist eine alte Aktie mehr wert als K?', 'From which $V_T$ on is an old share worth more than K?'),
    W(true, 'Eine Wandelanleihe (Zerobond, Nennwert total F) wird bei Fälligkeit genau dann gewandelt, wenn $V_T > F/\\lambda$.', 'A convertible (zero coupon, total face value F) is converted at maturity exactly when $V_T > F/\\lambda$.',
      'Wahr. Wandeln bringt $\\lambda V_T$, halten bringt höchstens F.', 'True. Converting gives $\\lambda V_T$, holding gives at most F.',
      'Vergleiche, was man beim Wandeln bekommt, mit dem, was man beim Halten bekommt.', 'Compare what you get by converting with what you get by holding.'),
    W(false, 'Laut CAPM bringt eine Aktie mit hoher Gesamtvolatilität immer eine hohe erwartete Rendite.', 'According to the CAPM, a stock with high total volatility always has a high expected return.',
      'Falsch. Nur das nicht diversifizierbare Risiko (Beta) wird entschädigt.', 'False. Only non-diversifiable risk (beta) is rewarded.',
      'Welchen Teil des Risikos kannst du gratis loswerden?', 'Which part of the risk can you get rid of for free?'),
    W(true, 'Dass sich alle Aktionäre auf «maximiere den NPV» einigen (Fisher-Separation), setzt perfekte Kapitalmärkte voraus.', 'That all shareholders agree on "maximise NPV" (Fisher separation) presupposes perfect capital markets.',
      'Wahr. Nur wenn alle zum gleichen Satz leihen und anlegen können, spielt die Ungeduld des Einzelnen keine Rolle (H1 F.9).', 'True. Only if everyone can borrow and lend at the same rate does individual impatience not matter (H1 slide 9).',
      'Wie kommt ein ungeduldiger Aktionär an sein Geld, wenn die Firma investiert statt auszahlt?', 'How does an impatient shareholder get cash if the firm invests instead of paying out?'),
  ];
  const tfSteps = Array.from({ length: 20 }, (_, i) => ({
    t: 'choice', fixed: true, pts: 1, partial: false, xp: 2, help: 'how',
    label: L(`Wahr oder falsch? · ${i + 1}/20`, `True or false? · ${i + 1}/20`),
    q: (p) => TF[p.tf[i]].s,
    options: (p) => [{ text: L('Wahr', 'True'), ok: TF[p.tf[i]].ok }, { text: L('Falsch', 'False'), ok: !TF[p.tf[i]].ok }],
    explain: (p) => TF[p.tf[i]].why,
    ladder: [(p) => TF[p.tf[i]].n],
  }));

  /* ---------- Rechnungen ---------- */
  // H2 F.21 und PS3 Q1: Rückkauf γ = I(1+r−T)/(X(1−T)), Dividende ohne Verlustabzug γ = I(1+r)/(X(1−T))
  const T = 0.3, r = 0.1;
  const eq = (p) => {
    const gB = (p.I * (1 + r - T)) / (p.X * (1 - T)), gD = (p.I * (1 + r)) / (p.X * (1 - T));
    const gross = (100 * (1 - p.Tc)) / (1 - p.imp);
    return { gB, gD, V: p.I / gB, drop: (p.D * (1 - p.Td)) / (1 - p.Tg), full: 100 * (1 - p.Tp), net: 100 * (1 - p.Tc), gross, part: gross * (1 - p.Tp) };
  };
  // PS6 Q6: Vergleichsfirma und neue Firma, risikolose Schuld
  const rd = 0.04;
  const base = (p) => { const ba = (1 - p.Lc) * p.be, ra = rd + ba * p.mrp; return { ba, ra, VU: p.X / ra }; };
  const cap = (p) => {
    const b = base(p), w = b.ra - p.Tc * p.L * rd * (1 + b.ra) / (1 + rd);
    return Object.assign(b, { w, VL: p.X / w, VF: b.VU + p.Tc * p.D });
  };
  const ro = (p) => {
    const R = 1 + p.r, q = (R - p.d) / (p.u - p.d), Vu = 100 * p.u, Vd = 100 * p.d;
    const Eu = Math.max(Vu, 1.5 * Vu - p.Ie), Ed = Math.max(Vd, 1.5 * Vd - p.Ie), Au = Math.max(Vu, p.A), Ad = Math.max(Vd, p.A);
    const npv = 100 - p.I, exp = -p.I + (q * Eu + (1 - q) * Ed) / R, put = (q * (Au - Vu) + (1 - q) * (Ad - Vd)) / R;
    return { R, q, Vu, Vd, Eu, Ed, Au, Ad, npv, exp, put, both: exp + put };
  };
  const N = (x) => { // Normalverteilung, Näherung von Abramowitz/Stegun 26.2.17
    const k = 1 / (1 + 0.2316419 * Math.abs(x));
    const y = 1 - Math.exp(-x * x / 2) / Math.sqrt(2 * Math.PI) * k * (0.31938153 + k * (-0.356563782 + k * (1.781477937 + k * (-1.821255978 + k * 1.330274429))));
    return x < 0 ? 1 - y : y;
  };
  const bs = (V, K) => { const pv = K / 1.05 ** 5, s = 0.3 * Math.sqrt(5), d1 = Math.log(V / pv) / s + s / 2; return Math.round((V * N(d1) - pv * N(d1 - s)) * 100) / 100; };
  const cb = (p) => {
    const F = 1000, lam = p.R / (100 + p.R), K2 = F / lam, C1 = bs(p.V, F), C2 = bs(p.V, K2);
    const pay = (v) => (v <= F ? v : v <= K2 ? F : lam * v);
    const CB = p.V - C1 + lam * C2;
    return { F, lam, K2, C1, C2, pay, CB, S: (p.V - CB) / 100 };
  };

  /* ---------- Kurzerklärungen ---------- */
  const sec = (id, de, en, bde, ben, tex) => ({ id, title: L(de, en), body: L(bde, ben), tex });
  const CHEAT_TF = [
    sec('how', 'So gehst du vor', 'How to approach it', 'Frag bei jeder Aussage zuerst: **Unter welcher Annahme gilt das?** Dann: Steht diese Annahme im Satz, oder fehlt sie?\nIm Formelbuch oben rechts gibt es den Reiter **Annahmen** mit allen Annahmen auf einen Blick.', 'For every statement first ask: **under which assumption does this hold?** Then: is that assumption in the sentence, or missing?\nThe formula book (top right) has an **Assumptions** tab with all of them at a glance.'),
    sec('ts', 'Steuerschild in 3 Sätzen', 'Tax shield in 3 sentences', '**1.** Schuld fix → so riskant wie die Schuld → $r_d$ → APV.\n**2.** D/V konstant → so riskant wie die Aktiven → $r_a$ (ausser der erste) → WACC.\n**3.** Die Annahme trifft man zweimal: für die Vergleichsfirma und für das Projekt.', '**1.** Debt fixed → as risky as the debt → $r_d$ → APV.\n**2.** D/V constant → as risky as the assets → $r_a$ (except the first) → WACC.\n**3.** The assumption is made twice: for the comparable and for the project.'),
  ];
  const CHEAT_EQ = [
    sec('raise', 'Kapital beschaffen', 'Raising equity', 'Neue Investoren zahlen heute I und bekommen den Anteil $\\gamma$. Fair ist der Deal, wenn der Barwert dessen, was ihnen **nach Steuern** bleibt, genau I ist.', 'New investors pay I today and get the fraction $\\gamma$. The deal is fair if the present value of what they keep **after tax** is exactly I.', '\\gamma V = I'),
    sec('buy', 'Rückkauf: Steuer nur auf den Gewinn', 'Buyback: tax on the gain only', 'Der Kaufpreis I ist die steuerliche Basis. Besteuert wird nur, was darüber liegt.', 'The purchase price I is the tax basis. Only the amount above it is taxed.', '\\frac{\\gamma X - T(\\gamma X - I)}{1+r} = I'),
    sec('div', 'Dividende: Steuer auf alles', 'Dividend: tax on everything', 'Die ganze Ausschüttung ist Einkommen. Danach ist die Aktie wertlos. Kann man diesen Kapitalverlust nicht abziehen, ist er steuerlich verloren.', 'The whole payout is income. Afterwards the share is worthless. If that capital loss is not deductible, it is lost for tax purposes.', '\\frac{\\gamma X (1-T)}{1+r} = I'),
    sec('ex', 'Kursfall am Ex-Tag', 'Ex-date price drop', 'Wer kurz vorher oder kurz nachher verkauft, muss gleich viel haben. Der Kursfall wird als Kapitalgewinn besteuert, die Dividende als Einkommen.', 'Selling just before or just after must leave you equally well off. The price drop is taxed as a capital gain, the dividend as income.', '\\Delta P\\,(1-T_g) = D\\,(1-T_d)'),
    sec('imp', 'Imputation', 'Imputation', 'Die Steuer der Firma wird dem Aktionär angerechnet. Zuerst die Nettodividende auf die Bruttodividende hochrechnen, dann die persönliche Steuer darauf.', 'The firm’s tax is credited to the shareholder. First gross up the net dividend, then apply personal tax.', 'Div_{gross} = \\frac{Div_{net}}{1 - T_{imp}}'),
  ];
  const CHEAT_CAP = [
    sec('ba', 'Schritt 1: Asset Beta', 'Step 1: asset beta', 'Die Schuldpolitik der **Vergleichsfirma** bestimmt die Formel. Konstantes D/V: Steuerschild so riskant wie die Aktiven. Risikolose Schuld: $\\beta_d = 0$.', 'The debt policy of the **comparable** decides the formula. Constant D/V: tax shield as risky as the assets. Risk-free debt: $\\beta_d = 0$.', '\\beta_a = \\frac{E}{V}\\beta_e + \\frac{D}{V}\\beta_d'),
    sec('vu', 'Schritt 2: Wert ohne Schulden', 'Step 2: unlevered value', 'CAPM mit dem Asset Beta, dann den Cash Flow bei reiner Eigenfinanzierung kapitalisieren.', 'CAPM with the asset beta, then capitalise the all-equity cash flow.', 'V_U = \\frac{X}{r_a}, \\qquad r_a = r_f + \\beta_a (r_m - r_f)'),
    sec('me', 'Politik 1: konstantes D/V', 'Policy 1: constant D/V', 'Der Steuerschild steckt im Diskontsatz (Miles-Ezzell).', 'The tax shield sits in the discount rate (Miles-Ezzell).', 'WACC = r_a - T_c r_d L\\,\\frac{1+r_a}{1+r_d}, \\qquad V_L = \\frac{X}{WACC}'),
    sec('fix', 'Politik 2: fixe Schuld', 'Policy 2: fixed debt', 'Der Steuerschild ist so sicher wie die Schuld und wird separat addiert (APV).', 'The tax shield is as safe as the debt and is added separately (APV).', 'V_L = V_U + T_c D'),
  ];
  const CHEAT_RO = [
    sec('q', 'Schritt 1: q', 'Step 1: q', 'Die echte Wahrscheinlichkeit brauchst du nicht.', 'You do not need the true probability.', 'q = \\frac{(1+r_f) - d}{u - d}'),
    sec('node', 'Schritt 2: beste Entscheidung je Zustand', 'Step 2: best decision in each state', 'Gehe in jeden Endknoten und frage: Was würde ich **hier** tun? Ausbau: $\\max(V_1,\\ 1.5V_1 - I_E)$. Abbruch: $\\max(V_1,\\ A)$.', 'Go to each end node and ask: what would I do **here**? Expand: $\\max(V_1,\\ 1.5V_1 - I_E)$. Abandon: $\\max(V_1,\\ A)$.'),
    sec('val', 'Schritt 3: zurückrechnen', 'Step 3: roll back', 'Mit q gewichten, **risikolos** abzinsen, die Investition von heute abziehen.', 'Weight with q, discount at the **risk-free** rate, subtract today’s investment.', 'NPV = -I + \\frac{q \\cdot up + (1-q) \\cdot down}{1 + r_f}'),
    sec('add', 'Darf man Optionen addieren?', 'Can you add options?', 'Ja, wenn sie sich nicht in die Quere kommen. Hier nützt der Ausbau nur oben und der Abbruch nur unten. Im Allgemeinen kann eine Option die andere entwerten.', 'Yes, if they do not interfere. Here expansion only helps in the up state and abandonment only in the down state. In general one option can make the other worth less.'),
  ];
  const CHEAT_CB = [
    sec('lam', 'Schritt 1: Verwässerung', 'Step 1: dilution', 'Neue Aktien durch **alle** Aktien nach der Wandlung.', 'New shares over **all** shares after conversion.', '\\lambda = \\frac{mR}{n + mR}'),
    sec('pay', 'Schritt 2: drei Zonen', 'Step 2: three zones', '$V_T \\le F$: Konkurs, die Inhaber bekommen alles.\n$F < V_T \\le F/\\lambda$: Rückzahlung von F.\n$V_T > F/\\lambda$: wandeln, Anteil $\\lambda$.', '$V_T \\le F$: bankruptcy, holders get everything.\n$F < V_T \\le F/\\lambda$: repayment of F.\n$V_T > F/\\lambda$: convert, fraction $\\lambda$.'),
    sec('val', 'Schritt 3: Wert heute', 'Step 3: value today', 'Gewöhnliche Anleihe (Aktiven minus Call) plus Warrant-Teil.', 'Straight bond (assets minus a call) plus the warrant part.', 'CB = V - C(V, F) + \\lambda\\,C(V, F/\\lambda)'),
    sec('s', 'Schritt 4: Aktienkurs', 'Step 4: share price', 'Was den Wandelanleihen nicht gehört, gehört den alten Aktien.', 'What does not belong to the convertibles belongs to the old shares.', 'S = \\frac{V - CB}{n}'),
  ];

  G.registerMock({
    id: 'pq', nr: 98, ladder: true,
    title: L('Probeprüfung 2', 'Mock exam 2'),
    sub: L('Neue Aufgabentypen · mit Lösungsschritten zum Herausziehen · 90 Punkte', 'New question types · with pull-out solution steps · 90 points'),
    handout: L('Gleiches Format, neue Aufgabentypen', 'Same format, new question types'),
    intro: L('Gleiches Format wie Probeprüfung 1 (**20 Wahr/Falsch [20 P.]** und **vier Aufgabenblöcke [70 P.]**), aber andere Aufgaben: Kapital beschaffen mit persönlichen Steuern, fixe Schuld gegen konstantes D/V, Ausbau und Abbruch, Wandelanleihe.\n\n**Keine Ahnung?** Unter jeder Aufgabe liegen Lösungsschritte zum Herausziehen. Der erste sagt dir gratis, worum es eigentlich geht. Danach kommen Idee, Rezept und Zahlen, dafür gibt es höchstens die halben Punkte.', 'Same format as mock exam 1 (**20 true/false [20 pts]** and **four question blocks [70 pts]**), but different questions: raising equity with personal taxes, fixed debt versus constant D/V, expansion and abandonment, a convertible bond.\n\n**Clueless?** Under every question there are solution steps to pull out. The first tells you for free what it is really about. Then come the idea, the recipe and the numbers, at half points at most.'),
    outro: L('Vorlagen: H2 F.21–24 und PS3 (Teil 2), PS6 Aufgabe 6 (Teil 3), Ölprojekt aus W12 (Teil 4), PS8 Aufgabe 8 (Teil 5). Es ist eine Übung, keine offizielle Prüfung.', 'Based on: H2 slides 21–24 and PS3 (part 2), PS6 question 6 (part 3), the oil project from W12 (part 4), PS8 question 8 (part 5). This is practice, not an official exam.'),
    scenes: [
      {
        id: 'pq1', title: L('Teil 1: 20 Wahr/Falsch-Fragen', 'Part 1: 20 true/false questions'), kind: 'exam', minutes: 20, points: 20,
        blurb: L('Schwerpunkt: Unter welcher Annahme gilt was? · 20 Punkte', 'Focus: what holds under which assumption? · 20 points'),
        cheat: CHEAT_TF,
        params: (R) => {
          const idx = TF.map((_, i) => i);
          for (let i = idx.length - 1; i > 0; i--) { const j = Math.floor(R.rand() * (i + 1)); [idx[i], idx[j]] = [idx[j], idx[i]]; }
          return { tf: idx.slice(0, 20) };
        },
        steps: [
          { t: 'say', who: 'miller', text: L('Die Formel kennen viele. Wann sie gilt, wissen wenige. Ich hatte seit 2000 viel Zeit, darüber nachzudenken.', 'Many know the formula. Few know when it holds. Since 2000 I have had plenty of time to think about it.') },
          ...tfSteps,
        ],
      },
      {
        id: 'pq2', title: L('Teil 2: Kapital, Ausschüttung und Steuern', 'Part 2: Equity, payout and taxes'), kind: 'exam', minutes: 22, points: 20,
        blurb: L('Wie viel der Firma verkaufen? Ex-Tag, Imputation · 20 Punkte', 'How much of the firm to sell? Ex-date, imputation · 20 points'),
        cheat: CHEAT_EQ,
        params: (R) => { const [I, X] = R.pick([[40, 65], [50, 80], [40, 80], [60, 100]]); return { I, X, D: R.pick([2, 3, 5]), Td: R.pick([0.3, 0.4]), Tg: R.pick([0.1, 0.2]), Tc: R.pick([0.25, 0.35]), imp: R.pick([0.1, 0.2]), Tp: R.pick([0.3, 0.4]) }; },
        steps: [
          { t: 'narr', text: (p) => L(`Dieter gründet **Fondue-to-go AG**. Er braucht **${p.I} Mio. CHF** und beschafft sie, indem er einen Anteil $\\gamma$ der Firma an neue Investoren verkauft. Das Projekt läuft **eine Periode** und bringt **${p.X} Mio.** nach Unternehmenssteuern. $r = 10\\%$, persönliche Steuer **30 %** auf Dividenden und Kapitalgewinne. Am Ende wird alles ausgeschüttet.`, `Dieter founds **Fondue-to-go AG**. He needs **CHF ${p.I}m** and raises it by selling a fraction $\\gamma$ of the firm to new investors. The project lasts **one period** and returns **${p.X}m** after corporate taxes. $r = 10\\%$, personal tax **30%** on dividends and capital gains. Everything is paid out at the end.`) },
          { t: 'num', pts: 3, help: 'buy', unit: '%', q: L('Ausgeschüttet wird per **Aktienrückkauf** (Steuer nur auf den Kapitalgewinn). Welchen Anteil $\\gamma$ muss Dieter verkaufen? (in %)', 'The payout is a **share repurchase** (tax on the capital gain only). What fraction $\\gamma$ must Dieter sell? (in %)'), a: (p) => eq(p).gB * 100, xp: 10,
            mistakes: [{ a: (p) => eq(p).gD * 100, fb: L('Du hast alles besteuert. Beim Rückkauf ist der Kaufpreis die Basis und steuerfrei.', 'You taxed everything. In a buyback the purchase price is the basis and tax-free.') }],
            ladder: [
              L('Die neuen Investoren geben heute Geld und wollen **10 % Rendite nach Steuern**. Wie gross muss ihr Kuchenstück sein, damit das genau aufgeht?', 'The new investors put in money today and want a **10% return after tax**. How big must their slice of the pie be for that to work out exactly?'),
              L('Sie bekommen am Schluss $\\gamma$ mal den Ertrag. Der Staat nimmt aber nur 30 % von dem, was **über** ihrem Einsatz liegt. Den Einsatz bekommen sie steuerfrei zurück.', 'In the end they receive $\\gamma$ times the payoff. But the state only takes 30% of what lies **above** their stake. They get the stake back tax-free.'),
              L('$\\frac{\\gamma X - T(\\gamma X - I)}{1+r} = I$. Nach $\\gamma$ auflösen: $\\gamma = \\frac{I(1 + r - T)}{X(1-T)}$.', '$\\frac{\\gamma X - T(\\gamma X - I)}{1+r} = I$. Solve for $\\gamma$: $\\gamma = \\frac{I(1 + r - T)}{X(1-T)}$.'),
              (p) => L(`Zähler: $${p.I} \\times (1.1 - 0.3)$. Nenner: $${p.X} \\times 0.7$. Teilen, mal 100.`, `Numerator: $${p.I} \\times (1.1 - 0.3)$. Denominator: $${p.X} \\times 0.7$. Divide, times 100.`),
            ],
            explain: (p) => `$\\gamma = \\frac{${p.I} \\times 0.8}{${p.X} \\times 0.7} = \\frac{${f(p.I * 0.8, 1)}}{${f(p.X * 0.7, 1)}} = ${pq(eq(p).gB)}$` },
          { t: 'num', pts: 2, help: 'raise', q: L('Wie viel ist das gesamte Eigenkapital nach der Investition wert? (Mio. CHF)', 'What is the total equity worth after the investment? (CHF m)'), a: (p) => eq(p).V, xp: 6,
            ladder: [
              L('Du weisst, was ein Stück des Kuchens gekostet hat und wie gross es ist. Was kostet der ganze Kuchen?', 'You know what one slice of the pie cost and how big it is. What does the whole pie cost?'),
              L('Der Anteil $\\gamma$ ist genau so viel wert, wie die Investoren bezahlt haben.', 'The fraction $\\gamma$ is worth exactly what the investors paid.'),
              L('$\\gamma V = I \\Rightarrow V = I/\\gamma$', '$\\gamma V = I \\Rightarrow V = I/\\gamma$'),
              (p) => L(`$${p.I} / ${f(eq(p).gB, 4)}$`, `$${p.I} / ${f(eq(p).gB, 4)}$`),
            ],
            explain: (p) => `$V = ${p.I} / ${f(eq(p).gB, 4)} = ${f(eq(p).V)}$` },
          { t: 'num', pts: 3, help: 'div', unit: '%', q: L('Variante: Alles wird als **Dividende** ausgeschüttet, und der Kapitalverlust auf der danach wertlosen Aktie ist **nicht abzugsfähig**. Welcher Anteil $\\gamma$ jetzt? (in %)', 'Alternative: everything is paid as a **dividend**, and the capital loss on the then worthless share is **not deductible**. What fraction $\\gamma$ now? (in %)'), a: (p) => eq(p).gD * 100, xp: 10,
            mistakes: [{ a: (p) => eq(p).gB * 100, fb: L('Das ist die Lösung mit steuerfreier Basis. Bei der Dividende wird der ganze Betrag besteuert.', 'That is the solution with a tax-free basis. With the dividend the whole amount is taxed.') }],
            ladder: [
              L('Gleiche Frage wie vorher, aber der Staat greift härter zu. Müssen die Investoren also mehr oder weniger vom Kuchen bekommen?', 'Same question as before, but the state takes more. So must investors get more or less of the pie?'),
              L('Die Dividende ist voll steuerbares Einkommen, auch der Teil, der nur der eigene Einsatz ist.', 'The dividend is fully taxable income, even the part that is just their own stake.'),
              L('$\\frac{\\gamma X (1-T)}{1+r} = I \\Rightarrow \\gamma = \\frac{I(1+r)}{X(1-T)}$', '$\\frac{\\gamma X (1-T)}{1+r} = I \\Rightarrow \\gamma = \\frac{I(1+r)}{X(1-T)}$'),
              (p) => L(`$${p.I} \\times 1.1$ geteilt durch $${p.X} \\times 0.7$, mal 100.`, `$${p.I} \\times 1.1$ divided by $${p.X} \\times 0.7$, times 100.`),
            ],
            explain: (p) => `$\\gamma = \\frac{${p.I} \\times 1.1}{${p.X} \\times 0.7} = ${pq(eq(p).gD)}$` },
          { t: 'choice', pts: 2, partial: false, help: 'div', q: L('Warum behält Dieter beim Rückkauf mehr von seiner Firma?', 'Why does Dieter keep more of his firm with the buyback?'),
            ladder: [L('Das Projekt ist in beiden Fällen dasselbe. Wer am Tisch bekommt also unterschiedlich viel?', 'The project is the same in both cases. So who at the table gets a different amount?')],
            options: [
              { text: L('Der Fiskus besteuert nur den Gewinn über dem Einsatz, also verlangen die Investoren einen kleineren Anteil.', 'The state only taxes the gain above the stake, so investors demand a smaller fraction.'), ok: true },
              { text: L('Durch den Rückkauf steigt der Gewinn pro Aktie, und das macht das Projekt insgesamt wertvoller.', 'The buyback raises earnings per share, and that makes the project as a whole more valuable.'), ok: false, fb: L('Der höhere EPS schafft keinen Wert. Das Projekt bringt in beiden Fällen gleich viel.', 'The higher EPS creates no value. The project returns the same in both cases.') },
              { text: L('Rückkäufe werden mit einem tieferen Satz diskontiert, weil sie sicherer sind als Dividenden.', 'Buybacks are discounted at a lower rate because they are safer than dividends.'), ok: false, fb: L('Der Satz ist beide Male 10 %. Nur die Steuerbasis ist anders.', 'The rate is 10% both times. Only the tax basis differs.') },
            ] },
          { t: 'narr', text: (p) => L(`Neue Situation: Eine börsenkotierte Firma zahlt **${p.D} CHF** Dividende pro Aktie. Für den massgebenden Investor gilt: Steuer auf Dividenden **${pc(p.Td)}**, auf Kapitalgewinne **${pc(p.Tg)}**.`, `New situation: a listed firm pays a dividend of **CHF ${p.D}** per share. For the marginal investor: tax on dividends **${pc(p.Td)}**, on capital gains **${pc(p.Tg)}**.`) },
          { t: 'num', pts: 3, help: 'ex', q: L('Um wie viel fällt der Kurs am Ex-Tag, wenn es keine Arbitrage gibt? (CHF)', 'By how much does the price fall on the ex-date if there is no arbitrage? (CHF)'), a: (p) => eq(p).drop, xp: 10,
            mistakes: [{ a: (p) => p.D * (1 - p.Td), fb: L('Das gilt nur, wenn Kapitalgewinne steuerfrei sind. Hier wird auch der Kursfall steuerlich berücksichtigt.', 'That only holds if capital gains are tax-free. Here the price drop also has a tax effect.') }, { a: (p) => p.D, fb: L('Das gilt ohne Steuern oder bei gleichen Steuersätzen.', 'That holds without taxes or with equal tax rates.') }],
            ladder: [
              L('Du kannst die Aktie heute Abend verkaufen oder morgen früh und dafür noch die Dividende kassieren. Beides muss dir **gleich viel** lassen, sonst würden es alle gleich machen.', 'You can sell the share tonight, or tomorrow morning and collect the dividend as well. Both must leave you with **the same**, otherwise everyone would do the same thing.'),
              L('Der tiefere Kurs kostet dich weniger als $\\Delta P$, weil du auch weniger Kapitalgewinnsteuer zahlst. Die Dividende bringt dir weniger als D, weil sie besteuert wird.', 'The lower price costs you less than $\\Delta P$ because you also pay less capital gains tax. The dividend brings you less than D because it is taxed.'),
              L('$\\Delta P\\,(1-T_g) = D\\,(1-T_d) \\Rightarrow \\Delta P = D\\,\\frac{1-T_d}{1-T_g}$', '$\\Delta P\\,(1-T_g) = D\\,(1-T_d) \\Rightarrow \\Delta P = D\\,\\frac{1-T_d}{1-T_g}$'),
              (p) => L(`$${p.D} \\times ${f(1 - p.Td, 1)} / ${f(1 - p.Tg, 1)}$`, `$${p.D} \\times ${f(1 - p.Td, 1)} / ${f(1 - p.Tg, 1)}$`),
            ],
            explain: (p) => `$\\Delta P = ${p.D} \\times \\frac{${f(1 - p.Td, 1)}}{${f(1 - p.Tg, 1)}} = ${f(eq(p).drop)}$` },
          { t: 'choice', pts: 2, partial: false, help: 'ex', q: L('Der Kurs fällt am Ex-Tag um **weniger** als die Dividende. Was sagt das über den massgebenden Investor?', 'On the ex-date the price falls by **less** than the dividend. What does this say about the marginal investor?'),
            ladder: [L('Wenn dir ein Franken Dividende weniger wert ist als ein Franken Kursgewinn: Wo greift der Staat bei dir stärker zu?', 'If a franc of dividend is worth less to you than a franc of capital gain: where does the state take more from you?')],
            options: [
              { text: L('Für ihn werden Dividenden stärker besteuert als Kapitalgewinne.', 'For this investor dividends are taxed more heavily than capital gains.'), ok: true },
              { text: L('Für ihn werden Kapitalgewinne stärker besteuert als Dividenden.', 'For this investor capital gains are taxed more heavily than dividends.'), ok: false, fb: L('Dann wäre $\\frac{1-T_d}{1-T_g} > 1$ und der Kurs fiele um mehr als D.', 'Then $\\frac{1-T_d}{1-T_g} > 1$ and the price would fall by more than D.') },
              { text: L('Er zahlt weder auf Dividenden noch auf Kapitalgewinne Steuern.', 'This investor pays tax neither on dividends nor on capital gains.'), ok: false, fb: L('Dann fiele der Kurs genau um D.', 'Then the price would fall by exactly D.') },
            ] },
          { t: 'narr', text: (p) => L(`Zum Schluss ein **Imputationssystem**: Gewinn vor Steuern **100**, Unternehmenssteuer **${pc(p.Tc)}**, persönliche Steuer **${pc(p.Tp)}**. Der ganze Gewinn nach Steuern wird als Dividende bezahlt.`, `Finally an **imputation system**: pre-tax profit **100**, corporate tax **${pc(p.Tc)}**, personal tax **${pc(p.Tp)}**. All after-tax profit is paid as a dividend.`) },
          { t: 'num', pts: 2, help: 'imp', q: L('Was bleibt dem Aktionär bei **voller** Imputation?', 'What does the shareholder keep under **full** imputation?'), a: (p) => eq(p).full, xp: 6,
            mistakes: [{ a: (p) => 100 * (1 - p.Tc) * (1 - p.Tp), fb: L('Das ist das klassische System mit Doppelbesteuerung.', 'That is the classical system with double taxation.') }],
            ladder: [
              L('Volle Imputation heisst: Die Firma hat die Steuer nur **vorgeschossen**. Wie viele Steuern zahlt man am Ende also wirklich?', 'Full imputation means: the firm only **prepaid** the tax. So how much tax is really paid in the end?'),
              L('Es zählt nur noch der persönliche Satz, als hätte der Aktionär die 100 direkt verdient.', 'Only the personal rate matters, as if the shareholder had earned the 100 directly.'),
              L('Netto $= 100 \\times (1 - T_p)$', 'Net $= 100 \\times (1 - T_p)$'),
              (p) => L(`$100 \\times ${f(1 - p.Tp, 1)}$`, `$100 \\times ${f(1 - p.Tp, 1)}$`),
            ],
            explain: (p) => L(`Bruttodividende $${f(eq(p).net, 0)}/(1-${p.Tc}) = 100$, netto $100 \\times (1 - ${p.Tp}) = ${f(eq(p).full)}$.`, `Gross dividend $${f(eq(p).net, 0)}/(1-${p.Tc}) = 100$, net $100 \\times (1 - ${p.Tp}) = ${f(eq(p).full)}$.`) },
          { t: 'num', pts: 3, help: 'imp', q: (p) => L(`Und bei **teilweiser** Imputation mit einem Imputationssatz von **${pc(p.imp)}**?`, `And under **partial** imputation with an imputation rate of **${pc(p.imp)}**?`), a: (p) => eq(p).part, xp: 10,
            ladder: [
              L('Jetzt wird nur ein **Teil** der Firmensteuer angerechnet. Das Resultat muss also zwischen dem klassischen System und voller Imputation liegen.', 'Now only **part** of the corporate tax is credited. So the result must lie between the classical system and full imputation.'),
              L('Drei Stationen: Nettodividende der Firma → auf die Bruttodividende hochrechnen → persönliche Steuer abziehen.', 'Three stops: the firm’s net dividend → gross it up → subtract personal tax.'),
              L('$\\frac{100(1-T_c)}{1-T_{imp}} \\times (1-T_p)$', '$\\frac{100(1-T_c)}{1-T_{imp}} \\times (1-T_p)$'),
              (p) => L(`Nettodividende ${f(eq(p).net, 0)}, geteilt durch ${f(1 - p.imp, 1)}, mal ${f(1 - p.Tp, 1)}.`, `Net dividend ${f(eq(p).net, 0)}, divided by ${f(1 - p.imp, 1)}, times ${f(1 - p.Tp, 1)}.`),
            ],
            explain: (p) => `$\\frac{${f(eq(p).net, 0)}}{${f(1 - p.imp, 1)}} \\times ${f(1 - p.Tp, 1)} = ${f(eq(p).gross)} \\times ${f(1 - p.Tp, 1)} = ${f(eq(p).part)}$` },
        ],
      },
      {
        id: 'pq3', title: L('Teil 3: WACC, APV und Schuldpolitik', 'Part 3: WACC, APV and debt policy'), kind: 'exam', minutes: 18, points: 15,
        blurb: L('Gleiche Firma, zwei Schuldpolitiken, zwei Werte · 15 Punkte', 'Same firm, two debt policies, two values · 15 points'),
        cheat: CHEAT_CAP,
        params: (R) => { const p = { be: R.pick([1, 1.2]), Lc: R.pick([0.2, 0.25]), mrp: R.pick([0.05, 0.06]), Tc: R.pick([0.25, 0.3]), X: R.pick([120, 160]), L: 0.4 }; p.D = Math.round((0.4 * base(p).VU) / 100) * 100; return p; },
        steps: [
          { t: 'narr', text: (p) => L(`**Seilbahn Neu AG** macht dasselbe Geschäft wie die Vergleichsfirma **Seilbahn Alt**. Alt: Equity Beta **${p.be}**, konstantes **D/V = ${pc(p.Lc)}**. Neu: erwarteter Cash Flow bei reiner Eigenfinanzierung **${p.X} Mio.** pro Jahr nach Steuern, für immer. Alle Schulden sind risikolos, $r_d = r_f = 4\\%$, Marktrisikoprämie **${pc(p.mrp)}**, $T_c = ${pc(p.Tc)}$.`, `**Seilbahn Neu AG** is in the same business as the comparable **Seilbahn Alt**. Alt: equity beta **${p.be}**, constant **D/V = ${pc(p.Lc)}**. Neu: expected all-equity cash flow of **${p.X}m** per year after tax, forever. All debt is risk-free, $r_d = r_f = 4\\%$, market risk premium **${pc(p.mrp)}**, $T_c = ${pc(p.Tc)}$.`) },
          { t: 'num', pts: 2, help: 'ba', dec: 3, q: L('Asset Beta $\\beta_a$? (3 Dezimalstellen)', 'Asset beta $\\beta_a$? (3 decimals)'), a: (p) => cap(p).ba, xp: 6,
            mistakes: [{ a: (p) => ((1 - p.Lc) * p.be) / (1 - p.Tc * p.Lc), fb: L('Diese Formel gehört zu **fixer** Schuld. Seilbahn Alt hält D/V konstant.', 'That formula belongs to **fixed** debt. Seilbahn Alt keeps D/V constant.') }],
            ladder: [
              L('Das Equity Beta von Alt enthält zwei Dinge: das Risiko des **Geschäfts** und das Risiko durch **Schulden**. Du willst nur das Geschäft.', 'Alt’s equity beta contains two things: the risk of the **business** and the risk from **debt**. You only want the business.'),
              L('Such den Halbsatz zur Schuldpolitik: «konstantes D/V». Also ist der Steuerschild so riskant wie die Aktiven und stört den Durchschnitt nicht.', 'Look for the half sentence on debt policy: "constant D/V". So the tax shield is as risky as the assets and does not disturb the average.'),
              L('$\\beta_a = \\frac{E}{V}\\beta_e + \\frac{D}{V}\\beta_d$, und risikolose Schuld heisst $\\beta_d = 0$.', '$\\beta_a = \\frac{E}{V}\\beta_e + \\frac{D}{V}\\beta_d$, and risk-free debt means $\\beta_d = 0$.'),
              (p) => L(`$E/V = 1 - ${p.Lc}$, also $${f(1 - p.Lc)} \\times ${p.be}$.`, `$E/V = 1 - ${p.Lc}$, so $${f(1 - p.Lc)} \\times ${p.be}$.`),
            ],
            explain: (p) => `$\\beta_a = ${f(1 - p.Lc)} \\times ${p.be} + 0 = ${f(cap(p).ba, 3)}$` },
          { t: 'num', pts: 2, help: 'vu', unit: '%', q: L('Kapitalkosten bei reiner Eigenfinanzierung $r_a$? (in %)', 'All-equity cost of capital $r_a$? (in %)'), a: (p) => cap(p).ra * 100, xp: 6,
            ladder: [
              L('Was würde ein Investor auf einer Anlage mit genau diesem Geschäftsrisiko verlangen, ganz ohne Schulden?', 'What would an investor demand on an asset with exactly this business risk, without any debt?'),
              L('CAPM, aber mit dem **Asset** Beta statt dem Equity Beta.', 'CAPM, but with the **asset** beta instead of the equity beta.'),
              L('$r_a = r_f + \\beta_a (r_m - r_f)$. Die Prämie ist schon gegeben, nicht noch einmal $r_f$ abziehen.', '$r_a = r_f + \\beta_a (r_m - r_f)$. The premium is already given, do not subtract $r_f$ again.'),
              (p) => L(`$4\\% + ${f(cap(p).ba, 3)} \\times ${pq(p.mrp, 0)}$`, `$4\\% + ${f(cap(p).ba, 3)} \\times ${pq(p.mrp, 0)}$`),
            ],
            explain: (p) => `$r_a = 4\\% + ${f(cap(p).ba, 3)} \\times ${pq(p.mrp, 0)} = ${pq(cap(p).ra)}$` },
          { t: 'num', pts: 2, help: 'vu', q: L('Wert von Seilbahn Neu **ohne** Schulden, $V_U$? (Mio. CHF)', 'Value of Seilbahn Neu **without** debt, $V_U$? (CHF m)'), a: (p) => cap(p).VU, xp: 6,
            ladder: [
              L('Jedes Jahr derselbe Betrag, für immer. Was ist das heute wert?', 'The same amount every year, forever. What is it worth today?'),
              L('Eine ewige Rente, diskontiert mit dem Satz, der zum Geschäft passt.', 'A perpetuity, discounted at the rate that fits the business.'),
              L('$V_U = X / r_a$', '$V_U = X / r_a$'),
              (p) => L(`$${p.X} / ${f(cap(p).ra, 4)}$`, `$${p.X} / ${f(cap(p).ra, 4)}$`),
            ],
            explain: (p) => `$V_U = ${p.X} / ${f(cap(p).ra, 4)} = ${f(cap(p).VU)}$` },
          { t: 'num', pts: 3, help: 'me', unit: '%', q: L('**Politik 1:** Neu hält D/V jedes Jahr konstant bei 40 %. WACC? (in %)', '**Policy 1:** Neu keeps D/V constant at 40% every year. WACC? (in %)'), a: (p) => cap(p).w * 100, xp: 10,
            mistakes: [{ a: (p) => cap(p).ra * 100, fb: L('Das ist $r_a$ ohne Steuervorteil. Mit Steuern liegt die WACC darunter.', 'That is $r_a$ without the tax advantage. With taxes the WACC lies below it.') }],
            ladder: [
              L('Schulden sparen Steuern, das macht die Firma wertvoller. Bei konstantem D/V darf man diesen Vorteil in den Diskontsatz packen: Der Satz wird etwas **kleiner** als $r_a$.', 'Debt saves tax, which makes the firm more valuable. With constant D/V you may put that advantage into the discount rate: the rate becomes a bit **smaller** than $r_a$.'),
              L('Der Abzug ist die Steuerersparnis pro Franken Firmenwert: Steuersatz mal Zins mal Schuldenanteil. Dazu ein kleiner Korrekturfaktor, weil der erste Steuerschild schon sicher ist.', 'The deduction is the tax saved per franc of firm value: tax rate times interest times debt share. Plus a small correction factor because the first tax shield is already certain.'),
              L('$WACC = r_a - T_c r_d L\\,\\frac{1+r_a}{1+r_d}$', '$WACC = r_a - T_c r_d L\\,\\frac{1+r_a}{1+r_d}$'),
              (p) => L(`$${pq(cap(p).ra)} - ${p.Tc} \\times 4\\% \\times 0.4 \\times \\frac{${f(1 + cap(p).ra, 4)}}{1.04}$`, `$${pq(cap(p).ra)} - ${p.Tc} \\times 4\\% \\times 0.4 \\times \\frac{${f(1 + cap(p).ra, 4)}}{1.04}$`),
            ],
            explain: (p) => `$WACC = ${pq(cap(p).ra)} - ${p.Tc} \\times 4\\% \\times 0.4 \\times \\frac{${f(1 + cap(p).ra, 4)}}{1.04} = ${pq(cap(p).w)}$` },
          { t: 'num', pts: 2, help: 'me', q: L('Firmenwert $V_L$ unter Politik 1? (Mio. CHF)', 'Firm value $V_L$ under policy 1? (CHF m)'), a: (p) => cap(p).VL, xp: 6,
            ladder: [
              L('Der Steuervorteil steckt schon im Satz. Was musst du mit dem Cash Flow noch tun?', 'The tax advantage is already in the rate. What is left to do with the cash flow?'),
              L('Dieselbe ewige Rente wie vorher, nur mit der WACC statt $r_a$. Den Steuerschild **nicht** nochmals addieren.', 'The same perpetuity as before, only with the WACC instead of $r_a$. Do **not** add the tax shield again.'),
              L('$V_L = X / WACC$', '$V_L = X / WACC$'),
              (p) => L(`$${p.X} / ${f(cap(p).w, 5)}$`, `$${p.X} / ${f(cap(p).w, 5)}$`),
            ],
            explain: (p) => `$V_L = ${p.X} / ${f(cap(p).w, 5)} = ${f(cap(p).VL)}$` },
          { t: 'num', pts: 2, help: 'fix', q: (p) => L(`**Politik 2:** Neu nimmt stattdessen **fix ${p.D} Mio.** Schulden auf, für immer. Firmenwert $V_L$? (Mio. CHF)`, `**Policy 2:** instead Neu takes on a **fixed ${p.D}m** of debt, forever. Firm value $V_L$? (CHF m)`), a: (p) => cap(p).VF, xp: 6,
            ladder: [
              L('Jetzt ist der Schuldenbetrag in Stein gemeisselt. Wie sicher ist dann die jährliche Steuerersparnis?', 'Now the amount of debt is carved in stone. How certain is the yearly tax saving then?'),
              L('So sicher wie die Schuld selbst. Also zwei Schritte: Firma ohne Schulden plus Barwert der Steuerersparnis, diskontiert mit $r_d$.', 'As certain as the debt itself. So two steps: firm without debt plus the present value of the tax savings, discounted at $r_d$.'),
              L('$V_L = V_U + \\frac{T_c r_d D}{r_d} = V_U + T_c D$', '$V_L = V_U + \\frac{T_c r_d D}{r_d} = V_U + T_c D$'),
              (p) => L(`$${f(cap(p).VU)} + ${p.Tc} \\times ${p.D}$`, `$${f(cap(p).VU)} + ${p.Tc} \\times ${p.D}$`),
            ],
            explain: (p) => `$V_L = ${f(cap(p).VU)} + ${p.Tc} \\times ${p.D} = ${f(cap(p).VF)}$` },
          { t: 'choice', pts: 2, partial: false, help: 'fix', q: L('Beide Politiken starten mit ähnlich viel Schulden. Warum ist die Firma mit fixer Schuld mehr wert?', 'Both policies start with a similar amount of debt. Why is the firm worth more with fixed debt?'),
            ladder: [L('Die Steuerersparnis ist im Schnitt etwa gleich gross. Was unterscheidet einen sicheren Franken von einem unsicheren?', 'The tax saving is about the same on average. What separates a certain franc from an uncertain one?')],
            options: [
              { text: L('Ihr Steuerschild ist so sicher wie die Schuld und wird mit $r_d$ statt mit $r_a$ diskontiert.', 'Its tax shield is as safe as the debt and is discounted at $r_d$ instead of $r_a$.'), ok: true },
              { text: L('Ihre operativen Cash Flows sind weniger riskant, darum ist auch das Asset Beta tiefer.', 'Its operating cash flows are less risky, so the asset beta is lower as well.'), ok: false, fb: L('Das Geschäft ist dasselbe, $V_U$ und $\\beta_a$ sind gleich. Nur der Steuerschild unterscheidet sich.', 'The business is the same, $V_U$ and $\\beta_a$ are equal. Only the tax shield differs.') },
              { text: L('Bei konstantem D/V sinkt die Schuld im Lauf der Zeit, und damit verschwindet der Steuervorteil.', 'With constant D/V the debt shrinks over time, and with it the tax advantage disappears.'), ok: false, fb: L('Die Schuld schwankt mit dem Firmenwert, sie verschwindet nicht. Riskanter ist sie, nicht kleiner.', 'The debt moves with firm value, it does not disappear. It is riskier, not smaller.') },
            ] },
        ],
      },
      {
        id: 'pq4', title: L('Teil 4: Ausbau und Abbruch', 'Part 4: Expansion and abandonment'), kind: 'exam', minutes: 22, points: 20,
        blurb: L('Zwei Realoptionen im selben Projekt · 20 Punkte', 'Two real options in the same project · 20 points'),
        cheat: CHEAT_RO,
        params: (R) => { const [u, d] = R.pick([[1.5, 0.7], [1.6, 0.7], [1.4, 0.8]]); return { u, d, I: R.pick([102, 104, 106]), r: R.pick([0.05, 0.06, 0.08]), Ie: R.pick([45, 50]), A: R.pick([85, 90]) }; },
        steps: [
          { t: 'say', who: 'dieter', text: L('Die Rechnung sagt Nein, mein Herz sagt Ja. Können wir das Herz irgendwo in die Tabelle eintragen?', 'The numbers say no, my heart says yes. Is there a cell in the table for my heart?') },
          { t: 'narr', text: (p) => L(`Projekt **Kletterhalle**: Barwert der Cash Flows heute **V₀ = 100**, Investition heute **I = ${p.I}**. In einem Jahr ist das Projekt **${f(100 * p.u, 0)}** (u = ${p.u}) oder **${f(100 * p.d, 0)}** (d = ${p.d}) wert, $r_f = ${pc(p.r)}$. In einem Jahr kann Haju **ausbauen** (Wert +50 % für **${p.Ie}**) oder das Projekt für **${p.A}** **verkaufen**. Zahlen in Mio. CHF.`, `Project **climbing gym**: PV of cash flows today **V₀ = 100**, investment today **I = ${p.I}**. In one year the project is worth **${f(100 * p.u, 0)}** (u = ${p.u}) or **${f(100 * p.d, 0)}** (d = ${p.d}), $r_f = ${pc(p.r)}$. In one year Haju can **expand** (value +50% for **${p.Ie}**) or **sell** the project for **${p.A}**. Figures in CHF m.`) },
          { t: 'num', pts: 2, help: 'val', q: L('Passiver NPV ohne jede Flexibilität?', 'Passive NPV without any flexibility?'), a: (p) => ro(p).npv, xp: 4,
            ladder: [
              L('Stell dir vor, du darfst nach dem Start nichts mehr entscheiden. Was bekommst du, was kostet es?', 'Imagine you cannot decide anything after the start. What do you get, what does it cost?'),
              L('Der Barwert V₀ ist schon gegeben. Du musst nichts mehr abzinsen.', 'The present value V₀ is already given. Nothing left to discount.'),
              L('$NPV = V_0 - I$', '$NPV = V_0 - I$'),
              (p) => L(`$100 - ${p.I}$`, `$100 - ${p.I}$`),
            ],
            explain: (p) => `$100 - ${p.I} = ${f(ro(p).npv)}$` },
          { t: 'num', pts: 2, help: 'q', dec: 4, q: L('Risikoneutrale Wahrscheinlichkeit $q$? (4 Dezimalstellen)', 'Risk-neutral probability $q$? (4 decimals)'), a: (p) => ro(p).q, xp: 6,
            ladder: [
              L('Mit welcher Gewichtung von «oben» und «unten» würde das Projekt im Schnitt genau den **risikolosen** Zins verdienen?', 'With which weighting of "up" and "down" would the project earn exactly the **risk-free** rate on average?'),
              L('Es ist keine Prognose, sondern ein Rechengewicht. Die echte Wahrscheinlichkeit wird darum nie angegeben.', 'It is not a forecast but a computational weight. That is why the true probability is never given.'),
              L('$q = \\frac{(1 + r_f) - d}{u - d}$', '$q = \\frac{(1 + r_f) - d}{u - d}$'),
              (p) => L(`$(${f(ro(p).R)} - ${p.d}) / (${p.u} - ${p.d})$`, `$(${f(ro(p).R)} - ${p.d}) / (${p.u} - ${p.d})$`),
            ],
            explain: (p) => `$q = \\frac{${f(ro(p).R)} - ${p.d}}{${p.u} - ${p.d}} = ${f(ro(p).q, 4)}$` },
          { t: 'table', pts: 5, help: 'node', xp: 16,
            q: L('Projektwert in einem Jahr, wenn Haju in jedem Zustand die **beste** Entscheidung trifft. Betrachte jede Option für sich.', 'Project value in one year if Haju takes the **best** decision in each state. Look at each option on its own.'),
            cols: [L('Zustand', 'State'), L('Ohne Option', 'No option'), L('Mit Ausbau', 'With expansion'), L('Mit Verkauf', 'With sale')],
            rows: (p) => [
              { label: L('oben', 'up'), cells: [ro(p).Vu, { a: ro(p).Eu }, { a: ro(p).Au }] },
              { label: L('unten', 'down'), cells: [ro(p).Vd, { a: ro(p).Ed }, { a: ro(p).Ad }] },
            ],
            ladder: [
              L('Eine Option ist ein **Recht, keine Pflicht**. Geh in jeden Zustand und frag dich ganz naiv: Was würde ich hier tun?', 'An option is a **right, not an obligation**. Go into each state and ask quite naively: what would I do here?'),
              L('Ausbauen lohnt sich nur, wenn die Halle gut läuft. Verkaufen lohnt sich nur, wenn der Käufer mehr zahlt, als die Halle wert ist.', 'Expanding only pays if the gym does well. Selling only pays if the buyer pays more than the gym is worth.'),
              (p) => L(`Ausbau: $\\max(V_1,\\ 1.5V_1 - ${p.Ie})$. Verkauf: $\\max(V_1,\\ ${p.A})$.`, `Expansion: $\\max(V_1,\\ 1.5V_1 - ${p.Ie})$. Sale: $\\max(V_1,\\ ${p.A})$.`),
              (p) => L(`Ausbau oben: ${f(ro(p).Vu, 0)} oder ${f(1.5 * ro(p).Vu - p.Ie, 0)}? Unten: ${f(ro(p).Vd, 0)} oder ${f(1.5 * ro(p).Vd - p.Ie, 0)}? Verkauf: jeweils mit ${p.A} vergleichen.`, `Expansion up: ${f(ro(p).Vu, 0)} or ${f(1.5 * ro(p).Vu - p.Ie, 0)}? Down: ${f(ro(p).Vd, 0)} or ${f(1.5 * ro(p).Vd - p.Ie, 0)}? Sale: compare each with ${p.A}.`),
            ],
            explain: (p) => L(`Oben ausbauen: $1.5 \\times ${f(ro(p).Vu, 0)} - ${p.Ie} = ${f(ro(p).Eu, 0)}$, unten nicht ($${f(1.5 * ro(p).Vd - p.Ie, 0)} < ${f(ro(p).Vd, 0)}$). Verkaufen nur unten: $${p.A} > ${f(ro(p).Vd, 0)}$.`, `Expand in the up state: $1.5 \\times ${f(ro(p).Vu, 0)} - ${p.Ie} = ${f(ro(p).Eu, 0)}$, not in the down state ($${f(1.5 * ro(p).Vd - p.Ie, 0)} < ${f(ro(p).Vd, 0)}$). Sell only in the down state: $${p.A} > ${f(ro(p).Vd, 0)}$.`) },
          { t: 'num', pts: 3, help: 'val', q: L('NPV heute **mit Ausbauoption** (ohne Verkauf)?', 'NPV today **with the expansion option** (no sale)?'), a: (p) => ro(p).exp, xp: 10,
            mistakes: [{ a: (p) => ro(p).exp + p.I, fb: L('Die Investition von heute fehlt noch.', 'Today’s investment is still missing.') }, { a: (p) => ro(p).exp - ro(p).npv, fb: L('Das ist nur der **Wert der Option**. Gefragt ist der ganze NPV.', 'That is only the **value of the option**. The question asks for the whole NPV.') }],
            ladder: [
              L('Du kennst die zwei möglichen Werte in einem Jahr. Was ist dieses Paar heute wert, und was kostet dich der Einstieg?', 'You know the two possible values in one year. What is this pair worth today, and what does getting in cost?'),
              L('Mit $q$ mitteln, ein Jahr **risikolos** zurückrechnen, dann die Investition abziehen.', 'Average with $q$, roll back one year at the **risk-free** rate, then subtract the investment.'),
              L('$-I + \\frac{q \\cdot up + (1-q) \\cdot down}{1 + r_f}$ mit den Werten aus der Spalte «Mit Ausbau»', '$-I + \\frac{q \\cdot up + (1-q) \\cdot down}{1 + r_f}$ with the values from the column "With expansion"'),
              (p) => L(`$-${p.I} + \\frac{${f(ro(p).q, 4)} \\times ${f(ro(p).Eu, 0)} + ${f(1 - ro(p).q, 4)} \\times ${f(ro(p).Ed, 0)}}{${f(ro(p).R)}}$`, `$-${p.I} + \\frac{${f(ro(p).q, 4)} \\times ${f(ro(p).Eu, 0)} + ${f(1 - ro(p).q, 4)} \\times ${f(ro(p).Ed, 0)}}{${f(ro(p).R)}}$`),
            ],
            explain: (p) => `$-${p.I} + \\frac{${f(ro(p).q, 4)} \\times ${f(ro(p).Eu, 0)} + ${f(1 - ro(p).q, 4)} \\times ${f(ro(p).Ed, 0)}}{${f(ro(p).R)}} = ${f(ro(p).exp)}$` },
          { t: 'num', pts: 3, help: 'val', q: L('Wert der **Verkaufsoption** allein (heute)?', 'Value of the **option to sell** alone (today)?'), a: (p) => ro(p).put, xp: 10,
            mistakes: [{ a: (p) => ro(p).put * ro(p).R, fb: L('Noch ein Jahr risikolos abzinsen.', 'Still discount one year at the risk-free rate.') }],
            ladder: [
              L('Eine Versicherung: Sie zahlt nur, wenn es schlecht läuft. Wie viel rettet sie dir dann?', 'An insurance: it only pays when things go badly. How much does it save you then?'),
              L('Oben ist sie wertlos. Unten bekommst du den Verkaufspreis statt des tieferen Projektwerts, also die Differenz. Das ist ein **Put**.', 'In the up state it is worthless. In the down state you get the sale price instead of the lower project value, i.e. the difference. That is a **put**.'),
              L('$\\frac{(1-q)\\,(A - V_d)}{1 + r_f}$', '$\\frac{(1-q)\\,(A - V_d)}{1 + r_f}$'),
              (p) => L(`$${f(1 - ro(p).q, 4)} \\times (${p.A} - ${f(ro(p).Vd, 0)}) / ${f(ro(p).R)}$`, `$${f(1 - ro(p).q, 4)} \\times (${p.A} - ${f(ro(p).Vd, 0)}) / ${f(ro(p).R)}$`),
            ],
            explain: (p) => `$\\frac{${f(1 - ro(p).q, 4)} \\times (${p.A} - ${f(ro(p).Vd, 0)})}{${f(ro(p).R)}} = ${f(ro(p).put)}$` },
          { t: 'num', pts: 3, help: 'add', q: L('NPV heute mit **beiden** Optionen?', 'NPV today with **both** options?'), a: (p) => ro(p).both, xp: 10,
            ladder: [
              L('Oben baust du aus, unten verkaufst du. Kommen sich die beiden Rechte je in die Quere?', 'In the up state you expand, in the down state you sell. Do the two rights ever get in each other’s way?'),
              L('Nein, jede wirkt in einem anderen Zustand. Darum darfst du die Werte hier einfach addieren.', 'No, each works in a different state. So here you may simply add the values.'),
              L('NPV mit Ausbau + Wert der Verkaufsoption', 'NPV with expansion + value of the option to sell'),
              (p) => L(`$${f(ro(p).exp)} + ${f(ro(p).put)}$`, `$${f(ro(p).exp)} + ${f(ro(p).put)}$`),
            ],
            explain: (p) => L(`$${f(ro(p).exp)} + ${f(ro(p).put)} = ${f(ro(p).both)}$. Kontrolle: oben ${f(ro(p).Eu, 0)}, unten ${f(ro(p).Ad, 0)}, mit $q$ gewichtet und abgezinst, minus ${p.I}.`, `$${f(ro(p).exp)} + ${f(ro(p).put)} = ${f(ro(p).both)}$. Check: up ${f(ro(p).Eu, 0)}, down ${f(ro(p).Ad, 0)}, weighted with $q$ and discounted, minus ${p.I}.`) },
          { t: 'choice', pts: 2, partial: false, help: 'node', q: L('Das Wetter und die Klettermode werden **unsicherer** (höhere Volatilität, V₀ bleibt gleich). Was passiert mit dem Wert der Optionen?', 'Weather and climbing fashion become **more uncertain** (higher volatility, V₀ unchanged). What happens to the value of the options?'),
            ladder: [L('Wenn es besser läuft, profitierst du stärker. Wenn es schlechter läuft, bist du geschützt. Magst du also grössere Ausschläge?', 'If things go better you gain more. If things go worse you are protected. So do you like bigger swings?')],
            options: [
              { text: L('Er steigt: Oben gewinnt man mehr, nach unten ist der Verlust begrenzt.', 'It rises: you gain more in good states while the loss in bad states is limited.'), ok: true },
              { text: L('Er sinkt: Mehr Risiko bedeutet einen höheren Diskontsatz und damit einen tieferen Wert.', 'It falls: more risk means a higher discount rate and therefore a lower value.'), ok: false, fb: L('Optionen bewertet man risikoneutral mit $r_f$. Mehr Schwankung erhöht die Auszahlungen in den guten Fällen.', 'Options are valued risk-neutrally at $r_f$. More volatility raises the payoffs in the good cases.') },
              { text: L('Er bleibt gleich: V₀ ist unverändert, und nur der heutige Projektwert zählt für die Option.', 'It stays the same: V₀ is unchanged, and only today’s project value matters for the option.'), ok: false, fb: L('Neben V₀ zählen auch Ausübungspreis, Laufzeit, Zins und Volatilität.', 'Besides V₀, the exercise price, maturity, interest rate and volatility also matter.') },
            ] },
        ],
      },
      {
        id: 'pq5', title: L('Teil 5: Wandelanleihe', 'Part 5: Convertible bond'), kind: 'exam', minutes: 16, points: 15,
        blurb: L('Verwässerung, drei Zonen, Wert und Aktienkurs · 15 Punkte', 'Dilution, three zones, value and share price · 15 points'),
        cheat: CHEAT_CB,
        params: (R) => ({ V: R.pick([1800, 2000, 2200]), R: R.pick([50, 100]) }),
        steps: [
          { t: 'narr', text: (p) => L(`**Haju** hat **100 Mio. Aktien** und **1 Mio. Wandelanleihen** (Zerobond, Nennwert je 1000 CHF, Laufzeit 5 Jahre, sonst keine Schulden, keine Dividenden). Jede Anleihe ist bei Fälligkeit in **${p.R} neue Aktien** wandelbar. Die Aktiven sind heute **V = ${f(p.V, 0)} Mio.** wert. Beträge in Mio. CHF.`, `**Haju** has **100m shares** and **1m convertible bonds** (zero coupon, face value CHF 1,000 each, maturity 5 years, no other debt, no dividends). Each bond can be converted at maturity into **${p.R} new shares**. The assets are worth **V = ${f(p.V, 0)}m** today. Amounts in CHF m.`) },
          { t: 'num', pts: 2, help: 'lam', dec: 4, q: L('Welcher Anteil $\\lambda$ der Firma gehört den Inhabern, wenn alle wandeln? (4 Dezimalstellen)', 'What fraction $\\lambda$ of the firm do the holders own if all convert? (4 decimals)'), a: (p) => cb(p).lam, xp: 6,
            mistakes: [{ a: (p) => p.R / 100, fb: L('Im Nenner stehen **alle** Aktien nach der Wandlung, alte und neue.', 'The denominator is **all** shares after conversion, old and new.') }],
            ladder: [
              L('Nach der Wandlung sitzen mehr Leute am Tisch. Welcher Teil der Stühle gehört den Neuen?', 'After conversion more people sit at the table. What part of the chairs belongs to the newcomers?'),
              L('Neue Aktien geteilt durch alle Aktien, die es danach gibt.', 'New shares divided by all shares that exist afterwards.'),
              L('$\\lambda = \\frac{mR}{n + mR}$', '$\\lambda = \\frac{mR}{n + mR}$'),
              (p) => L(`$mR = 1 \\times ${p.R} = ${p.R}$ Mio. neue, $n = 100$ Mio. alte Aktien.`, `$mR = 1 \\times ${p.R} = ${p.R}$m new, $n = 100$m old shares.`),
            ],
            explain: (p) => `$\\lambda = \\frac{${p.R}}{100 + ${p.R}} = ${f(cb(p).lam, 4)}$` },
          { t: 'num', pts: 2, help: 'pay', q: L('Ab welchem Firmenwert $V_T$ bei Fälligkeit lohnt sich die Wandlung? (Mio. CHF)', 'From which firm value $V_T$ at maturity does conversion pay? (CHF m)'), a: (p) => cb(p).K2, xp: 6, tol: { abs: 1 },
            mistakes: [{ a: () => 1000, fb: L('Ab 1000 wird die Anleihe voll zurückbezahlt. Wandeln lohnt sich erst, wenn der Anteil $\\lambda$ mehr wert ist als 1000.', 'From 1000 on the bond is repaid in full. Converting only pays once the fraction $\\lambda$ is worth more than 1000.') }],
            ladder: [
              L('Du hast zwei Türen: 1000 zurückbekommen oder ein Stück der Firma nehmen. Ab wann ist das Stück mehr wert?', 'You have two doors: get 1000 back or take a slice of the firm. From when on is the slice worth more?'),
              L('Such den Firmenwert, bei dem dir beide Türen gleich viel bringen.', 'Find the firm value at which both doors give you the same.'),
              L('$\\lambda V_T = F \\Rightarrow V_T = F/\\lambda$', '$\\lambda V_T = F \\Rightarrow V_T = F/\\lambda$'),
              (p) => L(`$F = 1$ Mio. $\\times\\ 1000 = 1000$ Mio., geteilt durch ${f(cb(p).lam, 4)}.`, `$F = 1$m $\\times\\ 1000 = 1000$m, divided by ${f(cb(p).lam, 4)}.`),
            ],
            explain: (p) => `$F/\\lambda = 1000 / ${f(cb(p).lam, 4)} = ${f(cb(p).K2)}$` },
          { t: 'table', pts: 4, help: 'pay', xp: 14,
            q: L('Wer bekommt wie viel bei Fälligkeit? (Mio. CHF, alle Anleihen zusammen)', 'Who gets how much at maturity? (CHF m, all bonds together)'),
            cols: [L('Firmenwert $V_T$', 'Firm value $V_T$'), L('Wandelanleihen', 'Convertibles'), L('Alte Aktionäre', 'Old shareholders')],
            rows: (p) => [800, 1500, 4000].map((v) => ({ label: f(v, 0), cells: [{ a: cb(p).pay(v) }, { a: v - cb(p).pay(v) }] })),
            ladder: [
              L('Drei Welten: Die Firma ist **pleite**, sie kommt **knapp durch**, oder sie ist ein **Volltreffer**. Was tust du als Inhaber jeweils?', 'Three worlds: the firm is **bust**, it **just gets by**, or it is a **big hit**. What do you do as a holder in each?'),
              L('Pleite: Du nimmst, was noch da ist. Knapp durch: Du lässt dir den Nennwert auszahlen. Volltreffer: Du wandelst.', 'Bust: you take what is left. Just gets by: you collect the face value. Big hit: you convert.'),
              L('$V_T \\le F$: $V_T$ · dazwischen: $F$ · $V_T > F/\\lambda$: $\\lambda V_T$. Die alten Aktionäre bekommen den Rest.', '$V_T \\le F$: $V_T$ · in between: $F$ · $V_T > F/\\lambda$: $\\lambda V_T$. Old shareholders get the rest.'),
              (p) => L(`$F = 1000$, Schwelle ${f(cb(p).K2, 0)}. Bei 4000: $${f(cb(p).lam, 4)} \\times 4000$.`, `$F = 1000$, threshold ${f(cb(p).K2, 0)}. At 4000: $${f(cb(p).lam, 4)} \\times 4000$.`),
            ],
            explain: (p) => L(`800: Konkurs, alles an die Inhaber. 1500: Rückzahlung von 1000 (Schwelle ${f(cb(p).K2, 0)} nicht erreicht). 4000: wandeln, $${f(cb(p).lam, 4)} \\times 4000 = ${f(cb(p).pay(4000))}$.`, `800: bankruptcy, everything to the holders. 1500: repayment of 1000 (threshold ${f(cb(p).K2, 0)} not reached). 4000: convert, $${f(cb(p).lam, 4)} \\times 4000 = ${f(cb(p).pay(4000))}$.`) },
          { t: 'num', pts: 3, help: 'val', q: (p) => L(`Black-Scholes liefert für Calls auf die Aktiven (5 Jahre): $C(V, 1000) = ${f(cb(p).C1)}$ und $C(V, ${f(cb(p).K2, 0)}) = ${f(cb(p).C2)}$. Wert aller Wandelanleihen heute? (Mio. CHF)`, `Black-Scholes gives for calls on the assets (5 years): $C(V, 1000) = ${f(cb(p).C1)}$ and $C(V, ${f(cb(p).K2, 0)}) = ${f(cb(p).C2)}$. Value of all convertibles today? (CHF m)`), a: (p) => cb(p).CB, xp: 12,
            mistakes: [{ a: (p) => p.V - cb(p).C1, fb: L('Das ist erst die gewöhnliche Anleihe. Der Wert des Wandelrechts fehlt.', 'That is only the straight bond. The value of the conversion right is missing.') }, { a: (p) => p.V - cb(p).C1 + cb(p).C2, fb: L('Vom zweiten Call gehört den Inhabern nur der Bruchteil $\\lambda$.', 'Holders only own the fraction $\\lambda$ of the second call.') }],
            ladder: [
              L('Eine Wandelanleihe ist zwei Dinge in einem Paket: eine **normale Anleihe** und ein **Los** auf den Erfolg der Firma. Bewerte beide und zähl sie zusammen.', 'A convertible is two things in one package: a **normal bond** and a **ticket** on the firm’s success. Value both and add them up.'),
              L('Normale Anleihe: Den Gläubigern gehört die Firma, ausser dem Teil über 1000. Das ist $V$ minus ein Call. Das Los: ein Anteil $\\lambda$ an allem über der Wandlungsschwelle.', 'Normal bond: creditors own the firm except for the part above 1000. That is $V$ minus a call. The ticket: a fraction $\\lambda$ of everything above the conversion threshold.'),
              L('$CB = V - C(V, F) + \\lambda\\,C(V, F/\\lambda)$', '$CB = V - C(V, F) + \\lambda\\,C(V, F/\\lambda)$'),
              (p) => L(`$${f(p.V, 0)} - ${f(cb(p).C1)} + ${f(cb(p).lam, 4)} \\times ${f(cb(p).C2)}$`, `$${f(p.V, 0)} - ${f(cb(p).C1)} + ${f(cb(p).lam, 4)} \\times ${f(cb(p).C2)}$`),
            ],
            explain: (p) => `$CB = ${f(p.V - cb(p).C1)} + ${f(cb(p).lam * cb(p).C2)} = ${f(cb(p).CB)}$` },
          { t: 'num', pts: 2, help: 's', q: L('Aktienkurs heute? (CHF)', 'Share price today? (CHF)'), a: (p) => cb(p).S, xp: 8,
            mistakes: [{ a: (p) => p.V / 100, fb: L('Ein Teil der Aktiven gehört den Wandelanleihen: zuerst $CB$ abziehen.', 'Part of the assets belongs to the convertibles: subtract $CB$ first.') }],
            ladder: [
              L('Den Kuchen kennst du, das Stück der Wandelanleihen auch. Was bleibt für die Aktien?', 'You know the pie and the convertibles’ slice. What is left for the shares?'),
              L('Rest durch die **heutigen** Aktien teilen. Die neuen gibt es noch nicht, ihr Wert steckt schon in $CB$.', 'Divide the rest by **today’s** shares. The new ones do not exist yet; their value is already in $CB$.'),
              L('$S = \\frac{V - CB}{n}$', '$S = \\frac{V - CB}{n}$'),
              (p) => L(`$(${f(p.V, 0)} - ${f(cb(p).CB)}) / 100$`, `$(${f(p.V, 0)} - ${f(cb(p).CB)}) / 100$`),
            ],
            explain: (p) => `$S = \\frac{${f(p.V, 0)} - ${f(cb(p).CB)}}{100} = ${f(cb(p).S)}$` },
          { t: 'choice', pts: 2, partial: false, help: 'val', q: L('Haju wechselt in ein riskanteres Geschäft (V bleibt gleich). Was passiert mit dem Wert der Wandelanleihe?', 'Haju moves into a riskier business (V unchanged). What happens to the value of the convertible?'),
            ladder: [L('Zerlege sie wieder in Anleihe und Los. Mag ein Gläubiger Risiko? Mag ein Losbesitzer Risiko?', 'Split it again into bond and ticket. Does a creditor like risk? Does a ticket holder like risk?')],
            options: [
              { text: L('Nicht eindeutig: Der Anleihenteil verliert, der Warrant-Teil gewinnt.', 'Ambiguous: the bond part loses, the warrant part gains.'), ok: true },
              { text: L('Er steigt immer, weil Optionen von mehr Volatilität profitieren.', 'It always rises, because options benefit from more volatility.'), ok: false, fb: L('Das stimmt nur für den Warrant-Teil. Der Anleihenteil verliert durch das höhere Ausfallrisiko.', 'That is only true for the warrant part. The bond part loses because of the higher default risk.') },
              { text: L('Er sinkt immer, weil das Ausfallrisiko der Firma zunimmt.', 'It always falls, because the firm’s default risk increases.'), ok: false, fb: L('Das stimmt nur für den Anleihenteil. Der Warrant-Teil gewinnt.', 'That is only true for the bond part. The warrant part gains.') },
            ] },
        ],
      },
    ],
  });
})(window.GAME);
