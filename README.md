# DLSU Verifier

A minimal Next.js web app that verifies a user's De La Salle University identity through Google sign-in, then links their Discord account so a Discord server can auto-grant a "Verified DLSU" role via Discord's Linked Roles.

## Flow

1. User signs in with their `@dlsu.edu.ph` Google account.
2. Server-side check rejects any non-DLSU account.
3. User clicks **Connect Discord** on `/success`, completes Discord OAuth.
4. Server writes `{ dlsu_verified: true }` to the user's application role-connection metadata.
5. Discord's Linked Roles system reads that metadata and auto-grants the role in the server.

## Stack

- Next.js 15 (App Router, TypeScript)
- NextAuth.js v5 (Auth.js) with the Google provider
- Discord OAuth2 + Linked Roles / Role Connection Metadata API
- Tailwind CSS
- Deployed to Vercel

No database. Session state only (JWT strategy, Auth.js default).

## Routes

| Path                     | Purpose                                                                                    |
| ------------------------ | ------------------------------------------------------------------------------------------ |
| `/`                      | Landing page with the Google sign-in button.                                               |
| `/success`               | Verified state. Shows "Connect Discord" step, or "Discord connected" after `?discord=connected`. |
| `/error`                 | `?reason=discord` for a Discord-linking failure, otherwise the DLSU-domain rejection.      |
| `/api/auth/[...nextauth]`| Auth.js route handler.                                                                      |
| `/api/discord/authorize` | Starts Discord OAuth (session-gated, sets CSRF state cookie).                              |
| `/api/discord/callback`  | Handles Discord OAuth return, exchanges code, writes role-connection metadata.             |

## Local setup

### 1. Install dependencies

```bash
npm install
```

### 2. Create a Google OAuth 2.0 client

1. Go to [Google Cloud Console](https://console.cloud.google.com/).
2. Create (or pick) a project.
3. Open **APIs & Services → OAuth consent screen**. Configure it as **External** (or **Internal** if the project sits inside a DLSU Google Workspace).
4. Open **APIs & Services → Credentials → Create Credentials → OAuth client ID**.
5. Application type: **Web application**.
6. Under **Authorized JavaScript origins**, add `http://localhost:3000` (origin only, no path).
7. Under **Authorized redirect URIs**, add the full callback URL:
   - `http://localhost:3000/api/auth/callback/google` (local)
   - `https://<your-vercel-domain>/api/auth/callback/google` (production)
8. Copy the generated **Client ID** and **Client secret**.

### 3. Create a Discord application

1. Go to the [Discord Developer Portal](https://discord.com/developers/applications) → **New Application**.
2. Under **OAuth2**, copy the **Client ID** and **Client Secret** (reset the secret if you don't already have one).
3. Under **OAuth2 → Redirects**, add:
   - `http://localhost:3000/api/discord/callback` (local)
   - `https://<your-vercel-domain>/api/discord/callback` (production)
4. Under **Bot**, click **Reset Token** and copy the bot token. This token is used server-side to register the metadata schema; do not expose it to the client.
5. Under **General Information**, set the **Linked Roles Verification URL** to `https://<your-vercel-domain>/success` (or `http://localhost:3000/success` for local testing). This is where Discord sends users when they click **Verify** in the server.

### 4. Configure environment variables

Copy `.env.example` to `.env.local` and fill in the values:

```bash
cp .env.example .env.local
```

Generate `AUTH_SECRET` with:

```bash
npx auth secret
```

Fill in the Google and Discord credentials from steps 2 and 3.

### 5. Register the role-connection metadata schema with Discord

Run once (again only if the schema changes):

```bash
npm run register:metadata
```

This calls `PUT /applications/{app}/role-connections/metadata` and registers a single `dlsu_verified` boolean field. On success you'll see a `200` and the schema echoed back.

### 6. Run the dev server

```bash
npm run dev
```

Open <http://localhost:3000>.

## Setting up the Linked Role inside the Discord server

Once the metadata schema is registered:

1. In the target Discord server, open **Server Settings → Roles → Create Role** (e.g., "Verified DLSU").
2. Open the new role and switch to the **Links** tab.
3. Click **Add requirement**, choose your application, then choose the **DLSU Verified** metadata field with condition **is true**.
4. Save. From now on, any user whose metadata for this app satisfies `dlsu_verified = true` will be auto-granted the role.

## Deploying to Vercel

1. Push this repo to GitHub.
2. Import the project in Vercel.
3. Add every value from `.env.local` under **Project → Settings → Environment Variables**. In particular set `NEXTAUTH_URL` and `DISCORD_REDIRECT_URI` to their production equivalents.
4. In Google Cloud Console, add the production redirect URI (`https://<domain>/api/auth/callback/google`).
5. In the Discord Developer Portal, add the production Discord redirect (`https://<domain>/api/discord/callback`) and update the **Linked Roles Verification URL**.
6. Deploy.
7. Re-run `npm run register:metadata` against your production env only if you changed the schema. Metadata is registered per application, not per environment, so if you use the same Discord app for local and prod one registration covers both.

## How the DLSU check works

Two layers, one of which is the actual enforcement:

- **UX hint (not a security boundary):** The Google provider is configured with `authorization.params.hd = "dlsu.edu.ph"`. This tells Google's account picker to prefer DLSU-hosted accounts. A user *can* work around it, so this cannot be trusted.
- **Server-side enforcement (the real check):** In [src/auth.ts](src/auth.ts), the `signIn` callback reads the email from the Google ID token profile (server-side, never client-supplied) and rejects anything outside `@dlsu.edu.ph`. If the check fails, Auth.js redirects to `/error`.

## How the Discord link works

- `/api/discord/authorize` re-checks the DLSU session, mints a random `state`, stores it in a `httpOnly` `Lax` cookie, and redirects to Discord's OAuth with scopes `identify role_connections.write`.
- `/api/discord/callback` re-checks the DLSU session, verifies the state matches the cookie, deletes the cookie, exchanges the code for a **user** access token, then `PUT`s `{ platform_name, metadata: { dlsu_verified: "1" } }` to `users/@me/applications/{app_id}/role-connection` using that user token.
- Every write to Discord requires both an active DLSU session AND a fresh OAuth code in the same request. Neither the client nor Discord ever asserts a DLSU email — the server owns that truth.
- Tokens are never logged.

## Project layout

```
src/
  auth.ts                                    # NextAuth v5 config + signIn callback
  lib/
    discord.ts                               # Shared Discord constants
  app/
    api/
      auth/[...nextauth]/route.ts            # Auth.js route handler
      discord/authorize/route.ts             # Starts Discord OAuth
      discord/callback/route.ts              # Handles Discord OAuth return
    layout.tsx
    globals.css
    page.tsx                                 # /
    success/page.tsx                         # /success
    error/page.tsx                           # /error
  components/
    Card.tsx
    SignInButton.tsx
    SignOutButton.tsx
scripts/
  register-metadata.ts                       # One-time schema registration
```
