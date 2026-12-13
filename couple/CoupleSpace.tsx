import { useEffect, useRef, useState } from "react";
import { Image, Platform, Pressable, ScrollView, StyleSheet, Switch, Text, TextInput, View } from "react-native";
import { createUserWithEmailAndPassword, onAuthStateChanged, signInWithEmailAndPassword, signOut } from "firebase/auth";
import type { User } from "firebase/auth";
import {
  addDoc, collection, deleteDoc, doc, getDocFromServer, onSnapshot, runTransaction, serverTimestamp, setDoc, Timestamp, updateDoc, writeBatch,
} from "firebase/firestore";
import type { DocumentData, Firestore } from "firebase/firestore";
import { deviceAlerts, requestDeviceAlerts, syncDeviceAlerts } from "./alerts";
import type { CoupleAlarm } from "./alerts";
import { useVideoPlayer, VideoView } from "expo-video";
import { createMediaKey, openMedia, pickMedia, removeMedia, uploadMedia } from "./media";
import type { OpenedMedia, PickedMedia } from "./media";
import { coupleFirebase } from "./firebase";
import { PartnerChat } from "./PartnerChat";
import { dateText, dayNumber, daysUntil, profileDefaults, profileLabels, sections } from "./model";

type Client = NonNullable<ReturnType<typeof coupleFirebase>>;
type Data = Record<string, string | boolean | number>;
type Entry = DocumentData & { id: string };
type Field = { key: string; label: string; choices?: string[]; kind?: "switch" | "date" | "integer" | "datetime" };
const t = (key: string, label: string): Field => ({ key, label });
const d = (key: string, label: string): Field => ({ key, label, kind: "date" });
const s = (key: string, label: string): Field => ({ key, label, kind: "switch" });
const c = (key: string, label: string, choices: string[]): Field => ({ key, label, choices });

const forms: Record<string, Field[]> = {
  dates: [c("category", "Category", ["Birthday", "Anniversary", "First meeting", "Engagement", "Wedding", "Custom"]), d("date", "Event date"), s("annual", "Repeat annually"), c("reminder", "Reminder", ["None", "On the day", "Day before", "Week before"])],
  memories: [d("date", "Memory date"), t("location", "Location (optional)")],
  wishlist: [c("category", "Category", ["Gift", "Travel", "Date idea", "Shopping", "Experience", "Custom"]), t("image", "Image HTTPS URL (optional)"), t("price", "Estimated price (optional)"), c("priority", "Priority", ["Normal", "High", "Low"]), d("date", "Target date (optional)"), s("completed", "Completed")],
  goals: [c("category", "Category", ["Travel", "Financial", "Relationship", "Health & fitness", "Personal development", "Future plans", "Custom"]), d("startDate", "Start date"), d("date", "Target date"), { key: "progress", label: "Progress (0–100)", kind: "integer" }, t("milestones", "Subtasks and milestones (one per line)")],
  reminders: [{ key: "when", label: "Date and time (YYYY-MM-DD HH:MM)", kind: "datetime" }, c("repeat", "Repeat", ["None", "Daily", "Weekly", "Monthly", "Yearly"]), c("priority", "Priority", ["Normal", "High", "Low"]), s("notify", "Notification preference"), s("completed", "Completed")],
  notes: [c("background", "Card background", ["Blush", "Rose", "Lavender"])],
};

const preferenceCategories = ["Food and drinks", "Music and movies", "Hobbies and activities", "Gifts", "Favourite places", "Habits", "Personal preferences", "Custom"];
type Preference = { kind: "Like" | "Dislike"; category: string; text: string };

function preferencesFrom(value: unknown): Preference[] {
  if (typeof value !== "string" || !value) return [];
  try {
    const entries = JSON.parse(value);
    return Array.isArray(entries) ? entries.filter((entry) =>
      (entry?.kind === "Like" || entry?.kind === "Dislike") && typeof entry.category === "string" && typeof entry.text === "string") : [];
  } catch { return []; }
}

function PreferencesEditor({ value, onChange }: { value: unknown; onChange: (value: string) => void }) {
  const items = preferencesFrom(value);
  const [entry, setEntry] = useState<Preference>({ kind: "Like", category: preferenceCategories[0], text: "" });
  const [editing, setEditing] = useState<number | null>(null);
  const reset = () => {
    setEditing(null);
    setEntry({ kind: "Like", category: preferenceCategories[0], text: "" });
  };
  return <View style={styles.group}>
    <Text style={styles.title}>Likes & Dislikes</Text>
    {items.map((item, index) => <View key={index} style={styles.group}>
      <Text style={styles.message}>{item.kind} · {item.category} · {item.text}</Text>
      <View style={styles.actions}>
        <Button label="Edit preference" secondary onPress={() => { setEditing(index); setEntry(item); }} />
        <Button label="Delete preference" secondary onPress={() => {
          onChange(JSON.stringify(items.filter((_, id) => id !== index))); reset();
        }} />
      </View>
    </View>)}
    <FieldControl field={c("kind", "Preference type", ["Like", "Dislike"])} value={entry.kind}
      onChange={(kind) => setEntry({ ...entry, kind: kind === "Dislike" ? "Dislike" : "Like" })} />
    <FieldControl field={c("category", "Preference category", preferenceCategories)} value={entry.category}
      onChange={(category) => setEntry({ ...entry, category: String(category) })} />
    <FieldControl field={t("text", "Preference")} value={entry.text}
      onChange={(value) => setEntry({ ...entry, text: String(value).slice(0, 180) })} />
    <Button label={editing === null ? "Add preference" : "Update preference"} secondary disabled={!entry.text.trim()}
      onPress={() => {
        const next = { ...entry, text: entry.text.trim() };
        onChange(JSON.stringify(editing === null ? [...items, next] : items.map((item, index) => index === editing ? next : item)));
        reset();
      }} />
  </View>;
}

function Button({ label, onPress, secondary = false, disabled = false }: {
  label: string; onPress: () => void; secondary?: boolean; disabled?: boolean;
}) {
  return <Pressable accessibilityRole="button" accessibilityState={{ disabled }} disabled={disabled}
    onPress={onPress} style={[styles.button, secondary && styles.secondary, disabled && styles.disabled]}>
    <Text style={[styles.buttonText, secondary && styles.secondaryText]}>{label}</Text>
  </Pressable>;
}

function FieldControl({ field, value, onChange }: { field: Field; value?: Data[string]; onChange: (value: string | boolean) => void }) {
  if (field.kind === "switch") return <View style={styles.line}><Text style={styles.label}>{field.label}</Text>
    <Switch accessibilityLabel={field.label} value={value === true} onValueChange={onChange} trackColor={{ true: "#be185d" }} />
  </View>;
  if (field.choices) return <View style={styles.group}><Text style={styles.label}>{field.label}</Text>
    <View style={styles.actions}>{field.choices.map((option) =>
      <Button key={option} label={option} secondary={value !== option} onPress={() => onChange(option)} />)}</View></View>;
  return <View style={styles.group}><Text style={styles.label}>{field.label}</Text>
    <TextInput accessibilityLabel={field.label} style={styles.input} value={String(value ?? "")}
      placeholder={field.kind === "date" ? "YYYY-MM-DD" : undefined} onChangeText={onChange}
      keyboardType={field.kind === "integer" ? "number-pad" : "default"}
      multiline={["description", "preferences", "milestones", "bio"].includes(field.key)} /></View>;
}

function Fields({ fields, values, onChange }: { fields: Field[]; values: Data; onChange: (values: Data) => void }) {
  return <>{fields.map((field) => <FieldControl key={field.key} field={field} value={values[field.key]}
    onChange={(value) => onChange({ ...values, [field.key]: value })} />)}</>;
}

const dateTimeInput = (value: Date) => dateText(value) + " " +
  [value.getHours(), value.getMinutes()].map((part) => String(part).padStart(2, "0")).join(":");

const sortEntries = (entries: Entry[]) => entries.sort((a, b) =>
  (b.createdAt?.toMillis?.() ?? 0) - (a.createdAt?.toMillis?.() ?? 0));

const emptyEntries: Entry[] = [];

function useEntries(db: Firestore, path: string | null, onlineOnly: boolean, onError: (message: string) => void) {
  const [result, setResult] = useState<{ path: string; items: Entry[] }>();
  useEffect(() => {
    if (!path) return;
    return onSnapshot(collection(db, path), { includeMetadataChanges: true }, (snapshot) => {
      const items = onlineOnly && snapshot.metadata.fromCache ? [] :
        snapshot.docs.map((item) => ({ id: item.id, ...item.data() }));
      setResult({ path, items: sortEntries(items) });
    }, () => {
      setResult({ path, items: [] });
      onError("Could not load these items. Check your connection or relationship access.");
    });
  }, [db, path, onlineOnly, onError]);
  return result?.path === path ? result?.items ?? emptyEntries : emptyEntries;
}

function useRecord(db: Firestore, path: string | null, onlineOnly: boolean) {
  const [result, setResult] = useState<{ path: string; data: Entry | null }>();
  useEffect(() => {
    if (!path) return;
    return onSnapshot(doc(db, path), { includeMetadataChanges: true }, (snapshot) => {
      setResult({ path, data: snapshot.exists() && (!onlineOnly || !snapshot.metadata.fromCache)
        ? { id: snapshot.id, ...snapshot.data() } : null });
    }, () => setResult({ path, data: null }));
  }, [db, path, onlineOnly]);
  return result?.path === path ? result?.data : undefined;
}

const acceptedImage = (value: unknown): value is string => typeof value === "string" && /^https:\/\//i.test(value);

export function CoupleSpace({ onBack, profileOnly = false }: { onBack?: () => void; profileOnly?: boolean }) {
  const [client] = useState(() => {
    try { return coupleFirebase(); } catch { return null; }
  });
  const [user, setUser] = useState<User | null>();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => client ? onAuthStateChanged(client.auth, setUser) : undefined, [client]);
  async function signIn(create: boolean) {
    if (!client || busy) return;
    setBusy(true);
    setError("");
    try {
      await (create ? createUserWithEmailAndPassword : signInWithEmailAndPassword)(client.auth, email.trim(), password);
      setPassword("");
    } catch { setError("Could not sign in. Check the email and password, or create a Couple Space account."); }
    finally { setBusy(false); }
  }
  return <View style={styles.page}>
    <View style={styles.header}>{onBack && <Button label="Back" onPress={onBack} secondary />}<Text style={styles.heading}>{onBack ? "Couple Space" : "Jaanify"}</Text></View>
    {!client ? <Text style={styles.message}>Couple Space authentication is unavailable in this build.</Text>
      : user === undefined ? <Text style={styles.message}>Checking your session…</Text>
      : user ? <Dashboard key={user.uid} client={client} user={user} profileOnly={profileOnly} />
      : <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.body}>
        <View style={styles.card}>
          <Text style={styles.title}>Sign in to Jaanify</Text>
          <Text style={styles.message}>Use a Firebase account for sharing and private reminders.</Text>
          <TextInput accessibilityLabel="Email address" placeholder="Email address" autoCapitalize="none" keyboardType="email-address" style={styles.input} value={email} onChangeText={setEmail} />
          <TextInput accessibilityLabel="Password" placeholder="Password" secureTextEntry style={styles.input} value={password} onChangeText={setPassword} />
          <View style={styles.actions}><Button label="Sign in" disabled={busy} onPress={() => void signIn(false)} />
            <Button label="Create account" disabled={busy} secondary onPress={() => void signIn(true)} /></View>
          {!!error && <Text accessibilityLiveRegion="polite" style={styles.error}>{error}</Text>}
        </View>
      </ScrollView>}
  </View>;
}

function MemoryVideo({ uri }: { uri: string }) {
  const player = useVideoPlayer(uri);
  return <VideoView player={player} style={styles.wishlistImage} nativeControls />;
}

function Dashboard({ client, user, profileOnly }: { client: Client; user: User; profileOnly: boolean }) {
  const { db, auth, storage } = client;
  const [section, setSection] = useState(profileOnly ? "profile" : "dashboard");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [inviteId, setInviteId] = useState("");
  const [disconnect, setDisconnect] = useState(false);
  const [profile, setProfile] = useState<Data>(profileDefaults);
  const [editing, setEditing] = useState<Entry | null>(null);
  const [draft, setDraft] = useState<Data | null>(null);
  const [reply, setReply] = useState("");
  const [filter, setFilter] = useState("All");
  const [mediaSecret, setMediaSecret] = useState("");
  const [showMediaKey, setShowMediaKey] = useState(false);
  const [picked, setPicked] = useState<PickedMedia | null>(null);
  const [opened, setOpened] = useState<OpenedMedia | null>(null);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [gallery, setGallery] = useState(false);
  const [alertsVersion, setAlertsVersion] = useState(0);
  const access = useRef<string | null>(null);
  const openFile = useRef<OpenedMedia | null>(null);

  const closeMedia = () => {
    try { openFile.current?.close(); } catch { /* The OS can reclaim its cache. */ }
    openFile.current = null;
    setOpened(null);
  };
  useEffect(() => () => {
    access.current = null;
    try { openFile.current?.close(); } catch { /* The OS can reclaim its cache. */ }
  }, []);

  const own = useRecord(db, "coupleProfiles/" + user.uid, false);
  const entitlement = useRecord(db, "coupleEntitlements/" + user.uid, true);
  const premium = entitlement?.active === true && entitlement.expiresAt?.toMillis?.() > Date.now();
  const membership = useRecord(db, "coupleMemberships/" + user.uid, true);
  const relation = useRecord(db, membership?.coupleId ? "couples/" + membership.coupleId : null, true);
  const active = relation?.active === true ? relation : null;
  const relationId = active?.id ?? null;
  useEffect(() => {
    access.current = relationId;
    setMediaSecret("");
    setPicked(null);
    closeMedia();
  }, [relationId]);
  const partnerId = active ? (active.first === user.uid ? active.second : active.first) : null;
  const partner = useRecord(db, partnerId ? "coupleProfiles/" + partnerId : null, true);
  const sharedPath = active ? "couples/" + active.id : null;
  const personalPath = "couplePersonal/" + user.uid;
  const invites = useEntries(db, "coupleInvites/" + user.uid + "/incoming", true, setError);
  const dates = useEntries(db, sharedPath && sharedPath + "/dates", true, setError);
  const goals = useEntries(db, sharedPath && sharedPath + "/goals", true, setError);
  const memories = useEntries(db, sharedPath && sharedPath + "/memories", true, setError);
  const reminders = useEntries(db, personalPath + "/reminders", false, setError);
  const listPath = sharedPath && ["wishlist", "notes"].includes(section) ? sharedPath + "/" + section : null;
  const others = useEntries(db, listPath, section !== "reminders", setError);
  const favorites = useEntries(db, section === "notes" ? personalPath + "/favorites" : null, false, setError);
  const entries = section === "dates" ? dates : section === "goals" ? goals : section === "memories" ? memories : section === "reminders" ? reminders : others;
  const path = section === "reminders" ? personalPath + "/reminders" : sharedPath ? sharedPath + "/" + section : null;

  useEffect(() => {
    if (!deviceAlerts) return;
    const alarms: CoupleAlarm[] = reminders.filter((item) => item.notify && !item.completed && item.when?.toDate)
      .flatMap((item) => {
        const snoozed = item.snoozeUntil?.toDate?.();
        const items: CoupleAlarm[] = [];
        if (!snoozed || item.repeat !== "None") items.push({ id: "private:" + item.id, date: item.when.toDate(), repeat: item.repeat });
        if (snoozed) items.push({ id: "snoozed:" + item.id, date: snoozed });
        return items;
      });
    if (relationId) for (const item of dates) {
      if (!["On the day", "Day before", "Week before"].includes(item.reminder)) continue;
      const days = daysUntil(item.date, item.annual);
      if (days === null) continue;
      const offset = item.reminder === "Day before" ? 1 : item.reminder === "Week before" ? 7 : 0;
      const date = new Date();
      date.setDate(date.getDate() + days - offset);
      date.setHours(9, 0, 0, 0);
      alarms.push({ id: "shared:" + relationId + ":" + item.id, date, repeat: item.annual ? "Yearly" : "None" });
    }
    void syncDeviceAlerts(user.uid, alarms).catch(() => setError("Could not schedule device alerts."));
  }, [alertsVersion, dates, reminders, relationId, user.uid]);

  useEffect(() => {
    if (!own) return;
    setProfile(Object.fromEntries(Object.keys(profileDefaults).map((key) => [key, own[key] ?? profileDefaults[key as keyof typeof profileDefaults]])));
  }, [own]);

  const perform = async (action: () => Promise<void>) => {
    if (busy) return;
    setBusy(true);
    setError("");
    setNotice("");
    try { await action(); }
    catch (cause) {
      setError(cause instanceof Error && cause.message.startsWith("Couple: ")
        ? cause.message.slice(8) : "Could not complete the change. Check access and connectivity, then try again.");
    } finally { setBusy(false); }
  };

  const navigate = (next: string) => {
    closeMedia(); setPicked(null);
    setSection(next); setDraft(null); setEditing(null); setFilter("All"); setNotice(""); setReply(""); setError("");
  };

  const sendInvite = () => perform(async () => {
    const to = inviteId.trim();
    if (!/^[A-Za-z0-9_-]{1,128}$/.test(to) || to === user.uid) throw new Error("Couple: Enter your partner’s account ID.");
    await setDoc(doc(db, "coupleInvites", to, "incoming", user.uid), { createdAt: serverTimestamp() });
    setInviteId("");
    setNotice("Invitation sent. Your partner must accept it.");
  });

  const accept = (sender: string) => perform(async () => {
    const pair = doc(collection(db, "couples"));
    const batch = writeBatch(db);
    batch.set(pair, { first: sender, second: user.uid, active: true, createdAt: serverTimestamp(), startDate: dateText() });
    for (const owner of [sender, user.uid]) batch.set(doc(db, "coupleMemberships", owner), { coupleId: pair.id });
    batch.delete(doc(db, "coupleInvites", user.uid, "incoming", sender));
    await batch.commit();
  });

  const saveProfile = () => perform(async () => {
    if (profile.birthday && dayNumber(String(profile.birthday)) === null) throw new Error("Couple: Enter a valid birthday.");
    if (profile.photo && !acceptedImage(profile.photo)) throw new Error("Couple: Enter an HTTPS photo URL.");
    if (String(profile.preferences).length > 4000) throw new Error("Couple: Shorten your saved preferences before continuing.");
    await setDoc(doc(db, "coupleProfiles", user.uid), { ...profile, updatedAt: serverTimestamp() });
    setNotice("Profile saved.");
  });

  const begin = (entry?: Entry, replyTo = "") => {
    setPicked(null);
    setEditing(entry ?? null);
    setReply(replyTo);
    const initial: Data = { title: entry?.title ?? (section === "notes" ? "Love note" : ""), description: entry?.description ?? "" };
    for (const field of forms[section]) {
      initial[field.key] = field.kind === "datetime" && entry?.when ? dateTimeInput(entry.when.toDate()) :
        entry?.[field.key] ?? field.choices?.[0] ?? (field.kind === "switch" ? false : field.kind === "integer" ? "0" : "");
    }
    setDraft(initial);
  };

  const update = async (target: Entry, changes: DocumentData) => {
    if (!path) return;
    const ref = doc(db, path, target.id);
    await runTransaction(db, async (tx) => {
      const latest = (await tx.get(ref)).data();
      if (!latest?.updatedAt?.isEqual(target.updatedAt)) throw new Error("Couple: This item changed. Reopen it to edit the latest version.");
      tx.update(ref, { ...changes, updatedAt: serverTimestamp() });
    });
  };

  const submit = () => perform(async () => {
    if (!draft || !path) return;
    const data: DocumentData = { ...draft, title: String(draft.title).trim(), description: String(draft.description).trim() };
    if (!data.title) throw new Error("Couple: Enter a title.");
    for (const field of forms[section]) {
      if (field.kind === "date" && data[field.key] && dayNumber(data[field.key]) === null) {
        throw new Error("Couple: Enter dates as YYYY-MM-DD.");
      }
    }
    if (section === "dates" && !data.date) throw new Error("Couple: Enter an event date.");
    if (section === "wishlist" && data.image && !acceptedImage(data.image)) throw new Error("Couple: Enter an HTTPS image URL.");
    if (section === "reminders") {
      const raw = String(data.when).replace(" ", "T");
      const date = new Date(raw);
      if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(raw) || !Number.isFinite(date.valueOf()) || dayNumber(raw.slice(0, 10)) === null) {
        throw new Error("Couple: Enter a valid local date and time.");
      }
      data.when = Timestamp.fromDate(date);
      data.snoozeUntil = null;
    }
    if (section === "goals") {
      if (!/^\d{1,3}$/.test(String(data.progress)) || Number(data.progress) > 100) throw new Error("Couple: Progress must be 0–100.");
      data.progress = Number(data.progress);
      data.status = data.progress === 100 ? "Completed" : data.progress ? "In progress" : "Pending";
      data.completedDate = data.progress === 100 ? editing?.completedDate || dateText() : "";
    }
    if (section === "notes") {
      if (!data.description) throw new Error("Couple: Write a note first.");
      data.replyTo = reply;
    }
    if (picked && (!storage || !active)) throw new Error("Couple: Shared media storage is unavailable.");
    let media: { mediaId: string; mediaType: string } | undefined;
    const ownerRelationship = active?.id;
    try {
      if (picked && storage && ownerRelationship) {
        setUploadProgress(0);
        media = await uploadMedia(storage, ownerRelationship, user.uid, picked, mediaSecret, setUploadProgress);
      }
      if (editing) await update(editing, { ...data, ...media });
      else await addDoc(collection(db, path), { ...data, ...media, author: user.uid, createdAt: serverTimestamp(), updatedAt: serverTimestamp() });
    } catch (error) {
      if (media && storage && ownerRelationship) await removeMedia(storage, ownerRelationship, user.uid, media.mediaId).catch(() => {});
      throw error;
    } finally {
      setUploadProgress(null);
    }
    if (media && editing?.mediaId && storage && ownerRelationship) {
      await removeMedia(storage, ownerRelationship, user.uid, editing.mediaId).catch(() => {});
    }
    setPicked(null);
    setDraft(null);
  });

  const viewSharedMedia = (item: Entry) => perform(async () => {
    if (!storage || !active || !path) return;
    const pair = active.id;
    const file = await openMedia(storage, pair, item.author, item.mediaId, item.mediaType, mediaSecret);
    try {
      const latest = await getDocFromServer(doc(db, path, item.id));
      if (access.current !== pair || latest.data()?.mediaId !== item.mediaId) {
        throw new Error("Couple: This media is no longer available.");
      }
      closeMedia();
      openFile.current = file;
      setOpened(file);
    } catch (error) { file.close(); throw error; }
  });

  const countdown = dates.map((item) => ({ title: item.title, days: daysUntil(item.date, item.annual) }))
    .filter((item) => item.days !== null).sort((a, b) => Number(a.days) - Number(b.days))[0];
  const visibleEntries = entries.filter((item) => filter === "All" || (section === "wishlist"
    ? Boolean(item.completed) === (filter === "Completed")
    : filter === "Sent" ? item.author === user.uid : filter === "Received" ? item.author !== user.uid :
      favorites.some((favorite) => favorite.id === item.id)));
  const authorName = (id: string) => id === user.uid ? own?.name || "You" : partner?.name || "Partner";
  const canEdit = (item: Entry) => section !== "notes" && (section !== "memories" || item.author === user.uid);
  const sectionName = section === "chat" ? "Partner chat" : sections.find((item) => item.id === section)?.label;

  return <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.body}>
    {section !== "dashboard" && <View style={styles.line}>
      {!profileOnly && <Button label="Dashboard" secondary onPress={() => navigate("dashboard")} />}
      <Text style={styles.title}>{section === "profile" ? "My shared profile" : sectionName}</Text>
    </View>}
    {!!error && <Text accessibilityLiveRegion="polite" style={styles.error}>{error}</Text>}
    {!!notice && <Text accessibilityLiveRegion="polite" style={styles.message}>{notice}</Text>}

    {section === "dashboard" && <>
      <View style={styles.card}>
        {active ? <>
          <View style={styles.actions}>{[own, partner].map((person, index) =>
            <View key={index} style={styles.group}>
              {acceptedImage(person?.photo) && <Image source={{ uri: person.photo }} style={styles.avatar} />}
              <Text style={styles.label}>{person?.name || (index ? "Partner" : "You")}</Text>
            </View>)}</View>
          {premium && <Text style={styles.label}>Jaanify Premium</Text>}
          <Text style={styles.title}>{Math.max(0, (dayNumber(dateText()) ?? 0) - (dayNumber(active.startDate) ?? 0))} days together</Text>
          <Text style={styles.message}>Together since {active.startDate}</Text>
          <Text style={styles.label}>{countdown ? `${countdown.title} · ${countdown.days === 0 ? "Today" : countdown.days + " days"}` : "No upcoming important dates"}</Text>
          <Text style={styles.message}>{goals.filter((goal) => goal.status === "Completed").length} of {goals.length} goals completed</Text>
          {!!goals.length && <View style={styles.progress}><View style={[styles.progressFill, {
            width: `${Math.round(goals.reduce((sum, goal) => sum + Number(goal.progress || 0), 0) / goals.length)}%`,
          }]} /></View>}
          {!!memories.length && <Text style={styles.message}>Recent memories · {memories.slice(0, 2).map((item) => item.title).join(" · ")}</Text>}
          {disconnect ? <View style={styles.group}>
            <Text style={styles.message}>Disconnecting ends shared access for both accounts. A new connection needs a new invitation.</Text>
            <Button label="Confirm disconnection" disabled={busy} onPress={() => void perform(async () => {
              await updateDoc(doc(db, "couples", active.id), { active: false, endedAt: serverTimestamp() }); setDisconnect(false);
            })} />
            <Button label="Keep connection" secondary onPress={() => setDisconnect(false)} />
          </View> : <Button label="Disconnect" secondary onPress={() => setDisconnect(true)} />}
        </> : <>
          <Text style={styles.title}>{membership === undefined ? "Checking relationship…" : "Connect with your partner"}</Text>
          <Text selectable style={styles.message}>Your account ID: {user.uid}</Text>
          <TextInput accessibilityLabel="Partner account ID" placeholder="Partner account ID" autoCapitalize="none" style={styles.input} value={inviteId} onChangeText={setInviteId} />
          <Button label="Send invitation" disabled={busy} onPress={() => void sendInvite()} />
        </>}
        {invites.map((item) => <View key={item.id} style={styles.group}>
          <Text style={styles.message}>Invitation from {item.id}</Text>
          <View style={styles.actions}>
            <Button label="Accept" disabled={busy || Boolean(active)} onPress={() => void accept(item.id)} />
            <Button label="Decline" secondary disabled={busy} onPress={() => void perform(async () => {
              await deleteDoc(doc(db, "coupleInvites", user.uid, "incoming", item.id));
            })} />
          </View>
        </View>)}
      </View>
      {active && <Button label="Open partner chat" onPress={() => navigate("chat")} />}
      <View style={styles.tiles}>{sections.map(({ id, label }) =>
        <Pressable key={id} accessibilityRole="button" onPress={() => navigate(id)} style={styles.tile}>
          <Text style={styles.label}>{label}</Text><Text style={styles.chevron}>›</Text>
        </Pressable>)}</View>
      <View style={styles.actions}><Button label="My shared profile" secondary onPress={() => navigate("profile")} />
        <Button label="Sign out of Couple Space" secondary onPress={() => void perform(async () => {
          await syncDeviceAlerts(user.uid, []);
          await signOut(auth);
        })} /></View>
    </>}

    {section === "chat" && (active ?
      <PartnerChat key={active.id} db={db} relationshipId={active.id} uid={user.uid} /> :
      <Text style={styles.message}>Connect with a partner to open your conversation.</Text>)}

    {section === "profile" && <View style={styles.card}>
      <Fields fields={[...Object.entries(profileLabels).filter(([key]) => key !== "preferences").map(([key, label]) => t(key, label)), s("shared", "Share with connected partner")]}
        values={profile} onChange={setProfile} />
      <PreferencesEditor value={profile.preferences} onChange={(preferences) => setProfile({ ...profile, preferences })} />
      <Text style={styles.message}>Only the fields entered here can be shared. Profile visibility is off until you enable it.</Text>
      <Button label="Save shared profile" disabled={busy} onPress={() => void saveProfile()} />
    </View>}

    {section !== "dashboard" && section !== "profile" && section !== "reminders" && !active &&
      <Text style={styles.message}>Connect with a partner to open this section.</Text>}
    {active && (section === "about" || section === "likes") && <View style={styles.card}>
      {partner ? section === "likes"
        ? <>
          {preferencesFrom(partner.preferences).length
            ? preferencesFrom(partner.preferences).map((item, index) => <Text key={index} style={styles.message}>{item.kind} · {item.category} · {item.text}</Text>)
            : <Text style={styles.message}>Your partner hasn’t shared preferences yet.</Text>}
        </>
        : <>
          {acceptedImage(partner.photo) && <Image source={{ uri: partner.photo }} style={styles.avatar} />}
          {Object.entries(profileLabels).filter(([key]) => !["photo", "preferences"].includes(key) && partner[key])
            .map(([key, label]) => <View key={key} style={styles.group}>
              <Text style={styles.label}>{key === "birthday" ? "Birthday" : label}</Text><Text style={styles.message}>{partner[key]}</Text>
            </View>)}
        </>
        : <Text style={styles.message}>Your partner hasn’t made their profile visible.</Text>}
    </View>}

    {forms[section] && path && <>
      <View style={styles.actions}>
        <Button label={section === "notes" ? "Write a love note" : "Add item"} onPress={() => begin()} />
        {(section === "wishlist" || section === "notes") &&
          (section === "wishlist" ? ["All", "Pending", "Completed"] : ["All", "Sent", "Received", "Favorites"]).map((option) =>
            <Button key={option} label={option} secondary={filter !== option} onPress={() => setFilter(option)} />)}
      </View>
      {section === "memories" && <View style={styles.actions}>
        <Button label="Timeline" secondary={gallery} onPress={() => setGallery(false)} />
        <Button label="Gallery" secondary={!gallery} onPress={() => setGallery(true)} />
      </View>}
      {active && storage && ["memories", "notes"].includes(section) && <View style={styles.card}>
        <Text style={styles.label}>Shared media key</Text>
        <Text style={styles.message}>Both partners need the same key to open encrypted media. Share it privately outside Jaanify. The key stays in memory for this session.</Text>
        <TextInput accessibilityLabel="Shared media key" autoCapitalize="none" autoCorrect={false}
          placeholder="64-character media key" secureTextEntry={!showMediaKey} style={styles.input}
          value={mediaSecret} onChangeText={setMediaSecret} />
        <View style={styles.actions}>
          <Button label={showMediaKey ? "Hide key" : "Show key"} secondary onPress={() => setShowMediaKey(!showMediaKey)} />
          {!mediaSecret && <Button label="Generate key" secondary onPress={() => void perform(async () => {
            setMediaSecret(await createMediaKey()); setShowMediaKey(true);
          })} />}
        </View>
      </View>}
      {opened && <View style={styles.card}>
        {opened.type.startsWith("video/") ? <MemoryVideo uri={opened.uri} /> :
          <Image source={{ uri: opened.uri }} resizeMode="contain" style={styles.previewImage} />}
        <View style={styles.actions}>
          <Button label="Save offline copy" onPress={() => void perform(opened.save)} disabled={busy} />
          <Button label="Close media" secondary onPress={closeMedia} />
        </View>
      </View>}
      {section === "reminders" && <Text style={styles.message}>Personal reminders are visible only to you.</Text>}
      {["dates", "reminders"].includes(section) && (deviceAlerts
        ? <Button label="Enable device alerts" secondary disabled={busy} onPress={() => void perform(async () => {
          if (!await requestDeviceAlerts()) throw new Error("Couple: Notifications are disabled in device settings.");
          setAlertsVersion((value) => value + 1);
        })} />
        : <Text style={styles.message}>Device alerts can be enabled in the Android or iOS app.</Text>)}
      {draft && <View style={styles.card}>
        <Text style={styles.title}>{editing ? "Edit item" : reply ? "Reply to note" : "New item"}</Text>
        <Fields fields={[t("title", "Title"), t("description", section === "notes" ? "Message" : "Description"), ...forms[section]]}
          values={draft} onChange={setDraft} />
        {storage && active && ["memories", "notes"].includes(section) && <>
          <Button label={picked ? "Replace selected media" : section === "notes" ? "Attach image" : "Attach photo or video"}
            secondary disabled={busy} onPress={() => void perform(async () => {
              const file = await pickMedia(section === "notes");
              if (file) setPicked(file);
            })} />
          {!!picked && <Text style={styles.message}>Selected · {picked.type}</Text>}
          {uploadProgress !== null && <Text accessibilityLiveRegion="polite" style={styles.message}>Uploading encrypted media · {uploadProgress}%</Text>}
        </>}
        <View style={styles.actions}><Button label={section === "notes" ? "Send note" : "Save"} disabled={busy} onPress={() => void submit()} />
          <Button label="Cancel" secondary onPress={() => setDraft(null)} /></View>
      </View>}
      {!visibleEntries.length && <Text style={styles.message}>No items here yet.</Text>}
      <View style={section === "memories" && gallery ? styles.tiles : styles.group}>
      {visibleEntries.map((item) => <View key={item.id} style={[
        section === "memories" && gallery && styles.galleryTile,
        styles.card, section === "notes" && { backgroundColor: item.background === "Lavender" ? "#f3e8ff" : item.background === "Rose" ? "#fce7f3" : "#fff5fa" },
      ]}>
        <Text style={styles.title}>{item.title}</Text>
        {!!item.description && <Text style={styles.message}>{item.description}</Text>}
        {item.replyTo && <Text style={styles.message}>Reply to {entries.find((entry) => entry.id === item.replyTo)?.title ?? "a love note"}</Text>}
        <Text style={styles.message}>{authorName(item.author)}{item.createdAt ? " · " + item.createdAt.toDate().toLocaleDateString() : ""}</Text>
        {[item.category, item.date, item.location, item.startDate && "Starts " + item.startDate, item.price, item.priority, item.status, item.completedDate && "Completed " + item.completedDate, item.annual && "Annual", item.when && item.when.toDate().toLocaleString(), item.snoozeUntil && "Snoozed until " + item.snoozeUntil.toDate().toLocaleString(), item.repeat !== "None" && item.repeat, item.completed && "Completed"].filter(Boolean).length > 0 &&
          <Text style={styles.message}>{[item.category, item.date, item.location, item.startDate && "Starts " + item.startDate, item.price, item.priority, item.status, item.completedDate && "Completed " + item.completedDate, item.annual && "Annual", item.when && item.when.toDate().toLocaleString(), item.snoozeUntil && "Snoozed until " + item.snoozeUntil.toDate().toLocaleString(), item.repeat !== "None" && item.repeat, item.completed && "Completed"].filter(Boolean).join(" · ")}</Text>}
        {section === "dates" && daysUntil(item.date, item.annual) !== null && <Text style={styles.label}>{daysUntil(item.date, item.annual)} days remaining</Text>}
        {acceptedImage(item.image) && <Image source={{ uri: item.image }} style={styles.wishlistImage} />}
        {section === "goals" && <>
          <View style={styles.progress}><View style={[styles.progressFill, { width: `${item.progress}%` }]} /></View>
          <Text style={styles.label}>{item.progress}% complete</Text>
          {!!item.milestones && <Text style={styles.message}>{item.milestones}</Text>}
        </>}
        <View style={styles.actions}>
          {canEdit(item) && <Button label="Edit" secondary onPress={() => begin(item)} />}
          {!!item.mediaId && <Button label="Open encrypted media" secondary disabled={busy} onPress={() => void viewSharedMedia(item)} />}
          {canEdit(item) && item.author === user.uid && <Button label="Delete" secondary disabled={busy} onPress={() => void perform(async () => {
            if (storage && active && item.mediaId) {
              await removeMedia(storage, active.id, user.uid, item.mediaId).catch((cause) => {
                if (cause.code !== "storage/object-not-found") throw cause;
              });
            }
            await deleteDoc(doc(db, path, item.id));
          })} />}
          {section === "wishlist" && <Button label={item.completed ? "Mark pending" : "Complete"} secondary disabled={busy}
            onPress={() => void perform(() => update(item, { completed: !item.completed }))} />}
          {section === "reminders" && !item.completed && <>
            <Button label="Complete" secondary disabled={busy} onPress={() => void perform(() => update(item, { completed: true }))} />
            <Button label="Snooze 10 min" secondary disabled={busy} onPress={() => void perform(() =>
              update(item, { snoozeUntil: Timestamp.fromMillis(Math.max(Date.now(), item.when.toMillis()) + 600_000) }))} />
          </>}
          {section === "notes" && <>
            <Button label="Reply" secondary onPress={() => begin(undefined, item.id)} />
            {item.author !== user.uid && <Button label={favorites.some((favorite) => favorite.id === item.id) ? "Remove favorite" : "Favorite"}
              secondary disabled={busy} onPress={() => void perform(async () => {
                const ref = doc(db, personalPath, "favorites", item.id);
                if (favorites.some((favorite) => favorite.id === item.id)) await deleteDoc(ref);
                else if (active) await setDoc(ref, { coupleId: active.id, createdAt: serverTimestamp() });
              })} />}
          </>}
        </View>
      </View>)}
      </View>
    </>}
    {Platform.OS === "web" && <View style={{ height: 8 }} />}
  </ScrollView>;
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: "#fff5fa", minHeight: 0 },
  header: { minHeight: 58, paddingHorizontal: 16, paddingTop: 6, flexDirection: "row", alignItems: "center", gap: 12 },
  body: { width: "100%", maxWidth: 720, alignSelf: "center", gap: 12, padding: 16, paddingBottom: 32 },
  card: { backgroundColor: "#fff", borderWidth: 1, borderColor: "#f5dce8", borderRadius: 16, padding: 14, gap: 10 },
  group: { gap: 4 },
  line: { flexDirection: "row", alignItems: "center", gap: 8, flexWrap: "wrap" },
  actions: { flexDirection: "row", alignItems: "center", flexWrap: "wrap", gap: 6 },
  heading: { fontFamily: Platform.OS === "web" ? "Inter" : "Inter_700Bold", fontWeight: "700", fontSize: 21, color: "#24121d" },
  title: { fontFamily: Platform.OS === "web" ? "Inter" : "Inter_700Bold", fontWeight: "700", fontSize: 16, color: "#24121d" },
  label: { fontFamily: Platform.OS === "web" ? "Inter" : "Inter_600SemiBold", fontWeight: "600", fontSize: 14, color: "#24121d" },
  message: { fontFamily: Platform.OS === "web" ? "Inter" : "Inter_400Regular", fontSize: 14, lineHeight: 20, color: "#615362" },
  error: { fontFamily: Platform.OS === "web" ? "Inter" : "Inter_600SemiBold", fontWeight: "600", fontSize: 14, color: "#a3133c" },
  input: { minHeight: 44, borderWidth: 1, borderColor: "#f0d6e4", borderRadius: 12, paddingHorizontal: 12, paddingVertical: 8, backgroundColor: "#fff", color: "#24121d", fontSize: 16 },
  button: { minHeight: 44, justifyContent: "center", alignItems: "center", borderRadius: 12, paddingHorizontal: 12, paddingVertical: 8, backgroundColor: "#be185d" },
  buttonText: { fontFamily: Platform.OS === "web" ? "Inter" : "Inter_700Bold", fontWeight: "700", color: "#fff", fontSize: 13 },
  secondary: { backgroundColor: "#fce7f3" }, secondaryText: { color: "#9d174d" }, disabled: { opacity: .5 },
  tiles: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  tile: { flexBasis: "47%", flexGrow: 1, minHeight: 56, paddingHorizontal: 12, borderRadius: 14, backgroundColor: "#fff", alignItems: "center", justifyContent: "space-between", flexDirection: "row", gap: 4 },
  chevron: { color: "#be185d", fontSize: 22 },
  avatar: { width: 48, height: 48, borderRadius: 24, backgroundColor: "#fce7f3" },
  galleryTile: { width: "48%", flexGrow: 1 },
  previewImage: { width: "100%", height: 240, borderRadius: 12 },
  wishlistImage: { width: "100%", height: 150, borderRadius: 12 },
  progress: { height: 8, borderRadius: 4, backgroundColor: "#fce7f3", overflow: "hidden" },
  progressFill: { height: 8, backgroundColor: "#be185d" },
});
