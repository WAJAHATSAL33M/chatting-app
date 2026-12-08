import { useEffect, useRef, useState } from 'react';
import { Image, Modal, Platform, Pressable, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Icon } from './AuthIcon';
import type { IconName } from './AuthIcon';
import { Avatar, IconTile, portraits } from './InnerPreview';
import type { NavigatePreview, SettingsView } from './PreviewNavigation';

const ink = '#18152b';
const purple = '#5c2bd7';
const muted = '#514c5c';
const bold = 'Inter_700Bold';
const regular = 'Inter_400Regular';
const sampleCode = '123456';
const initialProfile = { name: 'Zargham Babar', handle: '@zargham_babar', bio: 'Life is better together ❤️', email: 'zargham@example.com', phone: '•••• 78' };
const countries = ['Pakistan +92', 'United Kingdom +44', 'United States +1'] as const;
const visibilityOptions = ['My contacts', 'My partner only', 'Only me'] as const;
const reasons = ['Harassment', 'Impersonation', 'Spam', 'Other'];
const topics = ['Account', 'Identity verification', 'Partnership and separation', 'Subscription', 'Other'];
const people = [
  { name: 'Wajahat Ur Rehman', handle: '@wajahat_ur_rehman', avatar: portraits.usman },
  { name: 'Aleeza Iqbal', handle: '@aleeza_iqbal', avatar: portraits.ayesha },
  { name: 'Mudassir', handle: '@mudassir', avatar: portraits.mudassir },
  { name: 'Namra', handle: '@namra', avatar: portraits.namra },
  { name: 'Huzaifa', handle: '@huzaifa', avatar: portraits.sara },
];
type Visibility = typeof visibilityOptions[number];
type IdentityChange = 'email' | 'phone';
type Dialog = 'country' | 'reason' | 'topic' | 'choose-account' | 'device' | 'policy' | 'verify-contact' | 'support-sent' | 'deleted';

function Action({ label, onPress, variant = 'primary', icon, disabled }: {
  label: string; onPress: () => void; variant?: 'primary' | 'outline' | 'danger'; icon?: IconName; disabled?: boolean;
}) {
  const fill = variant === 'primary';
  const color = fill ? '#fff' : variant === 'danger' ? '#a71d4b' : purple;
  return <Pressable accessibilityRole="button" accessibilityState={{ disabled }} disabled={disabled} onPress={onPress}
    style={({ pressed }) => [style.action, !fill && style.outline, variant === 'danger' && style.danger, (pressed || disabled) && style.dim]}>
    {fill && <LinearGradient colors={['#8034fa', '#5720d3']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />}
    <View style={style.actionContent}>{icon && <Icon name={icon} color={color} size={17} />}<Text style={[style.actionLabel, { color }]}>{label}</Text></View>
  </Pressable>;
}

function Row({ label, detail, icon, divided, onPress, selected, toggle }: {
  label: string; detail?: string; icon: IconName; divided?: boolean; onPress?: () => void;
  selected?: boolean; toggle?: { value: boolean; change: (value: boolean) => void };
}) {
  const body = <>
    <IconTile name={icon} />
    <View style={style.copy}><Text style={style.label}>{label}</Text>{!!detail && <Text style={style.body}>{detail}</Text>}</View>
    {toggle ? <Switch accessibilityLabel={label} value={toggle.value} onValueChange={toggle.change} trackColor={{ true: purple, false: '#d7cce5' }} thumbColor="#fff" /> :
      selected === undefined ? (onPress ? <Icon name="chevron" size={16} /> : null) :
      selected ? <Icon name="check" color={purple} size={17} /> : <View style={style.radio} />}
  </>;
  const styles = [style.row, divided && style.divided];
  return onPress ? <Pressable accessibilityRole={selected === undefined ? 'button' : 'radio'} aria-checked={selected}
    accessibilityState={selected === undefined ? undefined : { checked: selected }} onPress={onPress} style={styles}>{body}</Pressable> :
    <View style={styles}>{body}</View>;
}

function Hero({ title, detail, icon, tone }: { title: string; detail: string; icon: IconName; tone?: 'pink' | 'green' }) {
  const color = tone === 'pink' ? '#a71d4b' : tone === 'green' ? '#165c3c' : purple;
  return <View style={style.hero}>
    <View style={[style.heroTile, tone === 'pink' && style.pink, tone === 'green' && style.green]}><Icon name={icon} color={color} size={29} /></View>
    <Text accessibilityRole="header" style={style.heading}>{title}</Text><Text style={style.heroBody}>{detail}</Text>
  </View>;
}

function Banner({ title, detail, icon, danger }: { title: string; detail: string; icon: IconName; danger?: boolean }) {
  const color = danger ? '#a71d4b' : purple;
  return <View style={[style.banner, danger && style.pink]}><Icon name={icon} color={color} size={20} /><View style={style.copy}>
    <Text style={[style.label, { color }]}>{title}</Text><Text style={[style.body, { color }]}>{detail}</Text></View></View>;
}

function Field({ label, icon, value, placeholder, change, choose, password, readOnly, keyboardType }: {
  label: string; icon: IconName; value: string; placeholder?: string; change?: (value: string) => void; choose?: () => void;
  password?: boolean; readOnly?: boolean; keyboardType?: 'email-address' | 'phone-pad' | 'number-pad';
}) {
  const [show, setShow] = useState(false);
  return <View style={style.fieldGroup}><Text style={style.label}>{label}</Text>
    {choose ? <Pressable accessibilityRole="button" accessibilityLabel={label + ', ' + (value || placeholder)} onPress={choose} style={style.field}>
      <Icon name={icon} size={17} /><Text style={[style.body, style.copy]}>{value || placeholder}</Text><Icon name="down" size={17} />
    </Pressable> : <View style={style.field}><Icon name={icon} size={17} />
      <TextInput accessibilityLabel={label} placeholder={placeholder} placeholderTextColor={muted} value={value} onChangeText={change}
        editable={!readOnly} secureTextEntry={password && !show} autoCapitalize="none" autoCorrect={false}
        keyboardType={keyboardType} maxLength={password ? 128 : 300} style={style.input} />
      {password && <Pressable accessibilityRole="button" accessibilityLabel={(show ? 'Hide ' : 'Show ') + label.toLowerCase()} onPress={() => setShow(!show)} hitSlop={8}><Icon name={show ? 'eyeOff' : 'eye'} size={18} /></Pressable>}
    </View>}
  </View>;
}

export function SettingsAccount({ screen, go, navigate }: { screen: SettingsView; go: (screen: SettingsView) => void; navigate: NavigatePreview }) {
  const [profile, setProfile] = useState(initialProfile);
  const [edit, setEdit] = useState(initialProfile);
  const [photo, setPhoto] = useState('');
  const [photoDraft, setPhotoDraft] = useState('');
  const photos = useRef<string[]>([]);
  const [newContact, setNewContact] = useState('');
  const [country, setCountry] = useState<string>(countries[0]);
  const [passwords, setPasswords] = useState(['', '', '']);
  const [online, setOnline] = useState(true);
  const [receipts, setReceipts] = useState(true);
  const [visibility, setVisibility] = useState<Visibility>('My contacts');
  const [selectedVisibility, setSelectedVisibility] = useState<Visibility>('My contacts');
  const [notifications, setNotifications] = useState([true, true, true, false]);
  const [reportUser, setReportUser] = useState('');
  const [reason, setReason] = useState('');
  const [report, setReport] = useState('');
  const [topic, setTopic] = useState('');
  const [supportEmail, setSupportEmail] = useState(initialProfile.email);
  const [supportMessage, setSupportMessage] = useState('');
  const [target, setTarget] = useState(0);
  const [blocked, setBlocked] = useState<number[]>([]);
  const [confirmation, setConfirmation] = useState('');
  const [code, setCode] = useState('');
  const [changeType, setChangeType] = useState<IdentityChange>('email');
  const [dialog, setDialog] = useState<Dialog>();
  const [feedback, setFeedback] = useState('');

  useEffect(() => () => photos.current.forEach(uri => URL.revokeObjectURL(uri)), []);
  useEffect(() => {
    setFeedback('');
    setDialog(undefined);
    if (screen === 'edit-profile') { setEdit(profile); setPhotoDraft(photo); }
    if (screen === 'visibility') setSelectedVisibility(visibility);
    if (screen === 'email' || screen === 'phone') setNewContact('');
    if (screen === 'password') setPasswords(['', '', '']);
    if (screen === 'delete') setConfirmation('');
    if (screen === 'delete-verify') setCode('');
  }, [screen]);

  function choosePhoto() {
    if (Platform.OS !== 'web') { setFeedback('Photo selection is available in the web preview.'); return; }
    const picker = document.createElement('input');
    picker.type = 'file';
    picker.accept = 'image/*';
    picker.addEventListener('change', () => {
      const file = picker.files?.[0];
      if (!file?.type.startsWith('image/')) return;
      const uri = URL.createObjectURL(file);
      photos.current.push(uri);
      setPhotoDraft(uri);
    }, { once: true });
    picker.click();
  }

  function requestCode(type: IdentityChange) {
    const valid = type === 'email' ? /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(newContact.trim()) : /^\d{7,15}$/.test(newContact.replace(/[\s()-]/g, ''));
    if (!valid) { setFeedback(type === 'email' ? 'Enter a valid email address.' : 'Enter a valid phone number.'); return; }
    setFeedback('');
    setCode('');
    setChangeType(type);
    setDialog('verify-contact');
  }

  const selectedPerson = people[target];
  const profileLinks = [
    ['Account Settings', 'account', 'gear'], ['Privacy Settings', 'privacy', 'lock'], ['Notifications', 'notification-settings', 'bell'],
    ['Report User', 'report', 'flag'], ['Block User', 'block', 'block'], ['Delete Account', 'delete', 'trash'],
  ] as const;
  const sampleAvatar = photo ? { uri: photo } : portraits.ali;

  return <>
    {screen === 'settings' && <>
      <Pressable accessibilityRole="button" style={[style.card, style.personRow]} onPress={() => go('profile')}>
        <Avatar source={sampleAvatar} size={42} status="verified" /><View style={style.copy}><Text style={style.label}>{profile.name}</Text><Text style={style.body}>View your profile</Text></View><Icon name="chevron" size={16} />
      </Pressable>
      <Text style={style.section}>Your preferences</Text>
      <View style={style.card}>
        <Row label="Account" icon="person" onPress={() => go('account')} />
        <Row label="Privacy" icon="lock" divided onPress={() => go('privacy')} />
        <Row label="Notifications" icon="bell" divided onPress={() => go('notification-settings')} />
        <Row label="Premium" icon="crown" divided onPress={() => go('premium')} />
      </View>
      <Text style={style.section}>Support and safety</Text>
      <View style={style.card}><Row label="Safety tools" icon="plainShield" onPress={() => go('safety')} />
        <Row label="Help and support" icon="support" divided onPress={() => go('help')} /></View>
      <View style={style.actions}><Action label="Log out" icon="logout" variant="outline" onPress={() => go('logout')} /></View>
    </>}
    {screen === 'profile' && <>
      <View style={style.profileHero}>
        <Image source={require('./assets/settings-profile-cover.png')} style={style.cover} />
        <Avatar source={sampleAvatar} size={71} status="verified" />
        <Text accessibilityRole="header" style={style.heading}>{profile.name}</Text><Text style={style.body}>{profile.handle}</Text>
        {!!profile.bio && <Text style={style.profileBio}>{profile.bio}</Text>}
        <Pressable accessibilityRole="button" accessibilityLabel="Edit profile" style={style.editIcon} onPress={() => go('edit-profile')}><Icon name="pencil" color={purple} size={20} /></Pressable>
      </View>
      <View style={[style.card, style.metrics]}>{([['chat', '120', 'Messages'], ['month', 'Joined', 'Jan 2025']] as const).map(([icon, label, detail]) =>
        <View style={style.metric} key={label}><Icon name={icon} size={17} color={purple} /><Text style={style.label}>{label}</Text><Text style={style.body}>{detail}</Text></View>)}</View>
      <View style={style.partnerCard}><Avatar source={portraits.hamna} size={40} status="verified" /><View style={style.copy}><Text style={style.label}>My Partner · Aqsa Zargham</Text><Text style={style.body}>Together since Jan 2025</Text></View>
        <Pressable accessibilityRole="button" onPress={() => navigate('partner', 'details')}><Text style={style.verified}>Verified Couple</Text></Pressable></View>
      <View style={style.profileVerification}><Row label="Verification Status" detail="Identity, phone and email verified" icon="shield" onPress={() => navigate('verification', 'approved')} /></View>
      <View style={style.card}>{profileLinks.map(([label, route, icon], index) => <Row key={route} label={label} icon={icon} divided={index > 0} onPress={() => go(route)} />)}</View>
      <Action label="Log Out" icon="logout" variant="outline" onPress={() => go('logout')} />
    </>}
    {screen === 'edit-profile' && <>
      <View style={style.profileHero}><Avatar source={photoDraft ? { uri: photoDraft } : portraits.ali} size={71} status="verified" />
        <Pressable accessibilityRole="button" onPress={choosePhoto}><Text style={[style.label, style.purple]}>Change profile photo</Text></Pressable></View>
      <Field label="Display name" icon="person" value={edit.name} change={name => setEdit({ ...edit, name })} />
      <Field label="Username" icon="at" value={edit.handle} change={handle => setEdit({ ...edit, handle })} />
      <Field label="Bio" icon="chat" value={edit.bio} change={bio => setEdit({ ...edit, bio })} />
      <View style={style.actions}><Action label="Save changes" onPress={() => {
        const handle = edit.handle.trim().replace(/^@/, '');
        if (!edit.name.trim() || !/^[a-z\d_]{3,24}$/i.test(handle)) { setFeedback('Enter a display name and a valid username.'); return; }
        setProfile({ ...edit, name: edit.name.trim(), handle: '@' + handle });
        setPhoto(photoDraft);
        go('profile');
      }} /></View>
    </>}
    {screen === 'account' && <>
      <View style={style.card}>
        <Row label="Edit profile" icon="pencil" onPress={() => go('edit-profile')} />
        <Row label="Email address" detail={profile.email} icon="mail" divided onPress={() => go('email')} />
        <Row label="Phone number" detail={'Ending in ' + profile.phone.slice(-2)} icon="phone" divided onPress={() => go('phone')} />
        <Row label="Change password" icon="lock" divided onPress={() => go('password')} />
        <Row label="Identity verification" icon="shield" divided onPress={() => navigate('verification')} />
      </View>
      <Text style={style.section}>Account actions</Text>
      <View style={style.card}><Row label="Delete account" detail="Review what will be deleted" icon="trash" onPress={() => go('delete')} /></View>
    </>}
    {screen === 'email' && <>
      <Hero title="Update your email" detail="We’ll ask you to verify the new address." icon="mail" />
      <Field label="Current email" icon="mail" value={profile.email} readOnly />
      <Field label="New email" icon="mail" placeholder="Enter your new address" value={newContact} change={setNewContact} keyboardType="email-address" />
      <View style={style.actions}><Action label="Send verification code" onPress={() => requestCode('email')} /></View>
    </>}
    {screen === 'phone' && <>
      <Hero title="Update your phone" detail="We’ll send a code to verify the new number in this preview." icon="phone" />
      <Field label="Country code" icon="globe" value={country} choose={() => setDialog('country')} />
      <Field label="New phone number" icon="phone" placeholder="Enter your new number" value={newContact} change={setNewContact} keyboardType="phone-pad" />
      <View style={style.actions}><Action label="Send verification code" onPress={() => requestCode('phone')} /></View>
    </>}
    {screen === 'password' && <>
      {(['Current password', 'New password', 'Confirm new password'] as const).map((label, index) =>
        <Field key={label} label={label} icon="lock" password value={passwords[index]} placeholder={['Enter your password', 'Enter a new password', 'Enter it again'][index]}
          change={value => setPasswords(old => old.map((item, i) => i === index ? value : item))} />)}
      <View style={style.actions}><Action label="Update password" onPress={() => {
        if (!passwords[0] || passwords[1].length < 8 || passwords[1] !== passwords[2]) { setFeedback('Enter your current password and match a new password of at least 8 characters.'); return; }
        setPasswords(['', '', '']);
        setFeedback('Password update simulated.');
      }} /></View>
    </>}
    {screen === 'privacy' && <>
      <Text style={style.section}>Presence and activity</Text><View style={style.card}>
        <Row label="Show online status" detail="Let contacts see when you’re active" icon="eye" toggle={{ value: online, change: setOnline }} />
        <Row label="Read receipts" detail="Show when you read a message" icon="reads" divided toggle={{ value: receipts, change: setReceipts }} />
      </View>
      <Text style={style.section}>Visibility</Text><View style={style.card}>
        <Row label="Profile photo visibility" detail={visibility === 'My contacts' ? 'Contacts' : visibility} icon="photo" onPress={() => go('visibility')} />
        <Row label="Blocked accounts" icon="plainShield" divided onPress={() => go('blocked')} />
        <Row label="Verification privacy" icon="fileText" divided onPress={() => go('verification-privacy')} />
      </View>
    </>}
    {screen === 'visibility' && <>
      <Hero title="Who can see your photo?" detail="Choose the audience for your profile photo." icon="photo" />
      <View style={style.card} accessibilityRole="radiogroup" accessibilityLabel="Profile photo audience">{visibilityOptions.map((label, index) =>
        <Row key={label} label={label} icon={(['people', 'heart', 'lock'] as const)[index]} selected={selectedVisibility === label} divided={index > 0} onPress={() => setSelectedVisibility(label)} />)}</View>
      <View style={style.actions}><Action label="Save preference" onPress={() => { setVisibility(selectedVisibility); go('privacy'); }} /></View>
    </>}
    {screen === 'verification-privacy' && <>
      <Hero title="Verification information" detail="Review what is requested before starting identity verification." icon="shield" />
      <View style={style.card}>
        <Row label="What is collected" detail="Government ID, selfie, and face check" icon="identity" />
        <Row label="What your partner sees" detail="Your verification status" icon="eye" divided />
        <Row label="Privacy policy" detail="Read the data use and retention terms" icon="fileText" divided onPress={() => setDialog('policy')} />
      </View>
      <View style={style.actions}><Action label="Back to privacy" variant="outline" onPress={() => go('privacy')} /></View>
    </>}
    {screen === 'notification-settings' && <>
      <Text style={style.section}>Push notifications</Text>
      <View style={style.card}>{([
        ['Messages', 'New messages and replies', 'chat'], ['Partner updates', 'Invitations and status changes', 'heart'],
        ['Verification updates', 'Review and status changes', 'shield'], ['Offers and updates', '', 'crown'],
      ] as const).map(([label, detail, icon], index) => <Row key={label} label={label} detail={detail} icon={icon} divided={index > 0}
        toggle={{ value: notifications[index], change: value => setNotifications(old => old.map((item, i) => i === index ? value : item)) }} />)}</View>
      <Text style={style.section}>On this device</Text><View style={style.card}>
        <Row label="Device notification settings" icon="bell" onPress={() => setDialog('device')} />
      </View>
    </>}
    {screen === 'safety' && <>
      <Hero title="Manage your safety" detail="Find controls for unwanted contact and account issues." icon="plainShield" />
      <View style={style.card}>
        <Row label="Report a user" icon="flag" onPress={() => go('report')} />
        <Row label="Block a user" icon="block" divided onPress={() => setDialog('choose-account')} />
        <Row label="Blocked accounts" icon="list" divided onPress={() => go('blocked')} />
        <Row label="Get help" icon="support" divided onPress={() => go('help')} />
      </View>
    </>}
    {screen === 'report' && <>
      <Field label="User" icon="person" value={reportUser} placeholder="@username" change={setReportUser} />
      <Field label="Reason" icon="flag" value={reason} placeholder="Choose a reason" choose={() => setDialog('reason')} />
      <Field label="Details (optional)" icon="chat" value={report} placeholder="Tell us what happened" change={setReport} />
      <Banner title="Report visibility" detail="Reports are represented locally in this preview." icon="infoCircle" />
      <View style={style.actions}><Action label="Submit report" onPress={() => {
        if (!reportUser.trim() || !reason) { setFeedback('Enter a username and choose a reason.'); return; }
        setReportUser(''); setReason(''); setReport(''); go('report-sent');
      }} /></View>
    </>}
    {screen === 'report-sent' && <>
      <Hero title="Report submitted" detail="Your sample report is ready for review in this preview." icon="flag" tone="green" />
      <View style={style.actions}><Action label="Back to safety tools" onPress={() => go('safety')} /></View>
    </>}
    {screen === 'block' && <>
      <Hero title="Block this account?" detail="This account won’t be able to start a conversation with you in this preview." icon="block" tone="pink" />
      <View style={[style.card, style.personRow]}><Avatar source={selectedPerson.avatar} size={42} /><View style={style.copy}><Text style={style.label}>{selectedPerson.name}</Text><Text style={style.body}>{selectedPerson.handle}</Text></View></View>
      <View style={style.actions}><Action label="Block account" variant="danger" onPress={() => {
        setBlocked(old => old.includes(target) ? old : [...old, target]); go('blocked');
      }} /><Action label="Cancel" variant="outline" onPress={() => go('safety')} /></View>
    </>}
    {screen === 'blocked' && <>
      {blocked.length ? <View style={style.card}>{blocked.map(index => <View style={style.personRow} key={index}>
        <Avatar source={people[index].avatar} size={42} /><View style={style.copy}><Text style={style.label}>{people[index].name}</Text><Text style={style.body}>{people[index].handle}</Text></View>
        <Pressable accessibilityRole="button" accessibilityLabel={'Unblock ' + people[index].name} onPress={() => setBlocked(old => old.filter(item => item !== index))}><Text style={style.profileBio}>Unblock</Text></Pressable>
      </View>)}</View> : <Text style={style.body}>No blocked accounts in this preview.</Text>}
      <View style={style.actions}><Action label="Find an account" variant="outline" icon="search" onPress={() => setDialog('choose-account')} /></View>
    </>}
    {screen === 'delete' && <>
      <Hero title="Delete your account?" detail="Review the impact on your profile, conversations, and partnership before confirming." icon="trash" tone="pink" />
      <Banner title="Account deletion" detail="You’ll need to verify your identity before continuing." icon="lock" danger />
      <Field label="Confirmation" icon="check" placeholder="Type DELETE to continue" value={confirmation} change={setConfirmation} />
      <View style={style.actions}><Action label="Continue to verification" variant="danger" disabled={confirmation.trim() !== 'DELETE'} onPress={() => go('delete-verify')} />
        <Action label="Keep account" variant="outline" onPress={() => go('account')} /></View>
    </>}
    {screen === 'delete-verify' && <>
      <Hero title="Verify it’s you" detail="Enter the sample code 123456 to continue this deletion preview." icon="lock" tone="pink" />
      <View style={style.codeRow}>{Array.from({ length: 6 }, (_, i) => <View key={i} style={style.codeCell}><Text style={style.label}>{code[i] || '–'}</Text></View>)}
        <TextInput accessibilityLabel="Deletion verification code" value={code} onChangeText={value => setCode(value.replace(/\D/g, '').slice(0, 6))}
          keyboardType="number-pad" style={style.codeInput} />
      </View>
      <View style={style.actions}><Action label="Delete my account" variant="danger" disabled={code.length !== 6} onPress={() => {
        if (code !== sampleCode) { setFeedback('Enter the sample code 123456.'); return; }
        setDialog('deleted');
      }} /><Action label="Keep account" variant="outline" onPress={() => go('account')} /></View>
    </>}
    {screen === 'logout' && <>
      <Hero title="Log out of Linksay?" detail="You can sign back in on this device." icon="logout" />
      <View style={style.actions}><Action label="Log out" onPress={() => navigate('signup')} /><Action label="Stay signed in" variant="outline" onPress={() => go('settings')} /></View>
    </>}
    {screen === 'help' && <>
      <Hero title="How can we help?" detail="Choose a topic or send a message to support." icon="support" />
      <View style={style.card}>
        <Row label="Identity verification help" icon="shield" onPress={() => navigate('verification')} />
        <Row label="Partnership and separation" icon="heart" divided onPress={() => navigate('separation', 'safety')} />
        <Row label="Subscription help" icon="crown" divided onPress={() => go('manage')} />
        <Row label="Contact support" icon="chat" divided onPress={() => go('contact')} />
      </View>
    </>}
    {screen === 'contact' && <>
      <Field label="Topic" icon="support" value={topic} placeholder="Choose a topic" choose={() => setDialog('topic')} />
      <Field label="Email" icon="mail" value={supportEmail} change={setSupportEmail} keyboardType="email-address" />
      <Field label="Message" icon="chat" value={supportMessage} placeholder="Describe what happened" change={setSupportMessage} />
      <View style={style.actions}><Action label="Send to support" onPress={() => {
        if (!topic || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(supportEmail.trim()) || !supportMessage.trim()) { setFeedback('Choose a topic and enter a valid email and message.'); return; }
        setSupportMessage(''); setDialog('support-sent');
      }} /></View>
    </>}
    {!!feedback && <Text style={style.feedback} accessibilityLiveRegion="polite">{feedback}</Text>}
    <Modal transparent visible={!!dialog} animationType="fade" onRequestClose={() => setDialog(undefined)}>
      <View style={style.backdrop}><View style={[style.card, style.modal]} accessibilityViewIsModal>
        {dialog === 'verify-contact' && <>
          <Text accessibilityRole="header" style={style.section}>Verify your {changeType}</Text>
          <Text style={style.body}>Use the sample code 123456. This preview does not send messages.</Text>
          <Field label="Verification code" icon="lock" value={code} change={value => setCode(value.replace(/\D/g, '').slice(0, 6))} keyboardType="number-pad" />
          <Action label="Verify code" disabled={code !== sampleCode} onPress={() => {
            setProfile(old => ({ ...old, [changeType]: changeType === 'email' ? newContact.trim() : country.split(' ').at(-1) + ' ' + newContact.trim() }));
            setDialog(undefined); setNewContact(''); go('account');
          }} />
        </>}
        {(dialog === 'country' || dialog === 'reason' || dialog === 'topic') && (dialog === 'country' ? countries : dialog === 'reason' ? reasons : topics).map((item, index) =>
          <Row key={item} label={item} icon={dialog === 'country' ? 'globe' : dialog === 'reason' ? 'flag' : 'support'} divided={index > 0} onPress={() => {
            if (dialog === 'country') setCountry(item);
            if (dialog === 'reason') setReason(item);
            if (dialog === 'topic') setTopic(item);
            setDialog(undefined);
          }} />)}
        {dialog === 'choose-account' && <><Text accessibilityRole="header" style={style.section}>Find an account</Text>{people.map((person, index) =>
          <Row key={person.handle} label={person.name} detail={person.handle} icon="person" divided={index > 0} onPress={() => { setTarget(index); setDialog(undefined); go('block'); }} />)}</>}
        {dialog === 'device' && <Text style={style.body}>Manage notification permissions from your device. This web preview does not request them.</Text>}
        {dialog === 'policy' && <Text style={style.body}>The verification preview uses fictional samples and does not collect identity documents or camera captures.</Text>}
        {dialog === 'support-sent' && <Text style={style.body}>Your sample support message was recorded in this preview.</Text>}
        {dialog === 'deleted' && <>
          <Text accessibilityRole="header" style={style.section}>Account deletion simulated</Text>
          <Text style={style.body}>No real account or messages were deleted.</Text>
          <Action label="Back to sign up" onPress={() => navigate('signup')} />
        </>}
        <Action label="Close" variant="outline" onPress={() => setDialog(undefined)} />
      </View></View>
    </Modal>
  </>;
}

const style = StyleSheet.create({
  card: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#e4dfe9', borderRadius: 15, paddingHorizontal: 12 },
  row: { minHeight: 49, flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 7 },
  divided: { borderTopColor: '#e8e3ed', borderTopWidth: 1 },
  copy: { flex: 1, minWidth: 0, gap: 2 },
  section: { fontFamily: bold, fontSize: 15, lineHeight: 19, color: ink },
  label: { fontFamily: bold, fontSize: 13, lineHeight: 17, color: ink },
  body: { fontFamily: regular, fontSize: 12, lineHeight: 16, color: muted },
  hero: { alignItems: 'center', paddingTop: 8, paddingBottom: 5, gap: 9 },
  heroTile: { width: 65, height: 65, borderRadius: 22, backgroundColor: '#eae1f8', alignItems: 'center', justifyContent: 'center' },
  heading: { fontFamily: bold, fontSize: 25, lineHeight: 29, color: ink, letterSpacing: -0.65, textAlign: 'center' },
  heroBody: { fontFamily: regular, fontSize: 14, lineHeight: 19, color: muted, textAlign: 'center', maxWidth: 325 },
  fieldGroup: { gap: 5 },
  field: { minHeight: 43, borderRadius: 14, backgroundColor: '#f2ebfa', borderColor: '#e4ddea', borderWidth: 1, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 11, gap: 8 },
  input: { flex: 1, minWidth: 0, minHeight: 40, color: ink, fontFamily: regular, fontSize: 14, paddingVertical: 6 },
  banner: { borderRadius: 13, padding: 11, backgroundColor: '#ebe1f8', flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  pink: { backgroundColor: '#f9dfe9' },
  green: { backgroundColor: '#d8f4e3' },
  actions: { marginTop: 'auto', paddingTop: 7, gap: 7 },
  action: { minHeight: 42, borderRadius: 24, paddingHorizontal: 12, paddingVertical: 7, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  actionContent: { position: 'relative', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  actionLabel: { flexShrink: 1, fontFamily: bold, fontSize: 14, lineHeight: 18, textAlign: 'center' },
  outline: { borderWidth: 1, borderColor: '#a384cc', backgroundColor: '#f3ecfa' },
  danger: { borderColor: '#b92554', backgroundColor: '#f9dfe9' },
  dim: { opacity: 0.58 },
  personRow: { minHeight: 62, paddingVertical: 8, paddingHorizontal: 10, flexDirection: 'row', alignItems: 'center', gap: 8 },
  radio: { width: 15, height: 15, borderWidth: 1.5, borderColor: muted, borderRadius: 8 },
  profileHero: { position: 'relative', alignItems: 'center', paddingTop: 7, gap: 4, minHeight: 117 },
  cover: { position: 'absolute', top: -15, left: -12, right: -12, width: '110%', height: 111, opacity: 0.8 },
  profileBio: { color: purple, backgroundColor: '#ebe3f8', borderRadius: 10, paddingHorizontal: 8, paddingVertical: 3, fontFamily: bold, fontSize: 10 },
  editIcon: { position: 'absolute', right: 8, top: 8, padding: 8 },
  metrics: { flexDirection: 'row', paddingVertical: 7 },
  metric: { flex: 1, alignItems: 'center', gap: 2 },
  partnerCard: { minHeight: 50, borderRadius: 13, backgroundColor: '#fae9f5', padding: 8, flexDirection: 'row', alignItems: 'center', gap: 6 },
  verified: { borderRadius: 12, paddingHorizontal: 7, paddingVertical: 4, backgroundColor: '#d8f4e3', color: '#165c3c', fontSize: 10, fontFamily: bold },
  profileVerification: { backgroundColor: '#ebe1f8', borderRadius: 13, paddingHorizontal: 9 },
  purple: { color: purple },
  codeRow: { position: 'relative', flexDirection: 'row', gap: 6 },
  codeCell: { flex: 1, minWidth: 0, height: 41, borderRadius: 10, backgroundColor: '#fff', borderWidth: 1, borderColor: '#e4ddea', alignItems: 'center', justifyContent: 'center' },
  codeInput: { ...StyleSheet.absoluteFillObject, opacity: 0 },
  feedback: { color: '#812050', fontFamily: regular, fontSize: 13, lineHeight: 17 },
  backdrop: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 20, backgroundColor: '#21153766' },
  modal: { width: '100%', maxWidth: 370, gap: 8, paddingVertical: 15 },
});
