export const DLSU_DOMAIN = "dlsu.edu.ph";

/**
 * True if the email belongs to DLSU. Matches the base domain and any subdomain
 * (e.g. student.dlsu.edu.ph, ce.dlsu.edu.ph), tolerates surrounding whitespace
 * and any casing, and returns false for anything falsy or malformed.
 */
export function isDlsuEmail(email: string | null | undefined): boolean {
  if (!email) return false;
  const lower = email.trim().toLowerCase();
  const at = lower.lastIndexOf("@");
  if (at === -1) return false;
  const domain = lower.slice(at + 1);
  return domain === DLSU_DOMAIN || domain.endsWith("." + DLSU_DOMAIN);
}
