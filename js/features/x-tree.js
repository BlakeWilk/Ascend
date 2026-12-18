// Skill trees: a deeper way to spend class skill points (S.csp[cls], the same pool as the flat CSK skills).
// Each class has 3 branches of perk nodes over 4 tiers. A node needs the node above it in its branch and a
// class level per tier. Some nodes have ranks. Only the trees of the class being played (plus Chainbreaker
// when the subclass is on) apply, the same way has() works in rules.js.
// State (S.ext.tree): { r: { cls: { nodeId: rank } }, grace: 'YYYY-MM' | '', lastClear: 'YYYY-MM-DD' | '' }
const XT_TIER_LV = [1, 3, 6, 10];
const XT_RESPEC = 500;
const XT_TAGN = { str: 'Strength', end: 'Endurance', vit: 'Vitality', dis: 'Discipline', for: 'Fortune' };
// Effects: xp (tags or 'all', +v per rank), sess (+v XP on training sessions), gold (+v gold),
// pen (penalty XP loss −v), grace (monthly missed-day guard), clear (+v gold per full-clear day).
// Node: [id, name, tier (0-3), max ranks, effect]
const XT_TREES = {
  fighter: [
    ['Might', [
      ['f_grip', 'Iron grip', 0, 3, { k: 'xp', tags: ['str'], v: 0.04 }],
      ['f_load', 'Progressive load', 1, 2, { k: 'sess', v: 0.08 }],
      ['f_peak', 'Peak form', 2, 1, { k: 'xp', tags: ['str'], v: 0.15 }],
      ['f_unb', 'Unbroken', 3, 1, { k: 'xp', tags: 'all', v: 0.1 }],
    ]],
    ['Guard', [
      ['f_scar', 'Scar tissue', 0, 2, { k: 'pen', v: 0.1 }],
      ['f_brace', 'Brace', 1, 1, { k: 'grace' }],
      ['f_wall', 'Stonewall', 2, 2, { k: 'pen', v: 0.15 }],
    ]],
    ['Spoils', [
      ['f_mess', 'Mess hall', 0, 2, { k: 'xp', tags: ['vit'], v: 0.05 }],
      ['f_bounty', 'Bounty', 1, 2, { k: 'gold', v: 0.04 }],
      ['f_troph', 'Trophy hunter', 2, 1, { k: 'clear', v: 15 }],
    ]],
  ],
  ranger: [
    ['Stride', [
      ['r_lung', 'Open lungs', 0, 3, { k: 'xp', tags: ['end'], v: 0.04 }],
      ['r_tempo', 'Tempo', 1, 2, { k: 'sess', v: 0.08 }],
      ['r_hori', 'Horizon', 2, 1, { k: 'xp', tags: ['end'], v: 0.15 }],
      ['r_tail', 'Tailwind', 3, 1, { k: 'xp', tags: 'all', v: 0.1 }],
    ]],
    ['Trail', [
      ['r_camp', 'Camp craft', 0, 2, { k: 'xp', tags: ['vit'], v: 0.05 }],
      ['r_detour', 'Detour', 1, 1, { k: 'grace' }],
      ['r_cairn', 'Cairn', 2, 2, { k: 'pen', v: 0.15 }],
    ]],
    ['Scout', [
      ['r_forage', 'Forage', 0, 2, { k: 'gold', v: 0.04 }],
      ['r_map', 'Mapmaker', 1, 2, { k: 'xp', tags: ['dis'], v: 0.05 }],
      ['r_cache', 'Supply cache', 2, 1, { k: 'clear', v: 15 }],
    ]],
  ],
  monk: [
    ['Breath', [
      ['m_breath', 'Counted breath', 0, 3, { k: 'xp', tags: ['dis'], v: 0.04 }],
      ['m_quiet', 'Quiet hour', 1, 2, { k: 'xp', tags: ['vit'], v: 0.05 }],
      ['m_lotus', 'Settled root', 2, 1, { k: 'xp', tags: ['dis', 'vit'], v: 0.1 }],
      ['m_sky', 'Clear sky', 3, 1, { k: 'xp', tags: 'all', v: 0.1 }],
    ]],
    ['Vow', [
      ['m_vow', 'Small vow', 0, 2, { k: 'pen', v: 0.1 }],
      ['m_mercy', 'Mercy', 1, 1, { k: 'grace' }],
      ['m_kiln', 'Kiln', 2, 2, { k: 'pen', v: 0.15 }],
    ]],
    ['Alms', [
      ['m_alms', 'Alms bowl', 0, 2, { k: 'gold', v: 0.04 }],
      ['m_flow', 'Flow state', 1, 2, { k: 'sess', v: 0.08 }],
      ['m_offer', 'Offering', 2, 1, { k: 'clear', v: 15 }],
    ]],
  ],
  merchant: [
    ['Ledger', [
      ['c_ledger', 'Clean ledger', 0, 3, { k: 'xp', tags: ['for'], v: 0.04 }],
      ['c_audit', 'Audit', 1, 2, { k: 'sess', v: 0.08 }],
      ['c_moat', 'Moat', 2, 1, { k: 'xp', tags: ['for'], v: 0.15 }],
      ['c_charter', 'Royal charter', 3, 1, { k: 'xp', tags: 'all', v: 0.1 }],
    ]],
    ['Reserve', [
      ['c_hedge', 'Hedge', 0, 2, { k: 'pen', v: 0.1 }],
      ['c_grace', 'Grace period', 1, 1, { k: 'grace' }],
      ['c_vault', 'Vault', 2, 2, { k: 'pen', v: 0.15 }],
    ]],
    ['Trade', [
      ['c_margin', 'Margin', 0, 3, { k: 'gold', v: 0.03 }],
      ['c_deal', 'Dealmaker', 1, 2, { k: 'gold', v: 0.05 }],
      ['c_div', 'Dividend', 2, 1, { k: 'clear', v: 20 }],
    ]],
  ],
  breaker: [
    ['Resolve', [
      ['b_hold', 'Hold the line', 0, 3, { k: 'xp', tags: ['dis'], v: 0.04 }],
      ['b_reset', 'Reset ritual', 1, 2, { k: 'xp', tags: ['vit'], v: 0.05 }],
      ['b_air', 'Free air', 2, 1, { k: 'xp', tags: ['dis'], v: 0.15 }],
      ['b_loose', 'Unshackled', 3, 1, { k: 'xp', tags: 'all', v: 0.1 }],
    ]],
    ['Mend', [
      ['b_soft', 'Soft landing', 0, 2, { k: 'pen', v: 0.1 }],
      ['b_slate', 'Clean slate', 1, 1, { k: 'grace' }],
      ['b_temper', 'Tempered', 2, 2, { k: 'pen', v: 0.15 }],
    ]],
    ['Reward', [
      ['b_coin', 'Kept coin', 0, 2, { k: 'gold', v: 0.04 }],
      ['b_swap', 'Swap habit', 1, 2, { k: 'sess', v: 0.08 }],
      ['b_clean', 'Clean day', 2, 1, { k: 'clear', v: 15 }],
    ]],
  ],
};
// Flatten into node objects: { id, n, tier, max, e, br, col, parent }
const XT_NODES = {};
for (const c in XT_TREES)
  XT_TREES[c].forEach(([bn, list], col) =>
    list.forEach(([id, n, tier, max, e], i) => {
      XT_NODES[id] = { id, n, tier, max, e, cls: c, br: bn, col, parent: i ? list[i - 1][0] : null };
    }),
  );
const xtNodes = (c) => Object.values(XT_NODES).filter((x) => x.cls === c);
const xtPct = (v) => Math.round(v * 100) + '%';
function xtDesc(e, per) {
  const s = per ? ' per rank' : '';
  if (e.k === 'xp')
    return '+' + xtPct(e.v) + ' XP on ' + (e.tags === 'all' ? 'every quest' : e.tags.map((t) => XT_TAGN[t]).join(' and ') + ' quests') + s + '.';
  if (e.k === 'sess') return '+' + xtPct(e.v) + ' XP from training sessions' + s + '.';
  if (e.k === 'gold') return '+' + xtPct(e.v) + ' gold from everything' + s + '.';
  if (e.k === 'pen') return 'Penalty XP loss −' + xtPct(e.v) + s + '.';
  if (e.k === 'grace') return 'Once per calendar month, a single missed day doesn’t break your streak or trigger a penalty. Doesn’t cover several days away.';
  if (e.k === 'clear') return '+' + e.v + ' gold' + s + ' every day you clear all your dailies.';
  return '';
}
function xtRanks(c) {
  const st = xs('tree');
  if (!st.r || typeof st.r !== 'object') st.r = {};
  return st.r[c] || (st.r[c] = {});
}
const xtRank = (c, id) => Math.max(0, Math.floor(+(xtRanks(c)[id] || 0)));
const xtSpent = (c) => xtNodes(c).reduce((a, x) => a + Math.min(x.max, xtRank(c, x.id)), 0);
const xtActiveCls = () => {
  const cc = curCls(),
    a = XT_TREES[cc] ? [cc] : [];
  if (subOn()) a.push('breaker');
  return a;
};
// Active learned nodes with their ranks: [{ x, r }]
function xtActive() {
  const out = [];
  for (const c of xtActiveCls())
    for (const x of xtNodes(c)) {
      const r = Math.min(x.max, xtRank(c, x.id));
      if (r > 0) out.push({ x, r });
    }
  return out;
}
const xtSum = (k, f) => xtActive().reduce((a, { x, r }) => a + (x.e.k === k && (!f || f(x.e)) ? (x.e.v || 0) * r : 0), 0);
// Why a node can't be learned right now (null = it can).
function xtBlock(c, x) {
  const r = xtRank(c, x.id);
  if (r >= x.max) return 'Fully learned.';
  if (x.parent && xtRank(c, x.parent) < 1) return 'Needs ' + XT_NODES[x.parent].n + ' first.';
  const lv = XT_TIER_LV[x.tier];
  if (cxOf(c).lvl < lv) return 'Needs ' + CLASSES[c].n + ' class level ' + lv + '.';
  if ((S.csp[c] || 0) < 1) return 'No ' + CLASSES[c].n + ' skill points left.';
  return null;
}
const xtPrereqOk = (c, x) => (!x.parent || xtRank(c, x.parent) > 0) && cxOf(c).lvl >= XT_TIER_LV[x.tier];
let xtSel = null,
  xtOpen = null,
  xtLast = null;
function xtClasses() {
  const cc = curCls();
  return CLS.filter(
    (c) =>
      XT_TREES[c] &&
      CLASSES[c] &&
      (c === cc ||
        (c === 'breaker' && subOn()) ||
        xtSpent(c) > 0 ||
        (S.cx && S.cx[c] && (S.cx[c].lvl > 1 || S.cx[c].xp > 0))),
  );
}
function xtLearn(c, id) {
  const x = XT_NODES[id];
  if (!x || x.cls !== c || xtBlock(c, x)) return false;
  S.csp[c] = (S.csp[c] || 0) - 1;
  const r = (xtRanks(c)[id] = xtRank(c, id) + 1);
  log('Skill tree: ' + x.n + (x.max > 1 ? ' rank ' + r : ''));
  sysMsg({
    src: 'Skill tree',
    tone: 'reward',
    title: x.n + (x.max > 1 ? ' ' + r + '/' + x.max : '') + ' learned',
    lines: [xtDesc(x.e, false).replace(/ per rank/, '')],
  });
  return true;
}
function xtRespec(c) {
  const n = xtSpent(c);
  if (!n || (S.gold || 0) < XT_RESPEC) return false;
  S.gold -= XT_RESPEC;
  S.csp[c] = (S.csp[c] || 0) + n;
  xs('tree').r[c] = {};
  log('Skill tree reset: ' + CLASSES[c].n + ', ' + n + ' point' + (n === 1 ? '' : 's') + ' refunded');
  return true;
}

const XT = extReg({
  id: 'tree',
  guardName: 'Skill tree',
  init: () => ({ r: {}, grace: '', lastClear: '' }),
  xpMult(tag, sess) {
    return xtSum('xp', (e) => e.tags === 'all' || e.tags.includes(tag)) + (sess ? xtSum('sess') : 0);
  },
  goldMult() {
    return xtSum('gold');
  },
  penMult() {
    return Math.max(0.3, 1 - xtSum('pen'));
  },
  guardMiss(info) {
    if (!info || info.gaps > 0 || !info.total) return false;
    const g = xtActive().find(({ x }) => x.e.k === 'grace');
    if (!g) return false;
    const st = xs('tree'),
      mk = String(info.prev || S.day).slice(0, 7);
    if (st.grace === mk) return false;
    // Let a ready Second wind (weekly core skill) take the hit first, so the monthly charge isn't wasted.
    if (has('wind') && S.windWeek !== weekKey(info.prev)) return false;
    st.grace = mk;
    this.guardName = 'Skill tree: ' + g.x.n;
    this.guardMissMsg = sysMsg({
      defer: true,
      key: 'xtre-grace-' + info.prev,
      src: 'Skill tree',
      tone: 'reward',
      title: g.x.n,
      lines: [
        'Yesterday was left unfinished (' + info.done + ' of ' + info.total + '). ' + g.x.n + ' held your streak at ' + (S.streak + 1) + '. No penalty.',
        'It recharges next month.',
      ],
    }) || { head: 'System', title: g.x.n, lines: [g.x.n + ' held your streak. It recharges next month.'] };
    return true;
  },
  onDayEnd(info) {
    if (info.missed || !info.total) return;
    const st = xs('tree');
    if (st.lastClear && st.lastClear >= info.prev) return;
    const v = Math.round(xtSum('clear'));
    if (v <= 0) return;
    st.lastClear = info.prev;
    S.gold = (S.gold || 0) + v;
    const n = sysMsg({
      defer: true,
      key: 'xtre-clear-' + info.prev,
      src: 'Skill tree',
      tone: 'reward',
      title: 'Clear bonus +' + v + ' gold',
      lines: ['All dailies cleared yesterday. Your tree pays out.'],
    });
    if (n) info.msgs.push(n);
  },
  onRender() {
    const el = $('xTree');
    if (el) el.innerHTML = xtView();
  },
  actions: {
    xtrecls(id) {
      if (XT_TREES[id]) {
        xtSel = id;
        xtOpen = null;
        render();
      }
    },
    xtrenode(id) {
      xtOpen = xtOpen === id ? null : id;
      render();
    },
    xtrelearn(id) {
      const [c, nid] = String(id).split('|');
      if (xtLearn(c, nid)) {
        save();
        render();
      }
    },
    xtrereset(id) {
      if (!XT_TREES[id]) return;
      const n = xtSpent(id);
      if (!n) return;
      notify({
        head: 'System',
        title: 'Reset ' + CLASSES[id].n + ' tree?',
        lines: [
          'All ' + n + ' point' + (n === 1 ? '' : 's') + ' in this tree go back to your ' + CLASSES[id].n + ' pool. Costs ' + XT_RESPEC + ' gold.',
        ],
        acts:
          '<button class="btn ghost" data-a="ok">Cancel</button>' +
          ((S.gold || 0) >= XT_RESPEC
            ? '<button class="btn" data-a="xtrereset2" data-id="' + id + '">Reset · ' + XT_RESPEC + ' gold</button>'
            : '<button class="btn" disabled>Need ' + XT_RESPEC + ' gold</button>'),
      });
    },
    xtrereset2(id) {
      nextNote();
      if (xtRespec(id)) {
        xtOpen = null;
        save();
        render();
        toast('Tree reset. Points refunded.');
      }
    },
  },
});

function xtView() {
  const cl = xtClasses();
  if (!cl.length) return '';
  if (xtLast !== curCls()) {
    xtLast = curCls();
    xtSel = null;
  }
  if (!xtSel || !cl.includes(xtSel)) xtSel = cl.includes(curCls()) ? curCls() : cl[0];
  const c = xtSel,
    pts = S.csp[c] || 0,
    lv = cxOf(c).lvl,
    live = xtActiveCls().includes(c),
    tree = XT_TREES[c];
  const tabs =
    cl.length > 1
      ? '<div class="vcls xtre-cls" role="tablist" aria-label="Skill tree class">' +
        cl
          .map(
            (k) =>
              '<button role="tab" data-a="xtrecls" data-id="' + k + '" aria-selected="' + (k === c) + '">' + esc(CLASSES[k].n) + '</button>',
          )
          .join('') +
        '</div>'
      : '';
  const nodes = tree
    .map(([bn, list], col) =>
      '<div class="xtre-hd" style="grid-column:' + (col + 1) + '">' + esc(bn) + '</div>' +
      list
        .map(([id]) => {
          const x = XT_NODES[id],
            r = Math.min(x.max, xtRank(c, id)),
            st = r >= x.max ? 'full' : r > 0 ? 'own' : xtPrereqOk(c, x) ? 'open' : 'lock',
            pips = '<span class="xtre-pips" aria-hidden="true">' + Array.from({ length: x.max }, (_, i) => '<i' + (i < r ? ' class="on"' : '') + '></i>').join('') + '</span>';
          return (
            '<button class="xtre-n ' + st + (x.parent ? ' kid' : '') + (xtOpen === id ? ' sel' : '') +
            '" style="grid-column:' + (col + 1) + ';grid-row:' + (x.tier + 2) +
            '" data-a="xtrenode" data-id="' + id + '" aria-expanded="' + (xtOpen === id) +
            '" aria-label="' + esc(x.n) + ', rank ' + r + ' of ' + x.max + (st === 'lock' ? ', locked' : '') + '">' +
            '<b>' + esc(x.n) + '</b>' + pips +
            (st === 'lock' && lv < XT_TIER_LV[x.tier] ? '<span class="xtre-lv">Lv ' + XT_TIER_LV[x.tier] + '</span>' : '') +
            '</button>'
          );
        })
        .join(''),
    )
    .join('');
  let det = '';
  const ox = xtOpen && XT_NODES[xtOpen];
  if (ox && ox.cls === c) {
    const r = Math.min(ox.max, xtRank(c, ox.id)),
      why = xtBlock(c, ox);
    det =
      '<div class="xtre-det" role="region" aria-label="' + esc(ox.n) + '">' +
      '<div class="ch" style="margin:0"><b>' + esc(ox.n) + '</b><span>' + esc(ox.br) + ' · tier ' + (ox.tier + 1) + ' · class Lv ' + XT_TIER_LV[ox.tier] + '</span></div>' +
      '<div class="hint" style="margin:4px 0">' + esc(xtDesc(ox.e, ox.max > 1)) + '</div>' +
      '<div class="meta">Rank ' + r + ' of ' + ox.max + ' · 1 point per rank' +
      (ox.parent ? ' · needs ' + esc(XT_NODES[ox.parent].n) : '') + '</div>' +
      (why
        ? '<div class="meta xtre-why">' + esc(why) + '</div>'
        : '<button class="btn" style="margin-top:8px;width:100%" data-a="xtrelearn" data-id="' + c + '|' + ox.id + '">Learn' + (ox.max > 1 ? ' rank ' + (r + 1) : '') + ' · 1 point</button>') +
      '</div>';
  }
  const act = xtActive();
  const summ = act.length
    ? '<ul class="xtre-act">' +
      act
        .map(({ x, r }) => {
          const e = x.e,
            tot = e.v ? Object.assign({}, e, { v: e.v * r }) : e;
          const gs = e.k === 'grace' ? (xs('tree').grace === String(S.day).slice(0, 7) ? ' Used this month.' : ' Ready.') : '';
          return '<li><b>' + esc(x.n) + (x.max > 1 ? ' ' + r + '/' + x.max : '') + '</b> <span class="meta">· ' + esc(xtDesc(tot, false) + gs) + '</span></li>';
        })
        .join('') +
      '</ul>'
    : '<p class="meta" style="margin:4px 0 0">No tree perks active yet.</p>';
  const spent = xtSpent(c);
  return (
    '<div class="stat xtre">' +
    '<div class="ch" style="margin:0 0 8px"><b>Skill tree</b><span>' + pts + ' ' + esc(CLASSES[c].n) + ' point' + (pts === 1 ? '' : 's') + ' · class Lv ' + lv + '</span></div>' +
    tabs +
    (live ? '' : '<p class="note" style="margin:0 0 8px">You’re not playing ' + esc(CLASSES[c].n) + ' right now, so these perks are dormant.</p>') +
    '<p class="hint" style="margin:0 0 8px">Uses the same points as the skills below. Tap a node for details.</p>' +
    '<div class="xtre-grid" style="grid-template-columns:repeat(' + tree.length + ',minmax(0,1fr))">' + nodes + '</div>' +
    det +
    '<h4 class="xtre-h">Active perks</h4>' + summ +
    (spent
      ? '<div class="row" style="margin-top:10px"><button class="ghost" data-a="xtrereset" data-id="' + c + '">Reset ' + esc(CLASSES[c].n) + ' tree · ' + XT_RESPEC + ' gold</button></div>'
      : '') +
    '</div>'
  );
}
