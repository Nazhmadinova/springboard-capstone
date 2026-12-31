// Counts are kept in memory, so they reset when the server restarts.
// That is enough for one small server.
function getIpAddress(req) {
  // Hosting platforms put the visitor's address in this header
  const forwardedFor = req.headers['x-forwarded-for'];
  return forwardedFor?.split(',')[0].trim() || req.socket?.remoteAddress || 'unknown';
}

// Middleware: allows "limit" requests from one IP address in each time window.
export function rateLimit({ limit, windowMs }, controller) {
  const visitors = new Map();

  return async function checkRateLimit(req, res) {
    const now = Date.now();

    // Forget visitors whose time window has ended
    for (const [ip, visitor] of visitors) {
      if (visitor.resetAt <= now) {
        visitors.delete(ip);
      }
    }

    const ip = getIpAddress(req);
    const visitor = visitors.get(ip) || { count: 0, resetAt: now + windowMs };
    visitor.count += 1;
    visitors.set(ip, visitor);

    if (visitor.count > limit) {
      res.setHeader('Retry-After', Math.ceil((visitor.resetAt - now) / 1000));
      return res.status(429).json({ message: 'Too many requests. Please try again later.' });
    }
    return controller(req, res);
  };
}
