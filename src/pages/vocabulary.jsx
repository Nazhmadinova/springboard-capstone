import Head from 'next/head';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import SavedWordList from '../components/SavedWordList/SavedWordList.jsx';
import StatusMessage from '../components/StatusMessage/StatusMessage.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { deleteSavedWord, getSavedWords, updateNotes } from '../utils/apiClient.js';

const SEARCH_DELAY_MS = 300;

export default function VocabularyPage() {
  const { user, isLoading } = useAuth();
  const [savedWords, setSavedWords] = useState(null); // null means not loaded yet
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');
  const router = useRouter();

  // Visitors who are not logged in go to the login page.
  // The API also checks this, so private data is safe even without this redirect.
  useEffect(() => {
    if (!isLoading && !user) {
      router.replace('/login?next=/vocabulary');
    }
  }, [isLoading, user, router]);

  // Load the words, and load them again when the search text changes.
  // The short delay avoids sending a request for every letter typed.
  useEffect(() => {
    if (!user) {
      return undefined;
    }

    let ignore = false;
    const timer = setTimeout(async () => {
      try {
        const data = await getSavedWords(search);
        if (!ignore) {
          setSavedWords(data.savedWords);
          setError('');
        }
      } catch (err) {
        if (!ignore) {
          setError(err.message);
        }
      }
    }, search ? SEARCH_DELAY_MS : 0);

    return () => {
      ignore = true;
      clearTimeout(timer);
    };
  }, [user, search]);

  async function handleUpdateNotes(id, notes) {
    const data = await updateNotes(id, notes);
    setSavedWords((current) => current.map((item) => (item._id === id ? data.savedWord : item)));
  }

  async function handleDelete(id) {
    await deleteSavedWord(id);
    setSavedWords((current) => current.filter((item) => item._id !== id));
  }

  if (!user) {
    return <StatusMessage>Checking your account...</StatusMessage>;
  }

  return (
    <>
      <Head>
        <title>My Vocabulary | Word Explorer</title>
      </Head>
      <h1>My Vocabulary</h1>

      <label htmlFor="saved-word-search">Search your saved words</label>
      <input
        id="saved-word-search"
        type="search"
        value={search}
        onChange={(event) => setSearch(event.target.value)}
      />

      {error && <StatusMessage type="error">{error}</StatusMessage>}
      {!savedWords && !error && <StatusMessage>Loading your words...</StatusMessage>}
      {savedWords?.length === 0 && (
        <StatusMessage>
          {search
            ? 'No saved words match your search.'
            : 'You have no saved words yet. Search for a word and save it.'}
        </StatusMessage>
      )}
      {savedWords?.length > 0 && (
        <SavedWordList
          savedWords={savedWords}
          onUpdateNotes={handleUpdateNotes}
          onDelete={handleDelete}
        />
      )}
    </>
  );
}
