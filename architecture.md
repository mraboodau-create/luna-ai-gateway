# LUNA AI GATEWAY — Architecture & Design

## Architecture

- **Runtime:** Next.js App Router with TypeScript, server route handlers, and React client views.
- **Persistence:** Prisma ORM against the managed MySQL-compatible Webdev database. Durable records live in the database; Redis is reserved for short-lived rate-limit/cache state.
- **Security boundary:** Browser sees only masked metadata and user-issued keys at creation time. Provider credentials are read from `LUNA_UPSTREAM_KEY_01` through `LUNA_UPSTREAM_KEY_05` on the server.
- **Gateway:** `/v1/*` route handlers authenticate `Authorization: Bearer luna_sk_...`, select an eligible upstream key, proxy supported OpenAI-compatible requests, honor retry/cooldown signals, and persist sanitized telemetry.
- **Authentication:** Explicit product requirement requests email/password, so the app uses Argon2id plus opaque server-side sessions in `luna_session`. This intentionally differs from the platform default OAuth because the product specification explicitly named email/password.
- **Deployment:** Dockerfile and Docker Compose are included. Webdev publication uses the container contract and runtime environment; `.env` is excluded from image/build inputs.

## Design movement

- Lunar Observatory / Cyber-noir control room — 0.47: premium dark SaaS with moonlit surfaces, cyan telemetry, and deliberate operational density.
- Editorial API atelier — 0.08: restrained typography and documentation-first composition with monochrome surfaces.
- Neon arcade dashboard — 0.05: brighter game-like gradients, oversized metrics, and energetic status motion.

### Chosen: Lunar Observatory / Cyber-noir control room

**Core principles:** quiet confidence, information hierarchy, luminous telemetry, and purposeful motion. Every panel should feel like a secure instrument rather than a generic admin template.

**Color philosophy:** near-black indigo is the stable night sky; electric cyan marks trustworthy system flow; moon-violet highlights identity and premium moments; amber/red are reserved for operational risk.

**Layout paradigm:** an asymmetric command rail anchors the left edge while content floats in offset glass panels. The landing page uses a wide observatory hero with a diagonal telemetry trace instead of a centered marketing grid.

**Signature elements:** a thin lunar arc motif in the brand mark, small uppercase telemetry labels, and a soft radial glow behind active states.

**Interaction philosophy:** actions confirm with immediate local feedback and a status change; destructive actions are visibly separated. Motion is short, calm, and tied to system state.

**Animation:** use Framer Motion for opacity/y translation on entry and micro-scale on cards; no looping decorative motion that competes with data. Pulse only for live health indicators.

**Typography system:** system sans for readable Arabic/Latin product copy, compact monospace for keys, routes, request IDs, and telemetry values. Headings use tight tracking and high contrast.

**Brand essence:** a trustworthy switching layer for teams that need one clean API surface over several permitted upstream credentials. Personality: precise, calm, protective.

**Brand voice:** direct, operational, and quietly premium. Example lines: “One endpoint. Clearer operations.” and “Your provider keys stay behind the lunar gate.”

**Wordmark & logo:** LUNA is set as a custom spaced wordmark with a crescent slash cut through the U, paired with a small four-point telemetry spark.

**Signature brand color:** `#7DE7F2` lunar cyan.
