import { useEffect, useRef, useState } from 'react';
import { AppState, BackHandler, Image, KeyboardAvoidingView, Platform, Pressable, ScrollView, StatusBar, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import {
  RecordingPresets, requestRecordingPermissionsAsync, setAudioModeAsync,
  useAudioPlayer, useAudioPlayerStatus, useAudioRecorder, useAudioRecorderState,
} from 'expo-audio';
import type { AudioPlayer } from 'expo-audio';
import { listVoiceNotes, removeVoiceDraft, saveVoiceNote } from './native/VoiceNoteStore';
import type { GestureResponderEvent } from 'react-native';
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

const durationLabel = (seconds: number) =>
  String(Math.floor(seconds / 60)).padStart(2, '0') + ':' + String(Math.floor(seconds % 60)).padStart(2, '0');

let activePlayer: AudioPlayer | undefined;

function Voice({ seconds, uri }: { seconds: number; uri?: string }) {
  const player = useAudioPlayer(uri ?? null, { updateInterval: 100 });
  const status = useAudioPlayerStatus(player);
  const [speed, setSpeed] = useState(1);
  const [played, setPlayed] = useState(false);
  const [error, setError] = useState('');
  const duration = status.duration || seconds;
  const progress = duration ? Math.min(1, status.currentTime / duration) : 0;
  useEffect(() => {
    if (status.didJustFinish && activePlayer === player) player.setActiveForLockScreen(false);
  }, [player, status.didJustFinish]);
  useEffect(() => () => {
    if (activePlayer === player) activePlayer = undefined;
  }, [player]);

  async function toggle() {
    if (!uri) return;
    if (status.playing) { player.pause(); return; }
    try {
      setError('');
      await setAudioModeAsync({ allowsRecording: false, playsInSilentMode: true, shouldPlayInBackground: true, interruptionMode: 'doNotMix' });
      if (activePlayer !== player) {
        activePlayer?.pause();
        activePlayer?.setActiveForLockScreen(false);
      }
      activePlayer = player;
      if (status.didJustFinish || progress >= 1) await player.seekTo(0);
      player.setActiveForLockScreen(true, { title: "Jaanify voice note" });
      player.play();
      setPlayed(true);
    } catch { setError('Could not play this voice note.'); }
  }

  return <View>
    <View style={style.voice}>
      <Pressable accessibilityRole="button" accessibilityLabel={status.playing ? 'Pause voice message' : 'Play voice message'} onPress={toggle} hitSlop={6} disabled={!uri}>
        <Icon name={status.playing ? 'pause' : 'play'} color={ink} size={22} />
      </Pressable>
      <View style={{ flex: 1, minWidth: 42 }}>
        <View accessible accessibilityRole="adjustable" accessibilityLabel="Voice note playback position"
          accessibilityValue={{ min: 0, max: Math.ceil(duration), now: Math.floor(status.currentTime) }}
          accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
          onAccessibilityAction={({ nativeEvent }) => {
            const offset = nativeEvent.actionName === 'increment' ? 5 : -5;
            void player.seekTo(Math.min(duration, Math.max(0, status.currentTime + offset))).catch(() => setError('Could not seek.'));
          }}>
          <VoiceSeek progress={progress} onSeek={(ratio) => {
            void player.seekTo(ratio * duration).catch(() => setError('Could not seek.'));
          }} />
        </View>
        <Text style={style.small}>{durationLabel(status.playing ? status.currentTime : duration)}{played ? ' · Played' : ''}</Text>
      </View>
      <Pressable accessibilityRole="button" accessibilityLabel={`Playback speed ${speed}x`} onPress={() => {
        const next = speed === 1 ? 1.5 : speed === 1.5 ? 2 : 1;
        player.setPlaybackRate(next);
        setSpeed(next);
      }} hitSlop={6}><Text style={style.small}>{speed}x</Text></Pressable>
    </View>
    {!!error && <Text accessibilityLiveRegion="polite" style={style.small}>{error}</Text>}
  </View>;
}

function VoiceSeek({ progress, onSeek }: { progress: number; onSeek: (ratio: number) => void }) {
  const [width, setWidth] = useState(0);
  return <Pressable accessible={false} onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
    onPress={(event) => { if (width) onSeek(Math.min(1, Math.max(0, event.nativeEvent.locationX / width))); }}
    style={{ minHeight: 28, justifyContent: 'center' }}>
    <View pointerEvents="none" style={{ height: 4, borderRadius: 2, backgroundColor: '#e5d9e0' }}>
      <View style={{ height: 4, borderRadius: 2, backgroundColor: '#be185d', width: `${progress * 100}%` }} />
    </View>
  </Pressable>;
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
  const audioRecorder = useAudioRecorder({ ...RecordingPresets.HIGH_QUALITY, isMeteringEnabled: true }, (status) => {
    if (status.hasError) setRecordingError(status.error ?? 'Voice recording stopped.');
  });
  const captureStatus = useAudioRecorderState(audioRecorder, 100);
  const [meterSamples, setMeterSamples] = useState<number[]>([]);
  const [voiceBusy, setVoiceBusy] = useState(false);
  const [holdingVoice, setHoldingVoice] = useState(false);
  const heldMic = useRef<{ x: number; y: number } | null>(null);
  const handsFreeRequested = useRef(false);
  const voiceOperation = useRef(false);
  const recordingReady = useRef(false);
  const recordingRequest = useRef<symbol | null>(null);
  const draftUri = useRef<string | undefined>(undefined);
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
      mediaUrls.current.forEach(url => URL.revokeObjectURL(url));
    };
  }, [entry]);

  useEffect(() => {
    if (!captureStatus.isRecording || captureStatus.metering === undefined) return;
    const level = Math.max(3, (Math.max(-60, Math.min(0, captureStatus.metering)) + 60) / 60 * 27);
    setMeterSamples(previous => [...previous.slice(-23), level]);
  }, [captureStatus.isRecording, captureStatus.durationMillis, captureStatus.metering]);

  useEffect(() => {
    let mounted = true;
    void listVoiceNotes().then(notes => {
      if (!mounted) return;
      setMessages(previous => {
        const next = { ...previous };
        for (const note of notes) {
          const id = ids.find(candidate => candidate === note.contact);
          if (id && !next[id].some(message => message.id === note.id)) {
            next[id] = [...next[id], { id: note.id, time: note.time, text: '', seconds: note.seconds, audio: note.audio, mine: true }];
          }
        }
        return next;
      });
    }).catch(() => { if (mounted) setRecordingError('Local voice storage is unavailable in this build.'); });
    const subscription = AppState.addEventListener('change', (state) => {
      if (state !== 'active' && recordingReady.current && audioRecorder.isRecording) audioRecorder.pause();
    });
    return () => {
      mounted = false;
      recordingRequest.current = null;
      subscription.remove();
      if (recordingReady.current) {
        recordingReady.current = false;
        void audioRecorder.stop().then(() => removeVoiceDraft(audioRecorder.uri)).catch(() => {});
      }
      try { removeVoiceDraft(draftUri.current); } catch { /* The OS can reclaim the cache. */ }
    };
  }, [audioRecorder]);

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
    else if (view === 'record' || view === 'review') void discardVoice();
    else if (view === 'photo') go({ view: 'share' });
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

  async function startRecording(mode: "hold" | "hands-free" = "hands-free") {
    if (voiceOperation.current || recordingReady.current || archived) return;
    handsFreeRequested.current = mode === "hands-free";
    const request = Symbol();
    recordingRequest.current = request;
    voiceOperation.current = true;
    setVoiceBusy(true);
    setRecordingError('');
    try {
      const permission = await requestRecordingPermissionsAsync();
      if (recordingRequest.current !== request) return;
      if (!permission.granted) {
        setRecordingError('Allow microphone access to record a voice note.');
        return;
      }
      activePlayer?.pause();
      await setAudioModeAsync({ allowsRecording: true, interruptionMode: 'doNotMix', playsInSilentMode: true });
      await audioRecorder.prepareToRecordAsync();
      if (recordingRequest.current !== request) {
        await audioRecorder.stop();
        removeVoiceDraft(audioRecorder.uri);
        return;
      }
      recordingReady.current = true;
      setMeterSamples([]);
      setSeconds(0);
      audioRecorder.record();
      if (handsFreeRequested.current) go({ view: 'record' });
      else setHoldingVoice(true);
    } catch {
      recordingReady.current = false;
      await audioRecorder.stop().then(() => removeVoiceDraft(audioRecorder.uri)).catch(() => {});
      setRecordingError('Could not start voice recording.');
    } finally {
      voiceOperation.current = false;
      setVoiceBusy(false);
    }
  }

  function beginVoiceHold(event: GestureResponderEvent) {
    heldMic.current = { x: event.nativeEvent.pageX, y: event.nativeEvent.pageY };
    void startRecording("hold");
  }

  function endVoiceHold(action: "send" | "discard") {
    if (!heldMic.current) return;
    heldMic.current = null;
    setHoldingVoice(false);
    if (voiceOperation.current) {
      recordingRequest.current = null;
      return;
    }
    void finishVoice(action);
  }

  function moveVoiceHold(event: GestureResponderEvent) {
    const origin = heldMic.current;
    if (!origin) return;
    const left = origin.x - event.nativeEvent.pageX;
    const up = origin.y - event.nativeEvent.pageY;
    if (left > 52 && left > up) endVoiceHold("discard");
    else if (up > 52 && up > left) {
      heldMic.current = null;
      handsFreeRequested.current = true;
      setHoldingVoice(false);
      if (recordingReady.current) go({ view: 'record' });
    }
  }

  async function finishVoice(action: 'review' | 'send' | 'discard') {
    if (voiceOperation.current) return;
    voiceOperation.current = true;
    setVoiceBusy(true);
    setRecordingError('');
    try {
      let uri = draftUri.current;
      let length = seconds;
      if (recordingReady.current) {
        length = Math.round(audioRecorder.getStatus().durationMillis / 1000);
        await audioRecorder.stop();
        recordingReady.current = false;
        await setAudioModeAsync({ allowsRecording: false });
        uri = audioRecorder.uri ?? undefined;
        draftUri.current = uri;
        setSeconds(length);
      }
      if (action === 'review' && uri) {
        setAudio(uri);
        go({ view: 'review' });
        return;
      }
      if (action === 'send' && uri) {
        const time = new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
        const note = await saveVoiceNote(contact, time, Math.max(1, length), uri);
        setMessages(previous => ({ ...previous, [contact]: [...previous[contact], { ...note, text: '', mine: true }] }));
      } else if (action !== 'discard') {
        setRecordingError('No voice recording was saved.');
      }
      draftUri.current = undefined;
      setAudio(undefined);
      try { removeVoiceDraft(uri); } catch { /* The OS can reclaim the cache. */ }
      go({ view: action === 'send' ? 'thread' : 'share' }, true);
    } catch {
      if (draftUri.current) {
        setAudio(draftUri.current);
        go({ view: 'review' });
      }
      setRecordingError('Could not finish this voice note. Try again or discard it.');
    } finally {
      voiceOperation.current = false;
      setVoiceBusy(false);
    }
  }

  async function discardVoice() { await finishVoice('discard'); }

  function toggleVoiceRecording() {
    if (voiceOperation.current || !recordingReady.current) return;
    try {
      if (audioRecorder.isRecording) audioRecorder.pause();
      else audioRecorder.record();
    } catch { setRecordingError('Could not change the recording state.'); }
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
                <Text style={style.time}>{message.queued ? 'Waiting to send' : message.audio && message.mine ? message.time + ' · Saved locally' : message.time}</Text>
              </View>)}
            </>}
            {view === 'share' && <>
              <Hero icon="attachment" title="Add to your message" subtitle={'Choose what to share with ' + person.name.split(' ')[0] + '.'} />
              <View style={style.card}>
                <ChatRow title="Photo library" subtitle="Pick an existing photo" icon="gallery" onPress={() => { setPhoto(''); setCaption(''); go({ view: 'photo' }); }} />
                <ChatRow title="Camera" subtitle="Take a new photo" icon="camera" divided onPress={() => chooseImage(true)} />
                <ChatRow title="Voice message" subtitle="Record an audio message" icon="mic" divided onPress={() => void startRecording()} />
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
              <Hero icon="mic" title={captureStatus.isRecording ? 'Recording voice' : 'Recording paused'} subtitle={person.title} />
              <View style={style.recordCard}>
                <Text style={style.label}>{durationLabel(captureStatus.durationMillis / 1000)}</Text>
                <View style={style.wave}>{meterSamples.map((height, index) => <View key={index} style={[style.bar, { height }]} />)}</View>
              </View>
              <View style={style.actions}>
                <Secondary label={captureStatus.isRecording ? 'Pause recording' : 'Resume recording'} onPress={toggleVoiceRecording} />
                <Secondary label="Listen before sending" onPress={() => void finishVoice('review')} />
                <Primary label="Send voice message" icon="send" onPress={() => void finishVoice('send')} />
                <Secondary label="Discard recording" onPress={discardVoice} />
              </View>
            </>}
            {view === 'review' && <>
              <Hero icon="mic" title="Listen before sending" subtitle={person.title} />
              <View style={style.reviewCard}>{audio && <Voice seconds={seconds} uri={audio} />}</View>
              <View style={style.actions}>
                <Primary label="Send voice message" icon="send" onPress={() => void finishVoice('send')} />
                <Secondary label="Discard recording" onPress={discardVoice} />
              </View>
            </>}
            {!!recordingError && ['share', 'thread', 'record', 'review'].includes(view) && (
              <Text accessibilityLiveRegion="polite" style={style.body}>{recordingError}</Text>
            )}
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
            {holdingVoice ? <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <Text style={style.label}>{durationLabel(captureStatus.durationMillis / 1000)}</Text>
              <View style={[style.wave, { overflow: 'hidden', flex: 1 }]}>
                {meterSamples.map((height, index) => <View key={index} style={[style.bar, { height }]} />)}
              </View>
            </View> : <TextInput accessibilityLabel="Write a message" placeholder="Write a message" placeholderTextColor={muted} value={drafts[contact] ?? ''} onChangeText={text => setDrafts(previous => ({ ...previous, [contact]: text }))} onSubmitEditing={sendText} style={style.input} />}
            {(drafts[contact] ?? '').trim()
              ? <Pressable accessibilityRole="button" accessibilityLabel="Send message" style={style.tool} onPress={sendText}><Icon name="send" color={purple} size={20} /></Pressable>
              : <View accessible accessibilityRole="button" accessibilityLabel="Record voice message"
                accessibilityHint="Hold to record, slide left to cancel, or slide up for hands-free."
                accessibilityActions={[{ name: 'activate' }]} onAccessibilityAction={() => void startRecording()}
                onStartShouldSetResponder={() => !voiceOperation.current}
                onResponderGrant={beginVoiceHold} onResponderMove={moveVoiceHold}
                onResponderRelease={() => endVoiceHold("send")} onResponderTerminate={() => endVoiceHold("discard")}
                style={style.tool}><Icon name="mic" color={purple} size={20} /></View>}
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
