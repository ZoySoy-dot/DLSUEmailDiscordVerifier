import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { Card } from "@/components/Card";
import { SignOutButton } from "@/components/SignOutButton";

export default async function SuccessPage() {
  const session = await auth();
  if (!session?.user) redirect("/");

  const email = session.user.email ?? "unknown";

  return (
    <Card>
      <div className="flex items-center gap-2">
        <VerifiedBadge />
        <span className="text-[11px] font-medium uppercase tracking-[0.18em] text-dlsu-light">
          Verified
        </span>
      </div>

      <p className="mt-8 text-sm text-white/50">Signed in as</p>
      <p className="email-hero mt-2 break-all font-serif text-3xl leading-tight text-white sm:text-[34px]">
        {email}
      </p>

      <p className="mt-6 text-[15px] leading-relaxed text-white/65">
        You&rsquo;re all set. You can now return to Discord and use the verified
        role in the server.
      </p>

      <div className="mt-9 space-y-3">
        <Link
          href="https://discord.com/channels/@me"
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-dlsu px-5 py-3.5 text-[15px] font-medium text-white shadow-lg shadow-dlsu-dark/40 transition duration-150 hover:-translate-y-0.5 hover:bg-dlsu-light hover:shadow-xl active:translate-y-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-dlsu-light focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--focus-offset)]"
        >
          <DiscordGlyph />
          Return to Discord
        </Link>

        <div className="flex justify-center">
          <SignOutButton />
        </div>
      </div>
    </Card>
  );
}

function VerifiedBadge() {
  return (
    <div className="flex h-7 w-7 items-center justify-center rounded-full bg-dlsu/25 text-dlsu-light ring-1 ring-inset ring-dlsu-light/25">
      <svg
        viewBox="0 0 24 24"
        className="h-3.5 w-3.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M20 6 9 17l-5-5" />
      </svg>
    </div>
  );
}

function DiscordGlyph() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-4 w-4"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M20.317 4.369A19.79 19.79 0 0 0 16.558 3c-.163.29-.353.68-.484.99a18.4 18.4 0 0 0-4.147 0A9.9 9.9 0 0 0 11.432 3a19.75 19.75 0 0 0-3.762 1.369C4.02 9.756 3.204 15.001 3.612 20.17A19.94 19.94 0 0 0 8.61 22c.403-.55.762-1.135 1.07-1.75a13 13 0 0 1-1.688-.81c.142-.104.28-.213.415-.324a14.14 14.14 0 0 0 12.19 0c.136.11.274.22.416.324-.541.32-1.106.593-1.69.812a12.9 12.9 0 0 0 1.07 1.749 19.91 19.91 0 0 0 5.002-1.83c.494-6.03-.838-11.223-3.078-15.802zM9.68 16.157c-1.183 0-2.155-1.093-2.155-2.436 0-1.343.951-2.436 2.155-2.436 1.213 0 2.176 1.103 2.155 2.436 0 1.343-.952 2.436-2.155 2.436zm4.64 0c-1.184 0-2.155-1.093-2.155-2.436 0-1.343.95-2.436 2.155-2.436 1.212 0 2.175 1.103 2.155 2.436 0 1.343-.943 2.436-2.155 2.436z" />
    </svg>
  );
}
