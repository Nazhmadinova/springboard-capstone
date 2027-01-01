import { useId, useState } from 'react';
import styles from './PasswordInput.module.css';

// The other props, such as name and onChange, are passed on to the input.
export default function PasswordInput({ label, value, ...inputProps }) {
  const [isVisible, setIsVisible] = useState(false);
  const inputId = useId();

  return (
    <div>
      <label htmlFor={inputId}>{label}</label>
      <div className={styles.wrapper}>
        <input
          {...inputProps}
          value={value}
          id={inputId}
          type={isVisible ? 'text' : 'password'}
          autoCapitalize="none"
          spellCheck={false}
          className={styles.input}
        />
        <button
          type="button"
          className={styles.toggle}
          onClick={() => setIsVisible(!isVisible)}
          disabled={!value}
          aria-label={isVisible ? 'Hide password' : 'Show password'}
        >
          <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" className={styles.icon}>
            <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
            <circle cx="12" cy="12" r="3" />
            {isVisible && <path d="M4 4l16 16" />}
          </svg>
        </button>
      </div>
    </div>
  );
}
