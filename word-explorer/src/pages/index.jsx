import SearchBar from '../components/SearchBar/SearchBar.jsx';
import WordList from '../components/WordList/WordList.jsx';
import styles from '../styles/Home.module.css';

const EXAMPLE_WORDS = ['curious', 'journey', 'bright', 'whisper', 'brave'];

export default function HomePage() {
  return (
    <div className={styles.home}>
      <h1 className={styles.title}>Explore any English word</h1>
      <p className={styles.intro}>
        Find meanings, hear pronunciation, and follow synonyms and rhymes to new words. Save the ones
        you want to remember.
      </p>
      <SearchBar />
      <WordList title="Not sure where to start?" words={EXAMPLE_WORDS} />
    </div>
  );
}
