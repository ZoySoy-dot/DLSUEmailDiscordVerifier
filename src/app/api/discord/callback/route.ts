import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { encryptToken } from "@/lib/crypto";
import {
  BOOLEAN_FALSE,
  BOOLEAN_TRUE,
  DISCORD_API_BASE,
  DISCORD_MODE_COOKIE,
  DISCORD_STATE_COOKIE,
  DLSU_METADATA_KEY,
  PLATFORM_NAME,
} from "@/lib/discord";
import { isDlsuEmail } from "@/lib/dlsu";
import { prisma } from "@/lib/prisma";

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
  const dlsuEmail = session!.user!.email!;

  const url = new URL(req.url);
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const oauthError = url.searchParams.get("error");

  const cookieStore = await cookies();
  const storedState = cookieStore.get(DISCORD_STATE_COOKIE)?.value;
  const storedMode = cookieStore.get(DISCORD_MODE_COOKIE)?.value;
  // Always consume both cookies after reading, whether or not we succeed —
  // a leftover state must not be usable twice.
  cookieStore.delete(DISCORD_STATE_COOKIE);
  cookieStore.delete(DISCORD_MODE_COOKIE);
  const isUnlink = storedMode === "unlink";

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
    // 1. Exchange the auth code for a user access + refresh token.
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

    const token = (await tokenRes.json()) as {
      access_token?: string;
      refresh_token?: string;
    };
    if (!token.access_token) return redirect("/error?reason=discord");

    // 2. Fetch the Discord identity so we can key the row by discord user id
    //    and show a human-readable name in /admin.
    const meRes = await fetch(`${DISCORD_API_BASE}/users/@me`, {
      headers: { Authorization: `Bearer ${token.access_token}` },
    });
    if (!meRes.ok) return redirect("/error?reason=discord");
    const me = (await meRes.json()) as {
      id: string;
      username: string;
      global_name?: string | null;
    };

    // 3. Push the role-connection metadata using the USER access token
    //    (not the bot token). This is the endpoint Discord's Linked Roles
    //    UI reads when evaluating role requirements. In "unlink" mode we
    //    push the FALSE value so the role requirement no longer matches and
    //    Discord auto-revokes the role.
    const metadataValue = isUnlink ? BOOLEAN_FALSE : BOOLEAN_TRUE;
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
          metadata: { [DLSU_METADATA_KEY]: metadataValue },
        }),
      },
    );

    if (!metadataRes.ok) return redirect("/error?reason=discord");

    // 4. Persist to the DB so the admin console has state to show. We use
    //    upsert keyed by discord_user_id so re-linking updates in place.
    //    Refresh token is encrypted at rest — it's the credential admins
    //    later use to push `dlsu_verified: 0` for a specific user.
    if (isUnlink) {
      // If the row exists, mark it revoked. If not (edge case: user unlinks
      // before we ever recorded them, e.g., pre-DB rows), do nothing.
      await prisma.linkedAccount.updateMany({
        where: { discordUserId: me.id, revokedAt: null },
        data: { revokedAt: new Date(), revokedBy: dlsuEmail },
      });
    } else {
      if (!token.refresh_token) return redirect("/error?reason=discord");
      const refreshEnc = encryptToken(token.refresh_token);
      await prisma.linkedAccount.upsert({
        where: { discordUserId: me.id },
        create: {
          discordUserId: me.id,
          discordUsername: me.username,
          discordGlobalName: me.global_name ?? null,
          dlsuEmail,
          refreshTokenEnc: refreshEnc,
        },
        update: {
          discordUsername: me.username,
          discordGlobalName: me.global_name ?? null,
          dlsuEmail,
          refreshTokenEnc: refreshEnc,
          revokedAt: null,
          revokedBy: null,
        },
      });
    }

    return redirect(
      isUnlink ? "/success?discord=unlinked" : "/success?discord=connected",
    );
  } catch {
    return redirect("/error?reason=discord");
  }
}
