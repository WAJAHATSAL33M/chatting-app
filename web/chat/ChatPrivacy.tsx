import { useState } from "react";
import { ArrowLeft, Lock } from "lucide-react";

export type ChatLock = { salt: string; verifier: string };
export type ChatPreferences = Record<string, { archived?: boolean; lock?: ChatLock }>;

export function readChatPreferences(key: string): ChatPreferences {
  try { return JSON.parse(localStorage.getItem(key) ?? "{}") ?? {}; }
  catch { return {}; }
}

async function derivePin(pin: string, salt: string) {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey("raw", encoder.encode(pin), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({
    name: "PBKDF2", hash: "SHA-256", salt: encoder.encode(salt), iterations: 600_000,
  }, key, 256);
  return Array.from(new Uint8Array(bits), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

export function ChatPinScreen({ lock, onSave, onUnlock, onBack }: {
  lock?: ChatLock;
  onSave: (lock: ChatLock) => boolean;
  onUnlock: () => void;
  onBack: () => void;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  return (
    <main className="h-[100dvh] w-full overflow-y-auto bg-[#FFF5FA] px-4 text-[#24121D]">
      <div className="mx-auto max-w-sm">
        <header className="flex min-h-16 items-center gap-3">
          <button type="button" aria-label="Back" onClick={onBack}
            className="grid size-11 place-items-center rounded-full bg-white text-pink-700"><ArrowLeft size={20} /></button>
          <h1 className="text-xl font-bold">{lock ? "Unlock chat" : "Lock chat"}</h1>
        </header>
        <form className="space-y-4 rounded-2xl border border-pink-100 bg-white p-4" onSubmit={async (event) => {
          event.preventDefault();
          if (busy) return;
          const form = event.currentTarget;
          const data = new FormData(form);
          const pin = String(data.get("pin") ?? "");
          if (!/^\d{6}$/.test(pin)) { setError("Enter a 6-digit PIN."); return; }
          if (!lock && pin !== data.get("confirm")) { setError("The PINs don’t match."); return; }
          setError("");
          setBusy(true);
          try {
            if (lock) {
              const verifier = await derivePin(pin, lock.salt);
              if (!form.isConnected) return;
              if (verifier === lock.verifier) onUnlock();
              else setError("That PIN is incorrect.");
            } else {
              const salt = crypto.randomUUID();
              const verifier = await derivePin(pin, salt);
              if (!form.isConnected) return;
              if (!onSave({ salt, verifier })) {
                setError("Couldn’t save the lock in this browser.");
              }
            }
          } catch {
            setError("PIN verification is unavailable in this browser.");
          } finally {
            setBusy(false);
          }
        }}>
          <Lock size={24} className="text-pink-700" aria-hidden="true" />
          <p className="text-sm text-gray-700">{lock ? "Enter your PIN to view this conversation." : "Set a PIN to hide this chat from your inbox and require it each time you open the chat. This preview lock applies in this browser."}</p>
          {["pin", ...(!lock ? ["confirm"] : [])].map((field) => <label key={field} className="block text-sm font-semibold">
            {field === "confirm" ? "Confirm PIN" : "Chat PIN"}
            <input name={field} type="password" inputMode="numeric" autoComplete="off" pattern="[0-9]{6}" maxLength={6} required
              className="mt-1 min-h-11 w-full rounded-xl border border-pink-100 px-3 text-base" />
          </label>)}
          {error && <p role="alert" className="text-sm text-rose-700">{error}</p>}
          <button disabled={busy} className="min-h-11 rounded-xl bg-pink-700 px-4 text-sm font-bold text-white disabled:opacity-60">
            {lock ? "Unlock chat" : "Lock chat"}
          </button>
        </form>
      </div>
    </main>
  );
}
