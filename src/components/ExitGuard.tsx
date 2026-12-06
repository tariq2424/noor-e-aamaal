// Back button par "dobara dabao to band hoga" (Android ka jaana-pehchana tareeka).
// Web app khud ko script se band nahi kar sakti (installed app mein bhi nahi), isliye band karne ka kaam
// phone ke asli back button se hi karwate hain:
//  1. History hamesha [pehli entry, guard] rakhte hain (in-app links `replace` se chalte hain).
//  2. Back dabane par hum pehli entry par pahunch jaate hain. Us entry ko abhi wale page ke URL se badal dete hain
//     (page wahi rehta hai) aur "फिर से Back दबाएँ" ka sandesh dikhate hain.
//  3. Ab hum history ki sabse pehli entry par hain, isliye 2.5 second mein dobara Back dabane par phone khud app band karta hai.
//  4. Koi dobara nahi dabata to sandesh hat'ta hai aur guard wapas daal dete hain.
// Agar is beech user kisi page par jaata hai, to bhi guard turant wapas aa jaata hai.
// Popstate ko hum router se PEHLE pakadte hain (module khulte hi listener lagta hai) aur router ko khabar hi nahi
// dete. Isliye back dabane par page dobara load/refresh jaisa nahi hota, sirf sandesh aata hai.

import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router";
import { useI18n } from "../i18n";

const WAIT_MS = 2500;
let guardPushed = false;

// Ye listener module ke import hote hi lagta hai, router ke mount hone se pehle. Isliye router ke listener se
// pehle chalta hai aur stopImmediatePropagation se router tak back ki khabar jaati hi nahi.
let onBack: (() => void) | null = null;
window.addEventListener(
  "popstate",
  (e) => {
    if (!onBack) return;
    e.stopImmediatePropagation();
    onBack();
  },
  true,
);

export default function ExitGuard() {
  const { t } = useI18n();
  const loc = useLocation();
  const here = loc.pathname + loc.search;
  const lastGood = useRef(here);
  lastGood.current = here;
  const [armed, setArmed] = useState(false);
  const armedRef = useRef(false);
  const timer = useRef<number | undefined>(undefined);

  function pushGuard() {
    window.history.pushState({ noorGuard: true }, "", `#${lastGood.current}`);
  }

  function disarm() {
    window.clearTimeout(timer.current);
    armedRef.current = false;
    setArmed(false);
  }

  useEffect(() => {
    if (!guardPushed) {
      guardPushed = true;
      pushGuard();
    }
    onBack = () => {
      // Hum history ki pehli entry par aa gaye; uska URL abhi wale page ka kar dete hain (page ko chhue bina).
      window.history.replaceState(window.history.state, "", `#${lastGood.current}`);
      if (armedRef.current) return;
      armedRef.current = true;
      setArmed(true);
      timer.current = window.setTimeout(() => {
        disarm();
        pushGuard();
      }, WAIT_MS);
    };
    return () => {
      onBack = null;
      window.clearTimeout(timer.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Sandesh dikhte waqt user kisi aur page par gaya: guard wapas, sandesh band.
  useEffect(() => {
    if (armedRef.current) {
      disarm();
      pushGuard();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [here]);

  if (!armed) return null;
  return (
    <div
      role="status"
      className="notice-in pointer-events-none fixed inset-x-0 bottom-24 z-50 flex justify-center px-4"
    >
      <p className="max-w-full break-words rounded-full bg-[#052a1e] px-5 py-3 text-center text-sm font-bold text-[#fffdf6] shadow-lg shadow-black/30 ring-1 ring-[#e2bf55]">
        {t.exit.toast}
      </p>
    </div>
  );
}
