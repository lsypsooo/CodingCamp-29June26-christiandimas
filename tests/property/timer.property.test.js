// @vitest-environment jsdom
// Feature: todo-life-dashboard, Properties 7-9: Timer Duration

/**
 * Property 7: Timer Display for Any Configured Duration
 * **Validates: Requirements 3.9, 4.3**
 *
 * Property 8: Duration Persistence Round-Trip
 * **Validates: Requirements 4.2, 4.6**
 *
 * Property 9: Duration Out-of-Range Rejection
 * **Validates: Requirements 4.5**
 */

import { describe, it, expect, beforeEach } from 'vitest';
import * as fc from 'fast-check';
import { createTimerManager, createTimerWidget } from '../../js/app.js';

// ---------------------------------------------------------------------------
// In-memory storage stub — replaces localStorage for tests
// ---------------------------------------------------------------------------
function makeStorage(initial = {}) {
  const store = { ...initial };
  return {
    get: (key) => (key in store ? store[key] : null),
    set: (key, value) => { store[key] = value; return true; },
    remove: (key) => { delete store[key]; },
    _store: store,
  };
}

// ---------------------------------------------------------------------------
// Property 7: Timer Display for Any Configured Duration
// Generate integer minutes [1, 120]; call saveDuration, then widget.reset();
// assert display equals `padStart(2,'0') + ':00'`
// Validates: Requirements 3.9, 4.3
// ---------------------------------------------------------------------------
describe('Property 7 – Timer Display for Any Configured Duration', () => {
  it('display shows MM:00 after saveDuration and reset for any valid duration [1,120]', () => {
    fc.assert(
      fc.property(fc.integer({ min: 1, max: 120 }), (minutes) => {
        const storage = makeStorage();
        const manager = createTimerManager(storage);
        manager.init();

        const el = document.createElement('div');
        const widget = createTimerWidget(manager, el);

        manager.saveDuration(minutes);
        widget.reset();

        const expected = String(minutes).padStart(2, '0') + ':00';
        expect(el.textContent).toBe(expected);
      }),
      { numRuns: 100 }
    );
  });
});

// ---------------------------------------------------------------------------
// Property 8: Duration Persistence Round-Trip
// Generate integer [1, 120]; call saveDuration, re-init(); assert getDuration()
// returns same integer.
// Validates: Requirements 4.2, 4.6
// ---------------------------------------------------------------------------
describe('Property 8 – Duration Persistence Round-Trip', () => {
  it('getDuration() returns the same integer after saveDuration + re-init', () => {
    fc.assert(
      fc.property(fc.integer({ min: 1, max: 120 }), (minutes) => {
        const storage = makeStorage();
        const manager = createTimerManager(storage);
        manager.init();

        manager.saveDuration(minutes);

        // Simulate page reload: create a new manager over the same storage
        const manager2 = createTimerManager(storage);
        manager2.init();

        expect(manager2.getDuration()).toBe(minutes);
      }),
      { numRuns: 100 }
    );
  });
});

// ---------------------------------------------------------------------------
// Property 9: Duration Out-of-Range Rejection
// Generate values outside [1, 120]: 0, negatives, 121+, floats (non-integers),
// non-numeric strings. Assert stored value unchanged and no throw.
// Validates: Requirements 4.5
// ---------------------------------------------------------------------------
describe('Property 9 – Duration Out-of-Range Rejection', () => {
  it('out-of-range values leave stored duration unchanged and do not throw', () => {
    const outOfRangeArb = fc.oneof(
      // 0 and negatives
      fc.integer({ max: 0 }),
      // 121 and above
      fc.integer({ min: 121 }),
      // Floats that are not integers in [0.1, 120.9]
      fc.double({ min: 0.1, max: 120.9 }).filter((n) => !Number.isInteger(n)),
      // Non-numeric strings (those that parseInt returns NaN for)
      fc.string().filter((s) => isNaN(parseInt(s, 10))),
    );

    fc.assert(
      fc.property(outOfRangeArb, (invalidValue) => {
        // Start with a known valid duration of 25 (default)
        const storage = makeStorage();
        const manager = createTimerManager(storage);
        manager.init(); // _duration = 25

        const beforeValue = manager.getDuration();
        const beforeStored = storage.get('pomoDuration'); // null initially

        // saveDuration with invalid value must not throw
        expect(() => manager.saveDuration(invalidValue)).not.toThrow();

        // _duration must not have changed
        expect(manager.getDuration()).toBe(beforeValue);

        // localStorage must not have changed
        expect(storage.get('pomoDuration')).toBe(beforeStored);
      }),
      { numRuns: 100 }
    );
  });
});
