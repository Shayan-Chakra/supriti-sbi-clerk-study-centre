# My SBI Clerk Study Command Centre

A minimal, local-first personal study dashboard for SBI Clerk preparation built with React 19, TypeScript, and Vite.

## Main Sections

1. **Today** — Live `Asia/Kolkata` timetable with active time-slot highlighting, daily activity checklist, assigned chapters for Quant, Reasoning, English, and Banking Awareness, upcoming slots, mock test status, pending backlog count, and daily notes.
2. **Weekly Routine** — Automatic chapter schedule starting **Monday, 4 January 2027** (Week 1: 4–10 January 2027), week-by-week navigation, upcoming chapter preview, and weekday vs. weekend timetable reference.
3. **Syllabus Tracker** — Four separate subject trackers (Quantitative Aptitude: 18 chapters / 36 days, Reasoning: 28 units / 84 days, English: 38 sequential units, Banking Awareness: 7 weekly topics + daily Current Affairs) with manual `Not Started` / `In Progress` / `Completed` status controls and chapter notes.
4. **Mock Tests** — Daily 1:30–2:30 PM Full Prelims Mock Test log with score history, completion count, weekly completion (`X/7`), score trend chart, and common weak topics aggregation.
5. **Backlog Tracker** — Prominent Saturday & Sunday `7:45–9:30 AM` Backlog Completion sessions, manual task management (add, edit, complete, delete), and automatic surfacing of unfinished scheduled chapters until manually marked completed.

## Local Persistence & Backup

- All progress is stored locally in `localStorage` under `sbi-clerk-study-command-centre-v1`.
- Use **Export** and **Import** in the top bar for JSON backup and restore (invalid JSON is rejected safely).
- Zero backend or external API dependencies.

## Development

```bash
npm install
npm run dev
```

## Verification

```bash
npm test
npm run build
```
