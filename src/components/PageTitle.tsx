import type { ReactNode } from "react";
import DomeEmblem from "./DomeEmblem";

// page title, gumbad icon ke saath
export default function PageTitle({ children }: { children: ReactNode }) {
  return (
    <div>
      <h2 className="flex items-center gap-2 text-xl font-bold">
        <DomeEmblem />
        {children}
      </h2>
      <div className="mt-1 h-[3px] w-14 rounded-full bg-gradient-to-r from-[#e2bf55] to-transparent" />
    </div>
  );
}
