import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { HashRouter } from "react-router";
import App from "./App";
import { I18nProvider } from "./i18n";
import { askForPersistentStorage } from "./db/db";
import "./index.css";

// HashRouter isliye ki simple hosting par bhi alag-alag page ka link band na ho.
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

// Offline ke liye service worker (sirf build wale app mein; dev mein nahi, warna purana code atakta hai).
if ("serviceWorker" in navigator && import.meta.env.PROD) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch(() => {
      /* register na ho to app online waise hi chalti rahegi */
    });
  });
}
