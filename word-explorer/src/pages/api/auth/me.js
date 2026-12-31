import { getCurrentUser } from '../../../controllers/authController.js';
import { createHandler } from '../../../lib/apiHandler.js';
import { requireAuth } from '../../../lib/requireAuth.js';

export default createHandler({ GET: requireAuth(getCurrentUser) });
