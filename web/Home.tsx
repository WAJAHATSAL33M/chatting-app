"use client";

import { useEffect, useState } from "react";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { coupleFirebase } from "../couple/firebase";
import { LoginScreen } from "./all-components/full-screens/LoginScreen";
import {
  MessageCircle,
  Heart, Phone,
  UserRound,
} from "lucide-react";

import { CoupleSpace } from "../couple/CoupleSpace";
import { AppProvider, useApp } from "./app-state/AppContext";


import {
  ChatHomeScreen, chats, selfChat,
  type ChatContact,
} from "./all-components/full-screens/ChatHomeScreen";

import { ChatPinScreen, readChatPreferences } from "./chat/ChatPrivacy";
import type { ChatPreferences } from "./chat/ChatPrivacy";
import { ChatConversationScreen } from "./all-components/full-screens/ChatConversationScreen";
import type { Message } from "./all-components/full-screens/ChatConversationScreen";

type AppTab =
  | "home"
  | "calls"
  | "profile"
  | "settings"
  | "partner"
  | "chat"
  | "separation"
  | "kyc"
  | "login"
  | "signup"
  | "notifications";

const paths: Record<AppTab, string> = {
  home: "/chats",
  calls: "/calls",
  partner: "/partner",
  profile: "/profile",
  settings: "/settings",
  signup: "/signup",
  login: "/login",
  notifications: "/notifications",
  kyc: "/verification",
  separation: "/separation",
  chat: "/conversation",
};

function readLocation() {
  const path = window.location.pathname.replace(/\/$/, "") || "/";
  const tab = path.startsWith("/settings/") ? "settings" : path === "/more"
    ? "profile"
    : (Object.keys(paths) as AppTab[]).find((key) => paths[key] === path) ?? "home";
  const name = new URLSearchParams(window.location.search).get("contact");
  return { tab, settingsPath: tab === "settings" ? path.slice("/settings".length) : "", contact: chats.find((item) => item.type !== "system" && (item.username ?? item.name) === name) };
}

function readPersonalNotes(key: string): Message[] {
  try {
    const saved = JSON.parse(localStorage.getItem("jaanify-personal-notes:" + key) ?? "[]");
    return Array.isArray(saved) ? saved : [];
  } catch { return []; }
}

function BottomNavigation({
  currentTab,
  onNavigate,
}: {
  currentTab: AppTab;
  onNavigate: (tab: AppTab) => void;
}) {
  const tabs = [
    {
      id: "home" as AppTab,
      label: "Chats",
      icon: MessageCircle,
    },
    {
      id: "calls" as AppTab,
      label: "Calls",
      icon: Phone,
    },
    {
      id: "partner" as AppTab,
      label: "Partner",
      icon: Heart,
    },
    {
      id: "profile" as AppTab,
      label: "Profile",
      icon: UserRound,
    },
  ];

  return (
    <nav aria-label="Main navigation" className="shrink-0 w-full border-t border-pink-100 bg-white pb-[env(safe-area-inset-bottom)]">
      <div className="mx-auto flex h-15 max-w-lg items-center px-2">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = currentTab === tab.id;

          return (
            <button
              key={tab.id}
              type="button"
              aria-current={active ? "page" : undefined}
              onClick={() => onNavigate(tab.id)}
              className={`flex min-h-11 min-w-0 flex-1 flex-col items-center justify-center gap-1 transition-colors ${
                active
                  ? "text-pink-700"
                  : "text-gray-600 hover:text-pink-700"
              }`}
            >
              <Icon
                size={22}
                strokeWidth={active ? 2.5 : 2}
              />
              <span className="text-[11px] font-semibold">
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}

function AppContent() {
  const { state, setState } = useApp();
  const [auth] = useState(() => coupleFirebase()?.auth ?? null);
  const [authReady, setAuthReady] = useState(!auth);
  useEffect(() => {
    if (!auth) return;
    return onAuthStateChanged(auth, (account) => {
      if (account) {
        const email = account.email ?? "";
        const username = email.split("@")[0] || `member-${account.uid.slice(0, 8)}`;
        setState((previous) => ({
          ...previous,
          currentUserId: account.uid,
          users: previous.users.some((user) => user.id === account.uid) ? previous.users : [
            ...previous.users, {
              id: account.uid, email, username, fullName: account.displayName || (email ? username : "Jaanify member"),
              phone: account.phoneNumber ?? "", gender: "male", kycStatus: "none",
              privacyHideName: false, privacyHidePhoto: false, relationState: "single",
            },
          ],
        }));
      } else {
        setState((previous) => ({ ...previous, currentUserId: null }));
      }
      setAuthReady(true);
    });
  }, [auth, setState]);

  const [location, setLocation] = useState(readLocation);
  const { tab: currentTab, contact: selectedContact } = location;
  const [signOutError, setSignOutError] = useState(false);

  const currentUser = state.users.find((user) => user.id === state.currentUserId);
  const account = currentUser?.email || currentUser?.id || "preview";
  const storageKey = "jaanify-chat-preferences:" + account;
  const [savedChats, setSavedChats] = useState(() => ({ key: storageKey, items: readChatPreferences(storageKey) }));
  const preferences = savedChats.key === storageKey ? savedChats.items : readChatPreferences(storageKey);
  const [pinSetup, setPinSetup] = useState(false);
  const [unlockedChat, setUnlockedChat] = useState("");
  const [histories, setHistories] = useState<Record<string, Message[]>>({});
  const selfHistoryKey = account + ":" + selfChat.username;
  const selfHistory = histories[selfHistoryKey];
  useEffect(() => {
    if (!selfHistory) return;
    try {
      const notes = selfHistory.filter((message) => message.type === "text");
      localStorage.setItem("jaanify-personal-notes:" + selfHistoryKey, JSON.stringify(notes));
    } catch { /* Keep notes available for this session. */ }
  }, [selfHistory, selfHistoryKey]);

  const [chatNotice, setChatNotice] = useState("");

  const saveChat = (id: string, updated: ChatPreferences[string]) => {
    const items = { ...preferences, [id]: updated };
    try { localStorage.setItem(storageKey, JSON.stringify(items)); }
    catch { return false; }
    setSavedChats({ key: storageKey, items });
    return true;
  };

  useEffect(() => {
    const onHistory = () => {
      setUnlockedChat("");
      setPinSetup(false);
      setLocation(readLocation());
    };
    window.addEventListener("popstate", onHistory);
    return () => window.removeEventListener("popstate", onHistory);
  }, []);

  const setCurrentTab = (tab: AppTab, contact?: ChatContact) => {
    setUnlockedChat("");
    setPinSetup(false);
    setChatNotice("");
    const query = contact ? "?contact=" + encodeURIComponent(contact.username ?? contact.name) : "";
    const url = paths[tab] + query;
    if (window.location.pathname + window.location.search !== url) window.history.pushState(null, "", url);
    setLocation({ tab, contact, settingsPath: "" });
  };

  if (!authReady) return <main role="status" className="p-6">Loading Jaanify…</main>;
  if (currentTab === "signup") {
    return <LoginScreen key="signup" signup auth={auth} onComplete={() => setCurrentTab("home")} />;
  }
  if (!state.currentUserId || currentTab === "login") {
    return <LoginScreen key="login" auth={auth} onComplete={() => setCurrentTab("home")} />;
  }

  const handleBackToHome = () => setCurrentTab("home");
  const profileOnly = currentTab === "settings" && location.settingsPath === "/account/couple-profile";

  if (profileOnly) {
    return <div className="flex h-[100dvh] w-full flex-col">
      <CoupleSpace profileOnly onBack={() => setCurrentTab("profile")} />
    </div>;
  }

  if (currentTab === "chat" && selectedContact) {
    const id = selectedContact.username ?? selectedContact.name;
    const historyKey = account + ":" + id;
    const entry = preferences[id] ?? {};
    const isSelf = id === selfChat.username;
    if (pinSetup || (entry.lock && unlockedChat !== historyKey)) {
      return <ChatPinScreen key={historyKey + (pinSetup ? ":setup" : ":unlock")}
        lock={pinSetup ? undefined : entry.lock}
        onBack={pinSetup ? () => setPinSetup(false) : handleBackToHome}
        onUnlock={() => setUnlockedChat(historyKey)}
        onSave={(lock) => {
          if (!saveChat(id, { ...entry, lock })) return false;
          handleBackToHome();
          setChatNotice("Chat moved to Locked chats.");
          return true;
        }} />;
    }
    return <ChatConversationScreen key={historyKey}
      contact={selectedContact} onBack={handleBackToHome}
      archived={Boolean(entry.archived)} locked={Boolean(entry.lock)}
      historyKey={historyKey} isSelf={isSelf}
      initialHistory={histories[historyKey] ?? readPersonalNotes(historyKey)}
      onHistoryChange={(messages) => setHistories((previous) => ({ ...previous, [historyKey]: messages }))}
      forwardTargets={[]}
      onForwardMessage={() => {}}
      onArchive={() => {
        if (!saveChat(id, { ...entry, archived: !entry.archived })) return false;
        handleBackToHome();
        setChatNotice(entry.archived ? "Chat moved to inbox." : "Chat moved to Archived chats.");
        return true;
      }}
      onLock={() => {
        if (!entry.lock) { setPinSetup(true); return true; }
        return saveChat(id, { ...entry, lock: undefined });
      }} />;
  }

  return (
    <div className="flex h-[100dvh] w-full flex-col overflow-hidden bg-white">
      <div className="min-h-0 flex-1 overflow-hidden">
        {(currentTab === "home" || currentTab === "chat" || currentTab === "calls") && (
          <ChatHomeScreen
            key={currentTab === "calls" ? "calls" : "chats"}
            view={currentTab === "calls" ? "calls" : "chats"}
            onNavigateProfile={() => setCurrentTab("profile")}
            onNavigatePartner={() => setCurrentTab("partner")}
            onOpenChat={(contact) => setCurrentTab("chat", contact)}
            preferences={preferences}
            chatNotice={chatNotice}

          />
        )}

        {currentTab === "partner" && (
          <div className="flex h-full flex-col"><CoupleSpace onBack={handleBackToHome} /></div>
        )}

        {currentTab === "profile" && (
          <main className="h-full overflow-y-auto bg-[#FFF5FA] p-4">
            <section className="mx-auto max-w-lg rounded-2xl border border-pink-100 bg-white p-5">
              <h1 className="text-xl font-bold text-gray-900">My profile</h1>
              <p className="mt-2 font-semibold text-gray-800">{currentUser?.fullName}</p>
              <p className="mt-1 break-all text-sm text-gray-600">{currentUser?.email || currentUser?.phone}</p>
              <a className="mt-5 block font-semibold text-pink-700" href="/settings/account/couple-profile">Edit shared profile</a>
              <button type="button" className="mt-4 rounded-xl border border-pink-200 px-4 py-2 font-semibold text-pink-700"
                onClick={() => {
                  if (!auth) return;
                  setSignOutError(false);
                  void signOut(auth).then(() => setCurrentTab("login")).catch(() => setSignOutError(true));
                }}>Log out</button>
              {signOutError && <p role="alert" className="mt-2 text-sm text-pink-800">Could not log out. Please try again.</p>}
            </section>
          </main>
        )}
        {(["kyc", "separation", "notifications", "settings"] as AppTab[]).includes(currentTab) && (
          <main className="h-full bg-[#FFF5FA] p-6">
            <h1 className="text-xl font-bold text-gray-900">This page is unavailable</h1>
            <button type="button" className="mt-3 font-semibold text-pink-700" onClick={() => setCurrentTab("profile")}>Back to profile</button>
          </main>
        )}
      </div>

      <BottomNavigation
        currentTab={currentTab}
        onNavigate={setCurrentTab}
      />
    </div>
  );
}

export default function Home() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
