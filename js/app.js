/**
 * js/app.js — To-Do List Life Dashboard
 *
 * Module structure (each is an IIFE returning a public API object):
 *   StorageManager   — safe localStorage read/write/remove
 *   ThemeManager     — apply/toggle/persist light|dark theme
 *   NameManager      — save/restore/clear custom user name
 *   GreetingWidget   — live clock, date, and personalised greeting
 *   TimerManager     — session duration save/restore/validate
 *   TimerWidget      — Pomodoro countdown display and controls
 *   // TaskManager   — (added in a later task)
 *   // LinkManager   — (added in a later task)
 *   // AppInit       — (added in a later task)
 */

import {
  formatDate,
  formatTime,
  formatTimerDisplay,
  renderGreeting,
} from './modules/greetingUtils.js';

import {
  safeGet,
  safeSet,
  safeRemove,
} from './modules/storageUtils.js';

// =============================================================================
// StorageManager — Tasks 9  (Requirements 8.7, 9.5)
// =============================================================================

const StorageManager = (() => {
  /**
   * Read a value from localStorage.
   * @param {string} key
   * @returns {string|null}
   */
  function get(key) {
    return safeGet(key);
  }

  /**
   * Write a value to localStorage.
   * @param {string} key
   * @param {string} value
   * @returns {boolean}
   */
  function set(key, value) {
    return safeSet(key, value);
  }

  /**
   * Remove a key from localStorage.
   * @param {string} key
   * @returns {void}
   */
  function remove(key) {
    safeRemove(key);
  }

  return { get, set, remove };
})();


// =============================================================================
// ThemeManager — Task 10  (Requirements 8.1–8.7)
// =============================================================================

const ThemeManager = (() => {
  /** @type {'light'|'dark'} */
  let _currentTheme = 'light';

  /**
   * Update the toggle button's visible label and aria-label.
   * The label shows the INACTIVE theme so the user knows what clicking will do.
   */
  function _updateButton() {
    const btn = document.getElementById('theme-toggle');
    if (!btn) return;
    const inactive = _currentTheme === 'light' ? 'Dark Mode' : 'Light Mode';
    btn.textContent = inactive;
    btn.setAttribute('aria-label', `Switch to ${inactive}`);
  }

  /**
   * Apply `data-theme` attribute to <body> and keep _currentTheme in sync.
   * @param {'light'|'dark'} theme
   */
  function _apply(theme) {
    _currentTheme = theme;
    document.body.setAttribute('data-theme', theme);
    _updateButton();
  }

  /**
   * Read saved theme from localStorage and apply it.
   * Defaults to "light" if the key is absent or storage is unavailable.
   */
  function init() {
    const saved = StorageManager.get('theme');
    _apply(saved === 'dark' ? 'dark' : 'light');
  }

  /**
   * Flip the active theme, persist it, and update the toggle button.
   */
  function toggle() {
    const next = _currentTheme === 'light' ? 'dark' : 'light';
    _apply(next);
    StorageManager.set('theme', next);
  }

  /**
   * @returns {'light'|'dark'}
   */
  function getTheme() {
    return _currentTheme;
  }

  return { init, toggle, getTheme };
})();


// =============================================================================
// NameManager — Task 12  (Requirements 2.1–2.7)
// =============================================================================

const NameManager = (() => {
  /** @type {string|null} */
  let _name = null;

  /** @returns {HTMLElement|null} */
  function _errorEl() {
    return document.getElementById('name-error');
  }

  /** Show or hide the name error element. */
  function _setError(msg) {
    const el = _errorEl();
    if (!el) return;
    el.textContent = msg;
    el.hidden = !msg;
  }

  /**
   * Validate and persist a raw name string.
   * - 1–50 chars (trimmed) → save, dispatch `name:updated`
   * - empty/whitespace    → remove key, dispatch `name:cleared`
   * - > 50 chars          → dispatch `name:error`, show inline error
   * @param {string} raw
   */
  function save(raw) {
    const trimmed = String(raw).trim();

    if (trimmed.length === 0) {
      // Empty / whitespace-only → clear
      _name = null;
      StorageManager.remove('userName');
      _setError('');
      document.dispatchEvent(new CustomEvent('name:cleared'));
      return;
    }

    if (trimmed.length > 50) {
      // Over limit → error, do NOT persist
      _setError('Name must be 50 characters or fewer.');
      document.dispatchEvent(new CustomEvent('name:error', { detail: { raw } }));
      return;
    }

    // Valid (1–50 chars)
    _name = trimmed;
    StorageManager.set('userName', trimmed);
    _setError('');
    document.dispatchEvent(new CustomEvent('name:updated', { detail: { name: trimmed } }));
  }

  /**
   * Load the saved name from localStorage into memory.
   * Fires `name:updated` if a value is found.
   */
  function init() {
    _setError('');
    const stored = StorageManager.get('userName');
    if (stored && stored.trim().length > 0) {
      _name = stored.trim();
      document.dispatchEvent(new CustomEvent('name:updated', { detail: { name: _name } }));
    } else {
      _name = null;
    }
  }

  /**
   * @returns {string|null}
   */
  function getName() {
    return _name;
  }

  return { init, save, getName };
})();


// =============================================================================
// GreetingWidget — Task 14  (Requirements 1.1–1.8, 2.3, 2.5)
// =============================================================================

const GreetingWidget = (() => {
  /** @type {string|null} */
  let _currentName = null;

  /** Render the greeting, clock, and date for the given Date. */
  function _render(now) {
    const greetingEl = document.getElementById('greeting-text');
    const clockEl    = document.getElementById('clock-display');
    const dateEl     = document.getElementById('date-display');

    if (greetingEl) {
      greetingEl.textContent = renderGreeting(now.getHours(), _currentName);
    }

    if (clockEl) {
      const totalSeconds = now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds();
      clockEl.textContent = formatTime(totalSeconds);
      clockEl.setAttribute('datetime', clockEl.textContent);
    }

    if (dateEl) {
      dateEl.textContent = formatDate(now);
      dateEl.setAttribute('datetime', now.toISOString().slice(0, 10));
    }
  }

  /** Called every second by setInterval. */
  function _tick() {
    _render(new Date());
  }

  /**
   * Start the live clock and listen for name change events.
   */
  function init() {
    // Update footer year if the element exists
    const footerYear = document.getElementById('footer-year');
    if (footerYear) {
      footerYear.textContent = String(new Date().getFullYear());
    }

    // Initial render before the first tick fires
    _tick();

    // Update every second
    setInterval(_tick, 1000);

    // Re-render greeting when name changes
    document.addEventListener('name:updated', (e) => {
      _currentName = e.detail && e.detail.name ? e.detail.name : null;
      _render(new Date());
    });

    document.addEventListener('name:cleared', () => {
      _currentName = null;
      _render(new Date());
    });
  }

  return { init };
})();


// =============================================================================
// TimerManager — Task 16  (Requirements 4.1–4.7)
// =============================================================================

const TimerManager = (() => {
  /** Duration in minutes. Default 25. */
  let _duration = 25;

  /**
   * Load the saved duration from localStorage.
   * Falls back to 25 if absent or not a valid integer in [1, 120].
   */
  function init() {
    const raw = StorageManager.get('pomoDuration');
    const parsed = parseInt(raw, 10);
    _duration = (Number.isInteger(parsed) && parsed >= 1 && parsed <= 120) ? parsed : 25;
  }

  /**
   * Validate and persist a raw duration value.
   * Shows `#duration-error` and leaves the saved value unchanged on invalid input.
   * Calls TimerWidget.applyNewDuration() only when the timer is not running.
   * @param {string|number} raw
   */
  function saveDuration(raw) {
    const errorEl = document.getElementById('duration-error');

    const parsed = parseInt(String(raw), 10);

    if (!Number.isInteger(parsed) || parsed < 1 || parsed > 120) {
      if (errorEl) {
        errorEl.textContent = 'Please enter a whole number between 1 and 120.';
        errorEl.hidden = false;
      }
      return;
    }

    // Valid range
    if (errorEl) {
      errorEl.textContent = '';
      errorEl.hidden = true;
    }

    _duration = parsed;
    StorageManager.set('pomoDuration', String(parsed));

    // Only update the widget display when the timer is not running
    if (!TimerWidget.isRunning()) {
      TimerWidget.applyNewDuration(parsed);
    }
  }

  /**
   * @returns {number} Current configured duration in minutes.
   */
  function getDuration() {
    return _duration;
  }

  return { init, saveDuration, getDuration };
})();


// =============================================================================
// TimerWidget — Task 18  (Requirements 3.1–3.9, 4.3, 4.4)
// =============================================================================

const TimerWidget = (() => {
  /** Remaining time in seconds. */
  let _remaining  = 25 * 60;
  /** setInterval handle, or null when not running. */
  let _intervalId = null;

  /** @returns {HTMLElement|null} */
  function _displayEl() {
    return document.getElementById('timer-display');
  }

  /** Render `_remaining` as MM:SS in #timer-display. */
  function _render() {
    const el = _displayEl();
    if (el) {
      el.textContent = formatTimerDisplay(_remaining);
    }
  }

  /**
   * Play a short audible alert using the Web Audio API.
   * Silently ignored if the API is unavailable.
   */
  function _playAlert() {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;

      const ctx  = new AudioCtx();
      const osc  = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type      = 'sine';
      osc.frequency.setValueAtTime(880, ctx.currentTime);         // A5
      gain.gain.setValueAtTime(0.4, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 1);

      osc.onended = () => ctx.close();
    } catch (_err) {
      // Web Audio API unavailable — silently ignore.
    }
  }

  /** Clear the running interval without touching _remaining. */
  function _clearInterval() {
    if (_intervalId !== null) {
      clearInterval(_intervalId);
      _intervalId = null;
    }
  }

  /**
   * Set up the timer display from the configured duration.
   * Called once by AppInit after TimerManager.init().
   */
  function init() {
    _remaining = TimerManager.getDuration() * 60;
    _render();

    // Wire up the control buttons
    const startBtn = document.getElementById('timer-start');
    const stopBtn  = document.getElementById('timer-stop');
    const resetBtn = document.getElementById('timer-reset');

    if (startBtn) startBtn.addEventListener('click', start);
    if (stopBtn)  stopBtn.addEventListener('click', stop);
    if (resetBtn) resetBtn.addEventListener('click', reset);
  }

  /**
   * Start the countdown from the current remaining time.
   * No-op if already running.
   */
  function start() {
    if (_intervalId !== null) return; // already running

    const el = _displayEl();

    // If finished state, treat as a fresh start from configured duration
    if (el && el.classList.contains('timer--finished')) {
      el.classList.remove('timer--finished');
      _remaining = TimerManager.getDuration() * 60;
      _render();
    }

    _intervalId = setInterval(() => {
      _remaining -= 1;
      _render();

      if (_remaining <= 0) {
        _remaining = 0;
        _render();
        _clearInterval();

        const display = _displayEl();
        if (display) display.classList.add('timer--finished');

        _playAlert();
      }
    }, 1000);
  }

  /**
   * Pause the countdown, preserving the current remaining time.
   */
  function stop() {
    _clearInterval();
    // Re-enable the start button so the user can resume
    const startBtn = document.getElementById('timer-start');
    if (startBtn) startBtn.disabled = false;
  }

  /**
   * Stop and reset the countdown to the configured session duration.
   */
  function reset() {
    _clearInterval();
    _remaining = TimerManager.getDuration() * 60;
    _render();

    const el = _displayEl();
    if (el) el.classList.remove('timer--finished');
  }

  /**
   * Update the remaining time and re-render when the timer is NOT running.
   * Called by TimerManager when the user saves a new duration.
   * @param {number} minutes
   */
  function applyNewDuration(minutes) {
    if (_intervalId !== null) return; // timer is running — no-op
    _remaining = minutes * 60;
    _render();

    const el = _displayEl();
    if (el) el.classList.remove('timer--finished');
  }

  /**
   * @returns {boolean} True when the countdown is actively ticking.
   */
  function isRunning() {
    return _intervalId !== null;
  }

  return { init, start, stop, reset, applyNewDuration, isRunning };
})();


// =============================================================================
// Testable factory functions — Task 17 / Task 19
// These are exported ES-module functions that mirror TimerManager and
// TimerWidget but accept injected dependencies (storage, DOM element) so
// Vitest can exercise them without a real browser environment.
// =============================================================================

/**
 * Create a standalone TimerManager that stores durations via the supplied
 * storage object instead of the module-level StorageManager.
 *
 * @param {{ get(key:string):string|null, set(key:string,value:string):boolean, remove(key:string):void }} storage
 * @returns {{ init():void, saveDuration(raw:string|number):void, getDuration():number }}
 */
export function createTimerManager(storage) {
  let _duration = 25;

  function init() {
    const raw = storage.get('pomoDuration');
    const parsed = parseInt(raw, 10);
    _duration = (Number.isInteger(parsed) && parsed >= 1 && parsed <= 120) ? parsed : 25;
  }

  function saveDuration(raw) {
    const parsed = parseInt(String(raw), 10);
    if (!Number.isInteger(parsed) || parsed < 1 || parsed > 120) {
      return; // out-of-range: leave _duration and storage unchanged
    }
    _duration = parsed;
    storage.set('pomoDuration', String(parsed));
  }

  function getDuration() {
    return _duration;
  }

  return { init, saveDuration, getDuration };
}

/**
 * Create a standalone TimerWidget bound to an injected timerManager and a
 * real or fake DOM element.  Fake timers (vi.useFakeTimers) work because
 * setInterval / clearInterval are resolved at call-time, not import-time.
 *
 * @param {{ getDuration():number, isRunning?():boolean }} timerManager
 * @param {HTMLElement|null} displayEl  The element that shows "MM:SS"
 * @returns {{ init():void, start():void, stop():void, reset():void, applyNewDuration(m:number):void, isRunning():boolean, getRemaining():number }}
 */
export function createTimerWidget(timerManager, displayEl) {
  let _remaining  = (timerManager.getDuration() || 25) * 60;
  let _intervalId = null;

  function _render() {
    if (displayEl) {
      const m = Math.floor(_remaining / 60);
      const s = _remaining % 60;
      displayEl.textContent =
        String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
    }
  }

  function _clearInterval() {
    if (_intervalId !== null) {
      clearInterval(_intervalId);
      _intervalId = null;
    }
  }

  function init() {
    _remaining = timerManager.getDuration() * 60;
    _render();
  }

  function start() {
    if (_intervalId !== null) return; // already running

    // If finished state, treat as a fresh start
    if (displayEl && displayEl.classList.contains('timer--finished')) {
      displayEl.classList.remove('timer--finished');
      _remaining = timerManager.getDuration() * 60;
      _render();
    }

    _intervalId = setInterval(() => {
      _remaining -= 1;
      _render();

      if (_remaining <= 0) {
        _remaining = 0;
        _render();
        _clearInterval();
        if (displayEl) displayEl.classList.add('timer--finished');
      }
    }, 1000);
  }

  function stop() {
    _clearInterval();
  }

  function reset() {
    _clearInterval();
    _remaining = timerManager.getDuration() * 60;
    _render();
    if (displayEl) displayEl.classList.remove('timer--finished');
  }

  function applyNewDuration(minutes) {
    if (_intervalId !== null) return; // running — no-op
    _remaining = minutes * 60;
    _render();
    if (displayEl) displayEl.classList.remove('timer--finished');
  }

  function isRunning() {
    return _intervalId !== null;
  }

  function getRemaining() {
    return _remaining;
  }

  return { init, start, stop, reset, applyNewDuration, isRunning, getRemaining };
}

// =============================================================================
// TaskManager — placeholder (implemented in a later task)
// =============================================================================
// const TaskManager = (() => { ... })();


// =============================================================================
// LinkManager — placeholder (implemented in a later task)
// =============================================================================
// const LinkManager = (() => { ... })();


// =============================================================================
// AppInit — placeholder (implemented in a later task)
// =============================================================================
// Wire all modules together on DOMContentLoaded.
// const AppInit = (() => { ... })();
//
// For now, bootstrap the six implemented modules directly:

document.addEventListener('DOMContentLoaded', () => {
  ThemeManager.init();
  NameManager.init();
  GreetingWidget.init();
  TimerManager.init();
  TimerWidget.init();

  // Theme toggle button
  const themeBtn = document.getElementById('theme-toggle');
  if (themeBtn) {
    themeBtn.addEventListener('click', () => ThemeManager.toggle());
  }

  // Name form
  const nameForm = document.getElementById('name-form');
  if (nameForm) {
    nameForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = document.getElementById('name-input');
      if (input) NameManager.save(input.value);
    });
  }

  // Duration form
  const durationForm = document.getElementById('duration-form');
  if (durationForm) {
    durationForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = document.getElementById('duration-input');
      if (input) TimerManager.saveDuration(input.value);
    });
  }
});
