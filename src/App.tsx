import { useCallback, useEffect, useState } from "react";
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
  // Splash ke peeche app pehle se load hota rehta hai, isliye splash ke baad foran khulta hai.
  const [showSplash, setShowSplash] = useState(isIntroOn);
  const hideSplash = useCallback(() => setShowSplash(false), []);

  // index.html ka hara "boot" parda: intro (ya Splash ke band hone par dashboard) ke aate hi hat jaata hai.
  useEffect(() => {
    document.getElementById("boot")?.remove();
  }, []);

  return (
    <>
      {showSplash && <Splash onDone={hideSplash} />}
      <ExitGuard />
      {/* Intro chalte waqt dashboard dikhna nahi chahiye, par peeche load hota rehta hai */}
      <div style={showSplash ? { visibility: "hidden" } : undefined}>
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
      </div>
    </>
  );
}
