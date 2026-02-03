# QOTD — Question of the Day (React + Vite)

🔧 **A single-page practice UI** that presents a daily coding problem, an editor (CodeMirror), a run/submit workflow with mock tests, stats/leaderboard, and small DSA-themed riddles to motivate practice.

---

## 🚀 Quick start

1. Install dependencies

```bash
npm install
```

2. Run development server

```bash
npm run dev
```

3. Build for production

```bash
npm run build
npm run preview
```

> Tested on Windows (paths relative to workspace root).

---

## 📦 What’s included

- React (functional components + hooks)
- Vite dev server
- Editor: `@uiw/react-codemirror` + `@codemirror/lang-javascript`
- In-browser code evaluation via a minimal sandbox (`new Function`) for mock tests
- Persistent state (localStorage): code, stats, leaderboard, subscribed emails, solved riddles, theme
- Monotone blue light/dark theme with body-level background fill
- DSA/coding-themed riddles below the editor (rotating, reveal answer, small +5 pts reward)

---

## 📁 Key files

- `src/components/QOTD.jsx` — main feature implementation (question, editor, run/submit, riddles, stats)
- `src/components/QOTD.css` — styles for the QOTD UI
- `src/main.jsx` / `src/App.jsx` — application entry
- `package.json` — dependencies and scripts

---

## 🔧 Notes for developers

- Editor: CodeMirror is configured minimalistically to avoid heavy bundling. To add features (lint, autocomplete) add the proper CodeMirror extensions and ensure compatibility with Vite.
- LocalStorage keys used:
  - `qotd_code` — last edited code
  - `qotd_stats` — attempts, successes, points, streak
  - `qotd_leaderboard` — top users snapshot
  - `qotd_emails` — collected subscription emails
  - `qotd_solved_riddles` — solved riddle ids
  - `qotd_theme` — `light` or `dark`
- Riddles: edit the `RIDDLES` array inside `src/components/QOTD.jsx` to add/modify DSA-themed clues. Consider adding brief hints if desired.

**Security:** The app evaluates user code in-page with `new Function` for demo/mock tests. This is convenient for local practice, but treat this as untrusted input in a production environment — consider using a secure server-side sandbox for real usage.

---

## ♻️ Next improvements (suggestions)

- Persist per-question progress and history (server sync)
- Add daily rotation for riddles (one riddle per day)
- Add server-side or containerized code sandbox for safer execution
- Add prettier / formatter integration for nicer auto-fixes

