# Design Document — To-Do List Life Dashboard

## Overview

The To-Do List Life Dashboard is a single-page productivity application delivered as a pure HTML + CSS + Vanilla JavaScript bundle with no build step and no external runtime dependencies. All four productivity widgets (Greeting, Focus Timer, To-Do List, Quick Links) plus their associated challenge features (Custom Name, Pomodoro Duration, Duplicate Prevention, Light/Dark Theme) live inside three files:

- `index.html` — markup skeleton and widget containers  
- `css/style.css` — all visual styles, CSS custom properties for both themes  
- `js/app.js` — all application logic, organised as a set of IIFE-wrapped modules

Persistence uses only `localStorage`. The app targets every modern desktop and mobile browser (Chrome, Firefox, Edge, Safari) and remains fully responsive from 320 px wide.

---

## Architecture

### Module Structure within `js/app.js`

`app.js` is divided into self-contained modules separated by clear comment banners. Each module exposes a public API through a plain object returned from an IIFE. Modules communicate by calling each other's public methods and by dispatching/listening to a small set of custom DOM events on `document`.

```
js/app.js
├── StorageManager    — safe localStorage read/write/remove helpers
├── ThemeManager      — apply/toggle/persist light|dark theme
├── NameManager       — save/restore/clear custom user name
├── GreetingWidget    — live clock, date, and personalised greeting
├── TimerWidget       — Pomodoro countdown display and controls
├── TimerManager      — session duration save/restore/validate
├── TaskManager       — CRUD, duplicate detection, localStorage sync
├── LinkManager       — Quick Link CRUD, URL validation, localStorage sync
└── AppInit           — wires all modules together on DOMContentLoaded
```

All modules are declared with `const` at module scope. `AppInit` runs last and calls each module's `init()` method.

### Execution Flow

```
DOMContentLoaded
  └── AppInit.init()
        ├── ThemeManager.init()     ← apply saved theme before paint
        ├── NameManager.init()      ← load saved name
        ├── GreetingWidget.init()   ← start clock, render greeting
        ├── TimerManager.init()     ← load saved duration
        ├── TimerWidget.init()      ← render timer display
        ├── TaskManager.init()      ← load + render tasks
        └── LinkManager.init()      ← load + render links
```

---

## UI Layout and Component Hierarchy

### Page Structure

```
<body data-theme="light|dark">
  <header>
    <div class="theme-toggle">          <!-- ThemeManager -->
    <div class="greeting-section">      <!-- GreetingWidget -->
      <div class="greeting-text">
      <div class="clock-display">
      <div class="date-display">
      <div class="name-controls">       <!-- NameManager -->
  <main class="dashboard-grid">
    <section class="widget timer-widget">    <!-- TimerWidget + TimerManager -->
    <section class="widget todo-widget">     <!-- TaskManager -->
    <section class="widget links-widget">    <!-- LinkManager -->
  <footer> (optional attribution)
```

### Responsive Grid

The dashboard grid uses CSS Grid with a single responsive breakpoint:

- **≥ 768 px**: two-column grid — Timer on the left, To-Do on the right, Quick Links spanning full width below.  
- **< 768 px (down to 320 px)**: single-column stack — Greeting → Timer → To-Do → Quick Links.

All widget widths are `min(100%, <max-content-width>)` so nothing escapes the viewport.

---

## Data Models

All data is stored as JSON strings in `localStorage`. The keys and schemas are:

### `userName` — `string`

Plain UTF-8 string, 1–50 characters (trimmed). Absent key means "no name set".

```
"Christian"
```

### `pomoDuration` — `string` (serialised integer)

Whole number of minutes, 1–120 inclusive, stored as a decimal string.

```
"25"
```

### `tasks` — `string` (serialised JSON array of Task objects)

```json
[
  {
    "id": "t_1719700000000_4f3a",
    "description": "Buy groceries",
    "completed": false,
    "createdAt": 1719700000000
  }
]
```

| Field | Type | Constraints |
|---|---|---|
| `id` | string | `"t_" + Date.now() + "_" + 4-char random hex` — globally unique within the session |
| `description` | string | 1–200 chars (trimmed); stored as-submitted (not normalised) |
| `completed` | boolean | `false` on creation; toggled by complete control |
| `createdAt` | number | Unix timestamp ms at creation time |

### `quickLinks` — `string` (serialised JSON array of QuickLink objects)

```json
[
  {
    "id": "l_1719700000000_9c1b",
    "label": "GitHub",
    "url": "https://github.com"
  }
]
```

| Field | Type | Constraints |
|---|---|---|
| `id` | string | `"l_" + Date.now() + "_" + 4-char random hex` |
| `label` | string | 1–100 chars (trimmed) |
| `url` | string | 1–2048 chars; must start with `http://` or `https://` |

### `theme` — `string`

Either `"light"` or `"dark"`. Absent key defaults to `"light"`.

---

## Module Responsibilities

### `StorageManager`

Thin wrapper around `localStorage` that catches `SecurityError` (private browsing / quota exceeded) and returns `null` on read failures instead of throwing.

```
StorageManager.get(key)        → string | null
StorageManager.set(key, value) → boolean (success)
StorageManager.remove(key)     → void
```

### `ThemeManager`

- On `init()`: reads `theme` from `StorageManager`; applies `data-theme` attribute to `<body>` **before** the page renders (called first in `AppInit`).
- `toggle()`: flips `data-theme`, persists new value, updates toggle button label.
- Falls back silently to `"light"` if `StorageManager` is unavailable.

### `NameManager`

- On `init()`: reads `userName`, stores in memory, notifies `GreetingWidget`.
- `save(raw)`: trims raw input; if 1–50 chars, persists and fires `name:updated` event; if empty, removes key and fires `name:cleared`; if > 50 chars, fires `name:error`.
- Exposes `getName()` → current name or `null`.

### `GreetingWidget`

- On `init()`: starts a `setInterval` at 1000 ms calling `_tick()`.
- `_tick()`: reads `new Date()`, formats date string, formats `HH:MM:SS`, derives greeting salutation from local hour, renders to DOM.
- Listens to `name:updated` and `name:cleared` on `document` to re-render the greeting suffix.

### `TimerWidget`

- On `init()`: reads configured duration from `TimerManager.getDuration()`, sets `remaining` seconds, renders `MM:SS`.
- `start()` / `stop()` / `reset()`: manage `setInterval` and `remaining`.
- On reaching 0: clears interval, adds `.timer--finished` CSS class (triggers CSS animation), calls `_playAlert()` (Web Audio API beep, ≤ 3 s).
- Exposes `applyNewDuration(minutes)` — called by `TimerManager` when a new duration is saved and the timer is not running.

### `TimerManager`

- On `init()`: reads `pomoDuration` from `StorageManager`; defaults to 25 if absent or invalid.
- `saveDuration(raw)`: parses to integer; if 1–120, persists and calls `TimerWidget.applyNewDuration()` only when timer is stopped; if invalid, fires a validation error.
- Exposes `getDuration()` → current integer duration in minutes.

### `TaskManager`

- On `init()`: reads `tasks` from `StorageManager`, parses JSON array (defaults to `[]` on failure), renders all tasks.
- `addTask(raw)`: trims, validates (non-empty, ≤ 200 chars, not duplicate), creates task object, appends, persists.
- `toggleTask(id)` / `deleteTask(id)` / `editTask(id, raw)`: mutate the in-memory array and persist.
- `_normalise(text)`: trims, collapses whitespace runs, lowercases — used for duplicate detection.
- `_isDuplicate(normalised, excludeId)`: checks against all non-deleted tasks except `excludeId`.
- `_persist()`: `StorageManager.set('tasks', JSON.stringify(tasks))`.
- `_render()`: rebuilds the task list DOM from the in-memory array.

### `LinkManager`

- On `init()`: reads `quickLinks`, parses (defaults to `[]`), renders.
- `addLink(rawLabel, rawUrl)`: trims, validates (non-empty label, valid URL, count < 20), creates link object, appends, persists, renders.
- `deleteLink(id)`: removes from array, persists, renders.
- `_validateUrl(url)`: returns `true` if starts with `http://` or `https://`.
- `_persist()` and `_render()` follow the same pattern as `TaskManager`.

---

## Components and Interfaces

### Public API Summary

Each module exposes a minimal public interface. Consumers call only the methods listed here; internal helpers are prefixed with `_` and remain private to the module closure.

#### `StorageManager`
```
get(key: string): string | null
set(key: string, value: string): boolean
remove(key: string): void
```

#### `ThemeManager`
```
init(): void
toggle(): void
getTheme(): 'light' | 'dark'
```

#### `NameManager`
```
init(): void
save(raw: string): void   // emits name:updated | name:cleared | name:error
getName(): string | null
```

#### `GreetingWidget`
```
init(): void
// Listens: document 'name:updated', 'name:cleared'
```

#### `TimerManager`
```
init(): void
saveDuration(raw: string | number): void
getDuration(): number   // minutes
```

#### `TimerWidget`
```
init(): void
start(): void
stop(): void
reset(): void
applyNewDuration(minutes: number): void
```

#### `TaskManager`
```
init(): void
addTask(raw: string): void
toggleTask(id: string): void
deleteTask(id: string): void
editTask(id: string, raw: string): void
```

#### `LinkManager`
```
init(): void
addLink(rawLabel: string, rawUrl: string): void
deleteLink(id: string): void
```

### DOM Interface Contract

Each module owns a specific set of DOM elements identified by stable `id` attributes. The contract below ensures modules remain decoupled from each other's markup:

| Module | Owned element IDs |
|---|---|
| `ThemeManager` | `#theme-toggle` |
| `NameManager` | `#name-form`, `#name-input`, `#name-error` |
| `GreetingWidget` | `#greeting-text`, `#clock-display`, `#date-display` |
| `TimerManager` | `#duration-form`, `#duration-input`, `#duration-error` |
| `TimerWidget` | `#timer-display`, `#timer-start`, `#timer-stop`, `#timer-reset` |
| `TaskManager` | `#task-form`, `#task-input`, `#task-error`, `#task-list` |
| `LinkManager` | `#link-form`, `#link-label-input`, `#link-url-input`, `#link-label-error`, `#link-url-error`, `#link-list`, `#link-limit-error` |

No module reads or writes DOM elements owned by another module.

---

## State Management Approach

State lives in memory as plain JavaScript arrays/primitives inside each module's closure. Modules do not share mutable state — they communicate by calling each other's public methods or by emitting custom events on `document`. The in-memory state is always the source of truth; `localStorage` is written immediately after every mutation.

No global state object or event bus framework is used. The three custom events used are:

| Event | Emitter | Listener |
|---|---|---|
| `name:updated` | `NameManager` | `GreetingWidget` |
| `name:cleared` | `NameManager` | `GreetingWidget` |
| `name:error` | `NameManager` | Name UI (inline) |

All other cross-module calls are direct method invocations (e.g., `TimerWidget.applyNewDuration()`).

---

## Event Flow Between Modules

```
User clicks Theme toggle
  → ThemeManager.toggle()
    → updates data-theme on <body>
    → StorageManager.set('theme', ...)
    → updates toggle button label

User submits name form
  → NameManager.save(raw)
    → StorageManager.set/remove('userName', ...)
    → document.dispatchEvent(new CustomEvent('name:updated'|'name:cleared'))
      → GreetingWidget re-renders greeting text

User submits duration form
  → TimerManager.saveDuration(raw)
    → validates → StorageManager.set('pomoDuration', ...)
    → TimerWidget.applyNewDuration(minutes) [if timer stopped]

User submits task form
  → TaskManager.addTask(raw)
    → _normalise → _isDuplicate → creates Task
    → _persist() → _render()

User submits link form
  → LinkManager.addLink(rawLabel, rawUrl)
    → validates → creates QuickLink
    → _persist() → _render()
```

---

## Error Handling

All user-facing validation errors are shown as inline messages adjacent to the relevant input field. Each module owns its own error display logic — no shared notification system.

| Scenario | Handling |
|---|---|
| `localStorage` unavailable | `StorageManager.get` returns `null`; `StorageManager.set` returns `false`; all modules default gracefully (empty state, light theme) |
| JSON parse failure on load | Each module catches `JSON.parse` exceptions and initialises with the empty/default state |
| Name > 50 chars | Inline validation message; name not saved |
| Duplicate task | Inline warning; input preserved; task not created |
| Invalid Pomodoro duration | Inline message; saved value unchanged; timer unaffected |
| Invalid Quick Link (empty field, bad URL, > 20 links) | Per-field inline messages; link not saved |
| Timer already running when duration changes | New duration queued; old session completes normally |
| Theme switch failure (CSS class not found, etc.) | Theme retained; inline error shown next to toggle |
| Web Audio API unavailable | `_playAlert()` caught silently; timer still stops and applies visual state |

---

## Accessibility Considerations

- All interactive controls have descriptive `aria-label` or associated `<label>` elements.
- The theme toggle button updates its `aria-label` and visible text together.
- Timer countdown region is wrapped in `aria-live="polite"` so screen readers announce completion.
- Inline validation messages appear in `role="alert"` or `aria-live="assertive"` containers adjacent to their fields.
- Task list items have `role="listitem"` within a `role="list"` container; complete tasks receive `aria-checked` on their toggle.
- Colour contrast meets WCAG AA (4.5:1 normal text, 3:1 large text and UI components) in both themes (Requirements 8.8 and 8.9) — achieved via CSS custom properties on `[data-theme="dark"]` and `[data-theme="light"]`.
- The keyboard tab order follows visual reading order; no focus traps are introduced.
- Quick Link buttons open in a new tab with `target="_blank" rel="noopener noreferrer"`.
- Responsive layout ensures no content is cut off on 320 px viewports (Requirement 9.6).

---

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

---

### Property 1: Date Formatter Correctness

*For any* `Date` object, calling the date-formatting function should return a string that begins with the full weekday name, followed by the day-of-month (no leading zero), the full month name, and the four-digit year — all derived from the local time fields of that Date.

**Validates: Requirements 1.1**

---

### Property 2: Time Formatter Correctness

*For any* integer `seconds` in the range [0, 86399], calling the time-formatting function should return a string of exactly 8 characters in the form `HH:MM:SS`, where the hours, minutes, and seconds components are zero-padded two-digit values in valid ranges (00–23, 00–59, 00–59), and the total seconds represented equals the input. This also covers the `MM:SS` timer format: *for any* integer `seconds` in the range [0, 7199], calling `formatTimerDisplay(seconds)` should return a string matching `MM:SS` with the correct values.

**Validates: Requirements 1.2, 3.1**

---

### Property 3: Greeting Salutation Classifier

*For any* integer hour in [0, 23], the greeting-classifier function should return exactly one of `"Good Morning"`, `"Good Afternoon"`, `"Good Evening"`, or `"Good Night"`, and the mapping must be:
- Hours 5–11 → `"Good Morning"`
- Hours 12–17 → `"Good Afternoon"`
- Hours 18–20 → `"Good Evening"`
- Hours 0–4 and 21–23 → `"Good Night"`

**Validates: Requirements 1.3, 1.4, 1.5, 1.6**

---

### Property 4: Greeting Name Suffix Render

*For any* hour in [0, 23] and any valid name string (1–50 non-whitespace-only characters), `renderGreeting(hour, name)` should return a string that starts with the correct salutation and ends with `", <name>"`. *For any* hour and a `null` or empty name, the function should return only the salutation with no comma or name appended.

**Validates: Requirements 1.7, 1.8**

---

### Property 5: Name Persistence Round-Trip

*For any* name string between 1 and 50 characters (after trimming), calling `NameManager.save(name)` followed by a fresh `NameManager.init()` (simulating page reload) should result in `NameManager.getName()` returning the trimmed version of the saved name. For an empty or whitespace-only string, calling `save()` then `init()` should result in `getName()` returning `null`.

**Validates: Requirements 2.2, 2.4, 2.6**

---

### Property 6: Name Over-Limit Rejection

*For any* string of length > 50 characters, calling `NameManager.save(name)` should not alter the value in `localStorage` and should emit a `name:error` event (or equivalent error signal).

**Validates: Requirements 2.7**

---

### Property 7: Timer Display for Any Configured Duration

*For any* integer `minutes` in [1, 120], after calling `TimerManager.saveDuration(minutes)` and then `TimerWidget.reset()`, the timer display string should equal `String(minutes).padStart(2, '0') + ':00'`.

**Validates: Requirements 3.9, 4.3**

---

### Property 8: Duration Persistence Round-Trip

*For any* integer `minutes` in [1, 120], calling `TimerManager.saveDuration(minutes)` followed by a fresh `TimerManager.init()` should result in `TimerManager.getDuration()` returning the same integer.

**Validates: Requirements 4.2, 4.6**

---

### Property 9: Duration Out-of-Range Rejection

*For any* input that is not a positive integer in [1, 120] (e.g., 0, negative values, 121, non-integer decimals, non-numeric strings), `TimerManager.saveDuration(input)` should leave the stored `pomoDuration` unchanged and return an error signal without throwing.

**Validates: Requirements 4.5**

---

### Property 10: Task Creation Fields Invariant

*For any* valid task description string (1–200 non-whitespace-only characters), calling `TaskManager.addTask(description)` should append exactly one new task to the in-memory list with: a unique `id` (not equal to any existing task's `id`), a `description` equal to the trimmed input, `completed` equal to `false`, and a `createdAt` timestamp greater than zero.

**Validates: Requirements 5.2**

---

### Property 11: Empty and Whitespace Task Rejection

*For any* string composed entirely of whitespace characters (including the empty string), calling `TaskManager.addTask(text)` or `TaskManager.editTask(id, text)` should leave the task list length unchanged and return an error signal, not throw.

**Validates: Requirements 5.3, 5.9**

---

### Property 12: Task Persistence Round-Trip

*For any* sequence of `addTask`, `toggleTask`, `editTask`, and `deleteTask` operations on a `TaskManager` instance, reading the `tasks` key from `localStorage`, parsing the JSON, and comparing the result to the in-memory task array should always yield deep-equal data. In other words, the persisted state is always in sync with the in-memory state after every mutation.

**Validates: Requirements 5.4, 5.8, 5.11**

---

### Property 13: Complete Toggle Idempotence (Double-Toggle)

*For any* task, calling `TaskManager.toggleTask(id)` twice in succession should result in the task's `completed` value being identical to its value before any toggle. (Toggling is its own inverse.)

**Validates: Requirements 5.5**

---

### Property 14: Delete Removes the Correct Task

*For any* non-empty task list, calling `TaskManager.deleteTask(id)` should result in no task with that `id` remaining in the list, and all other tasks should remain present and unmodified.

**Validates: Requirements 5.6**

---

### Property 15: Task Description Edit Persists

*For any* existing task and any valid new description (1–200 non-whitespace-only characters, not a duplicate of another task), calling `TaskManager.editTask(id, newDescription)` should update the task's description to the trimmed new value, leave all other tasks unchanged, and write the updated list to `localStorage`.

**Validates: Requirements 5.8**

---

### Property 16: Duplicate Detection via Normalisation

*For any* pair of task description strings `A` and `B` where `normalise(A) === normalise(B)` (after trimming, collapsing internal whitespace, and lowercasing), adding `A` to the task list and then attempting to add `B` should be rejected — the list should contain exactly one task. This also applies to edit: attempting to edit a task to a description that normalises equal to another existing task should be rejected.

**Validates: Requirements 6.1, 6.2, 6.4, 6.5**

---

### Property 17: URL Scheme Validation

*For any* URL string that does not begin with `"http://"` or `"https://"`, `LinkManager._validateUrl(url)` should return `false`. *For any* URL string that does begin with `"http://"` or `"https://"`, the function should return `true`.

**Validates: Requirements 7.5**

---

### Property 18: Quick Link Persistence Round-Trip

*For any* sequence of `addLink` and `deleteLink` operations, reading the `quickLinks` key from `localStorage`, parsing the JSON, and comparing to the in-memory array should always yield deep-equal data.

**Validates: Requirements 7.2, 7.7**

---

### Property 19: Quick Link Empty-Field Rejection

*For any* submission where the label is empty/whitespace-only OR the URL is empty/whitespace-only, `LinkManager.addLink(label, url)` should leave the links list unchanged and return a validation error signal.

**Validates: Requirements 7.4**

---

### Property 20: Quick Link Max-Count Enforcement

*For any* links array that already contains exactly 20 items, calling `LinkManager.addLink(label, url)` with a valid label and URL should be rejected — the list should remain at exactly 20 items.

**Validates: Requirements 7.8**

---

### Property 21: Link Delete Removes the Correct Link

*For any* non-empty links list, calling `LinkManager.deleteLink(id)` should result in no link with that `id` remaining in the list, and all other links should remain present and unmodified.

**Validates: Requirements 7.6**

---

### Property 22: Theme Toggle Round-Trip

*For any* initial theme value (`"light"` or `"dark"`), calling `ThemeManager.toggle()` should switch to the opposite theme, persist the new value in `localStorage`, and update the `data-theme` attribute on `<body>`. Calling `toggle()` twice should return the `data-theme` attribute and the `localStorage` value to the original theme.

**Validates: Requirements 8.2, 8.3, 8.5**

---

## Testing Strategy

### Overview

Because this project is a pure Vanilla JS application with no build tools or test runner pre-installed, the testing strategy is designed to be lightweight and dependency-free at the app level while using a standard PBT library in a separate test harness.

### Dual Testing Approach

**Unit / Example Tests** target specific behaviours with concrete inputs:
- Default state on first load (no localStorage data)
- State-machine transitions for the timer (start → running, stop → paused, reset → initial)
- UI control presence (smoke tests — DOM query assertions)
- Cross-browser layout checks at 320 px viewport
- Theme default when localStorage is absent

**Property-Based Tests** validate universal properties across many generated inputs (Properties 1–22 above).

### Property-Based Testing Library

Since `js/app.js` is plain Vanilla JS, the property-based tests will be written in a **separate test directory** (`tests/`) using [**fast-check**](https://github.com/dubzzz/fast-check) (TypeScript/JavaScript PBT library, MIT license) executed with [**Vitest**](https://vitest.dev/) as the runner.

```
tests/
  unit/
    greeting.test.js
    timer.test.js
    tasks.test.js
    links.test.js
    theme.test.js
  property/
    greeting.property.test.js
    timer.property.test.js
    tasks.property.test.js
    links.property.test.js
    theme.property.test.js
```

The modules under test are extracted from `app.js` into importable pure-function helpers (or the modules are written to be importable from the start). Side-effecting modules (`TimerWidget`, `GreetingWidget`) are tested via example-based integration tests with DOM stubs.

### Property Test Configuration

- **Minimum 100 iterations per property** (fast-check default is 100; increase to 500 for critical properties like duplicate detection and task persistence).
- Each property test is tagged with a comment referencing the design property:
  - Format: `// Feature: todo-life-dashboard, Property <N>: <property title>`
- Each `fc.assert(fc.property(...))` call uses `numRuns: 100` (or higher).

### Example — Property 16 (Duplicate Detection)

```javascript
// Feature: todo-life-dashboard, Property 16: Duplicate Detection via Normalisation
import { fc } from 'fast-check';
import { normalise, isDuplicate } from '../../js/modules/taskUtils.js';

test('duplicate detection — normalised equal strings are rejected', () => {
  fc.assert(
    fc.property(
      fc.string({ minLength: 1, maxLength: 200 }),
      (desc) => {
        const norm = normalise(desc);
        if (norm === '') return true; // skip whitespace-only
        // Adding the same description in different casing/spacing should be a duplicate
        const existing = [{ id: '1', description: desc, completed: false }];
        const variant = desc.toUpperCase().replace(/\s+/g, '   ');
        return isDuplicate(normalise(variant), existing, null);
      }
    ),
    { numRuns: 500 }
  );
});
```

### Example — Property 3 (Greeting Salutation Classifier)

```javascript
// Feature: todo-life-dashboard, Property 3: Greeting Salutation Classifier
import { fc } from 'fast-check';
import { getGreetingSalutation } from '../../js/modules/greetingUtils.js';

test('greeting salutation covers all 24 hours correctly', () => {
  fc.assert(
    fc.property(
      fc.integer({ min: 0, max: 23 }),
      (hour) => {
        const salutation = getGreetingSalutation(hour);
        if (hour >= 5 && hour <= 11) return salutation === 'Good Morning';
        if (hour >= 12 && hour <= 17) return salutation === 'Good Afternoon';
        if (hour >= 18 && hour <= 20) return salutation === 'Good Evening';
        return salutation === 'Good Night'; // 0-4, 21-23
      }
    ),
    { numRuns: 100 }
  );
});
```

### Unit Test Coverage Targets

| Module | Unit / Example Tests | Property Tests |
|---|---|---|
| Greeting formatters | 3 (date, time, greeting) | Properties 1, 2, 3, 4 |
| NameManager | 2 (save valid, load on init) | Properties 5, 6 |
| TimerManager | 3 (default, save, load) | Properties 7, 8, 9 |
| TaskManager | 5 (add, toggle, delete, edit, cancel edit) | Properties 10, 11, 12, 13, 14, 15, 16 |
| LinkManager | 4 (add, delete, empty state, max) | Properties 17, 18, 19, 20, 21 |
| ThemeManager | 3 (default, toggle, load) | Property 22 |
| Integration / Smoke | 6 (DOM control presence × 6 widgets) | — |
| Responsive layout | 1 (320 px viewport) | — |

### Running Tests

```bash
# Install test dependencies (development only, not loaded by the app)
npm install --save-dev vitest fast-check

# Run all tests once (no watch mode)
npx vitest run

# Run only property tests
npx vitest run tests/property/
```

No test infrastructure is bundled with or referenced by `index.html` — the app files remain dependency-free.
