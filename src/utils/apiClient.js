// All requests from the browser to our own API go through this file.
async function request(path, { method = 'GET', body } = {}) {
  let response;
  try {
    response = await fetch(`/api${path}`, {
      method,
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error('Could not reach the server. Check your internet connection.');
  }

  if (response.status === 204) {
    return null;
  }

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const err = new Error(data.message || 'Something went wrong. Please try again.');
    err.status = response.status;
    throw err;
  }
  return data;
}

export const signup = (values) => request('/auth/signup', { method: 'POST', body: values });
export const login = (values) => request('/auth/login', { method: 'POST', body: values });
export const logout = () => request('/auth/logout', { method: 'POST' });
export const getCurrentUser = () => request('/auth/me');

export const getWord = (word) => request(`/words/${encodeURIComponent(word)}`);

export const getSavedWords = (search = '') =>
  request(`/saved-words?search=${encodeURIComponent(search)}`);
export const saveWord = (values) => request('/saved-words', { method: 'POST', body: values });
export const updateNotes = (id, notes) =>
  request(`/saved-words/${id}`, { method: 'PATCH', body: { notes } });
export const deleteSavedWord = (id) => request(`/saved-words/${id}`, { method: 'DELETE' });
