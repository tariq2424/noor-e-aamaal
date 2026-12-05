// Home screen par phone ka back button dabane par seedha band hone ki jagah poochhta hai: "ऐप बंद करें?"
// Trick: app khulte hi history mein ek extra entry daalte hain. Back dabane par wahi entry hat'ti hai,
// hum popup dikhate hain aur entry wapas daal dete hain. "हाँ" par poori history peeche karke band karte hain.
// Note: browser ka tab script se band nahi hota; install ki hui app (PWA) mein ye seedha bahar nikal deta hai.

import { useEffect, useRef, useState } from "react";
import { useI18n } from "../i18n";
import ConfirmDialog from "./ConfirmDialog";

export default function ExitGuard() {
  const { t } = useI18n();
  const [ask, setAsk] = useState(false);
  const leaving = useRef(false);

  useEffect(() => {
    window.history.pushState({ noorGuard: true }, "");

    function onPop(e: PopStateEvent) {
      if (leaving.current) return;
      // Guard wali entry par aaye to kuch nahi karna. App ki sabse pehli entry (router ka idx 0) par
      // wapas aaye matlab ab app se bahar jaane wale hain: tab poochho.
      if (e.state?.idx === 0) {
        window.history.pushState({ noorGuard: true }, "");
        setAsk(true);
      }
    }
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  function exitApp() {
    leaving.current = true;
    setAsk(false);
    window.history.go(-2);
    // Agar peeche kuch nahi tha (naya tab), to band karne ki koshish.
    window.setTimeout(() => window.close(), 300);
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
