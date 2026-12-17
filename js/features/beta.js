// Beta tools: version label, first-run notice, feedback, diagnostics, storage persistence,
// offline support (service worker) and the "new version ready" prompt.

const IN_CLAUDE = !!window.claude;
const isInstalled = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;

function diagText() {
  let errs = [];
  try {
    errs = JSON.parse(localStorage.getItem(ERRKEY) || '[]');
  } catch (e) {}
  const days = S && S.born ? diffDays(S.born, S.day) + 1 : 0;
  return [
    APP.name + ' v' + APP.version + ' (' + APP.channel + ')',
    'Date: ' + new Date().toISOString(),
    'Device: ' + navigator.userAgent,
    'Screen: ' + screen.width + 'x' + screen.height + ' @' + (devicePixelRatio || 1) + 'x',
    'Installed to home screen: ' + (isInstalled() ? 'yes' : 'no'),
    'Storage: ' + (IN_CLAUDE ? 'Claude' : 'this device'),
    'Class: ' +
      (S && S.cls) +
      (S && S.sub && S.sub.breaker ? ' + Chainbreaker' : '') +
      ' · level ' +
      (S && S.lvl) +
      ' · day ' +
      days,
    'Effects: ' + (typeof fxCfg === 'function' ? fxCfg().mode : '?'),
    'Recent errors: ' + (errs.length ? '' : 'none'),
    ...errs.slice(0, 10).map((e) => '  ' + e.at + ' ' + e.m),
  ].join('\n');
}

async function copyText(t) {
  try {
    await navigator.clipboard.writeText(t);
    return true;
  } catch (e) {}
  try {
    const ta = document.createElement('textarea');
    ta.value = t;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    ta.remove();
    return ok;
  } catch (e) {
    return false;
  }
}

function sendFeedback() {
  const d = diagText();
  if (APP.feedbackEmail) {
    const body = 'What happened:\n\n\nWhat you expected:\n\n\nSteps to repeat it:\n\n\n---\n' + d;
    location.href =
      'mailto:' +
      APP.feedbackEmail +
      '?subject=' +
      encodeURIComponent(APP.name + ' beta feedback v' + APP.version) +
      '&body=' +
      encodeURIComponent(body);
  } else if (APP.feedbackUrl) {
    copyText(d);
    window.open(APP.feedbackUrl, '_blank', 'noopener');
    toast('Diagnostic info copied. Paste it into your report.');
  } else {
    copyText(d).then((ok) =>
      toast(ok ? 'Feedback isn’t set up yet. Diagnostic info copied.' : 'Feedback isn’t set up yet.'),
    );
  }
}

function betaRender() {
  for (const b of document.querySelectorAll('[data-ob^="login|"]')) {
    const on = (b.dataset.ob === 'login|off') === !!(S && S.loginOff);
    b.classList.toggle('cur', on);
    b.setAttribute('aria-pressed', on);
  }
  const v = document.getElementById('appVer');
  if (v) v.textContent = 'v' + APP.version + ' ' + APP.channel;
  const n = document.getElementById('errN');
  if (n) {
    let c = 0;
    try {
      c = JSON.parse(localStorage.getItem(ERRKEY) || '[]').length;
    } catch (e) {}
    n.textContent = c ? c + ' error' + (c > 1 ? 's' : '') + ' logged on this device' : 'No errors logged';
  }
}

document.addEventListener('click', async (e) => {
  const b = e.target.closest('[data-beta]');
  if (!b) return;
  const k = b.dataset.beta;
  if (k === 'fb') sendFeedback();
  else if (k === 'diag')
    toast((await copyText(diagText())) ? 'Diagnostic info copied' : 'Couldn’t copy. Long-press to select instead.');
  else if (k === 'clearerr') {
    localStorage.removeItem(ERRKEY);
    betaRender();
    toast('Error log cleared');
  } else if (k === 'reload') {
    const w = window.__swWaiting;
    if (w) w.postMessage({ type: 'skip' });
    else location.reload();
  }
});

// First-run notice, once per version, after the player has set up.
setInterval(() => {
  betaRender();
  if (typeof settled === 'undefined' || !settled || !S.prof || S.betaSeen === APP.version) return;
  if (!document.getElementById('modal').hidden || (typeof fxBusy !== 'undefined' && fxBusy) || window.obBusy) return;
  if (S.ob && S.ob !== 'done') return;
  S.betaSeen = APP.version;
  save();
  notify({
    head: 'Beta',
    title: 'Welcome to the ' + APP.name + ' beta',
    lines: [
      'This is v' + APP.version + ', an early test build. Things may break or change between versions.',
      IN_CLAUDE
        ? 'Your progress is saved to your Claude account.'
        : 'Your progress is saved on this phone only. Back it up now and then: Settings → Data.',
      'Found a bug or have an idea? Settings → Help → Send feedback. It adds a diagnostic summary with no personal details.',
    ],
  });
}, 1500);

// Ask the browser not to clear Ascend's storage.
// Asked once the player has set up, so a browser that shows a prompt for it doesn't do so on first open.
let persistAsked = false;
setInterval(() => {
  if (persistAsked || IN_CLAUDE || !S || !S.prof || !(navigator.storage && navigator.storage.persist)) return;
  persistAsked = true;
  navigator.storage.persist().catch(() => {});
}, 5000);

// Offline support and updates (only when hosted, never inside Claude).
if (
  !IN_CLAUDE &&
  'serviceWorker' in navigator &&
  (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')
) {
  navigator.serviceWorker
    .register('sw.js')
    .then((reg) => {
      const offer = (w) => {
        window.__swWaiting = w;
        notify({
          head: 'Update',
          title: 'A new version is ready',
          lines: ['Reload to use it. Your progress is kept.'],
          acts: '<button class="ghost" data-a="ok">Later</button><button class="btn" data-beta="reload">Reload now</button>',
        });
      };
      if (reg.waiting && navigator.serviceWorker.controller) offer(reg.waiting);
      reg.addEventListener('updatefound', () => {
        const w = reg.installing;
        w &&
          w.addEventListener('statechange', () => {
            if (w.state === 'installed' && navigator.serviceWorker.controller) offer(w);
          });
      });
      setInterval(() => reg.update().catch(() => {}), 30 * 60 * 1000);
    })
    .catch((e) => logErr('service worker: ' + e.message));
  let reloading = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!reloading) {
      reloading = true;
      location.reload();
    }
  });
}
