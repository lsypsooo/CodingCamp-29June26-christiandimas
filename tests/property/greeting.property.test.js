// @vitest-environment happy-dom
// Feature: todo-life-dashboard, Property 1-4: Date/Time/Greeting formatters

import { describe, it, expect, beforeEach } from 'vitest';
import * as fc from 'fast-check';
import {
  formatDate,
  formatTime,
  formatTimerDisplay,
  getGreetingSalutation,
  renderGreeting,
} from '../../js/modules/greetingUtils.js';

// ---------------------------------------------------------------------------
// Property 1: Date Formatter Correctness
// Validates: Requirements 1.1
// ---------------------------------------------------------------------------
describe('Property 1 – formatDate correctness', () => {
  const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const MONTHS = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
  ];

  it('output matches "Weekday, D Month YYYY" pattern for any date', () => {
    // Constrain to dates with 4-digit years (year 1000–9999) — the app only
    // handles modern dates and getFullYear() returns a 4-digit number here.
    // Leave a day's margin before the epoch max to avoid timezone-rollover
    // into year 10000 when the UTC timestamp is near the boundary.
    const modernDate = fc.date({
      min: new Date('1000-01-01T00:00:00.000Z'),
      max: new Date('9999-12-30T00:00:00.000Z'),
    });
    fc.assert(
      fc.property(modernDate, (date) => {
        const result = formatDate(date);

        // Starts with a full weekday name
        const expectedWeekday = WEEKDAYS[date.getDay()];
        expect(result.startsWith(expectedWeekday + ',')).toBe(true);

        // Contains the day with no leading zero
        const day = String(date.getDate());
        expect(result).toContain(` ${day} `);

        // Contains the full month name
        const expectedMonth = MONTHS[date.getMonth()];
        expect(result).toContain(expectedMonth);

        // Ends with the 4-digit year
        const year = String(date.getFullYear());
        expect(result.endsWith(year)).toBe(true);

        // Overall shape: "Weekday, D Month YYYY"
        const pattern = new RegExp(
          `^(${WEEKDAYS.join('|')}), \\d{1,2} (${MONTHS.join('|')}) \\d{4}$`
        );
        expect(pattern.test(result)).toBe(true);
      }),
      { numRuns: 100 }
    );
  });
});

// ---------------------------------------------------------------------------
// Property 2: Time Formatter Correctness
// Validates: Requirements 1.2
// ---------------------------------------------------------------------------
describe('Property 2 – formatTime correctness', () => {
  it('output is exactly 8 chars and HH:MM:SS form, decodes back to input', () => {
    fc.assert(
      fc.property(fc.integer({ min: 0, max: 86399 }), (totalSeconds) => {
        const result = formatTime(totalSeconds);

        // Exactly 8 characters
        expect(result.length).toBe(8);

        // Matches HH:MM:SS pattern (zero-padded)
        expect(/^\d{2}:\d{2}:\d{2}$/.test(result)).toBe(true);

        // Correct decoded value
        const [hStr, mStr, sStr] = result.split(':');
        const h = parseInt(hStr, 10);
        const m = parseInt(mStr, 10);
        const s = parseInt(sStr, 10);
        expect(h * 3600 + m * 60 + s).toBe(totalSeconds);
      }),
      { numRuns: 100 }
    );
  });
});

describe('Property 2 – formatTimerDisplay correctness', () => {
  it('output is MM:SS form with correct decoded values', () => {
    // [0, 5999] = 00:00–99:59. Values above 5999 produce 3-digit minutes
    // (e.g. 6000 → "100:00"), which is outside the MM:SS format contract.
    fc.assert(
      fc.property(fc.integer({ min: 0, max: 5999 }), (totalSeconds) => {
        const result = formatTimerDisplay(totalSeconds);

        // Matches MM:SS pattern (zero-padded)
        expect(/^\d{2}:\d{2}$/.test(result)).toBe(true);

        // Correct decoded value
        const [mStr, sStr] = result.split(':');
        const m = parseInt(mStr, 10);
        const s = parseInt(sStr, 10);
        expect(m * 60 + s).toBe(totalSeconds);
      }),
      { numRuns: 100 }
    );
  });
});

// ---------------------------------------------------------------------------
// Property 3: Greeting Salutation Classifier
// Validates: Requirements 1.3
// ---------------------------------------------------------------------------
describe('Property 3 – getGreetingSalutation correctness', () => {
  it('returns correct salutation for every hour in [0, 23]', () => {
    fc.assert(
      fc.property(fc.integer({ min: 0, max: 23 }), (hour) => {
        const result = getGreetingSalutation(hour);

        if (hour >= 5 && hour <= 11) {
          expect(result).toBe('Good Morning');
        } else if (hour >= 12 && hour <= 17) {
          expect(result).toBe('Good Afternoon');
        } else if (hour >= 18 && hour <= 20) {
          expect(result).toBe('Good Evening');
        } else {
          // 0–4 and 21–23
          expect(result).toBe('Good Night');
        }
      }),
      { numRuns: 100 }
    );
  });
});

// ---------------------------------------------------------------------------
// Property 4: Greeting Name Suffix Render
// Validates: Requirements 1.4
// ---------------------------------------------------------------------------
describe('Property 4 – renderGreeting name suffix', () => {
  it('with a valid name: starts with correct salutation and ends with ", <name>"', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 0, max: 23 }),
        fc.string({ minLength: 1, maxLength: 50 }).filter((s) => s.trim().length > 0),
        (hour, name) => {
          const result = renderGreeting(hour, name);
          const salutation = getGreetingSalutation(hour);

          // Starts with the correct salutation
          expect(result.startsWith(salutation)).toBe(true);

          // Ends with ", <trimmed name>"
          expect(result.endsWith(`, ${name.trim()}`)).toBe(true);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('with empty string name: result equals salutation only (no comma)', () => {
    fc.assert(
      fc.property(fc.integer({ min: 0, max: 23 }), (hour) => {
        const salutation = getGreetingSalutation(hour);

        // Empty string
        expect(renderGreeting(hour, '')).toBe(salutation);

        // Whitespace-only string
        expect(renderGreeting(hour, '   ')).toBe(salutation);
      }),
      { numRuns: 100 }
    );
  });

  it('with null name: result equals salutation only (no comma)', () => {
    fc.assert(
      fc.property(fc.integer({ min: 0, max: 23 }), (hour) => {
        const salutation = getGreetingSalutation(hour);
        expect(renderGreeting(hour, null)).toBe(salutation);
      }),
      { numRuns: 100 }
    );
  });
});

// ---------------------------------------------------------------------------
// createNameManager — injectable factory for testing
// Mirrors NameManager from js/app.js but accepts a storage stub and an
// EventTarget so tests remain hermetic (no real localStorage, no global doc).
// ---------------------------------------------------------------------------

/**
 * @param {{ get: (k:string)=>string|null, set: (k:string,v:string)=>void, remove: (k:string)=>void }} storage
 * @param {EventTarget} [target]  defaults to a fresh EventTarget
 * @returns {{ init: ()=>void, save: (raw:string)=>void, getName: ()=>string|null }}
 */
function createNameManager(storage, target = new EventTarget()) {
  let _name = null;

  function save(raw) {
    const trimmed = String(raw).trim();

    if (trimmed.length === 0) {
      _name = null;
      storage.remove('userName');
      target.dispatchEvent(new CustomEvent('name:cleared'));
      return;
    }

    if (trimmed.length > 50) {
      target.dispatchEvent(new CustomEvent('name:error', { detail: { raw } }));
      return;
    }

    // Valid (1–50 chars)
    _name = trimmed;
    storage.set('userName', trimmed);
    target.dispatchEvent(new CustomEvent('name:updated', { detail: { name: trimmed } }));
  }

  function init() {
    const stored = storage.get('userName');
    if (stored && stored.trim().length > 0) {
      _name = stored.trim();
      target.dispatchEvent(new CustomEvent('name:updated', { detail: { name: _name } }));
    } else {
      _name = null;
    }
  }

  function getName() {
    return _name;
  }

  return { init, save, getName };
}

// ---------------------------------------------------------------------------
// Property 5: Name Persistence Round-Trip
// Validates: Requirements 2.2, 2.4, 2.6
// ---------------------------------------------------------------------------
describe('Property 5 – name persistence round-trip', () => {
  // Feature: todo-life-dashboard, Property 5: Name Persistence Round-Trip

  it('valid name (1–50 chars): save then re-init returns trimmed name', () => {
    fc.assert(
      fc.property(
        fc.string({ minLength: 1, maxLength: 50 }).filter((s) => s.trim().length > 0),
        (name) => {
          // Use a simple in-memory storage stub
          const store = {};
          const storage = {
            get: (k) => store[k] ?? null,
            set: (k, v) => { store[k] = v; },
            remove: (k) => { delete store[k]; },
          };

          const nm = createNameManager(storage);
          nm.save(name);

          // Simulate page reload: create a fresh manager backed by the same store
          const nm2 = createNameManager(storage);
          nm2.init();

          expect(nm2.getName()).toBe(name.trim());
        }
      ),
      { numRuns: 100 }
    );
  });

  it('whitespace-only name: save then re-init returns null', () => {
    fc.assert(
      fc.property(
        // Generate strings that are all whitespace
        fc.string({ minLength: 1, maxLength: 50 }).map((s) => s.replace(/[^\s]/g, ' ')).filter((s) => s.trim().length === 0),
        (wsName) => {
          const store = { userName: 'PreviousName' }; // pre-seeded to confirm removal
          const storage = {
            get: (k) => store[k] ?? null,
            set: (k, v) => { store[k] = v; },
            remove: (k) => { delete store[k]; },
          };

          const nm = createNameManager(storage);
          nm.save(wsName);

          // After whitespace save the key should be gone
          const nm2 = createNameManager(storage);
          nm2.init();

          expect(nm2.getName()).toBeNull();
        }
      ),
      { numRuns: 100 }
    );
  });
});

// ---------------------------------------------------------------------------
// Property 6: Name Over-Limit Rejection
// Validates: Requirements 2.7
// ---------------------------------------------------------------------------
describe('Property 6 – name over-limit rejection', () => {
  // Feature: todo-life-dashboard, Property 6: Name Over-Limit Rejection

  it('name longer than 50 chars: storage unchanged and name:error event emitted', () => {
    fc.assert(
      fc.property(
        fc.string({ minLength: 51, maxLength: 300 }),
        (longName) => {
          const store = {};
          const storage = {
            get: (k) => store[k] ?? null,
            set: (k, v) => { store[k] = v; },
            remove: (k) => { delete store[k]; },
          };

          const target = new EventTarget();
          let errorFired = false;
          target.addEventListener('name:error', () => { errorFired = true; });

          const nm = createNameManager(storage, target);
          nm.save(longName);

          // Storage must remain untouched
          expect(store['userName']).toBeUndefined();

          // name:error event must have been dispatched
          expect(errorFired).toBe(true);

          // getName() must still return null (nothing persisted)
          expect(nm.getName()).toBeNull();
        }
      ),
      { numRuns: 100 }
    );
  });
});
