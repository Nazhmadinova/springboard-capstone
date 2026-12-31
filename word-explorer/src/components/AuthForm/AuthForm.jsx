import Link from 'next/link';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext.jsx';
import { getSafeRedirect } from '../../utils/getSafeRedirect.js';
import PasswordInput from '../PasswordInput/PasswordInput.jsx';
import StatusMessage from '../StatusMessage/StatusMessage.jsx';
import styles from './AuthForm.module.css';

// One form for both pages. mode is "login" or "signup".
export default function AuthForm({ mode }) {
  const isSignup = mode === 'signup';
  const { user, login, signup } = useAuth();
  const [values, setValues] = useState({ username: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const router = useRouter();

  const nextPage = getSafeRedirect(router.query.next);

  // Leave this page after a successful login, or if the user was already logged in
  useEffect(() => {
    if (user && router.isReady) {
      router.replace(nextPage);
    }
  }, [user, router, nextPage]);

  function handleChange(event) {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setIsSubmitting(true);
    try {
      if (isSignup) {
        await signup(values);
      } else {
        await login({ email: values.email, password: values.password });
      }
    } catch (err) {
      setError(err.message);
      setIsSubmitting(false);
    }
  }

  const otherPage = `${isSignup ? '/login' : '/signup'}?next=${encodeURIComponent(nextPage)}`;

  return (
    <div className={styles.card}>
      <h1 className={styles.title}>{isSignup ? 'Create an account' : 'Log in'}</h1>

      <form onSubmit={handleSubmit} className={styles.form}>
        {isSignup && (
          <label>
            Username
            <input
              name="username"
              value={values.username}
              onChange={handleChange}
              minLength={3}
              maxLength={30}
              autoComplete="username"
              required
            />
          </label>
        )}
        <label>
          Email
          <input
            name="email"
            type="email"
            value={values.email}
            onChange={handleChange}
            autoComplete="email"
            required
          />
        </label>
        <PasswordInput
          label={isSignup ? 'Password (at least 8 characters)' : 'Password'}
          name="password"
          value={values.password}
          onChange={handleChange}
          minLength={isSignup ? 8 : undefined}
          autoComplete={isSignup ? 'new-password' : 'current-password'}
          required
        />

        {error && <StatusMessage type="error">{error}</StatusMessage>}

        <button type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Please wait...' : isSignup ? 'Sign up' : 'Log in'}
        </button>
      </form>

      <p>
        {isSignup ? 'Already have an account?' : 'New here?'}{' '}
        <Link href={otherPage}>{isSignup ? 'Log in' : 'Create an account'}</Link>
      </p>
    </div>
  );
}
