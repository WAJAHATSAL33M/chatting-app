import { useEffect, useRef, useState } from 'react';
import { BackHandler, Image, Modal, Platform, Pressable, ScrollView, StatusBar, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { SettingsAccount } from './SettingsAccount';
import { Icon } from './AuthIcon';
import type { IconName } from './AuthIcon';
import { FooterItem, IconButton, IconTile } from './InnerPreview';
import type { NavigatePreview, SettingsView } from './PreviewNavigation';

const purple = '#5c2bd7';
const ink = '#18152b';
const muted = '#514c5c';
const surface = '#f8f6fb';
const bold = 'Inter_700Bold';
const regular = 'Inter_400Regular';
const titles: Record<SettingsView, string> = {
  settings: 'Settings', premium: 'Premium', plans: 'Compare plans', manage: 'Manage plan',
  profile: 'Profile', 'edit-profile': 'Edit profile', account: 'Account', email: 'Email address',
  phone: 'Phone number', password: 'Change password', privacy: 'Privacy', visibility: 'Profile visibility',
  'verification-privacy': 'Verification privacy', 'notification-settings': 'Notifications', safety: 'Safety tools',
  report: 'Report a user', 'report-sent': 'Report submitted', block: 'Block a user', blocked: 'Blocked accounts',
  delete: 'Delete account', 'delete-verify': 'Confirm deletion', logout: 'Log out', help: 'Help and support', contact: 'Contact support',
};
const backTo: Partial<Record<SettingsView, SettingsView>> = {
  premium: 'settings', plans: 'premium', manage: 'premium', 'edit-profile': 'profile',
  email: 'account', phone: 'account', password: 'account', delete: 'account', 'delete-verify': 'delete',
  visibility: 'privacy', 'verification-privacy': 'privacy', report: 'safety', 'report-sent': 'safety',
  block: 'safety', blocked: 'safety', contact: 'help',
};
type Screen = SettingsView;
type Plan = 'Monthly' | 'Annual';
type Dialog = 'checkout' | 'restore' | 'billing' | 'store' | 'help';
const plans = [
  { name: 'Monthly', description: 'Billed each month', icon: 'month' },
  { name: 'Annual', description: 'Billed once a year', icon: 'year' },
] as const;
const dialogs: Record<Dialog, string> = {
  checkout: 'Checkout preview', restore: 'Restore purchases', billing: 'Billing and renewal',
  store: 'Subscription settings', help: 'Help & Support',
};

function getScreen(entry?: Screen): Screen {
  if (Platform.OS !== 'web') return entry ?? 'settings';
  const key = new URLSearchParams(window.location.search).get('view') ?? '';
  return Object.prototype.hasOwnProperty.call(titles, key) ? key as Screen : 'settings';
}

function Button({ label, secondary, onPress }: { label: string; secondary?: boolean; onPress: () => void }) {
  return <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [styles.button, secondary && styles.secondary, pressed && styles.pressed]}>
    {!secondary && <LinearGradient colors={['#8034fa', '#5720d3']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />}
    <Text style={[styles.buttonText, secondary && styles.secondaryText]}>{label}</Text>
  </Pressable>;
}

function Row({ label, detail, icon, divided, checked, onPress }: {
  label: string; detail?: string; icon: IconName; divided?: boolean; checked?: boolean; onPress?: () => void;
}) {
  const radio = checked !== undefined;
  const body = <>
    <IconTile name={icon} />
    <View style={styles.copy}><Text style={styles.label}>{label}</Text>{detail && <Text style={styles.body}>{detail}</Text>}</View>
    {radio ? <View style={[styles.radio, checked && styles.radioSelected]}>{checked && <View style={styles.radioDot} />}</View> :
      <Icon name={onPress ? 'chevron' : 'check'} size={18} />}
  </>;
  const layout = [styles.row, divided && styles.divided];
  return onPress ? <Pressable accessibilityRole={radio ? 'radio' : 'button'} accessibilityLabel={radio ? label : undefined}
    accessibilityHint={radio ? detail : undefined} aria-checked={radio ? checked : undefined} accessibilityState={radio ? { checked } : undefined} style={layout} onPress={onPress}>{body}</Pressable> :
    <View style={layout}>{body}</View>;
}

export function SettingsPreview({ navigate, entry }: { navigate: NavigatePreview; entry?: SettingsView }) {
  const scroll = useRef<ScrollView>(null);
  const [screen, setScreen] = useState(() => getScreen(entry));
  const [plan, setPlan] = useState<Plan>();
  const [dialog, setDialog] = useState<Dialog>();
  const [error, setError] = useState(false);
  const landing = screen === 'settings';
  const profile = screen === 'profile';
  const premium = screen === 'premium' || screen === 'plans' || screen === 'manage';

  useEffect(() => {
    if (Platform.OS !== 'web') return;
    const restore = () => { setScreen(getScreen()); setDialog(undefined); setError(false); };
    window.addEventListener('popstate', restore);
    return () => window.removeEventListener('popstate', restore);
  }, []);

  useEffect(() => { scroll.current?.scrollTo({ y: 0, animated: false }); }, [screen]);

  function go(next: Screen) {
    setDialog(undefined);
    setError(false);
    setScreen(next);
    if (Platform.OS === 'web' && next !== screen) window.history.pushState(null, '', '/settings' + (next === 'settings' ? '' : '?view=' + next));
  }

  function back() {
    if (dialog) setDialog(undefined);
    else if (landing) navigate('home');
    else go(backTo[screen] ?? 'settings');
  }

  useEffect(() => {
    if (Platform.OS !== 'android') return;
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => { back(); return true; });
    return () => subscription.remove();
  });

  const hero = screen === 'premium' ? { title: 'Linksay Premium', body: 'Review the plan and what it includes.' } :
    screen === 'plans' ? { title: 'Choose a plan', body: 'Review price and renewal terms before subscribing.' } :
    { title: 'Your subscription', body: 'Manage billing and renewal from your store account.' };
  const dialogBody = dialog === 'checkout' ? (plan ?? 'Monthly') + ' plan selected. Final prices and renewal terms will appear when store checkout is connected.' :
    dialog === 'restore' ? 'Purchase restoration is not connected to a store in this preview.' :
    dialog === 'billing' ? 'Renewal dates, receipts, and payment methods will be available through your store account.' :
    dialog === 'store' ? 'Store subscription management is represented here as a preview.' : 'Help and support is represented here as a preview.';

  return <View style={styles.outer}><View style={styles.shell}>
    <StatusBar barStyle={profile ? 'dark-content' : 'light-content'} />
    <LinearGradient colors={profile ? ['#ece8fa', '#eeedf9'] : ['#393297', '#5c2ed5', '#9149f6']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.headerFill} />
    <SafeAreaView edges={['top', 'bottom']} style={styles.safe}>
      <View style={styles.header}><IconButton label="Go back" icon="back" color={profile ? ink : '#fff'} onPress={back} />
        <Text accessibilityRole="header" style={[styles.headerTitle, profile && styles.headerDark]}>{titles[screen]}</Text><View style={styles.spacer} /></View>
      <ScrollView ref={scroll} style={styles.scroll} contentContainerStyle={styles.content}>
        {!landing && <LinearGradient colors={['#f2ecfa', surface, surface]} locations={[0, 0.43, 1]} style={StyleSheet.absoluteFill} />}
        <SettingsAccount screen={screen} go={go} navigate={navigate} />
        {premium && <View style={styles.hero}>
          <Image source={require('./assets/premium-crown.png')} style={styles.crown} />
          <Text accessibilityRole="header" style={styles.heroTitle}>{hero.title}</Text>
          <Text style={styles.heroBody}>{hero.body}</Text>
        </View>}
        {screen === 'premium' && <>
          <View style={styles.card}>
            <Row label="More room for shared media" icon="gallery" />
            <Row label="Additional chat themes" icon="palette" divided />
            <Row label="Couple features" icon="heart" divided />
          </View>
          <View style={styles.banner}><View style={styles.copy}><Text style={styles.label}>Monthly and annual plans</Text>
            <Text style={styles.body}>Pricing and billing options appear at checkout.</Text></View></View>
          <View style={styles.actions}><Button label="View plans" onPress={() => go('plans')} />
            <Button label="Manage current plan" secondary onPress={() => go('manage')} /></View>
        </>}
        {screen === 'plans' && <>
          <View style={styles.card} accessibilityRole="radiogroup" accessibilityLabel="Billing options">
            {plans.map((item, index) => <Row key={item.name} label={item.name} detail={item.description}
              icon={item.icon} checked={plan === item.name} divided={index > 0} onPress={() => { setPlan(item.name); setError(false); }} />)}
          </View>
          <View style={styles.banner}><Icon name="infoCircle" color={purple} size={21} />
            <View style={styles.copy}><Text style={[styles.label, styles.secondaryText]}>Pricing preview</Text>
              <Text style={[styles.body, styles.secondaryText]}>Final prices appear in the store checkout.</Text></View></View>
          {error && <Text accessibilityLiveRegion="polite" style={styles.error}>Choose Monthly or Annual to continue.</Text>}
          <View style={styles.actions}><Button label="Continue to checkout" onPress={() => plan ? setDialog('checkout') : setError(true)} />
            <Button label="Restore purchases" secondary onPress={() => setDialog('restore')} /></View>
        </>}
        {screen === 'manage' && <>
          <View style={[styles.banner, styles.green]}><Icon name="verified" color="#165c3c" size={21} />
            <View style={styles.copy}><Text style={[styles.label, styles.greenText]}>Premium active</Text>
              <Text style={[styles.body, styles.greenText]}>Monthly plan • Renewal details in your store.</Text></View></View>
          <View style={styles.card}>
            <Row label="Billing and renewal" icon="receipt" onPress={() => setDialog('billing')} />
            <Row label="Restore purchases" icon="undo" divided onPress={() => setDialog('restore')} />
          </View>
          <View style={styles.actions}><Button label="Open subscription settings" onPress={() => setDialog('store')} /></View>
        </>}
      </ScrollView>
      {!profile && screen !== 'verification-privacy' && <View style={styles.footerBacking}><View style={styles.footer}>
        <FooterItem title="Home" icon="home" onPress={() => navigate('home')} />
        <FooterItem title="Partner" icon="heart" onPress={() => navigate('partner')} />
        <FooterItem title="Chats" icon="chat" onPress={() => navigate('chats')} />
        <FooterItem title="Settings" icon="gear" active onPress={() => go('settings')} />
      </View></View>}
    </SafeAreaView>
    <Modal transparent visible={!!dialog} animationType="fade" onRequestClose={() => setDialog(undefined)}>
      <View style={styles.backdrop}><View style={[styles.card, styles.modal]} accessibilityViewIsModal>
        <Text accessibilityRole="header" style={styles.label}>{dialog ? dialogs[dialog] : ''}</Text>
        <Text style={styles.body}>{dialogBody}</Text>
        <Button label="Close" secondary onPress={() => setDialog(undefined)} />
      </View></View>
    </Modal>
  </View></View>;
}

const styles = StyleSheet.create({
  outer: { flex: 1, alignItems: 'center', backgroundColor: '#f5f4f7' },
  shell: { flex: 1, width: '100%', maxWidth: 430, backgroundColor: surface },
  safe: { flex: 1, minHeight: 0 },
  headerFill: { position: 'absolute', top: 0, left: 0, right: 0, height: 125 },
  header: { minHeight: 59, paddingHorizontal: 10, flexDirection: 'row', alignItems: 'center' },
  headerTitle: { flex: 1, fontFamily: bold, fontSize: 21, color: '#fff', textAlign: 'center' },
  headerDark: { color: ink },
  spacer: { width: 42 },
  scroll: { flex: 1, minHeight: 0, backgroundColor: surface },
  content: { flexGrow: 1, paddingHorizontal: 12, paddingTop: 15, paddingBottom: 10, gap: 10 },
  hero: { alignItems: 'center', gap: 9, paddingTop: 9, paddingBottom: 4 },
  crown: { width: 68, height: 68, borderRadius: 23, backgroundColor: '#ffebbc' },
  heroTitle: { fontFamily: bold, fontSize: 26, lineHeight: 31, letterSpacing: -0.8, textAlign: 'center', color: ink },
  heroBody: { fontFamily: regular, fontSize: 14, lineHeight: 19, textAlign: 'center', color: muted, maxWidth: 326 },
  card: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#e4dfe9', borderRadius: 16, paddingHorizontal: 12 },
  row: { minHeight: 49, paddingVertical: 7, flexDirection: 'row', alignItems: 'center', gap: 9 },
  divided: { borderTopWidth: 1, borderTopColor: '#e8e4eb' },
  copy: { flex: 1, minWidth: 0, gap: 3 },
  label: { fontFamily: bold, fontSize: 14, lineHeight: 18, color: ink },
  body: { fontFamily: regular, fontSize: 13, lineHeight: 17, color: muted },
  banner: { flexDirection: 'row', alignItems: 'flex-start', gap: 9, backgroundColor: '#eae1f7', borderRadius: 15, padding: 12 },
  green: { backgroundColor: '#d8f4e3' },
  greenText: { color: '#165c3c' },
  radio: { width: 16, height: 16, borderRadius: 8, borderWidth: 1.5, borderColor: muted, alignItems: 'center', justifyContent: 'center' },
  radioSelected: { borderColor: purple },
  radioDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: purple },
  error: { color: '#a71d4b', fontFamily: regular, fontSize: 13, lineHeight: 17 },
  actions: { marginTop: 'auto', paddingTop: 8, gap: 7 },
  button: { minHeight: 42, borderRadius: 25, paddingHorizontal: 11, paddingVertical: 8, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  secondary: { borderWidth: 1, borderColor: '#a184cc', backgroundColor: '#f2ebfa' },
  buttonText: { position: 'relative', fontFamily: bold, fontSize: 15, lineHeight: 19, color: '#fff', textAlign: 'center' },
  secondaryText: { color: purple },
  pressed: { opacity: 0.67 },
  footerBacking: { backgroundColor: surface },
  footer: { minHeight: 55, backgroundColor: '#fbf9fd', borderTopWidth: 1, borderTopColor: '#eeeaf3', borderTopLeftRadius: 16, borderTopRightRadius: 16, flexDirection: 'row' },
  backdrop: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 20, backgroundColor: '#21153766' },
  modal: { width: '100%', maxWidth: 370, gap: 10, paddingVertical: 15 },
});
