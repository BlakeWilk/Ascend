// x-summons: Echoes. Keep one daily habit fully for 30 days and the discipline you poured into it
// takes form as an Echo, a companion spirit bound to that habit. Echoes grow with every day the habit
// is kept (tiers at 30/60/100/180/365 kept days), go dormant when the habit breaks, and reawaken after
// 7 kept days in a row. Each awake Echo adds +2% XP per tier to quests with its tag (max +20% total).
//
// State, S.ext.summ:
//   upTo  last date folded into the cache (YYYY-MM-DD) or null
//   c     { questId: { r: current run of kept days, n: habit name, g: tag } }
//   sm    { questId: { id, h: habit name, g: tag, at: date bound, k: days kept since the run began,
//                      t: tier 1-5, z: true when dormant, zs: date it went dormant } }
// A day counts for a quest when the quest was offered (in S.dh[date].q) and done (in .d). Days it was
// not offered leave the run alone. Days with no record at all (app not opened) count as missed for
// whatever would have been offered that day.
const XSUM_TIERS = [
  { d: 30, n: 'Kindled', f: 'Fledgling' },
  { d: 60, n: 'Bound', f: 'Grown' },
  { d: 100, n: 'Steadfast', f: 'Elder' },
  { d: 180, n: 'Exalted', f: 'Ancient' },
  { d: 365, n: 'Eternal', f: 'Eternal' },
];
const XSUM_ROMAN = ['', 'I', 'II', 'III', 'IV', 'V'];
const XSUM_WAKE = 7;
const XSUM_SKIP = { emerg: 1 };
const XSUM_HABIT = {
  train: 'Training sessions',
  steps: 'Daily steps',
  water: 'Water',
  protein: 'Protein',
  sleep: 'Sleep',
  cal: 'Calorie target',
  cardio: 'Zone 2 cardio',
  stretch: 'Stretching',
  meditate: 'Meditation',
  journal: 'Journal',
  bed: 'Bedtime',
  spend: 'Spending log',
  income: 'Income work',
  impulse: '24-hour rule',
  replace: 'Replacement habit',
  checkin: 'Evening check-in',
  assess: 'Weekly assessment',
};
const XSUM_COL = { str: '#ff9a4d', end: '#5fb4ff', vit: '#4fd1a5', dis: '#c08bff', for: '#ffd166' };
const XSUM_NAMES = {
  str: {
    a: ['Cairn', 'Basalt', 'Anvil', 'Flint', 'Granite', 'Ore'],
    b: ['back', 'maw', 'hide', 'fist', 'horn', 'heart'],
    s: ['Iron Ram', 'Stone Tortoise', 'Granite Bear', 'Anvil Boar', 'Ore Golem', 'Basalt Ox'],
  },
  end: {
    a: ['Gale', 'Swift', 'Drift', 'Long', 'Zephyr', 'Far'],
    b: ['stride', 'wing', 'foot', 'run', 'tail', 'reach'],
    s: ['Wind Hare', 'Gale Stag', 'Drift Hawk', 'Stride Wolf', 'Zephyr Fox', 'Cloud Heron'],
  },
  vit: {
    a: ['Moss', 'Fern', 'Bloom', 'Dew', 'Willow', 'Spring'],
    b: ['root', 'leaf', 'well', 'song', 'bud', 'vine'],
    s: ['Spring Fawn', 'Moss Turtle', 'Bloom Moth', 'Willow Otter', 'Dew Salamander', 'Fern Lynx'],
  },
  dis: {
    a: ['Still', 'Ember', 'Ash', 'Hush', 'Cinder', 'Calm'],
    b: ['wick', 'eye', 'glow', 'vow', 'coal', 'mind'],
    s: ['Ember Owl', 'Still Heron', 'Cinder Cat', 'Hush Crane', 'Ash Serpent', 'Candle Moth'],
  },
  for: {
    a: ['Gilt', 'Lantern', 'Coin', 'Brass', 'Amber', 'Glint'],
    b: ['purse', 'light', 'paw', 'tally', 'shine', 'keep'],
    s: ['Lantern Fox', 'Coin Magpie', 'Gilt Toad', 'Amber Beetle', 'Brass Raccoon', 'Glint Carp'],
  },
};
function xsumTag(g) {
  return XSUM_NAMES[g] ? g : 'dis';
}
// Stable name and species for an Echo, from the quest id and tag.
function xsumName(id, g) {
  const N = XSUM_NAMES[xsumTag(g)],
    h = hash('echo:' + id + ':' + g);
  return { n: N.a[h % 6] + N.b[(h >>> 3) % 6], s: N.s[(h >>> 6) % 6] };
}
function xsumTierOf(k) {
  let t = 0;
  for (let i = 0; i < XSUM_TIERS.length; i++) if (k >= XSUM_TIERS[i].d) t = i + 1;
  return t;
}
function xsumHabit(q) {
  if (!q) return 'Habit';
  if (XSUM_HABIT[q.id]) return XSUM_HABIT[q.id];
  if (q.id.startsWith('clean_')) {
    const k = (S.quits || []).find((x) => 'clean_' + x.id === q.id);
    if (k && k.name) return 'Free of ' + k.name;
  }
  return q.t || q.id;
}
// Quests that were offered on a date. Past days use the saved record; days with no record are
// rebuilt from the schedule (null if that fails).
function xsumOffered(date) {
  const r = S.dh && S.dh[date];
  if (r && Array.isArray(r.q)) return { q: r.q, d: Array.isArray(r.d) ? r.d : [], p: !!r.p };
  try {
    return { q: dailies(date).filter((q) => !q.opt).map((q) => q.id), d: [] };
  } catch (e) {
    return null;
  }
}
function xsumAwakeBonus(g) {
  const st = xs('summ');
  let b = 0;
  for (const k in st.sm) {
    const m = st.sm[k];
    if (m && !m.z && m.g === g) b += 0.02 * (m.t || 1);
  }
  return Math.min(0.2, b);
}
// Fold one day into the cache. ev collects announcements.
function xsumStep(st, date, ev) {
  const o = xsumOffered(date);
  // Rest pass day: the run is paused, neither counted nor broken.
  if (o && o.p) return;
  if (!o) {
    for (const k in st.c) st.c[k].r = 0;
    for (const k in st.sm) if (!st.sm[k].z) (st.sm[k].z = true), (st.sm[k].zs = date), ev.push({ k: 'sleep', m: st.sm[k] });
    return;
  }
  for (const id of o.q) {
    if (XSUM_SKIP[id]) continue;
    const c = st.c[id] || (st.c[id] = { r: 0, n: XSUM_HABIT[id] || id, g: 'dis' }),
      m = st.sm[id];
    if (o.d.includes(id)) {
      c.r++;
      if (m) {
        m.k++;
        const t = xsumTierOf(m.k);
        if (t > m.t) {
          m.t = t;
          ev.push({ k: 'tier', m });
        }
        if (m.z && c.r >= XSUM_WAKE) {
          m.z = false;
          delete m.zs;
          ev.push({ k: 'wake', m });
        }
      } else if (c.r >= XSUM_TIERS[0].d) {
        const nm = st.sm[id] = { id, h: c.n, g: xsumTag(c.g), at: date, k: c.r, t: xsumTierOf(c.r), z: false };
        ev.push({ k: 'new', m: nm });
      }
    } else {
      c.r = 0;
      if (m && !m.z) {
        m.z = true;
        m.zs = date;
        ev.push({ k: 'sleep', m });
      }
    }
  }
}
function xsumLines(e) {
  const m = e.m,
    nm = xsumName(m.id, m.g),
    T = XSUM_TIERS[m.t - 1] || XSUM_TIERS[0];
  if (e.k === 'new')
    return {
      title: 'Echo bound: ' + nm.n,
      lines: [
        '30 days of ' + m.h + ' kept. Your discipline has taken form: ' + nm.n + ', ' + T.f + ' ' + nm.s + '.',
        '+' + 2 * m.t + '% ' + TAG[m.g] + ' XP while it stays awake. See Player → Collection.',
      ],
    };
  if (e.k === 'tier')
    return {
      title: nm.n + ' grows',
      lines: [
        m.k + ' days of ' + m.h + '. ' + nm.n + ' is now ' + T.f + ' ' + nm.s + ' (Tier ' + XSUM_ROMAN[m.t] + ', ' + T.n + ').',
      ],
    };
  if (e.k === 'wake')
    return {
      title: nm.n + ' reawakens',
      lines: [XSUM_WAKE + ' days of ' + m.h + ' in a row. ' + nm.n + ' stirs and walks with you again.'],
    };
  return {
    title: nm.n + ' falls dormant',
    lines: [m.h + ' was missed. ' + nm.n + ' sleeps until you keep it ' + XSUM_WAKE + ' days in a row. It is not lost.'],
  };
}
// Draw a small original emblem per tag; dots around the ring show the tier.
function xsumEmblem(g, t) {
  const c = XSUM_COL[g] || XSUM_COL.dis,
    G = {
      str: '<path d="M32 17l13 7.5v15L32 47l-13-7.5v-15z" fill="none" stroke="' + c + '" stroke-width="3"/><path d="M32 25l6 3.5v7L32 39l-6-3.5v-7z" fill="' + c + '"/>',
      end: '<path d="M18 38l14-14 14 14M18 46l14-14 14 14" fill="none" stroke="' + c + '" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>',
      vit: '<path d="M32 16c10 8 14 16 10 24-3 6-11 8-16 4-6-5-5-17 6-28z" fill="none" stroke="' + c + '" stroke-width="3"/><path d="M32 46V28" stroke="' + c + '" stroke-width="2.5" stroke-linecap="round"/>',
      dis: '<path d="M32 15c3 8 11 11 11 21a11 11 0 0 1-22 0c0-6 4-8 5-13 3 3 3 6 6 7 2-5 0-10 0-15z" fill="none" stroke="' + c + '" stroke-width="3" stroke-linejoin="round"/><circle cx="32" cy="38" r="3.5" fill="' + c + '"/>',
      for: '<circle cx="32" cy="32" r="13" fill="none" stroke="' + c + '" stroke-width="3"/><rect x="28" y="28" width="8" height="8" fill="' + c + '" transform="rotate(45 32 32)"/>',
    };
  let dots = '';
  for (let i = 0; i < 5; i++) {
    const a = ((-90 + i * 72) * Math.PI) / 180,
      x = (32 + 27 * Math.cos(a)).toFixed(1),
      y = (32 + 27 * Math.sin(a)).toFixed(1);
    dots += '<circle cx="' + x + '" cy="' + y + '" r="2.6" fill="' + (i < t ? c : 'rgba(255,255,255,.18)') + '"/>';
  }
  return (
    '<svg class="xsum-em" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="22" fill="none" stroke="' +
    c +
    '" stroke-opacity=".35" stroke-width="1.5"' +
    (t >= 3 ? ' stroke-dasharray="3 3"' : '') +
    '/>' +
    (G[g] || G.dis) +
    dots +
    '</svg>'
  );
}
extReg({
  id: 'summ',
  init: () => ({ upTo: null, c: {}, sm: {} }),
  onDayEnd(info) {
    const st = xs('summ');
    if (!st.c || typeof st.c !== 'object') st.c = {};
    if (!st.sm || typeof st.sm !== 'object') st.sm = {};
    const prev = info.prev,
      end = info.today ? addDays(info.today, -1) : prev; // days between prev and today were missed
    if (!prev || (st.upTo && st.upTo >= end)) return; // clock moved back, or already done
    // Habit names and tags from yesterday's quest list (titles and tags aren't kept in history).
    let L = [];
    try {
      L = dailies(prev);
    } catch (e) {}
    const meta = {};
    for (const q of L) meta[q.id] = q;
    let start;
    if (st.upTo) start = addDays(st.upTo, 1);
    else {
      const ks = Object.keys(S.dh || {}).sort();
      start = ks.length ? ks[0] : prev;
    }
    const ev = [];
    if (diffDays(start, end) > 400) start = addDays(end, -400);
    for (let d = start, i = 0; d <= end && i < 402; d = addDays(d, 1), i++) {
      xsumStep(st, d, ev);
      if (d === prev)
        for (const id in meta)
          if (st.c[id]) {
            st.c[id].n = xsumHabit(meta[id]);
            st.c[id].g = xsumTag(meta[id].tag);
          }
    }
    // An Echo created this rollover takes yesterday's name and tag.
    for (const e of ev)
      if (e.k === 'new' && meta[e.m.id]) {
        e.m.h = xsumHabit(meta[e.m.id]);
        e.m.g = xsumTag(meta[e.m.id].tag);
      }
    st.upTo = end;
    // Drop cache entries for quests that are long gone and never became Echoes.
    for (const k in st.c) if (!st.c[k].r && !st.sm[k] && !meta[k]) delete st.c[k];
    // Keep announcements short after a long backfill: per Echo, its birth (or latest tier-up),
    // plus its latest sleep/wake change when that is still its state now.
    const by = {},
      out = [];
    for (const e of ev) (by[e.m.id] = by[e.m.id] || []).push(e);
    for (const id in by) {
      const es = by[id],
        nw = es.find((e) => e.k === 'new'),
        tr = es.filter((e) => e.k === 'tier').pop(),
        sw = es.filter((e) => e.k === 'sleep' || e.k === 'wake').pop();
      if (nw) out.push(nw);
      else if (tr) out.push(tr);
      if (sw && (sw.k === 'sleep') === !!sw.m.z && !(nw && sw.k === 'wake')) out.push(sw);
    }
    const push = (o) => {
      const n = sysMsg(Object.assign({ defer: true, src: 'Summon' }, o));
      if (n) info.msgs.push(n);
    };
    if (out.length > 3) {
      push({
        key: 'xsum-batch-' + prev,
        tone: 'reward',
        title: 'Echoes stir',
        lines: out.map((e) => xsumLines(e).title + '.').concat(['See Player → Collection.']),
      });
    } else
      for (const e of out) {
        const x = xsumLines(e);
        push({
          key: 'xsum-' + e.k + '-' + e.m.id + '-' + (e.k === 'tier' ? e.m.t : prev),
          once: e.k === 'new' || e.k === 'tier',
          tone: e.k === 'sleep' ? 'alert' : 'reward',
          title: x.title,
          lines: x.lines,
        });
      }
  },
  xpMult(tag) {
    return xsumAwakeBonus(tag);
  },
  onRender() {
    const el = $('xSumm');
    if (!el) return;
    const st = xs('summ'),
      sm = Object.values(st.sm || {}).sort((a, b) => !!a.z - !!b.z || b.t - a.t || b.k - a.k),
      c = st.c || {};
    let h = '<p class="hint xsum-intro">Keep one daily quest fully for 30 days and that discipline takes form as an <b>Echo</b>, a companion spirit bound to the habit. Echoes grow at 30, 60, 100, 180 and 365 days kept. Days the quest isn’t scheduled (rest days, other classes) don’t count against you.</p>';
    if (sm.length) {
      h += '<div class="xsum-grid">';
      for (const m of sm) {
        const nm = xsumName(m.id, m.g),
          T = XSUM_TIERS[m.t - 1] || XSUM_TIERS[0],
          nx = XSUM_TIERS[m.t],
          run = (c[m.id] && c[m.id].r) || 0;
        h +=
          '<div class="xsum-card' +
          (m.z ? ' z' : '') +
          '" style="--xc:' +
          (XSUM_COL[m.g] || XSUM_COL.dis) +
          '">' +
          xsumEmblem(m.g, m.t) +
          '<b class="xsum-n">' +
          esc(nm.n) +
          '</b><span class="xsum-s">' +
          esc(T.f + ' ' + nm.s) +
          '</span><span class="meta">Tier ' +
          XSUM_ROMAN[m.t] +
          ' · ' +
          T.n +
          ' · ' +
          AB[m.g] +
          '</span><span class="meta">' +
          esc(m.h) +
          ' · ' +
          m.k +
          ' days kept</span>' +
          (nx ? '<div class="bar"><i style="width:' + Math.round(((m.k - T.d) / (nx.d - T.d)) * 100) + '%"></i></div><span class="meta">' + (nx.d - m.k) + ' to Tier ' + XSUM_ROMAN[m.t + 1] + '</span>' : '<span class="meta">Final form</span>') +
          '<span class="xsum-st">' +
          (m.z ? 'Dormant · ' + Math.min(run, XSUM_WAKE) + '/' + XSUM_WAKE + ' to wake' : 'Awake · +' + 2 * m.t + '% ' + AB[m.g] + ' XP') +
          '</span>' +
          '<span class="meta">Bound ' +
          esc(m.at) +
          '</span></div>';
      }
      h += '</div>';
      const tags = Object.keys(TAG)
        .map((g) => [g, xsumAwakeBonus(g)])
        .filter((x) => x[1] > 0);
      h +=
        '<p class="note xsum-bonus">' +
        (tags.length
          ? 'Echo bonus now: ' + tags.map((x) => '+' + Math.round(x[1] * 100) + '% ' + TAG[x[0]]).join(', ') + ' XP. '
          : 'No Echo is awake, so there is no bonus right now. ') +
        'Each awake Echo adds +2% XP per tier to quests with its tag, up to +20% per tag from all Echoes. If you miss the habit on a day it’s scheduled, its Echo goes dormant (no bonus) but is never lost. Keep the habit ' +
        XSUM_WAKE +
        ' days in a row to wake it. Kept days still count toward its next tier while it sleeps.</p>';
    } else h += '<p class="meta">No Echoes yet.</p>';
    const forming = Object.entries(c)
      .filter(([id, x]) => !st.sm[id] && x.r >= 10)
      .sort((a, b) => b[1].r - a[1].r);
    if (forming.length) {
      h += '<h5 class="xsum-h">Forming</h5><div class="list">';
      for (const [, x] of forming)
        h +=
          '<div class="xsum-form" style="--xc:' +
          (XSUM_COL[x.g] || XSUM_COL.dis) +
          '"><div class="row"><b>' +
          esc(x.n) +
          '</b><span class="meta">' +
          x.r +
          '/30 days · ' +
          AB[xsumTag(x.g)] +
          '</span></div><div class="bar"><i style="width:' +
          Math.round((x.r / 30) * 100) +
          '%"></i></div></div>';
      h += '</div>';
    } else if (!sm.length) h += '<p class="meta">Habits kept 10 days in a row show up here as they take form.</p>';
    if (el._xsumH !== h) {
      el.innerHTML = h;
      el._xsumH = h;
    }
  },
  actions: {},
});
