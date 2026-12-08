import { useEffect, useRef, useState } from 'react';
import { BackHandler, Image, KeyboardAvoidingView, Platform, Pressable, ScrollView, StatusBar, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { readSeparation } from './SeparationState';
import { Icon } from './AuthIcon';
import type { IconName } from './AuthIcon';
import { Avatar, FooterItem, GradientButton, IconButton, IconTile, portraits } from './InnerPreview';
import { chatEntryPath } from './PreviewNavigation';
import type { NavigatePreview, OpenChat } from './PreviewNavigation';

const purple = '#5c2bd7';
const ink = '#18152b';
const muted = '#53505d';
const contacts = {
  partner: { name: 'Aqsa Zargham', title: 'Zargham & Aqsa', username: '@aqsa_zargham', photo: portraits.hamna, latest: 'See you at 8? 💜', unread: 1 },
  ayesha: { name: 'Aleeza Iqbal', title: 'Aleeza Iqbal', username: '@aleeza_iqbal', photo: portraits.ayesha, latest: 'Thanks for letting me know.', unread: 2 },
  usman: { name: 'Wajahat Ur Rehman', title: 'Wajahat Ur Rehman', username: '@wajahat_ur_rehman', photo: portraits.usman, latest: 'See you tomorrow.', unread: 0 },
  mudassir: { name: 'Mudassir', title: 'Mudassir', username: '@mudassir', photo: portraits.mudassir, latest: 'See you soon.', unread: 0 },
  namra: { name: 'Namra', title: 'Namra', username: '@namra', photo: portraits.namra, latest: 'Thanks for the update.', unread: 0 },
  sara: { name: 'Huzaifa', title: 'Huzaifa', username: '@huzaifa', photo: portraits.sara, latest: 'That sounds great.', unread: 0 },
};
type ContactId = keyof typeof contacts;
type ViewName = 'inbox' | 'contacts' | 'new' | 'thread' | 'share' | 'photo' | 'record' | 'review' | 'info' | 'system' | 'shared';
type Filter = 'All' | 'Unread' | 'Archived';
type Route = { view: ViewName; contact: ContactId; filter: Filter; query: string; offline: boolean; archived: boolean; from: 'inbox' | 'contacts' | 'new' };
type Message = { id: string; text: string; time: string; mine?: boolean; photo?: string; seconds?: number; audio?: string; queued?: boolean };

const ids = Object.keys(contacts) as ContactId[];
const views: ViewName[] = ['inbox', 'contacts', 'new', 'thread', 'share', 'photo', 'record', 'review', 'info', 'system', 'shared'];
const initialMessages: Record<ContactId, Message[]> = {
  partner: [
    { id: 'p1', text: 'Did you get a chance to check the weekend plans?', time: '7:58 PM' },
    { id: 'p2', text: 'Yes, dinner at 8 works for me 💜', time: '8:04 PM', mine: true },
    { id: 'p3', text: '', seconds: 12, time: '8:05 PM' },
    { id: 'p4', text: 'I’ll meet you there.', time: '8:07 PM', mine: true },
  ],
  ayesha: [
    { id: 'a1', text: 'Are you both joining tomorrow?', time: '4:17 PM' },
    { id: 'a2', text: 'Aqsa and I will be there.', time: '4:20 PM', mine: true },
    { id: 'a3', text: 'Thanks for letting me know.', time: '4:23 PM' },
  ],
  usman: [{ id: 'u1', text: 'See you tomorrow.', time: '9:14 PM' }],
  mudassir: [{ id: 'm1', text: contacts.mudassir.latest, time: '6:30 PM' }],
  namra: [{ id: 'n1', text: contacts.namra.latest, time: '7:15 PM' }],
  sara: [{ id: 's1', text: 'That sounds great.', time: '8:22 PM' }],
};
const base: Route = { view: 'inbox', contact: 'partner', filter: 'All', query: '', offline: false, archived: false, from: 'inbox' };

function readRoute(entry?: OpenChat): Route {
  const path = Platform.OS === 'web' ? window.location.search : chatEntryPath(entry).split('?')[1] ?? '';
  const query = new URLSearchParams(path);
  const view = views.find(name => name === query.get('view')) ?? 'inbox';
  const contact = ids.find(id => id === query.get('contact')) ?? 'partner';
  const filter = query.get('filter');
  const from = query.get('from');
  return { view, contact, filter: filter === 'Unread' || filter === 'Archived' ? filter : 'All',
    query: query.get('q') ?? '', offline: query.get('offline') === '1', archived: query.get('archived') === '1',
    from: from === 'contacts' || from === 'new' ? from : 'inbox' };
}

function routePath(route: Route) {
  const params = new URLSearchParams();
  if (route.view !== 'inbox') params.set('view', route.view);
  if (route.contact !== 'partner' || route.view === 'thread') params.set('contact', route.contact);
  if (route.filter !== 'All') params.set('filter', route.filter);
  if (route.query) params.set('q', route.query);
  if (route.offline) params.set('offline', '1');
  if (route.archived) params.set('archived', '1');
  if (route.from !== 'inbox') params.set('from', route.from);
  return '/chats' + (params.size ? '?' + params.toString() : '');
}

const bars = [5, 12, 20, 7, 12, 16, 6, 12, 13, 19, 6];
const durationLabel = (seconds: number) => Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');

function Wave({ progress = 0 }: { progress?: number }) {
  return <View style={style.wave} accessible={false}>{bars.map((height, index) =>
    <View key={index} style={[style.bar, { height, opacity: progress && index / bars.length > progress ? 0.38 : 1 }]} />
  )}</View>;
}

function Voice({ seconds, uri }: { seconds: number; uri?: string }) {
  const [elapsed, setElapsed] = useState(0);
  const [playing, setPlaying] = useState(false);
  const player = useRef<HTMLAudioElement | null>(null);
  useEffect(() => {
    if (!playing) return;
    const timer = setInterval(() => setElapsed(previous => {
      if (previous + 1 <= seconds) return previous + 1;
      return previous;
    }), 1000);
    return () => clearInterval(timer);
  }, [playing, seconds]);
  useEffect(() => {
    if (elapsed >= seconds) {
      setPlaying(false);
      setElapsed(0);
    }
  }, [elapsed, seconds]);
  useEffect(() => () => player.current?.pause(), []);

  async function toggle() {
    if (playing) {
      player.current?.pause();
      setPlaying(false);
      return;
    }
    if (Platform.OS === 'web' && uri) {
      player.current ??= new Audio(uri);
      try { await player.current.play(); } catch { return; }
    }
    setPlaying(true);
  }

  return <View style={style.voice}>
    <Pressable accessibilityRole="button" accessibilityLabel={playing ? 'Pause voice message' : 'Play voice message'} onPress={toggle} hitSlop={6}>
      <Icon name={playing ? 'pause' : 'play'} color={ink} size={22} />
    </Pressable>
    <Wave progress={playing ? elapsed / seconds : 0} />
    <Text style={style.small}>{durationLabel(playing ? seconds - elapsed : seconds)}</Text>
  </View>;
}

function Secondary({ label, icon, onPress }: { label: string; icon?: IconName; onPress: () => void }) {
  return <Pressable accessibilityRole="button" onPress={onPress} style={style.secondary}>
    {icon && <Icon name={icon} color={purple} size={18} />}
    <Text style={style.actionLabel}>{label}</Text>
  </Pressable>;
}

function Primary({ label, icon, onPress }: { label: string; icon: IconName; onPress: () => void }) {
  return <Pressable accessibilityRole="button" onPress={onPress} style={style.primary}>
    <LinearGradient colors={['#8034fa', '#5720d3']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
    <View style={style.actionContent}><Icon name={icon} color="#fff" size={18} /><Text style={[style.actionLabel, style.white]}>{label}</Text></View>
  </Pressable>;
}

function Hero({ icon, title, subtitle }: { icon: IconName; title: string; subtitle: string }) {
  return <View style={style.hero}>
    <LinearGradient colors={['#f2eafa', '#e6d6fa']} style={style.heroTile}><Icon name={icon} color={purple} size={34} /></LinearGradient>
    <Text accessibilityRole="header" style={style.heroTitle}>{title}</Text>
    <Text style={style.heroSubtitle}>{subtitle}</Text>
  </View>;
}

function Search({ label, placeholder, value, onChange }: { label: string; placeholder: string; value: string; onChange: (text: string) => void }) {
  return <View style={style.fieldGroup}><Text style={style.label}>{label}</Text>
    <View style={style.search}>
      <Icon name="search" size={18} />
      <TextInput accessibilityLabel={label} placeholder={placeholder} placeholderTextColor={muted} value={value} onChangeText={onChange} style={style.input} returnKeyType="search" />
    </View>
  </View>;
}

function ChatRow({ id, title, subtitle, tag, icon, onPress, large = false, divided = false, toggle }: {
  id?: ContactId; title: string; subtitle?: string; tag?: string | number; icon?: IconName;
  onPress?: () => void; large?: boolean; divided?: boolean; toggle?: { value: boolean; onChange: (value: boolean) => void };
}) {
  const content = <>
    {!!id && <Avatar source={contacts[id].photo} size={42} status={id === 'partner' || id === 'ayesha' ? 'online' : undefined} />}
    {!!icon && <IconTile name={icon} />}
    <View style={style.rowCopy}><Text style={style.label}>{title}</Text>{!!subtitle && <Text numberOfLines={2} style={style.body}>{subtitle}</Text>}</View>
    {!!tag && <View style={[style.tag, tag === 'Partner' && style.green]}><Text style={[style.tagText, tag === 'Partner' && style.greenText]}>{tag}</Text></View>}
    {onPress && icon && !toggle && <Icon name="chevron" size={16} />}
    {toggle && <Switch accessibilityLabel={title} value={toggle.value} onValueChange={toggle.onChange} trackColor={{ true: '#b492ef', false: '#dad6e1' }} thumbColor={toggle.value ? purple : '#fff'} />}
  </>;
  const rowStyle = [style.row, large && style.largeRow, divided && style.divided];
  return onPress ? <Pressable accessibilityRole="button" style={rowStyle} onPress={onPress}>{content}</Pressable> : <View style={rowStyle}>{content}</View>;
}

export function ChatPreview({ entry, navigate }: { entry?: OpenChat; navigate: NavigatePreview }) {
  const [route, setRoute] = useState(() => readRoute(entry));
  const [drafts, setDrafts] = useState<Partial<Record<ContactId, string>>>({});
  const [messages, setMessages] = useState(initialMessages);
  const [unread, setUnread] = useState<Partial<Record<ContactId, number>>>({});
  const [archives, setArchives] = useState<Partial<Record<ContactId, boolean>>>({});
  const [mute, setMute] = useState<Partial<Record<ContactId, boolean>>>({});
  const [caption, setCaption] = useState('');
  const [photo, setPhoto] = useState('');
  const [photoViewer, setPhotoViewer] = useState<string>();
  const [seconds, setSeconds] = useState(0);
  const [audio, setAudio] = useState<string>();
  const [noticeCount, setNoticeCount] = useState(2);
  const [menu, setMenu] = useState(false);
  const [reported, setReported] = useState(false);
  const [online, setOnline] = useState(() => Platform.OS !== 'web' || navigator.onLine);
  const [recordingError, setRecordingError] = useState('');
  const recorder = useRef<MediaRecorder | null>(null);
  const stream = useRef<MediaStream | null>(null);
  const recordingActive = useRef(false);
  const mediaUrls = useRef(new Set<string>());
  const list = useRef<ScrollView>(null);
  const sequence = useRef(0);
  const { view, contact, query, filter } = route;
  const person = contacts[contact];
  const partner = contact === 'partner';
  const offline = route.offline || !online;
  const group = view === 'inbox' || view === 'contacts';
  const isThread = view === 'thread';
  const relationship = readSeparation();
  const protectedThread = partner && (relationship.ended || relationship.blocked);
  const archived = !!archives[contact] || route.archived || protectedThread;

  function go(next: Partial<Route>, replace = false) {
    const updated = { ...route, ...next };
    setMenu(false);
    setRoute(updated);
    if (Platform.OS === 'web' && routePath(updated) !== window.location.pathname + window.location.search) {
      if (replace) window.history.replaceState(null, '', routePath(updated));
      else window.history.pushState(null, '', routePath(updated));
    }
  }

  function stopCapture() {
    recordingActive.current = false;
    if (recorder.current?.state === 'recording') recorder.current.stop();
    stream.current?.getTracks().forEach(track => track.stop());
    stream.current = null;
    recorder.current = null;
  }

  useEffect(() => {
    if (Platform.OS !== 'web') return;
    const restore = () => { setMenu(false); setRoute(readRoute(entry)); };
    const status = () => setOnline(navigator.onLine);
    window.addEventListener('popstate', restore);
    window.addEventListener('online', status);
    window.addEventListener('offline', status);
    return () => {
      window.removeEventListener('popstate', restore);
      window.removeEventListener('online', status);
      window.removeEventListener('offline', status);
      stopCapture();
      mediaUrls.current.forEach(url => URL.revokeObjectURL(url));
    };
  }, [entry]);

  useEffect(() => {
    if (view !== 'record') return;
    const started = Date.now();
    const timer = setInterval(() => setSeconds(Math.floor((Date.now() - started) / 1000)), 250);
    return () => { clearInterval(timer); stopCapture(); };
  }, [view]);

  useEffect(() => {
    if (!offline) {
      setMessages(previous => {
        const queued = previous[contact].some(message => message.queued);
        return queued ? { ...previous, [contact]: previous[contact].map(message => message.queued ? { ...message, queued: false } : message) } : previous;
      });
    }
  }, [contact, offline]);

  function back() {
    if (menu) { setMenu(false); return; }
    if (view === 'thread') go({ ...base, view: route.from, filter: route.filter });
    else if (view === 'new' || view === 'system') go(base);
    else if (view === 'info' || view === 'share') go({ view: 'thread' });
    else if (view === 'shared') go({ view: 'info' });
    else if (view === 'review' || view === 'record' || view === 'photo') go({ view: 'share' });
    else navigate('home');
  }

  useEffect(() => {
    if (Platform.OS !== 'android') return;
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => { back(); return true; });
    return () => subscription.remove();
  });

  function openThread(id: ContactId, historical = false) {
    setUnread(previous => ({ ...previous, [id]: 0 }));
    const from = view === 'contacts' || view === 'new' ? view : 'inbox';
    go({ view: 'thread', contact: id, query: '', offline: false, archived: historical, from });
  }

  function send(message: Omit<Message, 'id' | 'time' | 'mine' | 'queued'>) {
    if (archived) { go({ view: 'thread' }); return; }
    const time = new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
    const item = { ...message, id: 'demo-' + ++sequence.current, time, mine: true, queued: offline };
    setMessages(previous => ({ ...previous, [contact]: [...previous[contact], item] }));
    go({ view: 'thread' }, true);
    requestAnimationFrame(() => list.current?.scrollToEnd({ animated: true }));
  }

  function sendText() {
    const text = drafts[contact]?.trim();
    if (!text || archived) return;
    send({ text });
    setDrafts(previous => ({ ...previous, [contact]: '' }));
  }

  function chooseImage(camera = false) {
    if (Platform.OS !== 'web') { setPhoto(''); setCaption(''); go({ view: 'photo' }); return; }
    const picker = document.createElement('input');
    picker.type = 'file';
    picker.accept = 'image/*';
    if (camera) picker.setAttribute('capture', 'environment');
    picker.addEventListener('change', () => {
      const file = picker.files?.[0];
      if (!file?.type.startsWith('image/')) return;
      const url = URL.createObjectURL(file);
      mediaUrls.current.add(url);
      setPhoto(url);
      setCaption('');
      go({ view: 'photo' });
    }, { once: true });
    picker.click();
  }

  async function startRecording() {
    setSeconds(0);
    setAudio(undefined);
    setRecordingError('');
    go({ view: 'record' });
    if (Platform.OS !== 'web' || !navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') return;
    recordingActive.current = true;
    try {
      const input = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (!recordingActive.current) { input.getTracks().forEach(track => track.stop()); return; }
      stream.current = input;
      const capture = new MediaRecorder(input);
      const chunks: Blob[] = [];
      capture.ondataavailable = event => { if (event.data.size) chunks.push(event.data); };
      capture.onstop = () => {
        if (!chunks.length) return;
        const url = URL.createObjectURL(new Blob(chunks, { type: capture.mimeType }));
        mediaUrls.current.add(url);
        setAudio(url);
      };
      recorder.current = capture;
      capture.start();
    } catch {
      stream.current?.getTracks().forEach(track => track.stop());
      stream.current = null;
      if (recordingActive.current) setRecordingError('Microphone unavailable. You can review a sample recording.');
    }
  }

  function editSearch(text: string) { go({ query: text }, true); }

  const match = query.trim().toLowerCase();
  const matches = (id: ContactId, includeHistory: boolean) => {
    const item = contacts[id];
    return [item.name, item.title, item.username, ...(includeHistory ? [item.latest, ...messages[id].map(message => message.text)] : [])]
      .some(text => text.toLowerCase().includes(match));
  };
  const readCount = (id: ContactId) => unread[id] ?? contacts[id].unread;
  const filtered = ids.filter(id => !(id === 'partner' && (relationship.ended || relationship.blocked)) && !archives[id] && matches(id, true) && (filter !== 'Unread' || readCount(id)));
  const showSystem = filter === 'All' && ['linksay', 'your verification review is complete.'].some(value => value.includes(match));
  const empty = view === 'inbox' && filter !== 'Archived' && !filtered.length && !showSystem;
  const directory = ids.filter(id => matches(id, false));
  const newResults = match ? directory : directory.slice(0, 3);
  const title = { inbox: 'Linksay', contacts: 'Linksay', new: 'New message', thread: person.title, share: 'Share in chat', photo: 'Photo preview', record: 'Voice message', review: 'Review voice message', info: 'Conversation info', system: 'Linksay', shared: 'Shared media' }[view];

  function inboxRow(id: ContactId, divided = false) {
    const last = messages[id].at(-1);
    const latest = last?.id.startsWith('demo-') ? last.text || (last.seconds ? 'Voice message' : 'Photo') : contacts[id].latest;
    return <ChatRow key={id} id={id} title={contacts[id].title} subtitle={latest} tag={readCount(id)} divided={divided} onPress={() => openThread(id)} />;
  }
  function contactRow(id: ContactId, divided = false) {
    return <ChatRow key={id} id={id} title={contacts[id].name} subtitle={contacts[id].username} tag={view === 'contacts' && id === 'partner' ? 'Partner' : undefined} divided={divided} onPress={() => openThread(id)} />;
  }
  const partnerRow = <View style={style.card}><ChatRow id={contact} title={person.name} subtitle={protectedThread ? relationship.ended ? 'Archived conversation' : 'Blocked account' : partner ? 'Verified partner' : person.username} tag={partner && !offline && !protectedThread ? 'Partner' : undefined} large /></View>;
  const samplePhoto = person.photo;
  const visibleMessages = route.archived ? initialMessages[contact] : offline && partner ? [
    { id: 'offline-fixture', text: 'I’ll meet you there.', time: '', mine: true, queued: true },
    ...messages[contact].filter(message => message.id.startsWith('demo-')),
  ] : messages[contact];

  return (
    <View style={style.outer}><KeyboardAvoidingView style={style.shell} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <StatusBar barStyle={group ? 'dark-content' : 'light-content'} />
      <LinearGradient colors={group ? ['#eeebfa', '#f1eff9'] : ['#3d329b', '#873ff1']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={style.headerBackground} />
      <SafeAreaView edges={['top', 'bottom']} style={style.safe}>
        <View style={style.header}>
          {group ? <View style={style.brandIcon}><Icon name="heart" size={48} color={purple} /></View> : <IconButton label="Go back" icon="back" color="#fff" onPress={back} />}
          <View style={style.headerCenter}>
            <Text accessibilityRole="header" style={[style.headerTitle, group ? style.brand : style.white]}>{title}</Text>
            {group && <Text style={style.small}>Together. Always.</Text>}
          </View>
          {group ? <View style={style.headerIcons}>
            <IconButton label="Notifications" icon="bell" count={noticeCount} onPress={() => { setNoticeCount(0); navigate('notifications'); }} />
            <IconButton label="Settings" icon="gear" onPress={() => navigate('settings')} />
          </View> : isThread || view === 'info' ?
            <IconButton label="Conversation options" icon="more" color="#fff" onPress={() => setMenu(!menu)} /> :
            <View style={style.headerSpacer} />}
        </View>
        <View style={[style.panel, !group && style.rounded]}>
          <ScrollView ref={list} key={view + contact} keyboardShouldPersistTaps="handled" contentContainerStyle={style.content}>
            {menu && <View style={style.card}>
              {view === 'thread' && <ChatRow title="Conversation info" icon="more" onPress={() => { setReported(false); go({ view: 'info' }); }} />}
              <ChatRow title={route.offline ? 'Reconnect' : 'Preview offline chat'} icon="offline" divided={view === 'thread'} onPress={() => go({ view: 'thread', offline: !route.offline })} />
            </View>}
            {view === 'inbox' && filter !== 'Archived' && <>
              <Search label="Search conversations" placeholder="Name or message" value={query} onChange={editSearch} />
              {!empty && <View style={style.filters}>{(['All', 'Unread', 'Archived'] as const).map(item =>
                <Pressable key={item} accessibilityRole="button" accessibilityState={{ selected: item === filter }} style={[style.filter, item === filter && style.filterActive]} onPress={() => go({ filter: item, query: '' })}>
                  <Text style={[style.tagText, item === filter && style.white]}>{item}</Text>
                </Pressable>
              )}</View>}
              {empty ? <>
                <Hero icon="search" title={query ? 'No conversations found' : 'No unread conversations'} subtitle={query ? 'Try a different name or message.' : 'You’re all caught up.'} />
                <View style={style.actions}><Secondary label={query ? 'Clear search' : 'All chats'} onPress={() => go({ query: '', filter: 'All' }, true)} /></View>
              </> : filter === 'All' ? <>
                {filtered.includes('partner') && <><Text style={style.section}>Pinned</Text><View style={style.card}>{inboxRow('partner')}</View></>}
                {(showSystem || filtered.some(id => id !== 'partner')) && <>
                  <Text style={style.section}>Recent</Text>
                  <View style={style.card}>
                    {showSystem && <ChatRow title="Linksay" subtitle="Your verification review is complete." icon="megaphone" onPress={() => go({ view: 'system' })} />}
                    {filtered.filter(id => id !== 'partner').map((id, index) => inboxRow(id, showSystem || index > 0))}
                  </View>
                </>}
                <View style={style.actions}><Secondary label="Contacts" icon="people" onPress={() => go({ view: 'contacts', query: '' })} /></View>
              </> : <View style={style.card}>{filtered.map((id, index) => inboxRow(id, index > 0))}</View>}
            </>}
            {view === 'inbox' && filter === 'Archived' && <>
              <Hero icon="archive" title="Archived conversations" subtitle="Find and manage chats you’ve archived." />
              <View style={style.card}>
                <ChatRow id="partner" title="Zargham & Aqsa" subtitle="Past partnership conversation" tag="Archived" onPress={() => openThread('partner', true)} />
                {ids.filter(id => archives[id]).map(id => (
                  <ChatRow key={id} id={id} title={contacts[id].title} subtitle={contacts[id].latest} tag="Archived" divided onPress={() => openThread(id)} />
                ))}
              </View>
            </>}
            {view === 'contacts' && <>
              <Search label="Find a contact" placeholder="Search by name or username" value={query} onChange={editSearch} />
              {directory.includes('partner') && <><Text style={style.section}>Partner</Text><View style={style.card}>{contactRow('partner')}</View></>}
              {directory.some(id => id !== 'partner') && <><Text style={style.section}>Contacts</Text><View style={style.card}>{directory.filter(id => id !== 'partner').map((id, index) => contactRow(id, index > 0))}</View></>}
              {!directory.length && <Hero icon="search" title="No contacts found" subtitle="Try a different name or username." />}
            </>}
            {view === 'new' && <>
              <Search label="To" placeholder="Search name or username" value={query} onChange={editSearch} />
              <Text style={style.section}>{match ? 'Results' : 'Suggested'}</Text>
              {newResults.length ? <View style={style.card}>{newResults.map((id, index) => contactRow(id, index > 0))}</View> : <Hero icon="search" title="No contacts found" subtitle="Try a different name or username." />}
            </>}
            {isThread && <>
              {offline && <View style={[style.status, style.yellow]}><Icon name="offline" color="#765910" size={23} /><View style={style.rowCopy}><Text style={[style.label, style.yellowText]}>Reconnecting</Text><Text style={[style.body, style.yellowText]}>Messages will sync when you’re back online.</Text></View></View>}
              {partnerRow}
              {!offline && <Text style={style.date}>{partner ? 'Today' : 'Yesterday'}</Text>}
              {visibleMessages.map(message => <View key={message.id} style={[style.bubble, message.mine && style.ownBubble]}>
                {!!message.photo && <Pressable accessibilityRole="button" accessibilityLabel="Open shared photo" onPress={() => setPhotoViewer(message.photo)}>
                  <Image source={message.photo === 'sample' ? samplePhoto : { uri: message.photo }} style={style.messagePhoto} />
                </Pressable>}
                {message.seconds ? <Voice seconds={message.seconds} uri={message.audio} /> : null}
                {!!message.text && <Text style={style.message}>{message.text}</Text>}
                <Text style={style.time}>{message.queued ? 'Waiting to send' : message.time}</Text>
              </View>)}
            </>}
            {view === 'share' && <>
              <Hero icon="attachment" title="Add to your message" subtitle={'Choose what to share with ' + person.name.split(' ')[0] + '.'} />
              <View style={style.card}>
                <ChatRow title="Photo library" subtitle="Pick an existing photo" icon="gallery" onPress={() => { setPhoto(''); setCaption(''); go({ view: 'photo' }); }} />
                <ChatRow title="Camera" subtitle="Take a new photo" icon="camera" divided onPress={() => chooseImage(true)} />
                <ChatRow title="Voice message" subtitle="Record an audio message" icon="mic" divided onPress={startRecording} />
              </View>
              <View style={style.actions}><Secondary label="Cancel" onPress={back} /></View>
            </>}
            {view === 'photo' && <>
              <Hero icon="photo" title="Send a photo" subtitle="Review your attachment before sharing." />
              <View style={style.photoPreview}><Image source={photo ? { uri: photo } : samplePhoto} resizeMode={photo ? 'contain' : 'cover'} style={photo ? style.chosenPhoto : style.samplePhoto} /></View>
              <View style={style.fieldGroup}><Text style={style.label}>Caption (optional)</Text>
                <TextInput accessibilityLabel="Caption (optional)" placeholder="Write a caption" placeholderTextColor={muted} style={[style.input, style.caption]} value={caption} onChangeText={setCaption} />
              </View>
              <View style={style.actions}>
                <Primary label="Send photo" icon="send" onPress={() => send({ text: caption.trim(), photo: photo || 'sample' })} />
                <Secondary label="Choose another photo" onPress={() => chooseImage()} />
              </View>
            </>}
            {view === 'record' && <>
              <Hero icon="mic" title="Recording voice message" subtitle={person.title} />
              <View style={style.recordCard}><Text style={style.label}>{durationLabel(seconds)}</Text><Wave /></View>
              {!!recordingError && <Text accessibilityLiveRegion="polite" style={style.body}>{recordingError}</Text>}
              <View style={style.actions}>
                <Primary label="Stop and review" icon="stop" onPress={() => { stopCapture(); setSeconds(value => Math.max(1, value)); go({ view: 'review' }); }} />
                <Secondary label="Discard recording" onPress={() => { setAudio(undefined); go({ view: 'share' }); }} />
              </View>
            </>}
            {view === 'review' && <>
              <Hero icon="mic" title="Listen before sending" subtitle={person.title} />
              <View style={style.reviewCard}><Voice seconds={seconds || 12} uri={audio} /></View>
              <View style={style.actions}>
                <Primary label="Send voice message" icon="send" onPress={() => send({ text: '', seconds: seconds || 12, audio })} />
                <Secondary label="Discard recording" onPress={() => { setAudio(undefined); go({ view: 'share' }); }} />
              </View>
            </>}
            {view === 'info' && <>
              {partnerRow}
              <View style={style.card}>
                <ChatRow title="Shared photos and voice messages" icon="gallery" onPress={() => go({ view: 'shared' })} />
                <ChatRow title="Mute conversation" icon="muted" divided toggle={{ value: !!mute[contact], onChange: value => setMute(previous => ({ ...previous, [contact]: value })) }} />
                {!protectedThread && <ChatRow title={archived ? 'Unarchive conversation' : 'Archive conversation'} icon="archive" divided onPress={() => {
                  setArchives(previous => ({ ...previous, [contact]: !archived }));
                  go({ ...base, filter: archived ? 'All' : 'Archived' });
                }} />}
                <ChatRow title="Report an issue" icon="flag" divided onPress={() => setReported(true)} />
              </View>
              {reported && <View style={[style.status, style.green]}><Icon name="check" color="#1d6948" size={20} /><Text accessibilityLiveRegion="polite" style={[style.body, style.greenText]}>Report noted in this preview.</Text></View>}
            </>}
            {view === 'shared' && <>
              <Text style={style.section}>Shared photos and voice messages</Text>
              {messages[contact].filter(message => message.seconds || message.photo).map(message => <View key={message.id} style={style.reviewCard}>
                {message.seconds ? <Voice seconds={message.seconds} uri={message.audio} /> :
                  <Pressable accessibilityRole="button" accessibilityLabel="Open shared photo" onPress={() => setPhotoViewer(message.photo)}><Image source={message.photo === 'sample' ? samplePhoto : { uri: message.photo! }} style={style.messagePhoto} /></Pressable>}
              </View>)}
              {!messages[contact].some(message => message.seconds || message.photo) && <Hero icon="gallery" title="No shared media yet" subtitle="Photos and voice messages will appear here." />}
            </>}
            {view === 'system' && <>
              <Hero icon="megaphone" title="System updates" subtitle={'Verification and partnership updates appear\nhere.'} />
              <View style={[style.status, style.green]}><Icon name="shield" color="#1d6948" size={23} /><View style={style.rowCopy}><Text style={[style.label, style.greenText]}>Identity review complete</Text><Text style={[style.body, style.greenText]}>Your identity verification was approved.</Text></View></View>
              <View style={style.status}><Icon name="heart" color={purple} size={23} /><View style={style.rowCopy}><Text style={[style.label, style.purple]}>Partnership is active</Text><Text style={[style.body, style.purple]}>You and Aqsa have a verified partnership.</Text></View></View>
            </>}
          </ScrollView>
          {isThread && !archived && <View style={style.composerWrap}><View style={style.composer}>
            <Pressable accessibilityRole="button" accessibilityLabel="Share in chat" style={style.tool} onPress={() => go({ view: 'share' })}><Icon name="attachment" color={purple} size={21} /></Pressable>
            <TextInput accessibilityLabel="Write a message" placeholder="Write a message" placeholderTextColor={muted} value={drafts[contact] ?? ''} onChangeText={text => setDrafts(previous => ({ ...previous, [contact]: text }))} onSubmitEditing={sendText} style={style.input} />
            {!offline && <Pressable accessibilityRole="button" accessibilityLabel="Record voice message" style={style.tool} onPress={startRecording}><Icon name="mic" color={purple} size={20} /></Pressable>}
            <Pressable accessibilityRole="button" accessibilityLabel="Send message" style={style.tool} onPress={sendText}><Icon name="send" color={purple} size={20} /></Pressable>
          </View></View>}
        </View>
        <View style={style.footerBacking}><View style={style.footer}>
          {group ? <>
            <FooterItem title="Chats" icon="chat" active={view === 'inbox'} onPress={() => go(base)} />
            <View style={style.compose}><GradientButton label="New message" icon="compose" round onPress={() => go({ ...base, view: 'new' })} /></View>
            <FooterItem title="Contacts" icon="people" active={view === 'contacts'} onPress={() => go({ ...base, view: 'contacts' })} />
          </> : <>
            <FooterItem title="Home" icon="home" onPress={() => navigate('home')} />
            <FooterItem title="Partner" icon="heart" onPress={() => navigate('partner')} />
            <FooterItem title="Chats" icon="chat" active onPress={() => go(base)} />
            <FooterItem title="Settings" icon="gear" onPress={() => navigate('settings')} />
          </>}
        </View></View>
        {!!photoViewer && <View style={style.viewer} accessibilityViewIsModal>
          <IconButton label="Close photo" icon="close" color="#fff" onPress={() => setPhotoViewer(undefined)} />
          <Image accessibilityLabel="Shared photo" source={photoViewer === 'sample' ? samplePhoto : { uri: photoViewer }} resizeMode="contain" style={style.viewerImage} />
        </View>}
      </SafeAreaView>
    </KeyboardAvoidingView></View>
  );
}

const regular = 'Inter_400Regular';
const bold = 'Inter_700Bold';
const pageColor = '#f8f6fb';
const border = '#e4dfe9';

const style = StyleSheet.create({
  outer: { flex: 1, alignItems: 'center', backgroundColor: '#f5f4f7' },
  shell: { flex: 1, width: '100%', maxWidth: 430, backgroundColor: pageColor },
  safe: { flex: 1, minHeight: 0 },
  headerBackground: { position: 'absolute', left: 0, right: 0, top: 0, height: 142 },
  header: { flexDirection: 'row', minHeight: 65, alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 12 },
  headerIcons: { flexDirection: 'row' },
  headerCenter: { flex: 1, minWidth: 0, alignItems: 'center', gap: 2 },
  headerSpacer: { width: 42 },
  headerTitle: { fontFamily: bold, fontSize: 21, lineHeight: 26, color: ink, textAlign: 'center' },
  brandIcon: { width: 84, paddingLeft: 5 },
  brand: { fontSize: 24, lineHeight: 28, letterSpacing: -0.8 },
  white: { color: '#fff' },
  panel: { flex: 1, minHeight: 0, backgroundColor: pageColor },
  rounded: { borderTopLeftRadius: 23, borderTopRightRadius: 23, overflow: 'hidden', backgroundColor: '#f7f3fb' },
  content: { flexGrow: 1, gap: 10, paddingHorizontal: 12, paddingTop: 12, paddingBottom: 10 },
  card: { backgroundColor: '#fff', borderColor: border, borderWidth: 1, borderRadius: 15, paddingHorizontal: 12, overflow: 'hidden', boxShadow: '0 1px 3px rgba(33, 20, 71, 0.04)' },
  row: { flexDirection: 'row', minHeight: 54, paddingVertical: 6, alignItems: 'center', gap: 9 },
  largeRow: { minHeight: 79 },
  divided: { borderTopWidth: 1, borderTopColor: '#e8e5eb' },
  rowCopy: { flex: 1, minWidth: 0, gap: 3 },
  label: { color: ink, fontFamily: bold, fontSize: 13, lineHeight: 17 },
  body: { color: muted, fontFamily: regular, fontSize: 12, lineHeight: 17 },
  small: { color: muted, fontFamily: regular, fontSize: 10, lineHeight: 14 },
  section: { color: ink, fontFamily: bold, fontSize: 15, lineHeight: 20 },
  tag: { paddingHorizontal: 8, paddingVertical: 4, minWidth: 22, alignItems: 'center', borderRadius: 13, backgroundColor: '#ede6f8' },
  tagText: { color: purple, fontFamily: bold, fontSize: 11, lineHeight: 15 },
  green: { backgroundColor: '#d8f4e3' },
  greenText: { color: '#1c6848' },
  yellow: { backgroundColor: '#fff1cb' },
  yellowText: { color: '#72540e' },
  purple: { color: purple },
  fieldGroup: { gap: 5 },
  search: { flexDirection: 'row', alignItems: 'center', minHeight: 43, gap: 8, paddingHorizontal: 12, borderRadius: 15, borderWidth: 1, borderColor: border, backgroundColor: '#f2ebfa' },
  input: { flex: 1, minWidth: 0, minHeight: 36, paddingVertical: 6, fontFamily: regular, fontSize: 13, color: ink },
  filters: { flexDirection: 'row', gap: 8 },
  filter: { backgroundColor: '#ede6f8', paddingHorizontal: 13, minHeight: 30, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  filterActive: { backgroundColor: purple },
  hero: { gap: 10, alignItems: 'center', paddingTop: 13, paddingBottom: 4 },
  heroTile: { width: 68, height: 68, borderRadius: 23, alignItems: 'center', justifyContent: 'center' },
  heroTitle: { textAlign: 'center', color: ink, fontFamily: bold, fontSize: 25, lineHeight: 30, letterSpacing: -0.8 },
  heroSubtitle: { textAlign: 'center', color: muted, fontFamily: regular, fontSize: 14, lineHeight: 20, maxWidth: 330 },
  actions: { marginTop: 'auto', paddingTop: 7, gap: 7 },
  actionContent: { position: 'relative', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  actionLabel: { color: purple, fontFamily: bold, fontSize: 14, textAlign: 'center' },
  secondary: { minHeight: 41, borderRadius: 23, borderWidth: 1, borderColor: '#9f8abf', backgroundColor: '#f1ebfa', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7, paddingHorizontal: 12 },
  primary: { minHeight: 41, borderRadius: 23, overflow: 'hidden', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 12 },
  date: { textAlign: 'center', color: muted, fontSize: 12, lineHeight: 17, fontFamily: regular, marginTop: 7 },
  bubble: { alignSelf: 'flex-start', maxWidth: '80%', paddingHorizontal: 12, paddingVertical: 8, gap: 5, borderRadius: 13, borderWidth: 1, borderColor: border, backgroundColor: '#fff' },
  ownBubble: { alignSelf: 'flex-end', backgroundColor: '#ebe3f8', borderColor: '#ebe3f8' },
  message: { color: ink, fontFamily: regular, fontSize: 13, lineHeight: 18 },
  time: { alignSelf: 'flex-end', color: muted, fontFamily: regular, fontSize: 10, lineHeight: 13 },
  composerWrap: { paddingHorizontal: 12, paddingVertical: 8 },
  composer: { minHeight: 40, flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: border, borderRadius: 15, backgroundColor: '#fff' },
  tool: { width: 35, minHeight: 38, alignItems: 'center', justifyContent: 'center' },
  status: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, backgroundColor: '#ebe1f9', borderRadius: 14, paddingHorizontal: 12, paddingVertical: 12 },
  photoPreview: { minHeight: 144, borderWidth: 1, borderStyle: 'dashed', borderColor: '#c9b9dc', borderRadius: 15, backgroundColor: '#f2ebfa', alignItems: 'center', justifyContent: 'center' },
  samplePhoto: { width: 103, height: 103, borderRadius: 52 },
  chosenPhoto: { width: '100%', height: 144, borderRadius: 15 },
  messagePhoto: { width: 122, height: 122, borderRadius: 10 },
  caption: { minHeight: 43, paddingHorizontal: 12, borderRadius: 14, borderWidth: 1, borderColor: border, backgroundColor: '#f2ebfa' },
  recordCard: { gap: 6, alignItems: 'center', minHeight: 78, justifyContent: 'center', borderWidth: 1, borderColor: border, borderRadius: 15, backgroundColor: '#fff' },
  reviewCard: { backgroundColor: '#fff', borderRadius: 14, borderWidth: 1, borderColor: border, paddingHorizontal: 12, paddingVertical: 12 },
  voice: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  wave: { flexDirection: 'row', gap: 2, alignItems: 'flex-end', height: 20 },
  bar: { width: 7, borderTopLeftRadius: 1, borderTopRightRadius: 1, backgroundColor: purple },
  footerBacking: { backgroundColor: pageColor },
  footer: { minHeight: 55, backgroundColor: '#fbf9fd', borderColor: '#eeeaf3', borderTopWidth: 1, borderTopLeftRadius: 16, borderTopRightRadius: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-around' },
  compose: { width: 58, alignItems: 'center', marginTop: -19 },
  viewer: { ...StyleSheet.absoluteFillObject, backgroundColor: '#191426', padding: 12, zIndex: 5 },
  viewerImage: { flex: 1, width: '100%' },
});
