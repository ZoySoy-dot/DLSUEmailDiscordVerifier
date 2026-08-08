import { Card } from "@/components/Card";
import { SignOutButton } from "@/components/SignOutButton";

export default function ErrorPage() {
  return (
    <Card>
      <div className="flex items-center gap-2">
        <BlockedBadge />
        <span className="text-[11px] font-medium uppercase tracking-[0.18em] text-amber-300/80">
          Wrong account
        </span>
      </div>

      <h1 className="mt-8 font-serif text-3xl leading-tight tracking-tight text-white sm:text-4xl">
        That&rsquo;s not a
        <br />
        <span className="text-white/80">DLSU account.</span>
      </h1>

      <p className="mt-5 text-[15px] leading-relaxed text-white/65">
        Only <span className="text-white/90">@dlsu.edu.ph</span> Google accounts
        can be verified for the Discord server. Please sign in with your
        official DLSU account.
      </p>

      <div className="mt-9 space-y-3">
        <SignOutButton
          callbackUrl="/"
          label="Try a different account"
          className="inline-flex w-full items-center justify-center rounded-xl bg-dlsu px-5 py-3.5 text-[15px] font-medium text-white shadow-lg shadow-dlsu-dark/40 transition duration-150 hover:-translate-y-0.5 hover:bg-dlsu-light hover:shadow-xl active:translate-y-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-dlsu-light focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--focus-offset)]"
        />
        <p className="text-center text-xs text-white/40">
          Tip: check that Google is offering your <em>@dlsu.edu.ph</em> account
          in the picker.
        </p>
      </div>
    </Card>
  );
}

function BlockedBadge() {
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
