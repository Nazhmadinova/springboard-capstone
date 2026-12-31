import styles from './Footer.module.css';

export default function Footer() {
  return (
    <footer className={styles.footer}>
      Definitions and audio from <a href="https://dictionaryapi.dev/">Free Dictionary API</a>. Related
      words, rhymes, and frequency from <a href="https://www.datamuse.com/api/">Datamuse</a>.
    </footer>
  );
}
