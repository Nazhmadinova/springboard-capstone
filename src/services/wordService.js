// Gets word data from two free APIs and combines it into one simple object.
const DICTIONARY_URL = 'https://api.dictionaryapi.dev/api/v2/entries/en';
const DATAMUSE_URL = 'https://api.datamuse.com/words';

const TIMEOUT_MS = 6000;
const MAX_DEFINITIONS = 4;
const MAX_RELATED = 12; // how many words we show in each list
const MAX_DATAMUSE_RESULTS = 30; // ask for more, because some are removed later

function createError(status, message) {
  const err = new Error(message);
  err.status = status;
  return err;
}

async function fetchJson(url) {
  const response = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT_MS) });
  if (!response.ok) {
    throw createError(response.status, `Request failed with status ${response.status}`);
  }
  return response.json();
}

// The API can list the same part of speech several times, so we group them.
function groupMeanings(entries) {
  const groups = new Map();
  for (const meaning of entries.flatMap((entry) => entry.meanings || [])) {
    const definitions = groups.get(meaning.partOfSpeech) || [];
    for (const { definition, example } of meaning.definitions) {
      if (definitions.length < MAX_DEFINITIONS) {
        definitions.push({ definition, example: example || '' });
      }
    }
    groups.set(meaning.partOfSpeech, definitions);
  }
  return [...groups].map(([partOfSpeech, definitions]) => ({ partOfSpeech, definitions }));
}

// Returns null when the dictionary does not know the word.
async function getDictionaryData(word) {
  let entries;
  try {
    entries = await fetchJson(`${DICTIONARY_URL}/${encodeURIComponent(word)}`);
  } catch (err) {
    if (err.status === 404) {
      return null;
    }
    throw err;
  }

  const phonetics = entries.flatMap((entry) => entry.phonetics || []);
  const audioUrl = phonetics.find((item) => item.audio)?.audio || '';

  return {
    word: entries[0].word,
    phonetic: entries[0].phonetic || phonetics.find((item) => item.text)?.text || '',
    audioUrl: audioUrl.startsWith('//') ? `https:${audioUrl}` : audioUrl,
    meanings: groupMeanings(entries),
    synonyms: entries.flatMap((entry) => (entry.meanings || []).flatMap((item) => item.synonyms || [])),
    sourceUrl: entries[0].sourceUrls?.[0] || '',
  };
}

function searchDatamuse(params) {
  const query = new URLSearchParams(params);
  // Datamuse requires a key from February 1, 2027. Its website does not say yet how to
  // send the key, so check the instructions you receive and change this name if needed.
  if (process.env.DATAMUSE_API_KEY) {
    query.set('key', process.env.DATAMUSE_API_KEY);
  }
  return fetchJson(`${DATAMUSE_URL}?${query}`);
}

async function getDatamuseData(word) {
  const [exactMatches, synonyms, rhymes, related] = await Promise.all([
    searchDatamuse({ sp: word, md: 'sf', max: 1 }), // s = syllables, f = frequency
    searchDatamuse({ rel_syn: word, max: MAX_DATAMUSE_RESULTS }),
    searchDatamuse({ rel_rhy: word, max: MAX_DATAMUSE_RESULTS }),
    searchDatamuse({ ml: word, max: MAX_DATAMUSE_RESULTS }), // ml = "means like"
  ]);

  const match = exactMatches.find((item) => item.word.toLowerCase() === word);
  const frequencyTag = match?.tags?.find((tag) => tag.startsWith('f:'));
  const getWords = (list) => list.map((item) => item.word);

  return {
    syllables: match?.numSyllables ?? null,
    // How many times the word appears in every one million words of text
    frequencyPerMillion: frequencyTag ? Number(frequencyTag.slice(2)) : null,
    synonyms: getWords(synonyms),
    rhymes: getWords(rhymes),
    relatedWords: getWords(related),
  };
}

// Removes duplicates, words we already show, and phrases such as "at peace".
// The dictionary often has no page for phrases, so clicking them would show "not found".
function cleanWordList(words, wordsToSkip = []) {
  return [...new Set(words)]
    .filter((item) => !item.includes(' ') && !wordsToSkip.includes(item))
    .slice(0, MAX_RELATED);
}

export async function getWordDetails(word) {
  // allSettled waits for both, even if one fails. This lets us show partial results.
  const [dictionaryResult, datamuseResult] = await Promise.allSettled([
    getDictionaryData(word),
    getDatamuseData(word),
  ]);

  const dictionaryFailed = dictionaryResult.status === 'rejected';
  const datamuseFailed = datamuseResult.status === 'rejected';
  // Show the real reason in the terminal, because the user only sees a short message
  for (const result of [dictionaryResult, datamuseResult]) {
    if (result.status === 'rejected') {
      const { message, cause } = result.reason;
      console.error('Word API error:', message, cause?.code || '');
    }
  }

  const dictionary = dictionaryResult.value;
  const datamuse = datamuseResult.value;

  // The dictionary answered and does not have this word
  if (!dictionaryFailed && !dictionary) {
    throw createError(404, `We could not find "${word}". Check the spelling and try again.`);
  }

  // No dictionary, and nothing useful from Datamuse either
  const datamuseHasData = datamuse && (datamuse.synonyms.length > 0 || datamuse.relatedWords.length > 0);
  if (dictionaryFailed && !datamuseHasData) {
    throw createError(502, 'The word services are not available right now. Please try again later.');
  }

  const synonyms = cleanWordList(
    [...(dictionary?.synonyms || []), ...(datamuse?.synonyms || [])],
    [word]
  );

  return {
    word: dictionary?.word || word,
    phonetic: dictionary?.phonetic || '',
    audioUrl: dictionary?.audioUrl || '',
    meanings: dictionary?.meanings || [],
    synonyms,
    rhymes: cleanWordList(datamuse?.rhymes || [], [word]),
    relatedWords: cleanWordList(datamuse?.relatedWords || [], [word, ...synonyms]),
    syllables: datamuse?.syllables ?? null,
    frequencyPerMillion: datamuse?.frequencyPerMillion ?? null,
    sourceUrl: dictionary?.sourceUrl || '',
    unavailable: [
      ...(dictionaryFailed ? ['definitions'] : []),
      ...(datamuseFailed ? ['related words'] : []),
    ],
  };
}
