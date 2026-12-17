// Game data: classes, quests, plans, exercises, items, titles and penalties.
const KEY = 'ascend-v2',
  OLD = 'ascend-v1';
const TAG = { str: 'Strength', end: 'Endurance', vit: 'Vitality', dis: 'Discipline', for: 'Fortune' };
const AB = { str: 'STR', end: 'END', vit: 'VIT', dis: 'DIS', for: 'FOR' };
const LET = 'EDCBAS';
const grade = (v) => (v >= 80 ? 'S' : v >= 60 ? 'A' : v >= 45 ? 'B' : v >= 30 ? 'C' : v >= 15 ? 'D' : 'E');
const GC = { E: '#8b97b5', D: '#4fd1c5', C: '#5fb4ff', B: '#a98bff', A: '#ff9a4d', S: '#ff4357' };
const RANKS = [
  ['E', 1],
  ['D', 10],
  ['C', 20],
  ['B', 35],
  ['A', 50],
  ['S', 75],
];
const rankOf = (l) => {
  let r = 'E';
  for (const [x, n] of RANKS) if (l >= n) r = x;
  return r;
};
const GREW = { E: [300, 100], D: [600, 200], C: [1200, 400], B: [2500, 800], A: [5000, 1500], S: [10000, 3000] };
const CLASSES = {
  fighter: { n: 'Fighter', d: '+20% XP from strength training', m: { str: 0.2 } },
  ranger: { n: 'Ranger', d: '+20% XP from cardio and steps', m: { end: 0.2 } },
  monk: { n: 'Monk', d: '+15% XP from recovery and discipline', m: { vit: 0.15, dis: 0.15 } },
  merchant: { n: 'Merchant', d: '+20% XP from money quests, +10% gold', m: { for: 0.2, gold: 0.1 } },
  breaker: { n: 'Chainbreaker', d: '+20% Discipline XP, +10% Vitality XP', m: { dis: 0.2, vit: 0.1 }, sub: true },
};
const JOBS = {
  fighter: ['Fighter', 'Warrior', 'Gladiator', 'Warlord', 'Titan'],
  ranger: ['Ranger', 'Pathfinder', 'Strider', 'Stormrunner', 'Windwalker'],
  monk: ['Monk', 'Disciple', 'Ascetic', 'Grandmaster', 'Enlightened'],
  merchant: ['Merchant', 'Trader', 'Financier', 'Magnate', 'Tycoon'],
  breaker: ['Chainbreaker', 'Unbound', 'Ironwill', 'Liberator', 'Unchained'],
};
const PROMO = [10, 25, 45, 70];
const CLS = ['fighter', 'ranger', 'monk', 'merchant', 'breaker'];
const MAIN = CLS.filter((c) => c !== 'breaker');
const subOn = () => !!(S && S.sub && S.sub.breaker);
const FOCUS = {
  fighter: 'Strength and size: lifting on a full bodybuilding split, zone 2 cardio and a calorie target.',
  ranger: 'Endurance: 3 runs a week (easy, intervals, long), a long walk, daily stretching and 2,000 more steps a day.',
  monk: 'Recovery and discipline: yoga and mobility flows, long walks, daily meditation and a journal, a set bedtime and 30 minutes more sleep.',
  merchant:
    'Money: 3 money sessions a week (review, cut costs, earn), a spending log, daily income work and a 24-hour rule on impulse buys.',
  breaker:
    'Subclass: break the habits that hold you, beat urges, build replacement habits and check in on your triggers every evening. Runs alongside any main class.',
};
const classOn = (date) => {
  const a = S.active;
  return a && CLASSES[a.cls] && !CLASSES[a.cls].sub && date >= a.from && date <= a.until ? a.cls : S.cls;
};
const curCls = () => classOn(S.day);
const tierOf = (c) => (S.tiers && S.tiers[c]) || 0;
const cxOf = (c) => S.cx[c] || (S.cx[c] = { lvl: 1, xp: 0 });
const jobOf = (c) => (JOBS[c] ? JOBS[c][tierOf(c)] : 'No class');
const jobName = () => jobOf(S.cls);
const DQ = [
  'steps',
  'water',
  'protein',
  'cal',
  'sleep',
  'bed',
  'spend',
  'cardio',
  'stretch',
  'meditate',
  'journal',
  'income',
  'impulse',
  'clean',
  'replace',
  'checkin',
];
const DQN = {
  steps: 'Steps',
  water: 'Water',
  protein: 'Protein',
  cal: 'Calories',
  sleep: 'Sleep',
  bed: 'Bedtime',
  spend: 'Spending log',
  cardio: 'Zone 2 cardio (gym lifters)',
  stretch: 'Daily stretch',
  meditate: 'Meditation',
  journal: 'Journal',
  income: 'Income work',
  impulse: '24-hour rule on wants',
  clean: 'Stay free (each quit)',
  replace: 'Replacement habit',
  checkin: 'Evening check-in',
};
const QOWN = {
  steps: 'core',
  water: 'core',
  protein: 'core',
  sleep: 'core',
  cal: 'fighter',
  cardio: 'fighter',
  stretch: 'ranger',
  meditate: 'monk',
  journal: 'monk',
  bed: 'monk',
  spend: 'merchant',
  income: 'merchant',
  impulse: 'merchant',
  clean: 'breaker',
  replace: 'breaker',
  checkin: 'breaker',
};
const CDEF = Object.fromEntries(CLS.map((c) => [c, DQ.filter((k) => QOWN[k] === 'core' || QOWN[k] === c)]));
const LABN = (c) =>
  c === 'core' ? 'Core' : c === 'tutorial' ? 'Tutorial' : c === 'all' ? 'Custom' : CLASSES[c] ? CLASSES[c].n : 'Custom';
const LABC = (c) => (c === 'core' ? '#C9D3E6' : CLASSES[c] ? CCOL[c] : '#C9D3E6');
const qTag = (c) => '<span class="qtag" style="--c:' + LABC(c) + '">' + LABN(c) + '</span>';
const qOn = (c, id) => {
  const o = S.qset && S.qset[c];
  if (QOWN[id] === 'breaker') {
    if (!subOn()) return false;
    return o && o[id] != null ? o[id] : true;
  }
  return o && o[id] != null ? o[id] : (CDEF[c] || CDEF.fighter).includes(id);
};
const ASSESS = {
  fighter: 'Weekly test: weigh in, and log a lift max if you tested one',
  ranger: 'Weekly test: time a mile or a 5K, and weigh in',
  monk: 'Weekly test: weigh in and look back at your sleep',
  merchant: 'Weekly test: log your savings and debt balances',
  breaker: 'Weekly test: weigh in and look back at your clean days and triggers',
};
const MULTI = [
  [150, 'S'],
  [100, 'A'],
  [60, 'B'],
  [30, 'C'],
  [10, 'D'],
  [0, 'E'],
];
const CSK = {
  fighter: [
    { id: 'iron', n: 'Iron body', lv: 3, d: 'Penalty XP losses are halved.' },
    { id: 'hard', n: 'Battle hardened', lv: 5, d: '+25% XP from training sessions.' },
    {
      id: 'wind',
      n: 'Second wind',
      lv: 8,
      d: 'Once a week, a missed day doesn’t break your streak or trigger a penalty.',
    },
    { id: 'over', n: 'Overdrive', lv: 12, d: 'All-clear bonus doubled.' },
  ],
  ranger: [
    { id: 'mom', n: 'Momentum', lv: 3, d: '+2% XP for every day of your current streak, up to +30%.' },
    { id: 'pace', n: 'Pathfinder’s pace', lv: 5, d: '+25% XP from Endurance quests.' },
    {
      id: 'wind',
      n: 'Second wind',
      lv: 8,
      d: 'Once a week, a missed day doesn’t break your streak or trigger a penalty.',
    },
    { id: 'long', n: 'Long road', lv: 12, d: 'Gate rewards +50%.' },
  ],
  monk: [
    { id: 'still', n: 'Still mind', lv: 3, d: '+25% XP from Discipline quests.' },
    { id: 'iron', n: 'Iron body', lv: 5, d: 'Penalty XP losses are halved.' },
    {
      id: 'wind',
      n: 'Second wind',
      lv: 8,
      d: 'Once a week, a missed day doesn’t break your streak or trigger a penalty.',
    },
    { id: 'over', n: 'Overdrive', lv: 12, d: 'All-clear bonus doubled.' },
  ],
  breaker: [
    { id: 'surf', n: 'Urge surfer', lv: 3, d: '+50% XP for every urge you beat.' },
    { id: 'phoenix', n: 'Phoenix', lv: 5, d: 'Double XP from staying free on your first 3 days after a slip.' },
    {
      id: 'wind',
      n: 'Second wind',
      lv: 8,
      d: 'Once a week, a missed day doesn’t break your streak or trigger a penalty.',
    },
    { id: 'iron', n: 'Iron body', lv: 12, d: 'Penalty XP losses are halved.' },
  ],
  merchant: [
    { id: 'comp', n: 'Compound interest', lv: 3, d: '+15% gold from everything.' },
    { id: 'sense', n: 'Treasure sense', lv: 5, d: '+25% XP from Fortune quests.' },
    { id: 'haggle', n: 'Haggler', lv: 8, d: 'Shop items cost 25% less.' },
    { id: 'dom', n: 'Dominion', lv: 12, d: 'Gate rewards +50%.' },
  ],
};
const TITLES = {
  awakened: {
    n: 'Awakened',
    d: '+5% XP on every quest',
    m: { str: 0.05, end: 0.05, vit: 0.05, dis: 0.05, for: 0.05 },
    how: 'Clear the First Steps tutorial gate',
  },
  iron: { n: 'Iron initiate', d: '+10% Strength XP', m: { str: 0.1 }, how: 'Clear Iron Initiation', cls: 'fighter' },
  plated: {
    n: 'Plate breaker',
    d: '+10% Strength XP and +5% gold',
    m: { str: 0.1, gold: 0.05 },
    how: 'Clear Plate Milestones',
    cls: 'fighter',
  },
  full: { n: 'Full block', d: '+10% Strength XP', m: { str: 0.1 }, how: 'Clear Full Block', cls: 'fighter' },
  unbroken: { n: 'Unbroken', d: '+5% all XP', m: { all: 0.05 }, how: 'Clear the B-rank Fighter gate', cls: 'fighter' },
  standard: {
    n: 'Standard bearer',
    d: '+5% all XP and +5% gold',
    m: { all: 0.05, gold: 0.05 },
    how: 'Clear Strength Standards',
    cls: 'fighter',
  },
  stride: { n: 'First strides', d: '+5% Endurance XP', m: { end: 0.05 }, how: 'Clear First Strides', cls: 'ranger' },
  road: { n: 'Road warden', d: '+10% Endurance XP', m: { end: 0.1 }, how: 'Clear Road Warden', cls: 'ranger' },
  fivek: { n: 'Five K runner', d: '+10% Endurance XP', m: { end: 0.1 }, how: 'Clear Five K', cls: 'ranger' },
  legion: { n: 'Step legion', d: '+10% gold', m: { gold: 0.1 }, how: 'Clear Step Legion', cls: 'ranger' },
  sub7: { n: 'Sub-seven', d: '+5% all XP', m: { all: 0.05 }, how: 'Clear Sub-Seven', cls: 'ranger' },
  still: { n: 'Still water', d: '+10% Discipline XP', m: { dis: 0.1 }, how: 'Clear Still Mind', cls: 'monk' },
  night: { n: 'Night watch', d: '+10% Vitality XP', m: { vit: 0.1 }, how: 'Clear Night Watch', cls: 'monk' },
  forged: { n: 'Forged', d: '+10% Vitality XP', m: { vit: 0.1 }, how: 'Clear Body Forge', cls: 'monk' },
  vow: { n: 'Iron vow', d: 'Penalty losses halved', m: { pen: 1 }, how: 'Clear Iron Vow', cls: 'monk' },
  enl: { n: 'Enlightened one', d: '+5% all XP', m: { all: 0.05 }, how: 'Clear Enlightenment', cls: 'monk' },
  book: { n: 'Bookkeeper', d: '+10% gold', m: { gold: 0.1 }, how: 'Clear Gate of Ledgers', cls: 'merchant' },
  saver: { n: 'Saver', d: '+10% Fortune XP', m: { for: 0.1 }, how: 'Clear Starter Fund', cls: 'merchant' },
  slayer: { n: 'Debt slayer', d: '+10% gold', m: { gold: 0.1 }, how: 'Clear Debt Slayer', cls: 'merchant' },
  earner: { n: 'Earner', d: '+10% Fortune XP', m: { for: 0.1 }, how: 'Clear Side Hustle', cls: 'merchant' },
  fort: { n: 'Fortified', d: 'Penalty losses halved', m: { pen: 1 }, how: 'Clear Fortress', cls: 'merchant' },
  treas: { n: 'Treasurer', d: '+20% gold', m: { gold: 0.2 }, how: 'Clear Iron Budget', cls: 'merchant' },
  steady: { n: 'Steady', d: '+10% Discipline XP', m: { dis: 0.1 }, how: 'Reach a 7-day streak', cls: 'all' },
  link: { n: 'Link breaker', d: '+10% Discipline XP', m: { dis: 0.1 }, how: 'Clear First Link', cls: 'breaker' },
  hunter: { n: 'Urge hunter', d: '+10% Discipline XP', m: { dis: 0.1 }, how: 'Clear Urge Hunter', cls: 'breaker' },
  ironclad: { n: 'Ironclad', d: 'Penalty losses halved', m: { pen: 1 }, how: 'Clear Thirty Days Free', cls: 'breaker' },
  newpath: { n: 'New path', d: '+10% Vitality XP', m: { vit: 0.1 }, how: 'Clear New Path', cls: 'breaker' },
  unchained: {
    n: 'Unchained',
    d: '+5% all XP and +5% gold',
    m: { all: 0.05, gold: 0.05 },
    how: 'Clear Unchained',
    cls: 'breaker',
  },
  unshackled: {
    n: 'Unshackled',
    d: '+10% Discipline XP',
    m: { dis: 0.1 },
    how: 'Stay free of a habit for 7 days',
    cls: 'all',
  },
  ironwill: {
    n: 'Iron will',
    d: '+10% Vitality XP',
    m: { vit: 0.1 },
    how: 'Stay free of a habit for 30 days',
    cls: 'all',
  },
  free90: { n: 'Free', d: '+5% all XP', m: { all: 0.05 }, how: 'Stay free of a habit for 90 days', cls: 'all' },
  relent: { n: 'Relentless', d: '+5% all XP', m: { all: 0.05 }, how: 'Reach a 30-day streak', cls: 'all' },
};

const X = {
  bench: {
    n: 'Barbell bench press',
    lo: 6,
    hi: 8,
    rest: '2–3 min',
    inc: 5,
    base: 'bench',
    pct: 0.75,
    main: 'bench',
    cue: 'Shoulder blades pinned, bar to lower chest, feet driving into the floor.',
  },
  incdb: {
    n: 'Incline dumbbell press (per hand)',
    lo: 8,
    hi: 10,
    rest: '2 min',
    inc: 5,
    base: 'bench',
    pct: 0.28,
    cue: '30° bench, elbows about 45° from your sides.',
  },
  ohp: {
    n: 'Standing overhead press',
    lo: 6,
    hi: 8,
    rest: '2–3 min',
    inc: 5,
    base: 'ohp',
    pct: 0.75,
    main: 'ohp',
    cue: 'Squeeze glutes, press straight up, head through at the top.',
  },
  dbsp: {
    n: 'Seated dumbbell shoulder press (per hand)',
    lo: 8,
    hi: 10,
    rest: '2 min',
    inc: 5,
    base: 'ohp',
    pct: 0.33,
    cue: 'Lower to ear level, don’t flare the ribs.',
  },
  incbb: {
    n: 'Incline barbell or Smith press',
    lo: 8,
    hi: 10,
    rest: '2 min',
    inc: 5,
    base: 'bench',
    pct: 0.6,
    cue: 'Bar to upper chest, 2-second lowering.',
  },
  mchest: {
    n: 'Machine chest press',
    lo: 10,
    hi: 12,
    rest: '90 s',
    inc: 10,
    cue: 'Controlled 2-second lowering, full stretch.',
  },
  fly: {
    n: 'Cable fly or pec deck',
    lo: 12,
    hi: 15,
    rest: '60–90 s',
    inc: 5,
    cue: 'Big stretch, squeeze 1 s at the middle.',
  },
  lat: {
    n: 'Cable lateral raise',
    lo: 12,
    hi: 15,
    rest: '60–90 s',
    inc: 2.5,
    cue: 'Lead with the elbow, stop at shoulder height.',
  },
  dblat: {
    n: 'Dumbbell lateral raise (per hand)',
    lo: 12,
    hi: 15,
    rest: '60–90 s',
    inc: 5,
    cue: 'Slight forward lean, no swinging.',
  },
  rdelt: {
    n: 'Rear-delt fly (machine or cable)',
    lo: 15,
    hi: 20,
    rest: '60 s',
    inc: 5,
    cue: 'Arms wide, lead with the pinkies.',
  },
  face: { n: 'Face pull', lo: 15, hi: 20, rest: '60 s', inc: 5, cue: 'Pull to your forehead, thumbs back.' },
  push: {
    n: 'Rope triceps pushdown',
    lo: 10,
    hi: 12,
    rest: '60–90 s',
    inc: 5,
    cue: 'Elbows pinned, spread the rope at the bottom.',
  },
  ohtri: {
    n: 'Overhead cable triceps extension',
    lo: 12,
    hi: 15,
    rest: '60–90 s',
    inc: 5,
    cue: 'Full stretch behind the head.',
  },
  skull: {
    n: 'EZ-bar skull crusher',
    lo: 8,
    hi: 10,
    rest: '90 s',
    inc: 5,
    cue: 'Lower toward the forehead, upper arms still.',
  },
  dips: {
    n: 'Dips (add weight once easy)',
    lo: 8,
    hi: 12,
    rest: '90 s',
    inc: 5,
    bw: 1,
    cue: 'Slight forward lean, shoulders down.',
  },
  pull: {
    n: 'Pull-ups or lat pulldown',
    lo: 8,
    hi: 10,
    rest: '2 min',
    inc: 5,
    cue: 'Drive elbows down to your back pockets.',
  },
  wlat: {
    n: 'Wide-grip lat pulldown',
    lo: 10,
    hi: 12,
    rest: '90 s',
    inc: 5,
    cue: 'Chest up, pull to the upper chest.',
  },
  row: {
    n: 'Barbell row',
    lo: 6,
    hi: 8,
    rest: '2–3 min',
    inc: 5,
    base: 'bench',
    pct: 0.65,
    cue: 'Hinge to about 45°, pull to the belly button.',
  },
  crow: {
    n: 'Seated cable row',
    lo: 10,
    hi: 12,
    rest: '90 s',
    inc: 5,
    cue: 'Squeeze the shoulder blades, no rocking.',
  },
  csrow: {
    n: 'Chest-supported dumbbell row (per hand)',
    lo: 10,
    hi: 12,
    rest: '90 s',
    inc: 5,
    cue: 'Chest on the bench, pull toward the hip.',
  },
  sapd: {
    n: 'Straight-arm cable pulldown',
    lo: 12,
    hi: 15,
    rest: '60 s',
    inc: 5,
    cue: 'Arms long, feel it in the lats.',
  },
  curl: { n: 'Barbell or EZ-bar curl', lo: 8, hi: 10, rest: '90 s', inc: 5, cue: 'Elbows still, 2-second lowering.' },
  icurl: {
    n: 'Incline dumbbell curl (per hand)',
    lo: 10,
    hi: 12,
    rest: '60–90 s',
    inc: 5,
    cue: 'Let the arms hang behind you for the stretch.',
  },
  hammer: { n: 'Hammer curl (per hand)', lo: 10, hi: 12, rest: '60–90 s', inc: 5, cue: 'Neutral grip, no swinging.' },
  preach: { n: 'EZ-bar preacher curl', lo: 10, hi: 12, rest: '60–90 s', inc: 5, cue: 'Full extension at the bottom.' },
  ccurl: { n: 'Cable curl', lo: 12, hi: 15, rest: '60 s', inc: 5, cue: 'Squeeze hard at the top.' },
  squat: {
    n: 'Barbell back squat',
    lo: 6,
    hi: 8,
    rest: '3 min',
    inc: 10,
    base: 'squat',
    pct: 0.75,
    main: 'squat',
    cue: 'Brace hard, hips and knees bend together, depth at or below parallel.',
  },
  dead: {
    n: 'Conventional deadlift',
    lo: 4,
    hi: 6,
    rest: '3 min',
    inc: 10,
    base: 'dead',
    pct: 0.8,
    main: 'dead',
    cue: 'Bar over mid-foot, lats tight, push the floor away.',
  },
  rdl: {
    n: 'Romanian deadlift',
    lo: 8,
    hi: 10,
    rest: '2 min',
    inc: 10,
    base: 'dead',
    pct: 0.55,
    cue: 'Soft knees, push the hips back until the hamstrings stretch.',
  },
  lp: {
    n: 'Leg press',
    lo: 10,
    hi: 12,
    rest: '2 min',
    inc: 20,
    base: 'squat',
    pct: 1.4,
    cue: 'Lower until your hips start to curl; don’t lock the knees.',
  },
  hack: {
    n: 'Hack squat (or leg press)',
    lo: 8,
    hi: 10,
    rest: '2 min',
    inc: 10,
    base: 'squat',
    pct: 0.8,
    cue: 'Deep and controlled.',
  },
  bss: {
    n: 'Bulgarian split squat (per hand)',
    lo: 8,
    hi: 10,
    rest: '90 s',
    inc: 5,
    base: 'squat',
    pct: 0.15,
    cue: 'Reps are per leg. Long stride, torso slightly forward.',
  },
  hip: {
    n: 'Barbell hip thrust',
    lo: 8,
    hi: 10,
    rest: '2 min',
    inc: 10,
    base: 'squat',
    pct: 0.8,
    cue: 'Chin tucked, squeeze 1 s at the top.',
  },
  lcurl: { n: 'Lying leg curl', lo: 10, hi: 12, rest: '90 s', inc: 5, cue: 'Hips pressed down, 2-second lowering.' },
  scurl: { n: 'Seated leg curl', lo: 12, hi: 15, rest: '90 s', inc: 5, cue: 'Lean forward for a bigger stretch.' },
  lext: { n: 'Leg extension', lo: 12, hi: 15, rest: '60–90 s', inc: 5, cue: 'Pause 1 s at the top.' },
  calf: {
    n: 'Standing calf raise',
    lo: 10,
    hi: 12,
    rest: '60 s',
    inc: 10,
    cue: 'Full stretch at the bottom, 1 s pause.',
  },
  scalf: { n: 'Seated calf raise', lo: 12, hi: 15, rest: '60 s', inc: 10, cue: 'Slow, full range.' },
  hlr: { n: 'Hanging leg raise', lo: 10, hi: 15, rest: '60 s', inc: 0, bw: 1, cue: 'Curl the pelvis up, no swinging.' },
  crunch: { n: 'Cable crunch', lo: 12, hi: 15, rest: '60 s', inc: 5, cue: 'Round the spine, hips stay still.' },
};
Object.assign(X, {
  dbbench: {
    n: 'Dumbbell bench press (per hand)',
    lo: 8,
    hi: 10,
    rest: '2 min',
    inc: 5,
    base: 'bench',
    pct: 0.32,
    cue: 'Lower to chest level, press up and slightly in.',
  },
  mshould: {
    n: 'Machine shoulder press',
    lo: 8,
    hi: 12,
    rest: '90 s',
    inc: 10,
    base: 'ohp',
    pct: 0.6,
    cue: 'Handles start at ear level, don’t lock out hard.',
  },
  tbar: {
    n: 'T-bar row',
    lo: 8,
    hi: 10,
    rest: '2 min',
    inc: 10,
    base: 'bench',
    pct: 0.55,
    cue: 'Chest up, pull the handle to your sternum.',
  },
  smsq: {
    n: 'Smith machine squat',
    lo: 8,
    hi: 10,
    rest: '2 min',
    inc: 10,
    base: 'squat',
    pct: 0.7,
    cue: 'Feet slightly forward, sit straight down.',
  },
  lunge: {
    n: 'Walking lunge (per hand)',
    lo: 10,
    hi: 12,
    rest: '90 s',
    inc: 5,
    base: 'squat',
    pct: 0.12,
    cue: 'Reps are per leg. Long steps, back knee near the floor.',
  },
  trap: {
    n: 'Trap-bar deadlift',
    lo: 5,
    hi: 8,
    rest: '3 min',
    inc: 10,
    base: 'dead',
    pct: 0.75,
    cue: 'Stand in the middle, push the floor away, chest proud.',
  },
});
const MUS = {
  bench: 'Chest',
  incdb: 'Chest',
  incbb: 'Chest',
  mchest: 'Chest',
  fly: 'Chest',
  dbbench: 'Chest',
  dips: 'Triceps',
  ohp: 'Shoulders',
  dbsp: 'Shoulders',
  mshould: 'Shoulders',
  lat: 'Shoulders',
  dblat: 'Shoulders',
  rdelt: 'Shoulders',
  face: 'Shoulders',
  push: 'Triceps',
  ohtri: 'Triceps',
  skull: 'Triceps',
  pull: 'Back',
  wlat: 'Back',
  row: 'Back',
  crow: 'Back',
  csrow: 'Back',
  sapd: 'Back',
  tbar: 'Back',
  curl: 'Biceps',
  icurl: 'Biceps',
  hammer: 'Biceps',
  preach: 'Biceps',
  ccurl: 'Biceps',
  squat: 'Quads',
  hack: 'Quads',
  lp: 'Quads',
  lext: 'Quads',
  smsq: 'Quads',
  bss: 'Quads',
  lunge: 'Quads',
  dead: 'Hamstrings',
  trap: 'Hamstrings',
  rdl: 'Hamstrings',
  lcurl: 'Hamstrings',
  scurl: 'Hamstrings',
  hip: 'Glutes',
  calf: 'Calves',
  scalf: 'Calves',
  hlr: 'Abs',
  crunch: 'Abs',
};
const MUSO = ['Chest', 'Back', 'Shoulders', 'Biceps', 'Triceps', 'Quads', 'Hamstrings', 'Glutes', 'Calves', 'Abs'];
const BAR = new Set(['bench', 'ohp', 'row', 'squat', 'dead', 'rdl', 'incbb', 'hip']);
const ALT = {
  bench: ['dbbench', 'mchest'],
  dbbench: ['bench', 'mchest'],
  incdb: ['incbb', 'mchest'],
  incbb: ['incdb', 'mchest'],
  mchest: ['dbbench', 'incdb'],
  fly: ['mchest', 'dbbench'],
  ohp: ['dbsp', 'mshould'],
  dbsp: ['ohp', 'mshould'],
  mshould: ['dbsp', 'ohp'],
  lat: ['dblat'],
  dblat: ['lat'],
  rdelt: ['face'],
  face: ['rdelt'],
  push: ['ohtri', 'skull'],
  ohtri: ['push', 'skull'],
  skull: ['ohtri', 'push'],
  dips: ['push', 'mchest'],
  pull: ['wlat', 'sapd'],
  wlat: ['pull', 'sapd'],
  row: ['tbar', 'csrow', 'crow'],
  tbar: ['row', 'csrow'],
  crow: ['csrow', 'tbar'],
  csrow: ['crow', 'tbar'],
  sapd: ['wlat', 'pull'],
  curl: ['hammer', 'ccurl', 'preach'],
  icurl: ['ccurl', 'hammer'],
  hammer: ['curl', 'ccurl'],
  preach: ['curl', 'ccurl'],
  ccurl: ['curl', 'preach'],
  squat: ['smsq', 'hack', 'lp'],
  smsq: ['squat', 'hack'],
  hack: ['lp', 'smsq'],
  lp: ['hack', 'smsq'],
  bss: ['lunge', 'lp'],
  lunge: ['bss', 'lp'],
  dead: ['trap', 'rdl'],
  trap: ['dead', 'rdl'],
  rdl: ['dead', 'lcurl'],
  hip: ['rdl', 'lunge'],
  lcurl: ['scurl'],
  scurl: ['lcurl'],
  lext: ['lp', 'bss'],
  calf: ['scalf'],
  scalf: ['calf'],
  hlr: ['crunch'],
  crunch: ['hlr'],
};
const PLATES = [45, 35, 25, 10, 5, 2.5];
function plates(w) {
  let s = (w - 45) / 2;
  if (!(w >= 45)) return null;
  if (s < 0.01) return 'empty bar';
  const o = [];
  for (const p of PLATES)
    while (s >= p - 1e-9) {
      o.push(p);
      s -= p;
    }
  return o.join(' + ') + ' each side' + (s > 0.01 ? ' (+' + (s * 2).toFixed(1) + ' lb short)' : '');
}
function warmups(w) {
  if (!(w >= 95)) return [];
  const s = [[45, 10]];
  for (const [p, r] of [
    [0.5, 5],
    [0.7, 3],
    [0.85, 1],
  ]) {
    const x = Math.round((w * p) / 5) * 5;
    if (x > s[s.length - 1][0] + 5 && x < w) s.push([x, r]);
  }
  return s;
}
const EMERG = {
  fighter: [
    ['100 bodyweight squats, any number of sets', 'str'],
    ['50 push-ups, any number of sets', 'str'],
    ['A 4-minute plank in total, split however you like', 'str'],
    ['Farmer carries: 5 trips of 40 m with heavy dumbbells', 'str'],
    ['An extra 10 hard sets for your weakest muscle', 'str'],
  ],
  ranger: [
    ['Walk an extra 3,000 steps', 'end'],
    ['5 minutes of jump rope or jumping jacks', 'end'],
    ['Climb 15 flights of stairs', 'end'],
    ['A 20-minute walk after dinner', 'end'],
    ['10 hill or incline sprints of 15 seconds', 'end'],
  ],
  monk: [
    ['20 minutes of stretching', 'vit'],
    ['No sugary drinks today', 'vit'],
    ['Phone in another room for the first hour after waking', 'dis'],
    ['In bed 30 minutes before your target', 'dis'],
    ['A second 10-minute meditation before bed', 'dis'],
    ['Read 20 pages', 'dis'],
  ],
  breaker: [
    ['Beat one urge today without giving in', 'dis'],
    ['Write your top 3 triggers and a swap for each', 'dis'],
    ['Tell one person you trust about your quit', 'dis'],
    ['Remove one trigger from your home or phone', 'dis'],
    ['A 30-minute walk the next time a craving hits', 'vit'],
  ],
  merchant: [
    ['No-spend day: $0 on wants', 'for'],
    ['Find one subscription or bill to cut or lower', 'for'],
    ['Cook every meal yourself today', 'for'],
    ['List one unused item for sale', 'for'],
    ['Finish one task you have been avoiding', 'dis'],
    ['Spend 30 minutes learning a skill that pays', 'for'],
  ],
};
const ITEMS = {
  shield: { n: 'Penalty shield', cost: 400, d: 'Absorbs your next penalty automatically: no XP loss, streak kept.' },
  potion: { n: 'XP potion', cost: 300, d: 'Double XP for the rest of today.', use: 1 },
  pass: { n: 'Rest pass', cost: 250, d: 'Take today off: no penalty, and your streak carries on.', use: 1 },
  tonic: {
    n: 'Iron tonic',
    cost: 200,
    cls: 'fighter',
    d: '+50% Strength XP for the rest of today, while playing Fighter.',
    use: 1,
  },
  elixir: {
    n: 'Wind elixir',
    cost: 200,
    cls: 'ranger',
    d: '+50% Endurance XP for the rest of today, while playing Ranger.',
    use: 1,
  },
  draught: {
    n: 'Calm draught',
    cost: 200,
    cls: 'monk',
    d: '+50% Vitality and Discipline XP for the rest of today, while playing Monk.',
    use: 1,
  },
  ledgerx: {
    n: 'Golden ledger',
    cost: 200,
    cls: 'merchant',
    d: '+50% Fortune XP and +25% gold for the rest of today, while playing Merchant.',
    use: 1,
  },
  resolve: {
    n: 'Iron resolve',
    cost: 200,
    cls: 'breaker',
    d: '+50% Discipline and Vitality XP for the rest of today, while Chainbreaker is on.',
    use: 1,
  },
};
const price = (it) => Math.round(it.cost * (has('haggle') ? 0.75 : 1));
const itemActive = (k) => (ITEMS[k].cls ? S.today.boost === ITEMS[k].cls : !!S.today[k]);
const hash = (s) => {
  let h = 7;
  for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return h;
};
const DAYS = {
  pushA: [
    'Push: chest focus',
    [
      ['bench', 4],
      ['incdb', 3],
      ['dbsp', 3],
      ['lat', 4],
      ['fly', 3],
      ['push', 3],
      ['ohtri', 2],
    ],
  ],
  pullA: [
    'Pull: back width',
    [
      ['pull', 4],
      ['row', 4],
      ['crow', 3],
      ['face', 3],
      ['curl', 3],
      ['icurl', 2],
    ],
  ],
  legsA: [
    'Legs: quad focus',
    [
      ['squat', 4],
      ['rdl', 3],
      ['lp', 3],
      ['lcurl', 3],
      ['lext', 2],
      ['calf', 4],
      ['hlr', 3],
    ],
  ],
  pushB: [
    'Push: shoulder focus',
    [
      ['ohp', 4],
      ['incbb', 3],
      ['mchest', 3],
      ['dblat', 4],
      ['rdelt', 3],
      ['skull', 3],
      ['dips', 2],
    ],
  ],
  pullB: [
    'Pull: back thickness',
    [
      ['dead', 3],
      ['wlat', 3],
      ['csrow', 3],
      ['sapd', 2],
      ['face', 3],
      ['preach', 3],
      ['ccurl', 2],
    ],
  ],
  legsB: [
    'Legs: glute and hamstring focus',
    [
      ['hack', 4],
      ['bss', 3],
      ['hip', 3],
      ['scurl', 3],
      ['lext', 3],
      ['scalf', 4],
      ['crunch', 3],
    ],
  ],
  upA: [
    'Upper: strength',
    [
      ['bench', 4],
      ['row', 4],
      ['dbsp', 3],
      ['wlat', 3],
      ['lat', 3],
      ['curl', 3],
      ['push', 3],
    ],
  ],
  upB: [
    'Upper: size',
    [
      ['incdb', 4],
      ['pull', 4],
      ['mchest', 3],
      ['csrow', 3],
      ['rdelt', 3],
      ['hammer', 3],
      ['ohtri', 3],
    ],
  ],
  loA: [
    'Lower: squat',
    [
      ['squat', 4],
      ['rdl', 3],
      ['lp', 3],
      ['lcurl', 3],
      ['calf', 4],
      ['hlr', 3],
    ],
  ],
  loB: [
    'Lower: deadlift',
    [
      ['dead', 3],
      ['bss', 3],
      ['hip', 3],
      ['lext', 3],
      ['scalf', 4],
      ['crunch', 3],
    ],
  ],
  fbA: [
    'Full body A',
    [
      ['squat', 3],
      ['bench', 3],
      ['row', 3],
      ['lat', 3],
      ['curl', 2],
      ['push', 2],
    ],
  ],
  fbB: [
    'Full body B',
    [
      ['dead', 3],
      ['ohp', 3],
      ['pull', 3],
      ['lp', 3],
      ['face', 3],
      ['hammer', 2],
    ],
  ],
  fbC: [
    'Full body C',
    [
      ['incdb', 3],
      ['bss', 3],
      ['csrow', 3],
      ['rdl', 3],
      ['dblat', 3],
      ['ohtri', 2],
    ],
  ],
};
const SPLIT = {
  3: { 1: 'fbA', 3: 'fbB', 5: 'fbC' },
  4: { 1: 'upA', 2: 'loA', 4: 'upB', 5: 'loB' },
  5: { 1: 'pushA', 2: 'pullA', 3: 'legsA', 5: 'upB', 6: 'loB' },
  6: { 1: 'pushA', 2: 'pullA', 3: 'legsA', 4: 'pushB', 5: 'pullB', 6: 'legsB' },
};
const SPLITN = {
  3: 'full body on Monday, Wednesday and Friday',
  4: 'upper/lower on Monday, Tuesday, Thursday and Friday',
  5: 'push, pull, legs Monday to Wednesday, then upper and lower on Friday and Saturday',
  6: 'push, pull, legs twice, Monday to Saturday',
};
const CARDIO = { 3: [2, 4, 6], 4: [3, 6], 5: [4, 0], 6: [1, 3, 5] };
const LIFTN = { bench: 'bench', squat: 'squat', dead: 'deadlift', ohp: 'overhead press' };
const RIR = [
  '3 reps in reserve',
  '2 reps in reserve',
  '1 rep in reserve',
  '0–1 reps in reserve: push it',
  'deload week: half the sets, same weights, nothing hard',
];
const need = (l) => Math.round(100 * Math.pow(l, 1.4));
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const esc = (s) =>
  String(s ?? '').replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  );
const fmt = (d) =>
  d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const pd = (s) => {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d);
};
const today = () => fmt(new Date());
const addDays = (s, n) => {
  const d = pd(s);
  d.setDate(d.getDate() + n);
  return fmt(d);
};
const diffDays = (a, b) => Math.round((pd(b) - pd(a)) / 864e5);
const dow = (s) => pd(s).getDay();
const weekKey = (s) => addDays(s, -((dow(s) + 6) % 7));
const uid = () => Math.random().toString(36).slice(2, 9);
const $ = (id) => document.getElementById(id);
const num = (v) => {
  if (v === '' || v == null) return null;
  const n = parseFloat(v);
  return isFinite(n) ? n : null;
};
const parseMile = (s) => {
  s = String(s || '').trim();
  if (!s) return null;
  if (s.includes(':')) {
    const [m, x] = s.split(':').map(Number);
    return isFinite(m) && isFinite(x) ? m * 60 + x : null;
  }
  const n = parseFloat(s);
  return isFinite(n) ? Math.round(n * 60) : null;
};
const fmtMile = (s) => (s == null ? '—' : Math.floor(s / 60) + ':' + String(Math.round(s % 60)).padStart(2, '0'));
const money = (n) => '$' + Math.round(n).toLocaleString(),
  money_ = money;
const fv = (v, u) =>
  v == null
    ? '—'
    : u === '$'
      ? money(v)
      : u === 'mile'
        ? fmtMile(v)
        : (+v).toLocaleString() + (u ? ' ' + (+v === 1 && /s$/.test(u) && u.length > 3 ? u.slice(0, -1) : u) : '');
const fmtTime = (hm) => {
  const [h, m] = String(hm).split(':').map(Number);
  if (!isFinite(h)) return hm;
  return (h % 12 || 12) + ':' + String(m || 0).padStart(2, '0') + (h >= 12 ? ' pm' : ' am');
};
const stamp = () => {
  const d = new Date();
  return (
    d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) +
    ', ' +
    d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })
  );
};
const left = () => {
  const n = new Date(),
    m = new Date(n.getFullYear(), n.getMonth(), n.getDate() + 1),
    s = Math.floor((m - n) / 60000);
  return Math.floor(s / 60) + 'h ' + (s % 60) + 'm';
};
const CHECK =
  '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l5 5L20 7"/></svg>';
const PENL = {
  fighter: [
    '100 push-ups in as few sets as you can (incline or knee push-ups count)',
    '150 bodyweight squats, any number of sets',
    '5 rounds: 10 burpees, 20 squats and a 30-second plank',
    '3 minutes of wall sit in total, split however you need',
    '50 walking lunges on each leg',
    '10-minute burpee ladder: 1 burpee in minute 1, 2 in minute 2, up to 10',
    '200 reps of push-ups, squats and sit-ups in any mix',
    '5 sets of max push-ups with 1 minute of rest between',
    '3 rounds: 20 glute bridges, 15 push-ups, 10 burpees and a 45-second plank',
    '100 sit-ups or crunches, plus 2 minutes of plank in total',
    'An extra gym session: 5 sets of 10 on any compound lift at a light weight',
    '20 flights of stairs, or 20 minutes on a stair climber',
    '50 burpees, any number of sets',
    "3 minutes of dead hangs in total (or farmer's carries if you can't hang yet)",
    '4 rounds of 25 squats and 20 mountain climbers per leg',
    'Two 4-minute Tabatas of squats: 20 seconds all-out, 10 seconds rest',
    '100 push-ups and 100 squats, any number of sets',
    'A 30-minute brisk walk carrying a loaded backpack',
    "Push-up ladder: 1 push-up in minute 1, 2 in minute 2, until you can't finish a minute",
    '3 rounds: 15 jump squats, 15 push-ups, 15 reverse lunges per leg',
    'A 5-minute plank in total, any number of holds',
    '4 rounds of 30 seconds of shadowboxing hard and 30 seconds of rest, then 50 squats',
    '60 Bulgarian split squats on each leg, any number of sets',
    'Finish your next workout with 3 extra sets on its first exercise',
  ],
  ranger: [
    'A 3-mile walk or run',
    "5,000 steps on top of today's step goal",
    '20 minutes of intervals: 1 minute hard, 1 minute easy',
    '30 minutes of cardio at a pace where you can talk but not sing',
    '20 flights of stairs',
    '10 hill or incline-treadmill repeats of 1 minute each',
    'A 45-minute walk with no phone',
    '2 miles at a faster pace than your usual',
    '15 minutes of jump rope (or jumping jacks and high knees)',
    'A 5K at any pace, walking breaks allowed',
    'A 30-minute bike ride, outdoors or stationary',
    '8 × 200 m fast with walk-back rest',
    'Take the stairs everywhere today, plus a 20-minute walk',
    '40 minutes on the rower or elliptical',
    'A 1-mile time trial: run it as fast as you can and log the time',
    'A 20-minute walk, then 30 minutes of stretching',
    '25-minute fartlek: sprint to a landmark, recover, repeat',
    '4 × 5 minutes hard with 2 minutes easy between',
    'A 60-minute easy walk or hike',
    "30 minutes of a cardio you don't usually do (swim, bike, rower, hike)",
    'A 2-mile run-walk: run 3 minutes, walk 1, repeat',
    '10 × 30-second sprints with full recovery between',
    'A 90-minute walk spread across the day',
    'Run or walk your usual route twice',
  ],
  monk: [
    '30 minutes of meditation in total',
    'No screens for the last 90 minutes before bed tonight',
    'Finish your shower with 2 minutes of cold water',
    'A 20-minute yoga flow',
    'No sugar or sweets for the next 24 hours',
    "Journal one full page on why yesterday slipped and what you'll change",
    'In bed 30 minutes earlier than your usual bedtime tonight',
    '24 hours without social media',
    'A 20-minute walk alone with no phone, music or podcasts',
    'Clean and reset one room completely',
    '10 minutes of box breathing, then a 15-minute stretch',
    'Only water tomorrow: no soda, energy drinks or alcohol',
    'Read 30 pages of a book',
    'Wake at your target time tomorrow with no snooze',
    "Write 10 things you're grateful for, then meditate for 10 minutes",
    'No caffeine after 10 am tomorrow',
    'A 30-minute mobility session: hips, hamstrings, shoulders and back',
    'Plan tomorrow in full tonight: every meal, workout and bedtime',
    'Phone in another room for the first hour after you wake',
    'Three 10-minute meditations spread through the day',
    'A 15-minute body-scan meditation before sleep',
    'Eat every meal tomorrow without a screen',
    'Write a letter to yourself one year from now',
    'Tidy and wipe down your workspace, then 10 minutes of silence',
  ],
  merchant: [
    'A no-spend day tomorrow',
    'Review every purchase from the last 7 days and tag each one need or want',
    'Move $20 into savings today, or whatever you can',
    "Cancel or pause one subscription you don't use",
    "List one thing you don't need for sale",
    'Cook every meal at home for the next 2 days',
    '45 minutes of income work or skill learning',
    'Write your full budget for the rest of this month',
    'Check your credit report or score and note one thing to fix',
    'Unsubscribe from 10 store marketing emails',
    'Pack lunch tomorrow instead of buying it',
    'Find one bill to lower: call, compare or switch',
    "No purchases over $10 that aren't essentials for 48 hours",
    'Add $10 or more to your high-interest debt payment this week',
    'Write down your net worth: every account and every debt',
    '30 minutes reading about personal finance or investing',
    "Plan 3 meals from what's already in your pantry and fridge",
    'Return or resell one recent impulse buy',
    'Set up or raise one automatic transfer to savings',
    'A cash-only day: pick a limit, carry that in cash and leave the cards home',
    'Delete saved card details from one shopping app or site',
    'Write 3 money goals for this year with a dollar amount each',
    'Track every dollar you spend for the next 3 days',
    "Sort out one money task you've been putting off (a bill, a form, a call)",
  ],
  breaker: [
    'Write one full page: what pulled you off track and your plan for that moment next time',
    'Delete or block one trigger app or contact for 7 days',
    'A 30-minute walk with no phone',
    'Finish your shower with 2 minutes of cold water',
    'Text or call one person who supports your quit',
    'Throw out or give away one thing tied to your habit',
    '20 minutes of exercise the next time a craving hits',
    'No screens for the last hour before bed tonight',
    'Write 10 reasons you are quitting and read them out loud',
    'Plan tomorrow hour by hour, including your highest-risk time',
    '50 push-ups or squats, any number of sets',
    'Move the money you would have spent today into savings',
    'Clean and reset the room where you usually use',
    '10 minutes of slow breathing, then write how you feel',
    'Cook a real meal tonight instead of ordering in',
    'In bed 30 minutes earlier tonight',
    'Read 20 pages of a book instead of scrolling',
    'Only water tomorrow: no soda, energy drinks or alcohol',
    '20 minutes outside in daylight',
    'Write a letter to yourself one year free',
    'Find one meeting, group or app for your quit and save it',
    'List your 3 biggest triggers and a swap for each',
    'A 20-minute stretch or yoga session',
    'Do your replacement habit 3 times today',
  ],
};
const PENC = {
  fighter: PENL.fighter[0],
  ranger: PENL.ranger[0],
  monk: PENL.monk[0],
  merchant: PENL.merchant[0],
  breaker: PENL.breaker[0],
};
function pickPen(cls) {
  const src = S.penSrc || 'class';
  if (src === 'custom' && S.penCustom) return { t: S.penCustom, src: 'custom' };
  const c = PENL[src] ? src : PENL[cls] ? cls : 'fighter',
    pool = PENL[c],
    rec = S.penRecent || [];
  let opts = pool.filter((x) => !rec.includes(x));
  if (!opts.length) opts = pool;
  const t = opts[Math.floor(Math.random() * opts.length)];
  S.penRecent = [t, ...rec].slice(0, 10);
  return { t, src: c };
}
const PEN = '3 rounds of 20 squats, 15 push-ups (incline if needed) and a 45-second plank, then a 20-minute brisk walk';

const fresh = () => ({
  v: 2,
  name: '',
  cls: '',
  goal: '',
  lvl: 1,
  xp: 0,
  gold: 0,
  sp: 0,
  skills: [],
  title: '',
  titles: [],
  prof: null,
  meas: {
    k5: [],
    push: [],
    pull: [],
    mile: [],
    weight: [],
    savings: [],
    debt: [],
    credit: [],
    bench: [],
    squat: [],
    dead: [],
    ohp: [],
  },
  lifts: {},
  sys: {
    cardio: { on: true },
    cal: { on: true, target: null, mode: 'maint' },
    steps: { on: true, target: 7000 },
    water: { on: true, target: 8 },
    protein: { on: true, target: 130 },
    sleep: { on: true, target: 7.5 },
    bed: { on: true },
    spend: { on: true },
  },
  custom: [],
  qset: {},
  csp: {},
  cskills: { fighter: [], ranger: [], monk: [], merchant: [], breaker: [] },
  quits: [],
  urges: [],
  slipLog: [],
  cx: {},
  tiers: {},
  promo: {},
  seen: {},
  active: null,
  swap: {},
  inv: { shield: 0, potion: 0, pass: 0 },
  reports: [],
  day: today(),
  today: { vals: {}, sets: {}, lift: {}, award: {}, bonus: null, prs: [] },
  dh: {},
  hist: {},
  streak: 0,
  best: 0,
  total: 0,
  windWeek: '',
  born: today(),
  lid: '',
  photo: '',
  avatar: null,
  art: '',
  artFx: { tint: 'subtle', glow: true },
  gates: [],
  penalty: null,
  penaltyText: PEN,
  penSrc: 'class',
  penCustom: '',
  penRecent: [],
  rewards: [
    { id: 'r1', t: 'An evening of gaming, guilt-free', cost: 150, usd: 0 },
    { id: 'r2', t: 'Takeout or a cheat meal', cost: 300, usd: 25 },
    { id: 'r3', t: 'Something off the wishlist', cost: 1200, usd: 60 },
  ],
  claimed: [],
  log: [],
});
