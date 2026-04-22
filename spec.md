# Haven — App Specification v1.0

> Personal PWA note-taking app. Read this file fully before writing any code.
> Re-read it at the start of every new session.

---

## Overview

Haven is a personal, dark-themed Progressive Web App (PWA) for note-taking, task management, and knowledge storage. It is built for one user only — no multi-user features needed. It must feel fast, focused, and visually polished.

---

## Tech Stack

| Layer | Choice |
|---|---|
| Framework | React + Vite |
| Styling | Tailwind CSS |
| PWA | Vite PWA plugin (manifest, service worker, install prompt) |
| Storage (Phase 1) | localStorage |
| Storage (Phase 2, future) | Supabase — do not build yet, but architect to make it swappable |
| Build tool | Claude Code |

---

## Visual Design

- **Theme:** Dark and immersive throughout. No light mode in v1.0.
- **Backgrounds:** Near-black (#0f0f0f, #141414, #1a1a1a) — layered depth
- **Accent color:** Purple (#7c80d0) — primary interactive color
- **Section colors:**
  - PRIORITY section: red tones (#cc7777, #2e1414 bg, #3a1e1e border)
  - DUE TODAY section: bright white label (#e8e8e8)
  - Projects: green tones (#5ca85c)
  - Knowledge Base: teal tones (#3ab5a0)
  - Amber (#c48a30) for Today nav icon
- **Typography:** Clean sans-serif, sentence case always
- **Section headers:** Bright white — never grey
- **No grey-on-grey text anywhere** — all text must be readable against dark backgrounds
- **Progress bars:** 3px tall, dark track (#252525), green fill (#5ca85c)
- **Cards:** background #1a1a1a, border 0.5px solid #2a2a2a, border-radius 7px

---

## Layout

### Desktop
- Left sidebar (collapsible) + main editor panel
- Sidebar collapses by default
- Inbox section auto-expands in sidebar when unprocessed items exist
- Main section headers in bright white text

### Mobile (PWA)
- Full-screen editor
- Bottom navigation bar with 5 items: Today · Inbox · + (capture) · Projects · Library
- Each nav icon has its own color:
  - Today: ✦ amber
  - Inbox: purple
  - Projects: green
  - Library: teal
  - + button: always purple background, centered
- Nav labels visible below each icon

---

## Information Architecture

### 3 Core Sections

1. **Inbox** — fleeting captures, unprocessed items
2. **Projects** — active work with tasks, sub-tasks, due dates
3. **Knowledge Base (Library)** — saved reference notes, tag-based

### Organization System
- **Projects** use folders
- **Knowledge Base** uses tags only (#fitness, #recipes, #rehab, #job-search, #rover, etc.)
- Each tag gets a unique color — no grey tags
- Tags are auto-created when user types #tagname in any note
- Tags can also be added via "+ Add tag" button in Library header

---

## Screens

### 1. Today View (Default Home Screen)
Opens every time the app loads. Contains:

**PRIORITY section (red)**
- Label: "PRIORITY" in red (#c07070)
- Card background: #1e1414, border: #3a1e1e
- Tasks flagged as Priority appear here
- If both Priority and Due Today are ON, task appears here (Priority takes precedence)

**DUE TODAY section**
- Label: "DUE TODAY" in bright white (#e8e8e8)
- Tasks with Due Today flag appear here
- Tasks with sub-tasks show indented sub-task list with mini progress bar and "X/Y subtasks" count

**Greeting bar**
- "Good morning ✦" with date in format: Monday · 4/21/2026
- Muted task summary below: "X tasks · Y priority"

**No project progress bars on Today view** — those belong in Projects only.

---

### 2. Inbox Screen
- Header: "X unprocessed items" in bright white (#d0d0d0), font-weight 500
- Each item is a card with:
  - The captured thought text
  - Three action buttons: "→ Task" (green), "→ Project" (purple), "Archive" (coral red — NOT grey)
- Archive button colors: background #2e1414, color #c07070, border #4a2020

---

### 3. Projects Screen
- Project cards showing:
  - Project name (left) + status badge (right): Active (green), In progress (purple), ✓ Done (green filled)
  - Due date (left, purple) + "X/Y tasks" count (right, purple) — on same line, opposite ends
  - Progress bar below
  - Task list (collapsed preview showing 2-3 tasks)
- **Backlog** pinned at top of Projects screen:
  - A flat list of standalone tasks with no due date and no priority flag
  - These do NOT appear in Today view unless a flag is later applied
- **Completed projects** turn green: background #111a11, border #2a4a2a, text #6aaa6a, full green progress bar
- "+ New project" button at bottom (dashed border style)

---

### 4. Knowledge Base / Library Screen
- Search bar at top
- TAGS section header (bright, not grey) with "+ Add tag" button on right
- Tag pills — each with unique color, no grey:
  - #fitness: green (#5ca85c)
  - #recipes: amber (#c48a30)
  - #rehab: coral (#c07070)
  - #job-search: teal (#3ab5a0)
  - #rover: pink (#c070a0)
  - New tags: assign next available color from palette
- Clicking a tag filters notes below
- Active tag label shows above filtered notes: "#tagname — X notes"
- Note cards: title + subtitle (last edited date)
- "+ New Note" button opens full editor for long-form writing

---

### 5. Quick Capture (Modal / Popup)
- Triggered by: ⌘K hotkey (desktop) or + button in bottom nav (mobile)
- Text input area at top (purple border when focused)
- **SEND TO section** (label in bright white)
- Bubble grid — all bubbles same format: emoji on top, label text below
  - Row 1 (3 columns): 📥 Inbox | 📝 Scratchpad | ☑ Task
  - Row 2 (2 columns): 📁 [Project 1] | 📁 [Project 2] (auto-populates with all created projects)
- **Inbox** is selected by default (highlighted with purple border)
- **When Task bubble is selected**, two toggles slide in below the grid:
  1. **Priority toggle (red)** — first, "Shows in PRIORITY section"
  2. **Due Today toggle (green)** — second, "Shows in DUE TODAY section"
  - Toggles have no description subtitle — label only
  - Both can be ON simultaneously (Priority takes precedence in Today view)
- **Save button** always visible at bottom (purple background)

---

## Task Routing Logic

| Priority | Due Today | Result |
|---|---|---|
| ON | OFF | → Today > PRIORITY section (red) |
| OFF | ON | → Today > DUE TODAY section (green) |
| ON | ON | → Today > PRIORITY (takes precedence) |
| OFF | OFF | → Backlog (Projects screen, pinned top) |

---

## Note & Project Structure

### Notes (inside Projects or Library)
- Formatting supported: Headings (H1, H2), Bold, Italic, Checklists, Bullet lists
- Long-form notes: created from Library via "+ New Note", saved with tags

### Projects contain
- Description / note area
- Checklist of tasks
- Due date and status
- Sub-tasks (nested under parent tasks)
- Linked notes
- Progress bar (updates as tasks complete)

### Sub-tasks in Today View
When a task has sub-tasks and appears in Today:
- Parent task shows normally
- Sub-tasks appear indented below with left border accent
- Each sub-task has its own checkbox
- Mini progress bar below sub-tasks
- "X/Y subtasks" count in small muted text

---

## Extra Features

| Feature | Description |
|---|---|
| Today view | Default home, auto-populated from all sections |
| Backlog | Standalone tasks with no date/priority — pinned in Projects |
| Templates | Pre-built note skeletons: recipe, workout, job application, weekly review |
| Archive | Nothing ever deleted — archived items are always restorable |
| Resurface | Weekly prompt showing 3 random old Knowledge Base notes |
| Focus mode | Hides sidebar for distraction-free writing (hotkey toggle) |

---

## AI Assistant
**Not included in v1.0.** Reserved as a future optional add-on requiring a paid Anthropic API key.

---

## Storage Architecture

### Phase 1 (Build now)
- All data stored in `localStorage`
- Data structure should be clean JSON — easy to migrate later
- Key structure suggestion:
  - `haven_inbox` — array of inbox items
  - `haven_projects` — array of project objects
  - `haven_notes` — array of note objects
  - `haven_tasks` — array of standalone task objects (for Backlog)
  - `haven_tags` — array of tag objects with color assignments
  - `haven_settings` — user preferences

### Phase 2 (Future — do not build yet)
- Swap localStorage for Supabase
- Requires user auth (email/password or OAuth)
- Design data layer now so the swap requires minimal refactoring

---

## Build Phases

### Phase 1 — Core Layout + Today + Inbox + Quick Capture
- React + Vite project setup with Tailwind and PWA plugin
- Dark theme global styles
- Desktop: sidebar + main editor layout
- Mobile: bottom nav layout
- Today screen (PRIORITY + DUE TODAY sections)
- Inbox screen
- Quick Capture modal (all bubbles + Task toggles)
- localStorage data layer

### Phase 2 — Projects + Backlog
- Projects screen with cards, progress bars, status badges
- Sub-task support inside project notes
- Backlog pinned at top of Projects
- Completed project state (green, ✓ Done)
- Sub-tasks showing in Today view

### Phase 3 — Knowledge Base / Library
- Library screen with tag pills (unique colors)
- Tag filtering
- Long-form note editor
- Tag auto-creation from #tagname in notes
- Search across notes

### Phase 4 — Extra Features
- Templates
- Archive + restore
- Focus mode
- Resurface feature (weekly random notes)

### Phase 5 — PWA Polish
- Install prompt (Add to Home Screen on Android)
- Offline support (service worker caching)
- App icon + splash screen
- Final UI polish pass
