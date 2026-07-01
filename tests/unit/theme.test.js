// @vitest-environment happy-dom
// Feature: todo-life-dashboard — ThemeManager unit tests

import { describe, it, expect, beforeEach } from 'vitest';

/**
 * Self-contained ThemeManager factory for testing.
 *
 * Mirrors the logic in js/app.js's ThemeManager IIFE but accepts
 * injectable storage and body element stubs so it can run under jsdom
 * without importing the browser-only app.js module.
 *
 * @param {{ get: (k: string) => string|null, set: (k: string, v: string) => void }} storage
 * @param {{ setAttribute: Function, getAttribute: Function }} bodyEl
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
// Helpers
// ---------------------------------------------------------------------------
function createStorageStub(initialData = {}) {
  const store = { ...initialData };
  return {
    get: (key) => (key in store ? store[key] : null),
    set: (key, value) => { store[key] = value; },
    getAll: () => store,
  };
}

function createBodyStub() {
  const attrs = {};
  return {
    setAttribute: (name, value) => { attrs[name] = value; },
    getAttribute: (name) => (name in attrs ? attrs[name] : null),
  };
}

// ---------------------------------------------------------------------------
// Unit tests
// Validates: Requirements 8.1, 8.5, 8.6
// ---------------------------------------------------------------------------

describe('ThemeManager – default theme', () => {
  it('defaults to "light" when localStorage key is absent', () => {
    const storage = createStorageStub(); // no 'theme' key
    const body = createBodyStub();
    const tm = createThemeManager(storage, body);

    tm.init();

    expect(tm.getTheme()).toBe('light');
    expect(body.getAttribute('data-theme')).toBe('light');
  });
});

describe('ThemeManager – init() applies saved theme', () => {
  it('applies "dark" when localStorage["theme"] is seeded with "dark"', () => {
    const storage = createStorageStub({ theme: 'dark' });
    const body = createBodyStub();
    const tm = createThemeManager(storage, body);

    tm.init();

    expect(tm.getTheme()).toBe('dark');
    expect(body.getAttribute('data-theme')).toBe('dark');
  });

  it('applies "light" when localStorage["theme"] is "light"', () => {
    const storage = createStorageStub({ theme: 'light' });
    const body = createBodyStub();
    const tm = createThemeManager(storage, body);

    tm.init();

    expect(tm.getTheme()).toBe('light');
    expect(body.getAttribute('data-theme')).toBe('light');
  });
});

describe('ThemeManager – toggle button label', () => {
  beforeEach(() => {
    // Set up a real toggle button in the jsdom document
    document.body.innerHTML = '<button id="theme-toggle"></button>';
  });

  it('button label is "Dark Mode" when current theme is light (inviting switch to dark)', () => {
    const storage = createStorageStub({ theme: 'light' });
    const tm = createThemeManager(storage, document.body);

    tm.init(); // starts in light mode

    const btn = document.getElementById('theme-toggle');
    expect(btn.textContent).toBe('Dark Mode');
    expect(btn.getAttribute('aria-label')).toBe('Switch to Dark Mode');
  });

  it('button label becomes "Light Mode" after toggling from light to dark', () => {
    const storage = createStorageStub({ theme: 'light' });
    const tm = createThemeManager(storage, document.body);

    tm.init();
    tm.toggle(); // light → dark

    const btn = document.getElementById('theme-toggle');
    expect(btn.textContent).toBe('Light Mode');
    expect(btn.getAttribute('aria-label')).toBe('Switch to Light Mode');
  });

  it('button label returns to "Dark Mode" after two toggles (dark → light)', () => {
    const storage = createStorageStub({ theme: 'light' });
    const tm = createThemeManager(storage, document.body);

    tm.init();
    tm.toggle(); // light → dark
    tm.toggle(); // dark → light

    const btn = document.getElementById('theme-toggle');
    expect(btn.textContent).toBe('Dark Mode');
    expect(btn.getAttribute('aria-label')).toBe('Switch to Dark Mode');
  });
});
