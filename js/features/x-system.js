// System messages: short in-world notices the System sends when your real behavior triggers them.
// Every other feature (hidden quests, dungeons, summons, skill trees, party, rankings) announces
// itself through sysMsg(), so the player hears one consistent voice.
//
// sysMsg({ key, title, lines, tone, once, html, acts, src })
//   key   unique id for dedupe. With once:true the message is only ever sent one time;
//         otherwise the same key is sent at most once per day.
//   tone  'info' (default, blue), 'alert' (red, for warnings), 'reward' (gold)
//   src   short label of the feature that sent it, shown in the message log ('Hidden quest', ...)
//   defer true: don't pop it now, just record it and return the notice object (used by onDayEnd
//         so the message shows inside the rollover batch: info.msgs.push(sysMsg({..., defer:true})))
// Every message is kept in S.ext.sys.feed (newest first, last 60) and listed on Player → Record.
const SYS_TONE = { info: '', alert: ' red', reward: ' gold' };
function sysMsg(o) {
  const st = xs('sys'),
    day = S.day || today();
  if (o.key) {
    const seen = st.seen[o.key];
    if (seen && (o.once || seen === day)) return null;
    st.seen[o.key] = day;
  }
  const tone = o.tone || 'info';
  st.feed.unshift({ at: stamp(), day, t: o.title, l: (o.lines || []).join(' '), tone, src: o.src || '' });
  if (st.feed.length > 60) st.feed.length = 60;
  st.unread = (st.unread || 0) + 1;
  const n = {
    head: 'System',
    title: o.title,
    lines: o.lines || [],
    red: tone === 'alert' ? 1 : 0,
    html: '<div class="sysmk' + SYS_TONE[tone] + '" aria-hidden="true">' + (o.src ? esc(o.src) : 'System') + '</div>' + (o.html || ''),
    acts: o.acts,
  };
  if (o.defer) return n;
  if (!(st.mute && tone === 'info' && !o.force)) notify(n);
  return n;
}
const SYS_STREAKS = [3, 7, 14, 21, 30, 50, 75, 100, 150, 200, 365];
const SYS_BACK = [
  'The System registers your return. The gate never closed.',
  'Welcome back, Player. Your stats waited for you.',
  'Signal restored. Resume the climb.',
];
extReg({
  id: 'sys',
  init: () => ({ seen: {}, feed: [], unread: 0, mute: false, lastAll: null, best: 0, prs: 0 }),
  onDayEnd(info) {
    const st = xs('sys'),
      push = (o) => {
        const n = sysMsg(Object.assign({ defer: true }, o));
        if (n) info.msgs.push(n);
      };
    // Absence: 3 or more days away.
    if (info.gaps >= 2)
      push({
        key: 'away-' + info.today,
        tone: 'alert',
        title: 'Absence detected',
        lines: [
          'You have been gone ' + (info.gaps + 1) + ' days. The System has been watching the gate alone.',
          'Clear today’s dailies to restart your streak.',
        ],
      });
    // Comeback: cleared yesterday after a miss the day before.
    const dayBefore = S.hist[addDays(info.prev, -1)];
    if (!info.missed && info.total && dayBefore != null && dayBefore < 100)
      push({ key: 'back-' + info.prev, title: 'Recovery logged', lines: [SYS_BACK[hash(info.prev) % SYS_BACK.length]] });
    // Two partial days in a row (not a full miss streak yet).
    if (info.missed && !info.gaps && dayBefore != null && dayBefore < 100 && dayBefore > 0)
      push({
        key: 'slip-' + info.prev,
        tone: 'alert',
        title: 'Pattern warning',
        lines: ['Two unfinished days in a row. Pick the easiest daily today and clear it first.'],
      });
    // Streak milestones.
    if (!info.missed && SYS_STREAKS.includes(S.streak))
      push({
        key: 'streak-' + S.streak,
        once: false,
        tone: 'reward',
        title: S.streak + '-day streak',
        lines: [
          S.streak >= 30
            ? 'Thirty days and beyond. Few players reach this floor.'
            : 'Consistency confirmed. The System raises its expectations.',
        ],
      });
    // New personal best streak (only past the first week, and only when it beats a real record).
    if (!info.missed && S.streak > 7 && S.streak === S.best && S.streak > (st.best || 0)) {
      if (!SYS_STREAKS.includes(S.streak) && S.streak % 5 === 0)
        push({ key: 'best-' + S.streak, tone: 'reward', title: 'New record', lines: ['Longest streak yet: ' + S.streak + ' days.'] });
    }
    st.best = Math.max(st.best || 0, S.best);
    // Perfect week (7 days at 100%).
    let perfect = info.total > 0;
    for (let i = 0; i < 7 && perfect; i++) if (S.hist[addDays(info.prev, -i)] !== 100) perfect = false;
    if (perfect && dow(info.prev) === 0)
      push({ key: 'pweek-' + weekKey(info.prev), tone: 'reward', title: 'Perfect week', lines: ['Seven of seven days cleared. Flawless.'] });
  },
  onReconcile() {
    const st = xs('sys');
    // Personal records logged today (lifts etc.).
    const prs = (S.today.prs || []).length;
    if (prs > 0 && prs !== st.prs && S.today.prs[prs - 1])
      sysMsg({
        key: 'pr-' + S.day + '-' + prs,
        tone: 'reward',
        title: 'Personal best',
        lines: ['A new personal record was logged. The System has updated your limits.'],
      });
    st.prs = prs;
    // First all-clear of the day before 9 am.
    if (S.today.bonus && st.lastAll !== S.day) {
      st.lastAll = S.day;
      if (new Date().getHours() < 9)
        sysMsg({ key: 'early-' + S.day, tone: 'reward', title: 'Early clear', lines: ['All dailies cleared before 9 am. Efficient.'] });
    }
  },
  onRender() {
    const st = xs('sys'),
      el = $('xSysFeed');
    if (!el) return;
    el.innerHTML = st.feed.length
      ? st.feed
          .slice(0, 30)
          .map(
            (f) =>
              '<li class="sysf' +
              SYS_TONE[f.tone || 'info'] +
              '"><b>' +
              esc(f.t) +
              '</b>' +
              (f.src ? ' <span class="meta">· ' + esc(f.src) + '</span>' : '') +
              (f.l ? '<div class="meta">' + esc(f.l) + '</div>' : '') +
              '<span class="meta">' +
              esc(f.at) +
              '</span></li>',
          )
          .join('')
      : '<li class="meta">No System messages yet. Keep playing.</li>';
    const m = $('xSysMute');
    if (m) m.checked = !!st.mute;
  },
  actions: {
    xsysmute() {
      const st = xs('sys');
      st.mute = !st.mute;
      save();
      render();
      toast(st.mute ? 'Minor System messages muted. Alerts and rewards still show.' : 'All System messages on.');
    },
  },
});
