
"use client";

import {
  Heart,
  ShieldCheck,
  Settings,
  Bell,
  Lock,
  MessageSquare,
  Phone,
  UserRound,
  Video,
  PhoneIncoming,
  PhoneOutgoing,
  PhoneMissed,
  Search,
  Clock,
  X,
  PhoneOff,
  ArrowDownLeft,
  ArrowUpRight, Archive, ArrowLeft, ChevronDown, ChevronUp,
} from "lucide-react";

import { useState } from "react";
import type { RelationState } from "../../data-structures/app-types";
import type { ChatPreferences } from "../../chat/ChatPrivacy";

export interface ChatContact {
  name: string;
  username?: string;
  relationState?: RelationState;
  avatar: string;
  message: string;
  time: string;
  unread: number;
  online: boolean;
  type: string;
}

interface ChatHomeScreenProps {
  preferences: ChatPreferences;
  chatNotice: string;
  view: "chats" | "calls";
  unreadNotifications?: boolean;
  onNavigateNotifications?: () => void;
  onNavigateProfile?: () => void;
  onNavigateSeparation?: () => void;
  onNavigatePartner?: () => void;
  onOpenChat?: (contact: ChatContact) => void;
}

type CallType = "incoming" | "outgoing" | "missed";
type CallFilter = "all" | "missed" | "incoming" | "outgoing";

interface CallRecord {
  id: number;
  name: string;
  avatar: string;
  type: CallType;
  media: "audio" | "video";
  time: string;
  date: string;
  duration?: string;
}

export const selfChat: ChatContact = {
  name: "Message yourself",
  username: "jaanify:self",
  avatar: "/jaanify/ali.webp",
  message: "Personal notes and files",
  time: "",
  unread: 0,
  online: false,
  type: "self",
};

export const chats: ChatContact[] = [
  selfChat,
  {
    name: "Ali & Hamna",
    username: "ali_hamna",
    avatar: "/jaanify/ali.webp",
    message: "I love you ❤️",
    time: "9:41 PM",
    unread: 1,
    online: true,
    type: "partner",
  },
  {
    name: "System",
    avatar: "",
    message: "Your KYC verification is complete!",
    time: "Yesterday",
    unread: 0,
    online: false,
    type: "system",
  },
  {
    name: "Ayesha Khan",
    username: "ayesha_khan",
    avatar: "/jaanify/ayesha.webp",
    message: "Ki haal hain?",
    time: "Yesterday",
    unread: 2,
    online: true,
    type: "normal",
  },
  {
    name: "Ahmed Raza",
    username: "ahmed_raza",
    avatar: "/jaanify/usman.webp",
    message: "Hey! How are you doing?",
    time: "10:25 AM",
    unread: 3,
    online: false,
    type: "normal",
  },
  {
    name: "Sara Malik",
    username: "sara_malik",
    relationState: "recently_separated",
    avatar: "/jaanify/sara.webp",
    message: "Thank you so much 😊",
    time: "9:15 AM",
    unread: 1,
    online: true,
    type: "normal",
  },
  {
    name: "Usman Ali",
    username: "usman_ali",
    avatar: "/jaanify/mudassir.webp",
    message: "See you tomorrow!",
    time: "Yesterday",
    unread: 0,
    online: false,
    type: "normal",
  },
  {
    name: "Fatima Noor",
    username: "fatima_noor",
    avatar: "/jaanify/namra.webp",
    message: "That's amazing ❤️",
    time: "Yesterday",
    unread: 4,
    online: true,
    type: "normal",
  },
  {
    name: "Hassan Ahmed",
    username: "hassan_ahmed",
    avatar: "/jaanify/usman.webp",
    message: "Send me the details please.",
    time: "Yesterday",
    unread: 0,
    online: false,
    type: "normal",
  },
  {
    name: "Zara Khan",
    username: "zara_khan",
    avatar: "/jaanify/sara.webp",
    message: "Good morning! 🌸",
    time: "Monday",
    unread: 2,
    online: true,
    type: "normal",
  },
  {
    name: "Bilal Shah",
    username: "bilal_shah",
    avatar: "/jaanify/mudassir.webp",
    message: "Okay, sounds good!",
    time: "Monday",
    unread: 0,
    online: false,
    type: "normal",
  },
];

const callHistory: CallRecord[] = [
  {
    id: 1,
    name: "Hamna",
    avatar: "/jaanify/hamna.webp",
    type: "incoming",
    media: "video",
    time: "9:41 PM",
    date: "Today",
    duration: "12 min 34 sec",
  },
  {
    id: 2,
    name: "Ayesha Khan",
    avatar: "/jaanify/ayesha.webp",
    type: "outgoing",
    media: "audio",
    time: "6:20 PM",
    date: "Today",
    duration: "4 min 12 sec",
  },
  {
    id: 3,
    name: "Ahmed Raza",
    avatar: "/jaanify/usman.webp",
    type: "missed",
    media: "audio",
    time: "3:15 PM",
    date: "Today",
  },
  {
    id: 4,
    name: "Sara Malik",
    avatar: "/jaanify/sara.webp",
    type: "incoming",
    media: "audio",
    time: "11:30 AM",
    date: "Today",
    duration: "8 min 05 sec",
  },
  {
    id: 5,
    name: "Usman Ali",
    avatar: "/jaanify/mudassir.webp",
    type: "outgoing",
    media: "video",
    time: "Yesterday",
    date: "Yesterday",
    duration: "2 min 48 sec",
  },
  {
    id: 6,
    name: "Fatima Noor",
    avatar: "/jaanify/namra.webp",
    type: "missed",
    media: "video",
    time: "Yesterday",
    date: "Yesterday",
  },
  {
    id: 7,
    name: "Hassan Ahmed",
    avatar: "/jaanify/usman.webp",
    type: "incoming",
    media: "audio",
    time: "Yesterday",
    date: "Yesterday",
    duration: "6 min 21 sec",
  },
  {
    id: 8,
    name: "Zara Khan",
    avatar: "/jaanify/sara.webp",
    type: "outgoing",
    media: "audio",
    time: "Monday",
    date: "Monday",
    duration: "1 min 50 sec",
  },
];

export function ChatHomeScreen({
  preferences, chatNotice,
  view,
  unreadNotifications,
  onNavigateNotifications,
  onNavigateProfile,
  onNavigatePartner,
  onOpenChat,
}: ChatHomeScreenProps) {
  const [callFilter, setCallFilter] = useState<CallFilter>("all");
  const [callSearch, setCallSearch] = useState("");
  const [showCallSearch, setShowCallSearch] = useState(false);
  const [selectedCall, setSelectedCall] = useState<CallRecord | null>(null);
  const [showCouple, setShowCouple] = useState(() => {
    try { return localStorage.getItem("jaanify-couple-card") !== "hidden"; }
    catch { return true; }
  });
  const toggleCouple = () => {
    setShowCouple(!showCouple);
    try { localStorage.setItem("jaanify-couple-card", showCouple ? "hidden" : "shown"); }
    catch { /* Keep the current choice for this visit. */ }
  };
  const [chatSearch, setChatSearch] = useState("");
  const [folder, setFolder] = useState<"inbox" | "archived" | "locked">("inbox");
  const archivedCount = Object.values(preferences).filter((item) => item.archived && !item.lock).length;
  const lockedCount = Object.values(preferences).filter((item) => item.lock).length;
  const openFolder = (next: typeof folder) => {
    setFolder(next);
    setChatSearch("");
  };

  const aliOnline = true;
  const hamnaOnline = true;

  const filteredChats = chats.filter((chat) => {
    const entry = preferences[chat.username ?? chat.name];
    const location = entry?.lock ? "locked" : entry?.archived ? "archived" : "inbox";
    if (location !== folder) return false;
    const query = chatSearch.trim().replace(/^@/, "").toLowerCase();
    if (!query) return true;
    return (
      chat.name.toLowerCase().includes(query) ||
      (chat.username ?? "").toLowerCase().includes(query) ||
      (folder !== "locked" && chat.message.toLowerCase().includes(query))
    );
  });

  const filteredCalls = callHistory.filter((call) => {
    const matchesFilter =
      callFilter === "all" ||
      (callFilter === "missed" && call.type === "missed") ||
      (callFilter === "incoming" && call.type === "incoming") ||
      (callFilter === "outgoing" && call.type === "outgoing");

    const matchesSearch = call.name
      .toLowerCase()
      .includes(callSearch.trim().toLowerCase());

    return matchesFilter && matchesSearch;
  });

  const getCallIcon = (call: CallRecord) => {
    if (call.type === "missed") {
      return <PhoneMissed size={17} />;
    }

    if (call.type === "incoming") {
      return <ArrowDownLeft size={17} />;
    }

    return <ArrowUpRight size={17} />;
  };

  const getCallLabel = (call: CallRecord) => {
    if (call.type === "missed") return "Missed call";
    if (call.type === "incoming") return "Incoming call";
    return "Outgoing call";
  };

  const startCallPreview = (call: CallRecord) => {
    setSelectedCall(call);
  };

  return (
    <div className="h-full w-full bg-[#FFF5FA] flex flex-col font-sans overflow-hidden relative">

      {/* BACKGROUND */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
        <div className="absolute -top-32 -left-32 w-96 h-96 bg-[#FFD6E9] rounded-full blur-[100px] opacity-50" />
      </div>

      {/* HEADER */}
      <header className="mx-auto w-full max-w-[900px] flex items-center justify-between px-5 py-3.5 md:px-8 md:py-5 shrink-0 z-20">
        <div className="flex items-center gap-2">
          <img
            src="/jaanify/brand-mark.webp"
            alt=""
            className="h-10 w-10 md:h-12 md:w-12 object-contain rounded-xl"
          />

          <h1 className="text-xl md:text-2xl lg:text-[28px] font-black text-[#E00078] tracking-tight leading-none">
            Jaanify
          </h1>
        </div>

        <div className="flex items-center gap-2 md:gap-3">
          <button type="button" aria-label="Notifications" onClick={onNavigateNotifications} className="relative grid size-11 place-items-center rounded-full hover:bg-pink-100 transition-colors">
            <Bell className="h-6 w-6 md:h-7 md:w-7 text-gray-700" />
            {unreadNotifications && <span className="absolute top-1 right-1 bg-red-600 text-white text-[8px] font-bold h-3.5 w-3.5 flex items-center justify-center rounded-full border-2 border-white">
              2
            </span>}
          </button>

          <button
            type="button" aria-label="Profile"
            onClick={onNavigateProfile}
            className="p-2 rounded-full hover:bg-pink-100 transition-colors"
          >
            <Settings className="h-6 w-6 md:h-7 md:w-7 text-gray-700" />
          </button>
        </div>
      </header>

      {/* MAIN CONTENT */}
      <main className="flex-1 w-full max-w-[900px] mx-auto px-4 md:px-8 pb-2 flex flex-col min-h-0 z-10">

        {view === "chats" ? (
          <>
            <section aria-label="Partner card" className="relative mb-3 shrink-0 rounded-2xl border border-pink-100 bg-white shadow-[0_4px_20px_rgb(224,0,120,0.06)] md:rounded-3xl">
              <div id="chat-partner-card" hidden={!showCouple} className="relative rounded-2xl p-4 md:p-5">
              <div className="flex items-center justify-between">
                <div className="flex flex-col items-center flex-1">
                  <div className="relative mb-1">
                    <img
                      src="/jaanify/ali.webp"
                      alt="Ali"
                      className="h-14 w-14 md:h-[76px] md:w-[76px] rounded-full object-cover border-[3px] border-white shadow-sm"
                    />
                    {aliOnline && (
                      <span className="absolute bottom-0 right-0 h-4 w-4 md:h-5 md:w-5 rounded-full bg-[#16A34A] border-[3px] border-white shadow-sm" />
                    )}
                  </div>
                  <h3 className="text-sm md:text-base font-extrabold text-gray-900">Ali</h3>
                  <span className="mt-0.5 text-[10px] md:text-xs font-medium text-gray-500">Verified User</span>
                </div>

                <div className="flex flex-col items-center px-2">
                  <Heart className="h-7 w-7 md:h-9 md:w-9 text-[#F00087] fill-[#F00087] mb-1" />
                  <div className="bg-[#DCFCE7] text-[#16A34A] px-2.5 py-1 rounded-full flex items-center gap-1">
                    <ShieldCheck className="h-3 w-3 md:h-3.5 md:w-3.5" />
                    <span className="text-[10px] md:text-xs font-bold whitespace-nowrap">
                      Verified Couple
                    </span>
                  </div>
                  <span className="mt-1 text-[10px] md:text-xs font-semibold text-[#166534]">Exclusive Partner</span>
                </div>

                <div className="flex flex-col items-center flex-1">
                  <div className="relative mb-1">
                    <img
                      src="/jaanify/hamna.webp"
                      alt="Hamna"
                      className="h-14 w-14 md:h-[76px] md:w-[76px] rounded-full object-cover border-[3px] border-white shadow-sm"
                    />
                    {hamnaOnline && (
                      <span className="absolute bottom-0 right-0 h-4 w-4 md:h-5 md:w-5 rounded-full bg-[#16A34A] border-[3px] border-white shadow-sm" />
                    )}
                  </div>
                  <h3 className="text-sm md:text-base font-extrabold text-gray-900">Hamna</h3>
                  <span className="mt-0.5 text-[10px] md:text-xs font-medium text-gray-500">Verified User</span>
                </div>
              </div>
                <button type="button" aria-label="Open Partner Hub" onClick={onNavigatePartner}
                  className="absolute inset-0 rounded-2xl" />
              </div>
              <button type="button" aria-expanded={showCouple} aria-controls="chat-partner-card"
                aria-label={showCouple ? "Hide Partner card" : "Show Partner card"} onClick={toggleCouple}
                className={showCouple
                  ? "absolute right-0 top-0 grid size-11 place-items-center rounded-full text-pink-700"
                  : "flex min-h-11 w-full items-center justify-between rounded-2xl px-4 text-sm font-semibold text-pink-700"}>
                {!showCouple && <span>Partner card</span>}
                {showCouple ? <ChevronUp size={19} aria-hidden="true" /> : <ChevronDown size={19} aria-hidden="true" />}
              </button>
            </section>

            {/* CHAT SEARCH */}
            <div className="shrink-0 mb-3">
              <div className="flex items-center gap-2.5 rounded-xl border border-pink-100 bg-white px-4 py-3.5 shadow-[0_3px_14px_rgba(224,0,120,0.04)] focus-within:border-[#F00087] focus-within:ring-2 focus-within:ring-pink-100 transition">
                <Search className="h-5 w-5 text-gray-400 shrink-0" />
                <input
                  type="search"
                  value={chatSearch}
                  onChange={(event) => setChatSearch(event.target.value)}
                  placeholder="Search name or @username..."
                  aria-label="Search chats"
                  className="w-full min-w-0 bg-transparent outline-none text-base text-gray-800 placeholder:text-gray-400"
                />
                {chatSearch && (
                  <button
                    type="button"
                    onClick={() => setChatSearch("")}
                    aria-label="Clear chat search"
                    className="h-7 w-7 rounded-full flex items-center justify-center text-gray-400 hover:bg-pink-50 hover:text-[#E00078] transition"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>

            {chatNotice && <p role="status" className="mb-2 px-1 text-xs text-gray-700">{chatNotice}</p>}
            {folder === "inbox" ? (
              <div className="mb-2 flex shrink-0 gap-2">
                <button type="button" onClick={() => openFolder("archived")}
                  className="flex min-h-11 items-center gap-2 rounded-xl border border-pink-100 bg-white px-3 text-sm font-semibold">
                  <Archive size={16} className="text-pink-700" /> Archived {archivedCount > 0 && <span>{archivedCount}</span>}
                </button>
                <button type="button" onClick={() => openFolder("locked")}
                  className="flex min-h-11 items-center gap-2 rounded-xl border border-pink-100 bg-white px-3 text-sm font-semibold">
                  <Lock size={16} className="text-pink-700" /> Locked chats {lockedCount > 0 && <span>{lockedCount}</span>}
                </button>
              </div>
            ) : (
              <div className="mb-2 flex shrink-0 items-center gap-2">
                <button type="button" aria-label="Back to inbox" onClick={() => openFolder("inbox")}
                  className="grid size-11 place-items-center rounded-full bg-white text-pink-700"><ArrowLeft size={18} /></button>
                <h2 className="text-base font-bold">{folder === "archived" ? "Archived chats" : "Locked chats"}</h2>
              </div>
            )}

            {/* CHAT LIST */}
            <div
              className="flex-1 overflow-y-auto min-h-0 space-y-2 pb-3 pr-1 overscroll-contain chat-scroll-idle"
            >
              {filteredChats.length > 0 ? filteredChats.map((chat) => (
                <div
                  key={chat.username ?? chat.name}
                  role="button"
                  tabIndex={0}
                  onClick={() => onOpenChat?.(chat)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      onOpenChat?.(chat);
                    }
                  }}
                  className={`rounded-xl md:rounded-2xl p-3 md:p-4 flex items-center gap-3 md:gap-4 border transition-colors cursor-pointer ${
                    chat.type === "partner"
                      ? "bg-[#FCE7F3] border-[#FBCFE8] hover:bg-[#FBCFE8]"
                      : "bg-white border-gray-100 hover:bg-gray-50"
                  }`}
                >
                  <div className="relative shrink-0">
                    <div
                      className={`h-12 w-12 md:h-14 md:w-14 rounded-full flex items-center justify-center border-2 border-white overflow-hidden shadow-sm ${
                        chat.type === "system" ? "bg-[#FFE4F1]" : "bg-gray-100"
                      }`}
                    >
                      {chat.type === "system" ? (
                        <ShieldCheck className="h-6 w-6 md:h-7 md:w-7 text-[#E00078]" />
                      ) : (
                        <img
                          src={chat.avatar}
                          alt={chat.name}
                          className="h-full w-full object-cover"
                          loading="lazy"
                        />
                      )}
                    </div>

                    {chat.type !== "system" && chat.online && (
                      <span className="absolute bottom-0 right-0 h-3.5 w-3.5 md:h-4 md:w-4 rounded-full bg-[#16A34A] border-[2px] border-white shadow-sm" />
                    )}

                    {chat.type === "partner" && (
                      <div className="absolute -bottom-1 -left-1 bg-[#F00087] rounded-full p-0.5 border-2 border-white">
                        <Lock className="h-2 w-2 md:h-2.5 md:w-2.5 text-white" />
                      </div>
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-center mb-0.5 gap-2">
                      <h4 className="text-sm md:text-base font-bold text-gray-900 flex items-center gap-1 truncate">
                        {chat.name}
                        {chat.type === "partner" && (
                          <Lock className="h-2.5 w-2.5 md:h-3 md:w-3 text-[#F00087] shrink-0" />
                        )}
                        {chat.type === "system" && (
                          <ShieldCheck className="h-3 w-3 md:h-3.5 md:w-3.5 text-[#3B82F6] shrink-0" />
                        )}
                      </h4>

                      <span
                        className={`text-[10px] md:text-xs font-medium shrink-0 ${
                          chat.type === "partner" ? "text-[#E00078]" : "text-gray-400"
                        }`}
                      >
                        {chat.time}
                      </span>
                    </div>

                    <div className="flex justify-between items-center gap-2">
                      <p className="text-xs md:text-sm text-gray-500 truncate">
                        {folder === "locked" ? "PIN required" : chat.message}
                      </p>
                      {folder !== "locked" && chat.unread > 0 && (
                        <span
                          className={`text-[10px] md:text-xs font-bold h-6 w-6 md:h-7 md:w-7 flex items-center justify-center rounded-full shrink-0 ${
                            chat.type === "partner"
                              ? "bg-[#E00078] text-white"
                              : "bg-[#FCE7F3] text-[#E00078]"
                          }`}
                        >
                          {chat.unread}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              )) : (
                <div className="h-full min-h-[180px] flex flex-col items-center justify-center text-center px-6 bg-white rounded-xl border border-gray-100">
                  <div className="h-12 w-12 rounded-full bg-pink-50 flex items-center justify-center mb-3">
                    <Search className="h-5 w-5 text-[#E00078]" />
                  </div>
                  <h3 className="text-sm font-bold text-gray-800">No chats found</h3>
                  <p className="text-xs text-gray-500 mt-1">
                    Try another name or @username.
                  </p>
                </div>
              )}
            </div>
          </>
        ) : (
          <>
            {/* CALLS HEADING */}
            <div className="flex items-center justify-between mb-3 shrink-0">
              <div>
                <h2 className="text-2xl font-black text-gray-900">Calls</h2>
                <p className="text-sm text-gray-500 mt-1">
                  Your recent call activity
                </p>
              </div>

              <button
                onClick={() => {
                  if (showCallSearch) setCallSearch("");
                  setShowCallSearch(!showCallSearch);
                }}
                className="h-11 w-11 rounded-full bg-white border border-pink-100 text-[#E00078] flex items-center justify-center shadow-sm"
                aria-label={showCallSearch ? "Close call search" : "Search calls"}
                aria-expanded={showCallSearch}
              >
                {showCallSearch ? <X size={20} /> : <Search size={20} />}
              </button>
            </div>

            {/* CALL SEARCH */}
            {showCallSearch && (
              <div className="bg-white rounded-xl border border-pink-100 flex items-center gap-2 px-3 py-2 mb-3 shrink-0">
                <Search size={18} className="text-gray-400" />
                <input
                  value={callSearch}
                  onChange={(event) => setCallSearch(event.target.value)}
                  placeholder="Search contacts..."
                  aria-label="Search call history"
                  className="min-w-0 flex-1 outline-none bg-transparent text-sm py-1"
                  autoFocus
                />
                {callSearch && (
                  <button aria-label="Clear call search" onClick={() => setCallSearch("")}>
                    <X size={16} className="text-gray-400" />
                  </button>
                )}
              </div>
            )}

            {/* CALL FILTERS */}
            <div role="group" aria-label="Call type" className="grid grid-cols-4 gap-1.5 pb-3 shrink-0">
              {[
                { id: "all", label: "All Calls" },
                { id: "missed", label: "Missed" },
                { id: "incoming", label: "Incoming" },
                { id: "outgoing", label: "Outgoing" },
              ].map((filter) => (
                <button
                  key={filter.id}
                  onClick={() => setCallFilter(filter.id as CallFilter)}
                  aria-pressed={callFilter === filter.id}
                  className={`min-h-11 px-1 rounded-full text-[11px] sm:text-sm font-bold whitespace-nowrap transition ${
                    callFilter === filter.id
                      ? "bg-pink-700 text-white"
                      : "bg-white text-gray-600 border border-pink-100 hover:bg-pink-50"
                  }`}
                >
                  {filter.label}
                </button>
              ))}
            </div>

            {/* CALL HISTORY LIST */}
            <div className="flex-1 min-h-0 overflow-y-auto space-y-2 pb-3 chat-scroll-idle">
              {filteredCalls.length > 0 ? (
                filteredCalls.map((call) => (
                  <div
                    key={call.id}
                    className="bg-white border border-pink-100 rounded-2xl p-3 md:p-4 flex items-center gap-3 shadow-[0_3px_14px_rgba(224,0,120,0.035)] hover:border-pink-200 transition"
                  >
                    <button
                      onClick={() => startCallPreview(call)}
                      className="relative shrink-0"
                      aria-label={`Call ${call.name}`}
                    >
                      <img
                        src={call.avatar}
                        alt={call.name}
                        className="h-12 w-12 md:h-14 md:w-14 rounded-full object-cover border-2 border-pink-50"
                      />
                    </button>

                    <button
                      onClick={() => startCallPreview(call)}
                      className="flex-1 min-w-0 text-left"
                    >
                      <h3 className="font-bold text-sm md:text-base text-gray-900 truncate">
                        {call.name}
                      </h3>

                      <div className="flex items-center gap-1.5 mt-1">
                        <span
                          className={
                            call.type === "missed"
                              ? "text-red-500"
                              : call.type === "incoming"
                                ? "text-green-600"
                                : "text-[#E00078]"
                          }
                        >
                          {getCallIcon(call)}
                        </span>

                        <span
                          className={`text-xs font-medium ${
                            call.type === "missed"
                              ? "text-red-500"
                              : "text-gray-500"
                          }`}
                        >
                          {getCallLabel(call)}
                        </span>

                        <span className="text-gray-300 text-xs">•</span>

                        <span className="text-xs text-gray-400">
                          {call.media === "video" ? "Video" : "Audio"}
                        </span>
                      </div>

                      <div className="flex items-center gap-1 mt-1">
                        <Clock size={12} className="text-gray-400" />
                        <span className="text-[11px] text-gray-400">
                          {call.date} · {call.time}
                        </span>
                        {call.duration && (
                          <span className="text-[11px] text-gray-400">
                            · {call.duration}
                          </span>
                        )}
                      </div>
                    </button>

                    <button
                      onClick={() => startCallPreview(call)}
                      className="size-11 rounded-full bg-pink-50 hover:bg-pink-100 text-[#E00078] flex items-center justify-center shrink-0 transition"
                      aria-label={`Preview ${call.media} call with ${call.name}`}
                    >
                      {call.media === "video" ? (
                        <Video size={20} />
                      ) : (
                        <Phone size={20} />
                      )}
                    </button>
                  </div>
                ))
              ) : (
                <div className="h-full min-h-[280px] flex flex-col items-center justify-center text-center px-6">
                  <div className="h-20 w-20 rounded-full bg-pink-50 flex items-center justify-center mb-4">
                    <Phone size={32} className="text-[#E00078]" />
                  </div>
                  <h3 className="text-lg font-bold text-gray-900">
                    No calls found
                  </h3>
                  <p className="text-sm text-gray-500 mt-2 max-w-[250px]">
                    Your calls will appear here when you start connecting with people.
                  </p>
                </div>
              )}
            </div>
          </>
        )}
      </main>

      {/* CALL PREVIEW */}
      {selectedCall && (
        <div
          className="fixed inset-0 z-[80] bg-black/50 flex items-center justify-center p-4"
          onClick={() => setSelectedCall(null)}
        >
          <div
            className="w-full max-w-sm bg-white rounded-[28px] p-6 shadow-2xl text-center"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex justify-end">
              <button
                onClick={() => setSelectedCall(null)}
                className="h-9 w-9 rounded-full bg-pink-50 flex items-center justify-center text-gray-500"
              >
                <X size={19} />
              </button>
            </div>

            <img
              src={selectedCall.avatar}
              alt={selectedCall.name}
              className="h-24 w-24 rounded-full object-cover mx-auto border-4 border-pink-100"
            />

            <h2 className="text-xl font-black text-gray-900 mt-4">
              {selectedCall.name}
            </h2>

            <p className="text-sm text-gray-500 mt-1">
              {selectedCall.media === "video" ? "Video call" : "Audio call"}
            </p>

            <p className="text-xs text-gray-400 mt-1">
              {selectedCall.date} · {selectedCall.time}
            </p>

            <div className="bg-[#FFF5FA] rounded-xl p-3 mt-5">
              <p className="text-xs text-gray-500">
                Call history preview
              </p>
              <p className="font-bold text-gray-800 mt-1">
                {selectedCall.type === "missed"
                  ? "Missed call"
                  : selectedCall.duration || "Call details unavailable"}
              </p>
            </div>

            <button
              onClick={() => {
                alert("Calling service will be connected in the next stage.");
                setSelectedCall(null);
              }}
              className="w-full mt-5 rounded-xl bg-[#E00078] text-white font-bold py-3.5 flex items-center justify-center gap-2"
            >
              {selectedCall.media === "video" ? (
                <Video size={19} />
              ) : (
                <Phone size={19} />
              )}
              Call Again
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
