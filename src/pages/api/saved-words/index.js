import { createSavedWord, listSavedWords } from '../../../controllers/savedWordController.js';
import { createHandler } from '../../../lib/apiHandler.js';
import { requireAuth } from '../../../lib/requireAuth.js';

export default createHandler({
  GET: requireAuth(listSavedWords),
  POST: requireAuth(createSavedWord),
});
