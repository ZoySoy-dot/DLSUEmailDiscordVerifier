import { doSignOut } from "@/actions";

const DEFAULT_LINK_CLASS =
  "text-sm text-gray-500 underline decoration-gray-300 decoration-1 underline-offset-4 transition hover:text-gray-900 hover:decoration-gray-500";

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
