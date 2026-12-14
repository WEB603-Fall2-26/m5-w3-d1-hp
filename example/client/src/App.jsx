import React, { useEffect, useState } from 'react';
import AuthorizationCodeExample from './AuthorizationCodeExample';
import ImplicitGrantExample from './ImplicitGrantExample';

const messages = {
  configuration: 'Add the OAuth app credentials in example/server/.env.',
  cancelled: 'GitHub authorization was cancelled.',
  invalid: 'The authorization request expired or its state did not match. Start again.',
  failed: 'GitHub authorization could not be completed. Check the app settings and retry.'
};

export default function App() {
  const [status, setStatus] = useState(null);
  const [error, setError] = useState(() => messages[new URLSearchParams(location.search).get('result')] || '');

  useEffect(() => {
    if (location.search) history.replaceState(null, '', location.pathname);
    fetch('/oauth/status').then((response) => {
      if (!response.ok) throw new Error();
      return response.json();
    }).then(setStatus).catch(() => setError('Start the Express server on port 5000 and reload.'));
  }, []);

  async function signOut() {
    try {
      const response = await fetch('/oauth/logout', { method: 'POST' });
      if (!response.ok) throw new Error();
      setStatus((previous) => ({ ...previous, login: null }));
    } catch {
      setError('Sign-out failed. Try again.');
    }
  }

  return (
    <main>
      <h1>GitHub OAuth Exercise</h1>
      {error && <p role="alert">{error}</p>}
      {status?.login ? (
        <section>
          <h2>Signed in as {status.login}</h2>
          <button onClick={signOut}>Sign out</button>
        </section>
      ) : (
        <>
          {status && !status.configured && <p role="status">{messages.configuration}</p>}
          <AuthorizationCodeExample configured={status?.configured} />
          <ImplicitGrantExample />
        </>
      )}
    </main>
  );
}
