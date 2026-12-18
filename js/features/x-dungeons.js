// x-dungeons: Dungeon runs. Short 3-5 day story arcs built around one real-life challenge.
// The player enters one from the Dungeons tab (#xDung). Each day is a floor; clear it (self-report,
// or automatically when the objective maps to a daily quest) before the day ends. Missing a floor
// fails the run. Clearing the last floor clears the dungeon (boss room) and pays out.
// State: S.ext.dung = { act: null | { id, start, done:[bool per floor], flee }, cd: { id: clearedDate },
//                       hist: [{ id, n, r:'cleared'|'failed'|'retreated', s, e }] }
const XDUN_XP = { E: 150, D: 250, C: 400, B: 600, A: 900, S: 1400 };
const XDUN_GOLD = { E: 50, D: 80, C: 130, B: 200, A: 300, S: 500 };
const XDUN_LOSS = { E: 0.03, D: 0.04, C: 0.05, B: 0.06, A: 0.08, S: 0.1 };
const XDUN_CD = 14;
const XDUN_SHOW = 4;
// Auto-clear helpers. avail(r,date): the data needed is recorded that day. ok(r,date): objective met.
const xdunQ = (id) => ({
  avail: (r) => !!(r && r.q && r.q.includes(id)),
  ok: (r) => !!(r && r.d && r.d.includes(id)),
  strict: true,
  lab: (DQN && DQN[id]) || id,
});
const XDUN = [
  {
    id: 'cold',
    n: 'Cold Shower Dungeon',
    rank: 'D',
    obj: 'Take a cold shower: at least one full minute of cold water.',
    cls: ['all'],
    intro: 'A gate of frost opens behind the bathroom door. The air inside does not move.',
    beats: [
      'Floor 1. Ice coats the walls. Your breath hitches. Stay under it.',
      'Floor 2. The cold no longer surprises you. It only tests you.',
    ],
    boss: 'Boss room: the Rime Warden. It feeds on hesitation and finds none. The frost cracks and falls away.',
    title: { k: 'xd_frost', n: 'Frostbound', d: '+5% Vitality XP', m: { vit: 0.05 } },
  },
  {
    id: 'nospend',
    n: 'No-Spend Vault',
    rank: 'C',
    obj: 'Spend nothing on non-essentials today. Bills, rent and groceries are allowed.',
    cls: ['all'],
    auto: {
      avail: (r) => !!(r && r.v && r.v.spend != null),
      ok: (r) => !!(r && r.v && +r.v.spend === 0),
      strict: false,
      lab: 'Spending log at 0',
    },
    intro: 'A sealed vault. Every coin you carry grows heavier with each step inside.',
    beats: [
      'Floor 1. Merchants whisper from the walls. Walk past them.',
      'Floor 2. A glittering stall blocks the corridor. It is a mimic. Do not open your purse.',
      'Floor 3. The whispers grow quieter. Your purse grows heavier.',
    ],
    boss: 'Boss room: the Gilded Maw, hungry for one more purchase. You give it nothing. It starves.',
    gold: 1.5,
    item: 'shield',
  },
  {
    id: 'early',
    n: 'Early Riser’s Spire',
    rank: 'B',
    obj: 'Be out of bed by 6:30 am (or 30 minutes before your usual time).',
    cls: ['all'],
    intro: 'A tower that only opens before dawn. Its doors close the moment the sun clears the roofs.',
    beats: [
      'Floor 1. The stairwell is dark and silent. You climb while the city sleeps.',
      'Floor 2. Grey light at the arrow slits. You are ahead of it.',
      'Floor 3. Your legs ache from yesterday. The steps do not care. Climb.',
      'Floor 4. Wind howls through the upper windows. The summit is one floor away.',
    ],
    boss: 'Boss room: the Dusk Sentinel guards the roof. You arrive before it wakes. Dawn belongs to you.',
    title: { k: 'xd_dawn', n: 'Dawnclimber', d: '+5% Discipline XP', m: { dis: 0.05 } },
  },
  {
    id: 'screen',
    n: 'Screen Fast',
    rank: 'D',
    obj: 'No phone for the first hour after you wake up.',
    cls: ['all'],
    intro: 'A hall of dead screens. Each one flickers when you look away.',
    beats: [
      'Floor 1. A screen lights up beside you. It wants your first hour. Refuse it.',
      'Floor 2. The flickering slows. The silence is louder than the notifications were.',
    ],
    boss: 'Boss room: the Glass Siren sings in a thousand alert tones. You do not turn your head. It shatters.',
  },
  {
    id: 'hydra',
    n: 'Hydration Depths',
    rank: 'E',
    obj: 'Hit your water target (8 glasses if you do not track water).',
    cls: ['all'],
    auto: xdunQ('water'),
    intro: 'A dry well leads down into a cavern of cracked stone. Something below is thirsty.',
    beats: [
      'Floor 1. Dust in the air. Drink and press on.',
      'Floor 2. The stone sweats moisture. The cavern answers your rhythm.',
    ],
    boss: 'Boss room: the Parched Colossus, crumbling. You are not. One strike and it turns to sand.',
    item: 'potion',
  },
  {
    id: 'steps',
    n: 'Step Labyrinth',
    rank: 'C',
    obj: 'Hit your daily step target (10,000 steps if you do not track steps).',
    cls: ['all'],
    auto: xdunQ('steps'),
    intro: 'Walls rise from the pavement and fold into a maze. The only way out is forward.',
    beats: [
      'Floor 1. Every corridor looks the same. Count the turns. Keep walking.',
      'Floor 2. The walls shift behind you. Standing still is the only way to lose.',
      'Floor 3. Your feet know the rhythm now. The maze starts to thin.',
    ],
    boss: 'Boss room: the Minotaur of Idle Hours. It waits for you to sit. You never do.',
    title: { k: 'xd_maze', n: 'Mazewalker', d: '+5% Endurance XP', m: { end: 0.05 } },
  },
  {
    id: 'sugar',
    n: 'Sugar Crypt',
    rank: 'B',
    obj: 'No added sugar: no sweets, soda, desserts or sweetened drinks.',
    cls: ['all'],
    intro: 'A crypt that smells of caramel. The sweetness is a lure. The dead here all took a bite.',
    beats: [
      'Floor 1. Candied skulls line the shelves. Do not touch them.',
      'Floor 2. Cravings rise like a fog. It passes if you do not feed it.',
      'Floor 3. A banquet table, laid for one. Walk around it.',
      'Floor 4. The air clears. Food tastes like food again.',
    ],
    boss: 'Boss room: the Honeyed Lich offers you one bite. One bite is how it wins. You decline.',
    title: { k: 'xd_crypt', n: 'Cryptbreaker', d: '+5% Vitality XP and +5% gold', m: { vit: 0.05, gold: 0.05 } },
  },
  {
    id: 'sleep',
    n: 'Sleep Sanctum',
    rank: 'C',
    obj: 'Hit your sleep target (7.5 hours if you do not track sleep).',
    cls: ['all'],
    auto: xdunQ('sleep'),
    intro: 'A temple of soft dark. Its keepers only open the next door to the rested.',
    beats: [
      'Floor 1. Lanterns dim as you enter. Rest is the key here.',
      'Floor 2. The keepers watch. Last night counted.',
      'Floor 3. Your mind is sharper. The corridors are shorter than they were.',
    ],
    boss: 'Boss room: the Restless Shade, made of every late night. You are rested. It cannot hold its shape.',
    item: 'pass',
  },
  {
    id: 'barracks',
    n: 'Iron Barracks',
    rank: 'C',
    obj: 'Finish today’s strength session (or 100 push-ups on a rest day).',
    cls: ['fighter'],
    auto: {
      avail: (r) => !!(r && r.q && r.q.includes('train')),
      ok: (r) => !!(r && r.s),
      strict: false,
      lab: 'Training session',
    },
    intro: 'An abandoned fort. Rusted weapons on the racks. The drill ground is still marked.',
    beats: ['Floor 1. A training dummy wakes and raises its shield. Break it.', 'Floor 2. The racks rattle. The fort remembers soldiers.'],
    boss: 'Boss room: the Drill Golem counts your reps. It loses count before you do.',
    title: { k: 'xd_drill', n: 'Drillmaster', d: '+5% Strength XP', m: { str: 0.05 } },
  },
  {
    id: 'pass',
    n: 'Windrunner Pass',
    rank: 'B',
    obj: 'Run, ride or walk briskly for 30 minutes.',
    cls: ['ranger'],
    intro: 'A mountain trail where the wind pushes back. Ranger tracks fade into the mist.',
    beats: [
      'Floor 1. The trail climbs. Find your pace and hold it.',
      'Floor 2. Mist swallows the path. Trust your stride.',
      'Floor 3. Stones slide under your feet. Keep moving.',
    ],
    boss: 'Boss room: the Gale Stalker, fast as weather. You do not outrun it. You outlast it.',
    title: { k: 'xd_gale', n: 'Galestrider', d: '+5% Endurance XP', m: { end: 0.05 } },
  },
  {
    id: 'mona',
    n: 'Silent Monastery',
    rank: 'A',
    obj: 'Meditate today (your meditation daily, or 10 minutes).',
    cls: ['monk'],
    auto: xdunQ('meditate'),
    intro: 'A monastery with no bells. Its monks speak only by stillness.',
    beats: [
      'Floor 1. Sit. The floor is cold. Your thoughts are loud.',
      'Floor 2. A monk passes without a sound. You noticed. You let it go.',
      'Floor 3. The noise in your head drifts like smoke.',
      'Floor 4. Hours feel like minutes. The inner door creaks open.',
    ],
    boss: 'Boss room: the Thousand-Voiced Mind. Every worry you own speaks at once. You breathe. They fall silent.',
    title: { k: 'xd_quiet', n: 'Quiet blade', d: '+10% Discipline XP', m: { dis: 0.1 } },
  },
  {
    id: 'count',
    n: 'Counting House',
    rank: 'B',
    obj: 'Log every expense today and move at least $5 into savings.',
    cls: ['merchant'],
    intro: 'A countinghouse buried under the market. The ledgers here balance themselves, or eat the clerk.',
    beats: [
      'Floor 1. Dust on the scales. Write down every coin.',
      'Floor 2. A ledger flips open by itself. Your numbers match.',
      'Floor 3. The vault door hums. Small deposits add up.',
    ],
    boss: 'Boss room: the Auditor of Coin, a figure made of receipts. It checks your books. They balance.',
    gold: 1.5,
    title: { k: 'xd_ledger', n: 'Ledgerkeeper', d: '+10% gold', m: { gold: 0.1 } },
  },
  {
    id: 'throne',
    n: 'The Hollow Throne',
    rank: 'S',
    obj: 'Clear every required daily quest today.',
    cls: ['all'],
    auto: {
      avail: (r) => !!(r && r.q && r.q.length),
      ok: (r, date) =>
        date === S.day ? dailies(S.day).filter((q) => !q.opt).every(isDone) || !!S.today.pass : S.hist[date] === 100,
      strict: true,
      lab: 'All dailies',
    },
    intro: 'A crown floats above an empty throne. Every player who reached for it fell on one bad day.',
    beats: [
      'Floor 1. Five floors, no rest. The throne room is not patient.',
      'Floor 2. Armored shades line the hall. They kneel only to the consistent.',
      'Floor 3. Halfway. The walls whisper that one day off would not matter. It would.',
      'Floor 4. The crown hums. It recognizes the pattern in your steps.',
    ],
    boss: 'Boss room: the Hollow King rises, made of every day you almost quit. Five floors stand behind you. He breaks.',
    item: 'shield',
    title: { k: 'xd_crown', n: 'Crownless king', d: '+5% all XP and +5% gold', m: { all: 0.05, gold: 0.05 } },
  },
];
// Length is the number of story beats plus the boss floor.
XDUN.forEach((d) => {
  d.len = d.beats.length + 1;
  if (d.title && typeof TITLES === 'object' && !TITLES[d.title.k])
    TITLES[d.title.k] = { n: d.title.n, d: d.title.d, m: d.title.m, how: 'Clear the ' + d.n, cls: 'all' };
});
const xdunDef = (id) => XDUN.find((d) => d.id === id);
const xdunXP = (d) => XDUN_XP[d.rank] || 150;
const xdunGold = (d) => Math.round((XDUN_GOLD[d.rank] || 50) * (d.gold || 1));
const xdunSuits = (d, c) => d.cls.includes('all') || d.cls.includes(c);
function xdunSt() {
  const st = xs('dung');
  if (!st.cd || typeof st.cd !== 'object') st.cd = {};
  if (!Array.isArray(st.hist)) st.hist = [];
  if (st.act && !xdunDef(st.act.id)) st.act = null;
  if (st.act && !Array.isArray(st.act.done)) st.act.done = [];
  return st;
}
// Days left on cooldown (0 when free).
function xdunCD(st, id) {
  const c = st.cd[id];
  if (!c) return 0;
  const d = diffDays(c, S.day);
  return d < 0 ? 0 : Math.max(0, XDUN_CD - d);
}
function xdunFloorIdx(a) {
  return diffDays(a.start, S.day);
}
function xdunRewardText(d) {
  const p = [xdunXP(d).toLocaleString() + ' XP', xdunGold(d) + ' gold'];
  if (d.item && ITEMS[d.item]) p.push(ITEMS[d.item].n);
  if (d.title) p.push('title “' + d.title.n + '”');
  return p.join(', ');
}
function xdunEnd(st, r, endDay) {
  const a = st.act;
  st.hist.unshift({ id: a.id, n: xdunDef(a.id).n, r, s: a.start, e: endDay || S.day });
  if (st.hist.length > 30) st.hist.length = 30;
  st.act = null;
}
// Pays the reward. Returns the notice lines.
function xdunPay(st, d, endDay) {
  const xp = xdunXP(d),
    gd = xdunGold(d),
    lines = [d.boss, 'Dungeon cleared. +' + xp.toLocaleString() + ' XP, +' + gd + ' gold.'];
  gainXP(xp);
  S.gold = (S.gold || 0) + gd;
  if (d.item && ITEMS[d.item]) {
    S.inv[d.item] = (S.inv[d.item] || 0) + 1;
    lines.push('Item gained: ' + ITEMS[d.item].n + '.');
  }
  if (d.title && !S.titles.includes(d.title.k)) {
    S.titles.push(d.title.k);
    lines.push('Title earned: ' + d.title.n + ' (' + d.title.d + '). Equip it on the Player tab.');
  }
  st.cd[d.id] = endDay || S.day;
  xdunEnd(st, 'cleared', endDay);
  log('Dungeon cleared: ' + d.n + ' (+' + xp + ' XP)');
  return lines;
}
// Marks today's floor cleared. Returns true if the whole dungeon got cleared.
function xdunClearToday(st, how) {
  const a = st.act;
  if (!a) return false;
  const d = xdunDef(a.id),
    i = xdunFloorIdx(a);
  if (i < 0 || i >= d.len || a.done[i]) return false;
  a.done[i] = true;
  if (i === d.len - 1) {
    const lines = xdunPay(st, d);
    sysMsg({ key: 'xdun-clr-' + d.id + '-' + a.start, tone: 'reward', title: d.n + ' cleared', lines, src: 'Dungeon' });
    return true;
  }
  sysMsg({
    key: 'xdun-fl-' + d.id + '-' + a.start + '-' + i,
    title: 'Floor ' + (i + 1) + ' cleared',
    lines: [d.n + ': ' + (i + 1) + ' of ' + d.len + ' floors down.' + (how ? ' ' + how : ''), 'The next floor opens tomorrow.'],
    src: 'Dungeon',
  });
  return false;
}
function xdunAutoNow(d) {
  if (!d.auto) return { avail: false, ok: false };
  const r = rec(S.day);
  const avail = d.auto.avail(r, S.day);
  return { avail, ok: avail && d.auto.ok(r, S.day) };
}
function xdunList(st) {
  const c = curCls(),
    wk = weekKey(S.day),
    act = st.act && st.act.id;
  const pool = XDUN.filter((d) => xdunSuits(d, c) && d.id !== act && !xdunCD(st, d.id)).sort(
    (a, b) => hash(wk + a.id) - hash(wk + b.id),
  );
  const own = pool.filter((d) => d.cls.includes(c)),
    pick = own.slice(0, 1);
  for (const d of pool) if (pick.length < XDUN_SHOW && !pick.includes(d)) pick.push(d);
  return pick;
}
function xdunCard(d, extra, btn) {
  return (
    '<div class="gate xdun"><div class="gh"><span class="rk" style="color:' +
    GC[d.rank] +
    '">' +
    d.rank +
    '</span><div class="tt"><b>' +
    esc(d.n) +
    '</b><div class="meta">' +
    (d.cls.includes('all') ? 'Any class' : d.cls.map((c) => (CLASSES[c] ? CLASSES[c].n : c)).join(', ')) +
    ' · ' +
    d.len +
    ' days · ' +
    esc(xdunRewardText(d)) +
    '</div><p style="margin:6px 0 0">' +
    esc(d.intro) +
    '</p><p class="hint">Each day: ' +
    esc(d.obj) +
    (d.auto ? ' <span class="xdun-auto">Auto-clears from your ' + esc(d.auto.lab) + ' when tracked.</span>' : '') +
    '</p>' +
    (extra || '') +
    '</div></div>' +
    (btn ? '<div class="row">' + btn + '</div>' : '') +
    '</div>'
  );
}
function xdunStrip(a, d) {
  const i = xdunFloorIdx(a);
  let h = '<div class="xdun-strip" aria-label="Floors">';
  for (let k = 0; k < d.len; k++)
    h +=
      '<span class="' +
      (a.done[k] ? 'ok' : k === i ? 'cur' : '') +
      (k === d.len - 1 ? ' boss' : '') +
      '" title="Floor ' +
      (k + 1) +
      (k === d.len - 1 ? ' (boss)' : '') +
      '">' +
      (k === d.len - 1 ? 'B' : k + 1) +
      '</span>';
  return h + '</div>';
}
function xdunRenderToday(st) {
  const el = $('xTodayDung');
  if (!el) return;
  const a = st.act;
  if (!a) {
    el.innerHTML = '';
    return;
  }
  const d = xdunDef(a.id),
    i = Math.max(0, Math.min(d.len - 1, xdunFloorIdx(a))),
    boss = i === d.len - 1,
    done = !!a.done[i],
    au = xdunAutoNow(d);
  const beat = boss ? 'Boss floor. The final room waits behind this door.' : d.beats[i];
  let act = '';
  if (done) act = '<p class="hint xdun-ok">Floor cleared. The next floor opens tomorrow.</p>';
  else if (au.avail && d.auto.strict)
    act = '<p class="hint">Auto-clears when your ' + esc(d.auto.lab) + ' daily is done.</p>';
  else
    act =
      (au.avail ? '<p class="hint">Auto-clears from your ' + esc(d.auto.lab) + ', or report it yourself.</p>' : '') +
      '<div class="row"><button class="btn" data-a="xdunclr" data-id="' +
      d.id +
      '">Cleared today’s floor</button></div>';
  el.innerHTML =
    '<div class="gate act xdun-act"><div class="gh"><span class="rk" style="color:' +
    GC[d.rank] +
    '">' +
    d.rank +
    '</span><div class="tt"><div class="sysmk" aria-hidden="true">Dungeon</div><b>' +
    esc(d.n) +
    '</b><div class="meta">Floor ' +
    (i + 1) +
    ' of ' +
    d.len +
    (boss ? ' · boss room' : '') +
    '</div><p class="xdun-beat">' +
    esc(beat) +
    '</p><p style="margin:6px 0 0"><b>Objective:</b> ' +
    esc(d.obj) +
    '</p>' +
    xdunStrip(a, d) +
    act +
    '</div></div></div>';
}
function xdunRenderGates(st) {
  const el = $('xDung');
  if (!el) return;
  let h =
    '<p class="note" style="margin:0">Short story runs built on one real challenge. Clear a floor each day. Miss a day and the run fails. One dungeon at a time.</p>';
  const a = st.act;
  if (a) {
    const d = xdunDef(a.id),
      i = Math.max(0, Math.min(d.len - 1, xdunFloorIdx(a)));
    h += xdunCard(
      d,
      '<div class="meta" style="margin-top:6px">Active · floor ' + (i + 1) + ' of ' + d.len + '</div>' + xdunStrip(a, d),
      '<button class="ghost" data-a="xdunflee" data-id="' +
        d.id +
        '">' +
        (a.flee === S.day ? 'Tap again to retreat (run ends, no reward)' : 'Retreat') +
        '</button>',
    ).replace('gate xdun', 'gate act xdun');
  }
  const L = xdunList(st);
  h += L.length
    ? L.map((d) =>
        xdunCard(
          d,
          '',
          a
            ? '<button class="btn" disabled>Another dungeon is active</button>'
            : '<button class="btn" data-a="xdunin" data-id="' + d.id + '">Enter</button>',
        ),
      ).join('')
    : '<p class="note">No dungeons open right now. New ones appear each week.</p>';
  const cds = XDUN.filter((d) => xdunCD(st, d.id));
  if (cds.length)
    h +=
      '<p class="hint">Sealed after a clear: ' +
      cds.map((d) => esc(d.n) + ' (' + xdunCD(st, d.id) + ' d)').join(', ') +
      '.</p>';
  h += '<p class="hint">Dungeon list rotates every Monday.</p>';
  if (st.hist.length)
    h +=
      '<details class="fold"><summary>Dungeon history (' +
      st.hist.length +
      ')</summary><ul class="list xdun-hist">' +
      st.hist
        .slice(0, 20)
        .map(
          (x) =>
            '<li class="xdun-' +
            x.r +
            '"><b>' +
            esc(x.n) +
            '</b> <span class="meta">· ' +
            esc(x.r) +
            ' · ' +
            esc(x.s) +
            (x.e && x.e !== x.s ? ' → ' + esc(x.e) : '') +
            '</span></li>',
        )
        .join('') +
      '</ul></details>';
  el.innerHTML = h;
}
extReg({
  id: 'dung',
  init: () => ({ act: null, cd: {}, hist: [] }),
  onDayEnd(info) {
    const st = xdunSt(),
      a = st.act;
    if (!a) return;
    const d = xdunDef(a.id),
      t = info.today;
    // Clock moved backwards past the start: restart the run from today.
    if (t < a.start) {
      a.start = t;
      a.done = [];
      return;
    }
    // Walk every floor whose day has passed.
    for (let k = 0, pauses = 0; k < d.len; k++) {
      const date = addDays(a.start, k);
      if (date >= t) break;
      // Rest pass day on an uncleared floor: pause the run by pushing the start back one day.
      if (!a.done[k] && S.dh[date] && S.dh[date].p && pauses < 30) {
        a.start = addDays(a.start, 1);
        pauses++;
        k--;
        continue;
      }
      if (!a.done[k] && d.auto) {
        const r = S.dh[date];
        if (r && d.auto.avail(r, date) && d.auto.ok(r, date)) a.done[k] = true;
      }
      if (a.done[k]) continue;
      const loss = Math.round(need(S.lvl) * (XDUN_LOSS[d.rank] || 0.03) * penFactor());
      loseXP(loss, true);
      xdunEnd(st, 'failed', date);
      log('Dungeon failed: ' + d.n + ' (−' + loss + ' XP)');
      const n = sysMsg({
        key: 'xdun-fail-' + d.id + '-' + date,
        defer: true,
        tone: 'alert',
        title: 'Dungeon failed',
        lines: [
          d.n + ': floor ' + (k + 1) + ' was left uncleared (' + date + ').',
          'The gate collapses behind you. −' + loss + ' XP. Your streak is untouched.',
          'You can enter it again from the Dungeons tab.',
        ],
        src: 'Dungeon',
      });
      if (n) info.msgs.push(n);
      return;
    }
    // All floors done (e.g. the last floor auto-cleared from recorded data) but not paid yet.
    if (d.len && a.done.length >= d.len && a.done.slice(0, d.len).every(Boolean)) {
      const end = addDays(a.start, d.len - 1);
      const lines = xdunPay(st, d, end);
      const n = sysMsg({ key: 'xdun-clr-' + d.id + '-' + a.start, defer: true, tone: 'reward', title: d.n + ' cleared', lines, src: 'Dungeon' });
      if (n) info.msgs.push(n);
    }
  },
  onReconcile() {
    const st = xdunSt(),
      a = st.act;
    if (!a) return;
    const d = xdunDef(a.id),
      i = xdunFloorIdx(a);
    if (i < 0 || i >= d.len || a.done[i]) return;
    const au = xdunAutoNow(d);
    if (au.ok) xdunClearToday(st, 'Recorded automatically.');
  },
  onRender() {
    const st = xdunSt();
    xdunRenderToday(st);
    xdunRenderGates(st);
  },
  actions: {
    xdunin(id) {
      const st = xdunSt(),
        d = xdunDef(id);
      if (!d) return;
      if (st.act) return toast('Finish or retreat from your current dungeon first.');
      if (xdunCD(st, id)) return toast('Sealed for ' + xdunCD(st, id) + ' more days.');
      st.act = { id, start: S.day, done: [] };
      log('Entered dungeon: ' + d.n);
      sysMsg({
        key: 'xdun-in-' + id + '-' + S.day + '-' + st.hist.length,
        title: 'Dungeon entered: ' + d.n,
        lines: [d.intro, d.len + ' floors. One floor a day: ' + d.obj, 'Miss a day and the run fails.'],
        src: 'Dungeon',
      });
      // Today's objective may already be met.
      commit();
    },
    xdunclr() {
      const st = xdunSt();
      if (!st.act) return;
      xdunClearToday(st);
      commit();
    },
    xdunflee() {
      const st = xdunSt(),
        a = st.act;
      if (!a) return;
      if (a.flee !== S.day) {
        a.flee = S.day;
        save();
        render();
        return;
      }
      const d = xdunDef(a.id);
      xdunEnd(st, 'retreated');
      log('Retreated from ' + d.n);
      sysMsg({ key: 'xdun-flee-' + d.id + '-' + S.day, title: 'Retreat', lines: [d.n + ' abandoned. No reward, no penalty.'], src: 'Dungeon' });
      save();
      render();
    },
  },
});
