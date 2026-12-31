// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createHandler } from '../../src/lib/apiHandler.js';
import { rateLimit } from '../../src/lib/rateLimit.js';
import { requireAuth } from '../../src/lib/requireAuth.js';
import { startSession } from '../../src/lib/session.js';
import { callApi, getToken } from '../helpers/callApi.js';

const noDatabase = { useDatabase: false };
const sayHello = (req, res) => res.status(200).json({ userId: req.userId });

describe('API middleware', () => {
  beforeEach(() => {
    vi.stubEnv('JWT_SECRET', 'secret-used-only-in-tests');
    return () => vi.unstubAllEnvs();
  });

  it('returns 405 for a method the route does not support', async () => {
    const handler = createHandler({ GET: sayHello }, noDatabase);
    const result = await callApi(handler, { method: 'DELETE' });
    expect(result.status).toBe(405);
  });

  it('hides the details of unexpected errors', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const handler = createHandler({ GET: () => { throw new Error('private details'); } }, noDatabase);
    const result = await callApi(handler);
    expect(result.status).toBe(500);
    expect(result.body.message).not.toContain('private details');
  });

  it('requireAuth blocks missing and invalid tokens', async () => {
    const handler = createHandler({ GET: requireAuth(sayHello) }, noDatabase);
    expect((await callApi(handler)).status).toBe(401);
    expect((await callApi(handler, { token: 'not-a-real-token' })).status).toBe(401);
  });

  it('requireAuth accepts a valid token', async () => {
    const login = createHandler(
      { POST: (req, res) => { startSession(res, 'user-1'); res.status(204).end(); } },
      noDatabase
    );
    const token = getToken(await callApi(login, { method: 'POST' }));

    const handler = createHandler({ GET: requireAuth(sayHello) }, noDatabase);
    const result = await callApi(handler, { token });
    expect(result.body).toEqual({ userId: 'user-1' });
  });

  it('rateLimit returns 429 after too many requests', async () => {
    const handler = createHandler(
      { GET: rateLimit({ limit: 2, windowMs: 60000 }, sayHello) },
      noDatabase
    );
    await callApi(handler);
    expect((await callApi(handler)).status).toBe(200);
    expect((await callApi(handler)).status).toBe(429);
  });
});
