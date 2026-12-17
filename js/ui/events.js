// Input handling, storage start-up and boot.
document.addEventListener('input', (e) => {
  const t = e.target;
  if (/^ph[ZYX]$/.test(t.id)) phTweak(t.id, t.value);
});
document.addEventListener('change', async (e) => {
  const t = e.target;
  mark = S.lvl;
  rmark = rankOf(S.lvl);
  if (t.id === 'artIn') {
    const f = t.files && t.files[0];
    t.value = '';
    phStart(f, 'art');
    return;
  }
  if (t.id === 'avIn') {
    const f = t.files && t.files[0];
    t.value = '';
    avRead(f);
    return;
  }
  if (t.id === 'phAv') {
    if (phDraft) phDraft.av = t.checked;
    return;
  }
  if (t.id === 'phIn') {
    const f = t.files && t.files[0];
    t.value = '';
    phStart(f);
    return;
  }
  if (t.id === 'nOn') {
    const want = t.checked;
    S.notif = { ...nCfg() };
    if (want) {
      t.disabled = true;
      const ok = await nEnable();
      t.disabled = false;
      S.notif.on = ok;
      if (ok) toast(nMode() === 'none' ? 'Saved. Reminders start once Ascend runs as its own app.' : 'Reminders on');
    } else {
      S.notif.on = false;
      toast('Reminders off');
    }
    commit();
    return;
  }
  if (t.id === 'nWk') {
    S.notif = { ...nCfg(), work: t.checked };
    commit();
    return;
  }
  if (t.id === 'nMor' || t.id === 'nEve' || t.id === 'nWkT') {
    if (!/^\d\d:\d\d$/.test(t.value)) return;
    S.notif = { ...nCfg(), [{ nMor: 'morning', nEve: 'evening', nWkT: 'workT' }[t.id]]: t.value };
    commit();
    return;
  }
  if (t.id === 'penSrcS') {
    S.penSrc = t.value;
    toast('Penalty source updated');
    commit();
    return;
  }
  if (t.dataset.fx) {
    S.fx = { ...fxCfg(), [t.dataset.fx]: t.checked };
    save();
    render();
    return;
  }
  if (t.dataset.qt) {
    const c = curCls();
    if (!CLASSES[c]) return;
    (S.qset[c] || (S.qset[c] = {}))[t.dataset.qt] = t.checked;
    commit();
    return;
  }
  if (t.name === 'c' && t.form && t.form.id === 'cform') {
    t.dataset.touched = 1;
    return;
  }
  if (t.dataset.lw || t.dataset.lr) {
    const [k0, i] = (t.dataset.lw || t.dataset.lr).split(':'),
      ss = session(S.day),
      e = ss && ss.ex.find((x) => x.k === k0);
    if (!e) return;
    const L = S.today.lift[k0] || (S.today.lift[k0] = { w: null, r: [] });
    {
      const v = num(t.value),
        cp = t.dataset.lw ? (e.bw ? LCAP.bw : LCAP.w) : LCAP.r;
      if (v != null && !inCap(cp, v)) {
        toast(capMsg(cp));
        t.value = t.dataset.lw ? (L.w ?? '') : L.r[+i] || '';
        return;
      }
    }
    if (t.dataset.lw) L.w = num(t.value);
    else {
      if (L.w == null && !e.bw) L.w = suggest(e, ss.dl).w;
      const r = num(t.value);
      L.r[+i] = r && r > 0 ? Math.round(r) : 0;
    }
    recordLift(k0);
    reconcile();
    save();
    render(true);
    if (t.dataset.lr && num(t.value) > 0 && !$('qs').hidden) afterSet(ss, ss.ex.indexOf(e));
    return;
  }
  const k = t.dataset.in;
  if (!k) return;
  if (k.startsWith('gc:')) {
    const [, gid, i] = k.split(':'),
      g = S.gates.find((x) => x.id === gid),
      c = g && g.conds[+i];
    if (!c) return;
    const v = num(t.value),
      cp = [0, Math.min(10000000, Math.max(1000, (c.target || 1) * 10)), c.label, c.unit || ''];
    if (v != null && !inCap(cp, v)) {
      toast(capMsg(cp));
      t.value = +c.val || 0;
      return;
    }
    c.val = Math.max(0, v || 0);
  } else if (
    (() => {
      const q = dailies(S.day).find((x) => x.id === k),
        cp = qCap(q),
        v = num(t.value);
      if (v != null && !inCap(cp, v)) {
        toast(capMsg(cp));
        t.value = S.today.vals[k] ?? '';
        return true;
      }
      return false;
    })()
  )
    return;
  else if (k === 'cal') {
    const v = num(t.value);
    if (v == null) delete S.today.vals.cal;
    else S.today.vals.cal = Math.max(0, Math.round(v));
  } else if (k === 'spend') {
    const v = num(t.value);
    if (v == null) delete S.today.vals.spend;
    else S.today.vals.spend = Math.max(0, v);
  } else S.today.vals[k] = Math.max(0, num(t.value) || 0);
  commit();
});
document.addEventListener('submit', async (e) => {
  e.preventDefault();
  const f = e.target,
    E = f.elements,
    v = (k) => (E[k].value || '').trim();
  mark = S.lvl;
  rmark = rankOf(S.lvl);
  {
    const er = formCaps(f);
    if (er) {
      toast(er.msg);
      er.el.focus();
      er.el.setAttribute('aria-invalid', 'true');
      return;
    }
    for (const el of f.elements) el.removeAttribute && el.removeAttribute('aria-invalid');
  }
  if (f.id === 'setupF') {
    const first = !S.prof,
      nm = v('name').slice(0, 24);
    if (!nm) return;
    S.name = nm;
    S.goal = v('goal').slice(0, 160);
    const c = (f.querySelector('input[name=cls]:checked') || {}).value;
    if (CLASSES[c]) S.cls = c;
    const p = S.prof || { start: weekKey(today()) };
    S.prof = {
      ...p,
      equip: v('equip') === 'bw' ? 'bw' : 'gym',
      days: clamp(Math.round(num(v('days')) || 5), 3, 6),
      goalW: num(v('goalW')),
      bed: v('bed') || '22:30',
      sleepT: num(v('sleepT')) || 7.5,
      income: num(v('income')),
      fixed: num(v('fixed')),
      saveRate: num(v('saveRate')) ?? 20,
    };
    logMeas(
      {
        k5: parseMile(v('k5')),
        push: num(v('push')),
        pull: num(v('pull')),
        mile: parseMile(v('mile')),
        weight: num(v('weight')),
        savings: num(v('savings')),
        debt: num(v('debt')),
        bench: num(v('bench')),
        squat: num(v('squat')),
        dead: num(v('dead')),
        ohp: num(v('ohp')),
      },
      true,
    );
    const W = S.prof.goalW || lat('weight');
    if (W) S.sys.protein.target = Math.min(250, Math.round((W * (gym() ? 1 : 0.7)) / 5) * 5);
    S.sys.sleep.target = S.prof.sleepT;
    const W0 = lat('weight'),
      G = S.prof.goalW,
      md = G && W0 ? (G < W0 - 2 ? 'cut' : G > W0 + 2 ? 'bulk' : 'maint') : 'maint';
    S.sys.cal = {
      on: E.calon.checked && W0 != null,
      mode: md,
      target: W0 ? Math.round((W0 * (md === 'cut' ? 12.5 : md === 'bulk' ? 16.5 : 15)) / 50) * 50 : null,
    };
    $('setup').hidden = true;
    if (first) {
      log('Awakened as ' + nm + ', ' + CLASSES[S.cls].n);
      {
        const f = gateDefs().find((d) => d.line === S.cls);
        if (f) enterGate(f);
      }
      const ss = session(addDays(weekKey(today()), 0)),
        P = lat('push') ?? 10,
        fl = flex();
      notify({
        head: 'System',
        title: 'Plan generated',
        lines: ['Class plan: ' + FOCUS[S.cls]]
          .concat(
            S.cls !== 'fighter'
              ? []
              : gym()
                ? [
                    'Lifting ' +
                      S.prof.days +
                      ' days a week: ' +
                      SPLITN[S.prof.days] +
                      '. Zone 2 cardio on ' +
                      (CARDIO[S.prof.days] || []).length +
                      ' days. Tests on Sunday.',
                    'Training runs in 5-week blocks: effort builds from 3 reps in reserve to near failure, then a deload week.',
                    'Weights go up on their own: hit the top of the rep range on every set and the System adds 5–10 lb next time.',
                  ]
                : [
                    'Training: strength Monday, Wednesday and Friday; cardio Tuesday and Saturday; mobility Thursday; tests on Sunday. Every 4th week is a lighter deload.',
                    'Your push-up sets start at ' +
                      Math.max(1, Math.round((P >= 8 ? P : P + 6) * 0.6)) +
                      ' reps and grow 5% a week.',
                  ],
          )
          .concat(
            [
              'Daily targets: ' +
                S.sys.steps.target.toLocaleString() +
                ' steps, ' +
                S.sys.protein.target +
                ' g protein, ' +
                S.sys.sleep.target +
                ' h sleep' +
                (fl != null ? ', spending under ' + money(fl) + ' a day' : '') +
                '.',
              S.sys.cal.on
                ? 'Calories: ' +
                  S.sys.cal.target.toLocaleString() +
                  ' a day (' +
                  (S.sys.cal.mode === 'cut' ? 'fat loss' : S.sys.cal.mode === 'bulk' ? 'lean gain' : 'maintenance') +
                  ').'
                : '',
              'Your first ' + CLASSES[S.cls].n + ' gate is open. Each class has its own gate ladder in the Gates tab.',
            ].filter(Boolean),
          ),
      });
    } else log('Profile updated');
    commit();
    return;
  }
  if (f.id === 'mform') {
    const vals = {
      k5: parseMile(v('k5')),
      bench: num(v('bench')),
      squat: num(v('squat')),
      dead: num(v('dead')),
      ohp: num(v('ohp')),
      push: num(v('push')),
      pull: num(v('pull')),
      mile: parseMile(v('mile')),
      weight: num(v('weight')),
      savings: num(v('savings')),
      debt: num(v('debt')),
      credit: num(v('credit')),
    };
    if (Object.values(vals).every((x) => x == null)) {
      toast('Enter at least one result');
      return;
    }
    logMeas(vals);
    f.reset();
    toast('Results logged');
    commit();
    return;
  }
  if (f.id === 'cform') {
    const t = v('t');
    if (!t) return;
    const ty = v('ty'),
      tg = num(v('n'));
    S.custom.push({
      id: uid(),
      cls: v('c') || 'all',
      t: t.slice(0, 60),
      type: ty,
      target: ty === 'check' ? 1 : tg && tg > 0 ? tg : 1,
      unit: v('u').slice(0, 12),
      step: ty === 'check' ? 1 : Math.max(1, Math.round((tg || 10) / 10)),
      tag: v('g'),
      xp: 20,
    });
    E.t.value = '';
    E.n.value = '';
    E.u.value = '';
    commit();
    return;
  }
  if (f.id === 'gform') {
    const t = num(v('t')),
      d = Math.round(num(v('d')) || 0);
    if (!t || d < 3) return;
    enterGate({
      key: 'c-' + uid(),
      line: 'Custom',
      rank: v('r'),
      name: v('n').slice(0, 40),
      days: Math.min(365, d),
      brief: 'Custom gate.',
      conds: [{ src: 'manual', cmp: '>=', label: v('l').slice(0, 60), target: t, unit: v('u').slice(0, 12) }],
    });
    f.reset();
    commit();
    return;
  }
  if (f.id === 'rform') {
    const t = v('t');
    if (!t) return;
    S.rewards.push({
      id: uid(),
      t: t.slice(0, 80),
      cost: Math.max(1, Math.round(num(v('c')) || 1)),
      usd: Math.max(0, num(v('u')) || 0),
    });
    E.t.value = '';
    commit();
    return;
  }
  if (f.id === 'qform') {
    const n = (f.elements.n.value || '').trim().slice(0, 40);
    if (!n) return;
    let since = f.elements.s.value || S.day;
    if (since > S.day) since = S.day;
    const c = num(f.elements.c.value);
    if (c != null && (c < 0 || c > 1000)) {
      toast('Cost per day: enter 0–1,000 $.');
      return;
    }
    const d = qDraft || {};
    S.quits = S.quits || [];
    if (d.id) {
      const q = S.quits.find((x) => x.id === d.id);
      if (q) {
        q.name = n;
        q.since = since;
        q.cost = c || 0;
        q.rep = (f.elements.r.value || '').trim().slice(0, 80);
        q.pre = d.pre;
      }
      toast('Saved');
    } else {
      S.quits.push({
        id: uid(),
        pre: d.pre || 'other',
        name: n,
        since,
        cost: c || 0,
        rep: (f.elements.r.value || '').trim().slice(0, 80),
        best: 0,
        banked: 0,
        slips: [],
        mile: [],
      });
      log('New chain to break: ' + n);
      toast('Chain marked. Every day free counts.');
    }
    qDraft = null;
    closeSheet();
    commit();
    return;
  }
  if (f.id === 'impF') {
    let o = null;
    try {
      o = JSON.parse((f.elements.j.value || '').trim());
    } catch (err) {}
    if (!o || typeof o !== 'object' || o.lvl == null || !o.cx) {
      toast('That isn’t Ascend save data');
      return;
    }
    S = migrate(o);
    closeSheet();
    save();
    pfpKey = '';
    bgKey = '';
    render();
    toast('Progress restored');
    return;
  }
  if (f.id === 'pcform') {
    const t = (f.elements.t.value || '').trim().slice(0, 160);
    if (!t) return;
    S.penCustom = t;
    if (S.penalty) {
      S.penalty.t = t;
      S.penalty.src = 'custom';
      log('Penalty changed to custom');
    }
    closeSheet();
    toast(S.penalty ? 'Penalty changed' : 'Custom penalty saved');
    commit();
    return;
  }
  if (f.id === 'pform') {
    const t = v('p').slice(0, 160);
    S.penCustom = t;
    if (!t && S.penSrc === 'custom') S.penSrc = 'class';
    E.p.blur();
    toast(t ? 'Custom penalty saved' : 'Custom penalty cleared');
    commit();
    return;
  }
  if (f.id === 'askF') {
    const goal = v('g');
    if (!goal || !sample) return;
    await askSystem(goal);
  }
});

async function askSystem(goal) {
  const b = $('askB');
  b.disabled = true;
  b.textContent = 'The System is thinking…';
  const st = stats()
    .map((s) => TAG[s.k] + ' ' + s.v + ' (' + s.src + ')')
    .join('; ');
  const prompt =
    'You are the System in a life-RPG app that turns real self-improvement into quests. Design one "gate": a time-limited challenge with concrete, measurable conditions for the player’s goal, plus up to 3 specific daily quests that build toward it.\n\nPlayer: level ' +
    S.lvl +
    ', class ' +
    (CLASSES[S.cls] ? CLASSES[S.cls].n : 'none') +
    '. Long-term aim: ' +
    (S.goal || 'get healthier, fitter and financially stable') +
    '. Current stats: ' +
    st +
    '.\n\nGoal: ' +
    goal +
    '\n\nRules: use real numbers (reps, minutes, dollars, days). Conditions are things the player counts and logs by hand. Keep it realistic for this player, safe, and free of medical, drug or investment-product advice. Return only JSON in this shape:\n{"name":"2-4 word evocative gate name","rank":"E|D|C|B|A|S","days":7-180,"brief":"one sentence on what it takes","conds":[{"label":"what is counted","target":number,"unit":"short unit"}],"dailies":[{"t":"short quest name","type":"count|check","target":number,"unit":"short unit","step":number,"tag":"str|end|vit|dis|for"}]}\nUse 1-3 conds and 0-3 dailies.';
  try {
    const r = await sample.json(prompt, { modelTier: 'default' });
    const s = (x) => String(x ?? '').slice(0, 80),
      nn = (x) => {
        const n = +x;
        return isFinite(n) && n > 0 ? n : null;
      };
    const g = {
      name: s(r.name).slice(0, 40) || 'Unnamed Gate',
      rank: GREW[r.rank] ? r.rank : 'C',
      days: clamp(Math.round(+r.days || 30), 7, 365),
      brief: s(r.brief).slice(0, 160),
      conds: (Array.isArray(r.conds) ? r.conds : [])
        .slice(0, 3)
        .map((c) => ({ label: s(c.label).slice(0, 60), target: nn(c.target), unit: s(c.unit).slice(0, 12) }))
        .filter((c) => c.label && c.target),
      dailies: (Array.isArray(r.dailies) ? r.dailies : [])
        .slice(0, 3)
        .map((q) => ({
          t: s(q.t).slice(0, 60),
          type: q.type === 'check' ? 'check' : 'count',
          target: q.type === 'check' ? 1 : nn(q.target) || 1,
          unit: s(q.unit).slice(0, 12),
          step: nn(q.step) || 1,
          tag: TAG[q.tag] ? q.tag : 'dis',
        }))
        .filter((q) => q.t),
    };
    if (!g.conds.length) throw { code: 'empty' };
    gen = g;
    const [x, gd] = GREW[g.rank];
    notify({
      head: 'System',
      title: g.rank + '-rank gate: ' + g.name,
      lines: [g.brief, 'Time limit: ' + g.days + ' days. Reward: ' + x.toLocaleString() + ' XP, ' + gd + ' gold.']
        .concat(g.conds.map((c) => 'Condition: ' + c.label + ' → ' + c.target + ' ' + c.unit))
        .concat(
          g.dailies.map((q) => 'New daily: ' + q.t + (q.type === 'count' ? ' (' + q.target + ' ' + q.unit + ')' : '')),
        ),
      acts: '<button class="btn ghost" data-a="genno">Discard</button><button class="btn" data-a="genok">Enter gate</button>',
    });
    $('askF').reset();
  } catch (err) {
    toast(
      err && err.code === 'rate_limited'
        ? 'The System is busy. Try again in a minute.'
        : err && err.code === 'not_granted'
          ? 'The System isn’t allowed to answer here.'
          : 'The System couldn’t build that gate. Try rewording it.',
    );
    if (err && err.code === 'not_granted') {
      sample = null;
      renderGates();
    }
  }
  b.disabled = false;
  b.textContent = 'Generate gate';
}

function settle(src) {
  if (src) S = migrate(src);
  settled = true;
  quiet = false;
  mark = S.lvl;
  rmark = rankOf(S.lvl);
  rollover();
  checkPromo();
  {
    const g0 = JSON.stringify(S.goals || {});
    try {
      goalTick();
    } catch (e) {}
    if (JSON.stringify(S.goals || {}) !== g0) save();
  }
  render();
  if (!S.prof) {
    if (typeof OB !== 'undefined' && !S.name) OB.welcome();
    else openSetup(true);
  } else if (typeof OB !== 'undefined') OB.login();
}

capAttrs();
quiet = true;
rollover();
render();
quiet = false;
loadPhotos();
nSync();
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) nSync();
});

(async () => {
  let done = false;
  const t = setTimeout(() => {
    if (done) return;
    done = true;
    sync('Saved on this device only');
    settle(touched ? null : local());
  }, 12000);
  const fb = (msg) => {
    if (done) return;
    done = true;
    clearTimeout(t);
    sync(msg);
    settle(touched ? null : local());
  };
  const c = window.claude;
  if (c && c.use)
    c.use('sample')
      .then(async (s) => {
        if (typeof s === 'function' || (s && s.json)) {
          sample = s;
          let img = false;
          try {
            img = !!(s.limits && (await s.limits()).images);
          } catch (e) {}
          sampler = { fn: s, img };
          render();
        }
      })
      .catch(() => {});
  let d = null,
    u = null;
  try {
    if (c && c.use) [d, u] = await Promise.all([c.use('db'), c.use('user')]);
  } catch (e) {}
  if (!d || !u) return fb('Saved on this device only');
  try {
    const id = await u.id();
    ref = d.doc('data/users/' + id + '/main');
    let snap = await ref.get();
    if (!snap.exists && snap.metadata && snap.metadata.fromCache) {
      await new Promise((r) => setTimeout(r, 2500));
      snap = await ref.get();
    }
    if (done) return;
    if (snap.exists) {
      done = true;
      clearTimeout(t);
      ready = true;
      settle(JSON.parse(JSON.stringify(snap.data())));
      try {
        localStorage.setItem(KEY, JSON.stringify(S));
      } catch (e) {}
      sync('Synced to your account');
      if (snap.data().v !== 2) push();
    } else if (!(snap.metadata && snap.metadata.fromCache)) {
      done = true;
      clearTimeout(t);
      ready = true;
      settle(touched ? null : local());
      if (raw || touched) push();
      sync('Synced to your account');
    } else {
      ref = null;
      fb('Saved on this device · sync unavailable');
    }
  } catch (e) {
    ref = null;
    fb('Saved on this device only');
  }
})();

document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return;
  if (!$('modal').hidden) return;
  if (!$('lic').hidden) {
    closeLic();
    return;
  }
  if (!$('sheet').hidden) closeSheet();
  else if (!$('qs').hidden) closeQS();
});
setInterval(() => {
  if (settled && S.day < today()) {
    mark = S.lvl;
    rmark = rankOf(S.lvl);
    rollover();
    render();
    save();
  } else if (settled) {
    const L = dailies(S.day);
    $('dsub').textContent = L.filter(isDone).length + ' of ' + L.length + ' cleared · resets in ' + left();
  }
}, 30000);
