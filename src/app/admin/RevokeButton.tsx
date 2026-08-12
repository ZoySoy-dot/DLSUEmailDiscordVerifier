"use client";

import { useState, useTransition } from "react";
import { revokeAction } from "./actions";

// Client component wrapping the revoke server action so we can render a
// confirm-and-report UI without turning the whole /admin table into a client
// component.
export function RevokeButton({
  discordUserId,
  label,
}: {
  discordUserId: string;
  label: string;
}) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function onClick() {
    if (
      !window.confirm(
        `Revoke ${label}? This pushes dlsu_verified = 0 to Discord and the user will lose the role.`,
      )
    ) {
      return;
    }
    setError(null);
    startTransition(async () => {
      const res = await revokeAction(discordUserId);
      if (!res.ok) {
        setError(res.reason);
      }
    });
  }

  return (
    <div className="inline-flex flex-col items-end gap-1">
      <button
        type="button"
        onClick={onClick}
        disabled={pending}
        className="inline-flex items-center gap-1.5 rounded-md border border-red-200 bg-white px-2.5 py-1.5 text-[12px] font-medium text-red-700 shadow-sm transition duration-150 hover:bg-red-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-300 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {pending ? "Revoking…" : "Revoke"}
      </button>
      {error && (
        <span className="text-[11px] text-red-600">Failed: {error}</span>
      )}
    </div>
  );
}
