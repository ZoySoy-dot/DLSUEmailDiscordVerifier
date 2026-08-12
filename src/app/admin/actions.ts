"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { isAdminEmail } from "@/lib/admin";
import { revokeLinkedAccount } from "@/lib/discord-revoke";

export async function revokeAction(discordUserId: string) {
  // Re-check admin every call — never trust the client to have gated this.
  const session = await auth();
  const email = session?.user?.email;
  if (!isAdminEmail(email)) {
    return { ok: false as const, reason: "forbidden" };
  }

  const result = await revokeLinkedAccount(discordUserId, email!);
  revalidatePath("/admin");
  return result;
}
