import { getRandomBytesAsync, randomUUID } from 'expo-crypto';
import { Directory, File, Paths } from 'expo-file-system';
import * as SQLite from 'expo-sqlite';
import * as SecureStore from 'expo-secure-store';

export interface SavedVoiceNote {
  id: string;
  contact: string;
  time: string;
  seconds: number;
  audio: string;
}

const keyName = 'jaanify.voice.sqlite.v1';
let database: Promise<SQLite.SQLiteDatabase> | undefined;

function openStore() {
  database ??= (async () => {
    let key = await SecureStore.getItemAsync(keyName);
    if (!key) {
      key = Array.from(await getRandomBytesAsync(32), (byte) => byte.toString(16).padStart(2, '0')).join('');
      await SecureStore.setItemAsync(keyName, key, {
        keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
      });
    }
    if (!/^[a-f0-9]{64}$/.test(key)) throw new Error('Invalid voice database key');
    const db = await SQLite.openDatabaseAsync('jaanify-voice.db');
    try {
      await db.execAsync(`PRAGMA key = "x'${key}'"`);
      const cipher = await db.getFirstAsync<{ cipher_version: string }>('PRAGMA cipher_version');
      if (!cipher?.cipher_version) throw new Error('SQLCipher is required');
      await db.execAsync(
        'CREATE TABLE IF NOT EXISTS voice_notes (id TEXT PRIMARY KEY, contact TEXT NOT NULL, time TEXT NOT NULL, seconds INTEGER NOT NULL);',
      );
      return db;
    } catch (error) {
      await db.closeAsync();
      throw error;
    }
  })().catch((error) => {
    database = undefined;
    throw error;
  });
  return database;
}

const directory = () => new Directory(Paths.document, 'voice-notes');
const voiceFile = (id: string) => new File(directory(), id + '.m4a');

export async function listVoiceNotes(): Promise<SavedVoiceNote[]> {
  const db = await openStore();
  const rows = await db.getAllAsync<Omit<SavedVoiceNote, 'audio'>>(
    'SELECT id, contact, time, seconds FROM voice_notes ORDER BY rowid',
  );
  return rows.flatMap((row) => {
    const file = voiceFile(row.id);
    return file.exists ? [{ ...row, audio: file.uri }] : [];
  });
}

export async function saveVoiceNote(contact: string, time: string, seconds: number, uri: string): Promise<SavedVoiceNote> {
  const db = await openStore();
  const id = randomUUID();
  directory().create({ idempotent: true });
  const target = voiceFile(id);
  new File(uri).copy(target);
  try {
    await db.runAsync('INSERT INTO voice_notes (id, contact, time, seconds) VALUES (?, ?, ?, ?)', [id, contact, time, seconds]);
  } catch (error) {
    if (target.exists) target.delete();
    throw error;
  }
  return { id, contact, time, seconds, audio: target.uri };
}

export function removeVoiceDraft(uri?: string | null) {
  if (!uri) return;
  const file = new File(uri);
  if (file.exists) file.delete();
}
