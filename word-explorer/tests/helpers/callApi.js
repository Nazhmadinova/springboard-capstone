// Calls an API route directly, without starting a server.
// It builds small fake versions of the req and res objects that Next.js provides.
export async function callApi(handler, { method = 'GET', query = {}, body, token } = {}) {
  const req = { method, query, body, headers: {}, cookies: token ? { token } : {} };
  const result = { status: 200, body: undefined, headers: {} };

  const res = {
    setHeader(name, value) {
      result.headers[name] = value;
    },
    status(code) {
      result.status = code;
      return res;
    },
    json(data) {
      result.body = JSON.parse(JSON.stringify(data)); // same conversion as a real response
    },
    end() {},
  };

  await handler(req, res);
  return result;
}

// Reads the login token from the Set-Cookie header
export function getToken(result) {
  return result.headers['Set-Cookie'].match(/^token=([^;]*)/)[1];
}
