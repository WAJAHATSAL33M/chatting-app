# Architecture proposal

## Client
One native iOS/Android codebase: Expo, React Native and TypeScript. Expo Router for navigation, TanStack Query for server state, Zod for validation, React Native components for screenshot-based UI, SecureStore for session material. Native camera/gallery/microphone/notification permissions are separately handled.

## Backend proposal
Supabase Auth, PostgreSQL, Row Level Security, private Storage and Realtime, with server-owned Edge Functions/RPC for partner pairing and separation. Trusted KYC vendor uses signed callback; notification delivery through APNs/FCM; scheduled worker for deadlines.

## Hard boundaries
User writes are authenticated and authorized. Server-side transactional uniqueness ensures no account belongs to more than one active partnership. Verify both parties and both consents before linking. Never permit the app itself to set verified KYC status. Store KYC files only with a lawful purpose and defined deletion period, preferably at a specialist provider. Never commit IDs, biometrics, credentials or production records. Distinguish encryption at rest/TLS from true end-to-end encryption; do not claim E2EE until a reviewed protocol exists.

## Implementation layout
- apps/mobile — Expo implementation after planning
- packages/ui — design system and components
- packages/domain — validation and state machines
- supabase/migrations — PostgreSQL constraints, RLS, tests
- supabase/functions — privileged transitions, signed KYC webhook
- reference/web-prototype — original web source (do not ship it as native app)
- .github/workflows — automated checks

## Environments
Separate development, staging and production backend projects. Secret management, CI, backup/restore, alerting, audit logs, rate limits, abuse handling, platform signing and device tests before release. Dependency versions are selected and pinned at initialization, not assumed at planning stage.