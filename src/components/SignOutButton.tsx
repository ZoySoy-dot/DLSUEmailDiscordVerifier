import { doSignOut } from "@/actions";

const DEFAULT_LINK_CLASS =
  "text-sm text-white/50 underline decoration-white/20 decoration-1 underline-offset-4 transition hover:text-white hover:decoration-white/60";

export function SignOutButton({
  className = DEFAULT_LINK_CLASS,
  label = "Sign out",
}: {
  className?: string;
  label?: string;
}) {
  return (
    <form action={doSignOut} className="contents">
      <button type="submit" className={className}>
        {label}
      </button>
    </form>
  );
}
