import { StrictMode } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App.js";
import { AuthProvider } from "./contexts/AuthContext";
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
  if (root.hasChildNodes()) {
    hydrateRoot(root, app);
  } else {
    createRoot(root).render(app);
  }
}
