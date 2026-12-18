// Extension layer: lets feature modules (system messages, hidden quests, dungeons, summons,
// skill trees, leaderboard, party) plug into the game without editing the core files.
// Loaded right after js/ui/notices.js, so S, notify(), log(), save() and the date helpers exist.
//
// A module calls extReg({ id, init, ...hooks }). Hooks (all optional, all wrapped in try/catch):
//   init()                     -> default state object, stored at S.ext[id] (see xs(id))
//   onDayEnd(info)             -> called in rollover() after yesterday is scored, before notices show.
//                                 info = { prev, today, done, total, missed, gaps, streak, msgs }
//                                 Push notice objects into info.msgs to show them with the rollover batch.
//   onReconcile()              -> called after every quest change is scored (commit/reconcile)
//   onRender()                 -> called at the end of render(); draw into your own container
//   actions: { name(id, n, el) } -> handles taps on [data-a="name"]; return value ignored
//   xpMult(tag, isSession)     -> extra XP multiplier, added to the base (0.1 means +10%)
//   goldMult()                 -> extra gold multiplier, added (0.1 means +10%)
//   penMult()                  -> multiplier on penalty XP loss (0.8 means 20% smaller)
//   guardMiss(info)            -> return true to protect the streak and skip the penalty for a missed day.
//                                 The first module that returns true wins. info = { prev, done, total, gaps }
//   guardMissMsg               -> optional notice shown when that module protected the streak
const EXT = { mods: [] };
function extReg(m) {
  EXT.mods.push(m);
  return m;
}
function xs(id) {
  if (!S.ext || typeof S.ext !== 'object') S.ext = {};
  if (!S.ext[id]) {
    const m = EXT.mods.find((x) => x.id === id);
    S.ext[id] = m && m.init ? m.init() : {};
  }
  return S.ext[id];
}
function extCall(hook, ...args) {
  for (const m of EXT.mods)
    if (typeof m[hook] === 'function')
      try {
        m[hook](...args);
      } catch (e) {
        logErr(m.id + '.' + hook + ': ' + (e && e.message));
      }
}
function extSum(hook, base, ...args) {
  let v = base;
  for (const m of EXT.mods)
    if (typeof m[hook] === 'function')
      try {
        const r = +m[hook](...args);
        if (isFinite(r)) v += r;
      } catch (e) {
        logErr(m.id + '.' + hook + ': ' + (e && e.message));
      }
  return v;
}
function extProd(hook, ...args) {
  let v = 1;
  for (const m of EXT.mods)
    if (typeof m[hook] === 'function')
      try {
        const r = +m[hook](...args);
        if (isFinite(r) && r >= 0) v *= r;
      } catch (e) {
        logErr(m.id + '.' + hook + ': ' + (e && e.message));
      }
  return v;
}
function extGuard(info) {
  for (const m of EXT.mods)
    if (typeof m.guardMiss === 'function')
      try {
        if (m.guardMiss(info)) return m;
      } catch (e) {
        logErr(m.id + '.guardMiss: ' + (e && e.message));
      }
  return null;
}
// Returns true when a module handled the tap.
function extAction(a, id, n, el) {
  for (const m of EXT.mods)
    if (m.actions && typeof m.actions[a] === 'function') {
      try {
        m.actions[a](id, n, el);
      } catch (e) {
        logErr(m.id + '.' + a + ': ' + (e && e.message));
      }
      return true;
    }
  return false;
}
