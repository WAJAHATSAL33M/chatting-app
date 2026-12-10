"use client";

import { useEffect, useState } from "react";
import {
  ArrowLeft, Bell, MessageCircle,
  Heart, Phone,
  UserRound,
} from "lucide-react";

import { SettingsScreen } from "./settings/SettingsScreen";
import { AppProvider, useApp } from "./app-state/AppContext";

import { SignUpScreen } from "./all-components/full-screens/SignUpScreen";
import { KycScreen } from "./all-components/full-screens/KycScreen";
import { PartnerScreen } from "./all-components/full-screens/PartnerScreen";

import {
  ChatHomeScreen, chats,
  type ChatContact,
} from "./all-components/full-screens/ChatHomeScreen";

import { ChatConversationScreen } from "./all-components/full-screens/ChatConversationScreen";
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
  | "signup"
  | "notifications";

const paths: Record<AppTab, string> = {
  home: "/chats",
  calls: "/calls",
  partner: "/partner",
  profile: "/profile",
  settings: "/settings",
  signup: "/signup",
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
  const { state } = useApp();

  const [location, setLocation] = useState(readLocation);
  const { tab: currentTab, contact: selectedContact } = location;
  const [unread, setUnread] = useState(true);

  useEffect(() => {
    const onHistory = () => setLocation(readLocation());
    window.addEventListener("popstate", onHistory);
    return () => window.removeEventListener("popstate", onHistory);
  }, []);

  const setCurrentTab = (tab: AppTab, contact?: ChatContact) => {
    const query = contact ? "?contact=" + encodeURIComponent(contact.username ?? contact.name) : "";
    const url = paths[tab] + query;
    if (window.location.pathname + window.location.search !== url) window.history.pushState(null, "", url);
    setLocation({ tab, contact, settingsPath: "" });
  };

  if (!state.currentUserId || currentTab === "signup") {
    return <SignUpScreen onComplete={() => setCurrentTab("home")} />;
  }

  const openSettings = (path = "") => {
    const url = path ? "/settings/" + path : "/settings";
    if (window.location.pathname !== url) window.history.pushState(null, "", url);
    setLocation({ tab: "settings", settingsPath: path, contact: undefined });
  };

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
    return (
      <ChatConversationScreen
        contact={selectedContact}
        onBack={handleBackToHome}
      />
    );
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
            onSignOut={() => setCurrentTab("signup")}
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
