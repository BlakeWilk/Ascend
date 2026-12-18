// Progress: partial credit, the clear line, XP, levels, rollover and saving.
// PARTIAL CREDIT. Progress p (0 to 1) earns base XP x p², so each step closer is worth more than the last.
// Under 20% earns nothing. Clearing the full goal adds a 20% clear bonus on top. Each quest gets a grade for the day: E D C B A S.
const curve = (p) => (p < 0.2 ? 0 : p * p);
function frac(q) {
  const v = S.today.vals;
  switch (q.kind) {
    case 'session': {
      const [dn, tot] = sessProg(q.ss);
      return tot ? dn / tot : 0;
    }
    case 'count':
      return Math.min(1, +(v[q.id] || 0) / q.target);
    case 'spend':
      return v.spend == null ? 0 : q.limit == null || v.spend <= q.limit ? 1 : Math.pow(q.limit / v.spend, 1.5);
    case 'cal': {
      if (v.cal == null) return 0;
      const t = q.target,
        c = v.cal;
      return q.mode === 'cut'
        ? c <= t
          ? 1
          : Math.pow(t / c, 2)
        : q.mode === 'bulk'
          ? Math.min(1, c / t)
          : Math.max(0, 1 - Math.max(0, Math.abs(c - t) - 200) / (0.3 * t));
    }
    default:
      return isDone(q) ? 1 : 0;
  }
}
const credit = (q) => (isDone(q) ? 1.2 : Math.min(0.99, curve(frac(q))));
const qGrade = (q) => {
  if (isDone(q)) return 'S';
  const p = frac(q);
  return p >= 0.9 ? 'A' : p >= 0.75 ? 'B' : p >= 0.5 ? 'C' : p >= 0.2 ? 'D' : 'E';
};
// CLEAR LINE. A quest counts toward the all-clear, the streak and the penalty once it reaches this share of its goal. It tightens with rank.
const LINE = { E: 0.9, D: 0.92, C: 0.94, B: 0.96, A: 0.98, S: 1 };
const clearLine = () => LINE[rankOf(S.lvl)];
const passes = (q) => isDone(q) || frac(q) >= clearLine() - 1e-9;
const fullXP = (q) => Math.round(q.xp * 1.2 * mult(q.tag, q.kind === 'session'));
function reconcile() {
  trc = null;
  const L = dailies(S.day),
    T = S.today;
  let last = '';
  for (const q of L) {
    const d = isDone(q),
      o = T.award[q.id],
      a = o ? { xp: o.xp, g: o.g, c: o.c ?? 1.2, done: o.done ?? true } : { xp: 0, g: 0, c: 0, done: false },
      c = credit(q);
    if (Math.abs(c - a.c) < 1e-6 && d === a.done) continue;
    const xp = Math.round(q.xp * mult(q.tag, q.kind === 'session') * c),
      g = Math.round(q.xp * 0.5 * goldMult() * c),
      dx = xp - a.xp,
      dg = g - a.g;
    {
      const qc = q.lab === 'breaker' ? 'breaker' : undefined;
      if (dx > 0) gainXP(dx, qc);
      else if (dx < 0) loseXP(-dx, false, qc);
    }
    S.gold = Math.max(0, S.gold + dg);
    if (d && !a.done) {
      S.total++;
      log('Cleared: ' + q.t);
      if (q.kind === 'session')
        notify({
          head: 'Quest',
          title: 'Quest complete',
          lines: [
            q.t + ' cleared, grade S.',
            '+' + xp + ' XP and +' + g + ' gold for the quest, clear bonus included.',
          ],
        });
    } else if (!d && a.done) S.total = Math.max(0, S.total - 1);
    if (dx > 0) last = '+' + dx + ' XP · +' + Math.max(0, dg) + ' gold · grade ' + qGrade(q) + (d ? ' · cleared' : '');
    if (c > 0 || d) T.award[q.id] = { xp, g, c, done: d };
    else delete T.award[q.id];
  }
  const req = L.filter((q) => !q.opt),
    all = req.length > 0 && req.every(passes);
  if (all && !T.bonus) {
    const k = has('over') ? 2 : 1,
      bx = Math.round(50 * k * mult('dis')),
      bg = Math.round(25 * k * goldMult());
    T.bonus = { xp: bx, g: bg };
    gainXP(bx);
    S.gold += bg;
    log('All dailies cleared');
    notify({
      title: 'Daily quests complete',
      lines: [
        'Every daily quest is cleared. Your streak is safe tonight.',
        'All-clear bonus: +' + bx + ' XP, +' + bg + ' gold.',
      ],
    });
  } else if (!all && T.bonus) {
    loseXP(T.bonus.xp);
    S.gold = Math.max(0, S.gold - T.bonus.g);
    T.bonus = null;
  }
  trc = null;
  checkGates();
  trc = null;
  if (S.lvl > mark) {
    const r = rankOf(S.lvl);
    log('Reached level ' + S.lvl);
    notify({
      fx: [{ kind: 'level', cls: curCls(), from: mark, to: S.lvl }].concat(
        r !== rmark
          ? [
              {
                kind: 'rank',
                cls: curCls(),
                rFrom: rmark,
                rTo: r,
                line: 'Clear line now ' + Math.round(LINE[r] * 100) + '%',
              },
            ]
          : [],
      ),
      head: 'System',
      title: 'Level up',
      lv: { from: mark, to: S.lvl },
      lines: ['Player level ' + mark + ' → ' + S.lvl + '.'].concat(
        r !== rmark
          ? [
              'Rank up: you are now ' + r + '-rank.',
              'Your clear line is now ' +
                Math.round(LINE[r] * 100) +
                '% (was ' +
                Math.round(LINE[rmark] * 100) +
                '%). A quest needs to reach this much of its goal to count toward your streak.',
            ]
          : [],
      ),
    });
  }
  const cc = curCls();
  if (CLASSES[cc]) {
    const x = cxOf(cc),
      seen = S.seen[cc] || 1;
    if (x.lvl > seen) {
      S.seen[cc] = x.lvl;
      if (!quiet)
        notify({
          fx: {
            kind: 'cls',
            cls: cc,
            title: CLASSES[cc].n + ' level up',
            sub:
              '+' +
              (x.lvl - seen) +
              ' skill point' +
              (x.lvl - seen > 1 ? 's' : '') +
              (rankOf(x.lvl) !== rankOf(seen) ? ' · now ' + rankOf(x.lvl) + '-rank' : ''),
            from: seen,
            to: x.lvl,
          },
          head: 'Class',
          title: CLASSES[cc].n + ' level up',
          lv: { from: seen, to: x.lvl },
          lines: [
            'Your ' + CLASSES[cc].n + ' class grew to level ' + x.lvl + ' (' + rankOf(x.lvl) + '-rank).',
            '+' + (x.lvl - seen) + ' ' + CLASSES[cc].n + ' skill point' + (x.lvl - seen > 1 ? 's' : '') + '.',
          ].concat(
            rankOf(x.lvl) !== rankOf(seen) ? ['Class rank up: ' + rankOf(seen) + ' → ' + rankOf(x.lvl) + '.'] : [],
          ),
        });
    }
  }
  checkPromo();
  if (typeof extCall === 'function') extCall('onReconcile');
  if (last) toast(last);
}
function commit() {
  reconcile();
  save();
  render();
}

function adapt() {
  const msgs = [],
    days = [];
  for (let i = 1; i <= 7; i++) days.push(addDays(S.day, -i + 1));
  const hits = (id) => days.filter((d) => S.dh[d] && S.dh[d].d && S.dh[d].d.includes(id)).length,
    had = (id) => days.filter((d) => S.dh[d] && (!S.dh[d].q || S.dh[d].q.includes(id))).length;
  const st = S.sys.steps;
  if (had('steps') >= 5) {
    const h = hits('steps');
    if (h >= 6 && st.target < 15000) {
      msgs.push('Steps: ' + st.target.toLocaleString() + ' → ' + (st.target + 500).toLocaleString());
      st.target += 500;
    } else if (h <= 2 && st.target > 3000) {
      msgs.push(
        'Steps: ' +
          st.target.toLocaleString() +
          ' → ' +
          (st.target - 500).toLocaleString() +
          ' (rebuild consistency first)',
      );
      st.target -= 500;
    }
  }
  const cl = S.sys.cal,
    wa = S.meas.weight;
  if (cl.on && cl.target && wa.length >= 2) {
    const l = wa[wa.length - 1],
      pv = [...wa].reverse().find((e) => diffDays(e.d, l.d) >= 5);
    if (pv && diffDays(l.d, S.day) <= 7) {
      const ch = ((l.v - pv.v) / diffDays(pv.d, l.d)) * 7;
      let nt = cl.target;
      if (cl.mode === 'cut') {
        if (ch > -0.3) nt -= 100;
        else if (ch < -2.5) nt += 150;
      } else if (cl.mode === 'bulk') {
        if (ch < 0.2) nt += 150;
        else if (ch > 1) nt -= 100;
      } else {
        if (ch > 0.7) nt -= 100;
        else if (ch < -0.7) nt += 100;
      }
      nt = Math.max(1500, nt);
      if (nt !== cl.target) {
        msgs.push(
          'Calories: ' +
            cl.target.toLocaleString() +
            ' → ' +
            nt.toLocaleString() +
            ' (weight moved ' +
            (ch > 0 ? '+' : '') +
            ch.toFixed(1) +
            ' lb a week)',
        );
        cl.target = nt;
      }
    }
  }
  for (const c of S.custom)
    if (c.type !== 'check' && had(c.id) >= 5) {
      const s = +c.step || 1,
        h = hits(c.id);
      if (h >= 6) {
        let nt = Math.round((c.target * 1.1) / s) * s;
        if (nt <= c.target) nt = c.target + s;
        msgs.push(c.t + ': ' + c.target + ' → ' + nt);
        c.target = nt;
      }
    }
  return msgs;
}
function rollover() {
  const t = today();
  if (S.day >= t) return;
  const prev = S.day,
    L = dailies(prev).filter((q) => !q.opt),
    pass = S.today.pass,
    n = L.length,
    d = pass ? n : L.filter(passes).length,
    msgs = [];
  trc = null;
  S.dh[prev] = todayRec();
  if (pass) S.dh[prev].p = 1; // rest pass: features treat the day as paused, not missed
  trc = null;
  checkGates();
  let missed = false,
    gaps = 0;
  if (n) {
    S.hist[prev] = Math.round((d / n) * 100);
    if (d === n) {
      S.streak++;
      S.best = Math.max(S.best, S.streak);
    } else missed = true;
  }
  let g = addDays(prev, 1);
  while (g < t && gaps < 400) {
    if (n) S.hist[g] = 0;
    g = addDays(g, 1);
    gaps++;
  }
  if (gaps) missed = true;
  const xg = missed && typeof extGuard === 'function' ? extGuard({ prev, done: d, total: n, gaps }) : null;
  if (missed && xg) {
    S.streak++;
    S.best = Math.max(S.best, S.streak);
    log('Streak protected by ' + (xg.guardName || xg.id));
    msgs.push(
      xg.guardMissMsg || {
        head: 'System',
        title: 'Streak protected',
        lines: ['A missed day was forgiven. Your streak holds at ' + S.streak + '.'],
      },
    );
  } else if (missed) {
    const wk = weekKey(prev);
    if (!gaps && S.inv.shield > 0) {
      S.inv.shield--;
      log('Penalty shield absorbed a penalty');
      msgs.push({
        title: 'Penalty shield',
        lines: [
          'You missed ' +
            (n - d) +
            ' daily quest' +
            (n - d > 1 ? 's' : '') +
            ', but your shield absorbed the penalty. Your streak holds at ' +
            S.streak +
            '.',
          S.inv.shield + ' shield' + (S.inv.shield === 1 ? '' : 's') + ' left.',
        ],
      });
    } else if (!gaps && has('wind') && S.windWeek !== wk) {
      S.windWeek = wk;
      S.streak++;
      S.best = Math.max(S.best, S.streak);
      log('Second wind protected the streak');
      msgs.push({
        title: 'Second wind',
        lines: [
          'You missed ' +
            (n - d) +
            ' daily quest' +
            (n - d > 1 ? 's' : '') +
            ' yesterday, but Second wind kept your streak and spared you the penalty. It recharges next week.',
        ],
      });
    } else {
      const loss = Math.round(need(S.lvl) * 0.1 * penFactor());
      S.streak = 0;
      loseXP(loss, true);
      S.penalty = { ...pickPen(classOn(prev)), since: t };
      log('Penalty: −' + loss + ' XP, streak reset');
      msgs.push({
        red: 1,
        head: 'Warning',
        title: 'Penalty',
        lines: [
          gaps
            ? 'You were away ' + gaps + ' day' + (gaps > 1 ? 's' : '') + ' without clearing your dailies.'
            : 'Yesterday’s daily quests were left unfinished (' + d + ' of ' + n + ').',
          '−' + loss + ' XP. Streak reset to 0.',
          'Penalty quest: ' + S.penalty.t,
          'All XP and gold are halved until it’s done.',
        ],
      });
    }
  }
  for (const [k, x] of [
    ['steady', 7],
    ['relent', 30],
  ])
    if (S.best >= x && !S.titles.includes(k)) {
      S.titles.push(k);
      msgs.push({ title: 'Title earned', lines: [TITLES[k].n + ': ' + TITLES[k].d + '. Equip it on the Player tab.'] });
    }
  for (const gt of S.gates)
    if (gt.status === 'active' && t > addDays(gt.start, gt.days - 1)) {
      gt.status = 'failed';
      gt.end = t;
      const loss = Math.round(need(S.lvl) * 0.15 * penFactor());
      loseXP(loss, true);
      log('Gate broke: ' + gt.name);
      msgs.push({
        red: 1,
        head: 'Warning',
        title: 'Gate break',
        lines: [
          gt.name + ' expired before you cleared it.',
          '−' + loss + ' XP. You can enter it again from the Gates tab.',
        ],
      });
    }
  if (weekKey(t) !== weekKey(prev)) {
    S.day = prev;
    const a = adapt();
    if (a.length) msgs.push({ title: 'Targets adjusted', lines: ['Based on last week:'].concat(a) });
  }
  const ks = Object.keys(S.dh).sort();
  while (ks.length > 370) delete S.dh[ks.shift()];
  const hs = Object.keys(S.hist).sort();
  while (hs.length > 370) delete S.hist[hs.shift()];
  S.day = t;
  S.today = { vals: {}, sets: {}, lift: {}, award: {}, bonus: null, prs: [] };
  trc = null;
  const wdT = dow(t);
  if ((wdT === 6 || wdT === 0) && hash(weekKey(t) + 'gold') % 3 === 0) {
    S.today.event = 'gold';
    if (wdT === 6 || !S.hist[addDays(t, -1)])
      msgs.push({
        head: 'System',
        title: 'Bonus event',
        lines: ['Double gold all weekend. Every quest you clear pays twice.'],
      });
  }
  if (S.prof && hash(t + 'em') % 100 < 30) {
    const pool = EMERG[CLASSES[classOn(t)] ? classOn(t) : 'fighter'],
      e = pool[hash(t + 'pick') % pool.length];
    S.today.emerg = { t: e[0], tag: e[1] };
    msgs.push({
      head: 'System',
      title: 'Emergency quest',
      lines: [
        e[0] + ', before 9 pm.',
        'Optional and worth double: +100 XP. If you skip it, it disappears at 9 pm with no penalty.',
      ],
    });
  }
  if (typeof extCall === 'function')
    extCall('onDayEnd', { prev, today: t, done: d, total: n, missed, gaps, streak: S.streak, msgs });
  msgs.forEach(notify);
}
