/**
 * greetingUtils.js
 * Pure-function helpers for the Greeting Widget.
 * No DOM, no localStorage references — all functions are stateless.
 */

/**
 * Formats a Date object as "Weekday, D Month YYYY" using local time fields.
 * Day has no leading zero; weekday and month are full names.
 *
 * @param {Date} date
 * @returns {string} e.g. "Monday, 30 June 2025"
 */
export function formatDate(date) {
  const WEEKDAYS = [
    'Sunday', 'Monday', 'Tuesday', 'Wednesday',
    'Thursday', 'Friday', 'Saturday',
  ];
  const MONTHS = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
  ];

  const weekday = WEEKDAYS[date.getDay()];
  const day     = date.getDate();          // no leading zero
  const month   = MONTHS[date.getMonth()];
  const year    = date.getFullYear();

  return `${weekday}, ${day} ${month} ${year}`;
}

/**
 * Converts an integer number of seconds [0, 86399] to "HH:MM:SS".
 * All components are zero-padded to two digits.
 *
 * @param {number} totalSeconds  Integer in [0, 86399]
 * @returns {string} e.g. "09:05:03"
 */
export function formatTime(totalSeconds) {
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;

  return (
    String(h).padStart(2, '0') + ':' +
    String(m).padStart(2, '0') + ':' +
    String(s).padStart(2, '0')
  );
}

/**
 * Converts an integer number of seconds [0, 7199] to "MM:SS".
 * Both components are zero-padded to two digits.
 *
 * @param {number} totalSeconds  Integer in [0, 7199]
 * @returns {string} e.g. "25:00"
 */
export function formatTimerDisplay(totalSeconds) {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;

  return (
    String(m).padStart(2, '0') + ':' +
    String(s).padStart(2, '0')
  );
}

/**
 * Returns the greeting salutation for the given local hour [0–23].
 *
 * Mapping:
 *   5–11  → "Good Morning"
 *  12–17  → "Good Afternoon"
 *  18–20  → "Good Evening"
 *   0–4 and 21–23 → "Good Night"
 *
 * @param {number} hour  Integer in [0, 23]
 * @returns {"Good Morning"|"Good Afternoon"|"Good Evening"|"Good Night"}
 */
export function getGreetingSalutation(hour) {
  if (hour >= 5 && hour <= 11) return 'Good Morning';
  if (hour >= 12 && hour <= 17) return 'Good Afternoon';
  if (hour >= 18 && hour <= 20) return 'Good Evening';
  return 'Good Night'; // 0–4, 21–23
}

/**
 * Builds the full greeting string.
 * If `name` is a non-empty, non-null string (after trimming), appends ", <name>".
 * Otherwise returns the salutation alone.
 *
 * @param {number}      hour  Integer in [0, 23]
 * @param {string|null} name  User name, or null / empty string for anonymous
 * @returns {string} e.g. "Good Morning, Christian" or "Good Morning"
 */
export function renderGreeting(hour, name) {
  const salutation = getGreetingSalutation(hour);
  const trimmed    = name != null ? String(name).trim() : '';

  if (trimmed.length > 0) {
    return `${salutation}, ${trimmed}`;
  }
  return salutation;
}
