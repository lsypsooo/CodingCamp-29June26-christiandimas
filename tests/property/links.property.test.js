// Feature: todo-life-dashboard, Property 17: URL Scheme Validation

/**
 * Property 17: URL Scheme Validation
 *
 * Validates: Requirements 7.5
 *
 * Property A: Strings that do NOT start with "http://" or "https://" must return false.
 * Property B: Strings that DO start with "http://" or "https://" must return true.
 */

import { describe, it } from 'vitest';
import * as fc from 'fast-check';
import { validateUrl } from '../../js/modules/linkUtils.js';

describe('Property 17: URL Scheme Validation', () => {
  it('Property A — arbitrary strings not starting with http:// or https:// return false', () => {
    fc.assert(
      fc.property(
        fc.string().filter(
          (s) => !s.startsWith('http://') && !s.startsWith('https://')
        ),
        (url) => {
          return validateUrl(url) === false;
        }
      ),
      { numRuns: 100 }
    );
  });

  it('Property B — strings starting with http:// or https:// return true', () => {
    fc.assert(
      fc.property(
        fc.oneof(fc.constant('http://'), fc.constant('https://')).chain(
          (scheme) => fc.string().map((rest) => scheme + rest)
        ),
        (url) => {
          return validateUrl(url) === true;
        }
      ),
      { numRuns: 100 }
    );
  });
});
