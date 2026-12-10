export type Gender = "male" | "female";

export type KycStatus = "none" | "pending" | "verified" | "rejected";

export type PublicStatus =
  | "verified_attached"
  | "verified_single"
  | "recently_separated"
  | "unverified";

export type RelationState =
  | "single"
  | "attached"
  | "separation_pending"
  | "recently_separated";

export type SeparationStep =
  | "confirm"
  | "request_sent"
  | "incoming_decision"
  | "approved"
  | "declined"
  | "pending_window";

export interface User {
  id: string;
  fullName: string;
  username: string;
  email: string;
  phone: string;
  gender: Gender;
  avatarUrl?: string;
  kycStatus: KycStatus;
  privacyHideName: boolean;
  privacyHidePhoto: boolean;
  relationState: RelationState;
  partnerId?: string;
}

export interface PartnerLink {
  id: string;
  userId: string;
  partnerId: string;
  verifiedCouple: boolean;
  linkedAt: string;
}

export interface SeparationRequest {
  id: string;
  requesterId: string;
  partnerId: string;
  step: SeparationStep;
  requestedAt: string;
  expiresAt: string;
  declineCount: number;
  reason?: string;
}

export interface Invite {
  id: string;
  fromUserId: string;
  toUserId: string;
  note: string;
  status: "pending" | "accepted" | "declined" | "auto_declined";
  createdAt: string;
}

export interface ChatMessage {
  id: string;
  chatId: string;
  senderId: string;
  text: string;
  sentAt: string;
}

export interface Chat {
  id: string;
  participantIds: string[];
  isCoupleChat: boolean;
  archived: boolean;
  lastMessage?: string;
  updatedAt: string;
}

export interface AppState {
  currentUserId: string | null;
  users: User[];
  partnerLinks: PartnerLink[];
  separationRequests: SeparationRequest[];
  invites: Invite[];
  chats: Chat[];
  messages: ChatMessage[];
  lookupsRemainingToday: number;
  isPremium: boolean;
}