import { StrictMode, useEffect, useState, type FormEvent } from 'react';
import { createRoot } from 'react-dom/client';
import type { User } from './api';
import { AnonymousViewer } from './viewer';
import { Workspace } from './workspace';
import './styles.css';

type Session =
  | { state: 'loading' | 'unavailable' | 'signedOut' }
  | { state: 'signedIn'; user: User };

function App() {
  const [session, setSession] = useState<Session>({ state: 'loading' });
  const [attempt, setAttempt] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    async function restoreSession() {
      try {
        const response = await fetch('/api/auth/me', { signal: controller.signal });
        if (response.status === 401) {
          setSession({ state: 'signedOut' });
          return;
        }
        if (!response.ok) {
          throw new Error('Could not restore the session.');
        }
        const { user } = await response.json() as { user: User };
        setSession({ state: 'signedIn', user });
      } catch {
        if (!controller.signal.aborted) {
          setSession({ state: 'unavailable' });
        }
      }
    }

    void restoreSession();
    return () => controller.abort();
  }, [attempt]);

  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    setError('');
    setBusy(true);
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: values.get('username'), password: values.get('password') }),
      });
      if (!response.ok) {
        if (response.status === 400 || response.status === 401) {
          const body = await response.json() as { error: string };
          setError(body.error);
          return;
        }
        throw new Error('Sign-in request failed.');
      }
      const { user } = await response.json() as { user: User };
      setSession({ state: 'signedIn', user });
    } catch {
      setError('Could not sign in. Try again in a moment.');
    } finally {
      setBusy(false);
    }
  }

  async function signOut() {
    setError('');
    setBusy(true);
    try {
      const response = await fetch('/api/auth/logout', { method: 'POST' });
      if (!response.ok) {
        throw new Error('Sign-out request failed.');
      }
      setSession({ state: 'signedOut' });
    } catch {
      setError('Could not sign out. Try again in a moment.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <header className="masthead">
        <div className="masthead-inner">
          <span className="brand">Datastride</span>
          {session.state === 'signedIn' && (
            <button className="secondary" disabled={busy} onClick={() => void signOut()}>
              {busy ? 'Signing out…' : 'Sign out'}
            </button>
          )}
        </div>
      </header>
      {session.state === 'signedIn' ? (
        <Workspace user={session.user} sessionError={error} />
      ) : (
        <main className="entry">
          {session.state === 'loading' && <p role="status">Checking your session…</p>}
          {session.state === 'unavailable' && (
            <section className="entry-card" aria-labelledby="service-title">
              <h1 id="service-title">Workspace unavailable</h1>
              <p role="alert">Could not check your session.</p>
              <button onClick={() => {
                setSession({ state: 'loading' });
                setAttempt(attempt + 1);
              }}>Try again</button>
            </section>
          )}
          {session.state === 'signedOut' && (
            <section className="entry-card" aria-labelledby="signin-title">
              <h1 id="signin-title">Sign in</h1>
              <p>Use your account to access the document workspace.</p>
              <form onSubmit={(event) => void signIn(event)} aria-busy={busy}>
                <label htmlFor="username">Username</label>
                <input id="username" name="username" autoComplete="username" autoCapitalize="none" spellCheck={false}
                  required maxLength={64} />
                <label htmlFor="password">Password</label>
                <input id="password" name="password" type="password" autoComplete="current-password"
                  required maxLength={256} />
                {error && <p className="feedback" role="alert">{error}</p>}
                <button type="submit" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
              </form>
            </section>
          )}
        </main>
      )}
    </>
  );
}

const token = /^\/view\/([^/]+)\/?$/u.exec(window.location.pathname)?.[1];
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {token ? <AnonymousViewer token={token} /> : <App />}
  </StrictMode>,
);
