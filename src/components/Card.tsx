import type { ReactNode } from "react";

export function Card({ children }: { children: ReactNode }) {
  return (
    <div className="animate-card-in relative w-full max-w-md">
      <div className="pointer-events-none absolute -inset-px rounded-[26px] bg-gradient-to-b from-white/10 via-white/[0.02] to-transparent" />
      <div className="relative rounded-[25px] border border-white/[0.06] bg-surface-raised p-8 shadow-card sm:p-10">
        {children}
      </div>
    </div>
  );
}
