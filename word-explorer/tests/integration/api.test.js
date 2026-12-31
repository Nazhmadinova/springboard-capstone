// @vitest-environment node
// Tests the real API code with a real MongoDB database.
// It uses your cluster, but a separate database called "word-explorer-integration-test".
import mongoose from 'mongoose';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { connectDB } from '../../src/lib/db.js';
import SavedWord from '../../src/models/SavedWord.js';
import User from '../../src/models/User.js';
import loginRoute from '../../src/pages/api/auth/login.js';
import meRoute from '../../src/pages/api/auth/me.js';
import signupRoute from '../../src/pages/api/auth/signup.js';
import savedWordRoute from '../../src/pages/api/saved-words/[id].js';
import savedWordsRoute from '../../src/pages/api/saved-words/index.js';
import { callApi, getToken } from '../helpers/callApi.js';

const PASSWORD = 'secret-password';
const runId = Date.now(); // makes the emails different in every test run
const anaEmail = `ana-${runId}@example.com`;
const benEmail = `ben-${runId}@example.com`;

const signup = (username, email) =>
  callApi(signupRoute, { method: 'POST', body: { username, email, password: PASSWORD } });
const save = (token, body) => callApi(savedWordsRoute, { method: 'POST', token, body });

describe('Word Explorer API', () => {
  let anaToken;
  let benToken;
  let savedWordId;

  beforeAll(async () => {
    process.loadEnvFile('.env.local');
    process.env.DB_NAME = 'word-explorer-integration-test'; // never use the real database in tests
    await connectDB();
    await Promise.all([User.init(), SavedWord.init()]); // wait for the unique indexes

    anaToken = getToken(await signup('ana', anaEmail));
    benToken = getToken(await signup('ben', benEmail));
  }, 30000);

  afterAll(async () => {
    // Delete only what this test run created
    const users = await User.find({ email: { $in: [anaEmail, benEmail] } });
    await SavedWord.deleteMany({ userId: { $in: users.map((user) => user._id) } });
    await User.deleteMany({ email: { $in: [anaEmail, benEmail] } });
    await mongoose.disconnect();
  });

  it('does not allow two accounts with the same email', async () => {
    const result = await signup('ana2', anaEmail.toUpperCase());
    expect(result.status).toBe(409);
  });

  it('logs in with the right password only', async () => {
    const login = (password) =>
      callApi(loginRoute, { method: 'POST', body: { email: anaEmail, password } });
    expect((await login('wrong-password')).status).toBe(401);

    const result = await login(PASSWORD);
    expect(result.status).toBe(200);
    expect(JSON.stringify(result.body)).not.toContain('passwordHash');
  });

  it('returns the logged-in user', async () => {
    const result = await callApi(meRoute, { token: anaToken });
    expect(result.body.user.email).toBe(anaEmail);
  });

  it('requires login for saved words', async () => {
    expect((await callApi(savedWordsRoute)).status).toBe(401);
  });

  it('saves a word once per user', async () => {
    const result = await save(anaToken, { word: 'Happy', definition: 'Feeling pleasure.' });
    expect(result.status).toBe(201);
    savedWordId = result.body.savedWord._id;

    expect((await save(anaToken, { word: 'happy' })).status).toBe(409);
    expect((await save(benToken, { word: 'happy' })).status).toBe(201);
  });

  it('searches saved words', async () => {
    const search = (text) => callApi(savedWordsRoute, { token: anaToken, query: { search: text } });
    expect((await search('HAP')).body.savedWords).toHaveLength(1);
    expect((await search('xyz')).body.savedWords).toHaveLength(0);
  });

  it("does not let a user change or delete another user's word", async () => {
    const request = { token: benToken, query: { id: savedWordId } };
    const update = await callApi(savedWordRoute, { ...request, method: 'PATCH', body: { notes: 'Hi' } });
    const remove = await callApi(savedWordRoute, { ...request, method: 'DELETE' });
    expect(update.status).toBe(404);
    expect(remove.status).toBe(404);
  });

  it('edits notes and deletes a word', async () => {
    const request = { token: anaToken, query: { id: savedWordId } };
    const update = await callApi(savedWordRoute, {
      ...request,
      method: 'PATCH',
      body: { notes: 'My favorite word' },
    });
    expect(update.body.savedWord.notes).toBe('My favorite word');
    expect((await callApi(savedWordRoute, { ...request, method: 'DELETE' })).status).toBe(204);
  });
});
