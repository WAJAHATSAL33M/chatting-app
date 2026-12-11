# Couple Space review implementation

The review branch adds an authenticated Couple Space in the existing web and native Partner screens. The web Account Settings section also links to the owner’s Couple Space profile and preference editor. The existing application preview continues to use its own demo session. Firebase email/password sign-in in this module supplies a separate authenticated UID. A production identity migration must map that UID to the app account before shared features can replace the legacy preview.

## Emulator setup

Use Node 24, Java 21 or newer, and the Firebase CLI. Run both commands in the repository root, in separate terminals.

```sh
firebase emulators:start --project demo-jaanify-couple --only auth,firestore,storage
EXPO_PUBLIC_FIREBASE_EMULATOR_HOST=127.0.0.1 npm run web
```

For an emulator or device, use a hostname reachable from that device. Keep emulator variables out of production builds. Create two distinct email/password accounts, exchange their Couple Space account IDs, and send and accept an invitation. Both accounts can use basic features.

```sh
firebase emulators:exec --project demo-jaanify-couple --only auth,firestore,storage \
  'node --test tests/couple-dates.test.mjs tests/couple-emulator.test.mjs'
npm run typecheck
EXPO_PUBLIC_FIREBASE_EMULATOR_HOST=127.0.0.1 npm run build
npx expo export --platform android --platform ios
```

## Data and access

| Path | Access and purpose |
| --- | --- |
| `coupleInvites/{recipient}/incoming/{sender}` | Sender authorizes the invitation, recipient accepts, either can remove it. |
| `coupleMemberships/{uid}` | Owner-readable active relationship pointer. Writes require a consent-checked transaction that creates both pointers and consumes the invitation. |
| `couples/{id}` and its `dates`, `memories`, `wishlist`, `goals`, `notes` subcollections | Active partners share records. Author and creation timestamp are immutable. A memory can be edited or deleted by its author. Notes are sent records. |
| `coupleProfiles/{uid}` | An explicit allowlist of profile and preference fields. Only the owner writes. A connected partner can read the record after the owner opts in. Existing KYC, email, phone and authentication records have no path into this document. |
| `couplePersonal/{uid}/reminders` and `favorites` | Owner-only state. Reminders never enter the shared dashboard. A favorite refers to a note received in the active relationship. |
| `coupleEntitlements/{uid}` | Owner-readable, server-written entitlement. The dashboard checks active state and expiration. Store purchases and receipt verification are pending. |
| Storage `couple-media/{relationshipId}/{owner}/{mediaId}` | AES-256-GCM ciphertext for photos and videos, with a random nonce and path and media type authenticated as associated data. The file limit is 20 MiB before encryption. Active partners can read a known object path, owners can remove their own objects, and listing and plaintext uploads are denied. |

Shared edits use Firestore transactions with a timestamp comparison to reject stale edits. Shared lists use live subscriptions and only render snapshots confirmed by the server. When the app has no server connection, shared browsing is disabled to avoid rendering stale protected content. Native device alerts and media copies users explicitly save can be used offline. Persistent Firestore offline editing and replay are pending.

Both partners must enter the same 64-character media key, exchanged privately outside Jaanify. The key is held in memory. It is not stored in Firebase. Copy it before leaving the session if you need to reopen those memories. Managed key exchange, recovery, and rotation are pending. Losing the shared key prevents decryption. No Firebase public download URLs are generated for these files. Decrypted previews use a temporary local cache on native and an object URL on web. An explicit save exports a plaintext copy to the user’s device, which remains theirs after a disconnect.

## Disconnection and alerts

Either partner can end the relationship immediately. Both lose server access to shared entries and media. A new relationship requires a fresh mutual invitation and a new relationship ID. The other account, its profile, and its private reminders remain intact. Shared records remain server-side with access revoked. There is no automatic retention deadline, bulk export, or background orphan-file cleanup yet. Confirm the production retention and deletion policy before launching. Users can save authorized media before disconnecting. A saved export cannot be revoked.

Native notification code reconciles schedules when the module is open. Notification text is generic and contains no note, relationship event, or personal reminder content. Disconnecting clears shared schedules when the device observes the update. Remote cancellation on offline devices, push delivery, and ongoing server scheduling are pending. Physical Android and iOS notification timing, permissions and background behavior require device tests.

## Production prerequisites

- Supply the public Firebase SDK values `EXPO_PUBLIC_FIREBASE_API_KEY`, `EXPO_PUBLIC_FIREBASE_PROJECT_ID`, `EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN`, and `EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET`.
- Enable authentication and plan the migration from preview accounts to each user's permanent UID. Configure authorized origins and the bucket’s web CORS policy.
- Review and deploy the Firestore and Storage rules. Configure the Cloud Storage rules service account for cross-service Firestore reads. Add relationship-level aggregate storage quotas, orphan cleanup, monitoring, abuse controls and the approved retention policy.
- Configure the Play Billing and App Store IAP products and a verified receipt backend to write entitlements. No payment gateway is introduced here. Premium storage, themes, templates and goal customization are pending.
- Validate signed EAS builds, native picker and video formats, device alerts and offline export behavior on physical devices.
