import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import { DLSU_DOMAIN, isDlsuEmail } from "@/lib/dlsu";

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
    async signIn({ user, profile, account }) {
      if (account?.provider !== "google") return false;

      // Read email from both the ID-token profile and the normalized user
      // object. In Auth.js v5 (currently beta), `profile.email` is sometimes
      // undefined on the very first sign-in for a given browser/session,
      // while `user.email` is populated — checking both prevents a spurious
      // rejection on first attempt that would falsely look like a
      // "not a DLSU account" error.
      const email = profile?.email ?? user?.email;

      // Google marks unverified emails with `email_verified: false`. Treat
      // missing as verified (older tokens may omit the claim).
      const emailVerified = profile?.email_verified !== false;

      const allowed = emailVerified && isDlsuEmail(email);

      if (!allowed && process.env.NODE_ENV !== "production") {
        // Dev-only diagnostic. Don't log full tokens; email is not a secret
        // here since it's the thing we're gating on.
        console.warn("[auth] Rejected sign-in", {
          email: email ?? "(missing)",
          emailVerified,
          hasProfile: !!profile,
          hasUser: !!user,
        });
      }

      return allowed;
    },

    // Auth.js v5 beta doesn't always propagate `user.email` from the sign-in
    // event into the JWT (and therefore the session) reliably. Pin it here so
    // downstream server components can always read session.user.email.
    async jwt({ token, user, profile }) {
      const email = user?.email ?? profile?.email;
      if (email) token.email = email;
      return token;
    },
    async session({ session, token }) {
      if (session.user && typeof token.email === "string") {
        session.user.email = token.email;
      }
      return session;
    },
  },
});
