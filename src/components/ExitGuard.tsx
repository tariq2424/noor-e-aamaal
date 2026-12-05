// Phone ka back button kisi bhi page par dabane par usi page par "ऐप बंद करें?" poochhta hai.
// Kaise: app khulte hi history mein ek guard entry daalte hain. Saare in-app links `replace` se chalte hain,
// isliye history hamesha [pehli entry, guard] hi rehti hai. Back dabane par popstate ko router tak
// pahunchne se pehle rok lete hain (capture + stopImmediatePropagation), guard par wapas aate hain
// aur popup dikhate hain. Isse page badalta nahi aur sab pages se guzarna nahi padta.
// "हाँ" par screen foran chhupa dete hain, phir seedha history se bahar nikalte hain.

import { useEffect, useRef, useState } from "react";
import { useI18n } from "../i18n";
import ConfirmDialog from "./ConfirmDialog";

let guardPushed = false;

export default function ExitGuard() {
  const { t } = useI18n();
  const [ask, setAsk] = useState(false);
  const leaving = useRef(false);
  const swallow = useRef(false); // guard par wapas lautne wala popstate bhi router tak na jaye

  useEffect(() => {
    if (!guardPushed) {
      guardPushed = true;
      window.history.pushState({ noorGuard: true }, "");
    }

    function onPop(e: PopStateEvent) {
      if (leaving.current) return;
      e.stopImmediatePropagation();
      if (swallow.current) {
        swallow.current = false;
        return;
      }
      swallow.current = true;
      window.history.go(1); // wapas guard entry par, usi page par rehte hue
      setAsk(true);
    }
    window.addEventListener("popstate", onPop, true);
    return () => window.removeEventListener("popstate", onPop, true);
  }, []);

  function exitApp() {
    leaving.current = true;
    // Band hone mein jo waqt lage, user ko khali screen dikhe, atka hua page nahi.
    document.documentElement.style.background = "#052a1e";
    document.body.style.visibility = "hidden";
    setAsk(false);
    window.history.go(-2);
    window.close();
  }

  if (!ask) return null;
  return (
    <ConfirmDialog
      title={t.exit.title}
      text={t.exit.text}
      yesLabel={t.exit.yes}
      noLabel={t.exit.no}
      onYes={exitApp}
      onNo={() => setAsk(false)}
    />
  );
}
