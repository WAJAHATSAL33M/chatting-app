import { Platform } from 'react-native';

export type PreviewPage = 'home' | 'signup' | 'notifications' | 'more';

export const previewPaths: Record<PreviewPage, string> = {
  home: '/',
  signup: '/signup',
  notifications: '/notifications',
  more: '/more',
};

export function readPreviewPage(): PreviewPage {
  if (Platform.OS !== 'web') return 'signup';
  if (typeof window === 'undefined') return 'home';
  const path = window.location.pathname.replace(/\/$/, '') || '/';
  if (path === previewPaths.signup || (path === '/' && /^#(?:welcome|sign-up|sign-in|reset-password|verify-email|reset-link-sent|new-password)$/.test(window.location.hash))) {
    return 'signup';
  }
  if (path === previewPaths.notifications) return 'notifications';
  if (path === previewPaths.more) return 'more';
  return 'home';
}
