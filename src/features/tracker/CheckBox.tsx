// Tracker ka bada tap wala dabba: ho gaya (hara, tick) ya baaki (khaali).
// Rang ke saath tick bhi dikhta hai, taaki sirf rang se samajhna na pade.

import { Check } from "lucide-react";

export default function CheckBox({ on, onClick, label, size = 44 }: { on: boolean; onClick: () => void; label: string; size?: number }) {
  return (
    <button
      role="checkbox"
      aria-checked={on}
      aria-label={label}
      onClick={onClick}
      style={{ width: size, height: size, minHeight: size }}
      className={
        "flex shrink-0 items-center justify-center rounded-xl border-2 transition-all duration-150 active:scale-90 " +
        (on
          ? "border-[#052a1e] bg-gradient-to-b from-[#12905a] to-emerald-main text-white shadow-md shadow-[#052a1e]/30"
          : "border-ink/25 bg-white text-transparent")
      }
    >
      <Check size={size * 0.6} strokeWidth={3} aria-hidden="true" />
    </button>
  );
}
