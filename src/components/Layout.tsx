// Har screen ka dhaancha: upar hara header, beech mein screen, neeche 3 bade button.
// Phone par ek column, bade screen (tablet/desktop) par chaudi jagah.

import { useEffect } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { db } from "../db/db";
import { NavLink, Outlet, useLocation } from "react-router";
import { ClipboardCheck, History, House, Settings, Users } from "lucide-react";
import { useI18n } from "../i18n";
import HeroArt from "./HeroArt";
import { jaaliStyle } from "./pattern";
import { usePreview } from "../features/profile/PreviewContext";

export default function Layout() {
  const { t } = useI18n();
  const { pathname } = useLocation();
  const { preview, startProfile } = usePreview();
  const me = useLiveQuery(() => db.members.filter((m) => m.isSelf === true).first());

  // Screen badalne par page hamesha upar se dikhe.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  const tabs = [
    { to: "/", label: t.nav.home, icon: House },
    { to: "/tracker", label: t.nav.tracker, icon: ClipboardCheck },
    { to: "/history", label: t.nav.history, icon: History },
    { to: "/members", label: t.nav.members, icon: Users },
    { to: "/settings", label: t.nav.settings, icon: Settings },
  ];

  return (
    <div className="min-h-screen">
      <header
        className="border-b-4 border-[#e2bf55] text-white shadow-lg shadow-[#052a1e]/30"
        style={{ ...jaaliStyle, backgroundImage: "linear-gradient(160deg, #052a1e 0%, #0b5d3b 70%, #0f7a4c 100%), " + jaaliStyle.backgroundImage }}
      >
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-4">
          <div className="min-w-0 flex-1 break-words">
            <p className="text-sm text-gold-soft">{me ? `${t.salam}, ${me.name}` : t.salam}</p>
            <h1 className="text-2xl font-bold leading-tight text-[#fffdf6] drop-shadow">{t.appName}</h1>
            <p className="text-sm text-white/80">{t.subtitle}</p>
          </div>
          <HeroArt />
        </div>
      </header>

      {preview && (
        <div className="border-b border-gold/50 bg-gold-soft">
          <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-2">
            <p className="min-w-0 break-words text-sm font-bold text-emerald-deep">{t.profile.notCreated}</p>
            <button onClick={startProfile} className="min-h-10 shrink-0 rounded-xl bg-emerald-main px-4 text-sm font-bold text-white active:scale-95">
              {t.profile.create}
            </button>
          </div>
        </div>
      )}

      <main className="mx-auto max-w-5xl px-4 pb-28 pt-4">
        <div key={pathname} className="page-in">
          <Outlet />
        </div>
      </main>

      <nav className="fixed inset-x-0 bottom-0 z-10 border-t border-gold/40 bg-[#fffdf6] shadow-[0_-4px_14px_rgba(5,42,30,.12)]">
        <ul className="mx-auto grid max-w-5xl grid-cols-5">
          {tabs.map(({ to, label, icon: Icon }) => (
            <li key={to} className="min-w-0">
              <NavLink
                replace
                to={to}
                end={to === "/"}
                className={({ isActive }) =>
                  "flex flex-col items-center justify-center gap-1 border-t-4 py-2 text-[length:min(0.75rem,3.3vw)] transition-colors duration-200 active:bg-emerald-soft sm:text-sm " +
                  (isActive ? "border-[#e2bf55] font-bold text-emerald-main" : "border-transparent text-ink/60")
                }
              >
                <Icon size={24} aria-hidden="true" />
                <span className="max-w-full px-0.5 text-center leading-tight [overflow-wrap:anywhere]">{label}</span>
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
