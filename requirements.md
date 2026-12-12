# LUNA AI GATEWAY — Requirements

## Product

LUNA AI GATEWAY is a production-oriented SaaS gateway that gives each user private API keys and routes authorized OpenAI-compatible requests through a server-side pool of upstream provider credentials. The brand signature is `MADE BY ABOZAID`.

## Core capabilities

- Landing, authentication, dashboard, API key management, playground, models, documentation, analytics, request logs, account settings, admin dashboard, upstream settings, and health views.
- Email/password registration and login with Argon2id password hashes, secure sessions, role-based access, and account status checks.
- User API keys use the `luna_sk_` prefix, are shown once, stored as hashes, and can be disabled or revoked.
- Upstream keys remain server-side, are never returned to users, and rotate only across configured active keys. The gateway must respect provider quotas, `Retry-After`, cooldowns, and provider terms; rotation is not a quota bypass.
- OpenAI-compatible `POST /v1/chat/completions`, `GET /v1/models`, `GET /v1/usage`, and `GET /v1/dashboard` routes with validation, error normalization, optional streaming passthrough, and request/usage logging.
- Admin-only upstream metadata, provider status, account management, audit logs, and health metrics.
- Context/conversation records, file metadata boundaries, and usage records are represented in the data model; unsupported provider capabilities must be documented rather than simulated.

## Security

- No API key or Authorization header in frontend bundles, logs, error messages, or Git.
- Server-side environment variables for provider keys and configuration.
- Hashed user API keys, rate limiting, input validation, CSRF-conscious cookie handling, audit logs, and least-privilege admin routes.
- HTTPS is expected in deployment. The app must not rely on `.env` being present in the published image.

## Platform reconciliation

The managed Webdev database is MySQL-compatible, so the hosted implementation uses Prisma with the MySQL provider. The project still includes a Docker Compose deployment path with the same MySQL-compatible schema and documents the choice. PostgreSQL-specific deployment is not claimed because the managed database cannot provide it.

## Delivery

The project must run in Preview, include `.env.example`, `.gitignore`, Dockerfile, docker-compose.yml, Prisma schema, migrations/push guidance, README, health endpoint, and targeted tests. Publication remains a separate user-controlled action.
