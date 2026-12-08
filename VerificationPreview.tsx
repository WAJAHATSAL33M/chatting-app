import { useEffect, useState } from 'react';
import { BackHandler, Image, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StatusBar, StyleSheet, Text, TextInput, View } from 'react-native';
import type { ReactNode } from 'react';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Icon } from './AuthIcon';
import type { IconName } from './AuthIcon';
import { Avatar, IconButton, IconTile, portraits } from './InnerPreview';
import type { NavigatePreview, VerificationView } from './PreviewNavigation';

const purple = '#5b2bd7';
const ink = '#18152b';
const muted = '#514c5c';
const surface = '#f8f6fb';
const regular = 'Inter_400Regular';
const bold = 'Inter_700Bold';
const palette = {
  purple: { bg: '#e9e0f8', fg: purple },
  green: { bg: '#d8f4e3', fg: '#125d3a' },
  yellow: { bg: '#ffebbc', fg: '#73530a' },
};
type Tone = keyof typeof palette;
type ViewName = VerificationView;
type Outcome = 'pending' | 'approved' | 'retry' | 'manual-review';
const title: Record<ViewName, string> = {
  overview: 'KYC Verification', consent: 'Verification consent', document: 'Government ID',
  'document-review': 'Review your ID', selfie: 'Take a selfie', 'face-match': 'Face match',
  review: 'Review and submit', pending: 'Verification status', approved: 'Verification status',
  retry: 'Verification status', 'manual-review': 'Verification status', appeal: 'Request a review', profile: 'Profile',
};
const states: Record<Outcome, { heading: string; subtitle: string; icon: IconName; tone: Tone }> = {
  pending: { heading: 'Under review', subtitle: 'We’ll notify you when the review is complete.', icon: 'clock', tone: 'yellow' },
  approved: { heading: 'Identity verified', subtitle: 'Your verification status now appears on your profile.', icon: 'verified', tone: 'green' },
  retry: { heading: 'Please retake your ID photo', subtitle: 'The photo was too blurry for review.', icon: 'identity', tone: 'yellow' },
  'manual-review': { heading: 'Additional review needed', subtitle: 'Your submission has been routed for manual review.', icon: 'clock', tone: 'yellow' },
};
const steps: Partial<Record<ViewName, number>> = { overview: 0, document: 0, 'document-review': 0, selfie: 1, 'face-match': 2, review: 3 };
const previous: Partial<Record<ViewName, ViewName>> = {
  consent: 'overview', document: 'overview', 'document-review': 'document', selfie: 'document-review',
  'face-match': 'selfie', review: 'face-match', pending: 'profile', approved: 'profile',
  retry: 'profile', 'manual-review': 'profile', appeal: 'manual-review',
};
const documentTypes = ['Pakistan CNIC', 'Passport', 'Driver’s license'] as const;
type DocumentType = typeof documentTypes[number];

function readView(entry?: ViewName): ViewName {
  if (Platform.OS !== 'web') return entry ?? 'overview';
  const key = new URLSearchParams(window.location.search).get('view') ?? '';
  return Object.prototype.hasOwnProperty.call(title, key) ? key as ViewName : 'overview';
}

function Button({ label, icon, secondary, disabled, onPress }: {
  label: string; icon?: IconName; secondary?: boolean; disabled?: boolean; onPress: () => void;
}) {
  const color = secondary ? purple : '#fff';
  return <Pressable accessibilityRole="button" accessibilityState={{ disabled }} disabled={disabled} onPress={onPress}
    style={({ pressed }) => [styles.button, secondary && styles.secondary, (disabled || pressed) && styles.faded]}>
    {!secondary && <LinearGradient colors={['#8034fa', '#5720d3']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />}
    <View style={styles.buttonContent}>{icon && <Icon name={icon} color={color} size={19} />}
      <Text style={[styles.buttonText, { color }]}>{label}</Text></View>
  </Pressable>;
}

function Progress({ current, overview, completed }: { current: number; overview?: boolean; completed: number }) {
  const labels = overview ? ['ID Document', 'Selfie', 'Face Match', 'Complete'] : ['Document', 'Selfie', 'Face match', 'Review'];
  return <View style={styles.stepper}>
    <View style={styles.stepLine} />
    {labels.map((label, index) => {
      const active = index === current;
      const done = !active && index < completed;
      return <View key={label} accessible accessibilityLabel={label + (active ? ', current step' : done ? ', complete' : '')} style={styles.step}>
        <View style={[styles.stepDot, active && styles.stepCurrent, done && styles.stepDone]}>
          {done ? <Icon name="check" color={palette.green.fg} size={17} /> : <Text style={[styles.stepNumber, active && styles.white]}>{index + 1}</Text>}
        </View>
        <Text style={[styles.stepLabel, active && styles.purple]}>{label}</Text>
      </View>;
    })}
  </View>;
}

function Hero({ heading, subtitle, icon, tone = 'purple' }: { heading: string; subtitle: string; icon?: IconName; tone?: Tone }) {
  return <View style={styles.hero}>
    {icon && <View style={[styles.heroIcon, { backgroundColor: palette[tone].bg }]}><Icon name={icon} color={palette[tone].fg} size={35} /></View>}
    <Text accessibilityRole="header" style={styles.heroTitle}>{heading}</Text>
    <Text style={styles.heroSubtitle}>{subtitle}</Text>
  </View>;
}

function Banner({ heading, text, icon, tone = 'purple', onPress }: {
  heading: string; text: string; icon: IconName; tone?: Tone; onPress?: () => void;
}) {
  const { bg, fg } = palette[tone];
  const body = <><Icon name={icon} color={fg} size={22} /><View style={styles.copy}>
    <Text style={[styles.label, { color: fg }]}>{heading}</Text><Text style={[styles.body, { color: fg }]}>{text}</Text>
  </View></>;
  return onPress ? <Pressable accessibilityRole="button" style={[styles.banner, { backgroundColor: bg }]} onPress={onPress}>{body}</Pressable> :
    <View style={[styles.banner, { backgroundColor: bg }]}>{body}</View>;
}

function Row({ heading, text, icon, divided, done, onPress }: { heading: string; text?: string; icon: IconName; divided?: boolean; done?: boolean; onPress?: () => void }) {
  const body = <><IconTile name={icon} /><View style={styles.copy}><Text style={styles.label}>{heading}</Text>{text && <Text style={styles.body}>{text}</Text>}</View>
    {(onPress || done) && <Icon name={done ? 'check' : 'chevron'} size={18} />}</>;
  const layout = [styles.row, divided && styles.divided];
  return onPress ? <Pressable accessibilityRole="button" style={layout} onPress={onPress}>{body}</Pressable> : <View style={layout}>{body}</View>;
}

function SampleID({ review }: { review?: boolean }) {
  return <View style={[styles.card, styles.sampleCard]}><LinearGradient colors={['#dff3ec', '#f3fbf8']} style={styles.sample}>
    <Icon name="identity" color={palette.green.fg} size={34} />
    <View style={styles.copy}><Text style={[styles.label, { color: palette.green.fg }]}>{review ? 'Sample document preview' : 'Sample government ID'}</Text>
      <Text style={styles.body}>{review ? 'Front of ID' : 'Document illustration'}</Text></View>
  </LinearGradient></View>;
}

function OverviewCard({ step, heading, text, caption, hint, icon, children, onPress }: {
  step: number; heading: string; text: string; caption: string; hint: string; icon: IconName; children: ReactNode; onPress: () => void;
}) {
  return <View style={[styles.card, styles.overviewCard]}>
    <View style={styles.overviewHeading}><View style={[styles.stepDot, styles.stepCurrent, styles.miniDot]}><Text style={[styles.stepNumber, styles.white]}>{step}</Text></View>
      <View style={styles.copy}><Text style={styles.label}>{heading}</Text><Text style={styles.body}>{text}</Text></View></View>
    <Pressable accessibilityRole="button" accessibilityLabel={caption} onPress={onPress} style={[styles.capture, styles.overviewCapture]}>
      <View style={styles.previewCell}>{children}</View>
      <View style={styles.previewCell}><Icon name={icon} color={purple} size={25} /><Text style={[styles.label, styles.center]}>{caption}</Text><Text style={[styles.small, styles.center]}>{hint}</Text></View>
    </Pressable>
  </View>;
}

export function VerificationPreview({ entry, navigate }: { entry?: ViewName; navigate: NavigatePreview }) {
  const [view, setView] = useState(() => readView(entry));
  const [consent, setConsent] = useState(false);
  const [checked, setChecked] = useState(false);
  const [done, setDone] = useState(0);
  const [afterConsent, setAfterConsent] = useState<ViewName>('document');
  const [document, setDocument] = useState<DocumentType>('Pakistan CNIC');
  const [dialog, setDialog] = useState<'document' | 'privacy' | 'camera' | 'support'>();
  const [outcome, setOutcome] = useState<Outcome>();
  const [reason, setReason] = useState('');
  const [appealed, setAppealed] = useState(false);
  const [appealFrom, setAppealFrom] = useState<Outcome>('manual-review');

  useEffect(() => {
    if (Platform.OS !== 'web') return;
    const restore = () => { setView(readView(entry)); setDialog(undefined); };
    window.addEventListener('popstate', restore);
    return () => window.removeEventListener('popstate', restore);
  }, [entry]);

  function go(next: ViewName) {
    setDialog(undefined);
    setView(next);
    if (Platform.OS === 'web' && next !== view) {
      window.history.pushState(null, '', next === 'overview' ? '/verification' : '/verification?view=' + next);
    }
  }

  function back() {
    if (dialog) setDialog(undefined);
    else if (view === 'overview' || view === 'profile') navigate('home');
    else if (view === 'appeal') go(appealFrom);
    else go(previous[view] ?? 'overview');
  }

  useEffect(() => {
    if (Platform.OS !== 'android') return;
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => { back(); return true; });
    return () => subscription.remove();
  });

  function start(next: ViewName) {
    if (consent) go(next);
    else { setChecked(false); setAfterConsent(next); go('consent'); }
  }

  function finish(next: ViewName, completed: number) {
    setDone(previous => Math.max(previous, completed));
    go(next);
  }

  function showOutcome(next: Outcome) {
    setOutcome(next);
    go(next);
  }

  const overview = view === 'overview';
  const currentStep = overview ? Math.min(done, 3) : steps[view];
  const status = Object.prototype.hasOwnProperty.call(states, view) ? states[view as Outcome] : undefined;
  const statusView = status ? view as Outcome : undefined;
  const toProfile = () => {
    if (statusView) setOutcome(statusView);
    go('profile');
  };
  const openAppeal = () => {
    setAppealFrom(statusView ?? 'manual-review');
    setReason('');
    setAppealed(false);
    go('appeal');
  };
  const overviewSubmit = () => start(done >= 3 ? 'review' : (['document', 'selfie', 'face-match'] as const)[done] ?? 'document');

  return <View style={styles.outer}><KeyboardAvoidingView style={styles.shell} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
    <StatusBar barStyle={overview ? 'dark-content' : 'light-content'} />
    <LinearGradient colors={overview ? ['#ece8fa', '#eeedf9'] : ['#393297', '#5c2ed5', '#9149f6']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.headerFill} />
    <SafeAreaView edges={['top', 'bottom']} style={styles.safe}>
      <View style={styles.header}>
        <IconButton label="Go back" icon="back" color={overview ? ink : '#fff'} onPress={back} />
        <View style={styles.headerCopy}>
          <Text accessibilityRole="header" style={[styles.headerText, !overview && styles.white]}>{title[view]}</Text>
          {overview && <Text style={styles.body}>Verify your identity</Text>}
        </View>
        {overview ? <IconButton label="Verification help" icon="headset" onPress={() => setDialog('support')} /> : <View style={styles.headerSpacer} />}
      </View>
      <ScrollView key={view} style={styles.panel} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        {!overview && <LinearGradient colors={['#f2ecfa', surface, surface]} locations={[0, 0.42, 1]} style={StyleSheet.absoluteFill} />}
        {currentStep !== undefined && <Progress current={currentStep} overview={overview} completed={overview ? done : Math.max(done, currentStep)} />}
        {overview && <>
          <Banner heading="Why KYC Verification?" text="Verify your identity to build a trusted in-app community." icon="shield" />
          <OverviewCard step={1} heading="Upload Government ID" text="Use your CNIC, passport, or driver’s license." caption="Tap to Upload" hint="Preview a sample ID" icon="camera" onPress={() => start('document')}>
            <Image source={require('./assets/verification-sample-id.png')} accessibilityLabel="Fictional sample ID illustration" resizeMode="contain" style={styles.idImage} />
          </OverviewCard>
          <OverviewCard step={2} heading="Take a Selfie" text="Take a clear selfie to match your identity." caption="Take Selfie" hint="Preview the front camera step" icon="camera" onPress={() => start(done >= 1 ? 'selfie' : 'document')}>
            <Avatar source={portraits.ali} size={53} status="verified" />
          </OverviewCard>
          <OverviewCard step={3} heading="Face Verification" text="Follow the prompts to compare your face and ID." caption="Start Verification" hint="Follow the instructions" icon="faceScan" onPress={() => start(done >= 2 ? 'face-match' : done ? 'selfie' : 'document')}>
            <Avatar source={portraits.ali} size={53} status="verified" />
          </OverviewCard>
          <Banner heading="Verification Privacy" text="Review how verification information is used." icon="lock" tone="green" onPress={() => setDialog('privacy')} />
          <Button label="Submit for Verification" icon="check" onPress={overviewSubmit} />
        </>}
        {view === 'consent' && <>
          <Hero icon="shield" heading="Before you verify" subtitle="Review the identity checks and decide whether to continue." />
          <View style={styles.card}>
            <Row heading="Document scan" text="A sample government ID photo" icon="identity" />
            <Row heading="Camera capture" text="A sample selfie and face check" icon="faceScan" divided />
            <Row heading="Data use and retention" text="Read about verification privacy" icon="fileText" divided onPress={() => setDialog('privacy')} />
          </View>
          <Pressable accessibilityRole="checkbox" accessibilityLabel="Consent to use sample verification data" accessibilityState={{ checked }}
            onPress={() => setChecked(!checked)} style={[styles.banner, { backgroundColor: palette.purple.bg }]}>
            <View style={[styles.checkbox, checked && styles.checked]}>{checked && <Icon name="check" color="#fff" size={15} />}</View>
            <View style={styles.copy}><Text style={[styles.label, styles.purple]}>Consent</Text>
              <Text style={[styles.body, styles.purple]}>I agree to use the sample document and face capture in this preview.</Text></View>
          </Pressable>
          <View style={styles.actions}>
            <Button label="Agree and continue" disabled={!checked} onPress={() => { setConsent(true); go(afterConsent); }} />
            <Button label="Do this later" secondary onPress={() => go('overview')} />
          </View>
        </>}
        {view === 'document' && <>
          <Hero heading="Add your ID document" subtitle="Use an original document with readable details." />
          <View style={styles.fieldGroup}><Text style={styles.label}>Document type</Text>
            <Pressable accessibilityRole="button" accessibilityLabel={'Document type, ' + document} onPress={() => setDialog('document')} style={styles.field}>
              <Icon name="identity" size={18} /><Text style={[styles.body, styles.copy]}>{document}</Text><Icon name="down" size={18} />
            </Pressable></View>
          <SampleID />
          <View style={styles.actions}>
            <Button label="Take a photo" icon="camera" onPress={() => start('document-review')} />
            <Button label="Choose from photos" icon="gallery" secondary onPress={() => start('document-review')} />
          </View>
        </>}
        {view === 'document-review' && <>
          <Hero heading="Check the photo" subtitle="Make sure all four corners are visible and the details are clear." />
          <SampleID review />
          <View style={styles.actions}><Button label="Use this photo" onPress={() => consent ? finish('selfie', 1) : start('selfie')} />
            <Button label="Retake photo" secondary onPress={() => go('document')} /></View>
        </>}
        {(view === 'selfie' || view === 'face-match') && <>
          <Hero heading={view === 'selfie' ? 'Frame your face' : 'Follow the face check'} subtitle={view === 'selfie' ? 'Face the camera in even light and keep your eyes visible.' : 'Center your face and follow the capture instructions.'} />
          <View style={styles.capture}><Avatar source={portraits.ali} size={102} status="verified" /></View>
          {view === 'face-match' && <Banner heading="Keep your face inside the frame" text="Hold still when prompted." icon="faceScan" />}
          <View style={styles.actions}>{view === 'selfie' ? <>
            <Button label="Take selfie" icon="camera" onPress={() => consent ? finish('face-match', 2) : start('face-match')} />
            <Button label="Camera help" secondary onPress={() => setDialog('camera')} />
          </> : <Button label="Start face check" onPress={() => consent ? finish('review', 3) : start('review')} />}</View>
        </>}
        {view === 'review' && <>
          <Hero heading="Review your submission" subtitle="Check each item before sending it for review." />
          <View style={styles.card}>
            <Row heading="Government ID" text="Ready" icon="identity" done />
            <Row heading="Selfie" text="Ready" icon="camera" divided done />
            <Row heading="Face check" text="Capture complete" icon="faceScan" divided done />
          </View>
          <View style={styles.actions}><Button label="Submit for review" icon="send" onPress={() => consent ? showOutcome('pending') : start('review')} /></View>
        </>}
        {status && <>
          <Hero {...status} />
          {view === 'pending' && <Banner heading="Submission received" text="Your sample document and capture are queued for preview review." icon="shield" />}
          {view === 'approved' && <View style={styles.card}>
            <Row heading="Identity" text="Approved" icon="identity" done />
            <Row heading="Phone" text="Verified" icon="phone" divided done />
            <Row heading="Email" text="Verified" icon="mail" divided done />
          </View>}
          {view === 'retry' && <Banner heading="What to change" text="Use even lighting, keep all corners in view, and hold the camera still." icon="alert" />}
          {view === 'manual-review' && appealed && <Banner heading="Review request received" text="The request is recorded for this preview session." icon="check" tone="green" />}
          <View style={styles.actions}>
            {view === 'retry' ? <Button label="Retake ID photo" onPress={() => { setDone(0); start('document'); }} /> : <Button label="Back to profile" onPress={toProfile} />}
            {(view === 'retry' || view === 'manual-review') && <Button label="Contact support" secondary onPress={() => setDialog('support')} />}
          </View>
        </>}
        {view === 'appeal' && <>
          <Hero icon="support" heading="Request another review" subtitle="Tell the verification team why you think the decision should be reconsidered." />
          <View style={styles.fieldGroup}><Text style={styles.label}>Reason</Text><View style={styles.field}>
            <Icon name="chat" size={19} /><TextInput accessibilityLabel="Reason" placeholder="Explain your request" placeholderTextColor={muted}
              value={reason} onChangeText={setReason} maxLength={500} multiline style={styles.input} />
          </View></View>
          <View style={styles.actions}>
            <Button label="Submit review request" disabled={!reason.trim()} onPress={() => { setAppealed(true); setReason(''); showOutcome('manual-review'); }} />
            <Button label="Cancel" secondary onPress={() => go(appealFrom)} />
          </View>
        </>}
        {view === 'profile' && <>
          <View style={styles.profile}><Avatar source={portraits.ali} size={76} status={outcome === 'approved' ? 'verified' : undefined} /><Text accessibilityRole="header" style={styles.heroTitle}>Zargham Babar</Text><Text style={styles.body}>@zargham_babar</Text></View>
          <View style={styles.card}><Row heading="KYC Verification" text={outcome ? states[outcome].heading : 'Verify your identity'} icon="shield" onPress={() => go(outcome ?? 'overview')} /></View>
          <View style={styles.actions}><Button label="Preview verification outcomes" secondary onPress={() => setDialog('support')} /></View>
        </>}
      </ScrollView>
    </SafeAreaView>
    <Modal visible={!!dialog} transparent animationType="fade" onRequestClose={() => setDialog(undefined)}>
      <View style={styles.modalBackdrop}><View style={styles.modal} accessibilityViewIsModal>
        <Text accessibilityRole="header" style={styles.label}>{dialog === 'document' ? 'Document type' : dialog === 'privacy' ? 'Verification privacy' : dialog === 'camera' ? 'Camera help' : 'Verification help'}</Text>
        {dialog === 'document' && documentTypes.map((item, index) => <Row key={item} heading={item} icon="identity" divided={index > 0}
          onPress={() => { setDocument(item); setDialog(undefined); }} />)}
        {dialog === 'privacy' && <Text style={styles.body}>This preview uses fictional samples. It does not open your camera, collect an ID or selfie, or submit identity data.</Text>}
        {dialog === 'camera' && <Text style={styles.body}>Face the camera in even light and keep your eyes visible. The preview uses a sample portrait.</Text>}
        {dialog === 'support' && <>
          <Text style={styles.body}>Explore a sample status or request another review in this preview.</Text>
          <Row heading="Under review" icon="clock" onPress={() => showOutcome('pending')} />
          <Row heading="Identity verified" icon="verified" divided onPress={() => showOutcome('approved')} />
          <Row heading="Retake ID photo" icon="identity" divided onPress={() => showOutcome('retry')} />
          <Row heading="Manual review" icon="clock" divided onPress={() => showOutcome('manual-review')} />
          <Row heading="Request another review" icon="support" divided onPress={openAppeal} />
        </>}
        <Button label="Close" secondary onPress={() => setDialog(undefined)} />
      </View></View>
    </Modal>
  </KeyboardAvoidingView></View>;
}

const styles = StyleSheet.create({
  outer: { flex: 1, alignItems: 'center', backgroundColor: '#f5f4f7' },
  shell: { flex: 1, width: '100%', maxWidth: 430, backgroundColor: surface },
  headerFill: { position: 'absolute', top: 0, left: 0, right: 0, height: 126 },
  safe: { flex: 1, minHeight: 0 },
  header: { minHeight: 59, paddingHorizontal: 10, flexDirection: 'row', alignItems: 'center' },
  headerCopy: { flex: 1, alignItems: 'center', minWidth: 0, gap: 2 },
  headerText: { fontFamily: bold, fontSize: 21, color: ink, textAlign: 'center' },
  headerSpacer: { width: 42 },
  panel: { flex: 1, minHeight: 0, backgroundColor: surface },
  content: { flexGrow: 1, gap: 10, paddingHorizontal: 12, paddingTop: 16, paddingBottom: 12 },
  stepper: { flexDirection: 'row', position: 'relative', marginBottom: 10, paddingBottom: 4 },
  stepLine: { position: 'absolute', left: '12.5%', right: '12.5%', top: 14, height: 1, backgroundColor: '#d8cfe6' },
  step: { flex: 1, minWidth: 0, alignItems: 'center', gap: 6 },
  stepDot: { width: 29, height: 29, borderRadius: 15, alignItems: 'center', justifyContent: 'center', backgroundColor: '#ece7f2' },
  miniDot: { width: 22, height: 22, borderRadius: 11 },
  stepCurrent: { backgroundColor: purple },
  stepDone: { backgroundColor: palette.green.bg },
  stepNumber: { fontFamily: bold, fontSize: 12, color: muted },
  stepLabel: { fontFamily: bold, fontSize: 10, color: muted, textAlign: 'center' },
  white: { color: '#fff' },
  purple: { color: purple },
  hero: { alignItems: 'center', gap: 11, paddingTop: 9, paddingBottom: 5 },
  heroIcon: { width: 68, height: 68, borderRadius: 23, alignItems: 'center', justifyContent: 'center' },
  heroTitle: { color: ink, fontFamily: bold, fontSize: 26, lineHeight: 31, letterSpacing: -0.8, textAlign: 'center' },
  heroSubtitle: { color: muted, fontFamily: regular, fontSize: 15, lineHeight: 20, maxWidth: 335, textAlign: 'center' },
  card: { backgroundColor: '#fff', borderColor: '#e4dfe9', borderWidth: 1, borderRadius: 16, paddingHorizontal: 12 },
  overviewCard: { gap: 7, paddingVertical: 10 },
  overviewHeading: { flexDirection: 'row', alignItems: 'flex-start', gap: 7 },
  overviewCapture: { minHeight: 68, paddingVertical: 6, flexDirection: 'row' },
  previewCell: { flex: 1, minWidth: 0, alignItems: 'center', justifyContent: 'center', gap: 3 },
  idImage: { width: '88%', maxWidth: 138, height: 59, borderRadius: 8 },
  capture: { minHeight: 144, alignItems: 'center', justifyContent: 'center', borderRadius: 17, borderWidth: 1, borderStyle: 'dashed', borderColor: '#c4b6d8', backgroundColor: '#f2ebfa' },
  copy: { flex: 1, minWidth: 0, gap: 3 },
  center: { textAlign: 'center' },
  label: { fontFamily: bold, color: ink, fontSize: 14, lineHeight: 18 },
  body: { fontFamily: regular, color: muted, fontSize: 13, lineHeight: 18 },
  small: { fontFamily: regular, color: muted, fontSize: 11, lineHeight: 15 },
  banner: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, padding: 12, borderRadius: 15 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 9, minHeight: 51, paddingVertical: 7 },
  divided: { borderTopWidth: 1, borderTopColor: '#e8e5ed' },
  sampleCard: { paddingVertical: 12 },
  sample: { minHeight: 69, borderRadius: 12, paddingHorizontal: 13, paddingVertical: 10, alignItems: 'center', flexDirection: 'row', gap: 12 },
  fieldGroup: { gap: 6 },
  field: { minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 9, paddingHorizontal: 12, backgroundColor: '#f2ebfa', borderRadius: 15, borderWidth: 1, borderColor: '#e1d9e9' },
  input: { flex: 1, minWidth: 0, minHeight: 42, color: ink, fontSize: 14, fontFamily: regular, paddingVertical: 9 },
  checkbox: { width: 18, height: 18, borderRadius: 3, borderWidth: 2, borderColor: purple, justifyContent: 'center', alignItems: 'center' },
  checked: { backgroundColor: purple },
  actions: { marginTop: 'auto', paddingTop: 10, gap: 7 },
  button: { minHeight: 43, borderRadius: 24, overflow: 'hidden', paddingHorizontal: 12, paddingVertical: 8, alignItems: 'center', justifyContent: 'center' },
  secondary: { borderWidth: 1, borderColor: '#9c7dc9', backgroundColor: '#f2ebfa' },
  buttonContent: { position: 'relative', flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'center' },
  buttonText: { fontFamily: bold, fontSize: 15, lineHeight: 19, flexShrink: 1, textAlign: 'center' },
  faded: { opacity: 0.58 },
  profile: { alignItems: 'center', gap: 8, padding: 10 },
  modalBackdrop: { flex: 1, backgroundColor: '#21153766', padding: 20, justifyContent: 'center', alignItems: 'center' },
  modal: { padding: 16, width: '100%', maxWidth: 370, backgroundColor: '#fff', borderRadius: 17, gap: 5 },
});
