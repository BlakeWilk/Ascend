// Reminders: local notifications in the Android app, in-page notices on the web.
// ===== Reminders, built into the app. Inside Claude they stay off; wrapped as an Android app (Capacitor + @capacitor/local-notifications) they are scheduled on the phone; on a website they show while the app is open. =====
const NDEF = { on: false, morning: '07:00', evening: '20:30', work: true, workT: '17:30' };
const nCfg = () => ({ ...NDEF, ...(S.notif || {}) });
function nMode() {
  try {
    const C = window.Capacitor;
    if (C && C.isNativePlatform && C.isNativePlatform() && C.Plugins && C.Plugins.LocalNotifications) return 'native';
  } catch (e) {}
  let top = false;
  try {
    top = window.top === window;
  } catch (e) {}
  return top && 'Notification' in window && window.isSecureContext ? 'web' : 'none';
}
const nAt = (date, hm) => {
  const [hh, mm] = String(hm || '07:00')
      .split(':')
      .map(Number),
    d = pd(date);
  d.setHours(hh || 0, mm || 0, 0, 0);
  return d;
};
const NQ = { steps: ['Steps', ''], water: ['Water', ' glasses'], protein: ['Protein', ' g'], sleep: ['Sleep', ' h'] };
const nKey = (date) => dailies(date).filter((q) => q.kind === 'count' && NQ[q.id]);
function nMorning(date) {
  const c = classOn(date),
    ss = session(date);
  return (
    'Daily quests issued, ' +
    (S.name || 'Player') +
    '. ' +
    (CLASSES[c] ? CLASSES[c].n + ' · ' : '') +
    'Lv ' +
    S.lvl +
    '.\n' +
    nKey(date)
      .map((q) => NQ[q.id][0] + ' ' + (+q.target).toLocaleString() + NQ[q.id][1])
      .join(' · ') +
    '\n' +
    (ss ? 'Training: ' + ss.name + '.' : 'Rest day. Recover.') +
    (quitsOn().length
      ? '\n' +
        quitsOn()
          .map((q) => q.name + ': day ' + (cleanDays(q, date) + 1) + ' free')
          .join(' · ')
      : '') +
    (S.penalty ? '\nPenalty active: ' + S.penalty.t : '')
  );
}
function nEvening(date, live) {
  if (!live)
    return 'The System has no record of today’s quests.\nDailies reset at midnight. Missing them brings a penalty.';
  const qs = nKey(date),
    ok = qs.filter(passes),
    left = qs
      .filter((q) => !passes(q))
      .map(
        (q) =>
          NQ[q.id][0] +
          ': ' +
          (Math.round(Math.max(0, q.target - (+S.today.vals[q.id] || 0)) * 10) / 10).toLocaleString() +
          NQ[q.id][1] +
          ' left',
      );
  return (
    ok.length +
    ' of ' +
    qs.length +
    ' key quests complete.\n' +
    (left.length ? left.join('. ') + '.' : 'Quests cleared. Streak safe at ' + S.streak + ' days.') +
    (S.penalty ? '\nPenalty active: ' + S.penalty.t : '') +
    '\nDailies reset at midnight.'
  );
}
function nWork(date, live) {
  const q = dailies(date).find((x) => x.kind === 'session');
  if (!q || !q.ss) return null;
  if (live && passes(q)) return null;
  return q.ss.name + ' is waiting: ' + q.ss.ex.length + ' exercises. Start the quest.';
}
function nPlan(days) {
  const c = nCfg(),
    out = [],
    now = Date.now();
  if (!c.on || !S.prof) return out;
  for (let i = 0; i < (days || 7); i++) {
    const d = addDays(S.day, i),
      live = i === 0;
    const m = nAt(d, c.morning);
    if (+m > now) out.push({ id: 1000 + i * 10 + 1, at: m, title: 'Ascend · Daily quests', body: nMorning(d) });
    if (c.work) {
      const b = nWork(d, live),
        w = nAt(d, c.workT);
      if (b && +w > now) out.push({ id: 1000 + i * 10 + 2, at: w, title: 'Ascend · Training', body: b });
    }
    const e = nAt(d, c.evening);
    if (+e > now) out.push({ id: 1000 + i * 10 + 3, at: e, title: 'Ascend · Evening check', body: nEvening(d, live) });
  }
  return out.sort((a, b) => a.at - b.at);
}
let nT = 0,
  nTimers = [];
function nSync() {
  clearTimeout(nT);
  nT = setTimeout(nApply, 800);
}
async function nApply() {
  const mode = nMode(),
    plan = nPlan(7);
  if (mode === 'native') {
    const LN = window.Capacitor.Plugins.LocalNotifications;
    try {
      const pe = await LN.getPending(),
        old = ((pe && pe.notifications) || []).filter((n) => n.id >= 1000 && n.id < 1100);
      if (old.length) await LN.cancel({ notifications: old.map((n) => ({ id: n.id })) });
      if (plan.length)
        await LN.schedule({
          notifications: plan.map((n) => ({
            id: n.id,
            title: n.title,
            body: n.body,
            largeBody: n.body,
            channelId: 'ascend',
            schedule: { at: n.at, allowWhileIdle: true },
          })),
        });
    } catch (e) {}
  } else if (mode === 'web') {
    nTimers.forEach(clearTimeout);
    nTimers = [];
    if (Notification.permission !== 'granted') return;
    for (const n of plan) {
      const ms = n.at - Date.now();
      if (ms > 0 && ms < 1728e5) nTimers.push(setTimeout(() => nShow(n), ms));
    }
  }
}
async function nShow(n) {
  const mode = nMode();
  try {
    if (mode === 'native') {
      await window.Capacitor.Plugins.LocalNotifications.schedule({
        notifications: [
          {
            id: 1099,
            title: n.title,
            body: n.body,
            largeBody: n.body,
            channelId: 'ascend',
            schedule: { at: new Date(Date.now() + 1500), allowWhileIdle: true },
          },
        ],
      });
      return true;
    }
    if (mode === 'web' && Notification.permission === 'granted') {
      const r = navigator.serviceWorker && (await navigator.serviceWorker.getRegistration());
      if (r) await r.showNotification(n.title, { body: n.body, tag: 'ascend-' + n.id });
      else new Notification(n.title, { body: n.body, tag: 'ascend-' + n.id });
      return true;
    }
  } catch (e) {}
  return false;
}
async function nEnable() {
  const mode = nMode();
  if (mode === 'native') {
    const LN = window.Capacitor.Plugins.LocalNotifications;
    try {
      const r = await LN.requestPermissions();
      if (r.display !== 'granted') {
        toast('Notifications are blocked. Allow them for Ascend in your phone settings.');
        return false;
      }
      try {
        await LN.createChannel({
          id: 'ascend',
          name: 'System reminders',
          description: 'Daily quests, training and evening checks',
          importance: 4,
        });
      } catch (e) {}
      return true;
    } catch (e) {
      toast('Could not turn on notifications');
      return false;
    }
  }
  if (mode === 'web') {
    const r = await Notification.requestPermission();
    if (r !== 'granted') {
      toast('Notifications are blocked for this site.');
      return false;
    }
    return true;
  }
  return true;
}
const nStatus = () =>
  ({
    native: 'Scheduled on this phone. They arrive even when Ascend is closed.',
    web: 'This browser shows them while Ascend is open. The Android app delivers them when it’s closed.',
    none: 'Reminders switch on when Ascend runs as its own app. Inside Claude, your Claude scheduled tasks remind you instead.',
  })[nMode()];
function nRender() {
  const c = nCfg(),
    f = (id, v, k) => {
      const el = $(id);
      if (el && document.activeElement !== el) el[k || 'value'] = v;
    };
  f('nOn', c.on, 'checked');
  f('nMor', c.morning);
  f('nEve', c.evening);
  f('nWk', c.work, 'checked');
  f('nWkT', c.workT);
  if ($('nStat')) $('nStat').textContent = nStatus();
  const pl = nPlan(2).slice(0, 3),
    fmt = (d) => d.toLocaleString(undefined, { weekday: 'short', hour: 'numeric', minute: '2-digit' });
  if ($('nPrev'))
    $('nPrev').innerHTML = c.on
      ? pl.length
        ? pl
            .map(
              (n) =>
                '<li class="npv"><span class="meta">' +
                esc(fmt(n.at)) +
                ' · ' +
                esc(n.title.replace('Ascend · ', '')) +
                '</span><span>' +
                esc(n.body).replace(/\n/g, '<br>') +
                '</span></li>',
            )
            .join('')
        : '<li class="npv"><span class="meta">Nothing left to send today.</span></li>'
      : '';
  if ($('nPrevW')) $('nPrevW').hidden = !c.on;
  if ($('nTest')) $('nTest').hidden = !c.on || nMode() === 'none';
}
const dCfg = () => ({ bg: 'full', text: 'normal', ...(S.disp || {}) });
function applyDisp() {
  const d = dCfg(),
    R = document.documentElement;
  R.classList.toggle('calm', d.bg === 'calm');
  R.classList.toggle('bgoff', d.bg === 'off');
  R.classList.toggle('bigtext', d.text === 'large');
}
let scKey = '';
function sceneGrid() {
  const g = $('scGrid');
  if (!g || $('s-disp').hidden || $('p-settings').hidden) return;
  const o = sceneOn(),
    k = JSON.stringify(o) + CLS.map(clsStage).join('');
  if (k === scKey) return;
  scKey = k;
  $('scAuto').classList.toggle('cur', !o.picked);
  $('scAuto').setAttribute('aria-pressed', !o.picked);
  g.innerHTML = CLS.map((c) => {
    const un = clsStage(c);
    return (
      '<div class="scrow"><span class="scl" style="color:' +
      CCOL[c] +
      '">' +
      CLASSES[c].n +
      '</span><div class="sct">' +
      'EDCBAS'
        .split('')
        .map((r, i) => {
          const open = i <= un,
            cur = o.picked && o.cls === c && o.st === i;
          return (
            '<button class="scb' +
            (cur ? ' on' : '') +
            (open ? '' : ' lock') +
            '" data-a="scene" data-id="' +
            c +
            '|' +
            i +
            '"' +
            (open ? '' : ' disabled') +
            ' aria-pressed="' +
            cur +
            '" aria-label="' +
            CLASSES[c].n +
            ' ' +
            r +
            '-rank scene' +
            (open ? '' : ', locked until ' + CLASSES[c].n + ' level ' + RANKS[i][1]) +
            '"><span class="scv" aria-hidden="true">' +
            (open ? bgScene(c, i, 52, 84) : '') +
            '</span><b>' +
            r +
            '</b>' +
            (open ? '' : '<i>Lv ' + RANKS[i][1] + '</i>') +
            '</button>'
          );
        })
        .join('') +
      '</div></div>'
    );
  }).join('');
}
function setRender() {
  const d = dCfg();
  for (const b of document.querySelectorAll('[data-a=fxset]')) {
    const f = fxCfg(),
      [k, v] = b.dataset.id.split('|'),
      on = String(f[k]) === v;
    b.classList.toggle('cur', on);
    b.setAttribute('aria-pressed', on);
  }
  for (const el of document.querySelectorAll('[data-fx]')) el.checked = !!fxCfg()[el.dataset.fx];
  {
    const f = fxCfg();
    $('fxVolW').hidden = !f.snd;
    $('fxModeN').textContent =
      f.mode === 'full'
        ? 'Full-screen moments for level, rank and job changes; banners for class levels and milestones.'
        : f.mode === 'light'
          ? 'Banners only. Nothing covers the screen.'
          : 'Classic pop-ups, no animation, sound or vibration.';
    for (const b of document.querySelectorAll('[data-a=fxprev]')) b.disabled = f.mode === 'off' || !S.prof;
    const pc = fxPC();
    $('fxPcls').innerHTML = MAIN.concat(subOn() ? ['breaker'] : [])
      .map(
        (c) =>
          '<button class="jp' +
          (c === pc ? ' cur' : '') +
          '" data-a="fxpcls" data-id="' +
          c +
          '" aria-pressed="' +
          (c === pc) +
          '" style="color:' +
          (c === pc ? '' : CCOL[c]) +
          '">' +
          CLASSES[c].n +
          '</button>',
      )
      .join('');
  }
  for (const b of document.querySelectorAll('[data-a=dset]')) {
    const [k, v] = b.dataset.id.split('|'),
      on = d[k] === v;
    b.classList.toggle('cur', on);
    b.setAttribute('aria-pressed', on);
  }
  if ($('sProf'))
    $('sProf').textContent =
      (S.name || 'Player') +
      ' · main class ' +
      (CLASSES[S.cls] ? CLASSES[S.cls].n : 'none') +
      (S.prof ? ' · ' + (S.prof.equip === 'bw' ? 'bodyweight' : 'gym') + ', ' + S.prof.days + ' days a week' : '');
  if ($('sData'))
    $('sData').textContent =
      'Your progress saves to your account automatically. ' +
      (PH.length
        ? PH.length + ' photo' + (PH.length > 1 ? 's are' : ' is') + ' stored on this device only.'
        : 'No photos on this device.');
}
