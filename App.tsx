import { useEffect, useState } from 'react';
import { BackHandler, Image, Keyboard, KeyboardAvoidingView, Platform, Pressable, ScrollView, StatusBar, StyleSheet, Text, TextInput, View } from 'react-native';
import type { TextInputProps } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';

type Screen = 'welcome' | 'sign-up' | 'sign-in' | 'reset-password' | 'verify-email';
type IconName = 'back' | 'person' | 'at' | 'mail' | 'lock' | 'eye' | 'eyeOff' | 'check';
type FieldName = 'name' | 'username' | 'email' | 'password' | 'terms' | 'code';
type Errors = Partial<Record<FieldName, string>>;

const routes: Record<Screen, string> = {
  welcome: 'Welcome',
  'sign-up': 'Create account',
  'sign-in': 'Sign in',
  'reset-password': 'Reset password',
  'verify-email': 'Verify email',
};

const iconPaths: Record<IconName, string> = {
  back: 'm15 18-6-6 6-6',
  person: 'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2 M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z',
  at: 'M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0Zm0 0v2a2 2 0 0 0 4 0v-2a8 8 0 1 0-4 7',
  mail: 'M3 5h18v14H3z M3 6l9 7 9-7',
  lock: 'M5 10h14v11H5z M8 10V7a4 4 0 0 1 8 0v3',
  eye: 'M2 12s3.5-6.5 10-6.5S22 12 22 12s-3.5 6.5-10 6.5S2 12 2 12Z M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
  eyeOff: 'm3 3 18 18 M10 6a11 11 0 0 1 2-.2c6.5 0 10 6.2 10 6.2a16 16 0 0 1-3.1 3.6 M6.5 7.5A16 16 0 0 0 2 12s3.5 6.5 10 6.5a10.5 10.5 0 0 0 4-.8',
  check: 'm5 12 4 4L19 6',
};

function Icon({ name, color = '#504762', size = 20 }: { name: IconName; color?: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" accessible={false}>
      <Path d={iconPaths[name]} fill="none" stroke={color} strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

function Button({ label, onPress, secondary = false }: { label: string; onPress: () => void; secondary?: boolean }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [styles.button, secondary && styles.secondaryButton, pressed && styles.pressed]}>
      {!secondary && <LinearGradient colors={['#8237ff', '#621ce5', '#5321ce']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />}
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
          placeholderTextColor="#615773"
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

function BrandMark() {
  return (
    <LinearGradient colors={['#f2e7ff', '#e3d4f7']} style={styles.markTile}>
      <Image source={require('./assets/linksay-mark.png')} resizeMode="contain" style={styles.mark} />
    </LinearGradient>
  );
}

function initialScreen(): Screen {
  if (Platform.OS === 'web' && typeof window !== 'undefined') {
    const key = window.location.hash.slice(1);
    if (key === 'sign-up' || key === 'sign-in' || key === 'reset-password' || key === 'verify-email') return key;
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
      switchScreen(screen === 'reset-password' ? 'sign-in' : screen === 'verify-email' ? 'sign-up' : 'welcome');
      return true;
    });
    return () => subscription.remove();
  }, [screen]);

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
        setErrors({ code: 'Enter the six-digit preview code shown above.' });
      } else {
        go('sign-in');
        setMessage('Preview verification complete. You can try the sign-in form.');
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
        go('verify-email');
        break;
      case 'reset-password':
        setMessage('Reset form validated. Email delivery will be available when authentication is connected.');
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
  const progress = isWelcome ? 0 : isSignup ? 1 : isVerification ? 2 : null;
  const back = () => go(isReset ? 'sign-in' : isVerification ? 'sign-up' : 'welcome');

  return (
    <View style={styles.centerShell}>
      <KeyboardAvoidingView style={styles.shell} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <StatusBar barStyle="light-content" backgroundColor="#4530a8" />
        <LinearGradient colors={['#3a309b', '#5a30d5', '#9649fc']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
        <SafeAreaView edges={['top']} style={styles.safe}>
          <View style={styles.header}>
            {!isWelcome && (
              <Pressable accessibilityRole="button" accessibilityLabel="Go back" onPress={back} style={styles.back}>
                <Icon name="back" color="#fff" size={26} />
              </Pressable>
            )}
            <Text accessibilityRole="header" style={styles.headerTitle}>{routes[screen]}</Text>
          </View>
          <LinearGradient colors={['#f0e7fc', '#f8f5fc', '#f9f7fc']} locations={[0, 0.45, 1]} start={{x:0,y:0}} end={{x:1,y:1}} style={styles.panel}>
            <ScrollView key={screen} contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
              <View style={styles.hero}>
                {(isWelcome || isSignin) && <BrandMark />}
                <Text accessibilityRole="header" style={styles.title}>
                  {isWelcome ? 'Welcome to Linksay' : isSignup ? 'Create your account' : isSignin ? 'Welcome back' : isReset ? 'Reset your password' : 'Check your inbox'}
                </Text>
                <Text style={styles.subtitle}>
                  {isWelcome ? 'A space to chat, share, and stay close.' : isSignup ? 'Choose a username your contacts can find.' : isSignin ? 'Sign in to return to your conversations.' : isReset ? 'Enter the email address for your account.' : 'Email delivery is simulated. Use 123456 to preview verification.'}
                </Text>
              </View>

              {isWelcome && (
                <View style={styles.couple}>
                  <Image accessibilityLabel="Sample portraits of Ali and Hamna" accessible source={require('./assets/linksay-couple.png')} resizeMode="contain" style={styles.portraits} />
                  <View style={styles.portraitNames}><Text style={styles.label}>Ali Khan</Text><Text style={styles.label}>Hamna Khan</Text></View>
                </View>
              )}

              {isSignup && (
                <>
                  <Field label="Full name" icon="person" placeholder="Ali Khan" value={name} onChangeText={update('name', setName)} autoComplete="name" maxLength={80} error={errors.name} />
                  <Field label="Username" icon="at" placeholder="@ali_khan786" value={username} onChangeText={update('username', setUsername)} autoComplete="username-new" autoCapitalize="none" autoCorrect={false} maxLength={25} error={errors.username} />
                </>
              )}
              {(isSignup || isSignin || isReset) && (
                <Field label="Email" icon="mail" placeholder="ali@example.com" value={email} onChangeText={update('email', setEmail)} autoComplete="email" keyboardType="email-address" autoCapitalize="none" autoCorrect={false} maxLength={254} error={errors.email} />
              )}
              {(isSignup || isSignin) && (
                <Field label="Password" icon="lock" placeholder={isSignup ? 'Enter a password' : 'Enter your password'} value={password} onChangeText={update('password', setPassword)} autoComplete={isSignup ? 'new-password' : 'current-password'} autoCapitalize="none" autoCorrect={false} showPassword={showPassword} togglePassword={() => setShowPassword(!showPassword)} maxLength={128} onSubmitEditing={submit} error={errors.password} />
              )}
              {isVerification && (
                <Field label="Verification code" placeholder="000000" value={code} onChangeText={update('code', (value) => setCode(value.replace(/\D/g, '')))} keyboardType="number-pad" autoComplete="one-time-code" maxLength={6} onSubmitEditing={submit} error={errors.code} />
              )}
              {isSignin && (
                <Pressable accessibilityRole="button" onPress={() => go('reset-password')} style={styles.textAction}>
                  <Text style={styles.link}>Forgot password?</Text>
                </Pressable>
              )}
              {isSignup && (
                <View style={[styles.terms, errors.terms && styles.invalid]}>
                  <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: accepted }} accessibilityLabel="Accept Terms and Privacy Policy for this preview" style={styles.checkboxTarget} onPress={() => {
                    setAccepted(!accepted);
                    setErrors((previous) => ({ ...previous, terms: undefined }));
                  }}>
                    <View style={[styles.checkbox, accepted && styles.checkboxChecked]}>{accepted && <Icon name="check" color="#fff" size={15} />}</View>
                    <View style={styles.termsText}>
                      <Text style={styles.link}>Terms and Privacy Policy</Text>
                      <Text style={styles.termsDetail}>Review both before creating an account.</Text>
                    </View>
                  </Pressable>
                  <Pressable accessibilityRole="button" style={styles.textAction} onPress={() => setPolicyOpen(!policyOpen)}>
                    <Text style={styles.policyLink}>{policyOpen ? 'Hide preview details' : 'Review preview details'}</Text>
                  </Pressable>
                  {policyOpen && <Text style={styles.termsDetail}>This preview does not create an account or send the form data. Linksay’s Terms and Privacy Policy will be linked when account registration is available.</Text>}
                  {errors.terms && <Text accessibilityLiveRegion="polite" style={styles.error}>{errors.terms}</Text>}
                </View>
              )}

              {!!message && <Text accessibilityLiveRegion="polite" style={styles.feedback}>{message}</Text>}
              <View style={styles.actions}>
                {isWelcome ? (
                  <>
                    <Button label="Get started" onPress={() => go('sign-up')} />
                    <Button label="Sign in" onPress={() => go('sign-in')} secondary />
                  </>
                ) : (
                  <>
                    <Button label={isReset ? 'Send reset link' : routes[screen]} onPress={submit} />
                    {isSignin && <Button label="Create an account" onPress={() => go('sign-up')} secondary />}
                    {isReset && <Button label="Back to sign in" onPress={() => go('sign-in')} secondary />}
                    {isVerification && <Button label="Change email address" onPress={() => go('sign-up')} secondary />}
                  </>
                )}
              </View>
            </ScrollView>
          </LinearGradient>
        </SafeAreaView>
        <SafeAreaView edges={['bottom']} style={styles.footer}>
          {progress === null ? <Text style={styles.footerText}>Linksay</Text> : (
            <View accessible accessibilityLabel={'Step ' + (progress + 1) + ' of 3'} style={styles.dots}>
              {[0, 1, 2].map((step) => <View key={step} style={[styles.dot, step === progress && styles.activeDot]} />)}
            </View>
          )}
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
  shell: { flex: 1, width: '100%', maxWidth: 480, overflow: 'hidden', backgroundColor: '#6531df' },
  safe: { flex: 1, minHeight: 0, paddingTop: Platform.OS === 'web' ? 25 : 0 },
  header: { minHeight: 62, justifyContent: 'center', paddingHorizontal: 52, alignItems: 'center' },
  back: { position: 'absolute', left: 9, minWidth: 44, minHeight: 44, justifyContent: 'center', alignItems: 'center' },
  headerTitle: { color: '#fff', fontSize: 20, fontWeight: '700', textAlign: 'center' },
  panel: { flex: 1, minHeight: 0, borderTopLeftRadius: 25, borderTopRightRadius: 25, overflow: 'hidden' },
  scroll: { flexGrow: 1, gap: 11, paddingHorizontal: 13, paddingTop: 21, paddingBottom: 12 },
  hero: { alignItems: 'center', gap: 9, marginBottom: 2 },
  markTile: { width: 68, height: 68, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
  mark: { width: 52, height: 52 },
  title: { fontSize: 27, letterSpacing: -0.7, fontWeight: '800', color: '#171334', textAlign: 'center' },
  subtitle: { color: '#4f4664', fontSize: 14, lineHeight: 20, textAlign: 'center' },
  couple: { borderWidth: 1, borderColor: '#ebdff2', borderRadius: 16, padding: 12, backgroundColor: '#f8eef9', marginTop: 6 },
  portraits: { width: '100%', height: 145 },
  portraitNames: { flexDirection: 'row', justifyContent: 'space-around' },
  fieldGroup: { gap: 4 },
  label: { color: '#171334', fontSize: 13, fontWeight: '700' },
  field: { minHeight: 46, borderRadius: 16, borderWidth: 1, borderColor: '#ddd0eb', backgroundColor: '#f0eafa', paddingLeft: 11, paddingRight: 5, flexDirection: 'row', alignItems: 'center', gap: 8 },
  focused: { borderColor: '#6f36df' },
  invalid: { borderColor: '#b6385d' },
  input: { flex: 1, minWidth: 0, minHeight: 44, fontSize: 15, paddingVertical: 9, color: '#171334' },
  iconButton: { minWidth: 44, minHeight: 44, justifyContent: 'center', alignItems: 'center' },
  terms: { borderRadius: 14, borderWidth: 1, borderColor: 'transparent', backgroundColor: '#e9def8', padding: 9 },
  checkboxTarget: { flexDirection: 'row', alignItems: 'flex-start', gap: 11, minHeight: 44 },
  termsText: { flex: 1 },
  checkbox: { width: 19, height: 19, borderWidth: 2, borderColor: '#602bd7', borderRadius: 4, alignItems: 'center', justifyContent: 'center', marginTop: 1 },
  checkboxChecked: { backgroundColor: '#602bd7' },
  link: { color: '#5726d5', fontSize: 14, fontWeight: '700' },
  policyLink: { color: '#5726d5', fontSize: 12, textDecorationLine: 'underline' },
  termsDetail: { color: '#54319a', fontSize: 12, lineHeight: 17, marginTop: 3 },
  textAction: { alignSelf: 'flex-start', justifyContent: 'center', minHeight: 32 },
  error: { color: '#a21d47', fontSize: 12, lineHeight: 16 },
  feedback: { padding: 10, borderRadius: 12, backgroundColor: '#eae0f9', color: '#412275', fontSize: 13, lineHeight: 18 },
  actions: { gap: 8, marginTop: 'auto', paddingTop: 10 },
  button: { minHeight: 46, paddingHorizontal: 14, paddingVertical: 9, borderRadius: 999, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
  secondaryButton: { backgroundColor: '#f0eafa', borderWidth: 1, borderColor: '#8a63d0' },
  buttonLabel: { color: '#fff', fontSize: 16, fontWeight: '700', textAlign: 'center' },
  secondaryLabel: { color: '#5726d5' },
  pressed: { opacity: 0.82 },
  footer: { backgroundColor: '#f9f7fc', borderTopLeftRadius: 20, borderTopRightRadius: 20, minHeight: 62, paddingVertical: 15, alignItems: 'center', justifyContent: 'center' },
  footerText: { color: '#534969', fontSize: 13 },
  dots: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  dot: { width: 7, height: 7, borderRadius: 10, backgroundColor: '#dcd1ec' },
  activeDot: { width: 19, backgroundColor: '#602bd7' },
});
