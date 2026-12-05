// Poore app ka ek hi button. Teen roop: primary (hara), secondary (safed), danger (laal kinara).

import type { ButtonHTMLAttributes, ReactNode } from "react";

type Variant = "primary" | "secondary" | "danger";

const styles: Record<Variant, string> = {
  primary: "bg-gradient-to-b from-[#0f7a4c] to-emerald-main text-white border-2 border-emerald-deep shadow-md shadow-[#052a1e]/30 active:from-emerald-main active:to-emerald-deep",
  secondary: "bg-white text-ink border-2 border-ink/20 active:bg-emerald-soft",
  danger: "bg-white text-red-700 border-2 border-red-300 active:bg-red-50",
};

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  icon?: ReactNode;
}

export default function Button({ variant = "secondary", icon, children, className = "", ...rest }: Props) {
  return (
    <button
      type="button"
      className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 font-bold transition-all duration-150 active:scale-[0.97] ${styles[variant]} ${className}`}
      {...rest}
    >
      {icon}
      {children}
    </button>
  );
}
