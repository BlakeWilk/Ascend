// Player → Progress charts for each main class.
// ===== Class charts (Player → Charts), main classes only =====
let vCls = null,
  vMus = null,
  vTQ = null;
const VC = { sav: '#4FE3B0', debt: '#FF5A6E', net: '#F2C35B', cred: '#5FB4FF', mute: '#3a4356', none: '#1c2231' };
const MRK = [
  ['S', 18],
  ['A', 12],
  ['B', 8],
  ['C', 4],
  ['D', 0.01],
];
const mRank = (w) => {
  for (const [r, t] of MRK) if (w >= t) return r;
  return null;
};
const BWMUS = { A: { Chest: 5, Quads: 4, Shoulders: 3, Abs: 3, Glutes: 3 }, B: { Back: 7, Quads: 3, Abs: 3 } };
const lastN = (n) => Array.from({ length: n }, (_, i) => addDays(S.day, i - n + 1));
const vmd = (d) => pd(d).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
const vwd = (d) => pd(d).toLocaleDateString(undefined, { weekday: 'narrow' });
const tq = () => vTQ || (vTQ = dailies(S.day));
const dval = (d, k) => {
  const v = d === S.day ? (S.today.vals || {})[k] : ((S.dh[d] || {}).v || {})[k];
  return v == null || v === '' ? null : +v;
};
const ddone = (d, k) => {
  if (d === S.day) {
    const q = tq().find((x) => x.id === k);
    return !!(q && isDone(q));
  }
  const r = S.dh[d];
  return !!(r && r.d && r.d.includes(k));
};
const dissued = (d, k) =>
  d === S.day ? tq().some((x) => x.id === k) : !!(S.dh[d] && S.dh[d].q && S.dh[d].q.includes(k));
const dsess = (d) => {
  if (d === S.day) {
    const q = tq().find((x) => x.kind === 'session');
    return q && isDone(q) ? q.ss.type : null;
  }
  return (S.dh[d] || {}).s || null;
};
const vmoney = (v) => (v < 0 ? '−' : '') + '$' + Math.abs(Math.round(v)).toLocaleString();
const vshort = (v) => {
  const a = Math.abs(v);
  return a >= 1e6
    ? (v / 1e6).toFixed(1) + 'M'
    : a >= 1e4
      ? Math.round(v / 1e3) + 'k'
      : a >= 1e3
        ? (v / 1e3).toFixed(1) + 'k'
        : String(Math.round(v * 10) / 10);
};
const vnice = (m) => {
  if (!(m > 0)) return 1;
  const p = Math.pow(10, Math.floor(Math.log10(m))),
    f = m / p;
  return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * p;
};
const vtxt = (x, y, t, o = {}) =>
  '<text x="' +
  x +
  '" y="' +
  y +
  '" font-size="' +
  (o.s || 10) +
  '" fill="' +
  (o.c || 'var(--dim)') +
  '" text-anchor="' +
  (o.a || 'middle') +
  '"' +
  (o.w ? ' font-weight="' + o.w + '"' : '') +
  (o.halo ? ' stroke="#05070d" stroke-width="4" paint-order="stroke" stroke-linejoin="round"' : '') +
  '>' +
  esc(t) +
  '</text>';
const vcard = (title, sub, body, foot) =>
  '<div class="stat vcard"><div class="vhd"><b>' +
  esc(title) +
  '</b>' +
  (sub ? '<span>' + sub + '</span>' : '') +
  '</div>' +
  body +
  (foot || '') +
  '</div>';
const vleg = (items) =>
  '<div class="vleg">' +
  items
    .map(
      (i) =>
        '<span><i style="background:' +
        i.c +
        (i.dash ? ';height:2px' : '') +
        '"></i>' +
        esc(i.n) +
        (i.v != null ? ' <b>' + esc(i.v) + '</b>' : '') +
        '</span>',
    )
    .join('') +
  '</div>';
const vempty = (t) => '<div class="vempty">' + esc(t) + '</div>';

// ---- generic SVG charts ----
function vBars(o) {
  const W = 320,
    H = 150,
    x0 = 30,
    x1 = 314,
    y0 = 12,
    y1 = 112,
    n = o.vals.length;
  const raw = Math.max(1, (o.goal || 0) * 1.1, ...o.vals.map((v) => (v || 0) * 1.05)),
    mx = o.top ? o.top(raw) : vnice(raw),
    Y = (v) => y1 - (v / mx) * (y1 - y0);
  const bw = (x1 - x0) / n,
    f = o.fmt || vshort;
  let s = '<svg class="vsvg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(o.label) + '">';
  for (const t of [0, mx / 2, mx])
    s +=
      '<line x1="' +
      x0 +
      '" x2="' +
      x1 +
      '" y1="' +
      Y(t).toFixed(1) +
      '" y2="' +
      Y(t).toFixed(1) +
      '" stroke="#ffffff1a"/>' +
      vtxt(x0 - 4, Y(t) + 3, f(t), { a: 'end', s: 9 });
  const goalL = o.goal
    ? '<line x1="' +
      x0 +
      '" x2="' +
      x1 +
      '" y1="' +
      Y(o.goal).toFixed(1) +
      '" y2="' +
      Y(o.goal).toFixed(1) +
      '" stroke="var(--ink)" stroke-width="1.5" stroke-dasharray="5 4"/>'
    : '';
  let lab = '';
  o.vals.forEach((v, i) => {
    const x = x0 + i * bw + bw * 0.16,
      w = bw * 0.68;
    if (v == null) {
      s +=
        '<rect x="' +
        x.toFixed(1) +
        '" y="' +
        (y1 - 2) +
        '" width="' +
        w.toFixed(1) +
        '" height="2" fill="' +
        VC.mute +
        '"/>';
    } else {
      const y = Y(Math.max(0, v)),
        c = typeof o.color === 'function' ? o.color(v, i) : o.color;
      s +=
        '<rect x="' +
        x.toFixed(1) +
        '" y="' +
        y.toFixed(1) +
        '" width="' +
        w.toFixed(1) +
        '" height="' +
        Math.max(1.5, y1 - y).toFixed(1) +
        '" rx="1.5" fill="' +
        c +
        '"/>';
      if (i === o.hi) lab = vtxt(Math.min(x + w / 2, x1 - 12), y - 5, f(v), { c: 'var(--ink)', w: 700, halo: 1 });
    }
    if (o.labels[i])
      s += vtxt(x + w / 2, 128, o.labels[i], {
        c: i === o.hi ? 'var(--ink)' : 'var(--dim)',
        w: i === o.hi ? 700 : 400,
      });
  });
  return s + goalL + lab + '</svg>';
}
function vStack(o) {
  const W = 320,
    H = 150,
    x0 = 30,
    x1 = 314,
    y0 = 12,
    y1 = 112,
    n = o.stacks.length;
  const tot = o.stacks.map((st) => st.reduce((a, p) => a + p.v, 0)),
    mx = Math.max(2, Math.ceil((Math.max(...tot) * 1.1) / 2) * 2),
    Y = (v) => (v / mx) * (y1 - y0),
    bw = (x1 - x0) / n;
  let s = '<svg class="vsvg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(o.label) + '">';
  for (const t of [0, mx / 2, mx]) {
    const y = y1 - Y(t);
    s +=
      '<line x1="' +
      x0 +
      '" x2="' +
      x1 +
      '" y1="' +
      y.toFixed(1) +
      '" y2="' +
      y.toFixed(1) +
      '" stroke="#ffffff1a"/>' +
      vtxt(x0 - 4, y + 3, String(t), { a: 'end', s: 9 });
  }
  o.stacks.forEach((st, i) => {
    const x = x0 + i * bw + bw * 0.16,
      w = bw * 0.68;
    let y = y1;
    if (!tot[i])
      s +=
        '<rect x="' +
        x.toFixed(1) +
        '" y="' +
        (y1 - 2) +
        '" width="' +
        w.toFixed(1) +
        '" height="2" fill="' +
        VC.mute +
        '"/>';
    for (const p of st)
      if (p.v) {
        const h = Y(p.v);
        y -= h;
        s +=
          '<rect x="' +
          x.toFixed(1) +
          '" y="' +
          y.toFixed(1) +
          '" width="' +
          w.toFixed(1) +
          '" height="' +
          (h - 0.8).toFixed(1) +
          '" fill="' +
          p.c +
          '"/>';
      }
    if (i === o.hi && tot[i]) s += vtxt(x + w / 2, y - 4, String(tot[i]), { c: 'var(--ink)', w: 700 });
    s += vtxt(x + w / 2, 128, o.labels[i], {
      c: i === o.hi ? 'var(--ink)' : 'var(--dim)',
      w: i === o.hi ? 700 : 400,
      s: 9,
    });
  });
  return s + '</svg>';
}
function vLines(o) {
  const ser = o.series.filter((x) => x.pts.length);
  if (!ser.length) return null;
  const W = 320,
    H = 150,
    x0 = 38,
    x1 = 306,
    y0 = 14,
    y1 = 112;
  const ds = ser.flatMap((x) => x.pts.map((p) => p[0])).sort(),
    a = ds[0],
    b = S.day > ds[ds.length - 1] ? S.day : ds[ds.length - 1],
    span = Math.max(1, diffDays(a, b));
  const vs = ser.flatMap((x) => x.pts.map((p) => p[1])).concat(o.zero ? [0] : []);
  let lo = Math.min(...vs),
    hi = Math.max(...vs);
  if (hi === lo) {
    hi += Math.abs(hi) * 0.1 || 1;
    lo -= Math.abs(lo) * 0.1 || 1;
  }
  const stp = vnice((hi - lo) / 2.2);
  lo = Math.floor(lo / stp) * stp;
  hi = Math.ceil(hi / stp) * stp;
  if (hi - lo < stp * 2) hi = lo + stp * 2;
  const X = (d) => x0 + (diffDays(a, d) / span) * (x1 - x0),
    Y = (v) => y1 - ((v - lo) / (hi - lo)) * (y1 - y0),
    f = o.fmt || vshort;
  let s = '<svg class="vsvg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(o.label) + '">';
  for (let t = lo; t <= hi + stp / 2; t += stp)
    s +=
      '<line x1="' +
      x0 +
      '" x2="' +
      x1 +
      '" y1="' +
      Y(t).toFixed(1) +
      '" y2="' +
      Y(t).toFixed(1) +
      '" stroke="#ffffff1a"/>' +
      vtxt(x0 - 4, Y(t) + 3, f(t), { a: 'end', s: 9 });
  if (lo < 0 && hi > 0)
    s +=
      '<line x1="' +
      x0 +
      '" x2="' +
      x1 +
      '" y1="' +
      Y(0).toFixed(1) +
      '" y2="' +
      Y(0).toFixed(1) +
      '" stroke="#ffffff55"/>';
  s += vtxt(x0, 128, vmd(a), { a: 'start', s: 9 }) + vtxt(x1, 128, vmd(b), { a: 'end', s: 9 });
  for (const x of ser) {
    const pts = x.pts.map((p) => X(p[0]).toFixed(1) + ',' + Y(p[1]).toFixed(1));
    if (pts.length > 1)
      s +=
        '<polyline points="' +
        pts.join(' ') +
        '" fill="none" stroke="' +
        x.c +
        '" stroke-width="' +
        (x.w || 2.5) +
        '" stroke-linejoin="round" stroke-linecap="round"' +
        (x.dash ? ' stroke-dasharray="5 4"' : '') +
        '/>';
    const l = x.pts[x.pts.length - 1];
    s +=
      '<circle cx="' +
      X(l[0]).toFixed(1) +
      '" cy="' +
      Y(l[1]).toFixed(1) +
      '" r="4" fill="' +
      x.c +
      '" stroke="#05070d" stroke-width="1.5"/>';
  }
  return s + '</svg>';
}
function vRing(n, p, c, sub) {
  const r = 26,
    C = 2 * Math.PI * r,
    on = p != null;
  return (
    '<div class="vring"><svg viewBox="0 0 64 64" role="img" aria-label="' +
    esc(n + ': ' + (on ? Math.round(p * 100) + '%' : 'not issued yet')) +
    '"><circle cx="32" cy="32" r="' +
    r +
    '" fill="none" stroke="#ffffff1f" stroke-width="7"/>' +
    (on && p > 0
      ? '<circle cx="32" cy="32" r="' +
        r +
        '" fill="none" stroke="' +
        c +
        '" stroke-width="7" stroke-linecap="round" stroke-dasharray="' +
        (C * Math.min(1, p)).toFixed(1) +
        ' ' +
        C.toFixed(1) +
        '" transform="rotate(-90 32 32)"/>'
      : '') +
    '<text x="32" y="36" text-anchor="middle" font-size="13" font-weight="700" fill="var(--ink)">' +
    (on ? Math.round(p * 100) + '%' : '–') +
    '</text></svg><b>' +
    esc(n) +
    '</b><span>' +
    esc(sub) +
    '</span></div>'
  );
}

// ---- Fighter ----
function musSets(from, to) {
  const m = {};
  for (const k of MUSO) m[k] = 0;
  for (const k in S.lifts) {
    const g = MUS[k];
    if (!g) continue;
    for (const e of S.lifts[k]) if (e.d >= from && e.d <= to) m[g] += (e.r || []).filter((x) => x > 0).length;
  }
  for (let d = from; d <= to; d = addDays(d, 1)) {
    const b = BWMUS[dsess(d)];
    if (b) for (const g in b) m[g] += b[g];
  }
  return m;
}
const BODY = {
  base: 'M100 64 L80 64 C70 66 60 70 56 74 C46 78 40 90 40 104 L36 146 C34 166 32 184 32 198 L44 198 C46 184 50 166 52 150 L58 120 C60 140 64 160 66 178 C64 200 64 240 68 280 C70 300 70 340 74 378 L72 392 L94 392 L92 378 C94 340 96 300 98 282 L100 220 Z',
  front: [
    ['Shoulders', 'M57 74 C47 78 41 89 41 103 L55 105 C56 93 61 83 70 77 Z'],
    ['Chest', 'M71 77 C82 72 97 73 99 76 L99 110 C88 117 71 115 60 105 C59 93 63 83 71 77 Z'],
    ['Biceps', 'M41 107 L55 109 C55 123 53 136 49 146 L37 144 C36 130 37 118 41 107 Z'],
    ['Abs', 'M62 110 C70 117 82 121 99 121 L99 178 C88 180 76 178 68 172 C66 150 62 130 62 110 Z'],
    ['Quads', 'M68 186 C80 182 95 186 98 192 L96 262 C92 282 80 284 74 276 C66 250 64 216 68 186 Z'],
    ['Calves', 'M72 294 C70 316 72 342 76 366 L84 366 C86 340 90 316 92 294 C86 290 78 290 72 294 Z'],
  ],
  back: [
    ['Shoulders', 'M57 74 C47 78 41 89 41 103 L55 105 C56 93 61 83 70 77 Z'],
    ['Back', 'M99 62 L84 62 C78 68 68 72 60 75 C74 79 88 82 99 84 Z'],
    ['Back', 'M70 81 C82 85 96 87 99 88 L99 176 L80 176 C76 156 68 136 64 120 C62 104 64 90 70 81 Z'],
    ['Triceps', 'M41 107 L55 109 C55 123 53 136 49 146 L37 144 C36 130 37 118 41 107 Z'],
    ['Glutes', 'M70 180 C82 176 97 178 99 184 L99 214 C90 222 74 220 68 208 C66 196 66 186 70 180 Z'],
    ['Hamstrings', 'M68 222 C80 226 94 226 97 224 L95 272 C90 284 80 284 75 276 C68 256 66 238 68 222 Z'],
    ['Calves', 'M72 292 C64 310 66 334 74 350 L90 350 C96 330 98 308 92 292 C86 288 78 288 72 292 Z'],
  ],
};
function bodyMap(rk) {
  const fig = (parts, dx, label) => {
    const half = parts
      .map(([m, d]) => {
        const r = rk[m],
          c = r.r ? GC[r.r] : VC.none,
          sel = vMus === m;
        return (
          '<path d="' +
          d +
          '" fill="' +
          c +
          '" stroke="' +
          (sel ? '#fff' : '#05070d') +
          '" stroke-width="' +
          (sel ? 3 : 1.6) +
          '"/>'
        );
      })
      .join('');
    const hit = parts
      .map(
        ([m, d]) => '<path d="' + d + '" fill="transparent" data-a="vmus" data-id="' + m + '" style="cursor:pointer"/>',
      )
      .join('');
    return (
      '<g transform="translate(' +
      dx +
      ' 0)"><circle cx="100" cy="36" r="19" fill="#252c3c"/><rect x="92" y="52" width="16" height="14" fill="#252c3c"/><path d="' +
      BODY.base +
      '" fill="#252c3c"/><path d="' +
      BODY.base +
      '" fill="#252c3c" transform="matrix(-1 0 0 1 200 0)"/>' +
      half +
      '<g transform="matrix(-1 0 0 1 200 0)">' +
      half +
      '</g>' +
      (label === 'Front' ? '<path d="M78 138 H122 M80 156 H120" stroke="#05070d" stroke-width="1.6"/>' : '') +
      hit +
      '<g transform="matrix(-1 0 0 1 200 0)">' +
      hit +
      '</g>' +
      vtxt(100, 412, label.toUpperCase(), { s: 11, w: 700, c: 'var(--dim)' }) +
      '</g>'
    );
  };
  return (
    '<svg class="vbody" viewBox="0 0 420 420" role="img" aria-label="Muscle map: ' +
    esc(MUSO.map((m) => m + ' ' + (rk[m].r || 'untrained')).join(', ')) +
    '">' +
    fig(BODY.front, 0, 'Front') +
    fig(BODY.back, 220, 'Back') +
    '</svg>'
  );
}
function vFighter() {
  const born = S.born || S.day,
    wks = clamp(diffDays(born, S.day) + 1, 7, 28) / 7;
  const cur = musSets(addDays(S.day, -27), S.day),
    prev = musSets(addDays(S.day, -55), addDays(S.day, -28)),
    wk = musSets(addDays(S.day, -6), S.day);
  const rk = {};
  for (const m of MUSO) {
    const w = cur[m] / wks;
    rk[m] = { w, r: mRank(w), wk: wk[m], up: diffDays(born, S.day) >= 35 ? cur[m] - prev[m] : null };
  }
  const rows = MUSO.slice()
    .sort((a, b) => rk[b].w - rk[a].w)
    .map((m) => {
      const r = rk[m],
        c = r.r ? GC[r.r] : VC.mute,
        sel = vMus === m;
      return (
        '<button class="mrow' +
        (sel ? ' sel' : '') +
        '" data-a="vmus" data-id="' +
        m +
        '" aria-pressed="' +
        sel +
        '"><span class="mn">' +
        m +
        '</span><span class="mb"><i style="width:' +
        Math.min(100, (r.w / 20) * 100).toFixed(0) +
        '%;background:' +
        c +
        '"></i></span><span class="mv">' +
        Math.round(r.w * 10) / 10 +
        '</span><span class="mk" style="color:' +
        c +
        '">' +
        (r.r || '–') +
        '</span></button>'
      );
    })
    .join('');
  const sel = vMus && rk[vMus],
    lag = MUSO.filter((m) => rk[m].r !== 'S').sort((a, b) => rk[a].w - rk[b].w)[0];
  const det = sel
    ? '<p class="vnote"><b>' +
      vMus +
      ' · ' +
      (sel.r ? sel.r + '-rank' : 'untrained') +
      '</b> · ' +
      Math.round(sel.w * 10) / 10 +
      ' hard sets a week over the last 4 weeks, ' +
      sel.wk +
      ' in the last 7 days' +
      (sel.up != null ? ', ' + (sel.up >= 0 ? '+' : '−') + Math.abs(sel.up) + ' sets vs the 4 weeks before' : '') +
      '.</p>'
    : lag
      ? '<p class="vnote">Lagging: <b>' + lag + '</b> at ' + Math.round(rk[lag].w * 10) / 10 + ' sets a week.</p>'
      : '';
  let o = vcard(
    'Muscle map',
    'Hard sets a week, last 4 weeks',
    bodyMap(rk) +
      vleg(
        [
          ['S', '18+'],
          ['A', '12–17'],
          ['B', '8–11'],
          ['C', '4–7'],
          ['D', '1–3'],
        ]
          .map(([r, t]) => ({ n: r, v: t, c: GC[r] }))
          .concat([{ n: 'None', c: VC.none }]),
      ) +
      det +
      '<div class="mlist">' +
      rows +
      '</div>',
  );
  const weeks = Array.from({ length: 8 }, (_, i) => {
    const to = addDays(S.day, -7 * (7 - i)),
      from = addDays(to, -6),
      m = musSets(from, to);
    return { l: vmd(from), v: MUSO.reduce((a, k) => a + m[k], 0) };
  });
  o += vcard(
    'Weekly volume',
    'Total hard sets',
    vBars({
      vals: weeks.map((w) => w.v || null),
      labels: weeks.map((w, i) => (i % 2 === 1 || i === 7 ? w.l : '')),
      color: 'var(--glow)',
      hi: 7,
      label: 'Hard sets per week, last 8 weeks',
      fmt: (v) => String(Math.round(v)),
    }),
  );
  const lifts = gym()
    ? [
        ['bench', 'Bench', '#FF7A45'],
        ['squat', 'Squat', '#5FB4FF'],
        ['dead', 'Deadlift', '#B9ABFF'],
        ['ohp', 'Overhead press', '#4FE3B0'],
      ]
    : [
        ['push', 'Push-ups', '#FF7A45'],
        ['pull', 'Pull-ups', '#5FB4FF'],
      ];
  const ser = lifts.map(([k, n, c]) => {
    const by = {};
    for (const e of S.meas[k] || []) by[e.d] = Math.max(by[e.d] || 0, +e.v);
    if (gym())
      for (const e of S.lifts[k] || []) {
        const r = Math.max(0, ...(e.r || []));
        if (e.w > 0 && r > 0 && r <= 12) {
          const est = Math.round((e.w * (1 + r / 30)) / 5) * 5;
          by[e.d] = Math.max(by[e.d] || 0, est);
        }
      }
    return {
      n,
      c,
      pts: Object.keys(by)
        .sort()
        .slice(-40)
        .map((d) => [d, by[d]]),
    };
  });
  const ch = vLines({
    series: ser,
    label: gym() ? 'Estimated one-rep max over time' : 'Best set over time',
    fmt: (v) => String(Math.round(v)),
  });
  o += vcard(
    gym() ? 'Strength' : 'Best sets',
    gym() ? 'Estimated one-rep max, lb' : 'Reps in one set',
    ch || vempty('Log a lift or a test result to start this chart.'),
    ch
      ? vleg(ser.filter((x) => x.pts.length).map((x) => ({ n: x.n, c: x.c, v: String(x.pts[x.pts.length - 1][1]) })))
      : '',
  );
  return o;
}

// ---- Ranger ----
function vRanger() {
  const ds = lastN(14),
    tg = S.sys.steps.target + 2000,
    st = ds.map((d) => dval(d, 'steps'));
  let o = vcard(
    'Steps',
    '14 days · goal ' + tg.toLocaleString(),
    vBars({
      vals: st,
      labels: ds.map((d, i) => (i % 2 === 1 ? vwd(d) : '')),
      goal: tg,
      hi: 13,
      color: (v) => (v >= tg ? 'var(--glow)' : VC.mute),
      label: 'Steps per day, last 14 days',
    }),
    vleg([
      { n: 'Goal hit', c: 'var(--glow)' },
      { n: 'Under goal', c: VC.mute },
      { n: 'Goal', c: 'var(--ink)', dash: 1 },
    ]),
  );
  const TY = [
    ['Runs', '#4FE3B0', (t) => t === 'C' || t === 'RI'],
    ['Long', '#C9FFEA', (t) => t === 'L'],
    ['Walks', '#5FB4FF', (t) => t === 'W'],
    ['Zone 2', '#F2C35B', null],
  ];
  const weeks = Array.from({ length: 8 }, (_, i) => {
    const to = addDays(S.day, -7 * (7 - i)),
      from = addDays(to, -6),
      c = [0, 0, 0, 0];
    for (let d = from; d <= to; d = addDays(d, 1)) {
      const s = dsess(d);
      TY.forEach((t, j) => {
        if (t[2] && s && t[2](s)) c[j]++;
      });
      if (ddone(d, 'cardio')) c[3]++;
    }
    return { l: vmd(from), c };
  });
  o += vcard(
    'Training mix',
    'Sessions a week',
    weeks.every((w) => !w.c.some(Boolean))
      ? vempty('Finish a run, walk or Zone 2 session to start this chart.')
      : vStack({
          stacks: weeks.map((w) => w.c.map((v, j) => ({ v, c: TY[j][1] }))),
          labels: weeks.map((w, i) => (i % 2 === 1 || i === 7 ? w.l : '')),
          hi: 7,
          label: 'Endurance sessions per week by type',
        }),
    vleg(TY.map((t) => ({ n: t[0], c: t[1] }))),
  );
  const pace = [
    ['mile', 'Mile', '#4FE3B0'],
    ['k5', '5K', '#5FB4FF'],
  ].map(([k, n, c]) => ({ n, c, pts: (S.meas[k] || []).map((e) => [e.d, +e.v]) }));
  const pcs = pace
    .filter((x) => x.pts.length)
    .map((x) => {
      const f = x.pts[0][1],
        l = x.pts[x.pts.length - 1][1];
      return (
        vleg([
          {
            n: x.n,
            c: x.c,
            v:
              fmtMile(l) +
              (x.pts.length > 1 && f !== l ? ' (' + (l < f ? '−' : '+') + fmtMile(Math.abs(f - l)) + ')' : ''),
          },
        ]) + vLines({ series: [x], label: x.n + ' times', fmt: (v) => fmtMile(Math.round(v)) })
      );
    });
  o += vcard(
    'Pace',
    'Lower is faster',
    pcs.length ? pcs.join('') : vempty('Log a mile or 5K time to start this chart.'),
  );
  let steps = 0;
  for (const d in S.dh) if (d !== S.day) steps += +(((S.dh[d] || {}).v || {}).steps || 0);
  steps += +((S.today.vals || {}).steps || 0);
  const mi = steps / 2000,
    MS = [5, 10, 26.2, 50, 100, 250, 500, 1000, 2500, 5000],
    nx = MS.find((m) => m > mi) || Math.ceil(mi / 5000 + 1) * 5000,
    pv =
      [0]
        .concat(MS)
        .filter((m) => m <= mi)
        .pop() || 0,
    p = (mi - pv) / (nx - pv);
  const path = 'M14 70 C60 20 100 96 150 54 S240 18 306 40',
    len = 360;
  o += vcard(
    'Trail',
    'Distance walked, about 2,000 steps a mile',
    '<svg class="vsvg" viewBox="0 0 320 96" role="img" aria-label="' +
      esc(mi.toFixed(1) + ' miles walked, next milestone ' + nx + ' miles') +
      '"><path d="' +
      path +
      '" fill="none" stroke="#ffffff26" stroke-width="8" stroke-linecap="round" stroke-dasharray="2 10"/><path d="' +
      path +
      '" fill="none" stroke="var(--glow)" stroke-width="6" stroke-linecap="round" pathLength="' +
      len +
      '" stroke-dasharray="' +
      (len * Math.max(0.01, p)).toFixed(1) +
      ' ' +
      len +
      '"/><circle cx="14" cy="70" r="6" fill="var(--glow)"/><path d="M306 40 V14 L322 20 L306 26" fill="var(--hi)" stroke="var(--hi)" stroke-width="2" stroke-linejoin="round"/>' +
      vtxt(14, 90, vshort(pv) + ' mi', { a: 'start', s: 10 }) +
      vtxt(306, 60, vshort(nx) + ' mi', { a: 'end', s: 10, c: 'var(--ink)', w: 700 }) +
      '</svg>',
    '<p class="vbig"><b>' +
      (mi < 100 ? mi.toFixed(1) : Math.round(mi).toLocaleString()) +
      '</b> miles · ' +
      (nx - mi < 10 ? (nx - mi).toFixed(1) : Math.round(nx - mi).toLocaleString()) +
      ' to the next marker</p>',
  );
  return o;
}

// ---- Monk ----
function vMonk() {
  const ds = lastN(14),
    g = S.sys.sleep.target + 0.5,
    sl = ds.map((d) => dval(d, 'sleep'));
  let o = vcard(
    'Sleep',
    '14 nights · goal ' + g + ' h',
    vBars({
      vals: sl,
      labels: ds.map((d, i) => (i % 2 === 1 ? vwd(d) : '')),
      goal: g,
      hi: 13,
      color: (v) => (v >= g ? 'var(--glow)' : v >= g - 1 ? 'color-mix(in srgb,var(--glow) 55%,#3a4356)' : VC.mute),
      label: 'Hours slept, last 14 nights',
      fmt: (v) => Math.round(v * 10) / 10 + 'h',
    }),
    vleg([
      { n: 'Goal hit', c: 'var(--glow)' },
      { n: 'Within an hour', c: 'color-mix(in srgb,var(--glow) 55%,#3a4356)' },
      { n: 'Short', c: VC.mute },
    ]),
  );
  const end = addDays(S.day, 7 - ((dow(S.day) + 6) % 7) - 1),
    start = addDays(end, -83),
    cw = 24,
    chh = 16;
  let grid = '<svg class="vsvg" viewBox="0 0 320 136" role="img" aria-label="Meditation minutes, last 12 weeks">';
  ['M', 'T', 'W', 'T', 'F', 'S', 'S'].forEach((l, r) => (grid += vtxt(10, 12 + r * chh + 11, l, { s: 9 })));
  let mins = 0,
    days = 0;
  for (let i = 0; i < 84; i++) {
    const d = addDays(start, i),
      c = Math.floor(i / 7),
      r = i % 7,
      x = 22 + c * cw,
      y = 12 + r * chh,
      fut = d > S.day,
      v = fut ? null : dval(d, 'meditate') || 0;
    if (v) {
      mins += v;
      days++;
    }
    const a = v ? clamp(v / 15, 0.25, 1) : 0;
    grid +=
      '<rect x="' +
      x +
      '" y="' +
      y +
      '" width="' +
      (cw - 4) +
      '" height="' +
      (chh - 4) +
      '" rx="2" fill="' +
      (fut ? 'transparent' : v ? 'color-mix(in srgb,var(--glow) ' + Math.round(a * 100) + '%,#1c2231)' : '#1c2231') +
      '"' +
      (d === S.day ? ' stroke="var(--ink)" stroke-width="1.5"' : '') +
      '/>';
  }
  o += vcard(
    'Meditation',
    '12 weeks · ' + days + ' days, ' + mins.toLocaleString() + ' min',
    grid + '</svg>',
    vleg([
      { n: 'None', c: '#1c2231' },
      { n: '5 min', c: 'color-mix(in srgb,var(--glow) 33%,#1c2231)' },
      { n: '15+ min', c: 'var(--glow)' },
    ]),
  );
  const d30 = lastN(30),
    rate = (k) => {
      const is = d30.filter((d) => dissued(d, k));
      return is.length
        ? [
            is.filter((d) => ddone(d, k)).length / is.length,
            is.filter((d) => ddone(d, k)).length + ' of ' + is.length + ' days',
          ]
        : [null, 'not issued yet'];
    };
  const sh = d30.filter((d) => dval(d, 'sleep') != null),
    sr = sh.length
      ? [
          sh.filter((d) => dval(d, 'sleep') >= g).length / sh.length,
          sh.filter((d) => dval(d, 'sleep') >= g).length + ' of ' + sh.length + ' nights',
        ]
      : [null, 'no nights logged'];
  o += vcard(
    'Balance',
    'Last 30 days',
    '<div class="vrings">' +
      [
        ['Meditate', 'meditate', '#B9ABFF'],
        ['Journal', 'journal', '#5FB4FF'],
        ['In bed on time', 'bed', '#F2C35B'],
      ]
        .map(([n, k, c]) => {
          const [p, s] = rate(k);
          return vRing(n, p, c, s);
        })
        .join('') +
      vRing('Sleep goal', sr[0], '#4FE3B0', sr[1]) +
      '</div>',
  );
  return o;
}

// ---- Merchant ----
const CRB = [
  [300, 580, 'Poor', '#FF5A6E'],
  [580, 670, 'Fair', '#FF9A4D'],
  [670, 740, 'Good', '#F2C35B'],
  [740, 800, 'Very good', '#7FE08A'],
  [800, 851, 'Exceptional', '#4FE3B0'],
];
function vGauge(v) {
  const a = (x) => Math.PI * (1 - (x - 300) / 550),
    P = (x, r) => (160 + r * Math.cos(a(x))).toFixed(1) + ' ' + (104 - r * Math.sin(a(x))).toFixed(1);
  let s =
    '<svg class="vsvg" viewBox="0 0 320 128" role="img" aria-label="' +
    esc(v == null ? 'Credit score not logged' : 'Credit score ' + v) +
    '">';
  for (const [lo, hi, , c] of CRB)
    s +=
      '<path d="M' +
      P(lo + 2, 80) +
      ' A80 80 0 0 1 ' +
      P(Math.min(850, hi - 2), 80) +
      '" fill="none" stroke="' +
      c +
      '" stroke-width="16"' +
      (v != null && (v < lo || v >= hi) ? ' opacity=".35"' : '') +
      '/>';
  if (v != null) {
    const m = P(v, 80).split(' ');
    s += '<circle cx="' + m[0] + '" cy="' + m[1] + '" r="10" fill="var(--ink)" stroke="#05070d" stroke-width="3"/>';
    const b = CRB.find((x) => v >= x[0] && v < x[1]);
    s +=
      vtxt(160, 96, String(v), { s: 26, w: 800, c: 'var(--ink)' }) + vtxt(160, 120, b[2], { s: 12, w: 700, c: b[3] });
  } else s += vtxt(160, 96, 'Not logged', { s: 12, c: 'var(--dim)' });
  return s + vtxt(78, 120, '300', { s: 9 }) + vtxt(242, 120, '850', { s: 9 }) + '</svg>';
}
function vMerchant() {
  const sv = (S.meas.savings || []).map((e) => [e.d, +e.v]),
    db = (S.meas.debt || []).map((e) => [e.d, +e.v]),
    cr = S.meas.credit || [];
  const dates = [...new Set(sv.concat(db).map((p) => p[0]))].sort(),
    at = (a, d) => {
      let v = null;
      for (const p of a) if (p[0] <= d) v = p[1];
      return v;
    };
  const net = dates
    .map((d) => {
      const s = at(sv, d),
        b = at(db, d);
      return s == null && b == null ? null : [d, (s || 0) - (b || 0)];
    })
    .filter(Boolean);
  const ser = [
    { n: 'Savings', c: VC.sav, pts: sv },
    { n: 'Debt', c: VC.debt, pts: db },
    { n: 'Net worth', c: VC.net, pts: net.length > 1 ? net : [], dash: 1, w: 2 },
  ];
  const lc = vLines({
    series: ser,
    label: 'Savings, debt and net worth over time',
    fmt: (v) => (v < 0 ? '−$' : '$') + vshort(Math.abs(v)),
    zero: true,
  });
  const ls = sv.length ? sv[sv.length - 1][1] : null,
    ld = db.length ? db[db.length - 1][1] : null;
  let o = vcard(
    'Savings vs debt',
    'Balances you log',
    lc || vempty('Log savings or debt to start this chart.'),
    lc
      ? vleg(ser.filter((x) => x.pts.length).map((x) => ({ n: x.n, c: x.c, v: vmoney(x.pts[x.pts.length - 1][1]) })))
      : '',
  );
  if (ls != null || ld != null) {
    const mx = Math.max(ls || 0, ld || 0, 1),
      bar = (n, v, c) =>
        '<div class="vhb"><span>' +
        n +
        '</span><span class="mb"><i style="width:' +
        (((v || 0) / mx) * 100).toFixed(1) +
        '%;background:' +
        c +
        '"></i></span><b>' +
        (v == null ? '–' : vmoney(v)) +
        '</b></div>';
    const cov = ld ? ls / ld : null;
    o += vcard(
      'Balance sheet',
      'Latest',
      bar('Savings', ls, VC.sav) + bar('Debt', ld, VC.debt),
      '<p class="vnote">' +
        (ld
          ? 'Savings cover <b>' + Math.round((cov || 0) * 100) + '%</b> of your debt.'
          : ls
            ? '<b>Debt-free.</b> Every dollar saved is yours.'
            : '') +
        '</p>',
    );
  }
  const lc2 = cr.length ? +cr[cr.length - 1].v : null,
    cpts = cr.map((e) => [e.d, +e.v]),
    first = cpts.length > 1 ? cpts[0][1] : null;
  o += vcard(
    'Credit score',
    lc2 != null && first != null
      ? (lc2 - first >= 0 ? '+' : '−') + Math.abs(lc2 - first) + ' since ' + vmd(cpts[0][0])
      : 'Log it on the Stats tab',
    vGauge(lc2),
    cpts.length > 1
      ? vLines({
          series: [{ n: 'Score', c: VC.cred, pts: cpts }],
          label: 'Credit score over time',
          fmt: (v) => String(Math.round(v)),
        })
      : '',
  );
  const ds = lastN(14),
    lim = flex(),
    sp = ds.map((d) => dval(d, 'spend'));
  o += vcard(
    'Spending',
    '14 days' + (lim != null ? ' · budget ' + vmoney(lim) + ' a day' : ''),
    vBars({
      vals: sp,
      labels: ds.map((d, i) => (i % 2 === 1 ? vwd(d) : '')),
      goal: lim,
      hi: 13,
      color: (v) => (lim != null && v > lim ? VC.debt : 'var(--glow)'),
      label: 'Spending per day, last 14 days',
      fmt: (v) => '$' + vshort(v),
    }),
    vleg(
      [
        { n: 'Under budget', c: 'var(--glow)' },
        { n: 'Over budget', c: VC.debt },
      ].concat(lim != null ? [{ n: 'Budget', c: 'var(--ink)', dash: 1 }] : []),
    ) +
      (() => {
        const L = sp.filter((v) => v != null);
        return L.length
          ? '<p class="vnote">' +
              L.length +
              ' days logged · ' +
              vmoney(L.reduce((a, b) => a + b, 0)) +
              ' spent' +
              (lim != null ? ' · ' + L.filter((v) => v <= lim).length + ' days on budget' : '') +
              '</p>'
          : '';
      })(),
  );
  const weeks = Array.from({ length: 8 }, (_, i) => {
    const to = addDays(S.day, -7 * (7 - i)),
      from = addDays(to, -6);
    let m = 0;
    for (let d = from; d <= to; d = addDays(d, 1)) m += dval(d, 'income') || 0;
    return { l: vmd(from), v: m };
  });
  o += vcard(
    'Income work',
    'Hours a week',
    vBars({
      vals: weeks.map((w) => w.v || null),
      labels: weeks.map((w, i) => (i % 2 === 1 || i === 7 ? w.l : '')),
      hi: 7,
      color: VC.net,
      top: (r) => (r > 120 ? Math.ceil(r / 120) * 120 : vnice(r)),
      label: 'Income work minutes per week',
      fmt: (v) => (!v ? '0' : v >= 60 ? Math.round(v / 6) / 10 + 'h' : Math.round(v) + 'm'),
    }),
  );
  return o;
}

function renderCharts() {
  const el = document.getElementById('vbody');
  if (!el || !S.prof) return;
  vTQ = null;
  if (!MAIN.includes(vCls)) vCls = MAIN.includes(curCls()) ? curCls() : MAIN.includes(S.cls) ? S.cls : 'fighter';
  document.getElementById('vcls').innerHTML = MAIN.map(
    (c) =>
      '<button role="tab" data-a="vcls" data-id="' +
      c +
      '" aria-selected="' +
      (c === vCls) +
      '" style="--tint:' +
      CCOL[c] +
      '">' +
      CLASSES[c].n +
      '</button>',
  ).join('');
  el.style.setProperty('--glow', CPAL[vCls][0]);
  el.style.setProperty('--hi', CPAL[vCls][2]);
  el.innerHTML = goalsCard(vCls) + { fighter: vFighter, ranger: vRanger, monk: vMonk, merchant: vMerchant }[vCls]();
}
