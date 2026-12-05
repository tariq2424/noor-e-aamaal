// Naam ke pehle akshar wala gol nishaan (member ke card par).

export default function Avatar({ name }: { name: string }) {
  const letter = Array.from(name.trim())[0] ?? "?";
  return (
    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-2 border-[#e2bf55] bg-gradient-to-br from-[#12905a] to-[#052a1e] text-xl font-bold text-[#fffdf6] shadow-md shadow-[#052a1e]/30">
      {letter.toUpperCase()}
    </span>
  );
}
