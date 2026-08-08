"use client";

import { signIn } from "next-auth/react";

export function SignInButton({
  label = "Sign in with Google",
}: {
  label?: string;
}) {
  return (
    <button
      type="button"
      onClick={() => signIn("google", { callbackUrl: "/success" })}
      className="group inline-flex w-full items-center justify-center gap-3 rounded-xl bg-white px-5 py-3.5 text-[15px] font-medium text-neutral-900 shadow-lg shadow-black/30 ring-1 ring-inset ring-black/5 transition duration-150 hover:-translate-y-0.5 hover:bg-neutral-50 hover:shadow-xl active:translate-y-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-dlsu-light focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--focus-offset)]"
    >
      <GoogleG />
      <span>{label}</span>
    </button>
  );
}

function GoogleG() {
  // Google's official 4-color G mark. Users are trained to trust this exact
  // treatment as a phishing-resistant sign-in cue — do not restyle.
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5 shrink-0" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.16c-.27 1.4-1.07 2.59-2.29 3.39v2.85h3.69c2.17-2 3.43-4.93 3.43-8.48z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.94-2.91l-3.69-2.85c-1.02.69-2.32 1.09-4.25 1.09-3.27 0-6.03-2.21-7.02-5.17H1.16v3.24C3.14 21.3 7.24 24 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M4.98 14.16A7.14 7.14 0 0 1 4.6 12c0-.75.13-1.48.38-2.16V6.6H1.16C.42 8.24 0 10.06 0 12s.42 3.76 1.16 5.4l3.82-3.24z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.27-3.27C17.95 1.19 15.24 0 12 0 7.24 0 3.14 2.7 1.16 6.6l3.82 3.24C5.97 6.96 8.73 4.75 12 4.75z"
      />
    </svg>
  );
}
