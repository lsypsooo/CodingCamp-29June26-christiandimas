/**
 * storageUtils.js
 * Safe localStorage wrapper utilities.
 *
 * All three functions catch SecurityError (e.g., private-browsing mode),
 * QuotaExceededError, and any other runtime errors so callers never need
 * try/catch around localStorage access.
 *
 * Requirements: 8.7, 9.5
 */

/**
 * Safely read a value from localStorage.
 *
 * @param {string} key
 * @returns {string|null} The stored string value, or null on any failure.
 */
export function safeGet(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

/**
 * Safely write a value to localStorage.
 *
 * @param {string} key
 * @param {string} value
 * @returns {boolean} true on success, false on any failure (SecurityError,
 *   QuotaExceededError, etc.).
 */
export function safeSet(key, value) {
  try {
    localStorage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

/**
 * Safely remove a key from localStorage.
 * Errors are swallowed silently; the function always returns void.
 *
 * @param {string} key
 * @returns {void}
 */
export function safeRemove(key) {
  try {
    localStorage.removeItem(key);
  } catch {
    // Silently ignore SecurityError or any other error.
  }
}
