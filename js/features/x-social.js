// x-social: party mode (offline, code-based) and the opt-in tester leaderboard (GitHub issue + Action).
// Everything works through GitHub alone: no backend. See docs/SOCIAL.md.
//
// Party codes: base64url of a JSON array
//   [v, uid, handle, class, level, streak, date, hist14, gate|0, minuteStamp, checksum]
//   hist14 = S.hist % for the 14 days ending on `date` (the last entry is today's live %), -1 = no record.
//   gate   = [id, name, length, startDate].
// State (S.ext.social): { me, handle, members:[{u,h,c,l,s,d,t,g,hist:{date:%},at}], gate, gates:{id:{r,n,day}}, sort }
const XSOC_V = 1,
  XSOC_MAX = 4,
  XSOC_MAIN = ['fighter', 'ranger', 'monk', 'merchant'];
const XSOC = { board: { st: 'idle', data: null, src: '', err: '' }, url: null, urlRead: false, pend: 0 };

function xsocClean(s, max) {
  return Array.from(
    String(s ?? '')
      .normalize('NFKC')
      .replace(/[^\p{L}\p{N} _.\-]/gu, '')
      .replace(/\s+/g, ' ')
      .trim(),
  )
    .slice(0, max || 24)
    .join('')
    .trim();
}
// FNV-1a, 8 hex chars. Must match ck() in .github/scripts/leaderboard.mjs. A light tamper check only.
function xsocCk(s) {
  let h = 0x811c9dc5;
  s = String(s);
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(16).padStart(8, '0');
}
function xsocB64(str) {
  let bin = '';
  for (const b of new TextEncoder().encode(str)) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
function xsocUnB64(s) {
  s = String(s).replace(/-/g, '+').replace(/_/g, '/');
  while (s.length % 4) s += '=';
  const bin = atob(s);
  return new TextDecoder('utf-8', { fatal: true }).decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
}
const xsocDate = (d) => typeof d === 'string' && /^\d{4}-\d\d-\d\d$/.test(d) && !isNaN(pd(d));
const xsocInt = (x, a, b) => Number.isInteger(x) && x >= a && x <= b;
const xsocId = () => (Math.random().toString(36).slice(2, 10) + 'xxxx').slice(0, 8);
const xsocRepo = () => {
  const r = typeof APP !== 'undefined' && APP.repo ? String(APP.repo).trim() : '';
  return /^[A-Za-z0-9-]+\/[A-Za-z0-9._-]+$/.test(r) ? r : '';
};
const xsocHandle = () => xsocClean(xs('social').handle || S.name || '') || 'Player';

// ---- party codes ----
function xsocCanon(a) {
  const g = a[8] ? a[8].join('~') : '';
  return ['ascend-party', a[0], a[1], a[2], a[3], a[4], a[5], a[6], a[7].join(','), g, a[9]].join('|');
}
function xsocEncode(o) {
  const a = [XSOC_V, o.u, o.h, o.c, o.l, o.s, o.d, o.p, o.g ? [o.g.id, o.g.n, o.g.len, o.g.start] : 0, o.t];
  a.push(xsocCk(xsocCanon(a)));
  return xsocB64(JSON.stringify(a));
}
// Returns the snapshot object or null when the code is malformed or the checksum fails.
function xsocDecode(code) {
  try {
    let s = String(code || '').trim();
    const m = s.match(/[?&#]party=([A-Za-z0-9_-]+)/);
    if (m) s = m[1];
    s = s.replace(/\s+/g, '');
    if (!/^[A-Za-z0-9_-]{20,1500}$/.test(s)) return null;
    const a = JSON.parse(xsocUnB64(s));
    if (!Array.isArray(a) || a.length !== 11 || a[0] !== XSOC_V) return null;
    const [, u, h, c, l, st, d, p, g, t, k] = a;
    if (typeof u !== 'string' || !/^[a-z0-9]{4,12}$/.test(u)) return null;
    if (typeof h !== 'string' || !h || xsocClean(h) !== h) return null;
    if (typeof c !== 'string' || !/^[a-z]{2,12}$/.test(c)) return null;
    if (!xsocInt(l, 1, 999) || !xsocInt(st, 0, 3650) || !xsocDate(d) || !xsocInt(t, 0, 1e9)) return null;
    if (!Array.isArray(p) || p.length !== 14 || !p.every((x) => xsocInt(x, -1, 100))) return null;
    let gate = null;
    if (g !== 0) {
      if (!Array.isArray(g) || g.length !== 4) return null;
      const [gi, gn, gl, gs] = g;
      if (typeof gi !== 'string' || !/^[a-z0-9]{4,12}$/.test(gi)) return null;
      if (typeof gn !== 'string' || !gn || xsocClean(gn, 30) !== gn) return null;
      if (!xsocInt(gl, 3, 14) || !xsocDate(gs)) return null;
      gate = { id: gi, n: gn, len: gl, start: gs };
    }
    if (k !== xsocCk(xsocCanon(a.slice(0, 10)))) return null;
    return { u, h, c, l, s: st, d, p, g: gate, t };
  } catch (e) {
    return null;
  }
}
// Today's live % of required dailies (same formula as rollover()).
function xsocLive() {
  try {
    const L = dailies(S.day).filter((q) => !q.opt),
      n = L.length;
    if (!n) return -1;
    const d = S.today && S.today.pass ? n : L.filter(passes).length;
    return Math.round((d / n) * 100);
  } catch (e) {
    return -1;
  }
}
function xsocMine() {
  const st = xs('social'),
    p = [];
  for (let i = 0; i < 14; i++) {
    const dt = addDays(S.day, i - 13);
    p.push(i === 13 ? xsocLive() : S.hist[dt] == null ? -1 : clamp(Math.round(+S.hist[dt]) || 0, 0, 100));
  }
  return {
    u: st.me,
    h: xsocHandle(),
    c: XSOC_MAIN.includes(curCls()) ? curCls() : S.cls || 'fighter',
    l: clamp(S.lvl | 0, 1, 999),
    s: clamp(S.streak | 0, 0, 3650),
    d: S.day,
    p,
    g: st.gate,
    t: Math.floor(Date.now() / 60000),
  };
}
const xsocMyCode = () => xsocEncode(xsocMine());
const xsocLink = (code) => location.origin + location.pathname + '?party=' + code;

// Adds or updates a member from a code. Returns a short result string for a toast.
function xsocImport(text) {
  const st = xs('social'),
    o = xsocDecode(text);
  if (!o) return 'That party code is not valid. Ask for a fresh one.';
  if (o.u === st.me) return 'That is your own code.';
  let m = st.members.find((x) => x.u === o.u);
  if (!m) {
    if (st.members.length >= XSOC_MAX) return 'Your party is full (' + XSOC_MAX + ' members). Remove one first.';
    m = { u: o.u, hist: {}, t: -1, at: Date.now() };
    st.members.push(m);
  } else if (o.t < m.t) return 'That code is older than the one you have for ' + m.h + '.';
  for (let i = 0; i < 14; i++) {
    const dt = addDays(o.d, i - 13);
    // The last day of a code is still in progress, so a newer code may lower it (it only rises in practice).
    if (o.p[i] >= 0 || i === 13 || m.hist[dt] == null) m.hist[dt] = o.p[i];
  }
  const ks = Object.keys(m.hist).sort();
  while (ks.length > 60) delete m.hist[ks.shift()];
  const fresh = m.t === -1;
  Object.assign(m, { h: o.h, c: o.c, l: o.l, s: o.s, d: o.d, t: o.t, g: o.g });
  // Remember every gate a member was in, so a member who settled (and dropped the gate from newer codes)
  // still counts: their days decide the shared result.
  if (!Array.isArray(m.gids)) m.gids = [];
  if (o.g && !m.gids.includes(o.g.id)) m.gids = m.gids.concat(o.g.id).slice(-6);
  log('Party: ' + (fresh ? 'added ' : 'updated ') + o.h);
  return (fresh ? 'Added ' : 'Updated ') + o.h + ' to your party.';
}

// ---- party gate ----
// Day status for one participant: 'ok' (100%), 'fail' (a finished day under 100%), 'wait' (not covered yet).
function xsocDay(who, day) {
  if (who === 'me') {
    if (day > S.day) return 'wait';
    if (day === S.day) return xsocLive() === 100 ? 'ok' : 'wait';
    const v = S.hist[day];
    return v == null ? 'fail' : +v >= 100 ? 'ok' : 'fail';
  }
  if (!who.d || day > who.d) return 'wait';
  const v = who.hist[day];
  if (day === who.d) return v === 100 ? 'ok' : 'wait';
  if (v == null) return diffDays(day, who.d) <= 13 ? 'fail' : 'wait';
  return v >= 100 ? 'ok' : 'fail';
}
function xsocGateEval() {
  const st = xs('social'),
    g = st.gate;
  if (!g) return null;
  const days = [];
  for (let i = 0; i < g.len; i++) days.push(addDays(g.start, i));
  const ppl = [{ who: 'me', h: xsocHandle() }].concat(
    st.members
      .filter((m) => (m.g && m.g.id === g.id) || (m.gids || []).includes(g.id))
      .map((m) => ({ who: m, h: m.h })),
  );
  let fail = false,
    all = true;
  for (const p of ppl) {
    p.days = days.map((d) => xsocDay(p.who, d));
    if (p.days.includes('fail')) fail = true;
    if (p.days.includes('wait')) all = false;
  }
  const r = fail ? 'fail' : all && ppl.length >= 2 ? 'clear' : 'open';
  return { g, days, ppl, r };
}
const xsocReward = (g) => ({ xp: 30 * g.len, gold: 10 * g.len });
// Settles the active gate if its result is final. Returns true when something changed (caller saves).
function xsocSettle() {
  const st = xs('social'),
    ev = xsocGateEval();
  if (!ev || ev.r === 'open') return false;
  const g = ev.g,
    names = ev.ppl.map((p) => p.h).join(', ');
  st.gates[g.id] = { r: ev.r, n: g.n, day: S.day };
  st.gate = null;
  if (ev.r === 'clear') {
    const rw = xsocReward(g);
    gainXP(rw.xp);
    S.gold += rw.gold;
    log('Party gate cleared: ' + g.n + ' (+' + rw.xp + ' XP, +' + rw.gold + ' gold)');
    sysMsg({
      key: 'xsoc-clear-' + g.id,
      once: true,
      tone: 'reward',
      src: 'Party',
      title: 'Party gate cleared',
      lines: [g.n + ': every member cleared every day. ' + names + '.', '+' + rw.xp + ' XP, +' + rw.gold + ' gold.'],
      force: true,
    });
  } else {
    log('Party gate failed: ' + g.n);
    sysMsg({
      key: 'xsoc-fail-' + g.id,
      once: true,
      tone: 'alert',
      src: 'Party',
      title: 'Party gate failed',
      lines: [g.n + ': a member left a day unfinished. The party falls together.'],
      force: true,
    });
  }
  return true;
}
function xsocSettleLater() {
  if (XSOC.pend) return;
  XSOC.pend = setTimeout(() => {
    XSOC.pend = 0;
    try {
      if (xsocSettle()) commit();
    } catch (e) {
      logErr('social.settle: ' + (e && e.message));
    }
  }, 0);
}

// ---- leaderboard ----
function xsocRankBlock() {
  const o = {
    v: 1,
    handle: xsocHandle(),
    class: XSOC_MAIN.includes(curCls()) ? curCls() : 'fighter',
    level: clamp(S.lvl | 0, 1, 999),
    rank: rankOf(clamp(S.lvl | 0, 1, 999)),
    streak: clamp(S.streak | 0, 0, 3650),
    best: 0,
    days: clamp(S.born ? diffDays(S.born, S.day) + 1 : 1, 1, 3650),
    version: String(APP.version || '0.0.0'),
  };
  o.best = clamp(Math.max(S.best | 0, o.streak), 0, o.days);
  o.streak = Math.min(o.streak, o.best);
  o.ck = xsocCk(
    ['ascend-rank', o.v, o.handle, o.class, o.level, o.rank, o.streak, o.best, o.days, o.version].join('|'),
  );
  return o;
}
function xsocIssueUrl() {
  const repo = xsocRepo(),
    o = xsocRankBlock();
  const body =
    'Submitted from Ascend. Please do not edit the block below: the leaderboard bot reads it.\n\n' +
    '```ascend-rank\n' +
    JSON.stringify(o) +
    '\n```\n';
  return (
    'https://github.com/' +
    repo +
    '/issues/new?labels=leaderboard&title=' +
    encodeURIComponent('[rank] ' + o.handle + ' · Lv ' + o.level) +
    '&body=' +
    encodeURIComponent(body)
  );
}
function xsocBoardOk(d) {
  return d && typeof d === 'object' && Array.isArray(d.players);
}
async function xsocLoadBoard() {
  const repo = xsocRepo(),
    B = XSOC.board;
  if (!repo || B.st === 'loading') return;
  B.st = 'loading';
  xsocDrawBoard();
  const srcs = ['leaderboard.json', 'https://raw.githubusercontent.com/' + repo + '/HEAD/leaderboard.json'];
  for (const u of srcs) {
    try {
      const r = await fetch(u, { cache: 'no-store' });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      const d = await r.json();
      if (!xsocBoardOk(d)) throw new Error('bad board');
      Object.assign(B, { st: 'ok', data: d, src: u, err: '', at: Date.now() });
      xsocDrawBoard();
      return;
    } catch (e) {
      B.err = String((e && e.message) || e);
    }
  }
  B.st = 'err';
  xsocDrawBoard();
}

// ---- rendering ----
// Only rewrite a container when its HTML changed, so typed text and focus survive re-renders.
function xsocPut(el, h) {
  if (el && el._xh !== h) {
    el.innerHTML = h;
    el._xh = h;
  }
}
function xsocSub(host, id) {
  let el = $(id);
  if (!el) {
    el = document.createElement('div');
    el.id = id;
    host.appendChild(el);
  }
  return el;
}
const XSOC_CELL = (v) => (v == null ? 'unk' : v >= 100 ? 'full' : v > 0 ? 'part' : 'miss');
function xsocStrip(get, endDay) {
  let h = '<span class="xsoc-strip" aria-label="Last 7 days">';
  for (let i = 6; i >= 0; i--) {
    const dt = addDays(endDay, -i),
      v = get(dt);
    h +=
      '<i class="' +
      XSOC_CELL(v) +
      '" title="' +
      esc(dt + ': ' + (v == null || v < 0 ? 'no record' : v + '%')) +
      '"></i>';
  }
  return h + '</span>';
}
function xsocAge(m) {
  const d = diffDays(m.d, S.day);
  return d <= 0 ? 'code from today' : d === 1 ? 'code from yesterday' : 'code from ' + d + ' days ago';
}
const xsocCls = (c) => (CLASSES[c] ? CLASSES[c].n : esc(c));
function xsocMemberHTML(m, st) {
  const v = (dt) => {
    if (dt > m.d) return null;
    const x = m.hist[dt];
    return x == null || x < 0 ? (dt < m.d ? 0 : null) : x;
  };
  let gate = '';
  if (m.g) {
    const done = st.gates[m.g.id];
    if (st.gate && st.gate.id === m.g.id) gate = '<div class="meta">In your party gate</div>';
    else if (done)
      gate = '<div class="meta">Gate “' + esc(m.g.n) + '”: ' + (done.r === 'clear' ? 'cleared' : 'failed') + '</div>';
    else
      gate =
        '<div class="meta">Invites you to the party gate “' +
        esc(m.g.n) +
        '” (' +
        m.g.len +
        ' days from ' +
        esc(m.g.start) +
        ')</div>' +
        (st.gate
          ? '<div class="hint">Finish or leave your current gate to join.</div>'
          : '<div class="row"><button class="btn" data-a="xsocjoin" data-id="' +
            esc(m.u) +
            '">Join gate</button></div>');
  }
  return (
    '<li class="xsoc-mem"><div class="xsoc-top"><b>' +
    esc(m.h) +
    '</b> <span class="meta">' +
    xsocCls(m.c) +
    ' · Lv ' +
    m.l +
    ' · ' +
    m.s +
    '-day streak</span></div><div class="xsoc-mid">' +
    xsocStrip(v, S.day) +
    '<span class="meta">' +
    xsocAge(m) +
    '</span><button class="ghost xsoc-x" data-a="xsocdel" data-id="' +
    esc(m.u) +
    '" aria-label="Remove ' +
    esc(m.h) +
    '">Remove</button></div>' +
    gate +
    '</li>'
  );
}
function xsocGateHTML(st) {
  const ev = xsocGateEval();
  if (!ev) {
    const opts = [];
    for (let i = 3; i <= 14; i++)
      opts.push('<option value="' + i + '"' + (i === 7 ? ' selected' : '') + '>' + i + ' days</option>');
    return (
      '<details class="fold xsoc-new"><summary>Create a party gate</summary>' +
      '<p class="hint">Rule: everyone clears all dailies every day. Both clear or both fail. Your code carries the gate; party members join it from your code.</p>' +
      '<div class="form"><input class="w" id="xsocGName" maxlength="30" placeholder="Gate name, e.g. Iron Week" aria-label="Party gate name">' +
      '<select id="xsocGLen" aria-label="Length">' +
      opts.join('') +
      '</select><select id="xsocGStart" aria-label="Start"><option value="0">Starts today</option><option value="1">Starts tomorrow</option></select>' +
      '<button class="btn w" data-a="xsocgate">Create gate</button></div></details>'
    );
  }
  const g = ev.g,
    rw = xsocReward(g),
    dayN = clamp(diffDays(g.start, S.day) + 1, 0, g.len);
  let rows = '';
  for (const p of ev.ppl) {
    rows +=
      '<div class="xsoc-grow"><span class="xsoc-gn">' +
      esc(p.h) +
      (p.who === 'me' ? ' (you)' : '') +
      '</span><span class="xsoc-days">' +
      p.days
        .map(
          (s, i) =>
            '<i class="g' +
            s +
            '" title="' +
            esc(ev.days[i]) +
            ': ' +
            (s === 'ok' ? 'cleared' : s === 'fail' ? 'not cleared' : 'waiting') +
            '"></i>',
        )
        .join('') +
      '</span></div>';
  }
  const waitMembers = ev.ppl.filter((p) => p.who !== 'me' && p.days.includes('wait')).map((p) => p.h);
  return (
    '<div class="gate act xsoc-gate"><div class="gh"><span class="rk" style="color:var(--gold)">P</span><div class="tt"><b>' +
    esc(g.n) +
    '</b><div class="meta">Party gate · ' +
    g.len +
    ' days from ' +
    esc(g.start) +
    ' · ' +
    (dayN < 1 ? 'starts ' + esc(g.start) : 'day ' + dayN + ' of ' + g.len) +
    ' · reward ' +
    rw.xp +
    ' XP, ' +
    rw.gold +
    ' gold</div><p class="hint" style="margin:6px 0 0">Everyone clears all dailies every day. Both clear or both fail.</p></div></div>' +
    rows +
    (ev.ppl.length < 2
      ? '<p class="hint">No one has joined yet. Send your party code; members join from it, then send theirs back.</p>'
      : waitMembers.length
        ? '<p class="hint">Waiting for an updated code from ' +
          esc(waitMembers.join(', ')) +
          ' to cover the remaining days.</p>'
        : '') +
    '<div class="row"><button class="ghost" data-a="xsocleave">Leave gate</button></div></div>'
  );
}
function xsocDrawParty() {
  const host = $('xParty');
  if (!host) return;
  const st = xs('social'),
    me = xsocMine(),
    code = xsocEncode(me);
  // URL import offer
  let offer = '';
  if (XSOC.url) {
    const o = xsocDecode(XSOC.url);
    offer = o
      ? '<div class="gate act xsoc-offer"><b>Party invite from ' +
        esc(o.h) +
        '</b><div class="meta">' +
        xsocCls(o.c) +
        ' · Lv ' +
        o.l +
        (o.g ? ' · party gate “' + esc(o.g.n) + '”' : '') +
        '</div><div class="row"><button class="btn" data-a="xsocurl">Add to party</button><button class="ghost" data-a="xsocurlno">Dismiss</button></div></div>'
      : '';
  }
  const mine =
    '<li class="xsoc-mem xsoc-me"><div class="xsoc-top"><b>' +
    esc(me.h) +
    '</b> <span class="meta">(you) · ' +
    xsocCls(me.c) +
    ' · Lv ' +
    me.l +
    ' · ' +
    me.s +
    '-day streak</span></div><div class="xsoc-mid">' +
    xsocStrip(
      (dt) => (dt === S.day ? (me.p[13] < 0 ? null : me.p[13]) : S.hist[dt] == null ? null : +S.hist[dt]),
      S.day,
    ) +
    '<span class="meta">live</span></div></li>';
  const top =
    offer +
    '<p class="note" style="margin-top:0">Party mode works offline with codes. Swap codes with friends (any chat app), paste theirs below, and resend yours when you want them to see your latest days.</p>' +
    '<ul class="list xsoc-list">' +
    mine +
    st.members.map((m) => xsocMemberHTML(m, st)).join('') +
    '</ul>' +
    (st.members.length ? '' : '<p class="hint">No party members yet. You can add up to ' + XSOC_MAX + '.</p>');
  xsocPut(xsocSub(host, 'xsocTop'), top);
  xsocPut(
    xsocSub(host, 'xsocCode'),
    '<h4>My party code</h4><div class="xsoc-code"><input id="xsocMy" readonly aria-label="My party code" value="' +
      esc(code) +
      '"></div><div class="row" style="margin-top:8px"><button class="btn" data-a="xsoccopy">Copy code</button><button class="ghost" data-a="xsoclink">Copy share link</button>' +
      (navigator.share ? '<button class="ghost" data-a="xsocshare">Share</button>' : '') +
      '</div><p class="hint">Your code holds your display name, class, level, streak, the last 14 days of daily clears and your party gate. Nothing else.</p>',
  );
  xsocPut(
    xsocSub(host, 'xsocAdd'),
    '<h4>Add a party member</h4>' +
      (st.members.length >= XSOC_MAX
        ? '<p class="hint">Your party is full. Paste a member’s new code here to update them.</p>'
        : '') +
      '<div class="form"><textarea class="w" id="xsocPaste" rows="2" placeholder="Paste a party code or link" aria-label="Party code"></textarea>' +
      '<button class="btn w" data-a="xsocadd">Add or update member</button></div>',
  );
  xsocPut(xsocSub(host, 'xsocGate'), '<h4>Party gate</h4>' + xsocGateHTML(st) + xsocPastGates(st));
}
function xsocPastGates(st) {
  const ids = Object.keys(st.gates || {});
  if (!ids.length) return '';
  return (
    '<ul class="mini xsoc-past">' +
    ids
      .slice(-5)
      .reverse()
      .map(
        (k) =>
          '<li><span>' +
          esc(st.gates[k].n) +
          '</span><span class="meta">' +
          (st.gates[k].r === 'clear' ? 'Cleared' : st.gates[k].r === 'fail' ? 'Failed' : 'Left') +
          ' · ' +
          esc(st.gates[k].day) +
          '</span></li>',
      )
      .join('') +
    '</ul>'
  );
}
function xsocDrawToday() {
  const el = $('xTodayParty');
  if (!el) return;
  const st = xs('social');
  if (!st.members.length && !st.gate) return xsocPut(el, '');
  const ev = xsocGateEval();
  let line = st.members.length + ' member' + (st.members.length === 1 ? '' : 's');
  if (ev) {
    const dayN = diffDays(ev.g.start, S.day) + 1,
      left = ev.ppl.filter((p) => p.who !== 'me' && p.days.includes('wait')).length;
    line +=
      ' · Gate “' +
      esc(ev.g.n) +
      '” ' +
      (dayN < 1 ? 'starts ' + esc(ev.g.start) : 'day ' + clamp(dayN, 1, ev.g.len) + '/' + ev.g.len) +
      (ev.ppl.length < 2 ? ' · no one joined yet' : left ? ' · ' + left + ' waiting for an updated code' : '');
  }
  const strip = st.members
    .slice(0, XSOC_MAX)
    .map((m) => '<span class="xsoc-tm">' + esc(m.h) + ' <span class="meta">' + m.s + 'd</span></span>')
    .join('');
  xsocPut(
    el,
    '<div class="gate xsoc-today"><div class="row" style="justify-content:space-between"><b>Party</b><button class="ghost" data-a="xsocgo">Open</button></div><div class="meta">' +
      line +
      '</div>' +
      (strip ? '<div class="row">' + strip + '</div>' : '') +
      '</div>',
  );
}
function xsocDrawBoard() {
  const host = $('xBoard');
  if (!host) return;
  const st = xs('social'),
    repo = xsocRepo(),
    B = XSOC.board;
  if (!repo) {
    xsocPut(xsocSub(host, 'xsocBTop'), '<p class="note" style="margin-top:0">Tester rankings aren’t set up yet.</p>');
    xsocPut(xsocSub(host, 'xsocBList'), '');
    return;
  }
  xsocPut(
    xsocSub(host, 'xsocBTop'),
    '<p class="note" style="margin-top:0">Opt-in. Submitting opens a public GitHub issue with your display name, class, level, rank, streaks and days played. You need a free GitHub account. Rankings are honour-system.</p>' +
      '<div class="form"><input class="w" id="xsocHandle" maxlength="24" aria-label="Display name for rankings" placeholder="Display name" value="' +
      esc(xsocHandle()) +
      '"><button class="btn w" data-a="xsocsubmit">Submit my rank</button></div>',
  );
  let h = '';
  if (B.st === 'idle' || (B.st === 'loading' && !B.data)) h = '<p class="hint">Loading rankings…</p>';
  else if (B.st === 'err' && !B.data)
    h =
      '<p class="hint">Couldn’t load rankings. You may be offline. <button class="ghost" data-a="xsocref">Try again</button></p>';
  else {
    const d = B.data,
      sort = st.sort === 'streak' ? 'streak' : 'lvl',
      mine = xsocHandle().toLowerCase();
    const ps = d.players
      .filter((p) => p && typeof p.handle === 'string')
      .map((p) => ({
        h: xsocClean(p.handle) || '?',
        c: String(p.cls || ''),
        l: +p.lvl | 0,
        r: /^[EDCBAS]$/.test(p.rank) ? p.rank : 'E',
        s: +p.streak | 0,
        b: +p.best | 0,
      }));
    ps.sort((a, b) => (sort === 'streak' ? b.s - a.s || b.b - a.b || b.l - a.l : b.l - a.l || b.b - a.b || b.s - a.s));
    const btn = (k, t) =>
      '<button class="pill' +
      (sort === k ? ' on' : '') +
      '" data-a="xsocsort" data-id="' +
      k +
      '" aria-pressed="' +
      (sort === k) +
      '">' +
      t +
      '</button>';
    h =
      '<div class="row xsoc-sort">' +
      btn('lvl', 'Rank / level') +
      btn('streak', 'Streak') +
      '<button class="ghost" data-a="xsocref" style="margin-left:auto">' +
      (B.st === 'loading' ? 'Loading…' : 'Refresh') +
      '</button></div>' +
      (ps.length
        ? '<ol class="mini xsoc-board">' +
          ps
            .slice(0, 50)
            .map(
              (p, i) =>
                '<li class="' +
                (p.h.toLowerCase() === mine ? 'xsoc-mine' : '') +
                '"><span><b class="xsoc-pos">' +
                (i + 1) +
                '</b> ' +
                esc(p.h) +
                ' <span class="meta">' +
                xsocCls(p.c) +
                '</span></span><span><b style="color:' +
                (GC[p.r] || 'inherit') +
                '">' +
                p.r +
                '</b> Lv ' +
                p.l +
                ' <span class="meta">· ' +
                p.s +
                'd streak</span></span></li>',
            )
            .join('') +
          '</ol>'
        : '<p class="hint">No testers ranked yet. Be the first.</p>') +
      '<p class="hint">' +
      (d.updated && !isNaN(new Date(d.updated)) ? 'Updated ' + esc(new Date(d.updated).toLocaleString()) + '. ' : '') +
      (B.st === 'err' ? 'Showing the last board loaded; refresh failed. ' : '') +
      ps.length +
      ' tester' +
      (ps.length === 1 ? '' : 's') +
      '.</p>';
  }
  xsocPut(xsocSub(host, 'xsocBList'), h);
}
function xsocPartyShown() {
  const sec = document.querySelector('.psec[data-ps="party"]');
  return !!(sec && !sec.hidden);
}
function xsocCopy(text, msg) {
  const done = () => toast(msg);
  if (navigator.clipboard && navigator.clipboard.writeText)
    navigator.clipboard.writeText(text).then(done, () => xsocCopyOld(text, msg));
  else xsocCopyOld(text, msg);
}
function xsocCopyOld(text, msg) {
  const t = document.createElement('textarea');
  t.value = text;
  t.setAttribute('readonly', '');
  t.style.position = 'fixed';
  t.style.opacity = '0';
  document.body.appendChild(t);
  t.select();
  let ok = false;
  try {
    ok = document.execCommand('copy');
  } catch (e) {}
  t.remove();
  toast(ok ? msg : 'Copy failed. Select the code and copy it by hand.');
}
function xsocReadUrl() {
  if (XSOC.urlRead) return;
  XSOC.urlRead = true;
  try {
    const q = new URLSearchParams(location.search),
      c = q.get('party');
    if (!c) return;
    const rest = location.search
      .slice(1)
      .split('&')
      .filter((x) => x && !/^party=/.test(x))
      .join('&');
    history.replaceState(history.state, '', location.pathname + (rest ? '?' + rest : '') + location.hash);
    const o = xsocDecode(c);
    if (!o) {
      toast('That party link is not valid. Ask for a fresh one.');
      return;
    }
    if (o.u === xs('social').me) return;
    XSOC.url = c;
    XSOC.offer = o;
  } catch (e) {
    logErr('social.url: ' + (e && e.message));
  }
}
// The first render happens while notices are muted (boot), so the invite pops on a later render.
function xsocOffer() {
  const o = XSOC.offer;
  if (!o || (typeof quiet !== 'undefined' && quiet) || (typeof settled !== 'undefined' && !settled)) return;
  XSOC.offer = null;
  if (!XSOC.url || o.u === xs('social').me) return;
  {
    sysMsg({
      src: 'Party',
      force: true,
      title: 'Party invite',
      lines: [
        o.h +
          ' (' +
          xsocCls(o.c) +
          ', Lv ' +
          o.l +
          ') sent you a party code.' +
          (o.g ? ' It carries the party gate “' + o.g.n + '”.' : ''),
      ],
      acts: '<button class="btn ghost" data-a="xsocurlno">Not now</button><button class="btn" data-a="xsocurl">Add to party</button>',
    });
  }
}

extReg({
  id: 'social',
  init: () => ({ me: xsocId(), handle: '', members: [], gate: null, gates: {}, sort: 'lvl' }),
  onDayEnd() {
    xsocSettleLater();
  },
  onReconcile() {
    if (xs('social').gate) xsocSettleLater();
  },
  onRender() {
    const st = xs('social');
    // Old or hand-edited saves: repair the shape.
    if (!st.me || !/^[a-z0-9]{4,12}$/.test(st.me)) st.me = xsocId();
    if (!Array.isArray(st.members)) st.members = [];
    st.members = st.members
      .filter((m) => m && typeof m.u === 'string' && m.hist && typeof m.hist === 'object')
      .slice(0, XSOC_MAX);
    if (!st.gates || typeof st.gates !== 'object') st.gates = {};
    if (st.gate && !(st.gate.id && st.gate.len && xsocDate(st.gate.start))) st.gate = null;
    xsocReadUrl();
    if (XSOC.offer) setTimeout(xsocOffer, 0);
    xsocDrawParty();
    xsocDrawToday();
    if (XSOC.board.st === 'idle' && xsocRepo() && xsocPartyShown()) xsocLoadBoard();
    xsocDrawBoard();
  },
  actions: {
    xsoccopy() {
      xsocCopy(xsocMyCode(), 'Party code copied.');
    },
    xsoclink() {
      xsocCopy(xsocLink(xsocMyCode()), 'Share link copied.');
    },
    xsocshare() {
      const url = xsocLink(xsocMyCode());
      navigator.share({ title: 'Ascend party', text: 'Join my Ascend party.', url }).catch(() => {});
    },
    xsocadd() {
      const t = $('xsocPaste');
      const msg = xsocImport(t ? t.value : '');
      if (/^(Added|Updated)/.test(msg)) {
        if (t) t.value = '';
        xsocSettle();
        commit();
      }
      toast(msg);
    },
    xsocurl() {
      if (!$('modal').hidden) nextNote();
      const c = XSOC.url;
      XSOC.url = null;
      const msg = xsocImport(c);
      if (/^(Added|Updated)/.test(msg)) xsocSettle();
      commit();
      toast(msg);
    },
    xsocurlno() {
      if (!$('modal').hidden) nextNote();
      XSOC.url = null;
      render();
    },
    xsocdel(id) {
      const st = xs('social'),
        i = st.members.findIndex((m) => m.u === id);
      if (i < 0) return;
      const [m] = st.members.splice(i, 1);
      save();
      render();
      toast('Removed ' + m.h + ' from your party.', () => {
        if (st.members.length < XSOC_MAX && !st.members.some((x) => x.u === m.u)) st.members.splice(i, 0, m);
        save();
        render();
      });
    },
    xsocgate() {
      const st = xs('social');
      if (st.gate) return toast('Finish or leave your current party gate first.');
      const n = xsocClean(($('xsocGName') || {}).value, 30);
      if (!n) return toast('Give the party gate a name.');
      const len = clamp(parseInt(($('xsocGLen') || {}).value, 10) || 7, 3, 14),
        start = addDays(S.day, ($('xsocGStart') || {}).value === '1' ? 1 : 0);
      st.gate = { id: xsocId(), n, len, start };
      log('Party gate created: ' + n);
      sysMsg({
        src: 'Party',
        force: true,
        title: 'Party gate created',
        lines: [n + ': ' + len + ' days from ' + start + '. Send your party code so members can join.'],
      });
      save();
      render();
    },
    xsocjoin(id) {
      const st = xs('social'),
        m = st.members.find((x) => x.u === id);
      if (!m || !m.g || st.gate || st.gates[m.g.id]) return;
      st.gate = Object.assign({}, m.g);
      log('Joined party gate: ' + m.g.n);
      sysMsg({
        src: 'Party',
        force: true,
        title: 'Party gate joined',
        lines: [m.g.n + ' with ' + m.h + '. Clear every daily, every day. Send your code back so they see you joined.'],
      });
      xsocSettle();
      commit();
    },
    xsocleave() {
      const st = xs('social'),
        g = st.gate;
      if (!g) return;
      if (!confirm('Leave the party gate “' + g.n + '”? It counts as a fail for you.')) return;
      st.gates[g.id] = { r: 'left', n: g.n, day: S.day };
      st.gate = null;
      log('Left party gate: ' + g.n);
      save();
      render();
    },
    xsocsubmit() {
      const st = xs('social'),
        el = $('xsocHandle');
      if (!xsocRepo()) return toast('Tester rankings aren’t set up yet.');
      if (el) {
        st.handle = xsocClean(el.value) || xsocClean(S.name) || 'Player';
        el.value = st.handle;
      }
      save();
      window.open(xsocIssueUrl(), '_blank', 'noopener');
      toast('Opening GitHub. Tap Submit new issue there. The board updates in a few minutes.');
    },
    xsocsort(id) {
      xs('social').sort = id === 'streak' ? 'streak' : 'lvl';
      save();
      xsocDrawBoard();
    },
    xsocref() {
      xsocLoadBoard();
    },
    xsocgo() {
      setTab('player');
      setPS('party');
      if (XSOC.board.st === 'idle' || XSOC.board.st === 'err') xsocLoadBoard();
    },
  },
});
// Load the board when the Party sub-tab is opened (setPS() does not re-render). Passive listener only.
document.addEventListener('click', (e) => {
  const b = e.target && e.target.closest && e.target.closest('[data-a="ps"][data-id="party"]');
  if (b && XSOC.board.st === 'idle') setTimeout(xsocLoadBoard, 0);
});
