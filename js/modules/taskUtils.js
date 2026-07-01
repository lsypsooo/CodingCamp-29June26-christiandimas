/**
 * taskUtils.js — Pure utility functions for task management.
 * No DOM or localStorage references. Importable by the Vitest test harness.
 *
 * Requirements: 6.1, 6.2, 6.4, 5.2
 */

/**
 * Normalises a task description for duplicate detection.
 * Trims leading/trailing whitespace, collapses internal whitespace runs to a
 * single space, and converts to lower-case.
 *
 * @param {string} text
 * @returns {string}
 */
export function normalise(text) {
  return text
    .trim()
    .replace(/\s+/g, ' ')
    .toLowerCase();
}

/**
 * Checks whether a normalised description already exists in the task list.
 *
 * @param {string} normalisedText  - The already-normalised text to search for.
 * @param {Array<{id: string, description: string}>} tasks - Current task array.
 * @param {string|null} excludeId  - ID of the task to skip (used during edits).
 * @returns {boolean} true if a duplicate is found.
 */
export function isDuplicate(normalisedText, tasks, excludeId) {
  return tasks.some(
    (task) =>
      task.id !== excludeId &&
      normalise(task.description) === normalisedText
  );
}

/**
 * Generates a unique ID in the format "<prefix>_<Date.now()>_<4-char hex>".
 *
 * @param {string} prefix - e.g. "t" for tasks, "l" for links
 * @returns {string}
 */
export function generateId(prefix) {
  const hex = Math.floor(Math.random() * 0x10000)
    .toString(16)
    .padStart(4, '0');
  return `${prefix}_${Date.now()}_${hex}`;
}
