import { Platform } from 'react-native';

export type PreviewPage = 'home' | 'signup' | 'notifications' | 'more' | 'chats' | 'partner' | 'verification' | 'separation' | 'settings';

export const previewPaths: Record<PreviewPage, string> = {
  home: '/',
  signup: '/signup',
  notifications: '/notifications',
  more: '/more',
  chats: '/chats',
  partner: '/partner',
  verification: '/verification',
  separation: '/separation',
  settings: '/settings',
};

export function readPreviewPage(): PreviewPage {
  if (Platform.OS !== 'web') return 'signup';
  if (typeof window === 'undefined') return 'home';
  const path = window.location.pathname.replace(/\/$/, '') || '/';
  if (path === previewPaths.signup || (path === '/' && /^#(?:welcome|sign-up|sign-in|reset-password|verify-email|reset-link-sent|new-password)$/.test(window.location.hash))) {
    return 'signup';
  }
  if (path === previewPaths.notifications) return 'notifications';
  if (path === previewPaths.settings) return 'settings';
  if (path === previewPaths.separation) return 'separation';
  if (path === previewPaths.verification) return 'verification';
  if (path === previewPaths.partner) return 'partner';
  if (path === previewPaths.chats) return 'chats';
  if (path === previewPaths.more) return 'more';
  return 'home';
}

export type OpenChat = 'partner' | 'ayesha' | 'usman' | 'sara' | 'system' | 'contacts' | 'new';
export type PartnerView = 'overview' | 'details' | 'manage' | 'invitations' | 'welcome' | 'find' | 'send' | 'sent' | 'received' | 'active' | 'declined' | 'expired' | 'verification' | 'safety';
export type VerificationView = 'overview' | 'consent' | 'document' | 'document-review' | 'selfie' | 'face-match' | 'review' | 'pending' | 'approved' | 'retry' | 'manual-review' | 'appeal' | 'profile';
export type SeparationView = 'confirm' | 'sent' | 'received' | 'approved' | 'declined' | 'pending' | 'decline-confirm' | 'cancel-confirm' | 'canceled' | 'expired' | 'safety' | 'exit' | 'complete';
export type SettingsView = 'settings' | 'premium' | 'plans' | 'manage' | 'profile' | 'edit-profile' | 'account' | 'email' | 'phone' | 'password' | 'privacy' | 'visibility' | 'verification-privacy' | 'notification-settings' | 'safety' | 'report' | 'report-sent' | 'block' | 'blocked' | 'delete' | 'delete-verify' | 'logout' | 'help' | 'contact';
export type NavigatePreview = {
  (page: 'settings', view?: SettingsView): void;
  (page: 'separation', view?: SeparationView): void;
  (page: 'verification', view?: VerificationView): void;
  (page: 'partner', view?: PartnerView): void;
  (page: Exclude<PreviewPage, 'partner' | 'verification' | 'separation' | 'settings'>, chat?: OpenChat): void;
};

export function partnerEntryPath(view?: PartnerView) {
  return previewPaths.partner + (view && view !== 'overview' ? '?view=' + view : '');
}

export function chatEntryPath(chat?: OpenChat) {
  if (!chat) return previewPaths.chats;
  if (chat === 'contacts' || chat === 'new' || chat === 'system') return previewPaths.chats + '?view=' + chat;
  return previewPaths.chats + '?view=thread&contact=' + chat;
}
