// services/email.ts
import type { AppEnv } from "../types/index.js";

async function postToEmailWorker(
  env: AppEnv["Bindings"],
  path: string,
  payload: Record<string, unknown>,
  label: string,
): Promise<void> {
  try {
    if (!env.EMAIL_API_KEY) {
      console.error(`Envoi email ${label} ignoré: EMAIL_API_KEY non configurée`);
      return;
    }
    const body = JSON.stringify(payload);
    const headers = {
      "Content-Type": "application/json",
      Authorization: `Bearer ${env.EMAIL_API_KEY}`,
    };
    let response: Response;
    if (env.EMAIL_WORKER) {
      response = await env.EMAIL_WORKER.fetch(`https://internal${path}`, {
        method: "POST",
        headers,
        body,
      });
    } else if (env.EMAIL_WORKER_URL) {
      response = await fetch(`${env.EMAIL_WORKER_URL}${path}`, {
        method: "POST",
        headers,
        body,
      });
    } else {
      console.error(`Envoi email ${label} ignoré: ni binding ni EMAIL_WORKER_URL`);
      return;
    }
    if (!response.ok) {
      const errorText = await response.text();
      console.error(
        `Échec envoi email ${label} (${response.status}):`,
        errorText,
      );
    }
  } catch (err) {
    console.error(`Erreur réseau lors de l'envoi de l'email ${label}:`, err);
  }
}

export async function sendVerificationEmail(
  env: AppEnv["Bindings"],
  to: string,
  link: string,
): Promise<void> {
  await postToEmailWorker(
    env,
    "/api/sendVerification",
    { to, link, appName: "Free QR Code" },
    "de vérification",
  );
}

export async function sendResetEmail(
  env: AppEnv["Bindings"],
  to: string,
  link: string,
): Promise<void> {
  await postToEmailWorker(
    env,
    "/api/sendReset",
    { to, link, appName: "Free QR Code" },
    "de réinitialisation",
  );
}
