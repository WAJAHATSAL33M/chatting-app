import { Platform } from 'react-native';

export type Separation = {
  status: 'none' | 'pending' | 'approved' | 'declined' | 'canceled' | 'expired' | 'left';
  sentAt: number;
  reason: string;
  ended: boolean;
  blocked: boolean;
};

const initial: Separation = { status: 'none', sentAt: 0, reason: '', ended: false, blocked: false };
const key = 'linksay-separation-preview';
export const responseWindow = 7 * 24 * 60 * 60 * 1000;
let inMemory = initial;

export function readSeparation(): Separation {
  let current = inMemory;
  if (Platform.OS === 'web') {
    try {
      const raw = window.sessionStorage.getItem(key);
      current = raw ? { ...initial, ...JSON.parse(raw) } : initial;
    } catch { /* In-memory fallback for restricted storage. */ }
  }
  return current.status === 'pending' && Date.now() - current.sentAt >= responseWindow
    ? { ...current, status: 'expired' }
    : current;
}

export function saveSeparation(next: Separation) {
  inMemory = next;
  if (Platform.OS === 'web') {
    try { window.sessionStorage.setItem(key, JSON.stringify(next)); } catch { /* In-memory fallback. */ }
  }
}

export function resetSeparation() {
  saveSeparation({ ...initial, blocked: readSeparation().blocked });
}
