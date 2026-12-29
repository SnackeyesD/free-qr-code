import { StrictMode } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App.js";
import { AuthProvider } from "./contexts/AuthContext";
import { langueDuChemin } from "./i18n/langue";
import { SeoManager } from "./seo/SeoManager";
import "./index.css";

const root = document.getElementById("root");
const app = (
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <SeoManager />
        <App />
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>
);

if (root) {
  // 404.html n'existe qu'en français : sous /en, on repart d'une page vide.
  if (document.documentElement.lang !== langueDuChemin(window.location.pathname)) {
    root.replaceChildren();
  }
  if (root.hasChildNodes()) {
    hydrateRoot(root, app);
  } else {
    createRoot(root).render(app);
  }
}
