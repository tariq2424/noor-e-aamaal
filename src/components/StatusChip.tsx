// Chhota goli jaisa label, jaise "एक्टिव" ya "इनएक्टिव".
// Rang ke saath shabd bhi likha rehta hai, taaki sirf rang se matlab na samajhna pade.

export default function StatusChip({ on, label }: { on: boolean; label: string }) {
  return (
    <span
      className={
        "shrink-0 rounded-full px-3 py-1 text-sm font-bold " +
        (on ? "bg-emerald-soft text-emerald-main" : "bg-gray-200 text-gray-600")
      }
    >
      {label}
    </span>
  );
}
