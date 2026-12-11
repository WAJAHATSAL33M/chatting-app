import { getApp, getApps, initializeApp } from "firebase/app";
import { connectAuthEmulator, getAuth } from "firebase/auth";
import { connectStorageEmulator, getStorage } from "firebase/storage";
import { connectFirestoreEmulator, getFirestore } from "firebase/firestore";

export function coupleFirebase() {
  const host = process.env.EXPO_PUBLIC_FIREBASE_EMULATOR_HOST;
  const projectId = process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID;
  const apiKey = process.env.EXPO_PUBLIC_FIREBASE_API_KEY;
  if (host && projectId && !projectId.startsWith("demo-")) {
    throw new Error("A demo project ID is required for the emulator.");
  }
  if (!host && (!projectId || !apiKey)) return null;
  const existing = getApps().some((app) => app.name === "couple-space");
  const app = existing ? getApp("couple-space") : initializeApp({
    apiKey: apiKey ?? "demo-key",
    projectId: projectId ?? "demo-jaanify-couple",
    authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN,
    storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET ?? (host ? (projectId ?? "demo-jaanify-couple") + ".appspot.com" : undefined),
  }, "couple-space");
  const auth = getAuth(app);
  const db = getFirestore(app);
  const storage = app.options.storageBucket ? getStorage(app) : null;
  if (host && !existing) {
    connectAuthEmulator(auth, "http://" + host + ":9099", { disableWarnings: true });
    connectFirestoreEmulator(db, host, 8080);
    if (storage) connectStorageEmulator(storage, host, 9199);
  }
  return { auth, db, storage };
}
