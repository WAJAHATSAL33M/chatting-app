"use client";

import { useState } from "react";
import { 
  ChevronLeft, HeartCrack, Send, CheckCircle2, ShieldAlert, 
  XCircle, Clock, ShieldCheck, Mail, Check 
} from "lucide-react";

interface SeparationScreenProps {
  onBack?: () => void;
}

export function SeparationScreen({ onBack }: SeparationScreenProps) {
  const [step, setStep] = useState(1);

  return (
    <div className="h-[100dvh] w-full bg-[#FFF5FA] flex flex-col font-sans overflow-hidden relative">
      
      {/* Header */}
      <header className="w-full bg-[#BE185D] text-white py-4 px-4 shrink-0 z-20 flex flex-col items-center justify-center relative">
        <button aria-label="Back" onClick={step === 1 ? onBack : () => setStep(step - 1)} className="absolute left-4 p-1">
          <ChevronLeft className="h-6 w-6" />
        </button>
        <h1 className="text-[17px] md:text-xl font-bold">
          {step === 1 && "Separation Request"}
          {step === 2 && "Separation Request"}
          {step === 3 && "Separation Request"}
          {step === 4 && "Separation Result"}
          {step === 5 && "Separation Request"}
          {step === 6 && "Partnership Status"}
        </h1>
        <p className="text-[10px] md:text-sm text-pink-100 mt-0.5">
          {step === 4 ? "Partnership Ended" : step === 6 ? "Waiting for Response" : "End Your Partnership Safely"}
        </p>
      </header>

      {/* Main Content - Responsive Width Fix */}
      <main className="flex-1 w-full max-w-[400px] md:max-w-[600px] lg:max-w-[700px] mx-auto px-4 mt-4 pb-4 z-10 flex flex-col items-center overflow-y-auto">
        
        {/* Step 1 */}
        {step === 1 && (
          <div className="bg-white rounded-3xl p-6 md:p-10 shadow-sm border border-gray-100 flex flex-col items-center text-center w-full">
            
            <div className="flex items-center justify-center mb-6 relative">
              <img src="/jaanify/ali.webp" alt="Ali" className="h-[72px] w-[72px] md:h-24 md:w-24 rounded-full border-2 border-gray-100 shadow-sm z-10" />
              <div className="mx-[-8px] md:mx-[-12px] z-20">
                <HeartCrack className="h-10 w-10 md:h-14 md:w-14 text-red-500 fill-red-100" />
              </div>
              <img src="/jaanify/hamna.webp" alt="Hamna" className="h-[72px] w-[72px] md:h-24 md:w-24 rounded-full border-2 border-gray-100 shadow-sm z-10" />
            </div>

            <h2 className="text-[19px] md:text-2xl lg:text-3xl font-black text-gray-900 mb-2 leading-tight">Are you sure you want to<br/>request separation?</h2>
            <p className="text-[13px] md:text-base text-gray-500 mb-6 md:mb-8 px-2 leading-relaxed">
              This will send a request to your partner. They will have 7 days to review it.
            </p>

            <div className="w-full bg-[#FFF0F5] border border-[#FFE4E6] rounded-xl md:rounded-2xl p-4 md:p-6 mb-6 md:mb-8 text-left">
              <div className="flex items-center gap-2 mb-2 md:mb-3">
                <ShieldAlert className="h-4 w-4 md:h-5 md:w-5 text-red-500 shrink-0" />
                <span className="text-[13px] md:text-base font-bold text-red-600">After approval:</span>
              </div>
              <ul className="text-[12px] md:text-sm text-red-500 space-y-1 md:space-y-2 ml-6 md:ml-7 list-disc">
                <li>Your partnership will be closed</li>
                <li>Both accounts will be free to partner with someone else</li>
              </ul>
            </div>

            <div className="w-full space-y-2.5 md:space-y-3">
              <button onClick={() => setStep(2)} className="w-full py-3 md:py-4 text-[15px] md:text-lg font-bold bg-[#BE185D] text-white hover:bg-[#9D174D] rounded-xl shadow-sm active:scale-95 transition-transform flex items-center justify-center gap-2">
                <Send className="h-4 w-4 md:h-5 md:w-5" /> Send Request
              </button>
              <button onClick={onBack} className="w-full py-3 md:py-4 text-[15px] md:text-lg font-bold bg-white text-[#BE185D] border border-gray-200 hover:bg-gray-50 rounded-xl active:scale-95 transition-transform">
                Cancel
              </button>
            </div>
          </div>
        )}

        {/* Step 2 */}
        {step === 2 && (
          <div className="bg-white rounded-3xl p-6 md:p-10 shadow-sm border border-gray-100 flex flex-col items-center text-center w-full">
            <div className="relative mb-6 mt-2">
              <div className="h-[84px] w-[84px] md:h-28 md:w-28 bg-[#FCE7F3] rounded-2xl flex items-center justify-center transform rotate-12 shadow-sm">
                <Mail className="h-9 w-9 md:h-12 md:w-12 text-[#BE185D]" />
              </div>
              <div className="absolute -bottom-1 -right-1 md:-bottom-2 md:-right-2 bg-[#22C55E] rounded-full p-1 md:p-2 border-2 border-white shadow-sm">
                <Check className="h-5 w-5 md:h-6 md:w-6 text-white stroke-[3]" />
              </div>
            </div>

            <h2 className="text-[19px] md:text-2xl lg:text-3xl font-black text-gray-900 mb-2">Separation Request Sent!</h2>
            <p className="text-[13px] md:text-base text-gray-500 mb-6 md:mb-8 px-2 leading-relaxed">
              Your partner has been notified.<br/>They can review your request<br/>within 7 days.
            </p>

            <div className="w-full bg-[#FFF5FA] rounded-2xl p-4 md:p-6 mb-6 md:mb-8 flex flex-col gap-2 md:gap-3 items-start border border-[#FCE7F3]">
              <div className="flex items-center gap-2 w-full">
                <Clock className="h-5 w-5 md:h-6 md:w-6 text-[#BE185D]" />
                <span className="text-[13px] md:text-base font-bold text-gray-900">Waiting for response...</span>
              </div>
              <span className="text-[11px] md:text-sm font-bold text-[#BE185D] ml-7 md:ml-8 bg-white px-2 py-1 md:px-3 md:py-1.5 rounded-md shadow-sm border border-gray-100 flex items-center gap-1">
                <CalendarIcon /> Expires in: 7 days
              </span>
            </div>

            <div className="w-full space-y-3">
              <button onClick={() => setStep(6)} className="w-full py-3 md:py-4 text-[15px] md:text-lg font-bold bg-[#BE185D] text-white hover:bg-[#9D174D] rounded-xl shadow-sm active:scale-95 transition-transform">
                View Details
              </button>
              
              <div className="pt-4 border-t border-gray-100 w-full">
                <p className="text-[9px] md:text-[10px] font-bold text-gray-400 mb-2 tracking-wider">FOR TESTING:</p>
                <button onClick={() => setStep(3)} className="w-full py-2 md:py-3 text-[12px] md:text-sm font-bold bg-gray-50 text-gray-600 hover:bg-gray-100 rounded-lg border border-gray-200">
                  Simulate: See Partner's Screen
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Step 3 */}
        {step === 3 && (
          <div className="bg-white rounded-3xl p-6 md:p-10 shadow-sm border border-gray-100 flex flex-col items-center text-center w-full">
            <div className="w-full bg-[#FCE7F3] text-[#DB2777] text-xs px-3 py-3 md:px-4 md:py-4 rounded-xl mb-6 flex items-start gap-2 border border-pink-200">
              <ShieldAlert className="h-5 w-5 md:h-6 md:w-6 shrink-0" /> 
              <div className="text-left">
                <p className="font-bold text-[13px] md:text-base">Separation Request Received</p>
                <p className="font-medium text-[11px] md:text-sm mt-0.5 opacity-80">Ali has requested to end the partnership.</p>
              </div>
            </div>

            <div className="relative mb-4 md:mb-6">
              <img src="/jaanify/ali.webp" alt="Ali" className="h-[88px] w-[88px] md:h-28 md:w-28 rounded-full border-4 border-white shadow-md" />
              <div className="absolute bottom-0 right-0 bg-white p-1 md:p-1.5 rounded-full shadow-sm">
                <HeartCrack className="h-4 w-4 md:h-6 md:w-6 text-[#E11D48] fill-[#E11D48]" />
              </div>
            </div>
            
            <h2 className="text-[19px] md:text-2xl lg:text-3xl font-black text-gray-900 mb-2">Do you want to accept<br/>this request?</h2>
            <p className="text-[13px] md:text-base text-gray-500 mb-6 md:mb-8 px-4">
              This will end your partnership with Ali.
            </p>

            <div className="w-full space-y-2.5 md:space-y-3">
              <button onClick={() => setStep(4)} className="w-full py-2.5 md:py-3.5 text-[14px] md:text-base font-bold bg-[#16A34A] text-white hover:bg-[#15803D] rounded-xl shadow-sm active:scale-95 transition-transform flex flex-col items-center justify-center leading-tight">
                <div className="flex items-center gap-1.5"><CheckCircle2 className="h-4 w-4 md:h-5 md:w-5" /> Accept</div>
                <span className="text-[10px] md:text-xs font-medium opacity-90">(end partnership)</span>
              </button>
              
              <button onClick={() => setStep(5)} className="w-full py-2.5 md:py-3.5 text-[14px] md:text-base font-bold bg-white text-[#E11D48] border-2 border-red-200 hover:bg-red-50 rounded-xl shadow-sm active:scale-95 transition-transform flex flex-col items-center justify-center leading-tight">
                <div className="flex items-center gap-1.5"><XCircle className="h-4 w-4 md:h-5 md:w-5" /> Decline</div>
                <span className="text-[10px] md:text-xs font-medium opacity-90">(keep partnership)</span>
              </button>
            </div>

            <p className="text-[10px] md:text-xs text-gray-400 mt-6 flex items-center justify-center gap-1">
              <ShieldCheck className="h-3.5 w-3.5 md:h-4 md:w-4" /> You can also choose to wait for 7 days before responding.
            </p>
          </div>
        )}

        {/* Step 4 */}
        {step === 4 && (
          <div className="bg-white rounded-3xl p-6 md:p-10 shadow-sm border border-gray-100 flex flex-col items-center text-center w-full">
            <div className="relative mb-6 mt-4">
              <div className="h-[88px] w-[88px] md:h-28 md:w-28 bg-[#DCFCE7] rounded-full flex items-center justify-center relative">
                <CheckCircle2 className="h-12 w-12 md:h-16 md:w-16 text-[#16A34A] fill-[#16A34A] text-white" />
              </div>
            </div>

            <h2 className="text-[19px] md:text-2xl lg:text-3xl font-black text-gray-900 mb-2">Separation Approved!</h2>
            <p className="text-[13px] md:text-base text-gray-500 mb-6 md:mb-8 px-4">
              Your partnership with Ali has been successfully ended.
            </p>

            <div className="w-full bg-white text-left space-y-3 md:space-y-4 mb-8">
              <div className="flex items-start gap-2 md:gap-3">
                <CheckCircle2 className="h-4 w-4 md:h-5 md:w-5 text-[#16A34A] shrink-0 mt-0.5" />
                <span className="text-[12px] md:text-sm lg:text-base text-gray-700 font-medium">Both accounts are now free to partner with someone else</span>
              </div>
              <div className="flex items-start gap-2 md:gap-3">
                <CheckCircle2 className="h-4 w-4 md:h-5 md:w-5 text-[#16A34A] shrink-0 mt-0.5" />
                <span className="text-[12px] md:text-sm lg:text-base text-gray-700 font-medium">Your chat history is archived</span>
              </div>
              <div className="flex items-start gap-2 md:gap-3">
                <CheckCircle2 className="h-4 w-4 md:h-5 md:w-5 text-[#16A34A] shrink-0 mt-0.5" />
                <span className="text-[12px] md:text-sm lg:text-base text-gray-700 font-medium">You can create a new partnership anytime</span>
              </div>
            </div>

            <button onClick={onBack} className="w-full py-3 md:py-4 text-[15px] md:text-lg font-bold bg-[#BE185D] text-white hover:bg-[#9D174D] rounded-xl shadow-sm active:scale-95 transition-transform">
              Back to Home
            </button>
          </div>
        )}

        {/* Step 5 */}
        {step === 5 && (
          <div className="bg-white rounded-3xl p-6 md:p-10 shadow-sm border border-gray-100 flex flex-col items-center text-center w-full">
            <div className="h-[88px] w-[88px] md:h-28 md:w-28 bg-[#FCE7F3] rounded-full flex items-center justify-center mb-6 mt-2">
              <XCircle className="h-12 w-12 md:h-16 md:w-16 text-[#E11D48]" />
            </div>

            <h2 className="text-[19px] md:text-2xl lg:text-3xl font-black text-gray-900 mb-2">Request Declined</h2>
            <p className="text-[13px] md:text-base text-gray-500 mb-6 md:mb-8 px-4">
              Hamna has declined your separation request.
            </p>

            <div className="w-full bg-[#FFF5FA] rounded-2xl p-4 md:p-6 mb-8 text-left flex items-start gap-3 border border-[#FCE7F3]">
              <div className="bg-[#BE185D] p-1.5 md:p-2 rounded-full shrink-0">
                <Mail className="h-3.5 w-3.5 md:h-5 md:w-5 text-white" />
              </div>
              <div>
                <p className="text-[11px] md:text-sm font-bold text-gray-600 mb-0.5 md:mb-1">Reason (Optional):</p>
                <p className="text-[13px] md:text-base text-[#BE185D] font-medium flex items-center gap-1">
                  We want to continue together <HeartCrack className="h-3.5 w-3.5 md:h-5 md:w-5" />
                </p>
              </div>
            </div>

            <button onClick={onBack} className="w-full py-3 md:py-4 text-[15px] md:text-lg font-bold bg-[#BE185D] text-white hover:bg-[#9D174D] rounded-xl shadow-sm active:scale-95 transition-transform">
              OK
            </button>
          </div>
        )}

        {/* Step 6 */}
        {step === 6 && (
          <div className="bg-white rounded-3xl p-6 md:p-10 shadow-sm border border-gray-100 flex flex-col items-center text-center w-full">
            <div className="flex items-center justify-center mb-6 relative">
              <img src="/jaanify/ali.webp" alt="Ali" className="h-[72px] w-[72px] md:h-24 md:w-24 rounded-full border-4 border-white shadow-sm z-10" />
              <div className="mx-[-10px] md:mx-[-16px] z-20">
                <div className="h-8 w-8 md:h-12 md:w-12 bg-[#BE185D] rounded-full flex items-center justify-center border-2 border-white">
                  <HeartCrack className="h-4 w-4 md:h-6 md:w-6 text-white" />
                </div>
              </div>
              <img src="/jaanify/hamna.webp" alt="Hamna" className="h-[72px] w-[72px] md:h-24 md:w-24 rounded-full border-4 border-white shadow-sm z-10" />
              <div className="absolute bottom-0 right-1 md:right-2 bg-[#F59E0B] rounded-full p-1 md:p-1.5 border-2 border-white z-30">
                <Clock className="h-3.5 w-3.5 md:h-5 md:w-5 text-white" />
              </div>
            </div>

            <h2 className="text-[19px] md:text-2xl lg:text-3xl font-black text-gray-900 mb-2">Separation Pending</h2>
            <p className="text-[13px] md:text-base text-gray-500 mb-6 md:mb-8 px-4 leading-relaxed">
              You have requested separation.<br/>Waiting for your partner's response.
            </p>

            <div className="w-full bg-[#FEF3C7] border border-[#FDE68A] rounded-xl p-3 md:p-5 mb-6 md:mb-8 flex items-center gap-2 md:gap-3">
              <Clock className="h-5 w-5 md:h-7 md:w-7 text-[#F59E0B] shrink-0" />
              <p className="text-[11px] md:text-sm text-[#B45309] font-medium text-left">
                Your partner has 7 days to accept or decline.
              </p>
            </div>

            <button onClick={() => setStep(1)} className="w-full py-3 md:py-4 text-[15px] md:text-lg font-bold bg-white text-[#BE185D] border border-[#BE185D] hover:bg-[#FCE7F3] rounded-xl shadow-sm active:scale-95 transition-transform">
              Cancel Request
            </button>
          </div>
        )}

      </main>
    </div>
  );
}

const CalendarIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect width="18" height="18" x="3" y="4" rx="2" ry="2"/><line x1="16" x2="16" y1="2" y2="6"/><line x1="8" x2="8" y1="2" y2="6"/><line x1="3" x2="21" y1="10" y2="10"/>
  </svg>
);