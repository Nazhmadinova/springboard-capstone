const MAX_WORD_LENGTH = 50;

// "  Happy " becomes "happy". Phones often type a curly apostrophe, so we make it straight.
export function normalizeWord(text) {
  if (typeof text !== 'string') {
    return '';
  }
  return text.trim().toLowerCase().replace(/’/g, "'").replace(/\s+/g, ' ');
}

// Allows letters, spaces, hyphens, and apostrophes, such as "well-being" or "don't".
export function isValidWord(word) {
  return word.length <= MAX_WORD_LENGTH && /^\p{L}[\p{L}' -]*$/u.test(word);
}
