import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { Card } from "@/components/Card";
import { SignOutButton } from "@/components/SignOutButton";

export default async function SuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ discord?: string }>;
}) {
  const session = await auth();
  if (!session?.user) redirect("/");

  const { discord } = await searchParams;
  const connected = discord === "connected";
  const unlinked = discord === "unlinked";

  const email = session.user.email ?? "your DLSU account";
  const inviteUrl =
    process.env.NEXT_PUBLIC_DISCORD_INVITE_URL ||
    "https://discord.com/channels/@me";

  return (
    <Card>
      <div className="flex items-center gap-2">
        <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-dlsu">
          {connected
            ? "All done"
            : unlinked
              ? "Discord unlinked"
              : "One step to go"}
        </span>
      </div>

      <StepRow
        n={1}
        title="DLSU account verified"
        state="done"
        body={
          <p className="email-hero mt-1.5 break-all font-serif text-2xl leading-tight text-gray-900 sm:text-[26px]">
            {email}
          </p>
        }
      />

      <Divider />

      <StepRow
        n={2}
        title={connected ? "Discord connected" : "Connect your Discord"}
        state={connected ? "done" : "current"}
        body={
          connected ? (
            <p className="mt-1.5 text-[15px] leading-relaxed text-gray-600">
              Head back to the server &mdash; your verified role should appear
              shortly.
            </p>
          ) : unlinked ? (
            <p className="mt-1.5 text-[15px] leading-relaxed text-gray-600">
              Your Discord account has been unlinked. The verified role will be
              removed shortly. You can reconnect anytime.
            </p>
          ) : (
            <p className="mt-1.5 text-[15px] leading-relaxed text-gray-600">
              Link your Discord account so the server can grant you the
              verified role automatically.
            </p>
          )
        }
      />

      <div className="mt-8 space-y-3">
        {connected ? (
          <>
            <Link
              href={inviteUrl}
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-dlsu px-5 py-3 text-[15px] font-medium text-white shadow-sm transition duration-150 hover:bg-dlsu-dark focus:outline-none focus-visible:ring-2 focus-visible:ring-dlsu focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--focus-offset)]"
            >
              <DiscordGlyph />
              Return to Discord
            </Link>
            <Link
              href="/api/discord/authorize?mode=unlink"
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white px-5 py-3 text-[15px] font-medium text-gray-700 shadow-sm transition duration-150 hover:bg-gray-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-gray-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--focus-offset)]"
            >
              Unlink Discord
            </Link>
          </>
        ) : (
          <Link
            href="/api/discord/authorize"
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#5865F2] px-5 py-3 text-[15px] font-medium text-white shadow-sm transition duration-150 hover:bg-[#4752C4] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#5865F2] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--focus-offset)]"
          >
            <DiscordGlyph />
            {unlinked ? "Reconnect Discord" : "Connect Discord"}
          </Link>
        )}

        <div className="flex justify-center pt-1">
          <SignOutButton />
        </div>
      </div>
    </Card>
  );
}

function StepRow({
  n,
  title,
  state,
  body,
}: {
  n: number;
  title: string;
  state: "done" | "current";
  body: React.ReactNode;
}) {
  const done = state === "done";
  return (
    <div className="mt-6 flex gap-4">
      <div
        className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold ${
          done
            ? "bg-dlsu text-white"
            : "border border-gray-300 bg-white text-gray-500"
        }`}
        aria-hidden="true"
      >
        {done ? <CheckGlyph /> : n}
      </div>
      <div className="min-w-0 flex-1">
        <p
          className={`text-[13px] font-medium ${
            done ? "text-gray-500" : "text-gray-900"
          }`}
        >
          {title}
        </p>
        {body}
      </div>
    </div>
  );
}

function Divider() {
  return <div className="mt-6 h-px w-full bg-gray-100" />;
}

function CheckGlyph() {
  return (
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
