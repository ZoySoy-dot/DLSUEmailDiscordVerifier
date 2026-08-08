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
          title: (
            <>
              Couldn&rsquo;t connect
              <br />
              <span className="text-white/80">your Discord.</span>
            </>
          ),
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
          title: (
            <>
              That&rsquo;s not a
              <br />
              <span className="text-white/80">DLSU account.</span>
            </>
          ),
          body: (
            <>
              Only <span className="text-white/90">@dlsu.edu.ph</span> Google
              accounts can be verified for the Discord server. Please sign in
              with your official DLSU account.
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
        <span className="text-[11px] font-medium uppercase tracking-[0.18em] text-amber-300/80">
          {copy.eyebrow}
        </span>
      </div>

      <h1 className="mt-8 font-serif text-3xl leading-tight tracking-tight text-white sm:text-4xl">
        {copy.title}
      </h1>

      <p className="mt-5 text-[15px] leading-relaxed text-white/65">
        {copy.body}
      </p>

      <div className="mt-9 space-y-3">
        {copy.primary.kind === "signout" ? (
          <SignOutButton
            callbackUrl="/"
            label={copy.primary.label}
            className="inline-flex w-full items-center justify-center rounded-xl bg-dlsu px-5 py-3.5 text-[15px] font-medium text-white shadow-lg shadow-dlsu-dark/40 transition duration-150 hover:-translate-y-0.5 hover:bg-dlsu-light hover:shadow-xl active:translate-y-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-dlsu-light focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--focus-offset)]"
          />
        ) : (
          <>
            <Link
              href={copy.primary.href}
              className="inline-flex w-full items-center justify-center rounded-xl bg-[#5865F2] px-5 py-3.5 text-[15px] font-medium text-white shadow-lg shadow-[#5865F2]/25 transition duration-150 hover:-translate-y-0.5 hover:bg-[#6E7EF9] hover:shadow-xl active:translate-y-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#8E97F9] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--focus-offset)]"
            >
              {copy.primary.label}
            </Link>
            <div className="flex justify-center">
              <SignOutButton label="Sign out and start over" />
            </div>
          </>
        )}
        <p className="text-center text-xs text-white/40">{copy.tip}</p>
      </div>
    </Card>
  );
}

function BadgeIcon() {
  return (
    <div className="flex h-7 w-7 items-center justify-center rounded-full bg-amber-500/15 text-amber-300 ring-1 ring-inset ring-amber-400/25">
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
