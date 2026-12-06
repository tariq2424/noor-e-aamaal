// Back dabane par "dobara dabao" message.
// Web app khud ko band nahi kar sakti, isliye pehle back par sirf message dikhate hain,
// aur 3 sec ke andar dobara back dabe to phone ka asli back app band karta hai.
// History me hamesha 2 entry rakhte hain (isliye saare links replace se chalte hain).

import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router";
import { useI18n } from "../i18n";

const WAIT_MS = 3000;
let guardPushed = false;

// Ye listener module ke import hote hi lagta hai, router ke mount hone se pehle. Isliye router ke listener se
// ye listener router se pehle lagna chahiye, tabhi stopImmediatePropagation kaam karta hai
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
      // pehli entry ka url abhi ke page jaisa kar do, page ko chhue bina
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

  // message ke beech page badla to guard wapas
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
