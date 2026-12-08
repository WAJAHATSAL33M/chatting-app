import { useEffect, useState } from 'react';
import { BackHandler, Image, Modal, Platform, Pressable, ScrollView, StatusBar, StyleSheet, Text, View } from 'react-native';
import type { ImageSourcePropType } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { readSeparation } from './SeparationState';
import { Icon } from './AuthIcon';
import type { IconName } from './AuthIcon';
import type { NavigatePreview, OpenChat, PreviewPage } from './PreviewNavigation';

const purple = '#5c2bd7';
const ink = '#18152b';
const muted = '#53505d';
const regular = 'Inter_400Regular';
const semibold = 'Inter_600SemiBold';
const bold = 'Inter_700Bold';
const buttonColors = ['#8034fa', '#5720d3'] as const;
export const portraits = {
  ali: require('./assets/ali.png'),
  hamna: require('./assets/hamna.png'),
  ayesha: require('./assets/ayesha.png'),
  usman: require('./assets/usman.png'),
  sara: require('./assets/sara.png'),
};

type Detail = { title: string; text: string };
const partner = { title: 'My Partner', text: 'You and Hamna are a verified couple in this preview.' };
const invitation = { title: 'Partner Invitation', text: 'Ali Khan sent a partner invitation. This is a sample notification.' };
const verification = { title: 'KYC Verification', text: 'Identity review complete. Your KYC verification is complete in this preview.' };
const premium = { title: 'Premium', text: 'Explore more couple features. Subscriptions are represented by this preview.' };
const settings = { title: 'Settings', text: 'Account, privacy, and notification settings will appear here.' };
const support = { title: 'Help & Support', text: 'Help and support will be available here.' };

const chats = [
  { title: 'Ali & Hamna', text: 'I love you ❤️', date: '9:41 PM', photo: portraits.ali, unread: 1, pinned: true },
  { title: 'System', text: 'Your KYC verification is complete!', date: 'Yesterday' },
  { title: 'Ayesha Khan', text: 'Ki haal hain?', date: 'Yesterday', photo: portraits.ayesha, unread: 2, online: true },
  { title: 'Usman Ali', text: 'Good night 😊', date: 'Mon', photo: portraits.usman, unread: 1 },
  { title: 'Sara Malik', text: 'Thanks!', date: 'Sun', photo: portraits.sara },
];

const chatEntries: OpenChat[] = ['partner', 'system', 'ayesha', 'usman', 'sara'];

const notices = [
  { id: 'invite', title: 'Partner invitation received', subtitle: 'Ali Khan • Just now', icon: 'heart', detail: invitation },
  { id: 'message', title: 'New message from Hamna', subtitle: 'Ali & Hamna • 5 min ago', icon: 'chat', detail: chats[0] },
  { id: 'identity', title: 'Identity review complete', subtitle: 'Verification • Yesterday', icon: 'shield', detail: verification },
] as const;

export function IconTile({ name }: { name: IconName }) {
  return <View style={styles.tile}><Icon name={name} color={purple} size={21} /></View>;
}

export function Avatar({ source, size, status }: { source: ImageSourcePropType; size: number; status?: 'verified' | 'online' }) {
  return (
    <View style={{ width: size, height: size }}>
      <Image source={source} style={{ width: size, height: size, borderRadius: size / 2 }} />
      {status && (
        <View style={[styles.avatarStatus, status === 'online' && styles.online]}>
          {status === 'verified' && <Icon name="check" color="#fff" size={11} />}
        </View>
      )}
    </View>
  );
}

export function GradientButton({ label, icon, onPress, round = false }: {
  label: string; icon: IconName; onPress: () => void; round?: boolean;
}) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress}
      style={({ pressed }) => [styles.gradientButton, round && styles.roundButton, pressed && styles.pressed]}>
      <LinearGradient colors={buttonColors} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
      <View style={styles.buttonContents}>
        <Icon name={icon} color="#fff" size={round ? 26 : 15} />
        {!round && <Text style={styles.whiteLabel}>{label}</Text>}
      </View>
    </Pressable>
  );
}

export function IconButton({ label, icon, onPress, color = ink, count }: {
  label: string; icon: IconName; onPress: () => void; color?: string; count?: number;
}) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={count ? label + ', ' + count + ' unread' : label}
      onPress={onPress} style={styles.iconButton}>
      <Icon name={icon} color={color} size={24} />
      {!!count && <View style={styles.notificationCount}><Text style={styles.notificationNumber}>{count}</Text></View>}
    </Pressable>
  );
}

function PartnerCard({ onPress }: { onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel="Ali and Hamna, verified couple" onPress={onPress} style={styles.partnerCard}>
      <LinearGradient colors={['#f3e9fa', '#fff']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0.6 }} style={StyleSheet.absoluteFill} />
      <View style={styles.partnerPerson}>
        <Avatar source={portraits.ali} size={69} status="verified" />
        <Text style={styles.partnerName}>Ali</Text>
        <Text style={styles.small}>Verified User</Text>
      </View>
      <View style={styles.partnerCenter}>
        <Icon name="heart" size={31} color="#ed2b76" fill="#ff5593" />
        <View style={styles.verifiedBadge}>
          <Icon name="shield" color="#1d6948" size={13} />
          <Text style={styles.verifiedText}>Verified Couple</Text>
        </View>
        <Text style={styles.small}>Exclusive Partner</Text>
      </View>
      <View style={styles.partnerPerson}>
        <Avatar source={portraits.hamna} size={69} status="verified" />
        <Text style={styles.partnerName}>Hamna</Text>
        <Text style={styles.small}>Verified User</Text>
      </View>
    </Pressable>
  );
}

function MenuRow({ title, icon, subtitle, onPress }: {
  title: string; icon: IconName; subtitle?: string; onPress: () => void;
}) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [styles.menuRow, pressed && styles.pressed]}>
      <IconTile name={icon} />
      <View style={styles.rowCopy}>
        <Text style={styles.rowTitle}>{title}</Text>
        {!!subtitle && <Text style={styles.body}>{subtitle}</Text>}
      </View>
      <Icon name="chevron" size={15} />
    </Pressable>
  );
}

export function FooterItem({ title, icon, active, onPress }: {
  title: string; icon: IconName; active?: boolean; onPress: () => void;
}) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={styles.footerItem}>
      <Icon name={icon} color={active ? purple : muted} size={25} />
      <Text style={[styles.footerLabel, active && styles.active]}>{title}</Text>
    </Pressable>
  );
}

export function InnerPreview({ page, navigate }: { page: Exclude<PreviewPage, 'signup' | 'chats' | 'partner' | 'verification' | 'separation'>; navigate: NavigatePreview }) {
  const [unread, setUnread] = useState<ReadonlySet<string>>(() => new Set(['invite', 'message']));
  const [detail, setDetail] = useState<Detail | null>(null);
  const isHome = page === 'home';
  const isNotifications = page === 'notifications';
  const relationship = readSeparation();
  const toHome = () => navigate('home');

  useEffect(() => {
    if (Platform.OS !== 'android' || page === 'home') return;
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      navigate('home');
      return true;
    });
    return () => subscription.remove();
  }, [navigate, page]);

  function openNotice(notice: (typeof notices)[number]) {
    setUnread(previous => {
      const next = new Set(previous);
      next.delete(notice.id);
      return next;
    });
    if (notice.id === 'message') navigate('chats', 'partner');
    else if (notice.id === 'identity') navigate('chats', 'system');
    else navigate('partner', 'received');
  }

  const header = isHome ? (
    <>
      <View style={styles.brandIcon}><Icon name="heart" color={purple} size={48} /></View>
      <View style={styles.headerCopy}>
        <Text accessibilityRole="header" style={styles.brand}>Linksay</Text>
        <Text style={styles.small}>Together. Always.</Text>
      </View>
      <View style={styles.headerActions}>
        <IconButton label="Notifications" icon="bell" count={unread.size} onPress={() => navigate('notifications')} />
        <IconButton label="Settings" icon="gear" onPress={() => setDetail(settings)} />
      </View>
    </>
  ) : (
    <>
      <IconButton label="Back to Home" icon="back" color={isNotifications ? '#fff' : ink} onPress={toHome} />
      <Text accessibilityRole="header" style={[styles.headerTitle, isNotifications && styles.white]}>{isNotifications ? 'Notifications' : 'More'}</Text>
      {isNotifications ? <View style={styles.iconButton} /> : <IconButton label="More options" icon="more" onPress={() => setDetail(settings)} />}
    </>
  );

  return (
    <View style={styles.outer}>
      <View style={styles.shell}>
        <StatusBar barStyle={isNotifications ? 'light-content' : 'dark-content'} />
        <LinearGradient colors={isNotifications ? ['#3d329b', '#873ff1'] : ['#eeebfa', '#f1eff9']}
          start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.topGradient} />
        <SafeAreaView edges={['top', 'bottom']} style={styles.safe}>
          <View style={styles.header}>{header}</View>
          <ScrollView key={page} style={[styles.scroller, isNotifications && styles.notificationPanel]}
            contentContainerStyle={[styles.scrollContent, isHome && styles.homeContent]}>
            <LinearGradient colors={['#f4eff9', '#f9f7fb', '#f8f6fb']}
              style={StyleSheet.absoluteFill} />
            {isHome && (
              <>
                {relationship.ended ? <Pressable accessibilityRole="button" style={styles.partnerNotice} onPress={() => navigate('partner')}><Icon name="heart" color={purple} size={20} /><Text style={styles.label}>Partnership ended · View status</Text></Pressable> : <PartnerCard onPress={() => navigate('partner', 'details')} />}
                <View style={styles.partnerNotice}>
                  <Icon name="shield" color="#1d6948" size={19} />
                  <View style={styles.rowCopy}>
                    <Text style={styles.noticeTitle}>One verified partner at a time</Text>
                    <Text style={styles.noticeCopy}>{relationship.ended ? 'Your previous couple chat is in Archived.' : 'Your verified partnership applies within Linksay.'}</Text>
                  </View>
                </View>
                <View style={styles.tabs}>
                  <Pressable accessibilityRole="button" style={styles.selectedTab} onPress={() => navigate('chats')}>
                    <LinearGradient colors={buttonColors} style={StyleSheet.absoluteFill} />
                    <View style={styles.buttonContents}><Icon name="chat" color="#fff" size={16} /><Text style={styles.whiteLabel}>Chats</Text></View>
                  </Pressable>
                  <Pressable accessibilityRole="button" style={styles.tab} onPress={() => navigate('verification', 'profile')}><Icon name="person" color={ink} size={15} /><Text style={styles.label}>Profile</Text></Pressable>
                  <Pressable accessibilityRole="button" style={styles.tab} onPress={() => setDetail(premium)}><Icon name="crown" color={ink} size={15} /><Text style={styles.label}>Premium</Text></Pressable>
                  <Pressable accessibilityRole="button" style={styles.tab} onPress={() => navigate('more')}><Icon name="more" color={ink} size={15} /><Text style={styles.label}>More</Text></Pressable>
                </View>
                <View>
                  {chats.map((chat, index) => index === 0 && (relationship.ended || relationship.blocked) ? null : (
                    <Pressable key={chat.title} accessibilityRole="button" onPress={() => navigate('chats', chatEntries[index])}
                      style={({ pressed }) => [styles.chatRow, chat.pinned && styles.pinnedChat, pressed && styles.pressed]}>
                      <View style={styles.chatAvatar}>
                        {chat.photo ? <Avatar source={chat.photo} size={42} status={chat.online ? 'online' : undefined} /> : <IconTile name="megaphone" />}
                      </View>
                      <View style={styles.rowCopy}>
                        <View style={styles.chatTitle}><Text style={styles.rowTitle}>{chat.title}</Text>{chat.pinned && <Icon name="lock" size={14} color="#827c63" />}</View>
                        <Text numberOfLines={1} style={styles.body}>{chat.text}</Text>
                      </View>
                      <View style={styles.chatMeta}>
                        <Text style={styles.small}>{chat.date}</Text>
                        {!!chat.unread && <View style={[styles.chatCount, chat.pinned && styles.pinnedCount]}><Text style={styles.whiteLabel}>{chat.unread}</Text></View>}
                      </View>
                    </Pressable>
                  ))}
                </View>
                <View style={styles.premiumBanner}>
                  <LinearGradient colors={['#fbece3', '#f5e0e9']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
                  <View style={styles.buttonContents}>
                    <Icon name="star" color="#e7a428" fill="#ffca58" size={24} />
                    <View style={styles.rowCopy}>
                      <Text style={styles.label}>Upgrade to Premium</Text>
                      <Text style={styles.premiumCopy}>Explore more couple features</Text>
                    </View>
                    <GradientButton label="Go Premium" icon="chevron" onPress={() => setDetail(premium)} />
                  </View>
                </View>
              </>
            )}
            {isNotifications && (
              <>
                <View style={styles.sectionHeading}>
                  <Text accessibilityRole="header" style={styles.sectionTitle}>Recent</Text>
                  <Pressable accessibilityRole="button" accessibilityState={{ disabled: !unread.size }}
                    disabled={!unread.size} hitSlop={8} onPress={() => setUnread(new Set())}>
                    <Text style={[styles.markRead, !unread.size && styles.read]}>{unread.size ? 'Mark all as read' : 'All caught up'}</Text>
                  </Pressable>
                </View>
                <View style={styles.card}>
                  {notices.slice(0, 2).map((notice, index) => (
                    <View key={notice.id} style={index ? styles.divider : undefined}>
                      <MenuRow {...notice} onPress={() => openNotice(notice)} />
                    </View>
                  ))}
                </View>
                <Text accessibilityRole="header" style={styles.sectionTitle}>Earlier</Text>
                <View style={styles.card}><MenuRow {...notices[2]} onPress={() => openNotice(notices[2])} /></View>
              </>
            )}
            {page === 'more' && (
              <View style={styles.card}>
                <MenuRow title={partner.title} icon="heart" onPress={() => navigate('partner', 'details')} />
                <View style={styles.divider}><MenuRow title={invitation.title} icon="mail" onPress={() => navigate('partner', 'manage')} /></View>
                <View style={styles.divider}><MenuRow title={verification.title} icon="shield" onPress={() => navigate('verification')} /></View>
                <View style={styles.divider}><MenuRow title="Notifications" icon="bell" onPress={() => navigate('notifications')} /></View>
                <View style={styles.divider}><MenuRow title={settings.title} icon="gear" onPress={() => setDetail(settings)} /></View>
                <View style={styles.divider}><MenuRow title={support.title} icon="support" onPress={() => setDetail(support)} /></View>
              </View>
            )}
          </ScrollView>
          <View style={styles.footer}>
            {isHome ? (
              <>
                <FooterItem title="Chats" icon="chat" active onPress={() => navigate('chats')} />
                <View style={styles.compose}><GradientButton label="New chat" icon="compose" round onPress={() => navigate('chats', 'new')} /></View>
                <FooterItem title="Contacts" icon="people" onPress={() => navigate('chats', 'contacts')} />
              </>
            ) : (
              <>
                <FooterItem title="Home" icon="home" active onPress={toHome} />
                <FooterItem title="Partner" icon="heart" onPress={() => navigate('partner')} />
                <FooterItem title="Chats" icon="chat" onPress={() => navigate('chats')} />
                <FooterItem title="Settings" icon="gear" onPress={() => setDetail(settings)} />
              </>
            )}
          </View>
        </SafeAreaView>
        <Modal animationType="fade" transparent visible={!!detail} onRequestClose={() => setDetail(null)}>
          <View style={styles.modalBackdrop}>
            <View accessibilityViewIsModal style={styles.modal}>
              <Text accessibilityRole="header" style={styles.sectionTitle}>{detail?.title}</Text>
              <Text style={styles.body}>{detail?.text}</Text>
              <Pressable accessibilityRole="button" style={styles.close} onPress={() => setDetail(null)}><Text style={styles.markRead}>Close</Text></Pressable>
            </View>
          </View>
        </Modal>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  outer: { flex: 1, alignItems: 'center', backgroundColor: '#f5f4f7' },
  shell: { flex: 1, width: '100%', maxWidth: 430, backgroundColor: '#f9f7fb' },
  safe: { flex: 1, minHeight: 0 },
  topGradient: { position: 'absolute', top: 0, left: 0, right: 0, height: 140 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 65, paddingHorizontal: 12 },
  brandIcon: { width: 84, alignItems: 'flex-start', paddingLeft: 5 },
  headerCopy: { flexShrink: 1, alignItems: 'center', gap: 2 },
  brand: { color: ink, fontFamily: bold, fontSize: 24, lineHeight: 28, letterSpacing: -0.8 },
  headerTitle: { color: ink, fontFamily: bold, fontSize: 21, lineHeight: 26 },
  white: { color: '#fff' },
  headerActions: { flexDirection: 'row' },
  iconButton: { width: 42, height: 44, alignItems: 'center', justifyContent: 'center' },
  notificationCount: { position: 'absolute', right: 1, top: 1, backgroundColor: '#dd2b52', borderColor: '#fff', borderWidth: 1, height: 15, width: 15, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  notificationNumber: { color: '#fff', fontFamily: bold, fontSize: 9 },
  scroller: { flex: 1, minHeight: 0, backgroundColor: '#f8f6fb' },
  notificationPanel: { borderTopLeftRadius: 23, borderTopRightRadius: 23, overflow: 'hidden' },
  scrollContent: { flexGrow: 1, paddingHorizontal: 12, paddingTop: 12, paddingBottom: 10, gap: 12 },
  homeContent: { gap: 9 },
  partnerCard: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#fff', overflow: 'hidden', minHeight: 138, borderRadius: 16, borderWidth: 1, borderColor: '#e4dfe9', paddingHorizontal: 9, paddingVertical: 12 },
  partnerPerson: { flex: 1, alignItems: 'center', gap: 5 },
  partnerName: { color: ink, fontFamily: bold, fontSize: 15, lineHeight: 20 },
  partnerCenter: { flex: 1.3, alignItems: 'center', gap: 5, paddingHorizontal: 2 },
  verifiedBadge: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4, paddingHorizontal: 7, paddingVertical: 4, borderRadius: 12, backgroundColor: '#c3efda' },
  verifiedText: { color: '#1d6948', fontFamily: bold, fontSize: 9, textAlign: 'center' },
  avatarStatus: { position: 'absolute', right: -1, bottom: -1, width: 17, height: 17, borderWidth: 2, borderColor: '#fff', borderRadius: 9, backgroundColor: '#14a264', alignItems: 'center', justifyContent: 'center' },
  online: { width: 10, height: 10, borderRadius: 5, right: 1, bottom: 1 },
  partnerNotice: { minHeight: 54, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 11, paddingVertical: 8, gap: 10, backgroundColor: '#d8f4e3', borderRadius: 11 },
  noticeTitle: { color: '#185c40', fontFamily: bold, fontSize: 12, lineHeight: 17 },
  noticeCopy: { color: '#276349', fontFamily: regular, fontSize: 11, lineHeight: 15 },
  tabs: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-around', gap: 2, minHeight: 38 },
  tab: { paddingVertical: 9, flexDirection: 'row', alignItems: 'center', gap: 4 },
  selectedTab: { paddingHorizontal: 13, paddingVertical: 8, borderRadius: 20, overflow: 'hidden' },
  buttonContents: { position: 'relative', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7 },
  label: { color: ink, fontFamily: semibold, fontSize: 12, lineHeight: 16 },
  whiteLabel: { color: '#fff', fontFamily: bold, fontSize: 11, lineHeight: 16, textAlign: 'center' },
  chatRow: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 60, paddingHorizontal: 8, paddingVertical: 7, borderBottomWidth: 1, borderBottomColor: '#e7e3eb' },
  pinnedChat: { backgroundColor: '#eee7f8', borderRadius: 12, borderBottomWidth: 0 },
  chatAvatar: { width: 47, alignItems: 'flex-start' },
  rowCopy: { flex: 1, minWidth: 0, gap: 2 },
  chatTitle: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  rowTitle: { color: ink, fontFamily: bold, fontSize: 13, lineHeight: 18, flexShrink: 1 },
  body: { color: muted, fontFamily: regular, fontSize: 12, lineHeight: 16 },
  small: { color: muted, fontFamily: regular, fontSize: 10, lineHeight: 14, textAlign: 'center' },
  chatMeta: { alignItems: 'flex-end', gap: 4 },
  chatCount: { height: 22, minWidth: 22, paddingHorizontal: 4, borderRadius: 11, backgroundColor: '#9594a8', alignItems: 'center', justifyContent: 'center' },
  pinnedCount: { backgroundColor: purple },
  premiumBanner: { marginTop: 'auto', minHeight: 49, paddingHorizontal: 8, paddingVertical: 7, borderRadius: 13, overflow: 'hidden' },
  premiumCopy: { color: muted, fontFamily: regular, fontSize: 9, lineHeight: 13 },
  gradientButton: { borderRadius: 24, paddingHorizontal: 10, minHeight: 34, alignItems: 'center', justifyContent: 'center', overflow: 'hidden', boxShadow: '0 3px 8px rgba(77, 31, 180, 0.20)' },
  roundButton: { width: 49, height: 49, borderRadius: 25 },
  pressed: { opacity: 0.78 },
  sectionHeading: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 6 },
  sectionTitle: { color: ink, fontFamily: bold, fontSize: 16, lineHeight: 21 },
  markRead: { color: purple, fontFamily: bold, fontSize: 13, lineHeight: 18 },
  read: { color: muted },
  card: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#e4dfe9', borderRadius: 15, paddingHorizontal: 12, paddingVertical: 1, boxShadow: '0 1px 4px rgba(33, 20, 71, 0.06)' },
  menuRow: { flexDirection: 'row', alignItems: 'center', gap: 9, minHeight: 47, paddingVertical: 7 },
  divider: { borderTopWidth: 1, borderColor: '#e8e5eb' },
  tile: { width: 32, height: 32, borderRadius: 11, backgroundColor: '#eee7fa', alignItems: 'center', justifyContent: 'center' },
  footer: { minHeight: 55, backgroundColor: '#fbf9fd', borderColor: '#eeeaf3', borderTopWidth: 1, borderTopLeftRadius: 16, borderTopRightRadius: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-around' },
  footerItem: { minHeight: 52, flex: 1, alignItems: 'center', justifyContent: 'center', gap: 3 },
  footerLabel: { color: muted, fontSize: 11, fontFamily: bold, lineHeight: 15 },
  active: { color: purple },
  compose: { width: 58, alignItems: 'center', marginTop: -19 },
  modalBackdrop: { flex: 1, backgroundColor: '#21153766', alignItems: 'center', justifyContent: 'center', padding: 22 },
  modal: { backgroundColor: '#fff', padding: 20, gap: 12, borderRadius: 16, maxWidth: 360, width: '100%' },
  close: { alignSelf: 'flex-end', padding: 8 },
});
