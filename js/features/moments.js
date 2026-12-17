// Level-up moments: class-themed animations, sound and vibration (Settings → Effects).
const FXCSS =
  '*{box-sizing:border-box;margin:0}\n\n:host{--glow:#FF8F4F;--glow2:#E2491C;--hi:#FFE1C4;--ink:#fff;--dim:#d3dcee;--on:#050a14;--disp:Rajdhani,"Barlow Condensed",system-ui,sans-serif;--cut:10px}\n\n#ov{position:fixed;inset:0;z-index:900;display:none;align-items:center;justify-content:center;overflow:hidden;background:#04060b;cursor:pointer;touch-action:manipulation}\n\n#ov.on{display:flex}\n\n#fx{position:absolute;inset:0;width:100%;height:100%;z-index:6;pointer-events:none}\n\n#bgfx{position:absolute;inset:0;z-index:0;pointer-events:none}\n\n.stage{position:relative;z-index:2;text-align:center;width:min(92vw,420px);padding:24px}\n\n.sys{font:700 14px var(--disp);letter-spacing:.32em;color:var(--hi);min-height:20px}\n\n.numw{position:relative;height:130px;margin-top:10px}\n\n.big{position:relative;font:700 120px/130px var(--disp);color:#fff;text-shadow:0 0 18px var(--glow),0 0 48px var(--glow),0 0 90px var(--glow2);font-variant-numeric:tabular-nums}\n\n.reel{height:130px;overflow:hidden}\n.reel div{display:flex;flex-direction:column}\n\n.ttl{font:700 34px/1.1 var(--disp);letter-spacing:.16em;text-transform:uppercase;color:var(--glow);text-shadow:0 0 20px color-mix(in srgb,var(--glow) 70%,transparent);margin-top:6px}\n\n.ln{color:var(--ink);font-size:16px;margin-top:14px}\n.ln b{color:var(--hi)}\n\n.vo{font:600 18px/1.35 var(--disp);letter-spacing:.04em;color:var(--dim);margin-top:18px;min-height:50px}\n\n.tap{position:absolute;z-index:4;left:0;right:0;bottom:max(28px,env(safe-area-inset-bottom));text-align:center;font:700 12px var(--disp);letter-spacing:.3em;color:#ffffff80;opacity:0;transition:opacity .4s}\n\n.lay{position:absolute;pointer-events:none}\n\n.hex{width:150px;height:170px;margin:4px auto 0;position:relative;perspective:600px}\n\n.hex svg{width:100%;height:100%;overflow:visible}\n\n.half,.face{position:absolute;inset:0;backface-visibility:hidden}\n\n.rl{position:absolute;inset:0;display:grid;place-items:center;font:700 88px var(--disp)}\n\n.ban{pointer-events:none;position:fixed;left:12px;right:12px;top:max(12px,env(safe-area-inset-top));z-index:910;display:grid;grid-template-columns:52px 1fr auto;gap:12px;align-items:center;padding:12px 14px;background:rgba(4,6,12,.96);border:1px solid var(--glow);box-shadow:0 0 24px color-mix(in srgb,var(--glow) 45%,transparent);transform:translateY(-140%);clip-path:polygon(var(--cut) 0,100% 0,100% calc(100% - var(--cut)),calc(100% - var(--cut)) 100%,0 100%,0 var(--cut))}\n\n.em{width:52px;height:52px;display:grid;place-items:center;color:var(--on);background:var(--glow);clip-path:polygon(50% 0,100% 25%,100% 75%,50% 100%,0 75%,0 25%)}\n.em svg{width:28px;height:28px}\n\n.ban b{font:700 18px var(--disp);letter-spacing:.06em;display:block}\n.ban span{color:var(--dim);font-size:13px}\n.ban .lv{font:700 26px var(--disp);color:var(--glow);white-space:nowrap;font-variant-numeric:tabular-nums}\n.ban .lv small{font-size:14px;letter-spacing:.08em;color:var(--dim)}\n.ban .lvn{display:inline-block;min-width:.7em;text-align:center}\n\n#mini{position:fixed;inset:0;width:100%;height:100%;z-index:911;pointer-events:none}\n\n.job{white-space:nowrap;font:700 44px/1.05 var(--disp);letter-spacing:.08em;text-transform:uppercase;color:#fff;text-shadow:0 0 18px var(--glow),0 0 50px var(--glow2)}\n\n.job span{display:inline-block;opacity:0}\n\n.from{font:600 18px var(--disp);letter-spacing:.2em;color:var(--dim);text-decoration:line-through;text-decoration-color:var(--glow);margin-top:10px;opacity:0}\n\n.card{pointer-events:none;position:fixed;left:12px;right:12px;bottom:max(16px,env(safe-area-inset-bottom));z-index:910;display:grid;grid-template-columns:44px 1fr;gap:12px;padding:14px 16px;background:rgba(4,6,12,.97);border:1px solid var(--glow);transform:translateY(160%);clip-path:polygon(var(--cut) 0,100% 0,100% calc(100% - var(--cut)),calc(100% - var(--cut)) 100%,0 100%,0 var(--cut))}\n\n.card .em{width:44px;height:44px}\n.card .em svg{width:24px;height:24px}\n\n.card .h{font:700 12px var(--disp);letter-spacing:.3em;color:var(--hi)}\n\n.card .t{display:flex;justify-content:space-between;gap:8px;margin-top:2px;font:700 20px var(--disp);letter-spacing:.04em}\n\n.pips{display:flex;gap:5px;margin:10px 0 8px}\n.pips i{flex:1;height:8px;background:#ffffff22}\n.pips i.on{background:var(--glow)}\n.pips i.new{background:#fff;box-shadow:0 0 12px var(--glow)}\n\n.card .r{color:var(--dim);font-size:14px}\n.card .r b{color:var(--ink);font-variant-numeric:tabular-nums}\n\n.gate{position:absolute;z-index:5;pointer-events:none}';

const FX = (() => {
  const FS = () =>
    Object.assign(
      { mode: 'full', snd: true, vol: 1, vib: true, motion: 'auto', voice: true, skip: true, theme: 'earned' },
      (typeof S !== 'undefined' && S && S.fx) || {},
    );
  let api = null,
    chain = Promise.resolve();
  function init() {
    const host = document.createElement('div');
    host.id = 'fxhost';
    document.body.append(host);
    const R0 = host.attachShadow({ mode: 'open' });
    R0.innerHTML =
      '<style>' +
      FXCSS +
      '</style><div id="ov" role="dialog" aria-modal="true" aria-live="assertive"><div id="bgfx"></div><canvas id="fx"></canvas><div class="stage" id="st"></div><div class="tap" id="tap">TAP TO CONTINUE</div></div><canvas id="mini"></canvas>';
    let D = {},
      DONE = null;
    const DD = () => D;

    const EM = {
      fighter:
        '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M3 5h11l3 3.5-3 3.5H3z"/><path d="M8.5 12h3.2v10H8.5z"/></svg>',
      ranger:
        '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 1.5l3.4 8.2L12 8l-3.4 1.7z"/><path d="M12 22.5l-3.4-8.2L12 16l3.4-1.7z" opacity=".55"/><circle cx="12" cy="12" r="2.2"/></svg>',
      monk: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 4c2.2 2.6 2.8 6 0 10-2.8-4-2.2-7.4 0-10z"/><path d="M3.5 9.5c3.3.2 6.4 2 7.6 5.6C7.4 15.4 4.6 13 3.5 9.5z"/><path d="M20.5 9.5c-3.3.2-6.4 2-7.6 5.6 3.7.3 6.5-2.1 7.6-5.6z"/><path d="M4 17.5h16c-1.5 2-4.5 3-8 3s-6.5-1-8-3z"/></svg>',
      breaker:
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M9.5 14.5l-2 2a3.5 3.5 0 01-5-5l3-3a3.5 3.5 0 015 0"/><path d="M14.5 9.5l2-2a3.5 3.5 0 015 5l-3 3a3.5 3.5 0 01-5 0"/><path d="M12 2.5v2.5M2.5 12H5M19 12h2.5M12 19v2.5"/></svg>',
      merchant:
        '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="currentColor"/><circle cx="12" cy="12" r="7.2" fill="none" stroke="#050a14" stroke-width="1.4" opacity=".5"/><path d="M14.6 8.8c-.5-.9-1.5-1.4-2.6-1.4-1.6 0-2.7.9-2.7 2.1 0 2.9 5.5 1.6 5.5 4.6 0 1.3-1.2 2.2-2.8 2.2-1.2 0-2.3-.6-2.8-1.6M12 5.8v1.6M12 16.4V18" fill="none" stroke="#050a14" stroke-width="1.6" stroke-linecap="round"/></svg>',
    };
    const CL = {
      fighter: {
        n: 'Fighter',
        a: '#FF8F4F',
        b: '#E2491C',
        h: '#FFE1C4',
        job: 'Warrior',
        theme: ['Forge', 'A furnace glow, a molten emblem and three hammer strikes. Heavy and loud.'],
        vib: {
          level: [90, 50, 140],
          rank: [160, 60, 60, 40, 260],
          job: [120, 80, 120, 80, 300],
          cls: [60, 40, 90],
          goal: [50, 40, 80],
        },
        vo: {
          swap: ['The forge is lit. Lift heavy.', 'Iron in hand. The plan is strength.'],
          level: [
            'Strength recorded. The weight goes up from here.',
            'Your body adapts. So does the System.',
            'Another level forged in iron.',
          ],
          rank: ['The old limit breaks. A harder standard takes its place.', 'Rank reforged. Heavier quests await.'],
          job: ['You have earned the right to carry more.', 'A warrior stands where a fighter stood.'],
        },
      },
      ranger: {
        n: 'Ranger',
        a: '#45F2BC',
        b: '#0FA47A',
        h: '#D6FFF1',
        job: 'Pathfinder',
        theme: ['Trail', 'A contour map, a compass that locks on, and leaves riding the wind. Fast and light.'],
        vib: {
          level: [25, 35, 25, 35, 25, 35, 70],
          rank: [20, 30, 20, 30, 20, 30, 20, 30, 120],
          job: [30, 40, 30, 40, 30, 40, 200],
          cls: [20, 30, 20, 30, 40],
          goal: [20, 30, 40],
        },
        vo: {
          swap: ['The trail is open. Keep moving.', 'Lace up. Distance is the plan.'],
          level: [
            'Your stride lengthens. The trail goes on.',
            'Breath steady. Distance grows.',
            'The horizon moved closer.',
          ],
          rank: ['New ground. The route gets longer.', 'Rank raised. Keep the pace.'],
          job: ['The trail branches. You lead now.', 'A pathfinder does not wait for a map.'],
        },
      },
      monk: {
        n: 'Monk',
        a: '#B9ABFF',
        b: '#6B57EC',
        h: '#F1EDFF',
        job: 'Ascetic',
        theme: ['Stillness', 'Ripples, a lotus and a singing bowl. Slow and calm.'],
        vib: { level: [240], rank: [300, 200, 300], job: [400], cls: [160], goal: [120] },
        vo: {
          swap: ['Breathe in. The plan is stillness.', 'Quiet the noise. Recover and focus.'],
          level: [
            'Stillness deepens. You rise.',
            'The mind settles. The level follows.',
            'Quiet effort, lasting change.',
          ],
          rank: ['A calmer mind holds a higher standard.', 'Rank deepened. Breathe, and continue.'],
          job: ['Less noise. More clarity. A new path.', 'The ascetic needs little and gains much.'],
        },
      },
      breaker: {
        n: 'Chainbreaker',
        a: '#FF6FAE',
        b: '#D0306F',
        h: '#FFE0EF',
        job: 'Unbound',
        theme: ['Release', 'Ripples and drifting petals in Chainbreaker colours.'],
        vib: { level: [240], rank: [300, 200, 300], job: [400], cls: [160], goal: [120] },
        vo: {
          swap: ['Stay free. One day at a time.', 'The chain stays broken.'],
          level: ['Another link broken. You rise.', 'Freedom grows with every clean day.'],
          rank: ['The chain loosens. A higher standard holds.', 'Rank raised. Stay free.'],
          job: ['What held you has lost its grip.', 'A new path, unbound.'],
        },
      },
      merchant: {
        n: 'Merchant',
        a: '#FFD166',
        b: '#D18F17',
        h: '#FFF3CF',
        job: 'Trader',
        theme: [
          'Fortune',
          'Turning rays of light, a spinning gold coin, a slot reel and a pile of coins. Bright and rewarding.',
        ],
        vib: {
          level: [15, 25, 15, 25, 15, 25, 15, 25, 80],
          rank: [15, 20, 15, 20, 15, 20, 15, 20, 15, 20, 160],
          job: [200, 100, 20, 20, 20, 20, 20, 20, 120],
          cls: [15, 25, 15, 25, 40],
          goal: [15, 25, 15, 25, 15],
        },
        vo: {
          swap: ['The ledger is open. Make it count.', 'Every dollar has a job now.'],
          level: [
            'Value increased. Let it compound.',
            'Your account grows. Reinvest.',
            'Small deposits, large returns.',
          ],
          rank: ['Your rating rose. Better deals ahead.', 'Rank appreciated. Hold your position.'],
          job: ['The vault opens to those who keep their word.', 'A trader makes the market move.'],
        },
      },
    };
    const RK = { E: '#8b97b5', D: '#4fd1c5', C: '#5fb4ff', B: '#a98bff', A: '#ff9a4d', S: '#ff4357' };
    let cur = 'fighter';
    const $ = (id) => R0.getElementById(id),
      ov = $('ov'),
      st = $('st'),
      cv = $('fx'),
      cx = cv.getContext('2d'),
      mc = $('mini'),
      mx = mc.getContext('2d');
    const SK = () => (cur === 'breaker' ? 'monk' : cur);
    const T = () => CL[cur],
      pick = (a) => a[Math.floor(Math.random() * a.length)];
    const RM = () => {
      const m = FS().motion;
      return m === 'reduced' || (m !== 'full' && matchMedia('(prefers-reduced-motion: reduce)').matches);
    };

    /* ---------- sound ---------- */
    let AC = null,
      MG = null;
    const ac = () => {
      if (!AC) {
        AC = new (window.AudioContext || window.webkitAudioContext)();
        MG = AC.createGain();
        MG.connect(AC.destination);
      }
      MG.gain.value = [0.35, 0.7, 1.1][FS().vol ?? 1];
      return AC;
    };
    function tone(f, t0, d, { type = 'sine', g = 0.18, to = null, att = 0.01, vib = 0 } = {}) {
      const a = ac(),
        o = a.createOscillator(),
        v = a.createGain(),
        t = a.currentTime + t0;
      o.type = type;
      o.frequency.setValueAtTime(f, t);
      if (to) o.frequency.exponentialRampToValueAtTime(to, t + d);
      if (vib) {
        const l = a.createOscillator(),
          lg = a.createGain();
        l.frequency.value = 5.5;
        lg.gain.value = vib;
        l.connect(lg).connect(o.frequency);
        l.start(t);
        l.stop(t + d + 0.1);
      }
      v.gain.setValueAtTime(0, t);
      v.gain.linearRampToValueAtTime(g, t + att);
      v.gain.exponentialRampToValueAtTime(0.0001, t + d);
      o.connect(v).connect(MG);
      o.start(t);
      o.stop(t + d + 0.1);
    }
    function noise(t0, d, { g = 0.25, f = 900, type = 'lowpass', to = null, q = 1 } = {}) {
      const a = ac(),
        n = Math.floor(a.sampleRate * d),
        bf = a.createBuffer(1, n, a.sampleRate),
        ch = bf.getChannelData(0);
      for (let i = 0; i < n; i++) ch[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2);
      const s = a.createBufferSource(),
        fl = a.createBiquadFilter(),
        v = a.createGain(),
        t = a.currentTime + t0;
      fl.type = type;
      fl.Q.value = q;
      fl.frequency.setValueAtTime(f, t);
      if (to) fl.frequency.exponentialRampToValueAtTime(to, t + d);
      v.gain.value = g;
      s.buffer = bf;
      s.connect(fl).connect(v).connect(MG);
      s.start(t);
    }
    const clang = (t, k = 1, g = 0.16) => {
      noise(t, 0.12, { g: 0.5, f: 300 });
      [523, 1371, 2432, 3260].forEach((f, i) =>
        tone(f * k, t, 1.1 - i * 0.2, { g: g / (i + 1), type: i ? 'sine' : 'triangle' }),
      );
    };
    const whoosh = (t, d = 0.7, g = 0.35) => noise(t, d, { g, f: 300, to: 3200, type: 'bandpass', q: 0.8 });
    const bowl = (t, f = 220, d = 4, g = 0.16) => {
      tone(f, t, d, { g, att: 0.04 });
      tone(f * 1.004, t, d, { g: g * 0.8, att: 0.04 });
      tone(f * 2.76, t, d * 0.7, { g: g * 0.35, att: 0.04 });
      tone(f * 5.4, t, d * 0.4, { g: g * 0.15, att: 0.04 });
    };
    const coin = (t, g = 0.06) => {
      tone(1975 + Math.random() * 300, t, 0.12, { type: 'square', g });
      tone(2637 + Math.random() * 300, t + 0.05, 0.25, { type: 'sine', g: g * 1.4 });
    };
    const flute = (ns, t, st = 0.11, g = 0.1) =>
      ns.forEach((f, i) => tone(f, t + i * st, 0.5, { type: 'sine', g, att: 0.03, vib: 4 }));
    const SFX = {
      fighter: {
        level() {
          clang(0, 0.9);
          clang(0.28, 1.2);
          tone(98, 0.55, 0.9, { type: 'sawtooth', g: 0.09, to: 82 });
          [196, 294, 392].forEach((f) => tone(f, 0.56, 1.1, { type: 'sawtooth', g: 0.035 }));
        },
        rank() {
          tone(60, 0, 1, { g: 0.5, to: 35 });
          noise(0, 0.6, { g: 0.5, f: 700 });
          clang(0.68, 0.8, 0.2);
          clang(0.9, 1.1);
          [147, 220, 294, 370].forEach((f) => tone(f, 0.95, 1.6, { type: 'sawtooth', g: 0.03 }));
        },
        job() {
          noise(0, 0.5, { g: 0.4, f: 400 });
          tone(55, 0, 0.8, { g: 0.45, to: 40 });
          clang(0.45, 0.7, 0.22);
          [220, 277, 330, 440].forEach((f, i) => tone(f, 1.2 + i * 0.1, 1.2, { type: 'sawtooth', g: 0.03 }));
        },
        cls() {
          clang(0, 1.3, 0.12);
        },
        goal() {
          clang(0, 1.5, 0.1);
          clang(0.14, 1.8, 0.07);
        },
        tick() {
          tone(1400, 0, 0.03, { type: 'square', g: 0.02 });
        },
      },
      ranger: {
        level() {
          whoosh(0, 0.6);
          flute([587, 659, 784, 880, 1175], 0.3);
        },
        rank() {
          whoosh(0, 0.4);
          whoosh(0.35, 0.5);
          flute([440, 587, 659, 880], 0.75, 0.1);
          tone(1760, 1.2, 1, { g: 0.04, vib: 6 });
        },
        job() {
          whoosh(0, 1.2, 0.25);
          noise(0.2, 1, { g: 0.12, f: 5000, type: 'highpass' });
          flute([392, 494, 587, 784, 988], 1.1, 0.13, 0.11);
        },
        cls() {
          whoosh(0, 0.35, 0.25);
          flute([880, 1175], 0.15, 0.09, 0.08);
        },
        goal() {
          flute([784, 988, 1175], 0, 0.08, 0.07);
        },
        tick() {
          tone(2200, 0, 0.025, { g: 0.02 });
        },
      },
      monk: {
        level() {
          bowl(0, 220, 4.5);
          bowl(1.1, 330, 3.5, 0.08);
        },
        rank() {
          tone(70, 0, 4, { g: 0.25, att: 0.08 });
          bowl(0.05, 147, 5, 0.14);
          bowl(1.4, 294, 3.5, 0.08);
        },
        job() {
          bowl(0, 196, 5, 0.12);
          noise(0.3, 1.4, { g: 0.08, f: 2500, type: 'bandpass', q: 0.5 });
          bowl(1.6, 392, 4, 0.09);
        },
        cls() {
          bowl(0, 440, 2.5, 0.08);
        },
        goal() {
          bowl(0, 523, 2, 0.07);
        },
        tick() {
          tone(880, 0, 0.08, { g: 0.015, att: 0.01 });
        },
      },
      merchant: {
        level() {
          for (let i = 0; i < 9; i++) coin(i * 0.06);
          noise(0.6, 0.15, { g: 0.35, f: 4000, type: 'highpass' });
          [1568, 2093, 2637].forEach((f, i) => tone(f, 0.62 + i * 0.05, 0.9, { g: 0.07 }));
        },
        rank() {
          for (let i = 0; i < 5; i++) coin(i * 0.09, 0.05);
          tone(392, 0.7, 1.2, { type: 'triangle', g: 0.1 });
          tone(784, 0.75, 1.4, { g: 0.06 });
          for (let i = 0; i < 10; i++) coin(0.9 + i * 0.05, 0.04);
        },
        job() {
          tone(70, 0, 0.6, { g: 0.4, to: 50 });
          noise(0, 0.9, { g: 0.18, f: 600 });
          for (let i = 0; i < 6; i++) tone(800, 0.1 + i * 0.12, 0.05, { type: 'square', g: 0.03 });
          tone(55, 0.9, 0.6, { g: 0.5, to: 40 });
          for (let i = 0; i < 14; i++) coin(1.1 + i * 0.05, 0.04);
        },
        cls() {
          coin(0);
          coin(0.08);
          coin(0.16);
        },
        goal() {
          coin(0);
          coin(0.1);
        },
        tick() {
          coin(0, 0.025);
        },
      },
    };
    const play = (k) => {
      if (FS().snd)
        try {
          ac().resume();
          SFX[SK()][k]();
        } catch (e) {}
    };
    const buzz = (k) => vib(T().vib[k]);

    /* ---------- particles ---------- */
    let P = [],
      raf = 0;
    function fit(c, x) {
      const d = devicePixelRatio || 1;
      c.width = innerWidth * d;
      c.height = innerHeight * d;
      x.setTransform(d, 0, 0, d, 0, 0);
    }
    const R = (a, b) => a + Math.random() * (b - a);
    function emit(type, n, o = {}) {
      if (o.cv !== mx && !ov.classList.contains('on')) return;
      if (RM()) n = Math.min(n, 8);
      const w = innerWidth,
        h = innerHeight,
        t = T(),
        cols = o.cols || [t.a, t.h, t.b];
      for (let i = 0; i < n; i++) {
        const p = {
          t: type,
          c: pick(cols),
          l: 1,
          rot: R(0, 6.3),
          vr: R(-0.1, 0.1),
          ph: R(0, 6.3),
          cv: o.cv || cx,
          x: o.x ?? w / 2,
          y: o.y ?? h * 0.42,
        };
        if (type === 'spark') {
          const ang = R(o.a0 ?? Math.PI * 1.05, o.a1 ?? Math.PI * 1.95),
            sp = R(6, 16);
          p.vx = Math.cos(ang) * sp;
          p.vy = Math.sin(ang) * sp;
          p.g = 0.45;
          p.d = R(0.015, 0.03);
          p.r = R(1.2, 2.4);
        } else if (type === 'ember') {
          p.x = R(0, w);
          p.y = h + R(0, h * 0.3);
          p.vx = R(-0.4, 0.4);
          p.vy = -R(1, 3);
          p.g = 0;
          p.d = R(0.004, 0.008);
          p.r = R(1, 2.8);
        } else if (type === 'shard') {
          const ang = R(0, 6.3),
            sp = R(3, 10);
          p.vx = Math.cos(ang) * sp;
          p.vy = Math.sin(ang) * sp - 3;
          p.g = 0.3;
          p.d = R(0.008, 0.016);
          p.r = R(3, 7);
          p.c = pick(['#7a8296', '#b9c1d4', '#4a5163', t.a]);
        } else if (type === 'wind') {
          p.x = R(-w, 0);
          p.y = R(h * 0.1, h * 0.9);
          p.vx = R(18, 34);
          p.vy = 0;
          p.g = 0;
          p.d = R(0.01, 0.02);
          p.len = R(80, 240);
          p.c = pick([t.h, '#ffffff', t.a]);
        } else if (type === 'leaf') {
          p.x = o.x ?? R(-60, -10);
          p.y = o.y ?? R(h * 0.15, h * 0.85);
          p.vx = o.vx ?? R(4, 9);
          p.vy = R(-1.5, 1.5);
          p.g = o.g ?? 0;
          p.d = R(0.004, 0.008);
          p.r = R(5, 9);
          p.vr = R(-0.2, 0.2);
          p.c = pick([t.a, t.b, '#9BE8C9', '#3FC79A']);
        } else if (type === 'petal') {
          p.x = o.x ?? R(0, w);
          p.y = o.y ?? R(-h * 0.4, -10);
          p.vx = R(-0.6, 0.6);
          p.vy = o.vy ?? R(0.6, 1.6);
          p.g = 0;
          p.d = R(0.002, 0.005);
          p.r = R(5, 9);
          p.vr = R(-0.04, 0.04);
          p.c = pick([t.a, t.h, '#ffffff', '#D8CFFF']);
        } else if (type === 'coin') {
          p.x = o.x ?? R(w * 0.05, w * 0.95);
          p.y = o.y ?? R(-h * 0.6, -20);
          const up = o.up;
          p.vx = up ? R(-6, 6) : R(-0.8, 0.8);
          p.vy = up ? R(-14, -6) : R(2, 6);
          p.g = 0.3;
          p.d = R(0.004, 0.007);
          p.r = R(7, 12);
          p.spin = R(0.15, 0.35);
          p.floor = o.floor ? h - R(4, 40) : 0;
        } else if (type === 'orbit') {
          p.t = 'leaf';
          p.orb = { cx: o.x, cy: o.y, r: R(85, 155), a: R(0, 6.3), w: R(0.045, 0.085) };
          p.vx = p.vy = 0;
          p.g = 0;
          p.d = 0.0015;
          p.r = R(5, 9);
          p.c = pick([t.a, t.b, '#9BE8C9', '#3FC79A']);
        } else if (type === 'glint') {
          p.x = (o.x ?? w / 2) + R(-150, 150);
          p.y = (o.y ?? h * 0.42) + R(-90, 90);
          p.vx = p.vy = 0;
          p.g = 0;
          p.d = R(0.015, 0.03);
          p.r = R(5, 11);
          p.l = 1.4;
          p.c = pick(['#ffffff', t.h]);
        } else if (type === 'mote') {
          p.x = R(0, w);
          p.y = R(0, h);
          p.vx = R(-0.2, 0.2);
          p.vy = -R(0.1, 0.5);
          p.g = 0;
          p.d = R(0.003, 0.006);
          p.r = R(1, 2.4);
        }
        P.push(p);
      }
      if (!raf) loop();
    }
    function draw(x, p) {
      x.globalAlpha = Math.max(0, Math.min(1, p.l));
      x.fillStyle = x.strokeStyle = p.c;
      if (p.t === 'spark') {
        x.lineWidth = p.r;
        x.lineCap = 'round';
        x.beginPath();
        x.moveTo(p.x, p.y);
        x.lineTo(p.x - p.vx * 2.2, p.y - p.vy * 2.2);
        x.stroke();
      } else if (p.t === 'wind') {
        x.lineWidth = 1.6;
        x.beginPath();
        x.moveTo(p.x, p.y);
        x.lineTo(p.x - p.len, p.y);
        x.stroke();
      } else if (p.t === 'shard') {
        x.save();
        x.translate(p.x, p.y);
        x.rotate(p.rot);
        x.beginPath();
        x.moveTo(-p.r, -p.r * 0.6);
        x.lineTo(p.r, -p.r * 0.2);
        x.lineTo(-p.r * 0.2, p.r);
        x.closePath();
        x.fill();
        x.restore();
      } else if (p.t === 'leaf') {
        x.save();
        x.translate(p.x, p.y);
        x.rotate(p.rot);
        x.beginPath();
        x.ellipse(0, 0, p.r, p.r * 0.42, 0, 0, 7);
        x.fill();
        x.globalAlpha *= 0.5;
        x.strokeStyle = '#05070d';
        x.lineWidth = 1;
        x.beginPath();
        x.moveTo(-p.r, 0);
        x.lineTo(p.r, 0);
        x.stroke();
        x.restore();
      } else if (p.t === 'petal') {
        x.save();
        x.translate(p.x, p.y);
        x.rotate(p.rot);
        x.beginPath();
        x.ellipse(0, 0, p.r * 0.55, p.r, 0, 0, 7);
        x.fill();
        x.restore();
      } else if (p.t === 'coin' && p.rest) {
        x.save();
        x.translate(p.x, p.y);
        x.fillStyle = '#8a5a08';
        x.beginPath();
        x.ellipse(0, 2, p.r, p.r * 0.38, 0, 0, 7);
        x.fill();
        x.fillStyle = '#FFD166';
        x.beginPath();
        x.ellipse(0, 0, p.r, p.r * 0.38, 0, 0, 7);
        x.fill();
        x.restore();
      } else if (p.t === 'coin') {
        const s = Math.abs(Math.cos(p.ph));
        x.save();
        x.translate(p.x, p.y);
        x.fillStyle = '#B97C10';
        x.beginPath();
        x.ellipse(0, 0, p.r * Math.max(0.12, s), p.r, 0, 0, 7);
        x.fill();
        x.fillStyle = Math.cos(p.ph) > 0 ? '#FFD166' : '#F2B33D';
        x.beginPath();
        x.ellipse(0, 0, p.r * Math.max(0.08, s) * 0.8, p.r * 0.8, 0, 0, 7);
        x.fill();
        if (s > 0.6) {
          x.fillStyle = '#FFF3CF';
          x.globalAlpha *= 0.8;
          x.fillRect(-p.r * 0.15 * s, -p.r * 0.45, p.r * 0.3 * s, p.r * 0.9);
        }
        x.restore();
      } else if (p.t === 'glint') {
        const k = Math.sin(Math.min(1, p.l) * Math.PI) * p.r;
        x.save();
        x.translate(p.x, p.y);
        x.beginPath();
        x.moveTo(0, -k);
        x.lineTo(k * 0.18, -k * 0.18);
        x.lineTo(k, 0);
        x.lineTo(k * 0.18, k * 0.18);
        x.lineTo(0, k);
        x.lineTo(-k * 0.18, k * 0.18);
        x.lineTo(-k, 0);
        x.lineTo(-k * 0.18, -k * 0.18);
        x.closePath();
        x.fill();
        x.restore();
      } else {
        x.beginPath();
        x.arc(p.x, p.y, p.r, 0, 7);
        x.fill();
      }
    }
    function loop() {
      const w = innerWidth,
        h = innerHeight;
      for (const x of [cx, mx]) {
        x.clearRect(0, 0, w, h);
        x.globalCompositeOperation = 'lighter';
      }
      P = P.filter((p) => p.l > 0 && p.y < h + 80 && p.x < w + 300);
      for (const p of P) {
        if (p.orb) {
          p.orb.a += p.orb.w;
          p.x = p.orb.cx + Math.cos(p.orb.a) * p.orb.r;
          p.y = p.orb.cy + Math.sin(p.orb.a) * p.orb.r * 0.6;
          p.rot = p.orb.a + 1.57;
          p.l -= p.d;
          p.cv.globalCompositeOperation = 'source-over';
          draw(p.cv, p);
          continue;
        }
        p.ph += p.spin || 0;
        p.rot += p.vr;
        if (p.t === 'leaf') {
          p.vy += Math.sin((p.ph += 0.08)) * 0.12;
        }
        if (p.t === 'petal') {
          p.x += Math.sin((p.ph += 0.03)) * 0.8;
        }
        if (p.t === 'ember') {
          p.x += Math.sin((p.ph += 0.05)) * 0.4;
          p.l -= Math.random() < 0.05 ? 0.04 : 0;
        }
        p.x += p.vx;
        p.y += p.vy;
        p.vy += p.g || 0;
        if (p.floor && p.y >= p.floor) {
          p.y = p.floor;
          if (p.vy > 2.5) {
            p.vy *= -0.32;
            p.vx *= 0.5;
          } else {
            p.rest = 1;
            p.vy = p.vx = p.g = 0;
            p.spin = 0;
            p.d = 0.003;
          }
        }
        if (p.t === 'spark') {
          p.vx *= 0.97;
        }
        p.l -= p.d;
        if (p.t === 'coin' || p.t === 'leaf') {
          p.cv.globalCompositeOperation = 'source-over';
        } else p.cv.globalCompositeOperation = 'lighter';
        draw(p.cv, p);
      }
      cx.globalAlpha = mx.globalAlpha = 1;
      raf = P.length ? requestAnimationFrame(loop) : 0;
    }

    /* ---------- helpers ---------- */
    const A = (el, k, o = {}) => {
      if (RM()) {
        const L = { ...k[k.length - 1] },
          op = L.opacity ?? 1;
        delete L.offset;
        delete L.easing;
        delete L.opacity;
        for (const p in L)
          try {
            el.style[p] = L[p];
          } catch (e) {}
        return el.animate([{ opacity: k[0].opacity ?? (op ? 0 : 1) }, { opacity: op }], {
          duration: 200,
          fill: 'forwards',
          delay: Math.min(o.delay || 0, 300),
        });
      }
      return el.animate(k, { fill: 'forwards', easing: 'cubic-bezier(.2,.8,.2,1)', ...o });
    };
    const wait = (ms) => new Promise((r) => setTimeout(r, RM() ? Math.min(ms, 150) : ms));
    async function type(el, s, ms = 28) {
      if (!el) return;
      el.textContent = '';
      if (RM()) {
        el.textContent = s;
        return;
      }
      for (const ch of s) {
        if (!el.isConnected) return;
        el.textContent += ch;
        await wait(ms);
      }
    }
    let busy = false;
    const lay = (html, css) => {
      const d = document.createElement('div');
      d.className = 'lay';
      d.style.cssText = css || '';
      d.innerHTML = html;
      return d;
    };
    function open(html) {
      fit(cv, cx);
      st.innerHTML = html;
      ov.classList.add('on');
      $('tap').style.opacity = 0;
      $('bgfx').innerHTML = '';
      busy = true;
    }
    function ready() {
      $('tap').style.opacity = 1;
      busy = false;
    }
    function closeOv() {
      TM.forEach(clearInterval);
      TM = [];
      ov.querySelectorAll(':scope>.lay').forEach((e) => e.remove());
      ov.classList.remove('on');
      P = P.filter((p) => p.cv === mx);
      st.innerHTML = '';
      $('bgfx').innerHTML = '';
      ov.querySelectorAll('.gate').forEach((e) => e.remove());
      busy = false;
      const r = DONE;
      DONE = null;
      if (r) r();
    }
    ov.onclick = () => {
      if (busy && !FS().skip) return;
      closeOv();
    };
    function shake(k = 1) {
      if (RM()) return;
      st.animate(
        [
          { transform: 'translate(0,0)' },
          { transform: 'translate(' + -9 * k + 'px,' + 5 * k + 'px)' },
          { transform: 'translate(' + 8 * k + 'px,' + -6 * k + 'px)' },
          { transform: 'translate(' + -5 * k + 'px,' + -3 * k + 'px)' },
          { transform: 'translate(' + 3 * k + 'px,' + 4 * k + 'px)' },
          { transform: 'translate(0,0)' },
        ],
        { duration: 380 },
      );
    }
    const flash = (c = '#fff', a = 0.5, d = 450) =>
      ov.animate(
        [
          { boxShadow: 'inset 0 0 0 100vmax ' + c.replace(')', ',' + a + ')').replace('rgb', 'rgba') },
          { boxShadow: 'inset 0 0 0 100vmax rgba(0,0,0,0)' },
        ],
        { duration: d },
      );
    const ripple = (n, gap, size = 80) => {
      for (let i = 0; i < n; i++)
        setTimeout(() => {
          const r = lay(
            '',
            'left:50%;top:42%;width:' +
              size +
              'px;height:' +
              size +
              'px;margin:-' +
              size / 2 +
              'px;border:2px solid var(--glow);border-radius:50%',
          );
          $('bgfx').append(r);
          A(
            r,
            [
              { transform: 'scale(.4)', opacity: 0.9 },
              { transform: 'scale(8)', opacity: 0 },
            ],
            { duration: 2600, easing: 'cubic-bezier(.1,.6,.3,1)' },
          );
        }, i * gap);
    };
    const lotus = () =>
      '<svg class="lay" viewBox="-100 -100 200 200" style="left:50%;top:50%;width:300px;height:300px;margin:-150px;z-index:-1;overflow:visible" id="lot">' +
      Array.from(
        { length: 8 },
        (_, i) =>
          '<g transform="rotate(' +
          i * 45 +
          ')"><path class="pt" d="M0 0 C 22 -30 18 -70 0 -92 C -18 -70 -22 -30 0 0Z" fill="var(--glow)" fill-opacity=".22" stroke="var(--hi)" stroke-opacity=".7" stroke-width="1.4" style="transform-origin:0 0;transform:scale(0)"/></g>',
      ).join('') +
      '</svg>';
    const voice = (k) => (FS().voice ? '"' + pick(T().vo[k]) + '"' : '');

    /* ---------- scene pieces ---------- */
    let TM = [];
    const every = (ms, f) => {
        TM.push(setInterval(f, ms));
      },
      later = (ms, f) => {
        TM.push(setTimeout(f, ms));
      };
    const snd = (f) => {
      if (FS().snd && ov.classList.contains('on'))
        try {
          ac().resume();
          f();
        } catch (e) {}
    };
    function vib(p) {
      if (!FS().vib || !p) return;
      try {
        if (navigator.vibrate) navigator.vibrate(p);
        else {
          const H = window.Capacitor && Capacitor.Plugins && Capacitor.Plugins.Haptics;
          if (H)
            H.vibrate({
              duration: Math.min(
                400,
                [].concat(p).reduce((a, b, i) => (i % 2 ? a : a + b), 0),
              ),
            });
        }
      } catch (e) {}
    }
    const shock = (x, y, col = 'var(--glow)', size = 90, dur = 700, w = 4) => {
      const r = lay(
        '',
        'left:' +
          x +
          'px;top:' +
          y +
          'px;width:' +
          size +
          'px;height:' +
          size +
          'px;margin:-' +
          size / 2 +
          'px;border:' +
          w +
          'px solid ' +
          col +
          ';border-radius:50%;z-index:1',
      );
      ov.append(r);
      A(
        r,
        [
          { transform: 'scale(.3)', opacity: 1 },
          { transform: 'scale(7)', opacity: 0 },
        ],
        { duration: dur, easing: 'cubic-bezier(.1,.7,.3,1)' },
      );
      later(dur + 50, () => r.remove());
    };
    const ctr = (el) => {
      const r = el.getBoundingClientRect();
      return [r.left + r.width / 2, r.top + r.height / 2, r];
    };
    // Fighter
    function forgeBG() {
      const g = lay(
          '',
          'inset:-10%;background:radial-gradient(55% 42% at 50% 58%,color-mix(in srgb,var(--glow2) 75%,transparent),color-mix(in srgb,var(--glow2) 18%,transparent) 55%,transparent 75%)',
        ),
        f = lay(
          '',
          'left:0;right:0;bottom:0;height:38%;background:linear-gradient(0deg,color-mix(in srgb,var(--glow) 55%,transparent),transparent)',
        );
      $('bgfx').append(g, f);
      A(
        g,
        [
          { opacity: 0, transform: 'scale(.6)' },
          { opacity: 1, transform: 'scale(1)' },
        ],
        { duration: 1000 },
      );
      later(1000, () =>
        g.animate(
          [
            { opacity: 1, transform: 'scale(1)' },
            { opacity: 0.7, transform: 'scale(.96)' },
            { opacity: 1, transform: 'scale(1.03)' },
          ],
          { duration: 1500, iterations: Infinity, easing: 'ease-in-out' },
        ),
      );
      A(f, [{ opacity: 0 }, { opacity: 1 }], { duration: 900 });
      every(110, () => emit('ember', 3));
      return g;
    }
    const sigil = (id = 'sg', sz = 300) =>
      '<svg class="lay" id="' +
      id +
      '" viewBox="-150 -150 300 300" style="left:50%;top:50%;width:' +
      sz +
      'px;height:' +
      sz +
      'px;margin:-' +
      sz / 2 +
      'px;z-index:-1;overflow:visible"><defs><linearGradient id="mol' +
      id +
      '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" style="stop-color:#fff"/><stop offset=".35" style="stop-color:var(--hi)"/><stop offset=".7" style="stop-color:var(--glow)"/><stop offset="1" style="stop-color:var(--glow2)"/></linearGradient></defs>' +
      '<circle class="sgd" r="134" fill="none" stroke="var(--glow)" stroke-opacity=".55" stroke-width="12" stroke-dasharray="3 9" style="transform-origin:0 0"/>' +
      '<polygon class="sgp" points="0,-114 99,-57 99,57 0,114 -99,57 -99,-57" fill="none" stroke="url(#mol' +
      id +
      ')" stroke-width="5" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/>' +
      '<polygon class="sgp" points="0,-90 78,-45 78,45 0,90 -78,45 -78,-45" fill="none" stroke="url(#mol' +
      id +
      ')" stroke-width="2" stroke-opacity=".6" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/>' +
      '<g class="hm" opacity="0">' +
      [-42, 42]
        .map(
          (a) =>
            '<g transform="rotate(' +
            a +
            ')"><rect x="-6" y="-66" width="12" height="150" rx="4" fill="url(#mol' +
            id +
            ')"/><rect x="-34" y="-100" width="68" height="34" rx="5" fill="url(#mol' +
            id +
            ')"/></g>',
        )
        .join('') +
      '</g></svg>';
    function sigilIn(id = 'sg') {
      const s = $(id);
      s.querySelectorAll('.sgp').forEach((p, i) =>
        A(p, [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], {
          duration: 800,
          delay: i * 200,
          easing: 'ease-in-out',
        }),
      );
      s.querySelector('.sgd').animate([{ transform: 'rotate(0)' }, { transform: 'rotate(360deg)' }], {
        duration: 16000,
        iterations: Infinity,
      });
      A(
        s.querySelector('.hm'),
        [
          { opacity: 0, transform: 'scale(.7)' },
          { opacity: 0.32, transform: 'scale(1)' },
        ],
        { duration: 700, delay: 500 },
      );
    }
    function strike(el, k = 1) {
      const [x, y, r] = ctr(el);
      shake(k);
      flash('rgb(255,190,120)', 0.18 + 0.12 * k, 300);
      emit('spark', Math.round(26 * k), { x, y: r.bottom - r.height * 0.15, a0: Math.PI * 1.05, a1: Math.PI * 1.95 });
      emit('spark', Math.round(12 * k), { x, y, a0: 0, a1: Math.PI * 2 });
      snd(() => clang(0, 0.75 + k * 0.18, 0.1 + 0.05 * k));
      vib(30 + 35 * k);
      if (k >= 2) shock(x, y, 'var(--hi)', 80, 650, 5);
    }
    const hot = '0 0 10px #fff,0 0 30px #fff,0 0 60px var(--hi),0 0 110px var(--glow)',
      cool = '0 0 18px var(--glow),0 0 48px var(--glow),0 0 90px var(--glow2)';
    // Ranger
    function contourBG() {
      let s =
        '<svg class="lay" id="ctr" viewBox="-200 -200 400 400" preserveAspectRatio="xMidYMid slice" style="left:0;top:-8%;width:100%;height:100%">';
      for (let i = 0; i < 8; i++) {
        const r = 24 + i * 24;
        let d = '';
        for (let j = 0; j <= 36; j++) {
          const a = (j / 36) * Math.PI * 2,
            rr = r * (1 + 0.13 * Math.sin(a * 3 + i * 0.7) + 0.06 * Math.sin(a * 5 - i * 1.3));
          d += (j ? 'L' : 'M') + (Math.cos(a) * rr).toFixed(1) + ' ' + (Math.sin(a) * rr * 0.78).toFixed(1);
        }
        s +=
          '<path d="' +
          d +
          'Z" fill="none" stroke="var(--glow)" stroke-opacity="' +
          (0.42 - i * 0.04).toFixed(2) +
          '" stroke-width="' +
          (i % 3 === 0 ? 1.8 : 1) +
          '" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1" class="cl"/>';
      }
      s +=
        [...Array(9)]
          .map(
            (_, i) =>
              '<line x1="' +
              (-200 + i * 50) +
              '" y1="-200" x2="' +
              (-200 + i * 50) +
              '" y2="200" stroke="var(--glow)" stroke-opacity=".07"/><line x1="-200" y1="' +
              (-200 + i * 50) +
              '" x2="200" y2="' +
              (-200 + i * 50) +
              '" stroke="var(--glow)" stroke-opacity=".07"/>',
          )
          .join('') + '</svg>';
      $('bgfx').insertAdjacentHTML('beforeend', s);
      const c = $('ctr');
      c.querySelectorAll('.cl').forEach((p, i) =>
        A(p, [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 1400, delay: i * 90, easing: 'ease-out' }),
      );
      c.animate([{ transform: 'scale(1) rotate(0)' }, { transform: 'scale(1.18) rotate(6deg)' }], {
        duration: 12000,
        fill: 'forwards',
      });
      every(800, () => emit('wind', 5));
      emit('mote', 30);
    }
    const rose = (id = 'rs', sz = 300) =>
      '<svg class="lay" id="' +
      id +
      '" viewBox="-150 -150 300 300" style="left:50%;top:50%;width:' +
      sz +
      'px;height:' +
      sz +
      'px;margin:-' +
      sz / 2 +
      'px;z-index:-1;overflow:visible">' +
      '<circle r="140" fill="none" stroke="var(--glow)" stroke-opacity=".55" stroke-width="1.6"/><circle r="104" fill="none" stroke="var(--glow)" stroke-opacity=".25" stroke-width="1"/>' +
      [...Array(72)]
        .map(
          (_, i) =>
            '<line x1="0" y1="-140" x2="0" y2="' +
            (i % 9 === 0 ? -122 : -131) +
            '" stroke="var(--glow)" stroke-opacity="' +
            (i % 9 === 0 ? 0.95 : 0.45) +
            '" stroke-width="' +
            (i % 9 === 0 ? 2.6 : 1.1) +
            '" transform="rotate(' +
            i * 5 +
            ')"/>',
        )
        .join('') +
      ['N', 'E', 'S', 'W']
        .map(
          (l, i) =>
            '<text transform="rotate(' +
            i * 90 +
            ') translate(0 -108)" text-anchor="middle" dominant-baseline="middle" font-family="Rajdhani,sans-serif" font-weight="700" font-size="17" fill="var(--hi)">' +
            l +
            '</text>',
        )
        .join('') +
      '<g class="rsr" style="transform-origin:0 0"><polygon points="0,-96 15,-15 96,0 15,15 0,96 -15,15 -96,0 -15,-15" fill="var(--glow)" fill-opacity=".14" stroke="var(--glow)" stroke-opacity=".8" stroke-width="1.6"/><polygon points="0,-64 8,-8 64,0 8,8 0,64 -8,8 -64,0 -8,-8" fill="var(--glow)" fill-opacity=".1" stroke="var(--hi)" stroke-opacity=".5" transform="rotate(45)"/><polygon points="0,-138 11,-112 -11,-112" fill="var(--hi)"/></g></svg>';
    function roseSpin(id = 'rs', dur = 1700) {
      const s = $(id);
      A(
        s,
        [
          { opacity: 0, transform: 'scale(.5)' },
          { opacity: 1, transform: 'scale(1)' },
        ],
        { duration: 600 },
      );
      return A(
        s.querySelector('.rsr'),
        [
          { transform: 'rotate(-1080deg)' },
          { transform: 'rotate(18deg)', offset: 0.78 },
          { transform: 'rotate(-7deg)', offset: 0.9 },
          { transform: 'rotate(0)' },
        ],
        { duration: dur, easing: 'cubic-bezier(.25,.6,.25,1)' },
      );
    }
    const lockSnd = () =>
      snd(() => {
        tone(2400, 0, 0.05, { type: 'square', g: 0.04 });
        tone(1320, 0.02, 0.5, { type: 'triangle', g: 0.08 });
      });
    function release() {
      for (const p of P)
        if (p.orb) {
          const a = p.orb.a,
            sp = p.orb.r * p.orb.w;
          p.vx = -Math.sin(a) * sp + R(7, 14);
          p.vy = Math.cos(a) * sp * 0.6 + R(-2, 2);
          p.orb = null;
          p.d = 0.012;
        }
    }
    // Merchant
    function raysBG() {
      let s =
        '<svg class="lay" id="ry" viewBox="-100 -100 200 200" preserveAspectRatio="xMidYMid slice" style="left:0;top:-8%;width:100%;height:100%"><g class="rr" style="transform-origin:0 0">';
      for (let i = 0; i < 18; i++) {
        const a = ((i * 20 - 5) * Math.PI) / 180,
          b = ((i * 20 + 5) * Math.PI) / 180;
        s +=
          '<path d="M0 0L' +
          (Math.cos(a) * 170).toFixed(1) +
          ' ' +
          (Math.sin(a) * 170).toFixed(1) +
          'L' +
          (Math.cos(b) * 170).toFixed(1) +
          ' ' +
          (Math.sin(b) * 170).toFixed(1) +
          'Z" fill="var(--glow)" fill-opacity="' +
          (i % 2 ? 0.07 : 0.14) +
          '"/>';
      }
      s +=
        '</g><circle r="60" fill="url(#rg)"/><defs><radialGradient id="rg"><stop offset="0" style="stop-color:var(--glow);stop-opacity:.45"/><stop offset="1" style="stop-color:var(--glow);stop-opacity:0"/></radialGradient></defs></svg>';
      $('bgfx').insertAdjacentHTML('beforeend', s);
      const y = $('ry');
      A(
        y,
        [
          { opacity: 0, transform: 'scale(.6)' },
          { opacity: 1, transform: 'scale(1)' },
        ],
        { duration: 900 },
      );
      y.querySelector('.rr').animate([{ transform: 'rotate(0)' }, { transform: 'rotate(360deg)' }], {
        duration: 30000,
        iterations: Infinity,
      });
      every(240, () => emit('glint', 1, { y: innerHeight * 0.42 }));
    }
    const bigCoin = (id = 'bc', sz = 210) =>
      '<div class="lay" id="' +
      id +
      '" style="left:50%;top:50%;width:' +
      sz +
      'px;height:' +
      sz +
      'px;margin:-' +
      sz / 2 +
      'px;z-index:-1;perspective:800px;opacity:.3"><div class="bci" style="width:100%;height:100%"><svg viewBox="-100 -100 200 200" style="width:100%;height:100%;overflow:visible"><circle r="97" fill="#8a5a08"/><circle r="90" fill="#F2B33D"/><circle r="77" fill="none" stroke="#B97C10" stroke-width="4" stroke-dasharray="2 6"/><circle r="66" fill="#FFD166"/><circle r="66" fill="none" stroke="#B97C10" stroke-width="2"/><path d="M-36 -58 A68 68 0 0 1 44 -50" stroke="#FFF3CF" stroke-width="9" fill="none" stroke-linecap="round" opacity=".8"/></svg></div></div>';
    function reelTicks(dur, n) {
      const ts = [];
      for (let i = 1; i <= n; i++) ts.push(dur * (1 - Math.pow(1 - i / n, 1 / 3)));
      snd(() => ts.forEach((t) => tone(2600, t / 1000, 0.03, { type: 'square', g: 0.03 })));
      const pat = [];
      let last = 0;
      for (const t of ts) {
        pat.push(Math.max(0, Math.round(t - last - 8)), 8);
        last = t;
      }
      vib(pat.slice(1));
    }
    const jackpot = (t = 0) =>
      snd(() => {
        noise(t, 0.15, { g: 0.35, f: 4000, type: 'highpass' });
        [1568, 2093, 2637, 3136].forEach((f, i) => tone(f, t + 0.02 + i * 0.05, 1.1, { g: 0.07 }));
        for (let i = 0; i < 16; i++) coin(t + 0.15 + i * 0.055, 0.035);
      });
    const fountain = (x, y, n = 50) => emit('coin', n, { up: 1, x, y, floor: 1 });

    /* ---------- moments ---------- */
    const LV = {
      get from() {
        return D.from;
      },
      get to() {
        return D.to;
      },
    };
    const LVL = {
      async fighter(n, nw) {
        forgeBG();
        type($('s'), '[ SYSTEM ]');
        snd(() => noise(0, 2.6, { g: 0.2, f: 150, to: 700 }));
        nw.insertAdjacentHTML('afterbegin', sigil('sg', 250));
        sigilIn();
        n.textContent = LV.to;
        n.style.opacity = 0;
        n.style.color = '#fff';
        await wait(900);
        for (const [k, op] of [
          [1, 0.4],
          [1.3, 0.75],
          [2.2, 1],
        ]) {
          A(
            n,
            [
              { opacity: op * 0.6, transform: 'scale(1.18)', filter: 'blur(4px)', textShadow: hot },
              { opacity: op, transform: 'scale(1)', filter: 'blur(0)', textShadow: hot },
            ],
            { duration: 220 },
          );
          strike(n, k);
          $('sg').animate([{ transform: 'scale(1.06)' }, { transform: 'scale(1)' }], { duration: 260 });
          await wait(k > 2 ? 150 : 430);
        }
        nw.insertAdjacentHTML(
          'beforeend',
          '<svg class="lay" viewBox="0 0 300 40" style="left:50%;bottom:-20px;width:300px;margin-left:-150px;height:40px"><path id="ck" d="M150 2 L128 14 L104 10 L78 24 L52 20 M150 2 L170 16 L196 12 L222 26 L250 22 M128 14 L120 32 M196 12 L206 34" fill="none" stroke="var(--hi)" stroke-width="2.5" stroke-linecap="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/></svg>',
        );
        A($('ck'), [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 260 });
        emit('ember', 50);
        A(
          n,
          [
            { textShadow: hot, color: '#fff' },
            { textShadow: cool, color: '#fff' },
          ],
          { duration: 2200, delay: 300, easing: 'ease-out' },
        );
        A(
          $('t'),
          [
            { transform: 'scale(1.7)', opacity: 0, filter: 'blur(6px)' },
            { transform: 'none', opacity: 1, filter: 'blur(0)' },
          ],
          { duration: 360, delay: 120 },
        );
      },
      async ranger(n, nw) {
        contourBG();
        type($('s'), '[ SYSTEM ]', 22);
        snd(() => {
          whoosh(0, 1.4, 0.3);
          whoosh(0.9, 0.6, 0.2);
        });
        vib(T().vib.level);
        nw.insertAdjacentHTML('afterbegin', rose('rs', 255));
        const sp = roseSpin();
        const [x, y] = ctr(nw);
        emit('orbit', 28, { x, y });
        n.style.opacity = 0;
        n.textContent = LV.to;
        await wait(1250);
        lockSnd();
        shock(x, y, 'var(--glow)', 90, 800, 3);
        A(
          n,
          [
            { transform: 'translateX(300px) skewX(-25deg)', opacity: 0, filter: 'blur(8px)' },
            { transform: 'translateX(-14px) skewX(6deg)', opacity: 1, filter: 'blur(0)', offset: 0.75 },
            { transform: 'none', opacity: 1 },
          ],
          { duration: 460 },
        );
        snd(() => flute([587, 659, 784, 880, 1175], 0.15));
        await wait(350);
        release();
        emit('wind', 30);
        emit('leaf', 18);
        nw.insertAdjacentHTML(
          'beforeend',
          '<svg class="lay" viewBox="0 0 300 30" style="left:50%;bottom:-16px;width:300px;margin-left:-150px;height:30px"><path id="tr" d="M10 20 C 70 2 110 28 160 14 S 250 4 290 16" fill="none" stroke="var(--glow)" stroke-width="3" stroke-linecap="round" stroke-dasharray="2 9" pathLength="300" style="stroke-dashoffset:300"/>' +
            [30, 80, 130, 180, 230, 280]
              .map(
                (xx, i) =>
                  '<circle class="fp" cx="' +
                  xx +
                  '" cy="' +
                  [15, 11, 19, 13, 10, 15][i] +
                  '" r="3.5" fill="var(--hi)" opacity="0"/>',
              )
              .join('') +
            '</svg>',
        );
        A($('tr'), [{ strokeDashoffset: 300 }, { strokeDashoffset: 0 }], { duration: 800, easing: 'ease-in-out' });
        nw.querySelectorAll('.fp').forEach((f, i) =>
          A(
            f,
            [
              { opacity: 0, transform: 'scale(2)' },
              { opacity: 1, transform: 'scale(1)' },
            ],
            { duration: 200, delay: 120 + i * 120 },
          ),
        );
        A(
          $('t'),
          [
            { transform: 'translateX(-80px) skewX(15deg)', opacity: 0 },
            { transform: 'none', opacity: 1 },
          ],
          { duration: 420, delay: 150 },
        );
      },
      async monk(n, nw) {
        type($('s'), '[ SYSTEM ]', 60);
        play('level');
        buzz('level');
        ripple(3, 700);
        nw.insertAdjacentHTML('afterbegin', lotus());
        n.style.opacity = 0;
        n.textContent = LV.to;
        emit('mote', 40);
        R0.querySelectorAll('#lot .pt').forEach((p, i) =>
          A(p, [{ transform: 'scale(0) rotate(-30deg)' }, { transform: 'scale(1) rotate(0)' }], {
            duration: 1600,
            delay: 300 + i * 90,
            easing: 'cubic-bezier(.2,.7,.2,1)',
          }),
        );
        A($('lot'), [{ transform: 'rotate(0)' }, { transform: 'rotate(45deg)' }], { duration: 9000, easing: 'linear' });
        await wait(700);
        A(
          n,
          [
            { opacity: 0, filter: 'blur(16px)', transform: 'scale(1.15)' },
            { opacity: 1, filter: 'blur(0)', transform: 'scale(1)' },
          ],
          { duration: 1500, easing: 'ease-out' },
        );
        A(
          $('t'),
          [
            { opacity: 0, letterSpacing: '.4em' },
            { opacity: 1, letterSpacing: '.16em' },
          ],
          { duration: 1400, delay: 700, easing: 'ease-out' },
        );
        later(900, () => emit('petal', 26));
        await wait(900);
      },
      async merchant(n, nw) {
        raysBG();
        type($('s'), '[ SYSTEM ]');
        emit('coin', 36, { floor: 1 });
        const seq = [LV.from, ...Array.from({ length: 14 }, () => Math.floor(Math.random() * 90) + 10), LV.to],
          D = 1500;
        nw.innerHTML =
          bigCoin() +
          '<div class="reel"><div id="rl">' +
          seq.map((v) => '<div class="big">' + v + '</div>').join('') +
          '</div></div>';
        reelTicks(D, seq.length - 1);
        jackpot(D / 1000);
        $('bc')
          .querySelector('.bci')
          .animate([{ transform: 'rotateY(0)' }, { transform: 'rotateY(1800deg)' }], {
            duration: D,
            easing: 'cubic-bezier(.2,.9,.25,1)',
            fill: 'forwards',
          });
        await A(
          $('rl'),
          [{ transform: 'translateY(0)' }, { transform: 'translateY(-' + (seq.length - 1) * 130 + 'px)' }],
          { duration: D, easing: 'cubic-bezier(.2,.9,.25,1.03)' },
        ).finished;
        vib([60, 40, 60, 40, 160]);
        const [x, y, r] = ctr(nw);
        flash('rgb(255,209,102)', 0.35, 600);
        shock(x, y, '#FFD166', 100, 800, 5);
        fountain(x, r.bottom, 60);
        emit('glint', 18, { y });
        A(
          $('bc'),
          [
            { opacity: 0.3, transform: 'scale(1)' },
            { opacity: 0.42, transform: 'scale(1.1)' },
            { opacity: 0.3, transform: 'scale(1)' },
          ],
          { duration: 700 },
        );
        nw.innerHTML =
          bigCoin() +
          '<div class="big" id="n" style="color:#fff;-webkit-text-stroke:2px #3a2604;paint-order:stroke fill;text-shadow:0 3px 0 #3a2604,0 0 22px #FFD166,0 0 60px #D18F17">' +
          LV.to +
          '</div>';
        const sw = lay(
          '',
          'left:-40%;top:0;bottom:0;width:30%;background:linear-gradient(100deg,transparent,rgba(255,255,255,.55),transparent);mix-blend-mode:overlay',
        );
        const clip = lay('', 'inset:0;overflow:hidden');
        clip.append(sw);
        nw.append(clip);
        A(sw, [{ transform: 'translateX(0) skewX(-15deg)' }, { transform: 'translateX(520%) skewX(-15deg)' }], {
          duration: 900,
          delay: 150,
          easing: 'ease-in-out',
        });
        A($('n'), [{ transform: 'scale(1.18)' }, { transform: 'scale(1)' }], {
          duration: 380,
          easing: 'cubic-bezier(.3,1.6,.5,1)',
        });
        every(320, () => emit('coin', 2, { floor: 1 }));
        later(2600, () => TM.forEach(clearInterval));
        A(
          $('t'),
          [
            { transform: 'scale(.5)', opacity: 0 },
            { transform: 'scale(1.15)', opacity: 1, offset: 0.7 },
            { transform: 'none', opacity: 1 },
          ],
          { duration: 420 },
        );
      },
    };
    const RNK = {
      async fighter(of, nf, h) {
        forgeBG();
        snd(() => noise(0, 3, { g: 0.18, f: 150, to: 600 }));
        h.insertAdjacentHTML('afterbegin', sigil('sg', 320));
        sigilIn();
        await wait(500);
        of.animate([{ filter: 'none' }, { filter: 'brightness(1.8) drop-shadow(0 0 14px #fff)' }], {
          duration: 500,
          fill: 'forwards',
        });
        of.insertAdjacentHTML(
          'beforeend',
          '<svg class="lay" viewBox="0 0 150 170" style="inset:0;width:100%;height:100%"><path id="rc" d="M75 10 L66 60 L84 82 L62 120 L74 160 M66 60 L40 70 M84 82 L118 96" fill="none" stroke="#fff" stroke-width="3" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/></svg>',
        );
        await wait(450);
        strike(of, 1);
        A($('rc'), [{ strokeDashoffset: 1 }, { strokeDashoffset: 0.45 }], { duration: 200 });
        await wait(420);
        strike(of, 1.6);
        A($('rc'), [{ strokeDashoffset: 0.45 }, { strokeDashoffset: 0 }], { duration: 150 });
        await wait(300);
        shake(2);
        flash('rgb(255,170,90)', 0.45);
        emit('shard', 60);
        snd(() => {
          tone(60, 0, 1, { g: 0.5, to: 35 });
          noise(0, 0.6, { g: 0.5, f: 700 });
        });
        vib([160, 60, 260]);
        const inner = of.innerHTML;
        of.innerHTML =
          '<div class="half" id="a" style="clip-path:polygon(0 0,58% 0,42% 100%,0 100%)">' +
          inner +
          '</div><div class="half" id="b" style="clip-path:polygon(58% 0,100% 0,100% 100%,42% 100%)">' +
          inner +
          '</div>';
        A($('a'), [{ transform: 'none' }, { transform: 'translate(-80px,70px) rotate(-20deg)', opacity: 0 }], {
          duration: 650,
        });
        A($('b'), [{ transform: 'none' }, { transform: 'translate(80px,80px) rotate(18deg)', opacity: 0 }], {
          duration: 650,
        });
        await wait(500);
        nf.style.opacity = 1;
        $('L').style.opacity = 0;
        await A($('hp'), [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 600, easing: 'ease-in-out' })
          .finished;
        $('L').style.textShadow = hot;
        A(
          $('L'),
          [
            { opacity: 0, transform: 'scale(1.6)' },
            { opacity: 1, transform: 'scale(1)' },
          ],
          { duration: 200 },
        );
        strike(nf, 2.3);
        A($('L'), [{ textShadow: hot }, { textShadow: '0 0 18px ' + RK[D.rTo] + ',0 0 48px ' + RK[D.rTo] }], {
          duration: 2000,
          delay: 300,
          easing: 'ease-out',
        });
        emit('ember', 40);
      },
      async ranger(of, nf, h) {
        contourBG();
        snd(() => {
          whoosh(0, 1.6, 0.3);
        });
        vib(T().vib.rank);
        h.insertAdjacentHTML('afterbegin', rose('rs', 320));
        roseSpin('rs', 1900);
        const [x, y] = ctr(h);
        emit('orbit', 30, { x, y });
        await A(h.querySelector('#of'), [{ transform: 'rotate(0)' }, { transform: 'rotate(1080deg)' }], {
          duration: 1100,
          easing: 'cubic-bezier(.5,0,.2,1)',
        }).finished;
        of.style.opacity = 0;
        nf.style.opacity = 1;
        A(
          nf,
          [
            { transform: 'rotate(-180deg) scale(.7)' },
            { transform: 'rotate(12deg) scale(1.05)', offset: 0.7 },
            { transform: 'none' },
          ],
          { duration: 700, easing: 'ease-out' },
        );
        await wait(650);
        lockSnd();
        shock(x, y, RK[D.rTo], 100, 800, 3);
        snd(() => flute([440, 587, 659, 880, 1175], 0.1, 0.1));
        await wait(300);
        release();
        emit('wind', 30);
      },
      async monk(of, nf, h) {
        play('rank');
        buzz('rank');
        ripple(2, 600, 150);
        await A(
          of,
          [
            { opacity: 1, filter: 'blur(0)', transform: 'scale(1)' },
            { opacity: 0, filter: 'blur(14px)', transform: 'scale(1.3)' },
          ],
          { duration: 1300, easing: 'ease-in' },
        ).finished;
        emit('petal', 30, { x: innerWidth / 2, y: innerHeight * 0.42, vy: 0.4 });
        nf.style.opacity = 1;
        $('L').style.opacity = 0;
        await A($('hp'), [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 1400, easing: 'ease-in-out' })
          .finished;
        A(
          $('L'),
          [
            { opacity: 0, filter: 'blur(10px)' },
            { opacity: 1, filter: 'blur(0)' },
          ],
          { duration: 900 },
        );
      },
      async merchant(of, nf, h) {
        raysBG();
        const D = 1300;
        snd(() => {
          noise(0, D / 1000, { g: 0.12, f: 2500, type: 'bandpass', q: 2 });
          for (let i = 0; i < 10; i++) tone(3000 - i * 120, (i * D) / 10000, 0.03, { type: 'square', g: 0.02 });
        });
        jackpot(D / 1000);
        later(D / 2, () => {
          of.style.opacity = 0;
          nf.style.opacity = 1;
        });
        await A(
          h,
          [
            { transform: 'translateY(0) rotateY(0)', easing: 'cubic-bezier(.2,.7,.4,1)' },
            { transform: 'translateY(-190px) rotateY(900deg)', offset: 0.5, easing: 'cubic-bezier(.6,0,.8,.3)' },
            { transform: 'translateY(0) rotateY(1800deg)' },
          ],
          { duration: D },
        ).finished;
        vib([20, 30, 20, 30, 20, 30, 160]);
        const [x, y, r] = ctr(h);
        A(
          h,
          [
            { transform: 'translateY(0)' },
            { transform: 'translateY(-26px)' },
            { transform: 'translateY(0)' },
            { transform: 'translateY(-8px)' },
            { transform: 'none' },
          ],
          { duration: 600, easing: 'ease-out' },
        );
        flash('rgb(255,209,102)', 0.35, 600);
        shock(x, y, '#FFD166', 100, 800, 5);
        fountain(x, r.bottom, 60);
        emit('glint', 18, { y });
        every(320, () => emit('coin', 2, { floor: 1 }));
        later(2600, () => TM.forEach(clearInterval));
      },
    };
    const JOB = {
      async fighter(t, g) {
        forgeBG();
        snd(() => {
          noise(0, 0.5, { g: 0.4, f: 400 });
          tone(55, 0, 0.8, { g: 0.45, to: 40 });
        });
        const p = g(
          'inset:0;background:repeating-linear-gradient(90deg,transparent 0 34px,#2a3040 34px 46px,#11151f 46px 50px),repeating-linear-gradient(0deg,transparent 0 90px,#2a3040 90px 100px);border-bottom:6px solid var(--glow);box-shadow:0 10px 30px var(--glow)',
        );
        await A(p, [{ transform: 'translateY(-105%)' }, { transform: 'translateY(0)' }], {
          duration: 380,
          easing: 'cubic-bezier(.7,0,1,.5)',
        }).finished;
        shake(1.8);
        vib([140, 60, 200]);
        snd(() => clang(0, 0.7, 0.22));
        emit('spark', 90, { y: innerHeight - 6, a0: Math.PI * 1.1, a1: Math.PI * 1.9 });
        await wait(600);
        st.style.opacity = 1;
        type($('s'), '[ JOB CHANGE ]');
        snd(() => noise(0, 1.4, { g: 0.15, f: 300, to: 900 }));
        A(p, [{ transform: 'translateY(0)' }, { transform: 'translateY(-105%)' }], {
          duration: 1300,
          easing: 'cubic-bezier(.5,0,.3,1)',
        });
        sigilIn('sgj');
        await wait(700);
        for (const [i, s] of [...$('j').children].entries()) {
          A(
            s,
            [
              { opacity: 0, transform: 'translateY(-40px) scale(1.7)', textShadow: hot },
              { opacity: 1, transform: 'none', textShadow: hot },
            ],
            { duration: 160 },
          );
          const [x, y] = ctr(s);
          emit('spark', 10, { x, y: y + 18, a0: Math.PI * 1.1, a1: Math.PI * 1.9 });
          snd(() => clang(0, 1 + i * 0.06, 0.06));
          vib(25);
          await wait(110);
        }
        const [x, y] = ctr($('j'));
        shake(1.4);
        flash('rgb(255,190,120)', 0.3, 350);
        shock(x, y, 'var(--hi)', 90, 700, 5);
        snd(() => {
          [220, 277, 330, 440].forEach((f) => tone(f, 0, 1.3, { type: 'sawtooth', g: 0.035 }));
        });
        [...$('j').children].forEach((s) =>
          A(s, [{ textShadow: hot }, { textShadow: cool }], { duration: 1800, easing: 'ease-out' }),
        );
        emit('ember', 50);
      },
      async ranger(t, g) {
        contourBG();
        const br = 'repeating-linear-gradient(115deg,#07301f 0 14px,#0b4a31 14px 22px,#0a3a27 22px 40px)';
        const L = g('top:0;bottom:0;left:0;width:51%;background:' + br + ';border-right:3px solid var(--glow)'),
          R2 = g(
            'top:0;bottom:0;right:0;width:51%;background:' +
              br +
              ';border-left:3px solid var(--glow);transform:scaleX(-1)',
          );
        emit('leaf', 20);
        snd(() => {
          whoosh(0, 1.5, 0.28);
          noise(0.3, 1, { g: 0.12, f: 5000, type: 'highpass' });
        });
        vib(T().vib.job);
        await wait(500);
        st.style.opacity = 1;
        type($('s'), '[ JOB CHANGE ]', 18);
        A(L, [{ transform: 'none' }, { transform: 'translateX(-105%) skewY(-8deg)' }], {
          duration: 900,
          easing: 'cubic-bezier(.5,0,.2,1)',
        });
        A(R2, [{ transform: 'scaleX(-1)' }, { transform: 'scaleX(-1) translateX(-105%) skewY(-8deg)' }], {
          duration: 900,
          easing: 'cubic-bezier(.5,0,.2,1)',
        });
        emit('leaf', 40, { x: innerWidth / 2, y: innerHeight * 0.5, vx: undefined });
        roseSpin('rsj', 1700);
        const [x, y] = ctr($('j'));
        emit('orbit', 26, { x, y });
        await wait(900);
        for (const s of $('j').children) {
          A(
            s,
            [
              { opacity: 0, transform: 'translateX(70px) skewX(-25deg)', filter: 'blur(4px)' },
              { opacity: 1, transform: 'none', filter: 'blur(0)' },
            ],
            { duration: 300 },
          );
          await wait(60);
        }
        await wait(200);
        lockSnd();
        shock(x, y, 'var(--glow)', 90, 800, 3);
        snd(() => flute([392, 494, 587, 784, 988], 0.1, 0.12, 0.11));
        await wait(250);
        release();
        emit('wind', 30);
      },
      async monk(t, g) {
        play('job');
        buzz('job');
        const sh =
          'background:linear-gradient(90deg,#3b2f5240 3px,transparent 3px) 0 0/56px 100%,linear-gradient(0deg,#3b2f5240 3px,transparent 3px) 0 0/100% 70px,#efe9dc;box-shadow:inset 0 0 120px color-mix(in srgb,var(--glow) 35%,transparent)';
        const L = g('top:0;bottom:0;left:0;width:50.5%;' + sh + ';border-right:6px solid #3b2f52'),
          R2 = g('top:0;bottom:0;right:0;width:50.5%;' + sh + ';border-left:6px solid #3b2f52');
        await wait(900);
        st.style.opacity = 1;
        type($('s'), '[ JOB CHANGE ]', 60);
        A(L, [{ transform: 'none' }, { transform: 'translateX(-100%)' }], {
          duration: 2200,
          easing: 'cubic-bezier(.4,0,.2,1)',
        });
        A(R2, [{ transform: 'none' }, { transform: 'translateX(100%)' }], {
          duration: 2200,
          easing: 'cubic-bezier(.4,0,.2,1)',
        });
        ripple(3, 600, 120);
        later(700, () => emit('petal', 30));
        await wait(900);
        [...$('j').children].forEach((s, i) =>
          A(
            s,
            [
              { opacity: 0, filter: 'blur(10px)' },
              { opacity: 1, filter: 'blur(0)' },
            ],
            { duration: 900, delay: i * 120 },
          ),
        );
        await wait(t.job.length * 120 + 400);
      },
      async merchant(t, g) {
        raysBG();
        snd(() => {
          tone(70, 0, 0.6, { g: 0.4, to: 50 });
          noise(0, 0.9, { g: 0.18, f: 600 });
          for (let i = 0; i < 6; i++) tone(800, 0.1 + i * 0.12, 0.05, { type: 'square', g: 0.03 });
          tone(55, 0.9, 0.6, { g: 0.5, to: 40 });
        });
        vib([200, 100, 20, 20, 20, 20, 20, 20, 120]);
        const v = g(
          'left:50%;top:50%;width:150vmax;height:150vmax;margin:-75vmax;border-radius:50%;background:radial-gradient(circle,#2a2418 0 9%,#8a6a1c 9% 10%,#1a1710 10% 38%,#B97C10 38% 39.5%,#14120d 39.5%);display:grid;place-items:center',
          '<svg viewBox="-50 -50 100 100" style="width:30vmax;height:30vmax">' +
            Array.from(
              { length: 6 },
              (_, i) =>
                '<rect x="-2" y="-46" width="4" height="30" rx="2" fill="#FFD166" transform="rotate(' + i * 60 + ')"/>',
            ).join('') +
            '<circle r="9" fill="#FFD166"/></svg>',
        );
        await wait(300);
        await A(v, [{ transform: 'rotate(0)' }, { transform: 'rotate(200deg)' }], {
          duration: 1100,
          easing: 'cubic-bezier(.6,0,.3,1)',
        }).finished;
        st.style.opacity = 1;
        type($('s'), '[ JOB CHANGE ]');
        A(
          v,
          [
            { transform: 'rotate(200deg) scale(1)', opacity: 1 },
            { transform: 'rotate(230deg) scale(2.4)', opacity: 0 },
          ],
          { duration: 700, easing: 'ease-in' },
        );
        flash('rgb(255,209,102)', 0.45, 700);
        const [x, y, r] = ctr($('j'));
        fountain(x, y, 70);
        emit('glint', 20, { y });
        jackpot(0);
        $('bcj')
          .querySelector('.bci')
          .animate([{ transform: 'rotateY(0)' }, { transform: 'rotateY(1440deg)' }], {
            duration: 1600,
            easing: 'cubic-bezier(.2,.8,.3,1)',
          });
        await wait(350);
        for (const s of $('j').children) {
          A(
            s,
            [
              { opacity: 0, transform: 'rotateY(90deg) translateY(-20px)' },
              { opacity: 1, transform: 'none' },
            ],
            { duration: 280 },
          );
          snd(() => coin(0, 0.03));
          await wait(70);
        }
        every(320, () => emit('coin', 2, { floor: 1 }));
        later(2600, () => TM.forEach(clearInterval));
      },
    };
    const M = {
      async level() {
        const c = SK();
        open(
          '<div class="sys" id="s"></div><div class="numw" id="nw"><div class="big" id="n">' +
            LV.from +
            '</div></div><div class="ttl" id="t" style="opacity:0">Level up</div><div class="ln" id="l" style="opacity:0">Player level ' +
            LV.from +
            ' → <b>' +
            LV.to +
            '</b>' +
            (D.line ? ' · ' + esc(D.line) : '') +
            '</div><div class="vo" id="v"></div>',
        );
        await LVL[c]($('n'), $('nw'));
        A(
          $('l'),
          [
            { transform: 'translateY(10px)', opacity: 0 },
            { transform: 'none', opacity: 1 },
          ],
          { duration: 400, delay: 350 },
        );
        await wait(900);
        await type($('v'), voice('level'), 22);
        ready();
      },
      async rank() {
        const c = SK(),
          o = D.rFrom,
          nw = D.rTo,
          col = RK[nw],
          draw = c === 'monk' || c === 'fighter';
        const hex = (cl, dr) =>
          '<svg viewBox="0 0 150 170"><polygon points="75,6 144,45 144,125 75,164 6,125 6,45" fill="' +
          (dr ? 'none' : '#0b0f1a') +
          '" stroke="' +
          cl +
          '" stroke-width="5" ' +
          (dr ? 'pathLength="1" stroke-dasharray="1" stroke-dashoffset="1" id="hp"' : '') +
          '/></svg>';
        open(
          '<div class="sys" id="s"></div><div class="hex" id="h"><div class="face" id="of">' +
            hex(RK[o]) +
            '<div class="rl" style="color:' +
            RK[o] +
            '">' +
            o +
            '</div></div><div class="face" id="nf" style="opacity:0">' +
            hex(col, draw) +
            '<div class="rl" id="L" style="color:#fff;text-shadow:0 0 18px ' +
            col +
            ',0 0 48px ' +
            col +
            '">' +
            nw +
            '</div></div></div><div class="ttl" id="t" style="opacity:0;color:' +
            col +
            '">Rank up</div><div class="ln" id="l" style="opacity:0">' +
            o +
            '-rank → <b style="color:' +
            col +
            '">' +
            nw +
            '-rank</b>' +
            (D.line ? ' · ' + esc(D.line) : '') +
            '</div><div class="vo" id="v"></div>',
        );
        type($('s'), '[ RANK ASSESSMENT ]');
        await RNK[c]($('of'), $('nf'), $('h'));
        A(
          $('t'),
          [
            { transform: 'scale(1.3)', opacity: 0 },
            { transform: 'none', opacity: 1 },
          ],
          { duration: 450 },
        );
        A(
          $('l'),
          [
            { transform: 'translateY(10px)', opacity: 0 },
            { transform: 'none', opacity: 1 },
          ],
          { duration: 400, delay: 300 },
        );
        await wait(800);
        await type($('v'), voice('rank'), 22);
        ready();
      },
      async job() {
        const c = SK(),
          t = { ...T(), job: D.job, n: D.was },
          behind = { fighter: sigil('sgj', 320), ranger: rose('rsj', 320), merchant: bigCoin('bcj', 230), monk: '' }[c];
        open(
          '<div class="sys" id="s"></div><div style="position:relative;padding:40px 0">' +
            behind +
            '<div class="job" id="j">' +
            [...D.job].map((ch) => '<span>' + ch + '</span>').join('') +
            '</div></div><div class="from" id="f">' +
            esc(D.was) +
            '</div><div class="ln" id="l" style="opacity:0">' +
            esc(D.line || '') +
            '</div><div class="vo" id="v"></div>',
        );
        {
          const j = $('j');
          let fs = 44;
          while (j.scrollWidth > j.clientWidth + 1 && fs > 20) {
            fs -= 2;
            j.style.fontSize = fs + 'px';
          }
        }
        st.style.opacity = 0;
        const g = (css, html = '') => {
          const d = document.createElement('div');
          d.className = 'gate';
          d.style.cssText = css;
          d.innerHTML = html;
          ov.append(d);
          return d;
        };
        await JOB[c](t, g);
        await wait(300);
        A($('f'), [{ opacity: 0 }, { opacity: 1 }], { duration: 400 });
        A(
          $('l'),
          [
            { transform: 'translateY(10px)', opacity: 0 },
            { transform: 'none', opacity: 1 },
          ],
          { duration: 400, delay: 250 },
        );
        await wait(700);
        await type($('v'), voice('job'), 22);
        ready();
      },
      async cls() {
        const D = DD();
        R0.querySelectorAll('.ban').forEach((e) => e.remove());
        fit(mc, mx);
        const c = SK(),
          t = T(),
          b = document.createElement('div');
        b.className = 'ban';
        b.setAttribute('role', 'status');
        b.innerHTML =
          '<div class="em">' +
          EM[cur] +
          '</div><div><b>' +
          esc(D.title) +
          '</b><span>' +
          esc(D.sub || '') +
          '</span></div>' +
          (D.to != null
            ? '<div class="lv"><small>' +
              esc(D.lvl || 'Lv') +
              '</small> <span class="lvn">' +
              esc(D.from ?? '') +
              '</span></div>'
            : '');
        R0.append(b);
        play('cls');
        buzz('cls');
        const K = {
          fighter: [
            { transform: 'translateY(-140%)' },
            { transform: 'translateY(6px)', offset: 0.6 },
            { transform: 'none' },
          ],
          ranger: [{ transform: 'translateX(-110%)' }, { transform: 'none' }],
          monk: [
            { transform: 'none', opacity: 0, filter: 'blur(8px)' },
            { transform: 'none', opacity: 1, filter: 'blur(0)' },
          ],
          merchant: [
            { transform: 'translateY(-140%)' },
            { transform: 'translateY(10px)', offset: 0.7 },
            { transform: 'none' },
          ],
        }[c];
        await A(b, K, { duration: c === 'monk' ? 900 : 460 }).finished;
        const r = b.getBoundingClientRect(),
          ln = b.querySelector('.lvn');
        if (ln)
          A(
            ln,
            c === 'merchant'
              ? [
                  { transform: 'translateY(0)', opacity: 1 },
                  { transform: 'translateY(-14px)', opacity: 0, offset: 0.45 },
                  { transform: 'translateY(14px)', opacity: 0, offset: 0.5 },
                  { transform: 'none', opacity: 1 },
                ]
              : [{ transform: 'scale(1)' }, { transform: 'scale(1.6)', offset: 0.4 }, { transform: 'scale(1)' }],
            { duration: 500 },
          );
        if (ln)
          later(220, () => {
            ln.textContent = D.to;
          });
        if (c === 'fighter') {
          emit('spark', 30, { cv: mx, x: r.left + 40, y: r.bottom, a0: 0, a1: Math.PI });
        } else if (c === 'ranger') {
          emit('leaf', 16, { cv: mx, x: r.left, y: r.top + r.height / 2 });
        } else if (c === 'monk') {
          emit('petal', 14, { cv: mx, x: undefined, y: r.bottom });
        } else emit('coin', 16, { cv: mx, up: 1, x: r.left + 40, y: r.bottom });
        b.querySelector('.em').animate(
          c === 'merchant'
            ? [{ transform: 'rotateY(0)' }, { transform: 'rotateY(720deg)' }]
            : c === 'monk'
              ? [{ transform: 'scale(1)' }, { transform: 'scale(1.12)' }, { transform: 'scale(1)' }]
              : [
                  { transform: 'rotate(0) scale(1)' },
                  { transform: 'rotate(360deg) scale(1.15)' },
                  { transform: 'rotate(360deg) scale(1)' },
                ],
          { duration: c === 'monk' ? 1600 : 700 },
        );
        await new Promise((r) => setTimeout(r, 2600));
        await A(b, [{ opacity: 1 }, { opacity: 0 }], { duration: 380 }).finished;
        b.remove();
      },

      async goal() {
        const D = DD();
        R0.querySelectorAll('.card').forEach((e) => e.remove());
        fit(mc, mx);
        const c = SK(),
          G = [D.name, D.val, D.next],
          cd = document.createElement('div');
        cd.className = 'card';
        cd.setAttribute('role', 'status');
        cd.innerHTML =
          '<div class="em">' +
          EM[cur] +
          '</div><div><div class="h">' +
          esc(D.head || 'MILESTONE') +
          '</div><div class="t"><span>' +
          esc(G[0]) +
          '</span><span style="color:var(--glow)">' +
          esc(G[1]) +
          '</span></div><div class="pips">' +
          Array.from(
            { length: D.tiers },
            (_, i) => '<i' + (i < D.r - 1 ? ' class="on"' : i === D.r - 1 ? ' id="np"' : '') + '></i>',
          ).join('') +
          '</div><div class="r"><b id="x">+0</b> XP · <b id="g">+0</b> gold · ' +
          esc(G[2]) +
          '</div></div>';
        R0.append(cd);
        play('goal');
        buzz('goal');
        await A(
          cd,
          c === 'monk'
            ? [
                { transform: 'none', opacity: 0 },
                { transform: 'none', opacity: 1 },
              ]
            : c === 'ranger'
              ? [{ transform: 'translateX(110%)' }, { transform: 'none' }]
              : [
                  { transform: 'translateY(160%)' },
                  { transform: 'translateY(-8px)', offset: 0.7 },
                  { transform: 'none' },
                ],
          { duration: c === 'monk' ? 900 : 450 },
        ).finished;
        const r = cd.getBoundingClientRect();
        if (c === 'fighter') emit('spark', 24, { cv: mx, x: r.left + 30, y: r.top });
        else if (c === 'monk') emit('petal', 12, { cv: mx, y: r.top - 200 });
        else if (c === 'ranger') emit('leaf', 10, { cv: mx, x: r.right, y: r.top, vx: -6 });
        if ($('np')) {
          $('np').className = 'new';
          $('np').animate([{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], { duration: 350 });
        }
        const X = D.xp || 0,
          Gd = D.gold || 0,
          t0 = performance.now(),
          d = RM() ? 1 : 1000;
        let lastK = -1;
        await new Promise((res) => {
          const f = (now) => {
            const k = Math.min(1, (now - t0) / d);
            if (!cd.isConnected || !$('x')) {
              res();
              return;
            }
            $('x').textContent = '+' + Math.round(X * k);
            $('g').textContent = '+' + Math.round(Gd * k);
            const s = Math.floor(k * 10);
            if (s !== lastK) {
              lastK = s;
              play('tick');
              if (c === 'merchant' && s % 2 === 0) emit('coin', 2, { cv: mx, up: 1, x: r.right - 60, y: r.top });
            }
            k < 1 ? requestAnimationFrame(f) : res();
          };
          requestAnimationFrame(f);
        });
        await new Promise((r) => setTimeout(r, 2600));
        await A(cd, [{ opacity: 1 }, { opacity: 0 }], { duration: 380 }).finished;
        cd.remove();
      },
    };

    fit(mc, mx);
    addEventListener('resize', () => {
      fit(cv, cx);
      fit(mc, mx);
    });
    M.swap = async () => {
      const c = SK();
      open(
        '<div class="sys" id="s"></div><div class="numw" id="nw" style="height:150px"><div class="em" id="se" style="width:118px;height:118px;margin:16px auto 0;position:relative">' +
          EM[cur].replace('<svg ', '<svg style="width:62px;height:62px" ') +
          '</div></div><div class="ttl" id="t" style="opacity:0">' +
          esc(D.title) +
          '</div><div class="ln" id="l" style="opacity:0">' +
          esc(D.sub || '') +
          '</div><div class="vo" id="v"></div>',
      );
      const nw = $('nw'),
        se = $('se');
      type($('s'), '[ CLASS CHANGE ]');
      snd(() => SFX[c].cls());
      vib(T().vib.cls);
      if (c === 'fighter') {
        forgeBG();
        nw.insertAdjacentHTML('afterbegin', sigil('sg', 240));
        sigilIn();
      } else if (c === 'ranger') {
        contourBG();
        nw.insertAdjacentHTML('afterbegin', rose('rs', 250));
        roseSpin('rs', 1300);
      } else if (c === 'merchant') {
        raysBG();
        nw.insertAdjacentHTML('afterbegin', bigCoin('bc', 200));
        $('bc')
          .querySelector('.bci')
          .animate([{ transform: 'rotateY(0)' }, { transform: 'rotateY(1080deg)' }], {
            duration: 1200,
            easing: 'cubic-bezier(.2,.8,.3,1)',
          });
      } else {
        ripple(3, 450, 90);
        nw.insertAdjacentHTML('afterbegin', lotus());
        R0.querySelectorAll('#lot .pt').forEach((p, i) =>
          A(p, [{ transform: 'scale(0)' }, { transform: 'scale(1)' }], { duration: 1100, delay: i * 60 }),
        );
        emit('mote', 30);
      }
      await A(
        se,
        [
          { transform: 'scale(0) rotate(-120deg)', opacity: 0 },
          { transform: 'scale(1.15) rotate(8deg)', opacity: 1, offset: 0.7 },
          { transform: 'none', opacity: 1 },
        ],
        { duration: 620 },
      ).finished;
      const [x, y] = ctr(se);
      shock(x, y, 'var(--glow)', 90, 700, 4);
      if (c === 'fighter') emit('spark', 40, { x, y, a0: 0, a1: 6.3 });
      else if (c === 'ranger') {
        emit('orbit', 20, { x, y });
        later(900, release);
      } else if (c === 'merchant') emit('coin', 30, { up: 1, x, y, floor: 1 });
      else emit('petal', 18, { x, y: y - 40, vy: 0.5 });
      A(
        $('t'),
        [
          { transform: 'translateY(12px)', opacity: 0 },
          { transform: 'none', opacity: 1 },
        ],
        { duration: 380 },
      );
      A(
        $('l'),
        [
          { transform: 'translateY(10px)', opacity: 0 },
          { transform: 'none', opacity: 1 },
        ],
        { duration: 380, delay: 160 },
      );
      await wait(450);
      const vl = voice('swap');
      if (vl) await type($('v'), vl, 20);
      ready();
      later(2600, () => {
        if (ov.classList.contains('on')) closeOv();
      });
    };
    const lightOf = (d) =>
      d.kind === 'swap'
        ? { title: d.title, sub: d.sub, to: null }
        : d.kind === 'level'
          ? { title: 'Level up', sub: 'Player level ' + d.from + ' → ' + d.to, lvl: 'Lv', from: d.from, to: d.to }
          : d.kind === 'rank'
            ? { title: 'Rank up · ' + d.rTo + '-rank', sub: d.line || '', lvl: 'Rank', from: d.rFrom, to: d.rTo }
            : { title: 'Job change · ' + d.job, sub: d.line || '', to: null };
    async function run(d) {
      D = d;
      cur = FS().theme === 'main' && S && CL[S.cls] ? S.cls : CL[d.cls] ? d.cls : 'fighter';
      const t = T(),
        hs = host.style;
      hs.setProperty('--glow', t.a);
      hs.setProperty('--glow2', t.b);
      hs.setProperty('--hi', t.h);
      let k = d.kind;
      if (FS().mode === 'light' && (k === 'level' || k === 'rank' || k === 'job' || k === 'swap')) {
        D = { ...d, ...lightOf(d) };
        k = 'cls';
      }
      if (!M[k]) return;
      if (k === 'cls' || k === 'goal')
        return Promise.race([M[k](), new Promise((r) => setTimeout(r, 8000))]).catch(() => {});
      if (ov.classList.contains('on')) closeOv();
      return new Promise((res) => {
        DONE = res;
        const wd = setTimeout(() => {
          if (DONE === res) closeOv();
        }, 60000);
        M[k]().catch(() => {
          clearTimeout(wd);
          try {
            closeOv();
          } catch (e) {}
          res();
        });
      });
    }
    api = { run, isOpen: () => ov.classList.contains('on') };
  }
  return {
    mode: () => FS().mode,
    play(d) {
      if (!api) init();
      const light = d.kind === 'cls' || d.kind === 'goal' || FS().mode === 'light',
        p = chain.then(() => api.run(d)).catch(() => {});
      chain = p;
      return light ? Promise.resolve() : p;
    },
    now(d) {
      if (!api) init();
      return api.run(d).catch(() => {});
    },
    preview(kind, cls) {
      const c = cls || S.cls || 'fighter',
        N = (CLASSES[c] || {}).n || 'Class',
        J = { fighter: 'Warrior', ranger: 'Pathfinder', monk: 'Ascetic', merchant: 'Trader' };
      const d = {
        level: { kind, cls: c, from: S.lvl, to: S.lvl + 1 },
        rank: { kind, cls: c, rFrom: 'E', rTo: 'D', line: 'Clear line 92%' },
        job: {
          kind,
          cls: c,
          job: (typeof JOBS !== 'undefined' && JOBS[c] && JOBS[c][1]) || J[c] || 'New job',
          was: (CLASSES[c] || {}).n || 'Class',
          line: 'Preview only. Nothing changes.',
        },
        cls: { kind, cls: c, title: N + ' level up', sub: 'Preview only', from: 7, to: 8 },
        swap: { kind, cls: c, title: 'Playing ' + N, sub: 'Preview only. Your class doesn’t change.' },
        goal: {
          kind,
          cls: c,
          head: 'MILESTONE · PREVIEW',
          name: 'Example goal',
          val: 'Tier 3',
          next: 'Next: tier 4',
          r: 3,
          tiers: 5,
          xp: 180,
          gold: 50,
        },
      }[kind];
      return this.now(d);
    },
  };
})();
