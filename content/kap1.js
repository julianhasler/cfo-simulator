/* Kapitel 1 – Der erste Tag
 * Handout 1, Folien 1–9 (NPV, Cash Flows, Fisher Separation) + Problem Set 1 */
(function (G) {
  const L = G.L;
  const pc = (x, d) => G.pc(x, d);

  /* ---------- Widget: Diskont-Slider ---------- */
  G.registerWidget('discountSlider', (el, st, ctx, ui) => {
    const cfs = st.cfs;
    if (ctx.static) { el.append(ui.rich(L('Interaktive Grafik: Barwerte der Cash Flows in Abhängigkeit vom Zinssatz.', 'Interactive chart: present values of the cash flows as a function of the interest rate.'))); return; }
    el.append(ui.rich(st.text));
    const NS = 'http://www.w3.org/2000/svg';
    const W = 560, H = 230, top = 24, base = 190, left = 20;
    const n = cfs.length - 1;
    const max = Math.max(...cfs.slice(1));
    const slot = (W - left * 2) / n;
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    svg.setAttribute('role', 'img');
    const mk = (tag, attrs) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); svg.append(e); return e; };
    mk('line', { x1: left, x2: W - left, y1: base, y2: base, style: 'stroke:var(--border);stroke-width:1' });
    const bars = [];
    for (let t = 1; t <= n; t++) {
      const x = left + (t - 1) * slot + slot * 0.18;
      const w = slot * 0.64;
      const hNom = ((base - top) * cfs[t]) / max;
      mk('rect', { x, y: base - hNom, width: w, height: hNom, rx: 3, style: 'fill:none;stroke:var(--muted);stroke-dasharray:4 3' });
      const pv = mk('rect', { x, width: w, rx: 3, style: 'fill:var(--accent);opacity:.85' });
      const lbl = mk('text', { x: x + w / 2, 'text-anchor': 'middle', style: 'fill:var(--text);font-size:13px;font-variant-numeric:tabular-nums' });
      const yr = mk('text', { x: x + w / 2, y: base + 18, 'text-anchor': 'middle', style: 'fill:var(--muted);font-size:12px' });
      yr.textContent = ui.T(L('Jahr ', 'Year ')) + t;
      bars.push({ t, pv, lbl });
    }
    const range = ui.h('input', { type: 'range', min: 0, max: 30, step: 0.5, value: 10, 'aria-label': 'r' });
    const rOut = ui.h('b');
    const npvOut = ui.h('span', { class: 'bigval' });
    const pvOut = ui.h('span', { class: 'muted' });
    const draw = () => {
      const r = Number(range.value) / 100;
      rOut.textContent = pc(r, 1);
      let pvSum = 0;
      for (const b of bars) {
        const v = cfs[b.t] / Math.pow(1 + r, b.t);
        pvSum += v;
        const hh = ((base - top) * v) / max;
        b.pv.setAttribute('y', base - hh);
        b.pv.setAttribute('height', hh);
        b.lbl.setAttribute('y', base - hh - 6);
        b.lbl.textContent = G.f(v, 1);
      }
      const npv = pvSum + cfs[0];
      npvOut.textContent = 'NPV = ' + G.f(npv, 2);
      npvOut.className = 'bigval ' + (npv >= 0 ? 'pos' : 'neg');
      pvOut.textContent = ui.T(L(`PV der Cash Flows ${G.f(pvSum, 2)} − Investition ${G.f(-cfs[0], 0)}`, `PV of cash flows ${G.f(pvSum, 2)} − investment ${G.f(-cfs[0], 0)}`));
    };
    range.addEventListener('input', draw);
    el.append(svg,
      ui.h('div', { class: 'row', style: 'margin-top:6px' }, ui.h('span', {}, ui.T(L('Zinssatz r = ', 'Interest rate r = '))), rOut),
      range,
      ui.h('div', { style: 'margin-top:6px' }, npvOut, ' ', pvOut),
      ui.h('p', { class: 'muted', style: 'font-size:13px;margin-top:6px' }, ui.T(L('Gestrichelt: nominaler Cash Flow · gefüllt: Barwert heute', 'Dashed: nominal cash flow · filled: present value today'))),
      ui.h('div', { class: 'actions' }, ui.continueBtn(ctx)));
    draw();
  });

  const deltaCF = (p) => [-p.I, p.E1 * (1 - p.Tc) + p.D * p.Tc, p.E2 * (1 - p.Tc) + p.D * p.Tc, p.E3 * (1 - p.Tc)];

  G.registerChapter({
    id: 'k1',
    nr: 1,
    title: L('Der erste Tag', 'The first day'),
    subtitle: L('NPV, Free Cash Flow, Fisher Separation', 'NPV, free cash flow, Fisher separation'),
    handout: L('Handout 1 · Folien 1–9 · PS1', 'Handout 1 · slides 1–9 · PS1'),
    intro: L('Deine erste Woche als CFO der Haju AG. Dieter Wachstum hat Projekte, Ideen und einen Kugelschreiber. Du hast den **Net Present Value**.\n\nLernziele: PV und NPV berechnen, den richtigen Diskontsatz wählen, aus Buchhaltungszahlen Cash Flows machen, Fisher Separation verstehen.',
      'Your first week as CFO of Haju AG. Dieter Wachstum has projects, ideas and a pen. You have the **net present value**.\n\nLearning goals: compute PV and NPV, choose the right discount rate, turn accounting numbers into cash flows, understand Fisher separation.'),
    outro: L('Die Geister von Modigliani & Miller sind beeindruckt. Weiter geht es mit Kapitel 2 «Das Risiko-Meeting». Tipp: Nebenquests und Prüfungs-Simulator festigen PS1.',
      'The ghosts of Modigliani & Miller are impressed. Next up: chapter 2 "The risk meeting". Tip: side quests and the exam simulator consolidate PS1.'),
    chars: {
      lio: { name: 'Lio', role: L('Jungaktionär', 'Young shareholder'), icon: '🛹', color: 'var(--c-kredit)' },
      praezis: { name: 'Frau Präzis', role: L('Produktionsleiterin', 'Head of production'), icon: '🔧', color: 'var(--c-abzug)' },
    },

    formulas: [
      { id: 'pv', title: 'Present Value', slide: 'H1 · F.5', tex: 'PV = \\sum_{t} \\frac{C_t}{(1+r)^t}', note: L('Barwerte sind additiv (value additivity).', 'Present values add up (value additivity).') },
      { id: 'fv', after: 'k1s1', title: L('Future Value (Aufzinsen)', 'Future value (compounding)'), slide: 'H1 · F.5', tex: 'FV_t = PV \\times (1+r)^t', note: L('Umkehrung des Diskontierens: Was wird aus heute angelegtem Geld in $t$ Jahren?', 'The reverse of discounting: what money invested today grows to in $t$ years.') },
      { id: 'df', title: L('Diskontfaktor', 'Discount factor'), slide: 'H1 · F.6', tex: 'DF_t = \\frac{1}{(1+r)^t}', note: L('Heutiger Wert von 1 Franken, der in $t$ Jahren anfällt.', "Today's value of 1 franc received in $t$ years.") },
      { id: 'occ', title: L('Opportunitätskosten des Kapitals', 'Opportunity cost of capital'), slide: 'H1 · F.4', note: L('Rendite, die Investoren am Kapitalmarkt mit einer Anlage gleichen Risikos und gleicher Fristigkeit erzielen könnten. Kontrolliert für **Zeit** und **Risiko** – nicht für die Finanzierung.', 'The return investors could earn in the capital market on an investment with the same risk and timing. Controls for **time** and **risk** – not for financing.') },
      { id: 'npv', title: 'Net Present Value', slide: 'H1 · F.6', tex: 'NPV = -I + \\sum_t \\frac{C_t}{(1+r)^t} = -I + \\sum_t DF_t \\, C_t' },
      { id: 'perp', after: 'k1s2', title: L('Ewige Rente (Perpetuity)', 'Perpetuity'), tex: 'PV = \\frac{C}{r} \\quad (C \\text{ ab Jahr 1, konstant, für immer})', note: L('Grundlage vieler Bewertungen im Kurs: Firmenwert $V = NOI/r_a$, Aktienkurs $P = EPS/r_e$, Steuerschild $D T_c$.', 'Basis of many valuations in the course: firm value $V = NOI/r_a$, share price $P = EPS/r_e$, tax shield $D T_c$.') },
      { id: 'annuity', after: 'k1s2', title: L('Barwert einer Annuität', 'Present value of an annuity'), tex: 'PV = C \\times AF_{r,T} = \\frac{C}{r}\\left(1 - \\frac{1}{(1+r)^T}\\right)', note: L('Konstanter Cash Flow $C$ während $T$ Jahren (z. B. Turbo-Widget).', 'Constant cash flow $C$ for $T$ years (e.g. the Turbo Widget).') },
      { id: 'gperp', after: 'k1s2', title: L('Wachsende ewige Rente', 'Growing perpetuity'), tex: 'PV = \\frac{C_1}{r - g} \\quad (r > g)', note: L('Erster Cash Flow $C_1$ in einem Jahr, danach Wachstum mit $g$ pro Jahr.', 'First cash flow $C_1$ in one year, then growth at $g$ per year.') },
      { id: 'npvrule', title: L('NPV-Regel', 'NPV rule'), slide: 'H1 · F.8', note: L('Nimm alle Projekte mit positivem NPV. Bei sich ausschliessenden Projekten: das mit dem **grössten** NPV.', 'Take all positive-NPV projects. For mutually exclusive projects: the one with the **largest** NPV.') },
      { id: 'irr', title: 'Internal Rate of Return', tex: '\\sum_{t=0}^{T} \\frac{C_t}{(1+IRR)^t} = 0', note: L('Tücken: Leihen vs. Verleihen, mehrere IRRs, Skala/Timing bei sich ausschliessenden Projekten, Zinsstruktur. Im Zweifel: NPV.', 'Pitfalls: lending vs. borrowing, multiple IRRs, scale/timing for mutually exclusive projects, term structure. When in doubt: NPV.') },
      { id: 'irrrule', after: 'k1n3', title: L('IRR-Regel', 'IRR rule'), tex: 'IRR > r \\Rightarrow \\text{annehmen}', note: L('Gilt nur bei «normalen» Projekten (erst Auszahlung, dann Einzahlungen). Bei Leihen-Projekten umgekehrt; bei mehreren Vorzeichenwechseln mehrere IRRs.', 'Only holds for "normal" projects (outflow first, then inflows). Reversed for borrowing-type projects; several sign changes give several IRRs.') },
      { id: 'fcf', title: L('Cash Flow aus Buchhaltungszahlen', 'Cash flow from accounting numbers'), slide: 'H1 · F.7', tex: 'C = EBITDA(1-T_c) + Dep \\times T_c - Capex - \\Delta W + A', note: L('$Dep \\times T_c$ = Abschreibungs-Steuerschild. Zinsen werden **nicht** abgezogen (Bewertung bei reiner Eigenfinanzierung).', '$Dep \\times T_c$ = depreciation tax shield. Interest is **not** deducted (valuation under all-equity financing).') },
      { id: 'cftable', after: 'k1s5', title: L('Cash-Flow-Tabelle (Schema)', 'Cash flow table (template)'), slide: 'PS1 · Q1', tex: 'C_0 = -I, \\quad C_t = EBITD_t - (EBITD_t - Dep_t)T_c, \\quad PV_t = C_t \\cdot DF_t, \\quad NPV = \\sum_t PV_t' },
      { id: 'taxes', after: 'k1s3', title: L('Steuern und Abschreibungs-Steuerschild', 'Taxes and depreciation tax shield'), slide: 'H1 · F.7', tex: '\\text{Tax}_t = (EBITDA_t - Dep_t)\\,T_c, \\qquad \\text{Shield}_t = Dep_t \\times T_c', note: L('Abschreibungen senken die Steuern, sind aber selbst kein Cash Flow.', 'Depreciation reduces taxes but is not itself a cash flow.') },
      { id: 'sl', after: 'k1s5', title: L('Lineare Abschreibung', 'Straight-line depreciation'), slide: 'PS1', tex: 'Dep_t = \\frac{I - \\text{Restwert}}{N}', note: L('Über $N$ Jahre gleichmässig; in PS1: 50 % in Jahr 1 und 50 % in Jahr 2.', 'Evenly over $N$ years; in PS1: 50% in year 1 and 50% in year 2.') },
      { id: 'fisher', title: 'Fisher Separation Theorem', slide: 'H1 · F.8–9', note: L('Bei perfekten, vollständigen Kapitalmärkten wollen alle Aktionäre, dass die Firma den NPV maximiert. Konsumpräferenzen regelt jeder selbst durch Leihen/Anlegen.', 'With perfect and complete capital markets, all shareholders want the firm to maximise NPV. Everyone handles their consumption timing by borrowing/lending.') },
      { id: 'real', title: L('Real vs. nominal (Fisher-Gleichung)', 'Real vs. nominal (Fisher equation)'), slide: 'PS1', tex: '(1 + r_{nom}) = (1 + r_{real})(1 + i)', note: L('Reale Cash Flows mit realem Satz diskontieren, nominale mit nominalem.', 'Discount real cash flows at the real rate, nominal ones at the nominal rate.') },
      { id: 'realapprox', after: 'k1n1', title: L('Real vs. nominal: Näherung', 'Real vs. nominal: approximation'), slide: 'PS1', tex: 'r_{real} \\approx r_{nom} - i', note: L('Nur für kleine Raten gut; in Aufgaben die exakte Formel $r_{real} = (1+r_{nom})/(1+i) - 1$ verwenden.', 'Only good for small rates; in problems use the exact formula $r_{real} = (1+r_{nom})/(1+i) - 1$.') },
      { id: 'af', title: L('Rentenbarwertfaktor', 'Annuity factor'), slide: 'PS1', tex: 'AF_{r,n} = \\frac{1 - (1+r)^{-n}}{r}', note: L('Barwert von 1 Franken pro Jahr während $n$ Jahren.', 'Present value of 1 franc per year for $n$ years.') },
      { id: 'eac', title: 'Equivalent Annual Cost', slide: 'PS1', tex: 'EAC = \\frac{PV(\\text{costs})}{AF_{r,n}}', note: L('Die konstante jährliche «Miete» mit gleichem Barwert. Vergleich von Maschinen mit unterschiedlicher Lebensdauer.', 'The constant annual "rent" with the same present value. Compares machines with different lives.') },
      { id: 'eacm', after: 'k1n2', title: L('EAC einer Maschine', 'EAC of a machine'), slide: 'PS1 · Q3', tex: 'EAC = \\frac{\\text{Kaufpreis}}{AF_{r,n}} + \\text{jährliche Betriebskosten}', note: L('Die Maschine mit der tieferen EAC wählen (bei Ersatz durch eine gleiche).', 'Choose the machine with the lower EAC (assuming replacement by an identical one).') },
    ],

    cards: [
      { id: 'k1c1', after: 'k1s1', q: L('Diskontfaktor für **Jahr 2** bei $r = 10\\%$? (4 Dezimalstellen)', 'Discount factor for **year 2** at $r = 10\\%$? (4 decimals)'), a: 1 / 1.21, dec: 4, explain: '$1/1.1^2 = 0.8264$' },
      { id: 'k1c2', after: 'k1s1', q: L('PV von CHF 110, die in einem Jahr sicher anfallen, bei $r = 10\\%$?', 'PV of CHF 110 received for sure in one year, at $r = 10\\%$?'), a: 100, explain: '$110/1.1 = 100$' },
      { id: 'k1c3', after: 'k1s1', q: L('Projekt: heute −100, in einem Jahr +121. $r = 10\\%$. NPV?', 'Project: −100 today, +121 in one year. $r = 10\\%$. NPV?'), a: 10, explain: '$-100 + 121/1.1 = 10$' },
      { id: 'k1c4', after: 'k1s2', q: L('Projekt A: NPV 12, IRR 15 %. Projekt B: NPV 8, IRR 30 %. Sie schliessen sich aus. Welches nimmst du?', 'Project A: NPV 12, IRR 15%. Project B: NPV 8, IRR 30%. They are mutually exclusive. Which do you take?'), options: [{ text: L('A – grösserer NPV', 'A – larger NPV'), ok: true }, { text: L('B – höhere IRR', 'B – higher IRR'), ok: false }, { text: L('Kommt auf die Kapitalkosten an', 'Depends on the cost of capital'), ok: false }], explain: L('Bei sich ausschliessenden Projekten zählt der grösste NPV (H1, F.8).', 'For mutually exclusive projects the largest NPV wins (H1, slide 8).') },
      { id: 'k1c5', after: 'k1s2', q: L('Die Bank leiht der Firma Geld zu 3 %. Vergleichbar riskante Projekte rentieren am Markt 9 %. Mit welchem Satz diskontierst du?', 'The bank lends to the firm at 3%. Comparable-risk projects earn 9% in the market. Which rate do you discount at?'), options: [{ text: '9 %', ok: true }, { text: '3 %', ok: false }, { text: '6 %', ok: false }], explain: L('Der Diskontsatz ist ein Opportunitätskostensatz und hängt am Projektrisiko (H1, F.4).', 'The discount rate is an opportunity cost and depends on project risk (H1, slide 4).') },
      { id: 'k1c6', after: 'k1s3', q: L('EBITDA 200, Abschreibungen 50, $T_c = 20\\%$, kein Capex, kein ΔW. Cash Flow?', 'EBITDA 200, depreciation 50, $T_c = 20\\%$, no capex, no ΔW. Cash flow?'), a: 170, explain: '$200 \\times 0.8 + 50 \\times 0.2 = 170$' },
      { id: 'k1c7', after: 'k1s3', q: L('Abschreibungen 40, Steuersatz 25 %. Abschreibungs-Steuerschild?', 'Depreciation 40, tax rate 25%. Depreciation tax shield?'), a: 10, explain: '$40 \\times 0.25 = 10$' },
      { id: 'k1c8', after: 'k1s3', q: L('Gehören Zinszahlungen in den Projekt-Cash-Flow?', 'Do interest payments belong in the project cash flow?'), options: [{ text: L('Nein – bewertet wird der Cash Flow bei reiner Eigenfinanzierung', 'No – we value the cash flow under all-equity financing'), ok: true }, { text: L('Ja – Zinsen sind ein echter Geldabfluss des Projekts', 'Yes – interest is a real cash outflow of the project'), ok: false }, { text: L('Nur die Tilgung, weil sie das Kapital zurückführt', 'Only the principal repayment, since it returns the capital'), ok: false }], explain: L('H1, F.7, Note 1. Sonst würde die Finanzierung doppelt gezählt.', 'H1, slide 7, note 1. Otherwise financing is counted twice.') },
      { id: 'k1c9', after: 'k1s4', q: L('Was besagt das Fisher Separation Theorem?', 'What does the Fisher separation theorem say?'), options: [{ text: L('Bei perfektem Kapitalmarkt wollen alle Aktionäre NPV-Maximierung, egal wann sie konsumieren', 'With a perfect capital market all shareholders want NPV maximisation, whenever they want to consume'), ok: true }, { text: L('Die Firma soll so investieren, dass der Konsumplan der Aktionärsmehrheit optimal finanziert ist', 'The firm should invest so that the majority of shareholders can best finance their consumption plan'), ok: false }, { text: L('Investitions- und Finanzierungsentscheide sind auch mit Steuern und Konkurskosten unabhängig', 'Investment and financing decisions are independent even with taxes and bankruptcy costs'), ok: false }] },
      { id: 'k1c10', after: 'k1n1', q: L('Nominaler Zins 6.08 %, Inflation 2 %. Realer Zins? (in %)', 'Nominal rate 6.08%, inflation 2%. Real rate? (in %)'), a: 4, unit: '%', explain: '$1.0608/1.02 - 1 = 4.00\\%$' },
      { id: 'k1c11', after: 'k1s5', q: L('Rentenbarwertfaktor für 3 Jahre bei 10 %? (4 Dezimalstellen)', 'Annuity factor for 3 years at 10%? (4 decimals)'), a: G.af(0.1, 3), dec: 4, explain: '$(1 - 1.1^{-3})/0.1 = 2.4869$' },
    ],

    /* ================= Story ================= */
    scenes: [
      {
        id: 'k1s1', title: L('Willkommen bei der Haju AG', 'Welcome to Haju AG'), kind: 'story', minutes: 12,
        blurb: L('PV, Diskontfaktor, NPV', 'PV, discount factor, NPV'),
        steps: [
          { t: 'narr', text: L('Montag, 07:58. Zürich-Oerlikon. Der Lift der Haju AG riecht nach Kaffee und Optimismus. Im 4. Stock wartet jemand mit ausgebreiteten Armen.', 'Monday, 07:58. Zurich-Oerlikon. The Haju AG elevator smells of coffee and optimism. On the 4th floor someone is waiting with open arms.') },
          { t: 'say', who: 'dieter', text: L('{name}! Endlich! Dieter Wachstum, CEO. Mein Name ist Programm. Willkommen in der Familie!', '{name}! Finally! Dieter Wachstum, CEO. "Wachstum" means growth – and I mean it. Welcome to the family!') },
          { t: 'say', who: 'dieter', text: L('Wir bauen Widgets. Die besten der Schweiz. Und ab heute bauen wir **mehr** davon.', "We build widgets. Switzerland's finest. And from today we build **more** of them.") },
          { t: 'say', who: 'dieter', text: L('Ich hab schon was für dich: **Projekt Alpha**, eine neue Widget-Linie. Heute investieren wir 50 (alles in Mio. CHF), dann kommen fünf Jahre lang Cash Flows rein: 10, 15, 20, 20, 16.', 'I already have something for you: **Project Alpha**, a new widget line. We invest 50 today (all in CHF m), then five years of cash flows: 10, 15, 20, 20, 16.') },
          { t: 'say', who: 'dieter', text: L('Macht 81 rein, 50 raus. **31 Gewinn!** Unterschreib einfach hier unten. 🖊️', 'That is 81 in, 50 out. **31 profit!** Just sign down here. 🖊️') },
          {
            t: 'choice', q: L('Dieter hält dir den Kugelschreiber hin. Was machst du?', 'Dieter hands you the pen. What do you do?'),
            options: [
              { text: L('Unterschreiben – 81 rein, 50 raus, und die Cash Flows sind fest geplant.', 'Sign – 81 in, 50 out, and the cash flows are firmly planned.'), ok: false, who: 'modi', fb: L('Psst. Ja, du – hinter dem Gummibaum. Ich bin der Geist von Franco Modigliani. Ein Franken in fünf Jahren ist **nicht** dasselbe wie ein Franken heute. Du addierst Äpfel aus verschiedenen Jahren!', "Psst. Yes, you – behind the rubber plant. I am the ghost of Franco Modigliani. A franc in five years is **not** the same as a franc today. You're adding apples from different years!"), effect: { trust: -3 } },
              { text: L('Erst abzinsen – die Cash Flows fallen zu verschiedenen Zeitpunkten an.', 'Discount first – the cash flows arrive at different times.'), ok: true, fb: L('Dieter blinzelt. «Abzinsen? Klingt nach Bürokratie. Aber gut, du bist der CFO.»', 'Dieter blinks. "Discounting? Sounds like bureaucracy. But fine, you\'re the CFO."') },
              { text: L('Ablehnen – über fünf Jahre sind die Cash Flows zu unsicher für eine Zusage.', 'Reject – over five years the cash flows are too uncertain to commit.'), ok: false, fb: L('Dieter schaut, als hättest du seinen Hund beleidigt. Risiko ist kein Grund zur Ablehnung – es gehört in den Diskontsatz.', 'Dieter looks as if you insulted his dog. Risk is no reason to reject – it belongs in the discount rate.'), effect: { trust: -3 } },
            ],
            explain: L('Cash Flows aus verschiedenen Jahren darf man nicht einfach addieren: Ein sicherer Franken heute ist mehr wert als ein sicherer Franken morgen (H1, Folie 5). Zuerst alles auf heute umrechnen – den **Present Value**.', 'Cash flows from different years cannot simply be added: a safe franc today is worth more than a safe franc tomorrow (H1, slide 5). First convert everything to today – the **present value**.'),
          },
          {
            t: 'concept', title: L('Present Value und Opportunitätskosten des Kapitals', 'Present value and the opportunity cost of capital'), slide: L('H1 · Folien 3–5', 'H1 · slides 3–5'), unlock: ['pv', 'df', 'occ'],
            body: L('Ein Franken in $t$ Jahren ist heute $DF_t = \\frac{1}{(1+r)^t}$ wert – der **Diskontfaktor**.\n\nDer Diskontsatz $r$ sind die **Opportunitätskosten des Kapitals**: die Rendite, die Investoren am Kapitalmarkt mit einer vergleichbaren Anlage erzielen könnten. Vergleichbar heisst: gleicher Zeitpunkt, gleiches **Risiko**.\n\nPresent Values sind additiv:',
              'A franc in $t$ years is worth $DF_t = \\frac{1}{(1+r)^t}$ today – the **discount factor**.\n\nThe discount rate $r$ is the **opportunity cost of capital**: the return investors could earn in the capital market on a comparable investment. Comparable means: same timing, same **risk**.\n\nPresent values add up:'),
            tex: 'PV = \\frac{C_1}{1+r} + \\frac{C_2}{(1+r)^2} + \\dots = \\sum_t \\frac{C_t}{(1+r)^t}',
          },
          { t: 'say', who: 'dieter', text: L('Na gut. Und welches $r$ nehmen wir? Ich mag kleine Zahlen.', 'Fine. And which $r$ do we use? I like small numbers.') },
          { t: 'say', who: 'me', text: L('Was verdienen Investoren am Markt mit vergleichbar riskanten Projekten?', 'What do investors earn in the market on projects with comparable risk?') },
          { t: 'narr', text: L('Die Risikoabteilung (Kurt, drei Bildschirme, null Sonnenlicht) meldet: **10 %** für Projekte dieser Art.', 'The risk department (Kurt, three screens, zero sunlight) reports: **10%** for projects of this kind.') },
          {
            t: 'worked', title: L('PV der ersten beiden Cash Flows', 'PV of the first two cash flows'), slide: 'H1 · F.5',
            steps: [
              L('Jahr 1: $DF_1 = \\frac{1}{1.10} = 0.9091$, also $PV_1 = 10 \\times 0.9091 = 9.09$', 'Year 1: $DF_1 = \\frac{1}{1.10} = 0.9091$, so $PV_1 = 10 \\times 0.9091 = 9.09$'),
              L('Jahr 2: $DF_2 = \\frac{1}{1.10^2} = 0.8264$, also $PV_2 = 15 \\times 0.8264 = 12.40$', 'Year 2: $DF_2 = \\frac{1}{1.10^2} = 0.8264$, so $PV_2 = 15 \\times 0.8264 = 12.40$'),
              L('Je später der Cash Flow, desto kleiner der Diskontfaktor. Jetzt bist du dran.', 'The later the cash flow, the smaller the discount factor. Your turn.'),
            ],
          },
          {
            t: 'num', q: L('Wie gross ist der Diskontfaktor für **Jahr 3** bei $r = 10\\%$? (4 Dezimalstellen)', 'What is the discount factor for **year 3** at $r = 10\\%$? (4 decimals)'),
            a: 1 / 1.331, dec: 4, xp: 8,
            hints: [L('Der Diskontfaktor ist der heutige Wert von 1 Franken in $t$ Jahren.', "The discount factor is today's value of 1 franc in $t$ years."), '$DF_3 = \\frac{1}{(1+r)^3} = \\frac{1}{1.1^3}$'],
            mistakes: [{ a: 1.331, fb: L('Das ist $1.1^3$ – du brauchst den Kehrwert davon.', 'That is $1.1^3$ – you need its reciprocal.') }, { a: 0.7, fb: L('Nicht einfach 3 × 10 % abziehen – Zinseszins!', "Don't just subtract 3 × 10% – compounding!") }],
            explain: '$DF_3 = 1/1.1^3 = 1/1.331 = 0.7513$',
          },
          {
            t: 'num', q: L('Berechne den **Present Value aller Cash Flows** von Projekt Alpha (Jahre 1–5: 10, 15, 20, 20, 16) bei 10 %.', 'Compute the **present value of all cash flows** of Project Alpha (years 1–5: 10, 15, 20, 20, 16) at 10%.'),
            a: 60.1089, xp: 12,
            hints: [L('Für jedes Jahr $C_t \\times DF_t$ rechnen und addieren.', 'For each year compute $C_t \\times DF_t$ and add up.'), L('Jahr 3: $20 \\times 0.7513 = 15.03$; Jahr 4: $20/1.1^4 = 13.66$; Jahr 5: $16/1.1^5 = 9.93$.', 'Year 3: $20 \\times 0.7513 = 15.03$; year 4: $20/1.1^4 = 13.66$; year 5: $16/1.1^5 = 9.93$.')],
            mistakes: [{ a: 81, fb: L('Das ist die undiskontierte Summe – genau Dieters Fehler 😉', "That's the undiscounted sum – exactly Dieter's mistake 😉") }, { a: 10.11, fb: L('Das ist schon der NPV. Gefragt ist erst der PV der Cash Flows.', "That's already the NPV. We want the PV of the cash flows first.") }],
            explain: '$PV = 9.09 + 12.40 + 15.03 + 13.66 + 9.93 = 60.11$',
          },
          {
            t: 'concept', title: L('Net Present Value und NPV-Regel', 'Net present value and the NPV rule'), slide: L('H1 · Folien 6, 8', 'H1 · slides 6, 8'), unlock: ['npv', 'npvrule'],
            body: L('Der NPV zieht vom PV die Investitionskosten $I$ ab:', 'The NPV subtracts the investment cost $I$ from the PV:'),
            tex: 'NPV = -I + \\sum_t \\frac{C_t}{(1+r)^t} = -I + \\sum_t DF_t \\times C_t',
            after: L('**NPV-Regel:** Nimm alle Projekte mit positivem NPV. Bei sich ausschliessenden Projekten: das mit dem **grössten** NPV.\n\nWarum? Der NPV ist der Betrag, um den die Aktionäre **heute** reicher werden.', '**NPV rule:** take all positive-NPV projects. For mutually exclusive projects: the one with the **largest** NPV.\n\nWhy? The NPV is the amount by which shareholders become richer **today**.'),
          },
          {
            t: 'num', q: L('Wie gross ist der **NPV** von Projekt Alpha?', 'What is the **NPV** of Project Alpha?'),
            a: 10.1089, xp: 10,
            hints: [L('NPV = −Investition + PV der Cash Flows.', 'NPV = −investment + PV of cash flows.')],
            mistakes: [{ a: 31, fb: L('Undiskontiert – Dieter-Style. Zinse die Cash Flows ab!', 'Undiscounted – Dieter style. Discount the cash flows!') }, { a: 60.11, fb: L('Das ist nur der PV. Die Investition von 50 fehlt noch.', "That's only the PV. The investment of 50 is missing.") }],
            explain: L('NPV = −50 + 60.11 = **10.11**. Projekt Alpha schafft Wert: Die Aktionäre sind heute um 10.11 Mio. reicher, als wenn sie die 50 am Kapitalmarkt anlegen würden.', 'NPV = −50 + 60.11 = **10.11**. Project Alpha creates value: shareholders are CHF 10.11m richer today than if they invested the 50 in the capital market.'),
          },
          { t: 'say', who: 'dieter', text: L('Nur 10?! Ich hatte 31 im Kopf. Kannst du nicht einfach einen kleineren Zinssatz nehmen?', 'Only 10?! I had 31 in mind. Can’t you just use a smaller interest rate?') },
          { t: 'widget', id: 'discountSlider', cfs: [-50, 10, 15, 20, 20, 16], text: L('Schieb den Zinssatz hin und her. Was passiert mit den Barwerten und dem NPV?', 'Move the interest rate back and forth. What happens to the present values and the NPV?') },
          {
            t: 'num', q: L('Bei welchem Zinssatz wird der NPV von Projekt Alpha ungefähr **null**? (in %, eine Dezimalstelle – der Slider hilft)', 'At which interest rate does the NPV of Project Alpha become roughly **zero**? (in %, one decimal – the slider helps)'),
            a: 16.97, unit: '%', dec: 1, tol: { abs: 0.6 }, xp: 8,
            hints: [L('Schieb den Slider, bis der NPV das Vorzeichen wechselt.', 'Move the slider until the NPV changes sign.')],
            explain: L('Bei ca. **17 %** ist der NPV null. Diesen Zinssatz nennt man **Internal Rate of Return (IRR)**. Solange die Kapitalkosten (10 %) darunter liegen, ist der NPV positiv. Die IRR hat aber Tücken – siehe Nebenquest «Die Tücken der IRR».', 'At about **17%** the NPV is zero. This rate is the **internal rate of return (IRR)**. As long as the cost of capital (10%) is below it, the NPV is positive. But the IRR has pitfalls – see the side quest "The pitfalls of the IRR".'),
          },
          { t: 'say', who: 'me', text: L('Dieter, den Zinssatz suchen wir uns nicht aus. Er kommt vom Kapitalmarkt.', "Dieter, we don't get to pick the rate. It comes from the capital market.") },
          { t: 'say', who: 'dieter', text: L('Na schön. 10 Millionen mehr Firmenwert sind auch was. Genehmigt!', "Fine. 10 million more firm value isn't nothing. Approved!") },
          { t: 'effect', icon: '✅', text: L('Projekt Alpha genehmigt. Ein Projekt mit positivem NPV erhöht den Firmenwert um genau diesen Betrag.', 'Project Alpha approved. A positive-NPV project increases firm value by exactly that amount.'), effect: { value: 10, xp: 5 } },
        ],
      },

      {
        id: 'k1s2', title: L('Dieters Turbo-Widget', "Dieter's Turbo Widget"), kind: 'story', minutes: 10,
        blurb: L('Richtiger Diskontsatz, sich ausschliessende Projekte', 'The right discount rate, mutually exclusive projects'),
        params: (R) => {
          const I = R.pick([80, 100, 120]);
          const C = Math.round(I * R.pick([0.29, 0.3, 0.31]));
          return { I, C, bank: R.pick([0.02, 0.03, 0.04]) };
        },
        steps: [
          { t: 'narr', text: L('Dienstag, 09:15. Dieter stürmt mit einem Prototyp in dein Büro. Er ist rot und hat einen Spoiler.', 'Tuesday, 09:15. Dieter storms into your office with a prototype. It is red and has a spoiler.') },
          { t: 'say', who: 'dieter', text: (p) => L(`Das **Turbo-Widget**! Investition ${p.I}, dann vier Jahre lang je ${p.C}. Das sind ${4 * p.C} – mehr als ${p.I}! Und bevor du anfängst: Ich habe schon mit der Bank gesprochen.`, `The **Turbo Widget**! Investment ${p.I}, then ${p.C} per year for four years. That's ${4 * p.C} – more than ${p.I}! And before you start: I've already talked to the bank.`) },
          { t: 'say', who: 'kredit', text: (p) => L(`Grüezi. Kredit, Zürcher Widgetbank. Wir leihen Ihnen die ${p.I} Mio. zu **${pc(p.bank)}**. Sehr günstig, wenn ich das sagen darf.`, `Grüezi. Kredit, Zurich Widget Bank. We'll lend you the CHF ${p.I}m at **${pc(p.bank)}**. Very cheap, if I may say so.`) },
          { t: 'say', who: 'dieter', text: (p) => L(`Siehst du? Geld kostet uns nur ${pc(p.bank)}. Also diskontieren wir mit ${pc(p.bank)} – und schwupps, positiver NPV!`, `See? Money only costs us ${pc(p.bank)}. So we discount at ${pc(p.bank)} – and presto, positive NPV!`) },
          {
            t: 'num', q: (p) => L(`Rechne zuerst Dieters Version: NPV des Turbo-Widgets bei **${pc(p.bank)}**.`, `First compute Dieter's version: NPV of the Turbo Widget at **${pc(p.bank)}**.`),
            a: (p) => p.C * G.af(p.bank, 4) - p.I, xp: 8,
            hints: [L('Vier gleiche Cash Flows: vier Barwerte addieren (oder Rentenbarwertfaktor).', 'Four equal cash flows: add four present values (or use the annuity factor).'), '$NPV = -I + C\\left(\\frac{1}{1+r}+\\frac{1}{(1+r)^2}+\\frac{1}{(1+r)^3}+\\frac{1}{(1+r)^4}\\right)$'],
            mistakes: [{ a: (p) => 4 * p.C - p.I, fb: L('Undiskontiert. Auch Dieters Version zinst ab – nur mit dem falschen Satz.', "Undiscounted. Even Dieter's version discounts – just at the wrong rate.") }],
            explain: (p) => L(`Bei ${pc(p.bank)} ist der NPV positiv. Dieter strahlt. Aber ist ${pc(p.bank)} überhaupt der richtige Satz?`, `At ${pc(p.bank)} the NPV is positive. Dieter beams. But is ${pc(p.bank)} the right rate at all?`),
          },
          {
            t: 'choice', q: L('Kurt aus der Risikoabteilung meldet: Vergleichbar riskante Projekte rentieren am Kapitalmarkt **10 %**. Welcher Diskontsatz ist richtig?', 'Kurt from the risk department reports: comparable-risk projects earn **10%** in the capital market. Which discount rate is right?'), slide: 'H1 · F.4',
            options: (p) => [
              { text: L(`${pc(p.bank)} – das kostet uns das Geld für genau dieses Projekt tatsächlich.`, `${pc(p.bank)} – that is what the money for this very project actually costs us.`), ok: false, who: 'miller', fb: L('Hallo, ich bin der Geist von Merton Miller. Der Bankzins sagt dir, wie riskant die **Bank** ihren Kredit findet – nicht, wie riskant **Widgets** sind. Ob du mit Fremd- oder Eigenkapital finanzierst, ändert das Projektrisiko nicht. Mehr dazu in Kapitel 3, versprochen.', "Hello, I'm the ghost of Merton Miller. The bank rate tells you how risky the **bank** finds its loan – not how risky **widgets** are. Debt or equity financing doesn't change the project's risk. More in chapter 3, promise.") },
              { text: L('10 % – die Rendite vergleichbar riskanter Projekte am Kapitalmarkt.', '10% – the return on comparable-risk projects in the capital market.'), ok: true, fb: L('Genau: Der Diskontsatz ist ein Opportunitätskostensatz. Er hängt am Risiko des Projekts, nicht daran, woher das Geld kommt.', "Exactly: the discount rate is an opportunity cost. It depends on the project's risk, not on where the money comes from.") },
              { text: L('Den Mittelwert – wir finanzieren ja je zur Hälfte mit Kredit und Eigenkapital.', 'The average – after all we finance half with the loan and half with equity.'), ok: false, fb: L('Klingt nach WACC, ist es aber nicht. Der Diskontsatz hängt am Risiko des Projekts, nicht am Finanzierungsmix – und die 10 % sind bereits der Marktpreis für genau dieses Risiko.', "Sounds like WACC, but it isn't. The discount rate depends on the project's risk, not on the financing mix – and the 10% already is the market price for exactly this risk.") },
            ],
            explain: L('H1, Folie 4: Der Diskontsatz kontrolliert für **Zeit** und **Risiko**. Die Finanzierung gehört nicht in den Diskontsatz der Projekt-Cash-Flows.', "H1, slide 4: the discount rate controls for **time** and **risk**. Financing doesn't belong in the discount rate of project cash flows."),
          },
          {
            t: 'num', q: L('Und jetzt richtig: NPV des Turbo-Widgets bei **10 %**?', 'And now correctly: NPV of the Turbo Widget at **10%**?'),
            a: (p) => p.C * G.af(0.1, 4) - p.I, xp: 10,
            hints: [(p) => L(`Rentenbarwertfaktor 4 Jahre, 10 %: $AF = 3.1699$. Also $NPV = -${p.I} + ${p.C} \\times 3.1699$.`, `Annuity factor 4 years, 10%: $AF = 3.1699$. So $NPV = -${p.I} + ${p.C} \\times 3.1699$.`)],
            mistakes: [{ a: (p) => p.C * G.af(p.bank, 4) - p.I, fb: L('Das ist wieder Dieters Bankzins-Version.', "That's Dieter's bank-rate version again.") }, { a: (p) => 4 * p.C - p.I, fb: L('Undiskontiert!', 'Undiscounted!') }],
            explain: (p) => L(`$NPV = -${p.I} + ${p.C} \\times 3.1699 = ${G.n(p.C * G.af(0.1, 4) - p.I)}$. Negativ!`, `$NPV = -${p.I} + ${p.C} \\times 3.1699 = ${G.n(p.C * G.af(0.1, 4) - p.I)}$. Negative!`),
          },
          { t: 'say', who: 'dieter', text: (p) => L(`Negativ?! Aber … ${4 * p.C} ist doch mehr als ${p.I}!`, `Negative?! But … ${4 * p.C} is more than ${p.I}!`) },
          { t: 'say', who: 'modi', text: (p) => L(`Lieber Dieter. Wenn deine Aktionäre ihre ${p.I} bei gleichem Risiko am Kapitalmarkt anlegen, haben sie mehr. Ein negativer NPV heisst: Das Projekt **vernichtet** Wert. Egal, wie billig die Bank ist.`, `Dear Dieter. If your shareholders invest their ${p.I} in the capital market at the same risk, they end up with more. A negative NPV means the project **destroys** value. No matter how cheap the bank is.`) },
          {
            t: 'choice', q: L('Was empfiehlst du dem CEO?', 'What do you recommend to the CEO?'),
            options: [
              { text: L('Ablehnen – negativer NPV.', 'Reject – negative NPV.'), ok: true, fb: L('Dieter seufzt und trägt den Prototyp hinaus. Der Spoiler bleibt im Türrahmen hängen.', 'Dieter sighs and carries the prototype out. The spoiler gets stuck in the door frame.') },
              { text: L('Annehmen – die Bank finanziert es ja günstig.', 'Accept – the bank finances it cheaply.'), ok: false, fb: L('Günstige Finanzierung macht ein schlechtes Projekt nicht gut.', "Cheap financing doesn't make a bad project good.") },
              { text: L('Annehmen, aber die Cash Flows etwas optimistischer schätzen.', 'Accept, but estimate the cash flows a bit more optimistically.'), ok: false, fb: L('Aus dem Nebenraum hustet jemand sehr laut. Kreative Prognosen sind keine Bewertung.', 'Someone coughs very loudly next door. Creative forecasts are not valuation.') },
            ],
          },
          { t: 'narr', text: L('Zehn Minuten später ist Dieter wieder da.', 'Ten minutes later Dieter is back.') },
          { t: 'say', who: 'dieter', text: L('Okay, okay. Neue Idee: Statt Alpha machen wir **Projekt Beta** in derselben Halle. Beta braucht nur 20 und bringt drei Jahre lang je 10. Die **Rendite (IRR) ist 23 %**! Alpha hat nur 17 %. Beta ist also besser!', 'Okay, okay. New idea: instead of Alpha we do **Project Beta** in the same hall. Beta needs only 20 and returns 10 per year for three years. The **return (IRR) is 23%**! Alpha only has 17%. So Beta is better!') },
          {
            t: 'num', q: L('Wie gross ist der NPV von Projekt Beta (−20, dann 3 × 10) bei 10 %?', 'What is the NPV of Project Beta (−20, then 3 × 10) at 10%?'),
            a: 10 * G.af(0.1, 3) - 20, xp: 8,
            hints: [L('Rentenbarwertfaktor 3 Jahre, 10 %: 2.4869.', 'Annuity factor 3 years, 10%: 2.4869.')],
            explain: '$NPV = -20 + 10 \\times 2.4869 = 4.87$',
          },
          {
            t: 'choice', q: L('Die Halle reicht nur für **ein** Projekt. Welches nimmst du?', 'The hall only fits **one** project. Which do you take?'), slide: 'H1 · F.8',
            options: [
              { text: L('Alpha: NPV 10.11 (IRR 17 %)', 'Alpha: NPV 10.11 (IRR 17%)'), ok: true, fb: L('Richtig. Alpha schafft mehr als doppelt so viel Wert.', 'Correct. Alpha creates more than twice as much value.') },
              { text: L('Beta: NPV 4.87, aber IRR 23 %', 'Beta: NPV 4.87, but IRR 23%'), ok: false, who: 'modi', fb: L('Die IRR misst Rendite pro Franken, nicht Franken. Deine Aktionäre können sich von Prozenten nichts kaufen. Alpha schafft 10.11 Mio. Wert, Beta 4.87.', "The IRR measures return per franc, not francs. Your shareholders can't buy anything with percentages. Alpha creates CHF 10.11m of value, Beta 4.87.") },
              { text: L('Beide nacheinander – zusammen ist der NPV am grössten', 'Both, one after the other – together the NPV is largest'), ok: false, fb: L('Die Halle ist klein. Sehr klein. Ehrlich gesagt ist es eine Garage.', "The hall is small. Very small. Honestly, it's a garage.") },
            ],
            explain: L('H1, Folie 8: Bei sich ausschliessenden Projekten nimmst du das mit dem **grössten NPV**. Die IRR ignoriert die Grösse (Skala) des Projekts.', 'H1, slide 8: for mutually exclusive projects take the one with the **largest NPV**. The IRR ignores project size (scale).'),
          },
          { t: 'effect', icon: '🏛️', text: L('Der Verwaltungsrat hört von deinem Nein zum Turbo-Widget. Man ist beeindruckt.', 'The board hears about your no to the Turbo Widget. They are impressed.'), effect: { trust: 5, xp: 5 } },
        ],
      },

      {
        id: 'k1s3', title: L('Vom Gewinn zum Cash Flow', 'From profit to cash flow'), kind: 'story', minutes: 10,
        blurb: L('EBITDA → Cash Flow, Abschreibungs-Steuerschild', 'EBITDA → cash flow, depreciation tax shield'),
        params: (R) => ({
          E: R.pick([120, 150, 180, 200]), D: R.pick([20, 30, 40]), Tc: R.pick([0.2, 0.25, 0.3]),
          K: R.pick([30, 40, 50]), W: R.pick([5, 10, 15]), Z: R.pick([4, 6, 8]),
        }),
        steps: [
          { t: 'narr', text: L('Mittwoch. Im Sitzungszimmer «Matterhorn» wartet ein Mann mit Ärmelschonern.', 'Wednesday. In the "Matterhorn" meeting room a man in sleeve protectors is waiting.') },
          { t: 'say', who: 'abzug', text: L('Abzug, Steuerberatung. Angenehm. Sie wollen Projekte bewerten? Dann brauchen Sie **Cash Flows**, nicht Gewinne. Der Unterschied kostet Firmen jedes Jahr Millionen.', 'Abzug, tax advisory. Pleased to meet you. You want to value projects? Then you need **cash flows**, not profits. The difference costs firms millions every year.') },
          { t: 'say', who: 'dieter', text: (p) => L(`Gewinn, Cash Flow – ist doch dasselbe. Der Controller sagt, die Widget-Sparte macht ${G.f((p.E - p.D) * (1 - p.Tc), 1)} Gewinn. Fertig.`, `Profit, cash flow – same thing. The controller says the widget division makes a profit of ${G.f((p.E - p.D) * (1 - p.Tc), 1)}. Done.`) },
          {
            t: 'choice', q: L('Ist der Buchgewinn der richtige Input für die NPV-Rechnung?', 'Is accounting profit the right input for the NPV calculation?'),
            options: [
              { text: L('Ja – der Reingewinn enthält bereits alle Kosten inkl. Abschreibungen.', 'Yes – net income already contains all costs including depreciation.'), ok: false, who: 'abzug', fb: L('Abschreibungen sind kein Geldabfluss, Investitionen (Capex) schon – die stehen aber nicht in der Erfolgsrechnung. Der Gewinn erzählt nur die halbe Geschichte.', "Depreciation is not a cash outflow, investment (capex) is – but it's not in the income statement. Profit only tells half the story.") },
              { text: L('Nein – entscheidend ist der Cash Flow nach Steuern für die Kapitalgeber.', 'No – what counts is the after-tax cash flow to the providers of capital.'), ok: true },
              { text: L('Nein – man nimmt das EBITDA, weil es vor allen Buchungstricks steht.', 'No – you take EBITDA, because it comes before all accounting tricks.'), ok: false, fb: L('EBITDA ignoriert Steuern, Capex und Working Capital – viel zu optimistisch. Gesucht ist der Cash Flow **nach** Steuern und Investitionen.', 'EBITDA ignores taxes, capex and working capital – far too optimistic. We need the cash flow **after** taxes and investment.') },
            ],
          },
          {
            t: 'concept', title: L('Von Buchhaltungszahlen zum Cash Flow', 'From accounting numbers to cash flow'), slide: L('H1 · Folie 7', 'H1 · slide 7'), unlock: 'fcf',
            body: L('Nach-Steuer-Cash-Flow, der für Kapitalgeber verfügbar ist (bei reiner Eigenfinanzierung):', 'After-tax cash flow available for capital payments (under all-equity financing):'),
            tex: 'C = \\underbrace{(EBITDA - Dep)(1-T_c) + Dep}_{=\\,EBITDA(1-T_c) + Dep \\times T_c} - Capex - \\Delta W + A',
            after: L('• $Dep \\times T_c$ ist der **Abschreibungs-Steuerschild**: Abschreibungen sind kein Cash, senken aber die Steuern.\n• $\\Delta W$ = Zunahme des Working Capitals, $A$ = Erlöse aus Anlagenverkäufen nach Steuern.\n• **Zinsen werden nicht abgezogen** – Standard ist die Bewertung bei reiner Eigenfinanzierung.', '• $Dep \\times T_c$ is the **depreciation tax shield**: depreciation is not cash, but it lowers taxes.\n• $\\Delta W$ = increase in working capital, $A$ = after-tax proceeds from asset sales.\n• **Interest is not deducted** – the standard is valuation under all-equity financing.'),
          },
          {
            t: 'worked', title: L('Ein Beispiel mit runden Zahlen', 'An example with round numbers'),
            steps: [
              L('EBITDA = 100, Abschreibung = 20, $T_c$ = 30 %, kein Capex, kein ΔW.', 'EBITDA = 100, depreciation = 20, $T_c$ = 30%, no capex, no ΔW.'),
              L('Steuern: $(100-20) \\times 0.3 = 24$', 'Taxes: $(100-20) \\times 0.3 = 24$'),
              L('Cash Flow: $100 - 24 = 76$', 'Cash flow: $100 - 24 = 76$'),
              L('Mit der Kurzformel: $100 \\times 0.7 + 20 \\times 0.3 = 70 + 6 = 76$. Die 6 sind der Abschreibungs-Steuerschild.', 'With the short formula: $100 \\times 0.7 + 20 \\times 0.3 = 70 + 6 = 76$. The 6 is the depreciation tax shield.'),
            ],
          },
          {
            t: 'num', q: (p) => L(`Die Widget-Sparte: EBITDA ${p.E}, Abschreibungen ${p.D}, Steuersatz ${pc(p.Tc)}. Wie hoch sind die **Steuern**?`, `The widget division: EBITDA ${p.E}, depreciation ${p.D}, tax rate ${pc(p.Tc)}. How much are the **taxes**?`),
            a: (p) => (p.E - p.D) * p.Tc, xp: 8,
            hints: [L('Besteuert wird EBITDA minus Abschreibungen.', 'EBITDA minus depreciation is taxed.')],
            mistakes: [{ a: (p) => p.E * p.Tc, fb: L('Die Abschreibungen sind steuerlich abzugsfähig – zieh sie vor dem Besteuern ab.', 'Depreciation is tax-deductible – subtract it before taxing.') }],
            explain: (p) => `$(${p.E} - ${p.D}) \\times ${p.Tc} = ${G.n((p.E - p.D) * p.Tc)}$`,
          },
          {
            t: 'num', q: L('Um wie viel senken die Abschreibungen die Steuerrechnung (**Abschreibungs-Steuerschild**)?', 'By how much does depreciation lower the tax bill (**depreciation tax shield**)?'),
            a: (p) => p.D * p.Tc, xp: 6,
            explain: (p) => `$Dep \\times T_c = ${p.D} \\times ${p.Tc} = ${G.n(p.D * p.Tc)}$`,
          },
          {
            t: 'num', q: (p) => L(`Dazu kommen Investitionen (Capex) von ${p.K} und eine Zunahme des Working Capitals von ${p.W}. Wie gross ist der **Cash Flow** $C$?`, `Add capital expenditure of ${p.K} and an increase in working capital of ${p.W}. What is the **cash flow** $C$?`),
            a: (p) => p.E * (1 - p.Tc) + p.D * p.Tc - p.K - p.W, xp: 12,
            hints: ['$C = EBITDA(1-T_c) + Dep \\times T_c - Capex - \\Delta W$'],
            mistakes: [
              { a: (p) => p.E * (1 - p.Tc) + p.D * p.Tc, fb: L('Capex und ΔW fehlen noch.', 'Capex and ΔW are still missing.') },
              { a: (p) => (p.E - p.D) * (1 - p.Tc) - p.K - p.W, fb: L('Die Abschreibung musst du wieder addieren – sie ist kein Geldabfluss.', 'You have to add depreciation back – it is not a cash outflow.') },
              { a: (p) => p.E * (1 - p.Tc) - p.K - p.W, fb: L('Der Abschreibungs-Steuerschild $Dep \\times T_c$ fehlt.', 'The depreciation tax shield $Dep \\times T_c$ is missing.') },
            ],
            explain: (p) => `$C = ${p.E} \\times ${G.n(1 - p.Tc)} + ${p.D} \\times ${p.Tc} - ${p.K} - ${p.W} = ${G.n(p.E * (1 - p.Tc) + p.D * p.Tc - p.K - p.W)}$`,
          },
          { t: 'say', who: 'dieter', text: (p) => L(`Moment. Wir haben noch einen Kredit, ${p.Z} Zinsen pro Jahr. Die ziehen wir auch noch ab, oder? Geld ist Geld!`, `Hold on. We also have a loan, ${p.Z} interest per year. We subtract that too, right? Money is money!`) },
          {
            t: 'choice', q: L('Zinsen vom Projekt-Cash-Flow abziehen?', 'Subtract interest from the project cash flow?'), slide: 'H1 · F.7',
            options: [
              { text: L('Ja – Zinsen fliessen jedes Jahr ab und gehören zu den Projektkosten.', 'Yes – interest flows out every year and is part of the project costs.'), ok: false, who: 'miller', fb: L('Da bin ich wieder! Wenn du die Zinsen abziehst **und** mit den Kapitalkosten diskontierst, zählst du die Finanzierung doppelt. Standard: Cash Flows bei reiner Eigenfinanzierung. Die Finanzierung kommt separat (Kapitel 3 und 5).', "It's me again! If you subtract interest **and** discount at the cost of capital, you count financing twice. Standard: all-equity cash flows. Financing comes separately (chapters 3 and 5).") },
              { text: L('Nein – wir bewerten die Cash Flows bei reiner Eigenfinanzierung.', 'No – we value the cash flows under all-equity financing.'), ok: true, fb: L('Richtig (H1, Folie 7, Note 1). Wie Fremdfinanzierung den Wert beeinflusst (Zinsen sind steuerlich abzugsfähig!), kommt in Kapitel 5.', 'Correct (H1, slide 7, note 1). How debt affects value (interest is tax-deductible!) comes in chapter 5.') },
            ],
          },
          { t: 'say', who: 'abzug', text: L('Sehr gut. Sie dürfen mich jetzt «Herr Abzug» nennen. Das durften Sie schon vorher, aber jetzt meine ich es herzlich.', 'Very good. You may now call me "Herr Abzug". You could before, but now I mean it warmly.') },
          { t: 'effect', icon: '🧾', text: L('Herr Abzug nickt anerkennend. Der Controller überarbeitet seine Tabellen.', 'Herr Abzug nods approvingly. The controller revises his spreadsheets.'), effect: { trust: 3, xp: 5 } },
        ],
      },

      {
        id: 'k1s4', title: L('Oma Vreni will auf Kreuzfahrt', 'Grandma Vreni wants a cruise'), kind: 'story', minutes: 10,
        blurb: 'Fisher Separation',
        params: (R) => {
          const r = R.pick([0.08, 0.1, 0.12]);
          return { r, B: +(100 * (1 + r) * R.pick([1.04, 1.05, 1.06])).toFixed(1) };
        },
        steps: [
          { t: 'narr', text: L('Donnerstag. Im Briefkasten liegen zwei Briefe von Aktionären.', 'Thursday. There are two letters from shareholders in the mailbox.') },
          { t: 'say', who: 'vreni', text: L('Liebes Haju-Team! Ich bin 79 und will **jetzt** auf Kreuzfahrt, nicht in einem Jahr. Zahlt mir das Geld sofort aus, statt es in irgendwelche Maschinen zu stecken! Herzlich, Vreni', "Dear Haju team! I'm 79 and I want to go on a cruise **now**, not in a year. Pay me the money right away instead of putting it into some machines! Love, Vreni") },
          { t: 'say', who: 'lio', text: L('Yo Haju, ich bin 23 und spare für später. Investiert alles, was geht! 🚀', "Yo Haju, I'm 23 and saving for later. Invest everything you can! 🚀") },
          { t: 'say', who: 'dieter', text: L('Katastrophe! Die eine will Geld heute, der andere morgen. Wir brauchen zwei Investitionspolitiken! Oder eine Umfrage! Oder …', 'Disaster! One wants money today, the other tomorrow. We need two investment policies! Or a survey! Or …') },
          {
            t: 'concept', title: 'Fisher Separation Theorem', slide: L('H1 · Folien 8–9', 'H1 · slides 8–9'), unlock: 'fisher',
            body: L('Wenn die Kapitalmärkte **perfekt und vollständig** sind, sind sich alle Aktionäre einig: Die Firma soll die Investitionspolitik wählen, die den **NPV maximiert**.\n\nWer früher konsumieren will, **leiht** am Kapitalmarkt; wer später konsumieren will, **legt an**. Investitions- und Konsumentscheidungen sind getrennt.', 'If capital markets are **perfect and complete**, all shareholders agree: the firm should choose the investment policy that **maximises NPV**.\n\nThose who want to consume earlier **borrow** in the capital market; those who want to consume later **lend**. Investment and consumption decisions are separated.'),
          },
          { t: 'narr', text: (p) => L(`Konkret kann die Haju AG: **Plan A** – heute 100 ausschütten. Oder **Plan B** – die 100 in eine Maschine stecken, die in einem Jahr ${G.f(p.B, 1)} abwirft. Zinssatz am Kapitalmarkt: ${pc(p.r)}.`, `Concretely, Haju AG can: **Plan A** – pay out 100 today. Or **Plan B** – put the 100 into a machine that returns ${G.f(p.B, 1)} in one year. Capital market rate: ${pc(p.r)}.`) },
          {
            t: 'num', q: L('Wie gross ist der **Present Value** von Plan B heute?', 'What is the **present value** of Plan B today?'),
            a: (p) => p.B / (1 + p.r), xp: 8,
            explain: (p) => L(`$PV_B = ${G.n(p.B, 1)} / ${G.n(1 + p.r)} = ${G.n(p.B / (1 + p.r))}$. Das ist mehr als 100 → Plan B hat einen NPV von ${G.n(p.B / (1 + p.r) - 100)}.`, `$PV_B = ${G.n(p.B, 1)} / ${G.n(1 + p.r)} = ${G.n(p.B / (1 + p.r))}$. That's more than 100 → Plan B has an NPV of ${G.n(p.B / (1 + p.r) - 100)}.`),
          },
          {
            t: 'num', q: L('Die Firma wählt Plan B. Oma Vreni nimmt heute einen Kredit auf, den sie in einem Jahr mit ihrer Auszahlung zurückzahlt. Wie viel kann sie **heute** konsumieren?', 'The firm chooses Plan B. Grandma Vreni takes out a loan today that she repays with her payout in one year. How much can she consume **today**?'),
            a: (p) => p.B / (1 + p.r), xp: 8,
            hints: [L('Sie kann sich heute so viel leihen, dass die Rückzahlung inkl. Zins der Auszahlung in einem Jahr entspricht.', 'She can borrow as much today as she can repay, with interest, from the payout in one year.')],
            mistakes: [{ a: 100, fb: L('Das wäre Plan A. Mit Plan B und einem Kredit bekommt sie mehr!', 'That would be Plan A. With Plan B and a loan she gets more!') }],
            explain: (p) => L(`Sie leiht $${G.n(p.B, 1)}/${G.n(1 + p.r)} = ${G.n(p.B / (1 + p.r))}$ – mehr als die 100 aus Plan A.`, `She borrows $${G.n(p.B, 1)}/${G.n(1 + p.r)} = ${G.n(p.B / (1 + p.r))}$ – more than the 100 from Plan A.`),
          },
          {
            t: 'num', q: L('Und Lio? Angenommen, die Firma hätte Plan A gewählt und Lio legt die 100 am Kapitalmarkt an. Wie viel hat er in einem Jahr?', 'And Lio? Suppose the firm had chosen Plan A and Lio invests the 100 in the capital market. How much does he have in one year?'),
            a: (p) => 100 * (1 + p.r), xp: 6,
            explain: (p) => L(`$100 \\times ${G.n(1 + p.r)} = ${G.n(100 * (1 + p.r))}$ – weniger als die ${G.f(p.B, 1)} aus Plan B. Auch Lio fährt mit Plan B besser.`, `$100 \\times ${G.n(1 + p.r)} = ${G.n(100 * (1 + p.r))}$ – less than the ${G.f(p.B, 1)} from Plan B. Lio is better off with Plan B too.`),
          },
          {
            t: 'choice', q: L('Was lernt Dieter daraus?', 'What does Dieter learn from this?'), slide: 'H1 · F.9',
            options: [
              { text: L('NPV maximieren – den Konsumzeitpunkt regelt jeder selbst am Kapitalmarkt.', 'Maximise NPV – everyone sets their own consumption timing in the market.'), ok: true },
              { text: L('An der GV abstimmen lassen, damit die Mehrheit den Zeitpunkt bestimmt.', 'Let the AGM vote, so that the majority decides on the timing.'), ok: false, fb: L('Nicht nötig: Bei perfekten Kapitalmärkten wollen ohnehin alle dasselbe – den höchsten NPV.', 'Not necessary: with perfect capital markets everyone wants the same thing anyway – the highest NPV.') },
              { text: L('Mehr ausschütten – Aktionäre wie Vreni wollen lieber heute konsumieren.', 'Pay out more – shareholders like Vreni prefer to consume today.'), ok: false, fb: L('Dann verschenkt die Firma positive NPV-Projekte. Auch Vreni wäre schlechter gestellt.', 'Then the firm gives away positive-NPV projects. Even Vreni would be worse off.') },
            ],
            explain: L('Die Firma muss die Konsumwünsche ihrer Aktionäre nicht kennen. Deshalb ist «Maximiere den Wert für die Aktionäre» ein sinnvolles, einheitliches Ziel (H1, Folie 2).', 'The firm need not know its shareholders’ consumption preferences. That is why "maximise shareholder value" is a sensible, common objective (H1, slide 2).'),
          },
          { t: 'say', who: 'vreni', text: L('Ich habe einen Kredit aufgenommen und bin trotzdem auf Kreuzfahrt. Grüsse aus Mykonos! 🛳️', 'I took out a loan and went on my cruise anyway. Greetings from Mykonos! 🛳️') },
          { t: 'effect', icon: '💌', text: L('Zwei zufriedene Aktionäre. Dieter hängt Vrenis Postkarte an den Kühlschrank.', "Two happy shareholders. Dieter sticks Vreni's postcard on the fridge."), effect: { trust: 3, xp: 5 } },
        ],
      },

      {
        id: 'k1s5', title: L('Boss: Der Verwaltungsrat', 'Boss: The board'), kind: 'boss', minutes: 15,
        blurb: L('Vollständige Cash-Flow-Tabelle im Stil von PS1, Aufgabe 1', 'Full cash flow table in the style of PS1, question 1'),
        params: (R) => {
          const I = R.pick([60, 80, 100]);
          return { I, D: I / 2, E1: R.step(80, 140, 10), E2: R.step(60, 110, 10), E3: R.step(30, 70, 10), Tc: R.pick([0.2, 0.25, 0.3]), r: R.pick([0.08, 0.1, 0.12]) };
        },
        steps: [
          { t: 'narr', text: L('Freitag, 14:00. Verwaltungsratssitzung. Es ist so still, dass man die Widget-Produktion im Keller hört.', 'Friday, 14:00. Board meeting. It is so quiet you can hear the widget production in the basement.') },
          { t: 'say', who: 'bilanz', text: L('{name}, Dr. Bilanz, Präsidentin des Verwaltungsrats. Eine Woche im Amt – Zeit für Ihre Bewährungsprobe.', '{name}, Dr. Bilanz, chair of the board. One week in office – time for your trial.') },
          { t: 'say', who: 'bilanz', text: (p) => L(`**Projekt Delta**, eine neue Produktionsanlage. Investition ${p.I} heute, lineare steuerliche Abschreibung über 2 Jahre (je 50 %), kein Restwert, kein Working Capital. Erwartetes EBITD: ${p.E1}, ${p.E2} und ${p.E3} in den Jahren 1–3. Steuersatz ${pc(p.Tc)}, Kapitalkosten (reine Eigenfinanzierung) ${pc(p.r)}.`, `**Project Delta**, a new production plant. Investment ${p.I} today, straight-line tax depreciation over 2 years (50% each), no scrap value, no working capital. Expected EBITD: ${p.E1}, ${p.E2} and ${p.E3} in years 1–3. Tax rate ${pc(p.Tc)}, cost of capital (all equity) ${pc(p.r)}.`) },
          { t: 'say', who: 'dieter', text: L('(flüstert) Das ist wie Aufgabe 1 aus der Übungsserie. Die hab ich damals nicht gemacht.', "(whispers) That's like question 1 from the problem set. I didn't do it back then.") },
          {
            t: 'table', boss: true, xp: 30,
            q: L('Erstelle die Cash-Flow-Tabelle für Projekt Delta. Steuern = (EBITD − Abschreibung) × $T_c$. Diskontfaktoren mit 4 Dezimalstellen.', 'Set up the cash flow table for Project Delta. Taxes = (EBITD − depreciation) × $T_c$. Discount factors with 4 decimals.'),
            cols: ['', 't = 0', 't = 1', 't = 2', 't = 3'],
            rows: (p) => {
              const E = [0, p.E1, p.E2, p.E3];
              const Dp = [0, p.D, p.D, 0];
              const tax = (t) => (E[t] - Dp[t]) * p.Tc;
              const cf = (t) => (t === 0 ? -p.I : E[t] - tax(t));
              const df = (t) => 1 / Math.pow(1 + p.r, t);
              return [
                { label: 'EBITD', dec: 0, cells: ['–', p.E1, p.E2, p.E3] },
                { label: L('Abschreibung', 'Depreciation'), dec: 0, cells: ['–', p.D, p.D, 0] },
                { label: L('Steuern', 'Taxes'), cells: ['–', { a: tax(1) }, { a: tax(2) }, { a: tax(3) }] },
                { label: L('Investition', 'Investment'), dec: 0, cells: [-p.I, '–', '–', '–'] },
                { label: 'Cash Flow', cells: [{ a: cf(0) }, { a: cf(1) }, { a: cf(2) }, { a: cf(3) }] },
                { label: L('Diskontfaktor', 'Discount factor'), dec: 4, cells: [1, { a: df(1) }, { a: df(2) }, { a: df(3) }] },
                { label: L('Barwert', 'PV'), cells: [{ a: cf(0) }, { a: cf(1) * df(1) }, { a: cf(2) * df(2) }, { a: cf(3) * df(3) }] },
              ];
            },
            hints: [L('Steuern t = 1: $(EBITD_1 - Dep) \\times T_c$. Im Jahr 3 gibt es keine Abschreibung mehr.', 'Taxes t = 1: $(EBITD_1 - Dep) \\times T_c$. In year 3 there is no depreciation left.'), L('Cash Flow = EBITD − Steuern (in t = 0: −Investition).', 'Cash flow = EBITD − taxes (at t = 0: −investment).'), L('Diskontfaktor $= 1/(1+r)^t$, Barwert = Cash Flow × Diskontfaktor.', 'Discount factor $= 1/(1+r)^t$, PV = cash flow × discount factor.')],
            explain: L('Die Abschreibung taucht nur über die Steuern auf. Ihr Cash-Effekt ist der Steuerschild $Dep \\times T_c$.', 'Depreciation only enters via taxes. Its cash effect is the tax shield $Dep \\times T_c$.'),
          },
          {
            t: 'num', boss: true, q: L('Wie gross ist der **NPV** von Projekt Delta?', 'What is the **NPV** of Project Delta?'), xp: 15,
            a: (p) => G.npv(p.r, deltaCF(p)),
            hints: [L('Summe der Barwert-Zeile.', 'Sum of the PV row.')],
            mistakes: [
              { a: (p) => G.npv(p.r, [-p.I, p.E1 * (1 - p.Tc), p.E2 * (1 - p.Tc), p.E3 * (1 - p.Tc)]), fb: L('Du hast den Abschreibungs-Steuerschild vergessen.', 'You forgot the depreciation tax shield.') },
              { a: (p) => -p.I + (p.E1 + p.E2 + p.E3) * (1 - p.Tc) + 2 * p.D * p.Tc, fb: L('Undiskontiert. Dr. Bilanz runzelt die Stirn.', 'Undiscounted. Dr. Bilanz frowns.') },
            ],
            explain: (p) => L(`NPV = Summe der Barwerte = ${G.n(G.npv(p.r, deltaCF(p)))}.`, `NPV = sum of present values = ${G.n(G.npv(p.r, deltaCF(p)))}.`),
          },
          {
            t: 'choice', boss: true, q: L('Deine Empfehlung an den Verwaltungsrat?', 'Your recommendation to the board?'),
            options: [
              { text: L('Annehmen: Der NPV ist positiv.', 'Accept: the NPV is positive.'), ok: true, fb: L('Dr. Bilanz nickt kaum merklich. Bei ihr ist das ein Applaus.', 'Dr. Bilanz nods almost imperceptibly. For her, that is applause.') },
              { text: L('Ablehnen: Der Cash Flow sinkt im Jahr 3.', 'Reject: the cash flow falls in year 3.'), ok: false, fb: L('Das Profil der Cash Flows ist egal – es zählt der Barwert aller Cash Flows.', "The profile of the cash flows doesn't matter – the present value of all cash flows does.") },
              { text: L('Annehmen: Die Summe der Cash Flows ist grösser als die Investition.', 'Accept: the sum of cash flows exceeds the investment.'), ok: false, who: 'modi', fb: L('Richtige Entscheidung, falscher Grund. Das ist Dieter-Logik – und Dr. Bilanz merkt so etwas.', 'Right decision, wrong reason. That is Dieter logic – and Dr. Bilanz notices such things.') },
            ],
          },
          {
            t: 'reflect', boss: true, xp: 12,
            q: L('Dr. Bilanz hakt nach: «Warum taucht die Abschreibung in Ihrer Rechnung auf, obwohl sie gar kein Geld kostet?»', 'Dr. Bilanz follows up: "Why does depreciation appear in your calculation even though it costs no money?"'),
            model: L('Die Abschreibung selbst ist **kein Cash Flow**: Das Geld ist bereits bei der Investition in t = 0 abgeflossen. Würde man sie zusätzlich abziehen, würde man doppelt zählen.\n\nSie ist aber **steuerlich abzugsfähig** und senkt die Steuerzahlung um $Dep \\times T_c$. Dieser **Abschreibungs-Steuerschild** ist ein echter Cash-Vorteil. Deshalb: $C = EBITD(1-T_c) + Dep \\times T_c$.', 'Depreciation itself is **not a cash flow**: the money already left at the investment in t = 0. Subtracting it again would double count.\n\nBut it is **tax-deductible** and lowers the tax payment by $Dep \\times T_c$. This **depreciation tax shield** is a real cash benefit. Hence: $C = EBITD(1-T_c) + Dep \\times T_c$.'),
          },
          { t: 'say', who: 'bilanz', text: L('Überzeugend. Der Verwaltungsrat genehmigt Projekt Delta. Und Sie, {name}, bleiben CFO.', 'Convincing. The board approves Project Delta. And you, {name}, remain CFO.') },
          { t: 'say', who: 'dieter', text: L('Ich wusste immer, dass du gut bist! (Ich weiss es seit ungefähr fünf Minuten.)', "I always knew you were good! (I've known for about five minutes.)") },
          { t: 'effect', icon: '🏆', text: L('Projekt Delta genehmigt. Der Firmenwert steigt um den NPV.', 'Project Delta approved. Firm value rises by the NPV.'), effect: (p) => ({ value: Math.round(G.npv(p.r, deltaCF(p))), trust: 8, xp: 20 }) },
          { t: 'narr', text: L('Am Abend, als alle weg sind, flackert das Licht. Zwei Gestalten schweben über dem Kopierer.', 'In the evening, when everyone has left, the lights flicker. Two figures hover over the photocopier.') },
          { t: 'say', who: 'modi', text: L('Nicht schlecht für die erste Woche. Aber bisher hast du den Diskontsatz einfach **bekommen**.', 'Not bad for the first week. But so far you were simply **given** the discount rate.') },
          { t: 'say', who: 'miller', text: L('Nächste Woche musst du ihn selbst herleiten. Risiko, Portfolios, Beta … Kurt aus der Risikoabteilung nimmt nämlich Ferien. 🏝️', 'Next week you have to derive it yourself. Risk, portfolios, beta … Kurt from the risk department is going on holiday. 🏝️') },
        ],
      },
    ],

    /* ================= Nebenquests ================= */
    side: [
      {
        id: 'k1n1', title: L('Inflation: real oder nominal?', 'Inflation: real or nominal?'), kind: 'side', minutes: 10,
        blurb: L('Fisher-Gleichung, Rentenbarwertfaktor, EAC (PS1, Aufgabe 2)', 'Fisher equation, annuity factor, EAC (PS1, question 2)'),
        params: (R) => {
          const rr = R.pick([0.05, 0.06, 0.07, 0.08]);
          const i = R.pick([0.01, 0.02, 0.03]);
          return { rr, i, nom: (1 + rr) * (1 + i) - 1, K: R.pick([50, 80, 120]), n: R.pick([10, 15, 20]), Q: R.pick([50, 100]) };
        },
        steps: [
          { t: 'say', who: 'praezis', text: (p) => L(`Präzis, Produktionsleitung. Die Widget-Maschine ist von 1998. Eine neue kostet ${p.K} Mio. und hält ${p.n} Jahre. Wir produzieren ${p.Q} Mio. Widgets pro Jahr.`, `Präzis, head of production. The widget machine is from 1998. A new one costs CHF ${p.K}m and lasts ${p.n} years. We produce ${p.Q} million widgets a year.`) },
          { t: 'say', who: 'praezis', text: (p) => L(`Frage: Um wie viel müssen wir den Widget-Preis **real** erhöhen, damit sich die Maschine rechnet? Nominale Kapitalkosten ${G.f(p.nom * 100, 2)} %, Inflation ${pc(p.i)}.`, `Question: by how much must we raise the widget price in **real** terms for the machine to pay off? Nominal cost of capital ${G.f(p.nom * 100, 2)}%, inflation ${pc(p.i)}.`) },
          {
            t: 'concept', title: L('Real vs. nominal', 'Real vs. nominal'), slide: L('PS1 · nicht in den Handouts', 'PS1 · not in the handouts'), unlock: 'real',
            body: L('Nominale Zinsen enthalten die Inflation, reale nicht. Exakte Beziehung (Fisher-Gleichung):', "Nominal rates include inflation, real rates don't. Exact relation (Fisher equation):"),
            tex: '(1 + r_{nom}) = (1 + r_{real})(1 + i) \\quad\\Rightarrow\\quad r_{real} = \\frac{1 + r_{nom}}{1 + i} - 1',
            after: L('Goldene Regel: Reale Cash Flows mit realem Satz diskontieren, nominale mit nominalem. **Nie mischen.**', 'Golden rule: discount real cash flows at the real rate, nominal ones at the nominal rate. **Never mix.**'),
          },
          {
            t: 'num', q: L('Wie hoch sind die **realen** Kapitalkosten? (in %, 2 Dezimalstellen)', 'What is the **real** cost of capital? (in %, 2 decimals)'), unit: '%',
            a: (p) => p.rr * 100, tol: { abs: 0.02 }, xp: 8,
            mistakes: [{ a: (p) => (p.nom - p.i) * 100, tol: { abs: 0.005 }, fb: L('Das ist die Näherung $r_{nom} - i$. Hier ist die exakte Fisher-Gleichung gefragt.', 'That is the approximation $r_{nom} - i$. The exact Fisher equation is required here.') }],
            explain: (p) => `$r_{real} = ${G.n(1 + p.nom, 4)}/${G.n(1 + p.i)} - 1 = ${G.n(p.rr * 100)}\\%$`,
          },
          {
            t: 'concept', title: L('Rentenbarwertfaktor und Equivalent Annual Cost', 'Annuity factor and equivalent annual cost'), slide: 'PS1', unlock: ['af', 'eac'],
            body: L('Der Rentenbarwertfaktor ist der Barwert von 1 Franken pro Jahr während $n$ Jahren. Die EAC verteilt einen Barwert gleichmässig auf die Jahre – wie eine «Miete» für die Maschine.', 'The annuity factor is the present value of 1 franc per year for $n$ years. The EAC spreads a present value evenly over the years – like a "rent" for the machine.'),
            tex: 'AF_{r,n} = \\frac{1 - (1+r)^{-n}}{r}, \\qquad EAC = \\frac{PV(\\text{costs})}{AF_{r,n}}',
          },
          {
            t: 'num', q: (p) => L(`Rentenbarwertfaktor für ${p.n} Jahre zum realen Satz? (4 Dezimalstellen)`, `Annuity factor for ${p.n} years at the real rate? (4 decimals)`),
            a: (p) => G.af(p.rr, p.n), dec: 4, xp: 6,
            mistakes: [{ a: (p) => G.af(p.nom, p.n), fb: L('Das ist der Faktor zum nominalen Satz. Wir wollen eine reale Preiserhöhung – also realer Satz.', 'That is the factor at the nominal rate. We want a real price increase – so use the real rate.') }],
            explain: (p) => `$AF = (1 - ${G.n(1 + p.rr)}^{-${p.n}})/${p.rr} = ${G.n(G.af(p.rr, p.n), 4)}$`,
          },
          {
            t: 'num', q: L('Wie hoch sind die realen **Equivalent Annual Costs** der Maschine? (Mio. CHF pro Jahr)', 'What are the real **equivalent annual costs** of the machine? (CHF m per year)'),
            a: (p) => p.K / G.af(p.rr, p.n), xp: 8,
            mistakes: [{ a: (p) => p.K / p.n, fb: L('Einfach durch die Anzahl Jahre teilen ignoriert den Zeitwert des Geldes.', 'Simply dividing by the number of years ignores the time value of money.') }],
            explain: (p) => `$EAC = ${p.K}/${G.n(G.af(p.rr, p.n), 4)} = ${G.n(p.K / G.af(p.rr, p.n))}$`,
          },
          {
            t: 'num', q: L('Um wie viel muss der Preis **pro Widget** (real) steigen? (CHF, 3 Dezimalstellen)', 'By how much must the price **per widget** rise (real)? (CHF, 3 decimals)'), dec: 3, unit: 'CHF',
            a: (p) => p.K / G.af(p.rr, p.n) / p.Q, xp: 8,
            explain: (p) => L(`${G.n(p.K / G.af(p.rr, p.n))} Mio. / ${p.Q} Mio. Widgets = **CHF ${G.n(p.K / G.af(p.rr, p.n) / p.Q, 3)}** pro Widget.`, `CHF ${G.n(p.K / G.af(p.rr, p.n))}m / ${p.Q}m widgets = **CHF ${G.n(p.K / G.af(p.rr, p.n) / p.Q, 3)}** per widget.`),
          },
          { t: 'say', who: 'praezis', text: L('Präzise. Gefällt mir.', 'Precise. I like it.') },
          { t: 'effect', icon: '🔧', text: L('Nebenquest erledigt.', 'Side quest complete.'), effect: { xp: 10 } },
        ],
      },
      {
        id: 'k1n2', title: L('Maschine A oder B?', 'Machine A or B?'), kind: 'side', minutes: 10,
        blurb: L('Equivalent Annual Cost bei unterschiedlicher Lebensdauer (PS1, Aufgabe 3)', 'Equivalent annual cost with different lives (PS1, question 3)'),
        params: (R) => ({ r: R.pick([0.06, 0.08, 0.1]), a0: R.pick([18, 20, 24]), ao: R.pick([3, 3.5, 4]), b0: R.pick([8, 10, 12]), bo: R.pick([6, 7, 7.5]) }),
        steps: [
          { t: 'say', who: 'praezis', text: (p) => L(`Zwei Angebote für die Verpackungsanlage. **Maschine A** kostet ${p.a0}, Betrieb ${G.f(p.ao, 1)} pro Jahr, hält 10 Jahre. **Maschine B** kostet ${p.b0}, Betrieb ${G.f(p.bo, 1)} pro Jahr, hält 5 Jahre. Alles real, Kapitalkosten ${pc(p.r)}.`, `Two offers for the packaging line. **Machine A** costs ${p.a0}, operating cost ${G.f(p.ao, 1)} per year, lasts 10 years. **Machine B** costs ${p.b0}, operating cost ${G.f(p.bo, 1)} per year, lasts 5 years. All real, cost of capital ${pc(p.r)}.`) },
          {
            t: 'choice', q: L('Dieter: «Einfach! Barwert aller Kosten vergleichen, der tiefere gewinnt.» Stimmt das?', 'Dieter: "Easy! Compare the PV of all costs, the lower one wins." Is that right?'),
            options: [
              { text: L('Ja – beide liefern denselben Output, also zählt der tiefere Barwert.', 'Yes – both deliver the same output, so the lower PV wins.'), ok: false, fb: L('Die Maschinen halten unterschiedlich lange: A deckt 10 Jahre ab, B nur 5. Man muss Kosten **pro Jahr** vergleichen.', 'The machines have different lives: A covers 10 years, B only 5. You have to compare costs **per year**.') },
              { text: L('Nein – unterschiedliche Lebensdauer, wir brauchen die EAC.', 'No – different lives, we need the equivalent annual cost.'), ok: true },
              { text: L('Nein – man muss die IRR der beiden Maschinen vergleichen.', 'No – you have to compare the IRRs of the two machines.'), ok: false, fb: L('Reine Kosten-Cash-Flows haben keine sinnvolle IRR. Die Lösung sind die Kosten **pro Jahr**: die Equivalent Annual Cost.', 'Pure cost cash flows have no meaningful IRR. The answer is the cost **per year**: the equivalent annual cost.') },
            ],
          },
          {
            t: 'num', q: L('Barwert aller Kosten von **Maschine A** (Kauf + 10 Jahre Betrieb)?', 'PV of all costs of **machine A** (purchase + 10 years of operation)?'),
            a: (p) => p.a0 + p.ao * G.af(p.r, 10), xp: 8,
            hints: ['$PV = Price + Operating\\ cost \\times AF_{r,10}$'],
            explain: (p) => `$${p.a0} + ${p.ao} \\times ${G.n(G.af(p.r, 10), 4)} = ${G.n(p.a0 + p.ao * G.af(p.r, 10))}$`,
          },
          {
            t: 'num', q: L('EAC von Maschine A?', 'EAC of machine A?'), a: (p) => p.a0 / G.af(p.r, 10) + p.ao, xp: 8,
            explain: (p) => L(`$${G.n(p.a0 + p.ao * G.af(p.r, 10))} / ${G.n(G.af(p.r, 10), 4)} = ${G.n(p.a0 / G.af(p.r, 10) + p.ao)}$. Kurz: $${p.a0}/AF + ${p.ao}$.`, `$${G.n(p.a0 + p.ao * G.af(p.r, 10))} / ${G.n(G.af(p.r, 10), 4)} = ${G.n(p.a0 / G.af(p.r, 10) + p.ao)}$. Short: $${p.a0}/AF + ${p.ao}$.`),
          },
          {
            t: 'num', q: L('EAC von **Maschine B**?', 'EAC of **machine B**?'), a: (p) => p.b0 / G.af(p.r, 5) + p.bo, xp: 8,
            hints: [L('Gleiche Logik, aber 5 Jahre: $EAC = Kaufpreis / AF_{r,5} + Betrieb$.', 'Same logic, but 5 years: $EAC = price / AF_{r,5} + operating\\ cost$.')],
            explain: (p) => `$${p.b0}/${G.n(G.af(p.r, 5), 4)} + ${p.bo} = ${G.n(p.b0 / G.af(p.r, 5) + p.bo)}$`,
          },
          {
            t: 'choice', q: L('Welche Maschine nimmst du?', 'Which machine do you choose?'),
            options: (p) => {
              const ea = p.a0 / G.af(p.r, 10) + p.ao, eb = p.b0 / G.af(p.r, 5) + p.bo;
              return [
                { text: `A (EAC ${G.f(ea)})`, ok: ea <= eb, fb: ea <= eb ? L('Tiefere jährliche Kosten.', 'Lower annual cost.') : L('B ist pro Jahr günstiger.', 'B is cheaper per year.') },
                { text: `B (EAC ${G.f(eb)})`, ok: eb < ea, fb: eb < ea ? L('Tiefere jährliche Kosten.', 'Lower annual cost.') : L('A ist pro Jahr günstiger.', 'A is cheaper per year.') },
              ];
            },
            explain: L('Die Maschine mit der tieferen EAC ist günstiger – vorausgesetzt, man ersetzt sie am Ende ihrer Lebensdauer durch eine gleiche.', 'The machine with the lower EAC is cheaper – assuming it is replaced by an identical one at the end of its life.'),
          },
          { t: 'effect', icon: '📦', text: L('Nebenquest erledigt.', 'Side quest complete.'), effect: { xp: 10 } },
        ],
      },
      {
        id: 'k1n3', title: L('Die Tücken der IRR', 'The pitfalls of the IRR'), kind: 'side', minutes: 10,
        blurb: L('Warum NPV > IRR (PS1, Aufgabe 4)', 'Why NPV beats IRR (PS1, question 4)'),
        steps: [
          {
            t: 'concept', title: 'Internal Rate of Return', unlock: 'irr',
            body: L('Die IRR ist der Zinssatz, bei dem der NPV null ist:', 'The IRR is the rate at which the NPV is zero:'),
            tex: '\\sum_{t=0}^{T} \\frac{C_t}{(1+IRR)^t} = 0',
            after: L('Faustregel: Projekt annehmen, wenn IRR > Kapitalkosten. Das funktioniert aber nur bei «normalen» Projekten (erst Auszahlung, dann Einzahlungen). Schauen wir uns an, wo es schiefgeht.', 'Rule of thumb: accept if IRR > cost of capital. But this only works for "normal" projects (outflow first, then inflows). Let’s see where it goes wrong.'),
          },
          { t: 'say', who: 'dieter', text: L('Projekt **Leihen** und Projekt **Verleihen**! L: heute −100, in einem Jahr +120. V: heute +100, in einem Jahr −120. Beide haben eine IRR von 20 %. Kapitalkosten 10 %. Also beide super!', 'Project **Lend** and project **Borrow**! L: −100 today, +120 in one year. B: +100 today, −120 in one year. Both have an IRR of 20%. Cost of capital 10%. So both are great!') },
          {
            t: 'choice', q: L('Stimmt das?', 'Is that right?'),
            options: [
              { text: L('Nur L: V ist ein Kredit zu 20 %, sein NPV ist −9.09.', 'Only L: B is a loan at 20%, its NPV is −9.09.'), ok: true },
              { text: L('Nur V: Geld heute ist mehr wert als Geld in einem Jahr.', 'Only B: money today is worth more than money in a year.'), ok: false, fb: L('Stimmt, aber du zahlst 120 für 100 – ein Kredit zu 20 %, obwohl der Markt nur 10 % verlangt. $NPV = 100 - 120/1.1 = -9.09$.', 'True, but you pay 120 for 100 – a loan at 20% when the market only charges 10%. $NPV = 100 - 120/1.1 = -9.09$.') },
              { text: L('Beide: Bei IRR > Kapitalkosten schaffen beide Wert.', 'Both: with IRR > cost of capital both create value.'), ok: false, fb: L('Beim zweiten Projekt **bekommst** du heute Geld und zahlst später 20 % Zins. Hohe IRR ist hier schlecht!', 'In the second project you **receive** money today and pay 20% interest later. A high IRR is bad here!') },
            ],
            explain: L('**Problem 1: Leihen vs. Verleihen.** Bei Projekten mit Einzahlung zuerst kehrt sich die Regel um.', '**Problem 1: lending vs. borrowing.** For projects with an inflow first, the rule is reversed.'),
          },
          { t: 'say', who: 'dieter', text: L('Projekt **Zickzack**: heute −100, in einem Jahr +230, in zwei Jahren −132 (Rückbaukosten).', 'Project **Zigzag**: −100 today, +230 in one year, −132 in two years (decommissioning costs).') },
          { t: 'num', q: L('NPV von Zickzack bei **5 %**?', 'NPV of Zigzag at **5%**?'), a: -100 + 230 / 1.05 - 132 / 1.05 ** 2, xp: 6, explain: '$-100 + 230/1.05 - 132/1.05^2 = -0.68$' },
          { t: 'num', q: L('NPV von Zickzack bei **15 %**?', 'NPV of Zigzag at **15%**?'), a: -100 + 230 / 1.15 - 132 / 1.15 ** 2, xp: 6, explain: L('$-100 + 200 - 99.81 = 0.19$. Bei 5 % negativ, bei 15 % positiv – merkwürdig.', '$-100 + 200 - 99.81 = 0.19$. Negative at 5%, positive at 15% – strange.') },
          {
            t: 'choice', q: L('Wie viele IRRs hat Zickzack?', 'How many IRRs does Zigzag have?'),
            options: [
              { text: L('Zwei: 10 % und 20 %', 'Two: 10% and 20%'), ok: true },
              { text: L('Eine: rund 10 %, dort wechselt der NPV das Vorzeichen', 'One: about 10%, where the NPV changes sign'), ok: false, fb: L('10 % stimmt – aber bei 20 % ist der NPV auch null. Setze $x = 1 + r$: $-100x^2 + 230x - 132 = 0$ hat zwei Lösungen.', '10% is right – but at 20% the NPV is zero too. Set $x = 1 + r$: $-100x^2 + 230x - 132 = 0$ has two solutions.') },
              { text: L('Keine – mit Rückbaukosten ist sie undefiniert', 'None – with decommissioning costs it is undefined'), ok: false, fb: L('Teste mal 10 % und 20 %.', 'Try 10% and 20%.') },
            ],
            explain: L('**Problem 2: mehrere (oder keine) IRRs.** Jeder Vorzeichenwechsel der Cash Flows kann eine weitere IRR erzeugen. Der NPV ist dagegen eindeutig.', '**Problem 2: multiple (or no) IRRs.** Every sign change in the cash flows can create another IRR. The NPV, by contrast, is unique.'),
          },
          {
            t: 'reflect', xp: 12,
            q: L('Fasse zusammen: Welche Probleme kann die IRR bei der Projektbewertung haben? (PS1, Aufgabe 4)', 'Summarise: which problems can the IRR have in project appraisal? (PS1, question 4)'),
            model: L('1. **Leihen vs. Verleihen:** Bei Projekten mit Einzahlung zuerst ist eine hohe IRR schlecht.\n2. **Mehrere oder keine IRR**, wenn die Cash Flows mehrmals das Vorzeichen wechseln.\n3. **Sich ausschliessende Projekte:** Die IRR ignoriert Grösse (Skala) und zeitliches Profil. Das IRR-Ranking kann vom NPV-Ranking abweichen (Alpha vs. Beta).\n4. **Zinsstruktur:** Sind die Kapitalkosten je nach Laufzeit verschieden, ist unklar, womit man die IRR vergleichen soll.\n\nFazit: Im Zweifel den **NPV** verwenden.', '1. **Lending vs. borrowing:** for projects with an inflow first, a high IRR is bad.\n2. **Multiple or no IRRs** when cash flows change sign more than once.\n3. **Mutually exclusive projects:** the IRR ignores size (scale) and timing. The IRR ranking can differ from the NPV ranking (Alpha vs. Beta).\n4. **Term structure:** if the cost of capital differs by maturity, it is unclear what to compare the IRR with.\n\nConclusion: when in doubt, use the **NPV**.'),
          },
          { t: 'effect', icon: '🌀', text: L('Nebenquest erledigt.', 'Side quest complete.'), effect: { xp: 10 } },
        ],
      },
    ],

    /* ================= Prüfungs-Simulator (Originale PS1) ================= */
    exam: [
      {
        id: 'k1e1', title: L('PS1 · Aufgabe 1: Project X', 'PS1 · Question 1: Project X'), kind: 'exam', minutes: 15,
        blurb: L('Cash-Flow-Tabelle und NPV', 'Cash flow table and NPV'),
        steps: [
          { t: 'narr', text: 'Project X requires a capital investment of 50 and will last for three years. Tax depreciation is straight line over 2 years (50 % in year 1 and 50 % in year 2). The scrap value is 0. Expected EBITD is 125 in year 1, 75 in year 2, and 50 in year 3. No working capital is required. The corporate tax rate is 30 % and the (all equity) opportunity cost of capital is 10 %.' },
          {
            t: 'table', xp: 30,
            q: 'Assuming all equity financing, set out the cash flow projections, the discount factors and the present values.',
            cols: ['', 't = 0', 't = 1', 't = 2', 't = 3'],
            rows: [
              { label: 'EBITD', dec: 0, cells: ['–', 125, 75, 50] },
              { label: 'Depreciation', dec: 0, cells: ['–', 25, 25, 0] },
              { label: 'Taxes', cells: ['–', { a: 30 }, { a: 15 }, { a: 15 }] },
              { label: 'Investment', dec: 0, cells: [-50, '–', '–', '–'] },
              { label: 'Cash flow', cells: [{ a: -50 }, { a: 95 }, { a: 60 }, { a: 35 }] },
              { label: 'Discount factor', dec: 4, cells: [1, { a: 1 / 1.1 }, { a: 1 / 1.21 }, { a: 1 / 1.331 }] },
              { label: 'PV', cells: [{ a: -50 }, { a: 95 / 1.1 }, { a: 60 / 1.21 }, { a: 35 / 1.331 }] },
            ],
            hints: ['Taxes = (EBITD − depreciation) × 30%.', 'Cash flow = EBITD − taxes.'],
          },
          { t: 'num', q: 'NPV of Project X?', a: G.npv(0.1, [-50, 95, 60, 35]), xp: 10, explain: '$-50 + 86.36 + 49.59 + 26.30 = 112.25$' },
        ],
      },
      {
        id: 'k1e2', title: L('PS1 · Aufgabe 2: ABC Corp', 'PS1 · Question 2: ABC Corp'), kind: 'exam', minutes: 8,
        blurb: L('Realer Zins und Preiserhöhung pro Widget', 'Real rate and price increase per widget'),
        steps: [
          { t: 'narr', text: 'ABC Corp produces 100 million widgets a year. Each widget costs 10 to produce. The firm is considering upgrading its widget producing machine. This will cost 100 million. The nominal cost of capital is 10.16 % and the rate of inflation is 2 %.' },
          { t: 'num', q: '(a) What is the real cost of capital? (in %)', unit: '%', a: 8, tol: { abs: 0.02 }, xp: 6, explain: '$1.1016/1.02 - 1 = 8\\%$' },
          { t: 'num', q: '(b) If the machine has a life of 20 years, by how much must ABC raise the price of a widget (in real terms) to recoup the cost of upgrading? (3 decimals)', dec: 3, a: 100 / G.af(0.08, 20) / 100, xp: 10, hints: ['$AF_{8\\%,20} = 9.8181$'], explain: L('$EAC = 100/9.8181 = 10.185$ Mio. pro Jahr → $10.185/100 = 0.102$ pro Widget.', '$EAC = 100/9.8181 = 10.185$m per year → $10.185/100 = 0.102$ per widget.') },
        ],
      },
      {
        id: 'k1e3', title: L('PS1 · Aufgabe 3: Machines A and B', 'PS1 · Question 3: Machines A and B'), kind: 'exam', minutes: 8,
        blurb: 'Equivalent annual costs',
        steps: [
          { t: 'narr', text: 'Machine A costs 20 to build and 3.5 to operate each year thereafter. It lasts for 10 years. Machine B costs 10 to build and 7 each year thereafter. It lasts for 5 years. The cost of capital is 8 %. All numbers are in real terms.' },
          { t: 'num', q: 'Equivalent annual cost of machine A?', a: 20 / G.af(0.08, 10) + 3.5, xp: 8, explain: '$20/6.7101 + 3.5 = 6.48$' },
          { t: 'num', q: 'Equivalent annual cost of machine B?', a: 10 / G.af(0.08, 5) + 7, xp: 8, explain: '$10/3.9927 + 7 = 9.50$' },
          { t: 'choice', q: 'Which machine should you pick?', options: [{ text: 'A', ok: true }, { text: 'B', ok: false }], explain: L('A hat die tiefere EAC (6.48 < 9.50).', 'A has the lower EAC (6.48 < 9.50).') },
        ],
      },
      {
        id: 'k1e4', title: L('PS1 · Aufgabe 4: IRR', 'PS1 · Question 4: IRR'), kind: 'exam', minutes: 5,
        blurb: L('Diskussionsfrage', 'Discussion question'),
        steps: [
          {
            t: 'reflect', xp: 12, q: 'Discuss some of the problems that can arise when using the internal rate of return (IRR) to appraise projects.',
            model: L('1. **Leihen vs. Verleihen:** Für Projekte mit Einzahlung zuerst ist eine hohe IRR schlecht.\n2. **Mehrere / keine IRRs** bei mehreren Vorzeichenwechseln.\n3. **Sich ausschliessende Projekte:** Skala und Timing – IRR-Ranking ≠ NPV-Ranking.\n4. **Zinsstruktur:** Unterschiedliche Zinssätze je Laufzeit – keine eindeutige Hürde.\n\n→ NPV ist das verlässlichere Kriterium.', '1. **Lending vs. borrowing:** for projects with an inflow first, a high IRR is bad.\n2. **Multiple / no IRRs** with several sign changes.\n3. **Mutually exclusive projects:** scale and timing – IRR ranking ≠ NPV ranking.\n4. **Term structure:** different rates by maturity – no unique hurdle.\n\n→ NPV is the more reliable criterion.'),
          },
        ],
      },
    ],
  });
})(window.GAME);
