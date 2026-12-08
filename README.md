# CoupleChat

Planning-first cross-platform Android and iOS messaging application with an optional mutually agreed, exclusive verified partnership.

> Status: Product planning and source audit. The uploaded Next.js `src/` is a **web UI prototype**, not a production mobile app. No real KYC, private chat, or partnership enforcement exists yet.

## Start here
- `docs/PRODUCT_REQUIREMENTS.md` — product scope, user journeys, acceptance criteria
- `docs/DESIGN_SYSTEM.md` — screenshot-derived UI guidance
- `docs/ARCHITECTURE.md` — mobile/backend approach and data security
- `docs/DATA_MODEL.md` — entities and invariants
- `docs/STATE_MACHINES.md` — invitation and separation behavior
- `docs/IMPLEMENTATION_PLAN.md` — milestones and delivery order
- `docs/SOURCE_AUDIT.md` — attached prototype review and gaps
- `docs/DECISIONS.md` — open decisions before implementation
- `reference/web-prototype/` — source supplied in src.zip, preserved for migration

## Proposed stack (not yet implemented)
Expo + React Native + TypeScript for shared iOS/Android UI; Supabase (PostgreSQL, Auth, Storage, Realtime and server-side functions) as an MVP backend; vetted ID verification vendor for KYC; push notifications via APNs/FCM. Reassess backend and compliance before production.

## Product safety principles
Partner verification means two users voluntarily linked accounts after identity checks; **it does not establish relationship fidelity or guarantee that people cannot have other relationships**. Either user can exit the partnership safely without the other's consent. Sensitive ID photos must never be committed or retained without a defined lawful purpose and deletion policy.

## Working agreement
Do not treat mock screens or local React state as production behavior. Implement business rules atomically on the server, with audit logs and automated tests, before enabling public sign-up.
