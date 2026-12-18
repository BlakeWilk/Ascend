// Ascend tester leaderboard: parses "[rank]" issues and upserts leaderboard.json.
// Run by .github/workflows/leaderboard.yml through actions/github-script (see run() at the bottom).
// The pure functions (parseIssue, validateRank, upsert) have no side effects so tests can import them:
//   node tests/social_parse.test.mjs
//
// Safety: issue text is only ever handled as a JavaScript string. It is never put into a shell command,
// a file path, a commit message or a comment, except the sanitised handle (letters, digits, space, _ . -).
// The checksum is a light tamper check, not security: anyone can recompute it. The board is honour-system.

export const CLASSES = ['fighter', 'ranger', 'monk', 'merchant'];
export const RANKS = [
  ['E', 1],
  ['D', 10],
  ['C', 20],
  ['B', 35],
  ['A', 50],
  ['S', 75],
];
export const MAX_PLAYERS = 500;
const MAX_BODY = 20000;

export function rankOf(l) {
  let r = 'E';
  for (const [x, n] of RANKS) if (l >= n) r = x;
  return r;
}

// Same rule as js/features/x-social.js (xsocClean). Keep the two in step.
export function cleanHandle(s) {
  return Array.from(
    String(s ?? '')
      .normalize('NFKC')
      .replace(/[^\p{L}\p{N} _.\-]/gu, '')
      .replace(/\s+/g, ' ')
      .trim(),
  )
    .slice(0, 24)
    .join('')
    .trim();
}

// FNV-1a over UTF-16 code units, 8 hex chars. Same as xsocCk() in the app.
export function ck(s) {
  let h = 0x811c9dc5;
  s = String(s);
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(16).padStart(8, '0');
}

export function rankCanon(o) {
  return ['ascend-rank', o.v, o.handle, o.class, o.level, o.rank, o.streak, o.best, o.days, o.version].join('|');
}

const isInt = (x, a, b) => Number.isInteger(x) && x >= a && x <= b;

// Returns { ok:true, rank } or { ok:false, errors:[...] }. Error strings are fixed text (never echo input).
export function validateRank(o) {
  const e = [];
  if (!o || typeof o !== 'object' || Array.isArray(o))
    return { ok: false, errors: ['The rank block is not a JSON object.'] };
  if (o.v !== 1) e.push('Unknown block version (expected "v": 1).');
  if (typeof o.handle !== 'string') e.push('"handle" must be text.');
  const handle = typeof o.handle === 'string' ? cleanHandle(o.handle) : '';
  if (typeof o.handle === 'string' && !handle) e.push('"handle" needs at least one letter or digit.');
  if (typeof o.handle === 'string' && handle && handle !== o.handle)
    e.push('"handle" may only use letters, digits, spaces, _ . - (24 characters max).');
  if (!CLASSES.includes(o.class)) e.push('"class" must be fighter, ranger, monk or merchant.');
  if (!isInt(o.level, 1, 999)) e.push('"level" must be a whole number from 1 to 999.');
  if (typeof o.rank !== 'string' || (isInt(o.level, 1, 999) && o.rank !== rankOf(o.level)))
    e.push('"rank" does not match the level.');
  if (!isInt(o.streak, 0, 3650)) e.push('"streak" must be a whole number from 0 to 3650.');
  if (!isInt(o.best, 0, 3650)) e.push('"best" must be a whole number from 0 to 3650.');
  if (!isInt(o.days, 1, 3650)) e.push('"days" must be a whole number from 1 to 3650.');
  if (isInt(o.streak, 0, 3650) && isInt(o.best, 0, 3650) && o.streak > o.best)
    e.push('"streak" cannot be above "best".');
  if (isInt(o.best, 0, 3650) && isInt(o.days, 1, 3650) && o.best > o.days) e.push('"best" cannot be above "days".');
  if (typeof o.version !== 'string' || !/^\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(o.version)) e.push('"version" is missing.');
  if (!e.length && (typeof o.ck !== 'string' || o.ck !== ck(rankCanon(o))))
    e.push('The checksum does not match. Submit again from the app without editing the block.');
  if (e.length) return { ok: false, errors: e };
  return {
    ok: true,
    rank: {
      handle,
      cls: o.class,
      lvl: o.level,
      rank: o.rank,
      streak: o.streak,
      best: o.best,
      days: o.days,
      ver: o.version,
    },
  };
}

// Finds the ```ascend-rank block in an issue body and validates it.
export function parseIssue(body) {
  if (typeof body !== 'string' || !body.trim()) return { ok: false, errors: ['The issue is empty.'] };
  if (body.length > MAX_BODY) return { ok: false, errors: ['The issue is too long.'] };
  const blocks = [...body.matchAll(/```[ \t]*ascend-rank[ \t]*\r?\n([\s\S]*?)\r?\n[ \t]*```/g)];
  if (!blocks.length)
    return { ok: false, errors: ['No ```ascend-rank block was found. Use Submit my rank in the app.'] };
  if (blocks.length > 1) return { ok: false, errors: ['Found more than one rank block. Submit one at a time.'] };
  const raw = blocks[0][1].trim();
  if (raw.length > 2000) return { ok: false, errors: ['The rank block is too long.'] };
  let o;
  try {
    o = JSON.parse(raw);
  } catch (err) {
    return { ok: false, errors: ['The rank block is not valid JSON.'] };
  }
  return validateRank(o);
}

export function sortPlayers(a) {
  return a.sort(
    (x, y) =>
      y.lvl - x.lvl ||
      y.best - x.best ||
      y.streak - x.streak ||
      String(x.at).localeCompare(String(y.at)) ||
      x.login.localeCompare(y.login),
  );
}

export function normBoard(b) {
  const players = b && Array.isArray(b.players) ? b.players.filter((p) => p && typeof p.login === 'string') : [];
  return { updated: (b && typeof b.updated === 'string' && b.updated) || null, players };
}

const same = (a, b) =>
  a && b && ['handle', 'cls', 'lvl', 'rank', 'streak', 'best', 'days', 'ver', 'issue'].every((k) => a[k] === b[k]);

// One entry per GitHub login (case-insensitive); the latest submission replaces the old one.
// Returns { board, pos, total, changed }. Re-running with the same issue and data changes nothing.
export function upsert(board, login, rank, meta = {}) {
  const b = normBoard(JSON.parse(JSON.stringify(board || {})));
  const key = String(login).toLowerCase();
  const old = b.players.find((p) => p.login.toLowerCase() === key);
  const entry = { login: String(login), ...rank, issue: meta.issue ?? null, at: meta.at || new Date().toISOString() };
  const changed = !same(old, entry);
  if (changed) {
    b.players = b.players.filter((p) => p.login.toLowerCase() !== key);
    b.players.push(entry);
    b.updated = entry.at;
  }
  sortPlayers(b.players);
  if (b.players.length > MAX_PLAYERS) b.players.length = MAX_PLAYERS;
  const pos = b.players.findIndex((p) => p.login.toLowerCase() === key) + 1;
  return { board: b, pos, total: b.players.length, changed };
}

export function isRankIssue(issue) {
  if (!issue || issue.pull_request) return false;
  const labels = (issue.labels || []).map((l) => (typeof l === 'string' ? l : l && l.name));
  return labels.includes('leaderboard') || /^\s*\[rank\]/i.test(String(issue.title || ''));
}

// ---- GitHub Action entry point (actions/github-script) ----
export async function run({ github, context, core }) {
  const issue = context.payload.issue;
  if (!issue || issue.state !== 'open' || !isRankIssue(issue)) return core.info('Not an open rank issue; skipping.');
  if (issue.user && issue.user.type === 'Bot') return core.info('Bot issue; skipping.');
  const { owner, repo } = context.repo;
  const issue_number = issue.number;
  const login = issue.user.login;
  const branch = (context.payload.repository && context.payload.repository.default_branch) || 'main';
  const labels = (issue.labels || []).map((l) => l.name);
  const say = (body) => github.rest.issues.createComment({ owner, repo, issue_number, body });
  const close = (state_reason) =>
    github.rest.issues.update({ owner, repo, issue_number, state: 'closed', state_reason });

  if (!labels.includes('leaderboard'))
    await github.rest.issues
      .addLabels({ owner, repo, issue_number, labels: ['leaderboard'] })
      .catch((e) => core.warning(e.message));

  const res = parseIssue(issue.body || '');
  if (!res.ok) {
    await say(
      'The System could not read this rank submission:\n\n' +
        res.errors.map((x) => '- ' + x).join('\n') +
        '\n\nOpen the Ascend app, go to **Player → Party → Tester rankings** and tap **Submit my rank** to make a fresh one. ' +
        'Do not edit the `ascend-rank` block. (You can also fix it here, then reopen this issue.)',
    );
    await github.rest.issues
      .addLabels({ owner, repo, issue_number, labels: ['invalid'] })
      .catch((e) => core.warning(e.message));
    await close('not_planned');
    return;
  }

  const path = 'leaderboard.json';
  let out;
  for (let attempt = 0; attempt < 5; attempt++) {
    let sha,
      cur = { updated: null, players: [] };
    try {
      const { data } = await github.rest.repos.getContent({ owner, repo, path, ref: branch });
      sha = data.sha;
      cur = JSON.parse(Buffer.from(data.content, 'base64').toString('utf8'));
    } catch (e) {
      if (e.status !== 404) throw e; // a broken leaderboard.json must be fixed by hand, never silently wiped
    }
    out = upsert(cur, login, res.rank, { issue: issue_number, at: new Date().toISOString() });
    if (!out.changed) break;
    try {
      await github.rest.repos.createOrUpdateFileContents({
        owner,
        repo,
        path,
        branch,
        sha,
        message: 'leaderboard: update ' + login.replace(/[^A-Za-z0-9-]/g, '') + ' (#' + issue_number + ')',
        content: Buffer.from(JSON.stringify(out.board, null, 1) + '\n').toString('base64'),
      });
      break;
    } catch (e) {
      if ((e.status === 409 || e.status === 422) && attempt < 4) {
        await new Promise((r) => setTimeout(r, 1500 * (attempt + 1)));
        continue;
      }
      throw e;
    }
  }
  const r = res.rank;
  await say(
    'Rank recorded. **' +
      r.handle +
      '** is ' +
      (out.pos > 0 ? '**#' + out.pos + '** of ' + out.total + ' on the tester board' : 'not in the top ' + out.total + ' on the tester board yet') +
      ' (level ' +
      r.lvl +
      ', ' +
      r.rank +
      '-rank, streak ' +
      r.streak +
      ').\n\n' +
      'The board in the app updates within a few minutes. Submit again any time; your newest submission replaces this one.',
  );
  if (labels.includes('invalid'))
    await github.rest.issues.removeLabel({ owner, repo, issue_number, name: 'invalid' }).catch(() => {});
  await close('completed');
}
