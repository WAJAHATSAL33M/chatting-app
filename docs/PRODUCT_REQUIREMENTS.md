# CoupleChat — Product Requirements v0.1

## Vision
A private mobile messenger for Android and iOS that optionally lets two identity-verified adults mutually establish one active **in-app** partnership. This is a planning specification based on six supplied design images and a Next.js prototype, not a description of existing production functionality.

## Screenshot-driven screens
1. Chat home: verified couple summary, chat list, notifications, contacts, profile/premium.
2. My Partner: profiles, linked date, verification, features, separation and report.
3. Profile: avatar, account/privacy settings, plan, partner card, block/report, delete, log out.
4. KYC: government ID, selfie, face comparison, application status.
5. Invitations: username lookup, outgoing pending and incoming accept/decline.
6. Separation: confirm, sent, pending, receive/accept/decline, approved, cancelled and status views.

## Prioritized MVP
- P1 Account registration, login, contact verification, session recovery, age eligibility and deletion.
- P1 User profile, searchable handle with privacy settings, block and report.
- P1 KYC through a specialist provider with explicit consent, retry/appeal and signed server-side result.
- P1 Partner invitations with send, cancel, accept, decline and expire.
- P1 At most one currently active, mutually approved, verified in-app partner per user, enforced transactionally by backend.
- P1 Chat: private 1:1 and couple messages, history, unread status, reconnect behavior.
- P1 Separation with seven-day review/notification, accept/decline/cancel, and **unilateral safety exit at all times**.
- P2 Photo and voice messages, secure private attachment storage, push notifications, message delivery/read state.
- P2 Premium UI and subscriptions only after entitlements and app-store billing design are approved.

## Acceptance gates
No client-issued KYC approvals; backend permission checks and idempotency; concurrency tests ensure no double pairing; block/privacy honored in search/invites/chat; safety actions never paywalled; chat and media access restricted to authorized parties; user deletion and data retention policy tested.

## User journeys
Sign up → verify contact → KYC → profile → search and chat → send invitation → recipient accepts → partner status and couple chat. At any time either party may leave pairing, block, report or delete account. Expired invitations cannot be accepted. KYC does not prove relationship fidelity.

## Product language
'One verified partner' means one active verified partner **inside this app**, not proof the user has no other relationships. Other direct messages are shown in the references. Avoid claims that the app prevents cheating, guarantees complete security or never shares any data.

## Out of MVP
Video calling, social feed, matching recommendations, group chats, and custom encryption implementation.

## To approve
Market/age policy, KYC vendor and document retention, exact seven-day timeout outcome, private messaging policy, encryption commitments, premium entitlements and languages. See docs/DECISIONS.md.
