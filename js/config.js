// Ascend configuration. Edit these values before you deploy.
const APP = {
  name: 'Ascend',
  version: '0.1.3',
  channel: 'beta',
  // Where testers send feedback. Fill in one of these (email is easiest for testers):
  //   feedbackEmail: 'you@example.com'
  //   feedbackUrl:   'https://github.com/YOUR-USERNAME/ascend/issues/new'  (or a Google Form link)
  feedbackEmail: 'bl8ke.wilkinson@yahoo.com',
  feedbackUrl: '',
  // GitHub repository as 'GITHUB-USERNAME/ascend', used for rankings and party. See docs/SOCIAL.md.
  repo: '',
};

// Error log for beta diagnostics. Kept on the device (last 20), never sent anywhere on its own.
const ERRKEY = 'ascend-errors';
function logErr(msg) {
  try {
    const a = JSON.parse(localStorage.getItem(ERRKEY) || '[]');
    a.unshift({ at: new Date().toISOString(), m: String(msg).slice(0, 300) });
    localStorage.setItem(ERRKEY, JSON.stringify(a.slice(0, 20)));
  } catch (e) {}
}
addEventListener('error', (e) =>
  logErr(
    (e.message || 'error') +
      ' @ ' +
      String(e.filename || '')
        .split('/')
        .pop() +
      ':' +
      e.lineno,
  ),
);
addEventListener('unhandledrejection', (e) => logErr('promise: ' + (e.reason && (e.reason.message || e.reason))));
