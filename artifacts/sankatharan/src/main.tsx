import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";
import "./i18n";

createRoot(document.getElementById("root")!).render(<App />);

// Register service worker + request push notification permission
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker
      .register("/sw.js", { scope: "/" })
      .then(() => {
        // Ask for notification permission after 10 s (non-intrusive)
        if ("Notification" in window && Notification.permission === "default") {
          setTimeout(() => {
            Notification.requestPermission().then(perm => {
              if (perm === "granted") {
                // Welcome local notification as demo
                new Notification("🪔 संकटहरण", {
                  body: "आज का राशिफल और पंचांग देखें!",
                  icon: "/icon-192.svg",
                });
              }
            });
          }, 10_000);
        }
      })
      .catch(() => { /* SW unavailable in dev proxy — silent */ });
  });
}
