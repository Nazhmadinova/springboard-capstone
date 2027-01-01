import { getWordDetails } from '../services/wordService.js';
import { isValidWord, normalizeWord } from '../utils/normalizeWord.js';

// GET /api/words/:word
export async function getWord(req, res) {
  const word = normalizeWord(req.query.word);
  if (!isValidWord(word)) {
    return res.status(400).json({
      message: 'Enter a word using only letters, spaces, hyphens, or apostrophes (50 characters or fewer)',
    });
  }

  const details = await getWordDetails(word);
  res.status(200).json(details);
}
