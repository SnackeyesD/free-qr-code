import { Hono } from "hono";
import {
  corsMiddleware,
  errorHandler,
  requestIdMiddleware,
} from "./middlewares/common.js";
import { authRoutes } from "./routes/auth.js";
import { userRoutes } from "./routes/user.js";
import { qrCodeRoutes } from "./routes/qrcode.js";
import { ficheRoutes } from "./routes/fiche.js";
import { fichePubliqueRoutes } from "./routes/fiche-publique.js";
import { templatesRoutes } from "./routes/templates.js";
import { routingRoutes } from "./routes/routing.js";
import { redirectRoutes } from "./routes/redirect.js";
import { consentRoutes, consentementRoutes } from "./routes/consent.js";
import { statsRoutes } from "./routes/stats.js";
import { adminRoutes, trackingRoutes } from "./routes/admin.js";
import { adminDashboardRoutes, dashboardRoutes } from "./routes/dashboard.js";
import { apiKeyRoutes } from "./routes/api-keys.js";
import { logRoutes } from "./routes/logs.js";
import { previewRoutes } from "./routes/preview.js";
import type { AppEnv } from "./types/index.js";
import r2Routes from "./routes/r2.js";
import openapi from "../openapi.json";

const app = new Hono<AppEnv>();

app.use("*", requestIdMiddleware);
app.use("*", corsMiddleware);

app.onError(errorHandler);

app.get("/", (c) => c.json({ ok: true, service: "free-qr-api" }));
app.get("/health", (c) => c.json({ status: "ok" }));
// Contrat public, lisible depuis n'importe quel outil OpenAPI en ligne.
app.get("/openapi.json", (c) => {
  c.header("Access-Control-Allow-Origin", "*");
  c.header("Cache-Control", "public, max-age=3600");
  return c.json(openapi);
});

// API publique. `/v1` est l'adresse documentée ; les chemins sans version
// restent servis pour le site et les intégrations existantes.
const publique = new Hono<AppEnv>();
publique.route("/auth", authRoutes);
publique.route("/qrcodes", qrCodeRoutes);
publique.route("/fiches", ficheRoutes);
publique.route("/public/fiches", fichePubliqueRoutes);
publique.route("/templates", templatesRoutes);
publique.route("/qrcodes", routingRoutes);
publique.route("/qrcodes", statsRoutes);
publique.route("/me", userRoutes);
publique.route("/api-keys", apiKeyRoutes);
publique.route("/logs", logRoutes);
publique.route("/preview", previewRoutes);
publique.route("/dashboard", dashboardRoutes);
app.route("/v1", publique);
app.route("/", publique);

app.route("/r2", r2Routes);
app.route("/q", redirectRoutes);
app.route("/c", consentRoutes);
app.route("/consentement", consentementRoutes);
app.route("/admin", adminRoutes);
app.route("/admin/dashboard", adminDashboardRoutes);
app.route("/tracking", trackingRoutes);

export default app;
