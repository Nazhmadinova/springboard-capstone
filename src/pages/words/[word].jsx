import Head from 'next/head';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import SearchBar from '../../components/SearchBar/SearchBar.jsx';
import StatusMessage from '../../components/StatusMessage/StatusMessage.jsx';
import WordDetails from '../../components/WordDetails/WordDetails.jsx';
import { getWord } from '../../utils/apiClient.js';

function WordResult({ word }) {
  const [details, setDetails] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let ignore = false; // becomes true if the user leaves before the data arrives

    getWord(word)
      .then((data) => !ignore && setDetails(data))
      .catch((err) => !ignore && setError(err.message));

    return () => {
      ignore = true;
    };
  }, [word]);

  if (error) {
    return <StatusMessage type="error">{error}</StatusMessage>;
  }
  if (!details) {
    return <StatusMessage>Looking up “{word}”...</StatusMessage>;
  }
  return <WordDetails details={details} />;
}

export default function WordPage() {
  const router = useRouter();
  const { word } = router.query; // undefined for a moment while the page loads

  return (
    <>
      <Head>
        <title>{word ? `${word} | Word Explorer` : 'Word Explorer'}</title>
      </Head>
      <SearchBar />
      {/* A new key makes React start fresh for each word, so old results never stay on screen */}
      {word && <WordResult key={word} word={word} />}
    </>
  );
}
