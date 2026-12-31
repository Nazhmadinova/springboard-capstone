import { connectDB } from './db.js';

// Turns any error into JSON with the right status code.
function handleError(err, res) {
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({ message: messages.join(', ') });
  }

  // MongoDB duplicate key error, caused by one of our two unique indexes
  if (err.code === 11000) {
    const message = err.keyPattern?.email
      ? 'An account with this email already exists'
      : 'This word is already in your vocabulary';
    return res.status(409).json({ message });
  }

  // Next.js uses "statusCode" when the request body is not valid JSON
  const status = err.status || err.statusCode || 500;
  if (status === 500) {
    console.error(err); // details go to the server log, not to the user
    return res.status(500).json({ message: 'Something went wrong on the server' });
  }
  res.status(status).json({ message: err.message });
}

// Connects HTTP methods to controllers and handles their errors.
// Example: createHandler({ GET: listWords, POST: saveWord })
export function createHandler(controllers, { useDatabase = true } = {}) {
  return async function handler(req, res) {
    try {
      const controller = controllers[req.method];
      if (!controller) {
        res.setHeader('Allow', Object.keys(controllers).join(', '));
        return res.status(405).json({ message: `${req.method} is not allowed here` });
      }
      if (useDatabase) {
        await connectDB();
      }
      await controller(req, res);
    } catch (err) {
      handleError(err, res);
    }
  };
}
