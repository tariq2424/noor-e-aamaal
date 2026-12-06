import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { HashRouter } from "react-router";
import App from "./App";
import { I18nProvider } from "./i18n";
import { askForPersistentStorage } from "./db/db";
import "./index.css";

// HashRouter: simple hosting par bhi links chalte hain
createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <I18nProvider>
      <HashRouter>
        <App />
      </HashRouter>
    </I18nProvider>
  </StrictMode>,
);

askForPersistentStorage();

// offline ke liye service worker (dev me nahi)
if ("serviceWorker" in navigator && import.meta.env.PROD) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch(() => {
      /* ignore */
    });
  });
}
