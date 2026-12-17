// Chainbreaker subclass: quits, clean days, urges, slips and milestones.
// ===== Chainbreaker: quits, clean days, urges, slips and milestones =====
const QPRE = {
  nicotine: { n: 'Nicotine', r: '10 slow breaths, then a 5-minute walk', c: 8 },
  alcohol: { n: 'Alcohol', r: 'Seltzer with lime and a walk', c: 12, warn: 1 },
  weed: { n: 'Weed', r: 'An evening walk and a hot shower', c: 10 },
  gambling: { n: 'Gambling', r: 'Move the bet money straight to savings', c: 20 },
  porn: { n: 'Porn', r: 'Leave the room and do 20 push-ups', c: 0 },
  social: { n: 'Social media', r: 'Read 10 pages instead', c: 0 },
  junk: { n: 'Junk food', r: 'Fruit and a big glass of water', c: 6 },
  energy: { n: 'Energy drinks and soda', r: 'Cold water and a 5-minute walk', c: 4 },
  drugs: { n: 'Pills or other drugs', r: 'Call or text your support person', c: 0, warn: 1 },
  other: { n: '', r: '', c: 0 },
};
const QTRIG = ['Stress', 'Boredom', 'Tired', 'Lonely', 'Social', 'After meals', 'Phone or apps', 'Payday', 'Other'];
const QMILE = [
  [1, 50],
  [3, 100],
  [7, 250],
  [14, 400],
  [30, 800],
  [60, 1200],
  [90, 2000],
  [180, 3500],
  [365, 6000],
];
const quitsOn = () => (subOn() ? (S.quits || []).filter((q) => !q.off) : []);
const cleanDays = (q, d) => Math.max(0, diffDays(q.since, d || S.day));
const qNext = (q) => {
  const c = cleanDays(q);
  return QMILE.find(([m]) => m > c) || null;
};
const qSaved = (q) => Math.round(((q.banked || 0) + cleanDays(q)) * (+q.cost || 0));
const qSlipToday = (q) => (q.slips || []).includes(S.day);
const qUrges = (q) => (S.urges || []).filter((u) => u.q === q.id).length;
const fmtD = (d) => pd(d).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
// Milestones: each one pays once per quit, the first time you reach it.
function quitTick() {
  for (const q of quitsOn()) {
    const c = cleanDays(q);
    q.mile = q.mile || [];
    for (const [m, xp] of QMILE)
      if (c >= m && !q.mile.includes(m)) {
        q.mile.push(m);
        const g = Math.round(xp / 5);
        gainXP(xp, 'breaker');
        S.gold += g;
        log('Chain broken: ' + m + ' day' + (m > 1 ? 's' : '') + ' free of ' + q.name);
        const lines = ['+' + xp.toLocaleString() + ' XP, +' + g.toLocaleString() + ' gold.'];
        const t = m >= 90 ? 'free90' : m >= 30 ? 'ironwill' : m >= 7 ? 'unshackled' : null;
        if (t && !S.titles.includes(t)) {
          S.titles.push(t);
          lines.push('Title earned: ' + TITLES[t].n + ' (' + TITLES[t].d + ').');
        }
        if (!quiet)
          notify({
            head: 'Chainbreaker',
            title: m + ' day' + (m > 1 ? 's' : '') + ' free',
            lv: {},
            lines: [q.name + ': ' + m + ' day' + (m > 1 ? 's' : '') + ' clean.'].concat(lines),
          });
      }
    q.best = Math.max(q.best || 0, c);
  }
}
function chainsHTML() {
  const L = quitsOn();
  if (!subOn()) return '';
  const card = (q) => {
    const c = cleanDays(q),
      nx = qNext(q),
      prev = [...QMILE].reverse().find(([m]) => m <= c),
      from = prev ? prev[0] : 0,
      p = nx ? (c - from) / (nx[0] - from) : 1,
      sv = qSaved(q),
      u = qUrges(q);
    return (
      '<div class="chq"><div class="chq-h"><b>' +
      esc(q.name) +
      '</b><span class="meta">Free since ' +
      fmtD(q.since) +
      '</span></div>' +
      '<div class="chq-n"><b>' +
      c +
      '</b><span>day' +
      (c === 1 ? '' : 's') +
      ' free</span>' +
      (qSlipToday(q) ? '<em>Logged honestly today</em>' : '') +
      '</div>' +
      '<div class="bar seg"><i style="width:' +
      Math.round(p * 100) +
      '%"></i></div>' +
      '<div class="meta chq-m">' +
      [
        nx ? 'Next: ' + nx[0] + ' day' + (nx[0] === 1 ? '' : 's') : 'Every milestone reached',
        'Best ' + Math.max(q.best || 0, c) + ' days',
        sv ? money(sv) + ' saved' : '',
        u + ' urge' + (u === 1 ? '' : 's') + ' beaten',
      ]
        .filter(Boolean)
        .join(' · ') +
      '</div>' +
      (q.rep ? '<div class="chq-r"><span class="meta">Instead:</span> ' + esc(q.rep) + '</div>' : '') +
      '<div class="row" style="gap:6px;margin-top:10px"><button class="btn" data-a="qurge" data-id="' +
      q.id +
      '">Beat an urge</button><button class="ghost dang" data-a="qslip" data-id="' +
      q.id +
      '">I slipped</button><button class="ghost" data-a="qedit" data-id="' +
      q.id +
      '">Edit</button></div></div>'
    );
  };
  const tr = {};
  for (const x of [...(S.urges || []), ...(S.slipLog || [])])
    if (x.t && diffDays(x.d, S.day) < 7) tr[x.t] = (tr[x.t] || 0) + 1;
  const top = Object.entries(tr).sort((a, b) => b[1] - a[1])[0];
  return (
    '<div class="chains"><div class="chh"><span><span class="sec" style="margin:0;display:inline">[ Chains ]</span> ' +
    qTag('breaker') +
    '</span><button class="ghost" data-a="qsup">Need support</button></div>' +
    (L.length ? L.map(card).join('') : '<p class="meta" style="margin:0 0 10px">No chains yet.</p>') +
    (top
      ? '<p class="meta" style="margin:8px 0 0">Top trigger this week: <b style="color:var(--ink)">' +
        esc(top[0]) +
        '</b> (' +
        top[1] +
        ')</p>'
      : '') +
    '<div class="row" style="margin-top:10px"><button class="ghost" data-a="qadd">' +
    (L.length ? 'Add another quit' : 'Add something to quit') +
    '</button></div></div>'
  );
}
// ---- sheets ----
let qDraft = null,
  qTimer = 0;
function qSheet(id) {
  const q = id ? (S.quits || []).find((x) => x.id === id) : null;
  if (!qDraft)
    qDraft = q
      ? { ...q }
      : { id: '', pre: 'nicotine', name: QPRE.nicotine.n, since: S.day, cost: QPRE.nicotine.c, rep: QPRE.nicotine.r };
  const d = qDraft,
    pre = QPRE[d.pre] || QPRE.other;
  sheetId = null;
  $('shh').textContent = 'Chainbreaker';
  $('shb').innerHTML =
    '<h3>' +
    (d.id ? 'Edit quit' : 'What are you quitting?') +
    '</h3>' +
    '<div class="row" style="gap:6px;margin-bottom:12px">' +
    Object.keys(QPRE)
      .map(
        (k) =>
          '<button class="jp' +
          (d.pre === k ? ' cur' : '') +
          '" data-a="qpre" data-id="' +
          k +
          '" aria-pressed="' +
          (d.pre === k) +
          '">' +
          (QPRE[k].n || 'Something else') +
          '</button>',
      )
      .join('') +
    '</div>' +
    (pre.warn
      ? '<div class="qwarn" role="alert"><b>Talk to a doctor first.</b> Stopping alcohol, benzodiazepines, opioids or some other drugs suddenly can cause dangerous withdrawal. A doctor can help you quit safely. In the US, SAMHSA’s free helpline is <a href="tel:18006624357">1-800-662-4357</a>, any time.</div>'
      : '') +
    '<form id="qform" class="form" style="grid-template-columns:minmax(0,1fr)">' +
    '<label class="meta" style="display:grid;gap:4px">Name<input name="n" type="text" maxlength="40" required value="' +
    esc(d.name || '') +
    '" placeholder="What you are quitting"></label>' +
    '<label class="meta" style="display:grid;gap:4px">Free since<input name="s" type="date" max="' +
    S.day +
    '" value="' +
    esc(d.since) +
    '"></label>' +
    '<label class="meta" style="display:grid;gap:4px">What it cost you per day ($)<input name="c" type="number" min="0" max="1000" step="0.5" inputmode="decimal" value="' +
    (d.cost ?? '') +
    '"></label>' +
    '<label class="meta" style="display:grid;gap:4px">Replacement habit<input name="r" type="text" maxlength="80" value="' +
    esc(d.rep || '') +
    '" placeholder="What you do instead when the urge hits"></label>' +
    '<div class="row"><button class="btn">' +
    (d.id ? 'Save' : 'Break this chain') +
    '</button>' +
    (d.id ? '<button type="button" class="ghost dang" data-a="qdel" data-id="' + d.id + '">Remove</button>' : '') +
    '<button type="button" class="ghost" data-a="qcancel">Cancel</button></div></form>';
  $('sheet').hidden = false;
}
function qUrgeSheet(id, trig, run) {
  const q = (S.quits || []).find((x) => x.id === id);
  if (!q) return;
  sheetId = null;
  $('shh').textContent = 'Urge';
  $('shb').innerHTML =
    '<h3>An urge for ' +
    esc(q.name) +
    '</h3><p class="meta" style="margin:0 0 6px">What set it off?</p><div class="row" style="gap:6px;margin-bottom:12px">' +
    QTRIG.map(
      (t) =>
        '<button class="jp' +
        (trig === t ? ' cur' : '') +
        '" data-a="qtrig" data-id="' +
        q.id +
        '|' +
        t +
        '|u" aria-pressed="' +
        (trig === t) +
        '">' +
        t +
        '</button>',
    ).join('') +
    '</div>' +
    (q.rep
      ? '<div class="chq-r" style="margin-bottom:12px"><span class="meta">Do this instead:</span> ' +
        esc(q.rep) +
        '</div>'
      : '') +
    '<div class="utimer" id="uT"' +
    (run ? '' : ' hidden') +
    '><b id="uTn">10:00</b><span class="meta">Urges peak and fade. Ride it out.</span></div>' +
    '<div class="row" style="gap:6px"><button class="btn" data-a="qbeat" data-id="' +
    q.id +
    '|' +
    (trig || '') +
    '">I beat it</button>' +
    (run
      ? ''
      : '<button class="ghost" data-a="qride" data-id="' +
        q.id +
        '|' +
        (trig || '') +
        '">Start a 10-minute timer</button>') +
    '<button class="ghost" data-a="qcancel">Cancel</button></div>';
  $('sheet').hidden = false;
}
function qSlipSheet(id, trig) {
  const q = (S.quits || []).find((x) => x.id === id);
  if (!q) return;
  sheetId = null;
  $('shh').textContent = 'Slip';
  $('shb').innerHTML =
    '<h3>Log a slip: ' +
    esc(q.name) +
    '</h3><p class="meta" style="margin:0 0 10px">Your counter starts again from today. Your best streak, milestones and rank stay, and logging it honestly earns XP.</p>' +
    '<p class="meta" style="margin:0 0 6px">What set it off?</p><div class="row" style="gap:6px;margin-bottom:12px">' +
    QTRIG.map(
      (t) =>
        '<button class="jp' +
        (trig === t ? ' cur' : '') +
        '" data-a="qtrig" data-id="' +
        q.id +
        '|' +
        t +
        '|s" aria-pressed="' +
        (trig === t) +
        '">' +
        t +
        '</button>',
    ).join('') +
    '</div>' +
    '<div class="row" style="gap:6px"><button class="btn" data-a="qslipok" data-id="' +
    q.id +
    '|' +
    (trig || '') +
    '">Log it and start again</button><button class="ghost" data-a="qcancel">Cancel</button></div>';
  $('sheet').hidden = false;
}
function qSupport() {
  notify({
    head: 'Support',
    title: 'You don’t have to do this alone',
    lines: [],
    html: '<div class="qsup"><a class="btn" href="tel:18006624357">Call SAMHSA: 1-800-662-4357</a><p class="meta">Free, confidential help for substance use, 24/7, in the US. They can point you to treatment and support groups near you.</p><a class="ghost" href="tel:988">Call 988</a> <a class="ghost" href="sms:988">Text 988</a><p class="meta">If you are in crisis or thinking about harming yourself, call or text 988, the Suicide and Crisis Lifeline in the US. In an emergency, call 911.</p><p class="meta">Quitting alcohol, benzodiazepines or opioids suddenly can be dangerous. A doctor can help you quit safely.</p></div>',
  });
}
function qBeat(id, trig) {
  const q = (S.quits || []).find((x) => x.id === id);
  if (!q) return;
  clearInterval(qTimer);
  S.urges = S.urges || [];
  S.urges.push({ d: S.day, q: id, t: trig || '' });
  if (S.urges.length > 400) S.urges.shift();
  const xp = Math.round(20 * mult('dis') * (has('surf') ? 1.5 : 1)),
    g = Math.round(5 * goldMult());
  gainXP(xp, 'breaker');
  S.gold += g;
  log('Urge beaten: ' + q.name);
  closeSheet();
  toast('Urge beaten. +' + xp + ' XP');
  commit();
}
function qSlip(id, trig) {
  const q = (S.quits || []).find((x) => x.id === id);
  if (!q) return;
  const c = cleanDays(q);
  q.best = Math.max(q.best || 0, c);
  q.banked = (q.banked || 0) + c;
  q.since = S.day;
  (q.slips = q.slips || []).push(S.day);
  S.slipLog = S.slipLog || [];
  S.slipLog.push({ d: S.day, q: id, t: trig || '' });
  if (S.slipLog.length > 200) S.slipLog.shift();
  S.today.vals['clean_' + id] = 1;
  gainXP(15, 'breaker');
  log('Slip logged honestly: ' + q.name);
  closeSheet();
  notify({
    head: 'Chainbreaker',
    title: 'Logged. Start again.',
    lines: [
      'Your ' +
        q.name.toLowerCase() +
        ' counter starts again today. Your best of ' +
        q.best +
        ' days stays on your record.',
      'Honesty earns XP: +15.',
    ].concat(trig ? ['Trigger noted: ' + trig + '. Plan a swap for the next time it shows up.'] : []),
  });
  commit();
}
