// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { getWordDetails } from '../../src/services/wordService.js';

const dictionaryEntries = [
  {
    word: 'happy',
    phonetics: [{ audio: '' }, { text: '/ˈhæpi/', audio: 'https://example.com/happy.mp3' }],
    meanings: [
      { partOfSpeech: 'noun', definitions: [{ definition: 'A happy event.' }], synonyms: [] },
      { partOfSpeech: 'noun', definitions: [{ definition: 'Happy people.' }], synonyms: [] },
      {
        partOfSpeech: 'adjective',
        definitions: [{ definition: 'Feeling pleasure.', example: 'I feel happy.' }],
        synonyms: ['glad'],
      },
    ],
    sourceUrls: ['https://en.wiktionary.org/wiki/happy'],
  },
];

// Fake answers, so tests are fast and do not depend on the real APIs
let dictionaryStatus;
let datamuseStatus;

function reply(status, data) {
  return { ok: status === 200, status, json: async () => data };
}

function fakeFetch(url) {
  if (url.includes('dictionaryapi.dev')) {
    return Promise.resolve(reply(dictionaryStatus, dictionaryEntries));
  }
  const params = new URL(url).searchParams;
  let words = [{ word: 'glad' }, { word: 'at peace' }, { word: 'joyful' }]; // synonyms and related words
  if (params.has('sp')) {
    words = [{ word: 'happy', numSyllables: 2, tags: ['f:49.009'] }];
  } else if (params.has('rel_rhy')) {
    words = [{ word: 'snappy' }];
  }
  return Promise.resolve(reply(datamuseStatus, words));
}

describe('getWordDetails', () => {
  beforeEach(() => {
    dictionaryStatus = 200;
    datamuseStatus = 200;
    vi.stubGlobal('fetch', vi.fn(fakeFetch));
    vi.spyOn(console, 'error').mockImplementation(() => {}); // keep the test output clean
  });

  it('combines both APIs into one result', async () => {
    const details = await getWordDetails('happy');

    expect(details).toMatchObject({
      word: 'happy',
      phonetic: '/ˈhæpi/',
      audioUrl: 'https://example.com/happy.mp3',
      synonyms: ['glad', 'joyful'], // "glad" came from both APIs but appears once. "at peace" is a phrase.
      rhymes: ['snappy'],
      syllables: 2,
      frequencyPerMillion: 49.009,
      unavailable: [],
    });
    expect(details.meanings.map((item) => item.partOfSpeech)).toEqual(['noun', 'adjective']);
    expect(details.meanings[0].definitions).toHaveLength(2);
  });

  it('still returns definitions when Datamuse fails', async () => {
    datamuseStatus = 500;
    const details = await getWordDetails('happy');
    expect(details.meanings).toHaveLength(2);
    expect(details.unavailable).toEqual(['related words']);
  });

  it('still returns related words when the dictionary fails', async () => {
    dictionaryStatus = 500;
    const details = await getWordDetails('happy');
    expect(details.rhymes).toEqual(['snappy']);
    expect(details.unavailable).toEqual(['definitions']);
  });

  it('gives a 404 error for an unknown word', async () => {
    dictionaryStatus = 404;
    await expect(getWordDetails('zzxqy')).rejects.toMatchObject({ status: 404 });
  });

  it('gives a 502 error when both APIs fail', async () => {
    dictionaryStatus = 500;
    datamuseStatus = 500;
    await expect(getWordDetails('happy')).rejects.toMatchObject({ status: 502 });
  });
});
