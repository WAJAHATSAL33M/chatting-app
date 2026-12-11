import test from "node:test";
import assert from "node:assert/strict";
import { initializeApp, deleteApp } from "firebase/app";
import { connectAuthEmulator, createUserWithEmailAndPassword, getAuth } from "firebase/auth";
import {
  addDoc, collection, connectFirestoreEmulator, doc, getDocFromServer, getFirestore,
  onSnapshot, serverTimestamp, setDoc, Timestamp, updateDoc, writeBatch,
} from "firebase/firestore";
import { randomBytes, randomUUID } from "node:crypto";
import { connectStorageEmulator, deleteObject, getBytes, getStorage, ref, uploadBytes } from "firebase/storage";
import { gcm } from "@noble/ciphers/aes.js";

const projectId = "demo-jaanify-couple";
const host = process.env.FIREBASE_EMULATOR_HOSTNAME ?? "127.0.0.1";
const apps = [];
async function account() {
  const id = randomUUID();
  const app = initializeApp({ apiKey: "demo-key", projectId, storageBucket: projectId + ".appspot.com" }, id);
  apps.push(app);
  const auth = getAuth(app);
  connectAuthEmulator(auth, "http://" + host + ":9099", { disableWarnings: true });
  const { user } = await createUserWithEmailAndPassword(auth, id + "@example.test", randomUUID());
  const db = getFirestore(app);
  connectFirestoreEmulator(db, host, 8080);
  const storage = getStorage(app);
  connectStorageEmulator(storage, host, 9199);
  return { db, storage, uid: user.uid };
}

const denied = (operation) => assert.rejects(operation, (error) => error.code === "permission-denied");
const profile = (shared) => ({
  name: "Shared name", nickname: "", birthday: "", bio: "", occupation: "", hobbies: "", interests: "",
  food: "", color: "", music: "", places: "", photo: "", preferences: "", shared, updatedAt: serverTimestamp(),
});
function connect(sender, recipient, id, removeInvite = true) {
  const batch = writeBatch(recipient.db);
  batch.set(doc(recipient.db, "couples", id), {
    first: sender.uid, second: recipient.uid, active: true, startDate: "2026-12-11", createdAt: serverTimestamp(),
  });
  for (const owner of [sender.uid, recipient.uid]) {
    batch.set(doc(recipient.db, "coupleMemberships", owner), { coupleId: id });
  }
  if (removeInvite) batch.delete(doc(recipient.db, "coupleInvites", recipient.uid, "incoming", sender.uid));
  return batch.commit();
}

function observe(ref, expected) {
  return new Promise((resolve, reject) => {
    const timeout = setTimeout(() => { stop(); reject(new Error("No server sync received")); }, 8000);
    const stop = onSnapshot(ref, { includeMetadataChanges: true }, (snapshot) => {
      if (!snapshot.metadata.fromCache && snapshot.data()?.title === expected) {
        clearTimeout(timeout); stop(); resolve();
      }
    }, (error) => { clearTimeout(timeout); stop(); reject(error); });
  });
}

test("two authenticated partners sync records while outsiders and former partners are denied", async (t) => {
  t.after(async () => { await Promise.all(apps.map((app) => deleteApp(app))); });
  const [alice, bob, stranger] = await Promise.all([account(), account(), account()]);
  const id = randomUUID();
  const reminder = doc(alice.db, "couplePersonal", alice.uid, "reminders", "private");
  const base = (author) => ({ title: "Title", description: "", author, createdAt: serverTimestamp(), updatedAt: serverTimestamp() });
  await setDoc(reminder, { ...base(alice.uid), when: Timestamp.now(), repeat: "None", priority: "Normal", notify: false, completed: false });
  await denied(getDocFromServer(doc(bob.db, reminder.path)));
  await denied(updateDoc(doc(bob.db, reminder.path), { completed: true, updatedAt: serverTimestamp() }));
  await denied(connect(alice, bob, id));
  await setDoc(doc(alice.db, "coupleInvites", bob.uid, "incoming", alice.uid), { createdAt: serverTimestamp() });
  await denied(connect(alice, bob, id, false));
  await connect(alice, bob, id);

  const date = await addDoc(collection(alice.db, "couples", id, "dates"), {
    ...base(alice.uid), category: "Anniversary", date: "2027-06-15", annual: true, reminder: "",
  });
  const watched = observe(doc(alice.db, date.path), "Updated by Bob");
  await updateDoc(doc(bob.db, date.path), { title: "Updated by Bob", updatedAt: serverTimestamp() });
  await watched;
  await denied(getDocFromServer(doc(stranger.db, date.path)));
  await denied(getDocFromServer(doc(bob.db, reminder.path)));

  const memory = await addDoc(collection(alice.db, "couples", id, "memories"), {
    ...base(alice.uid), date: "2026-12-11", location: "Lahore",
  });
  await denied(updateDoc(doc(bob.db, memory.path), { title: "Another title", updatedAt: serverTimestamp() }));
  const mediaId = randomUUID();
  const mediaPath = `couple-media/${id}/${alice.uid}/${mediaId}`;
  const secret = randomBytes(32);
  const nonce = randomBytes(12);
  const message = Buffer.from("photo bytes for the emulator test");
  const ciphertext = Buffer.concat([nonce, gcm(secret, nonce).encrypt(message)]);
  await uploadBytes(ref(alice.storage, mediaPath), ciphertext, { contentType: "application/octet-stream" });
  const sealed = new Uint8Array(await getBytes(ref(bob.storage, mediaPath)));
  assert.notDeepEqual(sealed, message);
  assert.deepEqual(Buffer.from(gcm(secret, sealed.subarray(0, 12)).decrypt(sealed.subarray(12))), message);
  await assert.rejects(getBytes(ref(stranger.storage, mediaPath)), { code: "storage/unauthorized" });
  await assert.rejects(deleteObject(ref(bob.storage, mediaPath)), { code: "storage/unauthorized" });
  await assert.rejects(uploadBytes(ref(alice.storage, mediaPath), message, { contentType: "image/jpeg" }), { code: "storage/unauthorized" });
  const wish = await addDoc(collection(bob.db, "couples", id, "wishlist"), {
    ...base(bob.uid), category: "Gift", price: "", priority: "High", date: "", image: "", completed: false,
  });
  await updateDoc(doc(alice.db, wish.path), { completed: true, updatedAt: serverTimestamp() });
  const goal = await addDoc(collection(bob.db, "couples", id, "goals"), {
    ...base(bob.uid), category: "Travel", startDate: "", date: "", progress: 15,
    status: "In progress", milestones: "Book flights", completedDate: "",
  });
  await updateDoc(doc(alice.db, goal.path), { progress: 100, status: "Completed", completedDate: "2026-12-11", updatedAt: serverTimestamp() });
  const note = await addDoc(collection(alice.db, "couples", id, "notes"), {
    ...base(alice.uid), description: "Private note", background: "Blush", replyTo: "",
  });
  await setDoc(doc(bob.db, "couplePersonal", bob.uid, "favorites", note.id), { coupleId: id, createdAt: serverTimestamp() });
  await denied(getDocFromServer(doc(alice.db, "couplePersonal", bob.uid, "favorites", note.id)));

  const aliceProfile = doc(alice.db, "coupleProfiles", alice.uid);
  await setDoc(aliceProfile, profile(false));
  await denied(getDocFromServer(doc(bob.db, aliceProfile.path)));
  await setDoc(aliceProfile, profile(true));
  assert.equal((await getDocFromServer(doc(bob.db, aliceProfile.path))).data().name, "Shared name");
  await denied(updateDoc(doc(bob.db, aliceProfile.path), { name: "Spoofed", updatedAt: serverTimestamp() }));
  await denied(setDoc(aliceProfile, { ...profile(true), kycDocument: "private" }));

  await updateDoc(doc(bob.db, "couples", id), { active: false, endedAt: serverTimestamp() });
  await denied(getDocFromServer(doc(alice.db, date.path)));
  await denied(getDocFromServer(doc(bob.db, note.path)));
  await assert.rejects(getBytes(ref(bob.storage, mediaPath)), { code: "storage/unauthorized" });
  await deleteObject(ref(alice.storage, mediaPath));
  await denied(getDocFromServer(doc(bob.db, aliceProfile.path)));
  assert.equal((await getDocFromServer(reminder)).exists(), true);
  await denied(updateDoc(doc(alice.db, "couples", id), { active: true }));

  await setDoc(doc(alice.db, "coupleInvites", stranger.uid, "incoming", alice.uid), { createdAt: serverTimestamp() });
  const next = randomUUID();
  await connect(alice, stranger, next);
  const nextDate = await addDoc(collection(alice.db, "couples", next, "dates"), {
    ...base(alice.uid), category: "Custom", date: "2027-06-15", annual: false, reminder: "",
  });
  await denied(getDocFromServer(doc(bob.db, nextDate.path)));
});
