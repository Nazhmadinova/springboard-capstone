import Link from 'next/link';
import { useState } from 'react';
import ConfirmDialog from '../ConfirmDialog/ConfirmDialog.jsx';
import NoteEditor from '../NoteEditor/NoteEditor.jsx';
import styles from './SavedWordCard.module.css';

export default function SavedWordCard({ savedWord, onUpdateNotes, onDelete }) {
  const [isConfirming, setIsConfirming] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState('');

  async function handleDelete() {
    setIsConfirming(false);
    setIsDeleting(true);
    setError('');
    try {
      await onDelete(savedWord._id);
    } catch (err) {
      setError(err.message);
      setIsDeleting(false);
    }
  }

  return (
    <li className={styles.card}>
      <div className={styles.top}>
        <h2 className={styles.word}>
          <Link href={`/words/${encodeURIComponent(savedWord.normalizedWord)}`}>{savedWord.word}</Link>
          {savedWord.partOfSpeech && (
            <span className={styles.partOfSpeech}>{savedWord.partOfSpeech}</span>
          )}
        </h2>
        <button
          type="button"
          className={styles.remove}
          onClick={() => setIsConfirming(true)}
          disabled={isDeleting}
          aria-label={`Remove ${savedWord.word}`}
        >
          {isDeleting ? 'Removing...' : 'Remove'}
        </button>
      </div>

      {savedWord.definition && <p>{savedWord.definition}</p>}
      {error && (
        <p role="alert" className={styles.error}>
          {error}
        </p>
      )}

      <NoteEditor
        word={savedWord.word}
        notes={savedWord.notes}
        onSave={(notes) => onUpdateNotes(savedWord._id, notes)}
      />

      {isConfirming && (
        <ConfirmDialog
          title={`Remove "${savedWord.word}"?`}
          message="The word and its notes will be deleted. This cannot be undone."
          confirmLabel="Remove"
          onConfirm={handleDelete}
          onCancel={() => setIsConfirming(false)}
        />
      )}
    </li>
  );
}
