"use client";

import { AppProvider, useApp } from "@/app-state/AppContext";
import { SignUpScreen } from "@/all-components/full-screens/SignUpScreen";
import { KycScreen } from "@/all-components/full-screens/KycScreen";
import { PartnerScreen } from "@/all-components/full-screens/PartnerScreen";
import { ChatHomeScreen } from "@/all-components/full-screens/ChatHomeScreen";
import { ProfileScreen } from "@/all-components/full-screens/ProfileScreen";
import { SeparationScreen } from "@/all-components/full-screens/SeparationScreen";
import { useState } from "react";

function AppContent() {
  const { state } = useApp();
  const [currentTab, setCurrentTab] = useState("home");
  if (!state.currentUserId) return <SignUpScreen />;
  const currentUser = state.users.find(u => u.id === state.currentUserId);
  if (currentUser?.kycStatus !== "verified") return <KycScreen />;
  if (currentTab === "profile") return <ProfileScreen onBack={() => setCurrentTab("home")} onNavigateSeparation={() => setCurrentTab("separation")} />;
  if (currentTab === "separation") return <SeparationScreen onBack={() => setCurrentTab("profile")} />;
  if (currentTab === "partner") return <PartnerScreen onBack={() => setCurrentTab("home")} />;
  return <ChatHomeScreen onNavigateProfile={() => setCurrentTab("profile")} onNavigatePartner={() => setCurrentTab("partner")} />;
}

export default function Home() {
  return <AppProvider><AppContent /></AppProvider>;
}
