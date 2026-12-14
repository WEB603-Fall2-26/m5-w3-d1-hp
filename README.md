# Week 3 Day 1 Exercise · GitHub OAuth

Open this folder in VS Code. Use two terminals.

- In `example/server`, run `npm ci` and `npm start`.
- In `example/client`, run `npm ci` and `npm start`.
- Open `http://localhost:1234`. The UI runs before configuration and indicates that credentials are missing.

## Enable live GitHub authorization

In GitHub developer settings, register an OAuth App with homepage `http://localhost:1234/` and callback `http://localhost:1234/oauth/github/callback`. Copy `example/server/.env.example` to `example/server/.env`. Set the client ID and secret there, restart the server, and select **Auth code login**.

This version uses a full-page redirect and a dedicated callback route. The Express server validates state, exchanges the code using PKCE, and loads the GitHub username. The UI shows the username. The provider token and client secret stay on the server. The implicit grant example is presented as a disabled comparison because the GitHub lab uses the authorization-code flow.

Submit the class repository link in the Week 3 Day 1 Exercise dropbox.

## Browser checks

The screenshots show the local interface and a successful test with a simulated GitHub response. The test also checked rejected state and sign-out. Live authorization requires your registered OAuth app.

![Exercise sign-in screen](screenshots/github-sign-in.png)

![Exercise success with simulated GitHub response](screenshots/github-mocked-success.png)
