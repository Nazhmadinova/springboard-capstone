import styles from './StatusMessage.module.css';

// Shows loading, empty, and error messages. Screen readers announce them too.
export default function StatusMessage({ type = 'info', children }) {
  return (
    <p role={type === 'error' ? 'alert' : 'status'} className={`${styles.message} ${styles[type]}`}>
      {children}
    </p>
  );
}
