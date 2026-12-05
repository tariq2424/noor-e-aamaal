// App khulte hi dikhne wali shuruaati screen (intro): 3D logo ghoom kar aata hai, phir naam aur subtitle.
// ~6.5 second chalta hai, "छोड़ें" se kabhi bhi hat sakta hai.
// Settings mein "इंट्रो" band karne par ye dikhta hi nahi (src/config/intro.ts).
// Sirf CSS animation hai. Saari images app ke andar hain, isliye offline bhi chalta hai.

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useI18n } from "../i18n";
import Model3D from "./Model3D";
import { jaaliStyle } from "./pattern";

// Har cheez kab shuru ho (second mein). Time badalna ho to sirf yahin badlo.
const T = {
  logo: 0.3,
  line: 1.9,
  name: 2.2,
  subtitle: 2.9,
  total: 6500,
};

const at = (seconds: number) => ({ "--d": `${seconds}s` }) as CSSProperties;
const scene = (inAt: number) => ({ "--in": `${inAt}s` }) as CSSProperties;

export default function Splash({ onDone }: { onDone: () => void }) {
  const { t, language } = useI18n();
  const [leaving, setLeaving] = useState(false);
  // "Animation kam karo" chuna ho to chhota rakhte hain (sirf scene 2).
  const total = useRef(
    typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ? 2500 : T.total,
  ).current;

  useEffect(() => {
    const fade = window.setTimeout(() => setLeaving(true), total - 700);
    const done = window.setTimeout(onDone, total);
    return () => {
      window.clearTimeout(fade);
      window.clearTimeout(done);
    };
  }, [onDone, total]);

  function skip() {
    setLeaving(true);
    window.setTimeout(onDone, 250);
  }

  return (
    <div
      className={
        "fixed inset-0 z-50 overflow-hidden text-center text-white transition-opacity duration-700 " +
        (leaving ? "opacity-0" : "opacity-100")
      }
      style={{
        ...jaaliStyle,
        backgroundColor: "#052a1e",
        backgroundImage:
          "radial-gradient(circle at 50% 32%, rgba(226,191,85,.32), transparent 58%), linear-gradient(180deg, #0b5d3b 0%, #052a1e 80%), " +
          jaaliStyle.backgroundImage,
      }}
      role="presentation"
    >
      <button onClick={skip} className="sp-skip z-10 rounded-full bg-white px-10 font-bold text-emerald-main shadow-lg shadow-black/40">
        {t.splash.skip}
      </button>

      {/* Scene 2: 3D logo aur naam */}
      <div className="sp-scene sp-s2 flex flex-col items-center justify-center px-6" style={scene(0)}>
        <Model3D delay={T.logo} size="min(300px, 72vw, 40vh)" />
        <div className="sp-in mt-6 h-px w-24 bg-[#e2bf55]" style={at(T.line)} />
        <h1
          className={"sp-in mt-4 text-3xl font-bold text-[#fffdf6] sm:text-4xl " + (language === "en" ? "uppercase tracking-[0.12em]" : "")}
          style={at(T.name)}
        >
          {t.appName}
        </h1>
        <p className="sp-in mt-2 text-gold-soft" style={at(T.subtitle)}>
          {t.subtitle}
        </p>
      </div>
    </div>
  );
}
