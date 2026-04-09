# Group Outing Coordinator — Plan & Architecture

## 1. Stack

- **Vite + React + TypeScript** — fastest modern React scaffold, zero config for GitHub Pages, TS catches dumb bugs early.
- **Tailwind CSS** — fast design iteration, mobile-first by default.
- **Fonts:** Fraunces (serif, headlines) + Inter (sans, UI) from Google Fonts.
- **State:** React context + `useReducer`, persisted to `localStorage` on every change.
- **Sync:** `lz-string` to compress state → base64 → URL hash fragment (`#d=...`). Hash fragments aren't sent to servers and don't trigger reloads.
- **Routing:** none (single view with tabs). Keeps GH Pages deploy trivial.
- **Deploy:** `gh-pages` npm package, one command: `npm run deploy`.

## 2. Data Model

```ts
type State = {
  version: 1;
  me: string | null;              // current user's name (localStorage only, never synced)
  people: string[];               // everyone who's ever participated
  availability: {
    [person: string]: string[];   // ISO dates ("2026-04-12") they're free
  };
  ideas: Idea[];
  votes: {
    [ideaId: string]: { [person: string]: number }; // 1–5 stars or rank
  };
  confirmed: Reservation | null;
  rsvps: { [person: string]: "in" | "out" | null };
};

type Idea = {
  id: string;                     // nanoid
  name: string;
  tags: TimeTag[];                // ["dinner", "late-drinks", ...]
  neighborhood?: string;
  notes?: string;
  link?: string;
  addedBy: string;
  addedAt: number;
};

type TimeTag = "brunch" | "afternoon" | "dinner" | "late-drinks" | "other";

type Reservation = {
  ideaId: string;                 // links back to the idea
  name: string;
  dateTime: string;               // ISO
  details?: string;               // confirmation #, address, etc.
  cancelBy: string;               // ISO, for countdown
  confirmedBy: string;
};
```

**Why `me` is never synced:** when you import someone else's shared state, you don't want to become them. Your identity stays local; everything else merges.

## 3. Merge Strategy (the tricky part)

When someone opens a shared URL, we merge incoming state with local state. Rules:

- **people, ideas:** union by id. Newer `addedAt` wins on conflict.
- **availability:** per-person union of dates. Each person owns their own row, so no real conflicts.
- **votes:** per-(idea, person) last-write-wins using a `votedAt` timestamp (add to schema).
- **confirmed:** whichever has the later `confirmedAt` wins; null loses to non-null.
- **rsvps:** per-person last-write-wins.

This is a simple CRDT-ish approach — good enough for 5 friends, no edge cases about simultaneous edits mattering.

## 4. Screens / Tabs

Single-page app, bottom tab bar on mobile:

1. **Calendar** — month grid, tap days to toggle your availability. Green-light days (3+ overlap) highlighted in the accent color.
2. **Ideas** — list, filter chips by time tag, "+ Add idea" FAB. Each row shows name, tags, neighborhood, vote count.
3. **Rankings** — master list sorted by weighted score. Tap an idea → vote 1–5 stars.
4. **Tonight** — the confirmed reservation card with countdown + RSVP buttons. Empty state: "Nothing confirmed yet — pick from Rankings."
5. **Settings** (gear icon, not a tab) — set your name, share link, import link, export/import text blob, reset.

## 5. Weighted Ranking Algorithm

```
score(idea) = (sum of votes) / sqrt(number of voters among the group)
             × (voters / total people)          // participation bonus
```

The `sqrt` dampens runaway averages from one enthusiastic voter; the participation multiplier rewards ideas that more of the group has weighed in on. Tunable later.

## 6. Design System

- **Colors:**
  - bg: `#0f1419` (near-black navy)
  - surface: `#1a2028`
  - text: `#f5ead8` (warm cream)
  - muted: `#a89a82`
  - accent: `#c8553d` (terracotta) — primary CTAs, green-light days, confirmed banner
  - success: `#7a9e7e` (deep green) — "I'm in" RSVP
- **Type:** Fraunces 600 for headings, Inter 400/500 for body. Generous line-height.
- **Spacing:** 4px base, generous padding (feels "upscale").
- **Motion:** subtle — 150ms ease on taps, nothing flashy.

## 7. Build Order (feature-by-feature checkpoints)

1. **Scaffold** — Vite + React + TS + Tailwind, fonts loaded, color tokens, tab shell, empty screens. Deployable. *Checkpoint: "does it look right?"*
2. **Onboarding + state plumbing** — name entry, context/reducer, localStorage persistence. Settings screen with reset.
3. **Calendar** — month view, toggle availability, green-light highlighting.
4. **Ideas** — add/list/filter.
5. **Rankings** — voting UI, weighted score, sorted list.
6. **Tonight** — confirmation flow, countdown, RSVP.
7. **Sync** — URL hash encode/decode, merge logic, share/import UI in Settings.
8. **Deploy** — `gh-pages` setup, README with instructions.

Each step ends with something runnable you can poke at in the browser preview.

## 8. Open Questions

- **Votes: stars (1–5) or drag-to-rank?** Stars are simpler to build and merge. Drag-to-rank feels fancier but is fiddly on mobile. *Recommendation: stars.*
- **Calendar horizon:** just current month, or scrollable across months? *Recommendation: current + next month, swipe between.*
- **Do you want the "green light" threshold configurable?** Brief says 3+; I'd hardcode 3 initially and make it a setting later if it matters.
- **GitHub Pages URL:** do you already have a repo/username in mind, or should I just leave the deploy config as a `TODO` in the README?
