# Party mode and tester rankings

Both features run on GitHub alone. The app has no server: party mode swaps codes between players, and the rankings use GitHub issues, a GitHub Action and a `leaderboard.json` file in the repository.

## Setup (once)

1. **Set the repository.** In `js/config.js`, set `repo` to your repository, for example `repo: 'your-username/ascend'`. While it is empty, the Rankings section only says that rankings aren't set up yet. Party mode works either way.
2. **Let the Action write.** In the repository go to *Settings → Actions → General*:
   - *Actions permissions*: allow actions (the default).
   - *Workflow permissions*: choose **Read and write permissions** and save. The workflow also asks for `contents: write` and `issues: write` itself, but some accounts and organizations cap the token at read-only here.
3. **Keep Issues on.** *Settings → General → Features → Issues* must be ticked.
4. **Optional labels.** The Action adds the `leaderboard` and `invalid` labels when it needs them. Create them first if you want to choose their colours.
5. Push. `leaderboard.json` starts empty (`{"updated":null,"players":[]}`). GitHub Pages serves it next to the app.

## How a tester submits a rank

1. *Player → Party → Tester rankings*. The tester picks a display name (24 characters max: letters, digits, spaces, `_ . -`). It starts as their player name.
2. **Submit my rank** opens `github.com/<repo>/issues/new` with a title starting `[rank]` and a body holding an `ascend-rank` block:
   ````
   ```ascend-rank
   {"v":1,"handle":"Kai","class":"ranger","level":23,"rank":"C","streak":9,"best":14,"days":40,"version":"0.1.0","ck":"1a2b3c4d"}
   ```
   ````
   The tester needs a free GitHub account and has to tap *Submit new issue* there. The issue is public, so only these fields are in it: display name, class, level, rank letter, current and best streak, days played and app version.
3. `.github/workflows/leaderboard.yml` runs when the issue is opened, edited, reopened or labelled. It reacts to issues with the `leaderboard` label **or** a title starting with `[rank]`, since testers without triage rights can't add labels through the link. The Action adds the label itself.
4. The Action (`.github/scripts/leaderboard.mjs`):
   - finds the single `ascend-rank` block and checks types and ranges (level 1–999, streaks 0–3650, the rank letter matches the level, best ≥ streak, days ≥ best, a known class, a clean handle) and the checksum;
   - keeps **one entry per GitHub account**. The newest submission replaces the old one, even if it is lower;
   - sorts by level, then best streak, then current streak, keeps the top 500, and commits `leaderboard.json` to the default branch;
   - comments the board position and closes the issue.
   An invalid submission gets a comment saying what was wrong, the `invalid` label, and is closed. The tester can submit again from the app, or fix the issue and reopen it.
5. In the app the board reloads when the Party tab opens or on **Refresh**: top 50, sortable by rank/level or streak, the tester's own name highlighted.

The app reads `leaderboard.json` from the site first, then from `raw.githubusercontent.com/<repo>/HEAD/leaderboard.json` if that fails. GitHub Pages usually republishes within a few minutes of the Action's commit. If your Pages setup doesn't rebuild on bot commits, the raw fallback still shows the latest board (it can be cached for about 5 minutes).

### Honour system

The checksum (`ck`, a 32-bit FNV-1a hash of the fields) only catches casual edits and typos in the block. Anyone who reads the code can work it out, so it's not security. Rankings are for fun among testers.

To remove or fix an entry, edit `leaderboard.json` on GitHub and delete that player's object. To ban someone, block them from the repository.

### Safety notes

- The workflow uses only `actions/checkout` and `actions/github-script`, with no third-party actions and no shell steps. Issue text is handled only as a JavaScript string, never put into a shell command, file path or commit message.
- The only issue text the bot repeats is the cleaned handle, which can't hold `@` mentions, markdown, HTML or backticks. Error comments are fixed text.
- If `leaderboard.json` is ever broken, the Action fails instead of overwriting it. Fix the file by hand.
- A concurrency group runs one submission at a time, and writes retry if the file changed underneath. Re-running on an unchanged issue doesn't commit again.

Run the parser tests with `node tests/social_parse.test.mjs`.

## Party mode (offline, code-based)

Party mode needs no account and no network.

- **My party code** (*Player → Party*) is a short base64url string. It holds a random player id, display name, class, level, streak, the last 14 days of daily-clear % (today's live), the active party gate (id, name, length, start date), a timestamp and a checksum. **Copy code**, **Copy share link** (`https://…/ascend/?party=CODE`) or **Share** sends it through any chat app.
- **Adding members:** paste a code or link (up to 4 members). Opening a share link offers to add that member, and the link is then removed from the address bar. Pasting a newer code from the same person updates them. Each member shows how old their code is, their streak and a 7-day strip.
- **Party gate:** one player creates it (a name, 3–14 days, starting today or tomorrow). The rule is fixed: **everyone clears all dailies every day.** The gate travels inside that player's code, and members who import it tap **Join gate**. Then everyone sends their code back.
  - **Cleared** when every member's codes show 100% on every gate day. The reward is 30 XP and 10 gold per gate day, paid once.
  - **Failed** as soon as any member's code shows a finished gate day under 100%. Both clear or both fail.
  - Days a member's latest code doesn't cover yet show as *waiting for an updated code*. Each player's app works out the result from the codes it has, so players settle once they've swapped final codes.
  - **Leave gate** drops out. It counts as a fail for you.
- The Today tab shows a small party card while you have members or a gate.

Codes are snapshots. They can be copied, and the checksum is a tamper check like the one above, not proof. Party mode is honour-system too.

## A live version later

A live party (automatic updates without swapping codes) could reuse the same GitHub-only approach. Each player's app would open or edit a `[party]` issue holding their code, and an Action like the leaderboard one would collect the codes into a `party/<id>.json` file that the app fetches. The same rules apply: no shell, validation, one entry per GitHub account. This would mean every party member needs a GitHub account and their snapshots become public, so it is left out of the beta.
