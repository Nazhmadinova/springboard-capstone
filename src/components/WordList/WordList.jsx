import Link from 'next/link';
import { useId } from 'react';
import styles from './WordList.module.css';

export default function WordList({ title, words }) {
  const headingId = useId();

  if (words.length === 0) {
    return null;
  }

  return (
    <section aria-labelledby={headingId}>
      <h2 id={headingId} className={styles.title}>
        {title}
      </h2>
      <ul className={styles.list}>
        {words.map((word) => (
          <li key={word}>
            <Link href={`/words/${encodeURIComponent(word)}`} className={styles.word}>
              {word}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
