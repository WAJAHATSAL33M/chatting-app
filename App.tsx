import { ScrollView, StatusBar, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

const designAreas = [
  ['Chats', 'Inbox, conversations, contacts, and new messages'],
  ['Partner', 'Invitations, active partnership, and separation'],
  ['Verification', 'Sign-up, identity document, selfie, and review'],
  ['Profile and premium', 'Profile details, verification status, and plan management'],
  ['Settings', 'Account, privacy, notifications, reporting, and blocking'],
] as const;

export default function App() {
  return (
    <SafeAreaProvider>
      <StatusBar barStyle="dark-content" />
      <SafeAreaView style={styles.page}>
        <ScrollView contentContainerStyle={styles.scroll}>
          <View style={styles.content}>
            <Text accessibilityRole="header" style={styles.title}>CoupleChat</Text>
            <Text style={styles.description}>Design preview workspace</Text>
            <View style={styles.list}>
              {designAreas.map(([title, description]) => (
                <View key={title} style={styles.row}>
                  <Text accessibilityRole="header" style={styles.label}>{title}</Text>
                  <Text style={styles.description}>{description}</Text>
                </View>
              ))}
            </View>
          </View>
        </ScrollView>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: '#f8f6fc' },
  scroll: { paddingHorizontal: 24, paddingVertical: 32 },
  content: { width: '100%', maxWidth: 520, alignSelf: 'center', gap: 8 },
  title: { color: '#281347', fontSize: 36, fontWeight: '700' },
  description: { color: '#514762', fontSize: 16, lineHeight: 24 },
  list: { marginTop: 16, gap: 10 },
  row: { padding: 16, gap: 4, backgroundColor: '#ffffff', borderRadius: 12 },
  label: { color: '#281347', fontSize: 18, fontWeight: '600' },
});
