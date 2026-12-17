// Living class backgrounds: one evolving scene per class and stage.
const SPIKES =
    'M42.6 12.7 L50.0 1.0 L57.4 12.7 Z M57.4 12.7 L68.8 4.7 L71.1 18.4 Z M71.1 18.4 L84.6 15.4 L81.6 28.9 Z M81.6 28.9 L95.3 31.2 L87.3 42.6 Z M87.3 42.6 L99.0 50.0 L87.3 57.4 Z M87.3 57.4 L95.3 68.8 L81.6 71.1 Z M81.6 71.1 L84.6 84.6 L71.1 81.6 Z M71.1 81.6 L68.8 95.3 L57.4 87.3 Z M57.4 87.3 L50.0 99.0 L42.6 87.3 Z M42.6 87.3 L31.2 95.3 L28.9 81.6 Z M28.9 81.6 L15.4 84.6 L18.4 71.1 Z M18.4 71.1 L4.7 68.8 L12.7 57.4 Z M12.7 57.4 L1.0 50.0 L12.7 42.6 Z M12.7 42.6 L4.7 31.2 L18.4 28.9 Z M18.4 28.9 L15.4 15.4 L28.9 18.4 Z M28.9 18.4 L31.2 4.7 L42.6 12.7 Z',
  PINES =
    'M0.0 30.2 L1.3 24.7 L2.5 30.2 Z M1.6 31.8 L2.8 24.7 L3.9 31.8 Z M3.9 30.6 L5.5 24.5 L7.1 30.6 Z M6.2 29.6 L7.4 24.1 L8.6 29.6 Z M8.8 31.4 L10.4 22.4 L12.1 31.4 Z M11.0 31.2 L12.3 23.1 L13.6 31.2 Z M13.7 30.8 L15.4 25.4 L17.1 30.8 Z M16.8 30.4 L18.3 24.5 L19.7 30.4 Z M18.6 30.6 L20.3 21.3 L22.1 30.6 Z M21.1 31.6 L22.8 23.8 L24.5 31.6 Z M24.6 30.8 L26.0 23.7 L27.5 30.8 Z M26.9 31.4 L28.1 24.9 L29.3 31.4 Z M28.3 29.8 L29.4 21.7 L30.5 29.8 Z M30.2 32.0 L31.6 25.3 L33.0 32.0 Z M32.1 30.9 L33.5 24.9 L34.8 30.9 Z M34.0 30.0 L35.4 21.2 L36.7 30.0 Z M36.3 29.2 L38.1 23.7 L39.8 29.2 Z M38.7 29.7 L40.3 21.6 L41.9 29.7 Z M41.1 29.1 L42.3 21.8 L43.5 29.1 Z M43.4 31.2 L45.1 21.4 L46.8 31.2 Z M47.1 31.9 L48.2 25.5 L49.3 31.9 Z M49.3 30.9 L50.6 21.1 L52.0 30.9 Z M52.0 30.3 L53.3 24.4 L54.6 30.3 Z M53.7 30.0 L55.0 20.2 L56.4 30.0 Z M55.2 31.4 L56.3 25.5 L57.4 31.4 Z M56.9 31.9 L58.2 26.5 L59.5 31.9 Z M58.9 29.2 L60.2 23.9 L61.4 29.2 Z M60.5 29.1 L62.1 23.4 L63.7 29.1 Z M63.1 29.4 L64.4 19.4 L65.6 29.4 Z M65.2 32.0 L66.9 24.9 L68.5 32.0 Z M67.9 29.1 L69.2 22.1 L70.4 29.1 Z M69.9 31.5 L71.2 22.0 L72.4 31.5 Z M72.0 29.7 L73.1 23.5 L74.2 29.7 Z M73.5 29.4 L74.7 20.1 L76.0 29.4 Z M74.9 32.0 L76.7 24.1 L78.4 32.0 Z M77.6 31.4 L79.4 23.1 L81.1 31.4 Z M81.0 29.6 L82.4 24.2 L83.9 29.6 Z M83.9 30.0 L85.7 20.4 L87.4 30.0 Z M87.1 31.4 L88.8 23.2 L90.4 31.4 Z M89.9 29.8 L91.4 21.4 L93.0 29.8 Z M93.2 31.9 L95.0 26.5 L96.7 31.9 Z M97.0 31.7 L98.6 26.5 L100.1 31.7 Z';
// Living class backgrounds: 4 scenes x 6 stages (E..S), plus an S-stage finale.
function bgScene(cls, s, W, H) {
  const k = Math.min(W, 520) / 390,
    x = s / 5,
    FY = 30;
  let seed = 11 + s * 7 + cls.length;
  const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const px = (n) => Math.max(1, Math.round(n)) + 'px';
  const C = (n) =>
    'left:50%;top:calc(' +
    FY +
    '% - ' +
    Math.round(n / 2) +
    'px);width:' +
    px(n) +
    ';height:' +
    px(n) +
    ';margin-left:-' +
    px(n / 2);
  const sp = (style, inner) =>
    inner === undefined ? '<span style="' + style + '"></span>' : '<span style="' + style + '">' + inner + '</span>';
  const P = {
    fighter: ['#FF7A45', '#FFD08A'],
    ranger: ['#4FE3B0', '#7FD3FF'],
    monk: ['#A99BFF', '#E4DEFF'],
    merchant: ['#F2C35B', '#FFE9A8'],
    breaker: ['#FF5FA2', '#FFC2DD'],
  }[cls];
  const base = {
    fighter: 'linear-gradient(180deg,#1A0604,#260A05 55%,#3A1006)',
    ranger: 'linear-gradient(180deg,#041A2C,#06303C 50%,#0B4A44)',
    monk:
      'radial-gradient(100% 60% at 50% ' +
      FY +
      '%,rgba(140,120,255,' +
      (0.35 + 0.25 * x) +
      '),transparent 70%),linear-gradient(180deg,#0C0A24,#07061A 55%,#0E0B2C)',
    breaker:
      'radial-gradient(90% 55% at 50% ' +
      FY +
      '%,rgba(255,80,150,' +
      (0.22 + 0.28 * x) +
      '),transparent 70%),linear-gradient(180deg,#16040E,#0A0208 60%,#1C0614)',
    merchant:
      'radial-gradient(90% 55% at 50% ' +
      FY +
      '%,rgba(242,195,91,' +
      (0.22 + 0.25 * x) +
      '),transparent 70%),linear-gradient(180deg,#120D04,#0C0803)',
  }[cls];
  const gridC = {
    fighter: 'rgba(255,140,90,0.06)',
    ranger: 'rgba(127,240,200,0.05)',
    monk: 'rgba(201,191,255,0.05)',
    merchant: 'rgba(255,214,120,0.05)',
    breaker: 'rgba(255,120,180,0.05)',
  }[cls];
  const nM = {
    fighter: [18, 24, 30, 36, 44, 54],
    merchant: [10, 14, 18, 23, 28, 34],
    monk: [6, 9, 12, 15, 19, 24],
    ranger: [10, 13, 16, 20, 25, 30],
    breaker: [12, 16, 20, 26, 32, 40],
  }[cls][s];
  const motes = (round, extra) =>
    Array.from({ length: nM }, () => {
      const z =
        ((cls === 'fighter' ? 3 : cls === 'merchant' ? 4 : cls === 'ranger' ? 2 : 3) +
          r() * (cls === 'ranger' ? 3 : 4)) *
        k *
        (1 + x * 0.5);
      const c =
        cls === 'monk'
          ? r() < 0.5
            ? '#C9BFFF'
            : '#FFFFFF'
          : cls === 'ranger'
            ? r() < 0.6
              ? '#C6FF8A'
              : '#7FF0C8'
            : r() < 0.5
              ? P[0]
              : P[1];
      const d = (cls === 'fighter' ? 3.5 + r() * 4 : cls === 'ranger' ? 14 + r() * 10 : 8 + r() * 8).toFixed(1);
      return sp(
        'left:' +
          (r() * 98).toFixed(1) +
          '%;bottom:' +
          (cls === 'ranger' ? r() * 18 : r() * 30).toFixed(1) +
          '%;width:' +
          px(z) +
          ';height:' +
          px(z) +
          ';' +
          (round ? 'border-radius:50%;' : 'transform:rotate(45deg);') +
          'background:' +
          c +
          ';box-shadow:0 0 ' +
          px(z * 3) +
          ' ' +
          c +
          (extra || '') +
          ';animation:rise ' +
          d +
          's linear infinite' +
          (cls === 'ranger' ? ',glow 1.4s ease-in-out infinite' : '') +
          ';animation-delay:-' +
          (r() * 10).toFixed(1) +
          's',
      );
    }).join('');
  let o =
    sp('inset:0;background:' + base) +
    sp(
      'inset:0;background-image:linear-gradient(' +
        gridC +
        ' 1px,transparent 1px),linear-gradient(90deg,' +
        gridC +
        ' 1px,transparent 1px);background-size:' +
        px(22 * k) +
        ' ' +
        px(22 * k),
    );
  const fin = s === 5,
    rayC = {
      fighter: 'rgba(255,190,90,0.32)',
      ranger: 'rgba(127,240,200,0.26)',
      monk: 'rgba(225,215,255,0.3)',
      merchant: 'rgba(255,220,130,0.3)',
      breaker: 'rgba(255,150,200,0.3)',
    }[cls];
  if (fin && cls !== 'merchant')
    o += sp(
      C(620 * k) +
        ';border-radius:50%;background:repeating-conic-gradient(' +
        rayC +
        ' 0 5deg,transparent 5deg 15deg);-webkit-mask-image:radial-gradient(circle,#000 20%,transparent 70%);mask-image:radial-gradient(circle,#000 20%,transparent 70%);animation:spin 60s linear infinite',
    );

  if (cls === 'fighter') {
    const fc = (170 + 90 * x) * k,
      core = (64 + 36 * x) * k,
      hx = (150 + 50 * x) * k,
      cr = (230 + 50 * x) * k;
    o += sp(
      'inset:0;background:radial-gradient(85% 42% at 50% ' +
        FY +
        '%,rgba(255,70,20,' +
        (0.45 + 0.35 * x).toFixed(2) +
        '),transparent 72%)',
    );
    if (s >= 4)
      for (const [side, d, rev] of [
        ['left', 2.4, ''],
        ['right', 2.9, ' reverse'],
      ])
        o += sp(
          side +
            ':-4%;bottom:0;width:26%;height:80%;background:linear-gradient(0deg,rgba(255,140,50,.85),rgba(255,80,30,.3) 55%,transparent);filter:blur(' +
            px(16 * k) +
            ');transform-origin:bottom;animation:shimmer ' +
            d +
            's ease-in-out infinite' +
            rev,
        );
    o += sp(
      'left:0;right:0;bottom:0;height:70%;background:linear-gradient(0deg,rgba(255,90,30,.6),rgba(255,90,30,.14) 55%,transparent);opacity:' +
        (0.7 + 0.3 * x),
    );
    o += sp(
      'left:-20%;right:-20%;bottom:-8%;height:' +
        (34 + 26 * x) +
        '%;background:radial-gradient(55% 100% at 50% 100%,#FFD08A,#FF7A45 35%,rgba(255,60,20,.5) 60%,transparent 75%);animation:flicker 2.6s ease-in-out infinite',
    );
    o += sp(
      C(fc) +
        ';border-radius:50%;background:repeating-conic-gradient(rgba(255,170,70,.95) 0 5deg,rgba(255,70,20,0) 9deg 14deg);-webkit-mask-image:radial-gradient(circle,transparent 26%,#000 38%,transparent 70%);mask-image:radial-gradient(circle,transparent 26%,#000 38%,transparent 70%);filter:blur(' +
        px(2 * k) +
        ');animation:spin 16s linear infinite',
    );
    o += sp(
      C(fc) +
        ';border-radius:50%;background:repeating-conic-gradient(from 7deg,rgba(255,90,30,.9) 0 3deg,rgba(255,70,20,0) 6deg 11deg);-webkit-mask-image:radial-gradient(circle,transparent 24%,#000 34%,transparent 62%);mask-image:radial-gradient(circle,transparent 24%,#000 34%,transparent 62%);filter:blur(' +
        px(2 * k) +
        ');animation:spinr 23s linear infinite',
    );
    o += sp(
      C(core) +
        ';border-radius:50%;background:radial-gradient(circle,#FFFFFF,#FFF0C8 22%,#FFB060 48%,rgba(255,90,30,.6) 66%,transparent 72%);box-shadow:0 0 ' +
        px((30 + 40 * x) * k) +
        ' rgba(255,120,40,.9);animation:flicker 1.8s ease-in-out infinite',
    );
    if (s >= 1)
      o +=
        '<svg viewBox="0 0 100 100" style="' +
        C(hx) +
        ';animation:spin 40s linear infinite;filter:drop-shadow(0 0 3px #FF7A45)"><g fill="none" stroke="#FFD08A" stroke-width="0.8"><circle cx="50" cy="50" r="47" stroke-dasharray="3 2"/><polygon points="50,6 88,28 88,72 50,94 12,72 12,28"/><path d="M50 94 L88 28 L12 28 Z M50 6 L88 72 L12 72 Z" stroke-width="0.5" opacity="0.7"/></g></svg>';
    if (s >= 2) {
      const bl =
        '<path d="M50 4 L54 12 L54 62 L46 62 L46 12 Z"/><rect x="37" y="62" width="26" height="4" rx="1.5"/><rect x="48" y="66" width="4" height="16"/><circle cx="50" cy="85" r="3.2"/>';
      o +=
        '<svg viewBox="0 0 100 100" style="' +
        C(hx) +
        ';opacity:' +
        [0, 0, 0.75, 0.85, 0.95, 1][s] +
        ';filter:drop-shadow(0 0 4px #FF7A45) drop-shadow(0 0 10px #FF5A1F)"><g fill="#FFF0D0" stroke="#FF7A45" stroke-width="0.6"><g transform="rotate(38 50 50)">' +
        bl +
        '</g><g transform="rotate(-38 50 50)">' +
        bl +
        '</g></g></svg>';
    }
    if (s >= 3)
      o +=
        '<svg viewBox="0 0 100 100" style="' +
        C(cr) +
        ';animation:spinr 34s linear infinite;filter:drop-shadow(0 0 4px #FF7A45) drop-shadow(0 0 12px #FF5A1F)"><path d="' +
        SPIKES +
        '" fill="#FF9A50" stroke="#FFE2A8" stroke-width="0.5"/></svg>';
    if (s >= 2)
      o +=
        '<svg viewBox="0 0 100 30" preserveAspectRatio="none" style="left:0;bottom:0;width:100%;height:26%;filter:drop-shadow(0 0 3px #FF7A45) drop-shadow(0 0 8px #FF5A1F);animation:glow 2s ease-in-out infinite"><path d="M0 26 L10 23 L18 27 L27 20 L35 24 L44 16 L52 22 L60 14 L68 21 L77 15 L86 23 L94 18 L100 21 M27 20 L29 11 L33 6 M60 14 L57 6 L59 1 M77 15 L83 8 M44 16 L41 10 M94 18 L97 11" fill="none" stroke="#FFE2A8" stroke-width="' +
        (0.5 + 0.12 * s).toFixed(2) +
        '" opacity="' +
        [0, 0, 0.5, 0.7, 0.9, 1][s] +
        '"/></svg>';
    o += motes(true);
    if (s >= 5)
      o += sp(
        'left:0;right:0;bottom:0;height:6%;background:linear-gradient(90deg,#FF5A1F,#FFE2A8 30%,#FF7A45 55%,#FFE2A8 80%,#FF5A1F);box-shadow:0 0 30px #FF7A45;animation:glow 1.6s ease-in-out infinite',
      );
  }

  if (cls === 'ranger') {
    const cg = (260 + 100 * x) * k,
      cp = (130 + 50 * x) * k,
      cr2 = (175 + 60 * x) * k,
      cu1 = px(4 * k),
      cuB = px(Math.max(1, 3 * k)),
      sz = px(2.5 * k);
    o += sp(
      'inset:0;background:radial-gradient(75% 38% at 50% ' +
        FY +
        '%,rgba(60,220,190,' +
        (0.25 + 0.3 * x).toFixed(2) +
        '),transparent 72%)',
    );
    for (let i = 0, n = [22, 28, 34, 42, 52, 64][s]; i < n; i++) {
      const z = px((1 + r() * 2) * k * 1.4);
      o += sp(
        'left:' +
          (r() * 100).toFixed(1) +
          '%;top:' +
          (r() * 52).toFixed(1) +
          '%;width:' +
          z +
          ';height:' +
          z +
          ';border-radius:50%;background:#E6FBFF;box-shadow:0 0 ' +
          z +
          ' #9BE8FF;opacity:' +
          (0.45 + r() * 0.55).toFixed(2) +
          ';animation:glow ' +
          (2 + r() * 4).toFixed(1) +
          's ease-in-out infinite',
      );
    }
    if (s >= 1)
      o +=
        '<svg viewBox="0 0 100 100" preserveAspectRatio="none" style="left:0;top:0;width:100%;height:50%;opacity:' +
        [0, 0.55, 0.7, 0.8, 0.9, 1][s] +
        ';filter:drop-shadow(0 0 2px #9BE8FF)"><g fill="none" stroke="#BDF4FF" stroke-width="0.35"><polyline points="8,30 16,18 24,22 30,10 38,16"/><polyline points="66,12 74,20 84,14 92,26 86,36 74,20"/><polyline points="14,58 22,48 20,40"/><polyline points="78,58 88,52 94,62"/></g><g fill="#FFFFFF">' +
        [
          [8, 30],
          [16, 18],
          [24, 22],
          [30, 10],
          [38, 16],
          [66, 12],
          [74, 20],
          [84, 14],
          [92, 26],
          [86, 36],
          [14, 58],
          [22, 48],
          [20, 40],
          [78, 58],
          [88, 52],
          [94, 62],
        ]
          .map(([a, b]) => '<circle cx="' + a + '" cy="' + b + '" r="0.9"/>')
          .join('') +
        '</g></svg>';
    o += sp(
      'left:-25%;right:-25%;top:0;height:46%;background:repeating-linear-gradient(90deg,rgba(2,18,30,.6) 0 ' +
        cu1 +
        ',transparent ' +
        cu1 +
        ' ' +
        px(11 * k) +
        '),linear-gradient(90deg,transparent,#2BE3A0 22%,#7FF0C8 38%,#7FD3FF 55%,#B08BFF 74%,transparent);-webkit-mask-image:linear-gradient(180deg,transparent 5%,#000 40%,#000 62%,transparent);mask-image:linear-gradient(180deg,transparent 5%,#000 40%,#000 62%,transparent);filter:blur(' +
        cuB +
        ');opacity:' +
        [0.7, 0.76, 0.82, 0.88, 0.94, 1][s] +
        ';animation:shimmer 8s ease-in-out infinite',
    );
    if (s >= 3)
      o += sp(
        'left:-30%;right:-10%;top:10%;height:36%;background:repeating-linear-gradient(90deg,rgba(2,18,30,.6) 0 ' +
          cu1 +
          ',transparent ' +
          cu1 +
          ' ' +
          px(15 * k) +
          '),linear-gradient(90deg,transparent,#FF7FD0 25%,#B08BFF 45%,#2BE3A0 70%,transparent);-webkit-mask-image:linear-gradient(180deg,transparent,#000 45%,transparent);mask-image:linear-gradient(180deg,transparent,#000 45%,transparent);filter:blur(' +
          cuB +
          ');opacity:.75;animation:shimmer 11s ease-in-out infinite reverse',
      );
    o += sp(
      C(cg) +
        ';border-radius:50%;background:radial-gradient(circle,rgba(127,240,200,.6),rgba(43,227,160,.15) 45%,transparent 68%);animation:glow 4s ease-in-out infinite',
    );
    o +=
      '<svg viewBox="0 0 100 100" style="' +
      C(cp) +
      ';opacity:' +
      [0.7, 0.78, 0.86, 0.92, 0.96, 1][s] +
      ';animation:spin 90s linear infinite;filter:drop-shadow(0 0 3px #4FE3B0) drop-shadow(0 0 10px #2BE3A0)"><g stroke="#C8FFF0" stroke-width="0.6"><circle cx="50" cy="50" r="46" fill="none"/><circle cx="50" cy="50" r="40" fill="none" stroke-width="2.4" stroke-dasharray="0.6 3.6"/><polygon points="50,16 54,46 84,50 54,54 50,84 46,54 16,50 46,46" fill="rgba(127,240,200,0.35)" transform="rotate(45 50 50)"/><polygon points="50,4 55,45 96,50 55,55 50,96 45,55 4,50 45,45" fill="rgba(200,255,240,0.85)"/><circle cx="50" cy="50" r="4" fill="#FFFFFF"/></g></svg>';
    if (s >= 2)
      o +=
        '<svg viewBox="0 0 100 100" style="' +
        C(cr2) +
        ';animation:spinr 50s linear infinite;filter:drop-shadow(0 0 4px #7FD3FF)"><circle cx="50" cy="50" r="47" fill="none" stroke="#9BE8FF" stroke-width="1" stroke-dasharray="8 3 1 3"/><path d="M50 0 L53 6 L47 6 Z M100 50 L94 53 L94 47 Z M50 100 L47 94 L53 94 Z M0 50 L6 47 L6 53 Z" fill="#E6FBFF"/></svg>';
    if (s >= 2)
      o +=
        sp(
          'left:8%;top:10%;width:26%;height:' +
            sz +
            ';background:linear-gradient(90deg,transparent,#FFFFFF);border-radius:99px;box-shadow:0 0 6px #9BE8FF;animation:shoot 6s ease-in infinite',
        ) +
        sp(
          'left:30%;top:4%;width:18%;height:' +
            sz +
            ';background:linear-gradient(90deg,transparent,#FFFFFF);border-radius:99px;animation:shoot 9s ease-in infinite;animation-delay:-4s',
        );
    if (s >= 4)
      o +=
        sp('inset:0;background:rgba(190,240,255,.28);animation:flash 5s linear infinite') +
        '<svg viewBox="0 0 100 100" preserveAspectRatio="none" style="left:0;top:0;width:100%;height:72%;filter:drop-shadow(0 0 3px #FFFFFF) drop-shadow(0 0 10px #7FD3FF);animation:flash 5s linear infinite"><path d="M78 0 L72 22 L79 24 L68 48 L74 50 L62 80 M72 22 L64 30 M68 48 L80 60" fill="none" stroke="#FFFFFF" stroke-width="1.2"/></svg>';
    o += sp(
      'left:-10%;right:-10%;bottom:14%;height:36%;background:radial-gradient(60% 70% at 50% 100%,rgba(43,227,160,.7),transparent 70%)',
    );
    for (let i = 0, n = [4, 5, 6, 8, 11, 16][s]; i < n; i++)
      o += sp(
        'left:0;top:' +
          (40 + r() * 32).toFixed(1) +
          '%;width:50%;height:' +
          px(2 * k) +
          ';background:linear-gradient(90deg,transparent,rgba(160,240,255,.9),transparent);animation:drift ' +
          (3 + r() * 4).toFixed(1) +
          's linear infinite;animation-delay:-' +
          (r() * 8).toFixed(1) +
          's',
      );
    o +=
      '<svg viewBox="0 0 100 40" preserveAspectRatio="none" style="left:0;bottom:0;width:100%;height:42%"><polygon points="0,40 0,20 5,17 9,19 14,12 18,15 23,9 28,14 33,11 37,6 42,10 47,8 52,13 57,7 62,3 66,8 71,11 76,9 81,14 86,10 91,15 96,12 100,16 100,40" fill="#1E5A55"/><polyline points="0,20 5,17 9,19 14,12 18,15 23,9 28,14 33,11 37,6 42,10 47,8 52,13 57,7 62,3 66,8 71,11 76,9 81,14 86,10 91,15 96,12 100,16" fill="none" stroke="#9FFFE0" stroke-width="0.5" opacity="' +
      [0.4, 0.55, 0.7, 0.85, 1, 1][s] +
      '"/><polygon points="0,40 0,27 6,24 11,26 17,21 22,24 28,19 33,23 39,20 45,25 50,22 56,26 62,21 68,24 74,20 80,25 86,22 92,26 100,23 100,40" fill="#113634"/><path d="' +
      PINES +
      '" fill="#071816"/><polygon points="0,40 0,31 8,30 15,31 22,29 30,31 38,30 46,31 54,30 62,31 70,29 78,31 86,30 94,31 100,30 100,40" fill="#071816"/></svg>';
    o += motes(true);
  }

  if (cls === 'monk') {
    const halo = (180 + 120 * x) * k,
      moon = (70 + 50 * x) * k,
      mand = (220 + 40 * x) * k,
      col = (40 + 30 * x) * k;
    o += sp(C(halo) + ';border-radius:50%;background:radial-gradient(circle,rgba(169,155,255,.55),transparent 65%)');
    if (s >= 2)
      o +=
        '<svg viewBox="0 0 100 100" style="' +
        C(mand) +
        ';opacity:' +
        [0, 0, 0.35, 0.55, 0.75, 1][s] +
        ';animation:spin 50s linear infinite;filter:drop-shadow(0 0 4px #C9BFFF)"><g fill="none" stroke="#E4DEFF" stroke-width="0.6"><circle cx="50" cy="50" r="47"/><circle cx="50" cy="50" r="40" stroke-dasharray="1.5 2.5"/><path d="M50 3 L57 30 L50 50 L43 30 Z M97 50 L70 57 L50 50 L70 43 Z M50 97 L43 70 L50 50 L57 70 Z M3 50 L30 43 L50 50 L30 57 Z M83 17 L64 40 L50 50 L60 36 Z M83 83 L60 64 L50 50 L64 60 Z M17 83 L36 60 L50 50 L40 64 Z M17 17 L40 36 L50 50 L36 40 Z"/></g></svg>';
    o += sp(
      C(moon) +
        ';border-radius:50%;background:radial-gradient(circle at 38% 35%,#FFFFFF,#D9D1FF 40%,#A99BFF 80%);box-shadow:0 0 ' +
        px((20 + 40 * x) * k) +
        ' rgba(190,175,255,.95),0 0 ' +
        px((50 + 70 * x) * k) +
        ' rgba(140,120,255,.6);animation:glow 5s ease-in-out infinite',
    );
    o += sp(
      'left:50%;top:calc(' +
        FY +
        '% + ' +
        Math.round(moon / 2) +
        'px);width:' +
        px(col) +
        ';margin-left:-' +
        px(col / 2) +
        ';bottom:16%;background:linear-gradient(180deg,transparent,rgba(201,191,255,.55) 45%,rgba(201,191,255,.15));filter:blur(' +
        px(6 * k) +
        ')',
    );
    const rn = 3 + s;
    for (let i = 0; i < rn; i++) {
      const wd = 16 + i * (70 / rn) * 1.3,
        hh = Math.round(H * 0.05 * (1 + i * 0.6) * Math.min(1, 700 / H));
      o += sp(
        'left:' +
          (50 - wd / 2) +
          '%;top:calc(82% - ' +
          Math.round(hh / 2) +
          'px);width:' +
          wd +
          '%;height:' +
          hh +
          'px;border:' +
          px(1.5 * Math.max(k, 0.6)) +
          ' solid #C9BFFF;border-radius:50%;opacity:' +
          (0.95 - i * (0.6 / rn)).toFixed(2) +
          ';box-shadow:0 0 ' +
          px(8 * k) +
          ' rgba(169,155,255,.6);animation:ripple ' +
          (4 + i * 0.7) +
          's ease-in-out infinite;animation-delay:-' +
          (i * 0.6).toFixed(1) +
          's',
      );
    }
    o += motes(true);
    if (fin)
      o +=
        '<svg viewBox="0 0 100 100" style="' +
        C(360 * k) +
        ';opacity:.7;animation:spinr 70s linear infinite;filter:drop-shadow(0 0 5px #C9BFFF)"><g fill="none" stroke="#E4DEFF" stroke-width="0.5"><circle cx="50" cy="50" r="48" stroke-dasharray="4 2"/><circle cx="50" cy="50" r="42"/><path d="M50 2 C60 20 60 30 50 42 C40 30 40 20 50 2 Z M98 50 C80 60 70 60 58 50 C70 40 80 40 98 50 Z M50 98 C40 80 40 70 50 58 C60 70 60 80 50 98 Z M2 50 C20 40 30 40 42 50 C30 60 20 60 2 50 Z M84 16 C76 32 70 36 58 42 C64 30 68 24 84 16 Z M84 84 C68 76 64 70 58 58 C70 64 76 68 84 84 Z M16 84 C24 68 30 64 42 58 C36 70 32 76 16 84 Z M16 16 C32 24 36 30 42 42 C30 36 24 32 16 16 Z"/></g></svg>';
  }

  if (cls === 'merchant') {
    const lat = px(24 * k),
      mand = (220 + 40 * x) * k,
      m2 = (270 + 40 * x) * k,
      vg = (240 + 120 * x) * k;
    o += sp(
      'inset:0;background-image:repeating-linear-gradient(45deg,rgba(242,195,91,.22) 0 1px,transparent 1px ' +
        lat +
        '),repeating-linear-gradient(-45deg,rgba(242,195,91,.22) 0 1px,transparent 1px ' +
        lat +
        ');opacity:' +
        (0.6 + 0.4 * x),
    );
    if (s >= 4)
      o += sp(
        C(560 * k) +
          ';border-radius:50%;background:repeating-conic-gradient(rgba(255,220,130,.22) 0 4deg,transparent 4deg 18deg);animation:spin 70s linear infinite',
      );
    o += sp(C(vg) + ';border-radius:50%;background:radial-gradient(circle,rgba(255,214,120,.55),transparent 65%)');
    o +=
      '<svg viewBox="0 0 100 100" style="' +
      C(mand) +
      ';opacity:' +
      [0.45, 0.55, 0.7, 0.8, 0.9, 1][s] +
      ';animation:spin 60s linear infinite;filter:drop-shadow(0 0 5px rgba(242,195,91,.9))"><g fill="none" stroke="#FFD67A"><circle cx="50" cy="50" r="46" stroke-width="0.8"/><circle cx="50" cy="50" r="40" stroke-width="3" stroke-dasharray="1 4.2"/><circle cx="50" cy="50" r="30" stroke-width="0.8"/><circle cx="50" cy="50" r="13" stroke-width="1.6"/><path d="M50 20 V37 M50 63 V80 M20 50 H37 M63 50 H80" stroke-width="1.6"/></g></svg>';
    if (s >= 3)
      o +=
        '<svg viewBox="0 0 100 100" style="' +
        C(m2) +
        ';animation:spinr 45s linear infinite;filter:drop-shadow(0 0 4px rgba(242,195,91,.9))"><circle cx="50" cy="50" r="47" fill="none" stroke="#FFE9A8" stroke-width="1" stroke-dasharray="6 3 1 3"/></svg>';
    o += motes(false);
    o += sp(
      'left:-15%;right:-15%;bottom:-10%;height:45%;background:radial-gradient(60% 100% at 50% 100%,rgba(255,200,90,.65),rgba(242,150,40,.2) 55%,transparent 75%);animation:glow 4s ease-in-out infinite',
    );
  }

  if (cls === 'breaker') {
    const gap = [0, 0, 10, 22, 38, 60][s],
      dr = [0, 0, 3, 7, 14, 22][s],
      ch = Math.min(W * 0.5, 360),
      glow = (240 + 120 * x) * k;
    o += sp(
      C(glow) +
        ';border-radius:50%;background:radial-gradient(circle,rgba(255,140,195,.8),rgba(208,48,111,.28) 45%,transparent 68%);animation:glow 3.4s ease-in-out infinite',
    );
    o += sp(
      C(520 * k) +
        ';border-radius:50%;background:repeating-conic-gradient(rgba(255,170,210,' +
        (0.12 + 0.05 * s) +
        ') 0 4deg,transparent 4deg 16deg);-webkit-mask-image:radial-gradient(circle,#000 8%,transparent 60%);mask-image:radial-gradient(circle,#000 8%,transparent 60%);animation:spin 50s linear infinite',
    );
    if (s >= 4)
      o += sp(
        'left:50%;top:0;width:' +
          px(60 * k) +
          ';margin-left:-' +
          px(30 * k) +
          ';height:' +
          FY +
          '%;background:linear-gradient(0deg,rgba(255,200,225,.85),rgba(255,95,162,.25) 60%,transparent);filter:blur(' +
          px(8 * k) +
          ');animation:glow 2.4s ease-in-out infinite',
      );
    const link = (i) => {
      const cx = 22 + i * 44.5;
      return i % 2
        ? '<rect x="' + (cx - 23) + '" y="45" width="46" height="10" rx="5"/>'
        : '<ellipse cx="' + cx + '" cy="50" rx="25" ry="13"/>';
    };
    const half = (a, b) => Array.from({ length: b - a }, (_, j) => link(a + j)).join('');
    const metal = 'fill="none" stroke="#6b5160" stroke-width="9"',
      shine = 'fill="none" stroke="#FFD6E8" stroke-width="2.2" opacity=".85"';
    const L = half(0, 4),
      R = half(5, 9),
      mid = s < 2 ? '<ellipse cx="200" cy="50" rx="25" ry="13"/>' : '',
      brokeL = s >= 2 ? '<path d="M200 37 A25 13 0 0 0 186 61"/>' : '',
      brokeR = s >= 2 ? '<path d="M200 63 A25 13 0 0 0 214 39"/>' : '';
    const grp = (inner, tx, rot, ox) =>
      '<g transform="translate(' +
      tx +
      ' 0) rotate(' +
      rot +
      ' ' +
      ox +
      ' 50)"' +
      (s >= 5 ? ' opacity=".8"' : '') +
      '><g ' +
      metal +
      '>' +
      inner +
      '</g><g ' +
      shine +
      '>' +
      inner +
      '</g></g>';
    o +=
      '<svg viewBox="70 0 260 100" preserveAspectRatio="xMidYMid meet" style="left:-10%;width:120%;top:calc(' +
      FY +
      '% - ' +
      Math.round(ch / 2) +
      'px);height:' +
      px(ch) +
      ';filter:drop-shadow(0 0 ' +
      px(4 * k + 2) +
      ' #FF5FA2) drop-shadow(0 0 ' +
      px(14 * k + 4) +
      ' rgba(255,95,162,.6))">' +
      grp(L + brokeL, -gap, dr, 0) +
      grp(R + brokeR, gap, -dr, 400) +
      (mid ? '<g ' + metal + '>' + mid + '</g><g ' + shine + '>' + mid + '</g>' : '') +
      (s < 2
        ? '<path d="M196 36 L204 45 L196 53 L205 64" fill="none" stroke="#fff" stroke-width="' +
          (2.6 + s * 1.4) +
          '" style="filter:drop-shadow(0 0 3px #fff) drop-shadow(0 0 8px #FF5FA2);animation:flicker ' +
          (s ? 1.2 : 2) +
          's ease-in-out infinite"/>'
        : '') +
      (s >= 2
        ? '<circle cx="200" cy="50" r="' +
          (6 + s * 3) +
          '" fill="#fff" opacity=".9" style="filter:blur(3px);animation:glow 1.6s ease-in-out infinite"/>'
        : '') +
      '</svg>';
    if (s >= 3)
      for (const dl of [0, -1.4])
        o += sp(
          C(200 * k) +
            ';border-radius:50%;border:' +
            px(Math.max(1, 2.5 * k)) +
            ' solid #FFC2DD;box-shadow:0 0 ' +
            px(18 * k) +
            ' #FF5FA2;animation:burst 2.8s ease-out infinite;animation-delay:' +
            dl +
            's',
        );
    if (s >= 2)
      for (let i = 0, n = [0, 0, 8, 14, 20, 28][s]; i < n; i++) {
        const z = (3 + r() * 6) * k * 1.4,
          a = r() * 360;
        o += sp(
          'left:calc(50% + ' +
            ((r() - 0.5) * 60 * k).toFixed(0) +
            'px);top:calc(' +
            FY +
            '% + ' +
            ((r() - 0.5) * 30 * k).toFixed(0) +
            'px);width:' +
            px(z) +
            ';height:' +
            px(z * 1.6) +
            ';background:linear-gradient(135deg,#fff,#FF8FC0);clip-path:polygon(50% 0,100% 100%,0 70%);transform:rotate(' +
            a.toFixed(0) +
            'deg);box-shadow:0 0 6px #FF5FA2;animation:fall ' +
            (3 + r() * 3).toFixed(1) +
            's linear infinite;animation-delay:-' +
            (r() * 5).toFixed(1) +
            's',
        );
      }
    o += motes(true);
    o += sp(
      'left:-15%;right:-15%;bottom:-10%;height:40%;background:radial-gradient(60% 100% at 50% 100%,rgba(255,95,162,.5),rgba(160,20,80,.18) 55%,transparent 75%);animation:glow 4s ease-in-out infinite',
    );
  }

  if (fin) {
    const c1 = P[0],
      c2 = { fighter: '#FFE2A8', ranger: '#BDF4FF', monk: '#FFFFFF', merchant: '#FFF2C0', breaker: '#FFE0EF' }[cls],
      g = px(Math.max(6, 28 * k)),
      g2 = px(Math.max(10, 70 * k)),
      sw = 300 * k,
      fh = Math.max(2, 5 * k);
    if (cls === 'fighter' || cls === 'ranger')
      o += sp(
        'left:-10%;right:-10%;top:calc(' +
          FY +
          '% - ' +
          Math.round(fh / 2) +
          'px);height:' +
          px(fh) +
          ';background:linear-gradient(90deg,transparent,' +
          c1 +
          ' 30%,#FFFFFF 50%,' +
          c1 +
          ' 70%,transparent);box-shadow:0 0 ' +
          g +
          ' ' +
          c1 +
          ';border-radius:99px;animation:glow 2.2s ease-in-out infinite',
      );
    if (cls === 'ranger')
      for (let i = 0; i < 6; i++)
        o += sp(
          'left:' +
            (r() * 60).toFixed(1) +
            '%;top:' +
            (r() * 30).toFixed(1) +
            '%;width:' +
            (14 + r() * 14).toFixed(1) +
            '%;height:' +
            px(2.5 * k) +
            ';background:linear-gradient(90deg,transparent,#FFFFFF);border-radius:99px;box-shadow:0 0 6px #9BE8FF;animation:shoot ' +
            (3 + r() * 3).toFixed(1) +
            's ease-in infinite;animation-delay:-' +
            (i * 0.9).toFixed(1) +
            's',
        );
    if (cls === 'merchant')
      for (let i = 0; i < 18; i++) {
        const z = (8 + r() * 10) * k * 1.4;
        o += sp(
          'left:' +
            (r() * 96).toFixed(1) +
            '%;top:-6%;width:' +
            px(z) +
            ';height:' +
            px(z) +
            ';border-radius:50%;background:radial-gradient(circle at 35% 35%,#FFF6D0,#FFD67A 45%,#C98A1E);border:' +
            px(Math.max(1, z / 8)) +
            ' solid #FFE9A8;box-shadow:0 0 ' +
            px(z) +
            ' rgba(255,214,120,.9);animation:fall ' +
            (3.5 + r() * 3).toFixed(1) +
            's linear infinite;animation-delay:-' +
            (r() * 6).toFixed(1) +
            's',
        );
      }
    for (const dl of [0, -1.6])
      o += sp(
        C(sw) +
          ';border-radius:50%;border:' +
          px(Math.max(1, 3 * k)) +
          ' solid ' +
          (dl ? c2 : c1) +
          ';box-shadow:0 0 ' +
          g +
          ' ' +
          c1 +
          (dl ? '' : ',inset 0 0 ' + g + ' ' + c1) +
          ';animation:burst 3.2s ease-out infinite;animation-delay:' +
          dl +
          's',
      );
    o += sp(
      'inset:0;box-shadow:inset 0 0 ' +
        g +
        ' ' +
        c1 +
        ',inset 0 0 ' +
        g2 +
        ' ' +
        c1 +
        ';animation:glow 2.6s ease-in-out infinite',
    );
  }
  return o;
}
