import { useEffect, useRef, useState } from 'react';
import { BackHandler, Image, Keyboard, KeyboardAvoidingView, Platform, Pressable, ScrollView, StatusBar, StyleSheet, Text, TextInput, View } from 'react-native';
import type { TextInputProps } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { useFonts } from 'expo-font';
import { Inter_400Regular } from '@expo-google-fonts/inter/400Regular';
import { Inter_600SemiBold } from '@expo-google-fonts/inter/600SemiBold';
import { Inter_700Bold } from '@expo-google-fonts/inter/700Bold';
import { Icon } from './AuthIcon';
import type { IconName } from './AuthIcon';
import { SettingsPreview } from './SettingsPreview';
import { SeparationPreview } from './SeparationPreview';
import { VerificationPreview } from './VerificationPreview';
import { PartnerPreview } from './PartnerPreview';
import { ChatPreview } from './ChatPreview';
import { InnerPreview } from './InnerPreview';
import { chatEntryPath, partnerEntryPath, previewPaths, readPreviewPage } from './PreviewNavigation';
import type { OpenChat, PartnerView, PreviewPage, VerificationView, SeparationView, SettingsView } from './PreviewNavigation';

type Screen = 'welcome' | 'sign-up' | 'sign-in' | 'reset-password' | 'verify-email' | 'reset-link-sent' | 'new-password';
type FieldName = 'name' | 'username' | 'email' | 'password' | 'terms' | 'code' | 'confirmation';
type Errors = Partial<Record<FieldName, string>>;

const routes: Record<Screen, string> = {
  welcome: 'Welcome',
  'sign-up': 'Create account',
  'sign-in': 'Sign in',
  'reset-password': 'Reset password',
  'verify-email': 'Verify email',
  'reset-link-sent': 'Check your email',
  'new-password': 'Choose a password',
};

function Button({ label, onPress, secondary = false, icon }: { label: string; onPress: () => void; secondary?: boolean; icon?: IconName }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [styles.button, !secondary && styles.primaryButton, secondary && styles.secondaryButton, pressed && styles.pressed]}>
      {!secondary && <LinearGradient colors={['#8238ff', '#6722e7', '#5722d4']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />}
      {icon && <View style={styles.buttonIcon}><Icon name={icon} color="#fff" size={16} /></View>}
      <Text style={[styles.buttonLabel, secondary && styles.secondaryLabel]}>{label}</Text>
    </Pressable>
  );
}

type FieldProps = TextInputProps & { label: string; icon?: IconName; error?: string; showPassword?: boolean; togglePassword?: () => void };

function Field({ label, icon, error, showPassword, togglePassword, ...input }: FieldProps) {
  const [focused, setFocused] = useState(false);
  return (
    <View style={styles.fieldGroup}>
      <Text style={styles.label}>{label}</Text>
      <View style={[styles.field, focused && styles.focused, error && styles.invalid]}>
        {icon && <Icon name={icon} />}
        <TextInput
          {...input}
          accessibilityLabel={label}
          accessibilityHint={error}
          placeholderTextColor="#4c4756"
          secureTextEntry={togglePassword ? !showPassword : undefined}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          style={styles.input}
        />
        {togglePassword && (
          <Pressable accessibilityRole="button" accessibilityLabel={showPassword ? 'Hide password' : 'Show password'} onPress={togglePassword} style={styles.iconButton}>
            <Icon name={showPassword ? 'eyeOff' : 'eye'} />
          </Pressable>
        )}
      </View>
      {error && <Text accessibilityLiveRegion="polite" style={styles.error}>{error}</Text>}
    </View>
  );
}

function HeroIcon({ icon }: { icon: IconName }) {
  if (icon === 'brand') {
    return <Image source={require('./assets/jaanify-icon.png')} style={styles.markTile} resizeMode="contain" />;
  }

  return (
    <LinearGradient colors={['#f0e8fa', '#e3d3f7']} style={styles.markTile}>
      <Icon name={icon} color="#5c2bd7" size={30} />
    </LinearGradient>
  );
}

const portraits = [
  { name: 'Zargham Babar', image: require('./assets/ali.png') },
  { name: 'Aqsa Zargham', image: require('./assets/hamna.png') },
];

function CoupleCard() {
  return (
    <LinearGradient colors={['#f2e7fa', '#fff']} end={{ x: 1, y: 0.65 }} style={styles.couple}>
      <View style={styles.coupleRow}>
        {portraits.map(({ name, image }) => (
          <View key={name} style={styles.person}>
            <View>
              <Image source={image} style={styles.avatar} />
              <View style={styles.avatarCheck}><Icon name="check" color="#fff" size={11} /></View>
            </View>
            <Text style={styles.personName}>{name}</Text>
          </View>
        ))}
        <View style={styles.heart}><Icon name="heart" color="#5c2bd7" size={22} /></View>
      </View>
      <View style={styles.badge}>
        <Icon name="shield" color="#146341" size={14} />
        <Text style={styles.badgeText}>Verified couple</Text>
      </View>
      <Text style={styles.coupleDetail}>Together since January 2025</Text>
    </LinearGradient>
  );
}

function CodeField({ code, onChange, onSubmit, error }: {
  code: string; onChange: (value: string) => void; onSubmit: () => void; error?: string;
}) {
  const input = useRef<TextInput>(null);
  const [focused, setFocused] = useState(false);
  return (
    <View>
      <View style={styles.codeRow}>
        {Array.from({ length: 6 }, (_, index) => (
          <Pressable key={index} accessible={false} onPress={() => input.current?.focus()}
            style={[styles.codeCell, focused && index === Math.min(code.length, 5) && styles.focused, error && styles.invalid]}>
            <Text style={styles.codeDigit}>{code[index] ?? '–'}</Text>
          </Pressable>
        ))}
        <TextInput ref={input} accessibilityLabel="Verification code" keyboardType="number-pad"
          autoComplete="one-time-code" maxLength={6} value={code} onChangeText={onChange}
          onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
          onSubmitEditing={onSubmit} caretHidden style={styles.codeInput} />
      </View>
      {!!error && <Text accessibilityLiveRegion="polite" style={styles.error}>{error}</Text>}
    </View>
  );
}

const previousScreen: Record<Screen, Screen> = {
  welcome: 'welcome',
  'sign-up': 'welcome',
  'sign-in': 'welcome',
  'verify-email': 'sign-up',
  'reset-password': 'sign-in',
  'reset-link-sent': 'reset-password',
  'new-password': 'reset-link-sent',
};

function initialScreen(): Screen {
  if (Platform.OS === 'web' && typeof window !== 'undefined') {
    const key = window.location.hash.slice(1);
    if (Object.prototype.hasOwnProperty.call(routes, key)) return key as Screen;
  }
  return 'welcome';
}

const validEmail = (email: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
const previewCode = '123456';

function Auth() {
  const [screen, setScreen] = useState<Screen>(initialScreen);
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [resendAt, setResendAt] = useState(() => Date.now() + 42000);
  const [remaining, setRemaining] = useState(42);
  const [resetRequested, setResetRequested] = useState(false);
  const [code, setCode] = useState('');
  const [accepted, setAccepted] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [message, setMessage] = useState('');
  const [policyOpen, setPolicyOpen] = useState(false);

  function switchScreen(next: Screen) {
    Keyboard.dismiss();
    setScreen(next);
    setPassword('');
    setConfirmation('');
    setShowConfirmation(false);
    setCode('');
    setShowPassword(false);
    setErrors({});
    setMessage('');
    setPolicyOpen(false);
  }

  function go(next: Screen) {
    switchScreen(next);
    if (Platform.OS === 'web' && typeof window !== 'undefined') {
      window.history.pushState(null, '', previewPaths.signup + window.location.search + (next === 'welcome' ? '' : '#' + next));
    }
  }

  useEffect(() => {
    if (Platform.OS !== 'web' || typeof window === 'undefined') return;
    const restore = () => switchScreen(initialScreen());
    window.addEventListener('popstate', restore);
    return () => window.removeEventListener('popstate', restore);
  }, []);

  useEffect(() => {
    if (Platform.OS !== 'android' || screen === 'welcome') return;
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      switchScreen(previousScreen[screen]);
      return true;
    });
    return () => subscription.remove();
  }, [screen]);

  useEffect(() => {
    if (screen !== 'verify-email') return;
    const tick = () => setRemaining(Math.max(0, Math.ceil((resendAt - Date.now()) / 1000)));
    tick();
    const timer = setInterval(tick, 250);
    return () => clearInterval(timer);
  }, [resendAt, screen]);

  function update(key: FieldName, change: (value: string) => void) {
    return (value: string) => {
      change(value);
      setErrors((previous) => ({ ...previous, [key]: undefined }));
      setMessage('');
    };
  }

  function submit() {
    Keyboard.dismiss();
    const nextErrors: Errors = {};

    if (screen === 'verify-email') {
      if (code !== previewCode) {
        setErrors({ code: 'Use 123456 to verify in this preview.' });
      } else {
        go('sign-in');
        setMessage('Preview verification complete. You can try the sign-in form.');
      }
      return;
    }

    if (screen === 'new-password') {
      if (password.length < 8) nextErrors.password = 'Use at least 8 characters.';
      if (!confirmation || confirmation !== password) nextErrors.confirmation = 'Enter the same password again.';
      setErrors(nextErrors);
      if (Object.keys(nextErrors).length === 0) {
        go('sign-in');
        setMessage('Password reset preview complete.');
      }
      return;
    }

    if (!validEmail(email)) nextErrors.email = 'Enter a valid email address.';
    if (screen === 'sign-up') {
      if (!name.trim()) nextErrors.name = 'Enter your full name.';
      if (!/^@?[a-zA-Z0-9_]{3,24}$/.test(username.trim())) {
        nextErrors.username = 'Use 3–24 letters, numbers, or underscores.';
      }
      if (password.length < 8) nextErrors.password = 'Use at least 8 characters.';
      if (!accepted) nextErrors.terms = 'Select the checkbox to continue.';
    }
    if (screen === 'sign-in' && !password) nextErrors.password = 'Enter your password.';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    switch (screen) {
      case 'sign-up':
        setResendAt(Date.now() + 42000);
        go('verify-email');
        break;
      case 'reset-password':
        setResetRequested(true);
        go('reset-link-sent');
        break;
      case 'sign-in':
        setPassword('');
        setShowPassword(false);
        setMessage('Sign-in form validated. Account authentication is pending.');
        break;
    }
  }

  const isSignup = screen === 'sign-up';
  const isSignin = screen === 'sign-in';
  const isReset = screen === 'reset-password';
  const isVerification = screen === 'verify-email';
  const isWelcome = screen === 'welcome';
  const isResetSent = screen === 'reset-link-sent';
  const isNewPassword = screen === 'new-password';
  const maskedEmail = validEmail(email) ? email.trim().replace(/^(.).*@/, '$1•••@') : 'a•••@example.com';
  const heroIcon = isWelcome || isSignin ? 'brand' : isReset || isNewPassword ? 'key' : 'mailCheck';
  const title = {
    welcome: 'Welcome to\nLinksay',
    'sign-up': 'Create your account',
    'sign-in': 'Welcome back',
    'verify-email': 'Check your inbox',
    'reset-password': 'Reset your password',
    'reset-link-sent': 'Reset link sent',
    'new-password': 'Create a new password',
  }[screen];
  const subtitle = {
    welcome: 'A space to chat, share, and stay close.',
    'sign-up': 'Choose a username your contacts can find.',
    'sign-in': 'Sign in to return to your conversations.',
    'verify-email': `Enter the six-digit code sent to\n${maskedEmail}.`,
    'reset-password': 'We’ll send you a link to choose a new password.',
    'reset-link-sent': 'If the address matches an account, a reset link will arrive shortly.',
    'new-password': 'Use this password the next time you sign in.',
  }[screen];

  return (
    <View style={styles.centerShell}>
      <KeyboardAvoidingView style={styles.shell} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <StatusBar barStyle="dark-content" />
        <LinearGradient
          colors={['#f2ebfb', '#f7f2fc', '#faf9fd']}
          locations={[0, 0.45, 1]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={StyleSheet.absoluteFill}
        />
        <SafeAreaView edges={['top', 'bottom']} style={styles.safe}>
          <ScrollView key={screen} contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
            <View style={styles.hero}>
              {!isSignup && <HeroIcon icon={heroIcon} />}
              <Text accessibilityRole="header" style={styles.title}>{title}</Text>
              <Text style={[styles.subtitle, (isReset || isResetSent) && styles.resetSubtitle]}>{subtitle}</Text>
            </View>

            {isWelcome && <CoupleCard />}

            {isSignup && (
              <>
                <Field label="Full name" icon="person" placeholder="Zargham Babar" value={name} onChangeText={update('name', setName)} autoComplete="name" maxLength={80} error={errors.name} />
                <Field label="Username" icon="at" placeholder="@zargham_babar" value={username} onChangeText={update('username', setUsername)} autoComplete="username-new" autoCapitalize="none" autoCorrect={false} maxLength={25} error={errors.username} />
              </>
            )}
            {(isSignup || isSignin || isReset) && (
              <Field label={isReset ? "Account email" : "Email"} icon="mail" placeholder="zargham@example.com" value={email} onChangeText={update('email', setEmail)} autoComplete="email" keyboardType="email-address" autoCapitalize="none" autoCorrect={false} maxLength={254} error={errors.email} />
            )}
            {(isSignup || isSignin) && (
              <Field label="Password" icon="lock" placeholder={isSignup ? 'Enter a password' : 'Enter your password'} value={password} onChangeText={update('password', setPassword)} autoComplete={isSignup ? 'new-password' : 'current-password'} autoCapitalize="none" autoCorrect={false} showPassword={showPassword} togglePassword={() => setShowPassword(!showPassword)} maxLength={128} onSubmitEditing={submit} error={errors.password} />
            )}
            {isVerification && (
              <>
                <CodeField code={code} onChange={update('code', (value) => setCode(value.replace(/\D/g, '')))} onSubmit={submit} error={errors.code} />
                <Pressable disabled={remaining > 0} accessibilityRole="button" style={styles.notice}
                  onPress={() => { setResendAt(Date.now() + 42000); setMessage('Use 123456 to verify in this preview.'); }}>
                  <Icon name="clock" color="#5c2bd7" size={17} />
                  <View style={styles.termsText}>
                    <Text style={styles.link}>{remaining ? `Resend available in 00:${String(remaining).padStart(2, '0')}` : 'Resend code'}</Text>
                    <Text style={styles.termsDetail}>You can change your email if the address is incorrect.</Text>
                  </View>
                </Pressable>
              </>
            )}
            {isNewPassword && (
              <>
                <Field label="New password" icon="lock" placeholder="Enter a new password" value={password} onChangeText={update('password', setPassword)} autoComplete="new-password" autoCapitalize="none" autoCorrect={false} showPassword={showPassword} togglePassword={() => setShowPassword(!showPassword)} maxLength={128} error={errors.password} />
                <Field label="Confirm password" icon="lock" placeholder="Enter it again" value={confirmation} onChangeText={update('confirmation', setConfirmation)} autoComplete="new-password" autoCapitalize="none" autoCorrect={false} showPassword={showConfirmation} togglePassword={() => setShowConfirmation(!showConfirmation)} maxLength={128} onSubmitEditing={submit} error={errors.confirmation} />
              </>
            )}
            {isResetSent && resetRequested && (
              <Pressable accessibilityRole="button" onPress={() => go('new-password')} style={styles.textAction}>
                <Text style={styles.link}>Open demo reset link</Text>
              </Pressable>
            )}
            {isSignin && (
              <Pressable accessibilityRole="button" onPress={() => go('reset-password')} style={styles.textAction}>
                <Text style={styles.link}>Forgot password?</Text>
              </Pressable>
            )}
            {isSignup && (
              <View style={[styles.terms, errors.terms && styles.invalid]}>
                <View style={styles.termsRow}>
                  <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: accepted }} accessibilityLabel="Accept Terms and Privacy Policy for this preview" style={styles.checkboxTarget} onPress={() => {
                    setAccepted(!accepted);
                    setErrors((previous) => ({ ...previous, terms: undefined }));
                  }}>
                    <View style={[styles.checkbox, accepted && styles.checkboxChecked]}>{accepted && <Icon name="check" color="#fff" size={15} />}</View>
                  </Pressable>
                  <Pressable accessibilityRole="button" accessibilityState={{ expanded: policyOpen }} style={styles.termsText} onPress={() => setPolicyOpen(!policyOpen)}>
                    <Text style={styles.link}>Terms and Privacy Policy</Text>
                    <Text style={styles.termsDetail}>Review both before creating an account.</Text>
                  </Pressable>
                </View>
                {policyOpen && <Text style={styles.termsDetail}>This preview does not create an account or send the form data. Linksay’s Terms and Privacy Policy will be linked when account registration is available.</Text>}
                {errors.terms && <Text accessibilityLiveRegion="polite" style={styles.error}>{errors.terms}</Text>}
              </View>
            )}

            {!!message && <Text accessibilityLiveRegion="polite" style={styles.feedback}>{message}</Text>}
            <View style={styles.actions}>
              {isWelcome ? (
                <>
                  <Button icon="arrow" label="Get started" onPress={() => go('sign-up')} />
                  <Button label="Sign in" onPress={() => go('sign-in')} secondary />
                </>
              ) : (
                <>
                  <Button label={isReset ? 'Send reset link' : isResetSent ? 'Back to sign in' : isNewPassword ? 'Save new password' : routes[screen]} onPress={isResetSent ? () => go('sign-in') : submit} />
                  {isResetSent && <Button label="Send again" onPress={() => {
                    if (!validEmail(email)) return go('reset-password');
                    setResetRequested(true);
                    setMessage('Use the demo reset link to continue.');
                  }} secondary />}
                  {isSignin && <Button label="Create an account" onPress={() => go('sign-up')} secondary />}
                  {isReset && <Button label="Back to sign in" onPress={() => go('sign-in')} secondary />}
                  {isVerification && <Button label="Change email address" onPress={() => go('sign-up')} secondary />}
                </>
              )}
            </View>
          </ScrollView>
        </SafeAreaView>
      </KeyboardAvoidingView>
    </View>
  );
}

export default function App() {
  const [fontsLoaded, fontError] = useFonts({ Inter_400Regular, Inter_600SemiBold, Inter_700Bold });
  const [page, setPage] = useState(readPreviewPage);

  useEffect(() => {
    if (Platform.OS !== 'web') return;
    const restore = () => setPage(readPreviewPage());
    window.addEventListener('popstate', restore);
    window.addEventListener('hashchange', restore);
    return () => {
      window.removeEventListener('popstate', restore);
      window.removeEventListener('hashchange', restore);
    };
  }, []);

  const [chatEntry, setChatEntry] = useState<OpenChat>();

  const [partnerEntry, setPartnerEntry] = useState<PartnerView>();

  const [verificationEntry, setVerificationEntry] = useState<VerificationView>();

  const [separationEntry, setSeparationEntry] = useState<SeparationView>();

  const [settingsEntry, setSettingsEntry] = useState<SettingsView>();

  function navigate(next: PreviewPage, entry?: OpenChat | PartnerView | VerificationView | SeparationView | SettingsView) {
    if (page === next) return;
    if (next === 'chats') setChatEntry(entry as OpenChat | undefined);
    if (next === 'partner') setPartnerEntry(entry as PartnerView | undefined);
    if (next === 'settings') setSettingsEntry(entry as SettingsView | undefined);
    if (next === 'separation') setSeparationEntry(entry as SeparationView | undefined);
    if (next === 'verification') setVerificationEntry(entry as VerificationView | undefined);
    if (Platform.OS === 'web') {
      const path = next === 'chats' ? chatEntryPath(entry as OpenChat | undefined) :
        next === 'partner' ? partnerEntryPath(entry as PartnerView | undefined) :
        (next === 'verification' || next === 'separation' || next === 'settings') && entry ? previewPaths[next] + '?view=' + entry : previewPaths[next];
      window.history.pushState(null, '', path);
    }
    setPage(next);
  }

  if (!fontsLoaded && !fontError) return <View style={styles.centerShell} />;
  return (
    <SafeAreaProvider>
      {page === 'signup' ? <Auth /> : page === 'chats' ? <ChatPreview entry={chatEntry} navigate={navigate} /> : page === 'partner' ? <PartnerPreview entry={partnerEntry} navigate={navigate} /> : page === 'verification' ? <VerificationPreview entry={verificationEntry} navigate={navigate} /> : page === 'separation' ? <SeparationPreview entry={separationEntry} navigate={navigate} /> : page === 'settings' ? <SettingsPreview navigate={navigate} entry={settingsEntry} /> : <InnerPreview page={page} navigate={navigate} />}
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  centerShell: { flex: 1, alignItems: 'center', backgroundColor: '#f5f4f7' },
  shell: { flex: 1, width: '100%', maxWidth: 430, overflow: 'hidden', backgroundColor: '#f2ebfb' },
  safe: { flex: 1, minHeight: 0 },
  scroll: { flexGrow: 1, gap: 15, paddingHorizontal: 24, paddingTop: 56, paddingBottom: 24 },
  hero: { alignItems: 'center', gap: 8, marginBottom: 12 },
  markTile: { width: 68, height: 68, borderRadius: 22, marginBottom: 8, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 28, lineHeight: 31, letterSpacing: -1.05, fontFamily: 'Inter_700Bold', color: '#17142b', textAlign: 'center' },
  subtitle: { color: '#4e4958', fontSize: 14, lineHeight: 19, fontFamily: 'Inter_400Regular', textAlign: 'center', maxWidth: 335 },
  resetSubtitle: { maxWidth: 310 },
  couple: { borderWidth: 1, borderColor: '#e3dfe8', borderRadius: 16, alignItems: 'center', paddingHorizontal: 6, paddingVertical: 21, gap: 10 },
  coupleRow: { width: '100%', maxWidth: 318, flexDirection: 'row', justifyContent: 'space-evenly', alignItems: 'flex-start', marginBottom: 3 },
  person: { flex: 1, alignItems: 'center', gap: 8 },
  personName: { color: '#17142b', fontSize: 14, fontFamily: 'Inter_700Bold', textAlign: 'center' },
  avatar: { width: 70, height: 70, borderRadius: 35, borderWidth: 1.5, borderColor: '#fff' },
  avatarCheck: { position: 'absolute', right: 0, bottom: 0, width: 19, height: 19, backgroundColor: '#12a664', borderWidth: 2, borderColor: '#fff', borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  heart: { position: 'absolute', top: 28, left: '50%', marginLeft: -21, width: 42, height: 42, borderRadius: 21, backgroundColor: '#eee6fb', alignItems: 'center', justifyContent: 'center' },
  badge: { backgroundColor: '#c7f2d9', borderRadius: 20, paddingHorizontal: 9, paddingVertical: 4, flexDirection: 'row', alignItems: 'center', gap: 5 },
  badgeText: { color: '#146341', fontSize: 12, fontFamily: 'Inter_700Bold' },
  coupleDetail: { color: '#4e4958', fontSize: 12, fontFamily: 'Inter_400Regular', textAlign: 'center' },
  fieldGroup: { gap: 6 },
  label: { color: '#17142b', fontSize: 13, fontFamily: 'Inter_700Bold' },
  field: { minHeight: 46, borderRadius: 13, borderWidth: 1, borderColor: '#e4ddea', backgroundColor: '#f4edfd', paddingLeft: 11, paddingRight: 3, flexDirection: 'row', alignItems: 'center', gap: 7 },
  focused: { borderColor: '#6835df' },
  invalid: { borderColor: '#b6385d' },
  input: { flex: 1, minWidth: 0, minHeight: 44, fontSize: 14, fontFamily: 'Inter_400Regular', paddingVertical: 8, color: '#17142b' },
  iconButton: { width: 34, minHeight: 44, justifyContent: 'center', alignItems: 'center' },
  terms: { borderRadius: 12, borderWidth: 1, borderColor: 'transparent', backgroundColor: '#eaddf9', padding: 13 },
  termsRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  checkboxTarget: { minWidth: 19, minHeight: 35, alignItems: 'center', paddingTop: 2 },
  termsText: { flex: 1 },
  checkbox: { width: 14, height: 14, borderWidth: 2, borderColor: '#602bd7', borderRadius: 3, alignItems: 'center', justifyContent: 'center' },
  checkboxChecked: { backgroundColor: '#602bd7' },
  link: { color: '#5c2bd7', fontSize: 14, fontFamily: 'Inter_600SemiBold' },
  termsDetail: { color: '#5c2bd7', fontSize: 13, lineHeight: 17, marginTop: 3, fontFamily: 'Inter_400Regular' },
  textAction: { alignSelf: 'flex-start', justifyContent: 'center', minHeight: 26 },
  codeRow: { position: 'relative', flexDirection: 'row', gap: 9 },
  codeCell: { flex: 1, minWidth: 0, height: 46, borderWidth: 1, borderColor: '#e4ddea', borderRadius: 10, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' },
  codeDigit: { color: '#4e4958', fontSize: 17, fontFamily: 'Inter_700Bold' },
  codeInput: { ...StyleSheet.absoluteFillObject, opacity: 0 },
  notice: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, borderRadius: 12, backgroundColor: '#eaddf9', padding: 13 },
  error: { color: '#a21d47', fontSize: 12, lineHeight: 16, marginTop: 3 },
  feedback: { padding: 10, borderRadius: 12, backgroundColor: '#eae0f9', color: '#412275', fontSize: 13, lineHeight: 18 },
  actions: { gap: 10, marginTop: 'auto', paddingTop: 10 },
  button: { minHeight: 48, paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999, overflow: 'hidden', flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'center' },
  buttonIcon: { position: 'relative' },
  primaryButton: { boxShadow: '0 3px 9px rgba(91, 33, 208, 0.15)' },
  secondaryButton: { backgroundColor: '#f4edfd', borderWidth: 1, borderColor: '#9d80ce' },
  buttonLabel: { color: '#fff', fontSize: 14, fontFamily: 'Inter_700Bold', textAlign: 'center' },
  secondaryLabel: { color: '#5c2bd7' },
  pressed: { opacity: 0.82 },
});
