import 'dotenv/config';
import express from 'express';
import cookieParser from 'cookie-parser';
import { createHash, randomBytes } from 'node:crypto';

const app = express();
const { OAUTH_CLIENT_ID: clientId, OAUTH_CLIENT_SECRET: clientSecret } = process.env;
const origin = new URL(process.env.CLIENT_ORIGIN || 'http://localhost:1234').origin;
const redirectUri = origin + '/oauth/github/callback';
const cookie = { httpOnly: true, sameSite: 'lax', secure: origin.startsWith('https:'), path: '/oauth' };
app.use(cookieParser(randomBytes(32).toString('hex')));
app.use('/oauth', (_req, res, next) => {
  res.set({ 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer' });
  next();
});

app.get('/oauth/status', (req, res) => {
  res.json({ configured: Boolean(clientId && clientSecret), login: req.signedCookies.github_session || null });
});

app.get('/oauth/github/start', (_req, res) => {
  if (!clientId || !clientSecret) return res.redirect('/?result=configuration');
  const state = randomBytes(32).toString('base64url');
  const verifier = randomBytes(32).toString('base64url');
  const challenge = createHash('sha256').update(verifier).digest('base64url');
  const url = new URL('https://github.com/login/oauth/authorize');
  url.search = new URLSearchParams({
    client_id: clientId, redirect_uri: redirectUri, state,
    code_challenge: challenge, code_challenge_method: 'S256'
  }).toString();
  res.cookie('github_flow', { state, verifier }, { ...cookie, signed: true, maxAge: 600000 });
  return res.redirect(url.href);
});

app.get('/oauth/github/callback', async (req, res) => {
  const flow = req.signedCookies.github_flow;
  res.clearCookie('github_flow', cookie);
  if (!flow || req.query.state !== flow.state) return res.redirect('/?result=invalid');
  if (req.query.error === 'access_denied') return res.redirect('/?result=cancelled');
  if (typeof req.query.code !== 'string' || !req.query.code) return res.redirect('/?result=invalid');

  try {
    const exchange = await fetch('https://github.com/login/oauth/access_token', {
      method: 'POST',
      headers: { Accept: 'application/json', 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        client_id: clientId, client_secret: clientSecret, redirect_uri: redirectUri,
        code: req.query.code, code_verifier: flow.verifier
      }),
      signal: AbortSignal.timeout(10000)
    });
    const { access_token: token } = await exchange.json();
    if (!exchange.ok || !token) return res.redirect('/?result=failed');

    const profile = await fetch('https://api.github.com/user', {
      headers: { Authorization: 'Bearer ' + token, Accept: 'application/vnd.github+json' },
      signal: AbortSignal.timeout(10000)
    });
    const { login } = await profile.json();
    if (!profile.ok || typeof login !== 'string') return res.redirect('/?result=failed');
    res.cookie('github_session', login, { ...cookie, signed: true, maxAge: 3600000 });
    return res.redirect('/');
  } catch {
    return res.redirect('/?result=failed');
  }
});

app.post('/oauth/logout', (_req, res) => {
  res.clearCookie('github_session', cookie).sendStatus(204);
});

app.listen(Number(process.env.PORT || 5000), '127.0.0.1', () => {
  console.log('GitHub OAuth lab server is ready.');
});
