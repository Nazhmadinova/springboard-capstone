import jwt from 'jsonwebtoken';

const COOKIE_NAME = 'token';
const ONE_DAY_IN_SECONDS = 60 * 60 * 24;

function getSecret() {
  if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET is missing. Add it to .env.local');
  }
  return process.env.JWT_SECRET;
}

function buildCookie(value, maxAge) {
  // HttpOnly: browser JavaScript cannot read the cookie.
  // SameSite=Lax: other websites cannot send it with their POST requests.
  // Secure: only sent over HTTPS (turned on in production).
  const secure = process.env.NODE_ENV === 'production' ? '; Secure' : '';
  return `${COOKIE_NAME}=${value}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}${secure}`;
}

export function startSession(res, userId) {
  const token = jwt.sign({ userId: String(userId) }, getSecret(), { expiresIn: ONE_DAY_IN_SECONDS });
  res.setHeader('Set-Cookie', buildCookie(token, ONE_DAY_IN_SECONDS));
}

export function endSession(res) {
  res.setHeader('Set-Cookie', buildCookie('', 0));
}

// Returns the logged-in user's id, or null if the token is missing, invalid, or expired.
export function getSessionUserId(req) {
  const token = req.cookies?.[COOKIE_NAME];
  const secret = getSecret();
  if (!token) {
    return null;
  }
  try {
    return jwt.verify(token, secret).userId;
  } catch {
    return null;
  }
}
