# Milestones and deliverables

## Phase 0: product planning (now)
Audit screenshot flows and supplied code, approve feature scope, separation safety policy, KYC vendor/retention, markets, 18+ eligibility and design/navigation. Preserve original reference code.

## Phase 1: native foundation
Initialize pinned-compatible Expo React Native TypeScript app in apps/mobile; add routing, design tokens, reusable components, screenshot-aligned fixture screens, lint/typecheck, CI, test harness and EAS configuration. QA on iOS and Android simulators.

## Phase 2: backend identity
Supabase Auth and session recovery, profile API + RLS, signed vendor KYC callback, statuses, retry, retention, deletion, logging and tests.

## Phase 3: pairing
Search, private profile policy, invitations, server-side atomic single-active-partner invariant, consent, partner view, lifecycle audit and concurrency tests.

## Phase 4: secure chat
Direct/couple realtime messages, pagination, unread/delivery states, private photo/voice attachments, notifications, offline/retry and block/report flows.

## Phase 5: separation and safety
Request/pending/decision/cancel UI, seven-day notifications per approved policy, independent safe exit, archival/retention logic, idempotency and race tests.

## Phase 6: premium and release
Store subscription entitlements if approved, privacy notices, localization, accessibility, production metrics with consent, security review, backups, store-policy review and internal test builds.

## Definition of done
Screenshot-verified screen, loading/error/offline states, backend authorization and persistence where needed, tests including races/privacy, CI passing, real device QA and documented limitations. Next implementation change should be mobile foundation, not fabricated KYC/chat behavior.