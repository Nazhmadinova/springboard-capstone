import SavedWordCard from '../SavedWordCard/SavedWordCard.jsx';
import styles from './SavedWordList.module.css';

export default function SavedWordList({ savedWords, onUpdateNotes, onDelete }) {
  return (
    <ul className={styles.list}>
      {savedWords.map((savedWord) => (
        <SavedWordCard
          key={savedWord._id}
          savedWord={savedWord}
          onUpdateNotes={onUpdateNotes}
          onDelete={onDelete}
        />
      ))}
    </ul>
  );
}
