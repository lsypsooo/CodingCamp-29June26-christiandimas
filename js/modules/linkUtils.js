/**
 * Link utility functions for the Quick Links widget.
 * Pure functions — no DOM or localStorage references.
 *
 * Feature: todo-life-dashboard
 * Requirements: 7.5
 */

/**
 * Validates that a URL string begins with "http://" or "https://".
 *
 * @param {string} url - The URL string to validate.
 * @returns {boolean} `true` if the url starts with "http://" or "https://", `false` otherwise.
 */
export function validateUrl(url) {
  if (typeof url !== 'string') return false;
  return url.startsWith('http://') || url.startsWith('https://');
}
