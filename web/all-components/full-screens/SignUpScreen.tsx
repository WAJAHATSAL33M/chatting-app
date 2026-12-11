
"use client";

import { useState } from "react";
import { createUserWithEmailAndPassword, updateProfile, type Auth } from "firebase/auth";
import { UserPlus, ShieldCheck } from "lucide-react";
import { Input } from "../small-ui-parts/Input";
import { Button } from "../small-ui-parts/Button";
import { Gender } from "../../data-structures/app-types";
import { useApp } from "../../app-state/AppContext";

import PhoneInput from "react-phone-number-input";
import "react-phone-number-input/style.css";
import flags from "react-phone-number-input/flags";

interface SignUpFormData {
  fullName: string;
  username: string;
  email: string;
  phone: string;
  gender: Gender;
}

export function SignUpScreen({ auth, onComplete }: { auth: Auth | null; onComplete: () => void }) {
  const { state, setState } = useApp();
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState<SignUpFormData>({
    fullName: "",
    username: "",
    email: "",
    phone: "",
    gender: "male",
  });

  const update = (key: keyof SignUpFormData, value: string) =>
    setForm((f) => ({ ...f, [key]: value }));

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!form.phone || busy) return;
    setError("");
    setBusy(true);
    try {
      const account = auth ? (await createUserWithEmailAndPassword(auth, form.email.trim(), password)).user : null;
      if (account) await updateProfile(account, { displayName: form.fullName.trim() }).catch(() => {});
      const id = account?.uid ?? `u${state.users.length + 1}`;
      setState((previous) => ({
        ...previous,
        currentUserId: id,
        users: [...previous.users.filter((user) => user.id !== id), {
          ...form, id, email: account?.email ?? form.email, kycStatus: "none",
          privacyHideName: false, privacyHidePhoto: false, relationState: "single",
        }],
      }));
      onComplete();
    } catch (cause) {
      setError((cause as { code?: string }).code === "auth/email-already-in-use"
        ? "This email already has an account. Log in below."
        : "Could not create an account. Check your details and try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="jaanify-page relative flex h-[100dvh] w-full items-start justify-center overflow-y-auto sm:items-center bg-[#FFF3F9] px-2 py-2 sm:px-5">

      {/* Background */}
      <div className="pointer-events-none absolute -left-24 -top-24 h-64 w-64 rounded-full bg-[#F00087]/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -right-24 h-72 w-72 rounded-full bg-pink-300/20 blur-3xl" />

      {/* Main Card */}
      <div className="relative z-10 flex my-auto w-full max-w-[560px] flex-col overflow-hidden rounded-[26px] border border-white bg-white shadow-[0_15px_60px_rgba(220,0,110,0.12)] sm:rounded-[32px]">

        <div className="jaanify-card flex min-h-0 flex-col justify-center px-5 sm:px-9">

          {/* Logo and Heading */}
          <div className="mb-2 flex shrink-0 flex-col items-center text-center">

            <img
              src="/jaanify/brand-mark.webp"
              alt=""
              className="jaanify-logo rounded-xl object-cover"
            />

            <h1 className="text-[27px] font-black tracking-tight text-[#24121D] sm:text-[32px]">
              Jaanify
            </h1>

            <p className="mt-1 text-xs font-medium text-gray-500 sm:text-sm">
              Real connections. Genuine trust.
            </p>

          </div>

          {/* Signup Form */}
          <form
            onSubmit={handleSubmit}
            className="flex flex-col gap-2 sm:gap-3"
          >

            <Input
              label="Full Name"
              value={form.fullName}
              onChange={(e) => update("fullName", e.target.value)}
              placeholder="Enter your full name"
              required
              className="border-gray-200 bg-[#FFFAFC] focus:border-[#F00087] focus:ring-1 focus:ring-[#F00087]/20"
              style={{
                padding: "10px 12px",
                fontSize: "14px",
                borderRadius: "12px",
              }}
            />

            <Input
              label="Username"
              value={form.username}
              onChange={(e) => update("username", e.target.value)}
              placeholder="Choose a username"
              required
              className="border-gray-200 bg-[#FFFAFC] focus:border-[#F00087] focus:ring-1 focus:ring-[#F00087]/20"
              style={{
                padding: "10px 12px",
                fontSize: "14px",
                borderRadius: "12px",
              }}
            />

            <Input
              label="Email Address"
              type="email"
              value={form.email}
              onChange={(e) => update("email", e.target.value)}
              placeholder="Enter your email"
              required
              className="border-gray-200 bg-[#FFFAFC] focus:border-[#F00087] focus:ring-1 focus:ring-[#F00087]/20"
              style={{
                padding: "10px 12px",
                fontSize: "14px",
                borderRadius: "12px",
              }}
            />

            {auth && <Input label="Password" type="password" autoComplete="new-password" minLength={6}
              value={password} onChange={(event) => setPassword(event.target.value)} required />}

            {/* Phone Number */}
            <div className="min-w-0">
              <label htmlFor="signup-phone" className="mb-1 block text-xs font-bold text-[#352330] sm:text-sm">
                Phone Number
              </label>

              <div className="jaanify-phone flex h-[43px] items-center rounded-xl border border-gray-200 bg-[#FFFAFC] px-3 focus-within:border-[#F00087] focus-within:ring-1 focus-within:ring-[#F00087]/20">
                <PhoneInput
                  id="signup-phone"
                  required
                  flags={flags}
                  international
                  defaultCountry="PK"
                  value={form.phone}
                  onChange={(value) => update("phone", value || "")}
                />
              </div>
            </div>

            {/* Gender Selection */}
            <div>
              <label className="mb-1.5 block text-xs font-bold text-[#352330] sm:text-sm">
                Select Your Gender
              </label>

              <div className="grid grid-cols-2 gap-3">
                {(["male", "female"] as Gender[]).map((g) => {
                  const selected = form.gender === g;

                  return (
                    <button
                      key={g}
                      type="button"
                      onClick={() => update("gender", g)}
                      aria-pressed={selected}
                      className={`flex h-[44px] items-center justify-center gap-2 rounded-xl border-2 text-sm font-bold capitalize transition-all active:scale-[0.98] ${
                        selected
                          ? "border-[#F00087] bg-[#FFF0F7] text-[#E00078]"
                          : "border-gray-200 bg-white text-gray-600"
                      }`}
                    >
                      <UserPlus className="h-4 w-4" />
                      {g}
                    </button>
                  );
                })}
              </div>
            </div>

            {error && <p role="alert" className="text-sm text-pink-800">{error}</p>}
            {/* Create Account */}
            <div className="pt-1">
              <Button
                type="submit"
                disabled={busy}
                fullWidth
                className="h-[46px] rounded-xl bg-gradient-to-r from-[#FF42A2] to-[#D90078] text-sm font-bold text-white shadow-[0_6px_18px_rgba(240,0,135,0.22)] transition-all active:scale-[0.98]"
              >
                {busy ? "Creating account…" : "Create Account"}
              </Button>
            </div>

          </form>

          <a className="mt-2 text-center text-sm font-semibold text-pink-700" href="/login">Already have an account? Log in</a>

          {/* Footer */}
          <div className="mt-2 flex shrink-0 items-center justify-center gap-1.5">
            <ShieldCheck className="h-3.5 w-3.5 text-[#E00078]" />
            <p className="text-[10px] font-medium text-gray-400">
              Your privacy and trust matter to us.
            </p>
          </div>

        </div>
      </div>

      {/* Responsive sizing and phone styling */}
      <style>{`
        .jaanify-card {
          padding-top: 16px;
          padding-bottom: 16px;
        }

        .jaanify-logo {
          width: clamp(44px, 6dvh, 64px);
          height: clamp(44px, 6dvh, 64px);
          margin-top: 0;
          margin-bottom: 0;
        }

        .jaanify-page .jaanify-phone .PhoneInput {
          display: flex;
          align-items: center;
          gap: 7px;
          width: 100%;
        }

        .jaanify-page .jaanify-phone .PhoneInputCountry {
          display: flex;
          align-items: center;
          flex-shrink: 0;
          gap: 4px;
        }

        .jaanify-page .jaanify-phone .PhoneInputCountrySelect {
          background: transparent;
          border: none;
        }

        .jaanify-page .jaanify-phone .PhoneInputCountryIcon {
          width: 20px;
          height: 15px;
        }

        .jaanify-page .jaanify-phone .PhoneInputInput {
          width: 100%;
          min-width: 0;
          border: none;
          outline: none;
          background: transparent;
          color: #24121D;
          font-size: 14px;
        }

        @media (max-height: 700px) {
          .jaanify-card {
            padding-top: 10px;
            padding-bottom: 10px;
          }

          .jaanify-card form {
            gap: 5px;
          }

          .jaanify-card > div:first-child {
            margin-bottom: 5px;
          }
        }
      `}</style>

    </div>
  );
}
