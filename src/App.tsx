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
  // splash ke peeche app load hota rehta hai
  const [showSplash, setShowSplash] = useState(isIntroOn);
  const hideSplash = useCallback(() => setShowSplash(false), []);

  // index.html ka green cover hatao
  useEffect(() => {
    if (showSplash || profileCount !== undefined) document.getElementById("boot")?.remove();
  }, [showSplash, profileCount]);

  return (
    <>
      {showSplash && <Splash onDone={hideSplash} />}
      <ExitGuard />
      {/* splash ke dauraan app chhupa rehta hai */}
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
