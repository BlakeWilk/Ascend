// Notices queue, sheets and the quest screen.
let fxBusy = false;
let fxPick = null;
const fxPC = () =>
  fxPick && CLASSES[fxPick] && (fxPick !== 'breaker' || subOn()) ? fxPick : MAIN.includes(curCls()) ? curCls() : S.cls;
const fxCfg = () =>
  Object.assign(
    { mode: 'full', snd: true, vol: 1, vib: true, motion: 'auto', voice: true, skip: true, theme: 'earned' },
    S.fx || {},
  );
function notify(o) {
  if (quiet) return;
  queue.push(o);
  if ($('modal').hidden && !fxBusy) nextNote();
}
function nextNote() {
  const o = queue.shift();
  if (!o) {
    $('modal').hidden = true;
    return;
  }
  if (o.fx && FX.mode() !== 'off' && [].concat(o.fx).length) {
    $('modal').hidden = true;
    fxBusy = true;
    (async () => {
      for (const d of [].concat(o.fx)) await Promise.race([FX.play(d), new Promise((r) => setTimeout(r, 75000))]);
    })()
      .catch(() => {})
      .then(() => {
        fxBusy = false;
        nextNote();
      });
    return;
  }
  $('mwin').className = 'mwin' + (o.red ? ' red' : '') + (o.lv ? ' lv' : '');
  $('modal').classList.toggle('lvup', !!o.lv);
  $('mhd').textContent = o.head || 'Notification';
  $('mbody').innerHTML =
    (o.lv
      ? '<div class="lvbig">' +
        esc(o.title) +
        '</div>' +
        (o.lv.from != null
          ? '<div class="lvnum"><span>' + o.lv.from + '</span><i aria-hidden="true">→</i><b>' + o.lv.to + '</b></div>'
          : '')
      : '<h3>' + esc(o.title) + '</h3>') +
    (o.lines || []).map((l) => '<p>' + esc(l) + '</p>').join('') +
    (o.html || '');
  $('mact').innerHTML = o.acts || '<button class="btn" data-a="ok">Confirm</button>';
  $('modal').hidden = false;
  const f = $('mact').querySelector('.btn:last-child');
  if (f) f.focus();
}
function toast(m, fn) {
  undoFn = fn || null;
  $('tmsg').textContent = m;
  $('tundo').hidden = !fn;
  $('toast').hidden = false;
  clearTimeout(tt);
  tt = setTimeout(hideToast, 4500);
}
function hideToast() {
  $('toast').hidden = true;
  undoFn = null;
}
function sync(t) {
  $('sync').textContent = t;
}
function save() {
  touched = true;
  try {
    nSync();
  } catch (e) {}
  try {
    localStorage.setItem(KEY, JSON.stringify(S));
  } catch (e) {}
  if (ready && ref) {
    clearTimeout(st);
    st = setTimeout(push, 600);
  }
}
async function push() {
  if (busy) {
    again = true;
    return;
  }
  busy = true;
  try {
    await ref.set(JSON.parse(JSON.stringify(S)));
    sync('Synced to your account');
  } catch (e) {
    sync('Saved on this device · sync failed');
  }
  busy = false;
  if (again) {
    again = false;
    push();
  }
}
function setSS(id) {
  scKey = '';
  setTimeout(() => {
    try {
      sceneGrid();
    } catch (e) {}
  }, 0);
  for (const b of document.querySelectorAll('.ssub button')) b.setAttribute('aria-selected', b.dataset.id === id);
  for (const s of document.querySelectorAll('#p-settings .setc')) s.hidden = s.id !== id;
}
function setPS(id) {
  if (id === 'settings') {
    setTab('settings');
    return;
  }
  for (const b of document.querySelectorAll('.psub button')) b.setAttribute('aria-selected', b.dataset.id === id);
  for (const d of document.querySelectorAll('.psec')) d.hidden = d.dataset.ps !== id;
}
function setTab(id) {
  const tb = document.querySelector('.tabs');
  if (tb && tb.getBoundingClientRect().top <= 10) {
    const pt = $('p-' + id);
    requestAnimationFrame(() => scrollTo({ top: scrollY + pt.getBoundingClientRect().top - tb.offsetHeight - 20 }));
  }
  for (const b of document.querySelectorAll('.tabs button')) b.setAttribute('aria-selected', b.dataset.id === id);
  for (const p of ['today', 'gates', 'dungeons', 'player', 'shop', 'settings']) $('p-' + p).hidden = p !== id;
}

const CCOL = { fighter: '#FF7A45', ranger: '#4FE3B0', monk: '#A99BFF', merchant: '#F2C35B', breaker: '#FF5FA2' },
  CPAL = {
    fighter: ['#FF8F4F', '#E2491C', '#FFE1C4'],
    ranger: ['#45F2BC', '#0FA47A', '#D6FFF1'],
    monk: ['#B9ABFF', '#6B57EC', '#F1EDFF'],
    merchant: ['#FFD166', '#D18F17', '#FFF3CF'],
    breaker: ['#FF6FAE', '#D0306F', '#FFE0EF'],
  };
let bgKey = '';
const clsStage = (c) => 'EDCBAS'.indexOf(rankOf((S.cx[c] || { lvl: 1 }).lvl));
function sceneOn() {
  const sc = (S.disp || {}).scene;
  if (sc && CLASSES[sc.cls])
    return { cls: sc.cls, st: Math.max(0, Math.min(+sc.st || 0, clsStage(sc.cls))), picked: true };
  const c = CLASSES[curCls()] ? curCls() : CLASSES[S.cls] ? S.cls : 'fighter';
  return { cls: c, st: clsStage(c), picked: false };
}
function updateBg() {
  const o = sceneOn(),
    c = o.cls,
    st = o.st,
    W = innerWidth,
    H = innerHeight,
    key = c + st + '|' + Math.round(W / 40);
  {
    const R = document.documentElement.style,
      pl = CPAL[c];
    R.setProperty('--tint', CCOL[c]);
    R.setProperty('--glow', pl[0]);
    R.setProperty('--glow2', pl[1]);
    R.setProperty('--hi', pl[2]);
  }
  if (key === bgKey) return;
  bgKey = key;
  $('bg').innerHTML = bgScene(c, st, W, H);
}
addEventListener('resize', () => {
  clearTimeout(window.__rz);
  window.__rz = setTimeout(updateBg, 250);
});
function render(soft) {
  trc = null;
  updateBg();
  const rL = rankOf(S.lvl),
    rc = GC[rL],
    n = need(S.lvl),
    nr = RANKS.find((x) => x[1] > S.lvl),
    L = dailies(S.day).filter((q) => !q.opt),
    dc = L.filter(passes).length,
    ST = stats();
  document.documentElement.style.setProperty('--rc', rc);
  $('emb').innerHTML =
    '<polygon points="50,4 92,27 92,73 50,96 8,73 8,27" fill="#0a0d18" stroke="' +
    rc +
    '" stroke-width="3"/><polygon points="50,15 82,33 82,67 50,85 18,67 18,33" fill="none" stroke="' +
    rc +
    '" stroke-opacity=".35" stroke-width="1.5"/><text x="50" y="53" text-anchor="middle" dominant-baseline="middle" font-family="Rajdhani,sans-serif" font-weight="700" font-size="42" fill="' +
    rc +
    '">' +
    rL +
    '</text>';
  $('nm').textContent = S.name || 'Player';
  try {
    nRender();
  } catch (e) {}
  try {
    applyDisp();
    setRender();
    sceneGrid();
  } catch (e) {}
  {
    const ar = curArt(),
      av = S.avatar,
      on = !!(ar || av),
      k = ar
        ? 'a' + ar.id + JSON.stringify(S.artFx) + S.lvl + avCls()
        : av
          ? JSON.stringify(av) + avCls() + avStage() + subOn()
          : '';
    $('emb').toggleAttribute('hidden', on);
    $('pfpb').hidden = !on;
    if (k !== pfpKey) {
      pfpKey = k;
      $('pfpb').innerHTML = ar
        ? artHTML(ar, 's', 'Your hunter portrait') + '<b class="pfr"></b>'
        : av
          ? avatarHTML(av, avCls(), avStage(), 'Your avatar') + '<b class="pfr"></b>'
          : '';
    }
    if (on) {
      const r = $('pfpb').querySelector('.pfr');
      r.textContent = rL;
      r.style.color = rc;
    }
  }
  $('ti').textContent =
    jobName() +
    (curCls() !== S.cls && CLASSES[curCls()] ? ' · playing ' + jobOf(curCls()) : '') +
    ' · ' +
    (TITLES[S.title] ? TITLES[S.title].n : 'No title');
  $('lvn').textContent = S.lvl;
  {
    const c = curCls();
    if (CLASSES[c]) {
      const x = cxOf(c),
        r = rankOf(x.lvl);
      $('clsrow').hidden = false;
      $('clsrow').innerHTML =
        '<div class="ch" style="margin:0"><span><b style="color:' +
        GC[r] +
        '">' +
        r +
        '</b> <b>' +
        (tierOf(c) ? jobOf(c) + ' (' + CLASSES[c].n + ')' : CLASSES[c].n) +
        '</b></span><span class="meta">Class Lv ' +
        x.lvl +
        (c !== S.cls ? ' · playing' : ' · main') +
        '</span></div><div class="bar"><i style="width:' +
        Math.min(100, (x.xp / need(x.lvl)) * 100) +
        '%"></i></div>';
    } else $('clsrow').hidden = true;
  }
  $('xpb').style.width = Math.min(100, (S.xp / n) * 100) + '%';
  $('xpt').textContent = S.xp.toLocaleString() + ' / ' + n.toLocaleString() + ' XP';
  $('rkn').textContent = nr ? nr[0] + '-rank at level ' + nr[1] : 'Highest rank';
  $('gold').textContent = S.gold.toLocaleString();
  $('gold2').textContent = S.gold.toLocaleString();
  $('streak').textContent = S.streak;
  $('todayc').textContent = dc + '/' + L.length;
  $('sg').innerHTML = ST.map((s) => {
    const g = grade(s.v);
    return (
      '<button data-a="tab" data-id="player" aria-label="' +
      TAG[s.k] +
      ' ' +
      s.v +
      ', ' +
      g +
      ' grade"><b style="color:' +
      GC[g] +
      '">' +
      g +
      '</b><span>' +
      AB[s.k] +
      ' ' +
      s.v +
      '</span></button>'
    );
  }).join('');
  const csp = S.csp[curCls()] || 0;
  $('spn').hidden = !csp;
  $('spn').textContent =
    csp +
    ' ' +
    (CLASSES[curCls()] ? CLASSES[curCls()].n : '') +
    ' skill point' +
    (csp > 1 ? 's' : '') +
    ' unspent. Open Player to learn a skill.';
  renderToday(dailies(S.day), dc, soft, L.length);
  renderGates();
  renderPlayer(ST);
  renderShop();
  renderProgress();
  renderReport();
  if (typeof extCall === 'function') extCall('onRender');
}
const restSec = (e) => {
  const m = String(e.rest || '').match(/(\d+)/);
  return m ? (/min/.test(e.rest) ? +m[1] * 60 : +m[1]) : 60;
};
const exSets = (s, e, i) =>
  s.gym ? ((S.today.lift[e.k] || {}).r || []).filter((x) => x > 0).length : S.today.sets[i] || 0;
function sessProg(s) {
  const tot = s.ex.reduce((a, x) => a + x.sets, 0),
    dn = s.ex.reduce((a, x, i) => a + Math.min(x.sets, exSets(s, x, i)), 0);
  return [dn, tot];
}
function mainCard(q) {
  if (!q) {
    if (!S.prof) return '';
    const sun = dow(S.day) === 0;
    return (
      '<div class="mq rest"><div class="meta">Main quest</div><h4>' +
      (sun ? 'Rest and assessment' : 'Rest day') +
      '</h4><p class="meta" style="font-size:15px">' +
      (sun ? 'Recover, then log your weekly numbers.' : 'Recovery is part of the program. Clear your dailies.') +
      '</p></div>'
    );
  }
  const s = q.ss,
    d = isDone(q),
    ps = !d && passes(q),
    [dn, tot] = sessProg(s),
    mins = Math.max(10, Math.round(s.ex.reduce((a, e) => a + e.sets * (restSec(e) + 40), 0) / 300) * 5),
    aw = S.today.award.train;
  return (
    '<div class="mq' +
    (d ? ' done' : '') +
    '"><div class="meta">Main quest · ' +
    LABN(q.lab || 'fighter') +
    ' · ' +
    (s.gym ? 'Week ' + s.w + ' of 5 · ' + esc(s.rir) : 'Week ' + s.wn + (s.dl ? ' · deload' : '')) +
    '</div><h4>' +
    esc(s.name) +
    '</h4><p class="meta" style="font-size:15px;margin:0">' +
    (s.money ? s.ex.length + ' steps · ' : s.ex.length + ' exercises · ' + tot + ' sets · about ' + mins + ' min · ') +
    (aw && !d ? 'grade ' + qGrade(q) + ' · +' + aw.xp + ' of ' + fullXP(q) : '+' + (aw ? aw.xp : fullXP(q))) +
    ' XP</p><div class="bar"><i style="width:' +
    (dn / tot) * 100 +
    '%"></i></div><div class="row" style="justify-content:space-between;margin-top:12px"><span class="meta">' +
    (d
      ? 'Cleared'
      : dn + ' of ' + tot + (s.money ? ' steps done' : ' sets done') + (ps ? ' · past your clear line' : '')) +
    '</span><button class="btn big" data-a="qs">' +
    (d ? 'Review' : dn ? 'Continue quest' : 'Start quest') +
    '</button></div></div>'
  );
}
function qStatus(q) {
  const v = S.today.vals;
  if (q.kind === 'spend') {
    const s = v.spend;
    return s == null
      ? 'Not logged yet'
      : q.limit == null
        ? money(s) + ' logged'
        : s <= q.limit
          ? money(s) + ' of ' + money(q.limit) + ' · ' + money(q.limit - s) + ' left'
          : money(s) + ' · ' + money(s - q.limit) + ' over budget';
  }
  if (q.kind === 'cal') {
    const c = v.cal;
    if (c == null) return 'Not logged yet';
    const df = c - q.target;
    return (
      c.toLocaleString() +
      ' of ' +
      q.target.toLocaleString() +
      ' kcal' +
      (q.mode === 'cut'
        ? df <= 0
          ? ' · ' + (-df).toLocaleString() + ' left'
          : ' · ' + df.toLocaleString() + ' over'
        : q.mode === 'bulk'
          ? df >= 0
            ? ' · target hit'
            : ' · ' + (-df).toLocaleString() + ' to go'
          : Math.abs(df) <= 200
            ? ' · on target'
            : '')
    );
  }
  const c = +(v[q.id] || 0);
  return c.toLocaleString() + ' / ' + (+q.target).toLocaleString() + ' ' + q.unit;
}
function qPct(q) {
  const v = S.today.vals;
  if (q.kind === 'spend') return v.spend == null ? 0 : q.limit ? v.spend / q.limit : 1;
  if (q.kind === 'cal') return v.cal == null ? 0 : v.cal / q.target;
  return +(v[q.id] || 0) / q.target;
}
const qOver = (q) =>
  (q.kind === 'spend' && S.today.vals.spend != null && q.limit != null && S.today.vals.spend > q.limit) ||
  (q.kind === 'cal' && q.mode === 'cut' && S.today.vals.cal > q.target);
function qRow(q) {
  const d = isDone(q),
    ps = !d && passes(q),
    id = esc(q.id),
    aw = S.today.award[q.id],
    full = fullXP(q),
    gr = qGrade(q),
    xpl =
      (aw || gr !== 'E' ? gr + ' · ' : '') +
      (aw && !d ? '+' + aw.xp + ' of ' + full : '+' + (aw ? aw.xp : full)) +
      ' XP';
  let sub,
    p = null,
    a = 'open';
  if (q.kind === 'check') {
    sub = d ? 'Done' : 'Tap to complete';
    a = 'chk';
  } else if (q.kind === 'assess') {
    sub = d ? 'Logged' : 'Tap to log your numbers';
    a = 'goassess';
  } else {
    sub = qStatus(q);
    p = qPct(q);
  }
  return (
    '<li class="qr' +
    (d ? ' done' : ps ? ' pass' : '') +
    '"><button class="qrb" data-a="' +
    a +
    '" data-id="' +
    id +
    '"' +
    (a === 'chk' ? ' aria-pressed="' + d + '"' : '') +
    '><span class="dot">' +
    (d || ps ? CHECK : '') +
    '</span><span class="tt">' +
    (q.lab ? qTag(q.lab) : '') +
    '<span class="t1">' +
    esc(q.t) +
    '</span><span class="meta">' +
    esc(sub) +
    '</span>' +
    (p != null
      ? '<span class="mbar"><i style="width:' +
        clamp(p * 100, 0, 100) +
        '%' +
        (qOver(q) ? ';background:var(--red)' : '') +
        '"></i></span>'
      : '') +
    '</span><span class="meta xp"' +
    (gr === 'S' || gr === 'A' ? ' style="color:var(--glow)"' : '') +
    '>' +
    xpl +
    '</span>' +
    (a === 'open' ? '<span class="chev" aria-hidden="true">›</span>' : '') +
    '</button>' +
    (edit && q.custom
      ? '<button class="x" data-a="cdel" data-id="' + id + '" aria-label="Delete ' + esc(q.t) + '">×</button>'
      : '') +
    '</li>'
  );
}
function qDetail(q) {
  const v = S.today.vals,
    aw = S.today.award[q.id],
    full = fullXP(q),
    d = isDone(q),
    id = esc(q.id);
  let h =
    '<h3>' +
    esc(q.t) +
    '</h3><p class="meta" style="margin:0 0 14px">' +
    TAG[q.tag] +
    ' · grade ' +
    qGrade(q) +
    ' · ' +
    (d ? '+' + (aw ? aw.xp : full) + ' XP, cleared' : (aw ? '+' + aw.xp : '+0') + ' of ' + full + ' XP') +
    '</p><div class="bar"><i style="width:' +
    clamp(qPct(q) * 100, 0, 100) +
    '%' +
    (qOver(q) ? ';background:var(--red)' : '') +
    '"></i></div><div class="qc">';
  if (q.kind === 'spend' || q.kind === 'cal') {
    const k = q.kind;
    h +=
      '<input type="number" min="0" step="any" inputmode="decimal" data-in="' +
      k +
      '" value="' +
      (v[k] ?? '') +
      '" placeholder="' +
      (k === 'spend' ? '$ spent' : 'kcal') +
      '" aria-label="' +
      (k === 'spend' ? 'Dollars spent today' : 'Calories eaten today') +
      '"><span class="sp meta">' +
      esc(qStatus(q)) +
      '</span>';
  } else
    h +=
      '<input type="number" min="0" step="any" inputmode="decimal" data-in="' +
      id +
      '" value="' +
      +(v[q.id] || 0) +
      '" aria-label="' +
      esc(q.t) +
      ' progress"><span class="sp meta">/ ' +
      (+q.target).toLocaleString() +
      ' ' +
      esc(q.unit) +
      '</span>' +
      q.inc
        .map(
          (x) =>
            '<button class="ghost" data-a="inc" data-id="' +
            id +
            '" data-n="' +
            x +
            '">+' +
            x.toLocaleString() +
            '</button>',
        )
        .join('');
  const cv =
    q.kind === 'spend'
      ? 'Going over still pays: 10% over earns 75% of the XP, 25% over about half.'
      : q.kind === 'cal' && q.mode === 'cut'
        ? 'Going over still pays: 5% over earns 82% of the XP, 10% over about two thirds.'
        : 'Partial credit grows faster near the goal: half the target earns 25% of the XP, three quarters 56%, 90% earns 81%. Hitting it in full pays 100% plus a 20% clear bonus.';
  return h + '</div>' + (q.hint ? '<p class="hint">' + esc(q.hint) + '</p>' : '') + '<p class="hint">' + cv + '</p>';
}
let sheetId = null,
  qsI = 0,
  tEnd = 0,
  tT = 0;
function renderSheet() {
  $('sheet').firstElementChild.classList.remove('red');
  const q = dailies(S.day).find((x) => x.id === sheetId);
  if (!q) {
    closeSheet();
    return;
  }
  $('shh').textContent = q.kind === 'spend' ? 'Treasury' : q.kind === 'cal' ? 'Nutrition' : 'Daily quest';
  $('shb').innerHTML = qDetail(q);
}
