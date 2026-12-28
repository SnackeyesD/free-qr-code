import { useEffect, useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { api } from "@/lib/api";

export default function VerifyEmailPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");
  const [status, setStatus] = useState<"loading" | "success" | "error">(
    "loading",
  );

  useEffect(() => {
    if (!token) {
      setStatus("error");
      return;
    }
    api
      .post("/auth/verify-email", { token })
      .then(() => setStatus("success"))
      .catch(() => setStatus("error"));
  }, [token]);

  return (
    <div className="flex min-h-[calc(100vh-8rem)] items-center justify-center px-4">
      <div className="w-full max-w-md rounded-card bg-card p-8 text-center border border-line">
        {status === "loading" && <p>Confirmation en cours…</p>}
        {status === "success" && (
          <>
            <h1 className="font-display text-3xl font-semibold text-ink tracking-[-0.02em]">
              Email confirmé !
            </h1>
            <p className="mt-2 text-ink-soft">
              Votre compte est maintenant actif.{" "}
              <Link
                to="/login"
                className="text-signal-deep hover:text-ink"
              >
                Connectez-vous
              </Link>
            </p>
          </>
        )}
        {status === "error" && (
          <>
            <h1 className="font-display text-3xl font-semibold text-ink tracking-[-0.02em]">Lien invalide</h1>
            <p className="mt-2 text-ink-soft">
              Le lien de confirmation est invalide ou a expiré.{" "}
              <Link
                to="/login"
                className="text-signal-deep hover:text-ink"
              >
                Se connecter
              </Link>
            </p>
          </>
        )}
      </div>
    </div>
  );
}
