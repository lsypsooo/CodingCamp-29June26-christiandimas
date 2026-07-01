// Feature: todo-life-dashboard, Property 16: Duplicate Detection via Normalisation

/**
 * Validates: Requirements 6.1, 6.2
 *
 * Property 16 — Duplicate Detection via Normalisation:
 *   For any non-empty task description A, a variant B that differs only in
 *   casing or internal whitespace must be detected as a duplicate when
 *   compared against a task list containing A.
 */

import { describe, it } from 'vitest';
import { expect } from 'vitest';
import * as fc from 'fast-check';
import { normalise, isDuplicate } from '../../js/modules/taskUtils.js';

// Arbitrary: non-empty, non-whitespace-only strings up to 200 chars
const descriptionArb = fc
  .string({ minLength: 1, maxLength: 200 })
  .filter((s) => s.trim().length > 0);

describe('Property 16: Duplicate Detection via Normalisation', () => {
  it(
    'isDuplicate detects a casing/spacing variant of an existing task (add path)',
    () => {
      fc.assert(
        fc.property(descriptionArb, (description) => {
          // Build a variant with different casing and extra internal spaces
          const variant = description.toUpperCase().replace(/\s+/g, '   ');

          const existingTask = { id: 'task-original', description };
          const tasks = [existingTask];

          // normalise(variant) must equal normalise(description), so isDuplicate returns true
          expect(
            isDuplicate(normalise(variant), tasks, null),
            `Expected variant "${variant}" to be detected as duplicate of "${description}"`
          ).toBe(true);
        }),
        { numRuns: 500 }
      );
    }
  );

  it(
    'isDuplicate detects duplicate on edit path (excludes the task being edited)',
    () => {
      fc.assert(
        fc.property(descriptionArb, (description) => {
          // Two distinct tasks: task1 has `description`, task2 has a different text
          const task1 = { id: 'task-1', description };
          const task2 = { id: 'task-2', description: description + '-other' };
          const tasks = [task1, task2];

          // When editing task2 we check if task1's description already exists.
          // Excluding task2's id must still find task1 → duplicate = true.
          expect(
            isDuplicate(normalise(task1.description), tasks, task2.id),
            `Expected task1's description "${task1.description}" to be found as duplicate when editing task2`
          ).toBe(true);
        }),
        { numRuns: 500 }
      );
    }
  );
});
