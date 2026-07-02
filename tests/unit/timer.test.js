// @vitest-environment happy-dom
// Feature: todo-life-dashboard — TimerManager and TimerWidget unit tests

/**
 * Task 17.4 — TimerManager unit tests
 * Validates: Requirements 4.2, 4.6, 4.7
 *
 * Task 19.1 — TimerWidget unit tests
 * Validates: Requirements 3.3, 3.4, 3.5, 3.6, 3.7, 3.8, 4.3, 4.4
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { createTimerManager, createTimerWidget } from '../../js/app.js';

// ---------------------------------------------------------------------------
// In-memory storage stub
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
// Task 17.4 — TimerManager unit tests
// ---------------------------------------------------------------------------
describe('TimerManager', () => {
  it('defaults to 25 minutes when localStorage key is absent', () => {
    const storage = makeStorage(); // empty — no 'pomoDuration' key
    const manager = createTimerManager(storage);
    manager.init();
    expect(manager.getDuration()).toBe(25);
  });

  it('defaults to 25 minutes when stored value is not a valid integer', () => {
    const storage = makeStorage({ pomoDuration: 'abc' });
    const manager = createTimerManager(storage);
    manager.init();
    expect(manager.getDuration()).toBe(25);
  });

  it('saveDuration with a valid value stores the value and updates getDuration()', () => {
    const storage = makeStorage();
    const manager = createTimerManager(storage);
    manager.init();

    manager.saveDuration(45);

    expect(manager.getDuration()).toBe(45);
    expect(storage.get('pomoDuration')).toBe('45');
  });

  it('saveDuration with boundary value 1 is accepted', () => {
    const storage = makeStorage();
    const manager = createTimerManager(storage);
    manager.init();
    manager.saveDuration(1);
    expect(manager.getDuration()).toBe(1);
  });

  it('saveDuration with boundary value 120 is accepted', () => {
    const storage = makeStorage();
    const manager = createTimerManager(storage);
    manager.init();
    manager.saveDuration(120);
    expect(manager.getDuration()).toBe(120);
  });

  it('init() loads a previously saved duration from storage', () => {
    const storage = makeStorage({ pomoDuration: '60' });
    const manager = createTimerManager(storage);
    manager.init();
    expect(manager.getDuration()).toBe(60);
  });

  it('re-init() after saveDuration returns saved value', () => {
    const storage = makeStorage();
    const manager = createTimerManager(storage);
    manager.init();
    manager.saveDuration(90);

    // Simulate page reload
    const manager2 = createTimerManager(storage);
    manager2.init();
    expect(manager2.getDuration()).toBe(90);
  });

  it('saveDuration with 0 leaves duration unchanged', () => {
    const storage = makeStorage();
    const manager = createTimerManager(storage);
    manager.init(); // defaults to 25
    manager.saveDuration(0);
    expect(manager.getDuration()).toBe(25);
    expect(storage.get('pomoDuration')).toBeNull();
  });

  it('saveDuration with 121 leaves duration unchanged', () => {
    const storage = makeStorage();
    const manager = createTimerManager(storage);
    manager.init();
    manager.saveDuration(121);
    expect(manager.getDuration()).toBe(25);
    expect(storage.get('pomoDuration')).toBeNull();
  });
});

// ---------------------------------------------------------------------------
// Task 19.1 — TimerWidget unit tests
// ---------------------------------------------------------------------------
describe('TimerWidget', () => {
  let storage;
  let manager;
  let el;
  let widget;

  beforeEach(() => {
    vi.useFakeTimers();
    storage = makeStorage();
    manager = createTimerManager(storage);
    manager.init(); // default 25 minutes
    el = document.createElement('div');
    widget = createTimerWidget(manager, el);
    widget.init();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  // ---- reset ----
  it('reset() restores the configured duration display', () => {
    manager.saveDuration(10);
    widget.reset();
    expect(el.textContent).toBe('10:00');
    expect(widget.getRemaining()).toBe(600);
  });

  it('init() renders configured duration as MM:00', () => {
    expect(el.textContent).toBe('25:00');
    expect(widget.getRemaining()).toBe(1500);
  });

  // ---- start / running state ----
  it('start() begins countdown — remaining decrements each tick', () => {
    widget.start();
    expect(widget.isRunning()).toBe(true);

    vi.advanceTimersByTime(1000);
    expect(widget.getRemaining()).toBe(1499);

    vi.advanceTimersByTime(2000);
    expect(widget.getRemaining()).toBe(1497);
  });

  it('start() is a no-op when already running', () => {
    widget.start();
    widget.start(); // second call should not create another interval
    vi.advanceTimersByTime(1000);
    expect(widget.getRemaining()).toBe(1499); // only decremented once
  });

  // ---- stop ----
  it('stop() pauses the countdown — remaining preserved', () => {
    widget.start();
    vi.advanceTimersByTime(3000);
    const remaining = widget.getRemaining();

    widget.stop();
    expect(widget.isRunning()).toBe(false);

    // Advance time further — remaining must not change
    vi.advanceTimersByTime(5000);
    expect(widget.getRemaining()).toBe(remaining);
  });

  it('stop() then start() resumes from paused remaining', () => {
    widget.start();
    vi.advanceTimersByTime(5000); // 5 ticks
    widget.stop();

    const pausedRemaining = widget.getRemaining();
    widget.start();
    vi.advanceTimersByTime(1000);
    expect(widget.getRemaining()).toBe(pausedRemaining - 1);
  });

  // ---- countdown reaching 0 ----
  it('countdown reaching 0 adds .timer--finished class and clears interval', () => {
    manager.saveDuration(1); // 1 minute = 60 seconds
    widget.reset();

    widget.start();
    vi.advanceTimersByTime(60 * 1000); // tick 60 seconds

    expect(widget.isRunning()).toBe(false);
    expect(el.classList.contains('timer--finished')).toBe(true);
    expect(widget.getRemaining()).toBe(0);
    expect(el.textContent).toBe('00:00');
  });

  // ---- applyNewDuration ----
  it('applyNewDuration() while stopped updates display', () => {
    widget.applyNewDuration(45);
    expect(widget.getRemaining()).toBe(2700);
    expect(el.textContent).toBe('45:00');
  });

  it('applyNewDuration() while running is a no-op', () => {
    widget.start();
    vi.advanceTimersByTime(2000);
    const remainingBeforeApply = widget.getRemaining();

    widget.applyNewDuration(45); // should be ignored
    expect(widget.getRemaining()).toBe(remainingBeforeApply);
  });

  it('applyNewDuration() removes .timer--finished class when stopped', () => {
    // Force the timer to finish
    manager.saveDuration(1);
    widget.reset();
    widget.start();
    vi.advanceTimersByTime(60 * 1000);
    expect(el.classList.contains('timer--finished')).toBe(true);

    widget.applyNewDuration(30);
    expect(el.classList.contains('timer--finished')).toBe(false);
  });

  // ---- fresh start after finished ----
  it('start() after countdown reached 0 initiates a fresh countdown', () => {
    manager.saveDuration(1);
    widget.reset();
    widget.start();
    vi.advanceTimersByTime(60 * 1000);
    expect(el.classList.contains('timer--finished')).toBe(true);

    widget.start(); // fresh start
    expect(el.classList.contains('timer--finished')).toBe(false);
    expect(widget.isRunning()).toBe(true);
    expect(widget.getRemaining()).toBe(60); // reset to 1 minute
  });

  // ---- display format ----
  it('display is zero-padded MM:SS at all times', () => {
    manager.saveDuration(1);
    widget.reset();
    widget.start();
    vi.advanceTimersByTime(1000); // 59 seconds left
    expect(el.textContent).toBe('00:59');
  });
});
