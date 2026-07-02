X# Implementation Plan: To-Do List Life Dashboard

## Overview

Build a single-page productivity dashboard as three files (`index.html`, `css/style.css`, `js/app.js`) with no runtime dependencies. Pure functions are extracted into `js/modules/` for testability. A separate `tests/` directory uses Vitest + fast-check for property-based and unit tests (devDependencies only — not loaded by the app).

Implementation order: project scaffold → pure utility modules → HTML/CSS → app modules wired in `app.js` → test harness → property tests.

---

## Tasks

- [x] 1. Scaffold project structure and test harness
  - Create `css/style.css`, `js/app.js`, `js/modules/` directory
  - Create `tests/unit/` and `tests/property/` directories
  - Add `package.json` with `vitest` and `fast-check` as `devDependencies`
  - Add `vitest.config.js` (or equivalent config in `package.json`) pointing test root to `tests/`
  - _Requirements: 9.1, 9.2, 9.3, 9.4_

- [x] 2. Implement pure utility modules in `js/modules/`
  - [x] 2.1 Create `js/modules/greetingUtils.js`
    - Export `formatDate(date)` — returns `"Weekday, D Month YYYY"` from a `Date` object
    - Export `formatTime(totalSeconds)` — returns `"HH:MM:SS"` zero-padded from integer seconds [0, 86399]
    - Export `formatTimerDisplay(totalSeconds)` — returns `"MM:SS"` zero-padded from integer seconds [0, 7199]
    - Export `getGreetingSalutation(hour)` — maps hour [0–23] to one of the four greeting strings
    - Export `renderGreeting(hour, name)` — returns full greeting string with optional name suffix
    - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5, 1.6, 1.7, 1.8_

  - [x] 2.2 Create `js/modules/taskUtils.js`
    - Export `normalise(text)` — trims, collapses internal whitespace, lowercases
    - Export `isDuplicate(normalisedText, tasks, excludeId)` — returns boolean
    - Export `generateId(prefix)` — returns `"<prefix>_<Date.now()>_<4-char hex>"`
    - _Requirements: 6.1, 6.2, 6.4, 5.2_

  - [x] 2.3 Create `js/modules/linkUtils.js`
    - Export `validateUrl(url)` — returns `true` if url starts with `http://` or `https://`
    - _Requirements: 7.5_

  - [x] 2.4 Create `js/modules/storageUtils.js`
    - Export `safeGet(key)` — wraps `localStorage.getItem`, catches `SecurityError`, returns `string | null`
    - Export `safeSet(key, value)` — wraps `localStorage.setItem`, catches errors, returns `boolean`
    - Export `safeRemove(key)` — wraps `localStorage.removeItem`, catches silently
    - _Requirements: 8.7, 9.5_


- [x] 3. Write property-based tests for greeting utilities (Properties 1–4)
  - [ ]* 3.1 Write property test for `formatDate` — Property 1
    - **Property 1: Date Formatter Correctness**
    - Arbitrarily generate `Date` objects; assert output starts with full weekday, contains day (no leading zero), full month name, and 4-digit year
    - Use `fc.date()` arbitrary; `numRuns: 100`
    - **Validates: Requirements 1.1**

  - [ ]* 3.2 Write property test for `formatTime` and `formatTimerDisplay` — Property 2
    - **Property 2: Time Formatter Correctness**
    - Generate integers [0, 86399] for `formatTime`; assert exactly 8 chars, `HH:MM:SS` form, zero-padded, correct decoded value
    - Generate integers [0, 7199] for `formatTimerDisplay`; assert `MM:SS` form with correct values
    - Use `fc.integer`; `numRuns: 100`
    - **Validates: Requirements 1.2, 3.1**

  - [ ]* 3.3 Write property test for `getGreetingSalutation` — Property 3
    - **Property 3: Greeting Salutation Classifier**
    - Generate hour in [0, 23]; assert correct salutation for each band (5–11 Morning, 12–17 Afternoon, 18–20 Evening, 0–4 & 21–23 Night)
    - Use `fc.integer({ min: 0, max: 23 })`; `numRuns: 100`
    - **Validates: Requirements 1.3, 1.4, 1.5, 1.6**

  - [ ]* 3.4 Write property test for `renderGreeting` — Property 4
    - **Property 4: Greeting Name Suffix Render**
    - Generate hour + valid name (1–50 chars); assert result starts with correct salutation and ends with `", <name>"`
    - Generate hour + null/empty name; assert result equals salutation only (no comma or name)
    - Use `fc.integer` + `fc.string({ minLength: 1, maxLength: 50 })`; `numRuns: 100`
    - **Validates: Requirements 1.7, 1.8**

  - _File: `tests/property/greeting.property.test.js`_

- [x] 4. Write property-based tests for task utilities (Properties 10–16)
  - [ ]* 4.1 Write property test for `normalise` / `isDuplicate` — Property 16
    - **Property 16: Duplicate Detection via Normalisation**
    - Generate task description string A; derive variant B with different casing/spacing; assert `isDuplicate(normalise(B), [taskWithA], null)` returns `true`
    - Also test edit path: assert edit to same normalised value of another task is rejected
    - Use `fc.string({ minLength: 1, maxLength: 200 })`; `numRuns: 500`
    - **Validates: Requirements 6.1, 6.2, 6.4, 6.5**

  - _File: `tests/property/tasks.property.test.js`_

- [x] 5. Write property-based tests for link utilities (Property 17)
  - [ ]* 5.1 Write property test for `validateUrl` — Property 17
    - **Property 17: URL Scheme Validation**
    - Generate arbitrary strings not starting with `http://` or `https://`; assert `validateUrl` returns `false`
    - Generate strings starting with `http://` or `https://`; assert returns `true`
    - Use `fc.string()` filtered and `fc.oneof(fc.constant('http://'), fc.constant('https://'))` prefixed; `numRuns: 100`
    - **Validates: Requirements 7.5**

  - _File: `tests/property/links.property.test.js`_

- [x] 6. Checkpoint — Utility modules and property tests
  - Ensure all property tests in `tests/property/` pass (`npx vitest run tests/property/`), ask the user if questions arise.


- [x] 7. Build `index.html` markup skeleton
  - Create `index.html` with `<body data-theme="light">`, `<header>`, `<main class="dashboard-grid">`, and `<footer>`
  - Add header sections: `#theme-toggle` button, `#greeting-text`, `#clock-display`, `#date-display`, `#name-form`, `#name-input`, `#name-error`
  - Add timer widget section: `#timer-display` (with `aria-live="polite"`), `#timer-start`, `#timer-stop`, `#timer-reset`, `#duration-form`, `#duration-input`, `#duration-error`
  - Add to-do widget section: `#task-form`, `#task-input` (maxlength 200), `#task-error`, `#task-list`
  - Add quick links widget section: `#link-form`, `#link-label-input` (maxlength 100), `#link-url-input` (maxlength 2048), `#link-label-error`, `#link-url-error`, `#link-list`, `#link-limit-error`
  - Apply ARIA attributes: `aria-label` on all controls, `role="alert"` or `aria-live="assertive"` on all error containers, `role="list"` on `#task-list` and `#link-list`
  - Reference only `css/style.css` and `js/app.js` (no other external files)
  - _Requirements: 9.1, 9.2, 9.3, 9.4, 9.5_

- [x] 8. Build `css/style.css`
  - [x] 8.1 Implement CSS custom properties and base styles
    - Define `:root` / `[data-theme="light"]` variables: background, surface, text, accent, border colours meeting WCAG AA contrast ratios (4.5:1 normal text, 3:1 large/UI)
    - Define `[data-theme="dark"]` overrides for all same variables
    - Write base reset, body, header, footer styles using those variables
    - _Requirements: 8.8, 8.9_

  - [x] 8.2 Implement responsive dashboard grid and widget styles
    - Write `.dashboard-grid` CSS Grid layout: two-column ≥ 768 px (Timer left, To-Do right, Links spanning full width), single-column < 768 px
    - Write `.widget` card styles (padding, border, border-radius, background)
    - Ensure all widget widths use `min(100%, <max-content-width>)` — nothing escapes viewport at 320 px
    - _Requirements: 9.6_

  - [x] 8.3 Implement component and state styles
    - Write styles for task list items: normal, completed (strikethrough / muted), edit mode
    - Write `.timer--finished` class: CSS animation (flash or colour change)
    - Write styles for quick link buttons, inline validation messages, theme toggle button
    - Write focus-visible outlines and hover states for all interactive controls
    - _Requirements: 3.7, 8.1_


- [x] 9. Implement `StorageManager` in `js/app.js`
  - Write the `StorageManager` IIFE module using the `safeGet`, `safeSet`, `safeRemove` logic from `js/modules/storageUtils.js`
  - Expose `get(key)`, `set(key, value)`, `remove(key)` as the public API
  - _Requirements: 8.7, 9.5_

- [x] 10. Implement `ThemeManager` in `js/app.js`
  - Write the `ThemeManager` IIFE module: `init()`, `toggle()`, `getTheme()`
  - `init()`: reads `theme` from `StorageManager`; applies `data-theme` on `<body>` immediately; defaults to `"light"` if key absent or storage unavailable
  - `toggle()`: flips `data-theme`, persists new value, updates `#theme-toggle` label and `aria-label`; on CSS failure shows error adjacent to toggle
  - _Requirements: 8.1, 8.2, 8.3, 8.4, 8.5, 8.6, 8.7_

- [x] 11. Write property-based and unit tests for `ThemeManager` (Property 22)
  - [ ]* 11.1 Write property test for theme toggle round-trip — Property 22
    - **Property 22: Theme Toggle Round-Trip**
    - Simulate `ThemeManager` with injected `localStorage` stub; for each initial theme, assert `toggle()` switches to opposite, persists, updates `data-theme`; two `toggle()` calls return to original
    - Use `fc.constantFrom('light', 'dark')`; `numRuns: 100`
    - **Validates: Requirements 8.2, 8.3, 8.5**

  - [ ]* 11.2 Write unit tests for `ThemeManager`
    - Test default to `"light"` when `localStorage` key absent
    - Test `init()` applies saved theme before render
    - Test toggle button label updates on each toggle
    - _Requirements: 8.1, 8.5, 8.6_

  - _File: `tests/property/theme.property.test.js`, `tests/unit/theme.test.js`_

- [x] 12. Implement `NameManager` in `js/app.js`
  - Write the `NameManager` IIFE module: `init()`, `save(raw)`, `getName()`
  - `save(raw)`: trims; if 1–50 chars, persists to `userName` and dispatches `name:updated`; if empty/whitespace dispatches `name:cleared` and removes key; if > 50 dispatches `name:error`; shows/hides `#name-error`
  - `init()`: reads `userName`, stores in-memory, fires `name:updated` if value found
  - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5, 2.6, 2.7_

- [ ] 13. Write property-based and unit tests for `NameManager` (Properties 5–6)
  - [ ]* 13.1 Write property test for name persistence round-trip — Property 5
    - **Property 5: Name Persistence Round-Trip**
    - Generate name strings 1–50 chars (trimmed); call `save()` then re-`init()`; assert `getName()` returns trimmed name
    - Generate whitespace-only strings; assert `getName()` returns `null` after save + re-init
    - Use `fc.string({ minLength: 1, maxLength: 50 })`; `numRuns: 100`
    - **Validates: Requirements 2.2, 2.4, 2.6**

  - [ ]* 13.2 Write property test for name over-limit rejection — Property 6
    - **Property 6: Name Over-Limit Rejection**
    - Generate strings of length > 50; assert `localStorage` unchanged and `name:error` event emitted
    - Use `fc.string({ minLength: 51, maxLength: 300 })`; `numRuns: 100`
    - **Validates: Requirements 2.7**

  - [ ]* 13.3 Write unit tests for `NameManager`
    - Test save valid name → stored and event fired
    - Test load on `init()` with pre-seeded `localStorage`
    - _Requirements: 2.2, 2.6_

  - _File: `tests/property/greeting.property.test.js`, `tests/unit/greeting.test.js`_


- [x] 14. Implement `GreetingWidget` in `js/app.js`
  - Write the `GreetingWidget` IIFE module: `init()`
  - `init()`: starts `setInterval` at 1000 ms; each tick reads `new Date()`, calls `formatDate`, `formatTime`, `renderGreeting` from `greetingUtils.js`, writes to `#greeting-text`, `#clock-display`, `#date-display`
  - Listen to `name:updated` on `document` to re-render greeting suffix; listen to `name:cleared` to remove suffix
  - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5, 1.6, 1.7, 1.8, 2.3, 2.5_

- [x] 15. Write unit tests for `GreetingWidget`
  - [ ]* 15.1 Write unit tests for `GreetingWidget` DOM integration
    - Set up jsdom; stub `setInterval`; call `GreetingWidget.init()` and tick once
    - Assert `#greeting-text`, `#clock-display`, `#date-display` are populated
    - Dispatch `name:updated` event; assert greeting suffix appears
    - Dispatch `name:cleared`; assert suffix removed
    - _Requirements: 1.1, 1.2, 1.7, 1.8, 2.3, 2.5_

  - _File: `tests/unit/greeting.test.js`_

- [x] 16. Implement `TimerManager` in `js/app.js`
  - Write the `TimerManager` IIFE module: `init()`, `saveDuration(raw)`, `getDuration()`
  - `init()`: reads `pomoDuration` from `StorageManager`; parses to integer; defaults to 25 if absent or invalid
  - `saveDuration(raw)`: parses to integer; if in [1, 120] persists and calls `TimerWidget.applyNewDuration(minutes)` only when timer is stopped; else shows `#duration-error`
  - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.5, 4.6, 4.7_

- [x] 17. Write property-based and unit tests for `TimerManager` (Properties 7–9)
  - [ ]* 17.1 Write property test for timer display for any configured duration — Property 7
    - **Property 7: Timer Display for Any Configured Duration**
    - Generate integer minutes [1, 120]; call `saveDuration`, then `TimerWidget.reset()` (stubbed); assert display equals `MM:00`
    - Use `fc.integer({ min: 1, max: 120 })`; `numRuns: 100`
    - **Validates: Requirements 3.9, 4.3**

  - [ ]* 17.2 Write property test for duration persistence round-trip — Property 8
    - **Property 8: Duration Persistence Round-Trip**
    - Generate integer [1, 120]; call `saveDuration`, re-`init()`; assert `getDuration()` returns same integer
    - Use `fc.integer({ min: 1, max: 120 })`; `numRuns: 100`
    - **Validates: Requirements 4.2, 4.6**

  - [ ]* 17.3 Write property test for duration out-of-range rejection — Property 9
    - **Property 9: Duration Out-of-Range Rejection**
    - Generate values outside [1, 120]: 0, negatives, 121+, decimals, non-numeric strings; assert stored value unchanged and error signal returned without throwing
    - Use `fc.oneof(fc.integer({ max: 0 }), fc.integer({ min: 121 }), fc.float(), fc.string())`; `numRuns: 100`
    - **Validates: Requirements 4.5**

  - [ ]* 17.4 Write unit tests for `TimerManager`
    - Test default 25 minutes when `localStorage` absent
    - Test save valid duration → stored and `getDuration()` updated
    - Test load saved duration on `init()`
    - _Requirements: 4.2, 4.6, 4.7_

  - _File: `tests/property/timer.property.test.js`, `tests/unit/timer.test.js`_


- [x] 18. Implement `TimerWidget` in `js/app.js`
  - Write the `TimerWidget` IIFE module: `init()`, `start()`, `stop()`, `reset()`, `applyNewDuration(minutes)`
  - `init()`: reads `TimerManager.getDuration()`, sets `remaining` seconds, renders `MM:SS` in `#timer-display`
  - `start()`: if not running, sets `setInterval` at 1000 ms; each tick decrements `remaining` and re-renders
  - At 0: clears interval, adds `.timer--finished` on `#timer-display`, calls `_playAlert()` (Web Audio API beep, silent on failure)
  - `stop()`: clears interval without resetting `remaining`; re-activates `#timer-start`
  - `reset()`: stops, sets `remaining` to configured duration in seconds, renders, removes `.timer--finished`
  - `applyNewDuration(minutes)`: if not running, updates `remaining` and re-renders; otherwise no-op
  - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5, 3.6, 3.7, 3.8, 3.9, 4.3, 4.4_

- [x] 19. Write unit tests for `TimerWidget`
  - [ ]* 19.1 Write unit tests for `TimerWidget` state machine
    - Test `start()` → running state: `remaining` decrements each tick
    - Test `stop()` → paused: `remaining` preserved
    - Test `reset()` → restores configured duration
    - Test countdown reaching 0: `.timer--finished` applied, interval cleared
    - Test `applyNewDuration()` while stopped vs. running (no-op when running)
    - _Requirements: 3.3, 3.4, 3.5, 3.6, 3.7, 3.8, 4.3, 4.4_

  - _File: `tests/unit/timer.test.js`_

- [x] 20. Checkpoint — Timer and Name modules complete
  - Ensure all tests in `tests/unit/timer.test.js`, `tests/unit/greeting.test.js`, `tests/property/timer.property.test.js`, `tests/property/greeting.property.test.js` pass. Ask the user if questions arise.

- [x] 21. Implement `TaskManager` in `js/app.js`
  - Write the `TaskManager` IIFE module: `init()`, `addTask(raw)`, `toggleTask(id)`, `deleteTask(id)`, `editTask(id, raw)`
  - Import `normalise`, `isDuplicate`, `generateId` from `js/modules/taskUtils.js` (or inline equivalent for app.js)
  - `init()`: reads `tasks` from `StorageManager`, parses JSON (defaults to `[]` on failure), calls `_render()`
  - `addTask(raw)`: trims; rejects if empty (shows `#task-error`); rejects if > 200 chars; rejects if duplicate (shows duplicate warning in `#task-error`, preserves input); else creates task object, appends, calls `_persist()` and `_render()`
  - `toggleTask(id)`: flips `completed`, calls `_persist()` and `_render()`
  - `deleteTask(id)`: removes from array, calls `_persist()` and `_render()`
  - `editTask(id, raw)`: trims; rejects if empty; rejects if duplicate (excluding self); updates description, calls `_persist()` and `_render()`
  - `_render()`: rebuilds `#task-list` DOM; each item has toggle (`aria-checked`), edit, delete controls; edit mode shows inline input pre-populated with current description plus confirm/cancel
  - `_persist()`: `StorageManager.set('tasks', JSON.stringify(tasks))`
  - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.5, 5.6, 5.7, 5.8, 5.9, 5.10, 5.11, 6.1, 6.2, 6.3, 6.4, 6.5, 6.6_


- [ ] 22. Write property-based and unit tests for `TaskManager` (Properties 10–16)
  - [ ]* 22.1 Write property test for task creation fields invariant — Property 10
    - **Property 10: Task Creation Fields Invariant**
    - Generate valid description strings (1–200 non-whitespace-only chars); call `addTask`; assert one new task appended with unique id, trimmed description, `completed: false`, `createdAt > 0`
    - Use `fc.string({ minLength: 1, maxLength: 200 }).filter(s => s.trim().length > 0)`; `numRuns: 100`
    - **Validates: Requirements 5.2**

  - [ ]* 22.2 Write property test for empty/whitespace task rejection — Property 11
    - **Property 11: Empty and Whitespace Task Rejection**
    - Generate whitespace-only strings including empty string; assert `addTask` and `editTask` leave list length unchanged and return error signal without throwing
    - Use `fc.stringMatching(/^\s*$/)` or `fc.constant('')`; `numRuns: 100`
    - **Validates: Requirements 5.3, 5.9**

  - [ ]* 22.3 Write property test for task persistence round-trip — Property 12
    - **Property 12: Task Persistence Round-Trip**
    - Generate sequences of add/toggle/edit/delete operations; after each operation, parse `localStorage['tasks']` JSON and deep-compare to in-memory array; assert always equal
    - Use `fc.commands([...])` pattern or manual sequences; `numRuns: 500`
    - **Validates: Requirements 5.4, 5.8, 5.11**

  - [ ]* 22.4 Write property test for toggle idempotence — Property 13
    - **Property 13: Complete Toggle Idempotence (Double-Toggle)**
    - Add task; record `completed`; call `toggleTask` twice; assert `completed` equals original value
    - Use `fc.string({ minLength: 1, maxLength: 200 })`; `numRuns: 100`
    - **Validates: Requirements 5.5**

  - [ ]* 22.5 Write property test for delete removes correct task — Property 14
    - **Property 14: Delete Removes the Correct Task**
    - Add multiple tasks; pick one id; call `deleteTask`; assert no task with that id remains, all others unmodified
    - Use `fc.array(fc.string({ minLength: 1, maxLength: 200 }), { minLength: 1 })`; `numRuns: 100`
    - **Validates: Requirements 5.6**

  - [ ]* 22.6 Write property test for task description edit persists — Property 15
    - **Property 15: Task Description Edit Persists**
    - Add task; generate new valid non-duplicate description; call `editTask`; assert description updated to trimmed value, others unchanged, localStorage in sync
    - Use `fc.string({ minLength: 1, maxLength: 200 })`; `numRuns: 100`
    - **Validates: Requirements 5.8**

  - [ ]* 22.7 Write unit tests for `TaskManager`
    - Test add task → renders in list and persisted
    - Test toggle → completed state inverted and persisted
    - Test delete → removed from list and persisted
    - Test edit with valid input → updated and persisted
    - Test cancel edit → original description restored, localStorage unchanged
    - _Requirements: 5.2, 5.4, 5.5, 5.6, 5.7, 5.8, 5.10_

  - _File: `tests/property/tasks.property.test.js`, `tests/unit/tasks.test.js`_


- [x] 23. Checkpoint — TaskManager complete
  - Ensure all tests in `tests/unit/tasks.test.js` and `tests/property/tasks.property.test.js` pass. Ask the user if questions arise.

- [x] 24. Implement `LinkManager` in `js/app.js`
  - Write the `LinkManager` IIFE module: `init()`, `addLink(rawLabel, rawUrl)`, `deleteLink(id)`
  - Import `validateUrl`, `generateId` from the utility modules (or inline equivalent)
  - `init()`: reads `quickLinks` from `StorageManager`, parses JSON (defaults to `[]` on failure), calls `_render()`
  - `addLink(rawLabel, rawUrl)`: trims both inputs; rejects if label empty (shows `#link-label-error`); rejects if url empty (shows `#link-url-error`); rejects if url invalid scheme (shows `#link-url-error`); rejects if count already 20 (shows `#link-limit-error`); else creates link object, appends, calls `_persist()` and `_render()`
  - `deleteLink(id)`: removes from array, calls `_persist()` and `_render()`
  - `_render()`: rebuilds `#link-list` DOM; each link is `<a target="_blank" rel="noopener noreferrer">` inside a button; shows empty-state message when array is empty
  - `_persist()`: `StorageManager.set('quickLinks', JSON.stringify(links))`
  - _Requirements: 7.1, 7.2, 7.3, 7.4, 7.5, 7.6, 7.7, 7.8_

- [ ] 25. Write property-based and unit tests for `LinkManager` (Properties 17–21)
  - [ ]* 25.1 Write property test for quick link persistence round-trip — Property 18
    - **Property 18: Quick Link Persistence Round-Trip**
    - Generate sequences of `addLink` and `deleteLink` operations; after each, parse `localStorage['quickLinks']` and deep-compare to in-memory array
    - Use `fc.array(fc.record({ label: fc.string(), url: fc.constant('https://example.com') }), { maxLength: 20 })`; `numRuns: 500`
    - **Validates: Requirements 7.2, 7.7**

  - [ ]* 25.2 Write property test for empty-field rejection — Property 19
    - **Property 19: Quick Link Empty-Field Rejection**
    - Generate submissions with empty/whitespace label OR empty/whitespace URL; assert list unchanged and error signal returned
    - Use `fc.oneof(fc.constant(''), fc.stringMatching(/^\s+$/))`; `numRuns: 100`
    - **Validates: Requirements 7.4**

  - [ ]* 25.3 Write property test for max-count enforcement — Property 20
    - **Property 20: Quick Link Max-Count Enforcement**
    - Pre-fill list with exactly 20 links; call `addLink` with valid data; assert list remains at 20 and error signal returned
    - Use `fc.record({ label: fc.string({ minLength: 1 }), url: fc.constant('https://example.com') })`; `numRuns: 100`
    - **Validates: Requirements 7.8**

  - [ ]* 25.4 Write property test for delete removes correct link — Property 21
    - **Property 21: Link Delete Removes the Correct Link**
    - Add multiple links; pick one id; call `deleteLink`; assert no link with that id remains, all others unmodified
    - Use `fc.array(...)` with at least 1 element; `numRuns: 100`
    - **Validates: Requirements 7.6**

  - [ ]* 25.5 Write unit tests for `LinkManager`
    - Test add link with valid data → rendered and persisted
    - Test delete → removed and persisted
    - Test empty state message shown when list is empty
    - Test max-count guard at exactly 20 links
    - _Requirements: 7.2, 7.6, 7.7, 7.8_

  - _File: `tests/property/links.property.test.js`, `tests/unit/links.test.js`_


- [x] 26. Implement `AppInit` and wire all modules in `js/app.js`
  - Write the `AppInit` IIFE module with a single `init()` method
  - On `DOMContentLoaded`, call in order: `ThemeManager.init()`, `NameManager.init()`, `GreetingWidget.init()`, `TimerManager.init()`, `TimerWidget.init()`, `TaskManager.init()`, `LinkManager.init()`
  - Wire the duration form submit event to `TimerManager.saveDuration()`
  - Wire the name form submit event to `NameManager.save()`
  - Wire timer control buttons to `TimerWidget.start()`, `TimerWidget.stop()`, `TimerWidget.reset()`
  - Wire theme toggle button to `ThemeManager.toggle()`
  - Wire task form submit to `TaskManager.addTask()`; wire task list delegated events to toggle/delete/edit/confirm/cancel
  - Wire link form submit to `LinkManager.addLink()`; wire link list delegated events to delete
  - _Requirements: 9.5_

- [ ] 27. Write integration and smoke tests
  - [ ]* 27.1 Write DOM smoke tests
    - For each widget, query its key element IDs; assert they exist in the document
    - Test that `AppInit.init()` completes without throwing in jsdom
    - _Requirements: 9.5_

  - [ ]* 27.2 Write responsive layout test
    - Set jsdom `window.innerWidth` to 320; call `AppInit.init()`; assert no widget's `scrollWidth` exceeds `window.innerWidth`
    - _Requirements: 9.6_

  - _File: `tests/unit/smoke.test.js`_

- [x] 28. Final checkpoint — Full test suite passes
  - Run `npx vitest run` and ensure all tests pass (unit + property)
  - Verify `index.html` opens in browser with no console errors, all four widgets visible and interactive
  - Ask the user if any adjustments are needed before closing.

---

## Notes

- Tasks marked with `*` are optional and can be skipped for a faster MVP
- The `js/modules/` directory contains pure-function exports only — they do NOT reference the DOM or `localStorage` directly, making them importable by the Vitest test harness
- `js/app.js` imports from `js/modules/` using ES module `import` statements; `index.html` loads `app.js` with `<script type="module" src="js/app.js">`
- `vitest` and `fast-check` are installed as `devDependencies` only and are never loaded by `index.html`
- Each property test file includes a comment header: `// Feature: todo-life-dashboard, Property <N>: <property title>`
- Properties 1–4 use ≥ 100 runs; Properties 12, 16, 18 use 500 runs (higher-complexity state machines)
- Checkpoints validate incremental progress — do not skip them


## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["2.1", "2.2", "2.3", "2.4"] },
    { "id": 1, "tasks": ["3.1", "3.2", "3.3", "3.4", "4.1", "5.1"] },
    { "id": 2, "tasks": ["8.1", "8.2", "8.3"] },
    { "id": 3, "tasks": ["11.1", "11.2", "13.1", "13.2", "13.3", "15.1", "17.1", "17.2", "17.3", "17.4", "19.1"] },
    { "id": 4, "tasks": ["22.1", "22.2", "22.3", "22.4", "22.5", "22.6", "22.7"] },
    { "id": 5, "tasks": ["25.1", "25.2", "25.3", "25.4", "25.5"] },
    { "id": 6, "tasks": ["27.1", "27.2"] }
  ]
}
```
