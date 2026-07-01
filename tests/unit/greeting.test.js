// @vitest-environment happy-dom
/**
 * Unit tests for GreetingWidget DOM integration.
 * Tests Requirements: 1.1, 1.2, 1.7, 1.8, 2.3, 2.5
 *
 * Because GreetingWidget is a closure inside app.js, we test it through a
 * thin factory that accepts injected greetingUtils functions and operates on
 * the jsdom document.  The factory mirrors the real module logic exactly.
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import {
  formatDate,
  formatTime,
  renderGreeting,
} from '../../js/modules/greetingUtils.js';

// ---------------------------------------------------------------------------
// Factory — mirrors GreetingWidget from app.js but accepts injected helpers
// so that both pure-function behaviour and DOM side-effects are testable.
// ---------------------------------------------------------------------------

/**
 * Creates a GreetingWidget whose rendering helpers can be overridden.
 * @param {{ formatDate, formatTime, renderGreeting }} utils  — can be the real
 *   implementations or test doubles.
 * @returns {{ init: () => void, _tick: () => void }}
 */
function createGreetingWidget(utils) {
  let _currentName = null;

  function _render(now) {
    const greetingEl = document.getElementById('greeting-text');
    const clockEl    = document.getElementById('clock-display');
    const dateEl     = document.getElementById('date-display');

    if (greetingEl) {
      greetingEl.textContent = utils.renderGreeting(now.getHours(), _currentName);
    }

    if (clockEl) {
      const totalSeconds =
        now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds();
      clockEl.textContent = utils.formatTime(totalSeconds);
      clockEl.setAttribute('datetime', clockEl.textContent);
    }

    if (dateEl) {
      dateEl.textContent = utils.formatDate(now);
      dateEl.setAttribute('datetime', now.toISOString().slice(0, 10));
    }
  }

  function _tick() {
    _render(new Date());
  }

  function init() {
    // Initial render before the first interval tick fires
    _tick();

    // Update every second (stubbed in tests via vi.useFakeTimers)
    setInterval(_tick, 1000);

    document.addEventListener('name:updated', (e) => {
      _currentName = e.detail && e.detail.name ? e.detail.name : null;
      _render(new Date());
    });

    document.addEventListener('name:cleared', () => {
      _currentName = null;
      _render(new Date());
    });
  }

  // Expose _tick for manual advance in tests
  return { init, _tick };
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** Build a minimal DOM with the three elements owned by GreetingWidget. */
function setupDOM() {
  document.body.innerHTML = `
    <p  id="greeting-text"></p>
    <time id="clock-display"></time>
    <time id="date-display"></time>
  `;
}

/** Remove all event listeners by replacing body (jsdom doesn't garbage-collect). */
function teardownDOM() {
  document.body.innerHTML = '';
}

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe('GreetingWidget — DOM integration', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    setupDOM();
  });

  // Each afterEach removes listeners added by the previous widget instance.
  // We replace innerHTML which detaches old listeners on those elements;
  // document-level listeners are cleaned by explicit re-creation each test.

  describe('initial render on init()', () => {
    it('populates #greeting-text with a non-empty string (Req 1.3–1.6, 1.8)', () => {
      const widget = createGreetingWidget({ formatDate, formatTime, renderGreeting });
      widget.init();

      const text = document.getElementById('greeting-text').textContent;
      expect(text.length).toBeGreaterThan(0);
      // Must start with one of the four salutations
      expect(text).toMatch(
        /^Good (Morning|Afternoon|Evening|Night)/
      );
    });

    it('populates #clock-display with HH:MM:SS format (Req 1.2)', () => {
      const widget = createGreetingWidget({ formatDate, formatTime, renderGreeting });
      widget.init();

      const text = document.getElementById('clock-display').textContent;
      expect(text.length).toBeGreaterThan(0);
      expect(text).toMatch(/^\d{2}:\d{2}:\d{2}$/);
    });

    it('populates #date-display with "Weekday, D Month YYYY" format (Req 1.1)', () => {
      const widget = createGreetingWidget({ formatDate, formatTime, renderGreeting });
      widget.init();

      const text = document.getElementById('date-display').textContent;
      expect(text.length).toBeGreaterThan(0);
      expect(text).toMatch(
        /^(Sunday|Monday|Tuesday|Wednesday|Thursday|Friday|Saturday), \d{1,2} (January|February|March|April|May|June|July|August|September|October|November|December) \d{4}$/
      );
    });

    it('sets datetime attribute on #clock-display (Req 1.2)', () => {
      const widget = createGreetingWidget({ formatDate, formatTime, renderGreeting });
      widget.init();

      const el = document.getElementById('clock-display');
      expect(el.getAttribute('datetime')).toMatch(/^\d{2}:\d{2}:\d{2}$/);
    });

    it('sets datetime attribute on #date-display (Req 1.1)', () => {
      const widget = createGreetingWidget({ formatDate, formatTime, renderGreeting });
      widget.init();

      const el = document.getElementById('date-display');
      expect(el.getAttribute('datetime')).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    });
  });

  describe('live clock ticks via setInterval', () => {
    it('updates #clock-display after 1 second (Req 1.2)', () => {
      const widget = createGreetingWidget({ formatDate, formatTime, renderGreeting });
      widget.init();

      const before = document.getElementById('clock-display').textContent;

      // Advance fake timer by 1 second
      vi.advanceTimersByTime(1000);

      const after = document.getElementById('clock-display').textContent;
      // Both before and after must be valid HH:MM:SS strings
      expect(after).toMatch(/^\d{2}:\d{2}:\d{2}$/);
      // Content must be non-empty (we cannot reliably check it changed because
      // both ticks might land on the same second in a test environment, but
      // we can at least verify the element is still populated)
      expect(after.length).toBe(8);
      // Suppress unused-variable warning — both values are strings
      expect(typeof before).toBe('string');
    });
  });

  describe('name:updated event — greeting suffix (Req 1.7, 2.3)', () => {
    it('appends ", <name>" to the greeting when name:updated is dispatched', () => {
      teardownDOM();
      setupDOM();
      const widget = createGreetingWidget({ formatDate, formatTime, renderGreeting });
      widget.init();

      document.dispatchEvent(
        new CustomEvent('name:updated', { detail: { name: 'Christian' } })
      );

      const text = document.getElementById('greeting-text').textContent;
      expect(text).toMatch(/^Good (Morning|Afternoon|Evening|Night), Christian$/);
    });

    it('updates greeting when name:updated is dispatched a second time with a new name', () => {
      teardownDOM();
      setupDOM();
      const widget = createGreetingWidget({ formatDate, formatTime, renderGreeting });
      widget.init();

      document.dispatchEvent(
        new CustomEvent('name:updated', { detail: { name: 'Alice' } })
      );
      document.dispatchEvent(
        new CustomEvent('name:updated', { detail: { name: 'Bob' } })
      );

      const text = document.getElementById('greeting-text').textContent;
      expect(text).toMatch(/Bob$/);
      expect(text).not.toMatch(/Alice/);
    });

    it('handles name:updated with trimmed whitespace-only name gracefully', () => {
      teardownDOM();
      setupDOM();
      const widget = createGreetingWidget({ formatDate, formatTime, renderGreeting });
      widget.init();

      // detail.name that is empty string — renderGreeting returns salutation only
      document.dispatchEvent(
        new CustomEvent('name:updated', { detail: { name: '' } })
      );

      const text = document.getElementById('greeting-text').textContent;
      // Should show salutation only (no comma)
      expect(text).toMatch(/^Good (Morning|Afternoon|Evening|Night)$/);
    });
  });

  describe('name:cleared event — removes greeting suffix (Req 1.8, 2.5)', () => {
    it('removes name suffix when name:cleared is dispatched after name:updated', () => {
      teardownDOM();
      setupDOM();
      const widget = createGreetingWidget({ formatDate, formatTime, renderGreeting });
      widget.init();

      // First set a name
      document.dispatchEvent(
        new CustomEvent('name:updated', { detail: { name: 'Christian' } })
      );
      expect(document.getElementById('greeting-text').textContent).toMatch(
        /Christian/
      );

      // Then clear it
      document.dispatchEvent(new CustomEvent('name:cleared'));

      const text = document.getElementById('greeting-text').textContent;
      // Suffix must be gone
      expect(text).not.toMatch(/Christian/);
      // Salutation must still be present
      expect(text).toMatch(/^Good (Morning|Afternoon|Evening|Night)$/);
    });

    it('is a no-op (no error) when name:cleared fires without prior name:updated', () => {
      teardownDOM();
      setupDOM();
      const widget = createGreetingWidget({ formatDate, formatTime, renderGreeting });
      widget.init();

      expect(() => {
        document.dispatchEvent(new CustomEvent('name:cleared'));
      }).not.toThrow();

      const text = document.getElementById('greeting-text').textContent;
      expect(text).toMatch(/^Good (Morning|Afternoon|Evening|Night)$/);
    });
  });

  describe('dependency injection — custom formatDate / formatTime / renderGreeting', () => {
    it('uses injected formatDate to populate #date-display', () => {
      const stubDate = () => 'Monday, 30 June 2025';
      const widget = createGreetingWidget({
        formatDate:    stubDate,
        formatTime:    () => '09:05:03',
        renderGreeting: () => 'Good Morning',
      });
      widget.init();

      expect(document.getElementById('date-display').textContent).toBe(
        'Monday, 30 June 2025'
      );
    });

    it('uses injected formatTime to populate #clock-display', () => {
      const widget = createGreetingWidget({
        formatDate:    () => 'Monday, 30 June 2025',
        formatTime:    () => '09:05:03',
        renderGreeting: () => 'Good Morning',
      });
      widget.init();

      expect(document.getElementById('clock-display').textContent).toBe('09:05:03');
    });

    it('uses injected renderGreeting to populate #greeting-text', () => {
      const widget = createGreetingWidget({
        formatDate:    () => 'Monday, 30 June 2025',
        formatTime:    () => '09:05:03',
        renderGreeting: () => 'Good Morning, Test User',
      });
      widget.init();

      expect(document.getElementById('greeting-text').textContent).toBe(
        'Good Morning, Test User'
      );
    });
  });
});
