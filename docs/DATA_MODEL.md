# Proposed backend data model

The attached web source contains local User, PartnerLink, Invite, SeparationRequest, Chat and ChatMessage interfaces. These are conceptual only; production data must be server-owned.

| Entity | Core fields |
|---|---|
| profiles | auth_user_id, normalized_unique_handle, name, avatar_path, visibility |
| verification_cases | user_id, provider_case_id, state, verified_at, retention_due_at |
| invitations | sender_id, recipient_id, state, expires_at, created_at |
| partnerships | id, state, accepted_at, ended_at |
| partnership_members | partnership_id, user_id, active_slot |
| separation_requests | partnership_id, requester_id, state, expires_at, responded_at |
| conversations | type, partnership_id, archived_at |
| conversation_members | user_id, conversation_id, joined_at, left_at |
| messages | conversation_id, sender_id, text, media_ref, sent_at |
| attachments | private_storage_key, owner_id, mime_type, byte_size |
| blocks / reports | actor_id, target_id, status, evidence_ref |
| push_tokens / notifications | user_id, token, status, read_at |
| subscriptions | user_id, store, entitlement, expires_at |
| audit_events | actor_id, action, subject_id, timestamp, redacted_metadata |

## Invariants
A user has at most one active partner, enforced with a transaction and unique active membership slot per user. Both users must meet eligibility and mutually approve; self-invites and conflicting invites are rejected. All message reads/writes require conversation membership and privacy checks. Separation/exit releases slots atomically and cannot be blocked by the other party. Expiry actions are idempotent. KYC vendor output is authoritative, not local UI state.

Database migrations, SQL constraints, row-level security and concurrency tests will be authored as part of the backend implementation; this file is the design contract, not a deployed schema.