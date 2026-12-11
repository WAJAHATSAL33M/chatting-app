import { useEffect, useState } from "react";
import { ArrowLeft, Bell, ChevronRight, CircleHelp, CreditCard, Settings, ShieldCheck, SlidersHorizontal, UserRound } from "lucide-react";
import { useApp } from "../app-state/AppContext";
import sections from "./sections.json";

import { readSettings, settingEnabled, settingsStorageKey } from "./preferences";
const icons = [UserRound, ShieldCheck, Bell, CreditCard, SlidersHorizontal, CircleHelp];
const actionDetails: Record<string, string> = {
  deactivate: "Temporarily pause your account. Review how your profile, partnership, and subscription would be affected before continuing.",
  delete: "Request permanent account deletion. Review what happens to your account, shared content, and any active subscription before continuing.",
  cancel: "Review when your plan benefits would end before confirming cancellation.",
};
const questions = [
  ["Where can I see recent calls?", "Open Calls in the footer to search and filter your call history."],
  ["Where do I update my profile?", "Open Account Settings and choose Edit Personal Information."],
  ["How do I manage my plan?", "Open Subscription & Billing from Settings or tap Manage Plan on your profile."],
  ["Where do I manage my partnership?", "Open Partner in the footer to review your partnership and shared space."],
];
const card = "overflow-hidden rounded-2xl border border-pink-100 bg-white";
const primary = "min-h-11 rounded-xl bg-pink-700 px-4 py-2 text-sm font-bold text-white";
const field = "mt-1 min-h-11 w-full rounded-xl border border-pink-100 bg-white px-3 py-2 text-base";

export function SettingsScreen({ path, navigate, onBack }: {
  path: string;
  navigate: (path: string) => void;
  onBack: () => void;
}) {
  const { state, setState } = useApp();
  const user = state.users.find((person) => person.id === state.currentUserId);
  const storageKey = settingsStorageKey(user?.id);
  const [values, setValues] = useState(() => readSettings(user?.id));
  const [status, setStatus] = useState("");
  const [faqSearch, setFaqSearch] = useState("");
  const [confirmed, setConfirmed] = useState(false);
  useEffect(() => {
    setStatus("");
    setFaqSearch("");
    setConfirmed(false);
    document.getElementById("settings-content")?.scrollTo(0, 0);
  }, [path]);
  const [sectionId, itemId] = path.split("/").filter(Boolean);
  const section = sections.find(({ id }) => id === sectionId);
  const item = section?.groups.flatMap(({ items }) => items).find(([id]) => id === itemId);
  const [id, title, kind, ...options] = item ?? [];
  const save = (key: string, value: string | boolean) => {
    const next = { ...values, [key]: value };
    setValues(next);
    try { localStorage.setItem(storageKey, JSON.stringify(next)); }
    catch { setStatus("Saved for this session."); }
  };
  const open = (route: string) => {
    navigate(route);
  };

  function row(entry: string[], sectionPath: string) {
    const [key, label, type, initial] = entry;
    const active = settingEnabled(values, key);
    return (
      <button key={key} type="button"
        role={type === "toggle" ? "switch" : undefined}
        aria-checked={type === "toggle" ? Boolean(active) : undefined}
        onClick={() => type === "toggle" ? save(key, !active) : open(type === "help" ? "help" : sectionPath + "/" + key)}
        className="flex min-h-13 w-full items-center gap-3 border-b border-pink-50 px-4 py-2.5 text-left last:border-b-0 hover:bg-pink-50">
        <span className={`min-w-0 flex-1 text-sm font-semibold ${type === "confirm" ? "text-rose-700" : ""}`}>{label}
          {key === "hide-contact-number" && <span className="mt-0.5 block text-xs font-normal text-gray-600">
            Hide your phone number in Contact Info
          </span>}
        </span>
        {type === "toggle" ? (
          <span aria-hidden="true" className={`relative h-6 w-10 shrink-0 rounded-full ${active ? "bg-pink-700" : "bg-gray-300"}`}>
            <span className={`absolute top-0.5 size-5 rounded-full bg-white ${active ? "right-0.5" : "left-0.5"}`} />
          </span>
        ) : <>
          {type === "choice" && <span className="max-w-[35%] text-right text-xs text-gray-600">{String(values[key] ?? initial)}</span>}
          <ChevronRight aria-hidden="true" size={17} className="shrink-0 text-pink-700" />
        </>}
      </button>
    );
  }

  const serviceStates: Record<string, [string, string]> = {
    "2fa": ["Two-factor authentication is unavailable", "Enrollment needs an active sign-in service."],
    sessions: ["No connected sessions", "Signed-in devices and remote sign-out will appear when account authentication is connected."],
    blocked: ["No blocked users to display", "Your account’s blocked users will appear when contact controls are connected."],
    renew: ["Renewal is unavailable", "An eligible subscription will show its renewal details here."],
    payments: ["No payment history", "Completed payments will appear here once billing is connected."],
    invoices: ["No invoices available", "Invoices will appear here once billing is connected."],
  };
  const service = serviceStates[id];
  const sampleNotice = <p className="rounded-xl bg-pink-50 p-3 text-sm text-gray-700">This preview stores settings on this device. Live services are unavailable.</p>;
  return (
    <main id="settings-content" className="h-[100dvh] w-full overflow-y-auto bg-[#FFF5FA] pb-[env(safe-area-inset-bottom)] text-[#24121D]">
      <div className="mx-auto max-w-xl px-4 pb-6">
        <header className="sticky top-0 z-10 flex min-h-16 items-center gap-3 bg-[#FFF5FA] py-2">
          <button type="button" aria-label="Back" onClick={() => item ? open(section?.id ?? "") : section ? open("") : onBack()}
            className="grid size-11 shrink-0 place-items-center rounded-full border border-pink-100 bg-white text-pink-700"><ArrowLeft size={20} /></button>
          <h1 className="min-w-0 text-xl font-bold">{title ?? section?.title ?? "Settings"}</h1>
        </header>

        {!section && <div className={card}>{sections.map(({ id: target, title: label, description }, index) => {
          const Icon = icons[index] ?? Settings;
          return <button type="button" key={target} onClick={() => open(target)}
            className="flex min-h-18 w-full items-center gap-3 border-b border-pink-50 px-4 py-3 text-left last:border-b-0 hover:bg-pink-50">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-pink-50 text-pink-700"><Icon aria-hidden="true" size={19} /></span>
            <span className="min-w-0 flex-1"><strong className="block text-sm">{label}</strong><span className="block text-xs text-gray-600">{description}</span></span>
            <ChevronRight aria-hidden="true" size={17} className="text-pink-700" />
          </button>;
        })}</div>}

        {section && !item && <div className="space-y-4">
          {section.id === "notifications" && sampleNotice}
          {section.groups.map(({ title: label, items }) => <section key={label}>
            <h2 className="mb-2 text-sm font-bold">{label}</h2>
            <div className={card}>{items.map((entry) => row(entry, section.id))}</div>
          </section>)}
        </div>}

        {item && <div key={id} className={`${card} space-y-4 p-4`}>
          {kind === "choice" && <>
            <fieldset className="space-y-2">
              <legend className="mb-2 text-sm font-semibold">Choose an option</legend>
              {options.map((option) => <label key={option} className="flex min-h-11 items-center gap-3 rounded-xl border border-pink-100 px-3 text-sm">
                <input type="radio" name={id} value={option} checked={(values[id] ?? options[0]) === option}
                  onChange={() => save(id, option)} className="size-4 accent-pink-700" />{option}
              </label>)}
            </fieldset>
            {["mode","theme","font","wallpaper"].includes(id) && <div className={`rounded-xl p-4 ${values.mode === "Dark" ? "bg-[#24121D] text-white" : "bg-pink-50"}`}
              style={values.wallpaper === "Memories" ? {backgroundImage:"linear-gradient(#0006,#0006), url(/jaanify/memories.webp)",backgroundSize:"cover",color:"white"} : undefined}>
              <p className="text-xs font-semibold">Chat preview</p>
              <p className={`mt-2 inline-block rounded-xl px-3 py-2 text-white ${values.theme === "Plum" ? "bg-purple-800" : values.theme === "Rose" ? "bg-rose-700" : "bg-pink-700"} ${values.font === "Large" ? "text-lg" : values.font === "Small" ? "text-xs" : "text-sm"}`}>See you later!</p>
            </div>}
          </>}
          {kind === "form" && <form className="space-y-4" onSubmit={(event) => {
            event.preventDefault();
            const data = new FormData(event.currentTarget);
            if (id !== "personal") {
              setStatus("Verification is unavailable in this preview. Your account details were kept.");
              return;
            }
            const fullName = String(data.get("name") ?? "").trim();
            const username = String(data.get("username") ?? "").trim().replace(/^@/, "");
            if (!fullName || !username) { setStatus("Enter a name and username."); return; }
            setState((previous) => ({...previous, users: previous.users.map((person) =>
              person.id === user?.id ? {...person, fullName, username} : person)}));
            setStatus("Personal information updated for this session.");
          }}>
            {id === "personal" ? <>
              <label className="block text-sm font-semibold">Full name<input required name="name" defaultValue={user?.fullName} className={field} /></label>
              <label className="block text-sm font-semibold">Username<input required name="username" defaultValue={user?.username} className={field} /></label>
            </> : <>
              <p className="break-all text-sm text-gray-600">Current {id === "email" ? "email address" : "phone number"} · {id === "email" ? user?.email : user?.phone}</p>
              <label className="block text-sm font-semibold">{id === "email" ? "New email address" : "New phone number"}
                <input required type={id === "email" ? "email" : "tel"} name="replacement" className={field} /></label>
            </>}
            <button className={primary}>{id === "personal" ? "Save changes" : "Continue to verification"}</button>
          </form>}
          {kind === "confirm" && <>
            <p className="text-sm leading-relaxed">{actionDetails[id]}</p>
            <label className="flex min-h-11 items-center gap-3 text-sm"><input type="checkbox" checked={confirmed} onChange={(e) => setConfirmed(e.target.checked)} className="size-4 accent-pink-700" />I understand this is a preview.</label>
            <button type="button" disabled={!confirmed} className="min-h-11 rounded-xl bg-rose-700 px-4 py-2 text-sm font-bold text-white disabled:opacity-50"
              onClick={() => setStatus("Preview complete. No account or billing changes were applied.")}>Confirm preview</button>
          </>}
          {(kind === "plan" || kind === "upgrade") && <>
            <p className="text-sm font-bold">{kind === "plan" ? (state.isPremium ? "Jaanify Premium" : "Jaanify Free") : "Compare membership plans"}</p>
            {kind === "upgrade" && <ul className="space-y-2 text-sm"><li>Free · Core chat features</li><li>Plus · $1.99 per month</li><li>Premium · $2.99 per month</li></ul>}
            {sampleNotice}
          </>}
          {kind === "storage" && <><p className="text-sm text-gray-600">Choose when media can download automatically.</p>{row(["download","Auto Download Media","choice","Never"], "preferences")}</>}
          {kind === "faq" && <>
            <label className="block text-sm font-semibold">Search questions<input className={field} value={faqSearch} onChange={(e) => setFaqSearch(e.target.value)} /></label>
            {questions.filter(([question, answer]) => (question + answer).toLowerCase().includes(faqSearch.trim().toLowerCase())).map(([question, answer]) =>
              <details key={question} className="rounded-xl border border-pink-100 p-3 text-sm"><summary className="cursor-pointer font-semibold">{question}</summary><p className="mt-2 text-gray-600">{answer}</p></details>)}
            {!questions.some((entry) => entry.join("").toLowerCase().includes(faqSearch.trim().toLowerCase())) && <p className="text-sm text-gray-600">No matching questions.</p>}
          </>}
          {kind === "support" && <form className="space-y-4" onSubmit={(event) => {event.preventDefault();setStatus("Support delivery is unavailable in this preview.");}}>
            <label className="block text-sm font-semibold">Subject<input required className={field} /></label>
            <label className="block text-sm font-semibold">Message<textarea required rows={4} className={field} /></label>
            <button className={primary}>Preview submission</button>
          </form>}
          {kind === "service" && service && <section className="space-y-2">
            <h2 className="text-base font-bold">{service[0]}</h2>
            <p className="text-sm text-gray-600">{service[1]}</p>
          </section>}
          {id === "password" && <form className="space-y-4" onSubmit={(event) => {
            event.preventDefault();
            event.currentTarget.reset();
            setStatus("Password changes are unavailable in this preview.");
          }}>
            <p className="text-sm text-gray-600">Use sample values to preview the form.</p>
            <label className="block text-sm font-semibold">Current password<input required type="password" autoComplete="off" className={field} /></label>
            <label className="block text-sm font-semibold">New password<input required type="password" autoComplete="new-password" className={field} /></label>
            <button className={primary}>Preview password change</button>
          </form>}
          {kind === "policy" && <p className="text-sm text-gray-600">The published {title?.toLowerCase()} will appear here once available.</p>}
          {status && <p role="status" className="rounded-xl bg-pink-50 p-3 text-sm">{status}</p>}
        </div>}
      </div>
    </main>
  );
}
