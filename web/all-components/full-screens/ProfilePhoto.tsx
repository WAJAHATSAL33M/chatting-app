import { Camera, X } from "lucide-react";
import { useRef, useState } from "react";

const defaultPhoto = "/jaanify/ali.webp";

export function ProfilePhoto({ account, name, source }: { account: string; name: string; source?: string }) {
  const storageKey = "jaanify-profile-photo:" + account;
  const [photo, setPhoto] = useState(() => {
    try { return localStorage.getItem(storageKey) || source || defaultPhoto; }
    catch { return source || defaultPhoto; }
  });
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState("");
  const picker = useRef<HTMLInputElement>(null);
  const viewer = useRef<HTMLDialogElement>(null);

  async function changePhoto(file: File) {
    setStatus("");
    setSaving(true);
    try {
      const image = await createImageBitmap(file);
      const canvas = document.createElement("canvas");
      try {
        const scale = Math.min(1, 1600 / Math.max(image.width, image.height));
        canvas.width = Math.max(1, Math.round(image.width * scale));
        canvas.height = Math.max(1, Math.round(image.height * scale));
        const context = canvas.getContext("2d", { alpha: false });
        if (!context) throw new Error("Drawing context unavailable");
        context.fillStyle = "#fff";
        context.fillRect(0, 0, canvas.width, canvas.height);
        context.drawImage(image, 0, 0, canvas.width, canvas.height);
      } finally {
        image.close();
      }
      const next = canvas.toDataURL("image/jpeg", 0.9);
      try {
        localStorage.setItem(storageKey, next);
        setStatus("Profile photo updated.");
      } catch {
        setStatus("Photo updated for this visit. Browser storage is unavailable.");
      }
      setPhoto(next);
    } catch {
      setStatus("Couldn’t open this image. Try a JPG, PNG, or WebP.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="relative z-10 -mt-14 mb-3 md:-mt-16">
      <div className="relative">
        <button type="button" aria-label="View profile photo" onClick={() => viewer.current?.showModal()}
          className="block size-28 overflow-hidden rounded-full border-4 border-white bg-white shadow-lg md:size-32">
          <img src={photo} alt="" className="h-full w-full object-cover" />
        </button>
        <button type="button" aria-label="Change profile photo" disabled={saving} onClick={() => picker.current?.click()}
          className="absolute -bottom-1 -right-1 grid size-11 place-items-center rounded-full disabled:opacity-60">
          <span className="grid size-9 place-items-center rounded-full border-2 border-white bg-pink-700 text-white shadow-md">
            <Camera size={17} aria-hidden="true" />
          </span>
        </button>
        <input ref={picker} type="file" aria-label="Choose profile photo" accept="image/*" hidden onChange={(event) => {
          const file = event.currentTarget.files?.[0];
          event.currentTarget.value = "";
          if (file) void changePhoto(file);
        }} />
      </div>
      {status && <p role="status" className="mx-auto mt-2 max-w-40 text-center text-xs text-gray-600">{status}</p>}
      <dialog ref={viewer} aria-label="Profile photo" onClick={(event) => {
        if (event.target === event.currentTarget) event.currentTarget.close();
      }} className="fixed inset-0 m-auto max-h-[90dvh] w-[calc(100%-32px)] max-w-xl rounded-2xl bg-[#24121D] p-3 text-white backdrop:bg-black/80">
        <div className="flex items-center justify-between gap-3 pb-2 pl-1">
          <h2 className="truncate text-base font-bold">Profile photo</h2>
          <button type="button" aria-label="Close profile photo" onClick={() => viewer.current?.close()}
            className="grid size-11 shrink-0 place-items-center rounded-full bg-white/15">
            <X size={22} aria-hidden="true" />
          </button>
        </div>
        <img src={photo} alt={name} className="mx-auto max-h-[calc(90dvh-80px)] max-w-full rounded-xl object-contain" />
      </dialog>
    </div>
  );
}
