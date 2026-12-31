import { useRouter } from 'next/router';
import { useState } from 'react';
import { useAuth } from '../../context/AuthContext.jsx';
import { getSavedWords, saveWord } from '../../utils/apiClient.js';
import { normalizeWord } from '../../utils/normalizeWord.js';
import { isNoteTooLong } from '../../utils/noteLimit.js';
import NoteField from '../NoteField/NoteField.jsx';
import styles from './SaveButton.module.css';

export default function SaveButton({ word, partOfSpeech, definition }) {
  const { user, isLoading } = useAuth();
  const [status, setStatus] = useState('idle'); // idle, checking, editing, saving, or saved
  const [notes, setNotes] = useState('');
  const [message, setMessage] = useState('');
  const router = useRouter();

  function goToLogin() {
    // Remember this page, so the user comes back to the same word after logging in
    const wordPage = `/words/${encodeURIComponent(word)}`;
    router.push(`/login?next=${encodeURIComponent(wordPage)}`);
  }

  function handleError(err, nextStatus) {
    if (err.status === 401) {
      goToLogin(); // the login expired
      return;
    }
    setStatus(err.status === 409 ? 'saved' : nextStatus); // 409 means it was saved before
    setMessage(err.message);
  }

  async function handleOpen() {
    if (!user) {
      goToLogin();
      return;
    }

    setStatus('checking');
    setMessage('');
    try {
      // Check first, so nobody writes a note for a word they already saved
      const { savedWords } = await getSavedWords(word);
      const isSaved = savedWords.some((item) => item.normalizedWord === normalizeWord(word));
      setStatus(isSaved ? 'saved' : 'editing');
      setMessage(isSaved ? 'This word is already in your vocabulary.' : '');
    } catch (err) {
      handleError(err, 'idle');
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setStatus('saving');
    setMessage('');
    try {
      await saveWord({ word, partOfSpeech, definition, notes });
      setStatus('saved');
      setMessage('Added to My Vocabulary.');
    } catch (err) {
      handleError(err, 'editing'); // keep the form open, so the note is not lost
    }
  }

  if (status === 'editing' || status === 'saving') {
    const isSaving = status === 'saving';
    return (
      <form onSubmit={handleSubmit} className={styles.form}>
        <NoteField
          label="Add a note (optional)"
          value={notes}
          onChange={setNotes}
          placeholder="For example, where you found this word"
        />
        {message && (
          <p role="alert" className={styles.error}>
            {message}
          </p>
        )}
        <div className={styles.buttons}>
          <button type="submit" disabled={isSaving || isNoteTooLong(notes)}>
            {isSaving ? 'Saving...' : 'Save to My Vocabulary'}
          </button>
          <button
            type="button"
            className={styles.cancel}
            onClick={() => setStatus('idle')}
            disabled={isSaving}
          >
            Cancel
          </button>
        </div>
      </form>
    );
  }

  return (
    <div className={styles.wrapper}>
      <button type="button" onClick={handleOpen} disabled={isLoading || status !== 'idle'}>
        {status === 'saved' ? 'Saved' : 'Save word'}
      </button>
      <span role="status">{message}</span>
    </div>
  );
}
