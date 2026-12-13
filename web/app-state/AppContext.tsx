"use client";

import { createContext, useContext, useState, ReactNode } from "react";
import { AppState } from "../data-structures/app-types";


interface AppContextType {
  state: AppState;
  setState: React.Dispatch<React.SetStateAction<AppState>>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>({
    currentUserId: null, users: [], partnerLinks: [], separationRequests: [], invites: [],
    chats: [], messages: [], lookupsRemainingToday: 0, isPremium: false,
  });

  return (
    <AppContext.Provider value={{ state, setState }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error("useApp must be used within an AppProvider");
  }
  return context;
}