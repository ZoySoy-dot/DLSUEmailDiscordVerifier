import { isDlsuEmail } from "@/lib/dlsu";

// Admin allowlist. Populated from the ADMIN_EMAILS env var (comma separated),
// then normalised to lowercase and trimmed so the check is punctuation-safe.
// Also required to be a DLSU email — we never grant admin to a non-DLSU
// account even if it were mistakenly listed.
function adminSet(): Set<string> {
  const raw = process.env.ADMIN_EMAILS ?? "";
  return new Set(
    raw
      .split(",")
      .map((s) => s.trim().toLowerCase())
      .filter((s) => s.length > 0 && isDlsuEmail(s)),
  );
}

export function isAdminEmail(email: string | null | undefined): boolean {
  if (!email) return false;
  return adminSet().has(email.trim().toLowerCase());
}
