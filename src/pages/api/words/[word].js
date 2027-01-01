import { getWord } from '../../../controllers/wordController.js';
import { createHandler } from '../../../lib/apiHandler.js';
import { rateLimit } from '../../../lib/rateLimit.js';

const FIFTEEN_MINUTES = 15 * 60 * 1000;

export default createHandler(
  { GET: rateLimit({ limit: 100, windowMs: FIFTEEN_MINUTES }, getWord) },
  { useDatabase: false }
);
