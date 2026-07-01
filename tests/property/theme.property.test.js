// @vitest-environment happy-dom
// Feature: todo-life-dashboard, Property 22: Theme Toggle Round-Trip

import { describe, it, expect, beforeEach } from 'vitest';
import * as fc from 'fast-check';

/**
 * Self-contained ThemeManager factory for testing.
 *
 * Mirrors the logic in js/app.js's ThemeManager IIFE but accepts
 * injectable storage and body element stubs so it can run under jsdom
 * without importing the browser-only app.js module.
 *
 * @param {{ get: (k: string) => string|null, set: (k: string, v: string) => void }} storage
 * @param {{ setAttribute: (name: string, value: string) => void, getAttribute: (name: string) => string|null }} bodyEl
 * @returns {{ init: () => void, toggle: () => void, getTheme: () => string }}
 */
function createThemeManager(storage, bodyEl) {
  let _currentTheme = 'light';

  function _updateButton(btn) {
    if (!btn) return;
    const inactive = _currentTheme === 'light' ? 'Dark Mode' : 'Light Mode';
    btn.textContent = inactive;
    btn.setAttribute('aria-label', `Switch to ${inactive}`);
  }

  function _apply(theme) {
    _currentTheme = theme;
    bodyEl.setAttribute('data-theme', theme);
    // Look up the toggle button each time (may be absent in unit tests)
    const btn = typeof document !== 'undefined'
      ? document.getElementById('theme-toggle')
      : null;
    _updateButton(btn);
  }

  function init() {
    const saved = storage.get('theme');
    _apply(saved === 'dark' ? 'dark' : 'light');
  }

  function toggle() {
    const next = _currentTheme === 'light' ? 'dark' : 'light';
    _apply(next);
    storage.set('theme', next);
  }

  function getTheme() {
    return _currentTheme;
  }

  return { init, toggle, getTheme };
}

// ---------------------------------------------------------------------------
// Helper: create a minimal in-memory storage stub
// ---------------------------------------------------------------------------
function createStorageStub(initialData = {}) {
  const store = { ...initialData };
  return {
    get: (key) => (key in store ? store[key] : null),
    set: (key, value) => { store[key] = value; },
    getAll: () => store,
  };
}

// ---------------------------------------------------------------------------
// Helper: create a minimal body element stub
// ---------------------------------------------------------------------------
function createBodyStub() {
  const attrs = {};
  return {
    setAttribute: (name, value) => { attrs[name] = value; },
    getAttribute: (name) => (name in attrs ? attrs[name] : null),
  };
}

// ---------------------------------------------------------------------------
// Property 22: Theme Toggle Round-Trip
// Validates: Requirements 8.2, 8.3, 8.5
// ---------------------------------------------------------------------------
describe('Property 22 – Theme Toggle Round-Trip', () => {
  it('init() sets correct data-theme; two toggles return to original theme; storage stays in sync', () => {
    fc.assert(
      fc.property(
        fc.constantFrom('light', 'dark'),
        (initialTheme) => {
          // Seed storage with the initial theme
          const storage = createStorageStub({ theme: initialTheme });
          const body = createBodyStub();
          const tm = createThemeManager(storage, body);

          // 1) init() applies the saved theme
          tm.init();
          expect(body.getAttribute('data-theme')).toBe(initialTheme);
          expect(tm.getTheme()).toBe(initialTheme);

          // 2) First toggle → opposite theme
          const opposite = initialTheme === 'light' ? 'dark' : 'light';
          tm.toggle();
          expect(body.getAttribute('data-theme')).toBe(opposite);
          expect(tm.getTheme()).toBe(opposite);
          expect(storage.get('theme')).toBe(opposite);

          // 3) Second toggle → back to original
          tm.toggle();
          expect(body.getAttribute('data-theme')).toBe(initialTheme);
          expect(tm.getTheme()).toBe(initialTheme);
          expect(storage.get('theme')).toBe(initialTheme);
        }
      ),
      { numRuns: 100 }
    );
  });
});
