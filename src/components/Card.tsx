import type { ReactNode } from "react";

export function Card({ children }: { children: ReactNode }) {
  return (
    <div className="animate-card-in w-full max-w-md">
      <div className="rounded-2xl border border-gray-200 bg-white p-8 shadow-card sm:p-10">
        {children}
      </div>
    </div>
  );
}
