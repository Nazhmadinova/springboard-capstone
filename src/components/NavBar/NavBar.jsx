import Link from 'next/link';
import { useRouter } from 'next/router';
import { useState } from 'react';
import { useAuth } from '../../context/AuthContext.jsx';
import styles from './NavBar.module.css';

export default function NavBar() {
  const { user, isLoading, logout } = useAuth();
  const [error, setError] = useState('');
  const router = useRouter();

  async function handleLogout() {
    setError('');
    try {
      // Go home first, because My Vocabulary redirects logged-out users to the login page
      await router.push('/');
      await logout();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <header className={styles.header}>
      <nav className={styles.nav} aria-label="Main">
        <Link href="/" className={styles.logo}>
          Word Explorer
        </Link>

        <div className={styles.links}>
          <Link href="/vocabulary">My Vocabulary</Link>
          {!isLoading && !user && (
            <>
              <Link href="/login">Log in</Link>
              <Link href="/signup">Sign up</Link>
            </>
          )}
          {user && (
            <>
              <span className={styles.username}>Hi, {user.username}</span>
              <button type="button" onClick={handleLogout}>
                Log out
              </button>
            </>
          )}
        </div>
      </nav>
      {error && (
        <p role="alert" className={styles.error}>
          {error}
        </p>
      )}
    </header>
  );
}
