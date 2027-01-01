import { logout } from '../../../controllers/authController.js';
import { createHandler } from '../../../lib/apiHandler.js';

export default createHandler({ POST: logout }, { useDatabase: false });
