# DLSU Verifier

A minimal Next.js web app that verifies a user's De La Salle University identity through Google sign-in. If the signed-in Google account belongs to the `@dlsu.edu.ph` hosted domain, the user sees a success page. Otherwise they're bounced to an error page.

Phase 2 will extend this to grant a role in the GCOE Discord server.

## Stack

- Next.js 15 (App Router, TypeScript)
- NextAuth.js v5 (Auth.js) with the Google provider
- Tailwind CSS
- Deployed to Vercel

No database. Session state only (JWT strategy, Auth.js default).

## Routes

| Path       | Purpose                                                                 |
| ---------- | ----------------------------------------------------------------------- |
| `/`        | Landing page with the "Sign in with DLSU Google Account" button.        |
| `/success` | Shown after a verified sign-in. Displays the signed-in DLSU email.      |
| `/error`   | Shown when the Google account is not `@dlsu.edu.ph`.                    |

## Local setup

### 1. Install dependencies

```bash
npm install
```

### 2. Create a Google OAuth 2.0 client

1. Go to [Google Cloud Console](https://console.cloud.google.com/).
2. Create (or pick) a project.
3. Open **APIs & Services → OAuth consent screen**. Configure it as an **External** app (or **Internal** if the project is inside a DLSU Google Workspace).
4. Open **APIs & Services → Credentials → Create Credentials → OAuth client ID**.
5. Application type: **Web application**.
6. Add authorized redirect URIs:
   - `http://localhost:3000/api/auth/callback/google` (local dev)
   - `https://<your-vercel-domain>/api/auth/callback/google` (production)
7. Copy the generated **Client ID** and **Client secret**.

### 3. Configure environment variables

Copy `.env.example` to `.env.local` and fill in the values:

```bash
cp .env.example .env.local
```

Generate `AUTH_SECRET` with:

```bash
npx auth secret
```

Fill in `AUTH_GOOGLE_ID` and `AUTH_GOOGLE_SECRET` from step 2.

### 4. Run the dev server

```bash
npm run dev
```

Open <http://localhost:3000>.

## Deploying to Vercel

1. Push this repo to GitHub.
2. Import the project in Vercel.
3. Add the same env vars in **Project → Settings → Environment Variables**:
   - `AUTH_SECRET`
   - `AUTH_GOOGLE_ID`
   - `AUTH_GOOGLE_SECRET`
   - `NEXTAUTH_URL` — set this to your production URL, e.g. `https://dlsu-verifier.vercel.app`.
4. In Google Cloud Console, add the production redirect URI:
   `https://<your-vercel-domain>/api/auth/callback/google`.
5. Deploy.

## How the DLSU check works

Two layers, one of which is the actual enforcement:

- **UX hint (not a security boundary):** The Google provider is configured with `authorization.params.hd = "dlsu.edu.ph"`. This tells Google's account picker to prefer DLSU-hosted accounts. A user *can* work around it, so this cannot be trusted.
- **Server-side enforcement (the real check):** In the `signIn` callback in [src/auth.ts](src/auth.ts), the email is read from the Google ID token profile (server-side, not client-supplied) and the request is rejected unless the domain is exactly `dlsu.edu.ph`. If the check fails, Auth.js redirects the user to `/error`.

## Project layout

```
src/
  auth.ts                              # NextAuth v5 config + signIn callback
  app/
    api/auth/[...nextauth]/route.ts    # Auth.js route handler
    layout.tsx
    globals.css
    page.tsx                           # /
    success/page.tsx                   # /success
    error/page.tsx                     # /error
  components/
    Card.tsx
    SignInButton.tsx
    SignOutButton.tsx
```

## Phase 2 (planned)

- Wire the Discord bot (App ID / Bot Token in `.env`) to grant the verified user a role in the GCOE server.
- Replace the placeholder text on `/success` with real role grant confirmation.
