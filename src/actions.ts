"use server";

import { signOut } from "@/auth";

export async function doSignOut() {
  // redirectTo is server-controlled — do not accept a client-supplied
  // callback URL here, since sign-out actions from any page must always
  // land back on the public landing page.
  await signOut({ redirectTo: "/" });
}
