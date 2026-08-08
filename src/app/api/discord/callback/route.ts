import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import {
  BOOLEAN_TRUE,
  DISCORD_API_BASE,
  DISCORD_STATE_COOKIE,
  DLSU_METADATA_KEY,
  PLATFORM_NAME,
} from "@/lib/discord";

const DLSU_DOMAIN = "dlsu.edu.ph";

function isDlsuEmail(email: string | null | undefined): boolean {
  if (!email) return false;
  const lower = email.toLowerCase();
  const at = lower.lastIndexOf("@");
  return at !== -1 && lower.slice(at + 1) === DLSU_DOMAIN;
}

export async function GET(req: NextRequest) {
  const redirect = (path: string) =>
    NextResponse.redirect(new URL(path, req.url));

  // Re-check the DLSU session on every callback. We never grant the linked
  // role unless BOTH conditions are true in the same request: the user still
  // has a verified DLSU NextAuth session, AND they just completed a fresh
  // Discord OAuth exchange we initiated.
  const session = await auth();
  if (!isDlsuEmail(session?.user?.email)) {
    return redirect("/");
  }

  const url = new URL(req.url);
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const oauthError = url.searchParams.get("error");

  const cookieStore = await cookies();
  const storedState = cookieStore.get(DISCORD_STATE_COOKIE)?.value;
  // Always consume the state cookie after reading it, whether or not we
  // succeed — a leftover state must not be usable twice.
  cookieStore.delete(DISCORD_STATE_COOKIE);

  if (oauthError || !code || !state || !storedState || state !== storedState) {
    return redirect("/error?reason=discord");
  }

  const clientId = process.env.DISCORD_CLIENT_ID;
  const clientSecret = process.env.DISCORD_CLIENT_SECRET;
  const redirectUri = process.env.DISCORD_REDIRECT_URI;
  if (!clientId || !clientSecret || !redirectUri) {
    return redirect("/error?reason=discord");
  }

  try {
    // 1. Exchange the auth code for a user access token.
    const tokenRes = await fetch(`${DISCORD_API_BASE}/oauth2/token`, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        client_id: clientId,
        client_secret: clientSecret,
        grant_type: "authorization_code",
        code,
        redirect_uri: redirectUri,
      }),
    });

    if (!tokenRes.ok) return redirect("/error?reason=discord");

    const token = (await tokenRes.json()) as { access_token?: string };
    if (!token.access_token) return redirect("/error?reason=discord");

    // 2. Push the role-connection metadata using the USER access token
    //    (not the bot token). This is the endpoint Discord's Linked Roles
    //    UI reads when evaluating role requirements.
    const metadataRes = await fetch(
      `${DISCORD_API_BASE}/users/@me/applications/${clientId}/role-connection`,
      {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token.access_token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          platform_name: PLATFORM_NAME,
          metadata: { [DLSU_METADATA_KEY]: BOOLEAN_TRUE },
        }),
      },
    );

    if (!metadataRes.ok) return redirect("/error?reason=discord");

    return redirect("/success?discord=connected");
  } catch {
    return redirect("/error?reason=discord");
  }
}
