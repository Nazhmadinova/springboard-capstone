import { useRouter } from 'next/router';
import { useState } from 'react';
import { isValidWord, normalizeWord } from '../../utils/normalizeWord.js';
import styles from './SearchBar.module.css';

export default function SearchBar() {
  const [text, setText] = useState('');
  const [error, setError] = useState('');
  const router = useRouter();

  function handleSubmit(event) {
    event.preventDefault();

    const word = normalizeWord(text);
    if (!isValidWord(word)) {
      setError('Enter an English word, such as "happy".');
      return;
    }
    setError('');
    router.push(`/words/${encodeURIComponent(word)}`);
  }

  return (
    <form role="search" onSubmit={handleSubmit}>
      <label htmlFor="word-search" className={styles.label}>
        Search for a word
      </label>
      <div className={styles.row}>
        <input
          id="word-search"
          type="search"
          value={text}
          onChange={(event) => setText(event.target.value)}
          placeholder="Try happy"
          autoComplete="off"
          autoCapitalize="none"
        />
        <button type="submit">Search</button>
      </div>
      {error && (
        <p role="alert" className={styles.error}>
          {error}
        </p>
      )}
    </form>
  );
}
