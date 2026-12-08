# Decisions before shipping

| Decision | Proposed default | Status |
|---|---|---|
| Native client | Expo React Native + TypeScript | proposed |
| Backend | Supabase PostgreSQL/Auth/Realtime | proposed |
| Markets and age | Pakistan-inspired CNIC UI; adults only | verify |
| KYC provider | Specialist with signed webhooks | select vendor |
| Biometric/ID retention | Minimal, preferably vendor-managed | legal review |
| Single partner | One in-app verified partner only | approve |
| Seven-day expiry | Review/notification; immediate safe exit anytime | approve |
| Messaging outsiders | Allowed, as shown in conversation list | approve |
| Encryption | TLS + encryption at rest; no E2EE claim | approve |
| Premium | Define later, safety always free | approve |
| Languages | English first; consider Urdu/RTL | approve |
| UI navigation | Normalize inconsistent tabs in screenshots | approve |

KYC cannot guarantee fidelity or prevent cheating. Neither a declined request nor silence can lock a user into an unwanted partnership. Report, block, deletion and unilateral exit are always available.