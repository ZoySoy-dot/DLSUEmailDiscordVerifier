"use client";

import { signOut } from "next-auth/react";

const DEFAULT_LINK_CLASS =
  "text-sm text-white/50 underline decoration-white/20 decoration-1 underline-offset-4 transition hover:text-white hover:decoration-white/60";

export function SignOutButton({
  className = DEFAULT_LINK_CLASS,
  callbackUrl = "/",
  label = "Sign out",
}: {
  className?: string;
  callbackUrl?: string;
  label?: string;
}) {
  return (
    <button
      type="button"
      onClick={() => signOut({ callbackUrl })}
      className={className}
    >
      {label}
    </button>
  );
}
