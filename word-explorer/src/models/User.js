import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: [true, 'Username is required'],
      trim: true,
      minlength: [3, 'Username must be at least 3 characters'],
      maxlength: [30, 'Username must be 30 characters or fewer'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      trim: true,
      lowercase: true,
      maxlength: [254, 'Email is too long'],
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Enter a valid email address'],
    },
    // Stores the bcrypt hash, never the plain password.
    // select: false means it is not returned unless we ask for it.
    passwordHash: { type: String, required: true, select: false },
  },
  { timestamps: { createdAt: 'createdAt', updatedAt: 'editedAt' } }
);

// Reuse the model if it already exists, because Next.js can load this file more than once.
export default mongoose.models.User || mongoose.model('User', userSchema);
