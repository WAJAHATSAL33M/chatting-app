"use client";

import { useEffect, useState } from "react";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { coupleFirebase } from "../couple/firebase";
import { LoginScreen } from "./all-components/full-screens/LoginScreen";
import {
  ArrowLeft, Bell, MessageCircle,
  Heart, Phone,
  UserRound,
} from "lucide-react";

import { CoupleSpace } from "../couple/CoupleSpace";
import { SettingsScreen } from "./settings/SettingsScreen";
import { AppProvider, useApp } from "./app-state/AppContext";

import { SignUpScreen } from "./all-components/full-screens/SignUpScreen";
import { KycScreen } from "./all-components/full-screens/KycScreen";
import { PartnerScreen } from "./all-components/full-screens/PartnerScreen";

import {
  ChatHomeScreen, chats, selfChat,
  type ChatContact,
} from "./all-components/full-screens/ChatHomeScreen";

import { ChatPinScreen, readChatPreferences } from "./chat/ChatPrivacy";
import type { ChatPreferences } from "./chat/ChatPrivacy";
import { ChatConversationScreen, DEFAULT_CHAT_MESSAGES } from "./all-components/full-screens/ChatConversationScreen";
import type { Message } from "./all-components/full-screens/ChatConversationScreen";
import { ProfileScreen } from "./all-components/full-screens/ProfileScreen";
import { SeparationScreen } from "./all-components/full-screens/SeparationScreen";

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
  const [unread, setUnread] = useState(true);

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
    return <SignUpScreen auth={auth} onComplete={() => setCurrentTab("home")} />;
  }
  if (!state.currentUserId || currentTab === "login") {
    return <LoginScreen auth={auth} onComplete={() => setCurrentTab("home")} />;
  }

  const openSettings = (path = "") => {
    const url = path ? "/settings/" + path : "/settings";
    if (window.location.pathname !== url) window.history.pushState(null, "", url);
    setLocation({ tab: "settings", settingsPath: path, contact: undefined });
  };

  if (currentTab === "settings" && location.settingsPath.replace(/^\//, "") === "account/couple-profile") {
    return <div className="flex h-[100dvh] w-full flex-col"><CoupleSpace profileOnly onBack={() => openSettings("account")} /></div>;
  }

  if (currentTab === "settings") {
    return <SettingsScreen path={location.settingsPath} navigate={openSettings} onBack={() => setCurrentTab("profile")} />;
  }

  const handleOpenChat = (contact: ChatContact) => {
    if (contact.type === "system") {
      setUnread(false);
      setCurrentTab("notifications");
      return;
    }
    setCurrentTab("chat", contact);
  };

  const handleBackToHome = () => setCurrentTab("home");

  if (currentTab === "notifications") {
    return (
      <main className="h-[100dvh] overflow-y-auto bg-[#FFF5FA]">
        <div className="mx-auto max-w-lg p-4">
          <header className="mb-4 flex items-center gap-3">
            <button type="button" aria-label="Back to chats" onClick={handleBackToHome}
              className="grid size-11 place-items-center rounded-full bg-white"><ArrowLeft size={20} /></button>
            <h1 className="text-xl font-bold">Notifications</h1>
          </header>
          <div className="space-y-2">
            {[
              { label: "Partner invitations", detail: "Review your pending invitations.", tab: "partner" },
              { label: "Identity verification", detail: "View your verification status.", tab: "kyc" },
            ].map((item) => (
              <button key={item.tab} type="button" onClick={() => setCurrentTab(item.tab as AppTab)}
                className="flex w-full items-center gap-3 rounded-2xl border border-pink-100 bg-white p-4 text-left">
                <Bell size={20} className="shrink-0 text-pink-700" />
                <span><strong className="block text-sm">{item.label}</strong><span className="text-sm text-gray-600">{item.detail}</span></span>
              </button>
            ))}
          </div>
        </div>
      </main>
    );
  }

  if (currentTab === "kyc") {
    return (
      <KycScreen
        onBack={() => setCurrentTab("profile")}
        onComplete={() => setCurrentTab("profile")}
      />
    );
  }

  if (currentTab === "separation") {
    return (
      <SeparationScreen
        onBack={() => setCurrentTab("profile")}
      />
    );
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
      initialHistory={histories[historyKey] ?? (isSelf ? readPersonalNotes(historyKey) : undefined)}
      onHistoryChange={(messages) => setHistories((previous) => ({ ...previous, [historyKey]: messages }))}
      forwardTargets={chats.flatMap((chat) => {
        const target = chat.username ?? chat.name;
        return chat.type === "system" || target === id || preferences[target]?.lock ? [] : [{ id: target, name: chat.name }];
      })}
      onForwardMessage={(target, message) => {
        const targetKey = account + ":" + target;
        setHistories((previous) => {
          const targetIsSelf = target === selfChat.username;
          const history = previous[targetKey] ?? (targetIsSelf ? readPersonalNotes(targetKey) : DEFAULT_CHAT_MESSAGES);
          return { ...previous, [targetKey]: [...history, {
            id: Math.max(Date.now(), (history.at(-1)?.id ?? 0) + 1),
            type: message.type, text: message.text, outgoing: true, fileUrl: message.fileUrl,
            fileName: message.fileName, fileSize: message.fileSize, sentAt: Date.now(), duration: message.duration, waveform: message.waveform,
            time: new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }),
            status: "sent",
          }] };
        });
      }}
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
            onOpenChat={handleOpenChat}
            preferences={preferences}
            chatNotice={chatNotice}
            unreadNotifications={unread}
            onNavigateNotifications={() => { setUnread(false); setCurrentTab("notifications"); }}
          />
        )}

        {currentTab === "partner" && (
          <PartnerScreen
            onBack={() => setCurrentTab("home")}
            embedded
          />
        )}

        {currentTab === "profile" && (
          <ProfileScreen
            onOpenSettings={openSettings}
            onBack={() => setCurrentTab("home")}
            onNavigateSeparation={() => setCurrentTab("separation")}
            onNavigateKyc={() => setCurrentTab("kyc")}
            onNavigateNotifications={() => { setUnread(false); setCurrentTab("notifications"); }}
            onSignOut={() => {
                if (auth) void signOut(auth).catch(() => setChatNotice("Could not sign out. Please try again."));
                else setState((previous) => ({ ...previous, currentUserId: null }));
                setCurrentTab("login");
              }}
          />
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
