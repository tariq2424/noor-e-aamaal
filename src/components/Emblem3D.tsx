// 3D jaisa gol logo: peeche ghoomta sunehri sitara-chakra, beech mein hara gumbad, neeche badal.
// Gehrai ke liye perspective + tilt + parchhai lagti hai (sab CSS, halka). Design hamara apna hai.

import emblem from "../assets/emblem.svg";

export default function Emblem3D({ delay, size }: { delay: number; size: string }) {
  return (
    <div className="sp-stage" style={{ width: size, height: size }}>
      <div className="sp-logo3d sp-logo-wrap" style={{ ["--d" as string]: `${delay}s`, width: "100%" }}>
        {/* Peeche ghoomta sunehri chakra */}
        <svg viewBox="0 0 220 220" aria-hidden="true" className="sp-ring" style={{ ["--d" as string]: `${delay}s` }}>
          <circle cx="110" cy="110" r="106" fill="none" stroke="#e2bf55" strokeWidth="2" strokeDasharray="3 7" />
          <path
            d="M110 6l18 42 42-18-18 42 42 18-42 18 18 42-42-18-18 42-18-42-42 18 18-42-42-18 42-18-18-42 42 18z"
            fill="none"
            stroke="#e2bf55"
            strokeOpacity=".55"
            strokeWidth="1.5"
          />
        </svg>
        <div className="sp-disc">
          <img src={emblem} alt="" className="h-full w-full" />
          <span className="sp-shine" style={{ ["--d" as string]: `${delay + 1.0}s` }} />
        </div>
      </div>
    </div>
  );
}
