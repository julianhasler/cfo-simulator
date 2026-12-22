/* Kapitel 4 – Die Generalversammlung
 * Handout 2 (Payout Policy: Dividenden und Aktienrückkäufe) + Problem Set 3 */
(function (G) {
  const L = G.L;
  const pc = (x, d) => G.pc(x, d);

  const irr = (p) => {
    const P0 = (p.C + p.FA) / p.N;
    const P1 = (p.C + p.FA + p.NPV) / p.N;
    const Pex = (p.FA + p.NPV) / p.N;
    return { P0, P1, Pex, newSh: p.C / Pex };
  };
  const bb = (p) => {
    const Vex = p.C / p.r;
    const Vcum = Vex + p.C;
    return { Vex, Vcum, alpha: p.r / (1 + p.r), P0: Vcum / 100, P1: (Vcum / 100) * (1 + p.r) };
  };
  const ga = (p) => {
    const Va = (p.Y * (1 - p.T)) / (1 + p.r);
    const gb = (p.X * (1 + p.r - p.T)) / (p.Y * (1 - p.T));
    return { Va, gA: p.X / Va, gB: gb, Vb: p.X / gb };
  };

  G.registerChapter({
    id: 'k4',
    nr: 4,
    title: L('Die Generalversammlung', 'The annual general meeting'),
    subtitle: L('Dividenden, Aktienrückkäufe, Steuern, Signaling', 'Dividends, share repurchases, taxes, signalling'),
    handout: L('Handout 2 · PS3', 'Handout 2 · PS3'),
    intro: L('Generalversammlung der Haju AG. Hedgy McFund will Geld sehen, Oma Vreni will Dividenden «zum Leben» und Dieter will einen Aktienrückkauf, «weil das alle machen». Ist die Ausschüttungspolitik überhaupt relevant?\n\nLernziele: Stylized Facts und Lintner-Modell, M&M-Dividendenirrelevanz, Homemade Dividends, Kursentwicklung bei Rückkäufen, klassisches und Imputationssteuersystem, Clienteles, Ex-Dividend-Kursabschlag, Signalwirkung.',
      'Haju AG’s annual general meeting. Hedgy McFund wants to see cash, Grandma Vreni wants dividends "to live on" and Dieter wants a share buyback "because everyone does it". Does payout policy matter at all?\n\nLearning goals: stylised facts and the Lintner model, M&M dividend irrelevance, homemade dividends, share price dynamics with repurchases, classical and imputation tax systems, clienteles, ex-dividend price drop, signalling.'),
    outro: L('Die Generalversammlung ist überstanden. Herr Abzug flüstert dir zu: «Wenn Sie schon über Steuern auf Dividenden reden – haben Sie mal über Steuern auf **Zinsen** nachgedacht?» Weiter mit Kapitel 5!', 'The AGM is over. Herr Abzug whispers: "Since you’re talking about taxes on dividends – have you ever thought about taxes on **interest**?" On to chapter 5!'),

    formulas: [
      { id: 'lint', title: L('Stylized Facts & Lintner-Modell', 'Stylised facts & Lintner model'), slide: 'H2 · F.3–4', tex: 'D_t^* = b \\cdot EPS_t, \\qquad \\Delta D_t = a + c\\,(D_t^* - D_{t-1}) + \\varepsilon_t', note: L('Firmen haben langfristige Zielausschüttungsquoten $b$, glätten Dividenden (Anpassungsfaktor $c < 1$) und erhöhen sie nur, wenn die Erhöhung nachhaltig ist.', 'Firms have long-run target payout ratios $b$, smooth dividends (adjustment factor $c < 1$) and only raise them when the increase is sustainable.') },
      { id: 'yield', after: 'k4s1', title: L('Ausschüttungsquote und Dividendenrendite', 'Payout ratio and dividend yield'), slide: 'H2 · F.3, 11', tex: '\\text{Payout ratio} = \\frac{D}{EPS}, \\qquad \\text{Dividend yield} = \\frac{D}{P}' },
      { id: 'divirr', title: L('M&M-Dividendenirrelevanz', 'M&M dividend irrelevance'), slide: 'H2 · F.8–10', note: L('Bei fixer Investitionspolitik und perfekten Märkten ist das Aktionärsvermögen unabhängig von der Dividendenpolitik. Aktionäre können die Ausschüttungspolitik selbst rückgängig machen (Aktien kaufen/verkaufen).', 'With fixed investment policy and perfect markets, shareholder wealth is independent of dividend policy. Shareholders can undo payout policy themselves (buy/sell shares).') },
      { id: 'newsh', after: 'k4s2', title: L('Neue Aktien bei Kapitalerhöhung', 'New shares in an equity issue'), slide: 'H2 · F.9', tex: 'n_{new} = \\frac{\\text{benötigtes Kapital}}{P^{ex}}, \\qquad P^{ex} = \\frac{V_{nach\\,Investition} - \\text{neues Kapital}}{N_{alt}}' },
      { id: 'pv_div', title: L('Kurs = Barwert künftiger Dividenden', 'Price = PV of future dividends'), slide: 'H2 · F.6', tex: 'P_0^{ex} = \\sum_{t=1}^{\\infty} \\frac{D_t}{(1+r)^t}', note: L('Rendite = Dividende + Kapitalgewinn. Für den langfristigen Investor dominieren die Dividenden.', 'Return = dividends + capital gains. For the long-term investor, dividends dominate.') },
      { id: 'cumex', after: 'k4s2', title: L('Kurs cum und ex Dividende', 'Price cum and ex dividend'), slide: 'H2 · F.6, 9', tex: 'P^{cum} = D + P^{ex} \\quad (\\text{ohne Steuern}), \\qquad r = \\frac{D_1 + P_1 - P_0}{P_0}', note: L('Rendite = Dividende + Kapitalgewinn.', 'Return = dividend + capital gain.') },
      { id: 'gordon', after: 'k4s2', title: L('Gordon-Wachstumsmodell', 'Gordon growth model'), tex: 'P_0 = \\frac{D_1}{r - g}', note: L('Barwert konstant wachsender Dividenden (Spezialfall von $P_0 = \\sum D_t/(1+r)^t$).', 'PV of constantly growing dividends (special case of $P_0 = \\sum D_t/(1+r)^t$).') },
      { id: 'buyb', title: L('Kurs bei Rückkaufpolitik', 'Price under a repurchase policy'), slide: 'H2 · F.12–14', tex: '\\alpha = \\frac{C}{C(1+r)/r} = \\frac{r}{1+r}, \\qquad P_t = P_0\\,(1+r)^t', note: L('Wird jedes Jahr der ganze Cash Flow für Rückkäufe verwendet, wächst der Aktienkurs mit den Kapitalkosten. Gesamtwert unverändert.', 'If the entire cash flow is used for buybacks every year, the share price grows at the cost of capital. Total value unchanged.') },
      { id: 'vcum', after: 'k4s3', title: L('Wert cum/ex bei ewigem Cash Flow ab heute', 'Value cum/ex with a perpetual cash flow starting today'), slide: 'H2 · F.12', tex: 'V^{ex} = \\frac{C}{r}, \\qquad V^{cum} = C + \\frac{C}{r} = \\frac{C(1+r)}{r}' },
      { id: 'classic', title: L('Klassisches Steuersystem', 'Classical tax system'), slide: 'H2 · F.19–20', tex: '\\text{Div: } X(1-T_c)(1-T_d) \\quad \\text{vs. Rückkauf: } X(1-T_c) - [X(1-T_c) - \\text{Basis}]\\,T_g', note: L('Doppelbesteuerung. Bei $T_d > T_g$ (oder Steuer nur auf Gewinn über Basis, Timing-Option) sind Rückkäufe steuerlich vorteilhaft.', 'Double taxation. With $T_d > T_g$ (or tax only on the gain above basis, timing option), repurchases are tax-advantaged.') },
      { id: 'gamma', after: 'k4s6', title: L('Eigenkapitalaufnahme mit persönlichen Steuern', 'Raising equity with personal taxes'), slide: 'H2 · F.21 · PS3 Q1', tex: '(a)\;\\gamma = \\frac{X(1+r)}{Y(1-T)}, \\qquad (b)\;\\gamma = \\frac{X(1+r-T)}{Y(1-T)}, \\qquad V = \\frac{X}{\\gamma}', note: L('(a) Dividende, Kapitalverlust nicht verrechenbar; (b) Verlust verrechenbar bzw. Ausschüttung per Rückkauf.', '(a) dividend, capital loss not deductible; (b) loss deductible or payout via buyback.') },
      { id: 'imput', title: L('Imputationssystem', 'Imputation system'), slide: 'H2 · F.22–23', tex: '\\text{Bruttodividende} = \\frac{\\text{Nettodividende}}{1 - \\text{Imputationssatz}}', note: L('Vollständige Imputation: Imputationssatz = $T_c$. Investoren versteuern die Bruttodividende zu ihrem Satz, die Firmensteuer wird angerechnet. Steuerbefreite Investoren (Pensionskassen) bevorzugen Dividenden klar.', 'Full imputation: imputation rate = $T_c$. Investors are taxed on the gross dividend at their rate, with credit for corporate tax. Tax-exempt investors (pension funds) clearly prefer dividends.') },
      { id: 'imptax', after: 'k4s4', title: L('Imputation: Netto nach persönlicher Steuer', 'Imputation: net after personal tax'), slide: 'H2 · F.22–23', tex: '\\text{Netto} = \\frac{\\text{Nettodividende}}{1 - \\text{Imputationssatz}}\\,(1 - T_p)', note: L('Volle Imputation (Satz $= T_c$): EBIT × (1 − $T_p$) – keine Doppelbesteuerung.', 'Full imputation (rate $= T_c$): EBIT × (1 − $T_p$) – no double taxation.') },
      { id: 'clien', title: L('Clienteles & Ex-Dividend-Abschlag', 'Clienteles & ex-dividend drop'), slide: 'H2 · F.24–25', tex: '\\frac{P^{cum} - P^{ex}}{D} = 1 - T \\;(<1)', note: L('Hochdividendenaktien ziehen Investoren mit tiefen Steuersätzen an und umgekehrt. Ein kleiner Kursabschlag am Ex-Tag deutet auf hoch besteuerte Investoren hin.', 'High-yield stocks attract low-tax investors and vice versa. A small price drop on the ex-date points to highly taxed investors.') },
      { id: 'signal', title: L('Informationsgehalt von Ausschüttungen', 'Information content of payouts'), slide: 'H2 · F.26–31', note: L('Dividendenerhöhungen/-initiierungen → positive abnormale Renditen (+3.9 %), Kürzungen/Streichungen → negative (−9.5 %). Rückkaufankündigungen: ca. +2.3 %. Dividenden signalisieren künftige Profitabilität; ein Signal muss für «schlechte» Firmen kostspielig sein.', 'Dividend increases/initiations → positive abnormal returns (+3.9%), cuts/omissions → negative (−9.5%). Buyback announcements: about +2.3%. Dividends signal future profitability; a signal must be costly for "bad" firms.') },
      { id: 'car', after: 'k4s5', title: L('Kumulierte abnormale Rendite', 'Cumulative abnormal return'), slide: 'H2 · F.31', tex: 'AR_t = r_t - E[r_t], \\qquad CAR = \\sum_t AR_t', note: L('$E[r_t]$ z. B. die Indexrendite (Boeing: relativ zum S&P 500).', '$E[r_t]$ e.g. the index return (Boeing: relative to the S&P 500).') },
    ],

    cards: [
      { id: 'k4c1', after: 'k4s1', q: L('Lintner: Ziel-Ausschüttungsquote 0.6, Anpassungsfaktor 0.5, EPS = 10, letzte Dividende 4, $a = 0$. Neue Dividende?', 'Lintner: target payout 0.6, adjustment factor 0.5, EPS = 10, last dividend 4, $a = 0$. New dividend?'), a: 5, explain: '$4 + 0.5 \\times (6 - 4) = 5$' },
      { id: 'k4c2', after: 'k4s2', q: L('Oma Vreni braucht Geld, die Firma zahlt aber keine Dividende. Was kann sie unter M&M tun?', 'Grandma Vreni needs cash but the firm pays no dividend. What can she do under M&M?'), options: [{ text: L('Einen Teil ihrer Aktien verkaufen (Homemade Dividend)', 'Sell part of her shares (homemade dividend)'), ok: true }, { text: L('Nichts – ohne Dividende kommt sie nicht an Bargeld', 'Nothing – without a dividend she cannot get cash'), ok: false }, { text: L('Die GV zwingen, eine Dividende zu beschliessen', 'Force the AGM to vote for a dividend'), ok: false }] },
      { id: 'k4c3', after: 'k4s3', q: L('Rückkaufpolitik, $r = 8\\%$: Mit welcher Rate wächst der Aktienkurs?', 'Repurchase policy, $r = 8\\%$: at what rate does the share price grow?'), a: 8, unit: '%', explain: L('Mit den Kapitalkosten (H2, F.13).', 'At the cost of capital (H2, slide 13).') },
      { id: 'k4c4', after: 'k4s4', q: L('Klassisches System: EBIT 100, $T_c = 35\\%$, Dividendensteuer 30 %. Was bleibt dem Aktionär bei voller Ausschüttung als Dividende?', 'Classical system: EBIT 100, $T_c = 35\\%$, dividend tax 30%. What does the shareholder keep with full payout as dividend?'), a: 45.5, explain: '$100 \\times 0.65 \\times 0.7 = 45.5$' },
      { id: 'k4c5', after: 'k4s4', q: L('Volle Imputation, $T_c = 35\\%$, Nettodividende 65. Bruttodividende?', 'Full imputation, $T_c = 35\\%$, net dividend 65. Gross dividend?'), a: 100, explain: '$65/(1 - 0.35) = 100$' },
      { id: 'k4c6', after: 'k4s4', q: L('Dividende 10, Kurs fällt am Ex-Tag um 8. Implizierter Steuersatz auf Dividenden (Kapitalgewinne steuerfrei)? (in %)', 'Dividend 10, price drops by 8 on the ex-date. Implied tax rate on dividends (capital gains untaxed)? (in %)'), a: 20, unit: '%', explain: '$1 - 8/10 = 20\\%$' },
      { id: 'k4c7', after: 'k4s5', q: L('Durchschnittliche abnormale Rendite bei Ankündigung einer **Dividendenstreichung** (Healy & Palepu)?', 'Average abnormal return on announcing a **dividend omission** (Healy & Palepu)?'), options: [{ text: '−9.5 %', ok: true }, { text: '+3.9 %', ok: false }, { text: '−1.5 %', ok: false }, { text: L('0 % (M&M)', '0% (M&M)'), ok: false }] },
      { id: 'k4c8', after: 'k4s5', q: L('Kurse steigen bei Dividendenerhöhungen. Widerspricht das M&M?', 'Prices rise on dividend increases. Does this contradict M&M?'), options: [{ text: L('Nicht zwingend – die Dividende signalisiert künftige Gewinne', 'Not necessarily – the dividend signals future earnings'), ok: true }, { text: L('Ja – Investoren bewerten Dividenden höher als Kursgewinne', 'Yes – investors value dividends more than capital gains'), ok: false }, { text: L('Nein – höhere Dividenden senken immer das Risiko', 'No – higher dividends always lower risk'), ok: false }] },
    ],

    scenes: [
      {
        id: 'k4s1', title: L('Hedgy will Dividenden', 'Hedgy wants dividends'), kind: 'story', minutes: 10,
        blurb: L('Stylized Facts, Lintner-Modell', 'Stylised facts, Lintner model'),
        params: (R) => ({ b: R.pick([0.5, 0.6, 0.8]), c: R.pick([0.3, 0.5, 0.7]), eps: R.pick([12, 15, 20]), d0: R.pick([4, 5, 6]) }),
        steps: [
          { t: 'narr', text: L('Zwei Wochen vor der Generalversammlung. Ein eingeschriebener Brief von McFund Capital liegt auf deinem Tisch.', 'Two weeks before the AGM. A registered letter from McFund Capital is on your desk.') },
          { t: 'say', who: 'hedgy', text: L('Haju hatte ein Rekordjahr. Ich verlange, dass die Dividende **sofort verdoppelt** wird. Und nächstes Jahr wieder. Sonst stimme ich gegen den Verwaltungsrat.', 'Haju had a record year. I demand that the dividend be **doubled immediately**. And again next year. Otherwise I vote against the board.') },
          {
            t: 'concept', title: L('Wie Firmen Dividenden setzen', 'How firms set dividends'), slide: L('H2 · Folien 3–5', 'H2 · slides 3–5'), unlock: 'lint',
            body: L('**Stylized Facts:** Firmen haben langfristige Zielausschüttungsquoten. Manager achten auf **Veränderungen**, nicht auf Niveaus. Dividenden werden geglättet und nur erhöht, wenn die Erhöhung **nachhaltig** ist (Beispiel Procter & Gamble: Dividende pro Aktie steigt stetig, EPS schwankt).\n\n**Lintner-Modell:**', '**Stylised facts:** firms have long-run target payout ratios. Managers focus on **changes**, not levels. Dividends are smoothed and only raised when the increase is **sustainable** (example Procter & Gamble: DPS rises steadily, EPS fluctuates).\n\n**Lintner model:**'),
            tex: 'D_t^* = b \\cdot EPS_t, \\qquad \\Delta D_t = a + c\\,(D_t^* - D_{t-1}) + \\varepsilon_t',
            after: L('$b$ = Zielausschüttungsquote, $c$ = Anpassungsfaktor ($c < 1$ → Glättung).', '$b$ = target payout ratio, $c$ = adjustment factor ($c < 1$ → smoothing).'),
          },
          {
            t: 'worked', title: L('Lintner mit b = 0.8 und c = 0.5', 'Lintner with b = 0.8 and c = 0.5'), slide: L('H2 · Folie 4', 'H2 · slide 4'),
            steps: [
              L('Jahr 1: EPS 10 → Ziel 8. Dividende war bereits 8.', 'Year 1: EPS 10 → target 8. The dividend was already 8.'),
              L('Jahr 2: EPS 5 → Ziel 4. $D_2 = 8 + 0.5 \\times (4 - 8) = 6$', 'Year 2: EPS 5 → target 4. $D_2 = 8 + 0.5 \\times (4 - 8) = 6$'),
              L('Jahr 3: EPS 20 → Ziel 16. $D_3 = 6 + 0.5 \\times (16 - 6) = 11$', 'Year 3: EPS 20 → target 16. $D_3 = 6 + 0.5 \\times (16 - 6) = 11$'),
              L('Die tatsächliche Dividende schwankt viel weniger als der Gewinn.', 'The actual dividend fluctuates much less than earnings.'),
            ],
          },
          {
            t: 'num', q: (p) => L(`Haju: Zielquote $b = ${p.b}$, Anpassungsfaktor $c = ${p.c}$, $a = 0$. Rekord-EPS ${p.eps}, letzte Dividende ${p.d0}. Neue Dividende nach Lintner?`, `Haju: target ratio $b = ${p.b}$, adjustment factor $c = ${p.c}$, $a = 0$. Record EPS ${p.eps}, last dividend ${p.d0}. New dividend according to Lintner?`),
            a: (p) => p.d0 + p.c * (p.b * p.eps - p.d0), xp: 10,
            mistakes: [{ a: (p) => p.b * p.eps, fb: L('Das ist die Zieldividende. Die tatsächliche passt sich nur teilweise an.', 'That is the target dividend. The actual one only adjusts partially.') }],
            explain: (p) => `$${p.d0} + ${p.c} \\times (${p.b} \\times ${p.eps} - ${p.d0}) = ${G.n(p.d0 + p.c * (p.b * p.eps - p.d0))}$`,
          },
          {
            t: 'choice', q: L('Warum sollte Haju Hedgys Forderung (Dividende sofort verdoppeln) nicht einfach erfüllen?', 'Why shouldn’t Haju simply meet Hedgy’s demand (double the dividend immediately)?'),
            options: [
              { text: L('Eine spätere Kürzung wäre ein sehr negatives Signal an den Markt.', 'A later cut would send a very negative signal to the market.'), ok: true },
              { text: L('Hohe Dividenden erhöhen die Kapitalkosten, weil $r_e$ steigt.', 'High dividends raise the cost of capital, because $r_e$ rises.'), ok: false, fb: L('Die Ausschüttungspolitik ändert unter M&M weder $r_e$ noch den Firmenwert. Das Problem ist die Signalwirkung: Dividenden sind «klebrig» (Lintner).', 'Under M&M payout policy changes neither $r_e$ nor firm value. The problem is signalling: dividends are "sticky" (Lintner).') },
              { text: L('Weil Dividenden den Firmenwert immer senken.', 'Because dividends always reduce firm value.'), ok: false, fb: L('Unter M&M ändern sie den Wert gar nicht.', 'Under M&M they don’t change value at all.') },
            ],
          },
          { t: 'effect', icon: '📨', text: L('Du antwortest Hedgy höflich mit einem Lintner-Diagramm. Er antwortet mit einem Hai-Emoji.', 'You reply politely to Hedgy with a Lintner chart. He replies with a shark emoji.'), effect: { xp: 5 } },
        ],
      },

      {
        id: 'k4s2', title: L('Ist die Dividende egal?', 'Does the dividend matter?'), kind: 'story', minutes: 12,
        blurb: L('M&M-Dividendenirrelevanz, Homemade Dividends', 'M&M dividend irrelevance, homemade dividends'),
        params: (R) => ({ N: R.pick([1000, 2000]), C: R.pick([1000, 2000]), FA: R.pick([9000, 18000]), NPV: R.pick([1000, 2000, 3000]) }),
        steps: [
          { t: 'say', who: 'vreni', text: L('{name}, ich lebe von meinen Dividenden! Wenn Haju das Geld investiert statt ausschüttet, kann ich keine Kreuzfahrt mehr buchen.', '{name}, I live on my dividends! If Haju invests the money instead of paying it out, I can’t book any more cruises.') },
          {
            t: 'concept', title: L('M&M-Dividendenirrelevanz', 'M&M dividend irrelevance'), slide: L('H2 · Folien 6–10', 'H2 · slides 6–10'), unlock: ['divirr', 'pv_div'],
            body: L('Der Aktienkurs ist der Barwert der künftigen Dividenden – trotzdem gilt: **Bei fixer Investitionspolitik** und perfekten Märkten (keine Steuern, Transaktionskosten, Informationsasymmetrien) ist es den Aktionären egal, welcher Teil des Gewinns ausgeschüttet wird. Rendite = Dividende + Kapitalgewinn: Eine tiefere Dividende heisst einfach einen entsprechend höheren Kapitalgewinn.', 'The share price is the PV of future dividends – nevertheless: **with fixed investment policy** and perfect markets (no taxes, transaction costs, information asymmetries), shareholders do not care what fraction of earnings is paid out. Return = dividends + capital gains: a lower dividend simply means a correspondingly higher capital gain.'),
          },
          {
            t: 'worked', title: L('Investieren mit oder ohne Dividende', 'Investing with or without a dividend'), slide: L('H2 · Folie 9', 'H2 · slide 9'),
            intro: L('1000 Aktien, Cash 1000, Anlagen 9000. Projekt: Kosten 1000, NPV 2000.', '1000 shares, cash 1000, fixed assets 9000. Project: cost 1000, NPV 2000.'),
            steps: [
              L('Kein Projekt: Wert 10 000 → **10** pro Aktie.', 'No project: value 10,000 → **10** per share.'),
              L('Projekt aus Cash, keine Dividende: Wert 12 000 → **12** pro Aktie.', 'Project funded from cash, no dividend: value 12,000 → **12** per share.'),
              L('Cash als Dividende auszahlen (1 pro Aktie) und das Projekt mit **neuen Aktien** für 1000 finanzieren. Gesamtwert 12 000, davon gehören 1000 den neuen Aktionären → alte Aktien 11 000 → **11** pro Aktie, neue Aktien: 1000/11 = 90.9 Stück.', 'Pay the cash as a dividend (1 per share) and finance the project with **new shares** worth 1000. Total value 12,000, of which 1000 belongs to new shareholders → old shares 11,000 → **11** per share, new shares: 1000/11 = 90.9.'),
              L('Alte Aktionäre: 11 + 1 Dividende = **12**. Gleich wie ohne Dividende!', 'Old shareholders: 11 + 1 dividend = **12**. Same as without the dividend!'),
            ],
          },
          { t: 'narr', text: (p) => L(`Haju-Tochter «Mini-Widget»: ${G.f(p.N, 0)} Aktien, Cash ${G.f(p.C, 0)}, Anlagen ${G.f(p.FA, 0)}. Ein Projekt kostet genau ${G.f(p.C, 0)} und hat einen NPV von ${G.f(p.NPV, 0)}. Variante: Das Cash wird als Dividende ausgeschüttet, das Projekt mit neuen Aktien finanziert.`, `Haju subsidiary "Mini-Widget": ${G.f(p.N, 0)} shares, cash ${G.f(p.C, 0)}, fixed assets ${G.f(p.FA, 0)}. A project costs exactly ${G.f(p.C, 0)} and has an NPV of ${G.f(p.NPV, 0)}. Variant: the cash is paid out as a dividend and the project is financed with new shares.`) },
          {
            t: 'num', q: L('Kurs pro Aktie, wenn das Projekt **ohne Dividende** aus dem Cash finanziert wird?', 'Price per share if the project is financed from cash **without a dividend**?'),
            a: (p) => irr(p).P1, xp: 6, explain: (p) => `$(${p.C} + ${p.FA} + ${p.NPV})/${p.N} = ${G.n(irr(p).P1)}$`,
          },
          {
            t: 'num', q: L('Kurs der alten Aktien **ex Dividende**, wenn das Cash ausgeschüttet und das Projekt mit neuen Aktien finanziert wird?', 'Price of the old shares **ex dividend** if the cash is paid out and the project financed with new shares?'),
            a: (p) => irr(p).Pex, xp: 10,
            hints: [L('Gesamtwert nach Investition minus das, was den neuen Aktionären gehört (ihre Einlage).', 'Total value after investment minus what belongs to the new shareholders (their contribution).')],
            explain: (p) => `$(${p.C + p.FA + p.NPV} - ${p.C})/${p.N} = ${G.n(irr(p).Pex)}$`,
          },
          {
            t: 'num', q: L('Wie viele neue Aktien muss die Firma ausgeben? (1 Dezimalstelle)', 'How many new shares must the firm issue? (1 decimal)'), dec: 1,
            a: (p) => irr(p).newSh, tol: { abs: 0.11 }, xp: 6, explain: (p) => `$${p.C}/${G.n(irr(p).Pex)} = ${G.n(irr(p).newSh, 1)}$`,
          },
          {
            t: 'num', q: L('Vermögen eines alten Aktionärs pro Aktie (Kurs ex + Dividende)?', 'Wealth of an old shareholder per share (ex price + dividend)?'),
            a: (p) => irr(p).Pex + p.C / p.N, xp: 6,
            explain: (p) => L(`$${G.n(irr(p).Pex)} + ${G.n(p.C / p.N)} = ${G.n(irr(p).Pex + p.C / p.N)}$ – genau gleich wie ohne Dividende.`, `$${G.n(irr(p).Pex)} + ${G.n(p.C / p.N)} = ${G.n(irr(p).Pex + p.C / p.N)}$ – exactly the same as without a dividend.`),
          },
          {
            t: 'concept', title: L('Homemade Dividends', 'Homemade dividends'), slide: L('H2 · Folie 10', 'H2 · slide 10'),
            body: L('Ist die Dividende **zu hoch**? Aktionär: zusätzliche Aktien kaufen · Firma: Aktien ausgeben.\nIst die Dividende **zu tief**? Aktionär: Aktien verkaufen · Firma: Aktien zurückkaufen.\n\nDie Dividendenpolitik ist irrelevant, weil Investoren sie **selbst rückgängig machen** können – vorausgesetzt, die Ausschüttung beeinflusst die Investitionspolitik nicht.', 'Dividend **too high**? Shareholder: buy more shares · Firm: issue shares.\nDividend **too low**? Shareholder: sell shares · Firm: repurchase shares.\n\nDividend policy is irrelevant because investors can **undo it themselves** – provided payout does not affect investment policy.'),
          },
          {
            t: 'choice', q: L('Was sagst du Oma Vreni?', 'What do you tell Grandma Vreni?'),
            options: [
              { text: L('Sie kann einen Teil ihrer Aktien verkaufen – eine «hausgemachte Dividende».', 'She can sell part of her shares – a "homemade dividend".'), ok: true, fb: L('Vreni: «Ah, wie beim Kuchen: Ob ich ein Stück abschneide oder du – der Kuchen ist gleich gross.»', 'Vreni: "Ah, like with cake: whether I cut a slice or you do – the cake is the same size."') },
              { text: L('Sie sollte warten: Der Kurs steigt ja, ihr Geld ist nur aufgeschoben.', 'She should wait: the price is rising, her money is only deferred.'), ok: false, fb: L('Bei perfekten Märkten kann sie jederzeit Aktien verkaufen.', 'In perfect markets she can sell shares at any time.') },
              { text: L('Haju sollte für sie das Projekt streichen und ausschütten.', 'Haju should cancel the project for her and pay out.'), ok: false, fb: L('Damit würde die Investitionspolitik geändert – und ein positiver NPV verschenkt.', 'That would change investment policy – and give away a positive NPV.') },
            ],
          },
          { t: 'effect', icon: '🍰', text: L('Oma Vreni versteht Dividendenirrelevanz jetzt besser als die meisten Analysten.', 'Grandma Vreni now understands dividend irrelevance better than most analysts.'), effect: { trust: 3, xp: 5 } },
        ],
      },

      {
        id: 'k4s3', title: L('Dieters Rückkaufprogramm', "Dieter's buyback programme"), kind: 'story', minutes: 12,
        blurb: L('Kursentwicklung bei Dividenden vs. Rückkauf', 'Share price under dividends vs. buybacks'),
        params: (R) => ({ C: R.pick([50, 65, 80]), r: R.pick([0.08, 0.1, 0.12]) }),
        steps: [
          { t: 'say', who: 'dieter', text: L('Alle grossen Firmen kaufen Aktien zurück! Seit den 90ern explodieren die Rückkäufe. Das treibt den Kurs! Wir machen das auch!', 'All the big firms buy back shares! Buybacks have exploded since the 90s. It drives the share price! We’re doing it too!') },
          { t: 'narr', text: (p) => L(`Die Haju-Tochter «Ewig-Widget» verdient C = ${p.C} pro Jahr, beginnend **heute** (Jahr 0), für immer. Kapitalkosten r = ${pc(p.r)}, 100 Aktien, perfekter Markt.`, `Haju subsidiary "Forever-Widget" earns C = ${p.C} per year, starting **today** (year 0), forever. Cost of capital r = ${pc(p.r)}, 100 shares, perfect market.`) },
          {
            t: 'num', q: L('**Szenario 1** (alles als Dividende): Wert aller Aktien **ex Dividende** heute?', '**Scenario 1** (all paid as dividend): value of all shares **ex dividend** today?'),
            a: (p) => bb(p).Vex, xp: 6, explain: (p) => L(`Ewige Rente ab Jahr 1: $${p.C}/${p.r} = ${G.n(bb(p).Vex)}$`, `Perpetuity from year 1: $${p.C}/${p.r} = ${G.n(bb(p).Vex)}$`),
          },
          {
            t: 'num', q: L('Und **cum Dividende** (vor der heutigen Auszahlung)?', 'And **cum dividend** (before today’s payout)?'),
            a: (p) => bb(p).Vcum, xp: 6, explain: (p) => `$${G.n(bb(p).Vex)} + ${p.C} = ${G.n(bb(p).Vcum)}$`,
          },
          {
            t: 'num', q: L('**Szenario 2:** Jedes Jahr wird C für Rückkäufe verwendet. Welcher **Anteil α** der Aktien wird jeweils zurückgekauft? (4 Dezimalstellen)', '**Scenario 2:** each year C is used for buybacks. What **fraction α** of the shares is repurchased each time? (4 decimals)'), dec: 4,
            a: (p) => bb(p).alpha, xp: 10,
            hints: [L('α = Wert der zurückgekauften Aktien / Wert aller Aktien (cum) = C / V^cum.', 'α = value of repurchased shares / value of all shares (cum) = C / V^cum.')],
            explain: (p) => `$\\alpha = \\frac{${p.C}}{${G.n(bb(p).Vcum)}} = \\frac{r}{1+r} = ${G.n(bb(p).alpha, 4)}$`,
          },
          {
            t: 'num', q: L('Kurs pro Aktie heute (cum, 100 Aktien)?', 'Price per share today (cum, 100 shares)?'),
            a: (p) => bb(p).P0, xp: 6, explain: (p) => `$${G.n(bb(p).Vcum)}/100 = ${G.n(bb(p).P0)}$`,
          },
          {
            t: 'num', q: L('Kurs pro Aktie in **einem Jahr** (cum) unter der Rückkaufpolitik?', 'Price per share in **one year** (cum) under the repurchase policy?'),
            a: (p) => bb(p).P1, xp: 10,
            hints: [L('Gesamtwert in einem Jahr ist wieder V^cum, aber es gibt nur noch 100 × (1 − α) Aktien.', 'Total value in one year is again V^cum, but only 100 × (1 − α) shares remain.')],
            explain: (p) => `$P_1 = \\frac{${G.n(bb(p).Vcum)}}{100(1 - ${G.n(bb(p).alpha, 4)})} = P_0 (1 + r) = ${G.n(bb(p).P1)}$`,
          },
          {
            t: 'concept', title: L('Kursentwicklung bei Rückkäufen', 'Share price under buybacks'), slide: L('H2 · Folien 12–14', 'H2 · slides 12–14'), unlock: 'buyb',
            body: L('Unter der Rückkaufpolitik wächst der Aktienkurs jedes Jahr mit den **Kapitalkosten**: $P_t = P_0 (1+r)^t$. Intuitiv: Aktionäre, die nicht verkaufen, müssen dieselbe Rendite verdienen wie die, die verkaufen – nämlich $r$.\n\nDasselbe passiert, wenn die Firma den Cash Flow zu $r$ reinvestiert. Der steigende Kurs ist ein **mechanischer** Effekt und schafft keinen Wert.', 'Under the repurchase policy the share price grows each year at the **cost of capital**: $P_t = P_0 (1+r)^t$. Intuitively: shareholders who don’t sell must earn the same return as those who sell – namely $r$.\n\nThe same happens if the firm reinvests the cash flow at $r$. The rising price is a **mechanical** effect and creates no value.'),
          },
          {
            t: 'choice', q: L('Dieter: «Siehst du? Der Kurs steigt jedes Jahr! Rückkäufe schaffen Wert!»', 'Dieter: "See? The price rises every year! Buybacks create value!"'),
            options: [
              { text: L('Nein – der Kursanstieg ersetzt nur die Dividende, die Rendite ist gleich.', 'No – the price rise merely replaces the dividend; the return is the same.'), ok: true },
              { text: L('Ja – weniger Aktien teilen sich denselben Gewinn, also steigt der Wert.', 'Yes – fewer shares share the same profit, so value goes up.'), ok: false, who: 'miller', fb: L('Im Dividendenszenario bleibt der Kurs ex Dividende konstant, dafür gibt es jedes Jahr Bargeld. Gleicher Barwert, andere Verpackung.', 'In the dividend scenario the ex-dividend price stays constant, but there is cash every year. Same present value, different packaging.') },
            ],
            explain: L('Dass Rückkäufe trotzdem beliebt sind, hat andere Gründe: **Steuern**, Flexibilität, Signalwirkung, Aktienoptionen der Manager – nächste Szenen.', 'Buybacks are popular for other reasons: **taxes**, flexibility, signalling, managers’ stock options – next scenes.'),
          },
          {
            t: 'choice', q: L('Du hast Aktienoptionen, die dir das Recht geben, eine **fixe Anzahl** Aktien zu kaufen. Was ist dir als Manager lieber?', 'You hold stock options giving you the right to buy a **fixed number** of shares. As a manager, which do you prefer?'), slide: 'H2 · F.15',
            options: [
              { text: L('Rückkauf – der Kurs fällt nicht ex Dividende.', 'Buyback – the price does not drop ex-dividend.'), ok: true, fb: L('Genau – ein Interessenkonflikt. Würden die Optionen einen fixen **Prozentsatz** aller Aktien abdecken, wäre es dir egal.', 'Exactly – a conflict of interest. If the options covered a fixed **percentage** of all shares, you would be indifferent.') },
              { text: L('Dividende – sie signalisiert Stärke und hebt den Kurs.', 'Dividend – it signals strength and lifts the price.'), ok: false, fb: L('Die Dividende senkt den Kurs ex Dividende – schlecht für deine Optionen.', 'The dividend lowers the ex-dividend price – bad for your options.') },
              { text: L('Egal – unter M&M ist der Wert gleich.', 'Indifferent – under M&M value is the same.'), ok: false, fb: L('Für die Aktionäre insgesamt ja. Deine Optionen beziehen sich aber auf eine **fixe Anzahl** Aktien: Nach einer Dividende ist jede Aktie weniger wert, nach einem Rückkauf nicht.', 'For shareholders as a whole, yes. But your options cover a **fixed number** of shares: after a dividend each share is worth less, after a buyback it is not.') },
            ],
          },
          { t: 'effect', icon: '🔁', text: L('Dieter streicht «Rückkäufe schaffen Wert» von seinem Flipchart. Er schreibt «Steuern?» darunter.', 'Dieter crosses out "buybacks create value" on his flip chart. He writes "taxes?" underneath.'), effect: { xp: 5 } },
        ],
      },

      {
        id: 'k4s4', title: L('Herr Abzug und die Ausschüttungssteuern', 'Herr Abzug and payout taxes'), kind: 'story', minutes: 14,
        blurb: L('Klassisches System, Imputation, Clienteles, Ex-Dividend-Abschlag', 'Classical system, imputation, clienteles, ex-dividend drop'),
        params: (R) => ({ Tc: R.pick([0.2, 0.25, 0.35]), Td: R.pick([0.3, 0.35]), Tg: R.pick([0.15, 0.2]), basis: R.pick([10, 20, 30]), imp: R.pick([0.15, 0.2]), Tp: R.pick([0.25, 0.3, 0.4]), D: R.pick([2, 4, 5]), T: R.pick([0.2, 0.3, 0.4]) }),
        steps: [
          { t: 'say', who: 'abzug', text: L('Sie sagen, Ausschüttungen seien irrelevant? Charmant. In der Realität besteuert der Staat Dividenden und Kapitalgewinne unterschiedlich. Darf ich?', 'You say payouts are irrelevant? Charming. In reality the state taxes dividends and capital gains differently. May I?') },
          {
            t: 'concept', title: L('Klassisches Steuersystem (Doppelbesteuerung)', 'Classical tax system (double taxation)'), slide: L('H2 · Folien 18–20', 'H2 · slides 18–20'), unlock: 'classic',
            body: L('Gewinne werden einmal bei der Firma und nochmals beim Aktionär besteuert. Beim **Rückkauf** wird nur der Gewinn über dem Einstandswert (**Basis**) besteuert, oft zu einem tieferen Satz – und der Investor kann den Zeitpunkt wählen.', 'Profits are taxed once at the firm and again at the shareholder. With a **buyback** only the gain above the purchase price (**basis**) is taxed, often at a lower rate – and the investor can choose the timing.'),
          },
          {
            t: 'table', xp: 22,
            q: (p) => L(`EBIT 100, $T_c = ${pc(p.Tc)}$, Dividendensteuer ${pc(p.Td)}, Kapitalgewinnsteuer ${pc(p.Tg)}, Basis der zurückgekauften Aktien ${p.basis}. Alles wird ausgeschüttet.`, `EBIT 100, $T_c = ${pc(p.Tc)}$, dividend tax ${pc(p.Td)}, capital gains tax ${pc(p.Tg)}, basis of the repurchased shares ${p.basis}. Everything is paid out.`),
            cols: ['', L('Dividende', 'Dividend'), L('Rückkauf', 'Repurchase')],
            rows: (p) => {
              const E = 100 * (1 - p.Tc);
              return [
                { label: L('Gewinn nach Firmensteuer', 'Earnings after corporate tax'), cells: [{ a: E }, { a: E }] },
                { label: L('Persönliche Steuer', 'Personal tax'), cells: [{ a: E * p.Td }, { a: (E - p.basis) * p.Tg }] },
                { label: L('Nach persönlicher Steuer', 'After personal tax'), cells: [{ a: E * (1 - p.Td) }, { a: E - (E - p.basis) * p.Tg }] },
              ];
            },
            hints: [L('Rückkauf: Steuer = (Ausschüttung − Basis) × $T_g$.', 'Repurchase: tax = (distribution − basis) × $T_g$.')],
            explain: L('Im klassischen System sind Rückkäufe steuerlich überlegen – Firmen könnten Wert schaffen, indem sie Dividenden durch Rückkäufe ersetzen (H2, F.19). Seit 2003 sind die US-Sätze für beide 15 % – der Vorteil ist kleiner, aber wegen der Basis nicht null.', 'In the classical system buybacks are tax-advantaged – firms could create value by replacing dividends with buybacks (H2, slide 19). Since 2003 US rates are 15% for both – the advantage is smaller, but not zero because of the basis.'),
          },
          {
            t: 'concept', title: L('Imputationssystem', 'Imputation system'), slide: L('H2 · Folien 22–23', 'H2 · slides 22–23'), unlock: 'imput',
            body: L('Die Firma zahlt eine **Nettodividende**, der Investor gilt aber als Empfänger einer höheren **Bruttodividende** und erhält eine Steuergutschrift. Bei **voller Imputation** ist der Imputationssatz = Firmensteuersatz.', 'The firm pays a **net dividend**, but the investor is treated as receiving a larger **gross dividend** and gets a tax credit. With **full imputation**, the imputation rate = corporate tax rate.'),
            tex: '\\text{Gross dividend} = \\frac{\\text{Net dividend}}{1 - \\text{imputation rate}}',
          },
          {
            t: 'num', q: (p) => L(`Partielle Imputation: Nettodividende 65, Imputationssatz ${pc(p.imp)}. Wie hoch ist die **Bruttodividende**?`, `Partial imputation: net dividend 65, imputation rate ${pc(p.imp)}. What is the **gross dividend**?`),
            a: (p) => 65 / (1 - p.imp), xp: 8, explain: (p) => `$65/(1 - ${p.imp}) = ${G.n(65 / (1 - p.imp))}$`,
          },
          {
            t: 'num', q: (p) => L(`Persönlicher Steuersatz ${pc(p.Tp)}. Was bleibt dem Investor nach Steuern?`, `Personal tax rate ${pc(p.Tp)}. What does the investor keep after tax?`),
            a: (p) => (65 / (1 - p.imp)) * (1 - p.Tp), xp: 8,
            explain: (p) => `$${G.n(65 / (1 - p.imp))} \\times (1 - ${p.Tp}) = ${G.n((65 / (1 - p.imp)) * (1 - p.Tp))}$`,
          },
          {
            t: 'choice', q: L('Welche Investoren bevorzugen im Imputationssystem klar Dividenden gegenüber Rückkäufen?', 'Which investors clearly prefer dividends over buybacks under imputation?'), slide: 'H2 · F.23',
            options: [
              { text: L('Steuerbefreite Investoren wie Pensionskassen und Stiftungen', 'Tax-exempt investors such as pension funds and charities'), ok: true },
              { text: L('Investoren mit dem höchsten persönlichen Steuersatz', 'Investors in the highest personal tax bracket'), ok: false, fb: L('Bei Imputation wird die Firmensteuer angerechnet. Hoch Besteuerte zahlen nach. Am meisten profitieren Steuerbefreite: Sie erhalten bei voller Imputation die ganze Bruttodividende zurück.', 'Under imputation the corporate tax is credited. High-bracket investors pay extra. Tax-exempt investors gain most: with full imputation they get the whole gross dividend.') },
              { text: L('Ausländische Investoren ohne Anrechnungsanspruch', 'Foreign investors without a tax credit'), ok: false, fb: L('Ohne Anrechnung ist die Firmensteuer für sie verloren – sie haben keinen Grund, Dividenden zu bevorzugen.', 'Without the credit the corporate tax is lost to them – they have no reason to prefer dividends.') },
            ],
            explain: L('Beispiel: EBIT 100, $T_c$ 35 %. Pensionskasse mit 0 % Steuern: volle Imputation 100, Rückkauf nur 65.', 'Example: EBIT 100, $T_c$ 35%. Pension fund with 0% tax: full imputation 100, buyback only 65.'),
          },
          {
            t: 'concept', title: L('Clienteles und der Ex-Dividend-Abschlag', 'Clienteles and the ex-dividend drop'), slide: L('H2 · Folien 24–25', 'H2 · slides 24–25'), unlock: 'clien',
            body: L('**Clientele-Hypothese:** Hochdividendenaktien ziehen Investoren mit tiefen Steuersätzen an, Tiefdividendenaktien solche mit hohen Sätzen. Das schwächt die Steuereffekte ab – zurück Richtung M&M.\n\nWie stark fällt der Kurs am Ex-Tag? Werden Dividenden mit $T$ besteuert (Kapitalgewinne nicht), dann:', '**Clientele hypothesis:** high-yield stocks attract low-tax investors, low-yield stocks high-tax investors. This softens tax effects – back towards M&M.\n\nHow much does the price fall on the ex-date? If dividends are taxed at $T$ (capital gains not):'),
            tex: '\\frac{P^{cum} - P^{ex}}{D} = 1 - T',
            after: L('Empirisch ist das Verhältnis < 1 und steigt mit der Dividendenrendite – passt zur Clientele-Hypothese.', 'Empirically the ratio is < 1 and rises with dividend yield – consistent with the clientele hypothesis.'),
          },
          {
            t: 'num', q: (p) => L(`**Ex-Div-Detektiv:** Die Aktie zahlt eine Dividende von ${p.D}. Am Ex-Tag fällt der Kurs um ${G.f(p.D * (1 - p.T), 2)}. Welcher Steuersatz auf Dividenden ist im Preis eingebaut? (in %)`, `**Ex-div detective:** the stock pays a dividend of ${p.D}. On the ex-date the price falls by ${G.f(p.D * (1 - p.T), 2)}. Which dividend tax rate is priced in? (in %)`), unit: '%',
            a: (p) => p.T * 100, xp: 10, explain: (p) => `$1 - ${G.n(p.D * (1 - p.T))}/${p.D} = ${G.n(p.T * 100, 0)}\\%$`,
          },
          {
            t: 'choice', q: L('Eine Aktie zeigt einen sehr **kleinen** Kursabschlag am Ex-Tag. Was sagt das über ihre Aktionäre?', 'A stock shows a very **small** price drop on the ex-date. What does this say about its shareholders?'),
            options: [
              { text: L('Sie sind hoch besteuert – die Dividende ist für sie wenig wert.', 'They are highly taxed – the dividend is worth little to them.'), ok: true },
              { text: L('Der Markt hat die Dividende schon vor dem Ex-Tag eingepreist.', 'The market already priced in the dividend before the ex-date.'), ok: false, fb: L('Eingepreist ist sie im Cum-Kurs. Am Ex-Tag geht der Anspruch verloren – wie stark der Kurs fällt, zeigt, wie viel den Aktionären die Dividende **nach Steuern** wert ist.', 'It is priced in the cum price. On the ex-date the claim is lost – the size of the drop shows how much the dividend is worth to shareholders **after tax**.') },
              { text: L('Sie sind steuerbefreit – die Dividende ist für sie voll wert.', 'They are tax-exempt – the dividend is worth its full value to them.'), ok: false, fb: L('Dann wäre der Abschlag gleich der vollen Dividende.', 'Then the drop would equal the full dividend.') },
            ],
          },
          { t: 'say', who: 'abzug', text: L('Sehen Sie? Steuern sind nie irrelevant. Ausser für mich – ich habe einen sehr guten Steuerberater. Mich.', 'You see? Taxes are never irrelevant. Except for me – I have a very good tax adviser. Me.') },
          { t: 'effect', icon: '🧾', text: L('Steuerseite der Ausschüttungspolitik gemeistert.', 'Tax side of payout policy mastered.'), effect: { trust: 3, xp: 5 } },
        ],
      },

      {
        id: 'k4s5', title: L('Signale an den Markt', 'Signals to the market'), kind: 'story', minutes: 10,
        blurb: L('Informationsgehalt von Dividenden und Rückkäufen', 'Information content of dividends and buybacks'),
        steps: [
          { t: 'narr', text: L('Einen Tag vor der GV. Die Börsenzeitung titelt: «Konkurrent Gizmo AG streicht Dividende – Aktie bricht ein».', 'One day before the AGM. The financial paper headlines: "Competitor Gizmo AG cancels dividend – shares plunge".') },
          { t: 'say', who: 'dieter', text: L('Wenn Dividenden laut M&M egal sind, warum fällt dann der Kurs, wenn sie gestrichen werden?!', 'If dividends don’t matter according to M&M, why does the price fall when they are cancelled?!') },
          {
            t: 'concept', title: L('Informationsgehalt von Ausschüttungen', 'Information content of payouts'), slide: L('H2 · Folien 26–31', 'H2 · slides 26–31'), unlock: 'signal',
            body: L('US-Evidenz (Healy & Palepu 1988): abnormale Rendite bei **Dividendenstreichung −9.5 %**, bei **Initiierung +3.9 %**. Dividendenerhöhungen sind gute Nachrichten; aktuelle und künftige Gewinne hängen positiv mit Dividendenänderungen zusammen.\n\nRückkaufprogramme: Ankündigungseffekt ca. **+2.3 %** über 7 Tage; Firmen mit tiefem Markt-Buchwert-Verhältnis profitieren langfristig mehr. Firmen können «Dips kaufen» und Kurse stabilisieren.\n\n**Warum sind Dividenden Signale?** Ein hohes Dividendenversprechen muss für «schlechte» Firmen **kostspielig** sein – z. B. weil sie sonst teures externes Kapital aufnehmen müssten.', 'US evidence (Healy & Palepu 1988): abnormal return on **dividend omission −9.5%**, on **initiation +3.9%**. Dividend increases are good news; current and future earnings are positively related to dividend changes.\n\nRepurchase programmes: announcement effect about **+2.3%** over 7 days; low market-to-book firms benefit more in the long run. Firms can "buy on dips" and stabilise prices.\n\n**Why are dividends signals?** A high dividend promise must be **costly** for "bad" firms – e.g. because they would otherwise need expensive external financing.'),
          },
          {
            t: 'table', xp: 14, slide: 'H2 · F.31',
            q: L('Boeing kündigte am 31.8.1998 einen Aktienrückkauf an. Berechne die kumulierten abnormalen Renditen (in %, 2 Dezimalstellen).', 'Boeing announced a share buyback on 31 Aug 1998. Compute the cumulative abnormal returns (in %, 2 decimals).'),
            cols: [L('Datum', 'Date'), L('Abnormale Rendite (%)', 'Abnormal return (%)'), L('Kumuliert (%)', 'Cumulative (%)')],
            rows: [
              { label: 'Fr 28.8.98', cells: [-1.55, { a: -1.55 }] },
              { label: 'Mo 31.8.98', cells: [-2.04, { a: -3.59 }] },
              { label: 'Di 1.9.98', cells: [3.01, { a: -0.58 }] },
              { label: 'Mi 2.9.98', cells: [3.22, { a: 2.64 }] },
              { label: 'Do 3.9.98', cells: [2.48, { a: 5.12 }] },
              { label: 'Fr 4.9.98', cells: [-0.96, { a: 4.16 }] },
            ],
            explain: L('Nach einem schwachen Start (der 31.8.98 war ein Crash-Tag) steigt die kumulierte abnormale Rendite auf rund +4 %. Die Folie zeigt 4.16 % (leichte Rundungsdifferenzen in den Tageswerten).', 'After a weak start (31 Aug 1998 was a crash day), the cumulative abnormal return rises to about +4%. The slide shows 4.16% (slight rounding differences in the daily values).'),
          },
          {
            t: 'reflect', xp: 12, slide: 'PS3 · Q4',
            q: L('«Es ist gut dokumentiert, dass Kurse steigen, wenn Firmen Dividendenerhöhungen ankündigen. Wie kann man dann sagen, Dividendenpolitik sei irrelevant?»', '"It is well documented that stock prices tend to rise when firms announce increases in their dividend payouts. How, then, can it be said that dividend policy is irrelevant?"'),
            model: L('M&M sagt: Bei **gegebener Investitionspolitik** und gegebener Information ändert die Ausschüttung den Wert nicht. Die Kursreaktion entsteht nicht durch die Dividende an sich, sondern durch die **Information**, die sie enthält: Manager erhöhen Dividenden nur, wenn sie nachhaltig höhere Gewinne erwarten (Lintner, Glättung). Der Markt revidiert also seine Erwartungen über die künftigen Cash Flows – die Dividende ist ein **Signal**. Das ist mit M&M vereinbar, verlangt aber Informationsasymmetrie, also eine Abweichung von den perfekten Märkten.', 'M&M says: for **given investment policy** and given information, payout does not change value. The price reaction is not caused by the dividend itself but by the **information** it conveys: managers raise dividends only when they expect sustainably higher earnings (Lintner, smoothing). The market revises its expectations of future cash flows – the dividend is a **signal**. This is consistent with M&M, but requires information asymmetry, i.e. a departure from perfect markets.'),
          },
          { t: 'effect', icon: '📡', text: L('Du bist bereit für die Generalversammlung.', 'You are ready for the AGM.'), effect: { xp: 5 } },
        ],
      },

      {
        id: 'k4s6', title: L('Boss: Die Generalversammlung', 'Boss: The AGM'), kind: 'boss', minutes: 15,
        blurb: L('Eigenkapitalfinanzierung mit persönlichen Steuern (PS3, Aufgabe 1)', 'Equity financing with personal taxes (PS3, question 1)'),
        params: (R) => ({ X: R.pick([40, 50]), Y: R.pick([80, 90, 100]), r: R.pick([0.08, 0.1]), T: R.pick([0.2, 0.3]) }),
        steps: [
          { t: 'narr', text: L('Kongresshaus Zürich, 10:00. 400 Aktionäre, Gratis-Gipfeli, gespannte Stimmung. Hedgy McFund sitzt in der ersten Reihe.', 'Kongresshaus Zurich, 10:00. 400 shareholders, free croissants, tense atmosphere. Hedgy McFund sits in the front row.') },
          { t: 'say', who: 'hedgy', text: (p) => L(`Haju will ein neues Start-up, «Widget Labs», als eigenständige Firma gründen und dafür ${p.X} Mio. Eigenkapital aufnehmen. Das Projekt dauert eine Periode und bringt ${p.Y} nach Firmensteuern, dann wird die Firma aufgelöst. Diskontsatz ${pc(p.r)}, persönlicher Steuersatz ${pc(p.T)} auf Dividenden **und** Kapitalgewinne. Wie viel der Firma müssen Sie verkaufen?`, `Haju wants to found a new start-up, "Widget Labs", as a stand-alone firm and raise CHF ${p.X}m of equity for it. The project lasts one period and returns ${p.Y} after corporate taxes, then the firm is wound up. Discount rate ${pc(p.r)}, personal tax rate ${pc(p.T)} on dividends **and** capital gains. How much of the firm do you need to sell?`) },
          {
            t: 'concept', title: L('Die Logik der Aufgabe', 'The logic of the problem'), slide: L('H2 · Folie 21 · PS3 Q1', 'H2 · slide 21 · PS3 Q1'),
            body: L('Neue Investoren kaufen den Anteil $\\gamma$ für ${X}$ und verlangen nach persönlichen Steuern die Rendite $r$. Am Ende ist die Firma wertlos – die Investoren erleiden einen **Kapitalverlust** von ${X}$.\n• **(a) Dividende, Verlust nicht verrechenbar:** Sie erhalten $\\gamma Y (1-T)$.\n• **(b) Dividende, Verlust verrechenbar:** Zusätzlich sparen sie $T \\cdot X$ Steuern auf anderen Gewinnen. (Ökonomisch identisch mit einer Ausschüttung per **Rückkauf**, H2 F.21.)', 'New investors buy fraction $\\gamma$ for ${X}$ and require return $r$ after personal taxes. At the end the firm is worthless – investors suffer a **capital loss** of ${X}$.\n• **(a) Dividend, loss not deductible:** they receive $\\gamma Y (1-T)$.\n• **(b) Dividend, loss deductible:** they additionally save $T \\cdot X$ in taxes on other gains. (Economically identical to paying out via a **repurchase**, H2 slide 21.)'),
          },
          {
            t: 'num', boss: true, q: L('(a) Marktwert des gesamten Eigenkapitals nach der Investition, wenn Kapitalverluste **nicht** verrechnet werden können?', '(a) Market value of all equity after the investment if capital losses **cannot** be offset?'),
            a: (p) => ga(p).Va, xp: 10,
            hints: [L('Der Wert ist der Barwert dessen, was den Aktionären nach persönlichen Steuern bleibt.', 'The value is the PV of what shareholders keep after personal taxes.')],
            mistakes: [{ a: (p) => p.Y / (1 + p.r), fb: L('Die persönliche Steuer auf die Dividende fehlt.', 'The personal tax on the dividend is missing.') }],
            explain: (p) => `$V = \\frac{${p.Y} \\times (1 - ${p.T})}{${G.n(1 + p.r)}} = ${G.n(ga(p).Va)}$`,
          },
          {
            t: 'num', boss: true, q: L('(a) Welchen **Anteil γ** müssen Sie verkaufen? (in %)', '(a) What **fraction γ** do you need to sell? (in %)'), unit: '%',
            a: (p) => ga(p).gA * 100, tol: { abs: 0.06 }, xp: 10, explain: (p) => `$\\gamma = ${p.X}/${G.n(ga(p).Va)} = ${G.n(ga(p).gA * 100)}\\%$`,
          },
          {
            t: 'num', boss: true, q: L('(b) Und wenn der Kapitalverlust mit anderen Gewinnen verrechnet werden kann: Anteil γ? (in %)', '(b) And if the capital loss can be offset against other gains: fraction γ? (in %)'), unit: '%',
            a: (p) => ga(p).gB * 100, tol: { abs: 0.06 }, xp: 14,
            hints: [(p) => L(`Bedingung: $\\frac{\\gamma \\cdot ${p.Y}(1-${p.T}) + ${p.T} \\cdot ${p.X}}{${G.n(1 + p.r)}} = ${p.X}$`, `Condition: $\\frac{\\gamma \\cdot ${p.Y}(1-${p.T}) + ${p.T} \\cdot ${p.X}}{${G.n(1 + p.r)}} = ${p.X}$`)],
            explain: (p) => `$\\gamma = \\frac{${p.X}(${G.n(1 + p.r)} - ${p.T})}{${p.Y}(1 - ${p.T})} = ${G.n(ga(p).gB * 100)}\\%$`,
          },
          {
            t: 'num', boss: true, q: L('(b) Marktwert des gesamten Eigenkapitals?', '(b) Market value of all equity?'),
            a: (p) => ga(p).Vb, xp: 8, explain: (p) => `$V = ${p.X}/${G.n(ga(p).gB, 4)} = ${G.n(ga(p).Vb)}$`,
          },
          {
            t: 'choice', boss: true, q: L('Hedgy: «Welche Ausschüttungsform ist für die **bestehenden** Haju-Aktionäre besser?»', 'Hedgy: "Which form of payout is better for the **existing** Haju shareholders?"'),
            options: [
              { text: L('Rückkauf bzw. verrechenbarer Verlust – man gibt weniger der Firma ab.', 'Buyback or deductible loss – less of the firm is given away.'), ok: true, fb: L('Hedgy nickt. «Endlich jemand, der rechnen kann.»', 'Hedgy nods. "Finally someone who can count."') },
              { text: L('Dividende – die neuen Investoren zahlen dafür einen höheren Preis.', 'Dividend – new investors pay a higher price for it.'), ok: false, fb: L('Bei Dividende ohne Verlustverrechnung fliesst mehr an den Staat – die neuen Investoren verlangen einen grösseren Anteil.', 'With a dividend and no loss offset, more goes to the state – new investors demand a larger stake.') },
            ],
          },
          {
            t: 'reflect', boss: true, xp: 10,
            q: L('Oma Vreni fragt vom Mikrofon aus: «Also ist die Dividendenpolitik doch nicht egal?»', 'Grandma Vreni asks from the microphone: "So dividend policy isn’t irrelevant after all?"'),
            model: L('In **perfekten Märkten** (M&M) ist sie egal. In der Realität können **Steuern** (unterschiedliche Sätze, Basis, Verlustverrechnung, Imputation), **Informationsasymmetrien** (Signale) und **Clienteles** sie relevant machen. Investoren mögen Ausschüttungen grundsätzlich (positive Ankündigungseffekte), Rückkäufe sind in klassischen Systemen steuerlich oft günstiger – Imputationssysteme bevorzugen Dividenden für tief besteuerte Investoren.', 'In **perfect markets** (M&M) it is irrelevant. In reality **taxes** (different rates, basis, loss offset, imputation), **information asymmetries** (signals) and **clienteles** can make it relevant. Investors generally like payouts (positive announcement effects); in classical systems buybacks are often cheaper tax-wise – imputation systems favour dividends for low-tax investors.'),
          },
          { t: 'say', who: 'vreni', text: L('Wunderbar erklärt! Ich beantrage einen Applaus für {name}.', 'Wonderfully explained! I propose a round of applause for {name}.') },
          { t: 'effect', icon: '👏', text: L('Die Generalversammlung genehmigt alle Anträge mit 94 %. Hedgy enthält sich – für ihn ein Liebesbeweis.', 'The AGM approves all motions with 94%. Hedgy abstains – for him, a declaration of love.'), effect: { value: 12, trust: 10, xp: 20 } },
        ],
      },
    ],

    side: [],

    exam: [
      {
        id: 'k4e1', title: L('PS3 · Aufgabe 1: Stand-alone-Projekt', 'PS3 · Question 1: Stand-alone project'), kind: 'exam', minutes: 12,
        blurb: L('Persönliche Steuern und Eigenkapitalaufnahme', 'Personal taxes and raising equity'),
        steps: [
          { t: 'narr', text: 'Suppose you have a project you want to finance as a stand alone firm by raising equity. You need to raise 40 to make the necessary investments. The project lasts for one period (after which the new company will be wound up) and will return 65 after corporate taxes. The discount rate is 10% and the personal tax rate is 30% (on dividends as well as capital gains). How much of the company do you need to sell and what is the market value of the equity once the investment has been made?' },
          { t: 'num', q: '(a) All earnings are distributed as a dividend; capital losses cannot be used. Market value of equity?', a: (65 * 0.7) / 1.1, xp: 8, explain: '$65 \\times 0.7 / 1.1 = 41.36$' },
          { t: 'num', q: '(a) Fraction sold (in %)?', a: (40 / ((65 * 0.7) / 1.1)) * 100, unit: '%', tol: { abs: 0.06 }, xp: 6, explain: '$40/41.36 = 96.70\\%$' },
          { t: 'num', q: '(b) Capital losses can be used to decrease capital gains elsewhere. Fraction sold (in %)?', a: ((44 - 12) / 45.5) * 100, unit: '%', tol: { abs: 0.06 }, xp: 8, explain: L('$(45.5\\gamma + 0.3 \\times 40)/1.1 = 40 \\Rightarrow \\gamma = 32/45.5 = 70.33\\%$ – identisch mit dem Rückkauf-Beispiel (H2, F.21).', '$(45.5\\gamma + 0.3 \\times 40)/1.1 = 40 \\Rightarrow \\gamma = 32/45.5 = 70.33\\%$ – identical to the repurchase example (H2, slide 21).') },
          { t: 'num', q: '(b) Market value of equity?', a: 40 / ((44 - 12) / 45.5), xp: 6, explain: '$40/0.7033 = 56.88$' },
        ],
      },
      {
        id: 'k4e2', title: L('PS3 · Aufgabe 2a: ABC im klassischen System', 'PS3 · Question 2a: ABC under the classical system'), kind: 'exam', minutes: 6,
        blurb: L('Wert pro Aktie bei voller Dividendenausschüttung', 'Value per share with full dividend payout'),
        steps: [
          { t: 'narr', text: 'Suppose the all equity firm ABC will have a pre-tax cash flow of 100 per year in perpetuity, starting with next year. Current (year 0) cash flows are 0. Classical (double taxation) system: corporate tax rate 40%, personal tax for both dividends and capital gains 20%. The after personal taxes discount rate is 10% per year and there are 200 shares.' },
          { t: 'num', q: '(a) What is the current value per share if the company pays all its after-tax cash flows in dividends?', a: (100 * 0.6 * 0.8) / 0.1 / 200, xp: 10, explain: L('Nach Steuern: $100 \\times 0.6 \\times 0.8 = 48$ pro Jahr → $48/0.1 = 480$ → $480/200 = 2.40$ pro Aktie.', 'After taxes: $100 \\times 0.6 \\times 0.8 = 48$ per year → $48/0.1 = 480$ → $480/200 = 2.40$ per share.') },
        ],
      },
      {
        id: 'k4e3', title: L('BMA Q18/19: Formaggio Vecchio', 'BMA Q18/19: Formaggio Vecchio'), kind: 'exam', minutes: 8,
        blurb: L('Ex-Dividend-Datum, Kursabschlag, Rückkauf vs. Dividende', 'Ex-dividend date, price drop, buyback vs. dividend'),
        steps: [
          { t: 'narr', text: 'Formaggio Vecchio has just announced its regular quarterly cash dividend of $1 per share.' },
          { t: 'choice', q: '(a) When will the stock price fall to reflect this dividend payment?', options: [{ text: 'On the ex-dividend date', ok: true }, { text: 'On the record date', ok: false }, { text: 'On the payment date', ok: false }, { text: 'On the declaration date', ok: false }], explain: L('Wer ab dem Ex-Tag kauft, erhält die Dividende nicht mehr.', 'Investors buying from the ex-date on no longer receive the dividend.') },
          { t: 'num', q: '(b) Assume that there are no taxes. By how much is the stock price likely to fall?', a: 1, xp: 4, explain: L('Sonst gäbe es Arbitrage: kurz vor Ex kaufen, danach verkaufen.', 'Otherwise there would be arbitrage: buy just before ex, sell afterwards.') },
          { t: 'num', q: '(c) All investors pay tax of 30% on dividends and nothing on capital gains. Likely fall in the stock price?', a: 0.7, xp: 6, explain: '$1 \\times (1 - 0.3) = 0.70$' },
          { t: 'choice', q: '(d) Same as (c), except that security dealers pay tax on both dividends and capital gains (at the same rate). How would you expect your answer to (c) to change?', options: [{ text: L('Der Abschlag nähert sich 1 – Händler arbitragieren Abweichungen weg.', 'The drop moves towards 1 – dealers arbitrage away deviations.'), ok: true }, { text: L('Er bleibt bei 0.70 – die Händler zahlen ja auch Steuern.', 'It stays at 0.70 – the dealers pay taxes too.'), ok: false }, { text: L('Er sinkt unter 0.70 – die Steuerlast im Markt steigt.', 'It falls below 0.70 – the tax burden in the market rises.'), ok: false }], explain: L('Für Händler mit gleichem Satz auf beides gilt: Gewinn = $(D - (P^{cum} - P^{ex}))(1 - t)$ → Null nur bei Abschlag = D.', 'For dealers taxed equally on both: profit = $(D - (P^{cum} - P^{ex}))(1 - t)$ → zero only if the drop = D.') },
          { t: 'num', q: 'Q19 (a): No taxes, stock price 100 immediately after the announcement. If you own 100 shares, what is the value of your investment?', a: 10000, dec: 0, xp: 4, explain: L('$100 \\times 100 = 10\\,000$. Nach der Dividende: $100 \\times 99 + 100 = 10\\,000$ – unverändert.', '$100 \\times 100 = 10{,}000$. After the dividend: $100 \\times 99 + 100 = 10{,}000$ – unchanged.') },
          { t: 'choice', q: 'Q19 (b): Formaggio cancels the dividend and repurchases 1% of its stock at 100. Do you rejoice or yawn?', options: [{ text: L('Gähnen – mein Vermögen bleibt gleich', 'Yawn – my wealth stays the same'), ok: true }, { text: L('Jubeln – der Kurs steigt nach dem Rückkauf', 'Rejoice – the price rises after the buyback'), ok: false }, { text: L('Ärgern – ich bekomme kein Bargeld mehr', 'Be annoyed – I no longer get any cash'), ok: false }], explain: L('Ohne Steuern ist es egal, ob 100 als Dividende oder per Rückkauf ausgeschüttet werden (Vermögen bleibt 10 000).', 'Without taxes it does not matter whether 100 is paid as a dividend or via a buyback (wealth stays 10,000).') },
        ],
      },
    ],
  });
})(window.GAME);
