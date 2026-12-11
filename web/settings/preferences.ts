export type SettingValues = Record<string, string | boolean>;

const enabledByDefault = new Set([
  "online", "last-seen", "receipts", "chat-alerts", "call-alerts", "partner-alerts", "hide-contact-number",
]);

export function settingsStorageKey(userId?: string): string {
  return "jaanify-settings:" + (userId ?? "guest");
}

export function readSettings(userId?: string): SettingValues {
  try { return JSON.parse(localStorage.getItem(settingsStorageKey(userId)) ?? "{}") ?? {}; }
  catch { return {}; }
}

export function settingEnabled(values: SettingValues, key: string): boolean {
  const value = values[key];
  return typeof value === "boolean" ? value : enabledByDefault.has(key);
}
