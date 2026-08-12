// Shared Discord constants for the linked-role flow.

export const DISCORD_API_BASE = "https://discord.com/api/v10";

// Key must match the one registered via scripts/register-metadata.ts.
export const DLSU_METADATA_KEY = "dlsu_verified";

// Shown to the user inside Discord's "Linked Roles" UI as the platform label.
export const PLATFORM_NAME = "DLSU Discord Verify";

// `identify` gives us the Discord user id (used implicitly via /@me).
// `role_connections.write` is required to PUT the per-user metadata.
export const DISCORD_OAUTH_SCOPES = ["identify", "role_connections.write"];

// Short-lived cookie holding the CSRF state for the Discord OAuth round-trip.
export const DISCORD_STATE_COOKIE = "discord_oauth_state";

// Short-lived cookie recording which flow the OAuth round-trip belongs to —
// "link" pushes the verified metadata, "unlink" pushes the unverified metadata
// so Discord auto-strips the role.
export const DISCORD_MODE_COOKIE = "discord_oauth_mode";
export type DiscordOAuthMode = "link" | "unlink";

// Discord's role-connection metadata values are documented as stringified —
// for BOOLEAN_EQUAL (type 7), send "1" for true and "0" for false.
export const BOOLEAN_TRUE = "1";
export const BOOLEAN_FALSE = "0";
