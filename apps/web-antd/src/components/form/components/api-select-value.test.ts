import { describe, expect, it } from 'vitest';

import { toSelectValue, toSubmittedValue } from './api-select-value';

describe('api select string value', () => {
  it('submits multiple values as a comma-separated string', () => {
    expect(toSubmittedValue(['1', 2, '0'], ',')).toBe('1,2,0');
    expect(toSubmittedValue([], ',')).toBe('');
  });

  it('hydrates a stored string as selectable values', () => {
    expect(toSelectValue('1, 2,0', ',')).toEqual(['1', '2', '0']);
    expect(toSelectValue('', ',')).toEqual([]);
  });

  it('supports a custom delimiter and leaves scalar values unchanged', () => {
    expect(toSubmittedValue(['a', 'b'], '|')).toBe('a|b');
    expect(toSelectValue('a|b', '|')).toEqual(['a', 'b']);
    expect(toSubmittedValue('a,b', ',')).toBe('a,b');
    expect(toSelectValue(0, ',')).toBe(0);
  });
});
