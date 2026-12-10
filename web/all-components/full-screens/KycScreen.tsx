
"use client";

import { useState } from "react";
import {
  ChevronLeft,
  ShieldCheck,
  Camera,
  Lock,
  CheckCircle2,
  ScanFace,
} from "lucide-react";
import { useApp } from "../../app-state/AppContext";

interface KycScreenProps {
  onBack?: () => void;
  onComplete?: () => void;
}

export function KycScreen({ onBack, onComplete }: KycScreenProps) {
  const { setState } = useApp();
  const [step, setStep] = useState(1);
  const [isUploading, setIsUploading] = useState(false);

  const handleNext = () => {
    if (step < 3) {
      setStep((current) => current + 1);
      return;
    }

    setState((prev) => ({
      ...prev,
      users: prev.users.map((user) =>
        user.id === prev.currentUserId
          ? { ...user, kycStatus: "pending" }
          : user
      ),
    }));

    onComplete?.();
  };

  const simulateUpload = () => {
    if (isUploading) return;

    setIsUploading(true);

    setTimeout(() => {
      setIsUploading(false);
      handleNext();
    }, 1200);
  };

  return (
    <div className="h-[100dvh] w-full bg-[#FFF3F9] flex flex-col font-sans overflow-hidden relative">
      <div className="absolute top-0 right-0 w-64 h-64 bg-[#F9C5E0] rounded-full mix-blend-multiply filter blur-3xl opacity-30" />
      <div className="absolute bottom-0 left-0 w-64 h-64 bg-pink-200 rounded-full mix-blend-multiply filter blur-3xl opacity-30" />

      <div
        className="w-full flex items-center justify-between z-10 shrink-0"
        style={{ padding: "clamp(0.75rem, 2vh, 1.5rem)" }}
      >
        <button
          type="button"
          onClick={onBack}
          aria-label="Back to profile"
          className="rounded-full bg-white flex items-center justify-center shadow-sm text-gray-600 hover:bg-pink-50 transition active:scale-95"
          style={{
            width: "clamp(2rem, 4vh, 3rem)",
            height: "clamp(2rem, 4vh, 3rem)",
          }}
        >
          <ChevronLeft style={{ width: "50%", height: "50%" }} />
        </button>

        <div className="text-center">
          <h1
            className="font-extrabold text-gray-900 tracking-tight flex items-center justify-center gap-1"
            style={{ fontSize: "clamp(1rem, 2.5vh, 1.75rem)" }}
          >
            <ShieldCheck
              className="text-[#F00087]"
              style={{
                width: "clamp(1rem, 2.5vh, 1.75rem)",
                height: "clamp(1rem, 2.5vh, 1.75rem)",
              }}
            />
            Identity Verification
          </h1>
          <p
            className="text-gray-500 font-medium"
            style={{ fontSize: "clamp(0.65rem, 1.2vh, 0.875rem)" }}
          >
            Verification preview
          </p>
        </div>

        <div style={{ width: "clamp(2rem, 4vh, 3rem)" }} />
      </div>

      <div
        className="flex-1 w-full max-w-[560px] mx-auto flex flex-col z-10 min-h-0 overflow-y-auto"
        style={{ padding: "clamp(0.5rem, 1.5vh, 1.5rem)" }}
      >
        <div
          className="w-full flex items-center justify-between relative shrink-0"
          style={{ marginBottom: "clamp(1rem, 2.5vh, 2.5rem)" }}
        >
          <div
            className="absolute left-0 w-full h-[2px] bg-gray-200 -z-10 rounded-full"
            style={{ top: "clamp(0.75rem, 2vh, 1rem)" }}
          />
          <div
            className="absolute left-0 h-[2px] bg-gradient-to-r from-[#FF42A2] to-[#D90078] -z-10 rounded-full transition-all duration-300"
            style={{
              width: `${((step - 1) / 2) * 100}%`,
              top: "clamp(0.75rem, 2vh, 1rem)",
            }}
          />

          {[1, 2, 3].map((num) => (
            <div
              key={num}
              className="flex flex-col items-center gap-1 bg-[#FFF3F9] px-1"
            >
              <div
                className={`rounded-full flex items-center justify-center font-bold transition-colors ${
                  step >= num
                    ? "bg-gradient-to-br from-[#FF42A2] to-[#D90078] text-white shadow-md shadow-pink-200"
                    : "bg-gray-100 text-gray-400 border border-gray-200"
                }`}
                style={{
                  width: "clamp(1.5rem, 4vh, 2.25rem)",
                  height: "clamp(1.5rem, 4vh, 2.25rem)",
                  fontSize: "clamp(0.65rem, 1.5vh, 0.875rem)",
                }}
              >
                {step > num ? (
                  <CheckCircle2 style={{ width: "60%", height: "60%" }} />
                ) : (
                  num
                )}
              </div>

              <span
                className={`font-bold ${
                  step >= num ? "text-[#E00078]" : "text-gray-400"
                }`}
                style={{ fontSize: "clamp(0.55rem, 1.2vh, 0.75rem)" }}
              >
                {num === 1
                  ? "ID Document"
                  : num === 2
                    ? "Selfie"
                    : "Face Match"}
              </span>
            </div>
          ))}
        </div>

        <div
          className="w-full bg-white rounded-2xl flex items-center gap-3 shadow-sm border border-[#F00087]/10 shrink-0"
          style={{
            padding: "clamp(0.5rem, 1.5vh, 1rem)",
            marginBottom: "clamp(1rem, 2.5vh, 2rem)",
          }}
        >
          <ShieldCheck
            className="text-[#F00087] shrink-0"
            style={{
              width: "clamp(1.25rem, 3vh, 2rem)",
              height: "clamp(1.25rem, 3vh, 2rem)",
            }}
          />
          <div className="flex-1">
            <p
              className="font-bold text-gray-900"
              style={{ fontSize: "clamp(0.75rem, 1.5vh, 1rem)" }}
            >
              Why Verify?
            </p>
            <p
              className="text-gray-500 leading-snug"
              style={{ fontSize: "clamp(0.6rem, 1.2vh, 0.85rem)" }}
            >
              To prevent fake accounts and build a trustworthy community.
            </p>
          </div>
          <Lock
            className="text-[#F00087] opacity-50 shrink-0"
            style={{
              width: "clamp(1rem, 2.5vh, 1.5rem)",
              height: "clamp(1rem, 2.5vh, 1.5rem)",
            }}
          />
        </div>

        <div
          className="w-full bg-white rounded-[2rem] shadow-xl border border-white flex flex-col justify-center relative overflow-hidden flex-1 min-h-0"
          style={{ padding: "clamp(1rem, 2.5vh, 2.5rem)" }}
        >
          <div className="absolute -top-10 -right-10 w-32 h-32 bg-[#FFE4F1] rounded-full blur-3xl opacity-60 z-0" />

          {step === 1 && (
            <div className="text-center relative z-10 flex flex-col items-center">
              <h2
                className="font-black text-gray-900 mb-1"
                style={{ fontSize: "clamp(1.1rem, 3vh, 2rem)" }}
              >
                Upload ID Document
              </h2>
              <p
                className="text-gray-500"
                style={{
                  fontSize: "clamp(0.75rem, 1.5vh, 1rem)",
                  marginBottom: "clamp(0.5rem, 2vh, 1.5rem)",
                }}
              >
                Please upload a clear photo of your CNIC.
              </p>

              <button
                onClick={simulateUpload}
                disabled={isUploading}
                className="w-full h-full border-2 border-dashed border-[#F00087]/40 rounded-3xl flex flex-col items-center justify-center bg-[#FFF5FA] hover:bg-[#FFE4F1] transition-all group active:scale-[0.98] flex-1"
                style={{ minHeight: "clamp(120px, 25vh, 250px)" }}
              >
                {isUploading ? (
                  <div className="flex flex-col items-center text-[#F00087]">
                    <div
                      className="border-4 border-[#F00087] border-t-transparent rounded-full animate-spin"
                      style={{
                        width: "clamp(1.5rem, 4vh, 2.5rem)",
                        height: "clamp(1.5rem, 4vh, 2.5rem)",
                        marginBottom: "clamp(0.5rem, 1vh, 1rem)",
                      }}
                    />
                    <span className="font-bold">Scanning...</span>
                  </div>
                ) : (
                  <>
                    <div className="bg-white rounded-full shadow-md group-hover:scale-110 transition-transform p-5 mb-3">
                      <Camera className="text-[#F00087] h-10 w-10" />
                    </div>
                    <span className="font-black text-[#E00078] text-xl">
                      Start Scanning
                    </span>
                    <span className="text-gray-500 font-medium mt-1 text-sm">
                      Live camera access
                    </span>
                  </>
                )}
              </button>
            </div>
          )}

          {step === 2 && (
            <div className="text-center relative z-10 flex flex-col items-center">
              <h2 className="font-black text-gray-900 mb-1 text-2xl">
                Take a Selfie
              </h2>
              <p className="text-gray-500 mb-5">
                Ensure your face is clearly visible.
              </p>

              <button
                onClick={simulateUpload}
                disabled={isUploading}
                className="w-full flex-1 min-h-[180px] border-2 border-dashed border-[#F00087]/40 rounded-3xl flex flex-col items-center justify-center bg-[#FFF5FA] hover:bg-[#FFE4F1] transition-all"
              >
                {isUploading ? (
                  <span className="font-bold text-[#F00087]">
                    Capturing...
                  </span>
                ) : (
                  <>
                    <ScanFace className="text-[#F00087] h-12 w-12 mb-3" />
                    <span className="font-black text-[#E00078] text-xl">
                      Capture Selfie
                    </span>
                    <span className="text-gray-500 text-sm mt-1">
                      Use front camera
                    </span>
                  </>
                )}
              </button>
            </div>
          )}

          {step === 3 && (
            <div className="text-center relative z-10 flex flex-col items-center">
              <h2 className="font-black text-gray-900 mb-1 text-2xl">
                Face Verification
              </h2>
              <p className="text-gray-500 mb-5">
                We will match your selfie with your ID.
              </p>

              <button
                onClick={simulateUpload}
                disabled={isUploading}
                className="w-full flex-1 min-h-[180px] border-2 border-dashed border-[#F00087]/40 rounded-3xl flex flex-col items-center justify-center bg-[#FFF5FA] hover:bg-[#FFE4F1] transition-all"
              >
                {isUploading ? (
                  <span className="font-bold text-[#F00087]">
                    Verifying...
                  </span>
                ) : (
                  <>
                    <ScanFace className="text-[#F00087] h-12 w-12 mb-3" />
                    <span className="font-black text-[#E00078] text-xl">
                      Start Face Match
                    </span>
                    <span className="text-gray-500 text-sm mt-1">
                      Complete verification
                    </span>
                  </>
                )}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
