import { decryptToken, encryptToken } from "@/lib/crypto";
import {
  BOOLEAN_FALSE,
  DISCORD_API_BASE,
  DLSU_METADATA_KEY,
  PLATFORM_NAME,
} from "@/lib/discord";
import { prisma } from "@/lib/prisma";

// Admin-side revoke: use the stored refresh token to mint a new access token,
// PUT `dlsu_verified: 0`, then mark the row revoked. Discord auto-strips the
// linked role on the next re-evaluation.
//
// Returns { ok: true } on success. On failure returns { ok: false, reason }
// with a short human-readable reason ("token_refresh", "metadata_write",
// "not_found") so callers can decide whether to retry or surface the error.
export async function revokeLinkedAccount(
  discordUserId: string,
  revokedBy: string,
): Promise<{ ok: true } | { ok: false; reason: string }> {
  const row = await prisma.linkedAccount.findUnique({
    where: { discordUserId },
  });
  if (!row) return { ok: false, reason: "not_found" };
  if (row.revokedAt) return { ok: true }; // idempotent

  const clientId = process.env.DISCORD_CLIENT_ID;
  const clientSecret = process.env.DISCORD_CLIENT_SECRET;
  if (!clientId || !clientSecret) {
    return { ok: false, reason: "config" };
  }

  let refreshToken: string;
  try {
    refreshToken = decryptToken(row.refreshTokenEnc);
  } catch {
    return { ok: false, reason: "decrypt" };
  }

  // Exchange refresh token for a new access token. Discord rotates the
  // refresh token on every refresh — re-encrypt and save the new one so the
  // next revoke attempt still works.
  const tokenRes = await fetch(`${DISCORD_API_BASE}/oauth2/token`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: clientId,
      client_secret: clientSecret,
      grant_type: "refresh_token",
      refresh_token: refreshToken,
    }),
  });
  if (!tokenRes.ok) return { ok: false, reason: "token_refresh" };
  const tok = (await tokenRes.json()) as {
    access_token?: string;
    refresh_token?: string;
  };
  if (!tok.access_token) return { ok: false, reason: "token_refresh" };

  const metaRes = await fetch(
    `${DISCORD_API_BASE}/users/@me/applications/${clientId}/role-connection`,
    {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${tok.access_token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        platform_name: PLATFORM_NAME,
        metadata: { [DLSU_METADATA_KEY]: BOOLEAN_FALSE },
      }),
    },
  );
  if (!metaRes.ok) return { ok: false, reason: "metadata_write" };

  await prisma.linkedAccount.update({
    where: { discordUserId },
    data: {
      revokedAt: new Date(),
      revokedBy,
      // Store the rotated refresh token if Discord returned one, else keep
      // the existing (still-valid) one.
      ...(tok.refresh_token
        ? { refreshTokenEnc: encryptToken(tok.refresh_token) }
        : {}),
    },
  });

  return { ok: true };
}
