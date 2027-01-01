import { useState } from 'react';
import { isNoteTooLong } from '../../utils/noteLimit.js';
import NoteField from '../NoteField/NoteField.jsx';
import styles from './NoteEditor.module.css';

export default function NoteEditor({ word, notes, onSave }) {
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState(notes);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');

  function handleEdit() {
    setDraft(notes);
    setError('');
    setIsEditing(true);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setIsSaving(true);
    setError('');
    try {
      await onSave(draft);
      setIsEditing(false);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsSaving(false);
    }
  }

  if (!isEditing) {
    return (
      <div className={styles.view}>
        <p className={styles.notes}>{notes || 'No notes yet.'}</p>
        <button type="button" onClick={handleEdit} aria-label={`Edit note for ${word}`}>
          Edit note
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit}>
      <NoteField label={`Note for ${word}`} value={draft} onChange={setDraft} />
      {error && (
        <p role="alert" className={styles.error}>
          {error}
        </p>
      )}
      <div className={styles.buttons}>
        <button type="submit" disabled={isSaving || isNoteTooLong(draft)}>
          {isSaving ? 'Saving...' : 'Save note'}
        </button>
        <button type="button" onClick={() => setIsEditing(false)} disabled={isSaving}>
          Cancel
        </button>
      </div>
    </form>
  );
}
