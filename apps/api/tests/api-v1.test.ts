import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { createTestApp, createTestEnv, makeRequest } from "./setup.js";
import { createAccessToken } from "../src/services/auth.js";
import { createApiKey } from "../src/services/api-keys.js";
import { createTrackingToken } from "../src/services/admin.js";
import { incrementerCompteur, lireCompteur } from "../src/services/appareil.js";

const app = createTestApp();
const FUTUR = "2099-01-01T00:00:00+01:00";

describe("API v1", () => {
  let ctx: ReturnType<typeof createTestEnv>;
  let headers: Record<string, string>;
  let userId: number;

  // Compte inséré directement : pas de hachage de mot de passe, tests rapides.
  async function compte(email: string) {
    const res = await ctx.env.DB.prepare(
      "INSERT INTO utilisateurs (public_id, email, mot_de_passe, nom, date_inscription) VALUES (?, ?, 'x', 'Test', ?)",
    ).bind(crypto.randomUUID(), email, new Date().toISOString()).run();
    const id = Number(res.meta.last_row_id);
    const { token } = await createAccessToken(ctx.env, String(id), "utilisateur");
    return { id, headers: { Authorization: `Bearer ${token}` } };
  }

  beforeEach(async () => {
    ctx = createTestEnv();
    ({ id: userId, headers } = await compte("v1@example.com"));
  });
  afterEach(() => ctx.cleanup());

  const appel = async (methode: string, chemin: string, body?: unknown, h = headers) => {
    const res = await makeRequest(app, ctx.env, methode, chemin, { headers: h, body });
    const texte = await res.text();
    let json: any = null;
    try { json = JSON.parse(texte); } catch { /* corps non JSON */ }
    return { status: res.status, json, res };
  };

  it("sert les mêmes routes avec et sans /v1", async () => {
    const { json: qr } = await appel("POST", "/v1/qrcodes", { contenu: "https://example.com" });
    expect((await appel("GET", `/qrcodes/${qr.id}`)).json.id).toBe(qr.id);
    expect((await appel("GET", `/v1/qrcodes/${qr.id}`)).json.id).toBe(qr.id);
    expect((await appel("GET", "/v1/admin/campaigns")).status).toBe(404);
  });

  it("pose le cookie de renouvellement sur l'adresse utilisée", async () => {
    for (const [prefixe, email] of [["", "a@example.com"], ["/v1", "b@example.com"]]) {
      const { res } = await appel("POST", `${prefixe}/auth/register`, {
        email, motDePasse: "StrongPass123!", nom: "A", consentementMarketing: false,
      }, {});
      const cookie = res.headers.getSetCookie().find((c) => c.startsWith("refreshToken="));
      expect(cookie).toContain(`Path=${prefixe}/auth/refresh;`);
    }
  });

  describe("nom et expiration", () => {
    it("enregistre, recherche, modifie et efface le nom", async () => {
      const { json: qr } = await appel("POST", "/v1/qrcodes", { nom: "  Vitrine ", contenu: "https://example.com" });
      expect(qr.nom).toBe("Vitrine");
      expect((await appel("GET", "/v1/qrcodes?search=vitri")).json.total).toBe(1);
      expect((await appel("GET", "/v1/dashboard")).json.recentQRCodes[0]).toMatchObject({ nom: "Vitrine", contenu: "https://example.com" });
      const { json: efface } = await appel("PATCH", `/v1/qrcodes/${qr.id}`, { nom: null });
      expect(efface.nom).toBeUndefined();
      expect((await appel("GET", "/v1/dashboard")).json.recentQRCodes[0].nom).toBe("https://example.com");
    });

    it("fait expirer un QR dynamique", async () => {
      const { json: qr } = await appel("POST", "/v1/qrcodes", { type: "dynamique", contenu: "https://example.com", dateExpiration: FUTUR });
      expect(qr.dateExpiration).toBe("2098-12-31T23:00:00.000Z");
      expect((await appel("GET", `/q/${qr.aliasCourt}`)).status).toBe(302);
      await ctx.env.DB.prepare("UPDATE qrcodes SET date_creation = '2020-01-01T00:00:00.000Z', date_expiration = '2020-01-02T00:00:00.000Z' WHERE id = ?").bind(Number(qr.id)).run();
      expect((await appel("GET", `/q/${qr.aliasCourt}`)).status).toBe(410);
      expect((await appel("PATCH", `/v1/qrcodes/${qr.id}`, { dateExpiration: null })).json.dateExpiration).toBeUndefined();
      expect((await appel("GET", `/q/${qr.aliasCourt}`)).status).toBe(302);
    });

    it("refuse une date passée ou un QR statique", async () => {
      expect((await appel("POST", "/v1/qrcodes", { type: "dynamique", contenu: "https://example.com", dateExpiration: "2020-01-01T00:00:00Z" })).status).toBe(400);
      expect((await appel("POST", "/v1/qrcodes", { contenu: "https://example.com", dateExpiration: FUTUR })).status).toBe(400);
      const { json: qr } = await appel("POST", "/v1/qrcodes", { contenu: "https://example.com" });
      expect((await appel("PATCH", `/v1/qrcodes/${qr.id}`, { dateExpiration: FUTUR })).status).toBe(400);
    });
  });

  it("accepte un alias choisi, unique et définitif", async () => {
    const creer = (aliasCourt: string, type = "dynamique") =>
      appel("POST", "/v1/qrcodes", { type, contenu: "https://example.com/menu", aliasCourt });
    const { status, json } = await creer(" Menu-Terrasse ");
    expect(status).toBe(201);
    expect(json.aliasCourt).toBe("menu-terrasse");
    expect((await appel("GET", "/q/menu-terrasse")).res.headers.get("Location")).toBe("https://example.com/menu");
    const doublon = await creer("menu-terrasse");
    expect(doublon.status).toBe(409);
    expect(doublon.json.error.message).toMatch(/déjà utilisé/);
    const simultanes = await Promise.all([creer("course"), creer("course")]);
    expect(simultanes.map((r) => r.status).sort()).toEqual([201, 409]);
    for (const invalide of ["ab", "été", "a/b", "-abc", "a--b", "a".repeat(41)]) {
      expect((await creer(invalide)).status, invalide).toBe(400);
    }
    expect((await creer("statique-non", "statique")).status).toBe(400);
  });

  it("compte les visites par appareil sur un alias choisi", () => {
    const long = "a-".repeat(19) + "bc";
    expect(lireCompteur(incrementerCompteur("oz4a205:2", "menu-terrasse"), "menu-terrasse")).toBe(1);
    expect(lireCompteur(incrementerCompteur(undefined, long), long)).toBe(1);
  });

  describe("création en lot", () => {
    const entree = (i: number) => ({ nom: `Table ${i}`, type: "dynamique", contenu: `https://example.com/${i}` });

    it("crée 100 QR codes scannables, dans l'ordre", async () => {
      const { status, json } = await appel("POST", "/v1/qrcodes/lot", { qrcodes: Array.from({ length: 100 }, (_, i) => entree(i)) });
      expect(status).toBe(201);
      expect(json.total).toBe(100);
      expect(json.data.map((q: any) => q.nom)).toEqual(Array.from({ length: 100 }, (_, i) => `Table ${i}`));
      expect(new Set(json.data.map((q: any) => q.aliasCourt)).size).toBe(100);
      const { json: relu } = await appel("GET", `/v1/qrcodes/${json.data[42].id}`);
      expect(relu).toEqual(json.data[42]);
      const { res } = await appel("GET", `/q/${relu.aliasCourt}`);
      expect(res.headers.get("Location")).toBe("https://example.com/42");
      expect((await appel("GET", `/v1/qrcodes/${relu.id}/download?format=svg`)).status).toBe(200);
    });

    it("accepte un mélange de types et garde le design", async () => {
      const { json } = await appel("POST", "/v1/qrcodes/lot", {
        qrcodes: [{ contenu: "Bonjour l'\"ami\"", typeContenu: "texte", design: { couleur: "#C93812" } }, { ...entree(1), dateExpiration: FUTUR }],
      });
      expect(json.data[0]).toMatchObject({ estDynamique: false, contenu: "Bonjour l'\"ami\"", parametres: { couleur: "#C93812", taille: 512 } });
      expect(json.data[0].aliasCourt).toBeUndefined();
      expect(json.data[1].dateExpiration).toBe("2098-12-31T23:00:00.000Z");
    });

    it("n'enregistre rien si une entrée est invalide", async () => {
      const { status, json } = await appel("POST", "/v1/qrcodes/lot", {
        qrcodes: [entree(1), { type: "dynamique", typeContenu: "url", contenu: "javascript:alert(1)" }],
      });
      expect(status).toBe(400);
      expect(json.error.message).toMatch(/^qrcodes\[1\]/);
      expect((await appel("POST", "/v1/qrcodes/lot", { qrcodes: [] })).status).toBe(400);
      expect((await appel("POST", "/v1/qrcodes/lot", { qrcodes: Array.from({ length: 101 }, (_, i) => entree(i)) })).status).toBe(400);
      expect((await appel("GET", "/v1/qrcodes")).json.total).toBe(0);
    });
  });

  it("ouvre les fiches et la galerie aux clés, selon leurs permissions", async () => {
    const cle = async (permissions: any[]) => ({ "X-API-Key": (await createApiKey(ctx.env, userId, { nom: "k", permissions })).cle });
    const fiche = { titre: "Carte", schema: { version: 1, champs: [{ cle: "nom", libelle: "Nom", type: "texte" }] }, valeurs: { nom: "A" } };
    const lecture = await cle(["fiches:read"]);
    const creation = await cle(["fiches:create"]);
    const { status, json } = await appel("POST", "/v1/fiches", fiche, creation);
    expect(status).toBe(201);
    expect((await appel("GET", `/v1/fiches/${json.id}`, undefined, lecture)).status).toBe(200);
    expect((await appel("GET", "/v1/fiches", undefined, creation)).status).toBe(403);
    expect((await appel("POST", "/v1/fiches", fiche, lecture)).status).toBe(403);
    expect((await appel("DELETE", `/v1/fiches/${json.id}`, undefined, lecture)).status).toBe(403);
    expect((await appel("GET", "/v1/templates/publics", undefined, lecture)).status).toBe(403);
    expect((await appel("GET", "/v1/templates/publics", undefined, await cle(["qrcodes:read"]))).status).toBe(200);
    // La clé d'un autre compte ne voit pas la fiche.
    const autre = await compte("autre@example.com");
    const cleAutre = { "X-API-Key": (await createApiKey(ctx.env, autre.id, { nom: "k", permissions: ["fiches:read"] })).cle };
    expect((await appel("GET", `/v1/fiches/${json.id}`, undefined, cleAutre)).status).toBe(404);
  });

  it("ne redirige un clic que vers un lien de la campagne", async () => {
    const lien = "https://example.com/offre?a=1&b=2";
    const { meta } = await ctx.env.DB.prepare("INSERT INTO campagnes_emails (public_id, id_utilisateur, titre, contenu, cible) VALUES (?, ?, 'T', ?, 'tous')")
      .bind(crypto.randomUUID(), userId, `<a href="${lien}">Voir</a>`).run();
    const jeton = await createTrackingToken(ctx.env, Number(meta.last_row_id), userId);
    const clic = async (t: string, u: string) => {
      const { status, res } = await appel("GET", `/tracking/click?t=${encodeURIComponent(t)}&u=${encodeURIComponent(u)}`, undefined, {});
      expect(status).toBe(302);
      return res.headers.get("Location");
    };
    expect(await clic(jeton, lien)).toBe(lien);
    expect(await clic(jeton, "https://pirate.example")).not.toContain("pirate");
    expect(await clic("faux", lien)).not.toBe(lien);
    expect(await clic("faux", "https://pirate.example")).not.toContain("pirate");
  });
});
