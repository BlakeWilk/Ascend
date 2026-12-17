// Drawn anime avatar built from the player's features.
// ===== Anime avatar: an original SVG character built from the player's features =====
const AV = {
  skin: {
    porcelain: ['#FBE3D6', '#E7B5A4'],
    fair: ['#F6D2BC', '#DCA28A'],
    light: ['#EBC09F', '#CC9370'],
    medium: ['#D49B71', '#AE7150'],
    tan: ['#BE8259', '#935A3A'],
    brown: ['#8E5A3A', '#6A3E27'],
    deep: ['#5E3A27', '#42261A'],
  },
  hairC: {
    black: ['#22222C', '#101018', '#5A6280'],
    darkbrown: ['#3E2C23', '#241812', '#7A5A4A'],
    brown: ['#5E3E28', '#3C2617', '#9A6E4E'],
    lightbrown: ['#8A6040', '#614128', '#C69670'],
    blonde: ['#DDB96E', '#AE8A44', '#F7E6B0'],
    red: ['#A8432A', '#782A18', '#E27E58'],
    auburn: ['#7A3B26', '#532515', '#B86A4E'],
    gray: ['#8F9198', '#66676E', '#CDCFD5'],
    white: ['#E8E9EE', '#B5B6BF', '#FFFFFF'],
  },
  eyeC: {
    brown: '#6B4226',
    darkbrown: '#3A2416',
    hazel: '#8A6A2E',
    green: '#3F8A52',
    blue: '#3E7BD0',
    gray: '#7C8794',
  },
  names: {
    hair: {
      spiky: 'Spiky',
      swept: 'Side-swept',
      short: 'Short crop',
      messy: 'Messy',
      slick: 'Slicked back',
      long: 'Long',
      curly: 'Curly',
      bald: 'Shaved',
    },
    face: { narrow: 'Narrow', oval: 'Oval', broad: 'Broad' },
    build: { lean: 'Lean', athletic: 'Athletic', muscular: 'Muscular', heavy: 'Heavy' },
    eyes: { sharp: 'Sharp', normal: 'Normal', round: 'Round' },
    facial: { none: 'None', stubble: 'Stubble', mustache: 'Mustache', goatee: 'Goatee', beard: 'Beard' },
    glasses: { none: 'None', rect: 'Square', round: 'Round' },
    skin: {
      porcelain: 'Porcelain',
      fair: 'Fair',
      light: 'Light',
      medium: 'Medium',
      tan: 'Tan',
      brown: 'Brown',
      deep: 'Deep',
    },
    hairC: {
      black: 'Black',
      darkbrown: 'Dark brown',
      brown: 'Brown',
      lightbrown: 'Light brown',
      blonde: 'Blonde',
      red: 'Red',
      auburn: 'Auburn',
      gray: 'Gray',
      white: 'White',
    },
    eyeC: { brown: 'Brown', darkbrown: 'Dark brown', hazel: 'Hazel', green: 'Green', blue: 'Blue', gray: 'Gray' },
  },
  def: {
    hair: 'spiky',
    hairC: 'black',
    skin: 'light',
    eyes: 'sharp',
    eyeC: 'brown',
    face: 'oval',
    build: 'athletic',
    facial: 'none',
    glasses: 'none',
  },
};
const AVF = {
  oval: [135, 265, 168, 232, 306, 195, 205, 330],
  narrow: [140, 260, 175, 225, 302, 198, 202, 330],
  broad: [131, 269, 163, 237, 312, 188, 212, 332],
};
const AVH = {
  spiky: {
    b: 'M124 236 L110 176 L122 182 L114 126 L134 140 L138 92 L162 112 L176 66 L196 100 L218 62 L232 100 L262 76 L262 118 L292 110 L276 154 L298 166 L280 186 L288 236 L268 200 L132 200 Z',
    f: 'M126 200 C120 130 156 92 200 90 C244 92 280 130 274 200 L264 166 L256 190 L246 158 L234 188 L224 148 L212 194 L198 146 L184 192 L172 152 L158 186 L148 158 L138 198 Z',
    s: 'M152 124 C176 110 222 108 250 122',
  },
  swept: {
    b: 'M122 240 C108 170 120 100 170 82 C210 70 262 80 282 120 C296 150 292 200 282 244 L270 200 L134 200 Z',
    f: 'M130 200 C124 140 152 96 206 90 C256 88 284 124 276 196 L268 160 C262 176 258 186 252 192 C250 170 240 150 226 140 C214 166 190 180 160 178 C176 172 188 162 194 150 C176 160 154 168 140 192 Z',
    s: 'M168 108 C196 96 236 98 258 116',
  },
  short: {
    b: '',
    f: 'M132 190 C128 126 160 98 200 98 C240 98 272 126 268 190 C262 166 254 150 246 142 C226 130 174 130 154 142 C146 150 138 166 132 190 Z',
    s: 'M166 112 C188 104 214 104 236 112',
  },
  messy: {
    b: 'M114 290 C98 230 100 150 132 104 C164 64 236 60 270 100 C302 140 304 230 288 292 L274 250 L268 290 L250 230 L150 230 L132 288 L126 250 Z',
    f: 'M126 214 C118 150 140 104 196 94 C254 90 286 130 278 212 L264 176 L262 206 L244 164 L236 196 L222 150 L206 190 L196 146 L178 186 L172 150 L156 196 L150 166 L138 210 Z',
    s: 'M156 118 C182 104 226 104 254 120',
  },
  slick: {
    b: 'M126 222 C114 160 132 104 186 90 C236 80 280 106 282 170 C284 196 280 214 276 228 L264 196 L136 196 Z',
    f: 'M134 184 C132 130 166 102 204 100 C244 100 270 128 266 184 C256 160 240 146 222 142 C204 138 176 140 160 148 C146 156 138 170 134 184 Z',
    s: 'M150 140 C176 118 226 112 258 132 M160 152 C186 132 224 128 252 142',
  },
  long: {
    b: 'M110 400 C94 300 96 170 130 110 C160 66 240 62 272 108 C306 170 306 300 290 400 L268 340 L262 400 L246 300 L154 300 L138 400 L132 340 Z',
    f: 'M128 262 C116 170 140 100 200 94 C260 100 284 170 272 262 L262 222 C258 182 244 152 222 136 C214 160 206 172 200 180 C194 172 186 160 178 136 C156 152 142 182 138 222 Z',
    s: 'M158 116 C182 104 220 104 244 116',
  },
  curly: {
    b: 'M120 230 C100 210 104 170 120 156 C106 126 132 92 160 96 C170 70 232 66 246 94 C282 92 302 130 284 156 C302 178 298 214 280 230 Z',
    f: 'M130 200 C112 186 116 158 132 150 C122 128 140 104 160 108 C162 86 190 80 204 94 C218 78 248 86 248 106 C270 104 284 128 272 148 C290 160 288 190 270 200 C262 178 250 166 236 168 C230 158 214 156 204 164 C192 154 174 158 168 170 C152 164 138 178 130 200 Z',
    s: 'M164 104 C178 96 196 96 206 104 M222 100 C234 96 246 100 252 110',
  },
  bald: { b: '', f: '', s: 'M170 120 C186 112 214 112 230 120' },
};
let avSeq = 0;
function avSVG(a, cls, stage) {
  a = { ...AV.def, ...(a || {}) };
  cls = cls || 'fighter';
  const P = 'av' + ++avSeq + '_',
    [sk, ss2] = AV.skin[a.skin] || AV.skin.light,
    [hc, hs, hl] = AV.hairC[a.hairC] || AV.hairC.black,
    ec = AV.eyeC[a.eyeC] || AV.eyeC.brown;
  const [cl, cr, jx1, jx2, jy, c1, c2, cy] = AVF[a.face] || AVF.oval,
    H = AVH[a.hair] || AVH.spiky;
  const nw = { lean: 24, athletic: 28, muscular: 34, heavy: 33 }[a.build] || 28,
    sw = { lean: 128, athletic: 146, muscular: 166, heavy: 160 }[a.build] || 146;
  const L = '#15121a',
    st = 'stroke="' + L + '" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"';
  const face =
    'M' +
    cl +
    ' 160 C' +
    cl +
    ' 228 ' +
    (cl + 4) +
    ' 262 ' +
    jx1 +
    ' ' +
    jy +
    ' L' +
    c1 +
    ' ' +
    cy +
    ' L' +
    c2 +
    ' ' +
    cy +
    ' L' +
    jx2 +
    ' ' +
    jy +
    ' C' +
    (cr - 4) +
    ' 262 ' +
    cr +
    ' 228 ' +
    cr +
    ' 160 C' +
    cr +
    ' 92 ' +
    cl +
    ' 92 ' +
    cl +
    ' 160Z';
  const fshadow =
    'M' +
    cr +
    ' 168 C' +
    cr +
    ' 228 ' +
    (cr - 4) +
    ' 262 ' +
    jx2 +
    ' ' +
    jy +
    ' L' +
    c2 +
    ' ' +
    cy +
    ' C222 304 236 268 240 226 C243 196 238 178 ' +
    cr +
    ' 168Z';
  const torso =
    'M' +
    (200 - nw) +
    ' 360 C' +
    (200 - nw - 30) +
    ' 374 ' +
    (200 - sw + 40) +
    ' 382 ' +
    (200 - sw + 18) +
    ' 396 C' +
    (200 - sw) +
    ' 408 ' +
    (200 - sw - 4) +
    ' 450 ' +
    (200 - sw - 4) +
    ' 500 L' +
    (200 + sw + 4) +
    ' 500 C' +
    (200 + sw + 4) +
    ' 450 ' +
    (200 + sw) +
    ' 408 ' +
    (200 + sw - 18) +
    ' 396 C' +
    (200 + sw - 40) +
    ' 382 ' +
    (200 + nw + 30) +
    ' 374 ' +
    (200 + nw) +
    ' 360 Z';
  const neck =
    'M' + (200 - nw) + ' 286 L' + (200 - nw) + ' 372 Q200 392 ' + (200 + nw) + ' 372 L' + (200 + nw) + ' 286Z';
  const nshadow =
    'M' + (200 - nw) + ' 292 Q200 334 ' + (200 + nw) + ' 292 L' + (200 + nw) + ' 318 Q200 354 ' + (200 - nw) + ' 318Z';
  const ear = (s) => {
    const x = s < 0 ? cl : cr;
    return (
      'M' +
      (x - s * 4) +
      ' 196 C' +
      (x + s * 14) +
      ' 186 ' +
      (x + s * 16) +
      ' 228 ' +
      (x + s * 2) +
      ' 240 C' +
      (x - s * 2) +
      ' 244 ' +
      (x - s * 6) +
      ' 236 ' +
      (x - s * 6) +
      ' 226Z'
    );
  };
  // eyes
  const E = { sharp: [34, 11, 4], normal: [34, 14, 2], round: [32, 17, 0] }[a.eyes] || [34, 14, 2],
    [ew, eh, et] = E,
    eyY = 226,
    eyX = 33;
  const eyeShape =
    'M' +
    -ew / 2 +
    ' 2 C' +
    -ew / 4 +
    ' ' +
    -eh +
    ' ' +
    ew / 4 +
    ' ' +
    (-eh - 1) +
    ' ' +
    ew / 2 +
    ' ' +
    -et +
    ' C' +
    ew / 3 +
    ' ' +
    eh * 0.55 +
    ' ' +
    -ew / 4 +
    ' ' +
    eh * 0.6 +
    ' ' +
    -ew / 2 +
    ' 2Z';
  const ir = eh * 0.62 + 2.5,
    glowEye = stage >= 3;
  const eye = (s) =>
    '<g transform="translate(' +
    (200 + s * eyX) +
    ' ' +
    eyY +
    ') scale(' +
    s +
    ' 1)"><g class="blink"><clipPath id="' +
    P +
    'e' +
    (s > 0 ? 'r' : 'l') +
    '"><path d="' +
    eyeShape +
    '"/></clipPath><path d="' +
    eyeShape +
    '" fill="#F7F5F2"/><g clip-path="url(#' +
    P +
    'e' +
    (s > 0 ? 'r' : 'l') +
    ')"><circle cx="1" cy="0" r="' +
    ir +
    '" fill="' +
    ec +
    '"/><path d="M' +
    (1 - ir) +
    ' 0 A' +
    ir +
    ' ' +
    ir +
    ' 0 0 1 ' +
    (1 + ir) +
    ' 0 Z" fill="#000" opacity=".35"/><circle cx="1" cy="0" r="' +
    ir * 0.45 +
    '" fill="#0d0b12"/>' +
    (glowEye ? '<circle cx="1" cy="0" r="' + ir + '" style="fill:var(--glow)" opacity=".55" class="eglow"/>' : '') +
    '<circle cx="' +
    (1 - ir * 0.35) +
    '" cy="' +
    -ir * 0.38 +
    '" r="2.6" fill="#fff"/><circle cx="' +
    (1 + ir * 0.4) +
    '" cy="' +
    ir * 0.35 +
    '" r="1.2" fill="#fff"/><path d="M' +
    -ew / 2 +
    ' ' +
    -eh * 0.2 +
    ' C' +
    -ew / 4 +
    ' ' +
    (-eh - 2) +
    ' ' +
    ew / 4 +
    ' ' +
    (-eh - 3) +
    ' ' +
    ew / 2 +
    ' ' +
    -et +
    '" fill="none" stroke="#000" stroke-opacity=".18" stroke-width="5"/></g><path d="M' +
    (-ew / 2 - 1) +
    ' 1 C' +
    -ew / 4 +
    ' ' +
    (-eh - 1) +
    ' ' +
    ew / 4 +
    ' ' +
    (-eh - 2) +
    ' ' +
    (ew / 2 + 4) +
    ' ' +
    (-et - 2) +
    '" fill="none" stroke="' +
    L +
    '" stroke-width="4.2" stroke-linecap="round"/><path d="M' +
    ew / 6 +
    ' ' +
    eh * 0.5 +
    ' C' +
    ew / 3 +
    ' ' +
    eh * 0.42 +
    ' ' +
    (ew / 2 - 2) +
    ' ' +
    eh * 0.1 +
    ' ' +
    ew / 2 +
    ' ' +
    (-et + 1) +
    '" fill="none" stroke="' +
    L +
    '" stroke-width="1.6" stroke-linecap="round"/></g>' +
    '<path d="M' +
    (-ew / 2 - 2) +
    ' ' +
    (-eh - 5) +
    ' C' +
    -ew / 6 +
    ' ' +
    (-eh - 11) +
    ' ' +
    ew / 4 +
    ' ' +
    (-eh - 13) +
    ' ' +
    (ew / 2 + 5) +
    ' ' +
    (-eh - 10) +
    ' L' +
    (ew / 2 + 3) +
    ' ' +
    (-eh - 4) +
    ' C' +
    ew / 4 +
    ' ' +
    (-eh - 5) +
    ' ' +
    -ew / 6 +
    ' ' +
    (-eh - 2) +
    ' ' +
    (-ew / 2 - 1) +
    ' ' +
    (-eh + 2) +
    'Z" fill="' +
    hs +
    '" stroke="' +
    L +
    '" stroke-width="1.2"/></g>';
  // facial hair
  const fhReg =
    'M' +
    (cl + 3) +
    ' 222 C' +
    (cl + 3) +
    ' 262 ' +
    (cl + 8) +
    ' 280 ' +
    jx1 +
    ' ' +
    jy +
    ' L' +
    c1 +
    ' ' +
    (cy + 4) +
    ' L' +
    c2 +
    ' ' +
    (cy + 4) +
    ' L' +
    jx2 +
    ' ' +
    jy +
    ' C' +
    (cr - 8) +
    ' 280 ' +
    (cr - 3) +
    ' 262 ' +
    (cr - 3) +
    ' 222 C' +
    (cr - 12) +
    ' 254 240 272 222 278 C212 281 188 281 178 278 C160 272 ' +
    (cl + 12) +
    ' 254 ' +
    (cl + 3) +
    ' 222Z';
  const must =
    'M182 287 C190 279 198 283 200 285 C202 283 210 279 218 287 C210 290 204 289 200 288 C196 289 190 290 182 287Z';
  let fh = '';
  if (a.facial === 'stubble')
    fh =
      '<path d="' +
      fhReg +
      '" fill="' +
      hs +
      '" opacity=".28"/><path d="' +
      must +
      '" fill="' +
      hs +
      '" opacity=".3"/>';
  if (a.facial === 'mustache') fh = '<path d="' + must + '" fill="' + hc + '" ' + st.replace('2.6', '1.6') + '/>';
  if (a.facial === 'goatee')
    fh =
      '<path d="M186 304 C188 328 212 328 214 304 C206 310 194 310 186 304Z" fill="' +
      hc +
      '" ' +
      st.replace('2.6', '1.6') +
      '/><path d="' +
      must +
      '" fill="' +
      hc +
      '" ' +
      st.replace('2.6', '1.6') +
      '/>';
  if (a.facial === 'beard')
    fh =
      '<path d="' +
      fhReg +
      '" fill="' +
      hc +
      '" ' +
      st.replace('2.6', '2') +
      '/><path d="M' +
      (cl + 14) +
      ' 246 C' +
      (cl + 22) +
      ' 268 ' +
      (jx1 + 6) +
      ' 294 ' +
      (c1 + 2) +
      ' ' +
      (cy - 6) +
      '" fill="none" stroke="' +
      hl +
      '" stroke-width="3" stroke-linecap="round" opacity=".5"/><path d="M184 290 C190 304 210 304 216 290 C208 296 192 296 184 290Z" fill="' +
      ss2 +
      '"/><path d="' +
      must +
      '" fill="' +
      hc +
      '" ' +
      st.replace('2.6', '1.6') +
      '/>';
  const gl =
    a.glasses === 'rect'
      ? [-1, 1]
          .map(
            (s) =>
              '<rect x="' +
              (200 + s * eyX - 24) +
              '" y="' +
              (eyY - 17) +
              '" width="48" height="31" rx="6" fill="rgba(200,230,255,.08)" stroke="#1a1a22" stroke-width="3"/>',
          )
          .join('') +
        '<path d="M191 222 Q200 217 209 222 M' +
        (200 - eyX - 24) +
        ' 222 L' +
        (cl + 2) +
        ' 214 M' +
        (200 + eyX + 24) +
        ' 222 L' +
        (cr - 2) +
        ' 214" fill="none" stroke="#1a1a22" stroke-width="3"/>'
      : a.glasses === 'round'
        ? [-1, 1]
            .map(
              (s) =>
                '<circle cx="' +
                (200 + s * eyX) +
                '" cy="' +
                (eyY - 1) +
                '" r="21" fill="rgba(200,230,255,.08)" stroke="#1a1a22" stroke-width="3"/>',
            )
            .join('') +
          '<path d="M191 222 Q200 217 209 222 M' +
          (200 - eyX - 21) +
          ' 222 L' +
          (cl + 2) +
          ' 214 M' +
          (200 + eyX + 21) +
          ' 222 L' +
          (cr - 2) +
          ' 214" fill="none" stroke="#1a1a22" stroke-width="3"/>'
        : '';
  // outfits
  let hood = '',
    outfit = '';
  if (cls === 'fighter')
    outfit =
      '<path d="' +
      torso +
      '" fill="#262a34" ' +
      st +
      '/><path d="M' +
      (200 - nw - 4) +
      ' 362 L200 420 L' +
      (200 + nw + 4) +
      ' 362 Z" fill="#101118"/><path d="M' +
      (200 - nw - 6) +
      ' 358 L' +
      (200 - nw - 22) +
      ' 380 L200 424 L' +
      (200 - nw + 2) +
      ' 370Z M' +
      (200 + nw + 6) +
      ' 358 L' +
      (200 + nw + 22) +
      ' 380 L200 424 L' +
      (200 + nw - 2) +
      ' 370Z" fill="#343a48" ' +
      st.replace('2.6', '2') +
      '/><path d="M' +
      (200 - sw - 6) +
      ' 440 C' +
      (200 - sw - 6) +
      ' 400 ' +
      (200 - sw + 20) +
      ' 380 ' +
      (200 - sw + 70) +
      ' 388 C' +
      (200 - sw + 60) +
      ' 410 ' +
      (200 - sw + 40) +
      ' 430 ' +
      (200 - sw + 6) +
      ' 444Z" fill="#3d4352" ' +
      st +
      '/><path d="M' +
      (200 - sw + 4) +
      ' 436 C' +
      (200 - sw + 30) +
      ' 420 ' +
      (200 - sw + 50) +
      ' 404 ' +
      (200 - sw + 64) +
      ' 392" fill="none" style="stroke:var(--glow)" stroke-width="3"/><path d="M' +
      (200 + sw - 30) +
      ' 410 L' +
      (200 - 40) +
      ' 500" style="stroke:var(--glow2)" stroke-width="9"/><path d="M' +
      (200 + sw - 30) +
      ' 410 L' +
      (200 - 40) +
      ' 500" style="stroke:var(--glow)" stroke-width="2.5"/>';
  if (cls === 'ranger') {
    hood =
      '<path d="M108 384 C84 262 104 108 200 88 C296 108 316 262 292 384Z" fill="#1f2f2c" ' +
      st +
      '/><path d="M124 360 C110 260 126 130 200 112 C274 130 290 260 276 360Z" fill="#0f1a18"/>';
    outfit =
      '<path d="' +
      torso +
      '" fill="#22322f" ' +
      st +
      '/><path d="M' +
      (200 - nw - 26) +
      ' 356 C' +
      (200 - nw - 30) +
      ' 384 ' +
      (200 + nw + 30) +
      ' 384 ' +
      (200 + nw + 26) +
      ' 356 L' +
      (200 + nw + 30) +
      ' 392 C' +
      (200 + nw + 20) +
      ' 410 ' +
      (200 - nw - 20) +
      ' 410 ' +
      (200 - nw - 30) +
      ' 392Z" style="fill:var(--glow2)" ' +
      st +
      '/><path d="M' +
      (200 + nw + 4) +
      ' 396 L' +
      (200 + nw + 22) +
      ' 470 L' +
      (200 + nw + 2) +
      ' 476 L' +
      (200 + nw - 8) +
      ' 402Z" style="fill:var(--glow2)" ' +
      st +
      '/><path d="M' +
      (200 - nw - 22) +
      ' 372 C' +
      (200 - 10) +
      ' 388 ' +
      (200 + 10) +
      ' 388 ' +
      (200 + nw + 22) +
      ' 372" fill="none" style="stroke:var(--glow)" stroke-width="2.5"/>';
  }
  if (cls === 'monk')
    outfit =
      '<path d="' +
      torso +
      '" fill="#2a2442" ' +
      st +
      '/><path d="M' +
      (200 - nw - 2) +
      ' 352 L' +
      (200 + 46) +
      ' 500 L' +
      (200 + 18) +
      ' 500 L' +
      (200 - nw - 16) +
      ' 372Z" fill="#E9E4FF" ' +
      st.replace('2.6', '2') +
      '/><path d="M' +
      (200 + nw + 2) +
      ' 352 L' +
      (200 - 30) +
      ' 500 L' +
      (200 - 58) +
      ' 500 L' +
      (200 + nw + 16) +
      ' 372Z" fill="#3a3260" ' +
      st.replace('2.6', '2') +
      '/><path d="M' +
      (200 + nw + 9) +
      ' 362 L' +
      (200 - 44) +
      ' 500" style="stroke:var(--glow)" stroke-width="3"/>' +
      Array.from({ length: 9 }, (_, i) => {
        const t = (i + 0.5) / 9,
          x = 200 - 74 + t * 148,
          y = 392 + Math.sin(t * Math.PI) * 34;
        return (
          '<circle cx="' +
          x.toFixed(1) +
          '" cy="' +
          y.toFixed(1) +
          '" r="6" fill="#5a3a28" stroke="' +
          L +
          '" stroke-width="1.4"/>'
        );
      }).join('') +
      '<circle cx="200" cy="432" r="8" style="fill:var(--glow)" stroke="' +
      L +
      '" stroke-width="1.6"/>';
  if (cls === 'breaker')
    outfit =
      '<path d="' +
      torso +
      '" fill="#2b1a25" ' +
      st +
      '/><path d="M' +
      (200 - nw - 26) +
      ' 354 C' +
      (200 - nw - 34) +
      ' 392 ' +
      (200 + nw + 34) +
      ' 392 ' +
      (200 + nw + 26) +
      ' 354 L' +
      (200 + nw + 40) +
      ' 380 C' +
      (200 + nw + 24) +
      ' 412 ' +
      (200 - nw - 24) +
      ' 412 ' +
      (200 - nw - 40) +
      ' 380Z" fill="#3b2633" ' +
      st +
      '/><path d="M' +
      (200 - 14) +
      ' 400 L' +
      (200 - 18) +
      ' 452 M' +
      (200 + 14) +
      ' 400 L' +
      (200 + 18) +
      ' 452" stroke="#d9c4cf" stroke-width="3" stroke-linecap="round"/>' +
      Array.from({ length: 10 }, (_, i) => {
        if (i === 5) return '';
        const t = (i + 0.5) / 10,
          x = 200 - 70 + t * 140,
          y = 384 + Math.sin(t * Math.PI) * 30;
        return (
          '<ellipse cx="' +
          x.toFixed(1) +
          '" cy="' +
          y.toFixed(1) +
          '" rx="7" ry="4.5" transform="rotate(' +
          ((t - 0.5) * -50).toFixed(0) +
          ' ' +
          x.toFixed(1) +
          ' ' +
          y.toFixed(1) +
          ')" fill="none" style="stroke:var(--glow)" stroke-width="2.6"/>'
        );
      }).join('') +
      '<circle cx="200" cy="414" r="5" fill="#fff" opacity=".85"/>';
  if (cls === 'merchant')
    outfit =
      '<path d="' +
      torso +
      '" fill="#2d2418" ' +
      st +
      '/><path d="M' +
      (200 - nw - 2) +
      ' 362 L200 440 L' +
      (200 + nw + 2) +
      ' 362Z" fill="#F4F1EA" ' +
      st.replace('2.6', '2') +
      '/><path d="M194 372 L206 372 L210 420 L200 432 L190 420Z" fill="#5a1f28" ' +
      st.replace('2.6', '1.6') +
      '/><path d="M' +
      (200 - nw - 4) +
      ' 360 L' +
      (200 - nw - 34) +
      ' 384 L' +
      (200 - 14) +
      ' 470 L200 452 Z M' +
      (200 + nw + 4) +
      ' 360 L' +
      (200 + nw + 34) +
      ' 384 L' +
      (200 + 14) +
      ' 470 L200 452Z" fill="#3e3222" ' +
      st.replace('2.6', '2') +
      '/><path d="M' +
      (200 - nw - 34) +
      ' 384 L' +
      (200 - 14) +
      ' 470 M' +
      (200 + nw + 34) +
      ' 384 L' +
      (200 + 14) +
      ' 470" style="stroke:var(--glow)" stroke-width="3"/><path d="M' +
      (200 + 30) +
      ' 452 C' +
      (200 + 50) +
      ' 470 ' +
      (200 + 80) +
      ' 466 ' +
      (200 + 96) +
      ' 450" fill="none" style="stroke:var(--glow)" stroke-width="2.5" stroke-dasharray="3 3"/>';
  if (cls !== 'breaker' && typeof S !== 'undefined' && S && S.sub && S.sub.breaker)
    outfit += Array.from({ length: 10 }, (_, i) => {
      if (i === 5) return '';
      const t = (i + 0.5) / 10,
        x = 200 - 64 + t * 128,
        y = 380 + Math.sin(t * Math.PI) * 26;
      return (
        '<ellipse cx="' +
        x.toFixed(1) +
        '" cy="' +
        y.toFixed(1) +
        '" rx="6.5" ry="4.2" transform="rotate(' +
        ((t - 0.5) * -50).toFixed(0) +
        ' ' +
        x.toFixed(1) +
        ' ' +
        y.toFixed(1) +
        ')" fill="none" stroke="#FF6FAE" stroke-width="2.6"/>'
      );
    }).join('');
  const back = H.b ? '<path d="' + H.b + '" fill="' + hs + '" ' + st + '/>' : '';
  const front = H.f
    ? '<path d="' +
      H.f +
      '" fill="' +
      hc +
      '" ' +
      st +
      '/><path d="' +
      H.s +
      '" fill="none" stroke="' +
      hl +
      '" stroke-width="4" stroke-linecap="round" stroke-dasharray="18 9 30 12" opacity=".6"/>'
    : '<path d="' + H.s + '" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".18"/>';
  const hshadow = H.f
    ? '<path d="' + H.f + '" transform="translate(0 9)" fill="' + ss2 + '" clip-path="url(#' + P + 'face)"/>'
    : '';
  const shoulderGlow =
    '<path d="' +
    torso +
    '" fill="none" style="stroke:var(--glow)" stroke-width="10" opacity=".55" filter="url(#' +
    P +
    'b)"/>';
  return (
    '<svg class="avs" viewBox="0 0 400 500" aria-hidden="true"><defs><clipPath id="' +
    P +
    'face"><path d="' +
    face +
    '"/></clipPath><filter id="' +
    P +
    'b" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="12"/></filter><radialGradient id="' +
    P +
    'bg" cx="50%" cy="42%" r="62%"><stop offset="0" style="stop-color:var(--glow)" stop-opacity=".55"/><stop offset=".55" style="stop-color:var(--glow2)" stop-opacity=".18"/><stop offset="1" stop-color="#05070d" stop-opacity="0"/></radialGradient></defs>' +
    '<rect width="400" height="500" fill="#05070d"/><rect width="400" height="500" fill="url(#' +
    P +
    'bg)" class="aura"/>' +
    '<g class="bodyg">' +
    '<g filter="url(#' +
    P +
    'b)" class="aura" opacity=".85"><path d="' +
    (H.b || H.f || face) +
    '" style="fill:var(--glow)"/><path d="' +
    torso +
    '" style="fill:var(--glow)"/></g>' +
    hood +
    back +
    '<path d="' +
    neck +
    '" fill="' +
    sk +
    '" ' +
    st +
    '/><path d="' +
    nshadow +
    '" fill="' +
    ss2 +
    '"/>' +
    outfit +
    shoulderGlow +
    '<path d="' +
    ear(-1) +
    '" fill="' +
    sk +
    '" ' +
    st +
    '/><path d="' +
    ear(1) +
    '" fill="' +
    ss2 +
    '" ' +
    st +
    '/>' +
    '<path d="' +
    face +
    '" fill="' +
    sk +
    '" ' +
    st +
    '/><path d="' +
    fshadow +
    '" fill="' +
    ss2 +
    '" opacity=".9"/>' +
    hshadow +
    fh +
    '<path d="M203 246 C199 256 195 264 196 269 C199 272 204 271 207 268" fill="none" stroke="' +
    ss2 +
    '" stroke-width="2.6" stroke-linecap="round"/><path d="M196 269 C199 272 204 271 207 268" fill="none" stroke="' +
    L +
    '" stroke-width="1.6" stroke-linecap="round" opacity=".6"/>' +
    '<path d="M186 294 Q200 298 214 293" fill="none" stroke="#3a2420" stroke-width="2.6" stroke-linecap="round"/><path d="M194 302 Q200 304 206 302" fill="none" stroke="' +
    ss2 +
    '" stroke-width="2.2" stroke-linecap="round"/>' +
    eye(-1) +
    eye(1) +
    gl +
    '<g class="hairf">' +
    front +
    '</g></g></svg>'
  );
}
function avatarHTML(a, cls, stage, label) {
  const motes = Array.from(
    { length: 7 },
    (_, i) =>
      '<i style="left:' +
      (8 + i * 13) +
      '%;animation-duration:' +
      (3 + ((i * 7) % 4)) +
      's;animation-delay:-' +
      (i * 0.7).toFixed(1) +
      's"></i>',
  ).join('');
  return (
    '<span class="pfp av" role="img" aria-label="' +
    esc(label || 'Player avatar') +
    '">' +
    avSVG(a, cls, stage) +
    '<span class="pscan"></span><span class="pmotes">' +
    motes +
    '</span></span>'
  );
}
const avCls = () => (CLASSES[curCls()] ? curCls() : CLASSES[S.cls] ? S.cls : 'fighter');
const avStage = () => 'EDCBAS'.indexOf(rankOf((S.cx[avCls()] || { lvl: 1 }).lvl));

// ---- editor ----
let avDraft = null,
  avBusy = false;
function avEdit(fresh) {
  if (!avDraft || fresh) avDraft = { ...AV.def, ...(S.avatar || {}) };
  sheetId = null;
  const d = avDraft,
    N = AV.names,
    mw = $('sheet').firstElementChild,
    keep = $('sheet').hidden ? 0 : mw.scrollTop;
  const chips = (k, dict) =>
    '<div class="avrow"><span class="meta">' +
    {
      hair: 'Hair style',
      face: 'Face shape',
      build: 'Build',
      eyes: 'Eye shape',
      facial: 'Facial hair',
      glasses: 'Glasses',
    }[k] +
    '</span><div class="row" style="gap:6px">' +
    Object.keys(dict)
      .map(
        (v) =>
          '<button class="jp' +
          (d[k] === v ? ' cur' : '') +
          '" data-a="avset" data-id="' +
          k +
          '|' +
          v +
          '" aria-pressed="' +
          (d[k] === v) +
          '">' +
          dict[v] +
          '</button>',
      )
      .join('') +
    '</div></div>';
  const sw = (k, pal, label) =>
    '<div class="avrow"><span class="meta">' +
    label +
    '</span><div class="row" style="gap:8px">' +
    Object.keys(pal)
      .map((v) => {
        const c = Array.isArray(pal[v]) ? pal[v][0] : pal[v];
        return (
          '<button class="avsw' +
          (d[k] === v ? ' on' : '') +
          '" style="background:' +
          c +
          '" data-a="avset" data-id="' +
          k +
          '|' +
          v +
          '" aria-pressed="' +
          (d[k] === v) +
          '" aria-label="' +
          N[k][v] +
          '" title="' +
          N[k][v] +
          '"></button>'
        );
      })
      .join('') +
    '</div></div>';
  $('shh').textContent = 'Avatar';
  $('shb').innerHTML =
    '<h3>Your hunter</h3>' +
    '<div class="phprev" id="avPrev">' +
    avatarHTML(d, avCls(), avStage(), 'Avatar preview') +
    '</div>' +
    (sampler && sampler.img
      ? '<label class="btn phbtn" style="margin-top:12px">' +
        (avBusy ? 'Reading your photo…' : 'Read my features from a photo') +
        '<input type="file" id="avIn" accept="image/*" hidden' +
        (avBusy ? ' disabled' : '') +
        '></label>'
      : '') +
    chips('hair', N.hair) +
    sw('hairC', AV.hairC, 'Hair colour') +
    sw('skin', AV.skin, 'Skin tone') +
    chips('eyes', N.eyes) +
    sw('eyeC', AV.eyeC, 'Eye colour') +
    chips('face', N.face) +
    chips('build', N.build) +
    chips('facial', N.facial) +
    chips('glasses', N.glasses) +
    '<div class="row" style="margin-top:14px"><button class="btn" data-a="avsave">Save avatar</button><button class="ghost" data-a="avcancel">Cancel</button></div>';
  $('sheet').hidden = false;
  mw.scrollTop = keep;
}
async function avRead(file) {
  if (!file || !sampler || avBusy) return;
  avBusy = true;
  avEdit();
  try {
    const img = await fileToImg(file),
      c = shrink(img, 768),
      blob = await new Promise((r) => c.toBlob(r, 'image/jpeg', 0.85));
    const O = Object.keys,
      N = AV.names;
    const prompt =
      'You are helping a player turn their photo into an original anime-style avatar for a fitness game. Look only at the person\'s head and face. Do not comment on their body, weight or attractiveness. Pick the closest option for each field. Reply with JSON only, no prose: {"face_visible":true|false,"hair":one of ' +
      JSON.stringify(O(N.hair)) +
      ',"hairC":one of ' +
      JSON.stringify(O(N.hairC)) +
      ',"skin":one of ' +
      JSON.stringify(O(N.skin)) +
      ',"eyes":one of ' +
      JSON.stringify(O(N.eyes)) +
      ',"eyeC":one of ' +
      JSON.stringify(O(N.eyeC)) +
      ',"face":one of ' +
      JSON.stringify(O(N.face)) +
      ',"facial":one of ' +
      JSON.stringify(O(N.facial)) +
      ',"glasses":one of ' +
      JSON.stringify(O(N.glasses)) +
      '}. Use "bald" for a shaved or bald head and "short" for a short crop. If you cannot see a face clearly, set face_visible to false.';
    const r = await sampler.fn(prompt, { images: [blob], modelTier: 'default', cache: false });
    const m = String((r && r.text) || '').match(/\{[\s\S]*\}/);
    if (!m) throw new Error('no json');
    const j = JSON.parse(m[0]);
    if (j.face_visible === false) {
      toast('Couldn’t see a face clearly. Try a front-facing photo in good light.');
    } else {
      let n = 0;
      for (const k of ['hair', 'hairC', 'skin', 'eyes', 'eyeC', 'face', 'facial', 'glasses'])
        if (N[k][j[k]]) {
          avDraft[k] = j[k];
          n++;
        }
      toast(n ? 'Features read. Adjust anything that’s off.' : 'Couldn’t read the features. Pick them below.');
    }
  } catch (e) {
    toast(
      e && e.code === 'rate_limited'
        ? 'Claude is busy. Try again in a minute.'
        : e && e.code === 'not_granted'
          ? 'Photo reading isn’t allowed here. Pick your features below.'
          : 'Couldn’t read that photo. Pick your features below.',
    );
  }
  avBusy = false;
  if (!$('sheet').hidden) avEdit();
}
