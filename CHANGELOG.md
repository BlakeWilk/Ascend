# Changelog

## 0.1.3 beta (2026-12-17)

- **System messages:** the System now reacts to real behavior: absences, comebacks, slipping patterns, streak milestones, records, perfect weeks and early clears. Every message is kept on Player → Record, with a mute for minor ones.
- **Hidden quests:** 15 secret quests unlocked by behavior combos, with deadlines, rewards and new titles. Codex on Player → Collection.
- **Echoes (summons):** keep a habit 30 days and it becomes a companion spirit that grows at 60/100/180/365 days, goes dormant if broken, and gives a small XP bonus while awake.
- **Dungeon runs:** 13 short 3–5 day story arcs (Cold Shower, No-Spend, Early Riser and more) entered from the Dungeons tab.
- **Skill trees:** a branching perk tree per class, using the same class skill points. Includes a monthly grace day and a 500-gold respec.
- **Party and tester rankings (GitHub only):** party codes with shared party gates, and an opt-in leaderboard fed by GitHub issues and a GitHub Action. See docs/SOCIAL.md.
- Under the hood: a small plug-in layer (js/features/ext.js) so features hook in without editing the core.
- A Rest pass day now pauses Echo runs and active dungeons instead of counting as a miss (day records store the pass as `p: 1`).
- Leaderboard Action: removed the concurrency group that could silently drop simultaneous submissions; a player below the board cut is told they're not in the top N instead of "#0".
- **Dungeons tab:** dungeons now have their own top-level tab instead of sitting inside Gates. The tab bar was tightened so all six fit on one row on phones, and the first-run tour gained a Dungeons stop.
- Single-file build (tools/build-single.mjs) now inlines every stylesheet, including the feature css/x-*.css files.

## 0.1.0 beta (2026-12-16)

First beta.

- **Classes:** Fighter, Ranger, Monk and Merchant, each with its own plans, daily quests, sessions, ranks, jobs and living background. Chainbreaker is a subclass you can switch on to quit habits.
- **Daily quests:** partial credit, a clear line that gets stricter with rank, streaks, penalties and rotating class quest pools.
- **Gates:** multi-week challenges and job-change trials.
- **Player:** hunter's license, skills and titles, stats from real test results, class goals with milestone ladders, and charts for each class.
- **Level-up moments:** class-themed animations with sound and vibration for level ups, rank ups, job changes, class level ups, milestones and class changes. Controlled in Settings → Effects.
- **Shop:** items and rewards.
- **Avatar and photos:** a drawn avatar, progress photos and a framed anime portrait.
- **Reminders:** built in (shown while the app is open on the web).
- **Settings:** profile, reminders, quests, display, effects, data and backup, help.
- **Start-up sequence:** a welcome for new players (the awakening, then a class picker), a guided tour that moves through every screen, the First Steps tutorial gate with three starter quests (+150 XP, +50 gold, title: Awakened), and a license-scan login each time the app opens (can be turned off in Settings → Display).
- **Beta tools:** version label, welcome notice, Send feedback by email, diagnostic info, error log, offline support and update prompts.
- The class picker works by click, tap, swipe or keyboard on any screen size.
