/* Kapitel 7 – Peach oder Lemon?
 * Handout 4 (Informationsasymmetrie, Pecking Order, Agency-Kosten, Cash-Bestände, Green Bonds) + Problem Set 5 */
(function (G) {
  const L = G.L;
  const pc = (x, d) => G.pc(x, d);

  // Lemons-Problem bei Aktienemissionen (H4, F.7–12; PS5 Q3)
  const mm = (p) => {
    const Vg = p.Ag + p.I + p.Ng, Vb = p.Ab + p.I + p.Nb;
    const lamPool = p.I / (0.5 * Vg + 0.5 * Vb);
    const pool = (1 - lamPool) * Vg >= p.Ag;
    const lamB = p.I / Vb;
    return { Vg, Vb, lamPool, pool, lamB, maxLamG: 1 - p.Ag / Vg, oldG: pool ? (1 - lamPool) * Vg : p.Ag, oldB: pool ? (1 - lamPool) * Vb : p.Ab + p.Nb };
  };
  // Asset Substitution (H4, F.26)
  const as = (p) => ({
    eqSafe: p.S - p.F, dSafe: p.F,
    eqRisky: 0.5 * Math.max(p.H - p.F, 0) + 0.5 * Math.max(p.Lo - p.F, 0),
    dRisky: 0.5 * Math.min(p.H, p.F) + 0.5 * Math.min(p.Lo, p.F),
    vRisky: 0.5 * (p.H + p.Lo),
  });

  G.registerChapter({
    id: 'k7',
    nr: 7,
    title: L('Peach oder Lemon?', 'Peach or lemon?'),
    subtitle: L('Informationsasymmetrie, Pecking Order, Agency-Kosten, Cash, Green Bonds', 'Information asymmetry, pecking order, agency costs, cash, green bonds'),
    handout: L('Handout 4 · PS5', 'Handout 4 · PS5'),
    intro: L('Nach der Krise will Haju wachsen – und braucht Geld. Aber woher? Die Trade-off-Theorie erklärt nicht, warum profitable Firmen wenig Schulden haben und warum der Markt Aktienemissionen hasst. Dazu kommen Manager, die lieber Privatjets kaufen als Dividenden zahlen.\n\nLernziele: interne vs. externe Finanzierung, Lemons-Problem und Verwässerung, Myers-Majluf, Pecking Order und Signale, Agency-Kosten (Free Cash Flow, Disziplin durch Schulden, Asset Substitution), Vor- und Nachteile von Schulden, Cash-Bestände, Green Bonds.',
      'After the crisis Haju wants to grow – and needs money. But from where? The trade-off theory does not explain why profitable firms have little debt and why the market hates equity issues. On top of that, managers would rather buy private jets than pay dividends.\n\nLearning goals: internal vs. external financing, the lemons problem and dilution, Myers-Majluf, pecking order and signalling, agency costs (free cash flow, discipline of debt, asset substitution), pros and cons of debt, cash holdings, green bonds.'),
    outro: L('Haju hat eine Finanzierungspolitik, die Information **und** Anreize berücksichtigt. Die Geister von Modigliani & Miller nicken: «Unsere Annahmen waren nie die Realität – aber der beste Startpunkt.»\n\nDieter hat schon das nächste Projekt: eine Solarfabrik. Und eine Beraterin mit **einer** WACC für alles … (Kapitel 8)', 'Haju now has a financing policy that accounts for information **and** incentives. The ghosts of Modigliani & Miller nod: "Our assumptions were never reality – but they are the best starting point."\n\nDieter already has the next project: a solar factory. And a consultant with **one** WACC for everything … (chapter 8)'),
    chars: {
      kurt: { name: 'Kurt', role: L('Risikoabteilung', 'Risk department'), icon: '🏝️', color: 'var(--c-kredit)' },
      greta: { name: 'Greta Grün', role: L('Nachhaltigkeitsbeauftragte', 'Head of sustainability'), icon: '🌱', color: 'var(--c-abzug)' },
    },

    formulas: [
      { id: 'lemons', title: L('Lemons-Problem', 'Lemons problem'), slide: 'H4 · F.5', note: L('Wenn Verkäufer mehr über die Qualität wissen als Käufer, wird alles zum Durchschnittspreis gehandelt. Gute Qualität ist unterbewertet und zieht sich zurück – am Ende bleiben nur «Lemons». Problem für die **guten** Verkäufer.', 'When sellers know more about quality than buyers, everything trades at the average price. High quality is undervalued and withdraws – in the end only "lemons" remain. A problem for the **good** sellers.') },
      { id: 'dilution', title: L('Verwässerung', 'Dilution'), slide: 'H4 · F.6', tex: '\\lambda = \\frac{\\text{new shares}}{\\text{new} + \\text{old shares}}, \\qquad \\lambda_{fair} = \\frac{I_{new\\,project}}{E}', note: L('Verlangen neue Aktionäre mehr als die faire Verwässerung, ist externes Eigenkapital teuer. Dann ist es wertvoll, Cash im Haus zu haben.', 'If new shareholders demand more than the fair dilution, external equity is costly. Then it pays to have cash on hand.') },
      { id: 'maxlam', after: 'k7s3', title: L('Maximal akzeptable Verwässerung', 'Maximum acceptable dilution'), slide: 'H4 · F.8', tex: '(1 - \\lambda)(A + I + NPV) \\geq A \;\\Rightarrow\; \\lambda_{max} = 1 - \\frac{A}{A + I + NPV}', note: L('Peach im Folienbeispiel: $1 - 150/270 = 44.44\\%$.', 'Peach in the slide example: $1 - 150/270 = 44.44\\%$.') },
      { id: 'poolam', after: 'k7s3', title: L('Verwässerung im Pooling', 'Dilution under pooling'), slide: 'H4 · F.9 · PS5 Q3', tex: '\\lambda_{pool} = \\frac{I}{q\\,V_{good} + (1-q)\\,V_{bad}}, \\qquad V = A + I + NPV', note: L('Gute Firma emittiert nur, wenn $(1 - \\lambda_{pool})\\,V_{good} \\geq A_{good}$.', 'The good firm only issues if $(1 - \\lambda_{pool})\\,V_{good} \\geq A_{good}$.') },
      { id: 'myers', title: L('Myers-Majluf: Emission mit asymmetrischer Information', 'Myers-Majluf: issuing under asymmetric information'), slide: 'H4 · F.7–12', note: L('Der Markt bewertet Peach und Lemon gleich. Die unterbewertete Firma (Peach) müsste zu viel abgeben und verzichtet unter Umständen auf ein positives NPV-Projekt. Nur die Lemon emittiert → eine Emissionsankündigung ist ein **negatives Signal**.', 'The market values peach and lemon equally. The undervalued firm (peach) would have to give away too much and may forgo a positive-NPV project. Only the lemon issues → an equity issue announcement is a **negative signal**.') },
      { id: 'announce', after: 'k7s3', title: L('Ankündigungseffekt', 'Announcement effect'), slide: 'H4 · F.12', tex: '\\text{Vorher: } q\\,V^{old}_{good} + (1-q)\\,V^{old}_{bad} \;\\longrightarrow\; \\text{nachher: } V^{old}_{bad}', note: L('Wenn nur Lemons emittieren. Beispiel: 105 → 60.', 'If only lemons issue. Example: 105 → 60.') },
      { id: 'pecking', title: 'Pecking Order', slide: 'H4 · F.13–17', note: L('Reihenfolge: **interne Mittel → Schulden → Wandelanleihen → Eigenkapital**. Je riskanter (informationssensitiver) das Wertpapier, desto grösser das Lemons-Problem. Keine optimale Kapitalstruktur an sich. Mehr Leverage = gute Nachricht, Deleveraging = schlechte.', 'Order: **internal funds → debt → convertibles → equity**. The riskier (more information-sensitive) the security, the bigger the lemons problem. No optimal capital structure as such. Levering up = good news, levering down = bad news.') },
      { id: 'agency', title: L('Agency-Kosten des Eigenkapitals', 'Agency costs of equity'), slide: 'H4 · F.18–24', note: L('Manager maximieren nicht unbedingt den Aktionärswert: Konsum am Arbeitsplatz (sie tragen nur ihren Anteil α der Kosten), Empire Building, Entrenchment. Am grössten in reifen «Cash Cows» mit diffusem Aktionariat.', 'Managers do not necessarily maximise shareholder value: on-the-job consumption (they bear only their share α of the cost), empire building, entrenchment. Largest in mature "cash cows" with diffuse ownership.') },
      { id: 'perk', after: 'k7s5', title: L('Kosten des Konsums am Arbeitsplatz', 'Cost of on-the-job consumption'), slide: 'H4 · F.20', tex: '\\text{Manager trägt } \\alpha X, \\quad \\text{übrige Aktionäre tragen } (1 - \\alpha)X', note: L('$\\alpha$ = Beteiligung des Managers, $X$ = Kosten des Perks.', '$\\alpha$ = manager’s stake, $X$ = cost of the perk.') },
      { id: 'discipline', title: L('Disziplinierende Rolle von Schulden', 'Disciplinary role of debt'), slide: 'H4 · F.25', note: L('«Equity is soft, debt hard.» Schulden müssen bedient werden → weniger freier Cash Flow für Pet Projects. Höhere Verschuldung erlaubt auch grössere Managerbeteiligungen.', '"Equity is soft, debt hard." Debt must be serviced → less free cash flow for pet projects. Higher debt also allows larger managerial equity stakes.') },
      { id: 'assetsub', title: 'Asset substitution', slide: 'H4 · F.26', note: L('Eigenkapital einer verschuldeten Firma ist eine Call-Option auf die Aktiven. Riskantere Projekte können den Wert des Eigenkapitals erhöhen – auf Kosten der Gläubiger, selbst bei negativem NPV. Rationale Gläubiger verlangen dafür ex ante höhere Zinsen.', 'The equity of a levered firm is a call option on its assets. Riskier projects can increase equity value – at the creditors’ expense, even with negative NPV. Rational creditors demand higher rates ex ante.') },
      { id: 'eqcall', after: 'k7s6', title: L('Eigenkapital als Call-Option', 'Equity as a call option'), slide: 'H4 · F.26', tex: 'E_T = \\max(V_T - F,\\, 0), \\qquad D_T = \\min(V_T,\\, F) = F - \\max(F - V_T,\\, 0)', note: L('Mehr Volatilität von $V$ erhöht den Wert der Option (Eigenkapital) und senkt den Wert der Schulden.', 'More volatility in $V$ raises the value of the option (equity) and lowers the value of debt.') },
      { id: 'debtpc', title: L('Vor- und Nachteile von Schulden', 'Pros and cons of debt'), slide: 'H4 · F.27–28', note: L('**Vorteile:** Steuerschild, kleineres Lemons-Problem, harte Auszahlungspflicht (weniger FCF-Agency), Druck auf Manager, grössere Managerbeteiligungen. **Nachteile:** Konkurskosten, Asset Substitution, Debt Overhang, weniger Financial Slack. Rajan & Zingales: Leverage steigt mit Tangibilität und Grösse, sinkt mit Market-to-Book und ROA.', '**Pros:** tax shield, smaller lemons problem, hard claim (less FCF agency), pressure on managers, larger managerial stakes. **Cons:** bankruptcy costs, asset substitution, debt overhang, less financial slack. Rajan & Zingales: leverage rises with tangibility and size, falls with market-to-book and ROA.') },
      { id: 'rz', after: 'k7s6', title: L('Determinanten des Leverage (Rajan & Zingales)', 'Determinants of leverage (Rajan & Zingales)'), slide: 'H4 · F.28', tex: '\\text{Leverage} = \\alpha + \\beta_1^{(+)}\\,\\text{Tangibility} + \\beta_2^{(-)}\\,\\tfrac{M}{B} + \\beta_3^{(+)}\\log(\\text{Sales}) + \\beta_4^{(-)}\\,ROA + \\varepsilon' },
      { id: 'cash', title: L('Warum Firmen Cash halten', 'Why firms hold cash'), slide: 'H4 · F.30–39', note: L('US-Firmen halten im Schnitt ca. 20 % ihrer Aktiven als Cash. **Vorsichtsmotiv** (Myers-Majluf): mehr Cash bei Informationsasymmetrie, Wachstumschancen und Cash-Flow-Volatilität; weniger bei grossen Firmen. Teils **Agency**. **Rückkaufmotiv** (Nyborg & Wang 2021): Firmen mit liquideren Aktien halten mehr Cash, um unterbewertete Aktien zurückzukaufen.', 'US firms hold about 20% of assets as cash on average. **Precautionary motive** (Myers-Majluf): more cash with information asymmetry, growth opportunities and cash-flow volatility; less in large firms. Partly **agency**. **Repurchase motive** (Nyborg & Wang 2021): firms with more liquid stock hold more cash to buy back undervalued shares.') },
      { id: 'green', title: L('Green Bonds als Signal', 'Green bonds as a signal'), slide: 'H4 · F.40–43', note: L('Der Emittent verpflichtet sich, den Erlös in nachhaltige Projekte zu investieren (Standards, Reporting, externe Prüfung). Schneider (2025): Green Bonds signalisieren «grüne» Projekte; Kosten des Signals = weniger Flexibilität. Ankündigung: engere Spreads bestehender Anleihen, positive Aktienrendite, danach geringere Sensitivität auf Klimarisiko-News.', 'The issuer pledges to invest the proceeds in sustainable projects (standards, reporting, third-party verification). Schneider (2025): green bonds signal "green-aligned" projects; cost of the signal = less flexibility. Announcement: tighter spreads on existing bonds, positive stock return, afterwards lower sensitivity to climate-risk news.') },
    ],

    cards: [
      { id: 'k7c1', after: 'k7s2', q: L('Gebrauchtwagen: Qualität Hoch (10), Mittel (8), Tief (6), je gleich häufig. Käufer kennen die Qualität nicht. Welcher Preis bleibt am Ende stehen?', 'Used cars: quality high (10), medium (8), low (6), equally common. Buyers can’t tell quality. Which price remains in the end?'), a: 6, explain: L('Bei 8 ziehen sich die Hohen zurück, bei 7 die Mittleren – übrig bleiben die Lemons zu 6.', 'At 8 the high-quality sellers withdraw, at 7 the medium ones – only lemons remain at 6.') },
      { id: 'k7c2', after: 'k7s3', q: L('Eine Firma ist 270 wert (inkl. neuem Projekt), muss 100 Eigenkapital aufnehmen. Faire Verwässerung? (in %)', 'A firm is worth 270 (incl. the new project) and must raise 100 of equity. Fair dilution? (in %)'), a: (100 / 270) * 100, unit: '%', explain: '$100/270 = 37.04\\%$' },
      { id: 'k7c3', after: 'k7s3', q: L('Warum fällt der Aktienkurs typischerweise bei Ankündigung einer Aktienemission?', 'Why does the share price typically fall when an equity issue is announced?'), options: [{ text: L('Die Emission signalisiert, dass das Management die Aktie für überbewertet hält', 'The issue signals that management thinks the stock is overvalued'), ok: true }, { text: L('Mehr Aktien teilen sich denselben Gewinn – der Gewinn pro Aktie wird verwässert', 'More shares share the same profit – earnings per share are diluted'), ok: false }, { text: L('Die Emissionskosten der Banken werden sofort vom Firmenwert abgezogen', 'The banks’ issuance fees are deducted from firm value immediately'), ok: false }] },
      { id: 'k7c4', after: 'k7s4', q: L('Pecking Order: In welcher Reihenfolge finanzieren sich Firmen?', 'Pecking order: in which order do firms finance themselves?'), options: [{ text: L('Interne Mittel → Schulden → Wandelanleihen → Eigenkapital', 'Internal funds → debt → convertibles → equity'), ok: true }, { text: L('Interne Mittel → Eigenkapital → Wandelanleihen → Schulden', 'Internal funds → equity → convertibles → debt'), ok: false }, { text: L('Schulden → interne Mittel → Wandelanleihen → Eigenkapital', 'Debt → internal funds → convertibles → equity'), ok: false }, { text: L('Interne Mittel → Wandelanleihen → Schulden → Eigenkapital', 'Internal funds → convertibles → debt → equity'), ok: false }] },
      { id: 'k7c5', after: 'k7s5', q: L('Der CEO besitzt 2 % der Aktien und kauft einen Firmenjet für 50 Mio. Wie viel davon trägt er wirtschaftlich selbst? (Mio.)', 'The CEO owns 2% of the shares and buys a company jet for 50m. How much of it does he bear economically? (m)'), a: 1, explain: '$0.02 \\times 50 = 1$' },
      { id: 'k7c6', after: 'k7s6', q: L('Was ist das Asset-Substitution-Problem?', 'What is the asset substitution problem?'), options: [{ text: L('Aktionäre verschuldeter Firmen ziehen riskante Projekte vor – den Downside tragen teils die Gläubiger', 'Shareholders of levered firms prefer risky projects – creditors bear part of the downside'), ok: true }, { text: L('Aktionäre verschuldeter Firmen lehnen positive NPV-Projekte ab, weil der Gewinn an die Gläubiger geht', 'Shareholders of levered firms reject positive-NPV projects because the gain goes to creditors'), ok: false }, { text: L('Manager ersetzen riskante Aktiva durch sichere, um ihren eigenen Job zu schützen', 'Managers swap risky assets for safe ones to protect their own jobs'), ok: false }] },
      { id: 'k7c7', after: 'k7s7', q: L('Welche Firmen halten laut Nyborg & Wang (2021) mehr Cash (bei gleicher Grösse)?', 'According to Nyborg & Wang (2021), which firms hold more cash (controlling for size)?'), options: [{ text: L('Firmen mit liquideren Aktien – Rückkaufmotiv', 'Firms with more liquid stock – repurchase motive'), ok: true }, { text: L('Firmen mit illiquideren Aktien – Vorsichtsmotiv', 'Firms with less liquid stock – precautionary motive'), ok: false }, { text: L('Firmen mit tieferem Market-to-Book – Agency-Motiv', 'Firms with lower market-to-book – agency motive'), ok: false }] },
    ],

    scenes: [
      {
        id: 'k7s1', title: L('Woher kommt das Geld?', 'Where does the money come from?'), kind: 'story', minutes: 8,
        blurb: L('Interne vs. externe Finanzierung, Grenzen der Trade-off-Theorie', 'Internal vs. external financing, limits of the trade-off theory'),
        steps: [
          { t: 'narr', text: L('Ein Jahr nach der Krise. Haju wächst wieder, und Dieter hat 14 neue Projektideen. Er braucht Geld.', 'One year after the crisis. Haju is growing again, and Dieter has 14 new project ideas. He needs money.') },
          { t: 'say', who: 'dieter', text: L('Einfach: Wir berechnen mit der Trade-off-Theorie die optimale Verschuldung und finanzieren entsprechend. Habe ich in Kapitel 6 gelernt!', 'Easy: we compute the optimal leverage with the trade-off theory and finance accordingly. I learned that in chapter 6!') },
          {
            t: 'concept', title: L('Zwei Fakten, die die Trade-off-Theorie nicht erklärt', 'Two facts the trade-off theory does not explain'), slide: L('H4 · Folien 3–4', 'H4 · slides 3–4'),
            body: L('**1. Profitabilität und Leverage:** Innerhalb von Branchen haben profitablere Firmen **weniger** Schulden. Nach Trade-off müssten sie mehr haben (mehr Gewinn zum Abschirmen, weniger Konkursrisiko).\n**2. Deleveraging:** Ankündigungen von Schuldenabbau werden meist mit **fallenden** Kursen quittiert.\n\nAusserdem finanzieren US-Firmen den Grossteil ihrer Investitionen **intern** (einbehaltene Gewinne, ca. 80–100 % der Investitionen 1946–2015). Netto-Aktienemissionen sind nahe null oder negativ (Rückkäufe).', '**1. Profitability and leverage:** within industries, more profitable firms have **less** debt. Under trade-off they should have more (more profit to shield, less bankruptcy risk).\n**2. Deleveraging:** announcements of debt reductions are usually met with **falling** prices.\n\nMoreover, US firms finance most of their investment **internally** (retained earnings, about 80–100% of investment 1946–2015). Net stock issues are near zero or negative (buybacks).'),
          },
          {
            t: 'choice', q: L('Was ist die naheliegende Frage nach diesen Fakten?', 'What is the obvious question after these facts?'),
            options: [
              { text: L('Warum ist externe Finanzierung – vor allem Eigenkapital – offenbar teuer?', 'Why is external financing – especially equity – apparently so costly?'), ok: true },
              { text: L('Warum halten Firmen trotz Steuervorteil so wenig Schulden?', 'Why do firms hold so little debt despite the tax advantage?'), ok: false, fb: L('Eine gute Frage – aber nicht die, die diese Fakten aufwerfen. Hier geht es darum, dass Firmen kaum Aktien ausgeben und der Kurs bei Emissionen fällt.', 'A good question – but not the one these facts raise. Here the point is that firms rarely issue shares and the price falls on issues.') },
              { text: L('Warum schütten Firmen ihre Gewinne nicht vollständig aus?', "Why don't firms pay out all of their profits?"), ok: false, fb: L('Die Fakten handeln von **Finanzierung**: Firmen finanzieren sich vor allem intern, Aktienemissionen sind selten und werden vom Markt bestraft.', 'The facts are about **financing**: firms finance mainly internally, and equity issues are rare and punished by the market.') },
            ],
            explain: L('Genau darum geht es in diesem Kapitel: **Informationsasymmetrie** (Lemons-Problem) und **Agency-Kosten**.', 'That is exactly what this chapter is about: **information asymmetry** (lemons problem) and **agency costs**.'),
          },
          { t: 'say', who: 'modi', text: L('Wir haben angenommen, dass alle alles wissen und Manager brav den Aktionärswert maximieren. Zeit, diese Annahmen fallen zu lassen.', 'We assumed that everyone knows everything and managers dutifully maximise shareholder value. Time to drop those assumptions.') },
          { t: 'effect', text: L('Neues Kapitel, neue Annahmen.', 'New chapter, new assumptions.'), effect: { xp: 5 } },
        ],
      },

      {
        id: 'k7s2', title: L('Der Gebrauchtwagenmarkt', 'The used-car market'), kind: 'story', minutes: 10,
        blurb: L('Lemons-Problem und Verwässerung', 'Lemons problem and dilution'),
        params: (R) => ({ hi: R.pick([10, 12]), mid: R.pick([8]), lo: R.pick([5, 6]) }),
        steps: [
          { t: 'say', who: 'lio', text: (p) => L(`{name}! Ich will mein erstes Auto kaufen. Es gibt drei Sorten: top (Wert ${p.hi}k), okay (${p.mid}k) und Schrott (${p.lo}k) – je gleich viele. Aber ich erkenne den Unterschied nicht, und die Verkäufer sagen alle «top».`, `{name}! I want to buy my first car. There are three kinds: great (worth ${p.hi}k), okay (${p.mid}k) and junk (${p.lo}k) – equally many of each. But I can’t tell them apart, and all sellers say "great".`) },
          {
            t: 'concept', title: L('Das Lemons-Problem', 'The lemons problem'), slide: L('H4 · Folie 5', 'H4 · slide 5'), unlock: 'lemons',
            body: L('Verkäufer wissen mehr über die Qualität als Käufer und können sie nicht glaubwürdig kommunizieren. Also wird jede Qualität zum **gleichen Preis** gehandelt. Das klingt nach einem Problem für Käufer – ist aber vor allem ein Problem für Verkäufer **guter** Ware.', 'Sellers know more about quality than buyers and cannot credibly communicate it. So every grade trades at the **same price**. That sounds like a problem for buyers – but it is mainly a problem for sellers of **good** products.'),
          },
          {
            t: 'num', q: L('Lio bietet den Durchschnittswert aller drei Sorten. Welcher Preis ist das? (in k)', 'Lio offers the average value of all three kinds. What price is that? (in k)'),
            a: (p) => (p.hi + p.mid + p.lo) / 3, xp: 6, explain: (p) => `$(${p.hi} + ${p.mid} + ${p.lo})/3 = ${G.n((p.hi + p.mid + p.lo) / 3)}$`,
          },
          {
            t: 'choice', q: L('Wer verkauft zu diesem Preis **nicht** mehr?', 'Who **no longer** sells at this price?'),
            options: [
              { text: L('Die Besitzer der Top-Autos', 'The owners of the great cars'), ok: true },
              { text: L('Die Besitzer der Schrottautos', 'The owners of the junk cars'), ok: false, fb: L('Die freuen sich – sie bekommen mehr, als ihr Auto wert ist.', 'They are delighted – they get more than their car is worth.') },
            ],
          },
          {
            t: 'num', q: L('Lio weiss das. Welchen Preis bietet er jetzt (Durchschnitt der verbleibenden Sorten)? (in k)', 'Lio knows this. What price does he offer now (average of the remaining kinds)? (in k)'),
            a: (p) => (p.mid + p.lo) / 2, xp: 6,
            explain: (p) => L(`$(${p.mid} + ${p.lo})/2 = ${G.n((p.mid + p.lo) / 2)}$ – jetzt steigen auch die «okay»-Verkäufer aus. Übrig bleibt nur Schrott zu ${p.lo}k. Der Markt für gute Autos bricht zusammen.`, `$(${p.mid} + ${p.lo})/2 = ${G.n((p.mid + p.lo) / 2)}$ – now the "okay" sellers drop out too. Only junk remains at ${p.lo}k. The market for good cars collapses.`),
          },
          {
            t: 'concept', title: L('Verwässerung und Kosten externen Eigenkapitals', 'Dilution and the cost of external equity'), slide: L('H4 · Folie 6', 'H4 · slide 6'), unlock: 'dilution',
            body: L('Bei einer Aktienemission ist die **Verwässerung** der Anteil, den die neuen Aktionäre bekommen. In perfekten Märkten ist sie fair: Die neuen Aktien sind genau so viel wert, wie investiert wird.', 'In an equity issue, **dilution** is the fraction the new shareholders get. In perfect markets it is fair: the new shares are worth exactly what is invested.'),
            tex: '\\lambda = \\frac{\\text{new shares}}{\\text{new} + \\text{old shares}}, \\qquad \\lambda \\big[V_{old\\,assets} + I + NPV\\big] = I \\;\\Rightarrow\\; \\lambda_{fair} = \\frac{I}{E}',
            after: L('Verlangen die neuen Aktionäre mehr als $\\lambda_{fair}$, ist externes Eigenkapital **teuer**. Dann ist es wertvoll, Projekte intern finanzieren zu können.', 'If new shareholders demand more than $\\lambda_{fair}$, external equity is **costly**. Then it is valuable to be able to finance projects internally.'),
          },
          { t: 'say', who: 'lio', text: L('Okay, ich kaufe kein Auto. Aber was hat das mit Haju zu tun?', 'Okay, I won’t buy a car. But what does this have to do with Haju?') },
          { t: 'say', who: 'miller', text: L('Ersetze «Auto» durch «Aktie». Die Manager wissen, ob ihre Firma ein Peach oder ein Lemon ist. Die Investoren nicht.', 'Replace "car" with "share". Managers know whether their firm is a peach or a lemon. Investors don’t.') },
          { t: 'effect', text: L('Lemons-Problem verstanden.', 'Lemons problem understood.'), effect: { xp: 5 } },
        ],
      },

      {
        id: 'k7s3', title: L('Peach oder Lemon?', 'Peach or lemon?'), kind: 'story', minutes: 15,
        blurb: L('Myers-Majluf: Emission mit asymmetrischer Information', 'Myers-Majluf: issuing under asymmetric information'),
        steps: [
          { t: 'narr', text: L('Dr. Bilanz legt eine Tabelle auf den Tisch. Nur das Management weiss, in welchem Zustand Haju wirklich ist.', 'Dr. Bilanz puts a table on the desk. Only management knows which state Haju is really in.') },
          {
            t: 'concept', title: L('Das Setup', 'The setup'), slide: L('H4 · Folie 7', 'H4 · slide 7'),
            body: L('Zwei gleich wahrscheinliche Zustände (je 50 %):\n• **Peach** (gut): bestehende Aktiven 150, neues Projekt NPV 20\n• **Lemon** (schlecht): bestehende Aktiven 50, neues Projekt NPV 10\n\nDas Projekt kostet 100 und muss mit **neuen Aktien** finanziert werden. Das Management kennt den Zustand, die Investoren nicht. Ziel des Managements: den **wahren Wert der alten Aktien** maximieren.', 'Two equally likely states (50% each):\n• **Peach** (good): assets in place 150, new project NPV 20\n• **Lemon** (bad): assets in place 50, new project NPV 10\n\nThe project costs 100 and must be financed with **new shares**. Management knows the state, investors do not. Management’s goal: maximise the **true value of the old shares**.'),
          },
          {
            t: 'table', xp: 20, slide: 'H4 · F.8',
            q: L('**Benchmark ohne Informationsasymmetrie:** Investoren kennen den Zustand. Fülle die Werte nach der fairen Emission von 100 aus (Verwässerung in %).', '**Benchmark without asymmetric information:** investors know the state. Fill in the values after a fair issue of 100 (dilution in %).'),
            cols: ['', 'Peach', 'Lemon'],
            rows: [
              { label: L('Alte Aktien', 'Old shares'), cells: [{ a: 170 }, { a: 60 }] },
              { label: L('Neue Aktien', 'New shares'), cells: [100, 100] },
              { label: L('Firma', 'Firm'), cells: [{ a: 270 }, { a: 160 }] },
              { label: L('Verwässerung (%)', 'Dilution (%)'), cells: [{ a: (100 / 270) * 100 }, { a: 62.5 }] },
            ],
            hints: [L('Firma = Aktiven + Investition + NPV. Alte Aktien = Firma − neue Aktien (= Aktiven + NPV).', 'Firm = assets + investment + NPV. Old shares = firm − new shares (= assets + NPV).')],
          },
          {
            t: 'num', q: L('Welche **maximale** Verwässerung würde der Peach noch akzeptieren? (Alte Aktien dürfen nicht weniger wert sein als ohne Projekt, also 150.) (in %)', 'What is the **maximum** dilution the peach would accept? (Old shares must not be worth less than without the project, i.e. 150.) (in %)'), unit: '%',
            a: (1 - 150 / 270) * 100, xp: 10, explain: '$1 - 150/270 = 44.44\\%$',
          },
          {
            t: 'concept', title: L('Mit asymmetrischer Information', 'With asymmetric information'), slide: L('H4 · Folien 9–10', 'H4 · slides 9–10'), unlock: 'myers',
            body: L('Versuchslösung: Beide Typen nehmen das Projekt. Investoren können sie nicht unterscheiden und bewerten die Firma mit dem **Durchschnitt**: $0.5 \\times 270 + 0.5 \\times 160 = 215$. Für 100 verlangen sie also $100/215 = 46.51\\%$.\n• **Lemon:** Verwässerung unter fair → altes Eigenkapital gewinnt (85.58 statt 60). Externes Eigenkapital ist **billig**.\n• **Peach:** 46.51 % > 44.44 % → alte Aktien nur noch 144.42 < 150. Externes Eigenkapital ist **teuer**.', 'Trial solution: both types take the project. Investors cannot tell them apart and value the firm at the **average**: $0.5 \\times 270 + 0.5 \\times 160 = 215$. So for 100 they demand $100/215 = 46.51\\%$.\n• **Lemon:** dilution below fair → old equity gains (85.58 instead of 60). External equity is **cheap**.\n• **Peach:** 46.51% > 44.44% → old shares only worth 144.42 < 150. External equity is **expensive**.'),
          },
          {
            t: 'num', q: L('Wie viel sind die alten Aktien des **Peach** wert, wenn er zu 46.51 % Verwässerung emittiert?', 'What are the **peach’s** old shares worth if it issues at 46.51% dilution?'),
            a: (1 - 100 / 215) * 270, xp: 8, explain: '$(1 - 0.4651) \\times 270 = 144.42 < 150$',
          },
          {
            t: 'choice', q: L('Was tut der Peach also?', 'So what does the peach do?'), slide: 'H4 · F.11',
            options: [
              { text: L('Er verzichtet – die Verwässerung kostet die Altaktionäre mehr als der NPV.', 'It passes – dilution costs the old shareholders more than the NPV.'), ok: true },
              { text: L('Er emittiert trotzdem – bei NPV 20 profitieren am Ende alle.', 'It issues anyway – with an NPV of 20 everyone benefits in the end.'), ok: false, who: 'modi', fb: L('Für die **Altaktionäre** zählt nicht der NPV, sondern was nach der Verwässerung übrig bleibt: 144.42 < 150.', 'For the **old shareholders** it is not the NPV that counts but what is left after dilution: 144.42 < 150.') },
            ],
            explain: L('Ergebnis: Nur der Lemon emittiert und investiert (alte Aktien 60, neue 100). Der Peach bleibt bei 150. Das Lemons-Problem ist hier so stark, dass die unterbewertete Firma ein positives NPV-Projekt verpasst.', 'Outcome: only the lemon issues and invests (old shares 60, new 100). The peach stays at 150. The lemons problem is so severe here that the undervalued firm misses a positive-NPV project.'),
          },
          {
            t: 'num', q: L('Ankündigungseffekt: Wert der alten Aktien **vor** der Ankündigung (Markt weiss: Peach 150, Lemon 60, je 50 %)?', 'Announcement effect: value of the old shares **before** the announcement (market knows: peach 150, lemon 60, 50% each)?'),
            a: 105, xp: 6, explain: L('$0.5 \\times 150 + 0.5 \\times 60 = 105$. Nach der Ankündigung weiss der Markt: nur Lemons emittieren → **60**. Kursrückgang!', '$0.5 \\times 150 + 0.5 \\times 60 = 105$. After the announcement the market knows: only lemons issue → **60**. Price drop!'),
          },
          { t: 'say', who: 'dieter', text: L('Moment – wenn wir eine Kapitalerhöhung ankündigen, denkt der Markt also, wir seien ein Lemon?!', 'Wait – so if we announce an equity issue, the market thinks we’re a lemon?!') },
          { t: 'say', who: 'miller', text: L('Genau. Darum fallen Kurse bei Emissionsankündigungen. Die Frage ist: Gibt es eine Finanzierung, bei der der Zustand keine Rolle spielt?', 'Exactly. That is why prices fall on issue announcements. The question is: is there a form of financing where the state doesn’t matter?') },
          { t: 'effect', text: L('Myers-Majluf verstanden.', 'Myers-Majluf understood.'), effect: { trust: 3, xp: 8 } },
        ],
      },

      {
        id: 'k7s4', title: L('Die Hackordnung', 'The pecking order'), kind: 'story', minutes: 12,
        blurb: L('Schulden lösen das Lemons-Problem, Pecking Order, Ankündigungseffekte', 'Debt solves the lemons problem, pecking order, announcement effects'),
        steps: [
          {
            t: 'concept', title: L('Schulden verringern das Lemons-Problem', 'Debt reduces the lemons problem'), slide: L('H4 · Folie 13', 'H4 · slide 13'),
            body: L('Vereinfachung: sichere Cash Flows, $r = 0$. Peach: −100 heute, 270 morgen. Lemon: −100 heute, 160 morgen.\n\nIn **beiden** Zuständen kann die Firma 100 **risikolos** zurückzahlen. Der Wert der Schulden hängt also nicht vom Zustand ab – es gibt nichts falsch zu bewerten. Allgemein: Riskante Schulden sind weniger informationssensitiv als Eigenkapital → kleineres Lemons-Problem.', 'Simplification: certain cash flows, $r = 0$. Peach: −100 today, 270 tomorrow. Lemon: −100 today, 160 tomorrow.\n\nIn **both** states the firm can repay 100 **risk-free**. So the value of the debt does not depend on the state – there is nothing to misprice. In general: risky debt is less information-sensitive than equity → smaller lemons problem.'),
          },
          {
            t: 'num', q: L('Der Peach finanziert das Projekt mit 100 risikolosen Schulden. Was ist das Eigenkapital der Altaktionäre wert?', 'The peach finances the project with 100 of risk-free debt. What is the old shareholders’ equity worth?'),
            a: 170, xp: 8, explain: L('$270 - 100 = 170 > 150$ – der Peach investiert und behält den ganzen NPV.', '$270 - 100 = 170 > 150$ – the peach invests and keeps the full NPV.'),
          },
          {
            t: 'table', xp: 16, slide: 'H4 · F.14',
            q: L('Abnormale Renditen bei Ankündigung (Smith 1986, 2-Tage, in %). Ordne zu – je riskanter das Wertpapier, desto negativer.', 'Abnormal returns on announcement (Smith 1986, two-day, in %). Fill in – the riskier the security, the more negative.'),
            cols: [L('Wertpapier', 'Security'), L('Rendite (%)', 'Return (%)')],
            rows: [
              { label: L('Gewöhnliche Anleihen', 'Straight bonds'), cells: [{ a: -0.26, tol: { abs: 0.011 } }] },
              { label: L('Wandelanleihen', 'Convertible bonds'), cells: [{ a: -2.07, tol: { abs: 0.011 } }] },
              { label: L('Aktien', 'Common stock'), cells: [{ a: -3.14, tol: { abs: 0.011 } }] },
            ],
            hints: [L('Die Werte sind −3.14, −2.07 und −0.26.', 'The values are −3.14, −2.07 and −0.26.')],
            explain: L('Neuere Daten (2010–2020): Anleihen −0.09 %, Wandelanleihen −3.84 %, Aktien −5.16 %. Das Muster bleibt.', 'More recent data (2010–2020): bonds −0.09%, convertibles −3.84%, stocks −5.16%. The pattern persists.'),
          },
          {
            t: 'choice', q: L('Exchange Offers (Smith 1986): Welche Transaktion hatte die **positivste** Ankündigungsrendite?', 'Exchange offers (Smith 1986): which transaction had the **most positive** announcement return?'), slide: 'H4 · F.15',
            options: [
              { text: L('Schulden gegen Aktien tauschen (Leverage ↑)', 'Debt for common stock (leverage ↑)'), ok: true, fb: L('+14.0 % – mehr Leverage signalisiert Zuversicht des Managements.', '+14.0% – more leverage signals management’s confidence.') },
              { text: L('Aktien gegen Schulden tauschen (Leverage ↓)', 'Common stock for debt (leverage ↓)'), ok: false, fb: L('−9.9 %: Das ist die **negativste** – Deleveraging ist schlechte Nachricht.', '−9.9%: that is the **most negative** – deleveraging is bad news.') },
              { text: L('Anleihen gegen Anleihen (Leverage unverändert)', 'Debt for debt (no change in leverage)'), ok: false, fb: L('+0.6 % – ohne Leverage-Änderung kaum Information.', '+0.6% – without a change in leverage there is hardly any information.') },
              { text: L('Vorzugsaktien gegen Aktien (Leverage ↑)', 'Preferred for common stock (leverage ↑)'), ok: false, fb: L('Positiv (+8.3 %), aber schwächer als Schulden gegen Aktien (+14.0 %).', 'Positive (+8.3%), but weaker than debt for common stock (+14.0%).') },
            ],
          },
          {
            t: 'concept', title: 'Pecking Order', slide: L('H4 · Folien 16–17', 'H4 · slides 16–17'), unlock: 'pecking',
            body: L('Schlussfolgerungen aus dem Lemons-Problem:\n• Externe Finanzierung hat Informationskosten – interne nicht.\n• Je riskanter das Wertpapier, desto grösser das Problem.\n• **Pecking Order:** interne Mittel → Schulden → Wandelanleihen → Eigenkapital. Es gibt keine optimale Kapitalstruktur an sich.\n• **Signale:** Schulden signalisieren bessere Nachrichten als Eigenkapital. Leverage erhöhen = gut, senken = schlecht.\n• **Financial Slack** (liquide Mittel) ist wertvoll.\n• Dividenden verringern den Slack – Firmen ohne gute Gewinnaussichten erhöhen sie ungern. Das erklärt, warum Dividenden Signale sind.', 'Conclusions from the lemons problem:\n• External financing has information costs – internal financing doesn’t.\n• The riskier the security, the bigger the problem.\n• **Pecking order:** internal funds → debt → convertibles → equity. There is no optimal capital structure as such.\n• **Signals:** debt signals better news than equity. Levering up = good, levering down = bad.\n• **Financial slack** (liquid assets) is valuable.\n• Dividends reduce slack – firms without good earnings prospects are reluctant to raise them. This explains why dividends are signals.'),
          },
          {
            t: 'choice', q: L('Wie erklärt die Pecking Order, dass profitable Firmen wenig Schulden haben?', 'How does the pecking order explain why profitable firms have little debt?'),
            options: [
              { text: L('Sie finanzieren sich aus internen Mitteln und brauchen keine Schulden.', 'They finance themselves internally and need no debt.'), ok: true },
              { text: L('Sie haben tiefe Konkurskosten und wählen deshalb wenig Leverage.', 'They have low bankruptcy costs and therefore choose little leverage.'), ok: false, fb: L('Das wäre Trade-off-Logik – und sie sagt das Gegenteil: Profitable Firmen mit tiefen Distress-Kosten sollten **mehr** Schulden haben, um den Steuerschild zu nutzen.', 'That is trade-off logic – and it predicts the opposite: profitable firms with low distress costs should have **more** debt to use the tax shield.') },
              { text: L('Ihre Aktien sind meist unterbewertet, also emittieren sie Eigenkapital.', 'Their shares are usually undervalued, so they issue equity.'), ok: false, fb: L('Unterbewertete Firmen emittieren gerade **keine** Aktien – das wäre ein Geschenk an neue Aktionäre.', 'Undervalued firms precisely do **not** issue shares – that would be a gift to new shareholders.') },
            ],
            explain: L('Leverage ist in der Pecking Order ein **Ergebnis** der kumulierten Finanzierungsbedürfnisse, kein Ziel.', 'In the pecking order, leverage is an **outcome** of cumulative financing needs, not a target.'),
          },
          { t: 'say', who: 'dieter', text: L('«Bottom of the pecking order, eh?» – das sagt das Huhn im Far-Side-Comic. Ich verstehe es endlich!', '"Bottom of the pecking order, eh?" – says the chicken in the Far Side cartoon. I finally get it!') },
          { t: 'effect', text: L('Haju finanziert die nächsten Projekte aus dem Cash Flow – und nimmt danach Schulden auf.', 'Haju finances the next projects from cash flow – and borrows after that.'), effect: { trust: 3, xp: 6 } },
        ],
      },

      {
        id: 'k7s5', title: L('Der Privatjet', 'The private jet'), kind: 'story', minutes: 12,
        blurb: L('Agency-Kosten, Kontrollmechanismen, Disziplin durch Schulden', 'Agency costs, control mechanisms, discipline of debt'),
        params: (R) => ({ a: R.pick([0.02, 0.05, 0.1]), X: R.pick([20, 40, 60]) }),
        steps: [
          { t: 'narr', text: L('Montagmorgen. Auf dem Parkplatz steht ein Prospekt für einen Gulfstream G650. Daneben ein Architekturmodell: «Haju Tower, 48 Stockwerke».', 'Monday morning. On the parking lot lies a brochure for a Gulfstream G650. Next to it, an architectural model: "Haju Tower, 48 floors".') },
          { t: 'say', who: 'dieter', text: (p) => L(`Wir haben so viel Cash! Ein Firmenjet für ${p.X} Mio. ist doch eine Investition in meine Produktivität. Und ich besitze ja selbst ${G.f(p.a * 100, 0)} % der Aktien – ich zahle also mit!`, `We have so much cash! A company jet for ${p.X}m is an investment in my productivity. And I own ${G.f(p.a * 100, 0)}% of the shares myself – so I pay for it too!`) },
          {
            t: 'concept', title: L('Agency-Kosten (Moral Hazard)', 'Agency costs (moral hazard)'), slide: L('H4 · Folien 18–20', 'H4 · slides 18–20'), unlock: 'agency',
            body: L('Schon Adam Smith (1776): Direktoren von Aktiengesellschaften verwalten «anderer Leute Geld» und passen nicht so gut darauf auf wie auf ihr eigenes. Berle & Means (1932): Trennung von Eigentum und Kontrolle. Jensen & Meckling (1976): Die Beteiligung der Insider beeinflusst ihre Anreize.\n\nManager maximieren ihren eigenen Nutzen:\n• **Konsum am Arbeitsplatz:** Jets, Clubmitgliedschaften – sie geniessen den vollen Nutzen, tragen aber nur einen Bruchteil der Kosten.\n• **Empire Building:** Grössere Firma = mehr Prestige, Macht, Lohn.\n• **Entrenchment:** sich unersetzlich machen durch Investitionen, die nur sie managen können.', 'Adam Smith (1776) already: directors of joint-stock companies manage "other people’s money" and don’t watch over it as carefully as their own. Berle & Means (1932): separation of ownership and control. Jensen & Meckling (1976): insiders’ equity stakes affect their incentives.\n\nManagers maximise their own utility:\n• **On-the-job consumption:** jets, club memberships – they enjoy the full benefit but bear only a fraction of the cost.\n• **Empire building:** larger firm = more prestige, power, pay.\n• **Entrenchment:** making themselves indispensable through investments only they can manage.'),
          },
          {
            t: 'num', q: L('Wie viel des Jets bezahlt Dieter wirtschaftlich selbst (über seinen Aktienanteil)? (Mio.)', 'How much of the jet does Dieter pay for economically (through his stake)? (m)'),
            a: (p) => p.a * p.X, xp: 8,
            explain: (p) => L(`$${G.n(p.a, 2)} \\times ${p.X} = ${G.n(p.a * p.X)}$ Mio. Den Rest – ${G.n((1 - p.a) * p.X)} Mio. – tragen die anderen Aktionäre. Dieter geniesst aber 100 % des Jets.`, `$${G.n(p.a, 2)} \\times ${p.X} = ${G.n(p.a * p.X)}$m. The rest – ${G.n((1 - p.a) * p.X)}m – is borne by the other shareholders. But Dieter enjoys 100% of the jet.`),
          },
          {
            t: 'choice', q: L('Was kann Manager dazu bringen, im Interesse der Aktionäre zu handeln? (Welche Aussage stimmt **nicht**?)', 'What can make managers act in shareholders’ interests? (Which statement is **not** correct?)'), slide: 'H4 · F.23',
            options: [
              { text: L('Kleinaktionäre, die das Management besonders genau überwachen', 'Small shareholders who monitor management particularly closely'), ok: true, fb: L('Richtig erkannt: Das stimmt **nicht**. Überwachung ist ein öffentliches Gut – Kleinaktionäre haben kaum Anreiz dazu. Es wird zu wenig überwacht.', 'Correctly spotted: this is **not** true. Monitoring is a public good – small shareholders have little incentive. There is too little monitoring.') },
              { text: L('Eigene Aktien und Optionen, leistungsabhängige Vergütung', 'Own shares and options, performance-based pay'), ok: false, fb: L('Das stimmt – also nicht die gesuchte Antwort.', 'That is correct – so not the answer we are looking for.') },
              { text: L('Drohung der Entlassung durch den VR oder einer Übernahme', 'Threat of dismissal by the board or of a takeover'), ok: false, fb: L('Das stimmt (auch wenn die Frage bleibt: Wer wählt den VR?).', 'That is correct (though the question remains: who chooses the board?).') },
              { text: L('Grossaktionäre, Reputation, Bedarf an externer Finanzierung', 'Large shareholders, reputation, the need for external financing'), ok: false, fb: L('Das stimmt ebenfalls.', 'That is correct too.') },
            ],
          },
          {
            t: 'choice', q: L('Welche Firmen haben das **grösste** Agency-Problem?', 'Which firms face the **largest** agency problem?'), slide: 'H4 · F.24',
            options: [
              { text: L('Reife «Cash Cows» mit wenig Wachstum und diffusem Aktionariat', 'Mature "cash cows" with little growth and diffuse ownership'), ok: true },
              { text: L('Junge Wachstumsfirmen mit hohem Investitionsbedarf und viel Fremdkapital', 'Young growth firms with large investment needs and lots of debt'), ok: false, fb: L('Die haben kaum freien Cash Flow – und Investoren schauen genau hin.', 'They have little free cash flow – and investors scrutinise them closely.') },
            ],
          },
          {
            t: 'concept', title: L('Die disziplinierende Rolle von Schulden', 'The disciplinary role of debt'), slide: L('H4 · Folie 25', 'H4 · slide 25'), unlock: 'discipline',
            body: L('Bei Eigenkapital haben Manager viel Spielraum: Niemand zwingt sie, Dividenden zu zahlen. Bei Schulden schon: Werden sie nicht bedient, übernehmen die Gläubiger die Kontrolle.\n\n«Equity is soft, debt hard. Equity is forgiving, debt insistent. Equity is a pillow, debt a sword.» (Stewart & Glassman 1988)\n\nMehr Schulden erlauben ausserdem eine **höhere Managerbeteiligung** bei gleichem Investitionsvolumen.', 'With equity, managers have a lot of discretion: no one forces them to pay dividends. With debt they do: if it isn’t serviced, creditors take control.\n\n"Equity is soft, debt hard. Equity is forgiving, debt insistent. Equity is a pillow, debt a sword." (Stewart & Glassman 1988)\n\nMore debt also allows a **higher managerial equity stake** for the same investment.'),
          },
          { t: 'say', who: 'hedgy', text: L('Ich habe von dem Jet gehört. Entweder Haju nimmt Schulden auf und zahlt den freien Cash Flow aus – oder ich beantrage an der nächsten GV einen neuen CEO.', 'I heard about the jet. Either Haju takes on debt and pays out the free cash flow – or I propose a new CEO at the next AGM.') },
          { t: 'say', who: 'dieter', text: L('… Der Jet war nur ein Gedankenexperiment.', '… The jet was just a thought experiment.') },
          { t: 'effect', text: L('Jet abbestellt. Der freie Cash Flow geht an die Aktionäre.', 'Jet cancelled. The free cash flow goes to shareholders.'), effect: { value: 20, trust: 4, xp: 6 } },
        ],
      },

      {
        id: 'k7s6', title: L('Hedgys riskante Wette', "Hedgy's risky bet"), kind: 'story', minutes: 12,
        blurb: L('Asset Substitution, Vor- und Nachteile von Schulden', 'Asset substitution, pros and cons of debt'),
        params: (R) => ({ F: 100, S: R.pick([105, 110]), H: R.pick([160, 170]), Lo: R.pick([20, 30]) }),
        steps: [
          { t: 'narr', text: (p) => L(`Die Tochter «Widget Labs» hat Schulden mit Nennwert ${p.F}, fällig in einem Jahr. Sie muss zwischen zwei Projekten wählen (gleiche Investition, $r = 0$, je 50 %):\n• **Sicher:** ${p.S} mit Sicherheit\n• **Riskant:** ${p.H} oder ${p.Lo}`, `Subsidiary "Widget Labs" has debt with face value ${p.F}, due in one year. It must choose between two projects (same investment, $r = 0$, 50% each):\n• **Safe:** ${p.S} for sure\n• **Risky:** ${p.H} or ${p.Lo}`) },
          { t: 'say', who: 'hedgy', text: L('Ich halte die Aktien von Widget Labs. Nehmen wir das riskante Projekt! Hohes Risiko, hohe Rendite!', 'I hold Widget Labs’ shares. Let’s take the risky project! High risk, high return!') },
          {
            t: 'table', xp: 22,
            q: L('Fülle die Werte heute aus (Erwartungswerte, $r = 0$).', 'Fill in the values today (expected values, $r = 0$).'),
            cols: ['', L('Sicher', 'Safe'), L('Riskant', 'Risky')],
            rows: (p) => [
              { label: L('Firma', 'Firm'), cells: [p.S, { a: as(p).vRisky }] },
              { label: L('Eigenkapital', 'Equity'), cells: [{ a: as(p).eqSafe }, { a: as(p).eqRisky }] },
              { label: L('Schulden', 'Debt'), cells: [{ a: as(p).dSafe }, { a: as(p).dRisky }] },
            ],
            hints: [L('Eigenkapital = max(Wert − Nennwert, 0) im jeweiligen Zustand; Schulden = min(Wert, Nennwert).', 'Equity = max(value − face value, 0) in each state; debt = min(value, face value).')],
            explain: (p) => L(`Das riskante Projekt ist **weniger** wert (${G.n(as(p).vRisky)} < ${p.S}), aber das Eigenkapital steigt von ${G.n(as(p).eqSafe)} auf ${G.n(as(p).eqRisky)}. Die Gläubiger verlieren ${G.n(as(p).dSafe - as(p).dRisky)}.`, `The risky project is worth **less** (${G.n(as(p).vRisky)} < ${p.S}), but equity rises from ${G.n(as(p).eqSafe)} to ${G.n(as(p).eqRisky)}. Creditors lose ${G.n(as(p).dSafe - as(p).dRisky)}.`),
          },
          {
            t: 'concept', title: L('Das Asset-Substitution-Problem', 'The asset substitution problem'), slide: L('H4 · Folie 26', 'H4 · slide 26'), unlock: 'assetsub',
            body: L('Das Eigenkapital einer verschuldeten Firma ist eine **Call-Option** auf die Aktiven: Die Aktionäre bekommen den Upside, den Downside tragen (über die beschränkte Haftung) die Gläubiger. Mehr Risiko kann den Wert des Eigenkapitals erhöhen – **auf Kosten der Gläubiger**, sogar bei negativem NPV.\n\nAber: Rationale Gläubiger sehen das voraus und verlangen bei der Kreditvergabe höhere Zinsen. **Ex ante zahlen die Aktionäre.** Sie wären besser dran, wenn sie sich glaubhaft verpflichten könnten, das Risiko nicht zu erhöhen (Covenants, Wandelanleihen).', 'The equity of a levered firm is a **call option** on the assets: shareholders get the upside, creditors bear the downside (through limited liability). More risk can raise equity value – **at the creditors’ expense**, even with negative NPV.\n\nBut: rational creditors anticipate this and demand higher rates when lending. **Ex ante the shareholders pay.** They would be better off if they could credibly commit not to increase risk (covenants, convertibles).'),
          },
          {
            t: 'concept', title: L('Vor- und Nachteile von Schulden – die Bilanz', 'Pros and cons of debt – the balance sheet'), slide: L('H4 · Folien 27–28', 'H4 · slides 27–28'), unlock: 'debtpc',
            body: L('**Vorteile:** Zinssteuerschild · kleineres Lemons-Problem · harte Auszahlungspflicht (weniger Agency-Kosten des freien Cash Flows) · Konkursangst lässt Manager härter arbeiten · grössere Managerbeteiligungen möglich.\n\n**Nachteile:** Konkurskosten · Asset Substitution · erschwertes Wachstum (Debt Overhang) · weniger Financial Slack (bei Cash Cows evtl. ein Vorteil).\n\n**Rajan & Zingales (1995), G7-Länder:** Leverage steigt mit **Tangibilität** und **Grösse**, sinkt mit **Market-to-Book** und **Profitabilität (ROA)**.', '**Pros:** interest tax shield · smaller lemons problem · hard claim (lower agency costs of free cash flow) · fear of bankruptcy makes managers work harder · larger managerial stakes possible.\n\n**Cons:** bankruptcy costs · asset substitution · harder to grow (debt overhang) · less financial slack (possibly an advantage for cash cows).\n\n**Rajan & Zingales (1995), G7 countries:** leverage rises with **tangibility** and **size**, falls with **market-to-book** and **profitability (ROA)**.'),
          },
          {
            t: 'choice', q: L('Welches Vorzeichen hat laut Rajan & Zingales der Zusammenhang zwischen **Market-to-Book** und Leverage – und warum passt das?', 'According to Rajan & Zingales, what is the sign of the relation between **market-to-book** and leverage – and why does it fit?'),
            options: [
              { text: L('Negativ – für Wachstumsfirmen wären Debt Overhang und Konkurskosten teuer.', 'Negative – for growth firms debt overhang and bankruptcy costs would be costly.'), ok: true },
              { text: L('Positiv – Wachstumsfirmen brauchen viel Kapital und leihen deshalb mehr.', 'Positive – growth firms need a lot of capital and therefore borrow more.'), ok: false, fb: L('Sie brauchen Kapital, ja – aber Fremdkapital ist für sie teuer: viele immaterielle Werte, Investitionsoptionen, Debt Overhang. Der Zusammenhang ist negativ.', 'They need capital, yes – but debt is expensive for them: many intangibles, investment options, debt overhang. The relation is negative.') },
              { text: L('Negativ – hohe Aktienkurse senken mechanisch den Buchwert der Schulden.', 'Negative – high share prices mechanically lower the book value of debt.'), ok: false, fb: L('Richtiges Vorzeichen, falscher Grund. Der Buchwert der Schulden hängt nicht am Aktienkurs. Es geht um Debt Overhang und Konkurskosten bei Wachstumsfirmen.', 'Right sign, wrong reason. The book value of debt does not depend on the share price. The point is debt overhang and bankruptcy costs for growth firms.') },
            ],
          },
          { t: 'effect', text: L('Widget Labs wählt das sichere Projekt. Die Bank senkt dafür den Zins.', 'Widget Labs chooses the safe project. In return the bank lowers the rate.'), effect: { trust: 3, xp: 6 } },
        ],
      },

      {
        id: 'k7s7', title: L('Cash-Berge und grüne Anleihen', 'Cash piles and green bonds'), kind: 'story', minutes: 12,
        blurb: L('Warum Firmen Cash halten, Green Bonds als Signal', 'Why firms hold cash, green bonds as a signal'),
        steps: [
          { t: 'say', who: 'dieter', text: L('Wir haben 25 % unserer Bilanz in Cash. Hedgy sagt, das sei Verschwendung. Ist es das?', 'We hold 25% of our balance sheet in cash. Hedgy says that’s a waste. Is it?') },
          {
            t: 'concept', title: L('Warum halten Firmen Cash?', 'Why do firms hold cash?'), slide: L('H4 · Folien 30–39', 'H4 · slides 30–39'), unlock: 'cash',
            body: L('US-Firmen halten im Schnitt rund **20 %** ihrer Aktiven als Cash – Tendenz seit 1980 stark steigend.\n\n**1. Vorsichtsmotiv** (Myers & Majluf 1984): Cash als Absicherung für Situationen mit guten Projekten, in denen externes Kapital wegen Informationsasymmetrie zu teuer ist. Mehr Cash bei Informationsasymmetrie, Wachstumschancen (MTB +, F&E +) und Cash-Flow-Volatilität; weniger bei grossen Firmen (Opler et al. 1999).\n**2. Agency:** Manager horten Cash, wenn sie können (einige Evidenz).\n**3. Rückkaufmotiv** (Nyborg & Wang 2021): Firmen mit **liquideren Aktien** halten mehr Cash – sie können unterbewertete Aktien zurückkaufen, ohne den Kurs stark zu bewegen. Bestätigt durch natürliche Experimente (Dezimalisierung 2001, Rule 10b-18 im Jahr 1982).', 'US firms hold around **20%** of their assets as cash on average – sharply rising since 1980.\n\n**1. Precautionary motive** (Myers & Majluf 1984): cash as a hedge for states with good projects in which external capital is too expensive because of information asymmetry. More cash with information asymmetry, growth opportunities (MTB +, R&D +) and cash-flow volatility; less in large firms (Opler et al. 1999).\n**2. Agency:** managers hoard cash when they can (some evidence).\n**3. Repurchase motive** (Nyborg & Wang 2021): firms with **more liquid stock** hold more cash – they can buy back undervalued shares without moving the price much. Confirmed by natural experiments (decimalisation 2001, Rule 10b-18 in 1982).'),
          },
          {
            t: 'choice', q: L('Opler et al. (1999): Welches Vorzeichen hat die **Firmengrösse** in der Erklärung der Cash-Bestände?', 'Opler et al. (1999): what is the sign of **firm size** in explaining cash holdings?'), slide: 'H4 · F.32',
            options: [
              { text: L('Negativ – grosse Firmen kommen leichter an Kapital.', 'Negative – large firms find it easier to raise capital.'), ok: true },
              { text: L('Positiv – grosse Firmen erwirtschaften mehr Cash Flow.', 'Positive – large firms generate more cash flow.'), ok: false, fb: L('Absolut ja, aber relativ zu den Aktiven halten grosse Firmen **weniger** Cash: Sie haben leichteren Zugang zum Kapitalmarkt und brauchen weniger Vorsichtskasse.', 'In absolute terms yes, but relative to assets large firms hold **less** cash: they have easier access to capital markets and need less precautionary cash.') },
              { text: L('Kein Zusammenhang – Cash hängt nur am Risiko.', 'No relation – cash depends only on risk.'), ok: false, fb: L('Opler et al. finden einen klar negativen Grössen-Effekt (Skaleneffekte und besserer Kapitalzugang).', 'Opler et al. find a clearly negative size effect (economies of scale and better access to capital).') },
            ],
          },
          {
            t: 'choice', q: L('Nach Dezimalisierung (2001) wurden manche Aktien deutlich liquider. Was passierte mit ihren Cash-Beständen im Vergleich zu Kontrollfirmen?', 'After decimalisation (2001) some stocks became much more liquid. What happened to their cash holdings compared with control firms?'), slide: 'H4 · F.37',
            options: [
              { text: L('Sie stiegen stärker – passt zum Rückkaufmotiv.', 'They rose more – consistent with the repurchase motive.'), ok: true },
              { text: L('Sie sanken – liquide Aktien brauchen weniger Vorsichtskasse.', 'They fell – liquid stocks need less precautionary cash.'), ok: false, fb: L('Plausibel klingend, aber umgekehrt: Liquidere Aktien machen Rückkäufe billiger, also halten Firmen **mehr** Cash dafür (Nyborg & Wang).', 'Sounds plausible, but the reverse: more liquid stock makes buybacks cheaper, so firms hold **more** cash for them (Nyborg & Wang).') },
              { text: L('Kein Unterschied – Liquidität betrifft nur die Händler.', 'No difference – liquidity only affects traders.'), ok: false, fb: L('Die Studie findet einen klaren Effekt: Die Cash-Bestände der liquideren Aktien stiegen stärker.', 'The study finds a clear effect: cash holdings of the more liquid stocks rose more.') },
            ],
          },
          { t: 'say', who: 'greta', text: L('Greta Grün, Nachhaltigkeit. Wir möchten das neue Solar-Werk mit einem **Green Bond** finanzieren. Herr Wachstum fragt, ob das nicht einfach Marketing ist.', 'Greta Grün, sustainability. We would like to finance the new solar plant with a **green bond**. Mr Wachstum asks whether that isn’t just marketing.') },
          {
            t: 'concept', title: L('Green Bonds als Signal', 'Green bonds as a signal'), slide: L('H4 · Folien 40–43', 'H4 · slides 40–43'), unlock: 'green',
            body: L('Klimarisiken (physisch und transitorisch, z. B. Regulierung) sind schwer zu beurteilen – Investoren wissen wenig über das Exposure einer Firma. **Informationsasymmetrie!**\n\nBeim Green Bond verpflichtet sich der Emittent, den Erlös in nachhaltige Projekte zu investieren; Standards, Reporting und externe Prüfung (z. B. EU Green Bond Standard) machen das glaubwürdig.\n\n**Schneider (2025):** Firmen mit «grünen» Projekten signalisieren das mit einem Green Bond; die Kosten des Signals sind **weniger Flexibilität** bei der Umsetzung. Befunde:\n1. Spreads der **bestehenden** konventionellen Anleihen sinken bei Green-Bond-Ankündigungen (relativ zu konventionellen Emissionen).\n2. Positive Aktienreaktion (ca. +1.08 % im Ereignisfenster).\n3. Danach reagieren die Aktien **weniger** auf Klimarisiko-News.', 'Climate risks (physical and transitional, e.g. regulation) are hard to assess – investors know little about a firm’s exposure. **Information asymmetry!**\n\nWith a green bond, the issuer pledges to invest the proceeds in sustainable projects; standards, reporting and third-party verification (e.g. EU Green Bond Standard) make this credible.\n\n**Schneider (2025):** firms with "green-aligned" projects signal this by issuing a green bond; the cost of the signal is **reduced flexibility** in implementation. Findings:\n1. Spreads on **existing** conventional bonds fall on green bond announcements (relative to conventional issues).\n2. Positive stock reaction (about +1.08% in the event window).\n3. Afterwards, the stock reacts **less** to climate-risk news.'),
          },
          {
            t: 'choice', q: L('Warum ist ein Green Bond ein **glaubwürdiges** Signal und nicht nur Marketing?', 'Why is a green bond a **credible** signal and not just marketing?'),
            options: [
              { text: L('Weil die Zweckbindung der Mittel für Firmen ohne grüne Projekte teuer wäre.', 'Because earmarking the funds would be costly for firms without green projects.'), ok: true },
              { text: L('Weil Investoren für Green Bonds einen deutlich tieferen Zins akzeptieren.', 'Because investors accept a clearly lower interest rate on green bonds.'), ok: false, fb: L('Das «Greenium» ist klein und umstritten. Glaubwürdig wird das Signal, weil es für Firmen ohne grüne Projekte **kostspielig** wäre, es nachzuahmen.', 'The "greenium" is small and disputed. The signal is credible because it would be **costly** to imitate for firms without green projects.') },
              { text: L('Weil eine externe Ratingagentur die Umweltwirkung jedes Projekts garantiert.', 'Because an external rating agency guarantees the environmental impact of every project.'), ok: false, fb: L('Zertifizierungen helfen, garantieren aber nichts. Ein Signal ist glaubwürdig, wenn es für den «falschen» Typ zu teuer ist, es zu senden.', 'Certifications help but guarantee nothing. A signal is credible when it is too expensive for the "wrong" type to send.') },
            ],
            explain: L('Wie bei Dividenden: Ein Signal funktioniert nur, wenn es für den «falschen» Typ zu teuer ist, es nachzuahmen.', 'As with dividends: a signal only works if it is too costly for the "wrong" type to imitate.'),
          },
          { t: 'say', who: 'greta', text: L('Dann emittieren wir den Green Bond – mit externer Prüfung. 🌱', 'Then we issue the green bond – with third-party verification. 🌱') },
          { t: 'effect', text: L('Green Bond platziert. Die Spreads der bestehenden Anleihen sinken leicht.', 'Green bond placed. Spreads on existing bonds tighten slightly.'), effect: { value: 8, trust: 3, xp: 6 } },
        ],
      },

      {
        id: 'k7s8', title: L('Boss: Die Kapitalerhöhung', 'Boss: The equity issue'), kind: 'boss', minutes: 15,
        blurb: L('Myers-Majluf mit Zufallszahlen im Stil von PS5, Aufgabe 3', 'Myers-Majluf with random numbers in the style of PS5, question 3'),
        params: (R) => ({ Ag: R.pick([100, 120, 150]), Ab: R.pick([50, 70]), Ng: R.pick([10, 20, 30]), Nb: R.pick([5, 10]), I: R.pick([50, 100]) }),
        steps: [
          { t: 'narr', text: L('Verwaltungsratssitzung. Haju braucht Geld für ein neues Werk, und die Bank gibt keinen Kredit mehr. Es bleibt nur eine Kapitalerhöhung.', 'Board meeting. Haju needs money for a new plant, and the bank won’t lend any more. Only an equity issue remains.') },
          { t: 'say', who: 'bilanz', text: (p) => L(`Zwei Szenarien, je 50 %, nur wir kennen das wahre. **Gut:** Aktiven ${p.Ag}, Projekt-NPV ${p.Ng}. **Schlecht:** Aktiven ${p.Ab}, NPV ${p.Nb}. Das Werk kostet ${p.I} und kann nur mit neuen Aktien finanziert werden; Altaktionäre zeichnen nicht mit. Wir maximieren den wahren Wert der alten Aktien. Was passiert?`, `Two scenarios, 50% each, only we know the true one. **Good:** assets ${p.Ag}, project NPV ${p.Ng}. **Bad:** assets ${p.Ab}, NPV ${p.Nb}. The plant costs ${p.I} and can only be financed with new shares; old shareholders do not participate. We maximise the true value of the old shares. What happens?`) },
          {
            t: 'num', boss: true, q: L('Angenommen, **beide** Typen emittieren (Pooling). Welche Verwässerung verlangen die neuen Investoren? (in %)', 'Suppose **both** types issue (pooling). What dilution do the new investors demand? (in %)'), unit: '%',
            a: (p) => mm(p).lamPool * 100, xp: 12,
            hints: [L('Markt bewertet die Firma nach der Investition mit dem Durchschnitt beider Zustände (inkl. Investition und NPV).', 'The market values the post-investment firm at the average of both states (incl. investment and NPV).')],
            explain: (p) => `$\\lambda = \\frac{${p.I}}{0.5 \\times ${mm(p).Vg} + 0.5 \\times ${mm(p).Vb}} = ${G.n(mm(p).lamPool * 100)}\\%$`,
          },
          {
            t: 'num', boss: true, q: L('Wahrer Wert der **alten Aktien der guten Firma**, wenn sie zu dieser Verwässerung emittiert?', 'True value of the **good firm’s old shares** if it issues at this dilution?'),
            a: (p) => (1 - mm(p).lamPool) * mm(p).Vg, xp: 10,
            explain: (p) => L(`$(1 - ${G.n(mm(p).lamPool, 4)}) \\times ${mm(p).Vg} = ${G.n((1 - mm(p).lamPool) * mm(p).Vg)}$. Vergleich: ohne Projekt ${p.Ag}.`, `$(1 - ${G.n(mm(p).lamPool, 4)}) \\times ${mm(p).Vg} = ${G.n((1 - mm(p).lamPool) * mm(p).Vg)}$. Compare: without the project ${p.Ag}.`),
          },
          {
            t: 'choice', boss: true, q: L('Nimmt die **gute** Firma das Projekt?', 'Does the **good** firm take the project?'),
            options: (p) => [
              { text: L('Ja – die alten Aktien sind mit Projekt mehr wert als ohne (Pooling-Gleichgewicht).', 'Yes – the old shares are worth more with the project than without (pooling equilibrium).'), ok: mm(p).pool, fb: mm(p).pool ? L('Richtig. Hier ist die Unterbewertung klein genug, dass sich die Emission trotzdem lohnt.', 'Correct. Here the underpricing is small enough that issuing still pays.') : L('Rechne nach: Mit Projekt sind die alten Aktien weniger wert als ohne.', 'Check: with the project the old shares are worth less than without.') },
              { text: L('Nein – die Verwässerung kostet mehr, als das Projekt bringt. Nur die schlechte Firma emittiert.', 'No – the dilution costs more than the project brings. Only the bad firm issues.'), ok: !mm(p).pool, fb: !mm(p).pool ? L('Richtig – das Lemons-Problem verhindert ein positives NPV-Projekt.', 'Correct – the lemons problem prevents a positive-NPV project.') : L('Rechne nach: Mit Projekt sind die alten Aktien mehr wert als ohne.', 'Check: with the project the old shares are worth more than without.') },
            ],
          },
          {
            t: 'table', boss: true, xp: 26,
            q: L('Fülle das Gleichgewicht aus (wie PS5, Aufgabe 3). Projekt: 1 = ja, 0 = nein. Werden keine neuen Aktien ausgegeben, ist ihr Wert 0.', 'Fill in the equilibrium (like PS5, question 3). Project: 1 = yes, 0 = no. If no new shares are issued, their value is 0.'),
            cols: ['', L('Gute Firma', 'Good firm'), L('Schlechte Firma', 'Bad firm')],
            rows: (p) => {
              const m = mm(p);
              const mvOld = m.pool ? 0.5 * m.Vg + 0.5 * m.Vb - p.I : null;
              return [
                { label: L('Projekt (1/0)', 'Take project (1/0)'), dec: 0, cells: [{ a: m.pool ? 1 : 0, dec: 0 }, { a: 1, dec: 0 }] },
                { label: L('Marktwert alte Aktien', 'Market value, old shares'), cells: m.pool ? [{ a: mvOld }, { a: mvOld }] : [{ a: p.Ag }, { a: p.Ab + p.Nb }] },
                { label: L('Marktwert neue Aktien', 'Market value, new shares'), cells: m.pool ? [{ a: p.I }, { a: p.I }] : [{ a: 0 }, { a: p.I }] },
                { label: L('Wahrer Wert alte Aktien', 'True value, old shares'), cells: [{ a: m.oldG }, { a: m.oldB }] },
                { label: L('Wahrer Wert neue Aktien', 'True value, new shares'), cells: m.pool ? [{ a: m.lamPool * m.Vg }, { a: m.lamPool * m.Vb }] : [{ a: 0 }, { a: p.I }] },
              ];
            },
            hints: [L('Pooling: Marktwerte sind für beide gleich (Durchschnitt); wahre Werte = Anteil × wahrer Firmenwert.', 'Pooling: market values are identical for both (average); true values = share × true firm value.'), L('Separierend: Nur die schlechte Firma emittiert – der Markt erkennt sie und bewertet fair.', 'Separating: only the bad firm issues – the market recognises it and prices fairly.')],
            explain: (p) => mm(p).pool
              ? L('Pooling: Die gute Firma subventioniert die schlechte – ihre neuen Aktien sind mehr wert, als die Investoren zahlen. Trotzdem lohnt sich das Projekt für sie.', 'Pooling: the good firm subsidises the bad one – its new shares are worth more than investors pay. Still, the project pays off for it.')
              : L('Separierend: Die gute Firma verzichtet, die schlechte emittiert zum fairen Preis. Die Ankündigung einer Emission verrät den Typ – Kurs fällt.', 'Separating: the good firm abstains, the bad one issues at a fair price. Announcing an issue reveals the type – the price falls.'),
          },
          {
            t: 'reflect', boss: true, xp: 14,
            q: L('Dr. Bilanz: «Was sollten wir aus diesem Ergebnis für unsere Finanzierungspolitik lernen?»', 'Dr. Bilanz: "What should we learn from this result for our financing policy?"'),
            model: L('1. **Interne Mittel zuerst:** Cash und einbehaltene Gewinne haben keine Informationskosten → **Financial Slack** ist wertvoll (Vorsichtsmotiv).\n2. **Schulden vor Eigenkapital:** Weniger informationssensitiv, kleineres Lemons-Problem, und eine Erhöhung des Leverage wird als gutes Signal gelesen.\n3. **Eigenkapital zuletzt:** Eine Emissionsankündigung signalisiert Überbewertung, der Kurs fällt.\n4. **Aber:** Schulden haben eigene Kosten (Konkurs, Asset Substitution, Debt Overhang). Agency-Überlegungen sprechen bei Cash Cows für mehr Schulden und Ausschüttungen, damit Manager den freien Cash Flow nicht verschwenden.', '1. **Internal funds first:** cash and retained earnings have no information costs → **financial slack** is valuable (precautionary motive).\n2. **Debt before equity:** less information-sensitive, smaller lemons problem, and increasing leverage is read as a good signal.\n3. **Equity last:** an issue announcement signals overvaluation and the price falls.\n4. **But:** debt has its own costs (bankruptcy, asset substitution, debt overhang). Agency considerations favour more debt and payouts for cash cows, so managers don’t waste free cash flow.'),
          },
          { t: 'say', who: 'bilanz', text: L('Hervorragend. Ab sofort halten wir eine Liquiditätsreserve und finanzieren nach der Pecking Order.', 'Excellent. From now on we keep a liquidity reserve and finance according to the pecking order.') },
          { t: 'say', who: 'modi', text: L('M&M war die Landkarte. Information und Anreize sind das Gelände. Gut gemacht, {name}.', 'M&M was the map. Information and incentives are the terrain. Well done, {name}.') },
          { t: 'effect', text: L('Boss besiegt. Hajus Finanzierungspolitik steht.', 'Boss defeated. Haju’s financing policy is in place.'), effect: { value: 15, trust: 8, xp: 25 } },
        ],
      },
    ],

    side: [],

    exam: [
      {
        id: 'k7e1', title: L('PS5 · Aufgabe 3: Good und Bad Firm', 'PS5 · Question 3: good and bad firm'), kind: 'exam', minutes: 12,
        blurb: L('Myers-Majluf-Tabelle mit Originalzahlen', 'Myers-Majluf table with the original numbers'),
        steps: [
          { t: 'narr', text: 'Two types of firms. Good: assets in place 100, new project NPV 20. Bad: assets in place 70, new project NPV 10. The cost of the new project is 50 for both. The market cannot distinguish good and bad firms; management maximises the true value of old shares; outside investors believe the probability of a good firm is .5. Capital can only be raised through an equity issue and current shareholders cannot buy new shares. Fill in the table.' },
          {
            t: 'table', xp: 30,
            q: L('Projekt: 1 = ja, 0 = nein.', 'Take project: 1 = yes, 0 = no.'),
            cols: ['', 'Good firm', 'Bad firm (lemon)'],
            rows: [
              { label: 'Take project (1/0)', dec: 0, cells: [{ a: 1, dec: 0 }, { a: 1, dec: 0 }] },
              { label: 'Market value, old shares', cells: [{ a: 100 }, { a: 100 }] },
              { label: 'Market value, new shares', cells: [{ a: 50 }, { a: 50 }] },
              { label: 'True value, old shares', cells: [{ a: (2 / 3) * 170 }, { a: (2 / 3) * 130 }] },
              { label: 'True value, new shares', cells: [{ a: 170 / 3 }, { a: 130 / 3 }] },
            ],
            hints: [L('Pooling testen: Markt bewertet $0.5 \\times 170 + 0.5 \\times 130 = 150$ → $\\lambda = 50/150 = 1/3$.', 'Test pooling: market value $0.5 \\times 170 + 0.5 \\times 130 = 150$ → $\\lambda = 50/150 = 1/3$.'), L('Gute Firma: $2/3 \\times 170 = 113.33 > 100$ → sie emittiert trotzdem.', 'Good firm: $2/3 \\times 170 = 113.33 > 100$ → it still issues.')],
            explain: L('Pooling-Gleichgewicht: Beide nehmen das Projekt. Die gute Firma gibt Wert an die neuen Aktionäre ab (56.67 statt 50), gewinnt aber mehr durch den NPV.', 'Pooling equilibrium: both take the project. The good firm gives value to the new shareholders (56.67 instead of 50) but gains more from the NPV.'),
          },
        ],
      },
      {
        id: 'k7e2', title: L('PS5 · Aufgabe 2: Exchange Offers (Masulis)', 'PS5 · Question 2: exchange offers (Masulis)'), kind: 'exam', minutes: 8,
        blurb: L('Diskussionsfragen', 'Discussion questions'),
        steps: [
          { t: 'narr', text: 'Masulis found that debt-for-equity exchange offers were good news (stock price increased on announcement) and equity-for-debt exchanges were bad news.' },
          {
            t: 'reflect', xp: 12, q: 'a. Are these results consistent with the trade-off theory of capital structure? b. Are the results consistent with the evidence that investors regard announcements of stock issues as bad news, stock repurchases as good news, and debt issues as no news? c. How could Masulis’s results be explained?',
            model: L('**a.** Nur bedingt: Nach der Trade-off-Theorie wäre ein Schritt Richtung optimale Verschuldung in **beide** Richtungen gute Nachricht. Systematisch positive Reaktionen auf mehr und negative auf weniger Leverage passen nur, wenn Firmen typischerweise unterverschuldet wären (Steuerschild).\n**b.** Ja: Debt-for-equity ist wie Schulden aufnehmen + Aktien zurückkaufen (gute Nachricht), equity-for-debt wie Aktien ausgeben (schlechte Nachricht).\n**c.** Informationsasymmetrie / Pecking Order: Manager geben Aktien aus, wenn sie überbewertet sind, und kaufen sie zurück, wenn sie unterbewertet sind. Mehr Leverage signalisiert Vertrauen in künftige Cash Flows (Schulden müssen bedient werden). Zusätzlich: Steuerschild, Disziplinierung durch Schulden.', '**a.** Only partly: under the trade-off theory, a move towards optimal leverage would be good news in **either** direction. Systematically positive reactions to more and negative reactions to less leverage only fit if firms were typically under-levered (tax shield).\n**b.** Yes: debt-for-equity is like borrowing + buying back shares (good news), equity-for-debt like issuing shares (bad news).\n**c.** Information asymmetry / pecking order: managers issue shares when overvalued and buy back when undervalued. More leverage signals confidence in future cash flows (debt must be serviced). Additionally: tax shield, discipline of debt.'),
          },
        ],
      },
      {
        id: 'k7e3', title: L('BMA: Agency Costs, Covenants, Trade-off', 'BMA: agency costs, covenants, trade-off'), kind: 'exam', minutes: 10,
        blurb: L('Circular File, Covenants, Profitabilität und Verschuldung', 'Circular File, covenants, profitability and leverage'),
        steps: [
          { t: 'narr', text: 'Circular File’s market value balance sheet: net working capital 20, fixed assets 10, total 30; bonds outstanding 27, common stock 3. Who gains and who loses from the following maneuvers?' },
          { t: 'choice', q: 'a. Circular scrapes up 5 in cash and pays a cash dividend.', options: [{ text: 'Stockholders gain, bondholders lose', ok: true }, { text: 'Bondholders gain, stockholders lose', ok: false }, { text: 'Nobody gains or loses – it is just a payout', ok: false }], explain: L('Das Cash fehlt danach als Sicherheit für die Gläubiger – Wert wandert von den Gläubigern zu den Aktionären.', 'The cash is no longer available as security for creditors – value shifts from creditors to shareholders.') },
          { t: 'choice', q: 'c. Circular takes an NPV = 0 project costing 10, financed with new debt of the same seniority as the old.', options: [{ text: 'Stockholders gain, old bondholders lose', ok: true }, { text: 'Old bondholders gain, stockholders lose', ok: false }, { text: 'Nobody gains or loses – the NPV is zero', ok: false }], explain: L('Die alten Gläubiger müssen die Vermögenswerte mit neuen, gleichrangigen Gläubigern teilen; die Aktionäre (Option) profitieren vom zusätzlichen Risiko.', 'The old creditors must share the assets with new, equally ranked creditors; shareholders (option holders) benefit from the extra risk.') },
          { t: 'choice', q: 'e. The lenders agree to extend the maturity of their loan from two years to three to give Circular a chance to recover.', options: [{ text: 'Stockholders gain, bondholders lose', ok: true }, { text: 'Bondholders gain – more time to be repaid', ok: false }, { text: 'Nobody gains or loses – the assets are unchanged', ok: false }], explain: L('Mehr Laufzeit = mehr Zeitwert der Option der Aktionäre. Die Gläubiger tragen länger das Risiko.', 'Longer maturity = more time value of the shareholders’ option. Creditors bear the risk for longer.') },
          {
            t: 'reflect', xp: 10, q: 'Covenants: a. Who benefits from the fine print in bond contracts when the firm gets into financial trouble? b. When the bonds are issued, would the firm rather issue a bond with standard restrictions (fairly priced) or one with minimal restrictions but a much higher interest rate (also fairly priced)? Why?',
            model: L('**a.** In der Krise profitieren die **Gläubiger**: Covenants verhindern Ausschüttungen, Risikoerhöhung (Asset Substitution) und zusätzliche Schulden.\n**b.** Bei der Emission profitieren die **Aktionäre** von Covenants: Weil die Gläubiger rational sind, zahlen die Aktionäre die Agency-Kosten ex ante über den Zins. Covenants sind eine glaubhafte Selbstverpflichtung, die diese Kosten senkt → die Firma wählt meist die Anleihe **mit** Standard-Covenants.', '**a.** In distress, **creditors** benefit: covenants prevent payouts, risk increases (asset substitution) and additional debt.\n**b.** At issuance, **shareholders** benefit from covenants: because creditors are rational, shareholders pay the agency costs ex ante through the interest rate. Covenants are a credible commitment that lowers these costs → the firm usually chooses the bond **with** standard covenants.'),
          },
          {
            t: 'reflect', xp: 10, q: 'Trade-off theory: what does it predict about the relationship between book profitability and target book debt ratios? Is the prediction consistent with the facts?',
            model: L('Die Trade-off-Theorie sagt: **Profitablere** Firmen sollten **mehr** Schulden haben (mehr Gewinn zum Abschirmen, geringeres Konkursrisiko). Die Fakten zeigen das **Gegenteil**: Innerhalb von Branchen sind profitable Firmen weniger verschuldet (Rajan & Zingales: ROA −). Das passt besser zur **Pecking Order**: Profitable Firmen finanzieren sich intern.', 'The trade-off theory predicts that **more profitable** firms should have **more** debt (more income to shield, lower bankruptcy risk). The facts show the **opposite**: within industries, profitable firms are less levered (Rajan & Zingales: ROA −). This fits the **pecking order** better: profitable firms finance internally.'),
          },
        ],
      },
    ],
  });
})(window.GAME);
