// Capsule jaisa ON/OFF switch. Rang ke saath ON/OFF likha bhi rehta hai.
// Gol safed knob flex se beech mein rakha hai (upar-neeche barabar), sirf side mein sarakta hai.

export default function Switch({ on, onChange, label }: { on: boolean; onChange: () => void; label: string }) {
  return (
    <button
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={onChange}
      className={
        "relative flex h-10 w-[84px] shrink-0 items-center rounded-full border-2 px-[2px] text-xs font-bold tracking-wide transition-colors " +
        (on
          ? "border-[#052a1e] bg-gradient-to-b from-[#12905a] to-[#0b5d3b] text-white"
          : "border-ink/20 bg-gradient-to-b from-gray-200 to-gray-300 text-ink/60")
      }
    >
      <span className={"absolute top-1/2 -translate-y-1/2 " + (on ? "left-3" : "right-3")}>{on ? "ON" : "OFF"}</span>
      <span
        className="block h-8 w-8 rounded-full border border-black/10 bg-white shadow-md shadow-black/30 transition-transform duration-200"
        style={{ transform: on ? "translateX(44px)" : "translateX(0)" }}
      />
    </button>
  );
}
