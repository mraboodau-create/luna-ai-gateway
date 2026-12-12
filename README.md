# LUNA AI GATEWAY

**MADE BY ABOZAID**

LUNA AI GATEWAY is an OpenAI-compatible API gateway with per-user API keys, server-side upstream rotation, request telemetry, and a premium dark operations dashboard.

## Run in Manus Webdev

The project is initialized with Webdev Server, managed MySQL-compatible Database, and Managed Redis. Provider credentials are stored as protected project environment secrets (`LUNA_UPSTREAM_KEY_01` through `LUNA_UPSTREAM_KEY_05`, plus base URL and model). They are never committed to `.env`, browser bundles, logs, or the repository. Restart the declared Webdev process after secret changes.

## Local/VPS

Copy `.env.example` to `.env`, fill the values, and keep `.env` out of Git. Run `pnpm install`, `pnpm db:push`, `pnpm dev` for development. For a self-hosted stack use `docker compose up -d --build`; the Compose file uses MySQL 8.4 and Redis because the managed Webdev database is MySQL-compatible. Prisma is the ORM in both paths.

## API

The gateway exposes `POST /v1/chat/completions`, `GET /v1/models`, `GET /v1/usage`, and `GET /v1/dashboard`. Authenticate with `Authorization: Bearer luna_sk_...`. Upstream rotation is limited to eligible configured keys and honors `Retry-After`; it must not be used to evade provider-wide quotas or terms.

## Security notes

User API keys are shown once and stored as SHA-256 hashes. Passwords use Argon2id. Authorization headers and provider secrets are never logged. The published container reads credentials at runtime; `.env` and `.env.*` are excluded from the image context.

Forgot-password email delivery is intentionally not claimed until a transactional email provider is configured. Provider capabilities such as PDF/image analysis are not invented; the configured model is the source of truth.
