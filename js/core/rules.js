// Rules: number limits, skills, sessions, daily quests and gates.
// ===== Realistic limits for every number the player can type =====
const CAP = {
  weight: [80, 600, 'Body weight', 'lb'],
  goalW: [80, 600, 'Goal weight', 'lb'],
  bench: [0, 800, 'Bench max', 'lb'],
  squat: [0, 1000, 'Squat max', 'lb'],
  dead: [0, 1100, 'Deadlift max', 'lb'],
  ohp: [0, 500, 'Overhead press max', 'lb'],
  push: [0, 200, 'Push-ups in one set', 'reps'],
  pull: [0, 100, 'Pull-ups in one set', 'reps'],
  mile: [225, 1800, 'Mile time', 'time'],
  k5: [750, 5400, '5K time', 'time'],
  sleepT: [5, 10, 'Sleep goal', 'hours'],
  income: [0, 1000000, 'Monthly take-home pay', '$'],
  fixed: [0, 1000000, 'Monthly fixed bills', '$'],
  saveRate: [0, 80, 'Savings goal', '%'],
  savings: [0, 100000000, 'Savings', '$'],
  debt: [0, 100000000, 'High-interest debt', '$'],
  credit: [300, 850, 'Credit score', 'points'],
};
const FCAP = {
  cform: { n: [1, 100000, 'Daily target', ''] },
  gform: { t: [1, 1000000, 'Gate target', ''], d: [3, 365, 'Days allowed', 'days'] },
  rform: { c: [1, 100000, 'Gold cost', 'gold'], u: [0, 100000, 'Real cost', '$'] },
};
const UCAP = {
  steps: [0, 100000, 'Steps', 'steps'],
  glasses: [0, 30, 'Water', 'glasses'],
  g: [0, 500, 'Protein', 'g'],
  hours: [0, 16, 'Sleep', 'hours'],
  min: [0, 600, 'Minutes', 'min'],
};
const DCAP = { cal: [0, 10000, 'Calories', 'kcal'], spend: [0, 100000, 'Spending today', '$'] };
const LCAP = { w: [0, 1200, 'Weight', 'lb'], bw: [0, 300, 'Added weight', 'lb'], r: [0, 100, 'Reps', 'reps'] };
const capFmt = (v, u) =>
  u === 'time'
    ? Math.floor(v / 60) + ':' + String(Math.round(v % 60)).padStart(2, '0')
    : u === '$'
      ? money(v)
      : u === '%'
        ? v + '%'
        : (+v).toLocaleString() + (u ? ' ' + u : '');
const capMsg = (c) => {
  const u = c[3],
    b = (v) => (u === 'time' || u === '$' || u === '%' ? capFmt(v, u) : (+v).toLocaleString());
  return (
    c[2] + ': enter ' + b(c[0]) + '–' + b(c[1]) + (u && u !== 'time' && u !== '$' && u !== '%' ? ' ' + u : '') + '.'
  );
};
const inCap = (c, v) => v == null || (v >= c[0] && v <= c[1]);
function qCap(q) {
  if (!q) return [0, 1000000, 'That value', ''];
  if (DCAP[q.kind]) return DCAP[q.kind];
  if (UCAP[q.unit]) return UCAP[q.unit];
  return [0, Math.min(1000000, Math.max(100, (q.target || 1) * 20)), q.t || 'That value', q.unit || ''];
}
function formCaps(f) {
  for (const el of f.elements) {
    if (!el.name || el.disabled || el.closest('[hidden]')) continue;
    const c = (FCAP[f.id] || {})[el.name] || (f.id === 'setupF' || f.id === 'mform' ? CAP[el.name] : null);
    if (!c) continue;
    const raw = (el.value || '').trim();
    if (!raw) continue;
    const v = c[3] === 'time' ? parseMile(raw) : num(raw);
    if (v == null)
      return { el, msg: c[3] === 'time' ? c[2] + ': use minutes and seconds, like 9:45.' : c[2] + ' needs a number.' };
    if (!inCap(c, v)) return { el, msg: capMsg(c) };
  }
  return null;
}
function capAttrs() {
  for (const f of document.querySelectorAll('#setupF,#mform,#cform,#gform,#rform'))
    for (const el of f.elements) {
      const c = (FCAP[f.id] || {})[el.name] || (f.id === 'setupF' || f.id === 'mform' ? CAP[el.name] : null);
      if (c && el.type === 'number') {
        el.min = c[0];
        el.max = c[1];
      }
    }
}
function migrate(s) {
  const f = fresh();
  if (!s || typeof s !== 'object') return f;
  if (s.v === 1) {
    for (const k of ['name', 'lvl', 'xp', 'gold', 'streak', 'best', 'total', 'log']) if (s[k] != null) f[k] = s[k];
    if (Array.isArray(s.rewards)) f.rewards = s.rewards.map((r) => ({ id: r.id, t: r.t, cost: r.cost, usd: 0 }));
    return f;
  }
  if (s.penSrc === undefined && s.penaltyText && s.penaltyText !== PEN) {
    s.penSrc = 'custom';
    s.penCustom = s.penaltyText;
  }
  if (!s.born) {
    const ks = Object.keys(s.hist || {}).sort();
    s.born = ks[0] || s.day || today();
  }
  for (const k in f) if (s[k] === undefined) s[k] = f[k];
  if (s.cskills && !s.cskills.breaker) s.cskills.breaker = [];
  if (s.cls === 'breaker') {
    s.cls = 'fighter';
    s.sub = { ...(s.sub || {}), breaker: true };
  }
  if (s.active && s.active.cls === 'breaker') s.active = null;
  if (s.meas)
    for (const k in s.meas)
      if (CAP[k] && Array.isArray(s.meas[k])) s.meas[k] = s.meas[k].filter((e) => e && inCap(CAP[k], +e.v));
  for (const k in f.sys) if (!s.sys[k]) s.sys[k] = f.sys[k];
  for (const k in f.meas) if (!s.meas[k]) s.meas[k] = [];
  if (!s.today || !s.today.vals) s.today = f.today;
  if (!s.today.lift) s.today.lift = {};
  if (!s.today.prs) s.today.prs = [];
  if (!s.lifts) s.lifts = {};
  for (const k in f.inv) if (s.inv[k] == null) s.inv[k] = 0;
  if (!s.cx || !Object.keys(s.cx).length) {
    s.cx = {};
    if (s.cls) s.cx[s.cls] = { lvl: s.lvl, xp: s.xp };
  }
  if (!s.tiers || !Object.keys(s.tiers).length) {
    s.tiers = {};
    if (s.cls && s.tier) s.tiers[s.cls] = s.tier;
  }
  if (!s.promo || !Object.keys(s.promo).length) {
    s.promo = {};
    if (s.cls && s.promoOffered) s.promo[s.cls] = s.promoOffered;
  }
  if (!s.seen) s.seen = {};
  for (const g of s.gates || []) {
    if (g.line === 'Body') g.line = g.key === 'forge' ? 'monk' : g.key === 'road' ? 'ranger' : 'fighter';
    else if (g.line === 'Treasury') g.line = 'merchant';
  }
  if (s.sp && !Object.keys(s.csp || {}).length && s.cls) {
    s.csp = { [s.cls]: s.sp };
    s.sp = 0;
  }
  if (s.skills && s.skills.length && !Object.values(s.cskills || {}).some((a) => a.length)) {
    for (const id of s.skills) {
      const c = [s.cls, ...CLS].find((c) => c && CSK[c] && CSK[c].some((k) => k.id === id));
      if (c && !s.cskills[c].includes(id)) s.cskills[c].push(id);
    }
    s.skills = [];
  }
  if (s.active === undefined) s.active = null;
  return s;
}

let raw = null;
try {
  raw = JSON.parse(localStorage.getItem(KEY)) || JSON.parse(localStorage.getItem(OLD));
} catch (e) {}
const local = () => (raw ? JSON.parse(JSON.stringify(raw)) : fresh());
let S = migrate(local());
let ref = null,
  ready = false,
  busy = false,
  again = false,
  st = 0,
  touched = false,
  settled = false,
  quiet = false;
let allMeas = false,
  edit = false,
  undoFn = null,
  tt = 0,
  trc = null,
  mark = 1,
  rmark = 'E',
  gen = null,
  sample = null;
const queue = [];

const lat = (k) => {
  const a = S.meas[k];
  return a && a.length ? a[a.length - 1].v : null;
};
const has = (id) =>
  ((S.cskills && S.cskills[curCls()]) || []).includes(id) ||
  (subOn() && ((S.cskills && S.cskills.breaker) || []).includes(id));
function log(m) {
  S.log.unshift({ m, at: stamp() });
  if (S.log.length > 40) S.log.length = 40;
}

function gainXP(n, cls) {
  S.xp += n;
  while (S.xp >= need(S.lvl)) {
    S.xp -= need(S.lvl);
    S.lvl++;
  }
  const c = cls || curCls();
  if (CLASSES[c]) {
    const x = cxOf(c);
    x.xp += n;
    while (x.xp >= need(x.lvl)) {
      x.xp -= need(x.lvl);
      x.lvl++;
      S.csp[c] = (S.csp[c] || 0) + 1;
    }
  }
}
function loseXP(n, keep, cls) {
  S.xp -= n;
  if (!keep)
    while (S.xp < 0 && S.lvl > 1) {
      S.lvl--;
      S.xp += need(S.lvl);
    }
  if (S.xp < 0) S.xp = 0;
  const c = cls || curCls();
  if (CLASSES[c]) {
    const x = cxOf(c);
    x.xp -= n;
    if (!keep)
      while (x.xp < 0 && x.lvl > 1) {
        x.lvl--;
        x.xp += need(x.lvl);
        S.csp[c] = Math.max(0, (S.csp[c] || 0) - 1);
      }
    if (x.xp < 0) x.xp = 0;
  }
}
function mult(tag, sess) {
  let m = 1;
  const add = (o) => {
    if (o) m += (o[tag] || 0) + (o.all || 0);
  };
  const cc = curCls(),
    cm = CLASSES[cc] && CLASSES[cc].m,
    tf = 1 + 0.25 * tierOf(cc);
  if (cm) m += ((cm[tag] || 0) + (cm.all || 0)) * tf;
  add(TITLES[S.title] && TITLES[S.title].m);
  if (has('mom')) m += Math.min(0.3, S.streak * 0.02);
  if (has('hard') && sess) m += 0.25;
  if (has('sense') && tag === 'for') m += 0.25;
  if (has('pace') && tag === 'end') m += 0.25;
  if (has('still') && tag === 'dis') m += 0.25;
  if (S.today && S.today.boost && S.today.boost === cc && cm && cm[tag]) m += 0.5;
  if (S.today && S.today.boost === 'breaker' && subOn() && CLASSES.breaker.m[tag]) m += 0.5;
  if (typeof extSum === 'function') m = extSum('xpMult', m, tag, sess);
  if (S.today && S.today.potion) m *= 2;
  return S.penalty ? m * 0.5 : m;
}
function goldMult() {
  const cc = curCls(),
    c = CLASSES[cc],
    t = TITLES[S.title],
    tr = tierOf(cc);
  const m =
    (1 +
      ((c && c.m.gold) || 0) * (1 + 0.25 * tr) +
      0.05 * tr +
      ((t && t.m.gold) || 0) +
      (has('comp') ? 0.15 : 0) +
      (S.today && S.today.boost === 'merchant' && cc === 'merchant' ? 0.25 : 0) +
      (typeof extSum === 'function' ? extSum('goldMult', 0) : 0)) *
    (S.today && S.today.event === 'gold' ? 2 : 1);
  return S.penalty ? m * 0.5 : m;
}
function penFactor() {
  return (
    (has('iron') ? 0.5 : 1) *
    (TITLES[S.title] && TITLES[S.title].m.pen ? 0.5 : 1) *
    (typeof extProd === 'function' ? extProd('penMult') : 1)
  );
}
function flex() {
  const p = S.prof;
  if (!p || !p.income) return null;
  return Math.max(0, Math.round((p.income - (p.fixed || 0) - (p.income * (p.saveRate ?? 20)) / 100) / 30.4));
}

const gym = () => S.prof && S.prof.equip !== 'bw';
const weekOf = (date) => Math.floor(Math.max(0, diffDays(S.prof.start, date)) / 7) + 1;
function gymSession(date, key) {
  if (!key) return null;
  const wn = weekOf(date),
    w = ((wn - 1) % 5) + 1,
    dl = w === 5,
    [name, list] = DAYS[key];
  return {
    type: 'G',
    gym: true,
    key,
    wn,
    w,
    dl,
    rir: RIR[w - 1],
    name,
    xp: 80,
    tag: 'str',
    ex: list.map(([k, s]) => {
      const k2 = X[S.swap[k]] ? S.swap[k] : k;
      return { k: k2, orig: k, ...X[k2], sets: dl ? Math.ceil(s / 2) : s };
    }),
  };
}
const rnd = (x, inc) => {
  const s = inc === 2.5 ? 2.5 : 5;
  return Math.max(s, Math.round(x / s) * s);
};
function lastLog(k) {
  const h = (S.lifts[k] || []).filter((e) => e.d < S.day && e.r.some((x) => x > 0));
  return h.length ? h[h.length - 1] : null;
}
function suggest(e, dl) {
  if (e.bw) return { w: null, why: 'Bodyweight. When you hit ' + e.hi + ' on every set, hold a dumbbell.' };
  const h = (S.lifts[e.k] || []).filter((x) => x.d < S.day && x.w && x.r.some((r) => r > 0)),
    l = h[h.length - 1];
  if (l) {
    const done = l.r.filter((x) => x > 0);
    if (dl) return { w: l.w, why: 'Deload: same weight, easy reps.' };
    if (done.length >= e.sets && done.every((x) => x >= e.hi))
      return { w: l.w + e.inc, up: 1, why: '+' + e.inc + ' lb: you hit ' + e.hi + ' on every set last time.' };
    const p = h[h.length - 2],
      miss = (x) => x && x.r.filter((r) => r > 0).some((r) => r < e.lo);
    if (miss(l) && miss(p) && p.w === l.w)
      return { w: rnd(l.w * 0.9, e.inc), why: '−10%: you missed the range twice. Rebuild from here.' };
    return { w: l.w, why: 'Same weight. Beat last time’s reps, aiming for ' + e.hi + ' on every set.' };
  }
  if (e.base && lat(e.base))
    return { w: rnd(lat(e.base) * e.pct, e.inc), why: 'Starting weight from your ' + LIFTN[e.base] + ' max.' };
  return { w: null, why: 'First time: pick a weight you could lift about ' + (e.hi + 2) + ' times.' };
}
function recordLift(k) {
  const L = S.today.lift[k];
  if (!L) return;
  const a = S.lifts[k] || (S.lifts[k] = []),
    e = { d: S.day, w: L.w, r: (L.r || []).map((x) => x || 0) };
  if (a.length && a[a.length - 1].d === S.day) a[a.length - 1] = e;
  else a.push(e);
  if (a.length > 12) a.shift();
  const prs = S.today.prs || (S.today.prs = []),
    m = X[k] && X[k].main;
  if (m && L.w) {
    let b = 0;
    for (const r of e.r) if (r > 0 && r <= 12) b = Math.max(b, L.w * (1 + r / 30));
    b = Math.round(b);
    const old = lat(m);
    if (b > (old || 0)) {
      logMeas({ [m]: b });
      if (old && !prs.includes(m)) {
        prs.push(m);
        log('New record: ' + X[k].n + ' est. max ' + b + ' lb');
        notify({
          head: 'Record',
          title: 'New personal record',
          lines: [
            X[k].n + ': estimated max ' + old + ' → ' + b + ' lb.',
            'Logged from ' + L.w + ' lb for ' + Math.max(...e.r) + ' reps.',
          ],
        });
      }
    }
  } else if (L.w && e.r.some((r) => r >= 1)) {
    const best = Math.max(
      0,
      ...a
        .slice(0, -1)
        .filter((x) => x.r.some((r) => r > 0))
        .map((x) => x.w || 0),
    );
    if (best > 0 && L.w > best && !prs.includes(k)) {
      prs.push(k);
      log('PR: ' + X[k].n + ' ' + L.w + ' lb');
      toast('New PR: ' + L.w + ' lb on ' + X[k].n);
    }
  }
}
const PLANS = {
  ranger: { 1: 'C', 2: 'RI', 3: 'W', 4: 'C', 5: null, 6: 'L', 0: null },
  monk: { 1: 'Y', 2: 'W', 3: 'Y', 4: 'W', 5: 'Y', 6: 'W', 0: null },
  merchant: { 1: 'MR', 2: null, 3: 'MC', 4: null, 5: 'MI', 6: null, 0: null },
  breaker: {},
};
const SESSCLS = (c) => (PLANS[c] ? c : 'fighter');
function session(date) {
  if (!S.prof) return null;
  const c = classOn(date),
    wd = dow(date);
  if (!PLANS[c]) {
    if (gym()) return gymSession(date, (SPLIT[S.prof.days || 5] || SPLIT[5])[wd]);
    return bwSession(date, { 1: 'A', 2: 'B', 3: null, 4: 'A', 5: 'B', 6: null, 0: null }[wd]);
  }
  const t = PLANS[c][wd];
  if (!t) return null;
  if (t[0] === 'F')
    return gym() ? gymSession(date, { FA: 'fbA', FB: 'fbB', FC: 'fbC' }[t]) : bwSession(date, t === 'FB' ? 'B' : 'A');
  return bwSession(date, t);
}
function bwSession(date, type) {
  if (!type) return null;
  const wn = Math.floor(Math.max(0, diffDays(S.prof.start, date)) / 7) + 1,
    w = ((wn - 1) % 4) + 1,
    dl = w === 4,
    g = dl ? 0 : w - 1,
    f = dl ? 0.7 : 1;
  const r = (x) => Math.max(1, Math.round(x * f));
  const P = lat('push') ?? 10,
    U = lat('pull') ?? 0,
    M = lat('mile'),
    fl = flex();
  let money = false;
  const base = (P >= 8 ? P : P + 6) * (1 + 0.05 * g);
  let name,
    xp = 60,
    tag = 'str',
    ex;
  if (type === 'A') {
    name = 'Push and legs';
    ex = [
      {
        n: P >= 8 ? 'Push-ups' : 'Incline push-ups (hands on a bench or counter)',
        sets: 5,
        reps: r(base * 0.6) + ' reps',
        cue: 'Body in one straight line, chest to a fist above the surface. Rest 90 s between sets.',
      },
      {
        n: 'Bodyweight squats',
        sets: 4,
        reps: r(15 + 3 * g) + ' reps',
        cue: 'Thighs at least parallel, heels down, 2 s on the way down.',
      },
      {
        n: 'Pike push-ups',
        sets: 3,
        reps: r(Math.max(4, base * 0.3)) + ' reps',
        cue: 'Hips high, lower the top of your head toward the floor.',
      },
      { n: 'Plank', sets: 3, reps: r(30 + 10 * g) + ' s', cue: 'Squeeze glutes, ribs down, don’t let hips sag.' },
      { n: 'Glute bridges', sets: 3, reps: r(15 + 2 * g) + ' reps', cue: 'Pause 1 s at the top.' },
    ];
  } else if (type === 'B') {
    name = 'Pull and core';
    ex = (
      U >= 3
        ? [
            {
              n: 'Pull-ups',
              sets: 5,
              reps: r(Math.max(1, U * 0.5 * (1 + 0.05 * g))) + ' reps',
              cue: 'Dead hang to chin over the bar. Rest 2 min.',
            },
          ]
        : [
            {
              n: 'Inverted rows (under a sturdy table or low bar)',
              sets: 4,
              reps: r(8 + 2 * g) + ' reps',
              cue: 'Body straight, pull your chest to the edge.',
            },
            {
              n: 'Negative pull-ups',
              sets: 3,
              reps: '3 slow lowers',
              cue: 'Jump or step to the top, lower yourself over 5 seconds.',
            },
          ]
    ).concat([
      { n: 'Reverse lunges', sets: 3, reps: r(10 + g) + ' each leg', cue: 'Back knee lightly touches the floor.' },
      { n: 'Hollow-body hold', sets: 3, reps: r(20 + 5 * g) + ' s', cue: 'Lower back pressed into the floor.' },
      { n: 'Burpees', sets: 3, reps: r(8 + 2 * g) + ' reps', cue: 'Steady pace, chest to floor each rep.' },
    ]);
  } else if (type === 'C') {
    xp = 50;
    tag = 'end';
    if (M == null || M > 720) {
      name = 'Run-walk intervals';
      ex = [
        { n: 'Warm-up walk', sets: 1, reps: '5 min', cue: 'Brisk pace.' },
        {
          n: 'Jog 1 min, then walk 90 s',
          sets: r(6 + 2 * g),
          reps: '1 round each',
          cue: 'Jog slow enough to breathe through your nose.',
        },
        { n: 'Cool-down walk', sets: 1, reps: '5 min', cue: '' },
      ];
    } else if (M > 540) {
      name = 'Easy run and strides';
      ex = [
        {
          n: 'Easy run',
          sets: 1,
          reps: r(20 + 3 * g) + ' min',
          cue: 'Conversational pace: you can speak full sentences.',
        },
        { n: 'Strides: 20 s fast, walk back', sets: 4, reps: '20 s', cue: 'Fast but relaxed, not a sprint.' },
      ];
    } else {
      name = 'Speed intervals';
      ex = [
        { n: 'Warm-up jog', sets: 1, reps: '10 min', cue: '' },
        {
          n: '400 m hard, 2 min easy jog',
          sets: Math.max(4, r(5 + g)),
          reps: '400 m',
          cue: 'Aim for an even pace across every rep.',
        },
        { n: 'Cool-down', sets: 1, reps: '5 min', cue: '' },
      ];
    }
  } else if (type === 'L') {
    xp = 50;
    tag = 'end';
    name = 'Long easy cardio';
    ex =
      M == null || M > 720
        ? [
            { n: 'Brisk walk', sets: 1, reps: r(30 + 5 * g) + ' min', cue: '' },
            { n: 'Jog 2 min in the middle of it', sets: 4, reps: '2 min', cue: '' },
          ]
        : [
            {
              n: M > 540 ? 'Long easy run' : 'Long run',
              sets: 1,
              reps: r((M > 540 ? 30 : 40) + 4 * g) + ' min',
              cue: 'Slower than you think. This builds your engine.',
            },
          ];
  } else if (type === 'RI') {
    xp = 55;
    tag = 'end';
    if (M == null || M > 720) {
      name = 'Incline walk intervals';
      ex = [
        { n: 'Warm-up walk', sets: 1, reps: '5 min', cue: '' },
        {
          n: '2 min fast uphill or on an incline, 2 min easy',
          sets: r(5 + g),
          reps: '1 round each',
          cue: 'Hard enough that talking is difficult on the fast part.',
        },
        { n: 'Cool-down walk', sets: 1, reps: '5 min', cue: '' },
      ];
    } else if (M > 540) {
      name = 'Tempo run';
      ex = [
        { n: 'Easy warm-up jog', sets: 1, reps: '10 min', cue: '' },
        {
          n: 'Tempo: comfortably hard, steady',
          sets: 1,
          reps: r(12 + 2 * g) + ' min',
          cue: 'You could say a few words, not sentences.',
        },
        { n: 'Cool-down jog or walk', sets: 1, reps: '5 min', cue: '' },
      ];
    } else {
      name = 'Track intervals';
      ex = [
        { n: 'Warm-up jog', sets: 1, reps: '10 min', cue: '' },
        { n: '800 m hard, 2 min easy jog', sets: Math.max(3, r(4 + g)), reps: '800 m', cue: 'Even pace on every rep.' },
        { n: 'Cool-down', sets: 1, reps: '5 min', cue: '' },
      ];
    }
  } else if (type === 'Y') {
    xp = 30;
    tag = 'vit';
    name = 'Yoga and mobility flow';
    ex = [
      { n: 'Sun salutation flow', sets: 3, reps: '5 rounds', cue: 'Move with your breath, no rushing.' },
      { n: 'Low lunge with overhead reach', sets: 2, reps: '45 s each side', cue: '' },
      { n: 'Pigeon pose', sets: 2, reps: '60 s each side', cue: 'Square the hips, ease in.' },
      { n: 'Thoracic rotations on all fours', sets: 2, reps: '8 each side', cue: '' },
      { n: 'Box breathing', sets: 1, reps: r(4 + g) + ' min', cue: 'In 4 s, hold 4, out 4, hold 4.' },
    ];
  } else if (type === 'W') {
    xp = 40;
    tag = 'end';
    name = 'Long walk and reset';
    ex = [
      {
        n: 'Brisk walk, outdoors if you can',
        sets: 1,
        reps: r(45 + 5 * g) + ' min',
        cue: 'No phone scrolling: podcast, music or silence.',
      },
      { n: 'Hips and back mobility', sets: 1, reps: '10 min', cue: '' },
    ];
  } else if (type === 'MR') {
    xp = 60;
    tag = 'for';
    money = true;
    name = 'Money quest: weekly review';
    ex = [
      { n: 'Pull up the last 7 days of transactions', sets: 1, reps: '', cue: 'Bank app, card app, or PocketSmith.' },
      { n: 'Put every purchase into a category', sets: 1, reps: '', cue: '' },
      {
        n:
          fl != null
            ? 'Compare against your flex budget of ' + money_(fl) + ' a day'
            : 'Total what went on wants versus needs',
        sets: 1,
        reps: '',
        cue: '',
      },
      { n: 'Move whatever is left over to savings', sets: 1, reps: '', cue: '' },
      { n: 'Log your new savings balance on the Player tab', sets: 1, reps: '', cue: '' },
    ];
  } else if (type === 'MC') {
    xp = 60;
    tag = 'for';
    money = true;
    name = 'Money quest: cut costs';
    ex = [
      { n: 'List every subscription you pay for', sets: 1, reps: '', cue: '' },
      { n: 'Cancel or downgrade one you barely use', sets: 1, reps: '', cue: '' },
      { n: 'Get one quote to lower a bill: phone, insurance or internet', sets: 1, reps: '', cue: '' },
      { n: 'Write down the monthly saving', sets: 1, reps: '', cue: '' },
    ];
  } else if (type === 'MI') {
    xp = 60;
    tag = 'for';
    money = true;
    name = 'Money quest: earn';
    ex = [
      {
        n: 'Focused work on a side project or extra paid work',
        sets: Math.max(2, Math.round((60 + 15 * g) / 30)),
        reps: '30 min',
        cue: 'One box per 30-minute block, phone in another room.',
      },
      { n: 'Send one pitch, proposal, quote or application', sets: 1, reps: '', cue: '' },
      { n: 'Log what you earned or pitched', sets: 1, reps: '', cue: '' },
    ];
  } else {
    xp = 15;
    tag = 'vit';
    name = 'Mobility and recovery';
    ex = [
      { n: 'Hip flexor stretch', sets: 2, reps: '45 s each side', cue: '' },
      { n: 'World’s greatest stretch', sets: 2, reps: '5 each side', cue: '' },
      { n: 'Cat-cow', sets: 1, reps: '10 slow reps', cue: '' },
      { n: 'Deep squat hold', sets: 2, reps: '45 s', cue: 'Hold onto something if you need to.' },
      { n: 'Doorway chest stretch', sets: 2, reps: '30 s', cue: '' },
    ];
  }
  return { type, wn, w, dl, name, xp, tag, ex, money };
}

function dailies(date) {
  const c0 = classOn(date),
    cl = CLASSES[c0] ? c0 : 'fighter',
    L = [],
    ss = session(date),
    y = S.sys,
    wk = S.prof ? ((weekOf(date) - 1) % 5) + 1 : 1,
    on = (id) => qOn(cl, id);
  if (ss) L.push({ id: 'train', kind: 'session', t: ss.name, tag: ss.tag, xp: ss.xp, ss });
  if (on('meditate')) {
    const m = 10 + 2 * (wk - 1);
    L.push({
      id: 'meditate',
      kind: 'count',
      t: 'Meditate ' + m + ' minutes',
      target: m,
      unit: 'min',
      inc: [5],
      tag: 'dis',
      xp: 25,
      hint: 'Sit, set a timer, count breaths to 10 and start over when you drift.',
    });
  }
  if (on('clean'))
    for (const q of quitsOn()) {
      const c = cleanDays(q, date),
        sl = date === S.day && qSlipToday(q),
        ph = has('phoenix') && (q.slips || []).length && c < 3;
      L.push({
        id: 'clean_' + q.id,
        kind: 'check',
        t: sl ? 'Logged honestly: ' + q.name : 'Stay free of ' + q.name + ' today · day ' + (c + 1),
        tag: 'dis',
        xp: ph ? 50 : 25,
      });
    }
  if (on('replace')) {
    const rs = quitsOn()
      .map((q) => q.rep)
      .filter(Boolean);
    L.push({
      id: 'replace',
      kind: 'check',
      t: rs.length ? 'Replacement habit: ' + rs[0] : 'Do one replacement habit when a craving hits',
      tag: 'vit',
      xp: 20,
    });
  }
  if (on('checkin'))
    L.push({
      id: 'checkin',
      kind: 'check',
      t: 'Evening check-in: rate today’s cravings and name any trigger',
      tag: 'dis',
      xp: 15,
    });
  if (on('journal'))
    L.push({ id: 'journal', kind: 'check', t: 'Journal 3 lines: a win, a miss, one fix', tag: 'dis', xp: 15 });
  if (on('income'))
    L.push({
      id: 'income',
      kind: 'count',
      t: 'Income work: 45 minutes',
      target: 45,
      unit: 'min',
      inc: [15, 30],
      tag: 'for',
      xp: 30,
      hint: 'Side project, freelance, overtime or a skill that raises your pay.',
    });
  if (on('impulse'))
    L.push({ id: 'impulse', kind: 'check', t: '24-hour rule: no unplanned want over $30 today', tag: 'for', xp: 15 });
  if (on('stretch'))
    L.push({
      id: 'stretch',
      kind: 'count',
      t: 'Stretch 10 minutes',
      target: 10,
      unit: 'min',
      inc: [5],
      tag: 'vit',
      xp: 20,
      hint: 'Calves, hamstrings and hips: the parts running and lifting tighten.',
    });
  if (on('cardio') && gym() && (CARDIO[S.prof.days || 5] || []).includes(dow(date))) {
    const cut = y.cal.mode === 'cut',
      tg = wk === 5 ? 20 : Math.min(45, (cut ? 30 : 20) + 5 * (wk - 1));
    L.push({
      id: 'cardio',
      kind: 'count',
      t: 'Zone 2 cardio: ' + tg + ' minutes',
      target: tg,
      unit: 'min',
      inc: [5, 10],
      tag: 'end',
      xp: 35,
      hint:
        'Treadmill at 10–12% incline and 3.0–3.5 mph, or a bike, at a pace where you can still talk.' +
        ((S.prof.days || 5) === 6 ? ' Do it right after lifting.' : ''),
    });
  }
  if (on('cal') && y.cal.on !== false && y.cal.target) {
    const m = y.cal.mode;
    L.push({
      id: 'cal',
      kind: 'cal',
      t:
        (m === 'cut' ? 'Stay at or under ' : m === 'bulk' ? 'Eat at least ' : 'Eat about ') +
        y.cal.target.toLocaleString() +
        ' calories',
      target: y.cal.target,
      mode: m,
      tag: 'vit',
      xp: 20,
      hint:
        m === 'cut'
          ? 'Roughly a 500-calorie deficit, about 1 lb of fat a week. It adjusts each week from your weigh-ins.'
          : m === 'bulk'
            ? 'A small surplus for lean gain, about 0.5 lb a week. It adjusts from your weigh-ins.'
            : 'Maintenance, give or take 200. It adjusts from your weigh-ins.',
    });
  }
  const stT = y.steps.target + (cl === 'ranger' ? 2000 : 0),
    slT = y.sleep.target + (cl === 'monk' ? 0.5 : 0);
  if (on('steps'))
    L.push({
      id: 'steps',
      kind: 'count',
      t: 'Walk ' + stT.toLocaleString() + ' steps',
      target: stT,
      unit: 'steps',
      inc: [500, 1000, 2500],
      tag: 'end',
      xp: 25,
    });
  if (on('water'))
    L.push({
      id: 'water',
      kind: 'count',
      t: 'Drink ' + y.water.target + ' glasses of water',
      target: y.water.target,
      unit: 'glasses',
      inc: [1],
      tag: 'vit',
      xp: 15,
    });
  if (on('protein'))
    L.push({
      id: 'protein',
      kind: 'count',
      t: 'Eat ' + y.protein.target + ' g of protein',
      target: y.protein.target,
      unit: 'g',
      inc: [10, 25],
      tag: 'vit',
      xp: 25,
      hint:
        'About ' +
        Math.round(y.protein.target / 4 / 5) * 5 +
        ' g across 4 meals: chicken, eggs, Greek yogurt, tuna, lean beef or a shake.',
    });
  if (on('sleep'))
    L.push({
      id: 'sleep',
      kind: 'count',
      t: 'Sleep ' + slT + ' hours last night',
      target: slT,
      unit: 'hours',
      inc: [0.5],
      tag: 'vit',
      xp: 25,
    });
  if (on('bed') && S.prof && S.prof.bed)
    L.push({ id: 'bed', kind: 'check', t: 'Phone away and in bed by ' + fmtTime(S.prof.bed), tag: 'dis', xp: 10 });
  if (on('spend')) {
    const lim = flex();
    L.push({
      id: 'spend',
      kind: 'spend',
      t: lim != null ? 'Log today’s spending and stay under ' + money(lim) : 'Log every dollar you spend today',
      limit: lim,
      tag: 'for',
      xp: 20,
      hint:
        lim != null
          ? 'Your flex budget after bills and ' +
            (S.prof.saveRate ?? 20) +
            '% savings. Bills don’t count; food out, shopping and fun do. Enter 0 for a no-spend day.'
          : 'Add your pay and bills in settings to get a daily budget.',
    });
  }
  if (S.prof && POOL[cl]) for (const p of poolFor(cl, date)) L.push(p);
  if (dow(date) === 0 && S.prof) L.push({ id: 'assess', kind: 'assess', t: ASSESS[cl], tag: 'dis', xp: 40 });
  const em = S.today && date === S.day && S.today.emerg;
  if (em && (S.today.vals.emerg === 1 || new Date().getHours() < 21))
    L.push({ id: 'emerg', kind: 'check', t: 'Emergency: ' + em.t, tag: em.tag, xp: 100, opt: true });
  for (const c of S.custom)
    if (!c.cls || c.cls === 'all' || c.cls === cl || (c.cls === 'breaker' && subOn()))
      L.push({
        id: c.id,
        kind: c.type === 'check' ? 'check' : 'count',
        t: c.t,
        target: +c.target || 1,
        unit: c.unit || '',
        inc: [+c.step || 1],
        tag: TAG[c.tag] ? c.tag : 'dis',
        xp: c.type === 'check' ? +c.xp || 20 : Math.max(25, +c.xp || 0),
        custom: 1,
      });
  for (const q of L)
    q.lab =
      q.id === 'train'
        ? SESSCLS(cl)
        : QOWN[q.id]
          ? QOWN[q.id]
          : q.id.startsWith('clean_')
            ? 'breaker'
            : q.custom
              ? (S.custom.find((c) => c.id === q.id) || {}).cls || 'all'
              : cl;
  L.sort((a, b) => {
    const r = (q) => (q.lab === 'core' ? 2 : q.lab === 'breaker' ? 1 : 0);
    return r(a) - r(b) || (a.id === 'emerg') - (b.id === 'emerg');
  });
  return L;
}
function isDone(q) {
  const v = S.today.vals;
  switch (q.kind) {
    case 'session':
      return q.ss.gym
        ? q.ss.ex.every((e) => ((S.today.lift[e.k] || {}).r || []).filter((x) => x > 0).length >= e.sets)
        : q.ss.ex.every((e, i) => (S.today.sets[i] || 0) >= e.sets);
    case 'cal':
      return (
        v.cal != null &&
        (q.mode === 'cut'
          ? v.cal <= q.target
          : q.mode === 'bulk'
            ? v.cal >= q.target
            : Math.abs(v.cal - q.target) <= 200)
      );
    case 'count':
      return (v[q.id] || 0) >= q.target;
    case 'check':
      return v[q.id] === 1;
    case 'spend':
      return v.spend != null && (q.limit == null || v.spend <= q.limit);
    case 'assess':
      return Object.values(S.meas).some((a) => a.length && a[a.length - 1].d === S.day);
  }
  return false;
}
function todayRec() {
  const L = dailies(S.day),
    ss = L.find((q) => q.kind === 'session');
  return {
    q: L.map((q) => q.id),
    v: { ...S.today.vals },
    d: L.filter(isDone).map((q) => q.id),
    s: ss && isDone(ss) ? ss.ss.type : null,
  };
}
const rec = (d) => (d === S.day ? trc || (trc = todayRec()) : S.dh[d]);
function recent(id, n) {
  const o = [];
  for (let i = 0; i < 14 && o.length < n; i++) {
    const r = rec(addDays(S.day, -i));
    if (r && r.v && r.v[id] != null) o.push(+r.v[id]);
  }
  return o;
}
function recentDone(id, n) {
  let c = 0;
  for (let i = 0; i < n; i++) {
    const r = rec(addDays(S.day, -i));
    if (r && r.d && r.d.includes(id)) c++;
  }
  return c;
}

function stats() {
  const P = lat('push'),
    U = lat('pull'),
    M = lat('mile'),
    W = lat('weight'),
    G = S.prof && S.prof.goalW,
    sav = lat('savings'),
    debt = lat('debt'),
    fix = S.prof && S.prof.fixed;
  const o = [];
  const B = lat('bench'),
    Q = lat('squat'),
    D = lat('dead');
  if (B || Q || D) {
    const tot = (B || 0) + (Q || 0) + (D || 0),
      rt = tot / (W || 185);
    o.push({
      k: 'str',
      v: Math.round(clamp(((rt - 1.5) / 6) * 100, 0, 100)),
      src:
        'Bench ' +
        (B ?? '—') +
        ' · Squat ' +
        (Q ?? '—') +
        ' · Deadlift ' +
        (D ?? '—') +
        ' lb = ' +
        rt.toFixed(1) +
        '× body weight',
      how: 'Your estimated maxes on the big three divided by body weight. Logged working sets update them automatically. About 6.3× body weight is S-rank.',
    });
  } else
    o.push({
      k: 'str',
      v: P == null ? 0 : Math.min(100, P + 3 * (U || 0)),
      src:
        P == null
          ? 'No push-up test logged yet'
          : P + ' push-ups' + (U ? ' + ' + U + ' pull-ups (×3)' : ', 0 pull-ups'),
      how: 'Beat your push-up and pull-up maxes at the Sunday test. Each push-up is +1, each pull-up +3.',
    });
  const K5 = lat('k5'),
    sm = M == null ? null : clamp(((900 - M) / 540) * 100, 0, 100),
    s5 = K5 == null ? null : clamp(((2700 - K5) / 1500) * 100, 0, 100),
    ev = Math.round(Math.max(sm ?? 0, s5 ?? 0));
  o.push({
    k: 'end',
    v: ev,
    src:
      M == null && K5 == null
        ? 'No mile or 5K time logged yet'
        : [M != null ? 'Mile ' + fmtMile(M) : '', K5 != null ? '5K ' + fmtMile(K5) : ''].filter(Boolean).join(' · '),
    how: 'Your better score of mile and 5K time. A 7:00 mile or a 20-minute 5K is S-rank.',
  });
  const sl = recent('sleep', 7),
    sa = sl.length ? sl.reduce((a, b) => a + b, 0) / sl.length : null,
    w0 = S.meas.weight.length ? S.meas.weight[0].v : null;
  let s2 = 0,
    ws;
  if (G && w0 != null && W != null && w0 !== G) {
    s2 = clamp((w0 - W) / (w0 - G), 0, 1) * 40;
    ws = W + ' lb, goal ' + G;
  } else if (G && W === G) {
    s2 = 40;
    ws = 'At goal weight';
  } else {
    const p = recentDone('protein', 7);
    s2 = (p / 7) * 40;
    ws = p + '/7 protein days';
  }
  o.push({
    k: 'vit',
    v: Math.round((sa == null ? 0 : clamp((sa - 5) / 3, 0, 1) * 60) + s2),
    src: (sa == null ? 'No sleep logged' : sa.toFixed(1) + ' h average sleep') + ' · ' + ws,
    how: 'Average 8 hours of sleep for up to 60, and close the gap to your goal weight for up to 40.',
  });
  const hv = [];
  for (let i = 1; i <= 28; i++) {
    const d = addDays(S.day, -i);
    if (S.hist[d] != null) hv.push(S.hist[d]);
  }
  o.push({
    k: 'dis',
    v: hv.length ? Math.round(hv.reduce((a, b) => a + b, 0) / hv.length) : 0,
    src: hv.length
      ? 'Average daily completion over ' + hv.length + ' day' + (hv.length > 1 ? 's' : '')
      : 'Builds after your first full day',
    how: 'Your average daily completion over the last 28 days. Clear everything, every day.',
  });
  const d0 = S.meas.debt.length ? S.meas.debt[0].v : null,
    run = fix && sav != null ? sav / fix : 0,
    dp = debt == null || debt <= 0 ? 20 : d0 ? 20 * clamp(1 - debt / d0, 0, 1) : 0;
  o.push({
    k: 'for',
    v: Math.round(clamp(run * 20, 0, 80) + dp),
    src:
      (sav == null
        ? 'No savings logged'
        : money(sav) + ' saved' + (fix ? ' = ' + run.toFixed(1) + ' months of bills' : '')) +
      (debt > 0 ? ' · ' + money(debt) + ' debt' : ''),
    how: 'Each month of bills you have saved is +20, up to 80. Paying high-interest debt down to zero is the last 20.',
  });
  return o;
}

function gateDefs() {
  const P = lat('push') ?? 10,
    M = lat('mile'),
    K5 = lat('k5'),
    W = lat('weight'),
    G = S.prof && S.prof.goalW,
    sav = lat('savings') ?? 0,
    debt = lat('debt') ?? 0,
    p = S.prof || {},
    fix = p.fixed || 0,
    BW = W || 185,
    r5 = (x) => Math.round(x / 5) * 5;
  const pay = Math.max(100, ((p.income || 0) - fix) * 0.4),
    dd = clamp(Math.ceil(debt / pay) * 30 + 30, 60, 365);
  const B = lat('bench'),
    Q = lat('squat'),
    D = lat('dead'),
    nx = (v, a) => a.find((x) => x > (v || 0) + 4) ?? Math.ceil(((v || 0) + 25) / 5) * 5,
    tot = (B || 0) + (Q || 0) + (D || 0),
    tt = [1000, 1200, 1400, 1600].find((x) => x > tot + 20) || Math.ceil((tot + 150) / 50) * 50;
  const fighter = gym()
    ? [
        {
          key: 'giron',
          rank: 'E',
          name: 'Iron Initiation',
          days: 28,
          title: 'iron',
          brief: 'Show up. Log every planned lifting session for four weeks.',
          conds: [
            {
              src: 'sess',
              label: 'Lifting sessions logged',
              target: Math.max(10, (p.days || 5) * 4 - 2),
              unit: 'sessions',
            },
          ],
        },
        {
          key: 'plates',
          rank: 'D',
          name: 'Plate Milestones',
          days: 56,
          title: 'plated',
          brief: 'Hit the next plate milestone on all three big lifts. Your logged sets count.',
          conds: [
            {
              src: 'bench',
              k: 'bench',
              cmp: '>=',
              label: 'Bench press (est. max)',
              target: nx(B, [135, 185, 225, 275, 315, 365, 405]),
              unit: 'lb',
            },
            {
              src: 'bench',
              k: 'squat',
              cmp: '>=',
              label: 'Squat (est. max)',
              target: nx(Q, [185, 225, 275, 315, 365, 405, 455, 495]),
              unit: 'lb',
            },
            {
              src: 'bench',
              k: 'dead',
              cmp: '>=',
              label: 'Deadlift (est. max)',
              target: nx(D, [225, 275, 315, 365, 405, 455, 495, 545, 585]),
              unit: 'lb',
            },
          ],
        },
        {
          key: 'full',
          rank: 'C',
          name: 'Full Block',
          days: 35,
          title: 'full',
          brief: 'Finish a whole 5-week training block without skipping sessions.',
          conds: [
            {
              src: 'sess',
              label: 'Lifting sessions logged',
              target: Math.max(12, (p.days || 5) * 5 - 2),
              unit: 'sessions',
            },
          ],
        },
        {
          key: 'club',
          rank: 'B',
          name: tt.toLocaleString() + ' lb Club',
          days: 112,
          title: 'unbroken',
          brief: 'Bench, squat and deadlift estimated maxes add up to ' + tt.toLocaleString() + ' lb.',
          conds: [{ src: 'total', label: 'Big three total', target: tt, unit: 'lb' }],
        },
        {
          key: 'std',
          rank: 'A',
          name: 'Strength Standards',
          days: 168,
          title: 'standard',
          brief: 'The lifts of a seriously strong lifter, measured against your own body weight.',
          conds: [
            {
              src: 'bench',
              k: 'bench',
              cmp: '>=',
              label: 'Bench press: 1.25× body weight',
              target: r5(BW * 1.25),
              unit: 'lb',
            },
            {
              src: 'bench',
              k: 'squat',
              cmp: '>=',
              label: 'Squat: 1.75× body weight',
              target: r5(BW * 1.75),
              unit: 'lb',
            },
            {
              src: 'bench',
              k: 'dead',
              cmp: '>=',
              label: 'Deadlift: 2.25× body weight',
              target: r5(BW * 2.25),
              unit: 'lb',
            },
          ],
        },
      ]
    : [
        {
          key: 'iron',
          rank: 'E',
          name: 'Iron Initiation',
          days: 28,
          title: 'iron',
          brief: 'Show up for strength work, then beat your push-up test by 20%.',
          conds: [
            { src: 'sess', label: 'Strength sessions completed', target: 10, unit: 'sessions' },
            {
              src: 'bench',
              k: 'push',
              cmp: '>=',
              label: 'Push-ups in one set',
              target: Math.max(P + 3, Math.ceil(P * 1.2)),
              unit: 'reps',
            },
          ],
        },
        {
          key: 'full',
          rank: 'C',
          name: 'Full Block',
          days: 28,
          title: 'full',
          brief: 'Four straight weeks of strength sessions, none skipped.',
          conds: [{ src: 'sess', label: 'Strength sessions completed', target: 11, unit: 'sessions' }],
        },
        {
          key: 'unbroken',
          rank: 'B',
          name: 'Unbroken',
          days: 84,
          title: 'unbroken',
          brief: 'The boss: 50 unbroken push-ups and 10 pull-ups.',
          conds: [
            { src: 'bench', k: 'push', cmp: '>=', label: 'Push-ups in one set', target: 50, unit: 'reps' },
            { src: 'bench', k: 'pull', cmp: '>=', label: 'Pull-ups in one set', target: 10, unit: 'reps' },
          ],
        },
      ];
  const ranger = [
    {
      key: 'stride',
      rank: 'E',
      name: 'First Strides',
      days: 21,
      title: 'stride',
      brief: 'Build the habit: six cardio sessions in three weeks.',
      conds: [{ src: 'cardio', label: 'Cardio sessions completed', target: 6, unit: 'sessions' }],
    },
    {
      key: 'road',
      rank: 'D',
      name: 'Road Warden',
      days: 35,
      title: 'road',
      brief: M
        ? 'Log the cardio and take a full minute off your mile.'
        : 'Log the cardio until you can run a full mile without stopping.',
      conds: [
        { src: 'cardio', label: 'Cardio sessions completed', target: 12, unit: 'sessions' },
        {
          src: 'bench',
          k: 'mile',
          cmp: '<=',
          label: M ? 'Mile time' : 'Mile time (any full mile run)',
          target: M ? Math.max(360, M - 60) : 780,
          unit: 'mile',
        },
      ],
    },
    {
      key: 'fivek',
      rank: 'C',
      name: 'Five K',
      days: 42,
      title: 'fivek',
      brief: K5 ? 'Take two minutes off your 5K.' : 'Run a full 5K, any pace under 45 minutes.',
      conds: [
        {
          src: 'bench',
          k: 'k5',
          cmp: '<=',
          label: K5 ? '5K time' : '5K time (any full 5K)',
          target: K5 ? Math.max(1080, K5 - 120) : 2700,
          unit: 'mile',
        },
      ],
    },
    {
      key: 'legion',
      rank: 'B',
      name: 'Step Legion',
      days: 30,
      title: 'legion',
      brief: '10,000 steps on 25 days out of 30.',
      conds: [{ src: 'qmin', q: 'steps', min: 10000, label: 'Days with 10,000+ steps', target: 25, unit: 'days' }],
    },
    {
      key: 'sub7',
      rank: 'A',
      name: 'Sub-Seven',
      days: 120,
      title: 'sub7',
      brief: 'The boss: a mile under seven minutes.',
      conds: [{ src: 'bench', k: 'mile', cmp: '<=', label: 'Mile time', target: 420, unit: 'mile' }],
    },
  ];
  const monk = [
    {
      key: 'still',
      rank: 'E',
      name: 'Still Mind',
      days: 10,
      title: 'still',
      brief: 'Meditate on 7 of the next 10 days.',
      conds: [{ src: 'qdays', q: 'meditate', label: 'Days with meditation done', target: 7, unit: 'days' }],
    },
    {
      key: 'night',
      rank: 'D',
      name: 'Night Watch',
      days: 14,
      title: 'night',
      brief: 'In bed on time 12 nights out of 14.',
      conds: [{ src: 'qdays', q: 'bed', label: 'Nights in bed on time', target: 12, unit: 'nights' }],
    },
    {
      key: 'forge',
      rank: 'C',
      name: 'Body Forge',
      days: 56,
      title: 'forged',
      brief: 'Fix your sleep and move your body weight.',
      conds: [{ src: 'sleep7', label: 'Nights with 7+ hours of sleep', target: 40, unit: 'nights' }].concat(
        G && W && W !== G
          ? [
              {
                src: 'bench',
                k: 'weight',
                cmp: W > G ? '<=' : '>=',
                label: 'Body weight',
                target: W > G ? Math.max(G, Math.round(W - 8)) : Math.min(G, Math.round(W + 5)),
                unit: 'lb',
              },
            ]
          : [{ src: 'prot', label: 'Days hitting your protein target', target: 40, unit: 'days' }],
      ),
    },
    {
      key: 'vow',
      rank: 'B',
      name: 'Iron Vow',
      days: 30,
      title: 'vow',
      brief: 'Clear every daily on 27 of 30 days.',
      conds: [{ src: 'clear', label: 'Days with every daily cleared', target: 27, unit: 'days' }],
    },
    {
      key: 'enl',
      rank: 'A',
      name: 'Enlightenment',
      days: 70,
      title: 'enl',
      brief: 'The boss: 60 days of meditation and 50 nights of real sleep.',
      conds: [
        { src: 'qdays', q: 'meditate', label: 'Days with meditation done', target: 60, unit: 'days' },
        { src: 'sleep7', label: 'Nights with 7+ hours of sleep', target: 50, unit: 'nights' },
      ],
    },
  ];
  const merchant = [
    {
      key: 'ledger',
      rank: 'E',
      name: 'Gate of Ledgers',
      days: 14,
      title: 'book',
      brief: 'You can’t fix what you don’t see. Log every dollar for two weeks.',
      conds: [{ src: 'ledger', label: 'Days with spending logged', target: 13, unit: 'days' }],
    },
    {
      key: 'starter',
      rank: 'D',
      name: 'Starter Fund',
      days: 60,
      title: 'saver',
      brief: 'Build a cushion so a surprise bill doesn’t go on a card.',
      conds: [
        {
          src: 'bench',
          k: 'savings',
          cmp: '>=',
          label: 'Savings balance',
          target: Math.max(1000, Math.ceil((sav + 500) / 100) * 100),
          unit: '$',
        },
      ],
    },
  ]
    .concat(
      debt > 0
        ? [
            {
              key: 'debt',
              rank: 'C',
              name: 'Debt Slayer',
              days: dd,
              title: 'slayer',
              brief:
                'Boss HP is your high-interest debt. Pay minimums on everything else and throw every spare dollar at the highest interest rate first.',
              conds: [{ src: 'bench', k: 'debt', cmp: '<=', label: 'Boss HP (debt left)', target: 0, unit: '$' }],
            },
          ]
        : [],
    )
    .concat([
      {
        key: 'side',
        rank: 'C',
        name: 'Side Hustle',
        days: 30,
        title: 'earner',
        brief: '20 hours of income work in 30 days.',
        conds: [{ src: 'qsum', q: 'income', label: 'Minutes of income work', target: 1200, unit: 'min' }],
      },
      {
        key: 'fortress',
        rank: 'B',
        name: 'Fortress',
        days: 365,
        title: 'fort',
        brief: 'A full emergency fund: three months of bills set aside.',
        conds: [
          {
            src: 'bench',
            k: 'savings',
            cmp: '>=',
            label: 'Emergency fund',
            target: Math.max(3000, Math.ceil((fix * 3) / 100) * 100),
            unit: '$',
          },
        ],
      },
      {
        key: 'budget',
        rank: 'A',
        name: 'Iron Budget',
        days: 90,
        title: 'treas',
        brief: 'Stay inside your flex budget 75 days out of 90.',
        conds: [{ src: 'budget', label: 'Days under your flex budget', target: 75, unit: 'days' }],
      },
    ]);
  const breaker = [
    {
      key: 'link',
      rank: 'E',
      name: 'First Link',
      days: 14,
      title: 'link',
      brief: 'Seven days in a row free of one habit.',
      conds: [{ src: 'clean', label: 'Days in a row free', target: 7, unit: 'days' }],
    },
    {
      key: 'uhunt',
      rank: 'D',
      name: 'Urge Hunter',
      days: 21,
      title: 'hunter',
      brief: 'Beat 15 urges and do your replacement habit on 14 days.',
      conds: [
        { src: 'urges', label: 'Urges beaten', target: 15, unit: 'urges' },
        { src: 'qdays', q: 'replace', label: 'Days with your replacement habit', target: 14, unit: 'days' },
      ],
    },
    {
      key: 'free30',
      rank: 'C',
      name: 'Thirty Days Free',
      days: 40,
      title: 'ironclad',
      brief: 'Thirty days in a row free of one habit.',
      conds: [{ src: 'clean', label: 'Days in a row free', target: 30, unit: 'days' }],
    },
    {
      key: 'npath',
      rank: 'B',
      name: 'New Path',
      days: 45,
      title: 'newpath',
      brief: 'Make the new habit stick: your replacement habit on 40 days and every daily cleared on 35.',
      conds: [
        { src: 'qdays', q: 'replace', label: 'Days with your replacement habit', target: 40, unit: 'days' },
        { src: 'clear', label: 'Days with every daily cleared', target: 35, unit: 'days' },
      ],
    },
    {
      key: 'unch',
      rank: 'A',
      name: 'Unchained',
      days: 120,
      title: 'unchained',
      brief: 'The boss: ninety days in a row free.',
      conds: [{ src: 'clean', label: 'Days in a row free', target: 90, unit: 'days' }],
    },
  ];
  return [
    ...fighter.map((x) => ({ ...x, line: 'fighter' })),
    ...ranger.map((x) => ({ ...x, line: 'ranger' })),
    ...monk.map((x) => ({ ...x, line: 'monk' })),
    ...merchant.map((x) => ({ ...x, line: 'merchant' })),
    ...breaker.map((x) => ({ ...x, line: 'breaker' })),
  ];
}
function cval(g, c) {
  if (c.src === 'bench') return lat(c.k);
  if (c.src === 'total') {
    const a = ['bench', 'squat', 'dead'].map(lat);
    return a.some((x) => x == null) ? null : a.reduce((x, y) => x + y, 0);
  }
  if (c.src === 'manual') return c.val || 0;
  if (c.src === 'flag') return S.tut && S.tut[c.k] ? 1 : 0;
  if (c.src === 'clean') {
    const L = quitsOn();
    return L.length
      ? Math.max(...L.map((q) => Math.max(0, diffDays(q.since > g.start ? q.since : g.start, S.day))))
      : 0;
  }
  if (c.src === 'urges') return (S.urges || []).filter((u) => u.d >= g.start).length;
  let n = 0;
  for (let d = g.start; d <= S.day; d = addDays(d, 1)) {
    const r = rec(d);
    if (!r) continue;
    if (c.src === 'sess' && (r.s === 'A' || r.s === 'B' || r.s === 'G')) n++;
    else if (
      c.src === 'cardio' &&
      (r.s === 'C' || r.s === 'L' || r.s === 'RI' || r.s === 'W' || (r.d && r.d.includes('cardio')))
    )
      n++;
    else if (c.src === 'ledger' && r.v && r.v.spend != null) n++;
    else if (c.src === 'budget' && r.d && r.d.includes('spend')) n++;
    else if (c.src === 'sleep7' && r.v && r.v.sleep >= 7) n++;
    else if (c.src === 'qdays' && r.d && r.d.includes(c.q)) n++;
    else if (c.src === 'qmin' && r.v && +r.v[c.q] >= c.min) n++;
    else if (c.src === 'qsum' && r.v) n += +(r.v[c.q] || 0);
    else if (c.src === 'clear' && (d === S.day ? !!S.today.bonus : S.hist[d] >= 100)) n++;
    else if (c.src === 'prot' && r.d && r.d.includes('protein')) n++;
  }
  return n;
}
const met = (c, v) => v != null && (c.cmp === '<=' ? v <= c.target : v >= c.target);
function pct(c, v) {
  if (v == null) return 0;
  if (c.cmp === '<=') {
    const f = c.from;
    if (f == null || f <= c.target) return v <= c.target ? 1 : 0;
    return clamp((f - v) / (f - c.target), 0, 1);
  }
  if (c.src === 'bench' && c.from != null && c.target > c.from) return clamp((v - c.from) / (c.target - c.from), 0, 1);
  return clamp(v / c.target, 0, 1);
}
function enterGate(d) {
  if (S.gates.some((g) => g.key === d.key && g.status === 'active')) return;
  S.gates.push({
    id: uid(),
    key: d.key,
    job: d.job || 0,
    cls: d.cls || '',
    line: d.line,
    rank: d.rank,
    name: d.name,
    days: d.days,
    title: d.title || '',
    rw: d.rw || null,
    brief: d.brief || '',
    start: S.day,
    status: 'active',
    conds: d.conds.map((c) => ({ ...c, cmp: c.cmp || '>=', from: c.src === 'bench' ? lat(c.k) : null, val: 0 })),
  });
  log('Entered gate: ' + d.name);
}
function checkGates() {
  try {
    quitTick();
  } catch (e) {}
  try {
    goalTick();
  } catch (e) {}
  for (const g of S.gates) {
    if (g.status !== 'active') continue;
    if (g.conds.every((c) => met(c, cval(g, c)))) {
      g.status = 'cleared';
      g.end = S.day;
      const gc = CLASSES[g.line] ? g.line : g.cls || null,
        [x, gd] = g.rw || GREW[g.rank] || GREW.E,
        k = has('dom') || has('long') ? 1.5 : 1,
        xp = Math.round(x * k),
        go = Math.round(gd * k);
      gainXP(xp, gc);
      S.gold += go;
      const lines = ['Reward: +' + xp.toLocaleString() + ' XP, +' + go.toLocaleString() + ' gold.'];
      if (g.title && TITLES[g.title] && !S.titles.includes(g.title)) {
        S.titles.push(g.title);
        lines.push('Title earned: ' + TITLES[g.title].n + ' (' + TITLES[g.title].d + '). Equip it on the Player tab.');
      }
      if (g.job) {
        const cc = g.cls || S.cls,
          was = jobOf(cc);
        S.tiers[cc] = Math.max(tierOf(cc), g.job);
        S.csp[cc] = (S.csp[cc] || 0) + 2;
        S.inv.shield = (S.inv.shield || 0) + 1;
        log('Job change: ' + was + ' → ' + jobOf(cc));
        notify({
          fx: {
            kind: 'job',
            cls: cc,
            job: jobOf(cc),
            was,
            line: 'Bonus ' + classBonus(cc) + ' · +2 skill points · +1 penalty shield',
          },
          head: 'Job change',
          title: jobOf(cc),
          lv: {},
          lines: ['The trial is complete. ' + was + ' → ' + jobOf(cc) + '.']
            .concat(lines)
            .concat([
              'Your ' + CLASSES[cc].n + ' bonus is now ' + classBonus(cc) + '.',
              '+2 ' + CLASSES[cc].n + ' skill points and a penalty shield.',
            ]),
        });
        continue;
      }
      log('Gate cleared: ' + g.name);
      notify({ head: 'Gate', title: g.name + ' cleared', lines });
    }
  }
}

function classBonus(cc = curCls()) {
  const c = CLASSES[cc];
  if (!c) return 'none';
  const t = tierOf(cc),
    tf = 1 + 0.25 * t;
  return (
    Object.entries(c.m)
      .map(([k, v]) => '+' + Math.round(v * tf * 100) + '% ' + (k === 'gold' ? 'gold' : TAG[k] + ' XP'))
      .join(', ') + (t ? ', +' + 5 * t + '% gold' : '')
  );
}
function trialDef(t, cc = curCls()) {
  const n = t,
    days = n <= 2 ? 7 : 10,
    y = S.sys,
    P = lat('push'),
    B = lat('bench'),
    c = [];
  if (cc === 'fighter') {
    c.push({ src: 'sess', label: 'Lifting sessions logged', target: Math.min(days - 2, 2 + n), unit: 'sessions' });
    if (gym() && B)
      c.push({
        src: 'bench',
        k: 'bench',
        cmp: '>=',
        label: 'Bench press (est. max)',
        target: Math.ceil((B + 5 * n) / 5) * 5,
        unit: 'lb',
      });
    else if (!gym())
      c.push({
        src: 'bench',
        k: 'push',
        cmp: '>=',
        label: 'Push-ups in one set',
        target: (P || 10) + 2 * n,
        unit: 'reps',
      });
  } else if (cc === 'ranger') {
    c.push({ src: 'cardio', label: 'Cardio sessions', target: 1 + n, unit: 'sessions' });
    if (y.steps.on)
      c.push({
        src: 'qdays',
        q: 'steps',
        label: 'Days with your step goal cleared',
        target: Math.min(days - 1, 4 + n),
        unit: 'days',
      });
  } else if (cc === 'monk') {
    c.push({
      src: 'sleep7',
      label: 'Nights with 7+ hours of sleep',
      target: Math.min(days - 1, 4 + n),
      unit: 'nights',
    });
    if (y.bed.on)
      c.push({
        src: 'qdays',
        q: 'bed',
        label: 'Nights in bed on time',
        target: Math.min(days - 1, 4 + n),
        unit: 'nights',
      });
  } else if (cc === 'breaker') {
    c.push(
      { src: 'clean', label: 'Days in a row free', target: Math.min(days, 4 + n), unit: 'days' },
      { src: 'urges', label: 'Urges beaten', target: 2 + n, unit: 'urges' },
    );
  } else {
    c.push(
      { src: 'ledger', label: 'Days with spending logged', target: days - 1, unit: 'days' },
      { src: 'budget', label: 'Days under your flex budget', target: Math.min(days - 2, 3 + n), unit: 'days' },
    );
  }
  c.push({ src: 'clear', label: 'Days with every daily cleared', target: Math.min(days - 2, 2 + n), unit: 'days' });
  return {
    key: 'job' + cc + t,
    job: t,
    cls: cc,
    line: 'Job',
    rank: ['D', 'C', 'B', 'A'][t - 1],
    name: 'Trial: ' + JOBS[cc][t],
    days,
    brief:
      'Prove you are ready to advance from ' +
      JOBS[cc][t - 1] +
      ' to ' +
      JOBS[cc][t] +
      (CLASSES[cc].sub
        ? '. Clear it with the Chainbreaker subclass on.'
        : '. Clear it while playing ' + CLASSES[cc].n + '.'),
    conds: c,
  };
}
function trialOpen(cc = curCls()) {
  const t = tierOf(cc) + 1;
  return S.prof &&
    JOBS[cc] &&
    t <= 4 &&
    cxOf(cc).lvl >= PROMO[t - 1] &&
    !S.gates.some((g) => g.job && g.status === 'active' && (g.cls || S.cls) === cc)
    ? t
    : 0;
}
function checkPromo() {
  for (const cc of [curCls()].concat(subOn() ? ['breaker'] : [])) promoFor(cc);
}
function promoFor(cc) {
  const t = trialOpen(cc);
  if (!t || (S.promo[cc] || 0) >= t) return;
  S.promo[cc] = t;
  const d = trialDef(t, cc);
  enterGate(d);
  notify({
    head: 'Job change',
    title: 'A trial has arrived',
    lines: [
      'Your ' +
        CLASSES[cc].n +
        ' class reached level ' +
        PROMO[t - 1] +
        '. To advance from ' +
        JOBS[cc][t - 1] +
        ' to ' +
        JOBS[cc][t] +
        ', clear this trial within ' +
        d.days +
        ' days:',
    ]
      .concat(d.conds.map((c) => '· ' + c.label + ': ' + fv(c.target, c.unit)))
      .concat(['If it runs out, it breaks like any gate. You can take it again from the Gates tab.']),
  });
}
