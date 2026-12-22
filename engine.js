/* CFO Simulator – Engine
 *
 * Inhalte liegen in content/*.js und melden sich mit GAME.registerChapter({...}) an.
 * Ein Kapitel hat: id, nr, title, subtitle, handout, intro, outro, chars, formulas, cards,
 * scenes (Story), side (Nebenquests), exam (Prüfungs-Simulator).
 * Eine Szene hat: id, title, kind ('story'|'boss'|'side'|'exam'), minutes, blurb, params(R, G), steps[].
 *
 * Schritt-Typen:
 *   say {who,text}            Dialogzeile
 *   narr {text}               Erzähltext
 *   next {label}              Pause mit Weiter-Knopf
 *   concept {title,body,tex,after,slide,unlock}
 *   worked {title,intro,steps[]}   Musterlösung Schritt für Schritt
 *   num {q,a,unit,dec,tol,hints[],mistakes[{a,fb}],explain,xp}
 *   choice {q,options[{text,ok,fb,who,effect}],explain}
 *   table {q,cols[],rows[{label,dec,cells[]}],hints[],explain,xp}   Zelle: Zahl/Text = gegeben, {a,dec,tol} = Eingabe
 *   reflect {q,model,xp}      Freitext + Musterlösung + Selbsteinschätzung
 *   effect {text,effect{value,trust,xp},icon}
 *   widget {id,...}           interaktive Grafik aus GAME.widgets
 *
 * Zweisprachig: Jeder Text darf ein String, ein Objekt {de, en} (Helfer GAME.L(de, en))
 * oder eine Funktion (p, G) => String|{de,en} sein; p = Zufallsparameter der Szene.
 * Formeln in $...$ bzw. $$...$$ (KaTeX), **fett**, {name} = Spielername.
 */
(function () {
  'use strict';
  const SAVE_KEY = 'cfo-sim-widgetti-v1';
  const LANG_KEY = 'cfo-sim-lang';
  const DAY = 864e5;
  const KOUT = window.KATEX_OUTPUT || 'htmlAndMathml'; // 'mathml' wenn das KaTeX-CSS nicht geladen werden darf
  const BOX_DAYS = [0, 0, 1, 3, 7, 16];
  // Karriereleiter wie im Investmentbanking; Farben und Medaillen steigen von Bronze bis Top 500.
  // Ein Durchgang bringt höchstens ~3750 XP (Story), 330 (Nebenquests), 1400 (Prüfungsaufgaben), 520 (Probeprüfungen):
  // Partner geht mit der Story, Chairman braucht etwas mehr als eine perfekte Story.
  const RANKS = [[0, 'Praktikant/in', 'Intern'], [100, 'Analyst', 'Analyst'], [300, 'Associate', 'Associate'], [650, 'Vice President', 'Vice President'], [1100, 'Director', 'Director'], [1700, 'Managing Director', 'Managing Director'], [2200, 'Group Head', 'Group Head'], [2900, 'Partner', 'Partner'], [3900, 'Chairman', 'Chairman']];
  const RANK_META = [
    { tier: 'bronze', who: 'dieter', q: { de: 'There is no free lunch. Aber der Kaffee ist gratis, also hol schon mal welchen. Für alle.', en: 'There is no free lunch. But the coffee is free, so go and get some. For everyone.' } },
    { tier: 'silver', who: 'vera', q: { de: 'Langfristig sind wir alle tot, sagte Keynes. Kurzfristig sitzt du bis drei Uhr morgens in Excel.', en: 'In the long run we are all dead, said Keynes. In the short run you are in Excel until 3 a.m.' } },
    { tier: 'gold', who: 'hedgy', q: { de: 'Sei gierig, wenn andere ängstlich sind. Und ängstlich, wenn ich gierig bin.', en: 'Be greedy when others are fearful. And fearful when I am greedy.' } },
    { tier: 'platinum', who: 'kredit', q: { de: 'Zeit ist Geld. Darum verrechne ich Ihnen die Zeit, die Sie für diesen Satz gebraucht haben.', en: 'Time is money. Which is why I am billing you for the time it took to read this.' } },
    { tier: 'emerald', who: 'vreni', q: { de: 'Regel Nr. 1: Verliere nie Geld. Regel Nr. 2: Vergiss nie Omas Geburtstag, Schätzli.', en: 'Rule No. 1: never lose money. Rule No. 2: never forget Grandma\'s birthday, dear.' } },
    { tier: 'diamond', who: 'dieter', q: { de: '‹Greed is good›, sagt Gordon Gekko. ‹Growth is better›, sagt Dieter Wachstum.', en: '‹Greed is good›, says Gordon Gekko. ‹Growth is better›, says Dieter Wachstum.' } },
    { tier: 'master', who: 'abzug', q: { de: 'Nichts ist sicher ausser dem Tod und den Steuern. Von beidem rate ich Ihnen dringend ab.', en: 'Nothing is certain except death and taxes. I strongly advise against both.' } },
    { tier: 'grandmaster', who: 'bilanz', q: { de: 'Märkte können länger irrational bleiben, als Sie solvent bleiben. Der Verwaltungsrat übrigens auch.', en: 'Markets can stay irrational longer than you can stay solvent. So, incidentally, can the board.' } },
    { tier: 'top500', who: 'modi', q: { de: 'Die Kapitalstruktur ist irrelevant, haben Merton und ich bewiesen. Du bist es ab heute nicht mehr.', en: 'Capital structure is irrelevant, Merton and I proved. As of today, you are not.' } }
  ];
  // Medaillen: Münze → Schild → Schild mit Flügeln → dazu Krone und Lorbeer. Farben kommen aus --tier/-2/-hi (style.css)
  const medal = (() => {
    const star = (x, y, r) => `<path d="M${Array.from({ length: 10 }, (_, k) => { const a = -Math.PI / 2 + k * Math.PI / 5, q = k % 2 ? r * .42 : r; return (x + q * Math.cos(a)).toFixed(1) + ' ' + (y + q * Math.sin(a)).toFixed(1); }).join('L')}Z"/>`;
    const chevrons = (n) => Array.from({ length: n }, (_, k) => { const y = 47 - n * 4.5 + k * 10; return `<path d="M35 ${y}l13-9 13 9v6l-13-9-13 9Z"/>`; }).join('');
    const gem = '<path d="M39 32h18l7 9-16 19-16-19Z"/><path d="M32 41h32M43 32l-3 9 8 19 8-19-3-9" fill="none" stroke="var(--tier)" stroke-width="1.6"/>';
    const coin = '<circle cx="48" cy="44" r="28"/>';
    const cog = `<path d="M${Array.from({ length: 48 }, (_, k) => { const a = k * Math.PI / 24, q = k % 4 < 2 ? 30.5 : 27.5; return (48 + q * Math.cos(a)).toFixed(1) + ' ' + (44 + q * Math.sin(a)).toFixed(1); }).join('L')}Z"/>`;
    const shield = '<path d="M48 14 75 21v22c0 16-11 26-27 32C32 69 21 59 21 43V21Z"/>';
    const both = (p) => `<g class="m-side">${p}</g><g transform="matrix(-1 0 0 1 96 0)"><g class="m-side">${p}</g></g>`;
    const rays = Array.from({ length: 12 }, (_, k) => `<path d="M41 44 48-14l7 58Z" transform="rotate(${k * 30} 48 44)"/>`).join('');
    const sparks = [[12, 4, 5], [84, 8, 4], [90, 62, 5], [6, 60, 4], [68, -2, 3.5]].map((q) => star(...q)).join('');
    const wing = '<path d="M24 28C14 27 6 22 1 13c0 14 8 24 23 27Z"/><path d="M24 40C16 39 9 36 4 29c1 12 8 20 20 22Z"/><path d="M25 51c-6 0-11-2-15-7 2 10 8 15 17 17Z"/>';
    const laurel = Array.from({ length: 6 }, (_, k) => { const a = (100 + k * 15) * Math.PI / 180, x = 48 + 40 * Math.cos(a), y = 44 + 40 * Math.sin(a); return `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="6" ry="2.7" transform="rotate(${100 + k * 15 + 65} ${x.toFixed(1)} ${y.toFixed(1)})"/>`; }).join('');
    const crown = '<path d="M35 13 32 0l9 6 7-9 7 9 9-6-3 13Z"/>';
    // [Form, Emblem, Flügel, Krone, Lorbeer]
    const SPEC = [
      [coin, chevrons(1)], [coin, chevrons(2)], [cog, chevrons(3)],
      [shield, star(48, 43, 15)], [shield, star(48, 34, 10) + star(37, 51, 8) + star(59, 51, 8)],
      [shield, gem, 1], [shield, star(48, 43, 17), 1], [shield, gem, 1, 1], [shield, star(48, 43, 17), 1, 1, 1]
    ];
    return (i) => {
      const [form, sign, w, c, l] = SPEC[i], id = 'medal' + i;
      return `<svg viewBox="0 -5 96 88" class="medal"><defs><linearGradient id="${id}" x1=".15" y1="0" x2=".7" y2="1"><stop offset="0" style="stop-color:var(--tier-hi)"/><stop offset=".42" style="stop-color:var(--tier)"/><stop offset="1" style="stop-color:var(--tier-2)"/></linearGradient></defs>`
        + (i > 7 ? `<g class="m-fx m-rays" fill="var(--tier)">${rays}</g>` : '')
        + (w ? `<g class="m-wings" fill="url(#${id})" stroke="var(--tier-2)" stroke-width=".8">${both(wing)}</g>` : '')
        + (l ? `<g fill="#7fae5a" stroke="#2f5220" stroke-width=".6">${both(laurel)}</g>` : '')
        + `<g fill="var(--tier-2)">${form}</g><g fill="url(#${id})" transform="translate(48 44) scale(.9) translate(-48 -44)">${form}</g>`
        + `<g fill="none" stroke="var(--tier-2)" stroke-opacity=".55" stroke-width="1.4" transform="translate(48 44) scale(.76) translate(-48 -44)">${form}</g>`
        + (i > 5 ? `<clipPath id="${id}c">${form}</clipPath><g class="m-fx" clip-path="url(#${id}c)"><path class="m-shine" d="M-14 0h12l-14 84h-12Z" fill="#fff" fill-opacity=".6"/></g>` : '')
        + `<g fill="#1a1208" fill-opacity=".86">${sign}</g>`
        + (c ? `<g class="m-crown" fill="#f0c95c" stroke="#7a5512" stroke-width="1">${crown}</g>` : '')
        + (i > 7 ? `<g class="m-fx m-sparks" fill="#fff3c4" stroke="#d99a2b" stroke-width=".5">${sparks}</g>` : '') + '</svg>';
    };
  })();

  let LANG = 'de';
  try { LANG = localStorage.getItem(LANG_KEY) === 'en' ? 'en' : 'de'; } catch (e) { /* Standard Deutsch */ }

  /* ---------- Oberflächentexte ---------- */
  const UI = {
    de: {
      firmValue: 'Firmenwert', trust: 'VR-Vertrauen', value: (x) => `CHF ${x} Mio`,
      career: 'Karriereleiter', careerSub: 'Vom Praktikum bis zum Chairman', careerNext: (x, r) => `Noch ${x} XP bis ${r}`, careerTop: 'Höchster Rang erreicht', careerHere: 'Du bist hier', careerDone: 'Erreicht', careerLocked: (x) => `Noch ${x} XP`, careerLevel: 'Stufe', careerHow: 'XP gibt es für gelöste Aufgaben, Bosse und die Kaffeepause. Wiederholungen zählen halb. Mit der Story allein kommst du bis Partner, für Chairman brauchst du dazu ein paar Nebenquests, Prüfungsaufgaben oder Probeprüfungen.', titleCareer: 'Karriereleiter aufklappen', careerClose: 'Zuklappen',
      titleValue: 'Firmenwert der Haju AG', titleTrust: 'Vertrauen des Verwaltungsrats', titleXp: 'Erfahrungspunkte',
      welcome: (n, r) => `Willkommen zurück, ${n}. Rang: ${r}.`, cont: 'Weiterspielen', chapter: 'Kapitel',
      coffee: 'Kaffeepause', coffeeDue: (n) => `${n} Karte${n > 1 ? 'n' : ''} fällig – kurze Wiederholung`, coffeeFree: 'Gerade nichts fällig – freies Üben möglich',
      book: 'Formelbuch & Glossar', bookCount: (n) => `${n} Formeln freigeschaltet · Glossar`, chapters: 'Kapitel', soon: 'kommt bald',
      back: 'Übersicht', story: 'Story', side: 'Nebenquests', sideNote: 'Themen aus den Übungsserien und Vertiefungen. Optional, aber prüfungsrelevant.',
      exam: 'Prüfungs-Simulator', examNote: 'Aufgaben im Prüfungsstil und Zahlenbeispiele, ohne Story. Am besten nach dem Kapitel.',
      chipBoss: 'Boss', chipSide: 'Nebenquest', chipExam: 'Prüfungsaufgabe', chipQuiz: 'Theorie', chipSim: 'Prüfungs-Simulator',
      min: (m) => ` · ca. ${m} min`, again: ' · durchblättern oder nochmals üben', resume: ' · fortsetzen',
      sceneOf: (i, n) => `Szene ${i}/${n}`, replay: 'Wiederholung · neue Zahlen', pause: 'Pause', reviewChip: 'Durchblättern', modeQ: 'Diese Szene hast du schon abgeschlossen. Wie willst du sie spielen?', modeReview: 'Durchblättern', modeReviewDesc: 'Gleiche Zahlen wie beim letzten Mal. Lösungen sind verdeckt – aufdecken, wann du willst, und direkt weiter. Kein Einfluss auf Vertrauen, Firmenwert oder XP.', modePractice: 'Nochmals üben', modePracticeDesc: 'Neue Zahlen, halbe XP. Firmenwert und Vertrauen bleiben unverändert.', modeResume: 'Übung fortsetzen', modeResumeDesc: 'Dort weitermachen, wo du die letzte Wiederholung unterbrochen hast.', revealSol: 'Lösung aufdecken', hideSol: 'Verdecken', revealAll: 'Alle aufdecken', hideAll: 'Alle verdecken', selfCheck: 'Prüfen', selfOk: '✓ Stimmt.', selfNo: '✗ Nicht ganz – Lösung aufgedeckt.', reviewDone: 'Durchgeblättert', reviewEnd: 'Fertig durchgeblättert ✓', pauseTitle: 'Pausieren – Fortschritt ist gespeichert',
      resumed: '— weiter, wo du aufgehört hast —', givens: 'Angaben', givensTitle: 'Angaben und Zwischenresultate dieser Szene', givensEmpty: 'Noch leer. Angaben, Aussagen und deine Resultate sammeln sich hier, sobald sie auftauchen.', givensClose: 'Schliessen', glossOpt: 'Begriffe vor Symbolen in Aufgaben (z. B. «Firmensteuersatz $T_c$»)', glossOnL: 'An', glossOffL: 'Aus', sceneDone: 'Szene abgeschlossen', chapterDone: (n) => `Kapitel ${n} geschafft!`,
      sceneXp: (x, r) => `+${x} XP in dieser Szene · Rang: ${r}`, nextScene: 'Nächste Szene', nextChapter: 'Nächstes Kapitel', overview: 'Kapitelübersicht',
      concept: 'Konzept', worked: 'Musterlösung', nextStep: 'Nächster Schritt', gotIt: 'Verstanden', next: 'Weiter',
      calc: 'Rechnen', bossTask: 'Boss-Aufgabe', check: 'Prüfen', hint: (n) => `Hinweis (${n})`, moreHint: (n) => `Noch ein Hinweis (${n})`, hintN: (i) => `Hinweis ${i} · `,
      showSol: 'Lösung zeigen', skip: 'Überspringen', skipTitle: 'Gratis überspringen – Lösung wird angezeigt',
      enterNum: 'Bitte eine Zahl eingeben.', pct: (a, b) => `Fast: Bitte in Prozent angeben (also ${a} statt ${b}).`,
      wrong1: '✗ Noch nicht. Prüfe deine Rechnung oder hol dir einen Hinweis.', wrong2: '✗ Leider immer noch nicht.',
      right: (a, x) => `✓ Richtig: ${a}  (+${x} XP)`, sol: (a) => `Lösung: ${a}`, skipped: (a) => `Übersprungen – Lösung: ${a}`,
      explain: 'Erklärung', decision: 'Entscheidung', bossDecision: 'Boss-Entscheidung', skippedChoice: 'Übersprungen – die richtige Antwort ist markiert.',
      table: 'Tabelle', bossTable: 'Boss-Tabelle', checkTable: 'Tabelle prüfen', tableOk: (x) => `✓ Tabelle komplett richtig! (+${x} XP)`,
      tblPctHint: 'Tipp: Prozentfelder als Zahl eingeben (12.5 statt 0.125).',
      tableEmpty: (n) => `Bisher alles richtig – noch ${n} Feld${n > 1 ? 'er' : ''} leer.`, tableBad: (b, e) => `✗ ${b} Feld${b > 1 ? 'er' : ''} rot markiert.` + (e ? ` ${e} noch leer.` : ''),
      tableSol: 'Lösung eingetragen (gelb = korrigiert).',
      reflect: 'Erklären', notes: 'Deine Antwort in Stichworten (wird nicht bewertet – hilft aber beim Erinnern)', showModel: 'Musterlösung zeigen', model: 'Musterlösung',
      howGood: 'Wie gut war deine Antwort?', had: 'Wusste ich', partly: 'Teilweise', didnt: 'Nicht gewusst',
      answerAria: 'Antwort', mockSure: 'Wirklich? Bisherige Punkte gehen verloren', weak: 'Hier blieben Punkte liegen', lad: 'Keine Ahnung? Zieh Schritt für Schritt heraus:', ladT: (i) => ['Worum geht es eigentlich?', 'Die Idee', 'Das Rezept', 'Zahlen einsetzen'][i], ladFree: 'gratis', ladHalf: 'halbe Punkte', ladRule: 'Bei den Schritten zum Herausziehen ist der erste gratis, ab dem zweiten gibt es höchstens die halben Punkte.', asm: 'Annahmen-Kompass', asmTab: 'Annahmen', asmSub: (n) => `${n} Annahmen und was aus ihnen folgt, z. B. wie riskant der Steuerschild ist`, asmIntro: 'Viele Prüfungsaufgaben entscheiden sich an einem Halbsatz. Hier steht, welche Annahme dahintersteckt, was daraus folgt und was sich ändert, wenn sie nicht gilt.', asmSwitch: 'Wie riskant ist der Steuerschild?', asmSwitchSub: 'Wähle, was die Aufgabe über die Schulden sagt.', asmSearch: 'Annahme oder Signalwort suchen …', asmSo: 'Daraus folgt', asmCue: 'Signal im Text', asmNot: 'Wenn nicht', tryIt: 'Ausprobieren', streak: (n) => `${n} in Folge`, keyHint: (z) => `oder Taste A–${z}`, soundOpt: 'Töne', tower: (a, b) => (a >= b ? `Der Haju-Turm steht: alle ${b} Stockwerke gebaut.` : `Haju-Turm: ${a} von ${b} Stockwerken gebaut. Jedes abgeschlossene Kapitel bringt ein weiteres. Tippe auf ein Stockwerk, um das Kapitel zu öffnen.`), promo: 'Beförderung: ', newFormula: 'Neu im Formelbuch: ', newFormulas: (n) => `${n} neue Formeln im Formelbuch`, rd: 'Readings', rdSub: (seen, n, p) => (seen ? `${seen} von ${n} Brocken gelesen` : `${n} Wissensbrocken aus ${p} Papers`), rdAll: 'Alle', rdSaved: 'Gemerkt', rdGot: 'Sitzt', rdSave: 'Merken', rdAsk: 'Frag dazu', rdPage: (p) => `PDF S. ${p}`, rdWeek: (w) => `Woche ${w}`, rdThesis: 'Kernthese', rdToCh: (n) => `Kapitel ${n} spielen`, rdRead: (a, b) => `${a}/${b} gelesen`, rdNoSaved: 'Noch nichts gemerkt. Tippe bei einem Brocken auf «Merken», dann landet er hier.', rdHint: 'Scrollen zum Lesen. J/K oder ↑↓ springen zum nächsten Brocken, ← heisst «Sitzt», → «Merken».', rdCh: 'Readings zu diesem Kapitel', rdEnd: 'Ende der Liste', rdFig: 'Kernzahl', rdTag: 'Wissensbrocken aus den Readings zum Nachlesen', mock: 'Probeprüfung', mockSub: (g, m, d, n) => d ? `${d}/${n} Teile · ${g}/${m} Punkte` : `20 Wahr/Falsch + 4 Aufgabenblöcke · ${m} Punkte`, mockPts: (g, m) => `${g}/${m} P.`, mockStart: 'Probeprüfung starten', mockCont: 'Weitermachen', mockNew: 'Neue Probeprüfung (neue Zahlen)', mockNewQ: 'Alle Teile zurücksetzen und mit neuen Zahlen und neuen Wahr/Falsch-Fragen beginnen?', mockParts: 'Teile der Prüfung', mockTotal: 'Gesamtpunktzahl', mockScore: 'So wird gezählt: richtig beim ersten Versuch ohne Tipp = volle Punkte, richtig nach Fehlversuch oder mit Tipp = halbe Punkte, Lösung angezeigt oder übersprungen = 0. Bei Wahr/Falsch gibt es nur beim ersten Versuch einen Punkt.', mockPartDone: 'Teil abgeschlossen', mockAllDone: 'Probeprüfung abgeschlossen', mockPartRes: (g, m) => `${g} von ${m} Punkten in diesem Teil.`, mockNext: 'Nächster Teil', mockOverview: 'Zur Prüfungsübersicht', mockFinal: (g, m, pc) => `Gesamt: ${g} von ${m} Punkten (${pc} %).`, mockPart: (i, n) => `Teil ${i} von ${n}`, cheat: 'Einfach erklärt', cheatTitle: 'Diesen Aufgabentyp einfach erklärt', tfLabel: 'Wahr oder falsch?', tfTrue: 'Wahr', tfFalse: 'Falsch', askTab: 'Fragen', askThis: 'Frage dazu', askThisTitle: 'Diese Aufgabe dem Tutor erklären lassen', askTutor: 'Tutor',
      askIntro: 'Frag alles zum Kursstoff – auf Deutsch oder Englisch. Mit «Frage dazu» bei einer Aufgabe schickst du sie gleich mit.',
      askPlaceholder: 'Deine Frage …', askSend: 'Fragen', askStop: 'Stopp', askNew: 'Neues Gespräch', askKbd: '⌘/Ctrl + Enter',
      askThinking: 'Denkt nach …', askCtx: 'Bezug:', askCtxRemove: 'Bezug entfernen', askPrefill: 'Ich verstehe diese Aufgabe nicht. Kannst du mir den Lösungsweg erklären?',
      askStopped: 'Gestoppt.', askTruncated: 'Die Antwort wurde gekürzt – frag gezielter nach.', askError: 'Es gab ein Verbindungsproblem. Versuch es nochmals.',
      askRate: 'Gerade zu viele Anfragen oder dein Nutzungslimit ist erreicht. Versuch es später nochmals.', askRefused: 'Darauf kann der Tutor nicht antworten. Formuliere die Frage anders.',
      askSession: 'Bitte melde dich bei claude.ai neu an.', askTooLong: 'Das Gespräch ist zu lang geworden. Starte ein neues Gespräch.',
      askDenied: 'Der Tutor ist für diese Seite nicht freigegeben. Du kannst das in den Berechtigungen des Artifacts ändern und die Seite neu laden.',
      askOffline: 'Das Frage-Tool funktioniert nur in der **Online-Version** auf claude.ai (dort fragt die Seite Claude mit deinem Konto). In der lokalen Datei ist es nicht verfügbar.',
      askLoading: 'Tutor wird geladen …', askDisclaimer: 'Antworten kommen von Claude und können Fehler enthalten – im Zweifel die Folien prüfen. Jede Frage zählt zu deinem Claude-Nutzungslimit.',
      glossTitle: 'Glossar', glossDesc: 'Symbole, griechische Buchstaben und Abkürzungen aus allen Handouts. Immer vollständig sichtbar.', glossSearch: 'Suchen, z. B. beta, WACC, Steuer …', varHint: 'Fahre über ein Symbol (oder tippe darauf), um zu sehen, wofür es steht.', formSearch: 'Formeln suchen, z. B. WACC, beta, Steuerschild …', formEmpty: 'Keine freigeschaltete Formel gefunden.', formHits: (n, l) => `${n} Treffer` + (l ? ` · ${l} weitere noch gesperrt` : ''), glossEmpty: 'Nichts gefunden.',
      effValue: (s, x) => `${s}CHF ${x} Mio Firmenwert`, effTrust: (s, x) => `${s}${x} % Vertrauen`,
      reels: 'Reel Options', reelsTag: 'Wischen statt rechnen', reelsSub: (seen, n) => (seen ? `${seen} von ${n} Karten gesehen` : `${n} Karten zum Durchwischen`),
      reelsAll: 'Alle Kapitel', reelsSaved: (n) => `Gemerkt (${n})`, reelLike: 'Sitzt', reelSave: 'Merken', reelAsk: 'Frage', reelEx: 'Mini-Beispiel', reelPrev: 'Vorherige Karte', reelNext: 'Nächste Karte',
      reelEndTitle: 'Abspann', reelEndText: (seen, liked, n) => `${seen} von ${n} Karten gesehen, ${liked} sitzen schon. Die Rechenaufgaben warten in den Kapiteln.`, reelAgain: 'Von vorne', reelNoSaved: 'Noch nichts gemerkt. Tippe auf einer Karte auf «Merken», dann landet sie hier.', reelsCh: 'Reels zu diesem Kapitel', reelHint: 'Wischen, scrollen oder Pfeiltasten ↑↓. ← heisst «Sitzt», → «Merken», Doppeltipp auch «Sitzt».',
      onion: 'Modell-Zwiebel', onionSub: 'Wie die Modelle des Kurses Schicht für Schicht wachsen', onionIntro: 'Innen das einfachste Modell. Jede Schicht nach aussen lockert eine Annahme, bis die Realität erreicht ist.', onionLayer: (i, n) => `Schicht ${i} von ${n}`, onionMore: 'Nächste Schicht', onionLess: 'Schicht zurück', onionAll: 'Alle Schichten auf einen Blick', onionToCh: (n) => `Zu Kapitel ${n}`, onionNew: 'Neu',
      coffeeTitle: 'Kaffeepause', coffeeNone: 'Noch keine Karten freigeschaltet. Spiel die erste Szene eines Kapitels, dann gibt es hier etwas zu wiederholen.',
      coffeeFreeDesc: 'Nichts fällig – freies Üben (zählt trotzdem für die Wiederholungsplanung).', coffeeDesc: 'Kurze Wiederholung. Was du sicher kannst, kommt seltener dran.',
      quit: 'Beenden', cardOf: (i, n) => `Karte ${i} von ${n}`, coffeeEnd: (r, n) => `${r} von ${n} auf Anhieb richtig`, office: 'Zurück ins Büro', round: 'Noch eine Runde',
      bookTitle: 'Formelbuch', bookDesc: 'Dein wachsendes Cheat Sheet. Jede Formel wird freigeschaltet, sobald sie im Spiel vorkommt.', locked: ' – wird im Spiel freigeschaltet', close: 'Schliessen',
      menuTitle: 'Einstellungen & Spielstand', saveDesc: 'Der Fortschritt wird automatisch in diesem Browser gespeichert. Für ein anderes Gerät: Spielstand als Text kopieren und dort einfügen.',
      jumpT: 'Mit KI-Tutor spielen', jumpS: 'Du steckst fest? Claude erklärt dir jede Aufgabe Schritt für Schritt und beantwortet deine Fragen. Läuft auf claude.ai mit deinem eigenen Claude-Konto, deinen Fortschritt nimmst du per Kopieren und Einfügen mit.', jumpNew: 'Lieber mit einem KI-Tutor, der dir jede Aufgabe erklärt?', jumpGo: 'Mit KI-Tutor auf claude.ai spielen',
      jumpFail: 'Der Browser hat das Kopieren blockiert. Kopiere diesen Text selbst und füge ihn auf claude.ai ein.', pasteT: 'Spielstand einfügen', pasteP: 'Dein Fortschritt liegt schon in der Zwischenablage. Klicke ins Feld und füge ihn ein: **⌘V** (Mac), **Strg+V** (Windows) oder lange tippen (Handy).', pastePh: 'Hier einfügen', pasteOver: (x) => `**Achtung:** Hier gibt es schon einen Spielstand mit ${x} XP. Er wird dabei ersetzt.`, pasteKeep: 'Hiesigen behalten', pasteNone: 'Ohne Spielstand starten',
      copy: 'Kopieren', copied: 'In die Zwischenablage kopiert', copyManual: 'Text ist markiert – bitte manuell kopieren', exportHelp: 'Kopiere diesen Text und füge ihn auf dem anderen Gerät unter «Importieren» ein (z. B. per Notiz, Mail oder Nachricht an dich selbst).', importHelp: 'Füge den kopierten Spielstand ein oder wähle eine gespeicherte Datei.', importPh: 'Spielstand hier einfügen …', load: 'Laden', fromFile: 'Aus Datei …', resetYes: 'Ja, alles löschen', cancel: 'Abbrechen',
      exp: 'Exportieren', imp: 'Importieren', name: 'Name:', save: 'Speichern', saved: 'Gespeichert', loaded: 'Spielstand geladen', invalid: 'Datei ist kein gültiger Spielstand',
      language: 'Sprache', stats: 'Statistik', statsLine: (s) => `Richtig gelöst: **${s.ok}** · Fehlversuche: **${s.wrong}** · Hinweise: **${s.hints}** · Lösungen angezeigt: **${s.reveals}** · Übersprungen: **${s.skips || 0}**`,
      resetTitle: 'Neu anfangen', reset: 'Spielstand zurücksetzen', confirmReset: 'Wirklich alles löschen? Exportiere vorher, falls du den Stand behalten willst.',
      unknownStep: 'Unbekannter Schritt: ', widgetMissing: 'Widget fehlt: ',
      obTag: 'Haju AG · Advanced Corporate Finance',
      obStory: 'Die Haju AG aus Zürich-Oerlikon baut die besten Widgets der Schweiz. Leider hat sie auch den enthusiastischsten CEO der Schweiz: **Dieter Wachstum**. Du bist ab heute CFO. Deine Aufgabe: richtig rechnen, Dieters Ideen überleben und den Firmenwert steigern.',
      namePh: 'Dein Name (optional)', start: 'Neues Spiel starten', howTitle: 'So funktioniert es',
      howText: '• Jedes **Kapitel** dauert etwa eine Stunde und ist in Szenen von 8–15 Minuten aufgeteilt. Alle Kapitel sind frei wählbar – die Reihenfolge folgt der Vorlesung.\n• Das Spiel **speichert nach jedem Schritt**. Du kannst jederzeit aufhören und später weitermachen.\n• Rechenaufgaben: Zahl eingeben (Komma oder Punkt). Hinweise kosten ein paar XP. **Überspringen** ist gratis und zeigt die Lösung.\n• Am Kapitelende wartet ein **Boss** im Prüfungsstil. Weitere Aufgaben findest du im **Prüfungs-Simulator**.\n• In der **Kaffeepause** wiederholst du alte Konzepte (Spaced Repetition).',
      langBtn: 'EN', langTitle: 'Switch to English',
    },
    en: {
      firmValue: 'Firm value', trust: 'Board trust', value: (x) => `CHF ${x}m`,
      career: 'Career ladder', careerSub: 'From intern to chairman', careerNext: (x, r) => `${x} XP to ${r}`, careerTop: 'Highest rank reached', careerHere: 'You are here', careerDone: 'Reached', careerLocked: (x) => `${x} XP to go`, careerLevel: 'Level', careerHow: 'You earn XP for solved tasks, bosses and the coffee break. Replays count half. The story alone takes you up to Partner; for Chairman, add some side quests, exam problems or mock exams.', titleCareer: 'Open career ladder', careerClose: 'Collapse',
      titleValue: 'Firm value of Haju AG', titleTrust: 'Trust of the board of directors', titleXp: 'Experience points',
      welcome: (n, r) => `Welcome back, ${n}. Rank: ${r}.`, cont: 'Continue', chapter: 'Chapter',
      coffee: 'Coffee break', coffeeDue: (n) => `${n} card${n > 1 ? 's' : ''} due – quick review`, coffeeFree: 'Nothing due right now – free practice available',
      book: 'Formula book & glossary', bookCount: (n) => `${n} formulas unlocked · glossary`, chapters: 'Chapters', soon: 'coming soon',
      back: 'Overview', story: 'Story', side: 'Side quests', sideNote: 'Topics from the problem sets and deep dives. Optional, but exam-relevant.',
      exam: 'Exam simulator', examNote: 'Exam-style problems and worked examples, without story. Best done after the chapter.',
      chipBoss: 'Boss', chipSide: 'Side quest', chipExam: 'Exam problem', chipQuiz: 'Theory', chipSim: 'Exam simulator',
      min: (m) => ` · approx. ${m} min`, again: ' · review or practise again', resume: ' · resume',
      sceneOf: (i, n) => `Scene ${i}/${n}`, replay: 'Replay · new numbers', pause: 'Pause', reviewChip: 'Review', modeQ: 'You have already completed this scene. How do you want to play it?', modeReview: 'Review', modeReviewDesc: 'Same numbers as last time. Solutions are blurred – reveal them whenever you like and move straight on. No effect on trust, firm value or XP.', modePractice: 'Practise again', modePracticeDesc: 'New numbers, half XP. Firm value and trust stay unchanged.', modeResume: 'Continue practice', modeResumeDesc: 'Pick up where you left off in your last replay.', revealSol: 'Reveal solution', hideSol: 'Hide', revealAll: 'Reveal all', hideAll: 'Hide all', selfCheck: 'Check', selfOk: '✓ Correct.', selfNo: '✗ Not quite – solution revealed.', reviewDone: 'Reviewed', reviewEnd: 'Done reviewing ✓', pauseTitle: 'Pause – your progress is saved',
      resumed: '— picking up where you left off —', givens: 'Givens', givensTitle: 'Givens and intermediate results of this scene', givensEmpty: 'Empty for now. Givens, statements and your results collect here as they appear.', givensClose: 'Close', glossOpt: 'Words before symbols in tasks (e.g. "corporate tax rate $T_c$")', glossOnL: 'On', glossOffL: 'Off', sceneDone: 'Scene complete', chapterDone: (n) => `Chapter ${n} complete!`,
      sceneXp: (x, r) => `+${x} XP in this scene · Rank: ${r}`, nextScene: 'Next scene', nextChapter: 'Next chapter', overview: 'Chapter overview',
      concept: 'Concept', worked: 'Worked example', nextStep: 'Next step', gotIt: 'Got it', next: 'Continue',
      calc: 'Calculate', bossTask: 'Boss task', check: 'Check', hint: (n) => `Hint (${n})`, moreHint: (n) => `Another hint (${n})`, hintN: (i) => `Hint ${i} · `,
      showSol: 'Show solution', skip: 'Skip', skipTitle: 'Skip for free – the solution is shown',
      enterNum: 'Please enter a number.', pct: (a, b) => `Almost: please answer in percent (i.e. ${a} instead of ${b}).`,
      wrong1: '✗ Not yet. Check your calculation or take a hint.', wrong2: '✗ Still not right.',
      right: (a, x) => `✓ Correct: ${a}  (+${x} XP)`, sol: (a) => `Solution: ${a}`, skipped: (a) => `Skipped – solution: ${a}`,
      explain: 'Explanation', decision: 'Decision', bossDecision: 'Boss decision', skippedChoice: 'Skipped – the correct answer is marked.',
      table: 'Table', bossTable: 'Boss table', checkTable: 'Check table', tableOk: (x) => `✓ Table completely correct! (+${x} XP)`,
      tblPctHint: 'Tip: enter percentage fields as a number (12.5, not 0.125).',
      tableEmpty: (n) => `All correct so far – ${n} field${n > 1 ? 's' : ''} still empty.`, tableBad: (b, e) => `✗ ${b} field${b > 1 ? 's' : ''} marked red.` + (e ? ` ${e} still empty.` : ''),
      tableSol: 'Solution filled in (yellow = corrected).',
      reflect: 'Explain', notes: 'Your answer in keywords (not graded – but it helps you remember)', showModel: 'Show model answer', model: 'Model answer',
      howGood: 'How good was your answer?', had: 'Got it', partly: 'Partly', didnt: "Didn't know",
      answerAria: 'Answer', mockSure: 'Sure? Your points so far will be lost', weak: 'Where you left points', lad: 'Clueless? Pull out one step at a time:', ladT: (i) => ['What is this really about?', 'The idea', 'The recipe', 'Plug in the numbers'][i], ladFree: 'free', ladHalf: 'half points', ladRule: 'Of the pull-out steps the first is free; from the second on you get at most half the points.', asm: 'Assumption compass', asmTab: 'Assumptions', asmSub: (n) => `${n} assumptions and what follows from them, e.g. how risky the tax shield is`, asmIntro: 'Many exam questions hinge on half a sentence. Here you see which assumption is behind it, what follows, and what changes when it fails.', asmSwitch: 'How risky is the tax shield?', asmSwitchSub: 'Pick what the question says about the debt.', asmSearch: 'Search an assumption or signal word …', asmSo: 'What follows', asmCue: 'Signal in the text', asmNot: 'If not', tryIt: 'Try it', streak: (n) => `${n} in a row`, keyHint: (z) => `or press A–${z}`, soundOpt: 'Sounds', tower: (a, b) => (a >= b ? `The Haju tower is finished: all ${b} floors built.` : `Haju tower: ${a} of ${b} floors built. Every chapter you complete adds one. Tap a floor to open its chapter.`), promo: 'Promotion: ', newFormula: 'New in the formula book: ', newFormulas: (n) => `${n} new formulas in the formula book`, rd: 'Readings', rdSub: (seen, n, p) => (seen ? `${seen} of ${n} nuggets read` : `${n} key points from ${p} papers`), rdAll: 'All', rdSaved: 'Saved', rdGot: 'Got it', rdSave: 'Save', rdAsk: 'Ask', rdPage: (p) => `PDF p. ${p}`, rdWeek: (w) => `Week ${w}`, rdThesis: 'Key thesis', rdToCh: (n) => `Play chapter ${n}`, rdRead: (a, b) => `${a}/${b} read`, rdNoSaved: 'Nothing saved yet. Tap "Save" on a nugget and it lands here.', rdHint: 'Scroll to read. J/K or ↑↓ jump to the next nugget, ← means "got it", → "save".', rdCh: 'Readings for this chapter', rdEnd: 'End of list', rdFig: 'Key figure', rdTag: 'Key points from the readings, to read at your own pace', mock: 'Mock exam', mockSub: (g, m, d, n) => d ? `${d}/${n} parts · ${g}/${m} points` : `20 true/false + 4 question blocks · ${m} points`, mockPts: (g, m) => `${g}/${m} pts`, mockStart: 'Start mock exam', mockCont: 'Continue', mockNew: 'New mock exam (new numbers)', mockNewQ: 'Reset all parts and start over with new numbers and new true/false questions?', mockParts: 'Parts of the exam', mockTotal: 'Total score', mockScore: 'Scoring: correct at the first attempt without a hint = full points, correct after a wrong attempt or with a hint = half points, solution shown or skipped = 0. True/false questions only score at the first attempt.', mockPartDone: 'Part completed', mockAllDone: 'Mock exam completed', mockPartRes: (g, m) => `${g} of ${m} points in this part.`, mockNext: 'Next part', mockOverview: 'Back to exam overview', mockFinal: (g, m, pc) => `Total: ${g} of ${m} points (${pc}%).`, mockPart: (i, n) => `Part ${i} of ${n}`, cheat: 'Explained simply', cheatTitle: 'This question type explained simply', tfLabel: 'True or false?', tfTrue: 'True', tfFalse: 'False', askTab: 'Ask', askThis: 'Ask about this', askThisTitle: 'Have the tutor explain this task', askTutor: 'Tutor',
      askIntro: 'Ask anything about the course material – in English or German. "Ask about this" on a task sends the task along.',
      askPlaceholder: 'Your question …', askSend: 'Ask', askStop: 'Stop', askNew: 'New conversation', askKbd: '⌘/Ctrl + Enter',
      askThinking: 'Thinking …', askCtx: 'About:', askCtxRemove: 'Remove reference', askPrefill: 'I don’t understand this task. Can you explain how to solve it?',
      askStopped: 'Stopped.', askTruncated: 'The answer was cut short – ask something more specific.', askError: 'There was a connection problem. Try again.',
      askRate: 'Too many requests right now, or your usage limit is reached. Try again later.', askRefused: 'The tutor can’t answer that. Rephrase the question.',
      askSession: 'Please sign in to claude.ai again.', askTooLong: 'The conversation has become too long. Start a new conversation.',
      askDenied: 'The tutor is not allowed on this page. You can change this in the artifact’s permissions and reload the page.',
      askOffline: 'The ask tool only works in the **online version** on claude.ai (there the page asks Claude with your account). It is not available in the local file.',
      askLoading: 'Loading tutor …', askDisclaimer: 'Answers come from Claude and may contain mistakes – check the slides when in doubt. Each question counts towards your Claude usage limit.',
      glossTitle: 'Glossary', glossDesc: 'Symbols, Greek letters and abbreviations from all handouts. Always fully visible.', glossSearch: 'Search, e.g. beta, WACC, tax …', varHint: 'Hover over a symbol (or tap it) to see what it stands for.', formSearch: 'Search formulas, e.g. WACC, beta, tax shield …', formEmpty: 'No unlocked formula found.', formHits: (n, l) => `${n} match${n === 1 ? '' : 'es'}` + (l ? ` · ${l} more still locked` : ''), glossEmpty: 'Nothing found.',
      effValue: (s, x) => `${s}CHF ${x}m firm value`, effTrust: (s, x) => `${s}${x}% trust`,
      reels: 'Reel Options', reelsTag: 'Swipe, don\'t calculate', reelsSub: (seen, n) => (seen ? `${seen} of ${n} cards seen` : `${n} cards to swipe through`),
      reelsAll: 'All chapters', reelsSaved: (n) => `Saved (${n})`, reelLike: 'Got it', reelSave: 'Save', reelAsk: 'Ask', reelEx: 'Mini example', reelPrev: 'Previous card', reelNext: 'Next card',
      reelEndTitle: 'The end credits', reelEndText: (seen, liked, n) => `${seen} of ${n} cards seen, ${liked} already sit. The calculations are waiting in the chapters.`, reelAgain: 'From the start', reelNoSaved: 'Nothing saved yet. Tap "Save" on a card and it lands here.', reelsCh: 'Reels for this chapter', reelHint: 'Swipe, scroll or use the arrow keys ↑↓. ← means "got it", → means "save". A double-tap also means "got it".',
      onion: 'Model onion', onionSub: 'How the course models grow layer by layer', onionIntro: 'The simplest model sits in the middle. Each layer outward relaxes one assumption until reality is reached.', onionLayer: (i, n) => `Layer ${i} of ${n}`, onionMore: 'Next layer', onionLess: 'Back a layer', onionAll: 'All layers at a glance', onionToCh: (n) => `To chapter ${n}`, onionNew: 'New',
      coffeeTitle: 'Coffee break', coffeeNone: 'No cards unlocked yet. Play the first scene of a chapter and there will be something to review.',
      coffeeFreeDesc: 'Nothing due – free practice (still counts for review scheduling).', coffeeDesc: 'Quick review. What you know well comes up less often.',
      quit: 'Quit', cardOf: (i, n) => `Card ${i} of ${n}`, coffeeEnd: (r, n) => `${r} of ${n} right first time`, office: 'Back to the office', round: 'Another round',
      bookTitle: 'Formula book', bookDesc: 'Your growing cheat sheet. Each formula unlocks as soon as it appears in the game.', locked: ' – unlocks during play', close: 'Close',
      menuTitle: 'Settings & save game', saveDesc: 'Progress is saved automatically in this browser. For another device: copy your save game as text and paste it there.',
      jumpT: 'Play with an AI tutor', jumpS: 'Stuck? Claude explains any task step by step and answers your questions. Runs on claude.ai with your own Claude account, and you bring your progress along by copy and paste.', jumpNew: 'Want an AI tutor that explains every task?', jumpGo: 'Play with the AI tutor on claude.ai',
      jumpFail: 'The browser blocked copying. Copy this text yourself and paste it on claude.ai.', pasteT: 'Paste your save', pasteP: 'Your progress is already on the clipboard. Click into the field and paste it: **⌘V** (Mac), **Ctrl+V** (Windows) or a long press (phone).', pastePh: 'Paste here', pasteOver: (x) => `**Careful:** there is already a save here with ${x} XP. Pasting replaces it.`, pasteKeep: 'Keep the one here', pasteNone: 'Start without a save',
      copy: 'Copy', copied: 'Copied to clipboard', copyManual: 'Text is selected – please copy it manually', exportHelp: 'Copy this text and paste it under "Import" on the other device (e.g. via a note, email or a message to yourself).', importHelp: 'Paste the copied save game or choose a saved file.', importPh: 'Paste save game here …', load: 'Load', fromFile: 'From file …', resetYes: 'Yes, delete everything', cancel: 'Cancel',
      exp: 'Export', imp: 'Import', name: 'Name:', save: 'Save', saved: 'Saved', loaded: 'Save game loaded', invalid: 'This file is not a valid save game',
      language: 'Language', stats: 'Statistics', statsLine: (s) => `Solved: **${s.ok}** · Wrong attempts: **${s.wrong}** · Hints: **${s.hints}** · Solutions shown: **${s.reveals}** · Skipped: **${s.skips || 0}**`,
      resetTitle: 'Start over', reset: 'Reset save game', confirmReset: 'Really delete everything? Export first if you want to keep your progress.',
      unknownStep: 'Unknown step: ', widgetMissing: 'Missing widget: ',
      obTag: 'Haju AG · Advanced Corporate Finance',
      obStory: "Haju AG from Zurich-Oerlikon builds Switzerland's best widgets. Unfortunately it also has Switzerland's most enthusiastic CEO: **Dieter Wachstum**. As of today, you are the CFO. Your job: calculate correctly, survive Dieter's ideas and grow the firm's value.",
      namePh: 'Your name (optional)', start: 'Start new game', howTitle: 'How it works',
      howText: '• Each **chapter** takes about an hour and is split into scenes of 8–15 minutes. All chapters are open – the order follows the lecture.\n• The game **saves after every step**. Stop whenever you like and continue later.\n• Calculations: enter a number (comma or point). Hints cost a few XP. **Skip** is free and shows the solution.\n• At the end of each chapter there is an exam-style **boss**. You will find more problems in the **exam simulator**.\n• In the **coffee break** you review earlier concepts (spaced repetition).',
      langBtn: 'DE', langTitle: 'Auf Deutsch wechseln',
    },
  };
  const u = (k, ...a) => { const v = UI[LANG][k] ?? UI.de[k]; return typeof v === 'function' ? v(...a) : v; };

  const G = (window.GAME = {
    chapters: [],
    widgets: {},
    chars: {
      me: { name: { de: 'Du', en: 'You' }, role: 'CFO', icon: '🧑‍💼', color: 'var(--c-me)' },
      dieter: { name: 'Dieter Wachstum', role: 'CEO', icon: '📈', color: 'var(--c-dieter)' },
      modi: { name: { de: 'Geist von Modigliani', en: 'Ghost of Modigliani' }, role: 'Mentor', icon: '👻', ghost: true, color: 'var(--c-ghost)' },
      miller: { name: { de: 'Geist von Miller', en: 'Ghost of Miller' }, role: 'Mentor', icon: '👻', ghost: true, color: 'var(--c-ghost)' },
      kredit: { name: 'Frau Kredit', role: { de: 'Bankerin', en: 'Banker' }, icon: '🏦', color: 'var(--c-kredit)' },
      abzug: { name: 'Herr Abzug', role: { de: 'Steuerberater', en: 'Tax adviser' }, icon: '🧾', color: 'var(--c-abzug)' },
      hedgy: { name: 'Hedgy McFund', role: { de: 'Aktivist', en: 'Activist investor' }, icon: '🦈', color: 'var(--c-hedgy)' },
      vreni: { name: { de: 'Oma Vreni', en: 'Grandma Vreni' }, role: { de: 'Kleinaktionärin', en: 'Small shareholder' }, icon: '👵', color: 'var(--c-vreni)' },
      bilanz: { name: 'Dr. Bilanz', role: { de: 'VR-Präsidentin', en: 'Board chair' }, icon: '⚖️', color: 'var(--c-bilanz)' },
    },
    registerChapter(c) {
      this.chapters.push(c);
      this.chapters.sort((a, b) => a.nr - b.nr);
      if (c.chars) Object.assign(this.chars, c.chars);
    },
    registerWidget(id, fn) { this.widgets[id] = fn; },
    // Probeprüfung: ein kapitelartiges Objekt mit mock: true, das nicht in der Kapitelliste erscheint
    mocks: [],
    registerMock(m) { m.mock = true; this.mocks.push(m); if (m.chars) Object.assign(this.chars, m.chars); },
    get lang() { return LANG; },
    L: (de, en) => ({ de, en }),
    // Rechen- und Format-Helfer für Inhalte
    n: (x, d = 2) => (Math.round(x * 10 ** d) / 10 ** d).toFixed(d),
    f: (x, d = 2) => Number(x).toLocaleString(LANG === 'en' ? 'en-US' : 'de-CH', { minimumFractionDigits: d, maximumFractionDigits: d }),
    pc: (x, d = 0) => G.f(x * 100, d) + (LANG === 'en' ? '%' : ' %'),
    af: (r, n) => (1 - Math.pow(1 + r, -n)) / r,
    npv: (r, cfs) => cfs.reduce((s, c, t) => s + c / Math.pow(1 + r, t), 0),
    irr(cfs, lo = -0.9, hi = 5) {
      for (let i = 0; i < 200; i++) {
        const m = (lo + hi) / 2;
        if (G.npv(m, cfs) > 0) lo = m; else hi = m;
      }
      return (lo + hi) / 2;
    },
    boot,
  });

  let S = null; // Spielstand
  let view = () => home(); // aktuelle Ansicht (für Sprachwechsel)
  let viewCh = null; // Kapitel, in dem man gerade ist (Formelbuch öffnet dort)

  /* ---------- Speichern ---------- */
  function blank() {
    return { v: 1, player: '', kpi: { value: 500, trust: 50, xp: 0 }, prog: {}, cur: null, formulas: [], cards: {}, stats: { ok: 0, wrong: 0, hints: 0, reveals: 0, skips: 0 } };
  }
  function load() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (raw) return Object.assign(blank(), JSON.parse(raw));
    } catch (e) { /* privater Modus o. ä. */ }
    return null;
  }
  function save() {
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(S)); } catch (e) { /* ignorieren */ }
    renderKpis();
  }
  /* ---------- Wechsel zur claude.ai-Version ---------- */
  // claude.ai reicht vom Link nur einen kurzen #namen an die Seite weiter (152 Zeichen kamen nicht an), darum reist der Spielstand über die Zwischenablage.
  const CLAUDE_URL = 'https://claude.ai/artifact/6K6TijRsEqAi1x6wCUkxCc';
  async function jump() {
    if (!S) { location.href = CLAUDE_URL; return; }
    const url = CLAUDE_URL + '#import-' + LANG, txt = JSON.stringify(S);
    try { await navigator.clipboard.writeText(txt); location.href = url; } catch (e) {
      const ta = h('textarea', { readonly: true, rows: 4, 'aria-label': u('exp') }, txt);
      view = jump;
      show(h('button', { class: 'btn ghost small back', onclick: home }, u('back')), h('div', { class: 'card savebox' }, h('h2', {}, u('jumpT')), h('p', {}, u('jumpFail')), ta, h('div', { class: 'actions' }, h('a', { class: 'btn', href: url }, u('jumpGo')))));
      ta.focus(); ta.select();
    }
  }
  function arrive() {
    const lang = (/^#import-(de|en)$/.exec(location.hash) || [])[1];
    if (!lang) return;
    location.hash = 'start'; // sonst fragt jedes Neuladen wieder
    if (lang !== LANG) setLang(lang);
    const card = () => {
      view = card;
      const ta = h('textarea', { id: 'save-paste', rows: 4, placeholder: u('pastePh'), 'aria-label': u('pasteT'), oninput: () => loadText(ta.value) });
      show(h('div', { class: 'card savebox' }, h('h2', {}, u('pasteT')), rich(u('pasteP')), S ? rich(u('pasteOver', G.f(S.kpi.xp, 0))) : null, ta,
        h('div', { class: 'actions' }, h('button', { class: 'btn ghost', onclick: home }, S ? u('pasteKeep') : u('pasteNone')))));
      ta.focus();
    };
    card();
  }
  // Spielstand als Text: funktioniert auch dort, wo Downloads und Popups blockiert sind
  function loadText(txt) {
    try {
      const o = JSON.parse(txt);
      if (!o || !o.kpi || !o.prog) throw new Error('kein Spielstand');
      S = Object.assign(blank(), o);
      save();
      toast(u('loaded'));
      home();
    } catch (e) { toast(u('invalid')); }
  }
  function setLang(l) {
    LANG = l;
    try { localStorage.setItem(LANG_KEY, l); } catch (e) { /* ignorieren */ }
    document.documentElement.lang = l;
    const careerWasOpen = !!careerEl;
    closeCareer(true);
    renderTop();
    view();
    if (drawerOpen()) renderFormelbuch();
    if (careerWasOpen) openCareer();
  }

  /* ---------- Helfer ---------- */
  function h(tag, attrs, ...kids) {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v == null || v === false) continue;
      if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
      else if (k === 'html') el.innerHTML = v;
      else el.setAttribute(k, v === true ? '' : v);
    }
    for (const kid of kids.flat()) if (kid != null && kid !== false) el.append(kid.nodeType ? kid : String(kid));
    return el;
  }
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const val = (x, p) => (typeof x === 'function' ? x(p || {}, G) : x);
  const loc = (x) => (x && typeof x === 'object' && !Array.isArray(x) && ('de' in x || 'en' in x) ? x[LANG] ?? x.de : x);
  function T(x, p) {
    const s = loc(val(x, p));
    return s == null ? '' : String(s).replace(/\{name\}/g, S && S.player ? S.player : 'CFO');
  }
  // Begriffe zu Symbolen: In Aufgaben steht vor dem ersten Auftreten eines Symbols das Wort dazu,
  // damit man (wie in der Prüfung) zwischen Wort und Buchstabe übersetzen lernt. [TeX, de, en, nur in Kapiteln]
  const VW = [
    ['r_{adj}', 'steuerangepasster Diskontsatz', 'tax-adjusted discount rate'], ['r_{ts}', 'Diskontsatz des Steuerschilds', 'discount rate of the tax shield'],
    ['r_{nom}', 'nominaler Zins', 'nominal rate'], ['r_{real}', 'realer Zins', 'real rate'],
    ['r_a', 'Kapitalkosten der Aktiven', 'cost of capital of the assets'], ['r_e', 'Eigenkapitalkosten', 'cost of equity'], ['r_d', 'Fremdkapitalkosten', 'cost of debt'],
    ['r_f', 'risikoloser Zins', 'risk-free rate'], ['r_m', 'erwartete Marktrendite', 'expected market return'], ['r_p', 'Portfoliorendite', 'portfolio return'],
    ['T_{pd}', 'persönlicher Steuersatz auf Zinsen', 'personal tax rate on interest'], ['T_{pe}', 'persönlicher Steuersatz auf Aktienerträge', 'personal tax rate on equity income'],
    ['T_c', 'Firmensteuersatz', 'corporate tax rate'], ['T_d', 'Dividendensteuersatz', 'dividend tax rate'], ['T_g', 'Kapitalgewinnsteuersatz', 'capital gains tax rate'], ['T^*', 'effektiver Steuervorteil der Schulden', 'effective tax advantage of debt'],
    ['\\beta_e', 'Eigenkapital-Beta', 'equity beta'], ['\\beta_d', 'Fremdkapital-Beta', 'debt beta'], ['\\beta_a', 'Asset-Beta', 'asset beta'],
    ['\\sigma', 'Volatilität (Standardabweichung)', 'volatility (standard deviation)'], ['\\rho', 'Korrelation', 'correlation'],
    ['PV(K)', 'Barwert des Ausübungspreises', 'PV of the exercise price'], ['PV(TS)', 'Barwert des Steuerschilds', 'PV of the tax shield'], ['PV(Div)', 'Barwert der Dividenden', 'PV of the dividends'],
    ['V_U', 'Wert der unverschuldeten Firma', 'value of the unlevered firm'], ['V_L', 'Wert der verschuldeten Firma', 'value of the levered firm'],
    ['NOI', 'Betriebsgewinn', 'net operating income'], ['EPS', 'Gewinn pro Aktie', 'earnings per share'], ['WACC', 'gewichtete Kapitalkosten', 'weighted average cost of capital'],
    ['D/V', 'Verschuldungsgrad', 'debt-to-value ratio'], ['D/E', 'Schulden zu Eigenkapital', 'debt-to-equity ratio'], ['g', 'Wachstumsrate', 'growth rate'],
    ['L_{new}', 'neues Leverage-Verhältnis', 'new leverage ratio', [8]], ['L_{old}', 'altes Leverage-Verhältnis', 'old leverage ratio', [8]], ['L', 'Leverage-Verhältnis', 'leverage ratio', [8]],
    ['\\lambda', 'Verwässerung', 'dilution', [7]], ['\\gamma', 'Anteil für neue Aktionäre', 'fraction for new shareholders', [4]],
    ['q', 'Wahrscheinlichkeit einer guten Firma', 'probability of a good firm', [7]], ['q', 'risikoneutrale Wahrscheinlichkeit', 'risk-neutral probability', [6, 9, 10]],
    ['S_T', 'Aktienkurs bei Verfall', 'stock price at maturity', [9]], ['S', 'Aktienkurs', 'stock price', [9, 10]], ['K', 'Ausübungspreis', 'exercise price', [9, 10, 11]],
    ['u', 'Up-Faktor', 'up factor', [9, 10]], ['d', 'Down-Faktor', 'down factor', [9, 10]], ['R', '1 + risikoloser Zins', '1 + risk-free rate', [9]],
    ['B', 'Bondposition', 'bond position', [9]], ['\\Delta', 'Delta', 'delta', [9]], ['t', 'Laufzeit', 'time to maturity', [9, 10, 11]],
    ['\\beta_c', 'Beta des Calls', 'beta of the call', [10]], ['\\beta_s', 'Beta des Basiswerts', 'beta of the underlying', [10]], ['V', 'Bruttowert des Projekts', 'gross value of the project', [10]],
    ['\\lambda', 'Verwässerungsfaktor', 'dilution factor', [11]], ['V_T', 'Firmenwert bei Fälligkeit', 'firm value at maturity', [11]], ['V', 'Wert der Aktiven', 'value of the assets', [11]],
    ['n', 'Anzahl Aktien', 'number of shares', [11]], ['m', 'Anzahl Warrants', 'number of warrants', [11]], ['F', 'Nennwert', 'face value', [11]],
  ].map(([t, de, en, chs]) => ({ re: new RegExp('^\\s*' + t.replace(/[\\^$.*+?()[\]{}|/]/g, '\\$&') + '(?![A-Za-z0-9_{])'), de, en, chs }));
  const glossOn = () => !(S && S.noGloss);
  function gloss(s, nr, plain) {
    if (!glossOn() || typeof s !== 'string' || s.indexOf('$') < 0) return s;
    const used = new Set();
    return s.replace(/\$([^$]+)\$/g, (m, inner, off, all) => {
      if (all[off - 1] === '$' || all[off + m.length] === '$') return m; // Display-Formeln auslassen
      const hit = VW.find((v) => (!v.chs || v.chs.includes(nr)) && v.re.test(inner));
      if (!hit) return m;
      const word = LANG === 'en' ? hit.en : hit.de;
      if (used.has(word)) return m;
      used.add(word);
      const before = all.slice(Math.max(0, off - 50), off).toLowerCase();
      if (before.includes(word.toLowerCase())) return m; // Wort steht schon da
      return (plain ? word + ' ' : '\u0001' + word + '\u0002') + m;
    });
  }
  function rich(x, p, chap) {
    let raw = T(x, p);
    if (chap) raw = gloss(raw, chap.nr);
    const s = esc(raw).replace(/\u0001([^\u0002]*)\u0002/g, '<span class="vw">$1</span> ').replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
    const html = s.split(/\n\s*\n/).map((par) => '<p>' + par.replace(/\n/g, '<br>') + '</p>').join('');
    const el = h('div', { class: 'rich', html });
    typeset(el);
    return el;
  }
  // Deutsche Wörter in Formeln für die englische Version
  const TEX_EN = [
    ['ab Jahr 1, konstant, für immer', 'from year 1, constant, forever'], [' ab Jahr 1, konstant, für immer', ' from year 1, constant, forever'], [' falls ', ' if '], [' von U', ' of U'],
    ['Basis', 'basis'], ['Bruttodividende', 'Gross dividend'], ['Imputationssatz', 'imputation rate'], ['Kaufpreis', 'Purchase price'], ['Konkurs', 'bankruptcy'],
    ['Kredit ', 'loan '], ['Manager trägt ', 'Manager bears '], ['Nettodividende', 'Net dividend'], ['Netto', 'Net'], ['Restwert', 'Salvage value'],
    ['Vorher: ', 'Before: '], ['nachher: ', 'after: '], ['benötigtes Kapital', 'capital needed'], ['neues Kapital', 'new capital'], ['jährliche Betriebskosten', 'annual operating costs'],
    ['mit persönlichen Steuern', 'with personal taxes'], ['nur Firmensteuern', 'corporate taxes only'], ['ohne Steuern', 'no taxes'], ['permanente Schulden', 'permanent debt'],
    ['permanente Schulden,', 'permanent debt,'], ['und', 'and'], ['volle Ausschüttung, kein Wachstum', 'full payout, no growth'], ['vs. Rückkauf: ', 'vs. buyback: '], ['Rückkauf: ', 'Buyback: '],
    ['übrige Aktionäre tragen ', 'other shareholders bear '], ['Aktionäre ', 'shareholders '], ['fixe Schulden', 'fixed debt'], ['oder', 'or'], ['konstantes ', 'constant '],
    ['Streichung: ', 'Omission: '], ['Initiierung: ', 'Initiation: '], ['annehmen', 'accept'], ['C ab Jahr 1, konstant, für immer', 'C from year 1, constant, forever'],
  ];
  function texLang(tex) {
    if (LANG !== 'en' || typeof tex !== 'string' || !/\\text\{/.test(tex) && !/nach\\,/.test(tex)) return tex;
    let out = tex.replace(/\\text\{([^{}]*)\}/g, (m, inner) => {
      const hit = TEX_EN.find(([de]) => de === inner);
      return hit ? `\\text{${hit[1]}}` : m;
    });
    return out.replace(/nach\\,Investition/g, 'after\\,investment');
  }
  function texEl(tex, display = true) {
    tex = texLang(typeof tex === 'string' ? tex : T(tex));
    const el = h('div', { class: 'tex' });
    if (window.katex) {
      try { window.katex.render(tex, el, { displayMode: display, throwOnError: false, output: KOUT }); return el; } catch (e) { /* Fallback */ }
    }
    el.textContent = tex;
    el.dataset.pending = tex;
    return el;
  }
  function typeset(el) {
    if (window.renderMathInElement) {
      // G.pc() liefert «30 %» – in TeX wäre % ein Kommentar und würde den Rest der Formel verschlucken
      window.renderMathInElement(el, { delimiters: [{ left: '$$', right: '$$', display: true }, { left: '$', right: '$', display: false }], throwOnError: false, output: KOUT, preProcess: (m) => texLang(m.replace(/(^|[^\\])%/g, '$1\\%')) });
    }
  }
  function parseNum(s) {
    let t = String(s).replace(/[\s'’]/g, '').replace(/CHF|Mio\.?|%/gi, '');
    if (/^-?\d{1,3}(,\d{3})+(\.\d+)?$/.test(t)) t = t.replace(/,/g, ''); // 1,000.5
    t = t.replace(',', '.').replace(/^−/, '-');
    return t === '' ? NaN : Number(t);
  }
  // Toleranz: relativ 0.5 % oder absolut 1.1 Einheiten der letzten verlangten Dezimalstelle
  function close(x, a, tol, dec = 2) {
    const t = tol || {};
    const lim = Math.max(t.abs ?? 1.1 * 10 ** -dec, (t.rel ?? 0.005) * Math.abs(a));
    return Math.abs(x - a) <= lim;
  }
  function rng(seed) {
    let a = seed >>> 0;
    const r = () => {
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    return {
      rand: r,
      int: (lo, hi) => lo + Math.floor(r() * (hi - lo + 1)),
      pick: (arr) => arr[Math.floor(r() * arr.length)],
      step: (lo, hi, st) => +(lo + st * Math.floor(r() * (Math.round((hi - lo) / st) + 1))).toFixed(6),
    };
  }
  function toast(msg, cls) {
    const t = h('div', { class: 'toast' + (cls ? ' ' + cls : '') }, msg);
    document.getElementById('toasts').append(t);
    if (cls) { stage('burst', t, 60); stage('sfx', 'win'); }
    setTimeout(() => t.remove(), 3300);
  }
  function rankIdx(xp) {
    let i = 0;
    RANKS.forEach((row, j) => { if (xp >= row[0]) i = j; });
    return i;
  }
  const rankName = (i) => (LANG === 'en' ? RANKS[i][2] : RANKS[i][1]);
  const rank = (xp) => rankName(rankIdx(xp));
  const app = () => document.getElementById('app');
  function show(...nodes) {
    closeCareer(true);
    document.body.classList.remove('reel-mode');
    if (reelObserver) { reelObserver.disconnect(); reelObserver = null; }
    reelNav = null;
    reelAct = null;
    const root = app();
    root.replaceChildren(...nodes.flat().filter((n) => n != null && n !== false));
    const tp = document.getElementById('top');
    if (tp) document.documentElement.style.setProperty('--top-h', tp.offsetHeight + 'px');
    // Bildschirmwechsel: kurzer, gestaffelter Einstieg statt hartem Sprung
    root.classList.remove('enter'); void root.offsetWidth; root.classList.add('enter');
    window.scrollTo(0, 0);
  }
  const charName = (who) => {
    const ch = G.chars[who] || { name: who };
    return who === 'me' && S && S.player ? S.player : T(ch.name);
  };

  /* ---------- Guilloche: Sicherheitsdruck wie auf einem Aktienzertifikat ---------- */
  let guillocheSvg = null;
  function guilloche() {
    if (guillocheSvg) return guillocheSvg;
    const curve = (R, r, d, turns, scale) => {
      const n = turns * 60, pts = [];
      for (let i = 0; i <= n; i++) {
        const t = (i / n) * turns * 2 * Math.PI;
        const x = (R - r) * Math.cos(t) + d * Math.cos(((R - r) / r) * t);
        const y = (R - r) * Math.sin(t) - d * Math.sin(((R - r) / r) * t);
        pts.push(`${(x * scale).toFixed(1)} ${(y * scale).toFixed(1)}`);
      }
      return `<path d="M${pts.join('L')}Z"/>`;
    };
    guillocheSvg = `<svg viewBox="-210 -210 420 420" fill="none" stroke="currentColor" stroke-width=".55">${curve(120, 37, 62, 37, 1.1)}${curve(120, 43, 44, 43, 1.36)}${curve(96, 25, 20, 25, 1.88)}</svg>`;
    return guillocheSvg;
  }
  // Titel Buchstabe für Buchstabe, damit der Auftritt sie gestaffelt einblenden kann
  const heroTitle = (text) => {
    let i = 0;
    const words = text.split(' ').map((w) => h('span', { class: 'hl-word', 'aria-hidden': 'true' }, ...[...w].map((ch) => h('span', { class: 'hl-ch', style: `--i:${i++}` }, ch))));
    return h('h1', { 'aria-label': text }, ...words.flatMap((w, k) => (k ? [' ', w] : [w])));
  };
  const px = (k, ...a) => (G.pixel && G.pixel[k] ? G.pixel[k](...a) : '');
  const stage = (k, ...a) => (G.stage ? G.stage[k](...a) : null);
  const floors = () => (S ? G.chapters.filter(storyDone).length : 0); // Haju-Turm: ein Stockwerk pro Kapitel
  const cityEl = (cls, rooms) => h('div', { class: cls, 'aria-hidden': 'true' }, stage('city', floors(), G.chapters.length, rooms));
  // Stockwerke von unten nach oben: zuerst die gebauten (abgeschlossenen) Kapitel, dann die offenen
  const cityRooms = () => [...G.chapters].sort((a, b) => storyDone(b) - storyDone(a) || a.nr - b.nr).map((c) => ({ label: `${c.nr} · ${T(c.title)}`, go: () => chapterView(c.id) }));
  // Treffer und Fehler: Konfetti, Ton, Serie, und der kleine CFO reagiert
  let streak = 0;
  function react(cls) {
    const w = document.querySelector('.walker');
    if (!w) return;
    w.classList.remove('cheer', 'slip'); void w.offsetWidth; w.classList.add(cls);
    w.parentElement.querySelectorAll('.streak').forEach((x) => x.remove());
    if (streak > 1) w.parentElement.append(h('span', { class: 'streak', style: parseFloat(w.style.getPropertyValue('--p')) > 0.6 ? 'right:auto;left:0' : '' }, u('streak', streak)));
  }
  function hit(el, n, clean) {
    streak = clean ? streak + 1 : 0;
    stage('burst', el, n + Math.min(streak, 10) * 3);
    stage('sfx', 'ok', streak);
    react('cheer');
  }
  function miss() { streak = 0; stage('sfx', 'no'); react('slip'); }
  const guillocheEl = (draw) => h('div', { class: 'guilloche' + (draw ? ' draw' : ''), 'aria-hidden': 'true', html: guilloche() });
  let guillocheDrawn = false;
  const QUICK_ICONS = {
    coffee: '<svg viewBox="0 0 24 24"><path d="M5 9.5h12v5.5a5 5 0 0 1-5 5h-2a5 5 0 0 1-5-5Z"/><path d="M17 11h1.5a2.5 2.5 0 0 1 0 5H17"/><path d="M9 3.5c-.7 1 .7 2 0 3M13 3.5c-.7 1 .7 2 0 3"/></svg>',
    book: '<svg viewBox="0 0 24 24"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5Z"/><path d="M4 20.5A2.5 2.5 0 0 0 6.5 21H20"/><path d="M9 8h7M9 11.5h5"/></svg>',
    ladder: '<svg viewBox="0 0 24 24"><path d="M8 3v18M16 3v18M8 7.5h8M8 12h8M8 16.5h8"/></svg>',
    reel: '<svg viewBox="0 0 24 24"><rect x="6" y="2.5" width="12" height="19" rx="2.5"/><path d="M10.5 9.2v5.6l4.6-2.8Z"/><path d="M10 5.2h4"/></svg>',
    onion: '<svg viewBox="0 0 24 24"><path d="M12 3c-1 2.6-6.5 5.2-6.5 10.4A6.5 6.5 0 0 0 12 20a6.5 6.5 0 0 0 6.5-6.6C18.5 8.2 13 5.6 12 3Z"/><path d="M12 6c-.6 2.4-3.4 4.6-3.4 8a3.4 3.4 0 0 0 6.8 0c0-3.4-2.8-5.6-3.4-8Z"/><path d="M12 20v1.5"/></svg>',
  };
  const quickIcon = (k) => h('span', { class: 'q-icon', 'aria-hidden': 'true', html: QUICK_ICONS[k] });
  const toolIcon = (k) => h('span', { class: 'tool-px', 'aria-hidden': 'true', html: stage('icon', k) || QUICK_ICONS[k] || '' });

  /* ---------- Kopfzeile & KPIs ---------- */
  function renderTop() {
    const b = document.getElementById('nav-lang');
    if (b) { b.textContent = u('langBtn'); b.title = u('langTitle'); }
    [['home', 'Startseite', 'Home'], ['formeln', 'Formelbuch', 'Formula book'], ['menu', 'Einstellungen', 'Settings'], ['ask', 'Fragen', 'Ask']].forEach(([id, de, en]) => {
      const b = document.getElementById('nav-' + id), t = LANG === 'de' ? de : en;
      b.title = t; b.setAttribute('aria-label', t);
    });
    renderKpis();
  }
  let kpiPrev = null;
  function renderKpis() {
    const k = document.getElementById('kpis');
    if (!S) { k.replaceChildren(); kpiPrev = null; return; }
    k.replaceChildren(
      h('div', { class: 'kpi', title: u('titleValue') }, h('b', {}, u('value', G.f(S.kpi.value, 0))), h('small', {}, u('firmValue'))),
      h('div', { class: 'kpi', title: u('titleTrust') }, h('b', {}, Math.round(S.kpi.trust) + ' %'), h('small', {}, u('trust'))),
      h('button', { class: `kpi kpi-rank tier-${RANK_META[rankIdx(S.kpi.xp)].tier}` + (careerEl ? ' is-open' : ''), title: u(careerEl ? 'careerClose' : 'titleCareer'), 'aria-label': u(careerEl ? 'careerClose' : 'titleCareer'), 'aria-expanded': careerEl ? 'true' : 'false', onclick: karriere },
        h('span', { class: 'kpi-badge', 'aria-hidden': 'true', html: medal(rankIdx(S.kpi.xp)) }),
        h('span', { class: 'kpi-rank-txt' }, h('b', {}, S.kpi.xp + ' XP'), h('small', {}, rank(S.kpi.xp))))
    );
    // Buchungs-Moment: die Zahl, die sich gerade geändert hat, blitzt kurz auf
    const now = [S.kpi.value, S.kpi.trust, S.kpi.xp];
    if (kpiPrev) now.forEach((x, i) => { if (x !== kpiPrev[i]) k.children[i].classList.add(x > kpiPrev[i] ? 'tick-up' : 'tick-down'); });
    if (kpiPrev && rankIdx(S.kpi.xp) > rankIdx(kpiPrev[2])) k.querySelector('.kpi-badge').classList.add('promoted');
    kpiPrev = now;
  }
  function applyEffect(e, ctx) {
    if (!e) return [];
    const out = [];
    const before = rank(S.kpi.xp);
    for (const [k, raw] of Object.entries(e)) {
      let d = raw;
      if (ctx && ctx.replay && k !== 'xp') continue; // Wiederholungen ändern die Firma nicht
      if (ctx && ctx.replay && k === 'xp') d = Math.round(d / 2);
      if (!d) continue;
      if (ctx && ctx.coffee && k === 'trust' && d < 0) continue; // Kaffeepause: Fehler kosten kein Vertrauen
      S.kpi[k] = (S.kpi[k] || 0) + d;
      if (k === 'trust') S.kpi.trust = Math.max(0, Math.min(100, S.kpi.trust));
      const sign = d > 0 ? '+' : '−';
      const label = { value: u('effValue', sign, G.f(Math.abs(d), 0)), trust: u('effTrust', sign, Math.abs(d)), xp: `${sign}${Math.abs(d)} XP` }[k];
      out.push({ k, d, label });
    }
    const after = rank(S.kpi.xp);
    if (after !== before) toast(h('span', { class: 'promo-in tier-' + RANK_META[rankIdx(S.kpi.xp)].tier }, h('span', { 'aria-hidden': 'true', html: medal(rankIdx(S.kpi.xp)) }), u('promo') + after), 'promo');
    save();
    return out;
  }

  /* ---------- Kapitel-Zugriff ---------- */
  const chap = (id) => G.chapters.find((c) => c.id === id) || G.mocks.find((m) => m.id === id);
  const key = (c, list, s) => `${c.id}/${list}/${s.id}`;
  const prog = (c, list, s) => S.prog[key(c, list, s)] || null;
  const isDone = (c, list, s) => !!(prog(c, list, s) || {}).done;
  function storyDone(c) { return c.scenes.every((s) => isDone(c, 'scenes', s)); }
  function sceneUnlocked(c, list, i) {
    if (list !== 'scenes') return true;
    return i === 0 || isDone(c, 'scenes', c.scenes[i - 1]);
  }
  function unlockFormula(c, id) {
    if (!id) return;
    for (const fid of [].concat(id)) {
      if (S.formulas.includes(fid)) continue;
      S.formulas.push(fid);
      const f = c.formulas.find((x) => x.id === fid);
      toast(u('newFormula') + (f ? T(f.title) : fid));
    }
    save();
    if (drawerOpen()) renderFormelbuch();
  }
  // Formeln mit `after: <Szenen-ID>` werden freigeschaltet, sobald diese Szene abgeschlossen ist
  function sceneDoneById(c, sid) {
    for (const list of ['scenes', 'side', 'exam']) {
      const sc = (c[list] || []).find((x) => x.id === sid);
      if (sc) return isDone(c, list, sc);
    }
    return false;
  }
  // Nach einer Szene: deren Formeln; ist damit die ganze Story des Kapitels fertig, alle Formeln des Kapitels
  // (auch die aus Nebenquests und Prüfungs-Simulator)
  function unlockAfter(c, sid) {
    const all = storyDone(c);
    const fresh = (c.formulas || []).filter((f) => !S.formulas.includes(f.id) && (all || f.after === sid));
    if (!fresh.length) return;
    fresh.forEach((f) => S.formulas.push(f.id));
    save();
    toast(fresh.length === 1 ? u('newFormula') + T(fresh[0].title) : u('newFormulas', fresh.length));
    if (drawerOpen()) renderFormelbuch();
  }
  function syncFormulas() {
    if (!S) return;
    let changed = false;
    for (const c of G.chapters) {
      const all = storyDone(c);
      for (const f of c.formulas || []) {
        if (!S.formulas.includes(f.id) && (all || (f.after && sceneDoneById(c, f.after)))) { S.formulas.push(f.id); changed = true; }
      }
    }
    if (changed) save();
  }
  const kindChip = (kind, inScene) => ({
    boss: h('span', { class: 'chip bad' }, u('chipBoss')),
    side: h('span', { class: 'chip warn' }, u('chipSide')),
    exam: h('span', { class: 'chip accent' }, inScene ? u('chipSim') : u('chipExam')),
    quiz: h('span', { class: 'chip accent' }, u('chipQuiz')),
  }[kind] || null);

  /* ---------- Startseite ---------- */
  function home() {
    askCtx = null;
    view = home; viewCh = null;
    if (!S) return onboarding();
    const cont = S.cur && chap(S.cur.ch);
    const contScene = cont && cont[S.cur.list] && cont[S.cur.list][S.cur.idx];
    const due = dueCards().length;
    const intro = !guillocheDrawn; // Auftritt nur beim ersten Öffnen pro Sitzung
    show(
      h('div', { class: 'card hero' + (intro ? ' intro' : '') },
        guillocheEl(!guillocheDrawn && (guillocheDrawn = true)),
        cityEl('hero-city', cityRooms()),
        heroTitle('Haju AG'),
        h('p', { class: 'tag' }, u('welcome', S.player || 'CFO', rank(S.kpi.xp))),
        contScene ? h('div', { class: 'row' },
          h('button', { class: 'btn', onclick: () => playScene(cont.id, S.cur.list, S.cur.idx) }, u('cont')),
          h('span', { class: 'muted' }, `${u('chapter')} ${cont.nr}: ${T(contScene.title)}`)) : null
      ),
      window.claude ? null : h('button', { class: 'tile onion-tile', onclick: jump },
        h('span', { class: 'tool-px', 'aria-hidden': 'true', html: (G.portraits || {}).modi || '' }),
        h('span', { class: 'onion-tile-txt' }, h('span', { class: 't' }, u('jumpT')), h('span', { class: 's' }, u('jumpS'))),
        h('span', { class: 'onion-tile-arrow', 'aria-hidden': 'true' })),
      h('div', { class: 'grid2 quick' },
        h('button', { class: 'tile', onclick: kaffee }, toolIcon('coffee'), h('span', { class: 't' }, u('coffee')), h('span', { class: 's' }, due ? u('coffeeDue', due) : u('coffeeFree'))),
        h('button', { class: 'tile', onclick: () => reels() }, toolIcon('reel'), h('span', { class: 't' }, u('reels')), h('span', { class: 's' }, u('reelsSub', Object.keys((S.reels || {}).seen || {}).length, (G.reels || []).length))),
        h('button', { class: 'tile', onclick: formelbuch }, toolIcon('book'), h('span', { class: 't' }, u('book')), h('span', { class: 's' }, u('bookCount', S.formulas.length))),
        (() => {
          const i = rankIdx(S.kpi.xp), nx = RANKS[i + 1];
          return h('button', { class: 'tile rank-tile tier-' + RANK_META[i].tier, onclick: karriere },
            h('span', { class: 'tool-px', 'aria-hidden': 'true', html: medal(i) }),
            h('span', { class: 't' }, u('career')),
            h('span', { class: 's' }, nx ? `${rankName(i)} · ${u('careerNext', nx[0] - S.kpi.xp, rankName(i + 1))}` : `${rankName(i)} · ${u('careerTop')}`));
        })()
      ),
      G.onion && G.onion.length ? h('button', { class: 'tile onion-tile', onclick: () => zwiebel() },
        toolIcon('onion'),
        h('span', { class: 'onion-tile-txt' }, h('span', { class: 't' }, u('onion')), h('span', { class: 's' }, u('onionSub'))),
        h('span', { class: 'onion-tile-arrow', 'aria-hidden': 'true' })) : null,
      (G.readings || []).length ? (() => {
        const all = G.readings.flatMap((r) => r.nuggets), seen = all.filter((n) => ((S.read || {}).seen || {})[n.id]).length;
        return h('button', { class: 'tile onion-tile rd-tile', onclick: () => lesen() },
          toolIcon('paper'),
          h('span', { class: 'onion-tile-txt' }, h('span', { class: 't' }, u('rd')), h('span', { class: 's' }, u('rdSub', seen, all.length, G.readings.length))),
          h('span', { class: 'onion-tile-arrow', 'aria-hidden': 'true' }));
      })() : null,
      ...G.mocks.map((m) => {
        const t = mockTotals(m);
        return h('button', { class: 'tile onion-tile mock-tile', onclick: () => mockView(m) },
          h('span', { class: 'tool-px', 'aria-hidden': 'true', html: px('trophy') }),
          h('span', { class: 'onion-tile-txt' }, h('span', { class: 't' }, T(m.title)), h('span', { class: 's' }, (m.sub && !t.done ? T(m.sub) : u('mockSub', t.got, t.max, t.done, t.n)))),
          h('span', { class: 'onion-tile-arrow', 'aria-hidden': 'true' }));
      }),
      G.assumptions ? h('button', { class: 'tile onion-tile', onclick: annahmen },
        toolIcon('sign'),
        h('span', { class: 'onion-tile-txt' }, h('span', { class: 't' }, u('asm')), h('span', { class: 's' }, u('asmSub', G.assumptions.reduce((x, g) => x + g.rows.length, 0)))),
        h('span', { class: 'onion-tile-arrow', 'aria-hidden': 'true' })) : null,
      h('div', { class: 'section-title' }, u('chapters')),
      h('p', { class: 'muted tower-note' }, u('tower', floors(), G.chapters.length)),
      h('div', { class: 'ch-grid' }, ...G.chapters.map((c) => {
        const done = c.scenes.filter((s) => isDone(c, 'scenes', s)).length;
        return h('button', { class: 'tile chapter-tile' + (storyDone(c) ? ' is-done' : '') + (cont && cont.id === c.id ? ' is-now' : ''), onclick: () => chapterView(c.id) },
          h('span', { class: 'ch-pic', 'aria-hidden': 'true' }, stage('scene', c.nr, true)),
          h('span', { class: 'ch-num' }, h('span', { class: 'sr' }, `${u('chapter')} `), String(c.nr).padStart(2, '0')),
          h('span', { class: 'ch-body' },
            h('span', { class: 't' }, T(c.title)),
            h('span', { class: 's' }, `${T(c.subtitle)} · ${T(c.handout)}`),
            h('span', { class: 'ticks', 'aria-hidden': 'true' }, ...c.scenes.map((s) => h('i', { class: isDone(c, 'scenes', s) ? 'on' : '' })))),
          h('span', { class: 'count' }, `${done}/${c.scenes.length}`));
      }))
    );
  }

  /* ---------- Karriereleiter ---------- */
  // Klappt unter der Kopfzeile auf und lässt #app unberührt: Aufgabe, Eingaben und Scrollposition bleiben erhalten.
  let careerEl = null;
  function karriere() {
    if (!S) return;
    if (careerEl) closeCareer();
    else openCareer();
  }
  function placeCareer() {
    if (!careerEl) return;
    const top = document.getElementById('top').getBoundingClientRect().bottom;
    careerEl.panel.style.setProperty('--career-top', Math.round(top) + 'px');
  }
  function openCareer() {
    const opener = document.activeElement;
    const close = h('button', { class: 'btn ghost small career-close', onclick: () => closeCareer() }, u('careerClose'));
    const panel = h('div', { class: 'career-panel', id: 'career-panel', role: 'region', 'aria-label': u('career') },
      h('div', { class: 'career-inner' }, h('div', { class: 'career-bar-top' }, close), ...careerBody()));
    const bg = h('div', { class: 'career-bg', onclick: () => closeCareer() });
    careerEl = { panel, bg, opener };
    placeCareer();
    window.addEventListener('resize', placeCareer);
    document.body.append(bg, panel);
    renderKpis();
    close.focus({ preventScroll: true });
  }
  function closeCareer(instant) {
    if (!careerEl) return;
    const { panel, bg, opener } = careerEl;
    careerEl = null;
    window.removeEventListener('resize', placeCareer);
    renderKpis();
    if (instant) { panel.remove(); bg.remove(); return; }
    panel.classList.add('closing');
    bg.classList.add('closing');
    setTimeout(() => { panel.remove(); bg.remove(); }, 170);
    const back = opener && opener.isConnected && opener !== document.body ? opener : document.querySelector('.kpi-rank');
    if (back) back.focus({ preventScroll: true });
  }
  function careerBody() {
    const xp = S.kpi.xp, cur = rankIdx(xp), nx = RANKS[cur + 1];
    const pct = nx ? Math.max(0, Math.min(1, (xp - RANKS[cur][0]) / (nx[0] - RANKS[cur][0]))) : 1;
    const num = (x) => G.f(x, 0);
    const badge = (i) => h('div', { class: 'rank-badge', 'aria-hidden': 'true', html: medal(i) });
    const row = (r, i) => {
      const m = RANK_META[i], ch = G.chars[m.who] || {};
      const state = i < cur ? 'is-past' : i === cur ? 'is-current' : 'is-locked';
      return h('li', { class: `rank tier-${m.tier} ${state}`, 'aria-current': i === cur ? 'step' : null },
        badge(i),
        h('div', { class: 'rank-body' },
          h('span', { class: 'rank-lvl' }, `${u('careerLevel')} ${i + 1}`),
          h('h3', { class: 'rank-name' }, rankName(i)),
          h('p', { class: 'rank-quote' }, `«${T(m.q)}» `, h('span', { class: 'rank-who' }, (G.portraits || {})[m.who] ? h('span', { class: 'mini-portrait', 'aria-hidden': 'true', html: G.portraits[m.who] }) : null, T(ch.name || m.who)))),
        h('div', { class: 'rank-side' },
          h('b', { class: 'rank-xp' }, `${num(r[0])} XP`),
          h('span', { class: 'rank-status' }, i === cur ? u('careerHere') : i < cur ? '✓ ' + u('careerDone') : u('careerLocked', num(r[0] - xp)))));
    };
    return [
      h('div', { class: 'card hero career-head tier-' + RANK_META[cur].tier },
        guillocheEl(false),
        h('p', { class: 'tag' }, u('career')),
        h('div', { class: 'career-now' }, badge(cur), h('div', {}, h('h1', {}, rankName(cur)), h('p', { class: 'career-xp' }, `${num(xp)} XP`))),
        h('div', { class: 'career-track' + (nx ? ' tier-' + RANK_META[cur + 1].tier : '') },
          h('div', { class: 'career-bar' }, h('i', { style: `width:${(pct * 100).toFixed(1)}%` })),
          nx ? badge(cur + 1) : null),
        h('p', { class: 'muted' }, nx ? u('careerNext', num(nx[0] - xp), rankName(cur + 1)) : u('careerTop'))),
      h('div', { class: 'section-title' }, u('careerSub')),
      h('ol', { class: 'ladder' }, ...RANKS.map(row).reverse()),
      h('p', { class: 'muted career-how' }, u('careerHow'))
    ];
  }

  function onboarding() {
    view = onboarding;
    const name = h('input', { type: 'text', placeholder: u('namePh'), maxlength: 24, style: 'padding:9px 11px;border:1px solid var(--border);border-radius:8px;background:var(--bg);width:220px' });
    const start = () => {
      S = blank();
      S.player = name.value.trim();
      save();
      playScene(G.chapters[0].id, 'scenes', 0);
    };
    name.addEventListener('keydown', (e) => e.key === 'Enter' && start());
    show(
      h('div', { class: 'card hero intro' },
        guillocheEl(true),
        cityEl('hero-city'),
        heroTitle('CFO Simulator'),
        h('p', { class: 'tag' }, u('obTag')),
        rich(u('obStory')),
        h('div', { class: 'row', style: 'margin-top:14px' }, name, h('button', { class: 'btn', onclick: start }, u('start'))),
        window.claude ? null : h('p', { class: 'tag jump-new' }, u('jumpNew') + ' ', h('button', { class: 'linkish', onclick: jump }, u('jumpGo')))
      ),
      h('div', { class: 'card' }, h('h3', {}, u('howTitle')), rich(u('howText')))
    );
  }

  /* ---------- Kapitelübersicht ---------- */
  function chapterView(cid) {
    if (chap(cid).mock) return mockView(chap(cid));
    view = () => chapterView(cid);
    viewCh = cid;
    const c = chap(cid);
    const list = (name, title, note) => {
      const items = c[name] || [];
      if (!items.length) return [];
      return [
        h('div', { class: 'section-title' }, title),
        note ? h('p', { class: 'muted', style: 'font-size:14px' }, note) : null,
        ...items.map((s, i) => {
          const open = sceneUnlocked(c, name, i);
          const done = isDone(c, name, s);
          const pr = prog(c, name, s);
          const started = pr && !pr.done && pr.step > 0;
          return h('button', { class: 'tile scene-tile', disabled: !open, onclick: () => playScene(c.id, name, i) },
            h('div', { class: 'scene-item' },
              h('span', { class: 'st', 'data-state': done ? 'done' : !open ? 'locked' : started ? 'started' : 'open' }, done ? '✓' : String(i + 1).padStart(2, '0')),
              h('div', { class: 'body' },
                h('span', { class: 't' }, T(s.title), ' ', kindChip(s.kind)),
                h('span', { class: 's' }, T(s.blurb) + (s.minutes ? u('min', s.minutes) : '') + (done ? u('again') : started ? u('resume') : '')))));
        }),
      ];
    };
    const pic = stage('scene', c.nr);
    show(
      pic ? h('div', { class: 'stage-wide', 'aria-hidden': 'true' }, pic) : null,
      h('button', { class: 'btn ghost small back', onclick: home }, u('back')),
      h('div', { class: 'chapter-head', 'data-nr': String(c.nr).padStart(2, '0') },
        h('p', { class: 'chapter-meta' }, `${u('chapter')} ${c.nr} · ${T(c.handout)}`),
        h('h1', {}, T(c.title)),
        rich(c.intro),
        (G.reels || []).some((r) => r.ch === c.nr) || (G.readings || []).some((r) => r.ch === c.nr) ? h('div', { class: 'row chapter-extras' },
          (G.reels || []).some((r) => r.ch === c.nr) ? h('button', { class: 'btn ghost small', onclick: () => reels(c.nr) }, quickIcon('reel'), u('reelsCh')) : null,
          (G.readings || []).some((r) => r.ch === c.nr) ? h('button', { class: 'btn ghost small', onclick: () => lesen('ch:' + c.nr) }, quickIcon('book'), u('rdCh')) : null) : null),
      ...list('scenes', u('story')),
      ...list('side', u('side'), u('sideNote')),
      ...list('exam', u('exam'), u('examNote'))
    );
  }

  /* ---------- Probeprüfung ---------- */
  let curScene = null; // laufende Szene (für «Einfach erklärt»)
  function mockScore(m, sc) {
    const max = sc.steps.reduce((a, st) => a + (st.pts || 0), 0);
    const pr = S && S.prog[key(m, 'scenes', sc)];
    const got = pr && pr.pts ? Object.values(pr.pts).reduce((a, b) => a + b, 0) : 0;
    return { got: Math.round(got * 2) / 2, max };
  }
  function mockTotals(m) {
    let got = 0, max = 0, done = 0;
    for (const sc of m.scenes) { const r = mockScore(m, sc); got += r.got; max += r.max; if (isDone(m, 'scenes', sc)) done++; }
    return { got: Math.round(got * 2) / 2, max, done, n: m.scenes.length };
  }
  function mockReset(m) {
    for (const sc of m.scenes) delete S.prog[key(m, 'scenes', sc)];
    save();
  }
  function mockView(m) {
    view = () => mockView(m); viewCh = null; askCtx = null;
    const t = mockTotals(m);
    const firstOpen = m.scenes.findIndex((sc) => !isDone(m, 'scenes', sc));
    const startIdx = firstOpen < 0 ? 0 : firstOpen;
    const anyStarted = m.scenes.some((sc) => { const pr = prog(m, 'scenes', sc); return pr && (pr.done || pr.step > 0); });
    const pct = t.max ? Math.round((100 * t.got) / t.max) : 0;
    show(
      h('button', { class: 'btn ghost small back', onclick: home }, u('back')),
      h('div', { class: 'chapter-head mock-head', 'data-nr': 'PP' },
        h('p', { class: 'chapter-meta' }, T(m.handout)),
        h('h1', {}, T(m.title)),
        rich(m.intro),
        h('div', { class: 'mock-score' },
          h('div', { class: 'mock-score-fig' }, h('span', { class: 'big-figure' }, `${t.got}`), h('span', { class: 'muted' }, ` / ${t.max}`)),
          h('div', { class: 'mock-score-txt' }, h('b', {}, u('mockTotal')), h('div', { class: 'career-bar' }, h('i', { style: `width:${pct}%` })), h('span', { class: 'muted' }, u('mockSub', t.got, t.max, t.done, t.n)))),
        h('div', { class: 'row chapter-extras' },
          firstOpen >= 0 ? h('button', { class: 'btn', onclick: () => playScene(m.id, 'scenes', startIdx) }, anyStarted ? u('mockCont') : u('mockStart')) : null,
          anyStarted ? h('button', { class: 'btn ghost small', onclick: (ev) => { const b = ev.currentTarget; if (b.dataset.sure) { mockReset(m); playScene(m.id, 'scenes', 0); } else { b.dataset.sure = 1; b.textContent = u('mockSure'); } } }, u('mockNew')) : null)),
      h('div', { class: 'section-title' }, u('mockParts')),
      ...m.scenes.map((sc, i) => {
        const done = isDone(m, 'scenes', sc);
        const pr = prog(m, 'scenes', sc);
        const started = pr && !pr.done && pr.step > 0;
        const r = mockScore(m, sc);
        return h('div', { class: 'mock-part' },
          h('button', { class: 'tile scene-tile', onclick: () => playScene(m.id, 'scenes', i) },
            h('div', { class: 'scene-item' },
              h('span', { class: 'st', 'data-state': done ? 'done' : started ? 'started' : 'open' }, done ? '✓' : String(i + 1).padStart(2, '0')),
              h('div', { class: 'body' },
                h('span', { class: 't' }, T(sc.title), ' ', h('span', { class: 'chip accent' }, done || started ? u('mockPts', r.got, r.max) : u('mockPts', '–', r.max))),
                h('span', { class: 's' }, T(sc.blurb) + (sc.minutes ? u('min', sc.minutes) : '') + (started ? u('resume') : ''))))),
          sc.cheat ? h('button', { class: 'btn ghost small cheat-btn', onclick: () => openCheat(sc) }, u('cheat')) : null);
      }),
      ...mockWeak(m),
      h('p', { class: 'muted mock-note' }, u('mockScore') + (m.ladder ? ' ' + u('ladRule') : '')),
      m.outro ? h('div', { class: 'muted mock-note' }, rich(m.outro)) : null
    );
  }
  // «Hier blieben Punkte liegen»: jede Aufgabe ohne volle Punktzahl, mit Lösung zum Aufklappen
  function mockWeak(m) {
    const items = m.scenes.flatMap((sc, n) => {
      const pr = prog(m, 'scenes', sc);
      return Object.entries((pr && pr.pts) || {}).filter(([i, got]) => sc.steps[i] && got < sc.steps[i].pts).map(([i, got]) => {
        const st = sc.steps[i];
        const d = h('details', { class: 'weak' }, h('summary', {}, h('span', { class: 'chip bad' }, `${n + 1} · ${u('mockPts', got, st.pts)}`), rich(st.q, pr.params)));
        d.addEventListener('toggle', () => {
          const el = renderStep(st, { p: pr.params, c: m, sc, static: true });
          el.querySelector(':scope > .rich').remove();
          el.querySelectorAll('details').forEach((x) => { x.open = true; });
          d.append(el);
        }, { once: true });
        return d;
      });
    });
    return items.length ? [h('div', { class: 'section-title' }, u('weak')), ...items] : [];
  }
  function finishMock(c, idx, nextIdx, reviewed, xpStart, log) {
    save();
    const sc = c.scenes[idx], r = mockScore(c, sc), t = mockTotals(c);
    const all = t.done === t.n;
    const gained = S.kpi.xp - xpStart;
    const box = h('div', { class: 'card finish' },
      h('div', { class: 'px-reward', 'aria-hidden': 'true', html: px(all ? 'trophy' : 'star') }),
      h('div', { class: 'big-figure' }, reviewed ? '✓' : u('mockPts', r.got, r.max)),
      h('h2', {}, all ? u('mockAllDone') : u('mockPartDone')),
      h('p', { class: 'muted' }, reviewed ? u('reviewDone') : u('mockPartRes', r.got, r.max) + (gained > 0 ? ` · +${gained} XP` : '')),
      all ? h('p', {}, h('b', {}, u('mockFinal', t.got, t.max, t.max ? Math.round((100 * t.got) / t.max) : 0))) : null,
      h('div', { class: 'row', style: 'justify-content:center;margin-top:12px' },
        nextIdx != null ? h('button', { class: 'btn', onclick: () => playScene(c.id, 'scenes', nextIdx) }, u('mockNext')) : null,
        h('button', { class: nextIdx != null ? 'btn ghost' : 'btn', onclick: () => mockView(c) }, u('mockOverview'))));
    log.append(box);
    box.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    const b = box.querySelector('.btn');
    if (b) b.focus({ preventScroll: true });
  }
  // «Einfach erklärt»: Seitenpanel mit der Kurzerklärung des Aufgabentyps (nutzt das Formelbuch-Panel)
  function openCheat(sc, anchor) {
    if (careerEl) closeCareer(true);
    removeDrawer();
    const parts = val(sc.cheat) || [];
    const secs = parts.map((x) => h('section', { class: 'cheat-sec' + (anchor && x.id === anchor ? ' is-target' : ''), 'data-id': x.id || '' },
      x.title ? h('h3', {}, T(x.title)) : null, rich(x.body), x.tex ? texEl(x.tex) : null));
    const drawer = h('aside', { id: 'drawer', class: 'drawer cheat-drawer', role: 'dialog', 'aria-label': u('cheatTitle') },
      h('div', { class: 'drawer-head' },
        h('h2', {}, u('cheat'), h('span', { class: 'muted cheat-of' }, ' · ' + T(sc.title))),
        h('button', { class: 'drawer-close', onclick: closeFormelbuch, title: u('close'), 'aria-label': u('close') }, '✕')),
      ...secs);
    const bg = h('div', { id: 'drawer-bg', class: 'drawer-bg', onclick: closeFormelbuch });
    document.body.append(bg, drawer);
    fitMath(drawer);
    const target = drawer.querySelector('.cheat-sec.is-target');
    if (target) { const bar = drawer.querySelector('.drawer-head'); drawer.scrollTop += target.getBoundingClientRect().top - drawer.getBoundingClientRect().top - (bar ? bar.offsetHeight : 0) - 8; }
  }

  /* ---------- Szene spielen ---------- */
  let chooserPassed = null; // Szene, bei der «Übung fortsetzen» gewählt wurde
  function playScene(cid, list, idx) {
    view = () => playScene(cid, list, idx);
    viewCh = cid;
    const c = chap(cid);
    const sc = c[list][idx];
    const isMock = !!c.mock;
    let ptsChip = null;
    curScene = sc;
    askCtx = { nr: isMock ? null : c.nr, chapter: T(c.title), scene: T(sc.title) };
    const k = key(c, list, sc);
    let pr = S.prog[k];
    if (!pr) pr = S.prog[k] = { step: 0, done: false, runs: 0 };
    // Abgeschlossene Szene: Durchblättern (verdeckte Lösungen, ohne Folgen) oder nochmals üben.
    // Auch bei einer angefangenen Wiederholung fragen (ältere Spielstände stecken sonst darin fest).
    const passed = chooserPassed === k;
    chooserPassed = null;
    const midPractice = pr.replaying && pr.step > 0 && pr.step < sc.steps.length;
    if (pr.done && !pr.reviewing && (pr.step >= sc.steps.length || pr.replaying) && !passed) {
      const choose = (mode) => {
        chooserPassed = k;
        if (mode === 'resume') return playScene(cid, list, idx);
        pr.step = 0;
        pr.reviewing = mode === 'review';
        pr.replaying = mode === 'practice';
        if (mode === 'practice' || !pr.params) pr.params = null;
        if (mode === 'practice') pr.pts = {};
        save();
        playScene(cid, list, idx);
      };
      const opt = (mode, title, desc) => h('button', { class: 'tile mode-tile', onclick: () => choose(mode) }, h('span', { class: 't' }, title), h('span', { class: 's' }, desc));
      return show(
        h('button', { class: 'btn ghost small back', onclick: () => chapterView(cid) }, u('overview')),
        h('div', { class: 'card' },
          h('div', { class: 'row' }, h('span', { class: 'chip accent' }, isMock ? u('mock') : `${u('chapter')} ${c.nr}`), kindChip(sc.kind, true)),
          h('h2', { style: 'margin-top:8px' }, T(sc.title)),
          h('p', { class: 'muted' }, u('modeQ'))),
        h('div', { class: 'grid2' }, opt('review', u('modeReview'), u('modeReviewDesc')), opt('practice', u('modePractice'), u('modePracticeDesc')),
          midPractice ? opt('resume', u('modeResume'), u('modeResumeDesc')) : null));
    }
    view = () => { chooserPassed = k; playScene(cid, list, idx); }; // Sprachwechsel: nicht erneut fragen
    const replay = !!pr.replaying;
    const review = !!pr.reviewing;
    if (!pr.params) pr.params = sc.params ? sc.params(rng((Date.now() ^ (Math.random() * 1e9)) >>> 0), G) : {};
    if (!isMock) S.cur = { ch: cid, list, idx }; // «Weiterspielen» bleibt bei der Story
    save();
    const p = pr.params;
    const xpStart = S.kpi.xp;

    const bar = h('i', { style: `width:${(100 * pr.step) / sc.steps.length}%` });
    const walker = h('span', { class: 'walker', 'aria-hidden': 'true', style: `--p:${pr.step / sc.steps.length}`, html: px('walker') });
    const setWalk = () => { const was = parseFloat(walker.style.getPropertyValue('--p')) || 0, now = pr.step / sc.steps.length; walker.style.setProperty('--p', now); if (now > was) { walker.classList.remove('walking'); void walker.offsetWidth; walker.classList.add('walking'); } };
    const log = h('div', { class: 'log' + (review ? ' review-log' : '') });
    // Mitlaufende Leiste: Fortschritt + «Angaben» (alles Gegebene und alle Zwischenresultate dieser Szene)
    const notes = [];
    const notesCount = h('span', { class: 'notes-count' }, '0');
    const notesPanel = h('div', { class: 'notes-panel', role: 'region', 'aria-label': u('givensTitle') });
    let notesOpen = false;
    const outside = (e) => { if (!sticky.contains(e.target)) setNotes(false); };
    const escKey = (e) => { if (e.key === 'Escape') setNotes(false); };
    const renderNotes = () => {
      notesPanel.replaceChildren(
        h('div', { class: 'notes-head' }, h('b', {}, u('givensTitle')), h('button', { class: 'btn ghost small', onclick: () => setNotes(false) }, u('givensClose'))),
        notes.length ? h('div', { class: 'notes-list' }, ...notes.map((n) => n.cloneNode(true))) : h('p', { class: 'muted' }, u('givensEmpty')));
      notesPanel.scrollTop = notesPanel.scrollHeight;
    };
    const setNotes = (on) => {
      notesOpen = on;
      sticky.classList.toggle('open', on);
      notesBtn.setAttribute('aria-expanded', on ? 'true' : 'false');
      if (on) { renderNotes(); document.addEventListener('pointerdown', outside); document.addEventListener('keydown', escKey); }
      else { document.removeEventListener('pointerdown', outside); document.removeEventListener('keydown', escKey); }
    };
    const notesBtn = h('button', { class: 'btn ghost small notes-btn', 'aria-expanded': 'false', onclick: () => setNotes(!notesOpen) }, u('givens'), notesCount);
    const cheatBtn = sc.cheat ? h('button', { class: 'btn ghost small cheat-btn', onclick: () => openCheat(sc) }, u('cheat')) : null;
    const sticky = h('div', { class: 'scene-sticky' + (review ? ' is-review' : '') },
      h('div', { class: 'scene-sticky-row' }, h('div', { class: 'progress-wrap' }, h('div', { class: 'progressbar' }, bar), walker), cheatBtn, review ? null : notesBtn),
      notesPanel);
    const addNote = (st, el) => {
      if (!el || review) return;
      let item = null;
      const q = () => { const r = el.querySelector('.rich'); return r ? r.cloneNode(true) : null; };
      if (st.t === 'narr' || st.t === 'say') item = el.cloneNode(true);
      else if (st.t === 'num') { const a = val(st.a, p); item = h('div', {}, q(), h('div', { class: 'note-ans' }, '= ' + G.f(a, st.dec ?? 2) + (st.unit ? ' ' + T(st.unit) : ''))); }
      else if (st.t === 'choice') { const ok = (val(st.options, p) || []).find((o) => o.ok); item = h('div', {}, q(), ok ? h('div', { class: 'note-ans' }, '→ ', rich(ok.text, p)) : null); }
      else if (st.t === 'table') {
        const tb = el.querySelector('table');
        if (tb) { const cl = tb.cloneNode(true); const src = [...tb.querySelectorAll('input')]; [...cl.querySelectorAll('input')].forEach((d, i) => d.replaceWith(h('b', { class: 'note-ans' }, src[i] ? src[i].value : ''))); item = h('div', {}, q(), cl); }
      }
      if (!item) return;
      item.classList.add('note-item');
      item.classList.remove('done');
      notes.push(item);
      notesCount.textContent = String(notes.length);
      notesCount.classList.remove('bump'); void notesCount.offsetWidth; notesCount.classList.add('bump');
      if (notesOpen) renderNotes();
    };
    const revealAllBtn = h('button', { class: 'btn ghost small', onclick: () => {
      const on = log.classList.toggle('reveal-all');
      revealAllBtn.textContent = on ? u('hideAll') : u('revealAll');
    } }, u('revealAll'));
    const where = isMock ? u('mockPart', idx + 1, c.scenes.length) : list === 'scenes' ? u('sceneOf', idx + 1, c.scenes.length) : sc.kind === 'exam' ? u('chipExam') : sc.kind === 'quiz' ? u('chipSim') : u('chipSide');
    const pic = review || isMock ? null : stage('scene', c.nr);
    show(
      pic ? h('div', { class: 'stage-box', 'aria-hidden': 'true' }, pic, h('span', { class: 'ch-px', html: px('chapter', c.nr) })) : null,
      h('div', { class: 'scene-head' },
        h('div', { class: 'grow' },
          h('div', { class: 'row' }, h('span', { class: 'muted', style: 'font-size:13px' }, isMock ? `${T(c.title)} · ${where}` : `${u('chapter')} ${c.nr} · ${where}`), isMock ? (sc.points ? (ptsChip = h('span', { class: 'chip accent' }, u('mockPts', mockScore(c, sc).got, mockScore(c, sc).max))) : null) : kindChip(sc.kind, true), replay ? h('span', { class: 'chip' }, u('replay')) : null, review ? h('span', { class: 'chip accent' }, u('reviewChip')) : null),
          h('h2', {}, T(sc.title))),
        h('div', { class: 'scene-actions' },
          h('button', { class: 'btn ghost small', onclick: () => chapterView(cid), title: u('pauseTitle') }, u('pause')),
          review ? revealAllBtn : null),
        null),
      sticky,
      log
    );

    if (review) {
      // Durchblättern: ganze Szene auf einmal aufgeklappt, Lösungen verdeckt, ein Abschlussknopf am Ende
      sc.steps.forEach((st) => {
        const ctxR = REVIEWABLE.has(st.t) ? { p, c, review: true, noContinue: true, done: () => {} } : st.t === 'widget' ? { p, c, review: true, done: () => {} } : { p, c, static: true };
        const el = renderStep(st, ctxR);
        if (!el) return;
        if (st.t === 'widget') el.querySelectorAll('.btn-continue').forEach((b) => b.remove());
        log.append(el);
      });
      const endBtn = h('button', { class: 'btn', onclick: () => { endBtn.remove(); pr.step = sc.steps.length; save(); finish(); } }, u('reviewEnd'));
      log.append(h('div', { class: 'actions', style: 'margin:14px 0' }, endBtn));
    }
    for (let i = 0; !review && i < pr.step; i++) {
      const el = renderStep(sc.steps[i], { p, c, static: true });
      if (el) { log.append(el); addNote(sc.steps[i], el); }
    }
    if (!review && pr.step > 0) log.append(h('div', { class: 'narr', style: 'text-align:center' }, u('resumed')));

    const next = () => {
      if (!log.isConnected) return; // Ansicht wurde verlassen
      bar.style.width = `${(100 * pr.step) / sc.steps.length}%`;
      setWalk();
      if (pr.step >= sc.steps.length) return finish();
      const st = sc.steps[pr.step];
      let fired = false;
      const el = renderStep(st, {
        p, c, replay, review,
        done: (r) => {
          if (fired || !log.isConnected) return;
          fired = true;
          if (el) el.classList.add('done');
          if (isMock && st.pts && !review) {
            // Prüfungspunkte: sauber = voll, richtig mit Umweg = halb (ausser bei Wahr/Falsch), sonst 0
            const got = r && r.clean ? st.pts : r && r.ok && st.partial !== false ? st.pts / 2 : 0;
            (pr.pts = pr.pts || {})[pr.step] = r && r.paid ? Math.min(got, st.pts / 2) : got;
            if (ptsChip) { const r = mockScore(c, sc); ptsChip.textContent = u('mockPts', r.got, r.max); }
          }
          addNote(st, el);
          pr.step++;
          save();
          const auto = st.t === 'say' || st.t === 'narr';
          setTimeout(next, auto ? 320 : 0);
        },
      });
      if (el) {
        log.append(el);
        el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    };

    const finish = () => {
      const first = !pr.done;
      pr.done = true;
      pr.replaying = false;
      const reviewed = pr.reviewing;
      pr.reviewing = false;
      if (!reviewed) pr.runs = (pr.runs || 0) + 1;
      if (first && sc.reward) applyEffect(sc.reward, {});
      unlockAfter(c, sc.id);
      const nextIdx = list === 'scenes' && idx + 1 < c.scenes.length ? idx + 1 : null;
      if (isMock) return finishMock(c, idx, nextIdx, reviewed, xpStart, log);
      const nc = G.chapters.find((x) => x.nr === c.nr + 1);
      S.cur = nextIdx != null ? { ch: cid, list, idx: nextIdx } : null;
      if (nextIdx == null && list === 'scenes' && nc) S.cur = { ch: nc.id, list: 'scenes', idx: 0 };
      save();
      const gained = S.kpi.xp - xpStart;
      const chapterComplete = list === 'scenes' && nextIdx == null;
      const box = h('div', { class: 'card finish' + (chapterComplete ? ' has-city' : '') },
        chapterComplete ? cityEl('finish-city') : null,
        h('div', { class: 'px-reward', 'aria-hidden': 'true', html: px(sc.kind === 'boss' || chapterComplete ? 'trophy' : 'star') }),
        h('div', { class: 'big-figure' }, `+${gained} XP`),
        h('h2', {}, reviewed ? u('reviewDone') : chapterComplete ? u('chapterDone', c.nr) : u('sceneDone')),
        h('p', { class: 'muted' }, u('sceneXp', gained, rank(S.kpi.xp))),
        chapterComplete ? h('p', { class: 'tower-note' }, u('tower', floors(), G.chapters.length)) : null,
        chapterComplete && c.outro ? rich(c.outro, p) : null,
        h('div', { class: 'row', style: 'justify-content:center;margin-top:12px' },
          nextIdx != null ? h('button', { class: 'btn', onclick: () => playScene(cid, list, nextIdx) }, u('nextScene')) : null,
          chapterComplete && nc ? h('button', { class: 'btn', onclick: () => playScene(nc.id, 'scenes', 0) }, u('nextChapter')) : null,
          h('button', { class: 'btn ghost', onclick: () => chapterView(cid) }, u('overview')),
          chapterComplete ? h('button', { class: 'btn ghost', onclick: kaffee }, u('coffee')) : null));
      log.append(box);
      box.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      if (!reviewed) setTimeout(() => { stage('burst', box, chapterComplete ? 90 : 45); stage('sfx', 'win'); }, 750);
      const b = box.querySelector('.btn');
      if (b) b.focus({ preventScroll: true });
    };
    if (!review) next();
  }

  /* ---------- Schritte ---------- */
  // Leiter: Lösungsschritte zum Herausziehen. Schritt 1 ist gratis, ab Schritt 2 gibt es höchstens halbe Punkte.
  function ladderUI(st, p, free, onPaid) {
    const box = h('div', { class: 'pullout' }, h('p', { class: 'pullout-head' }, u('lad')),
      ...st.ladder.map((x, i) => {
        const d = h('details', {}, h('summary', {}, h('b', {}, String(i + 1)), h('span', {}, u('ladT', i)), free ? null : h('span', { class: 'cost' }, i ? u('ladHalf') : u('ladFree'))), rich(x, p));
        d.addEventListener('toggle', () => { if (i && d.open && !free && !box.closest('.done')) { box.classList.add('paid'); onPaid(); } });
        return d;
      }));
    return box;
  }
  function renderStep(st, ctx) {
    const fn = STEPS[st.t];
    if (!fn) return h('div', { class: 'fb no' }, u('unknownStep') + st.t);
    let paid = false;
    if (st.ladder && !ctx.static) { const done = ctx.done; ctx = Object.assign({}, ctx, { done: (r) => done(r && paid ? Object.assign({}, r, { paid }) : r) }); }
    const el = ctx.review && !ctx.static && REVIEWABLE.has(st.t) ? reviewStep(fn, st, ctx) : fn(st, ctx);
    if (st.ladder && !ctx.static) el.append(ladderUI(st, ctx.p, ctx.review, () => { if (!paid) S.stats.hints++; paid = true; }));
    const label = el && el.classList && el.classList.contains('box') ? el.querySelector(':scope > .label') : null;
    const cs = ctx.sc || curScene;
    if (label && ctx.c && ctx.c.mock && cs && cs.cheat && !st.boss && st.t !== 'concept') label.append(h('button', { class: 'ask-btn cheat-mini', title: u('cheatTitle'), onclick: () => openCheat(cs, st.help) }, u('cheat')));
    if (label) label.append(h('button', { class: 'ask-btn ask-only', title: u('askThisTitle'), onclick: () => openAskFor(el) }, u('askThis')));
    return el;
  }
  const REVIEWABLE = new Set(['num', 'choice', 'table', 'reflect']);
  function reviewStep(fn, st, ctx) {
    const el = fn(st, Object.assign({}, ctx, { static: true }));
    el.classList.add('reviewing');
    el.querySelectorAll(':scope > .fb, :scope > details, td.sol').forEach((x) => x.classList.add('sol-blur'));
    el.querySelectorAll(':scope > details').forEach((d) => { d.open = true; });
    const toggle = h('button', { class: 'btn ghost small', onclick: () => {
      const on = el.classList.toggle('revealed');
      toggle.textContent = on ? u('hideSol') : u('revealSol');
    } }, u('revealSol'));
    const row = h('div', { class: 'answer' });
    if (st.t === 'num') {
      // Selbsttest ohne Folgen: Eingabe prüfen und Lösung aufdecken
      const a = val(st.a, ctx.p), dec = st.dec ?? 2;
      const input = h('input', { type: 'text', inputmode: 'decimal', autocomplete: 'off', 'aria-label': u('answerAria') });
      const res = h('span', { class: 'self-res' });
      const check = () => {
        const x = parseNum(input.value);
        if (Number.isNaN(x)) return;
        const ok = close(x, a, st.tol, dec);
        res.className = 'self-res ' + (ok ? 'ok' : 'no');
        res.textContent = ok ? u('selfOk') : u('selfNo');
        el.classList.add('revealed');
        toggle.textContent = u('hideSol');
      };
      input.addEventListener('keydown', (e) => { if (e.key === 'Enter') check(); });
      row.append(input);
      if (st.unit) row.append(h('span', { class: 'unit' }, T(st.unit)));
      row.append(h('button', { class: 'btn ghost small', onclick: check }, u('selfCheck')));
      row.append(toggle, res);
    } else row.append(toggle);
    const q = el.querySelector(':scope > .sol-blur');
    if (q) el.insertBefore(row, q); else el.append(row);
    if (!ctx.noContinue) el.append(h('div', { class: 'actions' }, continueBtn(ctx)));
    return el;
  }
  function continueBtn(ctx, label) {
    const b = h('button', { class: 'btn btn-continue', onclick: () => { b.remove(); ctx.done(); } }, label || u('next'));
    setTimeout(() => {
      b.focus({ preventScroll: true });
      b.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 50);
    return b;
  }
  const skipBtn = (fn) => h('button', { class: 'btn ghost small skipbtn', title: u('skipTitle'), onclick: fn }, u('skip'));
  function hintsUI(st, ctx, onHint) {
    const hints = val(st.hints, ctx.p) || [];
    if (!hints.length) return { el: h('div'), btn: null };
    let used = 0;
    const wrap = h('div');
    const btn = h('button', { class: 'btn ghost small hintbtn', onclick: () => {
      wrap.append(h('div', { class: 'hint' }, u('hintN', used + 1), rich(hints[used], ctx.p)));
      used++;
      S.stats.hints++;
      onHint();
      if (used >= hints.length) btn.remove();
      else btn.textContent = u('moreHint', hints.length - used);
    } }, u('hint', hints.length));
    return { el: wrap, btn };
  }
  // Fehler-Rückmeldung: kurzes Zittern, startet bei jedem Fehlversuch neu
  function nudge(el) {
    if (!el) return;
    el.classList.remove('nudge'); void el.offsetWidth; el.classList.add('nudge');
  }
  function effectChips(list) {
    return h('div', { class: 'row fx-chips', style: 'margin-top:6px' }, ...list.map((e) => h('span', { class: 'chip ' + (e.d > 0 ? 'good' : 'bad') }, e.label)));
  }
  const explainBox = (x, p) => h('div', { class: 'explain', 'data-label': u('explain') }, rich(x, p));
  const details = (label, x, p) => h('details', {}, h('summary', {}, label), rich(x, p));
  const chipSlide = (st) => (st.slide ? h('span', { class: 'chip' }, T(st.slide)) : null);

  const STEPS = {
    say(st, ctx) {
      const ch = G.chars[st.who] || { color: 'var(--accent)' };
      const name = charName(st.who);
      const ini = name.replace(/^(Frau|Herr|Dr\.|Oma|Grandma|Geist von|Ghost of)\s+/, '').split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase();
      const el = h('div', { class: 'msg' + (st.who === 'me' ? ' me' : '') + (ch.ghost ? ' ghost' : ''), style: `--who:${ch.color || 'var(--accent)'}` },
        (G.portraits || {})[st.who] ? h('div', { class: 'avatar has-portrait', 'aria-hidden': 'true', html: G.portraits[st.who] }) : h('div', { class: 'avatar', 'aria-hidden': 'true' }, ini),
        h('div', { class: 'bubble' }, h('div', { class: 'who' }, name), rich(st.text, ctx.p, ctx.c)));
      if (!ctx.static) setTimeout(ctx.done, 0);
      return el;
    },
    narr(st, ctx) {
      const el = h('div', { class: 'narr' }, rich(st.text, ctx.p, ctx.c));
      if (!ctx.static) setTimeout(ctx.done, 0);
      return el;
    },
    next(st, ctx) {
      if (ctx.static) return null;
      return h('div', { class: 'actions', style: 'margin:10px 0' }, continueBtn(ctx, st.label ? T(st.label) : null));
    },
    effect(st, ctx) {
      const el = h('div', { class: 'effect' }, h('div', { class: 'txt' }, rich(st.text, ctx.p)));
      if (!ctx.static) {
        const res = ctx.review ? [] : applyEffect(val(st.effect, ctx.p), ctx);
        if (res.length) el.append(effectChips(res));
        if (res.some((e) => e.d > 0)) el.prepend(h('span', { class: 'fx-coin', 'aria-hidden': 'true', html: px('coin') }));
        setTimeout(ctx.done, 0);
      }
      return el;
    },
    concept(st, ctx) {
      const el = h('div', { class: 'box concept' },
        h('div', { class: 'label' }, u('concept'), chipSlide(st)),
        h('h3', {}, T(st.title, ctx.p)),
        st.body ? rich(st.body, ctx.p) : null,
        st.tex ? texEl(val(st.tex, ctx.p)) : null,
        st.after ? rich(st.after, ctx.p) : null);
      if (!ctx.static) el.append(h('div', { class: 'actions' }, continueBtn({ done: () => { unlockFormula(ctx.c, st.unlock); ctx.done(); } }, u('gotIt'))));
      return el;
    },
    worked(st, ctx) {
      const steps = val(st.steps, ctx.p);
      const ol = h('ol');
      const el = h('div', { class: 'box worked' }, h('div', { class: 'label' }, u('worked'), chipSlide(st)), h('h3', {}, T(st.title, ctx.p)), st.intro ? rich(st.intro, ctx.p) : null, ol);
      const add = (i) => ol.append(h('li', {}, rich(steps[i], ctx.p)));
      if (ctx.static) { steps.forEach((_, i) => add(i)); return el; }
      let i = 0;
      add(i++);
      const actions = h('div', { class: 'actions' });
      const btn = h('button', { class: 'btn', onclick: () => {
        add(i++);
        if (i >= steps.length) { btn.remove(); actions.append(continueBtn(ctx, u('gotIt'))); }
        else btn.focus({ preventScroll: true });
        el.scrollIntoView({ behavior: 'smooth', block: 'end' });
      } }, u('nextStep'));
      if (steps.length > 1) { actions.append(btn); setTimeout(() => btn.focus({ preventScroll: true }), 50); }
      else actions.append(continueBtn(ctx, u('gotIt')));
      el.append(actions);
      return el;
    },
    num(st, ctx) {
      const a = val(st.a, ctx.p);
      const dec = st.dec ?? 2;
      const unit = T(st.unit || '');
      const fmtA = G.f(a, dec) + (unit ? ' ' + unit : '');
      const el = h('div', { class: 'box ' + (st.boss ? 'boss' : 'task') },
        h('div', { class: 'label' }, st.boss ? u('bossTask') : u('calc'), chipSlide(st)),
        rich(st.q, ctx.p, ctx.c));
      if (ctx.static) {
        el.append(h('div', { class: 'fb ok' }, '✓ ', fmtA));
        if (st.explain) el.append(details(u('explain'), st.explain, ctx.p));
        return el;
      }
      let tries = 0, hints = 0, finished = false;
      const input = h('input', { type: 'text', inputmode: 'decimal', autocomplete: 'off', 'aria-label': u('answerAria') });
      const check = h('button', { class: 'btn small', onclick: () => doCheck() }, u('check'));
      const fb = h('div');
      const after = h('div');
      const hu = hintsUI(st, ctx, () => { hints++; });
      const revealBtn = h('button', { class: 'btn ghost small', style: 'display:none', onclick: () => end('reveal') }, u('showSol'));
      input.addEventListener('keydown', (e) => { if (e.key === 'Enter') doCheck(); });
      const answerRow = h('div', { class: 'answer' }, input, unit ? h('span', { class: 'unit' }, unit) : null, check, hu.btn, revealBtn, skipBtn(() => end('skip')));
      el.append(answerRow, hu.el, fb, after);
      setTimeout(() => input.focus({ preventScroll: true }), 60);

      function doCheck() {
        if (finished) return;
        const x = parseNum(input.value);
        if (Number.isNaN(x)) { fb.className = 'fb info'; fb.textContent = u('enterNum'); return; }
        if (close(x, a, st.tol, dec)) return end('ok');
        if (unit === '%' && close(x * 100, a, st.tol, dec)) { fb.className = 'fb info'; fb.textContent = u('pct', G.f(x * 100, dec), input.value); return; }
        tries++;
        S.stats.wrong++;
        miss();
        if (tries <= 3) applyEffect({ trust: -1 }, ctx);
        const m = (st.mistakes || []).find((mm) => close(x, val(mm.a, ctx.p), mm.tol || st.tol, dec));
        fb.className = 'fb no';
        nudge(input);
        fb.replaceChildren(m ? rich('✗ ' + T(m.fb, ctx.p)) : document.createTextNode(tries === 1 ? u('wrong1') : u('wrong2')));
        if (tries >= 2) revealBtn.style.display = '';
        input.select();
      }
      function end(how) {
        if (finished) return; // schon beendet: kein zweites Lösungsfenster
        finished = true;
        input.disabled = true;
        el.classList.add('done');
        answerRow.querySelectorAll('button').forEach((b) => b.remove());
        const ok = how === 'ok';
        if (ok) {
          const xp = Math.max(2, (st.xp ?? 10) - 3 * hints - 2 * tries);
          S.stats.ok++;
          const eff = { xp };
          if (!tries && !hints) eff.trust = 1;
          applyEffect(eff, ctx);
          fb.className = 'fb ok';
          fb.textContent = u('right', fmtA, ctx.replay ? Math.round(xp / 2) : xp);
          hit(fb, 14, !tries && !hints);
        } else {
          if (how === 'skip') S.stats.skips = (S.stats.skips || 0) + 1; else S.stats.reveals++;
          save();
          fb.className = 'fb info';
          fb.textContent = how === 'skip' ? u('skipped', fmtA) : u('sol', fmtA);
          input.value = G.f(a, dec);
        }
        if (st.explain) after.append(explainBox(st.explain, ctx.p));
        after.append(h('div', { class: 'actions' }, continueBtn({ done: () => ctx.done({ clean: ok && !tries && !hints, ok }) })));
      }
      return el;
    },
    choice(st, ctx) {
      // Reihenfolge mischen, damit die richtige Antwort nicht immer an derselben Stelle steht
      const opts = val(st.options, ctx.p).slice();
      if (!st.fixed) for (let i = opts.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [opts[i], opts[j]] = [opts[j], opts[i]]; }
      const el = h('div', { class: 'box ' + (st.boss ? 'boss' : 'task') },
        h('div', { class: 'label' }, st.boss ? u('bossDecision') : st.label ? T(st.label) : u('decision'), chipSlide(st)),
        rich(st.q, ctx.p, ctx.c));
      if (ctx.static) {
        const ok = opts.filter((o) => o.ok !== false);
        const okEl = h('div', { class: 'fb ok' }, '✓ ', ok.map((o) => T(o.text, ctx.p)).join(' / '));
        typeset(okEl); // Formeln in den Antworttexten (z. B. «$K = 2.4$») setzen
        el.append(okEl);
        if (st.explain) el.append(details(u('explain'), st.explain, ctx.p));
        return el;
      }
      let wrong = 0;
      const box = h('div', { class: 'opts' });
      const out = h('div');
      const skip = skipBtn(() => finishChoice(null));
      const buttons = opts.map((o) => {
        const b = h('button', { class: 'opt', onclick: () => pick(o, b) }, rich(o.text, ctx.p));
        box.append(b);
        return b;
      });
      el.append(box, h('div', { class: 'answer' }, skip, h('span', { class: 'muted key-hint' }, u('keyHint', String.fromCharCode(64 + opts.length)))), out);
      function feedback(o) {
        if (!o.fb) return null;
        if (o.who) return STEPS.say({ who: o.who, text: o.fb }, { p: ctx.p, static: true });
        return h('div', { class: 'fb ' + (o.ok === false ? 'no' : 'ok') }, rich(o.fb, ctx.p));
      }
      function pick(o, b) {
        if (o.ok === false) {
          wrong++;
            S.stats.wrong++;
          miss();
          b.classList.add('wrong');
          nudge(b);
          b.disabled = true;
          const res = applyEffect(o.effect || { trust: -2 }, ctx);
          out.replaceChildren(...[feedback(o), res.length ? effectChips(res) : null].filter(Boolean));
          out.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
          return;
        }
        finishChoice(o, b);
      }
      let chosen = false;
      function finishChoice(o, b) {
        if (chosen) return;
        chosen = true;
        buttons.forEach((x) => (x.disabled = true));
        skip.parentElement.remove();
        el.classList.add('done');
        let parts;
        if (o) {
          b.classList.add('right');
          hit(b, 14, !wrong);
          S.stats.ok++;
          const xp = Math.max(1, (st.xp ?? 6) - 3 * wrong);
          const res = applyEffect(Object.assign({ xp }, o.effect || {}), ctx);
          parts = [feedback(o), res.length ? effectChips(res) : null];
        } else {
          S.stats.skips = (S.stats.skips || 0) + 1;
          save();
          const firstOk = opts.findIndex((x) => x.ok !== false);
          buttons[firstOk].classList.add('right');
          parts = [h('div', { class: 'fb info' }, u('skippedChoice')), feedback(opts[firstOk])];
        }
        out.replaceChildren(...[...parts, st.explain ? explainBox(st.explain, ctx.p) : null].filter(Boolean));
        out.append(h('div', { class: 'actions' }, continueBtn({ done: () => ctx.done({ clean: !!o && !wrong, ok: !!o }) })));
        out.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
      return el;
    },
    table(st, ctx) {
      const cols = val(st.cols, ctx.p).map((x) => T(x));
      const rows = val(st.rows, ctx.p);
      const el = h('div', { class: 'box ' + (st.boss ? 'boss' : 'task') },
        h('div', { class: 'label' }, st.boss ? u('bossTable') : u('table'), chipSlide(st)),
        rich(st.q, ctx.p, ctx.c));
      const inputs = [];
      const isPct = (x) => /\(%\)/.test(String(T(x))); // nur «(%)»: «NPV @ 20 %» ist ein Betrag
      const tbl = h('table', { class: 'tbl rich' },
        h('thead', {}, h('tr', {}, ...cols.map((c) => h('th', {}, c)))),
        h('tbody', {}, ...rows.map((r) => h('tr', {}, h('td', {}, gloss(T(r.label), ctx.c && ctx.c.nr, true)), ...r.cells.map((cell, ci) => {
          if (cell == null) return h('td', {}, '');
          if (typeof cell !== 'object' || 'de' in cell) return h('td', { class: 'given' }, typeof cell === 'number' ? G.f(cell, r.dec ?? 2) : T(cell));
          const a = val(cell.a, ctx.p);
          const dec = cell.dec ?? r.dec ?? 2;
          if (ctx.static) return h('td', { class: 'sol' }, G.f(a, dec));
          // Prozentfelder als solche kennzeichnen (Eingabe als Zahl, z. B. 12.5)
          const pct = isPct(r.label) || isPct(cols[ci + 1] || '');
          const inp = h('input', { type: 'text', inputmode: 'decimal', autocomplete: 'off', placeholder: pct ? '%' : '', 'aria-label': `${T(r.label)} · ${cols[ci + 1] || ''}` });
          inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') doCheck(); });
          inp.addEventListener('focus', () => showTarget(inp, ci + 1));
          inputs.push({ inp, a, dec, tol: cell.tol || st.tol, pct });
          return h('td', { class: 'cell-in' }, inp);
        })))));
      typeset(tbl);
      // Aktives Feld: Zeile und Spalte hervorheben
      function showTarget(inp, col) {
        tbl.querySelectorAll('.hl').forEach((x) => x.classList.remove('hl'));
        const tr = inp.closest('tr');
        tr.classList.add('hl');
        const th = tbl.querySelectorAll('thead th')[col];
        if (th) th.classList.add('hl');
      }
      el.append(h('div', { class: 'tblwrap' }, tbl));
      if (ctx.static) {
        if (st.explain) el.append(details(u('explain'), st.explain, ctx.p));
        return el;
      }
      let tries = 0, hints = 0, finished = false;
      const fb = h('div');
      const after = h('div');
      const hu = hintsUI(st, ctx, () => { hints++; });
      const revealBtn = h('button', { class: 'btn ghost small', style: 'display:none', onclick: () => end('reveal') }, u('showSol'));
      const answerRow = h('div', { class: 'answer' }, h('button', { class: 'btn small', onclick: () => doCheck() }, u('checkTable')), hu.btn, revealBtn, skipBtn(() => end('skip')));
      el.append(answerRow, hu.el, fb, after);
      setTimeout(() => inputs[0] && inputs[0].inp.focus({ preventScroll: true }), 60);
      function doCheck() {
        if (finished) return;
        let bad = 0, empty = 0, pctHint = false;
        for (const c of inputs) {
          const x = parseNum(c.inp.value);
          if (Number.isNaN(x)) { empty++; c.inp.className = ''; continue; }
          if (c.pct && !close(x, c.a, c.tol, c.dec) && close(x * 100, c.a, c.tol, c.dec)) { pctHint = true; }
          const ok = close(x, c.a, c.tol, c.dec);
          c.inp.className = ok ? 'ok' : 'no';
          if (!ok) bad++;
        }
        if (!bad && !empty) return end('ok');
        if (empty && !bad) { fb.className = 'fb info'; fb.textContent = u('tableEmpty', empty); return; }
        tries++;
        S.stats.wrong++;
        miss();
        if (tries <= 3) applyEffect({ trust: -1 }, ctx);
        fb.className = 'fb no';
        inputs.forEach((c) => { if (c.inp.className === 'no') nudge(c.inp); });
        fb.textContent = u('tableBad', bad, empty) + (pctHint ? ' ' + u('tblPctHint') : '');
        if (tries >= 2) revealBtn.style.display = '';
      }
      function end(how) {
        if (finished) return;
        finished = true;
        el.classList.add('done');
        answerRow.querySelectorAll('button').forEach((b) => b.remove());
        const ok = how === 'ok';
        inputs.forEach((c) => {
          if (!ok && c.inp.className !== 'ok') { c.inp.value = G.f(c.a, c.dec); c.inp.className = 'rev'; }
          c.inp.disabled = true;
        });
        if (ok) {
          const xp = Math.max(4, (st.xp ?? 20) - 4 * hints - 3 * tries);
          S.stats.ok++;
          applyEffect({ xp, trust: tries ? 0 : 2 }, ctx);
          fb.className = 'fb ok';
          fb.textContent = u('tableOk', ctx.replay ? Math.round(xp / 2) : xp);
          hit(fb, 26, !tries && !hints);
        } else {
          if (how === 'skip') S.stats.skips = (S.stats.skips || 0) + 1; else S.stats.reveals++;
          save();
          fb.className = 'fb info';
          fb.textContent = u('tableSol');
        }
        if (st.explain) after.append(explainBox(st.explain, ctx.p));
        after.append(h('div', { class: 'actions' }, continueBtn({ done: () => ctx.done({ clean: ok && !tries && !hints, ok }) })));
      }
      return el;
    },
    reflect(st, ctx) {
      const el = h('div', { class: 'box ' + (st.boss ? 'boss' : 'task') },
        h('div', { class: 'label' }, u('reflect'), chipSlide(st)),
        rich(st.q, ctx.p, ctx.c));
      if (ctx.static) { el.append(details(u('model'), st.model, ctx.p)); return el; }
      const ta = h('textarea', { placeholder: u('notes') });
      const out = h('div');
      const actions = h('div', { class: 'actions' });
      let shown = false;
      const reveal = (skipped) => {
        if (shown) return;
        shown = true;
        actions.remove();
        out.append(h('div', { class: 'explain', 'data-label': u('model') }, rich(st.model, ctx.p)));
        if (skipped) {
          S.stats.skips = (S.stats.skips || 0) + 1;
          save();
          out.append(h('div', { class: 'actions' }, continueBtn({ done: () => ctx.done({ clean: false }) })));
          return;
        }
        out.append(h('p', { class: 'muted', style: 'margin-top:10px;font-size:14px' }, u('howGood')),
          h('div', { class: 'row' }, ...[[u('had'), 1], [u('partly'), 0.5], [u('didnt'), 0.15]].map(([l, f]) => h('button', { class: 'btn ghost small', onclick: () => {
            applyEffect({ xp: Math.round((st.xp ?? 10) * f) }, ctx);
            out.querySelectorAll('button').forEach((b) => (b.disabled = true));
            ctx.done({ clean: f === 1, ok: f >= 0.5 });
          } }, l))));
      };
      actions.append(h('button', { class: 'btn small', onclick: () => reveal(false) }, u('showModel')), skipBtn(() => reveal(true)));
      el.append(ta, actions, out);
      return el;
    },
    widget(st, ctx) {
      const el = h('div', { class: 'box widget' }, h('div', { class: 'label' }, u('tryIt'), chipSlide(st)));
      const w = G.widgets[st.id];
      if (!w) { el.append(u('widgetMissing') + st.id); if (!ctx.static) setTimeout(ctx.done, 0); return el; }
      w(el, st, ctx, { h, rich, texEl, continueBtn, T });
      return el;
    },
  };

  /* ---------- Kaffeepause (Spaced Repetition) ---------- */
  function allCards() {
    const out = [];
    for (const c of G.chapters) {
      for (const card of c.cards || []) {
        const sc = card.after ? c.scenes.find((s) => s.id === card.after) : c.scenes[0];
        if (sc && isDone(c, 'scenes', sc)) out.push({ c, card });
      }
    }
    return out;
  }
  function dueCards() {
    if (!S) return [];
    const now = Date.now();
    return allCards().filter(({ card }) => !S.cards[card.id] || S.cards[card.id].due <= now);
  }
  function kaffee() {
    view = home; // Sprachwechsel in der Pause führt zur Startseite
    let pool = dueCards();
    let free = false;
    if (!pool.length) { pool = allCards(); free = true; }
    if (!pool.length) {
      return show(h('button', { class: 'btn ghost small back', onclick: home }, u('back')),
        h('div', { class: 'card' }, h('h2', {}, u('coffeeTitle')), rich(u('coffeeNone'))));
    }
    pool.sort((x, y) => ((S.cards[x.card.id] || {}).box || 0) - ((S.cards[y.card.id] || {}).box || 0) || Math.random() - 0.5);
    const session = pool.slice(0, 8);
    let i = 0, right = 0;
    const log = h('div', { class: 'log' });
    const counter = h('span', { class: 'muted' });
    show(h('div', { class: 'scene-head' },
      h('div', { class: 'grow' }, h('h2', {}, u('coffeeTitle')), h('p', { class: 'muted' }, free ? u('coffeeFreeDesc') : u('coffeeDesc')), counter),
      h('button', { class: 'btn ghost small', onclick: home }, u('quit'))), log);
    const nextCard = () => {
      if (i >= session.length) {
        log.append(h('div', { class: 'card finish' }, h('div', { class: 'big-figure' }, `${right}/${session.length}`), h('h3', {}, u('coffeeEnd', right, session.length)),
          h('div', { class: 'row', style: 'justify-content:center' }, h('button', { class: 'btn', onclick: home }, u('office')), h('button', { class: 'btn ghost', onclick: kaffee }, u('round')))));
        return;
      }
      counter.textContent = u('cardOf', i + 1, session.length);
      const { c, card } = session[i];
      const st = Object.assign({ xp: 4 }, card, { t: card.type || (card.options ? 'choice' : 'num') });
      const el = renderStep(st, { p: {}, c, coffee: true, done: (res) => {
        const rec = S.cards[card.id] || { box: 0 };
        rec.box = res && res.clean ? Math.min(5, rec.box + 1) : 1;
        rec.due = Date.now() + BOX_DAYS[rec.box] * DAY;
        S.cards[card.id] = rec;
        if (res && res.clean) right++;
        save();
        i++;
        nextCard();
      } });
      log.append(el);
      el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    };
    nextCard();
  }


  /* ---------- Reel Options: Karten zum Durchwischen, ohne Rechnen ---------- */
  let reelObserver = null, reelNav = null, reelAct = null, reelResizeBound = false, reelChipFlip = null;
  // Markierung unter dem aktiven Kapitel; gleitet beim Wechsel vom alten zum neuen Chip (FLIP)
  function placeChipIndicator(strip, ind) {
    const on = strip.querySelector('.reel-chip.on');
    if (!on) { ind.style.opacity = '0'; return; }
    const flip = reelChipFlip; reelChipFlip = null;
    if (flip) strip.scrollLeft = flip.scroll;
    const pad = 16;
    if (on.offsetLeft - pad < strip.scrollLeft) strip.scrollLeft = on.offsetLeft - pad;
    else if (on.offsetLeft + on.offsetWidth + pad > strip.scrollLeft + strip.clientWidth) strip.scrollLeft = on.offsetLeft + on.offsetWidth + pad - strip.clientWidth;
    ind.style.width = on.offsetWidth + 'px';
    ind.style.transform = `translateX(${on.offsetLeft}px)`;
    if (flip && ind.animate && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const dx = flip.left - on.getBoundingClientRect().left;
      ind.animate([{ transform: `translateX(${on.offsetLeft + dx}px) scaleX(${flip.width / on.offsetWidth})` }, { transform: `translateX(${on.offsetLeft}px)` }],
        { duration: 280, easing: 'cubic-bezier(0.77, 0, 0.175, 1)' });
    }
  }
  function placeReelFeed() {
    const bar = app().querySelector('.reel-bar'), feed = app().querySelector('.reel-feed');
    if (bar && feed) feed.style.top = Math.round(bar.getBoundingClientRect().bottom + 4) + 'px';
  }
  const REEL_ICONS = {
    like: '<svg viewBox="0 0 24 24"><path d="M12 20.3s-7.8-4.6-7.8-10.4A4.4 4.4 0 0 1 12 7.3a4.4 4.4 0 0 1 7.8 2.6c0 5.8-7.8 10.4-7.8 10.4Z"/></svg>',
    save: '<svg viewBox="0 0 24 24"><path d="M6.5 3.5h11v17l-5.5-4-5.5 4Z"/></svg>',
    ask: '<svg viewBox="0 0 24 24"><path d="M20 12.5a7.5 7.5 0 0 1-11 6.6L4 20l1-4.2A7.5 7.5 0 1 1 20 12.5Z"/><path d="M10.2 10a2.3 2.3 0 1 1 3.2 2.1c-.8.3-1.4.9-1.4 1.7"/></svg>',
    up: '<svg viewBox="0 0 24 24"><path d="M6 14.5l6-6 6 6"/></svg>',
    down: '<svg viewBox="0 0 24 24"><path d="M6 9.5l6 6 6-6"/></svg>',
  };
  const reelIcon = (k) => h('span', { class: 'reel-ico', 'aria-hidden': 'true', html: REEL_ICONS[k] });
  function reelState() {
    if (!S.reels) S.reels = { pos: {}, liked: {}, saved: {}, seen: {} };
    return S.reels;
  }
  function reels(filter = 'all', startId) {
    if (!S) return home();
    askCtx = null;
    const st = reelState();
    const all = G.reels || [];
    const list = filter === 'saved' ? all.filter((r) => st.saved[r.id]) : filter === 'all' ? all : all.filter((r) => String(r.ch) === String(filter));
    let current = null;
    view = () => reels(filter, current ? current.id : startId);
    viewCh = /^\d+$/.test(String(filter)) ? 'k' + filter : null; // Formelbuch beim gefilterten Kapitel
    const counter = h('span', { class: 'reel-count' });
    const savedN = Object.keys(st.saved).filter((k) => st.saved[k]).length;
    const seenOf = (arr) => arr.filter((r) => st.seen[r.id]).length;
    const chipDefs = [{ v: 'all', label: u('reelsAll'), meta: `${seenOf(all)}/${all.length}` },
      ...G.chapters.filter((c) => all.some((r) => r.ch === c.nr)).map((c) => { const rs = all.filter((r) => r.ch === c.nr); return { v: String(c.nr), nr: c.nr, label: T(c.title), meta: `${seenOf(rs)}/${rs.length}` }; }),
      { v: 'saved', label: u('reelSave'), meta: String(savedN), saved: true }];
    const ind = h('span', { class: 'reel-chip-ind', 'aria-hidden': 'true' });
    const strip = h('div', { class: 'reel-chips', role: 'tablist', 'aria-label': u('chapter') }, ind,
      ...chipDefs.map((d) => h('button', { class: 'reel-chip' + (d.v === String(filter) ? ' on' : '') + (d.saved ? ' is-saved' : ''), role: 'tab', 'aria-selected': d.v === String(filter) ? 'true' : 'false', 'data-v': d.v,
        onclick: (e) => {
          if (d.v === String(filter)) return;
          const cur = strip.querySelector('.reel-chip.on');
          reelChipFlip = cur ? { left: cur.getBoundingClientRect().left, width: cur.offsetWidth, scroll: strip.scrollLeft } : null;
          reels(d.v);
        } },
        d.nr ? h('span', { class: 'reel-chip-nr' }, String(d.nr)) : d.saved ? reelIcon('save') : null,
        h('span', { class: 'reel-chip-t' }, d.label),
        h('span', { class: 'reel-chip-n' }, d.meta))));
    strip.addEventListener('wheel', (e) => { if (Math.abs(e.deltaY) > Math.abs(e.deltaX) && strip.scrollWidth > strip.clientWidth) { strip.scrollLeft += e.deltaY; e.preventDefault(); } }, { passive: false });
    const feed = h('div', { class: 'reel-feed' });
    const cards = list.map((r, i) => reelCard(r, i, list.length));
    feed.append(...cards, reelEnd(list, filter));
    show(h('div', { class: 'reel-bar' },
      h('button', { class: 'btn ghost small back', onclick: home }, u('back')),
      h('div', { class: 'reel-brand' }, h('b', {}, u('reels'))),
      h('div', { class: 'reel-tools' }, counter), strip), feed);
    placeChipIndicator(strip, ind);
    document.body.classList.add('reel-mode');
    placeReelFeed();
    shrinkTex(feed);
    if (!reelResizeBound) { reelResizeBound = true; window.addEventListener('resize', () => { if (document.body.classList.contains('reel-mode')) placeReelFeed(); }); }
    const go = (el, smooth) => el && feed.scrollTo({ top: el.offsetTop, behavior: smooth ? 'smooth' : 'auto' });
    const items = [...feed.children];
    const at = () => { const y = feed.scrollTop + feed.clientHeight * 0.4; let k = 0; items.forEach((el, j) => { if (el.offsetTop <= y) k = j; }); return k; };
    reelNav = (d) => go(items[Math.max(0, Math.min(items.length - 1, at() + d))], true);
    feed._go = (d) => reelNav && reelNav(d);
    // Pfeil links = «Sitzt» (Like), Pfeil rechts = «Merken»: klickt den Knopf der aktuellen Karte, damit Zustand und XP gleich laufen wie per Maus
    reelAct = (k) => { const el = items[at()]; const b = el && el.querySelectorAll('.reel-rail .reel-btn')[k === 'like' ? 0 : 1]; if (b) { b.click(); b.classList.remove('key-pop'); void b.offsetWidth; b.classList.add('key-pop'); } };
    let saveT = 0, raf = 0;
    const sync = () => {
      raf = 0;
      const el = items[at()];
      const r = list.find((x) => x.id === el.dataset.id);
      current = r || { id: el.dataset.id };
      counter.textContent = list.length ? `${r ? list.indexOf(r) + 1 : list.length} / ${list.length}` : '0 / 0';
      if (r) { st.seen[r.id] = 1; st.pos[filter] = r.id; }
      clearTimeout(saveT); saveT = setTimeout(save, 400);
    };
    feed.addEventListener('scroll', () => { if (!raf) raf = setTimeout(sync, 90); }, { passive: true });
    reelObserver = { disconnect: () => { clearTimeout(saveT); clearTimeout(raf); sync(); clearTimeout(saveT); save(); } };
    const start = startId || st.pos[filter];
    const startEl = start && cards.find((el) => el.dataset.id === start);
    if (startEl) { go(startEl, false); setTimeout(() => { if (feed.isConnected && feed.scrollTop < 5) go(startEl, false); sync(); }, 80); }
    sync();
  }
  function reelCard(r, i, n) {
    const st = reelState();
    const c = G.chapters.find((x) => x.nr === r.ch) || {};
    const ch = G.chars[r.who] || {};
    const portrait = (G.portraits || {})[r.who];
    const heart = h('div', { class: 'reel-heart', 'aria-hidden': 'true', html: REEL_ICONS.like });
    const like = h('button', { class: 'reel-btn' + (st.liked[r.id] ? ' on' : ''), 'aria-pressed': st.liked[r.id] ? 'true' : 'false', onclick: () => toggleLike() }, reelIcon('like'), h('span', {}, u('reelLike')));
    const saveBtn = h('button', { class: 'reel-btn' + (st.saved[r.id] ? ' on' : ''), 'aria-pressed': st.saved[r.id] ? 'true' : 'false', onclick: () => {
      st.saved[r.id] = !st.saved[r.id];
      saveBtn.classList.toggle('on', st.saved[r.id]);
      saveBtn.setAttribute('aria-pressed', st.saved[r.id] ? 'true' : 'false');
      save();
    } }, reelIcon('save'), h('span', {}, u('reelSave')));
    const ask = h('button', { class: 'reel-btn ask-only', onclick: () => askReel(r) }, reelIcon('ask'), h('span', {}, u('reelAsk')));
    const nav = h('div', { class: 'reel-nav' },
      h('button', { class: 'reel-btn small', 'aria-label': u('reelPrev'), onclick: (e) => e.currentTarget.closest('.reel-feed')._go(-1) }, reelIcon('up')),
      h('button', { class: 'reel-btn small', 'aria-label': u('reelNext'), onclick: (e) => e.currentTarget.closest('.reel-feed')._go(1) }, reelIcon('down')));
    function toggleLike(force) {
      const on = force ?? !st.liked[r.id];
      const first = on && !st.liked[r.id] && !st.likedOnce?.[r.id];
      st.liked[r.id] = on;
      like.classList.toggle('on', on);
      like.setAttribute('aria-pressed', on ? 'true' : 'false');
      if (on) { heart.classList.remove('pop'); void heart.offsetWidth; heart.classList.add('pop'); }
      if (first) { st.likedOnce = st.likedOnce || {}; st.likedOnce[r.id] = 1; applyEffect({ xp: 1 }); } else save();
    }
    const card = h('div', { class: 'reel-card', ondblclick: (e) => { if (!e.target.closest('button')) { window.getSelection && window.getSelection().removeAllRanges(); toggleLike(true); } } },
      h('div', { class: 'reel-meta' }, h('span', { class: 'reel-ch' }, `${u('chapter')} ${r.ch} · ${T(c.title)}`), h('span', { class: 'reel-num' }, `${i + 1} / ${n}`)),
      h('h2', { class: 'reel-title' }, T(r.title)),
      h('div', { class: 'reel-hook' }, rich(r.hook)),
      h('div', { class: 'reel-body' }, rich(r.body)),
      r.tex ? h('div', { class: 'reel-tex' }, texEl(r.tex)) : null,
      r.ex ? h('div', { class: 'reel-ex' }, h('span', { class: 'reel-ex-label' }, u('reelEx')), rich(r.ex)) : null,
      r.who ? h('div', { class: 'reel-quip', style: `--who:${ch.color || 'var(--accent)'}` },
        portrait ? h('span', { class: 'reel-face', 'aria-hidden': 'true', html: portrait }) : null,
        h('div', { class: 'reel-bubble' }, h('b', {}, charName(r.who)), rich(r.quip))) : null,
      heart);
    return h('article', { class: 'reel', 'data-id': r.id }, card, h('div', { class: 'reel-rail' }, like, saveBtn, ask, nav));
  }
  function reelEnd(list, filter) {
    const st = reelState();
    const seen = list.filter((r) => st.seen[r.id]).length, liked = list.filter((r) => st.liked[r.id]).length;
    const body = list.length
      ? [h('h2', { class: 'reel-title' }, u('reelEndTitle')), h('p', { class: 'muted' }, u('reelEndText', seen, liked, list.length)),
        h('div', { class: 'row' }, h('button', { class: 'btn', onclick: () => { st.pos[filter] = null; reels(filter, list[0].id); } }, u('reelAgain')), h('button', { class: 'btn ghost', onclick: kaffee }, u('coffee')), h('button', { class: 'btn ghost', onclick: home }, u('office')))]
      : [h('h2', { class: 'reel-title' }, u('reels')), h('p', { class: 'muted' }, u('reelNoSaved')), h('div', { class: 'row' }, h('button', { class: 'btn', onclick: () => reels('all') }, u('reelsAll')))];
    return h('article', { class: 'reel reel-end', 'data-id': '__end' }, h('div', { class: 'reel-card' }, ...body, h('p', { class: 'reel-hint muted' }, u('reelHint'))));
  }
  function askReel(r) {
    const c = G.chapters.find((x) => x.nr === r.ch) || {};
    askCtx = { nr: r.ch, chapter: T(c.title), scene: 'Reel Options' };
    const txt = [T(r.title), T(r.hook), T(r.body), r.tex ? `$${r.tex}$` : '', r.ex ? T(r.ex) : ''].filter(Boolean).join('\n');
    chat.context = { text: txt, label: ('Reel: ' + T(r.title)).slice(0, 90) };
    if (!chat.draft) chat.draft = u('askPrefill');
    openDrawer('ask', true);
  }

  // Lange Formeln verkleinern statt seitlich scrollen
  function shrinkTex(root) {
    if (!root) return;
    setTimeout(() => root.querySelectorAll('.onion-tex .tex, .reel-tex .tex, .onion-li-tex .tex').forEach((el) => {
      el.style.fontSize = '';
      const avail = el.clientWidth, need = el.scrollWidth;
      if (avail > 0 && need > avail + 1) el.style.fontSize = Math.max(58, Math.floor((avail / need) * 100)) + '%';
    }), 0);
  }
  /* ---------- Readings: Wissensbrocken zum Nachlesen (Look der Reels, aber ruhige Leseliste) ---------- */
  function readState() {
    if (!S.read) S.read = { seen: {}, got: {}, saved: {}, pos: {} };
    return S.read;
  }
  function lesen(filter = 'all', startId) {
    if (!S) return home();
    askCtx = null;
    const st = readState();
    const papers = G.readings || [];
    let current = startId || null;
    view = () => lesen(filter, current);
    { // Formelbuch: beim Kapitel des gewählten Readings aufschlagen
      const chNr = filter.startsWith('ch:') ? filter.slice(3) : (papers.find((pa) => pa.id === filter) || {}).ch;
      viewCh = chNr ? 'k' + chNr : null;
    }
    const inFilter = (pa, n) => filter === 'saved' ? !!st.saved[n.id] : filter === 'all' ? true : filter.startsWith('ch:') ? String(pa.ch) === filter.slice(3) : pa.id === filter;
    const groups = papers.map((pa) => ({ pa, ns: pa.nuggets.filter((n) => inFilter(pa, n)) })).filter((g) => g.ns.length);
    const flat = groups.flatMap((g) => g.ns);
    const counter = h('span', { class: 'reel-count' });
    const seenOf = (ns) => ns.filter((n) => st.seen[n.id]).length;
    const allN = papers.flatMap((pa) => pa.nuggets);
    const savedN = allN.filter((n) => st.saved[n.id]).length;
    const chipDefs = [{ v: 'all', label: u('rdAll'), meta: `${seenOf(allN)}/${allN.length}` },
      ...papers.map((pa) => ({ v: pa.id, week: pa.week, label: pa.short, meta: `${seenOf(pa.nuggets)}/${pa.nuggets.length}` })),
      { v: 'saved', label: u('rdSaved'), meta: String(savedN), saved: true }];
    const ind = h('span', { class: 'reel-chip-ind', 'aria-hidden': 'true' });
    const strip = h('div', { class: 'reel-chips rd-chips', role: 'tablist', 'aria-label': u('rd') }, ind,
      ...chipDefs.map((d) => h('button', { class: 'reel-chip' + (d.v === filter ? ' on' : '') + (d.saved ? ' is-saved' : ''), role: 'tab', 'aria-selected': d.v === filter ? 'true' : 'false',
        onclick: () => {
          if (d.v === filter) return;
          const cur = strip.querySelector('.reel-chip.on');
          reelChipFlip = cur ? { left: cur.getBoundingClientRect().left, width: cur.offsetWidth, scroll: strip.scrollLeft } : null;
          lesen(d.v);
        } },
        d.week ? h('span', { class: 'rd-chip-wk' }, 'W' + d.week) : d.saved ? reelIcon('save') : null,
        h('span', { class: 'reel-chip-t' }, d.label),
        h('span', { class: 'reel-chip-n' }, d.meta))));
    strip.addEventListener('wheel', (e) => { if (Math.abs(e.deltaY) > Math.abs(e.deltaX) && strip.scrollWidth > strip.clientWidth) { strip.scrollLeft += e.deltaY; e.preventDefault(); } }, { passive: false });
    const feed = h('div', { class: 'rd-feed' });
    const cards = [];
    for (const g of groups) {
      const pa = g.pa;
      const readN = h('span', { class: 'rd-paper-read' }, u('rdRead', seenOf(pa.nuggets), pa.nuggets.length));
      feed.append(h('header', { class: 'rd-paper', id: 'rd-' + pa.id },
        h('div', { class: 'rd-kicker' }, h('span', {}, u('rdWeek', pa.week)), h('span', {}, pa.journal)),
        h('h2', { class: 'rd-paper-title' }, pa.title),
        h('p', { class: 'rd-authors' }, `${pa.authors} (${pa.year})`),
        h('div', { class: 'rd-thesis' }, h('b', {}, u('rdThesis')), rich(pa.thesis)),
        h('div', { class: 'rd-paper-foot' }, readN,
          pa.ch && chap('k' + pa.ch) ? h('button', { class: 'btn ghost small', onclick: () => chapterView('k' + pa.ch) }, u('rdToCh', pa.ch)) : null)));
      for (const n of g.ns) { const el = readCard(n, pa); cards.push(el); feed.append(el); }
    }
    if (!flat.length) feed.append(h('div', { class: 'rd-empty card' }, h('p', { class: 'muted' }, u('rdNoSaved')), h('button', { class: 'btn', onclick: () => lesen('all') }, u('rdAll'))));
    else feed.append(h('div', { class: 'rd-end' }, h('span', {}, u('rdEnd')), h('p', { class: 'muted' }, u('rdHint'))));
    show(h('div', { class: 'reel-bar rd-bar' },
      h('button', { class: 'btn ghost small back', onclick: home }, u('back')),
      h('div', { class: 'reel-brand' }, h('b', {}, u('rd')), h('span', { class: 'muted rd-tagline' }, u('rdTag'))),
      h('div', { class: 'reel-tools' }, counter), strip), feed);
    placeChipIndicator(strip, ind);
    shrinkTex(feed);
    // Aktuelle Karte = die oberste, die ins obere Drittel ragt
    const topH = () => (document.getElementById('top') || { getBoundingClientRect: () => ({ bottom: 0 }) }).getBoundingClientRect().bottom + (document.querySelector('.rd-bar') ? 12 : 0);
    const at = () => { const y = window.innerHeight * 0.35; let k = 0; cards.forEach((el, j) => { if (el.getBoundingClientRect().top <= y) k = j; }); return k; };
    const go = (el) => { if (!el) return; const y = window.scrollY + el.getBoundingClientRect().top - topH() - 8; window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' }); };
    let saveT = 0;
    const sync = () => {
      if (!feed.isConnected || !cards.length) return;
      const k = at(), el = cards[k];
      current = el.dataset.id;
      counter.textContent = `${k + 1} / ${cards.length}`;
      st.pos[filter] = current;
      cards.forEach((c) => { const r = c.getBoundingClientRect(); if (r.top < window.innerHeight * 0.85 && r.bottom > 80 && !st.seen[c.dataset.id]) { st.seen[c.dataset.id] = 1; c.classList.add('is-seen'); } });
      clearTimeout(saveT); saveT = setTimeout(save, 500);
    };
    let raf = 0;
    const onScroll = () => { if (!raf) raf = setTimeout(() => { raf = 0; sync(); }, 120); };
    window.addEventListener('scroll', onScroll, { passive: true });
    reelObserver = { disconnect: () => { window.removeEventListener('scroll', onScroll); clearTimeout(raf); clearTimeout(saveT); save(); } };
    reelNav = (d) => go(cards[Math.max(0, Math.min(cards.length - 1, at() + d))]);
    reelAct = (k) => { const el = cards[at()]; const b = el && el.querySelector(k === 'like' ? '.rd-got' : '.rd-save'); if (b) { b.click(); b.classList.remove('key-pop'); void b.offsetWidth; b.classList.add('key-pop'); } };
    const start = startId || st.pos[filter];
    const startEl = start && cards.find((el) => el.dataset.id === start);
    if (startEl && cards.indexOf(startEl) > 0) setTimeout(() => { const y = window.scrollY + startEl.getBoundingClientRect().top - topH() - 8; window.scrollTo({ top: Math.max(0, y) }); sync(); }, 60);
    else setTimeout(sync, 60);
  }
  function readCard(n, pa) {
    const st = readState();
    const got = h('button', { class: 'rd-act rd-got' + (st.got[n.id] ? ' on' : ''), 'aria-pressed': st.got[n.id] ? 'true' : 'false', onclick: () => {
      const on = !st.got[n.id];
      const first = on && !(st.gotOnce || {})[n.id];
      st.got[n.id] = on;
      got.classList.toggle('on', on); got.setAttribute('aria-pressed', on ? 'true' : 'false');
      card.classList.toggle('is-got', on);
      if (first) { st.gotOnce = st.gotOnce || {}; st.gotOnce[n.id] = 1; applyEffect({ xp: 1 }); } else save();
    } }, reelIcon('like'), h('span', {}, u('rdGot')));
    const sv = h('button', { class: 'rd-act rd-save' + (st.saved[n.id] ? ' on' : ''), 'aria-pressed': st.saved[n.id] ? 'true' : 'false', onclick: () => {
      st.saved[n.id] = !st.saved[n.id];
      sv.classList.toggle('on', st.saved[n.id]); sv.setAttribute('aria-pressed', st.saved[n.id] ? 'true' : 'false');
      save();
    } }, reelIcon('save'), h('span', {}, u('rdSave')));
    const ask = h('button', { class: 'rd-act ask-only', onclick: () => askReading(n, pa) }, reelIcon('ask'), h('span', {}, u('rdAsk')));
    const card = h('article', { class: 'rd-card' + (st.seen[n.id] ? ' is-seen' : '') + (st.got[n.id] ? ' is-got' : ''), 'data-id': n.id },
      h('div', { class: 'rd-meta' }, h('span', { class: 'rd-tag' }, T(n.tag)), h('span', { class: 'rd-src' }, `${pa.short} · ${u('rdPage', n.p)}`)),
      h('h3', { class: 'rd-title' }, T(n.title)),
      n.fig ? h('div', { class: 'rd-fig' }, h('span', { class: 'rd-fig-label' }, u('rdFig')), rich(n.fig)) : null,
      h('div', { class: 'rd-body' }, rich(n.body)),
      n.tex ? h('div', { class: 'reel-tex rd-tex' }, texEl(n.tex)) : null,
      h('div', { class: 'rd-actions' }, got, sv, ask));
    return card;
  }
  function askReading(n, pa) {
    askCtx = { nr: pa.ch, chapter: pa.short, scene: 'Readings' };
    const txt = [`${pa.authors} (${pa.year}): ${pa.title}`, T(n.title), n.fig ? T(n.fig) : '', T(n.body), n.tex ? `$${n.tex}$` : ''].filter(Boolean).join('\n');
    chat.context = { text: txt, label: ('Reading: ' + T(n.title)).slice(0, 90) };
    if (!chat.draft) chat.draft = u('askPrefill');
    openDrawer('ask', true);
  }

  /* ---------- Modell-Zwiebel: wie die Modelle Schicht für Schicht wachsen ---------- */
  const hlTex = (tex) => tex.replace(/\\hl\{/g, '\\textcolor{#b98a45}{');
  function zwiebel(trackId, idx) {
    if (!S) return home();
    askCtx = null;
    const tracks = G.onion || [];
    const tr = tracks.find((t) => t.id === trackId) || tracks[0];
    if (!tr) return home();
    const n = tr.layers.length;
    let i = Math.max(0, Math.min(n - 1, idx == null ? 0 : idx));
    const svgWrap = h('div', { class: 'onion-svg' });
    const panel = h('div', { class: 'onion-panel' });
    const listEl = h('ol', { class: 'onion-list' });
    const stage = h('div', { class: 'onion-stage' }, svgWrap, panel);
    const tabs = h('div', { class: 'onion-tabs', role: 'tablist' }, ...tracks.map((t) => h('button', { class: 'onion-tab' + (t === tr ? ' on' : ''), role: 'tab', 'aria-selected': t === tr ? 'true' : 'false', onclick: () => zwiebel(t.id, 0) }, T(t.title))));
    let dir = '';
    function setLayer(k, scroll) {
      const nk = Math.max(0, Math.min(n - 1, k));
      dir = nk > i ? 'next' : nk < i ? 'prev' : '';
      i = nk;
      view = () => zwiebel(tr.id, i);
      render();
      if (scroll) stage.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    function render() {
      const size = 320, cx = size / 2, rMin = 30, rMax = 152;
      const rad = (k) => (n === 1 ? rMax : rMin + (k * (rMax - rMin)) / (n - 1));
      let svg = `<svg viewBox="0 0 ${size} ${size}" role="img" aria-label="${esc(T(tr.title))}">`;
      for (let k = n - 1; k >= 0; k--) {
        const state = k < i ? 'past' : k === i ? 'cur' : 'future';
        const fill = k <= i ? `fill:color-mix(in srgb, var(--margin-red) ${Math.min(58, 12 + (i - k) * 8)}%, var(--surface))` : '';
        svg += `<circle class="ring ${state}" data-k="${k}" cx="${cx}" cy="${cx}" r="${rad(k)}" style="${fill}"/>`;
      }
      for (let k = 0; k < n; k++) {
        const y = k === 0 ? cx : cx - (rad(k) + rad(k - 1)) / 2;
        if (k === i) svg += `<circle class="ring-badge" cx="${cx}" cy="${y}" r="10" data-k="${k}"/>`;
        svg += `<text class="ring-num${k === i ? ' cur' : ''}${k > i ? ' future' : ''}" x="${cx}" y="${y}" data-k="${k}">${k + 1}</text>`;
      }
      svgWrap.innerHTML = svg + '</svg>';
      svgWrap.querySelectorAll('[data-k]').forEach((el) => el.addEventListener('click', () => setLayer(+el.dataset.k)));
      const L = tr.layers[i];
      panel.replaceChildren(h('div', { class: 'card onion-card' + (dir ? ' dir-' + dir : '') },
        h('p', { class: 'onion-meta' }, `${u('onionLayer', i + 1, n)} · ${u('chapter')} ${L.ch}`),
        h('h2', {}, T(L.name)),
        h('p', { class: 'onion-add' }, h('span', { class: 'onion-plus', 'aria-hidden': 'true' }, i === 0 ? '○' : '+'), T(L.add)),
        h('div', { class: 'onion-tex' }, texEl(hlTex(T(L.tex)))),
        rich(L.text),
        h('div', { class: 'onion-take' }, rich(L.take)),
        h('div', { class: 'row onion-actions' },
          h('button', { class: 'btn ghost small', disabled: i === 0, onclick: () => setLayer(i - 1) }, u('onionLess')),
          h('button', { class: 'btn small btn-continue', disabled: i === n - 1, onclick: () => setLayer(i + 1) }, u('onionMore')),
          h('button', { class: 'btn ghost small onion-ch', onclick: () => { const c = G.chapters.find((x) => x.nr === L.ch); if (c) chapterView(c.id); } }, u('onionToCh', L.ch)))));
      listEl.replaceChildren(...tr.layers.map((l, k) => h('li', { class: 'onion-li' + (k === i ? ' cur' : '') + (k > i ? ' future' : '') },
        h('button', { onclick: () => setLayer(k, true) },
          h('span', { class: 'onion-li-num' }, String(k + 1)),
          h('span', { class: 'onion-li-body' },
            h('span', { class: 'onion-li-name' }, T(l.name), h('span', { class: 'onion-li-ch' }, `${u('chapter')} ${l.ch}`)),
            h('span', { class: 'onion-li-add' }, T(l.add)),
            h('span', { class: 'onion-li-tex' }, texEl(hlTex(T(l.tex)), false)))))));
      shrinkTex(app());
    }
    view = () => zwiebel(tr.id, i);
    show(h('button', { class: 'btn ghost small back', onclick: home }, u('back')),
      h('div', { class: 'chapter-head onion-head' }, h('h1', {}, u('onion')), h('p', { class: 'muted onion-intro' }, u('onionIntro'))),
      tabs, h('p', { class: 'muted onion-blurb' }, T(tr.blurb)), stage,
      h('div', { class: 'section-title' }, u('onionAll')), listEl);
    render();
  }

  /* ---------- Frage-Tool (Tutor) ---------- */
  // Nur in der veröffentlichten Version verfügbar: claude.use("sample") fragt Claude mit dem Konto des Betrachters.
  let askCtx = null; // aktuelles Kapitel/Szene
  let samplePromise = null;
  const chat = { msgs: [], busy: false, ctrl: null, context: null, draft: '', disabled: false, available: null };
  function getSample() {
    if (!samplePromise) {
      samplePromise = window.claude && typeof window.claude.use === 'function'
        ? window.claude.use('sample').catch(() => null)
        : Promise.resolve(null);
    }
    return samplePromise;
  }
  function askRules() {
    const where = askCtx ? (LANG === 'en' ? `The learner is currently in chapter ${askCtx.nr} "${askCtx.chapter}", scene "${askCtx.scene}".` : `Die lernende Person ist gerade in Kapitel ${askCtx.nr} «${askCtx.chapter}», Szene «${askCtx.scene}».`) : '';
    return LANG === 'en'
      ? `You are a patient tutor for a master's course in Advanced Corporate Finance, inside a learning game called "CFO Simulator". Topics: NPV and cash flows, portfolio theory and CAPM, Modigliani-Miller and WACC, payout policy, taxes and the tax shield, bankruptcy costs and debt overhang, information asymmetry (lemons, pecking order) and agency costs. ${where}
Answer in English. Explain step by step and intuitively, with a small numerical example when it helps. Use the course notation (r_a, r_e, r_d, r_f, T_c, beta, D/E, V_L, V_U, PV(TS) ...). Write formulas in LaTeX between single dollar signs, e.g. $r_e = r_a + \frac{D}{E}(r_a - r_d)$. Format: short paragraphs, **bold** for key terms, numbered steps as lines starting with "1.", no headings, no tables, no code blocks. Keep it under about 250 words unless asked for more. If the question is about a task in the game, first show the approach and give the final number only if asked. If you are unsure, say so.`
      : `Du bist ein geduldiger Tutor für einen Masterkurs in Advanced Corporate Finance in einem Lernspiel namens «CFO Simulator». Themen: NPV und Cash Flows, Portfoliotheorie und CAPM, Modigliani-Miller und WACC, Ausschüttungspolitik, Steuern und Steuerschild, Konkurskosten und Debt Overhang, Informationsasymmetrie (Lemons, Pecking Order) und Agency-Kosten. ${where}
Antworte auf Deutsch (Schweizer Rechtschreibung mit «ss»). Erkläre Schritt für Schritt und anschaulich, mit einem kleinen Zahlenbeispiel, wenn es hilft. Verwende die Notation des Kurses (r_a, r_e, r_d, r_f, T_c, Beta, D/E, V_L, V_U, PV(TS) …). Schreibe Formeln in LaTeX zwischen einfachen Dollarzeichen, z. B. $r_e = r_a + \frac{D}{E}(r_a - r_d)$. Format: kurze Absätze, **fett** für Schlüsselbegriffe, nummerierte Schritte als Zeilen mit «1.», keine Überschriften, keine Tabellen, keine Codeblöcke. Höchstens etwa 250 Wörter, ausser es wird mehr verlangt. Wenn sich die Frage auf eine Aufgabe im Spiel bezieht, zeig zuerst den Lösungsweg und nenne die Endzahl nur, wenn danach gefragt wird. Wenn du unsicher bist, sag es.`;
  }
  function buildTurns() {
    const done = chat.msgs.filter((m) => !(m.role === 'assistant' && (m.pending || !m.content)));
    const recent = done.slice(-14);
    // Anweisungen in die erste Nutzer-Nachricht packen (keine zwei Nutzer-Nachrichten hintereinander)
    const turns = [];
    while (recent.length && recent[0].role !== 'user') recent.shift();
    recent.forEach((m, i) => {
      if (m.role === 'user') {
        const ctxText = m.ctx ? (LANG === 'en' ? `Context (what the learner currently sees in the game; the marked sub-task is the one the question is about):\n${m.ctx}\n\nQuestion: ` : `Kontext (was die lernende Person gerade im Spiel sieht; die markierte Teilaufgabe ist die, um die es geht):\n${m.ctx}\n\nFrage: `) : '';
        turns.push({ role: 'user', content: (i === 0 ? askRules() + '\n\n---\n\n' : '') + ctxText + m.content });
      } else turns.push({ role: 'assistant', content: m.content });
    });
    return turns;
  }
  function askRefresh(scrollEnd) {
    if (!drawerOpen() || drawerTab !== 'ask') return;
    renderFormelbuch();
    if (scrollEnd) { const d = document.getElementById('drawer'); if (d) d.scrollTop = d.scrollHeight; }
  }
  let liveFrame = 0;
  function liveUpdate(msg) {
    if (liveFrame) return;
    liveFrame = requestAnimationFrame(() => {
      liveFrame = 0;
      const el = document.getElementById('ask-live');
      if (el) el.replaceChildren(rich(msg.content));
    });
  }
  async function sendAsk(text) {
    text = String(text || '').trim();
    if (!text || chat.busy) return;
    const sample = await getSample();
    if (!sample) return;
    // Ohne «Frage dazu» automatisch die aktuelle Szene mitschicken, damit der Tutor die Aufgabe kennt
    chat.msgs.push({ role: 'user', content: text, ctx: chat.context ? chat.context.text : autoContext(), ctxLabel: chat.context ? chat.context.label : null });
    chat.context = null;
    chat.draft = '';
    const ai = { role: 'assistant', content: '', pending: true };
    chat.msgs.push(ai);
    chat.busy = true;
    const ctl = (chat.ctrl = new AbortController());
    askRefresh(true);
    try {
      const res = await sample(buildTurns(), {
        cache: false,
        signal: ctl.signal,
        onText: ({ text: t }) => {
          const first = ai.pending;
          ai.content = t;
          ai.pending = false;
          if (first) askRefresh(true); else liveUpdate(ai);
        },
      });
      ai.content = res.text;
      ai.truncated = res.truncated;
    } catch (e) {
      const code = (e && e.code) || 'upstream_error';
      ai.content = code === 'refused' ? '' : (e && e.text) || '';
      ai.error = code;
      if (['not_granted', 'sampling_disabled', 'not_declared', 'capability_disabled', 'capability_removed'].includes(code)) chat.disabled = true;
    } finally {
      ai.pending = false;
      chat.busy = false;
      chat.ctrl = null;
      askRefresh(true);
    }
  }
  // Text einer Aufgabe für den Tutor aufbereiten: Formeln als TeX, Optionen und Tabellen lesbar
  function boxToText(box) {
    const clone = texify(box.cloneNode(true));
    const out = [];
    const label = clone.querySelector(':scope > .label');
    const kind = label ? [...label.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join(' ').trim() : '';
    for (const el of clone.children) {
      if (el.classList.contains('label') || el.classList.contains('actions') || el.classList.contains('answer') || el.tagName === 'DETAILS' || el.tagName === 'TEXTAREA') continue;
      if (el.classList.contains('opts')) { el.querySelectorAll('.opt').forEach((o) => out.push('- ' + o.textContent.trim())); continue; }
      if (el.classList.contains('tblwrap')) {
        el.querySelectorAll('tr').forEach((tr) => out.push([...tr.children].map((td) => { const i = td.querySelector('input'); return i ? (i.value || '?') : td.textContent.trim(); }).join(' | ')));
        continue;
      }
      if (el.tagName === 'OL') { [...el.children].forEach((li, i) => out.push(`${i + 1}. ${li.textContent.trim()}`)); continue; }
      const t = el.textContent.replace(/\s+\n/g, '\n').trim();
      if (t) out.push(t);
    }
    return { kind, text: (kind ? `[${kind}] ` : '') + out.join('\n').slice(0, 2500) };
  }
  // Ganze Szene (Einleitung, Dialoge mit den Zahlen, alle Teilaufgaben bis hierher) als Kontext für den Tutor
  function texify(node) {
    node.querySelectorAll('.katex').forEach((k) => {
      const a = k.querySelector('annotation');
      k.replaceWith('$' + (a ? a.textContent : k.textContent).trim() + '$');
    });
    return node;
  }
  function sceneToText(box, logEl) {
    const log = box ? box.closest('.log') : logEl;
    if (!log) return '';
    const parts = [];
    if (askCtx) parts.push(LANG === 'en' ? `Chapter ${askCtx.nr} "${askCtx.chapter}", scene "${askCtx.scene}"` : `Kapitel ${askCtx.nr} «${askCtx.chapter}», Szene «${askCtx.scene}»`);
    for (const el of log.children) {
      if (el === box) {
        parts.push((LANG === 'en' ? '>>> CURRENT SUB-TASK (the question refers to this one):\n' : '>>> AKTUELLE TEILAUFGABE (darauf bezieht sich die Frage):\n') + boxToText(el).text);
        break;
      }
      if (el.classList.contains('msg')) {
        const c = texify(el.cloneNode(true));
        const who = c.querySelector('.who');
        const name = who ? who.textContent.trim() : '';
        if (who) who.remove();
        const t = c.querySelector('.bubble') ? c.querySelector('.bubble').textContent.trim() : '';
        if (t) parts.push(`${name}: ${t}`);
      } else if (el.classList.contains('narr')) {
        const t = texify(el.cloneNode(true)).textContent.trim();
        if (t && !/^—/.test(t)) parts.push(t);
      } else if (el.classList.contains('box')) {
        parts.push(boxToText(el).text);
      } else if (el.classList.contains('effect')) {
        const t = texify(el.cloneNode(true)).textContent.trim();
        if (t) parts.push('(' + t + ')');
      }
    }
    let text = parts.join('\n\n');
    if (text.length > 7000) text = text.slice(0, 2000) + '\n[…]\n' + text.slice(-5000);
    return text;
  }
  function autoContext() {
    const logs = [...document.querySelectorAll('#app .log')].filter((l) => l.offsetParent);
    const log = logs[logs.length - 1];
    if (!log) return null;
    const boxes = [...log.children].filter((el) => el.classList.contains('box'));
    const open = boxes.filter((b) => !b.classList.contains('done'));
    const box = log.classList.contains('review-log') ? null : open[0] || boxes[boxes.length - 1];
    return (box ? sceneToText(box) : sceneToText(null, log)) || null;
  }
  function openAskFor(box) {
    const { kind, text: boxText } = boxToText(box);
    const firstLine = boxText.replace(/^\[[^\]]*\]\s*/, '').split('\n')[0];
    const plain = firstLine.replace(/\$/g, '').replace(/\\(%|,|;)/g, '$1').replace(/\\[a-zA-Z]+/g, '').replace(/[{}]/g, '');
    chat.context = { text: sceneToText(box) || boxText, label: ((kind ? kind + ': ' : '') + plain).slice(0, 90) };
    if (!chat.draft) chat.draft = u('askPrefill');
    openDrawer('ask', true);
    setTimeout(() => { const t = document.getElementById('ask-input'); if (t) { t.focus({ preventScroll: true }); t.setSelectionRange(t.value.length, t.value.length); } }, 60);
  }
  function openDrawer(tab, toBottom) {
    const cur = document.getElementById('drawer');
    if (cur && !cur.classList.contains('closing')) drawerScroll[drawerTab] = cur.scrollTop;
    drawerTab = tab;
    renderFormelbuch(true);
    const d = document.getElementById('drawer');
    if (d) d.scrollTop = toBottom ? d.scrollHeight : savedScroll(tab, d);
    jumpToChapter(); // Wechsel auf «Formeln»: ebenfalls beim aktuellen Kapitel
  }
  function askParts() {
    if (chat.available === false) return [h('div', { class: 'card' }, rich(u('askOffline')))];
    if (chat.available === null) return [h('p', { class: 'muted' }, u('askLoading'))];
    if (chat.disabled) return [h('div', { class: 'card' }, rich(u('askDenied')))];
    const errText = { rate_limited: u('askRate'), refused: u('askRefused'), session_expired: u('askSession'), prompt_too_large: u('askTooLong') };
    const list = h('div', { class: 'ask-msgs' });
    if (!chat.msgs.length) {
      list.append(h('p', { class: 'muted', style: 'font-size:14px' }, u('askIntro')));
    }
    chat.msgs.forEach((m, i) => {
      if (m.role === 'user') {
        list.append(h('div', { class: 'ask-msg user' }, m.ctxLabel ? h('div', { class: 'ask-ctx' }, u('askCtx') + ' ' + m.ctxLabel) : null, rich(m.content)));
        return;
      }
      const last = i === chat.msgs.length - 1;
      const body = h('div', { class: 'ask-body', id: last && chat.busy ? 'ask-live' : null });
      if (m.pending) body.append(h('p', { class: 'ask-thinking' }, u('askThinking')));
      else if (m.content) body.append(rich(m.content));
      const notes = [];
      if (m.truncated) notes.push(u('askTruncated'));
      if (m.error === 'cancelled') notes.push(u('askStopped'));
      else if (m.error) notes.push(errText[m.error] || u('askError'));
      list.append(h('div', { class: 'ask-msg ai' },
        h('div', { class: 'ask-who' }, (G.portraits || {}).modi ? h('span', { class: 'ask-avatar has-portrait', 'aria-hidden': 'true', html: G.portraits.modi }) : h('span', { class: 'ask-avatar', 'aria-hidden': 'true' }, 'M'), u('askTutor')),
        body, ...notes.map((n) => h('p', { class: 'ask-note' }, n))));
    });
    const ta = h('textarea', { id: 'ask-input', rows: 3, placeholder: u('askPlaceholder'), 'aria-label': u('askPlaceholder') });
    ta.value = chat.draft;
    ta.addEventListener('input', () => { chat.draft = ta.value; });
    ta.addEventListener('keydown', (e) => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); sendAsk(ta.value); } });
    const composer = h('div', { class: 'ask-composer' },
      chat.context ? h('div', { class: 'ask-ctx-chip' }, h('span', {}, u('askCtx') + ' ' + chat.context.label), h('button', { class: 'ask-ctx-x', 'aria-label': u('askCtxRemove'), onclick: () => { chat.context = null; askRefresh(false); } }, '✕')) : null,
      ta,
      h('div', { class: 'actions' },
        chat.busy
          ? h('button', { class: 'btn small ghost', onclick: () => chat.ctrl && chat.ctrl.abort() }, u('askStop'))
          : h('button', { class: 'btn small', onclick: () => sendAsk(ta.value) }, u('askSend')),
        chat.msgs.length && !chat.busy ? h('button', { class: 'btn small ghost', onclick: () => { chat.msgs = []; chat.context = null; askRefresh(false); } }, u('askNew')) : null,
        h('span', { class: 'muted ask-kbd' }, u('askKbd'))),
      h('p', { class: 'muted ask-disclaimer' }, u('askDisclaimer')));
    return [list, composer];
  }

  /* ---------- Formelbuch (ausklappbares Seitenpanel über der aktuellen Ansicht) ---------- */
  const drawerOpen = () => { const d = document.getElementById('drawer'); return !!d && !d.classList.contains('closing'); };
  function removeDrawer() {
    hideVarTip();
    document.getElementById('drawer')?.remove();
    document.getElementById('drawer-bg')?.remove();
    document.getElementById('nav-formeln').classList.remove('active');
  }
  // Scroll-Position je Reiter, damit das Panel beim Wiederöffnen dort weitermacht, wo es geschlossen wurde
  const drawerScroll = {};
  function savedScroll(tab, d) {
    if (tab in drawerScroll) return drawerScroll[tab];
    return tab === 'ask' ? d.scrollHeight : 0;
  }
  function closeFormelbuch() {
    const d = document.getElementById('drawer');
    const bg = document.getElementById('drawer-bg');
    if (!d || d.classList.contains('closing')) return;
    drawerScroll[drawerTab] = d.scrollTop;
    document.getElementById('nav-formeln').classList.remove('active');
    d.style.animation = '';
    d.classList.add('closing');
    if (bg) { bg.style.animation = ''; bg.classList.add('closing'); }
    let done = false;
    const finish = () => { if (done) return; done = true; d.remove(); if (bg) bg.remove(); };
    d.addEventListener('animationend', finish, { once: true });
    setTimeout(finish, 400); // Fallback, falls keine Animation läuft
  }
  function formelbuch() {
    if (!S) return;
    if (drawerOpen()) return closeFormelbuch();
    // Der Buch-Knopf öffnet immer das Buch, nie den Frage-Reiter
    if (drawerTab === 'ask') { let t = 'formulas'; try { const x = localStorage.getItem('cfo-sim-drawer-tab'); if (x === 'glossary' || x === 'assume') t = x; } catch (e) { /* Standard */ } drawerTab = t; }
    renderFormelbuch();
    jumpToChapter();
  }
  // Formelbuch beim Öffnen beim aktuellen Kapitel aufschlagen
  function jumpToChapter() {
    if (drawerTab !== 'formulas' || formQuery.trim()) return;
    const d = document.getElementById('drawer');
    if (!d) return;
    const find = (cid) => cid && d.querySelector(`.formula-list .section-title[data-ch="${cid}"]`);
    const head = find(viewCh) || find(S.cur && S.cur.ch); // z. B. Probeprüfung: kein eigenes Kapitel → letztes Kapitel
    if (!head) return;
    const bar = d.querySelector('.drawer-head');
    const off = (bar ? bar.offsetHeight : 0) + 8;
    const top = d.getBoundingClientRect().top + off;
    // Steht man schon irgendwo in diesem Kapitel, bleibt die Stelle; sonst zum Kapitelanfang
    let next = head.nextElementSibling;
    while (next && !next.matches('.section-title')) next = next.nextElementSibling;
    const inside = head.getBoundingClientRect().top <= top + 1 && (!next || next.getBoundingClientRect().top > top + 40);
    if (!inside) d.scrollTop += head.getBoundingClientRect().top - top;
  }
  let drawerTab = 'formulas';
  try { const t = localStorage.getItem('cfo-sim-drawer-tab'); if (t === 'glossary' || t === 'assume') drawerTab = t; } catch (e) { /* Standard: Formeln */ }
  let glossQuery = '';
  let formQuery = '';
  // Suchtext normalisieren: \beta → beta, TeX-Klammern und Dollarzeichen weg
  const normQ = (x) => String(x).toLowerCase().replace(/\\[a-z]+/g, (m) => m.slice(1)).replace(/[{}_^\\$]/g, '');
  /* ---------- Variablen-Erklärungen im Formelbuch (Hover bzw. Antippen) ---------- */
  const MML = 'http://www.w3.org/1998/Math/MathML';
  // Formel als MathML setzen, damit die einzelnen Symbole im DOM erkennbar sind
  // Mehrere Gleichungen (mit \\qquad getrennt) auf eigene Zeilen verteilen
  function splitTex(tex) {
    const parts = [];
    let depth = 0, start = 0;
    for (let i = 0; i < tex.length; i++) {
      const ch = tex[i];
      if (ch === '\\') {
        const cmd = (tex.slice(i + 1).match(/^[a-zA-Z]+/) || [''])[0];
        if (depth === 0 && (cmd === 'qquad' || cmd === 'quad')) {
          // Abstand zwischen zwei Gleichungen: neue Zeile, Abstand fällt weg
          parts.push(tex.slice(start, i));
          start = i + 1 + cmd.length;
        } else if (depth === 0 && (cmd === 'Rightarrow' || cmd === 'overset') && tex.slice(start, i).trim()) {
          // Folgerung: neue Zeile, die mit dem Pfeil beginnt
          parts.push(tex.slice(start, i));
          start = i;
        }
        i += Math.max(1, cmd.length); // Befehl bzw. \{ \} überspringen
        continue;
      }
      if (ch === '{') depth++;
      else if (ch === '}') depth--;
    }
    parts.push(tex.slice(start));
    return parts.map((x) => x.trim().replace(/^(\\[;,!]\s*)+|(\s*\\[;,!])+$/g, '').replace(/[,;]\s*$/, '').trim()).filter(Boolean);
  }
  function varTexEl(tex) {
    const el = h('div', { class: 'tex tex-multi' });
    if (window.katex) {
      try {
        for (const part of splitTex(tex)) {
          el.append(texLine(part));
        }
        annotateVars(el);
        return el;
      } catch (e) { el.replaceChildren(); }
    }
    el.textContent = tex;
    el.dataset.pending = tex;
    return el;
  }
  function texLine(tex, split) {
    tex = texLang(tex);
    const line = h('div', { class: 'tex-line' });
    line.dataset.tex = tex;
    if (split) line.dataset.split = '1';
    window.katex.render(tex, line, { displayMode: true, throwOnError: false, output: 'mathml' });
    return line;
  }
  // Lange Gleichung an einem + / − / = nahe der Mitte (ausserhalb von Klammern) teilen; der Operator beginnt die zweite Zeile
  function splitMiddle(tex) {
    let depth = 0, best = -1;
    const mid = tex.length / 2;
    for (let i = 1; i < tex.length - 1; i++) {
      const ch = tex[i];
      if (ch === '\\') { i += Math.max(1, (tex.slice(i + 1).match(/^[a-zA-Z]+/) || [''])[0].length); continue; }
      if (ch === '{' || ch === '(' || ch === '[') depth++;
      else if (ch === '}' || ch === ')' || ch === ']') depth--;
      else if (depth === 0 && (ch === '+' || ch === '=' || ch === '-') && /\s/.test(tex[i - 1]) && (best < 0 || Math.abs(i - mid) < Math.abs(best - mid))) best = i;
    }
    if (best < 0) return null;
    const a = tex.slice(0, best).trim(), b = tex.slice(best).trim();
    return a && b.length > 1 ? [a, b] : null;
  }
  // Zu breite Formeln umbrechen bzw. verkleinern, statt seitlich scrollen zu lassen
  function fitMath(root) {
    if (!root) return;
    root.querySelectorAll('.tex-line, .gloss dt').forEach((el) => {
      el.style.fontSize = '';
      const avail = el.clientWidth, need = el.scrollWidth;
      if (!(avail > 0 && need > avail + 1)) return;
      const halves = need / avail > 1.35 && el.dataset.tex && !el.dataset.split && window.katex ? splitMiddle(el.dataset.tex) : null;
      if (halves) {
        const lines = halves.map((x) => texLine(x, true));
        el.replaceWith(...lines);
        lines.forEach((l) => {
          annotateVars(l);
          const n = l.scrollWidth, a = l.clientWidth;
          if (n > a + 1) l.style.fontSize = Math.max(55, Math.floor((a / n) * 100)) + '%';
        });
        return;
      }
      el.style.fontSize = Math.max(55, Math.floor((avail / need) * 100)) + '%';
    });
  }
  function annotateVars(root) {
    const vars = G.vars;
    if (!vars) return;
    const words = Object.keys(vars).filter((k) => !/[_^]/.test(k) && [...k].length > 1).sort((a, b) => b.length - a.length);
    const txt = (n) => (n ? n.textContent.replace(/\s+/g, '') : '');
    const tag = (el, key, base, idx) => {
      el.classList.add('var');
      el.dataset.var = key;
      el.dataset.base = base;
      if (idx) el.dataset.idx = idx;
      el.addEventListener('mouseenter', () => showVarTip(el));
      el.addEventListener('mouseleave', hideVarTip);
      el.addEventListener('click', (e) => { e.stopPropagation(); showVarTip(el); }); // Antippen zeigt immer; schliessen durch Tippen daneben
    };
    const walk = (node) => {
      const kids = [...node.children];
      // Nur in Zeilen-Containern bilden Nachbarn eine Buchstabenfolge; in mfrac, mroot usw. sind es getrennte Teile (D/V)
      const seq = /^(math|semantics|mrow|mstyle|mtd|mpadded)$/.test(node.localName);
      for (let i = 0; i < kids.length; i++) {
        const k = kids[i];
        const tn = k.localName;
        if (tn === 'annotation' || tn === 'mtext') continue;
        if (tn === 'msub' || tn === 'msup' || tn === 'msubsup') {
          const base = txt(k.children[0]), ex = txt(k.children[1]);
          const full = base + (tn === 'msup' ? '^' : '_') + ex;
          if (vars[full]) { tag(k, full, base, (tn === 'msup' ? '^' : '_') + ex); continue; }
          if (vars[base]) { tag(k, base, base, (tn === 'msup' ? '^' : '_') + ex); continue; }
          walk(k);
          continue;
        }
        if (tn === 'mi') {
          // Mehrbuchstabige Kürzel (NPV, WACC, Capex …) bestehen aus einzelnen <mi>: ganze Buchstabenfolge betrachten
          const letter = (x) => x && x.localName === 'mi' && /^[A-Za-zΔ]$/.test(txt(x));
          let n = 0;
          while (letter(kids[i + n]) && (seq || n === 0)) n++;
          const tail = seq ? kids[i + n] : null;
          if (tail && /^(msub|msup|msubsup)$/.test(tail.localName) && letter(tail.children[0])) {
            const run = kids.slice(i, i + n), word = run.map(txt).join('') + txt(tail.children[0]);
            if (vars[word]) {
              const row = document.createElementNS(MML, 'mrow');
              k.before(row);
              run.forEach((x) => row.append(x));
              row.append(tail);
              const sep = tail.localName === 'msup' ? '^' : '_';
              tag(row, word, word, sep + txt(tail.children[1]));
              i += n;
              continue;
            }
          }
          if (n >= 2) {
            const run = kids.slice(i, i + n), word = run.map(txt).join('');
            if (vars[word]) {
              const row = document.createElementNS(MML, 'mrow');
              k.before(row);
              run.forEach((x) => row.append(x));
              tag(row, word, word);
            }
            i += n - 1; // unbekanntes Kürzel (z. B. IRR, EAC): nicht Buchstabe für Buchstabe deuten
            continue;
          }
          const t = txt(k);
          const nx = kids[i + 1];
          const isExpect = t === 'E' && nx && nx.localName === 'mo' && /^[\[(]$/.test(txt(nx)); // E[·] = Erwartungswert
          if (vars[t] && !isExpect) tag(k, t, t);
          continue;
        }
        if (k.children.length) walk(k);
      }
    };
    root.querySelectorAll('math').forEach((m) => {
      if (m.dataset.vars) return; // schon erklärt
      m.dataset.vars = '1';
      walk(m);
    });
  }
  let varTip = null, varTipFor = null;
  function showVarTip(el) {
    const info = G.vars && G.vars[el.dataset.var];
    if (!info) return;
    if (!varTip) { varTip = h('div', { id: 'var-tip', class: 'var-tip', role: 'tooltip' }); document.body.append(varTip); }
    const idx = el.dataset.idx || '';
    const sym = h('b', { class: 'var-sym' }, el.dataset.base, idx ? (idx[0] === '^' ? h('sup', {}, idx.slice(1)) : h('sub', {}, idx.slice(1))) : null);
    varTip.replaceChildren(sym, h('span', {}, T(info)));
    varTip.hidden = false;
    varTipFor = el;
    const r = el.getBoundingClientRect();
    const tw = Math.min(300, window.innerWidth - 24);
    varTip.style.maxWidth = tw + 'px';
    const left = Math.max(12, Math.min(r.left, window.innerWidth - tw - 12));
    const below = r.bottom + 8 + 80 < window.innerHeight;
    varTip.style.left = left + 'px';
    varTip.style.top = below ? r.bottom + 6 + 'px' : '';
    varTip.style.bottom = below ? '' : window.innerHeight - r.top + 6 + 'px';
  }
  function hideVarTip() { if (varTip) varTip.hidden = true; varTipFor = null; }
  document.addEventListener('scroll', hideVarTip, true);
  window.addEventListener('resize', () => fitMath(document.getElementById('drawer')));
  document.addEventListener('click', () => { if (varTipFor) hideVarTip(); });

  function formulaParts() {
    // Karten einmal aufbauen (KaTeX ist teuer), beim Tippen nur ein- und ausblenden
    const items = [];
    const list = h('div', { class: 'formula-list' });
    for (const c of G.chapters) {
      const head = h('div', { class: 'section-title', 'data-ch': c.id }, `${u('chapter')} ${c.nr}: ${T(c.title)}`);
      list.append(head);
      const sec = { head, rows: [] };
      for (const f of c.formulas || []) {
        const open = S.formulas.includes(f.id);
        const el = open
          ? h('div', { class: 'card formula' }, h('div', { class: 'row' }, h('strong', {}, T(f.title)), chipSlide(f)), f.tex ? varTexEl(f.tex) : null, f.note ? rich(f.note) : null)
          : h('div', { class: 'card formula locked' }, h('strong', {}, '???'), h('span', { class: 'muted' }, u('locked')));
        const loc2 = (x) => (x && typeof x === 'object' ? `${x.de} ${x.en}` : x || '');
        sec.rows.push({ el, open, text: normQ([loc2(f.title), loc2(f.note), f.tex, loc2(f.slide), loc2(c.title), `kapitel ${c.nr} chapter ${c.nr}`].join(' ')) });
        list.append(el);
      }
      items.push(sec);
    }
    annotateVars(list); // auch die Formeln in den Erklärtexten (MathML im Artifact)
    const info = h('p', { class: 'muted form-hits', 'aria-live': 'polite' });
    const empty = h('p', { class: 'muted', hidden: true }, u('formEmpty'));
    const filter = () => {
      const words = normQ(formQuery.trim()).split(/\s+/).filter(Boolean);
      let hits = 0, lockedHits = 0;
      for (const sec of items) {
        let any = false;
        for (const r of sec.rows) {
          const match = !words.length || words.every((w) => r.text.includes(w));
          const show = words.length ? match && r.open : true;
          if (words.length && match && !r.open) lockedHits++;
          if (show && words.length) hits++;
          r.el.hidden = !show;
          any = any || show;
        }
        sec.head.hidden = !any;
      }
      fitMath(list.isConnected ? list : null);
      info.textContent = words.length ? u('formHits', hits, lockedHits) : '';
      info.hidden = !words.length;
      empty.hidden = !words.length || hits > 0;
    };
    const search = h('input', { type: 'search', id: 'form-search', class: 'gloss-search', placeholder: u('formSearch'), value: formQuery, autocomplete: 'off', 'aria-label': u('formSearch') });
    search.addEventListener('input', () => { formQuery = search.value; filter(); });
    filter();
    return [h('p', { class: 'muted', style: 'font-size:14px' }, u('bookDesc'), ' ', u('varHint')), search, info, empty, list];
  }
  function glossaryParts() {
    const list = h('div', { class: 'gloss-list' });
    const norm = (x) => String(x).toLowerCase().replace(/\\[a-z]+/g, (m) => m.slice(1)).replace(/[{}_^\\]/g, '');
    const render = () => {
      const q = norm(glossQuery.trim());
      const groups = [];
      for (const [cat, label] of G.glossaryCats || []) {
        const rows = (G.glossary || []).filter((e) => e.cat === cat && (!q || norm(e.sym + ' ' + e.de + ' ' + e.en).includes(q)));
        if (!rows.length) continue;
        groups.push(h('div', { class: 'section-title' }, T(label)));
        groups.push(h('dl', { class: 'gloss' }, ...rows.flatMap((e) => [
          h('dt', {}, ...(e.tex ? e.sym.split(/,\\ /).map((x) => texEl(x.trim(), false)) : [e.sym])),
          h('dd', {}, rich({ de: e.de, en: e.en })),
        ])));
      }
      list.replaceChildren(...(groups.length ? groups : [h('p', { class: 'muted' }, u('glossEmpty'))]));
    };
    const search = h('input', { type: 'search', id: 'gloss-search', class: 'gloss-search', placeholder: u('glossSearch'), value: glossQuery, autocomplete: 'off', 'aria-label': u('glossSearch') });
    search.addEventListener('input', () => { glossQuery = search.value; render(); });
    render();
    return [h('p', { class: 'muted', style: 'font-size:14px' }, u('glossDesc')), search, list];
  }
  /* ---------- Annahmen ---------- */
  let asmQuery = '', asmPick = 0;
  function assumeParts() {
    const norm = (x) => T(x || '').toLowerCase().replace(/[$\\{}_^*]/g, '');
    const list = h('div', { class: 'asm-list' });
    const render = () => {
      const q = asmQuery.trim().toLowerCase();
      const out = G.assumptions.flatMap((g) => {
        const rows = g.rows.filter((r) => !q || norm(g.title).includes(q) || [r.a, r.so, r.cue, r.not].some((x) => norm(x).includes(q)));
        return rows.length ? [h('div', { class: 'section-title' }, T(g.title)), ...rows.map((r) => h('details', { class: 'asm', open: !!q },
          h('summary', {}, rich(r.a)),
          h('div', { class: 'asm-body' }, r.tex ? texEl(r.tex) : null,
            h('dl', {}, ...[['asmSo', r.so], ['asmCue', r.cue], ['asmNot', r.not]].filter((x) => x[1]).flatMap(([k, x]) => [h('dt', {}, u(k)), h('dd', {}, rich(x))])),
            h('p', { class: 'muted asm-ref' }, T(r.ref)))))] : [];
      });
      list.replaceChildren(...(out.length ? out : [h('p', { class: 'muted' }, u('glossEmpty'))]));
    };
    // Weiche: Schuldpolitik wählen, alle Folgen sehen
    const sw = G.debtSwitch, res = h('div', { class: 'asm-switch-res', 'aria-live': 'polite' });
    const tabs = sw.map((o, i) => h('button', { class: 'onion-tab', onclick: () => choose(i) }, T(o.name)));
    const choose = (i) => {
      asmPick = i;
      tabs.forEach((b, k) => { b.classList.toggle('on', k === i); b.setAttribute('aria-pressed', k === i ? 'true' : 'false'); });
      res.replaceChildren(rich(sw[i].why), h('dl', {}, ...sw[i].facts.flatMap(([k, x]) => [h('dt', {}, T(k)), h('dd', {}, rich(x))])));
    };
    choose(asmPick);
    const search = h('input', { type: 'search', class: 'gloss-search', placeholder: u('asmSearch'), value: asmQuery, autocomplete: 'off', 'aria-label': u('asmSearch') });
    search.addEventListener('input', () => { asmQuery = search.value; render(); });
    render();
    return [h('section', { class: 'asm-switch' }, h('h3', {}, u('asmSwitch')), h('p', { class: 'muted' }, u('asmSwitchSub')), h('div', { class: 'onion-tabs' }, ...tabs), res), search, list];
  }
  function annahmen() {
    view = annahmen; viewCh = null; askCtx = null;
    show(h('button', { class: 'btn ghost small back', onclick: home }, u('back')),
      h('div', { class: 'chapter-head' }, h('h1', {}, u('asm')), h('p', { class: 'muted' }, u('asmIntro'))),
      ...assumeParts());
  }
  function renderFormelbuch(fresh) {
    const old = document.getElementById('drawer');
    const reuse = old && !old.classList.contains('closing') && !fresh;
    removeDrawer();
    const tab = (id, label) => h('button', { class: 'drawer-tab' + (drawerTab === id ? ' active' : ''), role: 'tab', 'aria-selected': drawerTab === id ? 'true' : 'false', onclick: () => {
      if (drawerTab === id) return;
      if (id !== 'ask') { try { localStorage.setItem('cfo-sim-drawer-tab', id); } catch (e) { /* egal */ } }
      openDrawer(id);
    } }, label);
    const drawer = h('aside', { id: 'drawer', class: 'drawer' + (drawerTab === 'ask' ? ' is-ask' : ''), role: 'dialog', 'aria-label': u('bookTitle') },
      h('div', { class: 'drawer-head' },
        h('div', { class: 'drawer-tabs', role: 'tablist' }, tab('formulas', u('bookTitle')), tab('glossary', u('glossTitle')), G.assumptions ? tab('assume', u('asmTab')) : null, chat.available ? tab('ask', u('askTab')) : null),
        h('button', { class: 'drawer-close', onclick: closeFormelbuch, title: u('close'), 'aria-label': u('close') }, '✕')),
      ...(drawerTab === 'glossary' ? glossaryParts() : drawerTab === 'assume' ? assumeParts() : drawerTab === 'ask' ? askParts() : formulaParts()));
    const bg = h('div', { id: 'drawer-bg', class: 'drawer-bg', onclick: closeFormelbuch });
    if (old && !old.classList.contains('closing')) bg.style.animation = drawer.style.animation = 'none'; // Neuaufbau ohne erneutes Einfahren
    document.body.append(bg, drawer);
    fitMath(drawer);
    drawer.scrollTop = reuse ? old.scrollTop : savedScroll(drawerTab, drawer);
    document.getElementById('nav-formeln').classList.add('active');
  }


  /* ---------- Einstellungen & Spielstand ---------- */
  function menu() {
    view = menu; viewCh = null;
    const langRow = h('div', { class: 'row' }, h('span', {}, u('language') + ':'),
      ...[['de', 'Deutsch'], ['en', 'English']].map(([l, n]) => h('button', { class: 'btn small' + (LANG === l ? '' : ' ghost'), onclick: () => setLang(l) }, n)));
    if (!S) return show(h('button', { class: 'btn ghost small back', onclick: home }, u('back')), h('div', { class: 'card' }, h('h2', {}, u('menuTitle')), langRow));
    const file = h('input', { type: 'file', id: 'save-file', accept: 'application/json,text/plain,.json,.txt', hidden: true });
    file.addEventListener('change', async () => { const f = file.files[0]; if (f) loadText(await f.text()); });
    const box = h('div', { class: 'savebox' });
    const showExport = () => {
      const ta = h('textarea', { id: 'save-export', readonly: true, rows: 4 }, JSON.stringify(S));
      const copy = h('button', { class: 'btn small', onclick: async () => {
        try { await navigator.clipboard.writeText(ta.value); toast(u('copied')); } catch (e) { ta.focus(); ta.select(); toast(u('copyManual')); }
      } }, u('copy'));
      box.replaceChildren(h('p', { class: 'muted', style: 'font-size:14px' }, u('exportHelp')), ta, h('div', { class: 'actions' }, copy));
      ta.focus(); ta.select();
    };
    const showImport = () => {
      const ta = h('textarea', { id: 'save-import', rows: 4, placeholder: u('importPh') });
      box.replaceChildren(h('p', { class: 'muted', style: 'font-size:14px' }, u('importHelp')), ta,
        h('div', { class: 'actions' }, h('button', { class: 'btn small', onclick: () => loadText(ta.value) }, u('load')), h('button', { class: 'btn ghost small', onclick: () => file.click() }, u('fromFile'))));
      ta.focus();
    };
    const resetBox = h('div', { class: 'actions' });
    const askReset = () => resetBox.replaceChildren(
      h('p', { style: 'width:100%' }, u('confirmReset')),
      h('button', { class: 'btn small danger', onclick: () => { removeDrawer(); S = null; try { localStorage.removeItem(SAVE_KEY); } catch (e) { /* egal */ } renderKpis(); home(); } }, u('resetYes')),
      h('button', { class: 'btn ghost small', onclick: () => resetBox.replaceChildren(resetBtn) }, u('cancel')));
    const resetBtn = h('button', { class: 'btn ghost', onclick: askReset }, u('reset'));
    resetBox.append(resetBtn);
    const name = h('input', { type: 'text', id: 'player-name', value: S.player, maxlength: 24, style: 'padding:7px 10px;border:1px solid var(--border);border-radius:8px;background:var(--bg)' });
    show(h('button', { class: 'btn ghost small back', onclick: home }, u('back')),
      h('div', { class: 'card' }, h('h2', {}, u('menuTitle')), langRow,
        h('p', { class: 'muted', style: 'margin-top:14px' }, u('saveDesc')),
        h('div', { class: 'row' }, h('button', { class: 'btn', onclick: showExport }, u('exp')), h('button', { class: 'btn ghost', onclick: showImport }, u('imp')), file),
        box,
        h('div', { class: 'row', style: 'margin-top:14px' }, h('span', {}, u('name')), name, h('button', { class: 'btn ghost small', onclick: () => { S.player = name.value.trim(); save(); toast(u('saved')); } }, u('save'))),
        (() => { const b = h('button', { class: 'btn small' + (glossOn() ? '' : ' ghost'), onclick: () => { S.noGloss = glossOn(); save(); b.textContent = glossOn() ? u('glossOnL') : u('glossOffL'); b.classList.toggle('ghost', !glossOn()); } }, glossOn() ? u('glossOnL') : u('glossOffL'));
          return h('div', { class: 'row', style: 'margin-top:14px' }, h('span', { class: 'gloss-opt' }, rich(u('glossOpt'))), b); })(),
        (() => { const b = h('button', { class: 'btn small' + (stage('sound') ? '' : ' ghost'), onclick: () => { const on = stage('sound', !stage('sound')); b.textContent = on ? u('glossOnL') : u('glossOffL'); b.classList.toggle('ghost', !on); } }, stage('sound') ? u('glossOnL') : u('glossOffL'));
          return h('div', { class: 'row', style: 'margin-top:14px' }, h('span', {}, u('soundOpt')), b); })()),
      h('div', { class: 'card' }, h('h3', {}, u('stats')), rich(u('statsLine', S.stats))),
      h('div', { class: 'card' }, h('h3', {}, u('resetTitle')), resetBox));
  }

  /* ---------- Start ---------- */
  function boot() {
    S = load();
    syncFormulas();
    document.documentElement.lang = LANG;
    document.getElementById('nav-home').onclick = home;
    document.getElementById('nav-formeln').onclick = formelbuch;
    document.getElementById('nav-menu').onclick = menu;
    const askNav = document.getElementById('nav-ask');
    if (askNav) askNav.onclick = () => (drawerOpen() && drawerTab === 'ask' ? closeFormelbuch() : openDrawer('ask'));
    getSample().then((smp) => {
      chat.available = !!smp;
      document.documentElement.classList.toggle('can-ask', chat.available);
      if (drawerOpen()) renderFormelbuch();
    });
    window.addEventListener('resize', () => { const tp = document.getElementById('top'); if (tp) document.documentElement.style.setProperty('--top-h', tp.offsetHeight + 'px'); });
    document.addEventListener('keydown', (e) => {
      if (!reelNav || drawerOpen() || /^(INPUT|TEXTAREA|SELECT)$/.test((e.target && e.target.tagName) || '')) return;
      if (['ArrowDown', 'PageDown', 'j'].includes(e.key)) { e.preventDefault(); reelNav(1); }
      else if (['ArrowUp', 'PageUp', 'k'].includes(e.key)) { e.preventDefault(); reelNav(-1); }
      else if (e.key === 'ArrowLeft' && reelAct && !e.repeat) { e.preventDefault(); reelAct('like'); }
      else if (e.key === 'ArrowRight' && reelAct && !e.repeat) { e.preventDefault(); reelAct('save'); }
    });
    document.addEventListener('keydown', (e) => { if (e.key !== 'Escape') return; if (drawerOpen()) closeFormelbuch(); else closeCareer(); });
    // A/B/C oder 1/2/3 wählt eine Antwort der offenen Frage
    document.addEventListener('keydown', (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey || e.repeat || drawerOpen() || careerEl || /^(INPUT|TEXTAREA|SELECT)$/.test((e.target && e.target.tagName) || '')) return;
      const i = /^[1-9]$/.test(e.key) ? e.key - 1 : /^[a-h]$/i.test(e.key) ? e.key.toLowerCase().charCodeAt(0) - 97 : -1;
      const box = i >= 0 && [...document.querySelectorAll('.log .box:not(.done) .opts')].pop();
      if (box && box.children[i]) box.children[i].click();
    });
    document.getElementById('nav-lang').onclick = () => setLang(LANG === 'de' ? 'en' : 'de');
    renderTop();
    home();
    arrive();
    window.addEventListener('hashchange', arrive);
    // KaTeX lädt per defer: Formeln, die vorher gerendert wurden, nachträglich setzen
    window.addEventListener('load', () => {
      document.querySelectorAll('.tex[data-pending]').forEach((el) => {
        try { window.katex.render(el.dataset.pending, el, { displayMode: true, throwOnError: false, output: KOUT }); delete el.dataset.pending; } catch (e) { /* bleibt Text */ }
      });
      document.querySelectorAll('.rich').forEach(typeset);
    });
  }
})();
