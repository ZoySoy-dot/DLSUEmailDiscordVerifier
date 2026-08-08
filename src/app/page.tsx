import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { Card } from "@/components/Card";
import { SignInButton } from "@/components/SignInButton";

export default async function LandingPage() {
  const session = await auth();
  // Any session here is DLSU-verified by construction — the signIn callback
  // in src/auth.ts rejects non-DLSU accounts before a session is created.
  if (session?.user) redirect("/success");

  return (
    <Card>
      <div className="flex items-center gap-2.5">
        <ShieldMark />
        <span className="text-[11px] font-medium uppercase tracking-[0.18em] text-white/50">
          De La Salle University
        </span>
      </div>

      <h1 className="mt-8 font-serif text-4xl leading-[1.05] tracking-tight text-white sm:text-5xl">
        Discord
        <br />
        <span className="text-dlsu-light">Verification.</span>
      </h1>

      <p className="mt-5 max-w-sm text-[15px] leading-relaxed text-white/65">
        Sign in with your DLSU Google account to unlock verified access to the
        Discord server. Only{" "}
        <span className="text-white/90">@dlsu.edu.ph</span> accounts are
        accepted.
      </p>

      <div className="mt-9">
        <SignInButton />
      </div>

      <div className="mt-5 flex items-center justify-center gap-1.5 text-[11px] text-white/40">
        <LockGlyph />
        <span>Secured by Google Sign-In</span>
      </div>
    </Card>
  );
}

function ShieldMark() {
  return (
    <div className="flex h-7 w-7 items-center justify-center rounded-md bg-dlsu/25 text-dlsu-light ring-1 ring-inset ring-dlsu-light/20">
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
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      </svg>
    </div>
  );
}

function LockGlyph() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-3 w-3"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="4" y="11" width="16" height="10" rx="2" />
      <path d="M8 11V7a4 4 0 0 1 8 0v4" />
    </svg>
  );
}
