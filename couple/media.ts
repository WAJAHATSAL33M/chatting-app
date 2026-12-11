import { gcm } from "@noble/ciphers/aes.js";
import { getRandomBytesAsync, randomUUID } from "expo-crypto";
import { getDocumentAsync } from "expo-document-picker";
import { File, Paths } from "expo-file-system";
import { shareAsync } from "expo-sharing";
import { deleteObject, getBytes, ref, uploadBytesResumable } from "firebase/storage";
import type { FirebaseStorage } from "firebase/storage";
import { Platform } from "react-native";

export const mediaTypes: Record<string, string> = {
  "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp",
  "video/mp4": "mp4", "video/webm": "webm", "video/quicktime": "mov",
};
const limit = 20 * 1024 * 1024;
const path = (pair: string, owner: string, id: string) => "couple-media/" + pair + "/" + owner + "/" + id;

export type PickedMedia = { type: string; bytes: Uint8Array };
export type OpenedMedia = { uri: string; type: string; close: () => void; save: () => Promise<void> };

export async function createMediaKey() {
  return Array.from(await getRandomBytesAsync(32), (byte) => byte.toString(16).padStart(2, "0")).join("");
}
export function mediaKey(value: string) {
  const hex = value.trim();
  if (!/^[0-9a-f]{64}$/i.test(hex)) throw new Error("Couple: Enter the 64-character media key you share with your partner.");
  return Uint8Array.from(hex.match(/../g)!, (byte) => Number.parseInt(byte, 16));
}

export async function pickMedia(imagesOnly: boolean): Promise<PickedMedia | null> {
  const allowed = Object.keys(mediaTypes).filter((type) => !imagesOnly || type.startsWith("image/"));
  const result = await getDocumentAsync({ type: allowed, copyToCacheDirectory: true });
  if (result.canceled) return null;
  const item = result.assets[0];
  const local = Platform.OS === "web" ? null : new File(item.uri);
  try {
    const type = item.mimeType ?? "";
    if (!allowed.includes(type)) throw new Error("Couple: Choose a supported photo or video.");
    if ((item.size ?? local?.size ?? 0) > limit) throw new Error("Couple: Media must be 20 MB or smaller.");
    const bytes = Platform.OS === "web" && item.file ? new Uint8Array(await item.file.arrayBuffer()) :
      local ? await local.bytes() : null;
    if (!bytes?.length || bytes.length > limit) throw new Error("Couple: Choose a readable file no larger than 20 MB.");
    return { type, bytes };
  } finally {
    try { if (local?.exists) local.delete(); } catch { /* The OS reclaims the picker cache. */ }
  }
}

export async function uploadMedia(storage: FirebaseStorage, pair: string, owner: string, media: PickedMedia, secret: string, progress: (percentage: number) => void) {
  const id = randomUUID();
  const location = path(pair, owner, id);
  const nonce = await getRandomBytesAsync(12);
  const sealed = gcm(mediaKey(secret), nonce, new TextEncoder().encode(location + "|" + media.type)).encrypt(media.bytes);
  const bytes = new Uint8Array(nonce.length + sealed.length);
  bytes.set(nonce);
  bytes.set(sealed, nonce.length);
  const upload = uploadBytesResumable(ref(storage, location), bytes, { contentType: "application/octet-stream" });
  const stop = upload.on("state_changed", ({ bytesTransferred, totalBytes }) => progress(Math.round(bytesTransferred / totalBytes * 100)));
  try { await upload; return { mediaId: id, mediaType: media.type }; }
  finally { stop(); }
}

export function removeMedia(storage: FirebaseStorage, pair: string, owner: string, id: string) {
  return deleteObject(ref(storage, path(pair, owner, id)));
}

export async function openMedia(storage: FirebaseStorage, pair: string, owner: string, id: string, type: string, secret: string): Promise<OpenedMedia> {
  if (!mediaTypes[type]) throw new Error("Couple: Unsupported media type.");
  const location = path(pair, owner, id);
  const sealed = new Uint8Array(await getBytes(ref(storage, location), limit + 28));
  const bytes = gcm(mediaKey(secret), sealed.subarray(0, 12), new TextEncoder().encode(location + "|" + type))
    .decrypt(sealed.subarray(12));
  const name = "jaanify-memory-" + id + "." + mediaTypes[type];
  if (Platform.OS === "web") {
    const uri = URL.createObjectURL(new Blob([new Uint8Array(bytes)], { type }));
    return { uri, type, close: () => URL.revokeObjectURL(uri), save: async () => {
      const anchor = document.createElement("a");
      anchor.href = uri;
      anchor.download = name;
      anchor.click();
    } };
  }
  const file = new File(Paths.cache, randomUUID() + "." + mediaTypes[type]);
  file.create();
  file.write(bytes);
  return { uri: file.uri, type, close: () => { if (file.exists) file.delete(); },
    save: () => shareAsync(file.uri, { mimeType: type, dialogTitle: "Save a copy" }) };
}
