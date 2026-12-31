import { getSessionUserId } from './session.js';

// Middleware: only runs the controller if the user is logged in, and sets req.userId.
export function requireAuth(controller) {
  return async function checkAuth(req, res) {
    const userId = getSessionUserId(req);
    if (!userId) {
      return res.status(401).json({ message: 'Please log in first' });
    }
    req.userId = userId;
    return controller(req, res);
  };
}
