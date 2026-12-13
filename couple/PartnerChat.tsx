import { useEffect, useRef, useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import {
  addDoc, collection, limit, onSnapshot, orderBy, query, serverTimestamp,
  type Firestore, type Timestamp,
} from "firebase/firestore";

type Message = { id: string; text: string; author: string; createdAt: Timestamp | null };

export function PartnerChat({ db, relationshipId, uid }: {
  db: Firestore; relationshipId: string; uid: string;
}) {
  const [messages, setMessages] = useState<Message[]>();
  const [draft, setDraft] = useState("");
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const sendingRef = useRef(false);

  useEffect(() => {
    const latest = query(collection(db, "couples", relationshipId, "messages"),
      orderBy("createdAt", "desc"), limit(50));
    return onSnapshot(latest, { includeMetadataChanges: true }, (snapshot) => {
      if (snapshot.metadata.fromCache) {
        setMessages(undefined);
        return;
      }
      setMessages(snapshot.docs.map((item) => ({
        ...(item.data() as Omit<Message, "id">), id: item.id,
      })).reverse());
    }, () => {
      setMessages(undefined);
      setError("Could not open this conversation. Check your connection and partner status.");
    });
  }, [db, relationshipId]);

  async function send() {
    const text = draft.trim();
    if (!text || !messages || sendingRef.current) return;
    sendingRef.current = true;
    setSending(true);
    setError("");
    try {
      await addDoc(collection(db, "couples", relationshipId, "messages"), {
        text, author: uid, createdAt: serverTimestamp(),
      });
      setDraft((current) => current === draft ? "" : current);
    } catch {
      setError("Could not send your message. Check your connection and partner status.");
    } finally {
      sendingRef.current = false;
      setSending(false);
    }
  }

  return <View style={styles.container}>
    {messages === undefined && !error && <Text style={styles.status}>Connecting to your conversation…</Text>}
    {messages?.length === 0 && <Text style={styles.status}>Send the first message to your partner.</Text>}
    {messages?.map((message) => {
      const own = message.author === uid;
      return <View key={message.id} style={[styles.bubble, own && styles.own]}>
        <Text selectable style={styles.message}>{message.text}</Text>
        <Text style={styles.status}>{own ? "You" : "Partner"}{message.createdAt
          ? " · " + message.createdAt.toDate().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })
          : " · Sending…"}</Text>
      </View>;
    })}
    {!!error && <Text accessibilityLiveRegion="polite" style={styles.status}>{error}</Text>}
    <TextInput accessibilityLabel="Message" placeholder="Write a message" value={draft}
      onChangeText={setDraft} multiline maxLength={2000} style={styles.input} />
    <Pressable accessibilityRole="button" onPress={() => void send()} disabled={!messages || !draft.trim() || sending}
      style={({ pressed }) => [styles.send, (pressed || !messages || !draft.trim() || sending) && styles.disabled]}>
      <Text style={styles.buttonText}>{sending ? "Sending…" : "Send message"}</Text>
    </Pressable>
  </View>;
}

const styles = StyleSheet.create({
  container: { gap: 10 },
  bubble: { alignSelf: "flex-start", maxWidth: "90%", backgroundColor: "#fff", borderRadius: 14, padding: 12, gap: 4 },
  own: { alignSelf: "flex-end", backgroundColor: "#fce7f3" },
  message: { color: "#24121d", fontSize: 16 },
  status: { color: "#615362", fontSize: 13 },
  input: { backgroundColor: "#fff", minHeight: 48, padding: 12, borderRadius: 12, borderWidth: 1, borderColor: "#f0d6e4", color: "#24121d" },
  send: { minHeight: 44, padding: 12, alignSelf: "flex-end", borderRadius: 12, backgroundColor: "#be185d", justifyContent: "center" },
  disabled: { opacity: 0.5 },
  buttonText: { color: "#fff", fontWeight: "600" },
});
