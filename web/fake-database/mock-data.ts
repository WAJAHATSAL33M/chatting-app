
import { AppState, User, PartnerLink, Chat } from "../data-structures/app-types";

const MOCK_USERS: User[] = [
  {
    id: "u1",
    fullName: "Ahmed Raza",
    username: "ahmed_raza",
    email: "ahmed@example.com",
    phone: "+923001234567",
    gender: "male",
    kycStatus: "none",
    privacyHideName: false,
    privacyHidePhoto: false,
    relationState: "single",
  },
  {
    id: "u2",
    fullName: "Sana Khan",
    username: "sana_k",
    email: "sana@example.com",
    phone: "+923007654321",
    gender: "female",
    kycStatus: "verified",
    privacyHideName: true,
    privacyHidePhoto: true,
    relationState: "single",
  },
  {
    id: "u3",
    fullName: "Bilal Ahmed",
    username: "bilal_a",
    email: "bilal@example.com",
    phone: "+923009988776",
    gender: "male",
    kycStatus: "verified",
    privacyHideName: false,
    privacyHidePhoto: false,
    relationState: "attached",
    partnerId: "u4",
  },
  {
    id: "u4",
    fullName: "Ayesha Malik",
    username: "ayesha_m",
    email: "ayesha@example.com",
    phone: "+923001122334",
    gender: "female",
    kycStatus: "verified",
    privacyHideName: false,
    privacyHidePhoto: false,
    relationState: "attached",
    partnerId: "u3",
  },
];

const MOCK_PARTNER_LINKS: PartnerLink[] = [
  {
    id: "pl1",
    userId: "u3",
    partnerId: "u4",
    verifiedCouple: true,
    linkedAt: "2025-01-10T10:00:00Z",
  },
];

const MOCK_CHATS: Chat[] = [
  {
    id: "c1",
    participantIds: ["u3", "u4"],
    isCoupleChat: true,
    archived: false,
    lastMessage: "Love you",
    updatedAt: "2025-06-01T18:00:00Z",
  },
  {
    id: "c2",
    participantIds: ["u3", "u2"],
    isCoupleChat: false,
    archived: false,
    lastMessage: "Hey, are you free?",
    updatedAt: "2025-06-02T09:00:00Z",
  },
];

export const INITIAL_APP_STATE: AppState = {
  currentUserId: "u1",
  users: MOCK_USERS,
  partnerLinks: MOCK_PARTNER_LINKS,
  separationRequests: [],
  invites: [],
  chats: MOCK_CHATS,
  messages: [],
  lookupsRemainingToday: 5,
  isPremium: false,
};
