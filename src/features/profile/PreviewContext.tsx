// Bina profile ke "sirf dekho" mode. Skip dabane par app khulta hai par kuch save nahi hota:
// member jodna aur backup lena "pehle profile banao" kehkar ruk jaata hai.
// Skip yaad rakha jaata hai (dobara kholne par seedha Home), jab tak profile nahi banti.

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import ConfirmDialog from "../../components/ConfirmDialog";
import { useI18n } from "../../i18n";

const KEY = "noor-profile-skipped";

function readSkipped(): boolean {
  try {
    return localStorage.getItem(KEY) === "1";
  } catch {
    return false;
  }
}

interface Value {
  skipped: boolean;
  preview: boolean; // skip kiya hua aur profile abhi nahi hai
  skip: () => void;
  startProfile: () => void; // "Profile banao": skip hatao, setup screen wapas
  guard: () => boolean; // true = aage badho; false = dialog dikha diya
}

const Ctx = createContext<Value>({ skipped: false, preview: false, skip: () => {}, startProfile: () => {}, guard: () => true });

export const usePreview = () => useContext(Ctx);

export function PreviewProvider({ hasProfile, children }: { hasProfile: boolean | undefined; children: ReactNode }) {
  const { t } = useI18n();
  const [skipped, setSkipped] = useState(readSkipped);
  const [ask, setAsk] = useState(false);

  const store = (v: boolean) => {
    try {
      if (v) localStorage.setItem(KEY, "1");
      else localStorage.removeItem(KEY);
    } catch {
      /* yaad na rahe to bas har baar setup screen aayegi */
    }
  };
  const skip = useCallback(() => {
    store(true);
    setSkipped(true);
  }, []);
  const startProfile = useCallback(() => {
    store(false);
    setSkipped(false);
    setAsk(false);
  }, []);

  // Profile ban gayi: purana skip bhool jao (taaki baad mein restore se profile hate to setup phir aaye).
  useEffect(() => {
    if (hasProfile === true && skipped) {
      store(false);
      setSkipped(false);
    }
  }, [hasProfile, skipped]);

  const preview = hasProfile === false && skipped;
  const guard = useCallback(() => {
    if (!preview) return true;
    setAsk(true);
    return false;
  }, [preview]);

  const value = useMemo(() => ({ skipped, preview, skip, startProfile, guard }), [skipped, preview, skip, startProfile, guard]);

  return (
    <Ctx.Provider value={value}>
      {children}
      {ask && (
        <ConfirmDialog
          safe
          title={t.profile.needTitle}
          text={t.profile.needText}
          yesLabel={t.profile.create}
          noLabel={t.profile.later}
          onYes={startProfile}
          onNo={() => setAsk(false)}
        />
      )}
    </Ctx.Provider>
  );
}
