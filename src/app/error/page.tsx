import { Card } from "@/components/Card";
import { SignOutButton } from "@/components/SignOutButton";
import Link from "next/link";

type Reason = "domain" | "discord";

export default async function ErrorPage({
  searchParams,
}: {
  searchParams: Promise<{ reason?: string }>;
}) {
  const { reason: rawReason } = await searchParams;
  const reason: Reason = rawReason === "discord" ? "discord" : "domain";

  const copy =
    reason === "discord"
      ? {
          eyebrow: "Connection failed",
          title: "Couldn’t connect your Discord",
          body: (
            <>
              We verified your DLSU account, but linking Discord didn&rsquo;t
              complete. This can happen if you cancelled, denied access, or the
              request timed out. Try again &mdash; you shouldn&rsquo;t need to
              sign in with Google a second time.
            </>
          ),
          primary: {
            kind: "link" as const,
            href: "/api/discord/authorize",
            label: "Try connecting again",
          },
          tip: "Still failing? Sign out and start over from the beginning.",
        }
      : {
          eyebrow: "Wrong account",
          title: "That’s not a DLSU account",
          body: (
            <>
              Only{" "}
              <span className="font-medium text-gray-900">@dlsu.edu.ph</span>{" "}
              Google accounts can be verified for the Discord server. Please
              sign in with your official DLSU account.
            </>
          ),
          primary: {
            kind: "signout" as const,
            label: "Try a different account",
          },
          tip: "Tip: check that Google is offering your @dlsu.edu.ph account in the picker.",
        };

  return (
    <Card>
      <div className="flex items-center gap-2">
        <BadgeIcon />
        <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-amber-700">
          {copy.eyebrow}
        </span>
      </div>

      <h1 className="mt-8 font-serif text-3xl leading-tight tracking-tight text-gray-900 sm:text-[36px]">
        {copy.title}
      </h1>

      <p className="mt-4 text-[15px] leading-relaxed text-gray-600">
        {copy.body}
      </p>

      <div className="mt-8 space-y-3">
        {copy.primary.kind === "signout" ? (
          <SignOutButton
            label={copy.primary.label}
            className="inline-flex w-full items-center justify-center rounded-lg bg-dlsu px-5 py-3 text-[15px] font-medium text-white shadow-sm transition duration-150 hover:bg-dlsu-dark focus:outline-none focus-visible:ring-2 focus-visible:ring-dlsu focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--focus-offset)]"
          />
        ) : (
          <>
            <Link
              href={copy.primary.href}
              className="inline-flex w-full items-center justify-center rounded-lg bg-[#5865F2] px-5 py-3 text-[15px] font-medium text-white shadow-sm transition duration-150 hover:bg-[#4752C4] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#5865F2] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--focus-offset)]"
            >
              {copy.primary.label}
            </Link>
            <div className="flex justify-center pt-1">
              <SignOutButton label="Sign out and start over" />
            </div>
          </>
        )}
        <p className="text-center text-xs text-gray-400">{copy.tip}</p>
      </div>
    </Card>
  );
}

function BadgeIcon() {
  return (
    <div className="flex h-7 w-7 items-center justify-center rounded-full bg-amber-50 text-amber-600 ring-1 ring-inset ring-amber-200">
      <svg
        viewBox="0 0 24 24"
        className="h-4 w-4"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <circle cx="12" cy="12" r="9" />
        <path d="M12 8v4" />
        <path d="M12 16h.01" />
      </svg>
    </div>
  );
}
