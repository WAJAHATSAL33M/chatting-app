
"use client";

import {
  ChevronLeft,
  Heart,
  Settings,
  ShieldCheck,
  MessageSquare,
  Calendar,
  Crown,
  User,
  Lock,
  Bell,
  AlertCircle,
  Ban,
  Trash2,
  LogOut,
  ChevronRight,
  CheckCircle2,
  Gift,
  X,
  Check,
} from "lucide-react";

import { useState, useRef, useEffect } from "react";
import { useApp } from "../../app-state/AppContext";

const MEMBERSHIP_HERO_BACKGROUND = "data:image/webp;base64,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";

interface ProfileScreenProps {
  onBack?: () => void;
  onNavigateSeparation?: () => void;
  onSignOut: () => void;
  onNavigateNotifications: () => void;
  onNavigateKyc?: () => void;
}

export function ProfileScreen({
  onBack,
  onNavigateSeparation,
  onSignOut,
  onNavigateNotifications,
  onNavigateKyc,
}: ProfileScreenProps) {
  const { state, setState } = useApp();
  const currentUser = state.users.find((user) => user.id === state.currentUserId);
  const kycStatus = currentUser?.kycStatus ?? "none";
  const kycStatusLabel = { none: "Not Verified", pending: "Under Review", verified: "Verified", rejected: "Rejected" }[kycStatus];
  const [isScrolling, setIsScrolling] = useState(false);
  const [showMembership, setShowMembership] = useState(false);
  const [membershipPage, setMembershipPage] = useState(0);
  const [notice, setNotice] = useState("");
  const swipeStartX = useRef<number | null>(null);

  const closeMembership = () => {
    setShowMembership(false);
    setMembershipPage(0);
  };

  const goToMembershipPage = (direction: "next" | "previous") => {
    setMembershipPage((current) =>
      direction === "next"
        ? Math.min(3, current + 1)
        : Math.max(0, current - 1)
    );
  };

  // Mobile touch swipe: move between membership plans with a finger.
  const handleMembershipTouchStart = (event: React.TouchEvent<HTMLDivElement>) => {
    swipeStartX.current = event.touches[0]?.clientX ?? null;
  };

  const handleMembershipTouchEnd = (event: React.TouchEvent<HTMLDivElement>) => {
    if (swipeStartX.current === null) return;

    const endX = event.changedTouches[0]?.clientX;
    if (typeof endX !== "number") {
      swipeStartX.current = null;
      return;
    }

    const delta = endX - swipeStartX.current;
    if (Math.abs(delta) > 50) {
      if (delta < 0) goToMembershipPage("next");
      else goToMembershipPage("previous");
    }

    swipeStartX.current = null;
  };

  const scrollTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleScroll = () => {
    setIsScrolling(true);

    if (scrollTimeout.current) {
      clearTimeout(scrollTimeout.current);
    }

    scrollTimeout.current = setTimeout(() => {
      setIsScrolling(false);
    }, 700);
  };

  useEffect(() => {
    return () => {
      if (scrollTimeout.current) {
        clearTimeout(scrollTimeout.current);
      }
    };
  }, []);

  return (
    <div className="h-full w-full bg-[#FFF5FA] flex flex-col font-sans overflow-hidden relative">

      {/* Header */}
      <header className="mx-auto w-full max-w-[700px] flex items-center justify-between px-4 py-3 shrink-0 z-20">
        <button
          onClick={onBack}
          className="p-2 rounded-full bg-white shadow-sm text-gray-600 hover:bg-gray-50 transition active:scale-95"
        >
          <ChevronLeft className="h-5 w-5 md:h-6 md:w-6" />
        </button>

        <h1 className="text-lg md:text-xl font-bold text-gray-900">
          My Profile
        </h1>

        <button type="button" aria-label="Account settings" onClick={() => document.getElementById("account-settings")?.scrollIntoView({ block: "start" })} className="p-2 rounded-full bg-white shadow-sm text-gray-600 hover:bg-gray-50 transition active:scale-95">
          <Settings className="h-5 w-5 md:h-6 md:w-6" />
        </button>
      </header>

      {/* Main Content */}
      <main
        onScroll={handleScroll}
        className={`flex-1 w-full max-w-[700px] mx-auto px-4 pb-5 overflow-y-auto min-h-0 overscroll-contain ${
          isScrolling ? "profile-scroll-active" : "profile-scroll-idle"
        }`}
      >

        {/* Profile Card */}
        <div className="bg-white rounded-[2rem] overflow-hidden shadow-sm border border-pink-100 mb-4 relative flex flex-col">

          {/* Cover Photo */}
          <div className="h-28 md:h-32 w-full bg-gradient-to-r from-pink-300 via-pink-400 to-rose-300 relative">
            <div className="absolute inset-0 opacity-40 bg-[url('/jaanify/memories.webp')] bg-cover bg-center" />
          </div>

          <div className="px-4 pb-4 relative flex flex-col items-center">

            {/* Avatar */}
            <div className="-mt-12 md:-mt-16 relative z-10 mb-2">
              <div className="h-24 w-24 md:h-28 md:w-28 rounded-full border-4 border-white overflow-hidden shadow-lg bg-white relative">
                <img
                  src="/jaanify/ali.webp"
                  alt="Ali Khan"
                  className="h-full w-full object-cover"
                />

                <div className="absolute bottom-1 right-1 bg-green-500 rounded-full p-1 border-2 border-white shadow-sm">
                  <ShieldCheck className="h-4 w-4 text-white" />
                </div>
              </div>
            </div>

            {/* Name & Info */}
            <div className="text-center w-full">
              <h2 className="text-xl md:text-2xl font-black text-gray-900 flex items-center justify-center gap-1.5">
                Ali Khan
                <ShieldCheck className="h-5 w-5 text-[#E00078]" />
              </h2>

              <div className="flex items-center justify-center gap-2 mt-1">
                <p className="text-sm text-gray-500 font-medium">
                  @ali_khan786
                </p>

                <button className="text-[10px] bg-pink-50 hover:bg-pink-100 px-2 py-0.5 rounded text-[#E00078] font-bold transition-colors">
                  Copy
                </button>
              </div>

              <div className="bg-pink-50 text-[#E00078] text-xs font-bold px-4 py-1.5 rounded-full inline-block mt-3">
                ❤️ Life is better together ❤️
              </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-3 gap-2 mt-5 w-full border-t border-gray-100 pt-4">

              {/* Contacts */}
              <div className="flex flex-col items-center">
                <User className="h-5 w-5 text-[#E00078] mb-1" />

                <span className="text-base md:text-lg font-black text-gray-900">
                  10
                </span>

                <span className="text-[9px] md:text-[10px] text-gray-500 font-semibold uppercase tracking-wider">
                  Contacts
                </span>
              </div>

              {/* Joined */}
              <div className="flex flex-col items-center border-x border-gray-100">
                <Calendar className="h-5 w-5 text-[#E00078] mb-1" />

                <span className="text-base md:text-lg font-black text-gray-900">
                  Jan 2025
                </span>

                <span className="text-[9px] md:text-[10px] text-gray-500 font-semibold uppercase tracking-wider">
                  Joined
                </span>
              </div>

              {/* Premium */}
              <div className="flex flex-col items-center">
                <Crown className="h-5 w-5 text-yellow-500 mb-1" />

                <span className="text-base md:text-lg font-black text-gray-900">
                  Active
                </span>

                <span className="text-[9px] md:text-[10px] text-gray-500 font-semibold uppercase tracking-wider">
                  Premium
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* My Partner Section */}
        <div
          onClick={onNavigateSeparation}
          className="bg-white rounded-2xl p-4 shadow-sm border border-pink-100 mb-4 flex items-center justify-between cursor-pointer hover:bg-pink-50 transition-colors"
        >
          <div className="flex items-center gap-3">
            <div className="relative">
              <img
                src="/jaanify/hamna.webp"
                alt="Hamna"
                className="h-12 w-12 rounded-full object-cover border-2 border-white shadow-sm"
              />

              <div className="absolute bottom-0 right-0 bg-green-500 rounded-full p-0.5 border-2 border-white">
                <CheckCircle2 className="h-3 w-3 text-white" />
              </div>
            </div>

            <div>
              <p className="text-[10px] text-[#E00078] font-bold uppercase tracking-wider flex items-center gap-1">
                My Partner
                <Heart className="h-3 w-3 fill-[#E00078]" />
              </p>

              <h4 className="text-sm font-bold text-gray-900">
                Hamna Khan
              </h4>

              <span className="text-[9px] font-bold text-[#16A34A] bg-[#DCFCE7] px-2 py-0.5 rounded mt-0.5 inline-block">
                Verified Couple
              </span>
            </div>
          </div>

          <ChevronRight className="h-5 w-5 text-gray-400" />
        </div>

        {/* KYC Verification */}
        <button
          type="button"
          onClick={onNavigateKyc}
          className="w-full text-left bg-white rounded-2xl p-4 shadow-sm border border-pink-100 mb-4 hover:bg-pink-50/50 transition-colors"
        >
          <div className="flex items-center justify-between mb-3 gap-2">
            <h3 className="text-sm font-bold text-gray-900 flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-[#E00078]" />
              KYC Verification
            </h3>
            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
              kycStatus === "verified"
                ? "text-[#16A34A] bg-[#DCFCE7]"
                : kycStatus === "pending"
                ? "text-amber-700 bg-amber-100"
                : kycStatus === "rejected"
                ? "text-red-600 bg-red-100"
                : "text-gray-600 bg-gray-100"
            }`}>
              {kycStatusLabel}
            </span>
          </div>

          <div className="flex items-center justify-between gap-3">
            <div className="grid grid-cols-3 gap-2 flex-1">
              <div className="bg-pink-50/50 rounded-xl p-2 text-center border border-pink-50">
                <User className="h-4 w-4 text-[#E00078] mx-auto mb-1" />
                <p className="text-[10px] font-bold text-gray-700">Identity</p>
              </div>
              <div className="bg-pink-50/50 rounded-xl p-2 text-center border border-pink-50">
                <MessageSquare className="h-4 w-4 text-[#E00078] mx-auto mb-1" />
                <p className="text-[10px] font-bold text-gray-700">Phone</p>
              </div>
              <div className="bg-pink-50/50 rounded-xl p-2 text-center border border-pink-50">
                <Bell className="h-4 w-4 text-[#E00078] mx-auto mb-1" />
                <p className="text-[10px] font-bold text-gray-700">Email</p>
              </div>
            </div>
            <ChevronRight className="h-5 w-5 text-gray-400 shrink-0" />
          </div>
          <p className="text-[11px] text-gray-500 mt-3">Tap to view or continue your identity verification.</p>
        </button>

        {/* Premium Banner */}
        <div className="bg-gradient-to-r from-[#E00078] to-[#FF3D9A] rounded-2xl p-4 flex items-center justify-between shadow-md mb-4">
          <div className="flex items-center gap-3">
            <Crown className="h-8 w-8 text-yellow-300" />

            <div>
              <p className="text-sm font-bold text-white">
                Premium Member
              </p>

              <p className="text-[10px] text-pink-100">
                Enjoy advanced features
              </p>
            </div>
          </div>

          <button
            onClick={() => {
              setMembershipPage(0);
              setShowMembership(true);
            }}
            className="bg-white text-[#E00078] text-xs font-bold px-3 py-1.5 rounded-lg shadow-sm active:scale-95 transition-transform"
          >
            Manage Plan
          </button>
        </div>

        {/* Settings List */}
        <div id="account-settings" className="bg-white rounded-2xl shadow-sm border border-pink-100 overflow-hidden mb-4">
          {[
            {
              icon: Settings,
              label: "Account Settings",
              color: "text-gray-700",
            },
            {
              icon: Lock,
              label: "Privacy Settings",
              color: "text-gray-700",
            },
            {
              icon: Bell,
              label: "Notifications",
              color: "text-gray-700",
            },
            {
              icon: AlertCircle,
              label: "Report User",
              color: "text-gray-700",
            },
            {
              icon: Ban,
              label: "Block User",
              color: "text-red-500",
            },
            {
              icon: Trash2,
              label: "Delete Account",
              color: "text-red-500",
            },
          ].map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => {
                if (item.label === "Notifications") onNavigateNotifications();
                else setNotice(item.label + " is available as a preview only.");
              }}
              className="w-full flex items-center justify-between p-4 border-b border-gray-50 last:border-0 hover:bg-pink-50 transition-colors"
            >
              <div className={`flex items-center gap-3 ${item.color}`}>
                <item.icon className="h-5 w-5" />
                <span className="text-sm font-semibold">
                  {item.label}
                </span>
              </div>

              <ChevronRight
                className={`h-4 w-4 ${
                  item.color === "text-red-500"
                    ? "text-red-400"
                    : "text-gray-400"
                }`}
              />
            </button>
          ))}
        </div>

        {/* Logout */}
        <button type="button" onClick={() => { setState((previous) => ({ ...previous, currentUserId: null })); onSignOut(); }} className="w-full flex items-center justify-center gap-2 bg-white border border-[#E00078] text-[#E00078] font-bold py-3 rounded-2xl shadow-sm hover:bg-pink-50 transition-colors mb-4">
          <LogOut className="h-5 w-5" />
          Log Out
        </button>
      </main>

      {notice && (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-[120] w-[calc(100%-32px)] max-w-sm rounded-xl bg-[#2C2031] text-white px-4 py-3 text-xs shadow-xl flex items-center gap-3">
          <span className="flex-1">{notice}</span>
          <button onClick={() => setNotice("")} className="text-white/80 font-bold">OK</button>
        </div>
      )}

      {/* MEMBERSHIP PLANS */}
      {showMembership && (
        <div className="fixed inset-0 z-[100] bg-[#17091F] flex items-center justify-center p-0 sm:p-4">
          <div className="relative w-full h-[100dvh] sm:h-[min(920px,94dvh)] sm:max-w-[520px] overflow-hidden bg-[#FFF7FC] sm:rounded-[30px] shadow-2xl flex flex-col">
            <div className="relative shrink-0 px-5 pt-[max(14px,env(safe-area-inset-top))] pb-3 bg-white border-b border-pink-100 flex items-center justify-between z-20">
              <div>
                <p className="text-[10px] sm:text-xs font-black tracking-[0.22em] text-[#E00078] uppercase">Jaanify Membership</p>
                <h2 className="text-lg sm:text-xl font-black text-[#24172B]">Choose your plan</h2>
              </div>
              <button
                onClick={closeMembership}
                aria-label="Close membership plans"
                className="h-10 w-10 rounded-full bg-[#FFF1F8] text-gray-600 grid place-items-center hover:bg-pink-100 active:scale-95"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div
              className="relative flex-1 min-h-0 overflow-hidden select-none cursor-grab active:cursor-grabbing"
              style={{ touchAction: "pan-y" }}
              onTouchStart={handleMembershipTouchStart}
              onTouchEnd={handleMembershipTouchEnd}
              onTouchCancel={() => { swipeStartX.current = null; }}
            >
              <div
                className="flex h-full transition-transform duration-500 ease-[cubic-bezier(.22,.8,.25,1)]"
                style={{ transform: `translateX(-${membershipPage * 100}%)` }}
              >
                {/* PAGE 1: FREE */}
                <section className="w-full h-full shrink-0 flex flex-col overflow-y-auto bg-[#FFF7FC]">
                  <div className="relative shrink-0 overflow-hidden text-center text-white px-5 pt-7 pb-12 bg-[#4B105D] bg-cover bg-center"
                    style={{ backgroundImage: `url(${MEMBERSHIP_HERO_BACKGROUND})` }}>
                    <div className="relative mx-auto mb-3 h-16 w-16 rounded-2xl bg-white/10 border border-white/20 shadow-[0_12px_35px_#12051c66] grid place-items-center">
                      <Gift className="h-10 w-10 text-[#FFD36B] stroke-[1.8]" />
                    </div>
                    <p className="relative text-[10px] font-extrabold tracking-[0.2em] text-pink-200 uppercase">Jaanify Free</p>
                    <h3 className="relative mt-1 text-[25px] sm:text-[28px] leading-tight font-black">Enjoy the Essentials</h3>
                    <p className="relative mt-2 text-sm text-white/85">Stay social. Stay connected.</p>
                    <div className="relative mx-auto mt-5 inline-flex items-baseline gap-2 rounded-full bg-gradient-to-r from-[#FF4DA6] to-[#D90078] px-7 py-2.5 shadow-[0_8px_24px_#ec168866]">
                      <span className="text-[29px] font-black">$0</span>
                      <span className="text-xs font-semibold text-white/90">/ forever</span>
                    </div>
                    <div className="absolute -bottom-5 left-0 right-0 h-10 rounded-[50%_50%_0_0] bg-[#FFF7FC]" />
                  </div>
                  <div className="relative flex-1 -mt-1 px-5 pt-5 pb-[max(24px,env(safe-area-inset-bottom))]">
                    <h4 className="text-sm font-extrabold text-[#24172B] mb-4">Everything you need to get started:</h4>
                    <div className="space-y-3">
                      {[
                        "Create your Jaanify profile",
                        "Add friends",
                        "Chat with friends",
                        "Share messages and media",
                        "Access your personal profile",
                        "Connect with your social circle",
                      ].map((item) => (
                        <div key={item} className="flex items-center gap-3 text-[13px] sm:text-sm text-[#342A38]">
                          <span className="h-[21px] w-[21px] shrink-0 rounded-full bg-[#16A34A] text-white grid place-items-center shadow-sm"><Check size={13} strokeWidth={3} /></span>
                          <span>{item}</span>
                        </div>
                      ))}
                    </div>
                    <div className="mt-5 rounded-xl border border-dashed border-pink-200 bg-white/80 p-3">
                      <p className="text-[11px] font-bold text-gray-500 mb-2">Available with a paid plan</p>
                      {["Partner linking and private partner chat", "Partner memories and reminders"].map((item) => (
                        <div key={item} className="flex items-center gap-2 text-xs text-gray-400 py-1"><Lock size={13} />{item}</div>
                      ))}
                    </div>
                    <button onClick={() => goToMembershipPage("next")} className="mt-5 w-full rounded-full py-3.5 bg-gradient-to-r from-[#F0198C] to-[#CF168E] text-white text-sm font-extrabold shadow-[0_8px_20px_#ed16883b] active:scale-[.99]">Continue</button>
                    <p className="text-center text-[10px] text-gray-400 mt-2">No payment required</p>
                  </div>
                </section>

                {/* PAGE 2: PLUS */}
                <section className="w-full h-full shrink-0 flex flex-col overflow-y-auto bg-[#FFF7FC]">
                  <div className="relative shrink-0 overflow-hidden text-center text-white px-5 pt-7 pb-12 bg-[#4B105D] bg-cover bg-center"
                    style={{ backgroundImage: `url(${MEMBERSHIP_HERO_BACKGROUND})` }}>
                    <div className="relative mx-auto mb-3 h-16 w-16 rounded-2xl bg-white/10 border border-white/20 shadow-[0_12px_35px_#12051c66] grid place-items-center">
                      <Heart className="h-10 w-10 text-[#FF6DAF] fill-[#FF6DAF] stroke-white/80" />
                    </div>
                    <p className="relative text-[10px] font-extrabold tracking-[0.2em] text-pink-200 uppercase">Jaanify Plus</p>
                    <h3 className="relative mt-1 text-[25px] sm:text-[28px] leading-tight font-black">Unlock Your Partner</h3>
                    <p className="relative mt-2 text-sm text-white/85">Bring your connection closer.</p>
                    <div className="relative mx-auto mt-5 inline-flex items-baseline gap-2 rounded-full bg-gradient-to-r from-[#FF4DA6] to-[#D90078] px-7 py-2.5 shadow-[0_8px_24px_#ec168866]">
                      <span className="text-[29px] font-black">$1.99</span>
                      <span className="text-xs font-semibold text-white/90">/ month</span>
                    </div>
                    <div className="absolute -bottom-5 left-0 right-0 h-10 rounded-[50%_50%_0_0] bg-[#FFF7FC]" />
                  </div>
                  <div className="relative flex-1 -mt-1 px-5 pt-5 pb-[max(24px,env(safe-area-inset-bottom))]">
                    <h4 className="text-sm font-extrabold text-[#24172B] mb-4">Everything in Free, plus:</h4>
                    <div className="space-y-3">
                      {[
                        "Add and link one partner",
                        "Private partner chat",
                        "Dedicated partner profile",
                        "Partner relationship status",
                        "Share photos and media with partner",
                        "Access basic partner information",
                        "Exclusive partner connection",
                      ].map((item) => (
                        <div key={item} className="flex items-center gap-3 text-[13px] sm:text-sm text-[#342A38]">
                          <span className="h-[21px] w-[21px] shrink-0 rounded-full bg-[#16A34A] text-white grid place-items-center shadow-sm"><Check size={13} strokeWidth={3} /></span>
                          <span>{item}</span>
                        </div>
                      ))}
                    </div>
                    <button onClick={() => setNotice("Jaanify Plus checkout will be connected when subscription payments are integrated.")} className="mt-7 w-full rounded-full py-3.5 bg-gradient-to-r from-[#F0198C] to-[#CF168E] text-white text-sm font-extrabold shadow-[0_8px_20px_#ed16883b] active:scale-[.99]">Subscribe Now</button>
                    <p className="mt-2 text-center text-[11px] font-medium text-gray-400">Cancel anytime</p>
                  </div>
                </section>

                {/* PAGE 3: PREMIUM */}
                <section className="w-full h-full shrink-0 flex flex-col overflow-y-auto bg-[#FFF7FC]">
                  <div className="relative shrink-0 overflow-hidden text-center text-white px-5 pt-7 pb-12 bg-[#4B105D] bg-cover bg-center"
                    style={{ backgroundImage: `url(${MEMBERSHIP_HERO_BACKGROUND})` }}>
                    <div className="relative mx-auto mb-3 h-16 w-16 rounded-2xl bg-white/10 border border-white/20 shadow-[0_12px_35px_#12051c66] grid place-items-center">
                      <Crown className="h-10 w-10 text-[#FFD36B] fill-[#FFD36B]/30 stroke-[1.8]" />
                    </div>
                    <p className="relative text-[10px] font-extrabold tracking-[0.2em] text-pink-200 uppercase">Jaanify Premium</p>
                    <h3 className="relative mt-1 text-[25px] sm:text-[28px] leading-tight font-black">Remember Every Little Thing</h3>
                    <p className="relative mt-2 text-sm text-white/85">That matters to the two of you.</p>
                    <div className="relative mx-auto mt-5 inline-flex items-baseline gap-2 rounded-full bg-gradient-to-r from-[#FF4DA6] to-[#D90078] px-7 py-2.5 shadow-[0_8px_24px_#ec168866]">
                      <span className="text-[29px] font-black">$2.99</span>
                      <span className="text-xs font-semibold text-white/90">/ month</span>
                    </div>
                    <div className="absolute -bottom-5 left-0 right-0 h-10 rounded-[50%_50%_0_0] bg-[#FFF7FC]" />
                  </div>
                  <div className="relative flex-1 -mt-1 px-5 pt-5 pb-[max(24px,env(safe-area-inset-bottom))]">
                    <h4 className="text-sm font-extrabold text-[#24172B] mb-4">Everything in Plus, plus:</h4>
                    <div className="space-y-2.5">
                      {[
                        "Unlimited partner memories",
                        "Save partner's date of birth",
                        "Anniversaries and special dates",
                        "Favourite things and preferences",
                        "Hobbies and interests",
                        "Favourite foods, colours and places",
                        "Personal notes",
                        "Important reminders",
                        "Advanced partner information",
                        "Exclusive customization",
                      ].map((item) => (
                        <div key={item} className="flex items-center gap-3 text-[12px] sm:text-[13px] text-[#342A38]">
                          <span className="h-5 w-5 shrink-0 rounded-full bg-[#16A34A] text-white grid place-items-center shadow-sm"><Check size={12} strokeWidth={3} /></span>
                          <span>{item}</span>
                        </div>
                      ))}
                    </div>
                    <button onClick={() => setNotice("Jaanify Premium checkout will be connected when subscription payments are integrated.")} className="mt-5 w-full rounded-full py-3.5 bg-gradient-to-r from-[#F0198C] to-[#CF168E] text-white text-sm font-extrabold shadow-[0_8px_20px_#ed16883b] active:scale-[.99]">Subscribe Now</button>
                    <p className="mt-2 text-center text-[11px] font-medium text-gray-400">Cancel anytime</p>
                  </div>
                </section>

                {/* PAGE 4: PLAN COMPARISON */}
                <section className="w-full h-full shrink-0 overflow-y-auto bg-[#FFF7FC] px-4 sm:px-5 pt-6 pb-[max(28px,env(safe-area-inset-bottom))]">
                  <div className="text-center mb-5">
                    <p className="text-[10px] font-black tracking-[0.2em] text-[#E00078] uppercase">Jaanify Membership</p>
                    <h3 className="text-[25px] sm:text-[28px] font-black text-[#24172B] mt-1">Compare Plans</h3>
                    <p className="text-xs text-gray-500 mt-1">Find the perfect plan for you</p>
                  </div>
                  <div className="grid grid-cols-[minmax(0,1.35fr)_repeat(3,minmax(0,1fr))] gap-1.5 text-center text-[10px] sm:text-xs mb-3">
                    <div className="text-left font-bold text-gray-500 self-end pb-2">Features</div>
                    <div className="rounded-xl bg-white border border-pink-100 p-2"><Gift className="mx-auto h-5 w-5 text-[#D99A21]"/><b className="block mt-1">Free</b><span>$0</span></div>
                    <div className="rounded-xl bg-white border border-pink-200 p-2"><Heart className="mx-auto h-5 w-5 text-[#E00078]"/><b className="block mt-1">Plus</b><span>$1.99</span></div>
                    <div className="rounded-xl bg-[#FFF0F8] border border-pink-300 p-2"><Crown className="mx-auto h-5 w-5 text-[#D99A21]"/><b className="block mt-1">Premium</b><span>$2.99</span></div>
                  </div>
                  <div className="rounded-2xl overflow-hidden border border-pink-100 bg-white shadow-sm">
                    {[
                      ["Create profile", true, true, true],
                      ["Add friends", true, true, true],
                      ["Chat with friends", true, true, true],
                      ["Share photos and media", true, true, true],
                      ["Link one partner", false, true, true],
                      ["Private partner chat", false, true, true],
                      ["Dedicated partner profile", false, true, true],
                      ["Relationship status", false, true, true],
                      ["Unlimited partner memories", false, false, true],
                      ["Birthdays and anniversaries", false, false, true],
                      ["Preferences and hobbies", false, false, true],
                      ["Personal notes and reminders", false, false, true],
                      ["Advanced partner info", false, false, true],
                    ].map(([label, free, plus, premium], index) => (
                      <div key={String(label)} className={`grid grid-cols-[minmax(0,1.35fr)_repeat(3,minmax(0,1fr))] gap-1.5 items-center px-2.5 py-3 text-[10px] sm:text-[11px] ${index % 2 === 0 ? "bg-[#FFF9FC]" : "bg-white"}`}>
                        <span className="text-left leading-tight font-semibold text-[#423746]">{label}</span>
                        {[free, plus, premium].map((enabled, i) => (
                          <span key={i} className="flex justify-center">
                            {enabled ? <CheckCircle2 className="h-4 w-4 text-[#16A34A]" /> : <span className="text-gray-300">—</span>}
                          </span>
                        ))}
                      </div>
                    ))}
                  </div>
                  <div className="grid grid-cols-3 gap-2 mt-4">
                    <button onClick={() => setMembershipPage(0)} className="rounded-full bg-white border border-pink-200 py-2.5 text-[10px] font-bold text-gray-600">Free</button>
                    <button onClick={() => setMembershipPage(1)} className="rounded-full bg-gradient-to-r from-[#F0198C] to-[#CF168E] py-2.5 text-[10px] font-bold text-white">Get Plus</button>
                    <button onClick={() => setMembershipPage(2)} className="rounded-full bg-[#2C2031] py-2.5 text-[10px] font-bold text-white">Premium</button>
                  </div>
                                  </section>
              </div>
            </div>

            {/* Four swipe-position dots only */}
            <div className="shrink-0 bg-[#FFF7FC] px-5 pt-3 pb-[max(14px,env(safe-area-inset-bottom))] flex items-center justify-center gap-2.5 z-20">
              {[0, 1, 2, 3].map((page) => (
                <button
                  key={page}
                  type="button"
                  onClick={() => setMembershipPage(page)}
                  aria-label={`Go to membership page ${page + 1}`}
                  aria-current={membershipPage === page ? "step" : undefined}
                  className={`h-2.5 rounded-full transition-all duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E00078] focus-visible:ring-offset-2 ${
                    membershipPage === page
                      ? "w-7 bg-[#E00078] shadow-[0_2px_8px_#E0007844]"
                      : "w-2.5 bg-[#D8C8D3] hover:bg-pink-300"
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
