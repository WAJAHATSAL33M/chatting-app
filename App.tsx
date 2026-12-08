import { useEffect, useRef, useState } from 'react';
import { BackHandler, Image, Keyboard, KeyboardAvoidingView, Platform, Pressable, ScrollView, StatusBar, StyleSheet, Text, TextInput, View } from 'react-native';
import type { TextInputProps } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';

type Screen = 'welcome' | 'sign-up' | 'sign-in' | 'reset-password' | 'verify-email' | 'reset-link-sent' | 'new-password';
type IconName = 'back' | 'person' | 'at' | 'mail' | 'lock' | 'eye' | 'eyeOff' | 'check' | 'brand' | 'heart' | 'shield' | 'arrow' | 'mailCheck' | 'key' | 'clock';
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

const iconPaths: Record<IconName, string> = {
  back: 'm15 18-6-6 6-6',
  person: 'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2 M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z',
  at: 'M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0Zm0 0v2a2 2 0 0 0 4 0v-2a8 8 0 1 0-4 7',
  mail: 'M5 5h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Z M3 7l8 5a2 2 0 0 0 2 0l8-5',
  lock: 'M6 10h12a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2Z M8 10V7a4 4 0 0 1 8 0v3',
  eye: 'M2 12s3.5-6.5 10-6.5S22 12 22 12s-3.5 6.5-10 6.5S2 12 2 12Z M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
  eyeOff: 'm3 3 18 18 M10 6a11 11 0 0 1 2-.2c6.5 0 10 6.2 10 6.2a16 16 0 0 1-3.1 3.6 M6.5 7.5A16 16 0 0 0 2 12s3.5 6.5 10 6.5a10.5 10.5 0 0 0 4-.8',
  check: 'm5 12 4 4L19 6',
  brand: 'M20 13 13 20a2 2 0 0 1-3 0l-7-7A5.5 5.5 0 0 1 11 5l1 1 1-1a5.5 5.5 0 0 1 8 8l-2 2 M12 6 9 9a1.8 1.8 0 0 0 2.5 2.5l1.3-1.3a2 2 0 0 1 2.8 0l3 3a1.7 1.7 0 0 1-2.4 2.4 1.7 1.7 0 0 1-2.4 2.4',
  heart: 'M20.8 4.6a5.5 5.5 0 0 0-7.8 0l-1 1-1-1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z',
  shield: 'M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z m-3-11 2 2 4-4',
  arrow: 'M4 12h16m-8-8 8 8-8 8',
  mailCheck: 'M12 20H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v7 M2 7l9 6a2 2 0 0 0 2 0l9-6 m-6 12 2 2 4-4',
  key: 'M21 8a6 6 0 0 1-7.2 5.9L11 17H8v3H5v2H2v-4L9.2 11A6 6 0 1 1 21 8Z M16 7h.01',
  clock: 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0Z M12 6v6l4 2',

};

function Icon({ name, color = '#4c4756', size = 20 }: { name: IconName; color?: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" accessible={false}>
      <Path d={iconPaths[name]} fill="none" stroke={color} strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

function Button({ label, onPress, secondary = false, icon }: { label: string; onPress: () => void; secondary?: boolean; icon?: IconName }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [styles.button, secondary && styles.secondaryButton, pressed && styles.pressed]}>
      {!secondary && <LinearGradient colors={['#8237ff', '#621ce5', '#5321ce']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />}
      {icon && <Icon name={icon} color="#fff" size={16} />}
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
  return (
    <LinearGradient colors={['#f0e8fa', '#e3d3f7']} style={styles.markTile}>
      <Icon name={icon} color="#5c2bd7" size={34} />
    </LinearGradient>
  );
}

const portraits = [
  { name: 'Ali Khan', image: require('./assets/ali.jpg') },
  { name: 'Hamna Khan', image: require('./assets/hamna.jpg') },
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
        <View style={styles.heart}><Icon name="heart" color="#5c2bd7" size={23} /></View>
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
      window.history.pushState(null, '', next === 'welcome' ? window.location.pathname + window.location.search : '#' + next);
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
  const back = () => go(previousScreen[screen]);

  return (
    <View style={styles.centerShell}>
      <KeyboardAvoidingView style={styles.shell} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <StatusBar barStyle="light-content" backgroundColor="#4530a8" />
        <LinearGradient colors={['#3b3299', '#5630ce', '#9045f7']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.headerGradient} />
        <SafeAreaView edges={['top', 'bottom']} style={styles.safe}>
          <View style={styles.header}>
            <Pressable accessibilityRole="button" accessibilityLabel="Go back" disabled={isWelcome} onPress={back} style={styles.back}>
                <Icon name="back" color="#fff" size={26} />
            </Pressable>
            <Text accessibilityRole="header" style={styles.headerTitle}>{routes[screen]}</Text>
          </View>
          <LinearGradient colors={['#f1ebfa', '#f8f5fb', '#f8f6fb']} locations={[0, 0.45, 1]} start={{x:0,y:0}} end={{x:1,y:1}} style={styles.panel}>
            <ScrollView key={screen} contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
              <View style={styles.hero}>
                {!isSignup && <HeroIcon icon={heroIcon} />}
                <Text accessibilityRole="header" style={styles.title}>{title}</Text>
                <Text style={[styles.subtitle, isReset && styles.resetSubtitle]}>{subtitle}</Text>
              </View>

              {isWelcome && <CoupleCard />}

              {isSignup && (
                <>
                  <Field label="Full name" icon="person" placeholder="Ali Khan" value={name} onChangeText={update('name', setName)} autoComplete="name" maxLength={80} error={errors.name} />
                  <Field label="Username" icon="at" placeholder="@ali_khan786" value={username} onChangeText={update('username', setUsername)} autoComplete="username-new" autoCapitalize="none" autoCorrect={false} maxLength={25} error={errors.username} />
                </>
              )}
              {(isSignup || isSignin || isReset) && (
                <Field label={isReset ? "Account email" : "Email"} icon="mail" placeholder="ali@example.com" value={email} onChangeText={update('email', setEmail)} autoComplete="email" keyboardType="email-address" autoCapitalize="none" autoCorrect={false} maxLength={254} error={errors.email} />
              )}
              {(isSignup || isSignin) && (
                <Field label="Password" icon="lock" placeholder={isSignup ? 'Enter a password' : 'Enter your password'} value={password} onChangeText={update('password', setPassword)} autoComplete={isSignup ? 'new-password' : 'current-password'} autoCapitalize="none" autoCorrect={false} showPassword={showPassword} togglePassword={() => setShowPassword(!showPassword)} maxLength={128} onSubmitEditing={submit} error={errors.password} />
              )}
              {isVerification && (
                <>
                  <CodeField code={code} onChange={update('code', (value) => setCode(value.replace(/\D/g, '')))} onSubmit={submit} error={errors.code} />
                  <Pressable disabled={remaining > 0} accessibilityRole="button" style={styles.notice}
                    onPress={() => { setResendAt(Date.now() + 42000); setMessage('Use 123456 to verify in this preview.'); }}>
                    <Icon name="clock" color="#5c2bd7" size={20} />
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
          </LinearGradient>
        </SafeAreaView>
      </KeyboardAvoidingView>
    </View>
  );
}

export default function App() {
  return <SafeAreaProvider><Auth /></SafeAreaProvider>;
}

const styles = StyleSheet.create({
  centerShell: { flex: 1, alignItems: 'center', backgroundColor: '#ede7f8' },
  shell: { flex: 1, width: '100%', maxWidth: 480, overflow: 'hidden', backgroundColor: '#5630ce' },
  safe: { flex: 1, minHeight: 0, backgroundColor: 'transparent' },
  headerGradient: { position: 'absolute', top: 0, left: 0, right: 0, height: 110 },
  header: { minHeight: 60, justifyContent: 'center', paddingHorizontal: 50, alignItems: 'center' },
  back: { position: 'absolute', left: 9, minWidth: 44, minHeight: 44, justifyContent: 'center', alignItems: 'center' },
  headerTitle: { color: '#fff', fontSize: 21, fontWeight: '700', textAlign: 'center' },
  panel: { flex: 1, minHeight: 0, borderTopLeftRadius: 24, borderTopRightRadius: 24, overflow: 'hidden' },
  scroll: { flexGrow: 1, gap: 10, paddingHorizontal: 12, paddingTop: 25, paddingBottom: 10 },
  hero: { alignItems: 'center', gap: 10, marginBottom: 5 },
  markTile: { width: 68, height: 68, borderRadius: 23, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 27, lineHeight: 28, letterSpacing: -0.8, fontWeight: '800', color: '#17142b', textAlign: 'center' },
  subtitle: { color: '#4e4958', fontSize: 15, lineHeight: 19, textAlign: 'center', maxWidth: 335, marginTop: 3 },
  resetSubtitle: { maxWidth: 272 },
  couple: { borderWidth: 1, borderColor: '#e3dfe8', borderRadius: 16, alignItems: 'center', paddingHorizontal: 12, paddingVertical: 16, gap: 6 },
  coupleRow: { width: '100%', maxWidth: 318, flexDirection: 'row', justifyContent: 'space-evenly', alignItems: 'flex-start', marginBottom: 3 },
  person: { flex: 1, alignItems: 'center', gap: 5 },
  personName: { color: '#17142b', fontSize: 15, fontWeight: '700', textAlign: 'center' },
  avatar: { width: 73, height: 73, borderRadius: 37, borderWidth: 1.5, borderColor: '#fff' },
  avatarCheck: { position: 'absolute', right: 0, bottom: 0, width: 19, height: 19, backgroundColor: '#12a664', borderWidth: 2, borderColor: '#fff', borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  heart: { position: 'absolute', top: 28, left: '50%', marginLeft: -21, width: 42, height: 42, borderRadius: 21, backgroundColor: '#eee6fb', alignItems: 'center', justifyContent: 'center' },
  badge: { backgroundColor: '#c7f2d9', borderRadius: 20, paddingHorizontal: 9, paddingVertical: 4, flexDirection: 'row', alignItems: 'center', gap: 5 },
  badgeText: { color: '#146341', fontSize: 12, fontWeight: '700' },
  coupleDetail: { color: '#4e4958', fontSize: 13, textAlign: 'center' },
  fieldGroup: { gap: 5 },
  label: { color: '#17142b', fontSize: 13, fontWeight: '700' },
  field: { minHeight: 44, borderRadius: 16, borderWidth: 1, borderColor: '#dcd5e4', backgroundColor: '#f1ebfa', paddingLeft: 11, paddingRight: 3, flexDirection: 'row', alignItems: 'center', gap: 7 },
  focused: { borderColor: '#6835df' },
  invalid: { borderColor: '#b6385d' },
  input: { flex: 1, minWidth: 0, minHeight: 42, fontSize: 14, paddingVertical: 8, color: '#17142b' },
  iconButton: { width: 34, minHeight: 42, justifyContent: 'center', alignItems: 'center' },
  terms: { borderRadius: 15, borderWidth: 1, borderColor: 'transparent', backgroundColor: '#e8dff6', padding: 10 },
  termsRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  checkboxTarget: { minWidth: 19, minHeight: 35, alignItems: 'center', paddingTop: 2 },
  termsText: { flex: 1 },
  checkbox: { width: 17, height: 17, borderWidth: 2, borderColor: '#602bd7', borderRadius: 3, alignItems: 'center', justifyContent: 'center' },
  checkboxChecked: { backgroundColor: '#602bd7' },
  link: { color: '#5c2bd7', fontSize: 14, fontWeight: '700' },
  termsDetail: { color: '#5c2bd7', fontSize: 13, lineHeight: 17, marginTop: 3 },
  textAction: { alignSelf: 'flex-start', justifyContent: 'center', minHeight: 26 },
  codeRow: { position: 'relative', flexDirection: 'row', gap: 6 },
  codeCell: { flex: 1, minWidth: 0, height: 44, borderWidth: 1, borderColor: '#ded9e4', borderRadius: 10, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' },
  codeDigit: { color: '#4e4958', fontSize: 17, fontWeight: '700' },
  codeInput: { ...StyleSheet.absoluteFillObject, opacity: 0 },
  notice: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, borderRadius: 15, backgroundColor: '#e8dff6', padding: 10 },
  error: { color: '#a21d47', fontSize: 12, lineHeight: 16, marginTop: 3 },
  feedback: { padding: 10, borderRadius: 12, backgroundColor: '#eae0f9', color: '#412275', fontSize: 13, lineHeight: 18 },
  actions: { gap: 7, marginTop: 'auto', paddingTop: 10 },
  button: { minHeight: 43, paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999, overflow: 'hidden', flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'center' },
  secondaryButton: { backgroundColor: '#f1ebfa', borderWidth: 1, borderColor: '#8d73bf' },
  buttonLabel: { color: '#fff', fontSize: 15, fontWeight: '700', textAlign: 'center' },
  secondaryLabel: { color: '#5c2bd7' },
  pressed: { opacity: 0.82 },
});
