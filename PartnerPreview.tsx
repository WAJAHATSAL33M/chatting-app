import { CoupleSpace } from "./couple/CoupleSpace";
import { useEffect, useState } from 'react';
import { BackHandler, Image, KeyboardAvoidingView, Platform, Pressable, ScrollView, StatusBar, StyleSheet, Text, TextInput, View } from 'react-native';
import type { ReactNode } from 'react';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { readSeparation, resetSeparation } from './SeparationState';
import { Icon } from './AuthIcon';
import type { IconName } from './AuthIcon';
import { Avatar, FooterItem, IconButton, IconTile, portraits } from './InnerPreview';
import { partnerEntryPath } from './PreviewNavigation';
import type { NavigatePreview, PartnerView } from './PreviewNavigation';

const purple = '#5c2bd7';
const ink = '#18152b';
const muted = '#53505d';
const white = '#fff';
const ali = { name: 'Zargham Babar', username: '@zargham_babar', photo: portraits.ali };
const hamna = { name: 'Aqsa Zargham', username: '@aqsa_zargham', photo: portraits.hamna };
const ayesha = { name: 'Aleeza Iqbal', username: '@aleeza_iqbal', photo: portraits.ayesha };
const titles: Record<PartnerView, string> = {
  overview: 'Partner', details: 'My Partner', manage: 'Partner Invitation', invitations: 'Invitations',
  welcome: 'Partner', find: 'Find your partner', send: 'Send invitation', sent: 'Invitation sent',
  received: 'Partner invitation', active: 'Partnership active', declined: 'Invitation declined',
  expired: 'Invitation expired', verification: 'Verification', safety: 'Partnership safety',
};
type Tone = 'purple' | 'green' | 'pink' | 'yellow';
type Tab = 'Received' | 'Sent';
type Demo = { incoming: 'pending' | 'active' | 'declined'; outgoing: 'sample' | 'pending' | 'withdrawn'; left: boolean };
const demoDefault: Demo = { incoming: 'pending', outgoing: 'sample', left: false };
const tones = {
  purple: { backgroundColor: '#eae1f8', color: purple },
  green: { backgroundColor: '#d7f4e4', color: '#1c6547' },
  pink: { backgroundColor: '#f8dce8', color: '#a32752' },
  yellow: { backgroundColor: '#fff0c8', color: '#765510' },
};
const previous: Record<PartnerView, PartnerView> = {
  overview: 'overview', details: 'overview', manage: 'overview', invitations: 'overview',
  welcome: 'overview', find: 'welcome', send: 'find', sent: 'invitations', received: 'invitations',
  active: 'overview', declined: 'invitations', expired: 'invitations', verification: 'overview', safety: 'details',
};

function getRoute(entry?: PartnerView): { view: PartnerView; tab: Tab } {
  if (Platform.OS !== 'web') return { view: entry ?? 'overview', tab: 'Sent' };
  const params = new URLSearchParams(window.location.search);
  const key = params.get('view') ?? '';
  return { view: Object.prototype.hasOwnProperty.call(titles, key) ? key as PartnerView : 'overview',
    tab: params.get('tab') === 'received' ? 'Received' : 'Sent' };
}

function getDemo(): Demo {
  if (Platform.OS === 'web') {
    try {
      const value = JSON.parse(sessionStorage.getItem('linksay-partner-preview') ?? '{}');
      return {
        incoming: value.incoming === 'active' || value.incoming === 'declined' ? value.incoming : 'pending',
        outgoing: value.outgoing === 'pending' || value.outgoing === 'withdrawn' ? value.outgoing : 'sample',
        left: value.left === true,
      };
    } catch { /* The preview also works without session storage. */ }
  }
  return demoDefault;
}

function Pill({ label, tone = 'purple', icon }: { label: string; tone?: Tone; icon?: IconName }) {
  const { backgroundColor, color } = tones[tone];
  return <View style={[styles.pill, { backgroundColor }]}>
    {icon && <Icon name={icon} color={color} size={13} />}
    <Text style={[styles.pillText, { color }]}>{label}</Text>
  </View>;
}

function Action({ label, icon, variant = 'primary', disabled, onPress }: {
  label: string; icon?: IconName; variant?: 'primary' | 'secondary' | 'accept' | 'decline'; disabled?: boolean; onPress: () => void;
}) {
  const filled = variant === 'primary' || variant === 'accept';
  const color = filled ? white : variant === 'decline' ? tones.pink.color : purple;
  return <Pressable accessibilityRole="button" accessibilityState={{ disabled }} disabled={disabled} onPress={onPress}
    style={({ pressed }) => [styles.action, !filled && styles.outline, variant === 'decline' && styles.decline, (disabled || pressed) && styles.faded]}>
    {filled && <LinearGradient colors={variant === 'accept' ? ['#159e59', '#00823b'] : ['#8034fa', '#5720d3']}
      style={StyleSheet.absoluteFill} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} />}
    <View style={styles.actionInner}>
      {!!icon && <Icon name={icon} color={color} size={18} />}
      <Text style={[styles.actionLabel, { color }]}>{label}</Text>
    </View>
  </Pressable>;
}

function Banner({ title, subtitle, icon, tone = 'purple' }: { title: string; subtitle?: string; icon: IconName; tone?: Tone }) {
  const { backgroundColor, color } = tones[tone];
  return <View style={[styles.banner, { backgroundColor }]}>
    <Icon name={icon} color={color} size={21} />
    <View style={styles.copy}><Text style={[styles.label, { color }]}>{title}</Text>
      {subtitle && <Text style={[styles.body, { color }]}>{subtitle}</Text>}
    </View>
  </View>;
}

function Hero({ title, subtitle, icon, tone = 'purple' }: { title: string; subtitle: string; icon?: IconName; tone?: Tone }) {
  return <View style={styles.hero}>
    {!!icon && <View style={[styles.heroIcon, { backgroundColor: tones[tone].backgroundColor }]}><Icon name={icon} color={tones[tone].color} size={34} /></View>}
    <Text accessibilityRole="header" style={styles.heroTitle}>{title}</Text>
    <Text style={styles.heroSubtitle}>{subtitle}</Text>
  </View>;
}

function PersonRow({ person, badge, tone = 'green', subtitle, compact = false, onPress }: {
  person: typeof ali; badge?: string; tone?: Tone; subtitle?: string; compact?: boolean; onPress?: () => void;
}) {
  const children = <>
    <Avatar source={person.photo} size={42} status={person === ali ? undefined : 'online'} />
    <View style={styles.copy}><Text style={styles.label}>{person.name}</Text><Text style={styles.body}>{subtitle ?? person.username}</Text></View>
    {!!badge && <Pill label={badge} tone={tone} />}
  </>;
  const layout = [styles.personRow, !compact && styles.tall];
  return onPress ? <Pressable style={layout} accessibilityRole="button" onPress={onPress}>{children}</Pressable> : <View style={layout}>{children}</View>;
}

function Couple({ detailed = false }: { detailed?: boolean }) {
  function portrait(person: typeof ali) {
    return <View style={styles.portrait}>
      <Avatar source={person.photo} size={detailed ? 88 : 70} status="verified" />
      <Text style={[styles.label, styles.center]}>{person.name}</Text>
      {detailed && <><Text style={styles.small}>{person.username}</Text><Pill label="Verified User" /></>}
    </View>;
  }
  return <LinearGradient colors={['#f3e9fa', '#fff']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0.7 }} style={styles.couple}>
    <View style={styles.coupleRow}>
      {portrait(ali)}
      <View style={[styles.coupleCenter, !detailed && styles.compactCenter]}>
        {detailed ? <><Icon name="heartLink" color="#e82c8a" size={47} fill="#ffd0ed" />
          <Pill label="Verified Couple" tone="green" icon="shield" /><Text style={[styles.small, styles.center]}>Together Since{'\n'}Jan 2025</Text>
        </> : <IconTile name="heart" />}
      </View>
      {portrait(hamna)}
    </View>
    {!detailed && <><Pill label="Verified couple" tone="green" icon="shield" /><Text style={styles.body}>Together since January 2025</Text></>}
  </LinearGradient>;
}

function Card({ children }: { children: ReactNode }) { return <View style={styles.card}>{children}</View>; }

function Menu({ title, subtitle, icon, divided, onPress }: { title: string; subtitle?: string; icon: IconName; divided?: boolean; onPress: () => void }) {
  return <Pressable accessibilityRole="button" onPress={onPress} style={[styles.menu, divided && styles.divided]}>
    <IconTile name={icon} /><View style={styles.copy}><Text style={styles.label}>{title}</Text>{subtitle && <Text style={styles.body}>{subtitle}</Text>}</View>
    <Icon name="chevron" size={15} />
  </Pressable>;
}

function Field({ label, icon, placeholder, value, onChange, onSubmit }: {
  label: string; icon: IconName; placeholder: string; value: string; onChange: (value: string) => void; onSubmit?: () => void;
}) {
  return <View style={styles.fieldGroup}>
    <Text style={styles.label}>{label}</Text>
    <View style={styles.field}><Icon name={icon} size={18} />
      <TextInput accessibilityLabel={label} value={value} onChangeText={onChange} onSubmitEditing={onSubmit}
        placeholder={placeholder} placeholderTextColor={muted} autoCapitalize="none" maxLength={180} style={styles.input} />
    </View>
  </View>;
}

export function PartnerPreview({ entry, navigate }: { entry?: PartnerView; navigate: NavigatePreview }) {
  const [showCoupleSpace, setShowCoupleSpace] = useState(false);
  const [{ view, tab }, setRoute] = useState(() => getRoute(entry));
  const [demo, setDemo] = useState(getDemo);
  const [query, setQuery] = useState(() => getRoute(entry).view === 'find' ? '@aqsa_zargham' : '');
  const [message, setMessage] = useState('');
  const [menu, setMenu] = useState(false);
  const [feedback, setFeedback] = useState('');
  const separation = readSeparation();
  const ended = demo.left || separation.ended;

  useEffect(() => {
    if (Platform.OS !== 'web') return;
    const restore = () => { setRoute(getRoute(entry)); setMenu(false); setFeedback(''); };
    window.addEventListener('popstate', restore);
    return () => window.removeEventListener('popstate', restore);
  }, [entry]);
  useEffect(() => {
    if (Platform.OS === 'web') {
      try { sessionStorage.setItem('linksay-partner-preview', JSON.stringify(demo)); } catch { /* Optional storage. */ }
    }
  }, [demo]);

  function go(next: PartnerView, nextTab: Tab = 'Sent') {
    setMenu(false);
    setFeedback('');
    if (next === 'find' && view !== 'send' && view !== 'manage') setQuery('@aqsa_zargham');
    setRoute({ view: next, tab: nextTab });
    if (Platform.OS === 'web') {
      const path = partnerEntryPath(next) + (next === 'invitations' && nextTab === 'Received' ? '&tab=received' : '');
      if (path !== window.location.pathname + window.location.search) window.history.pushState(null, '', path);
    }
  }

  function back() {
    if (menu) setMenu(false);
    else if (view === 'overview') navigate('home');
    else go(previous[view], view === 'received' || view === 'declined' || view === 'expired' ? 'Received' : 'Sent');
  }

  useEffect(() => {
    if (Platform.OS !== 'android') return;
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => { back(); return true; });
    return () => subscription.remove();
  });

  const match = query.trim().toLowerCase();
  const found = !!match && [hamna.name, hamna.username].some(value => value.toLowerCase().includes(match) || value.toLowerCase().replace('@', '').includes(match));
  const find = () => go('find');
  const received = () => go(demo.incoming === 'active' ? 'active' : demo.incoming === 'declined' ? 'declined' : 'received');
  function resolve(accepted: boolean) {
    if (accepted) resetSeparation();
    setDemo(value => ({ ...value, incoming: accepted ? 'active' : 'declined', left: accepted ? false : value.left }));
    go(accepted ? 'active' : 'declined');
  }
  function send() {
    if (demo.outgoing === 'pending') { go('sent'); return; }
    setDemo(value => ({ ...value, outgoing: 'pending' }));
    go('sent');
  }
  const chat = () => navigate('chats', 'partner');
  const subheading = view === 'details' ? 'Verified & Exclusive Partnership' : view === 'manage' ? 'Build a Verified Relationship' : undefined;

  if (showCoupleSpace) return <SafeAreaView style={{ flex: 1 }}><CoupleSpace onBack={() => setShowCoupleSpace(false)} /></SafeAreaView>;

  return <View style={styles.outer}><KeyboardAvoidingView style={styles.shell} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
    <StatusBar barStyle="light-content" />
    <LinearGradient colors={['#3a329a', '#5b2fd5', '#9148fb']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.headerFill} />
    <SafeAreaView edges={['top', 'bottom']} style={styles.safe}>
      <View style={styles.header}>
        <IconButton label="Go back" icon="back" color={white} onPress={back} />
        <View style={styles.headerCopy}>
          <Text accessibilityRole="header" style={styles.headerTitle}>{titles[view]}</Text>
          {!!subheading && <Text style={styles.headerSubtitle}>{subheading}</Text>}
        </View>
        {view === 'details' ? <IconButton label="Partnership options" icon="more" color={white} onPress={() => setMenu(!menu)} /> :
          view === 'manage' ? <IconButton label="Verification" icon="shield" color={white} onPress={() => navigate('verification')} /> :
          <View style={styles.headerSpacer} />}
      </View>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.content} key={view} keyboardShouldPersistTaps="handled">
        <LinearGradient colors={['#f2ecfa', '#f9f7fc', '#f8f6fb']} style={StyleSheet.absoluteFill} />
        {menu && <Card>
          <Menu title="Partner invitation" icon="mail" onPress={() => go('manage')} />
          <Menu title="Open couple chat" icon="chat" divided onPress={chat} />
          <Menu title="Received separation request" icon="bell" divided onPress={() => navigate('separation', 'received')} />
          {(separation.status === 'expired' || separation.status === 'canceled' || separation.status === 'declined') &&
            <Menu title="Separation result" icon="clock" divided onPress={() => {
              const status = readSeparation().status;
              if (status === 'expired' || status === 'canceled' || status === 'declined') navigate('separation', status);
            }} />}
        </Card>}
        {view === 'overview' && <>
          <Action label="Open Couple Space" onPress={() => setShowCoupleSpace(true)} />
          <Hero title="Your partnership" subtitle="See your status and manage invitations." />
          {ended ? <Banner title="You left this partnership" subtitle="You can review invitations or look for a new partner in this preview." icon="shield" /> : <Couple />}
          <Card>
            <Menu title="My Partner" subtitle="View partnership details" icon="heart" onPress={() => go(ended ? 'welcome' : 'details')} />
            <Menu title="Invitations" subtitle="View sent and received invitations" icon="mail" divided onPress={() => go('invitations')} />
            <Menu title="Verification" subtitle="View identity verification" icon="shield" divided onPress={() => navigate('verification')} />
            <Menu title="Partnership safety" subtitle="Leave now or report an issue" icon="shield" divided onPress={() => navigate('separation', 'safety')} />
          </Card>
        </>}
        {view === 'details' && <>
          {ended ? <Banner title="Partnership ended" subtitle="You left this partnership in the preview." icon="shield" /> : <>
            <Couple detailed />
            <Banner title="Relationship Status · Active" subtitle="You have one verified partner in Linksay." icon="shield" tone="green" />
          </>}
          <Card><View style={styles.detailCard}>
            <View style={styles.inline}><Icon name="people" size={18} color={purple} /><Text style={styles.section}>Partner Verification Details</Text></View>
            <View style={styles.verifyGrid}>
              {(['Identity', 'Phone', 'Email', 'KYC'] as const).map((item, index) => <View key={item} style={[styles.verifyCell, !!index && styles.verifyDivider]}>
                <Icon name={(['identity', 'phone', 'mail', 'shield'] as const)[index]} color={purple} size={20} />
                <Text style={[styles.small, styles.center]}>{item}{'\n'}{item === 'KYC' ? 'Approved' : 'Verified'}</Text>
              </View>)}
            </View>
          </View></Card>
          <Card><View style={styles.detailCard}>
            <View style={styles.inline}><Icon name="chat" size={18} color={purple} /><Text style={styles.section}>Partnership Features</Text></View>
            <View style={styles.featureGrid}>
              {([
                ['chat', 'Unlimited chat with your partner'], ['gallery', 'Share photos and voice messages'],
                ['crown', 'Premium benefits for your couple'], ['lock', 'Private couple conversation'],
              ] as const).map(([icon, label]) => <View style={styles.feature} key={icon}><Icon name={icon} size={20} color={purple} /><Text style={[styles.small, styles.grow]}>{label}</Text></View>)}
            </View>
          </View></Card>
          <Banner title="Important Notice" subtitle="You can add another partner after the current partnership ends." icon="alert" tone="pink" />
          <View style={styles.detailsActions}>
            <Action label={separation.status === 'pending' ? 'View Separation Request' : 'Request Separation'} icon="heartLink" onPress={() => navigate('separation', separation.status === 'pending' ? 'pending' : 'confirm')} disabled={ended} />
            <Action label="Report Issue" icon="shield" variant="secondary" onPress={() => navigate('separation', 'safety')} />
          </View>
        </>}
        {view === 'manage' && <>
          <Card><View style={styles.detailCard}>
            <View style={styles.inline}>
              <Image source={require('./assets/invite-partner.png')} style={styles.inviteImage} />
              <View style={styles.copy}><Text style={styles.section}>Invite Your Partner</Text><Text style={styles.body}>Send a partnership request to someone you trust.</Text></View>
            </View>
            <Field label="Find your partner" icon="person" placeholder="Search by name or @username" value={query} onChange={setQuery} onSubmit={() => go(found ? 'send' : 'find')} />
            <Banner title="One verified partner per person" subtitle="Send a new invitation when your account is eligible." icon="shield" tone="green" />
            <Action label="Send Invitation" icon="send" onPress={() => go(found ? 'send' : 'find')} />
          </View></Card>
          <Card><View style={styles.detailCard}>
            <View style={styles.between}><View style={styles.inline}><Icon name="clock" color={purple} size={17} /><Text style={styles.section}>Your Sent Invitations</Text></View>
              <Pressable accessibilityRole="button" onPress={() => go('invitations')}><Pill label="View All" /></Pressable>
            </View>
            <PersonRow person={demo.outgoing === 'pending' ? hamna : ayesha} badge="Pending" tone="purple" subtitle="Invitation sent · 2 min ago" compact onPress={() => go('invitations')} />
          </View></Card>
          <View style={styles.incoming}>
            <View style={styles.between}><View style={styles.inline}><Icon name="bell" color={purple} size={17} /><Text style={styles.section}>Incoming Invitation</Text></View><Pill label={demo.incoming === 'pending' ? 'Just now' : demo.incoming === 'active' ? 'Accepted' : 'Declined'} tone="pink" /></View>
            <Pressable accessibilityRole="button" onPress={received} style={styles.incomingPerson}>
              <Avatar source={ali.photo} size={70} status="verified" />
              <Text style={styles.label}>Zargham Babar</Text><Text style={styles.body}>wants to be your partner</Text>
            </Pressable>
            <Text style={[styles.quote, styles.center]}>“Let’s build something beautiful together ❤️”</Text>
            {demo.incoming === 'pending' ? <View style={styles.pairActions}>
              <View style={styles.grow}><Action label="Decline" icon="close" variant="decline" onPress={() => resolve(false)} /></View>
              <View style={styles.grow}><Action label="Accept" icon="check" variant="accept" onPress={() => resolve(true)} /></View>
            </View> : <Action label="View invitation" variant="secondary" onPress={received} />}
          </View>
        </>}
        {view === 'invitations' && <>
          <View style={styles.tabs}>{(['Received', 'Sent'] as const).map(item => (
            <Pressable key={item} accessibilityRole="button" accessibilityState={{ selected: item === tab }} onPress={() => go('invitations', item)}
              style={[styles.tab, item === tab && styles.tabActive]}><Text style={[styles.tabText, item === tab && styles.white]}>{item}</Text></Pressable>
          ))}</View>
          {tab === 'Sent' ? demo.outgoing === 'withdrawn' ?
            <Hero title="No sent invitations" subtitle="Invitations you send will appear here." /> :
            <Card><PersonRow person={hamna} compact subtitle="@aqsa_zargham · Just now" badge="Pending" tone="yellow" onPress={() => go('sent')} /></Card> :
            <Card>
              <PersonRow person={ali} compact subtitle="@zargham_babar · Just now" badge={demo.incoming === 'active' ? 'Accepted' : demo.incoming === 'declined' ? 'Declined' : 'Pending'} tone={demo.incoming === 'active' ? 'green' : demo.incoming === 'declined' ? 'pink' : 'yellow'} onPress={received} />
              <Menu title="Expired invitation" subtitle="Past invitation" icon="clock" divided onPress={() => go('expired')} />
            </Card>}
          <View style={styles.actions}><Action label="Find a partner" icon="searchPerson" variant="secondary" onPress={() => go('welcome')} /></View>
        </>}
        {view === 'welcome' && <>
          <Hero icon="brand" title="Invite your partner" subtitle="Send an invitation by name or username." />
          <Banner title="One verified partnership at a time" subtitle="A partnership starts when both accounts are eligible and the recipient accepts." icon="shield" tone="green" />
          <View style={styles.actions}>
            <Action label="Find your partner" onPress={find} />
            <Action label="View invitations" variant="secondary" onPress={() => go('invitations')} />
          </View>
        </>}
        {view === 'find' && <>
          <Field label="Search users" icon="search" placeholder="@aqsa_zargham" value={query} onChange={setQuery} onSubmit={() => found && go('send')} />
          <Text style={styles.section}>Search results</Text>
          {found ? <Card><PersonRow person={hamna} compact badge="Verified" onPress={() => go('send')} /></Card> :
            <Text style={styles.body}>{match ? 'No users found. Try a different name or username.' : 'Search for Aqsa Zargham or @aqsa_zargham.'}</Text>}
          <Banner title="Partner eligibility" subtitle="Both accounts must be verified and available to pair." icon="shield" />
          <View style={styles.actions}><Action label="Continue with Aqsa" disabled={!found} onPress={() => go('send')} /></View>
        </>}
        {view === 'send' && <>
          <Hero icon="send" title="Invite Aqsa" subtitle="Aqsa can accept or decline your request." />
          <Card><PersonRow person={hamna} badge="Verified" /></Card>
          <Field label="Message (optional)" icon="chat" placeholder="I’d like us to pair on Linksay." value={message} onChange={setMessage} />
          <View style={styles.actions}><Action label="Send invitation" onPress={send} /><Action label="Cancel" variant="secondary" onPress={back} /></View>
        </>}
        {view === 'sent' && <>
          <Hero icon="mailCheck" title={demo.outgoing === 'withdrawn' ? 'Invitation withdrawn' : 'Waiting for Aqsa'} subtitle={demo.outgoing === 'withdrawn' ? 'The invitation is no longer pending.' : 'We’ll let you know when Aqsa responds.'} />
          {demo.outgoing !== 'withdrawn' && <Card><PersonRow person={hamna} badge="Pending" tone="yellow" /></Card>}
          {demo.outgoing === 'pending' && !!message.trim() && <Text style={styles.quote}>“{message.trim()}”</Text>}
          <View style={styles.actions}>
            <Action label="View sent invitations" onPress={() => go('invitations')} />
            {demo.outgoing !== 'withdrawn' && <Action label="Withdraw invitation" variant="secondary" onPress={() => {
              setDemo(value => ({ ...value, outgoing: 'withdrawn' })); go('invitations');
            }} />}
          </View>
        </>}
        {view === 'received' && <>
          <Hero icon="brand" title="Zargham sent you an invitation" subtitle="Review the invitation before deciding." />
          <Card><PersonRow person={ali} badge="Verified" /></Card>
          <Text style={styles.quote}>“I’d like us to pair on Linksay.”</Text>
          <Banner title="One active partnership" subtitle="Accepting links your two accounts as verified partners." icon="shield" tone="green" />
          <View style={styles.actions}>
            {demo.incoming === 'pending' ? <>
              <Action label="Accept invitation" icon="check" variant="accept" onPress={() => resolve(true)} />
              <Action label="Decline invitation" icon="close" variant="secondary" onPress={() => resolve(false)} />
            </> : <Action label="View invitation outcome" onPress={received} />}
          </View>
        </>}
        {view === 'active' && <>
          <Hero icon="brand" tone="green" title="You’re verified partners" subtitle="Your partnership with Aqsa is now active." />
          <Couple />
          <View style={styles.actions}><Action label="Go to My Partner" onPress={() => go('details')} /><Action label="Open couple chat" variant="secondary" onPress={chat} /></View>
        </>}
        {view === 'declined' && <>
          <Hero icon="mailDeclined" tone="pink" title="Invitation declined" subtitle="No partnership was created." />
          <View style={styles.actions}><Action label="Back to invitations" onPress={() => go('invitations', 'Received')} /></View>
        </>}
        {view === 'expired' && <>
          <Hero icon="clock" tone="yellow" title="This invitation expired" subtitle="You can send a new invitation if both accounts are eligible." />
          <View style={styles.actions}><Action label="Find your partner" onPress={find} /><Action label="Back to invitations" variant="secondary" onPress={() => go('invitations', 'Received')} /></View>
        </>}
        {view === 'verification' && <>
          <Hero icon="shield" tone="green" title="Identity review complete" subtitle="Identity verification is approved in this preview." />
          <Card><PersonRow person={hamna} badge="Verified" /></Card>
          <View style={styles.actions}><Action label="Back to Partner" onPress={() => go('overview')} /></View>
        </>}
        {view === 'safety' && <>
          <Hero icon="shield" title="Partnership safety" subtitle="Manage your connection and report a concern." />
          <Action label="Open safety tools" onPress={() => navigate('separation', 'safety')} />
        </>}
        {!!feedback && <Text accessibilityLiveRegion="polite" style={styles.body}>{feedback}</Text>}
      </ScrollView>
      {view !== 'details' && <View style={styles.footer}>
        <FooterItem title="Home" icon="home" onPress={() => navigate('home')} />
        <FooterItem title="Partner" icon="heart" active onPress={() => go('overview')} />
        <FooterItem title="Chats" icon="chat" onPress={() => navigate('chats')} />
        <FooterItem title="Settings" icon="gear" onPress={() => navigate('settings')} />
      </View>}
    </SafeAreaView>
  </KeyboardAvoidingView></View>;
}

const bold = 'Inter_700Bold';
const regular = 'Inter_400Regular';
const border = '#e4dfe9';
const pageColor = '#f8f6fb';
const styles = StyleSheet.create({
  outer: { flex: 1, alignItems: 'center', backgroundColor: '#f5f4f7' },
  shell: { flex: 1, width: '100%', maxWidth: 430, backgroundColor: pageColor },
  safe: { flex: 1, minHeight: 0 },
  headerFill: { position: 'absolute', top: 0, left: 0, right: 0, height: 126 },
  header: { minHeight: 52, paddingHorizontal: 9, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  headerCopy: { flex: 1, minWidth: 0, alignItems: 'center', gap: 2 },
  headerTitle: { fontFamily: bold, color: white, fontSize: 20, lineHeight: 24, textAlign: 'center' },
  headerSubtitle: { color: '#f0e5ff', textAlign: 'center', fontFamily: regular, fontSize: 11, lineHeight: 14 },
  headerSpacer: { width: 42 },
  scroll: { flex: 1, minHeight: 0, backgroundColor: pageColor },
  content: { flexGrow: 1, paddingHorizontal: 12, paddingTop: 12, paddingBottom: 10, gap: 10 },
  hero: { alignItems: 'center', gap: 10, paddingTop: 13, paddingBottom: 4 },
  heroIcon: { width: 68, height: 68, borderRadius: 23, alignItems: 'center', justifyContent: 'center' },
  heroTitle: { color: ink, fontFamily: bold, fontSize: 25, lineHeight: 29, letterSpacing: -0.8, textAlign: 'center' },
  heroSubtitle: { color: muted, fontFamily: regular, fontSize: 14, lineHeight: 19, textAlign: 'center', maxWidth: 330 },
  couple: { borderRadius: 15, borderColor: border, borderWidth: 1, paddingHorizontal: 9, paddingVertical: 16, gap: 7, alignItems: 'center' },
  coupleRow: { width: '100%', flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  portrait: { flex: 1, minWidth: 0, gap: 5, alignItems: 'center' },
  coupleCenter: { flex: 1, minWidth: 0, alignItems: 'center', gap: 4 },
  compactCenter: { flex: 0.35, alignSelf: 'flex-start', marginTop: 25 },
  card: { backgroundColor: white, borderWidth: 1, borderColor: border, borderRadius: 15, paddingHorizontal: 12, overflow: 'hidden', boxShadow: '0 1px 3px rgba(33, 20, 71, 0.04)' },
  personRow: { flexDirection: 'row', gap: 9, alignItems: 'center', paddingVertical: 8, minHeight: 56 },
  tall: { minHeight: 80 },
  menu: { flexDirection: 'row', gap: 9, alignItems: 'center', minHeight: 49, paddingVertical: 6 },
  divided: { borderTopWidth: 1, borderTopColor: '#e8e5eb' },
  copy: { flex: 1, minWidth: 0, gap: 3 },
  grow: { flex: 1, minWidth: 0 },
  label: { fontSize: 13, lineHeight: 17, color: ink, fontFamily: bold },
  body: { fontSize: 12, lineHeight: 16, color: muted, fontFamily: regular },
  small: { fontSize: 10, lineHeight: 13, color: muted, fontFamily: regular },
  center: { textAlign: 'center' },
  section: { fontSize: 14, lineHeight: 18, color: ink, fontFamily: bold, flexShrink: 1 },
  pill: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 16, gap: 4, flexShrink: 1 },
  pillText: { fontSize: 10, lineHeight: 14, fontFamily: bold, textAlign: 'center' },
  banner: { borderRadius: 12, paddingHorizontal: 10, paddingVertical: 10, gap: 9, flexDirection: 'row', alignItems: 'flex-start' },
  detailCard: { paddingVertical: 9, gap: 8 },
  inline: { flexDirection: 'row', gap: 7, alignItems: 'center', flexShrink: 1 },
  between: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 7 },
  verifyGrid: { flexDirection: 'row' },
  verifyCell: { flex: 1, alignItems: 'center', paddingHorizontal: 2, gap: 4 },
  verifyDivider: { borderLeftWidth: 1, borderLeftColor: '#e8e5eb' },
  featureGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 6 },
  feature: { width: '49%', padding: 7, borderRadius: 10, flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#eae1f8' },
  inviteImage: { width: 107, height: 74, borderRadius: 11, backgroundColor: '#e9d9f8' },
  incoming: { borderWidth: 1, borderColor: '#efdbe9', backgroundColor: '#f9eefa', borderRadius: 15, gap: 6, padding: 10 },
  incomingPerson: { alignItems: 'center', gap: 4 },
  quote: { backgroundColor: '#ebe3f8', borderRadius: 11, paddingHorizontal: 12, paddingVertical: 11, color: ink, fontFamily: regular, fontSize: 13, lineHeight: 17 },
  fieldGroup: { gap: 5 },
  field: { minHeight: 43, flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: '#f1ebfa', borderRadius: 15, borderColor: border, borderWidth: 1, paddingHorizontal: 12 },
  input: { flex: 1, minWidth: 0, minHeight: 39, color: ink, fontFamily: regular, fontSize: 13, paddingVertical: 6 },
  actions: { marginTop: 'auto', paddingTop: 6, gap: 7 },
  detailsActions: { gap: 7 },
  action: { minHeight: 41, borderRadius: 24, paddingHorizontal: 11, paddingVertical: 7, justifyContent: 'center', alignItems: 'center', overflow: 'hidden' },
  actionInner: { position: 'relative', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7 },
  actionLabel: { fontSize: 14, lineHeight: 17, fontFamily: bold, textAlign: 'center', flexShrink: 1 },
  outline: { backgroundColor: '#f2ebfa', borderWidth: 1, borderColor: '#a88ed2' },
  decline: { backgroundColor: '#fbe1eb', borderColor: '#bf4d73' },
  faded: { opacity: 0.55 },
  pairActions: { flexDirection: 'row', gap: 7 },
  tabs: { flexDirection: 'row', gap: 6 },
  tab: { borderRadius: 18, paddingHorizontal: 11, minHeight: 30, alignItems: 'center', justifyContent: 'center', backgroundColor: '#f0e8f8' },
  tabActive: { backgroundColor: purple },
  tabText: { color: purple, fontSize: 11, fontFamily: bold },
  white: { color: white },
  footer: { minHeight: 55, backgroundColor: '#fbf9fd', borderTopWidth: 1, borderTopColor: '#eeeaf3', flexDirection: 'row', justifyContent: 'space-around' },
});
