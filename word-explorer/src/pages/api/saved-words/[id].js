import { deleteSavedWord, updateSavedWord } from '../../../controllers/savedWordController.js';
import { createHandler } from '../../../lib/apiHandler.js';
import { requireAuth } from '../../../lib/requireAuth.js';

export default createHandler({
  PATCH: requireAuth(updateSavedWord),
  DELETE: requireAuth(deleteSavedWord),
});
