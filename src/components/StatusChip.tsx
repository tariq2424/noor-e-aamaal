// active / inactive label (rang ke saath text bhi)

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
