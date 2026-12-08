# State machines — proposed

## Identity
unsubmitted → collecting → submitted → pending → approved / rejected / manual_review.
Only signed provider callbacks or authorized reviewer operations may move a case to approved. Retries are limited.

## Invitation
none → pending → accepted / declined / cancelled / expired.
Before send/accept: actor eligible, recipient allowed by privacy, no block, no active pairing. Accept reserves both participants' slots atomically; concurrency gives a conflict rather than two partners.

## Partnership
single → invitation_pending → active → separation_pending → ended.
Declined/cancelled request may return to active. An active partnership can also end through a user's immediate safety exit, without the partner's permission.

## Separation from design
Requester submits; both users notified; a seven-day response window appears. Recipient can accept or decline, requester can cancel; accepted exit archives couple chat per retention rule and releases both slots. A decline does not prevent requester from exiting independently. **Exact seven-day expiry outcome remains an open product decision.** Do not interpret silence as consent to remain paired.

## Required concurrency and safety tests
Two simultaneous invite accepts; duplicate KYC callbacks; expiry/accept collision; cancel/accept collision; report/block mid-chat; deleted account; retry after lost network; archive permissions; exit while pending; no repeat push and no stale active status.