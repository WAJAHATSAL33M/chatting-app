import { Platform } from 'react-native';

export type PreviewPage = 'home' | 'signup' | 'notifications' | 'more' | 'chats';

export const previewPaths: Record<PreviewPage, string> = {
  home: '/',
  signup: '/signup',
  notifications: '/notifications',
  more: '/more',
  chats: '/chats',
};

export function readPreviewPage(): PreviewPage {
  if (Platform.OS !== 'web') return 'signup';
  if (typeof window === 'undefined') return 'home';
  const path = window.location.pathname.replace(/\/$/, '') || '/';
  if (path === previewPaths.signup || (path === '/' && /^#(?:welcome|sign-up|sign-in|reset-password|verify-email|reset-link-sent|new-password)$/.test(window.location.hash))) {
    return 'signup';
  }
  if (path === previewPaths.notifications) return 'notifications';
  if (path === previewPaths.chats) return 'chats';
  if (path === previewPaths.more) return 'more';
  return 'home';
}

export type OpenChat = 'partner' | 'ayesha' | 'usman' | 'sara' | 'system' | 'contacts' | 'new';
export type NavigatePreview = (page: PreviewPage, chat?: OpenChat) => void;

export function chatEntryPath(chat?: OpenChat) {
  if (!chat) return previewPaths.chats;
  if (chat === 'contacts' || chat === 'new' || chat === 'system') return previewPaths.chats + '?view=' + chat;
  return previewPaths.chats + '?view=thread&contact=' + chat;
}
