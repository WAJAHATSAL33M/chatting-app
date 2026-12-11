import {
  AndroidImportance, cancelScheduledNotificationAsync, getPermissionsAsync, getAllScheduledNotificationsAsync,
  getNextTriggerDateAsync, requestPermissionsAsync, scheduleNotificationAsync, setNotificationChannelAsync, SchedulableTriggerInputTypes as Type,
} from "expo-notifications";
import type { SchedulableNotificationTriggerInput } from "expo-notifications";
import { Platform } from "react-native";

interface CoupleAlarm { id: string; date: Date; repeat?: string }
const channelId = "couple-reminders";
let queue = Promise.resolve();

export const deviceAlerts = true;

export async function requestDeviceAlerts() {
  if (Platform.OS === "android") {
    await setNotificationChannelAsync(channelId, { name: "Jaanify reminders", importance: AndroidImportance.DEFAULT });
  }
  return (await requestPermissionsAsync()).granted;
}

async function triggerFor(alarm: CoupleAlarm): Promise<SchedulableNotificationTriggerInput | null> {
  const date = alarm.date;
  const time = { hour: date.getHours(), minute: date.getMinutes(), channelId };
  const recurring: SchedulableNotificationTriggerInput | null = alarm.repeat === "Daily" ? { type: Type.DAILY, ...time }
    : alarm.repeat === "Weekly" ? { type: Type.WEEKLY, weekday: date.getDay() + 1, ...time }
    : alarm.repeat === "Monthly" ? { type: Type.MONTHLY, day: date.getDate(), ...time }
    : alarm.repeat === "Yearly" ? { type: Type.YEARLY, month: date.getMonth(), day: date.getDate(), ...time }
    : null;
  if (recurring) {
    const next = await getNextTriggerDateAsync(recurring);
    if (next !== null && next >= date.getTime() - 60_000) return recurring;
  }
  return date.getTime() > Date.now() ? { type: Type.DATE, date, channelId } : null;
}

export function syncDeviceAlerts(owner: string, alarms: CoupleAlarm[]) {
  const next = queue.catch(() => {}).then(async () => {
    const prefix = "couple-alert:" + owner + ":";
    const existing = (await getAllScheduledNotificationsAsync()).filter((item) => item.identifier.startsWith(prefix));
    const desired = new Map(alarms.map((alarm) => [prefix + alarm.id, alarm]));
    const signature = (alarm: CoupleAlarm) => alarm.date.getTime() + ":" + (alarm.repeat ?? "None");
    for (const alarm of existing) {
      const expected = desired.get(alarm.identifier);
      if (expected && alarm.content.data?.signature === signature(expected)) {
        desired.delete(alarm.identifier);
      } else {
        await cancelScheduledNotificationAsync(alarm.identifier);
      }
    }
    if (!(await getPermissionsAsync()).granted) return;
    if (Platform.OS === "android") {
      await setNotificationChannelAsync(channelId, { name: "Jaanify reminders", importance: AndroidImportance.DEFAULT });
    }
    for (const [identifier, alarm] of desired) {
      const trigger = await triggerFor(alarm);
      if (!trigger) continue;
      await scheduleNotificationAsync({
        identifier,
        trigger,
        content: { title: "Jaanify reminder", body: "Open Jaanify to view your reminder.", data: { signature: signature(alarm) } },
      });
    }
  });
  queue = next;
  return next;
}
