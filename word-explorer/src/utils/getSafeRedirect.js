// After login we send the user back to the page in "?next=...".
// Only paths inside our own site are allowed, so a bad link cannot send users elsewhere.
export function getSafeRedirect(next) {
  const isLocalPath = typeof next === 'string' && /^\/(?![/\\])[^\\\s]*$/.test(next);
  return isLocalPath ? next : '/vocabulary';
}
