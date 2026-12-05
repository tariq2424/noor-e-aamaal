// Safed dabba jisme har section ka content rehta hai.

import type { ReactNode } from "react";

export default function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <section className={`rounded-2xl border border-gold/40 bg-white p-4 shadow-md shadow-[#052a1e]/10 ${className}`}>{children}</section>;
}
