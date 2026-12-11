export const sections = [
  { id: "dates", label: "Important Dates", icon: "calendar" },
  { id: "about", label: "About Partner", icon: "user" },
  { id: "likes", label: "Likes & Dislikes", icon: "heart" },
  { id: "memories", label: "Our Memories", icon: "gallery" },
  { id: "wishlist", label: "Wishlist", icon: "gift" },
  { id: "goals", label: "Our Goals", icon: "check" },
  { id: "reminders", label: "Personal Reminders", icon: "bell" },
  { id: "notes", label: "Love Notes", icon: "mail" },
] as const;

export const profileDefaults = {
  name: "", nickname: "", birthday: "", bio: "", occupation: "", hobbies: "", interests: "",
  food: "", color: "", music: "", places: "", photo: "", preferences: "", shared: false,
};

export const profileLabels = {
  name: "Name", nickname: "Nickname", birthday: "Birthday (YYYY-MM-DD)", bio: "Bio", occupation: "Occupation",
  hobbies: "Hobbies", interests: "Interests", food: "Favourite food", color: "Favourite colour",
  music: "Favourite music", places: "Favourite places", photo: "Profile picture HTTPS URL",
  preferences: "Likes & dislikes (one per line, with category)",
};

export function dateText(date = new Date()) {
  return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, "0"), String(date.getDate()).padStart(2, "0")].join("-");
}

export function dayNumber(value: string): number | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const date = new Date(value + "T00:00:00Z");
  const millis = date.valueOf();
  return Number.isFinite(millis) && date.toISOString().slice(0, 10) === value ? millis / 86400000 : null;
}

export function daysUntil(value: string, annual: boolean, today = dateText()): number | null {
  const start = dayNumber(today);
  const event = dayNumber(value);
  if (event === null || start === null) return null;
  if (event >= start) return event - start;
  if (!annual) return null;
  for (let year = Number(today.slice(0, 4)); year <= Number(today.slice(0, 4)) + 1; year++) {
    const candidate = dayNumber(String(year) + value.slice(4)) ??
      (value.endsWith("-02-29") ? dayNumber(String(year) + "-02-28") : null);
    if (candidate !== null && candidate >= start) return candidate - start;
  }
  return null;
}
