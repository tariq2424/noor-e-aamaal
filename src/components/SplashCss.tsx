// Shuruaati intro (kitaab wali): band kitaab -> kitaab khulti hai -> sunehri roshni -> 3D logo upar aata hai
// -> NOOR-E-AAMAAL -> dashboard. Kul ~4.8 second, "छोड़ें" se kabhi bhi hat sakta hai.
// Sirf CSS transform/opacity animation (phone par smooth), saari images app ke andar (offline bhi chalta hai).
// Settings mein "इंट्रो" band karne par ye dikhta hi nahi (src/config/intro.ts).
// Har cheez ka time src/index.css ke "bk-" animation mein hai (delay second mein).

import { useEffect, useRef, useState } from "react";
import { useI18n } from "../i18n";
import { jaaliStyle } from "./pattern";
import bookClosed from "../assets/intro/book-closed.webp";
import bookOpen from "../assets/intro/book-open.webp";
import logo from "../assets/intro/logo-3d.webp";

const TOTAL = 7600; // ms
const REDUCED_TOTAL = 2200;

// Images pehle decode ho jaayein, warna animation ke pehle frame atakte hain.
function preload(srcs: string[]): Promise<void> {
  const all = srcs.map(
    (src) =>
      new Promise<void>((resolve) => {
        const img = new Image();
        img.src = src;
        if (img.decode) img.decode().then(() => resolve(), () => resolve());
        else {
          img.onload = () => resolve();
          img.onerror = () => resolve();
        }
      }),
  );
  return Promise.race([Promise.all(all).then(() => undefined), new Promise<void>((r) => setTimeout(r, 1500))]);
}

export default function SplashCss({ onDone }: { onDone: () => void }) {
  const { t, language } = useI18n();
  const [ready, setReady] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const total = useRef(
    typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ? REDUCED_TOTAL : TOTAL,
  ).current;

  useEffect(() => {
    let alive = true;
    preload([bookClosed, bookOpen, logo]).then(() => alive && setReady(true));
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    if (!ready) return;
    const fade = window.setTimeout(() => setLeaving(true), total - 600);
    const done = window.setTimeout(onDone, total);
    return () => {
      window.clearTimeout(fade);
      window.clearTimeout(done);
    };
  }, [ready, onDone, total]);

  function skip() {
    setLeaving(true);
    window.setTimeout(onDone, 250);
  }

  return (
    <div
      className={"bk-root fixed inset-0 z-50 overflow-hidden text-center text-white " + (ready ? "bk-run" : "")}
      style={{
        backgroundColor: "#052a1e",
        backgroundImage:
          "radial-gradient(ellipse at 50% 42%, rgba(18,120,72,.55), transparent 62%), linear-gradient(180deg, #0a4a31 0%, #041f16 100%), " +
          jaaliStyle.backgroundImage,
        opacity: leaving ? 0 : 1,
        transition: "opacity 600ms ease",
      }}
      role="presentation"
    >
      <button onClick={skip} className="sp-skip z-10 rounded-full bg-white px-10 font-bold text-emerald-main shadow-lg shadow-black/40">
        {t.splash.skip}
      </button>

      {/* Kitaab aur roshni (peeche ki parat: poori khuli kitaab) */}
      <div className="bk-scene" aria-hidden="true">
        <div className="bk-rays" />
        <div className="bk-glow" />
        <img className="bk-closed" src={bookClosed} alt="" decoding="async" draggable={false} />
        <img className="bk-open" src={bookOpen} alt="" decoding="async" draggable={false} />
      </div>

      {/* Logo kitaab ke beech se nikalta hai, aur naam */}
      <div className="bk-col">
        <div className="bk-logo-wrap">
          <div className="bk-logo-glow" />
          <img className="bk-logo" src={logo} alt="" decoding="async" draggable={false} />
        </div>
        <div className="bk-line" />
        <h1 className={"bk-name " + (language === "en" ? "bk-name-en" : "")}>{t.appName}</h1>
        <p className="bk-sub">{t.splash.tagline}</p>
      </div>

      {/* Aage ki parat: kitaab ka neeche wala hissa dobara logo ke upar, taaki logo pannon ke beech se nikalta dikhe */}
      <div className="bk-scene bk-front" aria-hidden="true">
        <img className="bk-open bk-open-front" src={bookOpen} alt="" decoding="async" draggable={false} />
      </div>
    </div>
  );
}
