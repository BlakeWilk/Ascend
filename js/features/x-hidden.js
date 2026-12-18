// Hidden quests: secret quests that stay invisible until a combination of real behavior reveals them.
// Each one has an unlock condition (checked in onDayEnd for day-based combos, onReconcile for same-day
// things), a vague hint shown in the codex before discovery, an objective with a deadline, and a reward.
// Limits: at most one new hidden quest per day, at most 2 active at once.
//
// State, S.ext.hidden:
//   q:     { [questId]: { st:'active'|'done'|'failed'|'lost', found, start, due, end, self:{day:1}, n, f } }
//   last:  day the last hidden quest was revealed (one per day)
//   early: { day: hour the all-clear first appeared }   (for the before-9 am combo)
//   pen:   { day: 1 } days that started with a penalty  (for the comeback combo)
//   gseen: [gate ids already looked at], gInit: true once existing gates were marked seen
const XHID_TAGS = {
  income: 'for',
  impulse: 'for',
  spend: 'for',
  meditate: 'dis',
  journal: 'dis',
  checkin: 'dis',
  bed: 'dis',
  assess: 'dis',
  steps: 'end',
  cardio: 'end',
  stretch: 'vit',
  water: 'vit',
  protein: 'vit',
  sleep: 'vit',
  cal: 'vit',
  replace: 'vit',
};
const XHID_ITEMN = (k) => (typeof ITEMS !== 'undefined' && ITEMS[k] ? ITEMS[k].n : k);

// Titles granted by hidden quests. Added to TITLES at load so the Player tab lists them.
const XHID_TITLES = {
  xh_gilded: { n: 'Gilded will', d: '+10% Fortune XP and +5% gold', m: { for: 0.1, gold: 0.05 }, cls: 'all' },
  xh_sentinel: { n: 'Weekend sentinel', d: '+5% all XP', m: { all: 0.05 }, cls: 'all' },
  xh_dawn: { n: 'Dawnbreaker', d: '+10% Discipline XP', m: { dis: 0.1 }, cls: 'all' },
  xh_unwavering: { n: 'The unwavering', d: '+5% all XP and +5% gold', m: { all: 0.05, gold: 0.05 }, cls: 'all' },
  xh_threshold: { n: 'Threshold walker', d: '+10% gold', m: { gold: 0.1 }, cls: 'all' },
  xh_rekindled: { n: 'Rekindled', d: 'Penalty losses halved', m: { pen: 1 }, cls: 'all' },
  xh_frost: { n: 'Frostborn', d: '+10% Vitality XP', m: { vit: 0.1 }, cls: 'monk' },
  xh_anvil: { n: 'Anvil heart', d: '+10% Strength XP', m: { str: 0.1 }, cls: 'fighter' },
  xh_trail: { n: 'Trailbound', d: '+10% Endurance XP', m: { end: 0.1 }, cls: 'ranger' },
  xh_oracle: { n: 'Coin oracle', d: '+10% gold', m: { gold: 0.1 }, cls: 'merchant' },
  xh_quiet: { n: 'Quiet flame', d: '+10% Discipline XP', m: { dis: 0.1 }, cls: 'breaker' },
};
if (typeof TITLES !== 'undefined')
  for (const [k, t] of Object.entries(XHID_TITLES))
    if (!TITLES[k]) TITLES[k] = Object.assign({ how: 'Reward of a hidden quest' }, t);

// ---- History helpers ----
const xhidTagCache = {};
function xhidTags(d) {
  // Map of quest id -> tag for the dailies offered on day d.
  if (d !== S.day && xhidTagCache[d]) return xhidTagCache[d];
  const m = {};
  try {
    for (const q of dailies(d)) m[q.id] = q.tag;
  } catch (e) {}
  if (d !== S.day) xhidTagCache[d] = m;
  return m;
}
function xhidDone(d) {
  const r = rec(d);
  return (r && Array.isArray(r.d) && r.d) || [];
}
function xhidTagDone(d, tag) {
  const ids = xhidDone(d);
  if (!ids.length) return false;
  const m = xhidTags(d);
  return ids.some((id) => (m[id] || XHID_TAGS[id]) === tag);
}
const xhidFull = (d) => (d === S.day ? !!(S.today && S.today.bonus) : S.hist[d] === 100);
const xhidSess = (d) => {
  const r = rec(d);
  return !!(r && r.s);
};
const xhidHas = (d, id) => xhidDone(d).includes(id);
function xhidCount(end, n, f) {
  let c = 0;
  for (let i = 0; i < n; i++) if (f(addDays(end, -i))) c++;
  return c;
}

// ---- Quest data ----
// when: 'day' (checked at day end with d = the day just finished) or 'now' (checked after every quest change).
// obj.k: clear (full-clear days) | tag (days with a quest of obj.tag cleared) | sess (training days) | self (tap Done, once per day)
// rep: re-arms after completion or failure (after cd days). retry: re-arms only after failure. Otherwise one chance.
const XHID_Q = [
  {
    id: 'aligned',
    name: 'Ledger of Resolve',
    hint: 'Something stirs when discipline and fortune align.',
    when: 'day',
    how: 'A 7-day streak while clearing a Fortune quest on 5 of the last 7 days.',
    cond: (d) => S.streak >= 7 && xhidCount(d, 7, (x) => xhidTagDone(x, 'for')) >= 5,
    obj: { k: 'tag', tag: 'for', n: 4, t: 'Clear a Fortune quest on 4 different days' },
    days: 6,
    rw: { xp: 300, g: 150, title: 'xh_gilded' },
  },
  {
    id: 'weekends',
    name: 'The Unresting',
    hint: 'Rest days reveal who you really are.',
    when: 'day',
    how: 'Three perfect weekends in a row.',
    cond: (d) => {
      if (dow(d) !== 0) return false;
      for (let k = 0; k < 3; k++) if (!xhidFull(addDays(d, -7 * k)) || !xhidFull(addDays(d, -7 * k - 1))) return false;
      return true;
    },
    obj: { k: 'clear', n: 5, t: 'Clear every daily on 5 days' },
    days: 7,
    retry: true,
    cd: 14,
    rw: { xp: 400, g: 150, title: 'xh_sentinel' },
  },
  {
    id: 'comeback',
    name: 'Ash and Ember',
    hint: 'A fall is only a story if you stand back up.',
    when: 'both',
    how: 'Clear every daily on the day after a penalty.',
    cond: (d, now) => {
      const st = xs('hidden');
      return now ? !!(st.pen[S.day] && S.today.bonus) : !!(st.pen[d] && S.hist[d] === 100);
    },
    obj: { k: 'clear', n: 3, t: 'Clear every daily on 3 days' },
    days: 4,
    rep: true,
    cd: 21,
    rw: { xp: 200, items: { shield: 1 } },
  },
  {
    id: 'dawn',
    name: 'First Light',
    hint: 'The early hours keep a secret.',
    when: 'now',
    how: 'Clear every daily before 9 am, three days running.',
    cond: () => {
      const e = xs('hidden').early;
      for (let i = 0; i < 3; i++) {
        const h = e[addDays(S.day, -i)];
        if (h == null || h >= 9) return false;
      }
      return true;
    },
    obj: { k: 'self', n: 1, t: 'Watch a sunrise outside with no phone in hand, then tap Done' },
    days: 3,
    rw: { xp: 150, g: 50, title: 'xh_dawn' },
  },
  {
    id: 'drill',
    name: 'Muscle Memory',
    hint: 'The body remembers every rep.',
    when: 'day',
    how: 'Finish a training session on 4 different days in one week.',
    cond: (d) => {
      const w = weekKey(d);
      let c = 0;
      for (let x = w; x <= d; x = addDays(x, 1)) if (xhidSess(x)) c++;
      return c >= 4;
    },
    obj: { k: 'sess', n: 3, t: 'Finish a training session on 3 different days' },
    days: 5,
    rep: true,
    cd: 14,
    rw: { xp: 250, items: { potion: 1 } },
  },
  {
    id: 'record',
    name: 'Past the Line',
    hint: 'Limits are only numbers until you break them.',
    when: 'now',
    how: 'Log a new personal record.',
    cond: () => ((S.today && S.today.prs) || []).length > 0,
    obj: { k: 'self', n: 1, t: 'Write down your next target and the date you will hit it, then tap Done' },
    days: 2,
    rep: true,
    cd: 10,
    rw: { xp: 120, g: 80 },
  },
  {
    id: 'thirty',
    name: 'The Sealed Floor',
    hint: 'A month of unbroken days opens a sealed door.',
    when: 'day',
    how: 'Reach a 30-day streak.',
    cond: () => S.streak >= 30,
    obj: { k: 'clear', n: 6, t: 'Clear every daily on 6 days' },
    days: 7,
    retry: true,
    cd: 30,
    rw: { xp: 800, items: { shield: 1 }, title: 'xh_unwavering' },
  },
  {
    id: 'gatewalker',
    name: 'Momentum',
    hint: 'Doors open easier for those already walking.',
    when: 'both',
    how: 'Clear a gate during a streak of 10 days or more.',
    cond: () => S.streak >= 10 && xhidNewGate(),
    obj: { k: 'clear', n: 3, t: 'Clear every daily on 3 days' },
    days: 4,
    rw: { xp: 400, g: 200, title: 'xh_threshold' },
  },
  {
    id: 'prism',
    name: 'Prism',
    hint: 'Many paths, one Player.',
    when: 'now',
    how: 'Clear quests from 4 different stats in one day.',
    cond: () => {
      const m = xhidTags(S.day),
        t = new Set(xhidDone(S.day).map((id) => m[id] || XHID_TAGS[id]).filter(Boolean));
      return t.size >= 4;
    },
    obj: { k: 'clear', n: 2, t: 'Clear every daily on 2 days' },
    days: 3,
    rep: true,
    cd: 30,
    rw: { xp: 200, g: 100 },
  },
  {
    id: 'rekindled',
    name: 'Rekindling',
    hint: 'What was lost can be rebuilt.',
    when: 'day',
    how: 'Build a 7-day streak after losing a streak of 14 days or more.',
    cond: () => S.streak >= 7 && S.best >= 14 && S.best >= S.streak + 7,
    obj: { k: 'clear', n: 5, t: 'Clear every daily on 5 days' },
    days: 6,
    retry: true,
    cd: 21,
    rw: { xp: 300, title: 'xh_rekindled' },
  },
  {
    id: 'frost',
    name: 'Cold Discipline',
    cls: 'monk',
    hint: 'Discomfort chosen freely becomes strength.',
    when: 'day',
    how: 'As a Monk, a 5-day streak with a Vitality quest cleared every one of those days.',
    cond: (d) => curCls() === 'monk' && S.streak >= 5 && xhidCount(d, 5, (x) => xhidTagDone(x, 'vit')) === 5,
    obj: { k: 'self', n: 3, t: 'Take a cold shower (at least 60 seconds) on 3 days, and tap Done each time' },
    days: 5,
    rw: { xp: 300, items: { draught: 1 }, title: 'xh_frost' },
  },
  {
    id: 'anvil',
    name: 'The Anvil',
    cls: 'fighter',
    hint: 'Iron answers only to repetition.',
    when: 'day',
    how: 'As a Fighter, finish training sessions on 3 of the last 4 days.',
    cond: (d) => curCls() === 'fighter' && xhidCount(d, 4, xhidSess) >= 3,
    obj: { k: 'tag', tag: 'str', n: 3, t: 'Clear a Strength quest on 3 different days' },
    days: 5,
    rw: { xp: 350, items: { tonic: 1 }, title: 'xh_anvil' },
  },
  {
    id: 'trail',
    name: 'The Long Road',
    cls: 'ranger',
    hint: 'The road is longer than it looks, and so are you.',
    when: 'day',
    how: 'As a Ranger, hit your step goal 5 days running.',
    cond: (d) => curCls() === 'ranger' && xhidCount(d, 5, (x) => xhidHas(x, 'steps')) === 5,
    obj: { k: 'tag', tag: 'end', n: 4, t: 'Clear an Endurance quest on 4 different days' },
    days: 6,
    rw: { xp: 350, items: { elixir: 1 }, title: 'xh_trail' },
  },
  {
    id: 'ledger',
    name: 'Every Coin Counted',
    cls: 'merchant',
    hint: 'Every coin leaves a trace.',
    when: 'day',
    how: 'As a Merchant, log your spending on 6 of the last 7 days.',
    cond: (d) => curCls() === 'merchant' && xhidCount(d, 7, (x) => xhidHas(x, 'spend')) >= 6,
    obj: { k: 'self', n: 1, t: 'Move a set amount into savings or toward a debt, then tap Done' },
    days: 3,
    rw: { g: 300, items: { ledgerx: 1 }, title: 'xh_oracle' },
  },
  {
    id: 'quiet',
    name: 'Quiet Hours',
    cls: 'breaker',
    hint: 'The quietest battles leave the deepest marks.',
    when: 'day',
    how: 'With Chainbreaker on, stay free of a habit 7 days running.',
    cond: (d) => subOn() && xhidCount(d, 7, (x) => xhidDone(x).some((id) => id.startsWith('clean_'))) === 7,
    obj: { k: 'self', n: 1, t: 'Spend one evening fully offline, no screens after dinner, then tap Done' },
    days: 3,
    rw: { xp: 300, title: 'xh_quiet' },
  },
];
const xhidQ = (id) => XHID_Q.find((q) => q.id === id);

function xhidNewGate() {
  const st = xs('hidden'),
    lim = addDays(S.day, -1);
  return (S.gates || []).some((g) => g.status === 'cleared' && g.end >= lim && !st.gseen.includes(g.id || g.name));
}
function xhidMarkGates() {
  const st = xs('hidden');
  for (const g of S.gates || [])
    if (g.status === 'cleared') {
      const k = g.id || g.name;
      if (!st.gseen.includes(k)) st.gseen.push(k);
    }
  if (st.gseen.length > 200) st.gseen.splice(0, st.gseen.length - 200);
}

// ---- Progress ----
function xhidProg(q, e) {
  const o = q.obj,
    end = S.day < e.due ? S.day : e.due;
  let c = 0;
  for (let d = e.start; d <= end; d = addDays(d, 1)) {
    const ok =
      o.k === 'clear'
        ? xhidFull(d)
        : o.k === 'tag'
          ? xhidTagDone(d, o.tag)
          : o.k === 'sess'
            ? xhidSess(d)
            : o.k === 'self'
              ? !!(e.self && e.self[d])
              : false;
    if (ok) c++;
  }
  return Math.min(c, o.n);
}
function xhidRwText(rw) {
  const p = [];
  if (rw.xp) p.push('+' + rw.xp + ' XP');
  if (rw.g) p.push('+' + rw.g + ' gold');
  for (const [k, n] of Object.entries(rw.items || {})) p.push(XHID_ITEMN(k) + (n > 1 ? ' ×' + n : ''));
  if (rw.title && TITLES[rw.title]) p.push('title “' + TITLES[rw.title].n + '”');
  return p.join(', ');
}
function xhidLeft(e) {
  const l = diffDays(S.day, e.due) + 1;
  return l <= 1 ? 'Ends tonight' : l + ' days left';
}

// ---- Lifecycle ----
function xhidActive() {
  const st = xs('hidden');
  return XHID_Q.filter((q) => st.q[q.id] && st.q[q.id].st === 'active');
}
function xhidEligible(q) {
  const e = xs('hidden').q[q.id];
  if (!e) return true;
  if (e.st === 'active' || e.st === 'lost') return false;
  const ago = diffDays(e.end || e.start, S.day);
  if (e.st === 'done') return !!q.rep && ago >= (q.cd || 14);
  if (e.st === 'failed') return !!(q.rep || q.retry) && ago >= (q.cd || 7);
  return false;
}
function xhidReveal(q, defer) {
  const st = xs('hidden'),
    old = st.q[q.id] || {};
  st.q[q.id] = {
    st: 'active',
    found: old.found || S.day,
    start: S.day,
    due: addDays(S.day, q.days - 1),
    self: {},
    n: old.n || 0,
    f: old.f || 0,
  };
  st.last = S.day;
  log('Hidden quest revealed: ' + q.name);
  return sysMsg({
    key: 'xhid-u-' + q.id + '-' + S.day,
    src: 'Hidden quest',
    tone: 'reward',
    title: 'Hidden quest: ' + q.name,
    lines: [
      'A hidden quest has appeared.',
      q.obj.t + ' within ' + q.days + ' days.',
      'Reward: ' + xhidRwText(q.rw) + '.',
    ],
    defer,
  });
}
function xhidComplete(q, e, defer) {
  const rw = q.rw,
    lines = [q.name + ' cleared.', 'Reward: ' + xhidRwText(rw) + '.'];
  if (rw.xp) gainXP(rw.xp);
  if (rw.g) S.gold += rw.g;
  for (const [k, n] of Object.entries(rw.items || {})) S.inv[k] = (S.inv[k] || 0) + n;
  if (rw.title && TITLES[rw.title] && !S.titles.includes(rw.title)) {
    S.titles.push(rw.title);
    lines.push('Title earned: ' + TITLES[rw.title].n + '. Equip it on the Player tab.');
  }
  e.st = 'done';
  e.end = S.day;
  e.n = (e.n || 0) + 1;
  log('Hidden quest complete: ' + q.name);
  return sysMsg({
    key: 'xhid-c-' + q.id + '-' + S.day,
    src: 'Hidden quest',
    tone: 'reward',
    title: 'Hidden quest complete',
    lines,
    defer,
  });
}
function xhidExpire(q, e) {
  const again = !!(q.rep || q.retry);
  e.st = again ? 'failed' : 'lost';
  e.end = e.due;
  e.f = (e.f || 0) + 1;
  log('Hidden quest expired: ' + q.name);
  return sysMsg({
    key: 'xhid-x-' + q.id + '-' + S.day,
    src: 'Hidden quest',
    tone: 'info',
    title: 'Hidden quest faded',
    lines: [q.name + ' expired unfinished.', again ? 'The signs may return.' : 'It will not return.'],
    defer: true,
  });
}
// Completes any active quest whose objective is met. Returns notices (deferred) or pops them.
function xhidCheckDone(defer) {
  const st = xs('hidden'),
    out = [];
  for (const q of xhidActive()) {
    const e = st.q[q.id];
    if (xhidProg(q, e) >= q.obj.n) {
      const n = xhidComplete(q, e, defer);
      if (n) out.push(n);
    }
  }
  return out;
}
// Reveals at most one new quest if the limits allow. mode: 'day' or 'now'.
function xhidTryUnlock(mode, d, defer) {
  const st = xs('hidden');
  if (st.last === S.day || xhidActive().length >= 2) return null;
  for (const q of XHID_Q) {
    if (q.when !== mode && q.when !== 'both') continue;
    if (!xhidEligible(q)) continue;
    let ok = false;
    try {
      ok = !!q.cond(d, mode === 'now');
    } catch (e) {
      ok = false;
    }
    if (ok) return xhidReveal(q, defer);
  }
  return null;
}
function xhidPrune(o, keep) {
  const lim = addDays(S.day, -keep);
  for (const k of Object.keys(o)) if (k < lim) delete o[k];
}
function xhidFix() {
  const st = xs('hidden');
  if (!st.q || typeof st.q !== 'object') st.q = {};
  if (!st.early || typeof st.early !== 'object') st.early = {};
  if (!st.pen || typeof st.pen !== 'object') st.pen = {};
  if (!Array.isArray(st.gseen)) st.gseen = [];
  if (!st.gInit) {
    xhidMarkGates();
    st.gInit = true;
  }
  return st;
}

extReg({
  id: 'hidden',
  init: () => ({ q: {}, last: null, early: {}, pen: {}, gseen: [], gInit: false }),
  onDayEnd(info) {
    const st = xhidFix(),
      push = (n) => n && info.msgs.push(n);
    if (S.penalty && S.penalty.since === info.today) st.pen[info.today] = 1;
    // Finish or expire running quests first (the day just ended is now in history).
    for (const n of xhidCheckDone(true)) push(n);
    for (const q of xhidActive()) {
      const e = st.q[q.id];
      if (S.day > e.due) push(xhidExpire(q, e));
    }
    push(xhidTryUnlock('day', info.prev, true));
    xhidMarkGates();
    xhidPrune(st.early, 30);
    xhidPrune(st.pen, 30);
  },
  onReconcile() {
    const st = xhidFix();
    if (S.today && S.today.bonus && st.early[S.day] == null) st.early[S.day] = new Date().getHours();
    xhidCheckDone(false);
    xhidTryUnlock('now', S.day, false);
    xhidMarkGates();
  },
  onRender() {
    const st = xhidFix(),
      t = $('xTodayHidden'),
      c = $('xHidden');
    if (t) {
      const act = xhidActive();
      t.innerHTML = act.length
        ? '<div class="list xhid-list">' +
          act
            .map((q) => {
              const e = st.q[q.id],
                p = xhidProg(q, e),
                selfDone = e.self && e.self[S.day],
                left = diffDays(S.day, e.due) + 1;
              return (
                '<div class="gate act xhid"><div class="gh"><span class="rk xhid-rk">?</span><div class="tt">' +
                (q.cls ? qTag(q.cls) : '') +
                '<span class="xhid-src">Hidden quest</span><b>' +
                esc(q.name) +
                '</b><div class="meta">' +
                esc(q.obj.t) +
                '</div></div></div>' +
                '<div><div class="ch"><span class="meta">Progress ' +
                p +
                ' of ' +
                q.obj.n +
                '</span><span class="meta"' +
                (left <= 1 ? ' style="color:var(--red)"' : '') +
                '>' +
                xhidLeft(e) +
                '</span></div><div class="bar" style="height:4px"><i style="width:' +
                Math.round((p / q.obj.n) * 100) +
                '%"></i></div></div>' +
                '<div class="meta">Reward: ' +
                esc(xhidRwText(q.rw)) +
                '</div>' +
                (q.obj.k === 'self'
                  ? '<button class="btn' +
                    (selfDone ? ' ghost' : '') +
                    '" data-a="xhiddone" data-id="' +
                    q.id +
                    '"' +
                    (selfDone ? ' disabled' : '') +
                    '>' +
                    (selfDone ? 'Logged today' : 'Done') +
                    '</button>'
                  : '') +
                '</div>'
              );
            })
            .join('') +
          '</div>'
        : '';
    }
    if (c) {
      const found = XHID_Q.filter((q) => st.q[q.id]).length,
        label = { active: 'Active', done: 'Completed', failed: 'Faded · may return', lost: 'Lost' };
      c.innerHTML =
        '<p class="note xhid-count">' +
        found +
        ' of ' +
        XHID_Q.length +
        ' found</p><div class="list xhid-codex">' +
        XHID_Q.map((q) => {
          const e = st.q[q.id];
          if (!e)
            return (
              '<div class="sk xhid-unk"><div class="tt"><b class="d">???</b>' +
              (q.cls ? ' ' + qTag(q.cls) : '') +
              '<div class="hint" style="margin:2px 0 0">' +
              esc(q.hint) +
              '</div></div></div>'
            );
          return (
            '<div class="sk xhid-' +
            e.st +
            (e.st === 'done' ? ' own' : '') +
            '"><div class="tt"><b class="d">' +
            esc(q.name) +
            '</b>' +
            (q.cls ? ' ' + qTag(q.cls) : '') +
            '<div class="hint" style="margin:2px 0 0">' +
            esc(q.how) +
            '</div><div class="hint" style="margin:2px 0 0">' +
            esc(q.obj.t) +
            ' in ' +
            q.days +
            ' days · ' +
            esc(xhidRwText(q.rw)) +
            '</div></div><span class="xhid-st">' +
            esc(label[e.st] || e.st) +
            (e.n > 1 ? ' ×' + e.n : '') +
            '</span></div>'
          );
        }).join('') +
        '</div>';
    }
  },
  actions: {
    xhiddone(id) {
      const st = xhidFix(),
        q = xhidQ(id),
        e = q && st.q[id];
      if (!e || e.st !== 'active' || q.obj.k !== 'self' || S.day > e.due) return;
      if (!e.self) e.self = {};
      if (e.self[S.day]) return;
      e.self[S.day] = 1;
      toast('Logged. The System saw it.');
      commit();
    },
  },
});
