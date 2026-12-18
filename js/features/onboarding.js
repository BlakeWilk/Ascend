// Start-up sequence: the awakening welcome and class picker for new players, the guided tour,
// the First Steps tutorial gate, and the license-scan login each time Ascend opens.

const OB = (() => {
  let busy = false;
  // ?nointro in the address skips the start-up sequence (used by automated tests).
  const NOINTRO = new URLSearchParams(location.search).has('nointro');
  // A spotlight box for an element, capped to its first children when it is taller than about half the screen.
  function box(el) {
    const q = el.getBoundingClientRect(),
      cap = innerHeight * 0.46;
    if (q.height <= cap || !el.children.length) return { left: q.left, top: q.top, width: q.width, bottom: q.bottom };
    let bottom = q.top;
    for (const ch of el.children) {
      const r = ch.getBoundingClientRect();
      if (r.height && r.bottom - q.top > cap && bottom > q.top) break;
      if (r.height) bottom = r.bottom;
    }
    return { left: q.left, top: q.top, width: q.width, bottom: Math.max(bottom, q.top + 60) };
  }
  const root = () => document.getElementById('obx');
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const A = (el, k, o = {}) =>
    el ? el.animate(k, { fill: 'forwards', easing: 'cubic-bezier(.2,.8,.2,1)', ...o }) : null;
  const RM = () =>
    matchMedia('(prefers-reduced-motion: reduce)').matches ||
    (typeof fxCfg === 'function' && fxCfg().motion === 'reduced');
  const PAL = {
    fighter: ['#FF8F4F', '#E2491C', '#FFE1C4'],
    ranger: ['#45F2BC', '#0FA47A', '#D6FFF1'],
    monk: ['#B9ABFF', '#6B57EC', '#F1EDFF'],
    merchant: ['#FFD166', '#D18F17', '#FFF3CF'],
  };
  const tint = (c) => {
    const p = PAL[c] || PAL.fighter,
      s = root() && root().style;
    if (s) {
      s.setProperty('--glow', p[0]);
      s.setProperty('--glow2', p[1]);
      s.setProperty('--hi', p[2]);
    }
  };
  const EMB = {
    fighter:
      '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M3 5h11l3 3.5-3 3.5H3z"/><path d="M8.5 12h3.2v10H8.5z"/></svg>',
    ranger:
      '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 1.5l3.4 8.2L12 8l-3.4 1.7z"/><path d="M12 22.5l-3.4-8.2L12 16l3.4-1.7z" opacity=".55"/><circle cx="12" cy="12" r="2.2"/></svg>',
    monk: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 4c2.2 2.6 2.8 6 0 10-2.8-4-2.2-7.4 0-10z"/><path d="M3.5 9.5c3.3.2 6.4 2 7.6 5.6C7.4 15.4 4.6 13 3.5 9.5z"/><path d="M20.5 9.5c-3.3.2-6.4 2-7.6 5.6 3.7.3 6.5-2.1 7.6-5.6z"/><path d="M4 17.5h16c-1.5 2-4.5 3-8 3s-6.5-1-8-3z"/></svg>',
    merchant:
      '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="currentColor"/><path d="M14.6 8.8c-.5-.9-1.5-1.4-2.6-1.4-1.6 0-2.7.9-2.7 2.1 0 2.9 5.5 1.6 5.5 4.6 0 1.3-1.2 2.2-2.8 2.2-1.2 0-2.3-.6-2.8-1.6M12 5.8v1.6M12 16.4V18" fill="none" stroke="#050a14" stroke-width="1.6" stroke-linecap="round"/></svg>',
  };
  const PICK = [
    [
      'fighter',
      'Strength and size',
      [
        'Bodybuilding split, 3–6 days a week',
        'Progressive overload, worked out for you',
        'A calorie target from your weigh-ins',
      ],
    ],
    [
      'ranger',
      'Endurance',
      ['Runs, long walks and intervals', 'Mile and 5K time goals', 'Daily stretching and more steps'],
    ],
    [
      'monk',
      'Recovery and focus',
      ['Yoga, mobility and meditation', 'Sleep and bedtime targets', 'A three-line journal'],
    ],
    [
      'merchant',
      'Money',
      ['A daily budget from your pay and bills', 'Weekly money sessions', 'Savings, debt and credit goals'],
    ],
  ];
  const hexBadge = (col, letter, w, h, fs) =>
    '<svg viewBox="0 0 100 115" width="' +
    w +
    '" height="' +
    h +
    '"><polygon points="50,4 96,30 96,85 50,111 4,85 4,30" fill="#0b0f1a" stroke="' +
    col +
    '" stroke-width="6"/><text x="50" y="72" text-anchor="middle" font-family="Rajdhani,sans-serif" font-weight="700" font-size="' +
    fs +
    '" fill="' +
    col +
    '">' +
    letter +
    '</text></svg>';
  const logo = () =>
    '<svg viewBox="0 0 100 100" width="110" height="110" style="overflow:visible"><polygon class="lg" points="50,4 92,27 92,73 50,96 8,73 8,27" fill="none" stroke="var(--glow)" stroke-width="6" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1" style="filter:drop-shadow(0 0 8px var(--glow))"/><path class="lg" d="M30 54 L50 36 L70 54" fill="none" stroke="var(--hi)" stroke-width="8" stroke-linecap="square" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/><path class="lg" d="M36 70 L50 58 L64 70" fill="none" stroke="var(--glow)" stroke-width="6" stroke-linecap="square" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/></svg>';

  function open(html, cls) {
    let r = root();
    if (!r) {
      r = document.createElement('div');
      r.id = 'obx';
      document.body.appendChild(r);
    }
    r.className = 'obx ' + (cls || '');
    r.innerHTML = html;
    r.hidden = false;
    busy = true;
    window.obBusy = true;
    return r;
  }
  function shut() {
    const r = root();
    if (r) {
      r.hidden = true;
      r.innerHTML = '';
    }
    busy = false;
    window.obBusy = false;
  }
  async function typeIn(el, s, ms = 24) {
    if (RM()) {
      el.insertAdjacentText('beforeend', s);
      return;
    }
    for (const ch of s) {
      if (!el.isConnected || el.closest('[hidden]')) return;
      el.insertAdjacentText('beforeend', ch);
      await wait(ms);
    }
  }

  // ---------- welcome: awakening, then choose your path ----------
  async function welcome() {
    if (NOINTRO) {
      openSetup(true);
      return;
    }
    const r = open(
      '<div class="ob-scr"><div class="ob-scan"></div><div class="ob-term" id="obTm"><span id="obTx"></span><span class="ob-caret"></span></div><div class="ob-bar" id="obBr" hidden><i id="obBi"></i></div>' +
        '<div id="obLg" hidden>' +
        logo() +
        '</div><div class="ob-ttl" id="obTt" hidden>Ascend</div>' +
        '<p class="ob-p" id="obPp" hidden>Your life is the dungeon. Every habit is a quest. Reps, early nights and every dollar you keep earn real XP.</p>' +
        '<div class="ob-acts" id="obBt" hidden><button class="btn ob-big" id="obBegin">Begin</button><button class="ghost" id="obImp">I have a save to import</button></div>' +
        '<button class="ob-skip" id="obSkipW">Skip intro</button></div>',
    );
    tint('fighter');
    let skipped = false;
    const reveal = () => {
      skipped = true;
      for (const id of ['obTm', 'obBr']) {
        const e = document.getElementById(id);
        if (e) e.hidden = true;
      }
      for (const id of ['obLg', 'obTt', 'obPp', 'obBt']) {
        const e = document.getElementById(id);
        if (e) e.hidden = false;
      }
      r.querySelectorAll('.lg').forEach((p) => (p.style.strokeDashoffset = 0));
      const sk = document.getElementById('obSkipW');
      if (sk) sk.hidden = true;
    };
    document.getElementById('obSkipW').onclick = reveal;
    document.getElementById('obImp').onclick = () => {
      shut();
      openSetup(true);
      const b = document.querySelector('[data-a=imp]');
      if (b) b.click();
    };
    const go = new Promise(
      (res) =>
        (document.getElementById('obBegin').onclick = () => {
          skipped = true;
          res();
        }),
    );
    (async () => {
      try {
        const tx = document.getElementById('obTx'),
          step = async (f) => {
            if (!skipped) await f();
          };
        await step(() => wait(400));
        await step(() => typeIn(tx, '[ SYSTEM ]\n'));
        await step(() => typeIn(tx, 'Scanning for signals'));
        await step(async () => {
          const br = document.getElementById('obBr');
          br.hidden = false;
          A(document.getElementById('obBi'), [{ width: '0%' }, { width: '100%' }], {
            duration: RM() ? 1 : 1300,
            easing: 'ease-in-out',
          });
          for (let i = 0; i < 3; i++) {
            await wait(RM() ? 0 : 400);
            tx.insertAdjacentText('beforeend', '.');
          }
          br.hidden = true;
        });
        await step(() =>
          typeIn(tx, '\nSignal found.\nA new Player has entered range.\nInitialising your status window…', 22),
        );
        await step(() => wait(600));
        if (!skipped) {
          document.getElementById('obTm').hidden = true;
          const lg = document.getElementById('obLg');
          lg.hidden = false;
          [...lg.querySelectorAll('.lg')].forEach((p, i) =>
            A(p, [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], {
              duration: RM() ? 1 : [700, 400, 350][i],
              delay: RM() ? 0 : i * 250,
            }),
          );
          await wait(RM() ? 50 : 1000);
          const tt = document.getElementById('obTt');
          tt.hidden = false;
          A(
            tt,
            [
              { opacity: 0, letterSpacing: '.6em', filter: 'blur(6px)' },
              { opacity: 1, letterSpacing: '.14em', filter: 'blur(0)' },
            ],
            { duration: RM() ? 1 : 700 },
          );
          await wait(RM() ? 0 : 500);
          for (const id of ['obPp', 'obBt']) {
            const e = document.getElementById(id);
            e.hidden = false;
            A(
              e,
              [
                { opacity: 0, transform: 'translateY(8px)' },
                { opacity: 1, transform: 'none' },
              ],
              { duration: 450 },
            );
            await wait(RM() ? 0 : 350);
          }
          const sk = document.getElementById('obSkipW');
          if (sk) sk.hidden = true;
        }
      } catch (e) {
        if (!skipped) reveal();
      }
    })();
    await go;
    const c = await choosePath();
    S.cls = c;
    S.ob = 'new';
    shut();
    openSetup(true);
    const radio = document.querySelector('#setupF input[name=cls][value=' + c + ']');
    if (radio) radio.checked = true;
    const sf = document.getElementById('setup');
    if (sf) sf.scrollTop = 0;
  }

  function choosePath() {
    const r = open(
      '<div class="ob-scr ob-top"><div class="sys ob-sys">[ SYSTEM ] PLAYER REGISTERED</div><div class="ob-ttl ob-mid">Choose your path</div>' +
        '<p class="ob-p">Each class turns one part of your life into quests. You can switch later, and play another class for a day or a week.</p>' +
        '<div class="ob-cards" id="obCards" role="radiogroup" aria-label="Choose your class">' +
        PICK.map(
          ([k, tag, L]) =>
            '<div class="ob-card" role="radio" tabindex="0" aria-checked="false" style="--c:' +
            PAL[k][0] +
            '" data-c="' +
            k +
            '"><span class="ob-selt">Selected</span><div class="ob-em">' +
            EMB[k] +
            '</div><h3>' +
            CLASSES[k].n +
            '</h3><div class="ob-tag">' +
            tag.toUpperCase() +
            '</div><ul>' +
            L.map((l) => '<li>' + l + '</li>').join('') +
            '</ul><div class="ob-art" style="color:' +
            PAL[k][0] +
            '">' +
            EMB[k] +
            '</div></div>',
        ).join('') +
        '</div>' +
        '<div class="ob-dots" id="obDots">' +
        PICK.map(
          (p, i) =>
            '<button class="' + (i ? '' : 'on') + '" data-i="' + i + '" aria-label="' + CLASSES[p[0]].n + '"></button>',
        ).join('') +
        '</div>' +
        '<button class="btn ob-big" id="obPick">Begin as Fighter</button><p class="meta" style="margin-top:8px">Chainbreaker, for quitting a habit, can be switched on later.</p></div>',
    );
    let cur = 'fighter',
      fromScroll = false;
    const cards = document.getElementById('obCards'),
      dots = [...document.getElementById('obDots').children],
      list = [...cards.children];
    // Select a class: highlight its card and dot, recolour the screen and the button.
    const select = (i, scroll) => {
      i = Math.max(0, Math.min(PICK.length - 1, i));
      cur = PICK[i][0];
      list.forEach((c, j) => {
        c.classList.toggle('sel', j === i);
        c.setAttribute('aria-checked', j === i);
      });
      dots.forEach((d, j) => (d.className = j === i ? 'on' : ''));
      tint(cur);
      document.getElementById('obPick').textContent = 'Begin as ' + CLASSES[cur].n;
      if (scroll && cards.scrollWidth > cards.clientWidth + 4) {
        fromScroll = true;
        list[i].scrollIntoView({ behavior: RM() ? 'auto' : 'smooth', inline: 'center', block: 'nearest' });
        setTimeout(() => (fromScroll = false), 600);
      }
    };
    select(0);
    // On a phone, swiping the cards selects the one in the middle.
    cards.addEventListener(
      'scroll',
      () => {
        if (fromScroll || cards.scrollWidth <= cards.clientWidth + 4) return;
        const mid = cards.getBoundingClientRect().left + cards.clientWidth / 2;
        let best = 0,
          d = 1e9;
        list.forEach((c, j) => {
          const r = c.getBoundingClientRect(),
            dist = Math.abs(r.left + r.width / 2 - mid);
          if (dist < d) {
            d = dist;
            best = j;
          }
        });
        if (PICK[best][0] !== cur) select(best);
      },
      { passive: true },
    );
    // Tap or click a card, or a dot, to select it. Arrow keys and Enter work too.
    cards.addEventListener('click', (e) => {
      const c = e.target.closest('.ob-card');
      if (c) select(list.indexOf(c), true);
    });
    dots.forEach((d, j) => (d.onclick = () => select(j, true)));
    cards.addEventListener('keydown', (e) => {
      const i = PICK.findIndex((p) => p[0] === cur);
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        e.preventDefault();
        select(i + 1, true);
        list[Math.min(3, i + 1)].focus();
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        e.preventDefault();
        select(i - 1, true);
        list[Math.max(0, i - 1)].focus();
      } else if (e.key === ' ') {
        e.preventDefault();
        const c = e.target.closest('.ob-card');
        if (c) select(list.indexOf(c));
      } else if (e.key === 'Enter') {
        const c = e.target.closest('.ob-card');
        if (c) {
          select(list.indexOf(c));
          document.getElementById('obPick').click();
        }
      }
    });
    list.forEach((c, i) =>
      A(
        c,
        [
          { opacity: 0, transform: 'translateY(30px)' },
          { opacity: 1, transform: 'none' },
        ],
        { duration: 500, delay: 120 + i * 90 },
      ),
    );
    return new Promise((res) => (document.getElementById('obPick').onclick = () => res(cur)));
  }

  // ---------- guided tour over the real screens ----------
  const STEPS = [
    [
      'today',
      () => document.querySelector('section[aria-label="Status window"]'),
      'Your status window',
      'Level, rank, class and streak. Every quest you clear adds XP here.',
    ],
    [
      'today',
      () => document.getElementById('nm'),
      'Your Hunter license',
      'Tap your name any time to open your license: rank, class, titles and stats on one card.',
    ],
    [
      'today',
      () => document.getElementById('mainq'),
      'Your main quest',
      'Today’s session from your class plan. Start quest opens it on its own screen with sets, weights and rest timers.',
    ],
    [
      'today',
      () => document.getElementById('dlist'),
      'Daily quests',
      'Tap to log. Partial progress still earns XP, and clearing the line keeps your streak alive.',
    ],
    [
      'gates',
      () => document.getElementById('gact'),
      'Gates',
      'Multi-week challenges with boss conditions. Clear them for titles, gold and big XP.',
    ],
    [
      'gates',
      () => document.getElementById('gopen'),
      'Job changes',
      'At class level 10, 25, 45 and 70 a trial opens here. Pass it to change jobs and boost your class bonus.',
    ],
    [
      'dungeons',
      () => document.getElementById('xDung'),
      'Dungeons',
      'Short 3 to 5 day runs built around one habit, with a story floor each day. Miss a day and the run fails.',
    ],
    [
      'player',
      () => document.querySelector('#job .stat.curc') || document.getElementById('job'),
      'Classes',
      'Switch to another class for a day or a week, or turn on the Chainbreaker subclass to quit a habit.',
    ],
    [
      'shop',
      () => document.getElementById('items'),
      'The shop',
      'Spend gold on shields, potions and rest passes, or add your own real-life rewards.',
    ],
    [
      'settings',
      () => document.querySelector('#p-settings .ssub'),
      'Settings',
      'Reminders, quests, effects and backup. Help explains everything and can replay this tour.',
    ],
  ];
  const curTab = () => {
    const b = document.querySelector('.tabs [aria-selected=true]');
    return b ? b.dataset.id : 'today';
  };
  async function tour() {
    if (busy) return;
    const r = open('<div class="ob-spot" id="obSp"></div><div class="ob-tip" id="obTip"></div>', 'ob-tourx');
    tint(curCls());
    if (typeof setPS === 'function') setPS('classes');
    setTab('today');
    window.scrollTo(0, 0);
    const sp = document.getElementById('obSp'),
      tip = document.getElementById('obTip');
    let i = 0;
    await new Promise((done) => {
      const go = async () => {
        if (i >= STEPS.length) {
          done();
          return;
        }
        const [tab, get, t, p] = STEPS[i];
        tip.style.opacity = 0;
        if (curTab() !== tab) {
          const tb = document.querySelector('.tabs [data-id=' + tab + ']');
          if (tb) {
            tb.scrollIntoView({ block: 'nearest' });
            await wait(60);
            const q = tb.getBoundingClientRect();
            Object.assign(sp.style, {
              left: q.left - 4 + 'px',
              top: q.top - 4 + 'px',
              width: q.width + 8 + 'px',
              height: q.height + 8 + 'px',
            });
            await wait(RM() ? 50 : 500);
            A(tb, [{ transform: 'scale(1)' }, { transform: 'scale(.92)' }, { transform: 'scale(1)' }], {
              duration: 220,
            });
          }
          setTab(tab);
          await wait(250);
        }
        const el = get();
        if (!el) {
          i++;
          go();
          return;
        }
        el.scrollIntoView({
          block: el.getBoundingClientRect().height > innerHeight * 0.46 ? 'start' : 'center',
          behavior: 'auto',
        });
        if (el.getBoundingClientRect().height > innerHeight * 0.46) window.scrollBy(0, -90);
        await wait(120);
        const q = box(el),
          pad = 6,
          top = Math.max(4, q.top - pad),
          bot = Math.min(innerHeight - 4, q.bottom + pad);
        Object.assign(sp.style, {
          left: Math.max(4, q.left - pad) + 'px',
          top: top + 'px',
          width: Math.min(innerWidth - 8, q.width + pad * 2) + 'px',
          height: bot - top + 'px',
        });
        const below = bot + 190 < innerHeight;
        tip.style.top = (below ? bot + 12 : Math.max(10, top - 200)) + 'px';
        tip.innerHTML =
          '<div class="sys ob-sys">[ SYSTEM ] GUIDE ' +
          (i + 1) +
          ' / ' +
          STEPS.length +
          '</div><b>' +
          t +
          '</b><p>' +
          p +
          '</p><div class="ob-row"><button class="ghost" id="obTs">Skip</button><div class="ob-pips">' +
          STEPS.map((_, j) => '<i class="' + (j <= i ? 'on' : '') + '"></i>').join('') +
          '</div><button class="btn" id="obTn">' +
          (i === STEPS.length - 1 ? 'Done' : 'Next') +
          '</button></div>';
        tip.style.opacity = 1;
        A(
          tip,
          [
            { opacity: 0, transform: 'translateY(6px)' },
            { opacity: 1, transform: 'none' },
          ],
          { duration: 280 },
        );
        document.getElementById('obTn').onclick = () => {
          i++;
          go();
        };
        document.getElementById('obTs').onclick = () => {
          i = STEPS.length;
          go();
        };
      };
      requestAnimationFrame(go);
    });
    shut();
    setTab('today');
    window.scrollTo(0, 0);
    if (S.ob === 'tour') {
      S.ob = 'gate';
      save();
    }
  }

  // ---------- First Steps tutorial gate ----------
  const TUT = {
    key: 'tutorial',
    line: 'tutorial',
    rank: 'E',
    name: 'First Steps',
    days: 365,
    title: 'awakened',
    rw: [150, 50],
    brief: 'Three easy quests to learn the System. No time limit, no penalty.',
    conds: [
      { src: 'flag', k: 'daily', label: 'Clear one daily quest', target: 1, unit: '' },
      { src: 'flag', k: 'lic', label: 'Open your Hunter license (tap your name)', target: 1, unit: '' },
      { src: 'flag', k: 'main', label: 'Start your first main quest', target: 1, unit: '' },
    ],
  };
  async function offerGate() {
    if (busy || S.gates.some((g) => g.key === 'tutorial')) {
      S.ob = 'done';
      save();
      return;
    }
    tint(curCls());
    open(
      '<div class="ob-scr ob-dim"><div class="sys ob-sys">[ GATE DETECTED ]</div><div class="ob-gate" id="obG"><div class="ob-rk">' +
        hexBadge('#8b97b5', 'E', 44, 50, 52) +
        '</div><div class="sys ob-sys" style="font-size:12px">TUTORIAL GATE</div><div class="ob-ttl ob-gt">First Steps</div><p class="meta">' +
        TUT.brief +
        '</p>' +
        TUT.conds.map((c) => '<div class="ob-gq"><i></i><span>' + c.label + '</span></div>').join('') +
        '<div class="ob-rew"><span>+150 XP</span><span>+50 GOLD</span><span>TITLE: AWAKENED</span></div><p class="meta" style="margin-top:10px">These tick themselves as you do them. Track it on the Gates tab.</p></div><button class="btn ob-big" id="obEnter">Enter the gate</button></div>',
    );
    A(
      document.getElementById('obG'),
      [
        { opacity: 0, transform: 'scale(.9)' },
        { opacity: 1, transform: 'none' },
      ],
      { duration: 450 },
    );
    await new Promise((res) => (document.getElementById('obEnter').onclick = res));
    shut();
    S.tut = S.tut || {};
    enterGate(TUT);
    S.ob = 'done';
    commit();
    toast('Gate entered: First Steps');
  }
  // tick the tutorial quests as the player does them
  setInterval(() => {
    if (typeof settled === 'undefined' || !settled || !S.prof) return;
    const g = S.gates.find((x) => x.key === 'tutorial' && x.status === 'active');
    if (!g) return;
    S.tut = S.tut || {};
    let ch = false;
    const set = (k) => {
      if (!S.tut[k]) {
        S.tut[k] = 1;
        ch = true;
      }
    };
    try {
      if (dailies(S.day).some((q) => q.kind !== 'session' && isDone(q))) set('daily');
    } catch (e) {}
    const lic = document.getElementById('lic');
    if (lic && !lic.hidden) set('lic');
    if (
      Object.keys(S.today.sets || {}).length ||
      (S.today.award && S.today.award.train) ||
      Object.keys(S.today.lift || {}).length
    )
      set('main');
    if (ch) commit();
  }, 800);

  // ---------- login: license scan ----------
  async function login() {
    if (S.loginOff || busy || NOINTRO) return;
    const c = curCls(),
      cn = CLASSES[c] ? CLASSES[c].n : 'Player',
      rk = rankOf(S.lvl),
      L = dailies(S.day).filter((q) => !q.opt),
      nLeft = L.filter((q) => !isDone(q)).length;
    const ss = typeof session === 'function' ? session(S.day) : null,
      days = S.born ? diffDays(S.born, S.day) + 1 : 1;
    let lno = '';
    try {
      lno = licNo();
    } catch (e) {}
    tint(c);
    const r = open(
      '<div class="ob-scr"><div class="ob-scan"></div><div class="sys ob-sys">[ SYSTEM LOGIN ]</div>' +
        '<div class="ob-lic" id="obLc"><div class="ob-lh">HUNTER LICENSE · ASCEND</div><div class="ob-ln">' +
        esc((S.name || 'Player').toUpperCase()) +
        '</div>' +
        '<div class="ob-lr"><div><b>' +
        S.lvl +
        '</b>LEVEL</div><div><b>' +
        esc(cn) +
        '</b>CLASS</div><div><b>' +
        (S.streak || 0) +
        '</b>STREAK</div></div>' +
        '<div class="ob-lrk">' +
        hexBadge(GC[rk] || '#8b97b5', rk, 54, 62, 54) +
        '</div><div class="ob-lno">' +
        esc(lno) +
        '</div><div class="ob-bc"></div><div class="ob-beam" id="obBm"></div></div>' +
        '<div class="ob-ok" id="obOk" hidden>IDENTITY CONFIRMED</div>' +
        '<div class="ob-sum" id="obSm" hidden><div><b>' +
        nLeft +
        ' / ' +
        L.length +
        '</b><span>quests left today</span></div><div><b>' +
        esc(ss ? ss.name : 'Rest day') +
        '</b><span>main quest</span></div><div><b>' +
        esc(typeof left === 'function' ? left() : '') +
        '</b><span>until reset</span></div><div><b>Day ' +
        days +
        '</b><span>since you awakened</span></div></div>' +
        '<button class="btn ob-big" id="obIn" hidden>Enter</button><p class="meta" id="obTap" style="margin-top:8px">Tap anywhere to skip</p></div>',
      'ob-login',
    );
    let out = false;
    const enter = () => {
      if (out) return;
      out = true;
      A(root(), [{ opacity: 1 }, { opacity: 0 }], { duration: 250 });
      setTimeout(shut, 260);
    };
    r.onclick = enter;
    try {
      const lc = document.getElementById('obLc');
      A(
        lc,
        [
          { opacity: 0, transform: 'translateY(40px) rotateX(30deg)' },
          { opacity: 1, transform: 'none' },
        ],
        { duration: RM() ? 1 : 600 },
      );
      await wait(RM() ? 50 : 650);
      if (out) return;
      A(document.getElementById('obBm'), [{ top: '-60px' }, { top: '100%' }], {
        duration: RM() ? 1 : 900,
        easing: 'ease-in-out',
      });
      await wait(RM() ? 50 : 950);
      if (out) return;
      const ok = document.getElementById('obOk');
      ok.hidden = false;
      A(
        ok,
        [
          { opacity: 0, letterSpacing: '.6em' },
          { opacity: 1, letterSpacing: '.3em' },
        ],
        { duration: 400 },
      );
      A(
        lc,
        [
          { boxShadow: '0 0 30px var(--glow)' },
          { boxShadow: '0 0 50px #7CFFB2' },
          { boxShadow: '0 0 30px var(--glow)' },
        ],
        { duration: 700 },
      );
      await wait(RM() ? 0 : 400);
      if (out) return;
      const sm = document.getElementById('obSm');
      sm.hidden = false;
      [...sm.children].forEach((d, i) =>
        A(
          d,
          [
            { opacity: 0, transform: 'translateY(8px)' },
            { opacity: 1, transform: 'none' },
          ],
          { duration: 300, delay: i * 90 },
        ),
      );
      await wait(RM() ? 0 : 450);
      if (out) return;
      const b = document.getElementById('obIn');
      b.hidden = false;
      A(b, [{ opacity: 0 }, { opacity: 1 }], { duration: 300 });
      document.getElementById('obTap').textContent = 'Tap anywhere to enter';
    } catch (e) {
      enter();
    }
  }

  // After setup, run the tour once the setup notices are done, then offer the gate.
  setInterval(() => {
    if (NOINTRO || busy || typeof settled === 'undefined' || !settled || !S.prof) return;
    if (!document.getElementById('modal').hidden || (typeof fxBusy !== 'undefined' && fxBusy)) return;
    const sh = document.getElementById('sheet');
    if (sh && !sh.hidden) return;
    const st = document.getElementById('setup');
    if (st && !st.hidden) return;
    if (S.ob === 'new') {
      S.ob = 'tour';
      save();
      tour();
    } else if (S.ob === 'tour') tour();
    else if (S.ob === 'gate') offerGate();
  }, 700);

  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-ob]');
    if (!b) return;
    const [k, v] = b.dataset.ob.split('|');
    if (k === 'tour') {
      setTab('today');
      setTimeout(tour, 150);
    } else if (k === 'login') {
      S.loginOff = v === 'off';
      save();
      render();
    } else if (k === 'loginprev') {
      const was = S.loginOff;
      S.loginOff = false;
      login();
      S.loginOff = was;
    }
  });

  return { welcome, tour, login, offerGate, isBusy: () => busy };
})();
