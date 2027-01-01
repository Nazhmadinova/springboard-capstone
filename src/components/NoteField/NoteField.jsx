import { useId } from 'react';
import { isNoteTooLong, MAX_NOTE_LENGTH } from '../../utils/noteLimit.js';
import styles from './NoteField.module.css';

export default function NoteField({ label, value, onChange, placeholder }) {
  const fieldId = useId();
  const counterId = useId();
  const isTooLong = isNoteTooLong(value);

  return (
    <div>
      <label htmlFor={fieldId} className={styles.label}>
        {label}
      </label>
      <textarea
        id={fieldId}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        rows={4}
        aria-describedby={counterId}
        aria-invalid={isTooLong}
        autoFocus
      />
      <p id={counterId} className={`${styles.counter} ${isTooLong ? styles.tooLong : ''}`}>
        {value.trim().length} / {MAX_NOTE_LENGTH}
        {isTooLong && ' – please shorten your note to save it'}
      </p>
    </div>
  );
}
