import { randomBytes } from "crypto";
import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import {
  DISCORD_MODE_COOKIE,
  DISCORD_OAUTH_SCOPES,
  DISCORD_STATE_COOKIE,
  DiscordOAuthMode,
} from "@/lib/discord";
import { isDlsuEmail } from "@/lib/dlsu";

export async function GET(req: NextRequest) {
  // Do not start the Discord OAuth flow unless the user has an active
  // DLSU-verified session. The signIn callback already rejects non-DLSU
  // accounts, but re-check here so this route can never be used as an
  // unauthenticated redirector.
  const session = await auth();
  if (!isDlsuEmail(session?.user?.email)) {
    return NextResponse.redirect(new URL("/", req.url));
  }

  const clientId = process.env.DISCORD_CLIENT_ID;
  const redirectUri = process.env.DISCORD_REDIRECT_URI;
  if (!clientId || !redirectUri) {
    return NextResponse.redirect(new URL("/error?reason=discord", req.url));
  }

  // Mode is a trusted server-side marker of whether this round-trip should end
  // in a "link" (push verified) or "unlink" (push unverified). We store it in a
  // cookie rather than round-tripping it through Discord so the client can't
  // rewrite the intent after we've kicked off the flow.
  const modeParam = new URL(req.url).searchParams.get("mode");
  const mode: DiscordOAuthMode = modeParam === "unlink" ? "unlink" : "link";

  // CSRF: random state, stored server-only in a short-lived cookie, verified
  // on the callback. Cookie is SameSite=Lax so it rides along the top-level
  // navigation Discord makes when it redirects back to us.
  const state = randomBytes(32).toString("hex");
  const cookieStore = await cookies();
  const cookieOpts = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    maxAge: 60 * 10,
  };
  cookieStore.set(DISCORD_STATE_COOKIE, state, cookieOpts);
  cookieStore.set(DISCORD_MODE_COOKIE, mode, cookieOpts);

  const authorizeUrl = new URL("https://discord.com/api/oauth2/authorize");
  authorizeUrl.searchParams.set("client_id", clientId);
  authorizeUrl.searchParams.set("redirect_uri", redirectUri);
  authorizeUrl.searchParams.set("response_type", "code");
  authorizeUrl.searchParams.set("scope", DISCORD_OAUTH_SCOPES.join(" "));
  authorizeUrl.searchParams.set("state", state);
  authorizeUrl.searchParams.set("prompt", "consent");

  return NextResponse.redirect(authorizeUrl);
}
