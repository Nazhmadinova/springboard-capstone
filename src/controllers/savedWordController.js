import mongoose from 'mongoose';
import SavedWord from '../models/SavedWord.js';
import { isValidWord, normalizeWord } from '../utils/normalizeWord.js';

// Every query below includes userId, so users can only reach their own words.

// GET /api/saved-words?search=hap
export async function listSavedWords(req, res) {
  const filter = { userId: req.userId };

  const search = normalizeWord(req.query.search);
  if (search) {
    // Escape special characters so user input is treated as plain text
    const escapedSearch = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    filter.normalizedWord = { $regex: escapedSearch };
  }

  const savedWords = await SavedWord.find(filter).sort({ createdAt: -1 });
  res.status(200).json({ savedWords });
}

// POST /api/saved-words
export async function createSavedWord(req, res) {
  const { word, partOfSpeech = '', definition = '', notes = '' } = req.body || {};

  const normalizedWord = normalizeWord(word);
  if (!isValidWord(normalizedWord)) {
    return res.status(400).json({ message: 'A valid word is required' });
  }
  if ([partOfSpeech, definition, notes].some((value) => typeof value !== 'string')) {
    return res.status(400).json({ message: 'Part of speech, definition, and notes must be text' });
  }

  // Saving a word twice breaks the unique index, which becomes a 409 in apiHandler.js.
  const savedWord = await SavedWord.create({
    userId: req.userId,
    word,
    normalizedWord,
    partOfSpeech,
    definition: definition.slice(0, 1000),
    notes,
  });
  res.status(201).json({ savedWord });
}

// PATCH /api/saved-words/:id
export async function updateSavedWord(req, res) {
  const { id } = req.query;
  const { notes } = req.body || {};

  if (typeof notes !== 'string') {
    return res.status(400).json({ message: 'Notes must be text' });
  }
  if (!mongoose.isValidObjectId(id)) {
    return res.status(404).json({ message: 'Saved word not found' });
  }

  const savedWord = await SavedWord.findOneAndUpdate(
    { _id: id, userId: req.userId },
    { notes },
    { returnDocument: 'after', runValidators: true } // return the word after the update
  );
  if (!savedWord) {
    return res.status(404).json({ message: 'Saved word not found' });
  }
  res.status(200).json({ savedWord });
}

// DELETE /api/saved-words/:id
export async function deleteSavedWord(req, res) {
  const { id } = req.query;
  if (!mongoose.isValidObjectId(id)) {
    return res.status(404).json({ message: 'Saved word not found' });
  }

  const savedWord = await SavedWord.findOneAndDelete({ _id: id, userId: req.userId });
  if (!savedWord) {
    return res.status(404).json({ message: 'Saved word not found' });
  }
  res.status(204).end();
}
