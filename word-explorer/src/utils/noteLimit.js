// Used by the form and the database model, so both always have the same limit
export const MAX_NOTE_LENGTH = 500;

export function isNoteTooLong(note) {
  return note.trim().length > MAX_NOTE_LENGTH;
}
