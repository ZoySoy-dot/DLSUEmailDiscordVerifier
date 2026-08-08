import NextAuth from "next-auth";
import Google from "next-auth/providers/google";

const DLSU_DOMAIN = "dlsu.edu.ph";

function isDlsuEmail(email: string | null | undefined): boolean {
  if (!email) return false;
  const lower = email.toLowerCase();
  const at = lower.lastIndexOf("@");
  if (at === -1) return false;
  return lower.slice(at + 1) === DLSU_DOMAIN;
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [
    Google({
      clientId: process.env.AUTH_GOOGLE_ID,
      clientSecret: process.env.AUTH_GOOGLE_SECRET,
      authorization: {
        params: {
          // `hd` narrows the Google account picker to a hosted domain.
          // This is a UX hint only — a determined user can bypass it, so
          // the real domain enforcement lives in the signIn callback below.
          hd: DLSU_DOMAIN,
          prompt: "select_account",
        },
      },
    }),
  ],
  pages: {
    signIn: "/",
    error: "/error",
  },
  callbacks: {
    async signIn({ profile, account }) {
      if (account?.provider !== "google") return false;
      // Prefer the verified email straight from the Google ID token profile.
      // Never trust anything the client sent.
      return isDlsuEmail(profile?.email);
    },
  },
});
