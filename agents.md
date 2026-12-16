# Project Briefing: Game Backlog Tracker

## Goal
Build a clean, responsive, single-page Game Tracker web app where the user can add games via a form, view them as styled cards, filter by status, update statuses, delete entries, and persist everything in `localStorage`.

## Strict Tech Stack
- Use ONLY plain HTML (`index.html`), CSS (`style.css`), and vanilla JavaScript (`script.js`).
- DO NOT install Node.js, npm, React, Vite, Tailwind, or external frameworks.
- Keep everything runnable by opening `index.html` directly in the browser.

## Visual Theme: PS5 Console Dashboard
- **Layout:** Full-viewport (`100vh`) console home screen inspired by the PlayStation 5 UI.
- **Backdrop:** The currently selected game's cover image fills the entire background (`background-size: cover; background-position: center 20%`) with a dark radial and bottom-left gradient overlay (`rgba(10, 12, 18, 0.85)`) so all white text stays readable.
- **Palette:**
  - Deep Console Dark (`#0b0e14`) fallback background
  - Translucent Glass Surfaces (`rgba(255, 255, 255, 0.12)` with `backdrop-filter: blur(12px)`)
  - Pure Crisp White (`#ffffff`) for primary headings and the active tile outline
  - Soft Cool Gray (`#b8c0cc`) for secondary text and inactive tabs
  - PlayStation Accent Blue (`#0070d1`) for subtle highlights and badges
- **Typography (Google Fonts):**
  - Clean geometric sans-serif (`Plus Jakarta Sans` or `Inter`) across titles, tabs, and badges.
- **Add Game Form:** Opens inside a frosted-glass modal popup triggered by a `+ Add Game` button in the top bar (not permanently stuck on the page).

## Data Model (Each Game Entry)
Each game object stored in JavaScript and `localStorage` should contain:
- `id`: unique timestamp or string
- `title`: string (required, e.g., "Hades II")
- `platform`: string (e.g., "PS5", "PC", "Nintendo Switch", "Mobile")
- `status`: one of `"Playing"`, `"Backlog"`, `"Completed"`, `"Dropped"`
- `rating`: number 1–5 (optional if still in Backlog)
- `notes`: short string (optional, e.g., "Reached Chronos, testing Staff builds")
- `coverImage`: optional path to a local image in the `image/` folder (falls back to a styled Mythic RPG gradient banner if left blank)

## User Flows
0. **Select a Game Tile:** Clicking any square game tile in the horizontal top row highlights it with a white glow, enlarges it slightly, and smoothly transitions the full-screen background and lower-left game details to match that game.
1. **Add a Game:** User fills out the form and clicks "Add Game". The new game immediately appears in the grid, the stats counters update, the form clears, and data saves to `localStorage`.
2. **Filter by Status:** User clicks one of the filter tabs (`All`, `Playing`, `Backlog`, `Completed`, `Dropped`). Only matching cards display; if none match, show a clean empty-state message.
3. **Quick Status Update:** Each card has a dropdown or quick button to change its status (e.g., move from `Playing` to `Completed`) without re-entering the game.
4. **Delete Entry:** Each card has a Delete button that removes the game from the grid and `localStorage`.
5. **Reload Persistence:** Refreshing the browser reloads all saved games from `localStorage`.


## How to Work With Me
- Build step by step: static HTML/CSS layout first, JavaScript logic second, `localStorage` third.
- Keep JavaScript functions small, readable, and clearly commented in plain English.
- Wait for my approval before moving to the next step.

## Progress Log
- [ ] Folder, `agents.md`, and theme chosen
- [ ] Step 1: Static HTML & CSS layout (with 2–3 sample cards)
- [x] Step 2: JavaScript Add, Render, and Filter logic@
- [ ] Step 3: Status updates, Delete button, and `localStorage` persistence
- [ ] Step 4: Live stats bar & mobile polish