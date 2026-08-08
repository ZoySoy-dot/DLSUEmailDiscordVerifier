// One-time script: registers the application role-connection metadata schema
// with Discord. Run once when the schema is first created, and again only if
// the schema changes.
//
//   npm run register:metadata
//
// Reads DISCORD_CLIENT_ID and DISCORD_BOT_TOKEN from .env.local.

import { config } from "dotenv";
config({ path: ".env.local" });

const { DISCORD_CLIENT_ID, DISCORD_BOT_TOKEN } = process.env;

if (!DISCORD_CLIENT_ID || !DISCORD_BOT_TOKEN) {
  console.error(
    "Missing DISCORD_CLIENT_ID or DISCORD_BOT_TOKEN in .env.local",
  );
  process.exit(1);
}

// Metadata type 7 = BOOLEAN_EQUAL per Discord's
// ApplicationRoleConnectionMetadataType enum.
// https://discord.com/developers/docs/resources/application-role-connection-metadata
const metadata = [
  {
    key: "dlsu_verified",
    name: "DLSU Verified",
    description: "Verified DLSU email ownership",
    type: 7,
  },
];

// PUT replaces the entire schema for this application.
const url = `https://discord.com/api/v10/applications/${DISCORD_CLIENT_ID}/role-connections/metadata`;

async function main() {
  const res = await fetch(url, {
    method: "PUT",
    headers: {
      Authorization: `Bot ${DISCORD_BOT_TOKEN}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(metadata),
  });

  const bodyText = await res.text();
  console.log(`${res.status} ${res.statusText}`);
  console.log(bodyText);

  if (!res.ok) {
    process.exit(1);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
