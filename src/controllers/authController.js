import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import { endSession, startSession } from '../lib/session.js';

const MIN_PASSWORD_LENGTH = 8;
const SALT_ROUNDS = 10;
const MAX_PASSWORD_BYTES = 72; // bcrypt ignores everything after 72 bytes

// Choose exactly what the browser receives. The password hash is never included.
function toPublicUser(user) {
  return { id: user._id, username: user.username, email: user.email };
}

// POST /api/auth/signup
export async function signup(req, res) {
  const { username, email, password } = req.body || {};

  if (typeof username !== 'string' || typeof email !== 'string' || typeof password !== 'string') {
    return res.status(400).json({ message: 'Username, email, and password are required' });
  }
  if (password.length < MIN_PASSWORD_LENGTH) {
    return res.status(400).json({ message: `Password must be at least ${MIN_PASSWORD_LENGTH} characters` });
  }
  if (Buffer.byteLength(password) > MAX_PASSWORD_BYTES) {
    return res.status(400).json({ message: 'Password is too long' });
  }

  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
  // The model checks the username and email. A repeated email becomes a 409 in apiHandler.js.
  const user = await User.create({ username, email, passwordHash });

  startSession(res, user._id);
  res.status(201).json({ user: toPublicUser(user) });
}

// POST /api/auth/login
export async function login(req, res) {
  const { email, password } = req.body || {};

  if (typeof email !== 'string' || typeof password !== 'string' || !email.trim() || !password) {
    return res.status(400).json({ message: 'Email and password are required' });
  }

  // We ask for the hash here, because select: false hides it by default
  const user = await User.findOne({ email: email.trim().toLowerCase() }).select('+passwordHash');
  const passwordMatches = user && (await bcrypt.compare(password, user.passwordHash));
  if (!passwordMatches) {
    // Same message for both cases, so nobody can find out which emails have accounts
    return res.status(401).json({ message: 'Wrong email or password' });
  }

  startSession(res, user._id);
  res.status(200).json({ user: toPublicUser(user) });
}

// POST /api/auth/logout
export async function logout(req, res) {
  endSession(res);
  res.status(204).end();
}

// GET /api/auth/me
export async function getCurrentUser(req, res) {
  const user = await User.findById(req.userId);
  if (!user) {
    return res.status(401).json({ message: 'Please log in first' });
  }
  res.status(200).json({ user: toPublicUser(user) });
}
