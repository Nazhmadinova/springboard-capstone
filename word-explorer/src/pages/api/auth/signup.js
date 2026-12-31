import { signup } from '../../../controllers/authController.js';
import { createHandler } from '../../../lib/apiHandler.js';
import { rateLimit } from '../../../lib/rateLimit.js';

const FIFTEEN_MINUTES = 15 * 60 * 1000;

export default createHandler({
  POST: rateLimit({ limit: 10, windowMs: FIFTEEN_MINUTES }, signup),
});
