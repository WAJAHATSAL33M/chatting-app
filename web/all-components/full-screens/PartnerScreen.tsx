"use client";

import { useMemo, useRef, useState } from "react";
import { CoupleSpace } from "../../../couple/CoupleSpace";
import {
  Heart,
  ShieldCheck,
  Send,
  Search,
  Lock,
  Check,
  X,
  Clock,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Crown,
  CalendarHeart,
  UserRound,
  ThumbsUp,
  Images,
  Gift,
  Target,
  Bell,
  Mail,
  Pencil,
  Camera,
  CalendarDays,
  MapPin,
  Droplet,
  Languages,
  BriefcaseBusiness,
  Star,
  Plus,
  ImagePlus,
  Plane,
  Trash2,
  Save,
  ArrowLeft,
  Utensils,
  Music,
  Film,
} from "lucide-react";

interface PartnerScreenProps {
  onBack?: () => void;
  embedded?: boolean;
}

interface Person {
  id: number;
  name: string;
  username: string;
  avatar: string;
  online: boolean;
}

interface PartnerInvitation {
  id: number;
  person: Person;
  message: string;
  time: string;
  status: "pending" | "accepted" | "declined";
}

const demoUsers: Person[] = [
  { id: 1, name: "Ayesha Khan", username: "ayesha_khan", avatar: "/jaanify/ayesha.webp", online: true },
  { id: 2, name: "Ali Khan", username: "ali_khan", avatar: "/jaanify/ali.webp", online: true },
  { id: 3, name: "Hamna Noor", username: "hamna_noor", avatar: "/jaanify/hamna.webp", online: false },
  { id: 4, name: "Sara Malik", username: "sara_malik", avatar: "/jaanify/sara.webp", online: false },
];

const premiumFeatures = [
  { title: "Important Dates", description: "Never miss anniversaries and special moments.", icon: CalendarHeart },
  { title: "About Partner", description: "Keep the little details that matter close.", icon: UserRound },
  { title: "Likes & Dislikes", description: "Remember favourites, preferences and things to avoid.", icon: ThumbsUp },
  { title: "Our Memories", description: "Save your favourite photos and shared moments.", icon: Images },
  { title: "Wishlist", description: "Collect gifts, places and experiences to share.", icon: Gift },
  { title: "Our Goals", description: "Create relationship goals and celebrate progress.", icon: Target },
  { title: "Reminders", description: "Plan thoughtful reminders for each other.", icon: Bell },
  { title: "Love Notes", description: "Send and save private notes for your partner.", icon: Mail },
];

function getDaysTogether(startDate: string) {
  const start = new Date(`${startDate}T00:00:00`);
  const today = new Date();
  const diff = today.getTime() - start.getTime();
  return Math.max(1, Math.floor(diff / 86400000) + 1);
}



type MemoryItem = { id: number; title: string; date: string; category: "Photos" | "Moments"; image: string };

function FeatureDetailScreen({
  feature,
  partner,
  onBack,
}: {
  feature: string;
  partner: Person;
  onBack: () => void;
}) {
  const [showAdd, setShowAdd] = useState(false);
  const [featureNotice, setFeatureNotice] = useState("");
  const [dateItems, setDateItems] = useState([
    { id: 1, title: "Our Anniversary", date: "2025-01-10", type: "Anniversary" },
    { id: 2, title: `${partner.name.split(" ")[0]}'s Birthday`, date: "2026-03-15", type: "Birthday" },
    { id: 3, title: "Our First Conversation", date: "2025-01-05", type: "Special moment" },
  ]);
  const [newTitle, setNewTitle] = useState("");
  const [newDate, setNewDate] = useState("");
  const [newType, setNewType] = useState("Special moment");
  const [about, setAbout] = useState({ birthday: "15 March 1995", blood: "O+", city: "Wah Cantt, Pakistan", languages: "Urdu, English", profession: "", hobbies: "Music, Travel", note: "Kind, caring and always brings happiness ❤️" });
  const [editingAbout, setEditingAbout] = useState(false);
  const [likes, setLikes] = useState(["Biryani", "Pink roses", "Soft music", "Long drives"]);
  const [dislikes, setDislikes] = useState(["Being ignored", "Loud arguments"]);
  const [preferenceInput, setPreferenceInput] = useState("");
  const [preferenceKind, setPreferenceKind] = useState<"Likes" | "Dislikes">("Likes");
  const [memoryTab, setMemoryTab] = useState<"All Memories" | "Photos" | "Moments">("All Memories");
  const [memories, setMemories] = useState<MemoryItem[]>([
    { id: 1, title: "Our First Conversation", date: "05 Jan 2025", category: "Moments", image: "/jaanify/memories.webp" },
    { id: 2, title: "Our First Photo", date: "12 Jan 2025", category: "Photos", image: "/jaanify/memories.webp" },
    { id: 3, title: "Best Memory", date: "Bali Trip ❤️", category: "Moments", image: "/jaanify/memories.webp" },
    { id: 4, title: "Our Dreams", date: "Travel Together", category: "Photos", image: "/jaanify/memories.webp" },
  ]);
  const [memoryTitle, setMemoryTitle] = useState("");
  const [memoryDate, setMemoryDate] = useState("");
  const [memoryFile, setMemoryFile] = useState<File | null>(null);
  const [memoryPreview, setMemoryPreview] = useState("");

  // Remaining four Couple Space features
  const [wishlistTab, setWishlistTab] = useState<"Gifts" | "Places" | "Activities">("Gifts");
  const [wishlistItems, setWishlistItems] = useState([
    { id: 1, title: "Perfume", category: "Gifts", note: "A little something special" },
    { id: 2, title: "Cute Teddy", category: "Gifts", note: "A cuddly keepsake" },
    { id: 3, title: "Travel Bag", category: "Gifts", note: "For our next trip" },
    { id: 4, title: "Smart Watch", category: "Gifts", note: "A useful surprise" },
    { id: 5, title: "Trip to Bali", category: "Places", note: "One day together" },
    { id: 6, title: "Designer Bag", category: "Gifts", note: "Favourite style" },
    { id: 7, title: "Beach getaway", category: "Places", note: "A weekend escape" },
    { id: 8, title: "Sunset picnic", category: "Activities", note: "Just us two" },
  ]);
  const [wishlistTitle, setWishlistTitle] = useState("");
  const [wishlistCategory, setWishlistCategory] = useState<"Gifts" | "Places" | "Activities">("Gifts");
  const [wishlistNote, setWishlistNote] = useState("");
  const [goalTab, setGoalTab] = useState<"Together" | "Individual">("Together");
  const [goals, setGoals] = useState([
    { id: 1, title: "Visit Turkey", type: "Together", done: false },
    { id: 2, title: "Build a happy family", type: "Together", done: false },
    { id: 3, title: "Grow our careers", type: "Together", done: false },
    { id: 4, title: "Travel the world", type: "Together", done: true },
    { id: 5, title: "Buy a house", type: "Together", done: false },
    { id: 6, title: "Learn a new language", type: "Individual", done: false },
  ]);
  const [goalInput, setGoalInput] = useState("");
  const [reminders, setReminders] = useState([
    { id: 1, title: `${partner.name.split(" ")[0]}'s Birthday`, detail: "15 March", date: "2027-03-15", kind: "Birthday" },
    { id: 2, title: "Our Anniversary", detail: "10 January", date: "2027-01-10", kind: "Anniversary" },
    { id: 3, title: "Surprise gift", detail: "Plan a little surprise", date: "", kind: "Personal" },
  ]);
  const [reminderTitle, setReminderTitle] = useState("");
  const [reminderDate, setReminderDate] = useState("");
  const [reminderKind, setReminderKind] = useState("Personal");
  const [notes, setNotes] = useState([
    { id: 1, title: "A little reminder", body: "You make ordinary days feel special. ❤️", date: "Today", from: "You" },
    { id: 2, title: "For my favourite person", body: "No matter how busy life gets, you are always in my thoughts.", date: "Yesterday", from: "You" },
  ]);
  const [noteTitle, setNoteTitle] = useState("");
  const [noteBody, setNoteBody] = useState("");

  const addWishlistItem = () => {
    if (!wishlistTitle.trim()) return;
    setWishlistItems((items) => [{ id: Date.now(), title: wishlistTitle.trim(), category: wishlistCategory, note: wishlistNote.trim() || "Added to our wishlist" }, ...items]);
    setWishlistTitle(""); setWishlistNote(""); setWishlistCategory("Gifts"); setShowAdd(false);
  };
  const addGoal = () => {
    if (!goalInput.trim()) return;
    setGoals((items) => [...items, { id: Date.now(), title: goalInput.trim(), type: goalTab, done: false }]);
    setGoalInput(""); setShowAdd(false);
  };
  const addReminder = () => {
    if (!reminderTitle.trim()) return;
    setReminders((items) => [...items, { id: Date.now(), title: reminderTitle.trim(), detail: reminderDate ? new Date(`${reminderDate}T00:00:00`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }) : "Don't forget this moment", date: reminderDate, kind: reminderKind }]);
    setReminderTitle(""); setReminderDate(""); setReminderKind("Personal"); setShowAdd(false);
  };
  const addLoveNote = () => {
    if (!noteTitle.trim() || !noteBody.trim()) return;
    setNotes((items) => [{ id: Date.now(), title: noteTitle.trim(), body: noteBody.trim(), date: "Just now", from: "You" }, ...items]);
    setNoteTitle(""); setNoteBody(""); setShowAdd(false);
  };

  const addDate = () => {
    if (!newTitle.trim() || !newDate) return;
    setDateItems((items) => [...items, { id: Date.now(), title: newTitle.trim(), date: newDate, type: newType }]);
    setNewTitle(""); setNewDate(""); setShowAdd(false);
  };

  const addPreference = () => {
    const value = preferenceInput.trim();
    if (!value) return;
    if (preferenceKind === "Likes") setLikes((items) => [...items, value]);
    else setDislikes((items) => [...items, value]);
    setPreferenceInput("");
  };

  const addMemory = () => {
    if (!memoryTitle.trim() || !memoryPreview) return;
    const dateLabel = memoryDate ? new Date(`${memoryDate}T00:00:00`).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }) : "Just added";
    setMemories((items) => [{ id: Date.now(), title: memoryTitle.trim(), date: dateLabel, category: "Photos", image: memoryPreview }, ...items]);
    setMemoryTitle(""); setMemoryDate(""); setMemoryFile(null); setMemoryPreview(""); setShowAdd(false);
  };

  const heading = feature === "About Partner" ? "About My Partner" : feature;

  return (
    <section className="rounded-[26px] border border-pink-100 bg-white shadow-md overflow-hidden">
      <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 px-4 py-3 border-b border-pink-100 bg-gradient-to-r from-[#FFF0F7] to-white md:px-6">
        <button type="button" onClick={onBack} aria-label="Back to Partner Hub"
          className="grid size-11 place-items-center justify-self-start rounded-full text-pink-700 hover:bg-pink-50">
          <ArrowLeft size={19} aria-hidden="true" />
        </button>
        <h2 className="max-w-[42vw] text-center text-base font-black text-gray-900 md:text-xl">{heading}</h2>
        <span className="justify-self-end rounded-full bg-pink-100 px-2 py-1 text-[10px] font-black text-pink-700">PREMIUM</span>
      </div>
      {featureNotice && (
        <div className="mx-4 mt-4 rounded-xl border border-pink-200 bg-[#FFF5FA] px-3 py-2 text-xs font-semibold text-[#9D174D]" role="status">
          {featureNotice}
        </div>
      )}

      {feature === "Important Dates" && (
        <div className="p-4 md:p-6">
          <div className="rounded-2xl bg-gradient-to-br from-[#FCE7F3] via-[#FFF0F7] to-white p-5 md:p-7 mb-5 flex items-center gap-4">
            <div className="h-14 w-14 rounded-2xl bg-white text-[#E00078] flex items-center justify-center shadow-sm"><CalendarHeart size={30}/></div>
            <div><p className="text-xs font-bold text-[#BE185D]">MAKE EVERY MOMENT COUNT</p><h3 className="text-xl md:text-2xl font-black text-gray-900">Your special dates</h3><p className="text-xs text-gray-600 mt-1">Keep your important moments together in one place.</p></div>
          </div>
          <div className="flex items-center justify-between mb-3"><h3 className="font-black text-gray-900">Our Calendar</h3><button onClick={() => setShowAdd((v) => !v)} className="rounded-xl bg-[#E00078] text-white px-3 py-2 text-xs font-bold flex items-center gap-1"><Plus size={15}/> Add Date</button></div>
          {showAdd && <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 p-3 rounded-xl bg-[#FFF5FA] border border-pink-100 mb-4"><input value={newTitle} onChange={(e) => setNewTitle(e.target.value)} placeholder="Date title" className="rounded-lg border border-pink-200 px-3 py-2 text-sm bg-white"/><input type="date" value={newDate} onChange={(e) => setNewDate(e.target.value)} className="rounded-lg border border-pink-200 px-3 py-2 text-sm bg-white"/><div className="flex gap-2"><select value={newType} onChange={(e) => setNewType(e.target.value)} className="min-w-0 flex-1 rounded-lg border border-pink-200 px-2 text-xs bg-white"><option>Special moment</option><option>Birthday</option><option>Anniversary</option><option>First date</option></select><button onClick={addDate} className="rounded-lg bg-[#E00078] text-white px-3"><Save size={16}/></button></div></div>}
          <div className="space-y-3">{dateItems.map((item) => <div key={item.id} className="flex items-center gap-3 rounded-2xl border border-pink-100 bg-white p-3 shadow-sm"><div className="h-12 w-12 shrink-0 rounded-xl bg-[#FFF0F7] text-[#E00078] flex flex-col items-center justify-center"><CalendarDays size={19}/><span className="text-[8px] font-black">DATE</span></div><div className="flex-1 min-w-0"><p className="text-sm font-extrabold text-gray-900">{item.title}</p><p className="text-xs text-gray-500 mt-0.5">{new Date(`${item.date}T00:00:00`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}</p></div><span className="rounded-full bg-pink-50 text-[#BE185D] px-2.5 py-1 text-[10px] font-bold">{item.type}</span></div>)}</div>
        </div>
      )}

      {feature === "About Partner" && (
        <div className="p-4 md:p-6">
          <div className="text-center py-3">
            <div className="relative inline-block"><img src={partner.avatar} alt={partner.name} className="h-28 w-28 md:h-36 md:w-36 rounded-full object-cover border-4 border-pink-100 shadow-md"/><span className="absolute bottom-1 right-1 rounded-full bg-[#E00078] text-white p-2 border-2 border-white"><Camera size={16}/></span></div>
            <h3 className="text-xl font-black text-gray-900 mt-3">{partner.name} <span className="text-[#E00078]">♥</span></h3><p className="text-sm text-gray-500">@{partner.username}</p><p className="text-xs text-[#BE185D] font-semibold mt-1">My Everything</p>
          </div>
          <div className="flex items-center justify-between mt-2 mb-2"><h3 className="font-black text-gray-900">Personal Information</h3><button onClick={() => setEditingAbout((v) => !v)} className="text-[#E00078] text-xs font-bold flex items-center gap-1"><Pencil size={14}/>{editingAbout ? "Done" : "Edit"}</button></div>
          <div className="divide-y divide-pink-100 rounded-xl border border-pink-100 overflow-hidden">{[
            [CalendarHeart, "Date of Birth", "birthday"], [Droplet, "Blood Group", "blood"], [MapPin, "City / Country", "city"], [Languages, "Languages", "languages"], [BriefcaseBusiness, "Profession", "profession"], [Star, "Hobbies", "hobbies"],
          ].map(([Icon, label, key]: any) => <div key={key} className="flex items-center gap-3 px-3 py-3"><Icon size={17} className="text-[#E00078] shrink-0"/><span className="text-xs md:text-sm font-semibold text-gray-700 w-28 shrink-0">{label}</span>{editingAbout ? <input value={(about as any)[key]} onChange={(e) => setAbout((v) => ({...v, [key]: e.target.value}))} className="min-w-0 flex-1 text-right text-xs md:text-sm border-b border-pink-200 outline-none py-1"/> : <span className="text-xs md:text-sm text-gray-900 text-right flex-1">{(about as any)[key] || "Not added yet"}</span>}</div>)}</div>
          <div className="mt-4"><h3 className="font-black text-gray-900 mb-2">About {partner.name.split(" ")[0]}</h3>{editingAbout ? <textarea value={about.note} onChange={(e) => setAbout((v) => ({...v, note: e.target.value}))} className="w-full rounded-xl border border-pink-200 p-3 text-sm outline-none focus:border-[#E00078]" rows={3}/> : <p className="rounded-xl bg-[#FFF5FA] border border-pink-100 p-4 text-sm text-gray-700">{about.note}</p>}</div>
        </div>
      )}

      {feature === "Likes & Dislikes" && (
        <div className="p-4 md:p-6">
          <div className="rounded-2xl bg-gradient-to-r from-[#FFF0F7] to-[#FCE7F3] p-5 mb-5"><div className="flex items-center gap-3"><Heart className="text-[#E00078] fill-pink-200" size={30}/><div><h3 className="text-xl font-black text-gray-900">Know each other better</h3><p className="text-xs text-gray-600 mt-1">Save the little things you love and prefer to avoid.</p></div></div></div>
          <div className="flex flex-col sm:flex-row gap-2 mb-4"><select value={preferenceKind} onChange={(e) => setPreferenceKind(e.target.value as "Likes" | "Dislikes")} className="rounded-xl border border-pink-200 bg-white px-3 py-3 text-sm font-semibold"><option>Likes</option><option>Dislikes</option></select><input value={preferenceInput} onChange={(e) => setPreferenceInput(e.target.value)} onKeyDown={(e) => e.key === "Enter" && addPreference()} placeholder={`Add something ${preferenceKind.toLowerCase()}...`} className="flex-1 rounded-xl border border-pink-200 bg-[#FFF8FC] px-3 py-3 text-sm outline-none focus:border-[#E00078]"/><button onClick={addPreference} className="rounded-xl bg-[#E00078] text-white px-4 py-3 text-sm font-bold"><Plus size={17}/></button></div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4"><div className="rounded-2xl border border-pink-100 p-4"><h3 className="font-black text-gray-900 flex items-center gap-2 mb-3"><Heart size={18} className="text-[#E00078]"/> Things We Love</h3><div className="flex flex-wrap gap-2">{likes.map((item, i) => <span key={`${item}-${i}`} className="rounded-full bg-pink-50 border border-pink-100 px-3 py-2 text-xs font-semibold text-[#9D174D]">♥ {item}</span>)}</div></div><div className="rounded-2xl border border-pink-100 p-4"><h3 className="font-black text-gray-900 flex items-center gap-2 mb-3"><X size={18} className="text-gray-500"/> Things to Avoid</h3><div className="flex flex-wrap gap-2">{dislikes.map((item, i) => <span key={`${item}-${i}`} className="rounded-full bg-gray-50 border border-gray-200 px-3 py-2 text-xs font-semibold text-gray-700">♡ {item}</span>)}</div></div></div>
        </div>
      )}

      {feature === "Our Memories" && (
        <div className="p-4 md:p-6">
          <div className="relative rounded-2xl overflow-hidden mb-5 min-h-[190px] bg-gradient-to-br from-[#FBCFE8] via-[#FCE7F3] to-[#FFF0F7] p-4 flex items-center justify-center"><div className="absolute inset-0 opacity-20" style={{backgroundImage: "radial-gradient(circle, #E00078 1px, transparent 1px)", backgroundSize: "18px 18px"}}/><div className="relative grid grid-cols-3 gap-2 max-w-sm w-full rotate-[-2deg]">{memories.slice(0,3).map((memory) => <div key={memory.id} className="bg-white p-1.5 pb-4 shadow-lg rounded-sm rotate-[-3deg]"><img src={memory.image} alt={memory.title} className="w-full h-24 object-cover"/></div>)}</div><div className="absolute bottom-3 right-4 rounded-full bg-white/90 px-4 py-2 text-sm font-black italic text-[#BE185D] shadow">Together Forever ♥</div></div>
          <div className="flex items-center justify-between gap-2 mb-3"><div className="flex gap-1 rounded-full bg-pink-50 p-1">{(["All Memories", "Photos", "Moments"] as const).map((tab) => <button key={tab} onClick={() => setMemoryTab(tab)} className={`rounded-full px-3 py-2 text-[10px] md:text-xs font-bold ${memoryTab === tab ? "bg-[#E00078] text-white shadow" : "text-gray-600"}`}>{tab}</button>)}</div><span className="text-[10px] text-gray-500">{memories.length} saved</span></div>
          {showAdd && <div className="rounded-2xl border border-pink-200 bg-[#FFF5FA] p-3 mb-4 space-y-2"><input value={memoryTitle} onChange={(e) => setMemoryTitle(e.target.value)} placeholder="Memory title" className="w-full rounded-lg border border-pink-200 px-3 py-2 text-sm bg-white"/><input type="date" value={memoryDate} onChange={(e) => setMemoryDate(e.target.value)} className="w-full rounded-lg border border-pink-200 px-3 py-2 text-sm bg-white"/><label className="flex items-center justify-center gap-2 rounded-lg border border-dashed border-pink-300 bg-white p-3 text-xs font-bold text-[#BE185D] cursor-pointer"><ImagePlus size={17}/> Choose a photo<input type="file" accept="image/*" className="hidden" onChange={(e) => {const file = e.target.files?.[0]; if(file){setMemoryFile(file);setMemoryPreview(URL.createObjectURL(file));}}}/></label>{memoryPreview && <img src={memoryPreview} alt="Memory preview" className="h-32 w-full object-cover rounded-lg"/>}<button onClick={addMemory} disabled={!memoryTitle.trim() || !memoryPreview} className="w-full rounded-lg bg-[#E00078] py-2.5 text-sm font-bold text-white disabled:opacity-40">Save Memory</button></div>}
          <div className="grid grid-cols-2 gap-3">{memories.filter((item) => memoryTab === "All Memories" || item.category === memoryTab).map((memory) => <article key={memory.id} className="overflow-hidden rounded-2xl border border-pink-100 bg-gradient-to-b from-white to-[#FFF5FA] shadow-sm"><img src={memory.image} alt={memory.title} className="h-28 md:h-40 w-full object-cover"/><div className="p-3"><p className="text-xs md:text-sm font-extrabold text-gray-900">{memory.title}</p><p className="text-[10px] text-gray-500 mt-1">{memory.date}</p></div></article>)}</div>
          <button onClick={() => setShowAdd((v) => !v)} className="mt-4 w-full rounded-full bg-gradient-to-r from-[#E00078] to-[#BE185D] py-3.5 text-sm font-extrabold text-white shadow-lg shadow-pink-200 flex items-center justify-center gap-2"><ImagePlus size={18}/> Add Memory</button>
        </div>
      )}

      {feature === "Wishlist" && (
        <div className="p-4 md:p-6">
          <div className="relative overflow-hidden rounded-[24px] bg-gradient-to-br from-[#FCE7F3] via-[#FFF0F7] to-white p-5 md:p-7 mb-5 text-center border border-pink-100">
            <div className="absolute -right-3 top-2 text-6xl text-pink-200/70">♥</div>
            <div className="mx-auto h-16 w-16 rounded-2xl bg-white shadow-md flex items-center justify-center text-[#E00078]"><Gift size={34}/></div>
            <h3 className="text-xl md:text-2xl font-black text-gray-900 mt-3">Things We Really Want <span className="text-[#E00078]">♥</span></h3>
            <p className="text-xs text-gray-600 mt-1">Little wishes, shared dreams and future surprises.</p>
          </div>
          <div className="flex gap-2 p-1 rounded-full bg-[#FFF0F7] mb-4">
            {(["Gifts", "Places", "Activities"] as const).map((tab) => <button key={tab} onClick={() => setWishlistTab(tab)} className={`flex-1 rounded-full py-2.5 text-xs font-extrabold transition ${wishlistTab === tab ? "bg-[#E00078] text-white shadow" : "text-gray-600 hover:bg-white"}`}>{tab}</button>)}
          </div>
          {showAdd && <div className="rounded-2xl border border-pink-200 bg-[#FFF8FC] p-3 md:p-4 mb-4 space-y-2"><input value={wishlistTitle} onChange={(e) => setWishlistTitle(e.target.value)} placeholder="What would you like?" className="w-full rounded-xl border border-pink-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-[#E00078]"/><select value={wishlistCategory} onChange={(e) => setWishlistCategory(e.target.value as any)} className="w-full rounded-xl border border-pink-200 bg-white px-3 py-2.5 text-sm"><option>Gifts</option><option>Places</option><option>Activities</option></select><input value={wishlistNote} onChange={(e) => setWishlistNote(e.target.value)} placeholder="Add a note (optional)" className="w-full rounded-xl border border-pink-200 bg-white px-3 py-2.5 text-sm outline-none"/><div className="flex gap-2"><button onClick={() => setShowAdd(false)} className="flex-1 rounded-xl border border-pink-200 py-2.5 text-xs font-bold text-gray-600">Cancel</button><button onClick={addWishlistItem} className="flex-1 rounded-xl bg-[#E00078] py-2.5 text-xs font-bold text-white">Save item</button></div></div>}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">{wishlistItems.filter((item) => item.category === wishlistTab).map((item, index) => <article key={item.id} className="group relative overflow-hidden rounded-2xl border border-pink-100 bg-white p-3 shadow-sm"><div className="h-20 md:h-28 rounded-xl bg-gradient-to-br from-[#FCE7F3] to-[#FFF5FA] flex items-center justify-center text-3xl">{wishlistTab === "Gifts" ? ["🎁", "🧸", "👜", "⌚", "🌹"][index % 5] : wishlistTab === "Places" ? ["🏝️", "✈️", "🌅"][index % 3] : ["🍽️", "🎬", "🧺"][index % 3]}</div><p className="text-xs md:text-sm font-extrabold text-gray-900 mt-2">{item.title}</p><p className="text-[10px] text-gray-500 mt-1 line-clamp-2">{item.note}</p><button onClick={() => setWishlistItems((items) => items.filter((entry) => entry.id !== item.id))} className="absolute top-4 right-4 rounded-full bg-white/90 p-1.5 text-gray-400 hover:text-red-500" aria-label={`Remove ${item.title}`}><Trash2 size={13}/></button></article>)}</div>
          {wishlistItems.filter((item) => item.category === wishlistTab).length === 0 && <p className="text-center text-sm text-gray-500 py-8">Nothing here yet. Add your first wish together.</p>}
          <button onClick={() => setShowAdd((value) => !value)} className="mt-5 w-full rounded-full bg-gradient-to-r from-[#E00078] to-[#BE185D] py-3.5 text-sm font-extrabold text-white shadow-lg shadow-pink-200 flex items-center justify-center gap-2"><Plus size={18}/> Add Wishlist Item</button>
        </div>
      )}

      {feature === "Our Goals" && (
        <div className="p-4 md:p-6">
          <div className="rounded-[24px] bg-gradient-to-br from-[#FCE7F3] via-[#FFF0F7] to-white p-5 text-center border border-pink-100 mb-5"><div className="mx-auto h-16 w-16 rounded-full bg-white shadow flex items-center justify-center text-[#E00078]"><Target size={38}/></div><h3 className="text-xl md:text-2xl font-black text-gray-900 mt-3">Dream Together <span className="text-[#E00078]">♥</span></h3><p className="text-xs text-gray-600 mt-1">Every little step brings you closer.</p></div>
          <div className="flex gap-2 p-1 rounded-full bg-[#FFF0F7] mb-4">{(["Together", "Individual"] as const).map((tab) => <button key={tab} onClick={() => setGoalTab(tab)} className={`flex-1 rounded-full py-2.5 text-xs font-extrabold ${goalTab === tab ? "bg-[#E00078] text-white shadow" : "text-gray-600"}`}>{tab}</button>)}</div>
          {showAdd && <div className="flex gap-2 mb-4 rounded-xl border border-pink-200 bg-[#FFF8FC] p-3"><input value={goalInput} onChange={(e) => setGoalInput(e.target.value)} onKeyDown={(e) => e.key === "Enter" && addGoal()} placeholder="Write a new goal..." className="min-w-0 flex-1 rounded-lg border border-pink-200 bg-white px-3 py-2 text-sm outline-none"/><button onClick={addGoal} className="rounded-lg bg-[#E00078] px-3 text-white"><Plus size={18}/></button></div>}
          <div className="rounded-2xl border border-pink-100 bg-white overflow-hidden divide-y divide-pink-50">{goals.filter((goal) => goal.type === goalTab).map((goal) => <label key={goal.id} className="flex items-center gap-3 p-3.5 hover:bg-[#FFF8FC] cursor-pointer"><input type="checkbox" checked={goal.done} onChange={(e) => setGoals((items) => items.map((item) => item.id === goal.id ? {...item, done: e.target.checked} : item))} className="h-5 w-5 accent-[#E00078]"/><span className={`flex-1 text-sm font-semibold ${goal.done ? "text-gray-400 line-through" : "text-gray-800"}`}>{goal.title}</span><button type="button" onClick={(e) => {e.preventDefault(); setGoals((items) => items.filter((item) => item.id !== goal.id));}} className="p-1 text-gray-300 hover:text-red-500"><Trash2 size={14}/></button></label>)}</div>
          <button onClick={() => setShowAdd((value) => !value)} className="mt-3 w-full rounded-xl border border-dashed border-pink-300 bg-[#FFF8FC] py-3 text-sm font-bold text-[#BE185D] flex items-center justify-center gap-2"><Plus size={17}/> Add New Goal</button>
          <div className="mt-5 rounded-2xl bg-gradient-to-r from-[#FFF0F0] to-[#FCE7F3] p-4 text-center"><span className="text-3xl">🏆</span><p className="text-sm font-extrabold text-[#9D174D] mt-1">Together we can achieve anything! ❤️</p><p className="text-[10px] text-gray-500 mt-1">{goals.filter((goal) => goal.done).length} of {goals.length} goals completed</p></div>
        </div>
      )}

      {feature === "Reminders" && (
        <div className="p-4 md:p-6">
          <div className="rounded-[22px] bg-gradient-to-r from-[#FBCFE8] to-[#FCE7F3] p-4 md:p-5 flex items-center gap-4 mb-5"><div className="h-14 w-14 rounded-2xl bg-white/80 text-[#E00078] flex items-center justify-center shadow-sm"><Bell size={30}/></div><div><h3 className="text-lg md:text-xl font-black text-gray-900">Upcoming for You <span className="text-[#E00078]">♥</span></h3><p className="text-xs text-gray-600 mt-1">Thoughtful reminders for the moments that matter.</p></div></div>
          {showAdd && <div className="rounded-2xl border border-pink-200 bg-[#FFF8FC] p-3 md:p-4 mb-4 space-y-2"><input value={reminderTitle} onChange={(e) => setReminderTitle(e.target.value)} placeholder="Reminder title" className="w-full rounded-xl border border-pink-200 bg-white px-3 py-2.5 text-sm outline-none"/><input type="date" value={reminderDate} onChange={(e) => setReminderDate(e.target.value)} className="w-full rounded-xl border border-pink-200 bg-white px-3 py-2.5 text-sm"/><select value={reminderKind} onChange={(e) => setReminderKind(e.target.value)} className="w-full rounded-xl border border-pink-200 bg-white px-3 py-2.5 text-sm"><option>Personal</option><option>Birthday</option><option>Anniversary</option><option>Special moment</option></select><div className="flex gap-2"><button onClick={() => setShowAdd(false)} className="flex-1 rounded-xl border border-pink-200 py-2.5 text-xs font-bold">Cancel</button><button onClick={addReminder} className="flex-1 rounded-xl bg-[#E00078] py-2.5 text-xs font-bold text-white">Save Reminder</button></div></div>}
          <div className="space-y-3">{reminders.map((reminder) => <article key={reminder.id} className="flex items-center gap-3 rounded-2xl border border-pink-100 bg-white p-3 shadow-sm"><div className="h-12 w-12 shrink-0 rounded-xl bg-[#FFF0F7] text-[#E00078] flex items-center justify-center">{reminder.kind === "Birthday" ? <Gift size={23}/> : reminder.kind === "Anniversary" ? <Heart size={23} fill="#FBCFE8"/> : <Bell size={22}/>}</div><div className="flex-1 min-w-0"><p className="text-sm font-extrabold text-gray-900">{reminder.title}</p><p className="text-xs text-gray-500 mt-0.5">{reminder.detail}</p>{reminder.kind !== "Personal" && <span className="inline-block mt-1 rounded-full bg-pink-50 px-2 py-0.5 text-[9px] font-bold text-[#BE185D]">{reminder.kind}</span>}</div><button onClick={() => setFeatureNotice(`${reminder.title}: ${reminder.detail}`)} className="rounded-full bg-[#E00078] px-3 py-2 text-[10px] font-extrabold text-white">View</button><button onClick={() => setReminders((items) => items.filter((item) => item.id !== reminder.id))} className="p-1 text-gray-300 hover:text-red-500" aria-label="Delete reminder"><Trash2 size={14}/></button></article>)}</div>
          <button onClick={() => setShowAdd((value) => !value)} className="mt-5 w-full rounded-full bg-gradient-to-r from-[#E00078] to-[#BE185D] py-3.5 text-sm font-extrabold text-white shadow-lg shadow-pink-200 flex items-center justify-center gap-2"><Bell size={17}/> Add Reminder <Plus size={17}/></button>
          <div className="mt-5 rounded-2xl bg-[#FFF0F7] p-4 text-center"><p className="text-sm font-black text-[#9D174D]">“Small efforts make a big difference.” ❤️</p></div>
        </div>
      )}

      {feature === "Love Notes" && (
        <div className="p-4 md:p-6">
          <div className="relative overflow-hidden rounded-[24px] bg-gradient-to-br from-[#FCE7F3] via-[#FFF0F7] to-[#FBCFE8] p-5 md:p-7 text-center mb-5"><div className="absolute -right-3 -top-5 text-7xl text-white/50">♥</div><div className="mx-auto h-14 w-14 rounded-2xl bg-white/80 shadow flex items-center justify-center text-[#E00078]"><Mail size={29}/></div><h3 className="text-xl md:text-2xl font-black text-gray-900 mt-3">Little Notes, Big Love</h3><p className="text-xs text-gray-600 mt-1">Leave a few words that make their day.</p></div>
          {showAdd && <div className="rounded-2xl border border-pink-200 bg-[#FFF8FC] p-3 md:p-4 mb-4 space-y-2"><input value={noteTitle} onChange={(e) => setNoteTitle(e.target.value)} placeholder="Give your note a title" className="w-full rounded-xl border border-pink-200 bg-white px-3 py-2.5 text-sm outline-none"/><textarea value={noteBody} onChange={(e) => setNoteBody(e.target.value)} placeholder="Write something from your heart..." rows={4} className="w-full resize-y rounded-xl border border-pink-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-[#E00078]"/><div className="flex gap-2"><button onClick={() => setShowAdd(false)} className="flex-1 rounded-xl border border-pink-200 py-2.5 text-xs font-bold">Cancel</button><button onClick={addLoveNote} className="flex-1 rounded-xl bg-[#E00078] py-2.5 text-xs font-bold text-white">Save Love Note</button></div></div>}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">{notes.map((note, index) => <article key={note.id} className={`relative rounded-2xl border border-pink-100 p-4 shadow-sm ${index % 2 === 0 ? "bg-[#FFF0F7]" : "bg-white"}`}><div className="flex items-start justify-between gap-2"><span className="rounded-full bg-white/80 px-2.5 py-1 text-[9px] font-black uppercase tracking-wide text-[#BE185D]">A note for you</span><button onClick={() => setNotes((items) => items.filter((item) => item.id !== note.id))} className="text-gray-300 hover:text-red-500" aria-label="Delete note"><Trash2 size={14}/></button></div><h4 className="text-sm font-black text-gray-900 mt-3">{note.title}</h4><p className="text-sm leading-relaxed text-gray-700 mt-2 whitespace-pre-wrap">{note.body}</p><div className="flex items-center justify-between mt-4 pt-3 border-t border-pink-200/70"><span className="text-[10px] font-bold text-[#BE185D]">With love, {note.from} ❤️</span><span className="text-[10px] text-gray-500">{note.date}</span></div></article>)}</div>
          <button onClick={() => setShowAdd((value) => !value)} className="mt-5 w-full rounded-full bg-gradient-to-r from-[#E00078] to-[#BE185D] py-3.5 text-sm font-extrabold text-white shadow-lg shadow-pink-200 flex items-center justify-center gap-2"><Mail size={17}/> Write a Love Note <Plus size={17}/></button>
        </div>
      )}
    </section>
  );
}

function PartnerScreen({ onBack, embedded = false }: PartnerScreenProps) {
  const settingsDialog = useRef<HTMLDialogElement>(null);
  const [showCoupleSpace, setShowCoupleSpace] = useState(false);
  const [searchInput, setSearchInput] = useState("");
  const [notice, setNotice] = useState("");
  // Demo connection mirrors the Ali + Hamna verified-couple preview on Chat Home.
  // Replace this local state with the authenticated user's partner record from the backend.
  const [verifiedPartner, setVerifiedPartner] = useState<Person | null>(demoUsers[2]);
  const [connectedSince] = useState("2025-01-10");
  const [premiumModal, setPremiumModal] = useState<string | null>(null);
  const [activeFeature, setActiveFeature] = useState<string | null>(null);
  const [showEmptyPartnerPreview, setShowEmptyPartnerPreview] = useState(false);
  const [sentInvitations, setSentInvitations] = useState<PartnerInvitation[]>([]);
  const [incomingInvitations, setIncomingInvitations] = useState<PartnerInvitation[]>([]);

  const normalizedSearch = searchInput.trim().replace(/^@/, "").toLowerCase();
  const searchResults = useMemo(() => {
    if (!normalizedSearch || (verifiedPartner && !showEmptyPartnerPreview)) return [];
    return demoUsers.filter((person) => {
      const matches = person.username.toLowerCase().includes(normalizedSearch) || person.name.toLowerCase().includes(normalizedSearch);
      const sent = sentInvitations.some((item) => item.person.id === person.id && item.status === "pending");
      const incoming = incomingInvitations.some((item) => item.person.id === person.id && item.status === "pending");
      return matches && !sent && !incoming;
    });
  }, [normalizedSearch, verifiedPartner, showEmptyPartnerPreview, sentInvitations, incomingInvitations]);

  const sendInvitation = (person: Person) => {
    if (verifiedPartner && !showEmptyPartnerPreview) {
      setNotice("You already have a verified partner. Only one partner is allowed.");
      return;
    }
    setSentInvitations((previous) => [{
      id: Date.now(), person,
      message: "I'd love to build a verified relationship with you. ❤️",
      time: "Just now", status: "pending",
    }, ...previous]);
    setSearchInput("");
    setNotice(`Partner invitation sent to ${person.name}.`);
  };

  const acceptInvitation = (invitation: PartnerInvitation) => {
    if (verifiedPartner) {
      setNotice("You already have a verified partner. Remove the current connection first.");
      return;
    }
    setVerifiedPartner(invitation.person);
    setIncomingInvitations((previous) => previous.map((item) => item.id === invitation.id ? { ...item, status: "accepted" } : item));
    setNotice("Your verified partner connection is now active! ❤️");
  };

  const declineInvitation = (invitation: PartnerInvitation) => {
    setIncomingInvitations((previous) => previous.map((item) => item.id === invitation.id ? { ...item, status: "declined" } : item));
    setNotice("Partner invitation declined.");
  };

  const cancelInvitation = (invitation: PartnerInvitation) => {
    setSentInvitations((previous) => previous.map((item) => item.id === invitation.id ? { ...item, status: "declined" } : item));
    setNotice("Partner invitation cancelled.");
  };

  const pendingSent = sentInvitations.filter((item) => item.status === "pending");
  const pendingIncoming = incomingInvitations.filter((item) => item.status === "pending");
  const daysTogether = getDaysTogether(connectedSince);

  if (showCoupleSpace) return <div className="flex h-full w-full flex-col"><CoupleSpace onBack={() => setShowCoupleSpace(false)} /></div>;

  return (
    <div className={`w-full bg-gradient-to-br from-[#FFF0F7] via-[#FFF8FC] to-[#FCE7F3] flex flex-col font-sans relative ${embedded ? "h-full min-h-0 overflow-hidden" : "h-[100dvh] overflow-hidden"}`}>
      <Heart className="absolute top-16 left-5 h-12 w-12 text-pink-300 opacity-30 fill-pink-300 rotate-[-15deg] hidden md:block pointer-events-none" />
      <Heart className="absolute bottom-12 right-8 h-16 w-16 text-pink-300 opacity-25 fill-pink-300 rotate-[20deg] hidden md:block pointer-events-none" />

      <header className="w-full flex items-center justify-between px-4 py-3 md:px-8 md:py-4 shrink-0 z-10">
        {!embedded ? (
          <button onClick={onBack} className="p-2.5 rounded-full bg-white shadow-sm text-gray-600 hover:bg-gray-50 transition" aria-label="Go back">
            <ChevronLeft className="h-5 w-5 md:h-6 md:w-6" />
          </button>
        ) : <div className="w-10" />}
        <div className="flex-1 text-center">
          <h1 className="text-xl md:text-2xl font-black text-gray-900 tracking-tight leading-none">Partner Hub <span className="text-[#E00078]">♥</span></h1>
          <p className="text-[10px] md:text-xs text-gray-500 font-medium mt-1">Your relationship, in one beautiful place.</p>
        </div>
        <button type="button" aria-label="Partner settings" onClick={() => settingsDialog.current?.showModal()}
          className="bg-gradient-to-br from-[#F472B6] to-[#E00078] p-2.5 rounded-xl shadow-lg shadow-pink-200 shrink-0">
          <ShieldCheck className="h-5 w-5 md:h-6 md:w-6 text-white" />
        </button>
      </header>

      <dialog ref={settingsDialog} aria-labelledby="partner-settings-title"
        className="fixed inset-0 m-auto max-h-[90dvh] w-[calc(100%-32px)] max-w-sm rounded-2xl border border-pink-100 bg-white p-4 backdrop:bg-black/40">
        <div className="mb-2 flex items-center justify-between gap-2">
          <h2 id="partner-settings-title" className="text-lg font-bold text-gray-900">Partner settings</h2>
          <button type="button" aria-label="Close Partner settings" onClick={() => settingsDialog.current?.close()}
            className="grid size-11 place-items-center rounded-full text-gray-600 hover:bg-pink-50"><X size={19} /></button>
        </div>
        <div className="flex items-center gap-2 rounded-xl border border-green-200 bg-green-100 p-3 text-sm font-semibold text-green-800">
          <ShieldCheck size={18} className="shrink-0" aria-hidden="true" />
          <p>You can only have one verified partner at a time.</p>
        </div>
      </dialog>

      <main className="flex-1 w-full max-w-[900px] mx-auto px-3 md:px-6 pb-5 overflow-y-auto min-h-0 z-10 space-y-4">
        <button type="button" onClick={() => setShowCoupleSpace(true)}
          className="flex min-h-11 w-full items-center justify-between rounded-2xl border border-pink-100 bg-white px-4 py-2 text-sm font-bold text-pink-700">
          Open Couple Space <ChevronRight size={18} aria-hidden="true" />
        </button>
        {notice && (
          <div className="bg-white border border-pink-200 shadow-sm rounded-xl p-3 flex items-center gap-2">
            <CheckCircle2 className="h-5 w-5 text-green-600 shrink-0" />
            <p className="text-xs md:text-sm font-semibold text-gray-700 flex-1">{notice}</p>
            <button onClick={() => setNotice("")} aria-label="Dismiss notification"><X className="h-4 w-4 text-gray-400" /></button>
          </div>
        )}

        {showEmptyPartnerPreview ? (
          <>
            {/* EMPTY PARTNER PAGE PREVIEW */}
            <div className="flex items-center justify-between px-1">
              <button
                type="button"
                aria-label="Back to Partner Hub"
                onClick={() => setShowEmptyPartnerPreview(false)}
                className="grid size-11 place-items-center rounded-full bg-white text-pink-700 shadow-sm border border-pink-100 hover:bg-pink-50"
              >
                <ArrowLeft size={19} aria-hidden="true" />
              </button>
              <span className="rounded-full bg-pink-100 px-3 py-1.5 text-[10px] font-black text-[#BE185D]">EMPTY STATE PREVIEW</span>
            </div>

            <section className="relative overflow-hidden rounded-[26px] border border-pink-200 shadow-lg bg-gradient-to-br from-[#F9A8D4] via-[#FCE7F3] to-[#FFF0F7] px-4 py-7 md:px-8 md:py-10 text-center">
              <div className="absolute -left-8 top-8 text-7xl text-white/40">♥</div>
              <div className="absolute -right-7 bottom-3 text-8xl text-white/40">♥</div>
              <div className="relative z-10 mx-auto max-w-2xl">
                <div className="flex items-center justify-center gap-3 md:gap-6 mb-5">
                  <div className="h-14 w-14 md:h-20 md:w-20 rounded-full border-4 border-white bg-white/70 shadow-md flex items-center justify-center text-[#E00078]"><UserRound size={30} /></div>
                  <div className="relative flex items-center justify-center">
                    <Heart className="h-16 w-16 md:h-24 md:w-24 text-[#E00078] fill-[#F472B6] drop-shadow-md" />
                    <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 rounded-full bg-[#E00078] text-white h-7 w-7 flex items-center justify-center border-2 border-white font-black">+</span>
                  </div>
                  <div className="h-14 w-14 md:h-20 md:w-20 rounded-full border-4 border-white bg-white/70 shadow-md flex items-center justify-center text-[#E00078]"><UserRound size={30} /></div>
                </div>
                <p className="text-[10px] md:text-xs font-black uppercase tracking-[0.18em] text-[#BE185D]">Your story starts here</p>
                <h2 className="text-2xl md:text-4xl font-black text-gray-900 mt-2">Add Your <span className="text-[#E00078]">Love Partner</span></h2>
                <p className="text-xs md:text-base text-gray-700 mt-2 max-w-lg mx-auto">Connect with your special one and unlock Jaanify Couple Hub features.</p>
                <button
                  onClick={() => setNotice("Search for your special person using their Jaanify username below.")}
                  className="mt-6 w-full max-w-md mx-auto rounded-full py-3.5 md:py-4 px-5 bg-gradient-to-r from-[#E00078] to-[#BE185D] text-white font-black text-sm md:text-base shadow-lg shadow-pink-300/60 flex items-center justify-center gap-2 hover:brightness-105 active:scale-[0.99] transition"
                >
                  <Heart size={19} className="fill-white" /> Add Partner <ChevronRight size={20} />
                </button>
                <div className="mt-3 w-full max-w-md mx-auto relative">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-[#9D174D]" />
                  <input
                    value={searchInput}
                    onChange={(event) => setSearchInput(event.target.value)}
                    placeholder="Enter Partner Username"
                    className="w-full rounded-full border border-pink-200 bg-white/85 py-3.5 pl-12 pr-4 text-sm font-semibold text-gray-800 placeholder:text-[#9D174D]/70 focus:border-[#E00078] focus:outline-none focus:ring-2 focus:ring-pink-200"
                  />
                </div>
                {normalizedSearch && (
                  <div className="mt-3 max-w-md mx-auto space-y-2 text-left">
                    {searchResults.length ? searchResults.map((person) => (
                      <div key={person.id} className="flex items-center gap-3 rounded-xl bg-white p-3 shadow-sm">
                        <img src={person.avatar} alt={person.name} className="h-10 w-10 rounded-full object-cover" />
                        <div className="flex-1 min-w-0"><p className="text-sm font-bold text-gray-900">{person.name}</p><p className="text-xs text-gray-500">@{person.username}</p></div>
                        <button onClick={() => sendInvitation(person)} className="rounded-lg bg-[#E00078] px-3 py-2 text-xs font-bold text-white">Invite</button>
                      </div>
                    )) : <p className="rounded-xl bg-white/80 p-3 text-center text-xs text-gray-600">No matching demo users found.</p>}
                  </div>
                )}
              </div>
            </section>

            <section className="rounded-[24px] border border-pink-100 bg-white/85 p-4 md:p-6 shadow-sm">
              <div className="flex items-center justify-between gap-2 mb-4">
                <h3 className="text-base md:text-xl font-black text-gray-900">What You’ll Unlock <span className="text-[#E00078]">Together?</span> 💎</h3>
                <span className="shrink-0 rounded-full bg-pink-100 px-3 py-1.5 text-[10px] font-black text-[#BE185D] flex items-center gap-1"><Crown size={12} /> PREMIUM</span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 md:gap-3">
                {premiumFeatures.map((feature) => {
                  const Icon = feature.icon;
                  return (
                    <div key={feature.title} className="relative min-h-[108px] md:min-h-[125px] rounded-2xl border border-pink-100 bg-gradient-to-br from-[#FFF0F7] to-white p-3 flex flex-col items-center justify-center text-center shadow-sm">
                      <span className="absolute right-2 top-2 rounded-full bg-[#E00078] p-1 text-white"><Lock size={10} /></span>
                      <Icon size={24} className="text-[#E00078] mb-2" />
                      <p className="text-[11px] md:text-xs font-extrabold text-gray-900 leading-tight">{feature.title}</p>
                      <p className="text-[9px] text-[#BE185D] font-bold mt-1">Premium feature</p>
                    </div>
                  );
                })}
              </div>
            </section>
          </>
        ) : activeFeature && verifiedPartner ? (
          <FeatureDetailScreen feature={activeFeature} partner={verifiedPartner} onBack={() => setActiveFeature(null)} />
        ) : verifiedPartner ? (
          <>
            {/* COUPLE HERO */}
            <section className="relative overflow-hidden rounded-[26px] min-h-[220px] md:min-h-[290px] shadow-lg border border-white/80">
              <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: "url(/jaanify/memories.webp" }} />
              <div className="absolute inset-0 bg-gradient-to-t from-[#4A1735]/80 via-[#8B315B]/25 to-[#FCE7F3]/25" />
              <div className="absolute inset-0 opacity-20" style={{ backgroundImage: "radial-gradient(circle at 15% 20%, white 0 2px, transparent 3px), radial-gradient(circle at 85% 25%, white 0 2px, transparent 3px), radial-gradient(circle at 75% 80%, white 0 2px, transparent 3px)" }} />
              <div className="absolute -right-8 -top-8 text-[150px] leading-none text-white/25">♥</div>
              <div className="absolute -left-5 bottom-0 text-[110px] leading-none text-white/20">♥</div>
              <div className="relative z-10 min-h-[220px] md:min-h-[290px] flex flex-col justify-end p-5 md:p-7">
                <div className="absolute top-5 right-5 bg-white/80 backdrop-blur-sm rounded-full px-3 py-1.5 text-[10px] md:text-xs font-extrabold text-[#BE185D] flex items-center gap-1.5 shadow-sm">
                  <ShieldCheck size={14} /> VERIFIED COUPLE
                </div>
                <div className="flex items-end gap-4">
                  <div className="flex -space-x-3 shrink-0">
                    <img src="/jaanify/ali.webp" alt="Ali" className="h-16 w-16 md:h-20 md:w-20 rounded-full object-cover border-[3px] border-white shadow-lg" />
                    <img src={verifiedPartner.avatar} alt={verifiedPartner.name} className="h-16 w-16 md:h-20 md:w-20 rounded-full object-cover border-[3px] border-white shadow-lg" />
                  </div>
                  <div className="pb-1 min-w-0">
                    <p className="text-[10px] md:text-xs font-bold text-white/90 uppercase tracking-wider">Together is a beautiful place</p>
                    <h2 className="text-2xl md:text-4xl font-black text-white leading-tight drop-shadow">You & {verifiedPartner.name.split(" ")[0]} <span className="text-pink-200">♥</span></h2>
                    <p className="text-xs md:text-sm font-medium text-white/90 mt-1">Your little world, made together.</p>
                  </div>
                </div>
              </div>
            </section>

            {/* PARTNER SUMMARY */}
            <section className="bg-white rounded-2xl p-4 md:p-5 shadow-md border border-pink-100 flex flex-col sm:flex-row sm:items-center gap-4">
              <div className="flex items-center gap-3 flex-1 min-w-0">
                <div className="relative shrink-0">
                  <img src={verifiedPartner.avatar} alt={verifiedPartner.name} className="h-14 w-14 md:h-16 md:w-16 rounded-full object-cover border-2 border-pink-100" />
                  <span className="absolute -bottom-0.5 -right-0.5 bg-green-500 border-2 border-white h-4 w-4 rounded-full" />
                </div>
                <div className="min-w-0">
                  <h3 className="font-black text-gray-900 text-base md:text-lg truncate">{verifiedPartner.name} <CheckCircle2 className="inline h-4 w-4 text-pink-500" /></h3>
                  <p className="text-xs text-gray-500">@{verifiedPartner.username}</p>
                  <p className="text-[11px] text-gray-500 mt-1">Connected since 10 Jan 2025</p>
                </div>
              </div>
              <div className="rounded-xl bg-gradient-to-r from-[#FFF0F7] to-[#FCE7F3] border border-pink-100 px-4 py-3 text-center sm:min-w-[145px]">
                <p className="text-[10px] font-bold text-[#BE185D] uppercase tracking-wide">Together for</p>
                <p className="text-2xl font-black text-[#E00078] tabular-nums">{daysTogether}</p>
                <p className="text-xs font-bold text-[#9D174D]">Beautiful Days ♥</p>
              </div>
            </section>

            {/* PREMIUM INTRO */}
            <div className="flex items-center justify-between gap-3 px-1">
              <div>
                <h3 className="text-lg md:text-xl font-black text-gray-900">Your Couple Space</h3>
                <p className="text-[11px] md:text-xs text-gray-500 mt-0.5">Little things that make your bond special.</p>
              </div>
              <span className="shrink-0 rounded-full bg-gradient-to-r from-[#FCE7F3] to-[#F3E8FF] border border-pink-100 px-3 py-1.5 text-[10px] font-black text-[#BE185D] flex items-center gap-1"><Crown size={13} /> PREMIUM</span>
            </div>

            {/* PREMIUM FEATURE GRID */}
            <section className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {premiumFeatures.map((feature) => {
                const Icon = feature.icon;
                return (
                  <button key={feature.title} onClick={() => setActiveFeature(feature.title)} className="group relative min-h-[132px] md:min-h-[150px] bg-white rounded-2xl border border-pink-100 shadow-sm p-3 md:p-4 text-left hover:-translate-y-0.5 hover:shadow-md hover:border-pink-300 transition-all overflow-hidden">
                    <div className="absolute top-2.5 right-2.5 rounded-full bg-[#FFF0F7] p-1.5 text-[#E00078]"><Lock size={12} /></div>
                    <div className="h-11 w-11 rounded-xl bg-gradient-to-br from-[#FCE7F3] to-[#FBCFE8] flex items-center justify-center text-[#E00078] mb-3 group-hover:scale-105 transition-transform"><Icon size={22} /></div>
                    <h4 className="text-xs md:text-sm font-extrabold text-gray-900 leading-tight pr-3">{feature.title}</h4>
                    <p className="text-[10px] text-[#BE185D] font-bold mt-2 flex items-center gap-1"><Crown size={11} /> Premium feature</p>
                  </button>
                );
              })}
            </section>

            {/* PREMIUM CTA */}
            <button onClick={() => setPremiumModal("Jaanify Premium")} className="w-full rounded-2xl p-4 md:p-5 bg-gradient-to-r from-[#E00078] via-[#EC4899] to-[#BE185D] text-white shadow-lg shadow-pink-200 flex items-center gap-3 text-left">
              <div className="h-11 w-11 rounded-xl bg-white/20 flex items-center justify-center shrink-0"><Crown size={23} /></div>
              <div className="flex-1 min-w-0"><p className="font-black text-sm md:text-base">Unlock your Couple Space</p><p className="text-[10px] md:text-xs text-white/85 mt-0.5">Make more memories with Jaanify Premium.</p></div>
              <ChevronRight size={21} />
            </button>

            <button
              onClick={() => { setSearchInput(""); setShowEmptyPartnerPreview(true); }}
              className="w-full rounded-xl border border-pink-200 bg-white/85 px-4 py-3 text-center text-xs md:text-sm font-bold text-[#BE185D] shadow-sm hover:bg-pink-50 hover:border-pink-300 transition"
            >
              Check Empty Partner Page <ChevronRight size={15} className="inline ml-1" />
            </button>
          </>
        ) : (
          <>
            {/* NOT CONNECTED: INVITATION FLOW */}
            <section className="bg-white rounded-2xl md:rounded-3xl p-4 md:p-6 shadow-md border border-white">
              <div className="flex items-center gap-3 mb-4">
                <div className="h-12 w-12 bg-gradient-to-br from-[#F472B6] to-[#E00078] rounded-xl flex items-center justify-center shadow-md"><Lock className="h-6 w-6 text-white" /></div>
                <div><h2 className="text-lg md:text-2xl font-extrabold text-gray-900">Invite Your Partner</h2><p className="text-xs md:text-sm text-gray-500 mt-1">Send an exclusive invitation to someone you trust.</p></div>
              </div>
              <div className="relative">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                <input value={searchInput} onChange={(event) => setSearchInput(event.target.value)} placeholder="Search @username..." className="w-full rounded-xl border border-pink-200 bg-[#FFF5FA] py-3.5 pl-11 pr-4 text-sm font-medium focus:border-[#E00078] focus:outline-none focus:ring-2 focus:ring-pink-100" />
              </div>
              {normalizedSearch && <div className="mt-3 space-y-2">{searchResults.length ? searchResults.map((person) => <div key={person.id} className="flex items-center gap-3 p-3 rounded-xl bg-[#FFF5FA] border border-pink-100"><img src={person.avatar} alt={person.name} className="h-11 w-11 rounded-full object-cover" /><div className="flex-1 min-w-0"><p className="text-sm font-bold text-gray-900">{person.name}</p><p className="text-xs text-gray-500">@{person.username}</p></div><button onClick={() => sendInvitation(person)} className="bg-[#E00078] hover:bg-[#C90068] text-white text-xs font-bold px-3 py-2.5 rounded-lg flex items-center gap-1.5"><Send size={14} /> Invite</button></div>) : <p className="text-xs text-gray-500 text-center py-4">No matching users found, or an invitation is already pending.</p>}</div>}
              <div className="flex items-start gap-2 bg-[#DCFCE7] rounded-xl p-3 border border-[#BBF7D0] mt-4"><ShieldCheck className="h-5 w-5 text-[#16A34A] shrink-0" /><p className="text-xs text-[#166534] font-bold leading-relaxed">Only one verified partner is allowed per person. Both people must accept the invitation.</p></div>
            </section>

            <section className="bg-white rounded-2xl p-4 md:p-6 shadow-md border border-white">
              <div className="flex items-center justify-between mb-4"><h3 className="text-base md:text-lg font-extrabold text-gray-900 flex items-center gap-2"><Clock className="h-5 w-5 text-[#E00078]" /> Sent Invitations</h3><span className="text-[10px] font-bold text-[#BE185D] bg-pink-50 px-2.5 py-1 rounded-full">{pendingSent.length} Pending</span></div>
              {sentInvitations.length ? <div className="space-y-2">{sentInvitations.map((item) => <div key={item.id} className="bg-[#FFF5FA] rounded-xl p-3 flex items-center gap-3 border border-pink-100"><img src={item.person.avatar} alt={item.person.name} className="h-11 w-11 rounded-full object-cover" /><div className="flex-1 min-w-0"><p className="text-sm font-bold text-gray-900">{item.person.name}</p><p className="text-xs text-gray-500">@{item.person.username} · {item.time}</p></div>{item.status === "pending" ? <><span className="text-[10px] font-bold text-[#BE185D] bg-pink-100 px-2 py-1.5 rounded-lg">Pending</span><button onClick={() => cancelInvitation(item)} aria-label="Cancel invitation"><X size={16} className="text-gray-400" /></button></> : <span className="text-[10px] font-bold text-gray-500">{item.status}</span>}</div>)}</div> : <p className="text-xs text-gray-500 text-center py-5">You have not sent any partner invitations yet.</p>}
            </section>

            <section className="bg-white rounded-2xl p-4 md:p-6 shadow-md border border-white">
              <div className="flex items-center justify-between mb-4"><h3 className="text-base md:text-lg font-extrabold text-gray-900 flex items-center gap-2"><Heart className="h-5 w-5 text-[#E00078]" /> Incoming Invitations</h3><span className="text-[10px] font-bold text-pink-700 bg-pink-50 px-2.5 py-1 rounded-full">{pendingIncoming.length} Pending</span></div>
              {pendingIncoming.length ? <div className="space-y-3">{pendingIncoming.map((item) => <div key={item.id} className="rounded-xl border border-pink-100 bg-[#FFF5FA] p-3"><div className="flex items-center gap-3"><img src={item.person.avatar} alt={item.person.name} className="h-12 w-12 rounded-full object-cover" /><div className="flex-1 min-w-0"><p className="font-bold text-sm text-gray-900">{item.person.name}</p><p className="text-xs text-gray-500">@{item.person.username} · {item.time}</p></div></div><p className="text-xs text-gray-600 bg-white/80 p-3 rounded-lg mt-3">{item.message}</p><div className="flex gap-2 mt-3"><button onClick={() => declineInvitation(item)} className="flex-1 py-2.5 rounded-lg border border-red-200 bg-white text-red-500 text-xs font-bold flex items-center justify-center gap-1"><X size={15} /> Decline</button><button onClick={() => acceptInvitation(item)} className="flex-1 py-2.5 rounded-lg bg-gradient-to-r from-green-500 to-green-600 text-white text-xs font-bold flex items-center justify-center gap-1"><Check size={15} /> Accept</button></div></div>)}</div> : <p className="text-xs text-gray-500 text-center py-5">No incoming partner invitations.</p>}
            </section>
          </>
        )}
      </main>

      {/* PREMIUM PAYWALL MODAL */}
      {premiumModal && (
        <div className="fixed inset-0 z-[100] bg-black/45 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setPremiumModal(null)}>
          <div className="w-full max-w-md bg-white rounded-3xl overflow-hidden shadow-2xl" onClick={(event) => event.stopPropagation()}>
            <div className="relative bg-gradient-to-br from-[#FCE7F3] via-[#FBCFE8] to-[#F5D0FE] px-6 pt-7 pb-6 text-center">
              <button onClick={() => setPremiumModal(null)} className="absolute top-3 right-3 p-2 rounded-full bg-white/70 text-gray-500" aria-label="Close premium dialog"><X size={18} /></button>
              <div className="mx-auto h-16 w-16 rounded-2xl bg-gradient-to-br from-[#F472B6] to-[#E00078] flex items-center justify-center text-white shadow-lg"><Crown size={31} /></div>
              <p className="mt-4 text-[10px] font-black tracking-[0.2em] text-[#BE185D] uppercase">Jaanify Premium</p>
              <h3 className="text-2xl font-black text-[#3B1730] mt-1">Unlock {premiumModal}</h3>
              <p className="text-xs text-[#85415F] mt-2">Make every little moment count. Your Couple Space is waiting.</p>
            </div>
            <div className="p-5 md:p-6">
              <div className="space-y-2 mb-5">
                {["Shared couple features", "Private memories and notes", "Personalized relationship tools"].map((line) => <div key={line} className="flex items-center gap-2 text-sm text-gray-700"><CheckCircle2 size={16} className="text-[#E00078]" /> {line}</div>)}
              </div>
              <button onClick={() => { setPremiumModal(null); setNotice("Premium checkout will be connected when subscription payments are integrated."); }} className="w-full rounded-xl py-3.5 bg-gradient-to-r from-[#E00078] to-[#BE185D] text-white font-extrabold text-sm shadow-lg shadow-pink-200 flex items-center justify-center gap-2"><Crown size={17} /> Explore Premium</button>
              <p className="text-[10px] text-center text-gray-400 mt-3">Subscription and payment processing will be connected later.</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Named export for: import { PartnerScreen } from './PartnerScreen'
export { PartnerScreen };

// Default export for compatibility with default-import usage.
export default PartnerScreen;
