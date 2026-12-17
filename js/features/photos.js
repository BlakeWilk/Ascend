// Progress photos and the framed anime portrait (stored on the device).
// ===== Progress photos and the animated System portrait (all on-device) =====
const PDB = {
  db: null,
  mem: new Map(),
  ok: true,
  async open() {
    if (this.db || !this.ok) return this.db;
    try {
      this.db = await new Promise((res, rej) => {
        const r = indexedDB.open('ascend-photos', 1);
        r.onupgradeneeded = () => r.result.createObjectStore('p', { keyPath: 'id' });
        r.onsuccess = () => res(r.result);
        r.onerror = () => rej(r.error);
      });
    } catch (e) {
      this.ok = false;
      this.db = null;
    }
    return this.db;
  },
  async tx(mode, fn) {
    const db = await this.open();
    if (!db) return null;
    return new Promise((res, rej) => {
      const t = db.transaction('p', mode),
        st = t.objectStore('p'),
        q = fn(st);
      t.oncomplete = () => res(q && q.result);
      t.onerror = () => rej(t.error);
    });
  },
  async all() {
    try {
      const a = await this.tx('readonly', (s) => s.getAll());
      if (a) return a;
    } catch (e) {
      this.ok = false;
    }
    return [...this.mem.values()];
  },
  async put(o) {
    this.mem.set(o.id, o);
    try {
      await this.tx('readwrite', (s) => s.put(o));
    } catch (e) {
      this.ok = false;
    }
  },
  async del(id) {
    this.mem.delete(id);
    try {
      await this.tx('readwrite', (s) => s.delete(id));
    } catch (e) {
      this.ok = false;
    }
  },
};
let PH = [],
  phDraft = null,
  pfpKey = '',
  sampler = null;
async function loadPhotos() {
  PH = (await PDB.all()).sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : a.t - b.t));
  render();
}

function fileToImg(file) {
  return new Promise((res, rej) => {
    const u = URL.createObjectURL(file),
      i = new Image();
    i.onload = () => {
      res(i);
      setTimeout(() => URL.revokeObjectURL(u), 1000);
    };
    i.onerror = () => rej(new Error('That file could not be opened as a picture.'));
    i.src = u;
  });
}
function shrink(img, max) {
  const k = Math.min(1, max / Math.max(img.naturalWidth || img.width, img.naturalHeight || img.height)),
    c = document.createElement('canvas');
  c.width = Math.round((img.naturalWidth || img.width) * k);
  c.height = Math.round((img.naturalHeight || img.height) * k);
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
  return c;
}
const ss = (a, b, x) => {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

function cropPhoto(src, o) {
  const W = 480,
    H = 600,
    ar = W / H,
    sw = src.width,
    sh = src.height,
    cw = Math.min(sw, sh * ar) / o.zoom,
    ch = cw / ar;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const x = c.getContext('2d');
  x.imageSmoothingQuality = 'high';
  x.drawImage(src, (sw - cw) * o.x, (sh - ch) * o.y, cw, ch, 0, 0, W, H);
  const t = document.createElement('canvas');
  t.width = 160;
  t.height = 200;
  t.getContext('2d').drawImage(c, 0, 0, 160, 200);
  return { c, base: c.toDataURL('image/jpeg', 0.88), thumb: t.toDataURL('image/jpeg', 0.8) };
}
function pctl(a, q) {
  const s = Float32Array.from(a).sort();
  return s[Math.min(s.length - 1, Math.floor(s.length * q))];
}
// Outline mask: the strongest edges of the picture, softened, as a transparent PNG to light up in the class colour.
function glowMask(src) {
  const w = 240,
    h = 300,
    c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const x = c.getContext('2d', { willReadFrequently: true });
  x.filter = 'blur(0.8px)';
  x.drawImage(src, 0, 0, w, h);
  const D = x.getImageData(0, 0, w, h).data,
    L = new Float32Array(w * h),
    M = new Float32Array(w * h);
  for (let i = 0; i < L.length; i++) L[i] = (D[i * 4] * 0.299 + D[i * 4 + 1] * 0.587 + D[i * 4 + 2] * 0.114) / 255;
  for (let y = 1; y < h - 1; y++)
    for (let x0 = 1; x0 < w - 1; x0++) {
      const i = y * w + x0,
        a = L[i - w - 1],
        b = L[i - w],
        cc = L[i - w + 1],
        d = L[i - 1],
        f = L[i + 1],
        g = L[i + w - 1],
        hh = L[i + w],
        k = L[i + w + 1],
        gx = cc + 2 * f + k - (a + 2 * d + g),
        gy = g + 2 * hh + k - (a + 2 * b + cc);
      M[i] = Math.sqrt(gx * gx + gy * gy);
    }
  const lo = pctl(M, 0.9),
    hi = Math.max(lo + 0.02, pctl(M, 0.975)),
    G = new Uint8ClampedArray(w * h * 4);
  for (let i = 0; i < M.length; i++) {
    G[i * 4] = G[i * 4 + 1] = G[i * 4 + 2] = 255;
    G[i * 4 + 3] = ss(lo, hi, M[i]) * 235;
  }
  const g = document.createElement('canvas');
  g.width = w;
  g.height = h;
  g.getContext('2d').putImageData(new ImageData(G, w, h), 0, 0);
  const o = document.createElement('canvas');
  o.width = w;
  o.height = h;
  const ox = o.getContext('2d');
  ox.filter = 'blur(2px)';
  ox.drawImage(g, 0, 0);
  ox.filter = 'none';
  ox.drawImage(g, 0, 0);
  return o.toDataURL('image/png');
}
const progPH = () => PH.filter((p) => p.kind !== 'art');
const curArt = () => PH.find((p) => p.id === S.art && p.kind === 'art') || null;
const hudCorners = '<i class="hc tl"></i><i class="hc tr"></i><i class="hc bl"></i><i class="hc br"></i>';
const motesHTML = (n) =>
  '<span class="pmotes">' +
  Array.from(
    { length: n },
    (_, i) =>
      '<i style="left:' +
      (6 + i * (88 / n)).toFixed(0) +
      '%;animation-duration:' +
      (3 + ((i * 7) % 4)) +
      's;animation-delay:-' +
      (i * 0.7).toFixed(1) +
      's"></i>',
  ).join('') +
  '</span>';
// Uploaded anime image, framed and animated in the class colour.
function artHTML(p, size, label, fx) {
  if (!p) return '';
  fx = fx || S.artFx || { tint: 'subtle', glow: true };
  const big = size === 'l';
  return (
    '<span class="hud art fx-' +
    (fx.tint || 'subtle') +
    (big ? ' big' : '') +
    '" role="img" aria-label="' +
    esc(label || 'Hunter portrait') +
    '"><span class="pfp art"><img src="' +
    p.base +
    '" alt="" draggable="false"><span class="tint"></span>' +
    (fx.glow !== false && p.glow
      ? '<span class="pfg" style="-webkit-mask-image:url(' + p.glow + ');mask-image:url(' + p.glow + ')"></span>'
      : '') +
    '<span class="scanl"></span><span class="pscan"></span>' +
    motesHTML(big ? 10 : 6) +
    '</span>' +
    hudCorners +
    (big
      ? '<span class="hudtag t">[ HUNTER ]</span><span class="hudtag b">' +
        esc((CLASSES[avCls()] ? jobOf(avCls()) : 'Player').toUpperCase()) +
        ' · LV ' +
        S.lvl +
        '</span>'
      : '') +
    '</span>'
  );
}
// A progress photo in a record frame. Left untinted so comparisons stay honest.
function progHTML(p, tag, sub) {
  const dt = pd(p.date)
    .toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })
    .toUpperCase();
  return (
    '<span class="hud prog"><span class="pfp"><img src="' +
    p.orig +
    '" alt="Progress photo, ' +
    esc(dt) +
    '"><span class="scanl"></span></span>' +
    hudCorners +
    '<span class="hudtag t">' +
    esc(tag || '[ RECORD ]') +
    '</span><span class="hudbar"><b>' +
    esc(dt) +
    '</b>' +
    (sub ? '<span>' + esc(sub) + '</span>' : p.w ? '<span>' + p.w + ' LB</span>' : '') +
    '</span></span>'
  );
}
const ART_PROMPT =
  'Redraw this person as a modern action anime character, full body, same face, hairstyle, build and proportions as the photo. Sharp clean line art, dark high-contrast cel shading, cool blue and violet rim lighting, faint glowing aura, serious determined expression, dark fitted training gear, dark background with drifting light particles. Portrait orientation, 4:5.';

// ---- capture flow (sheet) ----
async function phStart(file, kind) {
  if (!file || !/^image\//.test(file.type || 'image/')) {
    toast('Pick a photo file');
    return;
  }
  try {
    const img = await fileToImg(file),
      src = shrink(img, 1400);
    phDraft = {
      src,
      file,
      kind: kind || 'prog',
      o: { zoom: 1, x: 0.5, y: kind === 'art' ? 0.15 : 0.3 },
      fx: { ...(S.artFx || { tint: 'subtle', glow: true }) },
      out: null,
      av: false,
    };
    phRender();
    phSheet();
  } catch (e) {
    toast(e.message || 'That photo could not be opened');
  }
}
function phRender() {
  const d = phDraft;
  if (!d) return;
  d.out = cropPhoto(d.src, d.o);
  if (d.kind === 'art') d.out.glow = glowMask(d.out.c);
}
function phPrevHTML() {
  const d = phDraft;
  return d.kind === 'art'
    ? artHTML({ base: d.out.base, glow: d.out.glow }, 'l', 'Preview', d.fx)
    : progHTML({ orig: d.out.base, date: S.day, w: lat('weight') }, '[ NEW RECORD ]');
}
function phSheet() {
  const d = phDraft;
  if (!d) return;
  sheetId = null;
  const art = d.kind === 'art',
    mw = $('sheet').firstElementChild,
    keep = $('sheet').hidden ? 0 : mw.scrollTop;
  $('shh').textContent = art ? 'Hunter portrait' : 'Progress photo';
  const chip = (k, v, n) =>
    '<button class="jp' +
    (d.fx[k] === v ? ' cur' : '') +
    '" data-a="phfx" data-id="' +
    k +
    '|' +
    v +
    '" aria-pressed="' +
    (d.fx[k] === v) +
    '">' +
    n +
    '</button>';
  $('shb').innerHTML =
    '<h3>' +
    (art ? 'Your anime image' : 'New progress photo') +
    '</h3>' +
    '<div class="phprev" id="phPrev">' +
    phPrevHTML() +
    '</div>' +
    (art
      ? '<div class="avrow"><span class="meta">Class colour</span><div class="row" style="gap:6px">' +
        chip('tint', 'none', 'Off') +
        chip('tint', 'subtle', 'Subtle') +
        chip('tint', 'strong', 'Strong') +
        '</div></div><div class="avrow"><span class="meta">Glowing outline</span><div class="row" style="gap:6px">' +
        chip('glow', true, 'On') +
        chip('glow', false, 'Off') +
        '</div></div>'
      : '') +
    '<label class="meta phs">Zoom<input type="range" id="phZ" min="1" max="2.6" step="0.05" value="' +
    d.o.zoom +
    '"></label>' +
    '<label class="meta phs">Move up or down<input type="range" id="phY" min="0" max="1" step="0.01" value="' +
    d.o.y +
    '"></label>' +
    '<label class="meta phs">Move left or right<input type="range" id="phX" min="0" max="1" step="0.01" value="' +
    d.o.x +
    '"></label>' +
    (!art && sampler && sampler.img
      ? '<label class="tg" style="margin-top:8px"><input type="checkbox" id="phAv"' +
        (d.av ? ' checked' : '') +
        '>Also update my drawn avatar from this photo</label>'
      : '') +
    '<div class="row" style="margin-top:12px"><button class="btn" data-a="phsave">' +
    (art ? 'Use as my portrait' : 'Save photo') +
    '</button><button class="ghost" data-a="phcancel">Cancel</button></div>';
  $('sheet').hidden = false;
  mw.scrollTop = keep;
}
let phT = 0;
function phTweak(id, v) {
  const d = phDraft;
  if (!d) return;
  d.o[{ phZ: 'zoom', phY: 'y', phX: 'x' }[id]] = +v;
  clearTimeout(phT);
  phT = setTimeout(() => {
    phRender();
    const el = $('phPrev');
    if (el) el.innerHTML = phPrevHTML();
  }, 70);
}
async function phSave() {
  const d = phDraft;
  if (!d) return;
  const art = d.kind === 'art';
  const p = art
    ? { id: uid(), t: Date.now(), date: S.day, kind: 'art', base: d.out.base, glow: d.out.glow, thumb: d.out.thumb }
    : {
        id: uid(),
        t: Date.now(),
        date: S.day,
        orig: d.out.base,
        thumb: d.out.thumb,
        w: S.meas.weight && S.meas.weight.length ? S.meas.weight[S.meas.weight.length - 1].v : null,
      };
  if (art) {
    const old = curArt();
    if (old) {
      PDB.del(old.id);
      PH = PH.filter((x) => x.id !== old.id);
    }
    S.art = p.id;
    S.artFx = { ...d.fx };
  }
  await PDB.put(p);
  PH.push(p);
  phDraft = null;
  closeSheet();
  log(art ? 'Hunter portrait set' : 'Progress photo saved');
  toast(
    PDB.ok
      ? art
        ? 'Portrait set'
        : 'Progress photo saved on this device'
      : 'Saved for now, but this browser would not keep it',
  );
  commit();
  if (!$('lic').hidden) openLic();
  if (!art && d.av) {
    avEdit(true);
    avRead(d.file);
  }
}
function phView(id, mode) {
  const L = progPH(),
    p = L.find((x) => x.id === id);
  if (!p) return;
  sheetId = null;
  const first = L[0],
    n = L.indexOf(p) + 1;
  $('shh').textContent = 'Progress photo';
  let pic;
  if (mode === 'cmp' && first && first.id !== p.id) {
    const days = diffDays(first.date, p.date),
      dw = first.w != null && p.w != null ? Math.round((p.w - first.w) * 10) / 10 : null;
    pic =
      '<div class="phcmp">' +
      progHTML(first, '[ DAY 1 ]') +
      progHTML(p, '[ NOW ]') +
      '</div><div class="cmpbar"><span><b>' +
      days +
      '</b> days</span>' +
      (dw != null ? '<span><b>' + (dw > 0 ? '+' : dw < 0 ? '−' : '') + Math.abs(dw) + '</b> lb</span>' : '') +
      '<span><b>' +
      n +
      '</b> records</span></div>';
  } else pic = '<div class="phprev wide">' + progHTML(p, '[ RECORD ' + String(n).padStart(2, '0') + ' ]') + '</div>';
  const tab = (m, nm) =>
    '<button class="jp' +
    (mode === m ? ' cur' : '') +
    '" data-a="phview" data-id="' +
    p.id +
    '|' +
    m +
    '" aria-pressed="' +
    (mode === m) +
    '">' +
    nm +
    '</button>';
  $('shb').innerHTML =
    '<h3>Record ' +
    String(n).padStart(2, '0') +
    '</h3><p class="meta" style="margin:0 0 12px">' +
    (p.w ? 'Weight that week: ' + p.w + ' lb · ' : '') +
    'Saved on this device</p>' +
    (first && first.id !== p.id
      ? '<div class="row" style="gap:6px;margin-bottom:12px">' +
        tab('pfp', 'This photo') +
        tab('cmp', 'Day 1 vs now') +
        '</div>'
      : '') +
    pic +
    '<div class="row" style="margin-top:14px"><button class="ghost dang" data-a="phdel" data-id="' +
    p.id +
    '">Delete photo</button></div>';
  $('sheet').hidden = false;
}
function phGallery() {
  const L = progPH();
  return (
    '<div class="stat"><div class="ch" style="margin:0"><b class="d" style="font-size:var(--t3)">Progress records · ' +
    L.length +
    '</b><span class="meta">On this device only</span></div>' +
    '<label class="ghost phbtn">Take or upload a progress photo<input type="file" id="phIn" accept="image/*" hidden></label>' +
    (L.length
      ? '<div class="phgrid">' +
        L.map((p, i) => ({ p, i }))
          .reverse()
          .map(
            ({ p, i }) =>
              '<button class="phth" data-a="phview" data-id="' +
              p.id +
              '|pfp" aria-label="Progress record ' +
              (i + 1) +
              ', ' +
              esc(p.date) +
              '"><img src="' +
              p.thumb +
              '" alt="">' +
              hudCorners +
              '<span class="thn">' +
              String(i + 1).padStart(2, '0') +
              '</span><span class="thd">' +
              pd(p.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }).toUpperCase() +
              '</span></button>',
          )
          .join('') +
        '</div>'
      : '<p class="meta" style="margin:0">No records yet.</p>') +
    (PDB.ok
      ? ''
      : '<p class="hint" style="color:var(--red)">This browser is blocking on-device storage, so photos will be lost when the app closes.</p>') +
    '</div>'
  );
}
function artBox() {
  const a = curArt();
  return (
    '<div class="stat avbox">' +
    (a
      ? '<div class="avmini">' + artHTML(a, 's', 'Your hunter portrait') + '</div>'
      : S.avatar
        ? '<div class="avmini">' + avatarHTML(S.avatar, avCls(), avStage(), 'Your drawn avatar') + '</div>'
        : '') +
    '<div style="flex:1"><b class="d" style="font-size:var(--t3)">Hunter portrait</b><div style="height:8px"></div>' +
    '<div class="row" style="gap:6px"><label class="btn phbtn" style="width:auto;margin:0">' +
    (a ? 'Replace image' : 'Upload anime image') +
    '<input type="file" id="artIn" accept="image/*" hidden></label>' +
    (a
      ? '<button class="ghost" data-a="artfx">Style</button><button class="ghost dang" data-a="artdel">Remove</button>'
      : '<button class="ghost" data-a="avedit">' + (S.avatar ? 'Edit drawn avatar' : 'Drawn avatar') + '</button>') +
    '</div>' +
    '</div></div>'
  );
}
function artStyleSheet() {
  const a = curArt();
  if (!a) return;
  sheetId = null;
  const fx = S.artFx || { tint: 'subtle', glow: true };
  const chip = (k, v, n) =>
    '<button class="jp' +
    (fx[k] === v ? ' cur' : '') +
    '" data-a="artset" data-id="' +
    k +
    '|' +
    v +
    '" aria-pressed="' +
    (fx[k] === v) +
    '">' +
    n +
    '</button>';
  $('shh').textContent = 'Hunter portrait';
  $('shb').innerHTML =
    '<h3>Portrait style</h3><div class="phprev">' +
    artHTML(a, 'l', 'Your hunter portrait', fx) +
    '</div><div class="avrow"><span class="meta">Class colour</span><div class="row" style="gap:6px">' +
    chip('tint', 'none', 'Off') +
    chip('tint', 'subtle', 'Subtle') +
    chip('tint', 'strong', 'Strong') +
    '</div></div><div class="avrow"><span class="meta">Glowing outline</span><div class="row" style="gap:6px">' +
    chip('glow', true, 'On') +
    chip('glow', false, 'Off') +
    '</div></div>';
  $('sheet').hidden = false;
}
