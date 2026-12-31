import mongoose from 'mongoose';
import { MAX_NOTE_LENGTH } from '../utils/noteLimit.js';

const savedWordSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    word: { type: String, required: [true, 'Word is required'], trim: true, maxlength: 50 },
    // Lowercase version of the word, used for searching and for finding duplicates
    normalizedWord: { type: String, required: true },
    partOfSpeech: { type: String, default: '', trim: true, maxlength: 50 },
    definition: { type: String, default: '', trim: true, maxlength: 1000 },
    notes: {
      type: String,
      default: '',
      trim: true,
      maxlength: [MAX_NOTE_LENGTH, `Notes must be ${MAX_NOTE_LENGTH} characters or fewer`],
    },
  },
  { timestamps: { createdAt: 'createdAt', updatedAt: 'editedAt' } }
);

// One user cannot save the same word twice, but two users can save the same word.
savedWordSchema.index({ userId: 1, normalizedWord: 1 }, { unique: true });

export default mongoose.models.SavedWord || mongoose.model('SavedWord', savedWordSchema);
