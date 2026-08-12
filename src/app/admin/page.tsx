import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { SignOutButton } from "@/components/SignOutButton";
import { isAdminEmail } from "@/lib/admin";
import { prisma } from "@/lib/prisma";
import { RevokeButton } from "./RevokeButton";

// Server-rendered admin console. Every request re-runs the DLSU session check
// AND the admin allowlist check — never trust middleware to have gated this,
// since middleware only proves "signed in", not "signed in as admin".
export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const session = await auth();
  const email = session?.user?.email;
  if (!isAdminEmail(email)) {
    redirect("/");
  }

  const accounts = await prisma.linkedAccount.findMany({
    orderBy: [{ revokedAt: "asc" }, { linkedAt: "desc" }],
  });

  const activeCount = accounts.filter((a) => !a.revokedAt).length;
  const revokedCount = accounts.length - activeCount;

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-10 sm:py-14">
      <div className="mb-8 flex items-start justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-dlsu">
            Admin console
          </p>
          <h1 className="mt-2 font-serif text-3xl leading-tight tracking-tight text-gray-900 sm:text-[36px]">
            Linked accounts
          </h1>
          <p className="mt-2 text-[14px] text-gray-600">
            Signed in as{" "}
            <span className="font-medium text-gray-900">{email}</span>.
          </p>
        </div>
        <SignOutButton />
      </div>

      <div className="mb-6 flex flex-wrap gap-3">
        <StatPill label="Total" value={accounts.length} />
        <StatPill label="Active" value={activeCount} tone="green" />
        <StatPill label="Revoked" value={revokedCount} tone="gray" />
      </div>

      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-card">
        <table className="min-w-full divide-y divide-gray-100 text-left text-[13px]">
          <thead className="bg-gray-50 text-[11px] font-semibold uppercase tracking-wide text-gray-500">
            <tr>
              <Th>DLSU email</Th>
              <Th>Discord</Th>
              <Th>Linked</Th>
              <Th>Status</Th>
              <Th className="text-right">Actions</Th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {accounts.length === 0 && (
              <tr>
                <td
                  colSpan={5}
                  className="px-4 py-10 text-center text-gray-500"
                >
                  No accounts have linked yet.
                </td>
              </tr>
            )}
            {accounts.map((a) => {
              const display = a.discordGlobalName
                ? `${a.discordGlobalName} (@${a.discordUsername})`
                : `@${a.discordUsername}`;
              const revoked = !!a.revokedAt;
              return (
                <tr key={a.discordUserId} className="hover:bg-gray-50/50">
                  <Td className="font-medium text-gray-900 break-all">
                    {a.dlsuEmail}
                  </Td>
                  <Td>
                    <div className="text-gray-900">{display}</div>
                    <div className="text-[11px] text-gray-500">
                      id: {a.discordUserId}
                    </div>
                  </Td>
                  <Td className="text-gray-600">
                    <div>{formatDate(a.linkedAt)}</div>
                    {a.updatedAt.getTime() !== a.linkedAt.getTime() && (
                      <div className="text-[11px] text-gray-400">
                        updated {formatDate(a.updatedAt)}
                      </div>
                    )}
                  </Td>
                  <Td>
                    {revoked ? (
                      <div>
                        <StatusBadge tone="gray">Revoked</StatusBadge>
                        <div className="mt-1 text-[11px] text-gray-500">
                          {formatDate(a.revokedAt!)}
                          {a.revokedBy && (
                            <>
                              {" · by "}
                              <span className="text-gray-700">
                                {a.revokedBy}
                              </span>
                            </>
                          )}
                        </div>
                      </div>
                    ) : (
                      <StatusBadge tone="green">Active</StatusBadge>
                    )}
                  </Td>
                  <Td className="text-right">
                    {!revoked && (
                      <RevokeButton
                        discordUserId={a.discordUserId}
                        label={display}
                      />
                    )}
                  </Td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <p className="mt-6 text-[12px] text-gray-500">
        Revoking pushes{" "}
        <code className="rounded bg-gray-100 px-1 py-0.5">
          dlsu_verified = 0
        </code>{" "}
        to Discord using the user&apos;s stored refresh token. Discord will
        strip the linked role on its next re-evaluation. The row is kept for
        audit history.
      </p>
    </div>
  );
}

function StatPill({
  label,
  value,
  tone = "dlsu",
}: {
  label: string;
  value: number;
  tone?: "dlsu" | "green" | "gray";
}) {
  const tones: Record<string, string> = {
    dlsu: "bg-dlsu/10 text-dlsu ring-dlsu/20",
    green: "bg-green-50 text-green-700 ring-green-200",
    gray: "bg-gray-100 text-gray-700 ring-gray-200",
  };
  return (
    <div
      className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-[12px] font-medium ring-1 ring-inset ${tones[tone]}`}
    >
      <span className="uppercase tracking-wide opacity-75">{label}</span>
      <span className="tabular-nums">{value}</span>
    </div>
  );
}

function StatusBadge({
  tone,
  children,
}: {
  tone: "green" | "gray";
  children: React.ReactNode;
}) {
  const tones: Record<string, string> = {
    green: "bg-green-50 text-green-700 ring-green-200",
    gray: "bg-gray-100 text-gray-700 ring-gray-200",
  };
  return (
    <span
      className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium ring-1 ring-inset ${tones[tone]}`}
    >
      {children}
    </span>
  );
}

function Th({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <th className={`px-4 py-3 ${className}`} scope="col">
      {children}
    </th>
  );
}

function Td({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return <td className={`px-4 py-3 align-top ${className}`}>{children}</td>;
}

function formatDate(d: Date) {
  return d.toLocaleString("en-PH", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}
