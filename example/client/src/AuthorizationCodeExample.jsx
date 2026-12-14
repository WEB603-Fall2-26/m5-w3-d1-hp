import React from 'react';

export default function AuthorizationCodeExample({ configured }) {
  return (
    <section>
      <h2>Authorization code</h2>
      <p>Express exchanges the code and retrieves the GitHub username.</p>
      {configured
        ? <a className="action" href="/oauth/github/start">Auth code login</a>
        : <button disabled>Auth code login</button>}
    </section>
  );
}
