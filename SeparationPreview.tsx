import { useEffect, useState } from 'react';
import { BackHandler, Image, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StatusBar, StyleSheet, Text, TextInput, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Icon } from './AuthIcon';
import type { IconName } from './AuthIcon';
import { FooterItem, IconButton, IconTile, portraits } from './InnerPreview';
import type { NavigatePreview, SeparationView } from './PreviewNavigation';
import { readSeparation, responseWindow, saveSeparation } from './SeparationState';
import type { Separation } from './SeparationState';

const purple = '#5c2bd7';
const ink = '#18152b';
const muted = '#514c5c';
const surface = '#f8f6fb';
const bold = 'Inter_700Bold';
const regular = 'Inter_400Regular';
const palette = {
  lavender: { bg: '#e9e0f8', fg: purple },
  pink: { bg: '#f9dfe9', fg: '#a71d4b' },
  yellow: { bg: '#fff0c8', fg: '#74530a' },
  green: { bg: '#d8f4e6', fg: '#155d40' },
};
type Tone = keyof typeof palette;
const config: Record<SeparationView, { title: string; heading: string; subtitle: string; icon?: IconName; tone?: Tone }> = {
  confirm: { title: 'Separation Request', heading: 'Are you sure you want to request separation?', subtitle: 'Your partner will have 7 days to review the request.' },
  sent: { title: 'Separation Request', heading: 'Separation Request Sent!', subtitle: 'Your partner has 7 days to review your request in this preview.' },
  received: { title: 'Separation Request', heading: 'Do you want to accept this request?', subtitle: 'Accepting ends your partnership with Zargham.' },
  approved: { title: 'Separation Result', heading: 'Separation Approved!', subtitle: 'Your partnership has ended.' },
  declined: { title: 'Separation Request', heading: 'Request Declined', subtitle: 'The separation request was declined.', icon: 'close', tone: 'pink' },
  pending: { title: 'Partnership Status', heading: 'Separation Pending', subtitle: 'You’ve requested separation and are waiting for your partner’s response.' },
  'decline-confirm': { title: 'Decline separation', heading: 'Decline this request?', subtitle: 'Your partnership will remain active.', icon: 'heart' },
  'cancel-confirm': { title: 'Cancel separation', heading: 'Cancel your request?', subtitle: 'Aqsa will see that the request was withdrawn in this preview.', icon: 'undo' },
  canceled: { title: 'Separation result', heading: 'Request canceled', subtitle: 'Your partnership is still active.', icon: 'circleCheck' },
  expired: { title: 'Separation result', heading: 'Response window ended', subtitle: 'The request received no response.', icon: 'clock', tone: 'yellow' },
  safety: { title: 'Partnership safety', heading: 'Your safety options', subtitle: 'You can leave your in-app partnership at any time.', icon: 'plainShield' },
  exit: { title: 'Leave partnership', heading: 'Leave this partnership now?', subtitle: 'This ends the partnership without waiting for a response.', icon: 'brokenHeart', tone: 'pink' },
  complete: { title: 'Partnership ended', heading: 'You left the partnership', subtitle: 'You can review the archived conversation or manage contact from Safety tools.', icon: 'shield', tone: 'green' },
};
const assetSent = require('./assets/separation-sent.png');
const assetApproved = require('./assets/separation-approved.png');

function readView(entry?: SeparationView): SeparationView {
  if (Platform.OS !== 'web') return entry ?? 'confirm';
  const value = new URLSearchParams(window.location.search).get('view') ?? '';
  return Object.prototype.hasOwnProperty.call(config, value) ? value as SeparationView : 'confirm';
}

function Action({ label, icon, variant = 'primary', onPress }: {
  label: string; icon?: IconName; variant?: 'primary' | 'green' | 'outline' | 'danger'; onPress: () => void;
}) {
  const fill = variant === 'primary' || variant === 'green';
  const color = fill ? '#fff' : variant === 'danger' ? palette.pink.fg : purple;
  return <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [
    styles.action, !fill && styles.outline, variant === 'danger' && styles.danger, pressed && styles.pressed,
  ]}>
    {fill && <LinearGradient colors={variant === 'green' ? ['#159950', '#008639'] : ['#8034fa', '#5720d3']}
      start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />}
    <View style={styles.actionTextWrap}>{icon && <Icon name={icon} color={color} size={19} />}<Text style={[styles.actionLabel, { color }]}>{label}</Text></View>
  </Pressable>;
}

function Banner({ title, text, icon, tone = 'lavender' }: { title: string; text: string; icon: IconName; tone?: Tone }) {
  const { bg, fg } = palette[tone];
  return <View style={[styles.banner, { backgroundColor: bg }]}><Icon name={icon} color={fg} size={22} />
    <View style={styles.copy}><Text style={[styles.label, { color: fg }]}>{title}</Text><Text style={[styles.body, { color: fg }]}>{text}</Text></View>
  </View>;
}

function Row({ label, icon, divided, onPress }: { label: string; icon: IconName; divided?: boolean; onPress?: () => void }) {
  const body = <><IconTile name={icon} /><Text style={[styles.label, styles.copy]}>{label}</Text>{onPress && <Icon name="chevron" size={17} />}</>;
  const layout = [styles.row, divided && styles.divided];
  return onPress ? <Pressable accessibilityRole="button" onPress={onPress} style={layout}>{body}</Pressable> : <View style={layout}>{body}</View>;
}

function Portrait({ person, size }: { person: 'ali' | 'hamna'; size: number }) {
  return <View style={{ width: size, height: size }}>
    <Image accessibilityLabel={person === 'ali' ? 'Zargham Babar' : 'Aqsa Zargham'} source={portraits[person]} style={{ width: size, height: size, borderRadius: size / 4 }} />
    <View style={styles.badge}><Icon name="check" color="#fff" size={13} /></View>
  </View>;
}

export function SeparationPreview({ entry, navigate }: { entry?: SeparationView; navigate: NavigatePreview }) {
  const [view, setView] = useState(() => readView(entry));
  const [state, setState] = useState(readSeparation);
  const [reason, setReason] = useState('');
  const [dialog, setDialog] = useState<'block' | 'report' | 'support'>();
  const [note, setNote] = useState('');
  const [feedback, setFeedback] = useState('');
  const [safetyFrom, setSafetyFrom] = useState<SeparationView>();
  const details = () => navigate('partner', 'details');
  const home = () => navigate('home');

  useEffect(() => {
    if (Platform.OS !== 'web') return;
    const restore = () => { setView(readView(entry)); setState(readSeparation()); setDialog(undefined); };
    window.addEventListener('popstate', restore);
    return () => window.removeEventListener('popstate', restore);
  }, [entry]);

  function go(next: SeparationView, replace = false) {
    setDialog(undefined);
    setFeedback('');
    setView(next);
    if (Platform.OS === 'web' && next !== view) {
      const url = '/separation' + (next === 'confirm' ? '' : '?view=' + next);
      if (replace) window.history.replaceState(null, '', url);
      else window.history.pushState(null, '', url);
    }
  }

  useEffect(() => {
    if (state.status !== 'pending') return;
    const tick = () => {
      const current = readSeparation();
      if (current.status === 'expired') {
        setState(current);
        if (view === 'pending' || view === 'sent' || view === 'cancel-confirm') go('expired', true);
      }
    };
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  });

  function update(next: Separation, destination: SeparationView) {
    saveSeparation(next);
    setState(next);
    go(destination, true);
  }

  function finish(status: 'approved' | 'declined' | 'canceled' | 'left') {
    const current = readSeparation();
    if (current.ended) { go('complete', true); return; }
    if (status === 'canceled' && current.status === 'expired') { go('expired', true); return; }
    if ((status === 'approved' || status === 'declined') &&
      (current.status === 'declined' || current.status === 'expired' || current.status === 'canceled')) {
      go(current.status, true);
      return;
    }
    const ended = status === 'approved' || status === 'left';
    update({ ...current, status, ended, reason: status === 'declined' ? reason.trim() : '' }, status === 'left' ? 'complete' : status);
  }

  function send() {
    const current = readSeparation();
    if (current.ended) { go('complete', true); return; }
    if (current.status === 'pending') { go('pending', true); return; }
    update({ ...current, status: 'pending', sentAt: Date.now(), reason: '' }, 'sent');
  }

  function safety() {
    setSafetyFrom(view);
    go('safety');
  }

  function back() {
    if (dialog) setDialog(undefined);
    else if (view === 'cancel-confirm' || view === 'sent') go('pending');
    else if (view === 'decline-confirm') go('received');
    else if (view === 'exit' || view === 'complete') go('safety');
    else if (view === 'safety' && safetyFrom && safetyFrom !== 'safety') go(safetyFrom);
    else details();
  }

  useEffect(() => {
    if (Platform.OS !== 'android') return;
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => { back(); return true; });
    return () => subscription.remove();
  });

  const screen = config[view];
  const days = state.sentAt ? Math.max(0, Math.ceil((state.sentAt + responseWindow - Date.now()) / 86400000)) : 7;
  const daysText = days + (days === 1 ? ' day' : ' days');
  const tone = palette[screen.tone ?? 'lavender'];

  return <View style={styles.outer}><KeyboardAvoidingView style={styles.shell} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
    <StatusBar barStyle="light-content" />
    <LinearGradient colors={['#3a329a', '#5c2ed5', '#9148fa']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.headerFill} />
    <SafeAreaView edges={['top', 'bottom']} style={styles.safe}>
      <View style={styles.header}><IconButton label="Back" icon="back" color="#fff" onPress={back} />
        <View style={styles.headerCopy}><Text accessibilityRole="header" style={styles.headerText}>{screen.title}</Text>
          {view === 'confirm' && <Text style={styles.headerSubtitle}>End Your Partnership Safely</Text>}</View>
        <View style={styles.headerSpacer} />
      </View>
      <ScrollView style={styles.panel} contentContainerStyle={styles.content} key={view} keyboardShouldPersistTaps="handled">
        <LinearGradient colors={['#f2ecfa', surface, surface]} locations={[0, 0.48, 1]} style={StyleSheet.absoluteFill} />
        {view === 'received' && <Banner title="Separation Request Received" text="Zargham has requested to end the partnership." icon="bell" tone="pink" />}
        <View style={[styles.hero, view === 'received' && styles.receivedHero]}>
          {(view === 'confirm' || view === 'pending') && <View style={styles.portraitPair}>
            <Portrait person="ali" size={80} /><Icon name="heart" fill="#f64c96" color="#da2777" size={view === 'confirm' ? 48 : 36} /><Portrait person="hamna" size={80} />
          </View>}
          {view === 'received' && <Portrait person="ali" size={111} />}
          {(view === 'sent' || view === 'approved') && <Image resizeMode="cover" source={view === 'sent' ? assetSent : assetApproved} style={styles.art} />}
          {screen.icon && <View style={[styles.heroIcon, { backgroundColor: tone.bg }]}><Icon name={screen.icon} color={tone.fg} size={35} /></View>}
          <Text accessibilityRole="header" style={styles.heroTitle}>{screen.heading}</Text>
          <Text style={styles.heroSubtitle}>{screen.subtitle}</Text>
        </View>
        {view === 'confirm' && <Banner title="After approval" text="Your partnership ends. You can both pair with someone else." icon="alert" tone="pink" />}
        {view === 'sent' && <Banner title="Waiting for response…" text={'Expires in ' + daysText} icon="clock" />}
        {view === 'pending' && <Banner title={daysText + ' to respond'} text="Your partner can accept or decline." icon="clock" tone="yellow" />}
        {view === 'declined' && (state.status !== 'declined' || !!state.reason) && <Banner title="Optional reason" text={'“' + (state.reason || 'I’d prefer to talk first.') + '”'} icon="chat" />}
        {view === 'exit' && <Banner title="After you leave" text="The couple chat moves to your archive. You can choose whether to block or report separately." icon="infoCircle" />}
        {view === 'approved' && <View style={styles.card}>
          <Row label="Both accounts can pair again" icon="circleCheck" />
          <Row label="Your couple chat is archived" icon="archive" divided />
          <Row label="You can create a new partnership" icon="heart" divided />
        </View>}
        {view === 'decline-confirm' && <View style={styles.fieldGroup}><Text style={styles.label}>Reason (optional)</Text>
          <View style={styles.field}><Icon name="chat" size={19} /><TextInput accessibilityLabel="Reason (optional)" value={reason} onChangeText={setReason} placeholder="Write a short response" placeholderTextColor={muted} maxLength={300} style={styles.input} /></View>
        </View>}
        {view === 'safety' && <View style={styles.card}>
          <Row label="Report an issue" icon="flag" onPress={() => { setNote(''); setDialog('report'); }} />
          <Row label={state.blocked ? 'Unblock account' : 'Block an account'} icon="block" divided onPress={() => setDialog('block')} />
          <Row label="Contact support" icon="support" divided onPress={() => setDialog('support')} />
        </View>}
        {!!feedback && <Text accessibilityLiveRegion="polite" style={styles.body}>{feedback}</Text>}
        <View style={styles.actions}>
          {view === 'confirm' && <><Action label="Send Request" icon="send" onPress={send} /><Action label="Cancel" variant="outline" onPress={details} /></>}
          {view === 'sent' && <Action label="View Details" onPress={() => go(readSeparation().status === 'expired' ? 'expired' : 'pending')} />}
          {view === 'received' && <><Action label="Accept · End Partnership" icon="check" variant="green" onPress={() => finish('approved')} />
            <Action label="Decline · Keep Partnership" icon="close" variant="danger" onPress={() => go('decline-confirm')} />
            <Banner title="Response window" text="You have 7 days to respond." icon="shield" />
          </>}
          {view === 'approved' && <Action label="Back to Home" onPress={home} />}
          {view === 'declined' && <><Action label="OK" onPress={details} /><Action label="Partnership Safety" variant="outline" onPress={safety} /></>}
          {view === 'pending' && <><Action label="Cancel Request" variant="outline" onPress={() => go('cancel-confirm')} /><Action label="Partnership Safety" variant="outline" onPress={safety} /></>}
          {view === 'decline-confirm' && <><Action label="Decline request" onPress={() => finish('declined')} /><Action label="Go back" variant="outline" onPress={back} /></>}
          {view === 'cancel-confirm' && <><Action label="Cancel separation request" variant="danger" onPress={() => finish('canceled')} /><Action label="Keep request open" variant="outline" onPress={back} /></>}
          {view === 'canceled' && <Action label="Back to My Partner" onPress={details} />}
          {view === 'expired' && <><Action label="View partnership status" onPress={details} /><Action label="Get support" variant="outline" onPress={() => setDialog('support')} /></>}
          {view === 'safety' && <>{!state.ended && <Action label="Leave partnership now" variant="danger" onPress={() => go('exit')} />}
            <Action label="Back to My Partner" variant="outline" onPress={details} /></>}
          {view === 'exit' && <><Action label="End partnership now" variant="danger" onPress={() => finish('left')} /><Action label="Go back" variant="outline" onPress={back} /></>}
          {view === 'complete' && <><Action label="Back to Home" onPress={home} /><Action label="Safety tools" variant="outline" onPress={safety} /></>}
        </View>
      </ScrollView>
      {view === 'safety' && <View style={styles.footer}>
        <FooterItem title="Home" icon="home" onPress={home} /><FooterItem title="Partner" icon="heart" active onPress={() => navigate('partner')} />
        <FooterItem title="Chats" icon="chat" onPress={() => navigate('chats')} /><FooterItem title="Settings" icon="gear" onPress={() => navigate('settings')} />
      </View>}
    </SafeAreaView>
    <Modal transparent visible={!!dialog} animationType="fade" onRequestClose={() => setDialog(undefined)}>
      <View style={styles.backdrop}><View style={[styles.card, styles.modal]} accessibilityViewIsModal>
        <Text accessibilityRole="header" style={styles.label}>{dialog === 'report' ? 'Report an issue' : dialog === 'block' ? state.blocked ? 'Unblock Aqsa Zargham?' : 'Block Aqsa Zargham?' : 'Contact support'}</Text>
        {dialog === 'report' && <>
          <Text style={styles.body}>Describe the issue for this preview.</Text>
          <View style={styles.field}><TextInput accessibilityLabel="Report details" value={note} onChangeText={setNote} placeholder="Write a short description" placeholderTextColor={muted} maxLength={400} style={styles.input} /></View>
          <Action label="Record sample report" onPress={() => { if (!note.trim()) return; setNote(''); setDialog(undefined); setFeedback('Report recorded for this preview.'); }} />
        </>}
        {dialog === 'block' && <>
          <Text style={styles.body}>{state.blocked ? 'This restores contact where the preview allows it.' : 'This disables new messages with this account in the preview.'}</Text>
          <Action label={state.blocked ? 'Unblock account' : 'Block account'} variant="danger" onPress={() => {
            const next = { ...readSeparation(), blocked: !state.blocked };
            saveSeparation(next); setState(next); setDialog(undefined);
            setFeedback(next.blocked ? 'Account blocked in this preview.' : 'Account unblocked in this preview.');
          }} />
        </>}
        {dialog === 'support' && <Text style={styles.body}>Support is represented in this preview. Use the safety tools to preview blocking, reporting, or leaving the partnership.</Text>}
        <Action label="Close" variant="outline" onPress={() => setDialog(undefined)} />
      </View></View>
    </Modal>
  </KeyboardAvoidingView></View>;
}

const styles = StyleSheet.create({
  outer: { flex: 1, alignItems: 'center', backgroundColor: '#f5f4f7' },
  shell: { flex: 1, width: '100%', maxWidth: 430, backgroundColor: surface },
  headerFill: { position: 'absolute', top: 0, left: 0, right: 0, height: 130 },
  safe: { flex: 1, minHeight: 0 },
  header: { minHeight: 60, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 10 },
  headerCopy: { flex: 1, minWidth: 0, alignItems: 'center', gap: 3 },
  headerText: { fontFamily: bold, fontSize: 21, lineHeight: 25, color: '#fff', textAlign: 'center' },
  headerSubtitle: { fontFamily: regular, fontSize: 11, color: '#f3eaff' },
  headerSpacer: { width: 42 },
  panel: { flex: 1, minHeight: 0, backgroundColor: surface },
  content: { flexGrow: 1, gap: 14, paddingHorizontal: 13, paddingTop: 17, paddingBottom: 12 },
  hero: { alignItems: 'center', gap: 11, paddingTop: 9, paddingBottom: 7 },
  receivedHero: { paddingTop: 12 },
  heroTitle: { fontFamily: bold, color: ink, textAlign: 'center', fontSize: 26, lineHeight: 30, letterSpacing: -0.65 },
  heroSubtitle: { fontFamily: regular, color: muted, textAlign: 'center', fontSize: 15, lineHeight: 20, maxWidth: 340 },
  heroIcon: { width: 68, height: 68, borderRadius: 24, alignItems: 'center', justifyContent: 'center', marginBottom: 1 },
  portraitPair: { alignItems: 'center', flexDirection: 'row', gap: 12, justifyContent: 'center', marginBottom: 4 },
  badge: { position: 'absolute', right: -1, bottom: -1, width: 21, height: 21, borderRadius: 11, borderWidth: 2, borderColor: '#fff', backgroundColor: '#12a264', alignItems: 'center', justifyContent: 'center' },
  art: { width: 125, height: 105, borderRadius: 17 },
  banner: { flexDirection: 'row', alignItems: 'flex-start', padding: 13, gap: 10, borderRadius: 15 },
  copy: { flex: 1, minWidth: 0, gap: 3 },
  label: { fontFamily: bold, color: ink, fontSize: 14, lineHeight: 18 },
  body: { fontFamily: regular, color: muted, fontSize: 13, lineHeight: 18 },
  card: { backgroundColor: '#fff', borderColor: '#e4dfe9', borderWidth: 1, borderRadius: 16, paddingHorizontal: 12 },
  row: { flexDirection: 'row', minHeight: 49, alignItems: 'center', gap: 9, paddingVertical: 7 },
  divided: { borderTopColor: '#e8e3ec', borderTopWidth: 1 },
  fieldGroup: { gap: 5 },
  field: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 11, borderRadius: 15, borderWidth: 1, borderColor: '#e3dbea', backgroundColor: '#f2ebfa', minHeight: 44 },
  input: { flex: 1, minWidth: 0, minHeight: 41, paddingVertical: 8, fontFamily: regular, fontSize: 14, color: ink },
  actions: { marginTop: 'auto', paddingTop: 8, gap: 8 },
  action: { minHeight: 44, borderRadius: 25, overflow: 'hidden', paddingHorizontal: 12, paddingVertical: 8, alignItems: 'center', justifyContent: 'center' },
  actionTextWrap: { position: 'relative', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  actionLabel: { fontFamily: bold, fontSize: 15, lineHeight: 19, textAlign: 'center', flexShrink: 1 },
  outline: { borderWidth: 1, borderColor: '#a184cc', backgroundColor: '#f2ebfa' },
  danger: { borderColor: '#b92554', backgroundColor: palette.pink.bg },
  pressed: { opacity: 0.65 },
  footer: { minHeight: 55, backgroundColor: '#fbf9fd', borderTopWidth: 1, borderTopColor: '#eeeaf3', flexDirection: 'row' },
  backdrop: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 20, backgroundColor: '#21153766' },
  modal: { width: '100%', maxWidth: 370, paddingVertical: 15, gap: 9 },
});
