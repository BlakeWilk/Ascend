// Rotating quest pools and long-term class goals.
// ===== Rotating class quest pools and long-term class goals (main classes) =====
const POOL = {
  fighter: [
    { id: 'fp_mob', t: 'Warm-up mobility: 5 minutes of hips, shoulders and ankles', tag: 'vit', xp: 15 },
    { id: 'fp_plank', t: 'Plank: 3 holds of 45 seconds', tag: 'str', xp: 15 },
    { id: 'fp_hang', t: 'Dead hang from a bar: 2 minutes in total', tag: 'str', xp: 15 },
    { id: 'fp_pull', t: 'Band pull-aparts or face pulls: 3 sets of 20', tag: 'str', xp: 15 },
    { id: 'fp_grease', t: 'Push-ups through the day: 4 sets at half your max', tag: 'str', xp: 20 },
    { id: 'fp_carry', t: 'Farmer carry: 4 trips of 40 m with heavy dumbbells', tag: 'str', xp: 20, gym: 1 },
    { id: 'fp_form', t: 'Film one working set and check your form', tag: 'str', xp: 15, gym: 1 },
    { id: 'fp_veg', t: 'Eat 3 servings of vegetables', target: 3, unit: 'servings', inc: [1], tag: 'vit', xp: 15 },
    { id: 'fp_prep', t: 'Prep tomorrow’s protein: cook or pack 2 meals', tag: 'vit', xp: 15 },
    { id: 'fp_walk', t: 'A 10-minute walk after your biggest meal', tag: 'vit', xp: 10 },
    { id: 'fp_grip', t: 'Grip work: 3 holds of 30 seconds on a heavy bar or dumbbells', tag: 'str', xp: 15 },
  ],
  ranger: [
    {
      id: 'rp_stairs',
      t: 'Take the stairs: 10 flights through the day',
      target: 10,
      unit: 'flights',
      inc: [1, 5],
      tag: 'end',
      xp: 20,
    },
    { id: 'rp_roll', t: 'Foam roll calves, quads and hips', target: 8, unit: 'min', inc: [4], tag: 'vit', xp: 15 },
    { id: 'rp_calf', t: 'Single-leg calf raises: 3 sets of 15 each side', tag: 'end', xp: 15 },
    { id: 'rp_core', t: 'Side planks: 3 holds of 30 seconds each side', tag: 'end', xp: 15 },
    { id: 'rp_rope', t: 'Jump rope or jumping jacks', target: 5, unit: 'min', inc: [1, 5], tag: 'end', xp: 20 },
    { id: 'rp_route', t: 'Walk 20 minutes outside on a route you haven’t done before', tag: 'end', xp: 20 },
    { id: 'rp_nose', t: 'Nose-breathing walk: 10 minutes breathing only through your nose', tag: 'end', xp: 15 },
    {
      id: 'rp_hill',
      t: 'Hill or incline walk at 8% or steeper',
      target: 15,
      unit: 'min',
      inc: [5],
      tag: 'end',
      xp: 25,
    },
    { id: 'rp_bike', t: 'Easy bike ride or swim', target: 20, unit: 'min', inc: [5, 10], tag: 'end', xp: 25 },
    { id: 'rp_bal', t: 'Single-leg balance: 3 holds of 45 seconds each leg', tag: 'vit', xp: 15 },
  ],
  monk: [
    { id: 'mp_sun', t: 'Get 10 minutes of daylight within an hour of waking', tag: 'vit', xp: 15 },
    { id: 'mp_screen', t: 'No screens for the first 30 minutes after waking', tag: 'dis', xp: 15 },
    { id: 'mp_read', t: 'Read a book', target: 20, unit: 'pages', inc: [5, 10], tag: 'dis', xp: 20 },
    { id: 'mp_box', t: 'Box breathing: 4 rounds of in 4, hold 4, out 4, hold 4', tag: 'dis', xp: 10 },
    { id: 'mp_grat', t: 'Write 3 things you’re grateful for', tag: 'dis', xp: 10 },
    { id: 'mp_caff', t: 'No caffeine after 2 pm', tag: 'vit', xp: 15 },
    { id: 'mp_tidy', t: '10-minute reset: tidy one room', tag: 'dis', xp: 10 },
    { id: 'mp_quiet', t: 'A 15-minute walk with no phone, music or podcasts', tag: 'vit', xp: 15 },
    { id: 'mp_reach', t: 'Call or message someone you care about', tag: 'dis', xp: 10 },
    { id: 'mp_night', t: 'Stretch for 10 minutes before bed', tag: 'vit', xp: 15 },
    { id: 'mp_plan', t: 'Plan tomorrow: write your top 3 tasks', tag: 'dis', xp: 10 },
  ],
  merchant: [
    { id: 'cp_nospend', t: 'No-spend day: $0 on wants', tag: 'for', xp: 25 },
    { id: 'cp_cook', t: 'Cook every meal at home today', tag: 'for', xp: 20 },
    { id: 'cp_save', t: 'Move $10 or more into savings', tag: 'for', xp: 20 },
    { id: 'cp_debt', t: 'Make an extra payment on your highest-interest debt', tag: 'for', xp: 25 },
    { id: 'cp_learn', t: 'Learn a skill that pays', target: 20, unit: 'min', inc: [10], tag: 'for', xp: 20 },
    { id: 'cp_sell', t: 'List one thing you no longer use for sale', tag: 'for', xp: 20 },
    { id: 'cp_bill', t: 'Check one bill or subscription for a cheaper option', tag: 'for', xp: 15 },
    { id: 'cp_bal', t: 'Check every account and card balance', tag: 'for', xp: 10 },
    { id: 'cp_net', t: 'Reach out to one contact about work, clients or a referral', tag: 'for', xp: 20 },
    { id: 'cp_list', t: 'Shop only from a written list today', tag: 'for', xp: 10 },
    { id: 'cp_read', t: 'Read about money or business', target: 10, unit: 'pages', inc: [5], tag: 'for', xp: 15 },
    { id: 'cp_price', t: 'Compare prices before any purchase over $20', tag: 'for', xp: 10 },
  ],
};
const POOLN = Object.fromEntries(
  Object.values(POOL)
    .flat()
    .map((p) => [p.id, p.t]),
);
const poolOn = (c, id) => !(S.qset && S.qset[c] && S.qset[c][id] === false);
const rotN = () => clamp(S.rot ?? 2, 0, 4);
function poolFor(c, date) {
  const P = (POOL[c] || []).filter((p) => poolOn(c, p.id) && (!p.gym || gym()));
  return P.sort((a, b) => hash(date + a.id) - hash(date + b.id))
    .slice(0, rotN())
    .map((p) => ({
      id: p.id,
      kind: p.target ? 'count' : 'check',
      t: p.t,
      target: p.target,
      unit: p.unit,
      inc: p.inc,
      tag: p.tag,
      xp: p.xp,
      rot: 1,
    }));
}

// ---- long-term goals ----
const gDays = () =>
  Object.keys(S.dh)
    .filter((d) => d !== S.day)
    .concat([S.day]);
const gSum = (k) => gDays().reduce((a, d) => a + (dval(d, k) || 0), 0);
const gCount = (f) => gDays().filter(f).length;
function best1rm(k) {
  let b = 0;
  for (const e of S.meas[k] || []) b = Math.max(b, +e.v || 0);
  for (const e of S.lifts[k] || []) {
    const r = Math.max(0, ...(e.r || []));
    if (e.w > 0 && r > 0 && r <= 12) b = Math.max(b, Math.round(e.w * (1 + r / 30)));
  }
  return b || null;
}
const gLast = (k) => {
  const a = S.meas[k];
  return a && a.length ? +a[a.length - 1].v : null;
};
const gMin = (k) => {
  const a = S.meas[k];
  return a && a.length ? Math.min(...a.map((e) => +e.v)) : null;
};
const gLb = (v) => Math.round(v).toLocaleString() + ' lb',
  gN = (v) => Math.round(v).toLocaleString(),
  gTime = (v) => fmtMile(v);
const GOALS = {
  fighter: [
    {
      id: 'g_bench',
      n: 'Bench press max',
      tiers: [135, 185, 225, 275, 315],
      f: gLb,
      get: () => best1rm('bench'),
      show: () => gym(),
    },
    {
      id: 'g_squat',
      n: 'Squat max',
      tiers: [185, 225, 275, 315, 405],
      f: gLb,
      get: () => best1rm('squat'),
      show: () => gym(),
    },
    {
      id: 'g_dead',
      n: 'Deadlift max',
      tiers: [225, 315, 405, 495, 585],
      f: gLb,
      get: () => best1rm('dead'),
      show: () => gym(),
    },
    {
      id: 'g_ohp',
      n: 'Overhead press max',
      tiers: [95, 115, 135, 155, 185],
      f: gLb,
      get: () => best1rm('ohp'),
      show: () => gym(),
    },
    {
      id: 'g_total',
      n: 'Big three total',
      tiers: [500, 750, 1000, 1200, 1500],
      f: gLb,
      get: () => {
        const v = ['bench', 'squat', 'dead'].map(best1rm);
        return v.every((x) => x) ? v.reduce((a, b) => a + b, 0) : null;
      },
      show: () => gym(),
    },
    {
      id: 'g_push',
      n: 'Push-ups in one set',
      tiers: [10, 20, 30, 40, 50],
      f: gN,
      get: () => (S.meas.push || []).reduce((a, e) => Math.max(a, +e.v), 0) || null,
      show: () => !gym(),
    },
    {
      id: 'g_pullu',
      n: 'Pull-ups in one set',
      tiers: [1, 5, 10, 15, 20],
      f: gN,
      get: () => (S.meas.pull || []).reduce((a, e) => Math.max(a, +e.v), 0) || null,
      show: () => !gym(),
    },
    {
      id: 'g_sess',
      n: 'Strength sessions finished',
      tiers: [10, 25, 50, 100, 250],
      f: gN,
      get: () => gCount((d) => ['G', 'A', 'B'].includes(dsess(d))),
    },
  ],
  ranger: [
    { id: 'g_mile', n: 'Mile time', tiers: [720, 600, 540, 480, 420], lo: 1, f: gTime, get: () => gMin('mile') },
    { id: 'g_k5', n: '5K time', tiers: [2400, 2100, 1800, 1620, 1500], lo: 1, f: gTime, get: () => gMin('k5') },
    {
      id: 'g_miles',
      n: 'Miles walked',
      tiers: [50, 100, 250, 500, 1000],
      f: (v) => (v < 100 ? v.toFixed(1) : gN(v)) + ' mi',
      get: () => gSum('steps') / 2000,
    },
    {
      id: 'g_10k',
      n: 'Days with 10,000+ steps',
      tiers: [10, 30, 100, 200, 365],
      f: gN,
      get: () => gCount((d) => (dval(d, 'steps') || 0) >= 10000),
    },
    {
      id: 'g_end',
      n: 'Endurance sessions finished',
      tiers: [10, 25, 50, 100, 200],
      f: gN,
      get: () => gCount((d) => ['C', 'RI', 'L', 'W'].includes(dsess(d))) + gCount((d) => ddone(d, 'cardio')),
    },
  ],
  monk: [
    { id: 'g_medmin', n: 'Minutes meditated', tiers: [100, 500, 1000, 2500, 5000], f: gN, get: () => gSum('meditate') },
    {
      id: 'g_medrun',
      n: 'Longest meditation streak',
      tiers: [3, 7, 14, 30, 60, 100],
      f: (v) => gN(v) + ' days',
      get: () => {
        const ds = gDays().sort();
        let b = 0,
          r = 0,
          p = null;
        for (const d of ds) {
          if ((dval(d, 'meditate') || 0) > 0) {
            r = p && diffDays(p, d) === 1 ? r + 1 : 1;
            p = d;
            b = Math.max(b, r);
          }
        }
        return b;
      },
    },
    {
      id: 'g_sleepn',
      n: 'Nights at your sleep goal',
      tiers: [10, 30, 60, 120, 250],
      f: gN,
      get: () => gCount((d) => (dval(d, 'sleep') || 0) >= S.sys.sleep.target),
    },
    {
      id: 'g_journal',
      n: 'Journal entries',
      tiers: [10, 30, 100, 200, 365],
      f: gN,
      get: () => gCount((d) => ddone(d, 'journal')),
    },
    {
      id: 'g_yoga',
      n: 'Yoga and mobility sessions',
      tiers: [5, 15, 30, 60, 120],
      f: gN,
      get: () => gCount((d) => dsess(d) === 'Y'),
    },
  ],
  merchant: [
    {
      id: 'g_save',
      n: 'Savings',
      tiers: [500, 1000, 2500, 5000, 10000, 25000],
      f: (v) => vmoney(v),
      get: () => gLast('savings'),
    },
    {
      id: 'g_efund',
      n: 'Emergency fund',
      tiers: [1, 2, 3, 6],
      f: (v) => Math.round(v * 10) / 10 + ' months of bills',
      get: () => {
        const s = gLast('savings'),
          b = S.prof && +S.prof.fixed;
        return s != null && b > 0 ? s / b : null;
      },
      show: () => S.prof && +S.prof.fixed > 0,
    },
    {
      id: 'g_debt',
      n: 'Debt paid off',
      tiers: [25, 50, 75, 100],
      f: (v) => Math.round(v) + '%',
      get: () => {
        const a = S.meas.debt || [];
        if (!a.length) return null;
        const hi = Math.max(...a.map((e) => +e.v)),
          l = +a[a.length - 1].v;
        return hi > 0 ? ((hi - l) / hi) * 100 : null;
      },
      show: () => (S.meas.debt || []).some((e) => +e.v > 0),
    },
    { id: 'g_credit', n: 'Credit score', tiers: [670, 700, 740, 800], f: gN, get: () => gLast('credit') },
    {
      id: 'g_budget',
      n: 'Days spending logged on budget',
      tiers: [7, 30, 90, 180, 365],
      f: gN,
      get: () => {
        const lim = flex();
        return gCount((d) => {
          const v = dval(d, 'spend');
          return v != null && (lim == null || v <= lim);
        });
      },
    },
    {
      id: 'g_income',
      n: 'Hours of income work',
      tiers: [10, 25, 50, 100, 250],
      f: (v) => (v < 100 ? Math.round(v * 10) / 10 : gN(v)) + ' h',
      get: () => gSum('income') / 60,
    },
  ],
};
const gReached = (g, v) => (v == null ? 0 : g.tiers.filter((t) => (g.lo ? v <= t : v >= t)).length);
const gReward = (i) => ({ xp: 60 + 60 * i, gold: 20 + 15 * i });
function goalTick() {
  if (!S.prof) return;
  vTQ = null;
  S.goals = S.goals || {};
  const lines = [],
    fxs = [];
  for (const c of MAIN)
    for (const g of GOALS[c] || []) {
      if (g.show && !g.show()) continue;
      let v;
      try {
        v = g.get();
      } catch (e) {
        continue;
      }
      const r = gReached(g, v),
        had = S.goals[g.id] || 0;
      if (r > had) {
        let xp = 0,
          gold = 0;
        for (let i = had; i < r; i++) {
          const w = gReward(i);
          xp += w.xp;
          gold += w.gold;
        }
        gainXP(xp, c);
        S.gold += gold;
        fxs.push({
          kind: 'goal',
          cls: c,
          name: g.n,
          val: g.f(g.tiers[r - 1]),
          next: g.tiers[r] != null ? 'Next: ' + g.f(g.tiers[r]) : 'All milestones reached',
          r,
          tiers: g.tiers.length,
          xp,
          gold,
        });
        lines.push(
          CLASSES[c].n +
            ' · ' +
            g.n +
            ': ' +
            g.f(g.tiers[r - 1]) +
            (r - had > 1 ? ' (' + (r - had) + ' milestones)' : '') +
            ' · +' +
            xp +
            ' XP, +' +
            gold +
            ' gold',
        );
        S.goals[g.id] = r;
        log('Goal reached: ' + g.n + ' ' + g.f(g.tiers[r - 1]));
      }
    }
  vTQ = null;
  if (lines.length)
    notify({
      fx: fxs.length <= 3 ? fxs : null,
      head: 'System',
      title: lines.length > 1 ? lines.length + ' milestones reached' : 'Milestone reached',
      lines: lines
        .slice(0, 8)
        .concat(lines.length > 8 ? ['…and ' + (lines.length - 8) + ' more. See Player → Progress.'] : []),
    });
}
function goalsCard(c) {
  const L = (GOALS[c] || []).filter((g) => !g.show || g.show());
  let got = 0,
    all = 0;
  const rows = L.map((g) => {
    let v = null;
    try {
      v = g.get();
    } catch (e) {}
    const r = Math.max(gReached(g, v), (S.goals && S.goals[g.id]) || 0);
    got += r;
    all += g.tiers.length;
    const nx = g.tiers[r],
      pv = r ? g.tiers[r - 1] : g.lo ? (v != null ? Math.max(v, g.tiers[0] * 1.25) : null) : 0;
    const p =
      nx == null ? 1 : v == null ? 0 : g.lo ? clamp((pv - v) / (pv - nx), 0, 1) : clamp((v - pv) / (nx - pv), 0, 1);
    return (
      '<div class="grow"><div class="gtop"><b>' +
      esc(g.n) +
      '</b><span>' +
      (v == null ? 'Not logged yet' : esc(g.f(v))) +
      '</span></div><div class="gpips" aria-label="' +
      r +
      ' of ' +
      g.tiers.length +
      ' milestones">' +
      g.tiers
        .map((t, i) => '<i class="' + (i < r ? 'on' : i === r ? 'nx' : '') + '" title="' + esc(g.f(t)) + '"></i>')
        .join('') +
      '</div>' +
      '<div class="mb"><i style="width:' +
      (p * 100).toFixed(0) +
      '%;background:var(--glow)"></i></div><div class="gnx">' +
      (nx == null
        ? 'All milestones reached'
        : 'Next: ' + esc(g.f(nx)) + ' · +' + gReward(r).xp + ' XP, +' + gReward(r).gold + ' gold') +
      '</div></div>'
    );
  }).join('');
  return vcard('Class goals', got + ' of ' + all + ' milestones', '<div class="glist">' + rows + '</div>');
}
