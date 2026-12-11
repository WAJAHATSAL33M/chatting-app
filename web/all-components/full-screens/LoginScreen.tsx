"use client";

import { useState, type FormEvent } from "react";
import { sendPasswordResetEmail, signInWithEmailAndPassword, type Auth } from "firebase/auth";
import { Input } from "../small-ui-parts/Input";
import { Button } from "../small-ui-parts/Button";

export function LoginScreen({ auth, onComplete }: { auth: Auth | null; onComplete: () => void }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState("");

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!auth || busy) return;
    setBusy(true);
    setFeedback("");
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
      onComplete();
    } catch {
      setFeedback("Could not sign in. Check your email and password and try again.");
    } finally {
      setBusy(false);
    }
  }

  async function resetPassword() {
    if (!auth || busy || !email.trim()) return;
    setBusy(true);
    setFeedback("");
    try {
      await sendPasswordResetEmail(auth, email.trim());
      setFeedback("If an account exists for this email, you’ll receive a password reset link.");
    } catch (error) {
      setFeedback((error as { code?: string }).code === "auth/user-not-found"
        ? "If an account exists for this email, you’ll receive a password reset link."
        : "Could not request a password reset. Check the email address and try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="flex min-h-[100dvh] items-center justify-center bg-[#FFF3F9] px-4 py-6">
      <section className="w-full max-w-md rounded-[26px] bg-white p-6 shadow-[0_15px_60px_rgba(220,0,110,0.12)] sm:p-9">
        <img className="mx-auto size-14 rounded-xl" src="/jaanify/brand-mark.webp" alt="" />
        <h1 className="mb-5 mt-3 text-center text-2xl font-black text-[#24121D]">Log in to Jaanify</h1>
        <form className="space-y-3" onSubmit={submit}>
          <Input label="Email address" type="email" autoComplete="email" value={email}
            onChange={(event) => setEmail(event.target.value)} required />
          <Input label="Password" type="password" autoComplete="current-password" value={password}
            onChange={(event) => setPassword(event.target.value)} required />
          {(!auth || feedback) && <p role="status" className="text-sm text-pink-800">
            {feedback || "Login is unavailable in this build."}
          </p>}
          <Button type="submit" fullWidth disabled={busy || !auth} className="bg-[#D90078] text-white">
            {busy ? "Please wait…" : "Log in"}
          </Button>
          <button type="button" disabled={busy || !auth || !email.trim()} onClick={() => void resetPassword()}
            className="min-h-10 text-sm font-semibold text-pink-700 disabled:text-gray-400">Forgot password?</button>
        </form>
        <a className="mt-2 inline-block text-sm font-semibold text-pink-700" href="/signup">Create an account</a>
      </section>
    </main>
  );
}
