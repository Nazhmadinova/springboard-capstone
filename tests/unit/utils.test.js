import { describe, expect, it } from 'vitest';
import { getSafeRedirect } from '../../src/utils/getSafeRedirect.js';
import { isValidWord, normalizeWord } from '../../src/utils/normalizeWord.js';

describe('normalizeWord', () => {
  it('removes extra spaces and uses lowercase', () => {
    expect(normalizeWord('  Ice   CREAM ')).toBe('ice cream');
  });

  it('makes a curly apostrophe straight', () => {
    expect(normalizeWord('Don’t')).toBe("don't");
  });

  it('returns an empty string when the value is not text', () => {
    expect(normalizeWord(undefined)).toBe('');
    expect(normalizeWord({ $ne: null })).toBe('');
  });
});

describe('isValidWord', () => {
  it.each(['happy', 'well-being', "don't", 'café'])('accepts %s', (word) => {
    expect(isValidWord(word)).toBe(true);
  });

  it.each(['', '123', 'hap*', '../users', 'a'.repeat(51)])('rejects "%s"', (word) => {
    expect(isValidWord(word)).toBe(false);
  });
});

describe('getSafeRedirect', () => {
  it('keeps a path inside our site', () => {
    expect(getSafeRedirect('/words/ice%20cream')).toBe('/words/ice%20cream');
  });

  it.each([undefined, 'https://bad.example', '//bad.example', '/\\bad.example'])(
    'does not follow %s',
    (next) => {
      expect(getSafeRedirect(next)).toBe('/vocabulary');
    }
  );
});
