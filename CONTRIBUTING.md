# Contributing to Free QR Code

Thanks for helping. People and AI agents are both welcome, and the same rules apply to everyone. Issues and pull requests can be written in English or French.

## How it works

1. Fork the repository. You do not need write access.
2. Create one branch per topic, from `main`, for example `feat/audit-log` or `fix/csv-export`.
3. Make your change, with tests when behaviour changes.
4. Open a pull request against `main`.

The maintainer reviews every pull request, compares approaches, and decides what goes into the final version. A useful pull request may still be declined or only partly used. For a large change, open an issue first so you don't work for nothing.

## Setup

You need Node.js `24.13.0` and pnpm `11.17.0`. You do not need a Cloudflare account.

```bash
git clone https://github.com/<your-account>/free-qr-code.git
cd free-qr-code
pnpm install
pnpm --filter @free-qr/shared-types build
```

The last command is required: the API and the web app import the compiled types. Run it again whenever you change `packages/shared-types`.

To run the app, create `apps/api/.dev.vars`. Git ignores this file. Generate each secret with `openssl rand -hex 32`.

```ini
JWT_ACCESS_SECRET=<secret-1>
JWT_REFRESH_SECRET=<secret-2>
JWT_TRACKING_SECRET=<secret-3>
API_BASE_URL=http://localhost:8787
FRONTEND_URL=http://localhost:5173
CORS_ORIGINS=http://localhost:5173
```

Then create the local database and start both apps:

```bash
(cd apps/api && pnpm exec wrangler d1 migrations apply free-qr-api-db --local)
pnpm dev
```

The API runs on `http://localhost:8787` and the web app on `http://localhost:5173`.

No email is sent locally. After signing up, mark your test account as verified from `apps/api`:

```bash
pnpm exec wrangler d1 execute free-qr-api-db --local --command "UPDATE utilisateurs SET est_verifie = 1 WHERE email = 'dev@example.com'"
```

## Checks before you open a pull request

```bash
pnpm type-check
pnpm lint
pnpm test
pnpm build
```

All four must pass. There is no CI yet, so paste the results in your pull request. API lint and web tests are still placeholders: passing them proves nothing about those parts, so describe what you tested by hand.

## Rules

- **Test only on your own copy.** Never run tests, scans or load against the live site or the live API.
- **Never use `--remote`** with `wrangler`, and never deploy.
- **No secrets or personal data** in code, commits, screenshots or logs. Use `example.com` addresses.
- **Database changes** go in a new numbered file in `apps/api/migrations/`. Do not edit an existing migration.
- **Printed QR codes must keep working.** Do not break existing `/q/:alias` links.
- Keep the change focused. No unrelated reformatting or renaming, and explain any new dependency.
- If an AI wrote part of the change, say so. You are still responsible for checking it.

Found a security problem? Do not post the details in a public issue. Open an issue that only asks for a private contact.

## What to write in the pull request

- **What** changed, and **why**.
- **How you tested it**: commands, results, and manual steps.
- **What is not finished** or what you are unsure about.
- Screenshots for visible changes.

## How pull requests are evaluated

1. It solves a real problem for people who use the product.
2. It works, and the tests show it.
3. It is safe: access rights, privacy, and existing QR codes.
4. It is small and clear enough to review.

## Good places to start

- Add the first tests for the web app (`apps/web`), which has none.
- Unify `design` and `parametres` in the QR code API: creation accepts one, reading and updating expose the other.
- Finish the audit log: `GET /logs?idQRCode=` exists, but QR code changes are never recorded (`logQRCodeAction` is not called), no screen shows the log, and no test covers it.
- Add a GitHub Actions workflow that runs the four checks above.
- Update the documents in `merise/` that still describe MongoDB instead of Cloudflare D1.

By contributing, you agree that your work is published under the project's [MIT license](./LICENSE).
