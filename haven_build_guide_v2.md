# Haven — Complete Build Guide v2.0
## Phases 1–5 · Common Scenarios · Claude Code Prompts

---

## Quick Reference — Common Scenarios

### Starting a new session
```
Please read spec.md in this folder. We are building Haven.
The last thing we completed was [describe last completed item].
Continue from where we left off.
```

### Fixing something that doesn't match the mockup
```
In the [screen name], the [element] is [what you see] but according 
to the spec it should be [what it should be]. Please fix this.
```

### Fixing a functionality bug
```
When I [describe the action], the app [describes what happens] but 
it should [describe expected behaviour]. Please fix this.
```

### Reverting to last working state
```
The recent changes have broken [describe what is broken]. Please 
revert [the affected component/screen] back to the last working 
state before these changes were applied. Do not remove any 
previously working functionality.
```

### When Claude Code goes off-spec
```
Please re-read spec.md and revert [section/screen] to match 
the spec exactly. Remove anything that was added that is not 
in the spec.
```

### Ending a session cleanly
```
Please confirm what is fully working and completed in the current 
build so I can record where we left off before ending this session.
```
Then press **Ctrl+C** in Command Prompt to stop the dev server, type `exit` to close Claude Code, and save the summary Claude Code gives you.

### Killing multiple dev servers (port keeps changing)
Run this in Command Prompt:
```
npx kill-port 5173 5174 5175 5176
```
Then restart fresh:
```
cd "%USERPROFILE%\Documents\haven"
npm run dev
```
Always stays on **http://localhost:5173** when only one server is running.

### Reviewing mobile layout without a phone
1. Open **http://localhost:5173** in Chrome on your PC
2. Press **F12** to open Developer Tools
3. Press **Ctrl+Shift+M** to toggle device toolbar
4. Select **Galaxy S20** or any Android device from the dropdown

### Testing on your actual Android phone (same WiFi required)
```
npm run dev -- --host
```
Type the **Network** address shown (e.g. http://192.168.x.x:5173) into Chrome on your Android phone.

---

## Key Decisions & Changes Made During Build

These override or update the original spec — Claude Code must follow these:

| Topic | Decision |
|---|---|
| Backlog | Removed entirely |
| Due Today toggle | Always ON by default in Quick Capture — cannot be turned off |
| Task routing | Priority ON = PRIORITY section · Priority OFF = DUE TODAY section · No both-off state |
| Completed tasks | Stay visible with green checkbox + strikethrough until manually cleared |
| Clear Completed button | Amber — bg #2e1e10, text #c48a30, border #4a3010 |
| Cleared items | Stored to localStorage key `haven_archive` — no UI until Phase 4 |
| Chevron on tasks | Toggles Add Subtask input open/closed — does NOT collapse subtasks |
| Subtask completion | Bidirectional — parent completes all subtasks, all subtasks complete parent |
| Note editor | Tiptap rich text editor — Bold, Italic, H1, H2, bullet list, numbered list, checklist |
| Tag suggestions | Keyword matching via KEYWORD_MAP + getSuggestedTags in NoteEditor.jsx — driven from Tiptap onUpdate, NOT useEffect |
| Project status | Auto-derives from task completion: 0 done = In Progress (purple) · some done = Active (green) · all done = Done (filled green) |
| Due dates | Set and edited by tapping date field on project card · format: "Due MMM D" |
| Scratchpad | Right panel on desktop · bottom sheet on mobile · stored in haven_scratchpad |
| Archive | Stores to haven_archive in localStorage · viewable UI built in Phase 4 |
| Settings menu | Home for Archive access · accessible from small icon in top corner |
| AI assistant | Removed from v1.0 · future paid optional add-on |

---

## Before Every Session

1. Open **Command Prompt** (not PowerShell)
2. Navigate to your project:
```
cd "%USERPROFILE%\Documents\haven"
```
3. Launch Claude Code:
```
claude
```
4. Paste the opening message with your last completed item
5. Start the dev server in a **second** Command Prompt window:
```
npm run dev
```
6. Open **http://localhost:5173** in Chrome

---

## Phase 1 — Core Layout · Today · Inbox · Quick Capture
### Status: ✓ Complete

### What was built
- React + Vite + Tailwind + PWA scaffold
- Dark theme throughout
- Desktop: collapsible sidebar + main editor
- Mobile: bottom nav (Today · Inbox · + · Projects · Library)
- Today view: PRIORITY (red) + DUE TODAY (white) sections
- Greeting with date format: "Good morning ✦ — Tuesday · 4/21/2026"
- Inbox screen with → Task (green), → Project (purple), Archive (coral red) actions
- Quick Capture modal: Inbox · Scratchpad · Task · Project bubbles
- Task bubble reveals Priority toggle (red) + Due Today toggle (green, always ON)
- Clear Completed amber button
- localStorage data layer (storage.js) + seed data (seed.js)

### Build prompt (if rebuilding from scratch)
```
Build Phase 1 of Haven. Set up a React + Vite project with Tailwind 
CSS and the Vite PWA plugin. Build the following: dark theme 
throughout, sidebar + main editor layout for desktop, bottom nav 
layout for mobile, the Today view as the default home screen showing 
a PRIORITY section in red and a DUE TODAY section in bright white, 
the Inbox screen with unprocessed item cards, and the Quick Capture 
popup triggered by a + button. Use localStorage for all data. 
Do not build Projects or Library yet — Phase 1 only.
```

### Review checklist
- [ ] Dark background throughout — no white or light areas
- [ ] Desktop: sidebar on left, main editor on right
- [ ] Mobile: bottom nav with correct colored icons
- [ ] Today is the default home screen
- [ ] PRIORITY label is red, card background is dark red
- [ ] DUE TODAY label is bright white — not grey
- [ ] Greeting shows with today's date beside it
- [ ] Inbox header "X unprocessed items" is bright white
- [ ] Archive button is coral red — NOT grey
- [ ] Quick Capture opens on + tap
- [ ] All bubbles: emoji on top, label below — same format
- [ ] Task bubble reveals Priority (red) + Due Today (green, always ON)
- [ ] Completed tasks stay visible with strikethrough
- [ ] Clear Completed button is amber
- [ ] Capturing to Inbox adds item to Inbox screen

### Approval message
```
Phase 1 is approved. Please read spec.md again and begin Phase 2 — 
Projects and sub-tasks.
```

---

## Phase 2 — Projects · Sub-tasks · Progress Bars
### Status: ✓ Complete

### What was built
- Projects screen with auto-deriving status badges
- Progress bars with X/Y task count on right, due date on left
- New Project modal with name, due date, status
- Due date tappable on card to set or edit
- Sub-tasks inside projects with bidirectional completion
- Sub-tasks in Today view with indented checklist + mini progress bar
- Chevron on tasks toggles Add Subtask input open/closed
- Clear Completed amber button archives done projects to haven_archive
- Completed project state: full green, ✓ Done badge

### Build prompt (if rebuilding from scratch)
```
Build Phase 2 of Haven according to spec.md. Add the Projects screen 
with project cards showing due date on the left and X/Y task count 
on the right of the progress bar. Status badges auto-derive from 
task completion: 0 done = In Progress (purple), some done = Active 
(green), all done = Done (filled green). Add sub-task support inside 
projects with bidirectional completion. Remove the Backlog entirely. 
In Quick Capture, Due Today is always ON by default and cannot be 
turned off — every task goes to either PRIORITY or DUE TODAY in 
Today view. Show sub-tasks in Today view with indented checklist 
and mini progress bar. Add a Clear Completed amber button that 
archives done projects to localStorage key haven_archive.
```

### Review checklist
- [ ] Project cards: due date LEFT, X/Y tasks RIGHT — opposite ends
- [ ] Both due date and task count are bright — not grey
- [ ] Status badge auto-updates as tasks are checked off in real time
- [ ] Progress bar fills as tasks complete
- [ ] Completed project turns fully green with ✓ Done badge
- [ ] Tapping due date field opens date picker
- [ ] Sub-tasks appear indented with left border accent
- [ ] Checking parent task completes all sub-tasks
- [ ] Checking all sub-tasks completes parent task
- [ ] Unchecking parent unchecks all sub-tasks
- [ ] Chevron toggles Add Subtask input open and closed
- [ ] Closing chevron discards any unsubmitted input
- [ ] Task with Priority ON → shows in PRIORITY in Today
- [ ] Task with Priority OFF → shows in DUE TODAY in Today
- [ ] No Backlog anywhere in the app
- [ ] Clear Completed amber button appears when done projects exist
- [ ] + New project button at bottom with dashed border

### Approval message
```
Phase 2 is approved. Please read spec.md again and begin Phase 3 — 
Knowledge Base and Library.
```

---

## Phase 3 — Knowledge Base · Library · Tags · Note Editor
### Status: In Progress — tag suggestion UI outstanding

### What was built
- Library screen: search bar, tag pills with counts, tag filtering
- Active tag label: "#tagname — X notes" in tag's color
- Note cards: title, preview, last edited date, tags
- Tiptap rich text editor: Bold, Italic, H1, H2, bullet list, numbered list, checklist
- Toolbar active state updates instantly on click and cursor move
- Auto-save (debounced 600ms)
- Auto tag creation from #tagname typed in note body
- + New Note and + Add Tag buttons
- Scratchpad panel: right side on desktop, bottom sheet on mobile
- Tag suggestion logic built (KEYWORD_MAP, getSuggestedTags in NoteEditor.jsx)
- Tag suggestion UI reverted — outstanding fix needed (see below)

### Outstanding fix — tag suggestion pills
```
The tag auto-suggestion pill UI needs to be wired back in safely. 
The logic is already built and preserved in NoteEditor.jsx as 
KEYWORD_MAP and getSuggestedTags. The previous attempt caused a 
black screen due to a useEffect with [editor, allTags] dependencies 
creating a render loop.

The safe fix: drive the suggestion UI from a separate state variable 
(suggestedTags) updated only inside the Tiptap onUpdate callback — 
not a useEffect. Suggestion pills should appear between the applied 
tags row and the toolbar, with dashed borders in each tag's color, 
and disappear individually when tapped to apply the tag.
```

### Build prompt (if rebuilding from scratch)
```
Build Phase 3 of Haven according to spec.md. Add the Library screen 
with a search bar, colored tag pills with note counts (each tag gets 
a unique color — no grey tags), tag filtering, and note cards showing 
title, preview, and last edited date. Add the Tiptap rich text note 
editor with Bold, Italic, H1, H2, bullet list, numbered list, and 
checklist. Toolbar active states must update instantly on click via 
onSelectionUpdate and onTransaction. Add auto-save (debounced 600ms), 
auto tag creation from #tagname in note body, + New Note button, 
+ Add Tag button, and Scratchpad panel (right side desktop, bottom 
sheet mobile). Add tag auto-suggestions driven from Tiptap onUpdate 
callback only — not useEffect — using KEYWORD_MAP keyword matching.
```

### Review checklist
- [ ] Library screen loads with search bar at top
- [ ] TAGS label is bright — not grey
- [ ] + Add Tag button visible in Library header on right
- [ ] All tag pills have unique colors — none are grey
- [ ] Tapping a tag filters the note list below
- [ ] Active tag label shows "#tagname — X notes" in tag's color
- [ ] Note cards show title + last edited date
- [ ] + New Note button opens full-screen Tiptap editor
- [ ] Bold, Italic, H1, H2 all work — no raw symbols visible
- [ ] Bullet list and numbered list markers are visible (color #cccccc)
- [ ] Italic only changes font style — does NOT change text color
- [ ] Toolbar buttons highlight purple instantly when active
- [ ] Typing #tagname in a note auto-creates that tag
- [ ] Search bar filters notes as you type
- [ ] Scratchpad receives content from Quick Capture
- [ ] Tag suggestion pills appear and disappear when tapped
- [ ] Auto-save works — note persists after closing and reopening

### Approval message
```
Phase 3 is approved. Please read spec.md again and begin Phase 4 — 
Templates, Archive, Focus Mode, and Resurface.
```

---

## Phase 4 — Templates · Archive · Focus Mode · Resurface
### Status: Not started

### Build prompt
```
Build Phase 4 of Haven according to spec.md. Add the following:

(1) Templates — when creating a new note, show template options: 
recipe, workout, job application, weekly review. Selecting one 
pre-fills the note with a skeleton structure.

(2) Archive UI — build a viewable Archive screen accessible from 
a Settings menu in the top corner of the app. It reads from 
localStorage key haven_archive and displays all archived tasks, 
projects, and notes. Each item can be restored back to its original 
location with a Restore button.

(3) Settings menu — small icon in the top corner of the app. 
Contains: Archive access, Focus Mode toggle, and a placeholder 
for future sync settings. Dark themed, consistent with Haven.

(4) Focus Mode — toggling it hides the sidebar completely for 
distraction-free writing. A visible toggle to restore it.

(5) Resurface — once per week, show a prompt displaying 3 random 
old Knowledge Base notes encouraging the user to review them. 
The prompt is dismissible. Track last shown date in localStorage.
```

### Review checklist
- [ ] Creating a new note shows 4 template options
- [ ] Selecting a template pre-fills the note with skeleton structure
- [ ] Settings icon visible in top corner of app
- [ ] Settings menu opens cleanly in dark theme
- [ ] Archive screen accessible from Settings
- [ ] Archive shows all cleared tasks, projects, and notes
- [ ] Restore button returns items to their original screen
- [ ] Focus Mode hides the sidebar when toggled
- [ ] Focus Mode can be toggled off to restore sidebar
- [ ] Resurface shows 3 random Knowledge Base notes once per week
- [ ] Resurface prompt is dismissible
- [ ] Resurface does not show again until next week after dismissing

### Approval message
```
Phase 4 is approved. Please read spec.md again and begin Phase 5 — 
PWA polish, install prompt, offline support, and final UI review.
```

---

## Phase 5 — PWA Polish · Install Prompt · Offline · Final Review
### Status: Not started

### Build prompt
```
Build Phase 5 of Haven according to spec.md. Finalize the PWA 
setup: configure the Vite PWA plugin with a proper app manifest 
(name: Haven, dark background color #0f0f0f, theme color #7c80d0, 
app icon), set up service worker caching so the app works fully 
offline, and add an "Add to Home Screen" install prompt for Android 
users. Then do a full UI polish pass — check every screen for 
consistency with the dark theme, ensure no grey-on-grey text exists 
anywhere, all section headers are bright white, all tag colors are 
correct, no raw placeholder text visible, and the app feels 
complete and polished end to end.
```

### Test on Android phone
Stop current server with **Ctrl+C**, then run:
```
npm run dev -- --host
```
Type the **Network** address (e.g. http://192.168.x.x:5173) into Chrome on your Android phone.

### Review checklist
- [ ] "Add to Home Screen" prompt appears on Android Chrome
- [ ] App launches fullscreen — no browser address bar visible
- [ ] App icon shows correctly on Android home screen
- [ ] App works offline — turn off WiFi and reopen, content loads
- [ ] No white flash on launch — stays dark throughout
- [ ] No grey-on-grey text anywhere in the app
- [ ] All section headers bright white (PRIORITY, DUE TODAY, TAGS etc.)
- [ ] All tag pills have unique colors — no grey
- [ ] Bottom nav icons each have correct colors (amber, purple, green, teal)
- [ ] Progress bars visible and correctly filled
- [ ] Clear Completed button is amber on all screens
- [ ] Archive button in Inbox is coral red — not grey
- [ ] All screens transition smoothly — no jarring flashes
- [ ] Empty states look intentional — no placeholder text visible
- [ ] Templates work on mobile
- [ ] Scratchpad opens correctly on mobile (bottom sheet)
- [ ] Quick Capture + button works on mobile

### Approval message
```
Phase 5 is approved. Haven v1.0 is complete.
```

---

## Haven v1.0 Complete 🎉

The app is fully built and running as a PWA on Android and PC.

**Future additions to consider:**
- AI assistant (requires paid Anthropic API key)
- Account-based sync via Supabase (see spec.md storage section)
- Native Android app via Capacitor wrapper
