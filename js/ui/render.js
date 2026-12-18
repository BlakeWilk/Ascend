// Screens: license, sheets, timers, Today, Gates, Player, Shop and the weekly report.
function licNo() {
  if (!S.lid) S.lid = Array.from({ length: 3 }, () => Math.random().toString(36).slice(2, 6).toUpperCase()).join('-');
  return 'ASC-' + S.lid;
}
function barSvg(s) {
  let x = 0,
    o = '';
  const n = hash(s);
  for (let i = 0; i < 90; i++) {
    const w = 1 + (((n >>> (i % 28)) + i * 7) % 3),
      g = 1 + (((n >>> ((i + 5) % 28)) + i * 3) % 3);
    if (i % 2 === 0) o += '<rect x="' + x + '" y="0" width="' + w + '" height="40" fill="#fff"/>';
    x += i % 2 ? g : w;
  }
  return (
    '<svg class="lic-bar" viewBox="0 0 ' + x + ' 40" preserveAspectRatio="none" aria-hidden="true">' + o + '</svg>'
  );
}
function openLic() {
  const rL = rankOf(S.lvl),
    rc = GC[rL],
    ST = stats(),
    cc = CLASSES[S.cls] ? S.cls : curCls(),
    job = CLASSES[cc] ? jobOf(cc) : 'Unassigned',
    tot = CLS.reduce((t, c) => t + (S.cx[c] || { lvl: 1 }).lvl, 0),
    mr = MULTI.find((x) => tot >= x[0])[1];
  const ini = (S.name || 'P')
      .trim()
      .split(/\s+/)
      .map((w) => w[0])
      .join('')
      .slice(0, 2)
      .toUpperCase(),
    no = licNo(),
    dt = (d) => pd(d).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
  const nr = RANKS.find((x) => x[1] > S.lvl),
    gc = S.gates.filter((g) => g.status === 'cleared').length;
  const emb =
    '<svg viewBox="0 0 100 112" aria-hidden="true"><polygon points="50,2 98,28 98,84 50,110 2,84 2,28" fill="#05070d" stroke="' +
    rc +
    '" stroke-width="4"/><polygon points="50,14 86,34 86,78 50,98 14,78 14,34" fill="none" stroke="' +
    rc +
    '" stroke-opacity=".45" stroke-width="2"/><text x="50" y="60" text-anchor="middle" dominant-baseline="middle" font-family="Rajdhani,sans-serif" font-weight="700" font-size="40" fill="#fff">' +
    esc(ini) +
    '</text></svg>';
  $('licF').style.setProperty('--rk', rc);
  $('licB').style.setProperty('--rk', rc);
  $('licF').innerHTML =
    '<span class="lic-band"><b>ASCEND</b><span>PLAYER LICENSE</span></span>' +
    '<span class="lic-photo">' +
    (curArt()
      ? artHTML(curArt(), 's', 'Portrait of ' + (S.name || 'the player'))
      : S.avatar
        ? avatarHTML(S.avatar, avCls(), avStage(), 'Avatar of ' + (S.name || 'the player'))
        : emb) +
    '<i>' +
    (CLASSES[cc] ? CLASSES[cc].n.toUpperCase() : 'PLAYER') +
    '</i></span>' +
    '<span class="lic-f"><div><small>Name</small><strong class="lic-name">' +
    esc(S.name || 'Player') +
    '</strong></div><div><small>Class · Job</small><strong>' +
    (CLASSES[cc] ? esc(CLASSES[cc].n + (job !== CLASSES[cc].n ? ' · ' + job : '')) : 'Unassigned') +
    '</strong></div><div><small>Title</small><strong>' +
    esc(TITLES[S.title] ? TITLES[S.title].n : 'None') +
    '</strong></div></span>' +
    '<span class="lic-rank"><small>RANK</small><b>' +
    rL +
    '</b><em>LV ' +
    S.lvl +
    '</em></span>' +
    '<span class="lic-chip" aria-hidden="true"></span>' +
    '<span class="lic-foot"><div><small style="font-family:var(--disp);font-weight:700;letter-spacing:.16em;font-size:max(8px,2.2cqw);color:color-mix(in srgb,var(--glow) 80%,#fff)">LICENSE NO.</small><strong>' +
    no +
    '</strong><small style="font-size:max(8px,2.2cqw);color:var(--dim)">Issued ' +
    dt(S.born) +
    '</small></div>' +
    barSvg(no) +
    '</span>';
  $('licB').innerHTML =
    '<span class="lic-stripe" aria-hidden="true"></span><span class="lic-b">' +
    '<span class="lic-stats">' +
    ST.map((s) => {
      const g = grade(s.v);
      return '<div><b style="color:' + GC[g] + '">' + g + '</b><span>' + AB[s.k] + ' ' + s.v + '</span></div>';
    }).join('') +
    '</span>' +
    '<span class="lic-cls">' +
    CLS.map((c) => {
      const x = S.cx[c] || { lvl: 1 };
      return (
        '<div style="--c:' +
        CCOL[c] +
        '"><strong>' +
        rankOf(x.lvl) +
        ' · ' +
        CLASSES[c].n +
        '</strong><span>' +
        esc(jobOf(c)) +
        ' · Lv ' +
        x.lvl +
        '</span></div>'
      );
    }).join('') +
    '</span>' +
    '<span class="lic-recs"><div><small>Multiclass</small><strong>' +
    mr +
    '-rank</strong></div><div><small>Best streak</small><strong>' +
    S.best +
    ' days</strong></div><div><small>Gates</small><strong>' +
    gc +
    ' cleared</strong></div><div><small>Quests</small><strong>' +
    S.total.toLocaleString() +
    '</strong></div></span>' +
    '<span class="lic-sig"><span class="sg1">' +
    esc(S.name || 'Player') +
    '</span><span class="lic-seal" aria-hidden="true"></span></span></span>';
  $('licX').innerHTML =
    '<div class="licx">' +
    artBox() +
    phGallery() +
    '<div class="stat"><div class="ch" style="margin:0"><b>' +
    (nr ? 'Next: ' + nr[0] + '-rank at level ' + nr[1] : 'Highest rank reached') +
    '</b><span>Lv ' +
    S.lvl +
    '</span></div><div class="bar seg" style="height:10px"><i style="width:' +
    (nr
      ? clamp(
          ((S.lvl - RANKS.filter((x) => x[1] <= S.lvl).pop()[1]) /
            (nr[1] - RANKS.filter((x) => x[1] <= S.lvl).pop()[1])) *
            100,
          0,
          100,
        )
      : 100) +
    '%"></i></div></div>' +
    '<div class="stat"><b class="d" style="font-size:var(--t3)">Titles earned · ' +
    S.titles.length +
    '</b><div class="tchips">' +
    (S.titles.length
      ? S.titles
          .filter((k) => TITLES[k])
          .map((k) => '<span class="' + (k === S.title ? 'on' : '') + '">' + esc(TITLES[k].n) + '</span>')
          .join('')
      : '<span class="meta" style="border:0;background:none;padding:0">None yet. Clear gates and keep streaks to earn them.</span>') +
    '</div></div></div>';
  $('licc').classList.remove('on');
  $('licF').removeAttribute('aria-hidden');
  $('licB').setAttribute('aria-hidden', 'true');
  $('licc').setAttribute('aria-label', 'Flip license to the back');
  $('lic').hidden = false;
  document.body.style.overflow = 'hidden';
  $('lic').scrollTop = 0;
  $('licc').focus({ preventScroll: true });
}
function closeLic() {
  $('lic').hidden = true;
  document.body.style.overflow = '';
  $('nm').focus({ preventScroll: true });
}
document.addEventListener('pointermove', (e) => {
  if ($('lic').hidden) return;
  const r = $('licc').getBoundingClientRect();
  $('licc').style.setProperty('--mx', ((e.clientX - r.left) / r.width - 0.5).toFixed(2));
  $('licc').style.setProperty('--my', ((e.clientY - r.top) / r.height - 0.5).toFixed(2));
});
function closeSheet() {
  sheetId = null;
  $('sheet').hidden = true;
  $('sheet').firstElementChild.classList.remove('red');
}
let penTab = null;
function penSheet(tab) {
  penTab = tab;
  sheetId = null;
  const cur = S.penalty && S.penalty.t;
  $('shh').textContent = 'Penalty';
  const tabs = [...CLS, 'custom']
    .map(
      (c) =>
        '<button class="jp' +
        (c === tab ? ' cur' : '') +
        '" data-a="pentab" data-id="' +
        c +
        '" aria-pressed="' +
        (c === tab) +
        '">' +
        (c === 'custom' ? 'Custom' : CLASSES[c].n) +
        '</button>',
    )
    .join('');
  let body =
    '<h3>' +
    (S.penalty ? 'Choose your penalty' : 'Penalty lists') +
    '</h3><div class="row" style="gap:6px;margin-bottom:12px">' +
    tabs +
    '</div>';
  if (tab === 'custom')
    body +=
      '<form id="pcform" class="form" style="grid-template-columns:minmax(0,1fr)"><input name="t" type="text" maxlength="160" placeholder="e.g. 50 pull-ups or no takeout for a week" aria-label="Custom penalty" value="' +
      esc(S.penCustom || '') +
      '"><button class="btn">' +
      (S.penalty ? 'Use this penalty' : 'Save custom penalty') +
      '</button></form>';
  else
    body +=
      (S.penalty
        ? '<button class="btn" style="width:100%;margin-bottom:10px" data-a="penrand" data-id="' +
          tab +
          '">Random ' +
          CLASSES[tab].n +
          ' penalty</button>'
        : '') +
      '<div class="list">' +
      PENL[tab]
        .map((t, i) =>
          S.penalty
            ? '<button class="item" style="text-align:left;width:100%' +
              (t === cur ? ';border-color:var(--red)' : '') +
              '" data-a="penpick" data-id="' +
              tab +
              '|' +
              i +
              '"><span class="tt">' +
              esc(t) +
              '</span>' +
              (t === cur ? '<span class="meta" style="color:var(--red)">Current</span>' : '') +
              '</button>'
            : '<div class="item"><span class="tt">' + esc(t) + '</span></div>',
        )
        .join('') +
      '</div>';
  $('shb').innerHTML = body;
  $('sheet').firstElementChild.classList.add('red');
  $('sheet').hidden = false;
  $('shb').scrollTop = 0;
}
function openQS() {
  const ss = session(S.day);
  if (!ss) return;
  const i = ss.ex.findIndex((e, j) => exSets(ss, e, j) < e.sets);
  qsI = i < 0 ? 0 : i;
  $('qs').hidden = false;
  document.body.style.overflow = 'hidden';
  renderQS();
}
function closeQS() {
  $('qs').hidden = true;
  document.body.style.overflow = '';
  stopTimer();
  render();
}
function qsHead() {
  const ss = session(S.day);
  if (!ss) return;
  const [dn, tot] = sessProg(ss),
    last = qsI === ss.ex.length - 1,
    q = dailies(S.day).find((x) => x.kind === 'session');
  $('qsT').textContent = ss.name;
  $('qsS').textContent = 'Exercise ' + (qsI + 1) + ' of ' + ss.ex.length + (ss.gym ? ' · ' + ss.rir : '');
  $('qsN').textContent = dn + '/' + tot + ' sets';
  $('qsBar').style.width = (dn / tot) * 100 + '%';
  $('qsC').innerHTML = ss.ex
    .map(
      (x, i) =>
        '<button class="qchip' +
        (i === qsI ? ' cur' : '') +
        (exSets(ss, x, i) >= x.sets ? ' ok' : '') +
        '" data-a="qsgo" data-id="' +
        i +
        '" aria-label="Exercise ' +
        (i + 1) +
        ': ' +
        esc(x.n) +
        '">' +
        (i + 1) +
        '</button>',
    )
    .join('');
  $('qsP').disabled = qsI === 0;
  $('qsNx').textContent = last ? (q && isDone(q) ? 'Complete quest' : 'Finish for now') : 'Next exercise';
}
function renderQS() {
  const ss = session(S.day);
  if (!ss) {
    closeQS();
    return;
  }
  qsI = clamp(qsI, 0, ss.ex.length - 1);
  const e = ss.ex[qsI];
  let b;
  if (ss.gym) {
    const L = S.today.lift[e.k] || {},
      sg = suggest(e, ss.dl),
      w = L.w ?? sg.w,
      l = lastLog(e.k);
    let rows = '';
    for (let j = 0; j < e.sets; j++) {
      const r = L.r && L.r[j];
      rows +=
        '<div class="setr"><span class="d">Set ' +
        (j + 1) +
        '</span><input class="rp' +
        (r > 0 ? ' on' : '') +
        '" type="number" min="0" max="99" inputmode="numeric" data-lr="' +
        e.k +
        ':' +
        j +
        '" value="' +
        (r > 0 ? r : '') +
        '" placeholder="' +
        e.hi +
        '" aria-label="Set ' +
        (j + 1) +
        ' reps"><span class="meta">' +
        e.lo +
        '–' +
        e.hi +
        ' reps' +
        (l && l.r[j] > 0 ? ' · last time ' + l.r[j] : '') +
        '</span></div>';
    }
    const pl = BAR.has(e.k) && w ? plates(w) : null,
      wu = e.main && w && !ss.dl ? warmups(w) : [];
    b =
      '<div class="row" style="justify-content:space-between"><span class="meta">' +
      e.sets +
      ' sets × ' +
      e.lo +
      '–' +
      e.hi +
      ' reps · rest ' +
      e.rest +
      (e.orig !== e.k ? ' · swapped' : '') +
      '</span><button class="ghost" data-a="swap" data-id="' +
      e.orig +
      '" style="min-height:36px">Swap</button></div><h3>' +
      esc(e.n) +
      '</h3><p class="cue">' +
      esc(e.cue) +
      '</p>' +
      (wu.length
        ? '<div class="wu"><b class="d">Warm-up first</b>' +
          wu
            .map(
              ([x, r]) =>
                '<div class="ch"><span>' +
                x +
                ' lb × ' +
                r +
                '</span><span class="meta">' +
                esc(plates(x)) +
                '</span></div>',
            )
            .join('') +
          '</div>'
        : '') +
      (e.bw
        ? '<p class="hint" style="color:var(--glow)">' + esc(sg.why) + '</p>'
        : '<div class="lw" style="margin:16px 0 8px"><input type="number" min="0" step="any" inputmode="decimal" data-lw="' +
          e.k +
          '" value="' +
          (w ?? '') +
          '" placeholder="lb" aria-label="Weight in pounds"><span class="meta">lb · ' +
          (sg.up ? '<b style="color:var(--glow)">Weight up.</b> ' : '') +
          esc(sg.why) +
          '</span></div>' +
          (pl
            ? '<p class="cue" style="margin:0 0 8px">Load the bar: <b style="color:var(--ink)">' + esc(pl) + '</b></p>'
            : '')) +
      rows +
      (l
        ? '<p class="cue" style="margin-top:10px">Last time: ' +
          (l.w ? +l.w + ' lb × ' : '') +
          l.r.filter((x) => x > 0).join(', ') +
          '</p>'
        : '');
  } else {
    const c = S.today.sets[qsI] || 0;
    let p = '';
    for (let j = 0; j < e.sets; j++)
      p +=
        '<button class="pill' +
        (j < c ? ' on' : '') +
        '" data-a="set" data-id="' +
        qsI +
        '" data-n="' +
        j +
        '" aria-label="Set ' +
        (j + 1) +
        '">' +
        (j + 1) +
        '</button>';
    b =
      '<div class="meta">' +
      (e.reps ? e.sets + ' × ' + esc(e.reps) : 'One step: check it off when it’s done') +
      '</div><h3>' +
      esc(e.n) +
      '</h3>' +
      (e.cue ? '<p class="cue">' + esc(e.cue) + '</p>' : '') +
      '<div class="sets">' +
      p +
      '</div>';
  }
  $('qsB').innerHTML = b;
  qsHead();
  $('qs').scrollTop = 0;
  const cc = $('qsC').querySelector('.cur');
  if (cc) cc.scrollIntoView({ inline: 'center', block: 'nearest' });
}
function tick() {
  const s = Math.ceil((tEnd - Date.now()) / 1000);
  if (s <= 0) {
    $('restC').textContent = 'Go';
    clearInterval(tT);
    try {
      navigator.vibrate && navigator.vibrate([200, 100, 200]);
    } catch (e) {}
    return;
  }
  $('restC').textContent = Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
}
function startTimer(sec, label) {
  tEnd = Date.now() + sec * 1000;
  $('restL').textContent = label;
  $('rest').hidden = false;
  clearInterval(tT);
  tick();
  tT = setInterval(tick, 250);
}
function stopTimer() {
  clearInterval(tT);
  $('rest').hidden = true;
}
function afterSet(ss, i) {
  const e = ss.ex[i],
    n = exSets(ss, e, i);
  if (n < e.sets) startTimer(restSec(e), 'Rest · next: set ' + (n + 1) + ' of ' + e.sets);
  else if (i < ss.ex.length - 1) startTimer(Math.min(restSec(e), 120), 'Exercise done · next: ' + ss.ex[i + 1].n);
  else stopTimer();
}
function renderToday(L, dc, soft, reqN) {
  const ss = session(S.day),
    ses = L.find((x) => x.kind === 'session');
  $('dayh').textContent =
    pd(S.day).toLocaleDateString(undefined, { weekday: 'long' }) +
    (CLASSES[curCls()] ? ' · ' + CLASSES[curCls()].n : '');
  $('dsub').textContent =
    dc +
    ' of ' +
    (reqN ?? L.filter((q) => !q.opt).length) +
    ' cleared · clear line ' +
    Math.round(clearLine() * 100) +
    '% · resets in ' +
    left();
  const nomax = gym() && ss && !['bench', 'squat', 'dead'].some((k) => lat(k) != null);
  $('pen').innerHTML =
    (nomax
      ? '<div class="pen" style="border-color:var(--glow);background:color-mix(in srgb,var(--glow) 10%,transparent);box-shadow:none"><div style="flex:1"><b style="color:var(--glow)">Starting weights</b><p class="meta" style="font-size:14px">Add your bench, squat and deadlift maxes (guesses are fine), and every lift gets a suggested starting weight.</p></div><button class="btn" data-a="setup">Add</button></div>'
      : '') +
    (S.today.event === 'gold'
      ? '<div class="pen" style="border-color:var(--gold);background:#e9c46a14;box-shadow:none"><div style="flex:1"><b style="color:var(--gold)">Bonus event: double gold</b><p class="meta" style="font-size:14px">Everything you clear this weekend pays twice the gold.</p></div></div>'
      : '') +
    (S.today.potion
      ? '<div class="pen" style="border-color:var(--glow);background:color-mix(in srgb,var(--glow) 10%,transparent);box-shadow:none"><div style="flex:1"><b style="color:var(--glow)">XP potion active</b><p class="meta" style="font-size:14px">Double XP until midnight.</p></div></div>'
      : '') +
    (S.today.pass
      ? '<div class="pen" style="border-color:var(--glow);background:color-mix(in srgb,var(--glow) 10%,transparent);box-shadow:none"><div style="flex:1"><b style="color:var(--glow)">Rest pass active</b><p class="meta" style="font-size:14px">Today is a day off: no penalty, and your streak carries on.</p></div></div>'
      : '') +
    (dow(S.day) === 0 && sample && S.prof && !S.reports.some((r) => r.wk === weekKey(S.day))
      ? '<div class="pen" style="border-color:var(--glow);background:color-mix(in srgb,var(--glow) 10%,transparent);box-shadow:none"><div style="flex:1"><b style="color:var(--glow)">Weekly report</b><p class="meta" style="font-size:14px">The System can review your week and set one adjustment for the next.</p></div><button class="btn" data-a="gorep">Open</button></div>'
      : '') +
    (S.penalty
      ? '<div class="pen" style="flex-wrap:wrap"><div style="flex:1;min-width:60%"><b>Penalty quest' +
        (S.penalty.src && PENL[S.penalty.src]
          ? ' · ' + CLASSES[S.penalty.src].n
          : S.penalty.src === 'custom'
            ? ' · custom'
            : '') +
        '</b><p>' +
        esc(S.penalty.t) +
        '</p><span class="meta">XP and gold are halved until you finish it.</span></div><div class="row" style="flex:none"><button class="ghost dang" data-a="penopen">Change</button><button class="btn red" data-a="clearpen">Done</button></div></div>'
      : '');
  $('mainq').innerHTML = mainCard(ses);
  $('chains').innerHTML = '';
  $('chainsB').innerHTML = chainsHTML();
  $('dlist').innerHTML =
    L.filter((x) => x.kind !== 'session')
      .map(qRow)
      .join('') || (S.prof ? '' : '<li class="note">Finish setup to get your plan.</li>');
  $('cform').hidden = !edit;
  $('editB').textContent = edit ? 'Done' : 'Add quest';
  const k = has('over') ? 2 : 1,
    cl = Math.round(clearLine() * 100);
  $('bonus').textContent = S.today.bonus ? 'All-clear bonus earned today.' : '';
  $('bonus').hidden = !S.today.bonus;
  for (const i of document.querySelectorAll('#qs .rp')) i.classList.toggle('on', +i.value > 0);
  if (sheetId && !$('sheet').hidden) renderSheet();
  if (!$('qs').hidden) qsHead();
}
function gateCard(g) {
  const elapsed = diffDays(g.start, S.day) + 1,
    lft = g.days - elapsed + 1,
    [x, gd] = GREW[g.rank] || GREW.E;
  const gl = CLASSES[g.line] ? g.line : CLASSES[g.cls] ? g.cls : 'all';
  return (
    '<div class="gate act"><div class="gh"><span class="rk" style="color:' +
    GC[g.rank] +
    '">' +
    esc(g.rank) +
    '</span><div class="tt">' +
    qTag(gl) +
    '<b>' +
    esc(g.name) +
    '</b><div class="meta">' +
    esc(g.brief) +
    '</div></div></div>' +
    '<div><div class="ch"><span class="meta">Day ' +
    elapsed +
    ' of ' +
    g.days +
    '</span><span class="meta"' +
    (lft <= 3 ? ' style="color:var(--red)"' : '') +
    '>' +
    lft +
    ' day' +
    (lft !== 1 ? 's' : '') +
    ' left</span></div><div class="bar" style="height:4px"><i style="width:' +
    clamp((elapsed / g.days) * 100, 0, 100) +
    '%;background:var(--dim)"></i></div></div>' +
    g.conds
      .map((c, i) => {
        const v = cval(g, c);
        return (
          '<div><div class="ch"><span>' +
          esc(c.label) +
          '</span><span>' +
          fv(v, c.unit) +
          ' / ' +
          fv(c.target, c.unit) +
          '</span></div><div class="bar"><i style="width:' +
          pct(c, v) * 100 +
          '%"></i></div>' +
          (c.src === 'manual'
            ? '<div class="qc"><input type="number" min="0" step="any" data-in="gc:' +
              esc(g.id) +
              ':' +
              i +
              '" value="' +
              (+c.val || 0) +
              '" aria-label="' +
              esc(c.label) +
              '"><button class="ghost" data-a="ginc" data-id="' +
              esc(g.id) +
              '" data-n="' +
              i +
              '">+1</button></div>'
            : '') +
          '</div>'
        );
      })
      .join('') +
    '<div class="row" style="justify-content:space-between"><span class="meta">Reward: ' +
    x.toLocaleString() +
    ' XP, ' +
    gd.toLocaleString() +
    ' gold' +
    (g.title && TITLES[g.title] ? ', title “' + TITLES[g.title].n + '”' : '') +
    '</span><button class="ghost dang" data-a="abandon" data-id="' +
    esc(g.id) +
    '">Abandon</button></div></div>'
  );
}
function renderGates() {
  const act = S.gates.filter((g) => g.status === 'active');
  $('gact').innerHTML =
    act.map(gateCard).join('') || '<p class="note" style="margin:0">No active gates. Enter one below.</p>';
  const defs = gateDefs();
  let h = '';
  for (const line of [curCls()]
    .concat(subOn() ? ['breaker'] : [])
    .concat(MAIN.filter((c) => c !== curCls()))
    .filter((c) => CLASSES[c])) {
    let first = true;
    let more = 0;
    const own = line === curCls() || line === 'breaker',
      start = h.length;
    h += own
      ? '<div class="meta" style="margin:6px 0 0">' +
        CLASSES[line].n +
        ' gates · ' +
        (line === 'breaker' ? 'subclass on' : 'playing') +
        '</div>'
      : '<details class="fold"><summary>' + CLASSES[line].n + ' gates</summary><div class="list">';
    for (const d of defs.filter((x) => x.line === line)) {
      if (S.gates.some((g) => g.key === d.key && g.status === 'cleared')) continue;
      const isAct = S.gates.some((g) => g.key === d.key && g.status === 'active');
      const [x, gd] = GREW[d.rank];
      if (first) {
        first = false;
        if (isAct) continue;
        h +=
          '<div class="gate"><div class="gh"><span class="rk" style="color:' +
          GC[d.rank] +
          '">' +
          d.rank +
          '</span><div class="tt"><b>' +
          esc(d.name) +
          '</b><div class="meta">' +
          CLASSES[line].n +
          ' · ' +
          d.days +
          ' days · ' +
          x.toLocaleString() +
          ' XP, ' +
          gd +
          ' gold, title “' +
          TITLES[d.title].n +
          '”</div><p style="margin:6px 0 0">' +
          esc(d.brief) +
          '</p><ul class="hint" style="padding-left:18px;margin:6px 0 0">' +
          d.conds.map((c) => '<li>' + esc(c.label) + ': ' + fv(c.target, c.unit) + '</li>').join('') +
          '</ul></div></div><div class="row"><button class="btn" data-a="enter" data-id="' +
          d.key +
          '">Enter gate</button></div></div>';
      } else more++;
    }
    if (more)
      h +=
        '<p class="more">' +
        more +
        ' more ' +
        CLASSES[line].n +
        ' gate' +
        (more > 1 ? 's' : '') +
        ' unlock one at a time after this.</p>';
    if (!own) h += '</div></details>';
  }
  const jt = trialOpen();
  if (jt) {
    const d = trialDef(jt),
      [x, gd] = GREW[d.rank];
    h =
      '<div class="gate act"><div class="gh"><span class="rk" style="color:' +
      GC[d.rank] +
      '">' +
      d.rank +
      '</span><div class="tt"><b>' +
      esc(d.name) +
      '</b><div class="meta">Job change · ' +
      d.days +
      ' days · ' +
      x.toLocaleString() +
      ' XP, ' +
      gd +
      ' gold</div><p style="margin:6px 0 0">' +
      esc(d.brief) +
      '</p><ul class="hint" style="padding-left:18px;margin:6px 0 0">' +
      d.conds.map((c) => '<li>' + esc(c.label) + ': ' + fv(c.target, c.unit) + '</li>').join('') +
      '</ul></div></div><div class="row"><button class="btn" data-a="jobtrial">Take the trial</button></div></div>' +
      h;
  }
  $('gopen').innerHTML =
    h || '<p class="note" style="margin:0">You’ve cleared every built-in gate. Build your own or ask the System.</p>';
  $('ghist').innerHTML =
    S.gates
      .filter((g) => g.status !== 'active')
      .slice()
      .reverse()
      .slice(0, 12)
      .map(
        (g) =>
          '<li><span>' +
          esc(g.name) +
          '</span><span class="meta" style="color:' +
          (g.status === 'cleared' ? 'var(--glow)' : 'var(--red)') +
          '">' +
          (g.status === 'cleared' ? 'Cleared' : 'Broke') +
          ' · ' +
          esc(g.end || '') +
          '</span></li>',
      )
      .join('') || '<li class="meta">No gates finished yet.</li>';
  $('askC').hidden = !sample;
}
function renderJob() {
  if (!JOBS[S.cls]) {
    $('job').innerHTML = '<p class="note" style="margin:0">Pick a class in Edit profile and plan to start.</p>';
    return;
  }
  const cur = curCls(),
    order = MAIN.slice().sort((a, b) => cxOf(b).lvl - cxOf(a).lvl || cxOf(b).xp - cxOf(a).xp || (a === S.cls ? -1 : 1)),
    tot = CLS.reduce((t, c) => t + cxOf(c).lvl, 0),
    mr = MULTI.find((x) => tot >= x[0])[1],
    wide = CLS.filter((c) => cxOf(c).lvl >= 10).length;
  const tag = ['Specialist', 'Specialist', 'Dual-class', 'Tri-class', 'Omniclass'][wide];
  const a = S.active && S.active.until >= S.day ? S.active : null;
  $('job').innerHTML =
    '<div class="stat"><div class="sh" style="margin:0"><span class="rk" style="color:' +
    GC[mr] +
    '">' +
    mr +
    '</span><div class="tt"><b>Multiclass rank ' +
    mr +
    ' · ' +
    tag +
    '</b><div class="meta">Total class level ' +
    tot +
    '. Ranks: D at 10, C 30, B 60, A 100, S 150. Each class at level 10+ counts toward your multiclass title.</div></div></div></div>' +
    subCard() +
    order
      .map((c, i) => {
        const x = cxOf(c),
          r = rankOf(x.lvl),
          t = tierOf(c),
          path = JOBS[c],
          isMain = c === S.cls,
          isCur = c === cur,
          act = S.gates.find((g) => g.job && g.status === 'active' && (g.cls || S.cls) === c);
        return (
          '<div class="stat' +
          (isCur ? ' curc' : '') +
          '"><div class="sh"><span class="rk" style="color:' +
          GC[r] +
          '">' +
          r +
          '</span><div class="tt"><b>#' +
          (i + 1) +
          ' ' +
          CLASSES[c].n +
          (path[t] !== CLASSES[c].n ? ' · ' + path[t] : '') +
          '</b><div class="meta">Class level ' +
          x.lvl +
          (isMain ? ' · main class' : '') +
          (isCur && !isMain
            ? ' · playing until ' +
              pd(a.until).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })
            : isCur
              ? ' · playing now'
              : '') +
          '</div></div></div>' +
          '<div class="bar"><i style="width:' +
          Math.min(100, (x.xp / need(x.lvl)) * 100) +
          '%"></i></div>' +
          '<p class="hint">' +
          FOCUS[c] +
          '</p><p class="hint">Bonus: ' +
          classBonus(c) +
          '. ' +
          (t >= 4
            ? 'Final job reached.'
            : act
              ? 'Trial in progress: ' + esc(act.name) + '.'
              : 'Next job: ' + path[t + 1] + ' at class level ' + PROMO[t] + '.') +
          '</p>' +
          '<div class="row" style="margin-top:10px">' +
          (isMain ? '' : '<button class="ghost" data-a="maincls" data-id="' + c + '">Make main</button>') +
          (isCur && !isMain
            ? '<button class="ghost" data-a="playcls" data-id="' +
              S.cls +
              '|day">Back to ' +
              CLASSES[S.cls].n +
              '</button>'
            : isCur || isMain
              ? ''
              : '<button class="btn" data-a="playcls" data-id="' +
                c +
                '|day">Play today</button><button class="ghost" data-a="playcls" data-id="' +
                c +
                '|week">Play 7 days</button>') +
          '</div></div>'
        );
      })
      .join('');
}
function subCard() {
  const c = 'breaker',
    x = cxOf(c),
    r = rankOf(x.lvl),
    on = subOn(),
    t = tierOf(c),
    act = S.gates.find((g) => g.job && g.status === 'active' && g.cls === c);
  return (
    '<div class="stat subc' +
    (on ? ' curc' : '') +
    '" style="--tint:' +
    CCOL[c] +
    '"><div class="sh"><span class="rk" style="color:' +
    GC[r] +
    '">' +
    r +
    '</span><div class="tt"><b>' +
    qTag(c) +
    'Subclass · ' +
    esc(jobOf(c)) +
    '</b><div class="meta">Class level ' +
    x.lvl +
    (on ? ' · on' : ' · off') +
    '</div></div></div><div class="bar"><i style="width:' +
    Math.round((x.xp / need(x.lvl)) * 100) +
    '%;background:' +
    CCOL[c] +
    '"></i></div><p class="hint">' +
    FOCUS[c] +
    ' Bonus: ' +
    classBonus(c) +
    ' on its own quests. ' +
    (t >= 4
      ? 'Final job reached.'
      : act
        ? 'Trial in progress: ' + esc(act.name) + '.'
        : 'Next job: ' + JOBS[c][t + 1] + ' at class level ' + PROMO[t] + '.') +
    '</p><div class="row"><button class="' +
    (on ? 'ghost' : 'btn') +
    '" data-a="subtog" aria-pressed="' +
    on +
    '">' +
    (on ? 'Turn off' : 'Turn on') +
    '</button></div></div>'
  );
}
function renderPlayer(ST) {
  renderJob();
  renderCharts();
  $('stats').innerHTML = ST.map((s) => {
    const g = grade(s.v);
    return (
      '<div class="stat"><div class="sh"><span class="rk" style="color:' +
      GC[g] +
      '">' +
      g +
      '</span><div class="tt"><b>' +
      TAG[s.k] +
      ' ' +
      s.v +
      '</b><div class="meta">' +
      esc(s.src) +
      '</div></div></div><div class="bar"><i style="width:' +
      s.v +
      '%"></i></div></div>'
    );
  }).join('');
  const mc = curCls();
  for (const el of document.querySelectorAll('#mform label'))
    el.hidden =
      (el.classList.contains('gy') && !gym()) ||
      (el.classList.contains('bwo') && gym()) ||
      (!allMeas && !(el.dataset.for || '').split(' ').includes(mc));
  $('allmB').textContent = allMeas
    ? 'Show only ' + (CLASSES[mc] ? CLASSES[mc].n : 'class') + ' fields'
    : 'Show fields for other classes';
  $('assessN').textContent = '';
  $('assessN').hidden = true;
  const mf = $('mform');
  if (lat('k5') != null) mf.elements.k5.placeholder = 'Last: ' + fmtMile(lat('k5'));
  for (const k of ['push', 'pull', 'weight', 'savings', 'debt', 'credit', 'bench', 'squat', 'dead', 'ohp'])
    mf.elements[k].placeholder = lat(k) == null ? '' : 'Last: ' + lat(k);
  mf.elements.mile.placeholder = lat('mile') == null ? '9:45' : 'Last: ' + fmtMile(lat('mile'));
  $('spl').textContent = '';
  $('spl').hidden = true;
  const corder = [curCls(), ...CLS.filter((c) => c !== curCls())].filter((c) => CLASSES[c]);
  $('skills').innerHTML = corder
    .map((c) => {
      const pts = S.csp[c] || 0,
        own = S.cskills[c] || [],
        lv = cxOf(c).lvl,
        me = c === curCls();
      return (
        (me
          ? '<div class="stat"><div class="ch" style="margin:0 0 8px"><b>' +
            CLASSES[c].n +
            ' · playing</b><span>' +
            pts +
            ' point' +
            (pts === 1 ? '' : 's') +
            ' · class Lv ' +
            lv +
            '</span></div>'
          : '<details class="fold"><summary>' +
            CLASSES[c].n +
            ' skills · ' +
            pts +
            ' point' +
            (pts === 1 ? '' : 's') +
            '</summary>') +
        '<div class="list">' +
        CSK[c]
          .map((k) => {
            const o = own.includes(k.id),
              can = !o && pts > 0 && lv >= k.lv;
            return (
              '<div class="sk' +
              (o ? ' own' : '') +
              '"><div class="tt"><b class="d">' +
              k.n +
              '</b> <span class="meta">· class level ' +
              k.lv +
              '</span><div class="hint" style="margin:2px 0 0">' +
              k.d +
              '</div></div>' +
              (o
                ? '<span class="meta" style="color:var(--glow)">Learned</span>'
                : '<button class="btn" data-a="skill" data-id="' +
                  c +
                  '|' +
                  k.id +
                  '"' +
                  (can ? '' : ' disabled') +
                  '>Learn</button>') +
              '</div>'
            );
          })
          .join('') +
        '</div>' +
        (me ? '</div>' : '</details>')
      );
    })
    .join('');
  $('titles').innerHTML = [...corder, 'all']
    .map((c) => {
      const ts = Object.entries(TITLES).filter(([, t]) => t.cls === c);
      if (!ts.length) return '';
      const me = c === curCls() || c === 'all',
        n = ts.filter(([k]) => S.titles.includes(k)).length;
      return (
        (me
          ? '<div class="meta" style="margin:10px 0 6px">' + (c === 'all' ? 'Any class' : CLASSES[c].n) + '</div>'
          : '<details class="fold" style="margin:8px 0"><summary>' +
            CLASSES[c].n +
            ' titles · ' +
            n +
            ' of ' +
            ts.length +
            '</summary><div class="list">') +
        ts
          .map(([k, t]) => {
            const own = S.titles.includes(k),
              on = S.title === k;
            return (
              '<div class="sk' +
              (on ? ' own' : '') +
              '" style="margin-bottom:8px;' +
              (own ? '' : 'opacity:.5') +
              '"><div class="tt"><b class="d">' +
              t.n +
              '</b><div class="hint" style="margin:2px 0 0">' +
              t.d +
              ' · ' +
              (own ? 'Earned' : t.how) +
              '</div></div>' +
              (own
                ? '<button class="' +
                  (on ? 'ghost' : 'btn') +
                  '" data-a="equip" data-id="' +
                  k +
                  '">' +
                  (on ? 'Unequip' : 'Equip') +
                  '</button>'
                : '') +
              '</div>'
            );
          })
          .join('') +
        (me ? '' : '</div></details>')
      );
    })
    .join('');
  const t = today(),
    L = dailies(S.day),
    cells = [];
  for (let i = 27; i >= 0; i--) {
    const d = addDays(t, -i),
      v = i === 0 ? (L.length ? Math.round((L.filter(isDone).length / L.length) * 100) : null) : S.hist[d];
    cells.push(
      '<i title="' +
        d +
        ': ' +
        (v == null ? 'no record' : v + '%') +
        '" style="' +
        (v == null
          ? ''
          : 'background:' +
            (v >= 100
              ? 'var(--glow)'
              : v >= 50
                ? 'color-mix(in srgb,var(--glow) 55%,#05070d)'
                : v > 0
                  ? 'color-mix(in srgb,var(--glow) 25%,#05070d)'
                  : '#5a1522') +
            ';') +
        (i === 0 ? 'outline:2px solid var(--glow);outline-offset:1px' : '') +
        '"></i>',
    );
  }
  $('heat').innerHTML = cells.join('');
  $('k1').textContent = S.best;
  $('k2').textContent = Object.values(S.hist).filter((v) => v === 100).length;
  $('k3').textContent = S.total;
  $('log').innerHTML =
    S.log
      .slice(0, 15)
      .map((l) => '<li><span>' + esc(l.m) + '</span><span class="meta">' + esc(l.at) + '</span></li>')
      .join('') || '<li class="meta">Your record starts with your first quest.</li>';
  const qc = curCls();
  $('togh').textContent =
    'Daily quests for ' +
    (CLASSES[qc] ? CLASSES[qc].n : 'your class') +
    '. Each class keeps its own list; changes here apply only to this class.';
  $('togs').innerHTML = CLASSES[qc]
    ? ['core', qc, ...CLS.filter((c) => c !== qc && (c !== 'breaker' || subOn()))]
        .map((o) => DQ.filter((k) => QOWN[k] === o))
        .flat()
        .map(
          (k) =>
            '<label class="tg"><input type="checkbox" data-qt="' +
            k +
            '"' +
            (qOn(qc, k) ? ' checked' : '') +
            '>' +
            qTag(QOWN[k]) +
            DQN[k] +
            (CDEF[qc].includes(k) ? ' <span class="meta">default</span>' : '') +
            '</label>',
        )
        .join('')
    : '';
  {
    const pl = POOL[qc];
    $('rotW').hidden = !pl;
    if (pl) {
      $('roth').textContent =
        CLASSES[qc].n +
        ' has ' +
        pl.length +
        ' extra quests. Each day ' +
        rotN() +
        ' of the ones switched on rotate into your list.';
      $('rotN').innerHTML = [0, 1, 2, 3, 4]
        .map(
          (n) =>
            '<button class="jp" data-a="rotn" data-id="' +
            n +
            '" aria-pressed="' +
            (rotN() === n) +
            '">' +
            n +
            '</button>',
        )
        .join('');
      $('pools').innerHTML = pl
        .map(
          (x) =>
            '<label class="tg pl"><input type="checkbox" data-qt="' +
            x.id +
            '"' +
            (poolOn(qc, x.id) ? ' checked' : '') +
            '><span>' +
            esc(x.t) +
            '</span>' +
            (x.gym && !gym() ? ' <span class="meta">gym only</span>' : '') +
            '</label>',
        )
        .join('');
    }
  }
  const cs = $('cform').elements.c;
  if (cs && document.activeElement !== cs && !cs.dataset.touched) cs.value = CLASSES[qc] ? qc : 'all';
  if (document.activeElement !== $('penI')) $('penI').value = S.penCustom || '';
  {
    const ps = $('penSrcS');
    ps.value = S.penSrc || 'class';
    ps.querySelector('[value=custom]').disabled = !S.penCustom;
  }
}
function renderShop() {
  const io = Object.entries(ITEMS)
    .filter(([, it]) => !it.cls || it.cls === curCls())
    .concat(Object.entries(ITEMS).filter(([, it]) => it.cls && it.cls !== curCls()));
  $('items').innerHTML = io
    .map(([k, it]) => {
      const act = itemActive(k),
        pr = price(it),
        wrong = it.cls && (it.cls === 'breaker' ? !subOn() : it.cls !== curCls());
      return (
        '<div class="sk"' +
        (wrong ? ' style="opacity:.6"' : '') +
        '><div class="tt"><b class="d">' +
        it.n +
        '</b> <span class="meta">· ' +
        (it.cls ? CLASSES[it.cls].n + ' · ' : '') +
        pr +
        ' gold · you have ' +
        (S.inv[k] || 0) +
        '</span><div class="hint" style="margin:2px 0 0">' +
        it.d +
        '</div></div><div class="row" style="flex-wrap:nowrap">' +
        (it.use
          ? '<button class="ghost" data-a="use" data-id="' +
            k +
            '"' +
            (S.inv[k] > 0 && !act && !wrong && !(it.cls && S.today.boost) ? '' : ' disabled') +
            '>' +
            (act ? 'Active' : 'Use') +
            '</button>'
          : '') +
        '<button class="btn" data-a="buy" data-id="' +
        k +
        '"' +
        (S.gold >= pr ? '' : ' disabled') +
        '>Buy</button></div></div>'
      );
    })
    .join('');
  $('rlist').innerHTML =
    S.rewards
      .map((r) => {
        const id = esc(r.id),
          c = +r.cost || 0,
          u = +r.usd || 0;
        return (
          '<li class="item"><div class="tt"><span>' +
          esc(r.t) +
          '</span><div class="meta"><span class="gold">' +
          c.toLocaleString() +
          ' gold</span>' +
          (u ? ' · ' + money(u) + ' real cost' : '') +
          '</div></div><button class="x" data-a="rdel" data-id="' +
          id +
          '" aria-label="Delete ' +
          esc(r.t) +
          '">×</button><button class="btn" data-a="claim" data-id="' +
          id +
          '"' +
          (S.gold >= c ? '' : ' disabled') +
          '>Claim</button></li>'
        );
      })
      .join('') || '<li class="note">No rewards yet. Add something worth working for.</li>';
  $('hlist').innerHTML =
    S.claimed
      .slice(0, 8)
      .map(
        (c) =>
          '<li><span>' +
          esc(c.t) +
          '</span><span class="meta">' +
          esc(c.at) +
          ' · ' +
          +c.cost +
          ' gold' +
          (c.usd ? ' · ' + money(c.usd) : '') +
          '</span></li>',
      )
      .join('') || '<li class="meta">No rewards claimed yet.</li>';
}

function spark(vals) {
  if (vals.length < 2) return '';
  const lo = Math.min(...vals),
    hi = Math.max(...vals),
    r = hi - lo || 1,
    pts = vals
      .map((v, i) => ((i / (vals.length - 1)) * 300).toFixed(1) + ',' + (58 - ((v - lo) / r) * 50).toFixed(1))
      .join(' ');
  return (
    '<svg class="spark" viewBox="0 0 300 64" preserveAspectRatio="none" aria-hidden="true"><polyline points="' +
    pts +
    '" fill="none" stroke="var(--glow)" stroke-width="2.5" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg>'
  );
}
function renderProgress() {
  const fd = (d) => pd(d).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  const card = (nm, k, unit) => {
    const a = S.meas[k];
    if (!a || !a.length) return '';
    const f = a[0],
      l = a[a.length - 1],
      ch = l.v - f.v,
      lower = k === 'weight' && S.prof && S.prof.goalW && S.prof.goalW < f.v;
    return (
      '<div class="stat"><div class="ch" style="margin:0"><b>' +
      nm +
      '</b><span style="font-size:17px">' +
      (k === 'mile' ? fmtMile(l.v) : (+l.v).toLocaleString() + ' ' + unit) +
      '</span></div><div class="meta">' +
      (a.length > 1
        ? (ch === 0
            ? 'No change'
            : (ch > 0 ? '+' : '') + (k === 'mile' ? Math.round(ch) + ' s' : Math.round(ch * 10) / 10 + ' ' + unit)) +
          ' since ' +
          fd(f.d) +
          ((lower && ch < 0) || (!lower && k !== 'mile' && ch > 0) || (k === 'mile' && ch < 0)
            ? ' · moving the right way'
            : '')
        : 'First entry ' + fd(f.d) + '. The line starts with your next result.') +
      '</div>' +
      spark(a.map((x) => x.v)) +
      '</div>'
    );
  };
  const lifts = gym()
    ? [
        ['Bench press, est. max', 'bench', 'lb'],
        ['Squat, est. max', 'squat', 'lb'],
        ['Deadlift, est. max', 'dead', 'lb'],
        ['Overhead press, est. max', 'ohp', 'lb'],
      ]
    : [
        ['Push-ups', 'push', 'reps'],
        ['Pull-ups', 'pull', 'reps'],
      ];
  const ws = weekKey(S.day),
    cnt = {};
  for (const k in S.lifts)
    for (const e of S.lifts[k])
      if (e.d >= ws && e.d <= S.day && MUS[k]) cnt[MUS[k]] = (cnt[MUS[k]] || 0) + e.r.filter((r) => r > 0).length;
  const vol = gym()
    ? '<div class="stat"><div class="ch" style="margin:0"><b>Sets this week, by muscle</b><span class="meta">aim 10–20</span></div>' +
      MUSO.map((m) => {
        const c = cnt[m] || 0;
        return (
          '<div class="mrow"><span>' +
          m +
          '</span><div class="bar"><i style="width:' +
          Math.min(100, (c / 20) * 100) +
          '%;' +
          (c >= 10 ? '' : 'background:var(--glow2)') +
          '"></i></div><span>' +
          c +
          ' set' +
          (c === 1 ? '' : 's') +
          '</span></div>'
        );
      }).join('') +
      '</div>'
    : '';
  $('prog').innerHTML =
    lifts.map((x) => card(...x)).join('') + card('Body weight', 'weight', 'lb') + card('Mile time', 'mile', '') + vol ||
    '<p class="note" style="margin:0">Log your first results to start the charts.</p>';
}
function weekData() {
  const days = [];
  for (let i = 6; i >= 0; i--) {
    const d = addDays(S.day, -i),
      r = rec(d) || {},
      v = r.v || {};
    days.push({
      d,
      dow: pd(d).toLocaleDateString('en-US', { weekday: 'short' }),
      completion: d === S.day ? null : (S.hist[d] ?? null),
      session: r.s || null,
      sleep: v.sleep ?? null,
      protein: v.protein ?? null,
      calories: v.cal ?? null,
      spent: v.spend ?? null,
      steps: v.steps ?? null,
    });
  }
  const ch = (k) => {
    const a = S.meas[k];
    if (!a.length) return null;
    const l = a[a.length - 1],
      p = [...a].reverse().find((x) => diffDays(x.d, l.d) >= 6) || a[0];
    return { now: l.v, weekAgo: p.v };
  };
  const ws = weekKey(S.day),
    cnt = {};
  for (const k in S.lifts)
    for (const e of S.lifts[k])
      if (e.d >= ws && MUS[k]) cnt[MUS[k]] = (cnt[MUS[k]] || 0) + e.r.filter((r) => r > 0).length;
  return {
    today: S.day,
    level: S.lvl,
    mainClass: S.cls,
    playingClass: curCls(),
    classLevels: Object.fromEntries(CLS.map((c) => [c, cxOf(c).lvl])),
    streak: S.streak,
    penaltyActive: !!S.penalty,
    program: gym() ? S.prof.days + '-day gym split' : 'bodyweight',
    calorieMode: S.sys.cal.mode,
    calorieTarget: S.sys.cal.target,
    proteinTarget: S.sys.protein.target,
    sleepTarget: S.sys.sleep.target,
    stepTarget: S.sys.steps.target,
    dailyFlexBudget: flex(),
    days,
    estMaxes: { bench: ch('bench'), squat: ch('squat'), deadlift: ch('dead'), ohp: ch('ohp') },
    bodyWeight: ch('weight'),
    goalWeight: S.prof && S.prof.goalW,
    setsPerMuscleThisWeek: cnt,
    activeGates: S.gates
      .filter((g) => g.status === 'active')
      .map((g) => ({
        name: g.name,
        conditions: g.conds.map((c) => ({ label: c.label, now: cval(g, c), target: c.target })),
      })),
  };
}
async function genReport() {
  if (!sample) {
    toast('The System can’t be reached here');
    return;
  }
  const b = $('repB');
  if (b) {
    b.disabled = true;
    b.textContent = 'The System is reviewing your week…';
  }
  const prompt =
    'You are the System in a life-RPG app. The player is playing the ' +
    (CLASSES[curCls()] ? CLASSES[curCls()].n : '') +
    ' class this week (' +
    (FOCUS[curCls()] || '') +
    '); frame the debrief and the adjustment around that class. Write the player’s weekly debrief from the data below, in the voice of a terse game system: direct, specific, motivating, never cruel. Use only numbers that appear in the data; null means not logged. Mention unlogged days only if they matter. No medical, drug or investment advice.\n\nReturn only JSON: {"headline":"max 8 words","wins":["2-3 short sentences, each with a number from the data"],"misses":["1-3 short sentences"],"adjust":"one specific change for next week, with a number (a target, a weight, a time)"}\n\nDATA:\n' +
    JSON.stringify(weekData());
  try {
    const r = await sample.json(prompt, { modelTier: 'default' });
    const s = (x) => String(x ?? '').slice(0, 240),
      arr = (x) => (Array.isArray(x) ? x : []).slice(0, 3).map(s).filter(Boolean);
    const rep = {
      wk: weekKey(S.day),
      at: S.day,
      headline: s(r.headline).slice(0, 80) || 'Week reviewed',
      wins: arr(r.wins),
      misses: arr(r.misses),
      adjust: s(r.adjust),
    };
    S.reports = [rep, ...S.reports.filter((x) => x.wk !== rep.wk)].slice(0, 8);
    gainXP(0);
    log('Weekly report generated');
    save();
    render();
    notify({
      head: 'System',
      title: rep.headline,
      lines: rep.wins.concat(rep.misses).concat(rep.adjust ? ['Next week: ' + rep.adjust] : []),
    });
  } catch (err) {
    toast(
      err && err.code === 'rate_limited'
        ? 'The System is busy. Try again in a minute.'
        : err && err.code === 'not_granted'
          ? 'The System isn’t allowed to answer here.'
          : 'The report didn’t come through. Try again.',
    );
    if (b) {
      b.disabled = false;
      b.textContent = 'Generate this week’s report';
    }
  }
}
function renderReport() {
  const r = S.reports[0],
    has = r && r.wk === weekKey(S.day);
  $('repb').innerHTML =
    (r
      ? '<div class="stat rep"><div class="meta">Week of ' +
        pd(r.wk).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) +
        '</div><b class="d" style="font-size:20px;display:block;margin:4px 0 8px">' +
        esc(r.headline) +
        '</b>' +
        (r.wins.length
          ? '<div class="meta">Wins</div><ul>' + r.wins.map((x) => '<li>' + esc(x) + '</li>').join('') + '</ul>'
          : '') +
        (r.misses.length
          ? '<div class="meta">Misses</div><ul>' + r.misses.map((x) => '<li>' + esc(x) + '</li>').join('') + '</ul>'
          : '') +
        (r.adjust
          ? '<div class="pen" style="border-color:var(--glow);background:color-mix(in srgb,var(--glow) 10%,transparent);box-shadow:none;margin:0"><div><b style="color:var(--glow)">Next week</b><p>' +
            esc(r.adjust) +
            '</p></div></div>'
          : '') +
        '</div>'
      : '<p class="meta" style="margin:0">No report yet.</p>') +
    (sample && !has
      ? '<div class="row" style="margin-top:10px"><button class="btn" id="repB" data-a="genrep">Generate this week’s report</button></div>'
      : '');
}
function openSetup(first) {
  const f = $('setupF'),
    p = S.prof || {},
    e = f.elements;
  $('clsOpts').innerHTML = Object.entries(CLASSES)
    .filter(([, c]) => !c.sub)
    .map(
      ([k, c]) =>
        '<label><input type="radio" name="cls" value="' +
        k +
        '"' +
        ((S.cls || 'fighter') === k ? ' checked' : '') +
        '><b>' +
        c.n +
        '</b><span>' +
        FOCUS[k] +
        '</span></label>',
    )
    .join('');
  e.name.value = S.name || '';
  if (S.goal) e.goal.value = S.goal;
  const set = (k, v) => {
    if (v != null) e[k].value = v;
  };
  e.equip.value = p.equip || 'gym';
  e.days.value = String(p.days || 5);
  e.calon.checked = S.sys.cal.on !== false;
  for (const k of ['bench', 'squat', 'dead', 'ohp']) set(k, lat(k));
  set('push', lat('push'));
  set('pull', lat('pull'));
  if (lat('mile') != null) e.mile.value = fmtMile(lat('mile'));
  if (lat('k5') != null) e.k5.value = fmtMile(lat('k5'));
  set('weight', lat('weight'));
  set('goalW', p.goalW);
  set('bed', p.bed);
  set('sleepT', p.sleepT);
  set('income', p.income);
  set('fixed', p.fixed);
  set('saveRate', p.saveRate);
  set('savings', lat('savings'));
  set('debt', lat('debt'));
  $('sTitle').textContent = first ? 'The System has chosen you.' : 'Profile and plan';
  $('sSub').hidden = !first;
  $('sX').hidden = first;
  $('sBtn').textContent = first ? 'Accept' : 'Save and rebuild plan';
  $('sNeed').textContent = 'Fill in what your main class uses now. The rest can wait until you play another class.';
  $('setup').hidden = false;
  $('setup').scrollTop = 0;
}
function logMeas(vals, silent) {
  const before = stats().map((s) => grade(s.v));
  for (const k in vals) {
    const v = vals[k];
    if (v == null) continue;
    const a = S.meas[k];
    if (a.length && a[a.length - 1].d === S.day) a[a.length - 1].v = v;
    else a.push({ d: S.day, v });
    if (a.length > 80) a.splice(1, 1);
  }
  trc = null;
  const after = stats(),
    ups = [];
  after.forEach((s, i) => {
    const g = grade(s.v);
    if (LET.indexOf(g) > LET.indexOf(before[i])) ups.push(TAG[s.k] + ' ' + before[i] + ' → ' + g);
  });
  if (ups.length && !silent) {
    const xp = 100 * ups.length;
    gainXP(xp);
    log('Stat grade up: ' + ups.join(', '));
    notify({ title: 'Stat grade up', lines: ups.concat(['+' + xp + ' XP']) });
  }
}

document.addEventListener('click', (e) => {
  if (e.target.id === 'sheet') {
    phDraft = null;
    avDraft = null;
    closeSheet();
    return;
  }
  const b = e.target.closest('[data-a]');
  if (!b || b.disabled) return;
  const a = b.dataset.a,
    id = b.dataset.id,
    n = b.dataset.n;
  mark = S.lvl;
  rmark = rankOf(S.lvl);
  if (typeof extAction === 'function' && extAction(a, id, n, b)) return;
  if (a === 'qs') {
    openQS();
    return;
  }
  if (a === 'qsx') {
    closeQS();
    return;
  }
  if (a === 'qsgo') {
    qsI = +id;
    renderQS();
    return;
  }
  if (a === 'qsprev') {
    qsI--;
    renderQS();
    return;
  }
  if (a === 'qsnext') {
    const ss = session(S.day);
    if (!ss || qsI >= ss.ex.length - 1) closeQS();
    else {
      qsI++;
      renderQS();
    }
    return;
  }
  if (a === 'rest30') {
    tEnd = Math.max(tEnd, Date.now()) + 30000;
    clearInterval(tT);
    tick();
    tT = setInterval(tick, 250);
    return;
  }
  if (a === 'restx') {
    stopTimer();
    return;
  }
  if (a === 'swap') {
    const ss = session(S.day),
      e = ss && ss.ex.find((x) => x.orig === id);
    if (!e) return;
    const opts = [...new Set((id !== e.k ? [id] : []).concat(ALT[e.k] || []))].filter((k) => X[k] && k !== e.k);
    notify({
      head: 'Swap exercise',
      title: e.n,
      lines: [
        'Pick a replacement that trains the same muscle. It sticks for future sessions until you swap back. Weights start from your saved max or that exercise’s own history.',
      ],
      html:
        '<div style="display:grid;gap:8px;margin-top:12px">' +
        opts
          .map(
            (k) =>
              '<button class="btn" style="background:none;text-align:left" data-a="swapto" data-id="' +
              id +
              '|' +
              k +
              '">' +
              esc(X[k].n) +
              (k === id ? ' (original)' : '') +
              '</button>',
          )
          .join('') +
        '</div>',
      acts: '<button class="btn ghost" data-a="ok">Cancel</button>',
    });
    return;
  }
  if (a === 'swapto') {
    const [o, k] = id.split('|');
    if (!X[k]) return;
    if (k === o) delete S.swap[o];
    else S.swap[o] = k;
    log('Swapped ' + X[o].n + ' for ' + X[k].n);
    nextNote();
    save();
    render();
    if (!$('qs').hidden) renderQS();
    return;
  }
  if (a === 'buy') {
    const it = ITEMS[id];
    if (!it) return;
    const pr = price(it);
    if (S.gold < pr) return;
    S.gold -= pr;
    S.inv[id] = (S.inv[id] || 0) + 1;
    log('Bought: ' + it.n);
    toast(it.n + ' added to your inventory');
    save();
    render();
    return;
  }
  if (a === 'use') {
    const it = ITEMS[id];
    if (!it || !(S.inv[id] > 0) || itemActive(id)) return;
    if (it.cls && ((it.cls === 'breaker' ? !subOn() : it.cls !== curCls()) || S.today.boost)) return;
    S.inv[id]--;
    if (it.cls) S.today.boost = it.cls;
    else S.today[id] = true;
    log('Used: ' + it.n);
    notify({
      head: 'Item',
      title: it.n + ' used',
      lines: [
        id === 'potion'
          ? 'Double XP on everything you clear until midnight.'
          : id === 'pass'
            ? 'Today is a day off. No penalty tonight, and your streak carries on.'
            : it.d,
      ],
    });
    save();
    render();
    return;
  }
  if (a === 'maincls') {
    if (!CLASSES[id]) return;
    S.cls = id;
    if (S.active && S.active.cls === id) S.active = null;
    log('Main class: ' + CLASSES[id].n);
    if (fxCfg().mode !== 'off')
      notify({
        fx: {
          kind: 'swap',
          cls: id,
          title: 'Main class: ' + CLASSES[id].n,
          sub: 'Your daily quests now follow ' + CLASSES[id].n,
        },
      });
    else toast('Main class is now ' + CLASSES[id].n);
    save();
    render();
    return;
  }
  if (a === 'playcls') {
    const [c, span] = id.split('|');
    if (!CLASSES[c] || CLASSES[c].sub) return;
    const started = !!(S.today.award.train || Object.keys(S.today.lift).length || Object.keys(S.today.sets).length),
      from = started ? addDays(S.day, 1) : S.day;
    if (c === S.cls) S.active = started && S.active ? { ...S.active, until: S.day } : null;
    else S.active = { cls: c, from, until: addDays(from, span === 'week' ? 6 : 0) };
    log(
      c === S.cls ? 'Back to main class' : 'Playing ' + CLASSES[c].n + (span === 'week' ? ' for 7 days' : ' for a day'),
    );
    notify({
      fx: {
        kind: 'swap',
        cls: c,
        title: c === S.cls ? 'Back to ' + CLASSES[c].n : 'Playing ' + CLASSES[c].n,
        sub:
          c === S.cls
            ? started
              ? 'Your main plan returns tomorrow'
              : 'Your main plan is back today'
            : (started ? 'Starts tomorrow' : 'Starting today') + (span === 'week' ? ' · for 7 days' : ' · for 1 day'),
      },
      head: 'Class',
      title: c === S.cls ? 'Back to ' + CLASSES[c].n : 'Playing ' + CLASSES[c].n,
      lines:
        c === S.cls
          ? [
              'Your main class plan ' +
                (started ? 'returns tomorrow, since today’s main quest is already under way.' : 'is back from today.'),
            ]
          : [
              (started ? 'Today’s main quest is already under way, so it starts tomorrow' : 'Starting today') +
                (span === 'week' ? ', for 7 days.' : ', for 1 day.'),
              FOCUS[c],
              'XP you earn goes to ' + CLASSES[c].n + ' as well as your player level.',
            ],
    });
    save();
    render();
    return;
  }
  if (a === 'fxset') {
    const [k, v] = id.split('|');
    S.fx = { ...fxCfg(), [k]: k === 'vol' ? +v : v };
    save();
    render();
    return;
  }
  if (a === 'fxprev') {
    if (fxCfg().mode === 'off') return;
    FX.preview(id, fxPC());
    return;
  }
  if (a === 'fxpcls') {
    fxPick = id;
    render();
    return;
  }
  if (a === 'rotn') {
    S.rot = clamp(+id, 0, 4);
    toast(S.rot ? S.rot + ' rotating quest' + (S.rot > 1 ? 's' : '') + ' a day' : 'Rotating quests off');
    commit();
    return;
  }
  if (a === 'vcls') {
    vCls = id;
    vMus = null;
    renderCharts();
    return;
  }
  if (a === 'vmus') {
    vMus = vMus === id ? null : id;
    renderCharts();
    return;
  }
  if (a === 'subtog') {
    const on = !subOn();
    S.sub = { ...(S.sub || {}), breaker: on };
    if (on) {
      const d = gateDefs().find(
        (x) =>
          x.line === 'breaker' &&
          !S.gates.some((g) => g.key === x.key && (g.status === 'cleared' || g.status === 'active')),
      );
      if (d) enterGate(d);
      log('Chainbreaker subclass on');
      notify({
        head: 'Subclass',
        title: 'Chainbreaker on',
        lines: [
          'Its quests and the Chains card now join your ' + CLASSES[S.cls].n + ' plan.',
          'XP from its quests levels the Chainbreaker subclass as well as your player level.',
        ],
      });
    } else {
      S.gates = S.gates.filter((g) => !(g.status === 'active' && (g.line === 'breaker' || g.cls === 'breaker')));
      log('Chainbreaker subclass off');
      toast('Chainbreaker off. Your quits and clean days are kept.');
    }
    commit();
    return;
  }
  if (a === 'jobtrial') {
    const t = trialOpen();
    if (!t) return;
    enterGate(trialDef(t));
    toast('Trial started');
    save();
    render();
    return;
  }
  if (a === 'qreset') {
    delete S.qset[curCls()];
    toast('Back to the class defaults');
    commit();
    return;
  }
  if (a === 'allmeas') {
    allMeas = !allMeas;
    render();
    return;
  }
  if (a === 'ps') {
    setPS(id);
    return;
  }
  if (a === 'gorep') {
    setTab('player');
    setPS('stats');
    $('rep').scrollIntoView({ behavior: 'smooth' });
    return;
  }
  if (a === 'genrep') {
    genReport();
    return;
  }
  if (a === 'open') {
    sheetId = id;
    $('sheet').hidden = false;
    renderSheet();
    return;
  }
  if (a === 'shx') {
    closeSheet();
    return;
  }
  if (a === 'tab') {
    setTab(id);
    if (b.closest('.sg')) setPS('stats');
    else if (b.id === 'clsrow') setPS('classes');
    if (b.closest('.sg')) $('p-player').scrollIntoView({ behavior: 'smooth', block: 'start' });
    return;
  }
  if (a === 'ok') {
    nextNote();
    if (settled) save();
    return;
  }
  if (a === 'undo') {
    const f = undoFn;
    hideToast();
    if (f) f();
    return;
  }
  if (a === 'edit') {
    edit = !edit;
    renderToday(dailies(S.day), dailies(S.day).filter(isDone).length);
    if (edit) $('cform').elements.t.focus();
    return;
  }
  if (a === 'goassess') {
    if (!$('qs').hidden) closeQS();
    setTab('player');
    setPS('stats');
    $('assess').scrollIntoView({ behavior: 'smooth' });
    return;
  }
  if (a === 'setup') {
    openSetup(false);
    return;
  }
  if (a === 'setupX') {
    $('setup').hidden = true;
    return;
  }
  if (a === 'set') {
    const i = +id,
      j = +n,
      c = S.today.sets[i] || 0;
    S.today.sets[i] = j < c ? j : j + 1;
    commit();
    if (!$('qs').hidden) {
      renderQS();
      const ss = session(S.day);
      if (ss && j >= c) afterSet(ss, i);
    }
    return;
  } else if (a === 'inc') {
    const cp = qCap(dailies(S.day).find((x) => x.id === id)),
      nv = Math.round(((+S.today.vals[id] || 0) + +n) * 100) / 100;
    if (nv > cp[1]) {
      S.today.vals[id] = cp[1];
      toast('Max for one day: ' + capFmt(cp[1], cp[3]) + '.');
    } else S.today.vals[id] = nv;
  } else if (a === 'chk') {
    S.today.vals[id] = S.today.vals[id] === 1 ? 0 : 1;
  } else if (a === 'cdel') {
    S.custom = S.custom.filter((c) => c.id !== id);
  } else if (a === 'ss') {
    setSS(id);
    return;
  } else if (a === 'scene') {
    if (id === 'auto') {
      S.disp = { ...dCfg(), scene: null };
      toast('Background matches your class');
    } else {
      const [c, i] = id.split('|');
      if (!CLASSES[c] || +i > clsStage(c)) return;
      S.disp = { ...dCfg(), scene: { cls: c, st: +i } };
      toast(CLASSES[c].n + ' ' + 'EDCBAS'[+i] + '-rank scene set');
    }
    scKey = '';
    commit();
    return;
  } else if (a === 'dset') {
    const [k, v] = id.split('|');
    S.disp = { ...dCfg(), [k]: v };
    applyDisp();
    commit();
    return;
  } else if (a === 'dl') {
    const name = 'ascend-backup-' + today() + '.json',
      data = JSON.stringify(S);
    const local = () => {
      try {
        const b = new Blob([data], { type: 'application/json' }),
          u = URL.createObjectURL(b),
          x = document.createElement('a');
        x.href = u;
        x.download = name;
        document.body.appendChild(x);
        x.click();
        x.remove();
        setTimeout(() => URL.revokeObjectURL(u), 4000);
        toast('Backup downloaded');
      } catch (err) {
        toast('Downloads are blocked here. Use Copy save data.');
      }
    };
    const c = window.claude;
    if (c && c.use) {
      c.use('downloads')
        .then((d) => {
          if (!d) {
            toast('Downloads aren’t available here. Use Copy save data.');
            return;
          }
          return d.save({ filename: name, data }).then(
            () => toast('Backup saved'),
            () => toast('Backup not saved'),
          );
        })
        .catch(() => toast('Downloads aren’t available here. Use Copy save data.'));
    } else local();
    return;
  } else if (a === 'imp') {
    sheetId = null;
    $('shh').textContent = 'Import';
    $('shb').innerHTML =
      '<h3>Import save data</h3><p class="meta" style="margin:0 0 10px">Paste a copy of your save data. This replaces your current progress on every device.</p><form id="impF"><textarea class="impta" name="j" aria-label="Save data" placeholder="Paste your save data here"></textarea><div class="row" style="margin-top:10px"><button class="btn red">Replace my progress</button><button type="button" class="ghost" data-a="shx">Cancel</button></div></form>';
    $('sheet').firstElementChild.classList.add('red');
    $('sheet').hidden = false;
    return;
  } else if (a === 'phwipe') {
    if (!PH.length) {
      toast('No photos on this device');
      return;
    }
    notify({
      red: 1,
      head: 'Warning',
      title: 'Delete all photos?',
      lines: [
        'Your ' +
          PH.length +
          ' photo' +
          (PH.length > 1 ? 's' : '') +
          ' on this device will be deleted. This can’t be undone.',
      ],
      acts: '<button class="btn ghost" data-a="ok">Keep them</button><button class="btn red" data-a="phwipe2">Delete</button>',
    });
    return;
  } else if (a === 'phwipe2') {
    for (const x of PH) PDB.del(x.id);
    PH = [];
    S.art = '';
    nextNote();
    toast('Photos deleted');
    commit();
    return;
  } else if (a === 'ntest') {
    const pl = nPlan(1)[0] || { id: 1098, title: 'Ascend · Daily quests', body: nMorning(S.day) };
    nShow(pl).then((ok) => toast(ok ? 'Test sent' : 'Couldn’t send a test here'));
    return;
  } else if (a === 'qadd') {
    qDraft = null;
    qSheet();
    return;
  } else if (a === 'qedit') {
    qDraft = null;
    qSheet(id);
    return;
  } else if (a === 'qpre') {
    if (!qDraft) return;
    const pr = QPRE[id] || QPRE.other;
    const f = $('qform');
    if (f) {
      qDraft.name = f.elements.n.value;
      qDraft.since = f.elements.s.value || S.day;
      qDraft.cost = num(f.elements.c.value);
      qDraft.rep = f.elements.r.value;
    }
    const wasPre = QPRE[qDraft.pre] || QPRE.other;
    if (!qDraft.name || qDraft.name === wasPre.n) qDraft.name = pr.n;
    if (!qDraft.rep || qDraft.rep === wasPre.r) qDraft.rep = pr.r;
    if (qDraft.cost == null || qDraft.cost === wasPre.c) qDraft.cost = pr.c;
    qDraft.pre = id;
    qSheet(qDraft.id);
    return;
  } else if (a === 'qcancel') {
    clearInterval(qTimer);
    qDraft = null;
    closeSheet();
    return;
  } else if (a === 'qdel') {
    S.quits = (S.quits || []).map((q) => (q.id === id ? { ...q, off: 1 } : q));
    qDraft = null;
    closeSheet();
    toast('Quit removed');
    commit();
    return;
  } else if (a === 'qurge') {
    qUrgeSheet(id);
    return;
  } else if (a === 'qslip') {
    qSlipSheet(id);
    return;
  } else if (a === 'qtrig') {
    const [qi, t, m] = id.split('|');
    if (m === 'u') qUrgeSheet(qi, t, false);
    else qSlipSheet(qi, t);
    return;
  } else if (a === 'qride') {
    const [qi, t] = id.split('|');
    qUrgeSheet(qi, t, true);
    let left = 600;
    clearInterval(qTimer);
    qTimer = setInterval(() => {
      left--;
      const el = $('uTn');
      if (!el) {
        clearInterval(qTimer);
        return;
      }
      el.textContent = Math.floor(left / 60) + ':' + String(left % 60).padStart(2, '0');
      if (left <= 0) {
        clearInterval(qTimer);
        qBeat(qi, t);
      }
    }, 1000);
    return;
  } else if (a === 'qbeat') {
    const [qi, t] = id.split('|');
    qBeat(qi, t);
    return;
  } else if (a === 'qslipok') {
    const [qi, t] = id.split('|');
    qSlip(qi, t);
    return;
  } else if (a === 'qsup') {
    qSupport();
    return;
  } else if (a === 'lic') {
    const had = S.lid;
    openLic();
    if (!had) save();
    return;
  } else if (a === 'licx') {
    closeLic();
    return;
  } else if (a === 'phsave') {
    phSave();
    return;
  } else if (a === 'phcancel') {
    phDraft = null;
    closeSheet();
    return;
  } else if (a === 'phview') {
    const [i, m] = id.split('|');
    phView(i, m);
    return;
  } else if (a === 'avedit') {
    avEdit(true);
    return;
  } else if (a === 'phfx') {
    if (!phDraft) return;
    const [k, v] = id.split('|');
    phDraft.fx[k] = k === 'glow' ? v === 'true' : v;
    phSheet();
    return;
  } else if (a === 'artfx') {
    artStyleSheet();
    return;
  } else if (a === 'artset') {
    const [k, v] = id.split('|');
    S.artFx = { ...(S.artFx || { tint: 'subtle', glow: true }), [k]: k === 'glow' ? v === 'true' : v };
    artStyleSheet();
    commit();
    if (!$('lic').hidden) openLic();
    return;
  } else if (a === 'artdel') {
    const ar = curArt();
    if (!ar) return;
    PDB.del(ar.id);
    PH = PH.filter((x) => x.id !== ar.id);
    S.art = '';
    toast('Portrait removed');
    commit();
    if (!$('lic').hidden) openLic();
    return;
  } else if (a === 'artcopy') {
    const t = ART_PROMPT;
    (navigator.clipboard && navigator.clipboard.writeText ? navigator.clipboard.writeText(t) : Promise.reject())
      .then(() => toast('Prompt copied'))
      .catch(() => {
        const q = $('artQ');
        if (q) {
          const r = document.createRange();
          r.selectNodeContents(q);
          const s = getSelection();
          s.removeAllRanges();
          s.addRange(r);
        }
        toast('Prompt selected. Copy it from your keyboard menu.');
      });
    return;
  } else if (a === 'avset') {
    const [k, v] = id.split('|');
    if (!avDraft) avDraft = { ...AV.def };
    avDraft[k] = v;
    avEdit();
    return;
  } else if (a === 'avsave') {
    S.avatar = { ...avDraft };
    avDraft = null;
    closeSheet();
    log('Avatar updated');
    toast('Avatar saved');
    commit();
    if (!$('lic').hidden) openLic();
    return;
  } else if (a === 'avcancel') {
    avDraft = null;
    closeSheet();
    return;
  } else if (a === 'phdel') {
    const ph = PH.find((x) => x.id === id);
    if (!ph) return;
    PDB.del(id);
    PH = PH.filter((x) => x.id !== id);
    closeSheet();
    toast('Photo deleted');
    commit();
    if (!$('lic').hidden) openLic();
    return;
  } else if (a === 'licflip') {
    const f = $('licc'),
      on = f.classList.toggle('on');
    $('licF').setAttribute('aria-hidden', String(on));
    $('licB').setAttribute('aria-hidden', String(!on));
    f.setAttribute('aria-label', on ? 'Flip license to the front' : 'Flip license to the back');
    return;
  } else if (a === 'penopen' || a === 'penlists') {
    penSheet(S.penalty && PENL[S.penalty.src] ? S.penalty.src : PENL[curCls()] ? curCls() : 'fighter');
    return;
  } else if (a === 'pentab') {
    penSheet(id);
    return;
  } else if (a === 'penpick') {
    const [c, i] = id.split('|'),
      t = PENL[c] && PENL[c][+i];
    if (!t || !S.penalty) return;
    S.penalty.t = t;
    S.penalty.src = c;
    log('Penalty changed');
    closeSheet();
    toast('Penalty changed');
  } else if (a === 'penrand') {
    if (!S.penalty || !PENL[id]) return;
    const pool = PENL[id].filter((x) => x !== S.penalty.t);
    S.penalty.t = pool[Math.floor(Math.random() * pool.length)];
    S.penalty.src = id;
    log('Penalty rerolled');
    penSheet(id);
    save();
    render();
    return;
  } else if (a === 'clearpen') {
    if (!S.penalty) return;
    S.penalty = null;
    log('Penalty quest done');
    notify({ title: 'Penalty cleared', lines: ['Full XP and gold are restored.'] });
  } else if (a === 'enter') {
    const d = gateDefs().find((x) => x.key === id);
    if (!d) return;
    enterGate(d);
    toast('Gate entered: ' + d.name);
  } else if (a === 'abandon') {
    const g = S.gates.find((x) => x.id === id);
    if (!g) return;
    notify({
      red: 1,
      head: 'Warning',
      title: 'Abandon ' + g.name + '?',
      lines: ['It counts as a break: you lose 15% of this level’s XP.'],
      acts:
        '<button class="btn ghost" data-a="ok">Keep going</button><button class="btn red" data-a="abandon2" data-id="' +
        esc(id) +
        '">Abandon</button>',
    });
    return;
  } else if (a === 'abandon2') {
    const g = S.gates.find((x) => x.id === id);
    nextNote();
    if (!g || g.status !== 'active') return;
    g.status = 'failed';
    g.end = S.day;
    loseXP(Math.round(need(S.lvl) * 0.15 * penFactor()), true);
    log('Abandoned gate: ' + g.name);
  } else if (a === 'ginc') {
    const g = S.gates.find((x) => x.id === id);
    if (!g) return;
    const c = g.conds[+n],
      mx = Math.min(10000000, Math.max(1000, (c.target || 1) * 10));
    c.val = Math.min(mx, (+c.val || 0) + 1);
  } else if (a === 'skill') {
    const [c, sid] = String(id).split('|'),
      k = CSK[c] && CSK[c].find((x) => x.id === sid),
      own = S.cskills[c] || (S.cskills[c] = []);
    if (!k || own.includes(sid) || (S.csp[c] || 0) < 1 || cxOf(c).lvl < k.lv) return;
    S.csp[c]--;
    own.push(sid);
    log('Learned ' + CLASSES[c].n + ' skill: ' + k.n);
    toast('Skill learned: ' + k.n);
  } else if (a === 'equip') {
    S.title = S.title === id ? '' : id;
  } else if (a === 'claim') {
    const r = S.rewards.find((x) => x.id === id);
    if (!r || S.gold < r.cost) return;
    S.gold -= r.cost;
    const c = { t: r.t, cost: r.cost, usd: r.usd || 0, at: S.day };
    S.claimed.unshift(c);
    if (S.claimed.length > 30) S.claimed.length = 30;
    log('Reward claimed: ' + r.t);
    save();
    render();
    toast('Reward claimed. Enjoy it.', () => {
      const j = S.claimed.indexOf(c);
      if (j < 0) return;
      S.claimed.splice(j, 1);
      S.gold += c.cost;
      save();
      render();
    });
    return;
  } else if (a === 'rdel') {
    S.rewards = S.rewards.filter((r) => r.id !== id);
  } else if (a === 'reset') {
    notify({
      red: 1,
      head: 'Warning',
      title: 'Erase all progress?',
      lines: ['Level, stats, gates, gold and history will be wiped. This can’t be undone.'],
      acts: '<button class="btn ghost" data-a="ok">Keep it</button><button class="btn red" data-a="wipe">Erase</button>',
    });
    return;
  } else if (a === 'wipe') {
    S = fresh();
    queue.length = 0;
    nextNote();
    save();
    render();
    openSetup(true);
    return;
  } else if (a === 'copy') {
    try {
      navigator.clipboard.writeText(JSON.stringify(S)).then(
        () => toast('Save data copied'),
        () => toast('Copying was blocked here'),
      );
    } catch (err) {
      toast('Copying was blocked here');
    }
    return;
  } else if (a === 'genok') {
    if (!gen) return;
    nextNote();
    const g = gen;
    gen = null;
    enterGate({
      key: 'ai-' + uid(),
      line: 'Custom',
      rank: g.rank,
      name: g.name,
      days: g.days,
      brief: g.brief,
      conds: g.conds.map((c) => ({ src: 'manual', cmp: '>=', label: c.label, target: c.target, unit: c.unit })),
    });
    for (const q of g.dailies)
      S.custom.push({
        id: uid(),
        t: q.t,
        type: q.type,
        target: q.target,
        unit: q.unit,
        step: q.step,
        tag: q.tag,
        xp: 20,
      });
    toast('Gate opened: ' + g.name);
  } else if (a === 'genno') {
    gen = null;
    nextNote();
    return;
  } else return;
  commit();
});
