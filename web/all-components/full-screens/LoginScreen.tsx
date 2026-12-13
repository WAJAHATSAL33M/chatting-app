"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  RecaptchaVerifier, sendPasswordResetEmail, signInWithEmailAndPassword, signInWithPhoneNumber,
  type Auth, type ConfirmationResult,
} from "firebase/auth";
import PhoneInput, { isPossiblePhoneNumber } from "react-phone-number-input";
import "react-phone-number-input/style.css";
import { Input } from "../small-ui-parts/Input";
import { Button } from "../small-ui-parts/Button";
import { SignUpScreen } from "./SignUpScreen";
import { Mail, Smartphone } from "lucide-react";

type LoginProps = { auth: Auth | null; onComplete: () => void };

function phoneError(error: unknown) {
  switch ((error as { code?: string })?.code) {
    case "auth/invalid-verification-code": return "That code is incorrect. Check the SMS and try again.";
    case "auth/code-expired": return "That code has expired. Request a new one.";
    case "auth/too-many-requests":
    case "auth/quota-exceeded": return "SMS verification is temporarily limited. Try again later or use email.";
    case "auth/unauthorized-domain":
    case "auth/app-not-authorized": return "SMS verification is unavailable on this address. Use email to continue.";
    case "auth/operation-not-allowed": return "Phone sign-in is unavailable. Use email to continue.";
    default: return "Could not verify your phone. Try again or use email.";
  }
}

function PhoneLogin({ auth, onComplete, onEmail, signup }: LoginProps & { onEmail: () => void; signup: boolean }) {
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [challenge, setChallenge] = useState<ConfirmationResult | null>(null);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [resendAt, setResendAt] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const captcha = useRef<HTMLDivElement>(null);
  const verifier = useRef<RecaptchaVerifier | null>(null);

  useEffect(() => () => {
    verifier.current?.clear();
    verifier.current = null;
  }, []);

  useEffect(() => {
    if (!resendAt) return;
    function tick() { setSeconds(Math.max(0, Math.ceil((resendAt - Date.now()) / 1000))); }
    tick();
    const interval = window.setInterval(tick, 1000);
    return () => window.clearInterval(interval);
  }, [resendAt]);

  async function sendCode() {
    if (!auth || !captcha.current || !isPossiblePhoneNumber(phone) || busy || resendAt > Date.now()) return;
    setBusy(true);
    setFeedback("");
    try {
      verifier.current = new RecaptchaVerifier(auth, captcha.current, { size: "invisible" });
      const result = await signInWithPhoneNumber(auth, phone, verifier.current);
      setCode("");
      setChallenge(result);
      setSeconds(30);
      setResendAt(Date.now() + 30_000);
    } catch (error) {
      setFeedback(phoneError(error));
    } finally {
      verifier.current?.clear();
      verifier.current = null;
      captcha.current?.replaceChildren();
      setBusy(false);
    }
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!challenge) { await sendCode(); return; }
    if (busy || !/^\d{6}$/.test(code)) return;
    setBusy(true);
    setFeedback("");
    try {
      await challenge.confirm(code);
      onComplete();
    } catch (error) {
      setFeedback(phoneError(error));
    } finally {
      setBusy(false);
    }
  }

  return <>
    <h1 className="mt-3 text-center text-2xl font-black text-[#24121D]">
      {challenge ? "Verify your number" : signup ? "Sign up with phone" : "Log in with phone"}
    </h1>
    <p className="mb-5 mt-2 text-center text-sm text-gray-600">
      {challenge ? `Enter the six-digit code sent to ${phone}.` : "We’ll send you a six-digit code by SMS."}
    </p>
    <form className="space-y-3" onSubmit={submit}>
      {challenge ? <Input label="Verification code" inputMode="numeric" autoComplete="one-time-code"
        value={code} onChange={(event) => setCode(event.target.value.replace(/\D/g, "").slice(0, 6))}
        maxLength={6} autoFocus required /> : <div>
        <label htmlFor="login-phone" className="mb-1.5 block text-sm font-semibold text-gray-700">Phone number</label>
        <PhoneInput id="login-phone" defaultCountry="PK" international autoComplete="tel"
          value={phone} onChange={(value) => setPhone(value ?? "")}
          className="min-h-11 rounded-xl border border-gray-200 px-3" required />
      </div>}
      <div ref={captcha} />
      {(!auth || feedback) && <p role="status" className="text-sm text-pink-800">
        {feedback || "Login is unavailable in this build."}
      </p>}
      <Button type="submit" fullWidth className="bg-[#D90078] text-white"
        disabled={busy || !auth || (challenge ? code.length !== 6 : !isPossiblePhoneNumber(phone))}>
        {busy ? "Please wait…" : challenge ? "Verify and continue" : "Send code"}
      </Button>
      {challenge && <div className="flex flex-wrap justify-between gap-2">
        <button type="button" disabled={busy} className="min-h-10 text-sm font-semibold text-pink-700"
          onClick={() => { setChallenge(null); setCode(""); setFeedback(""); setResendAt(0); setSeconds(0); }}>
          Change number
        </button>
        <button type="button" disabled={busy || seconds > 0} onClick={() => void sendCode()}
          className="min-h-10 text-sm font-semibold text-pink-700 disabled:text-gray-500">
          {seconds > 0 ? `Resend in ${seconds}s` : "Resend code"}
        </button>
      </div>}
    </form>
    <button type="button" disabled={busy} className="mt-2 min-h-10 text-sm font-semibold text-pink-700" onClick={onEmail}>
      Use email instead
    </button>
  </>;
}

function EmailLogin({ auth, onComplete, onPhone }: LoginProps & { onPhone: () => void }) {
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
    <>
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
        <button type="button" disabled={busy} onClick={onPhone}
          className="mt-2 block min-h-10 text-sm font-semibold text-pink-700">Use phone number instead</button>
    </>
  );
}

export function LoginScreen({ signup = false, ...props }: LoginProps & { signup?: boolean }) {
  const [method, setMethod] = useState<"phone" | "email" | null>(null);

  if (signup && method === "email") {
    return <SignUpScreen {...props} onPhone={() => setMethod("phone")} />;
  }

  return (
    <main className="flex min-h-[100dvh] items-center justify-center bg-[#FFF3F9] px-4 py-6">
      <section className="w-full max-w-md rounded-[26px] bg-white p-6 shadow-[0_15px_60px_rgba(220,0,110,0.12)] sm:p-9">
        <img className="mx-auto size-14 rounded-xl" src="/jaanify/brand-mark.webp" alt="Jaanify" />
        {method === "email" && <EmailLogin {...props} onPhone={() => setMethod("phone")} />}
        {method === "phone" && <PhoneLogin {...props} signup={signup} onEmail={() => setMethod("email")} />}
        {!method && <>
          <h1 className="mb-2 mt-4 text-center text-2xl font-black text-[#24121D]">
            {signup ? "Create your Jaanify account" : "Log in to Jaanify"}
          </h1>
          <p className="mb-6 text-center text-sm text-gray-600">
            {signup ? "Choose how you want to sign up." : "Choose how you signed up."}
          </p>
          <div className="grid gap-3">
            <button type="button" onClick={() => setMethod("phone")}
              className="flex min-h-14 items-center gap-3 rounded-xl border border-pink-200 bg-pink-50 px-4 text-left font-semibold text-[#9D0056]">
              <Smartphone size={21} aria-hidden="true" /> Continue with phone number
            </button>
            <button type="button" onClick={() => setMethod("email")}
              className="flex min-h-14 items-center gap-3 rounded-xl border border-pink-200 bg-white px-4 text-left font-semibold text-[#9D0056]">
              <Mail size={21} aria-hidden="true" /> Continue with email
            </button>
          </div>
        </>}
        <a className="mt-5 block text-center text-sm font-semibold text-pink-700" href={signup ? "/login" : "/signup"}>
          {signup ? "Already have an account? Log in" : "New to Jaanify? Sign up"}
        </a>
      </section>
    </main>
  );
}
