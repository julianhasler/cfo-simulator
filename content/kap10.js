/* Kapitel 10 – Realoptionen und Risikomanagement
 * Folien Woche 12 (Real Options and Risk Management): Expanded NPV, Timing-, Follow-on-, Expansions-,
 * Abbruch- sowie Schliessen-und-Öffnen-Optionen, warum DCF bei Optionen versagt, Risikokategorien,
 * Hedging mit Forwards, operative Flexibilität, Konkurskosten und das allgemeine Prinzip. */
(function (G) {
  const L = G.L;
  const pc = (x, d) => G.pc(x, d);
  const n = (x, d = 2) => G.n(x, d);

  // Standardnormalverteilung N(x) (erfc-Näherung, Fehler < 1.2e-7)
  const Nd = (x) => {
    const z = Math.abs(x) / Math.SQRT2, t = 1 / (1 + 0.5 * z);
    const r = t * Math.exp(-z * z - 1.26551223 + t * (1.00002368 + t * (0.37409196 + t * (0.09678418 + t * (-0.18628806 + t * (0.27886807 + t * (-1.13520398 + t * (1.48851587 + t * (-0.82215223 + t * 0.17087277)))))))));
    return x >= 0 ? 1 - r / 2 : r / 2;
  };
  // Black-Scholes mit PV(K) = K/(1+r)^t wie auf den Folien
  const bs = (S, K, t, r, s) => {
    const PV = K / (1 + r) ** t, v = s * Math.sqrt(t), d1 = Math.log(S / PV) / v + v / 2, d2 = d1 - v;
    return { PV, v, d1, d2, N1: Nd(d1), N2: Nd(d2), C: Nd(d1) * S - Nd(d2) * PV };
  };

  // Follow-on-Option (W12, F.6–8): Bruttowert der 2. Generation heute = 807.1 / 1.2^3
  const FO_V = 807.1 / 1.2 ** 3;
  const fo = (p) => { const o = bs(FO_V, 900, 3, p.r, p.s); return { ...o, exp: -46.45 + o.C }; };

  // Ölprojekt nach Trigeorgis (W12, F.9–14): V0 = 100, u = 1.8, d = 0.6, rf = 8 %, r = 20 %
  const oil = (p) => {
    const q = (1.08 - 0.6) / (1.8 - 0.6); // 0.4
    const I1 = p.I * 1.08;
    const waitU = Math.max(0, 180 - I1), waitD = Math.max(0, 60 - I1);
    const waitExp = (q * waitU + (1 - q) * waitD) / 1.08;
    const expU = Math.max(180, 180 + 90 - p.E), expD = Math.max(60, 60 + 30 - p.E);
    const expExp = -p.I + (q * expU + (1 - q) * expD) / 1.08;
    const abU = Math.max(180, p.A), abD = Math.max(60, p.A);
    const abExp = -p.I + (q * abU + (1 - q) * abD) / 1.08;
    return { q, I1, passive: 100 - p.I, waitU, waitD, waitExp, wait: waitExp - (100 - p.I), expU, expD, expExp, expand: expExp - (100 - p.I), abU, abD, abExp, aband: abExp - (100 - p.I) };
  };

  // Widget-Werk (W12, F.34–44): Capex 200, Preis 2.5, Input 3 (up) oder 1 (down), q(up) = 0.6, r = 10 %
  const plant = (p) => {
    const Fbc = (220 - 0.6 * Math.max(0, 160 - p.BC)) / 0.4;
    return { Fbc, Ebc: ((2160 - Fbc) * 0.4) / 1.1, loss: (0.6 * p.BC) / 1.1 };
  };

  G.registerChapter({
    id: 'k10',
    nr: 10,
    title: L('Realoptionen und Risikomanagement', 'Real options and risk management'),
    subtitle: L('Expanded NPV, Warte-, Follow-on-, Expansions- und Abbruchoptionen, Hedging, operative Flexibilität, Konkurskosten', 'Expanded NPV, timing, follow-on, expansion and abandonment options, hedging, operational flexibility, bankruptcy costs'),
    handout: L('Woche 12', 'Week 12'),
    intro: L('Hajus Investitionsausschuss hat ein Problem: Drei Projekte haben einen negativen NPV, und Dieter will trotzdem alle drei. Diesmal hat er ausnahmsweise nicht ganz unrecht. Vera Wertmann bringt ein neues Werkzeug mit: **Realoptionen**. Gleichzeitig will Kurt aus der Risikoabteilung alles absichern, was sich bewegt – und Dora Delta verkauft ihm gerne die Instrumente dazu.\n\nLernziele: Grenzen des passiven DCF, Expanded NPV = Passive NPV + Wert der Realoptionen, Timing-Option, Follow-on-Option mit Black-Scholes, Expansions-, Abbruch- sowie Schliessen-und-Öffnen-Option im Binomialbaum, warum DCF für Optionen ungeeignet ist (Beta eines Calls), Risikokategorien und Instrumente, warum Hedging allein keinen Wert schafft, operative gegenüber finanzieller Absicherung, Konkurskosten und Kosten externer Finanzierung als Grund für Risikomanagement.',
      'Haju’s investment committee has a problem: three projects have a negative NPV, and Dieter still wants all three. For once he is not entirely wrong. Vera Wertmann brings a new tool: **real options**. At the same time, Kurt from the risk department wants to hedge everything that moves – and Dora Delta is happy to sell him the instruments.\n\nLearning goals: limits of passive DCF, expanded NPV = passive NPV + value of real options, timing option, follow-on option with Black-Scholes, expansion, abandonment and close-and-open options in the binomial tree, why DCF is unsuitable for options (beta of a call), risk categories and instruments, why hedging by itself creates no value, operational versus financial risk management, bankruptcy costs and costs of external financing as reasons for risk management.'),
    outro: L('Der Investitionsausschuss rechnet jetzt mit dem Expanded NPV: Warten, Ausbauen und Aussteigen haben einen Preis, und man bewertet sie risikoneutral statt mit einem festen Diskontsatz. Kurt hat gelernt, dass ein Hedge allein keinen Franken Wert schafft – ausser er verhindert teure schlechte Zustände wie einen Konkurs. Und die beste Absicherung kam ohnehin nicht von Dora, sondern aus Frau Präzis’ Produktionshalle.', 'The investment committee now works with the expanded NPV: waiting, expanding and exiting have a price, and they are valued risk-neutrally instead of with a fixed discount rate. Kurt has learned that a hedge by itself creates not a single franc of value – unless it prevents costly bad states such as bankruptcy. And the best protection did not come from Dora anyway, but from Ms Präzis’ production hall.'),
    chars: {
      kurt: { name: 'Kurt', role: L('Risikoabteilung', 'Risk department'), icon: '🏝️', color: 'var(--c-kredit)' },
      vera: { name: 'Vera Wertmann', role: L('Unternehmensberaterin', 'Management consultant'), icon: '📊', color: 'var(--c-hedgy)' },
      dora: { name: 'Dora Delta', role: L('Derivatehändlerin', 'Derivatives trader'), icon: '📉', color: 'var(--c-vreni)' },
    },

    formulas: [
      { id: 'expnpv', title: L('Expanded NPV', 'Expanded NPV'), slide: 'W12 · F.3, 17', tex: '\\text{Expanded NPV} = \\text{Passive NPV} + \\text{value of real options}', note: L('Der passive DCF nimmt an: Projekt nur jetzt, keine Abbruchmöglichkeit, fixe Grösse, keine Folgeprojekte. **Realoptionen** sind die Flexibilitäten des aktiven Managements: Timing, Folgeprojekte, Ausbau, Abbruch, Schliessen und Öffnen. Analog: Expanded APV = APV + Optionswert.', 'Passive DCF assumes: project only now, no abandonment, fixed scale, no follow-on projects. **Real options** are the flexibilities of active management: timing, follow-on projects, expansion, abandonment, closing and opening. Analogously: expanded APV = APV + option value.') },
      { id: 'roinvest', title: L('Investition als Call', 'Investment as a call'), slide: 'W12 · F.4, 7–8', note: L('Eine Investitionsmöglichkeit ist wie ein Call: **Ausübungspreis** = Investitionskosten $K$, **Basiswert** = Bruttowert $V$ des Projekts (Barwert der künftigen Cash Flows). Auszahlung: $\\max[0, V_T - K]$. Abbruch ist ein Put mit dem Liquidationswert als Ausübungspreis.', 'An investment opportunity is like a call: **exercise price** = investment cost $K$, **underlying** = gross value $V$ of the project (PV of future cash flows). Payoff: $\\max[0, V_T - K]$. Abandonment is a put with the salvage value as exercise price.') },
      { id: 'followon', title: L('Follow-on-Option', 'Follow-on option'), slide: 'W12 · F.6–8', tex: '\\text{Option value} = C(V, K, t, r, \\sigma), \\qquad V = \\frac{PV_3(\\text{CF}_{4\\ldots 8})}{1.2^3}', note: L('Blitzen Computers: 1. Generation NPV = −46.45. 2. Generation: $K = 900$, $V = 807.1/1.2^3 = 467$, $t = 3$, $r = 10\\%$, $\\sigma = 35\\%$ → $C = 55.10$. Expanded NPV $= -46.45 + 55.10 = 8.65$ > 0. Black-Scholes mit $V$ statt $S$.', 'Blitzen Computers: 1st generation NPV = −46.45. 2nd generation: $K = 900$, $V = 807.1/1.2^3 = 467$, $t = 3$, $r = 10\\%$, $\\sigma = 35\\%$ → $C = 55.10$. Expanded NPV $= -46.45 + 55.10 = 8.65$ > 0. Black-Scholes with $V$ in place of $S$.') },
      { id: 'roq', title: L('Realoptionen im Binomialbaum', 'Real options in the binomial tree'), slide: 'W12 · F.9–10', tex: 'q = \\frac{(1 + r_f) - d}{u - d}, \\qquad NPV = -I + \\frac{q\\,V_u + (1 - q)\\,V_d}{1 + r_f}', note: L('Trigeorgis-Ölprojekt: $V_0 = 100$, $u = 1.8$, $d = 0.6$, $r_f = 8\\%$, Kapitalkosten 20 % → $q = 0.4$. Passiver NPV mit DCF ($p = 0.5$, 20 %) und risikoneutral ($q$, 8 %) gleich: $-104 + 100 = -4$.', 'Trigeorgis oil project: $V_0 = 100$, $u = 1.8$, $d = 0.6$, $r_f = 8\\%$, cost of capital 20% → $q = 0.4$. Passive NPV with DCF ($p = 0.5$, 20%) and risk-neutrally ($q$, 8%) is the same: $-104 + 100 = -4$.') },
      { id: 'rotypes', title: L('Warten, Ausbauen, Aussteigen', 'Wait, expand, abandon'), slide: 'W12 · F.11–14', note: L('In jedem Knoten das Maximum der Alternativen nehmen, risikoneutral zurückrechnen. Optionswert = Expanded NPV − Passive NPV. Folie: **Warten** 25.07 − (−4) = 29.07 (Kosten in Jahr 1: $104 \\times 1.08 = 112.32$); **Ausbauen** (+50 % für 40) 18.5; **Abbruch** (Liquidationswert 72) 6.67; **Schliessen und Öffnen** 52.87 − (−8) = 60.87. Direkt: Ersparnis bzw. Zusatz-CF im jeweiligen Zustand × $q$ / 1.08.', 'At every node take the maximum of the alternatives and roll back risk-neutrally. Option value = expanded NPV − passive NPV. Slides: **wait** 25.07 − (−4) = 29.07 (cost in year 1: $104 \\times 1.08 = 112.32$); **expand** (+50% for 40) 18.5; **abandon** (salvage 72) 6.67; **close and open** 52.87 − (−8) = 60.87. Directly: saving or extra CF in the relevant state × $q$ / 1.08.') },
      { id: 'betacall', title: L('Beta eines Calls', 'Beta of a call'), slide: 'W12 · F.15–16', tex: '\\beta_c = \\frac{S}{C}\\,\\Delta\\,\\beta_s = \\frac{S}{C}\\,N(d_1)\\,\\beta_s', note: L('Elastizität des Calls mal Beta des Basiswerts. Das Beta (und damit der Diskontsatz) ändert sich mit $S$ und der Restlaufzeit: tief aus dem Geld sehr hoch, tief im Geld nahe $\\beta_s$. Ein fester DCF-Satz passt darum nicht – die risikoneutrale Bewertung umgeht das.', 'Elasticity of the call times the beta of the underlying. The beta (and hence the discount rate) changes with $S$ and time to maturity: very high deep out of the money, close to $\\beta_s$ deep in the money. A fixed DCF rate therefore does not fit – risk-neutral valuation sidesteps this.') },
      { id: 'riskcat', title: L('Risiken und Instrumente', 'Risks and instruments'), slide: 'W12 · F.21–25', note: L('**Kategorien:** Markt (Finanzierung, Währung, Rohstoffe), Ereignisse (Katastrophen, Steuern, Regulierung), kommerziell (Scheitern von Strategien und Projekten, Konkurrenz). **Wege:** Versicherung, Derivate, Preisgestaltung, operative Flexibilität, interne Prozesse, Cash. **Wahrgenommener Nutzen:** weniger volatile Gewinne bzw. Cash Flows (tiefere erwartete Distress-Kosten, weniger externe Finanzierung), Transparenz, Steuern bei progressiven Sätzen. **Kosten:** Produkte, Personal.', '**Categories:** market (financing, currency, commodities), events (catastrophes, tax, regulation), commercial (failure of strategies and projects, competitors). **Ways:** insurance, derivatives, pricing, operational flexibility, internal processes, cash. **Perceived benefits:** less volatile earnings or cash flows (lower expected distress costs, less reliance on external financing), transparency, taxes under progressive rates. **Costs:** products, staff.') },
      { id: 'hedgenpv', title: L('Hedging und NPV', 'Hedging and NPV'), slide: 'W12 · F.35–36, 52', tex: 'NPV(\\text{Project} + \\text{Derivative}) = NPV(\\text{Project})', note: L('Ein Derivat zu Marktpreisen ist eine Transaktion mit NPV null und verändert das Projekt nicht. **Weniger Volatilität allein schafft keinen Wert.** Folie: Widget-Werk mit und ohne Forward je 72.72. Forward-Preis = Spot × (1 + r) = 2.2. In der Praxis eher negativer NPV (Spreads, Gebühren, Kreditrisiko).', 'A derivative at market prices is a zero-NPV transaction and does not change the project. **Lower volatility by itself creates no value.** Slide: widget plant with and without forward 72.72 each. Forward price = spot × (1 + r) = 2.2. In practice rather negative NPV (spreads, fees, credit risk).') },
      { id: 'opflex', title: L('Operative Flexibilität', 'Operational flexibility'), slide: 'W12 · F.37–39', note: L('Darf das Werk im teuren Zustand die Produktion einstellen, wird aus −500 eine 0: NPV $-200 + 0.4 \\times 1500/1.1 = 345.45$ statt 72.72 → **+272.73** (die Folie zeigt 278.78, ein Tippfehler: $345.5 - 72.72 = 272.78$). Risikomanagement über operative Flexibilität ist grundsätzlich wertvoller als über Derivate – es ist eine Realoption.', 'If the plant may stop production in the expensive state, −500 becomes 0: NPV $-200 + 0.4 \\times 1500/1.1 = 345.45$ instead of 72.72 → **+272.73** (the slide shows 278.78, a typo: $345.5 - 72.72 = 272.78$). Managing risk through operational flexibility is fundamentally more valuable than through derivatives – it is a real option.') },
      { id: 'rmbc', title: L('Wann Hedging Wert schafft', 'When hedging adds value'), slide: 'W12 · F.40–46', tex: '\\text{Gain from hedging} = PV(\\text{expected bankruptcy costs}) = \\frac{0.6 \\times 160}{1.1} = 87.27', note: L('Ohne Konkurskosten: Equity 672.72 mit und ohne Hedge (F = 310 bzw. Kredit zu $r_f$). Mit Konkurskosten 160 im schlechten Zustand: F = 550, Equity 585.45. Mit Forward kein Konkurs → Equity 672.72. **Prinzip:** Risikomanagement schafft Wert, wenn es Deadweight-Kosten in schlechten Zuständen senkt (Distress, teure externe Finanzierung, wenn Cash fehlt).', 'Without bankruptcy costs: equity 672.72 with and without hedge (F = 310 or a loan at $r_f$). With bankruptcy costs of 160 in the bad state: F = 550, equity 585.45. With the forward no bankruptcy → equity 672.72. **Principle:** risk management adds value when it reduces deadweight costs in bad states (distress, costly external financing when cash is short).') },
    ],

    cards: [
      { id: 'k10c1', after: 'k10s1', q: L('Projekt: kostet 50, zahlt sicher 54 in einem Jahr, $r_f = 9\\%$. Passiver NPV?', 'Project: costs 50, pays a certain 54 in one year, $r_f = 9\\%$. Passive NPV?'), a: -50 + 54 / 1.09, explain: '$-50 + 54/1.09 = -0.46$' },
      { id: 'k10c2', after: 'k10s2', q: L('Passiver NPV −30, Wert der Follow-on-Option 42. Expanded NPV?', 'Passive NPV −30, value of the follow-on option 42. Expanded NPV?'), a: 12, explain: '$-30 + 42 = 12$' },
      { id: 'k10c3', after: 'k10s3', q: L('$u = 1.5$, $d = 0.7$, $r_f = 6\\%$. Risikoneutrale Wahrscheinlichkeit $q$?', '$u = 1.5$, $d = 0.7$, $r_f = 6\\%$. Risk-neutral probability $q$?'), a: 0.45, explain: '$(1.06 - 0.7)/(1.5 - 0.7) = 0.45$' },
      { id: 'k10c4', after: 'k10s4', q: L('Abbruchoption: Liquidationswert 50, Projektwert unten 40, oben 90, $q = 0.4$, $r_f = 8\\%$. Wert der Option?', 'Abandonment option: salvage value 50, project value down 40, up 90, $q = 0.4$, $r_f = 8\\%$. Value of the option?'), a: 0.6 * 10 / 1.08, explain: '$0.6 \\times (50 - 40)/1.08 = 5.56$' },
      { id: 'k10c5', after: 'k10s5', q: L('Warum bewertet man Realoptionen nicht mit dem Kapitalkostensatz des Projekts?', 'Why are real options not valued at the project’s cost of capital?'), options: [{ text: L('Das Beta der Option ändert sich mit Projektwert und Restlaufzeit', 'The option’s beta changes with project value and time to maturity'), ok: true }, { text: L('Optionen haben immer ein Beta von null und sind risikolos', 'Options always have a beta of zero and are riskless'), ok: false }, { text: L('Der Kapitalkostensatz gilt nur für Projekte mit Schulden', 'The cost of capital applies only to projects with debt'), ok: false }] },
      { id: 'k10c6', after: 'k10s6', q: L('Spot 4, $r = 5\\%$, ein Jahr. Forward-Preis gemäss Folie?', 'Spot 4, $r = 5\\%$, one year. Forward price as on the slide?'), a: 4.2, explain: '$4 \\times 1.05 = 4.2$' },
      { id: 'k10c7', after: 'k10s8', q: L('Konkurskosten 100 fallen im schlechten Zustand an (risikoneutrale Wahrscheinlichkeit 0.3), $r = 10\\%$. Um wie viel kann ein perfekter Hedge den Firmenwert erhöhen?', 'Bankruptcy costs of 100 arise in the bad state (risk-neutral probability 0.3), $r = 10\\%$. By how much can a perfect hedge raise firm value?'), a: 30 / 1.1, explain: '$0.3 \\times 100/1.1 = 27.27$' },
      { id: 'k10c8', after: 'k10s8', q: L('Eine Firma ohne Schulden und ohne Finanzierungsbedarf sichert ihre Währungsrisiken zu fairen Preisen ab. Was passiert mit ihrem Wert?', 'A firm with no debt and no financing needs hedges its currency risks at fair prices. What happens to its value?'), options: [{ text: L('Nichts: Der Hedge hat NPV null, weniger Volatilität allein schafft keinen Wert', 'Nothing: the hedge has zero NPV, lower volatility by itself creates no value'), ok: true }, { text: L('Er steigt, weil die Aktionäre weniger Risiko tragen und tiefere Renditen verlangen', 'It rises, because shareholders bear less risk and demand lower returns'), ok: false }, { text: L('Er sinkt, weil jedes Derivat die erwarteten Cash Flows reduziert', 'It falls, because every derivative reduces expected cash flows'), ok: false }] },
    ],

    scenes: [
      {
        id: 'k10s1', title: L('Der passive Kapitalwert', 'The passive NPV'), kind: 'story', minutes: 10,
        blurb: L('Was der Standard-DCF übersieht, und eine Option auf tiefere Zinsen', 'What standard DCF overlooks, and an option on lower rates'),
        params: (R) => ({ I: R.pick([100, 200]), r1: R.pick([0.103, 0.105]), r2: R.pick([0.095, 0.098]) }),
        steps: [
          { t: 'narr', text: L('Investitionsausschuss, Sitzungszimmer «Rendite». Auf dem Tisch drei Projekte, alle mit rotem NPV. Dieter hat sie trotzdem mit Leuchtstift markiert.', 'Investment committee, meeting room "Return". On the table three projects, all with a red NPV. Dieter has highlighted them anyway.') },
          { t: 'say', who: 'dieter', text: L('Ich weiss, ich weiss: negativer NPV heisst nein. Aber mein Bauch sagt ja. Dreimal.', 'I know, I know: negative NPV means no. But my gut says yes. Three times.') },
          { t: 'say', who: 'vera', text: L('Ausnahmsweise hat Ihr Bauch einen Punkt, Herr Wachstum. Der NPV, mit dem Sie rechnen, ist **passiv**. Er tut so, als ob Sie nach dem Investitionsentscheid die Hände in den Schoss legen.', 'For once your gut has a point, Mr Wachstum. The NPV you calculate is **passive**. It pretends you sit on your hands after the investment decision.') },
          {
            t: 'concept', title: L('Das Problem mit dem Standard-DCF', 'The problem with standard DCF'), slide: L('W12 · Folien 3–4', 'W12 · slides 3–4'), unlock: 'expnpv',
            body: L('Der passive DCF nimmt an, dass …\n• das Projekt nur **jetzt** gemacht werden kann,\n• es einmal begonnen **zu Ende geführt** werden muss (kein Abbruch),\n• Grösse und Umfang **fix** sind,\n• es **keine Folgeprojekte** gibt.\nDie Flexibilität, Projekte unterwegs anzupassen, den Zeitpunkt zu wählen oder Folgeprojekte zu starten, heisst **Realoption**. Ihr Wert entsteht durch aktives Management.', 'Passive DCF assumes that …\n• the project can only be taken **now**,\n• once started it must be **carried through to completion** (no abandonment),\n• its scale and scope are **fixed**,\n• there are **no follow-on effects**.\nThe flexibility to alter projects underway, choose the timing or start follow-on projects is called a **real option**. Its value comes from active management.'),
            tex: '\\text{Expanded NPV} = \\text{Passive NPV} + \\text{value of real options}',
          },
          {
            t: 'concept', title: L('Investition = Call', 'Investment = call'), slide: L('W12 · Folie 4', 'W12 · slide 4'), unlock: 'roinvest',
            body: L('Eine Investitionsmöglichkeit ist wie ein **Call**: Der Ausübungspreis sind die Investitionskosten. Wer investiert, bekommt den Barwert der künftigen Cash Flows und zahlt die Kosten.\nBeispiele: **Timing-Option** (warten), **Follow-on-Option** (Wachstum: neue Produkte, neue Technologien), **Output variieren** (Kupfermine schliessen, wenn Kupfer billig ist, öffnen, wenn er teuer ist), **Abbruch**.', 'An investment opportunity is like a **call**: the exercise price is the cost of investment. Investing gives you the PV of future cash flows and you pay the cost.\nExamples: **timing option** (wait), **follow-on options** (growth: new products, new technologies), **vary output** (shut a copper mine when copper is cheap, open it when it is expensive), **abandonment**.'),
          },
          { t: 'say', who: 'vera', text: (p) => L(`Erstes Projekt: risikolos. Kostet ${p.I} Millionen, zahlt in einem Jahr sicher ${n(p.I * 1.1, 0)} Millionen. Frau Kredit finanziert uns zum risikolosen Satz von ${pc(p.r1, 1)}.`, `First project: riskless. It costs ${p.I} million and pays a certain ${n(p.I * 1.1, 0)} million in a year. Ms Kredit finances us at the risk-free rate of ${pc(p.r1, 1)}.`) },
          {
            t: 'num', q: L('Passiver NPV heute (Mio.)?', 'Passive NPV today (m)?'),
            a: (p) => -p.I + (p.I * 1.1) / (1 + p.r1), xp: 6,
            explain: (p) => `$-${p.I} + ${n(p.I * 1.1, 0)}/${n(1 + p.r1, 3)} = ${n(-p.I + (p.I * 1.1) / (1 + p.r1))}$`,
          },
          {
            t: 'num', q: (p) => L(`Einen Monat später sinkt der risikolose Zins auf ${pc(p.r2, 1)}. Passiver NPV dann (gleiche Zahlen, Mio.)?`, `A month later the risk-free rate drops to ${pc(p.r2, 1)}. Passive NPV then (same numbers, m)?`),
            a: (p) => -p.I + (p.I * 1.1) / (1 + p.r2), xp: 6,
            explain: (p) => L(`$-${p.I} + ${n(p.I * 1.1, 0)}/${n(1 + p.r2, 3)} = ${n(-p.I + (p.I * 1.1) / (1 + p.r2))}$. Folie: −0.27 bei 10.3 %, +0.182 bei 9.8 %.`, `$-${p.I} + ${n(p.I * 1.1, 0)}/${n(1 + p.r2, 3)} = ${n(-p.I + (p.I * 1.1) / (1 + p.r2))}$. Slide: −0.27 at 10.3%, +0.182 at 9.8%.`),
          },
          {
            t: 'choice', q: L('Dieter: «Dann verschenken wir das Projekt heute, es hat ja einen negativen NPV.» Was antwortest du?', 'Dieter: "Then let’s give the project away today, it has a negative NPV." What do you answer?'),
            options: [
              { text: L('Nicht verschenken: Fällt der Zins unter 10 %, wird der NPV positiv – diese Möglichkeit hat einen Wert', 'Don’t give it away: if the rate falls below 10%, the NPV turns positive – that possibility has value'), ok: true },
              { text: L('Verschenken: Ein Projekt mit negativem passivem NPV kann keinen positiven Wert haben', 'Give it away: a project with a negative passive NPV cannot have positive value'), ok: false, fb: L('Genau das ist der Denkfehler des passiven DCF. Das Recht zu warten ist eine Option – und Optionen sind nie negativ.', 'That is exactly the fallacy of passive DCF. The right to wait is an option – and options are never negative.') },
              { text: L('Sofort investieren: Der Zins wird ohnehin sinken, also ist der NPV schon heute positiv', 'Invest now: the rate will fall anyway, so the NPV is already positive today'), ok: false, fb: L('Heute investieren heisst, den heutigen Zins zu akzeptieren: NPV negativ. Der Wert liegt im **Warten**.', 'Investing today means accepting today’s rate: NPV negative. The value lies in **waiting**.') },
            ],
          },
          { t: 'say', who: 'vera', text: L('Die Möglichkeit, dass sich die Marktbedingungen ändern, gibt dem Projekt einen positiven **Expanded NPV**. Die nächsten Tage rechnen wir das sauber aus.', 'The possibility that market conditions change gives the project a positive **expanded NPV**. Over the next days we’ll compute it properly.') },
          { t: 'effect', text: L('Passiver und erweiterter NPV unterschieden.', 'Passive and expanded NPV distinguished.'), effect: { trust: 2, xp: 6 } },
        ],
      },

      {
        id: 'k10s2', title: L('Widget 2.0', 'Widget 2.0'), kind: 'story', minutes: 14,
        blurb: L('Follow-on-Option: Die erste Generation lohnt sich nur wegen der zweiten', 'Follow-on option: the first generation only pays because of the second'),
        params: (R) => ({ s: R.pick([0.3, 0.35, 0.4]), r: R.pick([0.08, 0.1]) }),
        steps: [
          { t: 'narr', text: L('Frau Präzis legt einen Prototyp auf den Tisch: das **Smart-Widget**, erste Generation. Es piept, wenn man es falsch einbaut. Leider auch, wenn man es richtig einbaut.', 'Ms Präzis puts a prototype on the table: the **smart widget**, first generation. It beeps when installed wrongly. Unfortunately also when installed correctly.') },
          { t: 'say', who: 'praezis', text: L('Die erste Generation ist ein Lernprojekt. Die zweite, in drei Jahren, wäre das eigentliche Geschäft. Ohne die erste können wir die zweite aber nicht bauen.', 'The first generation is a learning project. The second, in three years, would be the real business. But without the first we cannot build the second.') },
          {
            t: 'table', xp: 8, q: L('Erwartete Cash Flows (Stand heute, Mio., Kapitalkosten 20 %). Berechne die NPVs wie auf der Folie.', 'Expected cash flows (as of today, m, cost of capital 20%). Compute the NPVs as on the slide.'),
            cols: ['', L('Cash Flows', 'Cash flows'), L('NPV @ 20 % (Mio.)', 'NPV @ 20% (m)')],
            rows: [
              { label: L('1. Generation (Jahr 0–5)', '1st generation (years 0–5)'), cells: ['−450, 60, 59, 195, 310, 125', { a: -450 + 60 / 1.2 + 59 / 1.44 + 195 / 1.728 + 310 / 1.2 ** 4 + 125 / 1.2 ** 5 }] },
              { label: L('2. Generation, Wert in Jahr 3', '2nd generation, value at year 3'), cells: ['−900; 120, 118, 390, 620, 250', { a: -900 + 120 / 1.2 + 118 / 1.44 + 390 / 1.728 + 620 / 1.2 ** 4 + 250 / 1.2 ** 5 }] },
            ],
            explain: L('1. Generation: −46.45. 2. Generation in Jahr 3: Barwert der CF aus Jahr 4–8 = 807.1, NPV = −900 + 807.1 = −92.90.', '1st generation: −46.45. 2nd generation at year 3: PV of CF in years 4–8 = 807.1, NPV = −900 + 807.1 = −92.90.'),
          },
          { t: 'say', who: 'dieter', text: L('Zwei negative NPVs. Selbst ich sehe, dass das nicht gut aussieht.', 'Two negative NPVs. Even I can see that doesn’t look good.') },
          {
            t: 'concept', title: L('Die Follow-on-Option', 'The follow-on option'), slide: L('W12 · Folien 7–8', 'W12 · slides 7–8'), unlock: 'followon',
            body: L('Der NPV der 2. Generation ist **erwartet** negativ, aber sehr unsicher – er hängt von den Marktbedingungen in drei Jahren ab. Strategie: investieren, **wenn** der NPV in Jahr 3 positiv ist, sonst nicht. Das ist ein **Call** mit Laufzeit 3 Jahre.\n• **Ausübungspreis:** die Investition, $K = 900$ (als sicher angenommen).\n• **Basiswert:** der **Bruttowert** der 2. Generation, also die Cash Flows aus Jahr 4–8. Heute: diese Cash Flows bis heute abgezinst, $V$ – so viel bekäme man, wenn man die Rechte daran heute verkaufte.\n• Auszahlung in Jahr 3: $\\max[0, V_3 - 900]$. Bewertet mit Black-Scholes, $V$ statt $S$.', 'The NPV of the 2nd generation is **expected** to be negative, but highly uncertain – it depends on market conditions in three years. Strategy: invest **if** the NPV at year 3 is positive, otherwise not. That is a **call** with 3 years to maturity.\n• **Exercise price:** the investment, $K = 900$ (assumed certain).\n• **Underlying:** the **gross value** of the 2nd generation, i.e. the cash flows from years 4–8. Today: these cash flows discounted to today, $V$ – what you would get if you sold the rights to them today.\n• Payoff at year 3: $\\max[0, V_3 - 900]$. Valued with Black-Scholes, $V$ instead of $S$.'),
            tex: 'C(V,\\; K = 900,\\; t = 3,\\; r,\\; \\sigma)',
          },
          {
            t: 'num', q: L('Bruttowert der 2. Generation **heute** (Mio.)?', 'Gross value of the 2nd generation **today** (m)?'), a: FO_V, xp: 6,
            hints: [L('Der Barwert der Cash Flows in Jahr 3 (ohne die Investition von 900) steht in der Erklärung zur Tabelle oben: 807.1.', 'The PV of the cash flows at year 3 (without the investment of 900) is in the explanation of the table above: 807.1.'), L('Drei Jahre mit den Kapitalkosten von 20 % abzinsen: $V = PV_3/1.2^3$.', 'Discount three years at the 20% cost of capital: $V = PV_3/1.2^3$.')],
            mistakes: [{ a: 807.1 - 900, fb: L('Das ist der NPV in Jahr 3. Der Basiswert ist der **Bruttowert** ohne die Investition, auf heute abgezinst.', 'That is the NPV at year 3. The underlying is the **gross value** without the investment, discounted to today.') }],
            explain: '$807.1/1.728 = 467.07$',
          },
          {
            t: 'num', q: (p) => L(`Risikoloser Zins $r = ${pc(p.r)}$ p. a. Barwert des Ausübungspreises (Mio.)?`, `Risk-free rate $r = ${pc(p.r)}$ p.a. Present value of the exercise price (m)?`),
            hints: [L('Ausübungspreis ist die Investition von 900, fällig in 3 Jahren.', 'The exercise price is the investment of 900, due in 3 years.'), L('$PV(K) = K/(1 + r)^t$', '$PV(K) = K/(1 + r)^t$')],
            mistakes: [{ a: 900 / 1.2 ** 3, fb: L('Die Investition gilt als sicher, darum wird sie mit dem **risikolosen** Zins abgezinst, nicht mit 20 %.', 'The investment is treated as certain, so discount it at the **risk-free** rate, not at 20%.') }],
            a: (p) => 900 / (1 + p.r) ** 3, xp: 4, explain: (p) => `$900/${n(1 + p.r)}^3 = ${n(900 / (1 + p.r) ** 3)}$`,
          },
          {
            t: 'num', q: (p) => L(`$\\sigma = ${pc(p.s)}$. Berechne $d_1$.`, `$\\sigma = ${pc(p.s)}$. Compute $d_1$.`),
            a: (p) => fo(p).d1, dec: 3, tol: { abs: 0.01 }, xp: 8,
            explain: (p) => { const o = fo(p); return `$\\sigma\\sqrt{3} = ${n(o.v, 4)}$; $d_1 = \\frac{\\ln(467.07/${n(o.PV)})}{${n(o.v, 4)}} + \\frac{${n(o.v, 4)}}{2} = ${n(o.d1, 3)}$, $d_2 = ${n(o.d2, 3)}$`; },
          },
          {
            t: 'num', q: L('Wert der Follow-on-Option (Mio.)?', 'Value of the follow-on option (m)?'),
            a: (p) => fo(p).C, tol: { rel: 0.01 }, xp: 10,
            explain: (p) => { const o = fo(p); return L(`$N(d_1) = ${n(o.N1, 4)}$, $N(d_2) = ${n(o.N2, 4)}$; $C = ${n(o.N1, 4)} \\times 467.07 - ${n(o.N2, 4)} \\times ${n(o.PV)} = ${n(o.C)}$. Folie ($r = 10\\%$, $\\sigma = 35\\%$): 55.10.`, `$N(d_1) = ${n(o.N1, 4)}$, $N(d_2) = ${n(o.N2, 4)}$; $C = ${n(o.N1, 4)} \\times 467.07 - ${n(o.N2, 4)} \\times ${n(o.PV)} = ${n(o.C)}$. Slide ($r = 10\\%$, $\\sigma = 35\\%$): 55.10.`); },
          },
          {
            t: 'num', q: L('Expanded NPV der 1. Generation?', 'Expanded NPV of the 1st generation?'),
            a: (p) => fo(p).exp, tol: { rel: 0.03, abs: 0.6 }, xp: 8,
            explain: (p) => L(`$-46.45 + ${n(fo(p).C)} = ${n(fo(p).exp)}$. ${fo(p).exp > 0 ? 'Die Follow-on-Option macht die erste Generation lohnend.' : 'Bei diesen Parametern reicht die Option nicht ganz.'}`, `$-46.45 + ${n(fo(p).C)} = ${n(fo(p).exp)}$. ${fo(p).exp > 0 ? 'The follow-on option makes the first generation worthwhile.' : 'With these parameters the option is not quite enough.'}`),
          },
          {
            t: 'choice', q: L('Die Volatilität des Markts für Smart-Widgets steigt. Was passiert mit dem Expanded NPV der 1. Generation?', 'The volatility of the smart-widget market rises. What happens to the expanded NPV of the 1st generation?'),
            options: [
              { text: L('Er steigt: Die Follow-on-Option wird wertvoller, der passive NPV bleibt gleich', 'It rises: the follow-on option becomes more valuable, the passive NPV stays the same'), ok: true },
              { text: L('Er sinkt: Mehr Unsicherheit erhöht den Diskontsatz und senkt alle Barwerte', 'It falls: more uncertainty raises the discount rate and lowers all present values'), ok: false, fb: L('Beim passiven DCF würde man so denken. Die Option profitiert aber von Volatilität: Unten investiert man einfach nicht.', 'That is how passive DCF thinks. But the option benefits from volatility: in the bad case you simply don’t invest.') },
              { text: L('Er bleibt gleich: Volatilität beeinflusst nur Finanzoptionen, nicht Realoptionen', 'It stays the same: volatility only affects financial options, not real options'), ok: false, fb: L('Die Bewertung ist dieselbe wie bei Finanzoptionen – inklusive der Rolle von $\\sigma$.', 'The valuation is the same as for financial options – including the role of $\\sigma$.') },
            ],
          },
          { t: 'say', who: 'praezis', text: L('Also bauen wir die erste Generation, auch wenn sie piept. Sie ist die Eintrittskarte.', 'So we build the first generation, even if it beeps. It is the admission ticket.') },
          { t: 'effect', text: L('Follow-on-Option bewertet.', 'Follow-on option valued.'), effect: { value: 4, trust: 2, xp: 8 } },
        ],
      },

      {
        id: 'k10s3', title: L('Dieters Ölfeld', 'Dieter’s oil field'), kind: 'story', minutes: 14,
        blurb: L('Passiver NPV im Baum, DCF gegen risikoneutral, Option zu warten', 'Passive NPV in the tree, DCF versus risk-neutral, option to wait'),
        params: (R) => ({ I: R.pick([102, 104, 106]) }),
        steps: [
          { t: 'narr', text: L('Dieter kommt aus einem Gespräch mit einem Rohstoffhändler. Hajus Kunststoff-Widgets brauchen Öl, und Dieter will «die ganze Wertschöpfungskette». Konkret: eine einjährige Pacht auf ein Ölfeld.', 'Dieter comes out of a meeting with a commodities trader. Haju’s plastic widgets need oil, and Dieter wants "the entire value chain". Specifically: a one-year lease on an oil field.') },
          { t: 'say', who: 'vera', text: L('Das ist fast eins zu eins das Lehrbuchbeispiel von Trigeorgis. Gut, dann rechnen wir es durch.', 'That is almost exactly Trigeorgis’ textbook example. Good, then let’s work through it.') },
          {
            t: 'concept', title: L('Der Basisfall', 'The base case'), slide: L('W12 · Folien 9–10', 'W12 · slides 9–10'), unlock: 'roq',
            body: (p) => L(`Förderung 5 Mio. Fass. Risikoloser Zins 8 %, Kapitalkosten 20 %. Bruttowert heute $V_0 = 100$ (Ölpreis 20). In jedem Jahr steigt der Wert mit echter Wahrscheinlichkeit $p = 0.5$ um den Faktor $u = 1.8$ oder fällt auf $d = 0.6$: Jahr 1: 180 oder 60; Jahr 2: 324, 108 oder 36.\nWer heute ${p.I} investiert, fördert in Jahr 1 und verkauft zum dann geltenden Preis.`, `Production 5 m barrels. Risk-free rate 8%, cost of capital 20%. Gross value today $V_0 = 100$ (oil price 20). Each year the value rises with true probability $p = 0.5$ by the factor $u = 1.8$ or falls to $d = 0.6$: year 1: 180 or 60; year 2: 324, 108 or 36.\nInvesting ${p.I} today, you extract in year 1 and sell at the prevailing price.`),
            tex: 'q = \\frac{1.08 - 0.6}{1.8 - 0.6} = 0.4',
          },
          {
            t: 'num', q: L('Kontrolle: Erwartete Rendite auf Öl mit den **echten** Wahrscheinlichkeiten (in %)?', 'Check: expected return on oil with the **true** probabilities (in %)?'),
            a: 20, unit: '%', xp: 4, explain: '$(0.5 \\times 180 + 0.5 \\times 60)/100 - 1 = 20\\%$ = Kapitalkosten ✓',
          },
          {
            t: 'table', xp: 10, q: L('Passiver NPV der Pacht (Mio.) auf zwei Wegen.', 'Passive NPV of the lease (m) in two ways.'),
            cols: [L('Methode', 'Method'), L('Gewichte', 'Weights'), L('Satz', 'Rate'), 'NPV'],
            rows: (p) => [
              { label: 'DCF', cells: ['0.5 / 0.5', '20 %', { a: -p.I + (0.5 * 180 + 0.5 * 60) / 1.2 }] },
              { label: L('Risikoneutral', 'Risk-neutral'), cells: ['0.4 / 0.6', '8 %', { a: -p.I + (0.4 * 180 + 0.6 * 60) / 1.08 }] },
            ],
            explain: (p) => L(`DCF: $-${p.I} + \\frac{0.5 \\times 180 + 0.5 \\times 60}{1.2} = ${n(100 - p.I)}$ · risikoneutral: $-${p.I} + \\frac{0.4 \\times 180 + 0.6 \\times 60}{1.08} = ${n(100 - p.I)}$`, `DCF: $-${p.I} + \\frac{0.5 \\times 180 + 0.5 \\times 60}{1.2} = ${n(100 - p.I)}$ · risk-neutral: $-${p.I} + \\frac{0.4 \\times 180 + 0.6 \\times 60}{1.08} = ${n(100 - p.I)}$`),
          },
          { t: 'say', who: 'dieter', text: L('Zweimal dasselbe Resultat, zweimal negativ. Und jetzt?', 'The same result twice, negative twice. Now what?') },
          {
            t: 'concept', title: L('Die Option zu warten', 'The option to wait'), slide: L('W12 · Folie 11', 'W12 · slide 11'), unlock: 'rotypes',
            body: (p) => L(`Die Pacht erlaubt, mit der Investition **bis Jahr 1** zu warten. Dann kostet sie $${p.I} \\times 1.08 = ${n(p.I * 1.08)}$. In Jahr 1 sieht man den Ölpreis und investiert nur, wenn es sich lohnt: Auszahlung $\\max[0, V_1 - ${n(p.I * 1.08)}]$.\nWert der Option = Expanded NPV − Passive NPV.`, `The lease allows you to wait with the investment **until year 1**. Then it costs $${p.I} \\times 1.08 = ${n(p.I * 1.08)}$. In year 1 you see the oil price and invest only if worthwhile: payoff $\\max[0, V_1 - ${n(p.I * 1.08)}]$.\nOption value = expanded NPV − passive NPV.`),
          },
          {
            t: 'table', xp: 10, q: L('NPV in Jahr 1, wenn man wartet.', 'NPV at year 1 if you wait.'),
            cols: [L('Ölpreis', 'Oil price'), 'q', L('Investieren', 'Invest'), L('Nicht investieren', 'Don’t invest'), 'Max'],
            rows: (p) => { const o = oil(p); return [
              { label: L('oben', 'up'), cells: ['0.4', { a: 180 - o.I1 }, '0', { a: o.waitU }] },
              { label: L('unten', 'down'), cells: ['0.6', { a: 60 - o.I1 }, '0', { a: o.waitD }] },
            ]; },
            explain: (p) => { const o = oil(p); return L(`Oben $180 - ${n(o.I1)} = ${n(180 - o.I1)}$, unten $60 - ${n(o.I1)} = ${n(60 - o.I1)}$ → nicht investieren.`, `Up $180 - ${n(o.I1)} = ${n(180 - o.I1)}$, down $60 - ${n(o.I1)} = ${n(60 - o.I1)}$ → don’t invest.`); },
          },
          {
            t: 'num', q: L('Expanded NPV mit Option zu warten (heute)?', 'Expanded NPV with the option to wait (today)?'),
            a: (p) => oil(p).waitExp, xp: 8,
            mistakes: [{ a: (p) => 0.5 * oil(p).waitU / 1.2, fb: L('Für Optionen nicht mit echten Wahrscheinlichkeiten und 20 % rechnen: $q = 0.4$ und $r_f = 8\\%$.', 'For options don’t use true probabilities and 20%: use $q = 0.4$ and $r_f = 8\\%$.') }],
            explain: (p) => `$\\frac{0.4 \\times ${n(oil(p).waitU)} + 0.6 \\times 0}{1.08} = ${n(oil(p).waitExp)}$`,
          },
          {
            t: 'num', q: L('Wert der Option zu warten?', 'Value of the option to wait?'),
            a: (p) => oil(p).wait, xp: 8,
            explain: (p) => { const o = oil(p); return L(`$${n(o.waitExp)} - (${n(o.passive)}) = ${n(o.wait)}$. Direkt: Ersparnis im Down-Zustand $${n(o.I1 - 60)}$ → $${n(o.I1 - 60)} \\times 0.6/1.08 = ${n(((o.I1 - 60) * 0.6) / 1.08)}$. Folie (I = 104): 29.07.`, `$${n(o.waitExp)} - (${n(o.passive)}) = ${n(o.wait)}$. Directly: saving in the down state $${n(o.I1 - 60)}$ → $${n(o.I1 - 60)} \\times 0.6/1.08 = ${n(((o.I1 - 60) * 0.6) / 1.08)}$. Slide (I = 104): 29.07.`); },
          },
          { t: 'say', who: 'vera', text: L('Warten kostet uns die Zinsen auf die Investition, aber es kauft uns das Recht, im schlechten Fall nicht zu investieren. Das ist hier viel mehr wert.', 'Waiting costs us the interest on the investment, but it buys us the right not to invest in the bad case. Here that is worth a lot more.') },
          { t: 'effect', text: L('Timing-Option im Baum bewertet.', 'Timing option valued in the tree.'), effect: { value: 3, trust: 2, xp: 8 } },
        ],
      },

      {
        id: 'k10s4', title: L('Ausbauen, aussteigen, pausieren', 'Expand, abandon, pause'), kind: 'story', minutes: 14,
        blurb: L('Expansions-, Abbruch- sowie Schliessen-und-Öffnen-Option', 'Expansion, abandonment and close-and-open options'),
        params: (R) => ({ I: 104, E: R.pick([36, 40, 44]), A: R.pick([68, 72, 75]) }),
        steps: [
          { t: 'narr', text: L('Am nächsten Morgen hat der Rohstoffhändler einen neuen Vertragsentwurf geschickt. Diesmal mit Zusatzklauseln: Ausbau, Ausstieg, Pause. Dieter findet, das klinge wie ein Fitnessabo.', 'The next morning the commodities trader has sent a new draft contract. This time with extra clauses: expansion, exit, pause. Dieter thinks it sounds like a gym membership.') },
          {
            t: 'concept', title: L('Option zum Ausbau', 'Option to expand'), slide: L('W12 · Folie 12', 'W12 · slide 12'),
            body: (p) => L(`Investiert Haju heute (104), kann sie die Produktion in einem Jahr für Kosten von **${p.E}** um 50 % ausbauen. Der Ausbau bringt 50 % des Werts: oben 90, unten 30. In jedem Knoten das Maximum von «ausbauen» und «nicht ausbauen».`, `If Haju invests today (104), it can expand production by 50% in one year at a cost of **${p.E}**. Expansion brings 50% of the value: 90 up, 30 down. At every node take the maximum of "expand" and "don’t expand".`),
          },
          {
            t: 'table', xp: 10, q: L('Wert in Jahr 1 mit Ausbauoption.', 'Value at year 1 with the expansion option.'),
            cols: [L('Zustand', 'State'), L('Ausbauen', 'Expand'), L('Nicht ausbauen', 'Don’t expand'), 'Max'],
            rows: (p) => { const o = oil(p); return [
              { label: L('oben', 'up'), cells: [{ a: 180 + 90 - p.E }, '180', { a: o.expU }] },
              { label: L('unten', 'down'), cells: [{ a: 60 + 30 - p.E }, '60', { a: o.expD }] },
            ]; },
          },
          {
            t: 'num', q: L('Wert der Option zum Ausbau?', 'Value of the option to expand?'),
            a: (p) => oil(p).expand, xp: 8,
            explain: (p) => { const o = oil(p); return L(`Expanded NPV $= -104 + \\frac{0.4 \\times ${n(o.expU)} + 0.6 \\times ${n(o.expD)}}{1.08} = ${n(o.expExp)}$ → Option $= ${n(o.expExp)} - (-4) = ${n(o.expand)}$. Folie (Kosten 40): 18.5.`, `Expanded NPV $= -104 + \\frac{0.4 \\times ${n(o.expU)} + 0.6 \\times ${n(o.expD)}}{1.08} = ${n(o.expExp)}$ → option $= ${n(o.expExp)} - (-4) = ${n(o.expand)}$. Slide (cost 40): 18.5.`); },
          },
          {
            t: 'concept', title: L('Option zum Abbruch', 'Option to abandon'), slide: L('W12 · Folie 13', 'W12 · slide 13'),
            body: (p) => L(`Statt auszubauen kann Haju das Projekt nach einem Jahr gegen einen **Liquidationswert von ${p.A}** aufgeben. Das ist ein **Put** auf den Projektwert. Im Knoten: $\\max[${p.A}, V_1]$.`, `Instead of expanding, Haju can give up the project after one year in exchange for a **salvage value of ${p.A}**. That is a **put** on the project value. At the node: $\\max[${p.A}, V_1]$.`),
          },
          {
            t: 'num', q: L('Wert der Abbruchoption?', 'Value of the abandonment option?'),
            a: (p) => oil(p).aband, xp: 8,
            mistakes: [{ a: (p) => ((p.A - 60) * 0.4) / 1.08, fb: L('Abgebrochen wird im **Down**-Zustand – dort gilt $1 - q = 0.6$.', 'You abandon in the **down** state – where $1 - q = 0.6$ applies.') }],
            explain: (p) => { const o = oil(p); return L(`Direkt: Ersparnis unten $${p.A} - 60 = ${p.A - 60}$ → $${p.A - 60} \\times 0.6/1.08 = ${n(o.aband)}$. Indirekt: $-104 + \\frac{0.4 \\times 180 + 0.6 \\times ${p.A}}{1.08} = ${n(o.abExp)}$, minus $(-4)$. Folie (72): 6.67.`, `Directly: saving down $${p.A} - 60 = ${p.A - 60}$ → $${p.A - 60} \\times 0.6/1.08 = ${n(o.aband)}$. Indirectly: $-104 + \\frac{0.4 \\times 180 + 0.6 \\times ${p.A}}{1.08} = ${n(o.abExp)}$, minus $(-4)$. Slide (72): 6.67.`); },
          },
          {
            t: 'choice', q: L('Welche Zuordnung stimmt?', 'Which mapping is correct?'),
            options: [
              { text: L('Warten und Ausbauen sind Calls, Abbruch ist ein Put', 'Waiting and expanding are calls, abandoning is a put'), ok: true },
              { text: L('Warten ist ein Put, Ausbauen und Abbruch sind Calls', 'Waiting is a put, expanding and abandoning are calls'), ok: false, fb: L('Warten heisst: später **kaufen** können (Call). Abbrechen heisst: **verkaufen** können (Put).', 'Waiting means being able to **buy** later (call). Abandoning means being able to **sell** (put).') },
              { text: L('Alle drei sind Puts, weil sie Verluste begrenzen', 'All three are puts because they limit losses'), ok: false, fb: L('Begrenzte Verluste haben alle Optionen. Entscheidend ist, ob man kauft (Call) oder verkauft (Put).', 'All options limit losses. What matters is whether you buy (call) or sell (put).') },
            ],
          },
          {
            t: 'concept', title: L('Schliessen und Öffnen', 'Close and open'), slide: L('W12 · Folie 14', 'W12 · slide 14'),
            body: L('Variante: Haju kann den Brunnen in Jahr 1 **und** in Jahr 2 öffnen und je 5 Fass fördern, wenn sie $104 \\times 1.08^t$ bezahlt. Passiv (immer fördern, mit DCF): $-104 + 120/1.2 - 104 + 144/1.2^2 = -8$.\nMit Option öffnet man nur dort, wo es sich lohnt: in Jahr 1 oben (180 > 112.32) und in Jahr 2 nur ganz oben (324 > 121.31).', 'Variant: Haju can open the well in year 1 **and** in year 2 and extract 5 barrels each time by paying $104 \\times 1.08^t$. Passive (always extract, with DCF): $-104 + 120/1.2 - 104 + 144/1.2^2 = -8$.\nWith the option you only open where it pays: in year 1 up (180 > 112.32) and in year 2 only at the very top (324 > 121.31).'),
            tex: 'NPV_{exp} = \\frac{(180 - 112.32) \\times 0.4}{1.08} + \\frac{(324 - 121.31) \\times 0.4^2}{1.08^2}',
          },
          {
            t: 'num', q: L('Expanded NPV mit Schliessen und Öffnen?', 'Expanded NPV with close and open?'),
            a: (67.68 * 0.4) / 1.08 + ((324 - 104 * 1.08 ** 2) * 0.16) / 1.08 ** 2, xp: 10,
            mistakes: [{ a: (67.68 * 0.4) / 1.08, fb: L('Auch in Jahr 2 gibt es eine Chance: den Knoten 324 mit Wahrscheinlichkeit $q^2 = 0.16$.', 'There is also a chance in year 2: the node 324 with probability $q^2 = 0.16$.') }],
            explain: L('$25.07 + 202.69 \\times 0.16/1.1664 = 25.07 + 27.80 = 52.87$. Wert der Option: $52.87 - (-8) = 60.87$.', '$25.07 + 202.69 \\times 0.16/1.1664 = 25.07 + 27.80 = 52.87$. Option value: $52.87 - (-8) = 60.87$.'),
          },
          { t: 'say', who: 'dieter', text: L('Das Fitnessabo, bei dem man nur zahlt, wenn man hingeht. Unterschreiben!', 'The gym membership where you only pay when you go. Sign it!') },
          { t: 'effect', text: L('Expansions-, Abbruch- und Schliessoptionen bewertet.', 'Expansion, abandonment and closing options valued.'), effect: { value: 4, trust: 2, xp: 8 } },
        ],
      },

      {
        id: 'k10s5', title: L('Warum nicht einfach DCF?', 'Why not just DCF?'), kind: 'story', minutes: 9,
        blurb: L('Das Beta eines Calls schwankt – darum risikoneutral bewerten', 'The beta of a call fluctuates – hence value risk-neutrally'),
        steps: [
          { t: 'say', who: 'praezis', text: L('Ich verstehe etwas nicht. Für alle Projekte nehmen wir einen Kapitalkostensatz. Warum für die Optionen plötzlich nicht? Ich will einen Satz. Einen. Präzise.', 'I don’t understand something. For all projects we use one cost of capital. Why suddenly not for options? I want one rate. One. Precise.') },
          {
            t: 'concept', title: L('Der Diskontsatz einer Option ändert sich', 'An option’s discount rate changes'), slide: L('W12 · Folien 15–16', 'W12 · slides 15–16'), unlock: 'betacall',
            body: L('Optionen im Geld sind sicherer als Optionen aus dem Geld: Der implizite Hebel ist kleiner. Das Beta eines Calls ist seine **Elastizität** mal das Beta des Basiswerts – und hängt vom Wert des Basiswerts und der Restlaufzeit ab.\nFolie ($K = 1800$, $r = 7.5\\%$, $\\sigma = 37.5\\%$, $\\beta_s = 1$, $t = 1$): Bei $S = 900$ ist $\\beta_c = 6.91$, bei 1800 ist es 3.57, bei 10 000 nur noch 1.20. Mit $t = 100$ ist es überall 1.', 'In-the-money options are safer than out-of-the-money options: the implicit leverage is smaller. A call’s beta is its **elasticity** times the beta of the underlying – and depends on the value of the underlying and the time to maturity.\nSlide ($K = 1800$, $r = 7.5\\%$, $\\sigma = 37.5\\%$, $\\beta_s = 1$, $t = 1$): at $S = 900$, $\\beta_c = 6.91$; at 1800 it is 3.57; at 10,000 only 1.20. With $t = 100$ it is 1 everywhere.'),
            tex: '\\beta_c = \\frac{S}{C}\\,\\Delta\\,\\beta_s = \\frac{S}{C}\\,N(d_1)\\,\\beta_s',
          },
          {
            t: 'num', q: L('Ein Call kostet 12, die Aktie 100, $N(d_1) = 0.6$, $\\beta_s = 1.2$. Beta des Calls?', 'A call costs 12, the stock 100, $N(d_1) = 0.6$, $\\beta_s = 1.2$. Beta of the call?'),
            a: (100 / 12) * 0.6 * 1.2, xp: 6, explain: '$\\frac{100}{12} \\times 0.6 \\times 1.2 = 6$',
          },
          {
            t: 'num', q: L('Mit $r_f = 2\\%$ und Marktprämie 5 %: Welche Rendite müsste man laut CAPM für diesen Call heute ansetzen (in %)?', 'With $r_f = 2\\%$ and a market premium of 5%: what return would the CAPM require for this call today (in %)?'),
            a: 32, unit: '%', xp: 6, explain: L('$2\\% + 6 \\times 5\\% = 32\\%$ – und nächste Woche, wenn die Aktie gestiegen ist, wieder ein anderer Satz.', '$2\\% + 6 \\times 5\\% = 32\\%$ – and next week, once the stock has moved, a different rate again.'),
          },
          {
            t: 'choice', q: L('Was folgt daraus für die Bewertung von Realoptionen?', 'What follows for valuing real options?'),
            options: [
              { text: L('Mit DCF müsste man den Satz jede Periode anpassen; risikoneutral bewerten umgeht das', 'With DCF you would have to adjust the rate every period; risk-neutral valuation sidesteps this'), ok: true },
              { text: L('Man nimmt den Kapitalkostensatz des Projekts plus einen festen Zuschlag für den Hebel', 'Use the project’s cost of capital plus a fixed mark-up for leverage'), ok: false, fb: L('Der Hebel ist nicht fest – er ändert sich mit jedem Kursschritt und mit der Zeit.', 'The leverage is not fixed – it changes with every price move and over time.') },
              { text: L('Man nimmt den risikolosen Zins mit den echten Wahrscheinlichkeiten', 'Use the risk-free rate with the true probabilities'), ok: false, fb: L('Den risikolosen Zins nur zusammen mit den **risikoneutralen** Wahrscheinlichkeiten $q$.', 'The risk-free rate only together with the **risk-neutral** probabilities $q$.') },
            ],
          },
          { t: 'say', who: 'vera', text: L('Die Optionsbewertung verwandelt alles in eine parallele risikoneutrale Welt. Dort gibt es genau einen Satz, Frau Präzis: $r_f$.', 'Option pricing transforms everything into a parallel risk-neutral world. There is exactly one rate there, Ms Präzis: $r_f$.') },
          { t: 'say', who: 'praezis', text: L('Ein Satz. Endlich. Ich nehme die Parallelwelt.', 'One rate. Finally. I’ll take the parallel world.') },
          { t: 'effect', text: L('Verstanden, warum DCF bei Optionen versagt.', 'Understood why DCF fails for options.'), effect: { trust: 2, xp: 6 } },
        ],
      },

      {
        id: 'k10s6', title: L('Kurt will alles absichern', 'Kurt wants to hedge everything'), kind: 'story', minutes: 13,
        blurb: L('Risikokategorien, Instrumente, Hedging mit Forwards hat NPV null', 'Risk categories, instruments, hedging with forwards has zero NPV'),
        steps: [
          { t: 'narr', text: L('Kurt ist aus den Ferien zurück, braungebrannt und besorgt. Er hat eine Liste mit 47 Risiken mitgebracht. Nummer 1: «Widget-Input wird teurer». Nummer 47: «Sonnenbrand».', 'Kurt is back from holiday, tanned and worried. He has brought a list of 47 risks. Number 1: "widget input becomes more expensive". Number 47: "sunburn".') },
          { t: 'say', who: 'kurt', text: L('Wir glätten alles. Gewinne, Cash Flows, meine Laune. Dora hat mir die Instrumente schon reserviert.', 'We smooth everything. Earnings, cash flows, my mood. Dora has already reserved the instruments for me.') },
          {
            t: 'concept', title: L('Risiken und wie man sie managt', 'Risks and how to manage them'), slide: L('W12 · Folien 21–27', 'W12 · slides 21–27'), unlock: 'riskcat',
            body: L('**Kategorien:** Markt (Finanzierung, Währung, Rohstoffe), Ereignisse (Katastrophen, Steuern, Regulierung), kommerziell (Scheitern von Strategien und Projekten, Konkurrenz). In der Umfrage (Servaes, Tamayo, Tufano 2009) sorgen sich CFOs am meisten um Währungsrisiken (53 %) und strategische Risiken (47 %).\n**Wege:** Versicherung, Derivate, Preisgestaltung gegenüber Lieferanten und Kunden, operative Flexibilität, interne Prozesse, Cash.\n**Wahrgenommener Nutzen:** weniger volatile Gewinne bzw. Cash Flows – dadurch tiefere erwartete Distress-Kosten und weniger externe Finanzierung –, mehr Transparenz, Steuerersparnis bei progressiven Steuern. **Kosten:** Produkte (z. B. Versicherungsprämien), Personal.', '**Categories:** market (financing, currency, commodities), events (catastrophes, tax, regulation), commercial (failure of strategies and projects, competitors). In the survey (Servaes, Tamayo, Tufano 2009) CFOs worry most about foreign exchange risk (53%) and strategic risk (47%).\n**Ways:** insurance, derivatives, pricing towards suppliers and customers, operational flexibility, internal processes, cash.\n**Perceived benefits:** less volatile earnings or cash flows – hence lower expected distress costs and less external financing –, more transparency, tax savings under progressive taxes. **Costs:** products (e.g. insurance premiums), staff.'),
          },
          {
            t: 'choice', q: L('In welche Kategorie gehört das Risiko «Ein Konkurrent bringt ein günstigeres Widget auf den Markt»?', 'Which category does the risk "a competitor launches a cheaper widget" belong to?'),
            options: [
              { text: L('Kommerziell', 'Commercial'), ok: true },
              { text: L('Markt', 'Market'), ok: false, fb: L('Marktrisiken sind Finanzierung, Währung und Rohstoffe.', 'Market risks are financing, currency and commodities.') },
              { text: L('Ereignis', 'Event'), ok: false, fb: L('Ereignisse sind Katastrophen, Steuern und Regulierung.', 'Events are catastrophes, tax and regulation.') },
            ],
          },
          {
            t: 'concept', title: L('Das Widget-Werk', 'The widget plant'), slide: L('W12 · Folien 34–35', 'W12 · slides 34–35'),
            body: L('Neues Werk: Capex 200, Bauzeit 1 Jahr, Lebensdauer 1 Jahr, kein Restwert, Kapazität 1000 Stück. Verkaufspreis in einem Jahr fix 2.5. Pro Widget braucht es eine Einheit **Widget-Input**: heute 2, in einem Jahr 3 (up) oder 1 (down).\nVolle Produktion: up $1000 \\times (2.5 - 3) = -500$, down $1000 \\times (2.5 - 1) = +1500$.\nRisikoloser Zins 10 %, risikoneutrale Wahrscheinlichkeit des Up-Zustands **0.6**.', 'New plant: capex 200, 1 year to build, 1-year life, no scrap value, capacity 1,000 units. Selling price in one year fixed at 2.5. Each widget needs one unit of **widget input**: 2 today, in a year 3 (up) or 1 (down).\nFull production: up $1000 \\times (2.5 - 3) = -500$, down $1000 \\times (2.5 - 1) = +1500$.\nRisk-free rate 10%, risk-neutral probability of the up state **0.6**.'),
          },
          {
            t: 'num', q: L('NPV des Werks **ohne** Hedge?', 'NPV of the plant **without** a hedge?'),
            a: -200 + (0.6 * -500 + 0.4 * 1500) / 1.1, xp: 8,
            mistakes: [{ a: -200 + (0.4 * -500 + 0.6 * 1500) / 1.1, fb: L('0.6 ist die Wahrscheinlichkeit des **Up**-Zustands (Input 3, CF −500).', '0.6 is the probability of the **up** state (input 3, CF −500).') }],
            explain: '$-200 + \\frac{0.6 \\times (-500) + 0.4 \\times 1500}{1.1} = 72.72$',
          },
          {
            t: 'num', q: L('Kurt kauft einen Forward auf den Input. Forward-Preis = Spot × (1 + r)?', 'Kurt buys a forward on the input. Forward price = spot × (1 + r)?'),
            a: 2.2, xp: 4, explain: '$2 \\times 1.1 = 2.2$',
          },
          {
            t: 'num', q: L('Cash Flow in Jahr 1 mit Hedge (in beiden Zuständen)?', 'Cash flow at year 1 with the hedge (in both states)?'),
            a: 300, dec: 0, xp: 6, explain: '$1000 \\times (2.5 - 2.2) = 300$',
          },
          {
            t: 'num', q: L('NPV des Werks **mit** Hedge?', 'NPV of the plant **with** the hedge?'),
            a: -200 + 300 / 1.1, xp: 6, explain: L('$-200 + 300/1.1 = 72.72$ – genau gleich wie ohne Hedge.', '$-200 + 300/1.1 = 72.72$ – exactly the same as without the hedge.'),
          },
          {
            t: 'concept', title: L('Ein allgemeines Prinzip', 'A general principle'), slide: L('W12 · Folie 36', 'W12 · slide 36'), unlock: 'hedgenpv',
            body: L('Warum kein Mehrwert? Der Kauf eines Derivats zu Marktpreisen ist eine **Transaktion mit NPV null**, und das Derivat verändert das Projekt nicht.\n**Weniger Cash-Flow-Volatilität allein schafft keinen Wert.** In der Praxis haben Derivate sogar eher einen **negativen** NPV: Händler decken Fixkosten und wollen verdienen (Spreads), dazu kommt Kreditrisiko.', 'Why no value added? Buying a derivative at market prices is a **zero-NPV transaction**, and the project itself stays the same.\n**Reducing cash flow volatility by itself does not add value.** In practice derivatives even tend to have a **negative** NPV: dealers cover fixed costs and want to profit (spreads), and there is credit risk.'),
            tex: 'NPV(\\text{Project} + \\text{Forward}) = NPV(\\text{Project})',
          },
          { t: 'say', who: 'dora', text: L('Ich sage es ungern, Kurt, aber Ihr Forward ist fair bepreist. Fair heisst: Sie verdienen damit nichts. Ich übrigens schon, an der Gebühr.', 'I hate to say it, Kurt, but your forward is fairly priced. Fair means: you earn nothing from it. I do, by the way – on the fee.') },
          { t: 'say', who: 'kurt', text: L('Aber die Zahl ist jetzt so schön ruhig. 300, 300. Wie ein Sandstrand.', 'But the number is so nice and calm now. 300, 300. Like a sandy beach.') },
          { t: 'effect', text: L('Hedging allein schafft keinen Wert.', 'Hedging by itself creates no value.'), effect: { trust: 2, xp: 7 } },
        ],
      },

      {
        id: 'k10s7', title: L('Frau Präzis drückt den Knopf', 'Ms Präzis presses the button'), kind: 'story', minutes: 9,
        blurb: L('Operative Flexibilität als bessere Absicherung', 'Operational flexibility as the better hedge'),
        steps: [
          { t: 'narr', text: L('Frau Präzis hat zugehört. Sie geht zur Tafel und zeichnet einen grossen roten Knopf: «PRODUKTION AUS».', 'Ms Präzis has been listening. She walks to the board and draws a big red button: "PRODUCTION OFF".') },
          { t: 'say', who: 'praezis', text: L('Warum sollte ich Widgets für 2.5 verkaufen, wenn der Input 3 kostet? Wenn der Input teuer ist, produziere ich einfach nicht. Die Maschine kann zwischen 0 und 1000 Stück.', 'Why would I sell widgets at 2.5 when the input costs 3? If the input is expensive, I simply don’t produce. The machine can do anything between 0 and 1,000 units.') },
          {
            t: 'table', xp: 8, q: L('Cash Flows in Jahr 1: volle Kapazität gegen volle Flexibilität.', 'Cash flows at year 1: full capacity versus full flexibility.'),
            cols: [L('Zustand', 'State'), L('Volle Kapazität', 'Full capacity'), L('Volle Flexibilität', 'Full flexibility')],
            rows: [
              { label: L('up (Input 3)', 'up (input 3)'), cells: ['−500', { a: 0, dec: 0 }] },
              { label: L('down (Input 1)', 'down (input 1)'), cells: ['+1500', { a: 1500, dec: 0 }] },
            ],
          },
          {
            t: 'num', q: L('NPV mit voller Flexibilität?', 'NPV with full flexibility?'),
            a: -200 + (0.4 * 1500) / 1.1, xp: 8, explain: '$-200 + \\frac{0.4 \\times 1500}{1.1} = 345.45$',
          },
          {
            t: 'num', q: L('Wert der Flexibilität?', 'Value of the flexibility?'),
            a: (0.4 * 1500) / 1.1 - (0.6 * -500 + 0.4 * 1500) / 1.1, xp: 6, explain: L('$345.45 - 72.72 = 272.73$, direkt: vermiedener Verlust $0.6 \\times 500/1.1 = 272.73$. Die Folie zeigt 278.78 – ein Tippfehler, denn $345.5 - 72.72 = 272.78$.', '$345.45 - 72.72 = 272.73$; directly: avoided loss $0.6 \\times 500/1.1 = 272.73$. The slide shows 278.78 – a typo, since $345.5 - 72.72 = 272.78$.'),
          },
          {
            t: 'concept', title: L('Operativ vor finanziell', 'Operational before financial'), slide: L('W12 · Folien 37–39', 'W12 · slides 37–39'), unlock: 'opflex',
            body: L('Risikomanagement über **operative Flexibilität** kann viel Wert schaffen – es ist eine Realoption: Man vermeidet den schlechten Zustand, statt ihn nur umzuverteilen.\nDer Forward hat den Verlust im Up-Zustand mit Gewinn im Down-Zustand bezahlt. Der Knopf schneidet den Verlust einfach ab.\n**Fazit:** Den Betrieb anpassen zu können, ist mehr wert als eine Absicherung mit gekauften Derivaten.', 'Managing risk through **operational flexibility** can create a lot of value – it is a real option: you avoid the bad state instead of just redistributing it.\nThe forward paid for the loss in the up state with profit in the down state. The button simply cuts the loss off.\n**Conclusion:** being able to adapt operations is worth more than hedging with purchased derivatives.'),
          },
          {
            t: 'choice', q: L('Kurt fragt: «Schadet mir der Forward, wenn wir den Knopf schon haben?» Was stimmt?', 'Kurt asks: "Does the forward hurt us if we already have the button?" What is correct?'),
            options: [
              { text: L('Zu fairen Preisen nicht: Der Forward bleibt NPV null, er bringt einfach nichts dazu', 'At fair prices no: the forward stays zero NPV, it simply adds nothing'), ok: true },
              { text: L('Ja: Mit Forward muss das Werk immer voll produzieren, sonst verfällt er', 'Yes: with a forward the plant must always produce at full capacity, otherwise it lapses'), ok: false, fb: L('Ein Forward ist ein separater Vertrag. Man kann ihn halten und trotzdem nicht produzieren.', 'A forward is a separate contract. You can hold it and still not produce.') },
              { text: L('Nein, er verdoppelt sogar den Wert der Flexibilität', 'No, it even doubles the value of the flexibility'), ok: false, fb: L('Ein Derivat zu Marktpreisen schafft für sich keinen Wert – auch nicht zusammen mit dem Knopf.', 'A derivative at market prices creates no value by itself – not even together with the button.') },
            ],
          },
          { t: 'say', who: 'kurt', text: L('Ein roter Knopf, der mehr wert ist als alle Derivate von Dora. Ich muss mich hinsetzen.', 'A red button worth more than all of Dora’s derivatives. I need to sit down.') },
          { t: 'effect', text: L('Operative Flexibilität bewertet.', 'Operational flexibility valued.'), effect: { value: 5, trust: 2, xp: 7 } },
        ],
      },

      {
        id: 'k10s8', title: L('Wann sich Hedging doch lohnt', 'When hedging does pay'), kind: 'story', minutes: 15,
        blurb: L('Schulden, Konkurskosten und das allgemeine Prinzip', 'Debt, bankruptcy costs and the general principle'),
        params: (R) => ({ BC: R.pick([100, 120, 160]) }),
        steps: [
          { t: 'say', who: 'kredit', text: L('Ich höre, Sie bauen ein Werk. Ich finanziere die 200 gerne mit einer Nullcoupon-Anleihe. Die Frage ist nur, welchen Nennwert ich verlangen muss.', 'I hear you are building a plant. I’ll happily finance the 200 with a zero-coupon bond. The only question is what face value I need to ask for.') },
          {
            t: 'concept', title: L('Basisfall: Schulden, kein Hedge', 'Base case: debt, no hedge'), slide: L('W12 · Folie 40', 'W12 · slide 40'),
            body: L('Capex 200 über eine Nullcoupon-Anleihe mit Nennwert $F$. Zusätzlich 600 Eigenkapital, angelegt in Staatsanleihen zu 10 % → in Jahr 1: 660.\nCash Flow inkl. Kapital und Zins: up $-500 + 660 = 160$, down $1500 + 660 = 2160$.\nIm Up-Zustand bekommen die Gläubiger alles (160), die Aktionäre nichts. Im Down-Zustand bekommen die Gläubiger $F$.', 'Capex 200 via a zero-coupon bond with face value $F$. Plus 600 of equity, invested in Treasuries at 10% → at year 1: 660.\nCash flow incl. capital and interest: up $-500 + 660 = 160$, down $1500 + 660 = 2160$.\nIn the up state the creditors get everything (160), shareholders nothing. In the down state the creditors get $F$.'),
            tex: 'PV(\\text{Debt}) = \\frac{0.4\\,F + 0.6 \\times 160}{1.1} = 200',
          },
          { t: 'num', q: L('Welchen Nennwert $F$ verlangt Frau Kredit?', 'What face value $F$ does Ms Kredit require?'), a: 310, xp: 8, explain: '$0.4\\,F + 96 = 220$ → $F = 310$' },
          { t: 'num', q: L('Wert des Eigenkapitals?', 'Value of the equity?'), a: ((2160 - 310) * 0.4) / 1.1, xp: 6, explain: '$\\frac{(2160 - 310) \\times 0.4}{1.1} = 672.72$' },
          {
            t: 'num', q: L('Mit Forward-Hedge ist der Cash Flow sicher $300 + 660 = 960$, Frau Kredit leiht zu 10 % (Rückzahlung 220). Wert des Eigenkapitals?', 'With the forward hedge the cash flow is a certain $300 + 660 = 960$, Ms Kredit lends at 10% (repayment 220). Value of the equity?'),
            a: 740 / 1.1, xp: 6, explain: L('$(960 - 220)/1.1 = 672.72$ – kein Mehrwert, obwohl gegen Konkurs versichert und billiger finanziert.', '$(960 - 220)/1.1 = 672.72$ – no value added, even though insured against bankruptcy and borrowing more cheaply.'),
          },
          { t: 'say', who: 'kurt', text: L('Wieder nichts? Ich habe doch den Konkurs verhindert!', 'Nothing again? But I prevented bankruptcy!') },
          { t: 'say', who: 'kredit', text: (p) => L(`Den Konkurs schon. Aber ein Konkurs kostet bisher nichts. In der Realität fressen Anwälte, Verwalter und verärgerte Kunden im Konkursfall ${p.BC} weg.`, `The bankruptcy, yes. But so far bankruptcy costs nothing. In reality, lawyers, administrators and annoyed customers eat up ${p.BC} in bankruptcy.`) },
          {
            t: 'num', q: (p) => L(`Konkurskosten ${p.BC} im Up-Zustand, kein Hedge. Neuer Nennwert $F$?`, `Bankruptcy costs of ${p.BC} in the up state, no hedge. New face value $F$?`),
            a: (p) => plant(p).Fbc, xp: 10,
            mistakes: [{ a: 310, fb: L('Im Up-Zustand bleibt für die Gläubiger nur noch $160 - $ Konkurskosten. Dafür verlangen sie im Down-Zustand mehr.', 'In the up state creditors now get only $160 -$ bankruptcy costs. To compensate they demand more in the down state.') }],
            explain: (p) => `$0.4\\,F + 0.6 \\times ${160 - p.BC} = 220$ → $F = ${n(plant(p).Fbc)}$`,
          },
          {
            t: 'num', q: L('Wert des Eigenkapitals ohne Hedge mit Konkurskosten?', 'Value of the equity without hedge, with bankruptcy costs?'),
            a: (p) => plant(p).Ebc, xp: 8, explain: (p) => `$\\frac{(2160 - ${n(plant(p).Fbc)}) \\times 0.4}{1.1} = ${n(plant(p).Ebc)}$`,
          },
          {
            t: 'num', q: L('Verlust der Aktionäre gegenüber 672.72? (Kontrolle: erwartete Konkurskosten, abgezinst)', 'Loss to shareholders compared with 672.72? (Check: expected bankruptcy costs, discounted)'),
            a: (p) => plant(p).loss, xp: 8,
            explain: (p) => L(`$672.72 - ${n(plant(p).Ebc)} = ${n(plant(p).loss)} = \\frac{0.6 \\times ${p.BC}}{1.1}$. Mit Hedge gibt es keinen Konkurs → Equity wieder 672.72. Folie (160): 87.27.`, `$672.72 - ${n(plant(p).Ebc)} = ${n(plant(p).loss)} = \\frac{0.6 \\times ${p.BC}}{1.1}$. With the hedge there is no bankruptcy → equity back at 672.72. Slide (160): 87.27.`),
          },
          {
            t: 'concept', title: L('Das allgemeine Prinzip', 'The general principle'), slide: L('W12 · Folien 45–46', 'W12 · slides 45–46'), unlock: 'rmbc',
            body: L('Risikomanagement schafft Wert, wenn es **Deadweight-Kosten in schlechten Zuständen der Welt** senkt. Je grösser diese Kosten (z. B. Kosten finanzieller Schwierigkeiten), desto grösser der mögliche Nutzen.\n**Zweites Szenario: Kosten externer Finanzierung.** Sind operative Cash Flows negativ mit neuen Investitionsmöglichkeiten korreliert, fehlt das Geld genau dann, wenn man es braucht, und externes Kapital ist teuer (Finanzierungsrestriktionen). Dann kann es sich lohnen, die Cash-Flow-Volatilität zu senken: mehr Cash in schlechten Zuständen.', 'Hedging pays off when it saves **deadweight costs in bad states**, for example the costs of financial distress. The higher these costs, the more there is to gain.\n**Second scenario: costs of external financing.** If operating cash flows are negatively correlated with the arrival of new investment opportunities, the cash is missing exactly when it is needed, and external capital is expensive (financial constraints). Then it may pay to reduce cash flow volatility: augmentation of cash in bad states.'),
          },
          {
            t: 'choice', q: L('Welche Firma profitiert am ehesten von finanziellem Hedging?', 'Which firm is most likely to benefit from financial hedging?'),
            options: [
              { text: L('Hoch verschuldet, hohe Konkurskosten, Investitionschancen kommen in schlechten Zeiten', 'Highly levered, high bankruptcy costs, investment opportunities arrive in bad times'), ok: true },
              { text: L('Schuldenfrei, viel Cash, Aktionäre mit gut diversifizierten Portfolios', 'Debt-free, lots of cash, shareholders with well-diversified portfolios'), ok: false, fb: L('Hier gibt es keine Deadweight-Kosten, die der Hedge verhindern könnte.', 'Here there are no deadweight costs the hedge could prevent.') },
              { text: L('Mit sehr volatilen Gewinnen, aber ohne Schulden und ohne Finanzierungsbedarf', 'With very volatile earnings but no debt and no financing needs'), ok: false, fb: L('Volatilität allein ist kein Grund – entscheidend sind Kosten in schlechten Zuständen.', 'Volatility alone is no reason – what matters are costs in bad states.') },
            ],
          },
          { t: 'say', who: 'kurt', text: L('Also hedgen wir nicht, um ruhig zu schlafen, sondern um teure Albträume zu verhindern. Das kann ich der Geschäftsleitung verkaufen.', 'So we don’t hedge to sleep soundly, but to prevent expensive nightmares. That I can sell to management.') },
          { t: 'effect', text: L('Den Wert von Risikomanagement verstanden.', 'Understood the value of risk management.'), effect: { value: 4, trust: 3, xp: 8 } },
        ],
      },

      {
        id: 'k10s9', title: L('Boss: Das Werk in Oerlikon', 'Boss: The plant in Oerlikon'), kind: 'boss', minutes: 18,
        blurb: L('Realoptionen und Absicherung in einer Verwaltungsratssitzung', 'Real options and hedging in one board meeting'),
        params: (R) => { const V = R.pick([100, 120]), d = R.pick([0.7, 0.75]); return { V, u: R.pick([1.5, 1.6]), d, rf: R.pick([0.05, 0.06]), I: V + R.pick([8, 12]), A: Math.round(V * d) + R.pick([10, 15]), BC: R.pick([30, 40]) }; },
        steps: [
          { t: 'narr', text: L('Verwaltungsrat. Dr. Bilanz hat das Dossier «Werk Oerlikon» vor sich. Dieter will bauen, Kurt will absichern, Vera hat Folien mitgebracht.', 'Board meeting. Dr. Bilanz has the dossier "Oerlikon plant" in front of her. Dieter wants to build, Kurt wants to hedge, Vera has brought slides.') },
          { t: 'say', who: 'bilanz', text: (p) => L(`Das Werk kostet heute ${p.I}. Sein Bruttowert ist ${p.V} und steigt in einem Jahr um den Faktor ${p.u} oder fällt auf ${p.d}. Risikoloser Zins ${pc(p.rf)}. Ein Käufer garantiert uns, das Werk nach einem Jahr für ${p.A} zu übernehmen. Sagen Sie mir, ob wir bauen.`, `The plant costs ${p.I} today. Its gross value is ${p.V} and in a year rises by the factor ${p.u} or falls to ${p.d}. Risk-free rate ${pc(p.rf)}. A buyer guarantees to take over the plant after one year for ${p.A}. Tell me whether we build.`) },
          { t: 'num', boss: true, q: L('Passiver NPV?', 'Passive NPV?'), a: (p) => p.V - p.I, xp: 6, explain: (p) => `$${p.V} - ${p.I} = ${p.V - p.I}$` },
          { t: 'num', boss: true, q: L('Risikoneutrale Wahrscheinlichkeit $q$?', 'Risk-neutral probability $q$?'), a: (p) => (1 + p.rf - p.d) / (p.u - p.d), dec: 4, xp: 6, explain: (p) => `$\\frac{${n(1 + p.rf)} - ${p.d}}{${p.u} - ${p.d}} = ${n((1 + p.rf - p.d) / (p.u - p.d), 4)}$` },
          {
            t: 'table', boss: true, xp: 14, q: L('Werte in einem Jahr mit Abbruchoption.', 'Values in one year with the abandonment option.'),
            cols: [L('Zustand', 'State'), L('Werk weiterführen', 'Keep the plant'), L('Verkaufen', 'Sell'), 'Max'],
            rows: (p) => [
              { label: L('oben', 'up'), cells: [n(p.V * p.u), String(p.A), { a: Math.max(p.V * p.u, p.A) }] },
              { label: L('unten', 'down'), cells: [n(p.V * p.d), String(p.A), { a: Math.max(p.V * p.d, p.A) }] },
            ],
          },
          {
            t: 'num', boss: true, q: L('Expanded NPV mit Abbruchoption?', 'Expanded NPV with the abandonment option?'),
            a: (p) => { const q = (1 + p.rf - p.d) / (p.u - p.d); return -p.I + (q * Math.max(p.V * p.u, p.A) + (1 - q) * Math.max(p.V * p.d, p.A)) / (1 + p.rf); }, xp: 14,
            explain: (p) => { const q = (1 + p.rf - p.d) / (p.u - p.d); const e = -p.I + (q * Math.max(p.V * p.u, p.A) + (1 - q) * Math.max(p.V * p.d, p.A)) / (1 + p.rf); return `$-${p.I} + \\frac{${n(q, 4)} \\times ${n(Math.max(p.V * p.u, p.A))} + ${n(1 - q, 4)} \\times ${n(Math.max(p.V * p.d, p.A))}}{${n(1 + p.rf)}} = ${n(e)}$`; },
          },
          {
            t: 'num', boss: true, q: L('Wert der Abbruchoption?', 'Value of the abandonment option?'),
            a: (p) => { const q = (1 + p.rf - p.d) / (p.u - p.d); return ((1 - q) * Math.max(0, p.A - p.V * p.d) + q * Math.max(0, p.A - p.V * p.u)) / (1 + p.rf); }, xp: 10,
            explain: (p) => { const q = (1 + p.rf - p.d) / (p.u - p.d); return L(`Ersparnis unten $${p.A} - ${n(p.V * p.d)}$ → $\\frac{${n(1 - q, 4)} \\times ${n(Math.max(0, p.A - p.V * p.d))}}{${n(1 + p.rf)}}$ = Expanded − Passive NPV.`, `Saving down $${p.A} - ${n(p.V * p.d)}$ → $\\frac{${n(1 - q, 4)} \\times ${n(Math.max(0, p.A - p.V * p.d))}}{${n(1 + p.rf)}}$ = expanded − passive NPV.`); },
          },
          {
            t: 'choice', boss: true, q: L('Vera: «Und warum nicht einfach mit unseren 12 % Kapitalkosten abzinsen?»', 'Vera: "And why not simply discount at our 12% cost of capital?"'),
            options: [
              { text: L('Das Risiko der Option ist ein anderes als das des Werks und ändert sich laufend; risikoneutral ist korrekt', 'The option’s risk differs from the plant’s and keeps changing; risk-neutral is correct'), ok: true },
              { text: L('12 % wären auch richtig, wenn man dazu die echten Wahrscheinlichkeiten nimmt', '12% would also be right if combined with the true probabilities'), ok: false, fb: L('Für das Werk ja, für die Option nicht: Ihr Beta schwankt mit dem Werkwert und der Zeit.', 'For the plant yes, for the option no: its beta fluctuates with plant value and time.') },
              { text: L('Der risikolose Satz ist tiefer, deshalb ist er vorsichtiger', 'The risk-free rate is lower, so it is more prudent'), ok: false, fb: L('Es geht nicht um Vorsicht. $r_f$ passt nur zusammen mit $q$ – das ist eine Bewertung durch Replikation.', 'It is not about prudence. $r_f$ fits only together with $q$ – this is valuation by replication.') },
            ],
          },
          { t: 'say', who: 'kurt', text: (p) => L(`Und jetzt mein Teil. Das Werk wird mit Schulden finanziert. Im schlechten Zustand droht ein Konkurs, der ${p.BC} kosten würde. Ein Forward auf den Input verhindert das.`, `And now my part. The plant is financed with debt. In the bad state bankruptcy looms, which would cost ${p.BC}. A forward on the input prevents it.`) },
          {
            t: 'num', boss: true, q: L('Um wie viel steigt der Firmenwert durch den Hedge, wenn der schlechte Zustand die risikoneutrale Wahrscheinlichkeit $1 - q$ hat?', 'By how much does the hedge raise firm value if the bad state has risk-neutral probability $1 - q$?'),
            a: (p) => { const q = (1 + p.rf - p.d) / (p.u - p.d); return ((1 - q) * p.BC) / (1 + p.rf); }, xp: 10,
            explain: (p) => { const q = (1 + p.rf - p.d) / (p.u - p.d); return `$\\frac{${n(1 - q, 4)} \\times ${p.BC}}{${n(1 + p.rf)}} = ${n(((1 - q) * p.BC) / (1 + p.rf))}$`; },
          },
          {
            t: 'reflect', boss: true, xp: 14,
            q: L('Dr. Bilanz: «Fassen Sie für das Protokoll zusammen: Welche Teile dieses Pakets schaffen Wert, welche nicht – und warum?»', 'Dr. Bilanz: "Summarise for the minutes: which parts of this package create value, which do not – and why?"'),
            model: L('**Wert schaffen:** (1) Die **Abbruchoption** – ein Put auf das Werk. Sie schneidet den schlechten Zustand ab und wird im passiven NPV übersehen; bewertet risikoneutral mit $q$ und $r_f$. (2) Der **Hedge**, aber nur, weil er die **Konkurskosten** im schlechten Zustand vermeidet: Gewinn = Barwert der erwarteten Konkurskosten. **Keinen Wert schaffen:** Die Glättung der Cash Flows an sich – ein Derivat zu Marktpreisen hat NPV null (eher negativ wegen Gebühren). Wo möglich, ist **operative Flexibilität** (Produktion drosseln, Abbruch) der finanziellen Absicherung überlegen, weil sie Verluste vermeidet, statt sie umzuverteilen.', '**Value creating:** (1) The **abandonment option** – a put on the plant. It cuts off the bad state and is missed by the passive NPV; valued risk-neutrally with $q$ and $r_f$. (2) The **hedge**, but only because it avoids the **bankruptcy costs** in the bad state: gain = PV of expected bankruptcy costs. **Not value creating:** smoothing cash flows per se – a derivative at market prices has zero NPV (rather negative because of fees). Where possible, **operational flexibility** (cutting production, abandonment) beats financial hedging, because it avoids losses instead of redistributing them.'),
          },
          { t: 'say', who: 'bilanz', text: L('Gebaut wird. Abgesichert wird, wo es Konkurskosten spart. Und Herr Kurt: Die übrigen 46 Risiken auf Ihrer Liste nehmen wir zur Kenntnis.', 'We build. We hedge where it saves bankruptcy costs. And Mr Kurt: the other 46 risks on your list are duly noted.') },
          { t: 'say', who: 'modi', text: L('Ein Derivat zu fairen Preisen ändert den Wert nicht – das ist M&M in einem neuen Kleid. Erst Unvollkommenheiten wie Konkurskosten machen den Unterschied, {name}.', 'A derivative at fair prices does not change value – that is M&M in a new dress. Only imperfections such as bankruptcy costs make the difference, {name}.') },
          { t: 'effect', text: L('Boss besiegt. Das Werk Oerlikon steht.', 'Boss defeated. The Oerlikon plant is going ahead.'), effect: { value: 15, trust: 8, xp: 25 } },
        ],
      },
    ],

    side: [
      {
        id: 'k10n1', title: L('Doras Derivate-Menü', 'Dora’s derivatives menu'), kind: 'side', minutes: 8,
        blurb: L('Anhang: Forwards, Calls, Puts und Collars zum Absichern', 'Appendix: forwards, calls, puts and collars for hedging'),
        steps: [
          { t: 'say', who: 'dora', text: L('Wenn Sie schon absichern, dann wenigstens mit dem richtigen Instrument. Das ist mein Menü. Nicht prüfungsrelevant, aber hilfreich.', 'If you hedge anyway, at least use the right instrument. This is my menu. Not exam-relevant, but helpful.') },
          {
            t: 'concept', title: L('Absichern mit Derivaten', 'Hedging with derivatives'), slide: L('W12 · Folien 47–52 (Anhang)', 'W12 · slides 47–52 (appendix)'),
            body: L('• **Long Forward:** fixer Einkaufspreis $F_{0,T}$ (Airline kauft Kerosin).\n• **Long Call:** Obergrenze $K$ für den Einkaufspreis.\n• **Short Forward:** fixer Verkaufspreis (Ölproduzent).\n• **Long Put:** Untergrenze $K$ für den Verkaufspreis.\n• **Collar:** Call kaufen, Put verkaufen – der Einkaufspreis liegt zwischen den beiden Ausübungspreisen.\n• Weitere: Swaps für regelmässig wiederkehrende Risiken, Futures gegen Kreditrisiko.\nGenerell schafft nichts davon Wert: Das Derivat hat NPV null.', '• **Long forward:** fixed purchase price $F_{0,T}$ (airline buys jet fuel).\n• **Long call:** cap $K$ on the purchase price.\n• **Short forward:** fixed sales price (oil producer).\n• **Long put:** floor $K$ on the sales price.\n• **Collar:** buy a call, sell a put – the purchase price lies between the two exercise prices.\n• Others: swaps for regularly repeating risks, futures to reduce credit risk.\nGenerically none of this adds value: the derivative has zero NPV.'),
          },
          {
            t: 'choice', q: L('Hajus Widget-Input soll höchstens 2.4 kosten, aber Haju will profitieren, wenn er billig wird. Welches Instrument?', 'Haju’s widget input should cost at most 2.4, but Haju wants to benefit if it becomes cheap. Which instrument?'),
            options: [
              { text: L('Long Call mit $K = 2.4$', 'Long call with $K = 2.4$'), ok: true },
              { text: L('Long Forward zu 2.4', 'Long forward at 2.4'), ok: false, fb: L('Der Forward fixiert den Preis – auch dann, wenn der Input billig wird.', 'The forward fixes the price – even if the input becomes cheap.') },
              { text: L('Long Put mit $K = 2.4$', 'Long put with $K = 2.4$'), ok: false, fb: L('Ein Put sichert einen **Verkaufs**preis nach unten ab.', 'A put protects a **sales** price on the downside.') },
            ],
          },
          {
            t: 'num', q: L('Collar: Call mit $K = 2.4$ gekauft, Put mit $K = 1.8$ verkauft. Der Input kostet bei Verfall 1.5. Effektiver Einkaufspreis?', 'Collar: bought a call with $K = 2.4$, sold a put with $K = 1.8$. At expiry the input costs 1.5. Effective purchase price?'),
            a: 1.8, xp: 6, explain: L('Spot 1.5 + Verlust auf dem Short Put $(1.8 - 1.5) = 1.8$. Der Preis bleibt zwischen 1.8 und 2.4.', 'Spot 1.5 + loss on the short put $(1.8 - 1.5) = 1.8$. The price stays between 1.8 and 2.4.'),
          },
          { t: 'say', who: 'dora', text: L('Und denken Sie daran: Ich verdiene an jedem Gericht auf dem Menü. Das ist der Teil, über den die Folien schweigen.', 'And remember: I earn on every dish on the menu. That’s the part the slides keep quiet about.') },
          { t: 'effect', text: L('Derivate-Menü kennengelernt.', 'Got to know the derivatives menu.'), effect: { xp: 5 } },
        ],
      },
      {
        id: 'k10e1', title: L('Prüfungsstil: Realoptionen im Baum', 'Exam style: real options in the tree'), kind: 'side', minutes: 14,
        blurb: L('Passiver NPV, Option zu warten und zum Ausbau – Aufbau wie in der Prüfung', 'Passive NPV, option to wait and to expand – structured like the exam'),
        steps: [
          { t: 'narr', text: 'A firm considers a project with gross value 200 today. In one year the gross value is either 300 or 140 (true probabilities 50/50). The risk-free rate is 5% p.a. and the cost of capital of the project is 10%. Investing today costs 205.\n(a) Compute the passive NPV.\n(b) The firm can instead wait one year; the investment cost then is 205 × 1.05. Value the option to wait.\n(c) Alternatively, if the firm invests today, it can expand by 30% in one year at a cost of 50. Value the option to expand.' },
          { t: 'num', q: '(a) Passive NPV?', a: -5, xp: 6, explain: L('DCF: $-205 + (0.5 \\times 300 + 0.5 \\times 140)/1.1 = -205 + 200 = -5$.', 'DCF: $-205 + (0.5 \\times 300 + 0.5 \\times 140)/1.1 = -205 + 200 = -5$.') },
          { t: 'num', q: L('Risikoneutrale Wahrscheinlichkeit $q$ (aus $u = 1.5$, $d = 0.7$)?', 'Risk-neutral probability $q$ (from $u = 1.5$, $d = 0.7$)?'), a: 0.4375, dec: 4, xp: 6, explain: '$(1.05 - 0.7)/(1.5 - 0.7) = 0.4375$' },
          {
            t: 'num', q: L('(b) Wert der Option zu warten?', '(b) Value of the option to wait?'), a: (0.4375 * (300 - 215.25)) / 1.05 + 5, xp: 10,
            explain: L('Kosten in Jahr 1: 215.25. Oben $300 - 215.25 = 84.75$, unten nicht investieren. Expanded NPV $= 0.4375 \\times 84.75/1.05 = 35.31$. Option $= 35.31 - (-5) = 40.31$.', 'Cost at year 1: 215.25. Up $300 - 215.25 = 84.75$, down don’t invest. Expanded NPV $= 0.4375 \\times 84.75/1.05 = 35.31$. Option $= 35.31 - (-5) = 40.31$.'),
          },
          {
            t: 'num', q: L('(c) Wert der Option zum Ausbau?', '(c) Value of the option to expand?'), a: (0.4375 * 40) / 1.05, xp: 10,
            mistakes: [{ a: (0.4375 * 40 + 0.5625 * -8) / 1.05, fb: L('Unten ($0.3 \\times 140 = 42 < 50$) baut man nicht aus – die Option ist dort null, nicht negativ.', 'Down ($0.3 \\times 140 = 42 < 50$) you don’t expand – the option is zero there, not negative.') }],
            explain: L('Oben: $0.3 \\times 300 - 50 = 40$, unten $42 - 50 < 0$ → 0. Option $= 0.4375 \\times 40/1.05 = 16.67$.', 'Up: $0.3 \\times 300 - 50 = 40$, down $42 - 50 < 0$ → 0. Option $= 0.4375 \\times 40/1.05 = 16.67$.'),
          },
          {
            t: 'reflect', xp: 8, q: '(d) Explain why the real options cannot be valued by discounting their expected payoff (with true probabilities) at the project’s 10% cost of capital.',
            model: L('Eine Option ist ein gehebelter Anspruch auf den Projektwert: Ihr Risiko (Beta) ist höher als das des Projekts und ändert sich mit dem Projektwert und der Restlaufzeit (W12, F.15–16). Ein fester Satz von 10 % ist darum falsch. Weil sich die Option mit dem Basiswert und risikolosem Kredit replizieren lässt, bewertet man sie risikoneutral: mit $q$ gewichten und mit $r_f$ abzinsen.', 'An option is a levered claim on project value: its risk (beta) is higher than the project’s and changes with project value and time to maturity (W12, slides 15–16). A fixed rate of 10% is therefore wrong. Because the option can be replicated with the underlying and risk-free borrowing, it is valued risk-neutrally: weight with $q$ and discount at $r_f$.'),
          },
        ],
      },
    ],
  });
})(window.GAME);
