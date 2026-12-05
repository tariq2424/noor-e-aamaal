// Haramain ka 3D model (Kaaba + Masjid-e-Nabawi). Intro mein ghoom kar aata hai, peeche sunehri roshni aur chakra.
// Ye tasveer hai (asli 3D file nahi), isliye tilt aur parchhai CSS se lagti hai: halka, purane phone par bhi chalta hai.

import model from "../assets/images/haramain-3d.webp";

export default function Model3D({ delay, size }: { delay: number; size: string }) {
  const d = { ["--d" as string]: `${delay}s` };
  return (
    <div className="sp-stage" style={{ width: size, height: size }}>
      <span className="sp-glow" style={{ ...d, ["--d" as string]: `${delay + 0.8}s` }} />
      <div className="sp-logo3d sp-logo-wrap" style={{ ...d, width: "100%" }}>
        <svg viewBox="0 0 220 220" aria-hidden="true" className="sp-ring" style={d}>
          <circle cx="110" cy="110" r="106" fill="none" stroke="#e2bf55" strokeWidth="2" strokeDasharray="3 7" />
        </svg>
        <img src={model} alt="" className="absolute inset-0 h-full w-full object-contain" style={{ filter: "drop-shadow(0 14px 14px rgba(0,0,0,.55))" }} />
      </div>
    </div>
  );
}
