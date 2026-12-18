# Ascend

Ascend turns real fitness, recovery and money habits into a leveling RPG. You pick a class (Fighter, Ranger, Monk or Merchant, plus the optional Chainbreaker subclass), follow real training and money plans, clear daily quests, enter gates, rank up and change jobs.

**Version:** 0.1.0 beta

It's a plain web app: HTML, CSS and JavaScript with no build step and no dependencies. It runs offline once loaded and can be added to a phone's home screen. Each player's progress is stored on their own device.

## Project layout

```
index.html               Page markup and the order the scripts load in
manifest.webmanifest     Home-screen install settings (name, icons, colours)
sw.js                    Service worker: offline support and updates
css/app.css              All styles
icons/                   App icons (home screen, favicon)
js/config.js             Version number, feedback address, error log
js/core/data.js          Game data: classes, quests, plans, exercises, items, titles, penalties
js/core/rules.js         Number limits, skills, sessions, daily quests, gates
js/core/progress.js      Partial credit, clear line, XP, levels, rollover, saving
js/ui/notices.js         Notices queue, sheets, quest screen
js/ui/render.js          Screens: Today, Gates, Player, Shop, license, weekly report
js/ui/events.js          Taps and form handling, storage start-up, boot
js/features/*.js         Backgrounds, avatar, photos, reminders, Chainbreaker,
                         charts, quest pools and goals, level-up moments,
                         start-up sequence (onboarding.js), beta tools
tools/build-single.mjs   Builds one self-contained HTML file (for Claude)
tests/smoke.py           Quick browser test
```

The scripts are ordinary (non-module) scripts and share one global scope, so **load order matters**. Keep the order in `index.html` and `sw.js` the same. New files go before `js/ui/events.js`, which boots the app.

## Run it locally (Windows + VS Code)

A service worker only runs from a web server, not from a file opened by double-clicking, so serve the folder:

- **VS Code:** install the *Live Server* extension, right-click `index.html` → *Open with Live Server*.
- **Or with Python:** `python -m http.server 8000` in this folder, then open http://localhost:8000
- **Or with Node:** `npx serve .`

To test on your phone over Wi-Fi, use your PC's local IP address (for example `http://192.168.1.20:8000`). The app works there, but offline mode and installing need HTTPS, which GitHub Pages provides.

## Deploy to GitHub Pages

1. Create a repository on GitHub, for example `ascend`.
2. Upload these files to it: *Add file → Upload files*, or push with Git:
   ```
   git init
   git add .
   git commit -m "Ascend v0.1.0 beta"
   git branch -M main
   git remote add origin https://github.com/YOUR-USERNAME/ascend.git
   git push -u origin main
   ```
3. In the repository: *Settings → Pages → Build and deployment → Source: Deploy from a branch*, then *Branch: main*, folder */ (root)* → *Save*.
4. After a minute or two the app is live at `https://YOUR-USERNAME.github.io/ascend/`.

On a free GitHub account, Pages needs the repository to be **public**, so anyone can read the code. Testers' data never goes to GitHub; it stays on their phones.

## Set up feedback

Open `js/config.js` and fill in one of these:

- `feedbackEmail: 'you@example.com'`: *Send feedback* opens the tester's email app with a report template and a diagnostic summary. This is easiest for testers.
- `feedbackUrl: '...'`: opens a link instead, such as a Google Form or `https://github.com/YOUR-USERNAME/ascend/issues/new`. The diagnostic summary is copied so the tester can paste it in.

The diagnostic summary holds the version, device, class, level, days played and recent errors. It never includes names, numbers or notes.

## Branches

- **development**: work in progress. Every change gets committed here as it's made, so nothing is lost, and the Claude copy of Ascend is built from this branch.
- **main**: what testers get. GitHub Pages publishes this branch, so it only changes when a release is pushed.

To release: merge `development` into `main` with the new version number set (see the checklist below), then push `main`.

## Release checklist

1. Bump the version in **both** `js/config.js` (`APP.version`) and `sw.js` (`VERSION`).
2. If you added, renamed or removed a file, update the list in `sw.js` (`ASSETS`) and the script tags in `index.html`.
3. Add an entry to `CHANGELOG.md`.
4. Run the smoke test (below), then push. Testers see *"A new version is ready"* the next time they open the app, and *Reload now* switches them over without losing progress.

## Start-up sequence

`js/features/onboarding.js` runs the first launch: the awakening, then the class picker, then setup, the guided tour and the First Steps tutorial gate. Returning players get the license-scan login each time the app opens, which they can turn off in Settings → Display. Add `?nointro` to the address (for example `http://localhost:8000/?nointro`) to skip all of it while you test.

## Tests

`tests/smoke.py` opens the app in a headless browser, sets up a player, completes a quest, opens every tab and plays an effects preview, and fails on any script error.

```
pip install playwright
python -m playwright install chromium
python -m http.server 8000      (in one terminal, in this folder)
python tests/smoke.py           (in another)
```

## Running it inside Claude

The same code runs as a Claude artifact. There it saves to the player's Claude account, and the avatar's *Read my features* works. To get one file to publish there:

```
node tools/build-single.mjs
```

That writes `dist/ascend.html` with all the CSS and JavaScript inlined. The service worker and install tags are left out, since Claude doesn't use them.

## Data and privacy

- **Web app:** progress is saved in the browser's local storage on that device. Photos are saved in the browser's IndexedDB. Nothing is uploaded. Clearing the browser's site data, or deleting the home-screen app on iPhone, erases it, so testers should use *Settings → Data → Download backup* now and then.
- **Moving progress:** *Copy save data* on one device and *Import save data* on another.
- The app asks the browser to keep its storage (persistent storage), which makes automatic clearing much less likely.

## Known limits in the web version

- **Reminders** show only while the app is open. To get notifications when it's closed, it needs to ship as an Android app (Capacitor with `@capacitor/local-notifications`; the code already supports it).
- **iPhone:** testers must use *Safari → Share → Add to Home Screen*. Vibration doesn't work on iPhone.
- **Read my features** (avatar from a photo) only works inside Claude.
