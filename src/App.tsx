import { useCallback, useEffect, useState } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { db } from "./db/db";
import ProfileSetup from "./features/profile/ProfileSetup";
import { PreviewProvider, usePreview } from "./features/profile/PreviewContext";
import { Navigate, Route, Routes } from "react-router";
import Splash from "./components/Splash";
import ExitGuard from "./components/ExitGuard";
import { isIntroOn } from "./config/intro";
import Layout from "./components/Layout";
import HomePage from "./features/home/HomePage";
import TrackerPage from "./features/tracker/TrackerPage";
import HistoryPage from "./features/history/HistoryPage";
import MembersPage from "./features/members/MembersPage";
import ReportPage from "./features/report/ReportPage";
import SettingsPage from "./features/settings/SettingsPage";

export default function App() {
  const profileCount = useLiveQuery(() => db.members.filter((m) => m.isSelf === true).count());
  return (
    <PreviewProvider hasProfile={profileCount === undefined ? undefined : profileCount > 0}>
      <AppBody profileCount={profileCount} />
    </PreviewProvider>
  );
}

function AppBody({ profileCount }: { profileCount: number | undefined }) {
  const { skipped, skip } = usePreview();
  // Splash ke peeche app pehle se load hota rehta hai, isliye splash ke baad foran khulta hai.
  const [showSplash, setShowSplash] = useState(isIntroOn);
  const hideSplash = useCallback(() => setShowSplash(false), []);

  // index.html ka hara "boot" parda: intro dikhe ya database padha jaa chuka ho, tab hat jaata hai.
  useEffect(() => {
    if (showSplash || profileCount !== undefined) document.getElementById("boot")?.remove();
  }, [showSplash, profileCount]);

  return (
    <>
      {showSplash && <Splash onDone={hideSplash} />}
      <ExitGuard />
      {/* Intro chalte waqt dashboard dikhna nahi chahiye, par peeche load hota rehta hai */}
      <div style={showSplash ? { visibility: "hidden" } : undefined}>
      {profileCount === 0 && !skipped ? (
        <ProfileSetup onSkip={skip} />
      ) : profileCount === undefined ? null : (
      <Routes>
      <Route element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path="tracker" element={<TrackerPage />} />
        <Route path="report" element={<ReportPage />} />
        <Route path="history" element={<HistoryPage />} />
        <Route path="members" element={<MembersPage />} />
        <Route path="settings" element={<SettingsPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
      </Routes>
      )}
      </div>
    </>
  );
}
