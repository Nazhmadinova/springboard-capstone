import AudioButton from '../AudioButton/AudioButton.jsx';
import SaveButton from '../SaveButton/SaveButton.jsx';
import StatusMessage from '../StatusMessage/StatusMessage.jsx';
import WordList from '../WordList/WordList.jsx';
import styles from './WordDetails.module.css';

export default function WordDetails({ details }) {
  const firstMeaning = details.meanings[0];

  return (
    <article className={styles.card}>
      <h1 className={styles.word}>{details.word}</h1>

      <p className={styles.facts}>
        {details.phonetic && <span>{details.phonetic}</span>}
        {details.syllables !== null && (
          <span>
            {details.syllables} {details.syllables === 1 ? 'syllable' : 'syllables'}
          </span>
        )}
        {details.frequencyPerMillion !== null && (
          <span>Used about {details.frequencyPerMillion.toFixed(1)} times per million words</span>
        )}
      </p>

      <div className={styles.actions}>
        <AudioButton audioUrl={details.audioUrl} word={details.word} />
        <SaveButton
          word={details.word}
          partOfSpeech={firstMeaning?.partOfSpeech || ''}
          definition={firstMeaning?.definitions[0]?.definition || ''}
        />
      </div>

      {details.unavailable.length > 0 && (
        <StatusMessage>
          Some information could not be loaded right now: {details.unavailable.join(', ')}.
        </StatusMessage>
      )}

      {details.meanings.map((meaning) => (
        <section key={meaning.partOfSpeech}>
          <h2 className={styles.partOfSpeech}>{meaning.partOfSpeech}</h2>
          <ol className={styles.definitions}>
            {meaning.definitions.map((item) => (
              <li key={item.definition}>
                {item.definition}
                {item.example && <p className={styles.example}>“{item.example}”</p>}
              </li>
            ))}
          </ol>
        </section>
      ))}

      <WordList title="Synonyms" words={details.synonyms} />
      <WordList title="Rhymes" words={details.rhymes} />
      <WordList title="Related words" words={details.relatedWords} />

      {details.sourceUrl && (
        <p className={styles.source}>
          Definition source: <a href={details.sourceUrl}>Wiktionary</a>
        </p>
      )}
    </article>
  );
}
