
"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import emojiData from "emojibase-data/en/compact.json";
import type { RelationState } from "../../data-structures/app-types";
import { useApp } from "../../app-state/AppContext";
import { readSettings, settingEnabled } from "../../settings/preferences";
import {
  ArrowLeft, Phone, Video, MoreVertical, Image as ImageIcon, FileText,
  Camera, Mic, Send, Smile, X, Play, Pause, Check, CheckCheck,
  Reply, Forward, Trash2, Copy, Plus, Heart, Download, PhoneOff,
  Volume2, VideoOff, ShieldCheck, Search, Ban, Flag, Lock, Unlock,
  Paperclip, Clock, Music2, ChevronDown, Archive, ArchiveRestore
} from "lucide-react";

interface Contact {
  name: string;
  username?: string;
  relationState?: RelationState;
  avatar: string;
  online: boolean;
  type: string;
  lastSeen?: string;
}

interface ChatConversationScreenProps {
  contact: Contact;
  onBack: () => void;
  archived: boolean;
  locked: boolean;
  initialHistory?: Message[];
  onHistoryChange: (messages: Message[]) => void;
  onArchive: () => boolean;
  onLock: () => boolean;
}

type MessageType = "text" | "image" | "video" | "file" | "voice";
type MessageStatus = "sent" | "delivered" | "seen";

export interface Message {
  id: number;
  text?: string;
  type: MessageType;
  time: string;
  outgoing: boolean;
  fileUrl?: string;
  fileName?: string;
  fileSize?: string;
  replyTo?: string;
  reaction?: string;
  status?: MessageStatus;
  duration?: number;
}

const relationshipLabels: Record<RelationState, string> = {
  single: "Open to a Relationship",
  attached: "In Relationship",
  separation_pending: "In Relationship",
  recently_separated: "Separated",
};

const EMOJI_CATEGORIES = ["Smileys", "People", "Components", "Animals", "Food", "Travel", "Activities", "Objects", "Symbols", "Flags"];
const EMOJI_PAGE_SIZE = 120;
const emojiCatalog = emojiData.flatMap((emoji) => {
  const group = emoji.group;
  if (group === undefined) return [];
  return [emoji, ...(emoji.skins ?? [])].map((entry) => ({
    symbol: entry.unicode,
    label: entry.label,
    group,
    keywords: [entry.label, emoji.label, ...(emoji.tags ?? [])].join(" ").toLowerCase(),
  }));
});
const emojiBySymbol = new Map(emojiCatalog.map((emoji) => [emoji.symbol, emoji]));

const QUICK_REACTIONS = ["❤️", "😂", "👍", "😍", "😮", "😢"];

export function ChatConversationScreen({
  contact,
  onBack, archived, locked, initialHistory, onHistoryChange, onArchive, onLock,
}: ChatConversationScreenProps) {
  const { state } = useApp();
  const username = contact.username?.trim().replace(/^@/, "");
  const contactAccount = username
    ? state.users.find((user) => user.username.toLowerCase() === username.toLowerCase())
    : undefined;
  const relationship = contactAccount?.relationState ?? contact.relationState ??
    (contact.type === "partner" ? "attached" : "single");
  const contactNumber = contactAccount?.phone
    ? settingEnabled(readSettings(contactAccount.id), "hide-contact-number") ? "Hidden" : contactAccount.phone
    : "Not available";
  const [messages, setMessages] = useState<Message[]>(() => initialHistory ?? [
    {
      id: 1,
      text: "Hey! How are you? 😊",
      type: "text",
      time: "10:30 AM",
      outgoing: false,
    },
    {
      id: 2,
      text: "I'm good! How about you?",
      type: "text",
      time: "10:31 AM",
      outgoing: true,
      status: "seen",
    },
    {
      id: 3,
      text: "Everything is going great ❤️",
      type: "text",
      time: "10:32 AM",
      outgoing: false,
    },
  ]);

  const historyWriter = useRef(onHistoryChange);
  useEffect(() => { historyWriter.current(messages); }, [messages]);
  const [chatActionError, setChatActionError] = useState("");

  const [messageText, setMessageText] = useState("");
  const [showAttachments, setShowAttachments] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [showContactInfo, setShowContactInfo] = useState(false);
  const [selectedMessage, setSelectedMessage] = useState<number | null>(null);
  const [replyingTo, setReplyingTo] = useState<Message | null>(null);
  const [callType, setCallType] = useState<"audio" | "video" | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [isRecordingLocked, setIsRecordingLocked] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [recordingWaveform, setRecordingWaveform] = useState<number[]>(
    Array(38).fill(3)
  );
  const [playingVoice, setPlayingVoice] = useState<number | null>(null);
  const [voiceProgress, setVoiceProgress] = useState<Record<number, number>>({});
  const [voiceDurations, setVoiceDurations] = useState<Record<number, number>>({});
  const [isBlocked, setIsBlocked] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [searchMode, setSearchMode] = useState(false);
  const [searchText, setSearchText] = useState("");
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [emojiCategory, setEmojiCategory] = useState("Recent");
  const [emojiSearch, setEmojiSearch] = useState("");
  const [emojiLimit, setEmojiLimit] = useState(EMOJI_PAGE_SIZE);
  const [visibleViewport, setVisibleViewport] = useState<{ height: number; top: number; shortened: boolean } | null>(null);

  useEffect(() => {
    const viewport = window.visualViewport;
    if (!viewport) return;
    const sync = () => {
      if (viewport.scale !== 1) {
        setVisibleViewport(null);
        return;
      }

      setVisibleViewport({
        height: viewport.height,
        top: viewport.offsetTop,
        shortened: viewport.offsetTop + viewport.height < window.innerHeight - 1,
      });
    };
    sync();
    viewport.addEventListener("resize", sync);
    viewport.addEventListener("scroll", sync);
    window.addEventListener("resize", sync);
    return () => {
      viewport.removeEventListener("resize", sync);
      viewport.removeEventListener("scroll", sync);
      window.removeEventListener("resize", sync);
    };
  }, []);

  const [recentEmojis, setRecentEmojis] = useState<string[]>(["❤️", "😂", "👍"]);
  const [viewingMedia, setViewingMedia] = useState<Message | null>(null);
  const mediaViewer = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (viewingMedia && !mediaViewer.current?.open) mediaViewer.current?.showModal();
  }, [viewingMedia]);

  const [forwardingMessage, setForwardingMessage] = useState<Message | null>(null);

  const imageInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const messageMenuRef = useRef<HTMLDivElement>(null);
  const recordingStreamRef = useRef<MediaStream | null>(null);
  const discardRecordingRef = useRef(false);
  const recordingTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const recordingStartedAtRef = useRef<number>(0);
  const recordingPointerRef = useRef<{ id: number; y: number } | null>(null);
  const recordingLockedRef = useRef(false);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const waveformFrameRef = useRef<number | null>(null);
  const messageStatusTimersRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  const getTime = () =>
    new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });

  const formatDuration = (seconds: number) => {
    const safeSeconds = Math.max(0, Math.floor(seconds));
    const minutes = Math.floor(safeSeconds / 60);
    const remainingSeconds = safeSeconds % 60;
    return `${String(minutes).padStart(2, "0")}:${String(remainingSeconds).padStart(2, "0")}`;
  };

  const getMessagePreview = (message: Message) =>
    message.text || message.fileName || (
      message.type === "voice" ? "Voice message" : "Attachment"
    );

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, scrollToBottom]);

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent | TouchEvent) => {
      const target = event.target as Node;

      if (menuRef.current && !menuRef.current.contains(target)) {
        setShowMenu(false);
      }

      if (
        messageMenuRef.current &&
        !messageMenuRef.current.contains(target)
      ) {
        setSelectedMessage(null);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("touchstart", handleOutsideClick);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("touchstart", handleOutsideClick);
    };
  }, []);

  useEffect(() => {
    if (!isRecording) return;

    recordingTimerRef.current = setInterval(() => {
      setRecordingSeconds(
        Math.floor((Date.now() - recordingStartedAtRef.current) / 1000)
      );
    }, 200);

    return () => {
      if (recordingTimerRef.current) {
        clearInterval(recordingTimerRef.current);
        recordingTimerRef.current = null;
      }
    };
  }, [isRecording]);

  useEffect(() => {
    return () => {
      if (
        mediaRecorderRef.current &&
        mediaRecorderRef.current.state !== "inactive"
      ) {
        discardRecordingRef.current = true;
        mediaRecorderRef.current.stop();
      }

      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.src = "";
      }

      recordingStreamRef.current?.getTracks().forEach((track) => track.stop());

      if (waveformFrameRef.current !== null) {
        cancelAnimationFrame(waveformFrameRef.current);
      }

      if (audioContextRef.current) {
        void audioContextRef.current.close();
      }

      messageStatusTimersRef.current.forEach(clearTimeout);
    };
  }, []);

  const simulateMessageStatus = (id: number) => {
    const deliveredTimer = setTimeout(() => {
      setMessages((previous) =>
        previous.map((message) =>
          message.id === id && message.outgoing
            ? { ...message, status: "delivered" }
            : message
        )
      );
    }, 1200);

    const seenTimer = setTimeout(() => {
      setMessages((previous) =>
        previous.map((message) =>
          message.id === id && message.outgoing
            ? { ...message, status: "seen" }
            : message
        )
      );
    }, 3500);

    messageStatusTimersRef.current.push(deliveredTimer, seenTimer);
  };

  const appendOutgoingMessage = (message: Message) => {
    setMessages((previous) => [...previous, message]);
    simulateMessageStatus(message.id);
  };

  const sendMessage = () => {
    if (!messageText.trim() || isBlocked) return;

    const newMessage: Message = {
      id: Date.now(),
      text: messageText.trim(),
      type: "text",
      time: getTime(),
      outgoing: true,
      status: "sent",
      replyTo: replyingTo ? getMessagePreview(replyingTo) : undefined,
    };

    appendOutgoingMessage(newMessage);
    setMessageText("");
    setReplyingTo(null);
    setShowEmojiPicker(false);
  };

  const sendFile = (file?: File, type?: MessageType) => {
    if (!file || isBlocked) return;

    const fileUrl = URL.createObjectURL(file);

    const newMessage: Message = {
      id: Date.now(),
      type: type || "file",
      time: getTime(),
      outgoing: true,
      fileUrl,
      fileName: file.name,
      fileSize: `${(file.size / (1024 * 1024)).toFixed(2)} MB`,
      status: "sent",
    };

    appendOutgoingMessage(newMessage);
    setShowAttachments(false);
  };

  const stopWaveformAnalysis = () => {
    if (waveformFrameRef.current !== null) {
      cancelAnimationFrame(waveformFrameRef.current);
      waveformFrameRef.current = null;
    }

    if (audioContextRef.current) {
      void audioContextRef.current.close();
      audioContextRef.current = null;
    }

    analyserRef.current = null;
  };

  const startWaveformAnalysis = async (stream: MediaStream) => {
    try {
      const AudioContextClass =
        window.AudioContext ||
        (window as typeof window & { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;

      if (!AudioContextClass) return;

      const audioContext = new AudioContextClass();
      audioContextRef.current = audioContext;

      if (audioContext.state === "suspended") {
        await audioContext.resume();
      }

      const source = audioContext.createMediaStreamSource(stream);
      const analyser = audioContext.createAnalyser();
      analyser.fftSize = 128;
      analyser.smoothingTimeConstant = 0.72;
      source.connect(analyser);
      analyserRef.current = analyser;

      const data = new Uint8Array(analyser.frequencyBinCount);

      const updateWaveform = () => {
        if (!analyserRef.current) return;

        analyserRef.current.getByteFrequencyData(data);

        const levels = Array.from({ length: 38 }, (_, index) => {
          const value = data[index % data.length] / 255;
          return Math.max(3, Math.min(30, 3 + value * 29));
        });

        setRecordingWaveform(levels);
        waveformFrameRef.current = requestAnimationFrame(updateWaveform);
      };

      updateWaveform();
    } catch {
      // Recording can continue even if live waveform analysis is unavailable.
    }
  };

  const startRecording = async () => {
    if (isRecording || isBlocked) return;

    try {
      if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) {
        alert("Voice recording is not supported in this browser.");
        return;
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        audio: true,
      });

      recordingStreamRef.current = stream;

      const mimeType = [
        "audio/webm;codecs=opus",
        "audio/webm",
        "audio/mp4",
      ].find((type) => MediaRecorder.isTypeSupported(type));

      const recorder = mimeType
        ? new MediaRecorder(stream, { mimeType })
        : new MediaRecorder(stream);

      mediaRecorderRef.current = recorder;
      audioChunksRef.current = [];
      discardRecordingRef.current = false;
      recordingLockedRef.current = false;
      recordingStartedAtRef.current = Date.now();

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      recorder.onstop = () => {
        const duration = Math.max(
          1,
          Math.round((Date.now() - recordingStartedAtRef.current) / 1000)
        );

        stream.getTracks().forEach((track) => track.stop());
        recordingStreamRef.current = null;
        stopWaveformAnalysis();

        if (
          !discardRecordingRef.current &&
          audioChunksRef.current.length > 0
        ) {
          const audioBlob = new Blob(audioChunksRef.current, {
            type: recorder.mimeType || "audio/webm",
          });

          const audioUrl = URL.createObjectURL(audioBlob);

          const newMessage: Message = {
            id: Date.now(),
            type: "voice",
            time: getTime(),
            outgoing: true,
            fileUrl: audioUrl,
            fileName: "Voice message",
            duration,
            status: "sent",
          };

          appendOutgoingMessage(newMessage);
        }

        setIsRecording(false);
        setIsRecordingLocked(false);
        recordingLockedRef.current = false;
        setRecordingSeconds(0);
        setRecordingWaveform(Array(38).fill(3));
        recordingPointerRef.current = null;
      };

      recorder.start(200);
      setIsRecording(true);
      setIsRecordingLocked(false);
      setRecordingSeconds(0);

      void startWaveformAnalysis(stream);
    } catch {
      alert("Microphone permission is required to record voice messages.");
      recordingStreamRef.current?.getTracks().forEach((track) => track.stop());
      recordingStreamRef.current = null;
      setIsRecording(false);
    }
  };

  const sendVoiceMessage = () => {
    if (
      mediaRecorderRef.current &&
      mediaRecorderRef.current.state !== "inactive"
    ) {
      discardRecordingRef.current = false;
      mediaRecorderRef.current.stop();
    }
  };

  const cancelRecording = () => {
    discardRecordingRef.current = true;

    if (
      mediaRecorderRef.current &&
      mediaRecorderRef.current.state !== "inactive"
    ) {
      mediaRecorderRef.current.stop();
    } else {
      recordingStreamRef.current?.getTracks().forEach((track) => track.stop());
      recordingStreamRef.current = null;
      stopWaveformAnalysis();
      setIsRecording(false);
      setIsRecordingLocked(false);
      setRecordingSeconds(0);
    }
  };

  const handleMicPointerDown = (event: React.PointerEvent<HTMLButtonElement>) => {
    event.preventDefault();
    recordingPointerRef.current = {
      id: event.pointerId,
      y: event.clientY,
    };
    void startRecording();
  };

  const handleMicPointerMove = (event: React.PointerEvent<HTMLButtonElement>) => {
    if (!recordingPointerRef.current || isRecordingLocked) return;

    const distance = recordingPointerRef.current.y - event.clientY;

    if (distance > 75) {
      recordingLockedRef.current = true;
      setIsRecordingLocked(true);
    }
  };

  const handleMicPointerUp = (event: React.PointerEvent<HTMLButtonElement>) => {
    if (
      recordingPointerRef.current &&
      recordingPointerRef.current.id === event.pointerId
    ) {
      recordingPointerRef.current = null;

      if (!recordingLockedRef.current) {
        sendVoiceMessage();
      }
    }
  };

  const playVoice = (message: Message) => {
    if (!message.fileUrl) return;

    if (playingVoice === message.id && audioRef.current) {
      audioRef.current.pause();
      setPlayingVoice(null);
      return;
    }

    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.src = "";
    }

    const audio = new Audio(message.fileUrl);
    audioRef.current = audio;

    audio.ontimeupdate = () => {
      if (audio.duration && Number.isFinite(audio.duration)) {
        setVoiceProgress((previous) => ({
          ...previous,
          [message.id]: audio.currentTime / audio.duration,
        }));

        setVoiceDurations((previous) => ({
          ...previous,
          [message.id]: Math.round(audio.duration),
        }));
      }
    };

    audio.onended = () => {
      setPlayingVoice(null);
      setVoiceProgress((previous) => ({
        ...previous,
        [message.id]: 0,
      }));
    };

    audio.onerror = () => setPlayingVoice(null);

    audio.play()
      .then(() => setPlayingVoice(message.id))
      .catch(() => setPlayingVoice(null));
  };

  const deleteMessage = (id: number) => {
    setMessages((previous) => previous.filter((message) => message.id !== id));
    setSelectedMessage(null);
  };

  const addReaction = (id: number, reaction: string) => {
    setMessages((previous) =>
      previous.map((message) =>
        message.id === id ? { ...message, reaction } : message
      )
    );
    setSelectedMessage(null);
  };

  const copyMessage = async (message: Message) => {
    const textToCopy = message.text || message.fileName || "";

    if (textToCopy) {
      try {
        await navigator.clipboard.writeText(textToCopy);
      } catch {
        alert("Unable to copy this message.");
      }
    }

    setSelectedMessage(null);
  };

  const downloadFile = (message: Message) => {
    if (!message.fileUrl) return;

    const link = document.createElement("a");
    link.href = message.fileUrl;
    link.download = message.fileName || "jaanify-file";
    document.body.appendChild(link);
    link.click();
    link.remove();
    setSelectedMessage(null);
  };

  const forwardMessage = (message: Message) => {
    setForwardingMessage(message);
    setSelectedMessage(null);
  };

  const confirmForward = () => {
    if (!forwardingMessage) return;

    appendOutgoingMessage({
      ...forwardingMessage,
      id: Date.now(),
      time: getTime(),
      outgoing: true,
      status: "sent",
      replyTo: undefined,
      reaction: undefined,
    });

    setForwardingMessage(null);
  };

  const handleHeaderMenu = (item: string) => {
    setShowMenu(false);

    if (item === "Archive chat" || item === "Unarchive chat") {
      if (!onArchive()) setChatActionError("Couldn’t save this change in your browser.");
    }
    if (item === "Lock chat" || item === "Remove chat lock") {
      if (!onLock()) setChatActionError("Couldn’t save this change in your browser.");
    }

    if (item === "Contact info") setShowContactInfo(true);
    if (item === "Search messages") setSearchMode(true);

    if (item === "Clear chat") {
      if (window.confirm("Are you sure you want to clear this chat?")) {
        setMessages([]);
      }
    }

    if (item === "Mute notifications") {
      setIsMuted((previous) => !previous);
    }
  };

  const insertEmoji = (emoji: string) => {
    setMessageText((previous) => previous + emoji);
    setRecentEmojis((previous) => [
      emoji,
      ...previous.filter((item) => item !== emoji),
    ].slice(0, 12));
  };

  const emojiQuery = emojiSearch.trim().toLowerCase();
  const emojiWords = emojiQuery.split(/\s+/);
  const filteredEmojiList = !showEmojiPicker ? [] : emojiQuery
    ? emojiCatalog.filter((emoji) => emoji.symbol.includes(emojiQuery) || emojiWords.every((word) => emoji.keywords.includes(word)))
    : emojiCategory === "Recent"
      ? recentEmojis.map((symbol) => emojiBySymbol.get(symbol) ?? { symbol, label: symbol })
      : emojiCatalog.filter((emoji) => EMOJI_CATEGORIES[emoji.group] === emojiCategory);

  const closeSearch = () => {
    setSearchMode(false);
    setSearchText("");
    menuRef.current?.querySelector("button")?.focus();
  };

  const filteredMessages = messages.filter((message) => {
    if (!searchMode || !searchText.trim()) return true;

    return (
      message.text?.toLowerCase().includes(searchText.toLowerCase()) ||
      message.fileName?.toLowerCase().includes(searchText.toLowerCase())
    );
  });

  const getStatusIcon = (message: Message) => {
    if (!message.outgoing) return null;

    if (message.status === "seen") {
      return <CheckCheck className="h-4 w-4 text-[#E00078]" />;
    }

    if (message.status === "delivered") {
      return <CheckCheck className="h-4 w-4 text-gray-400" />;
    }

    return <Check className="h-4 w-4 text-gray-400" />;
  };

  const renderVoiceWaveform = (message: Message) => {
    const progress = voiceProgress[message.id] || 0;

    return (
      <div className="flex items-center gap-[3px] h-9 flex-1 min-w-0">
        {Array.from({ length:  thirtyBars }).map((_, index) => {
          const barProgress = index / thirtyBars;
          const active = barProgress <= progress;

          return (
            <span
              key={index}
              className={`w-[3px] rounded-full shrink-0 ${
                active ? "bg-[#E00078]" : "bg-gray-300"
              }`}
              style={{
                height: `${7 + ((index * 13) % 24)}px`,
              }}
            />
          );
        })}
      </div>
    );
  };

  const thirtyBars = 30;

  const renderMessageContent = (message: Message) => {
    if (message.type === "text") {
      return (
        <p className="text-[16px] md:text-[17px] leading-[1.65] whitespace-pre-wrap break-words">
          {message.text}
        </p>
      );
    }

    if ((message.type === "image" || message.type === "video") && message.fileUrl) {
      const isVideo = message.type === "video";
      return (
        <button type="button" aria-label={isVideo ? "View video" : "View photo"}
          onClick={() => { setSelectedMessage(null); setViewingMedia(message); }}
          className="relative block w-full overflow-hidden rounded-xl">
          {isVideo ? <>
            <video src={message.fileUrl} preload="metadata" muted playsInline aria-hidden="true"
              className="pointer-events-none aspect-video w-full bg-black object-contain" />
            <span className="pointer-events-none absolute inset-0 grid place-items-center">
              <span className="grid size-10 place-items-center rounded-full bg-black/65 text-white">
                <Play size={19} aria-hidden="true" />
              </span>
            </span>
          </> : (
            <img src={message.fileUrl} alt="" loading="lazy" className="max-h-[220px] w-full object-cover" />
          )}
        </button>
      );
    }

    if (message.type === "file") {
      return (
        <div className="flex items-center gap-3 min-w-[220px] bg-white/80 rounded-xl p-3 border border-pink-100">
          <div className="h-12 w-12 rounded-xl bg-[#FCE7F3] flex items-center justify-center text-[#E00078] shrink-0">
            <FileText size={23} />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-bold truncate">
              {message.fileName || "Document"}
            </p>
            <p className="text-xs text-gray-500">
              {message.fileSize || "Document"}
            </p>
            <p className="text-[11px] text-[#E00078] mt-1 font-semibold">
              Tap message actions to download
            </p>
          </div>
        </div>
      );
    }

    if (message.type === "voice") {
      const duration =
        voiceDurations[message.id] || message.duration || 0;

      return (
        <div className="flex items-center gap-3 min-w-[230px]">
          <button
            onClick={() => playVoice(message)}
            className="h-11 w-11 rounded-full bg-[#E00078] text-white flex items-center justify-center shrink-0 shadow-md shadow-pink-200"
            aria-label={playingVoice === message.id ? "Pause voice" : "Play voice"}
          >
            {playingVoice === message.id ? (
              <Pause size={19} />
            ) : (
              <Play size={19} className="ml-0.5" />
            )}
          </button>

          {renderVoiceWaveform(message)}

          <div className="text-[11px] text-gray-500 tabular-nums shrink-0">
            {formatDuration(duration)}
          </div>
        </div>
      );
    }

    return null;
  };

  const renderMessageActions = (message: Message) => (
    <div
      ref={selectedMessage === message.id ? messageMenuRef : null}
      className={`absolute z-30 ${
        message.outgoing ? "right-0" : "left-0"
      } -top-[62px]`}
    >
      <div className="bg-white border border-pink-100 rounded-2xl shadow-xl p-2 flex items-center gap-1">
        {QUICK_REACTIONS.map((emoji) => (
          <button
            key={emoji}
            onClick={() => addReaction(message.id, emoji)}
            className="h-9 w-9 rounded-xl hover:bg-pink-50 text-xl transition-transform hover:scale-110"
            aria-label={`React ${emoji}`}
          >
            {emoji}
          </button>
        ))}

        <span className="w-px h-7 bg-gray-100 mx-1" />

        <button
          onClick={() => {
            setReplyingTo(message);
            setSelectedMessage(null);
          }}
          className="h-9 w-9 rounded-xl hover:bg-pink-50 text-gray-600 flex items-center justify-center"
          title="Reply"
        >
          <Reply size={18} />
        </button>

        <button
          onClick={() => forwardMessage(message)}
          className="h-9 w-9 rounded-xl hover:bg-pink-50 text-gray-600 flex items-center justify-center"
          title="Forward"
        >
          <Forward size={18} />
        </button>

        {message.text && (
          <button
            onClick={() => void copyMessage(message)}
            className="h-9 w-9 rounded-xl hover:bg-pink-50 text-gray-600 flex items-center justify-center"
            title="Copy"
          >
            <Copy size={17} />
          </button>
        )}

        {message.fileUrl && (
          <button
            onClick={() => downloadFile(message)}
            className="h-9 w-9 rounded-xl hover:bg-pink-50 text-gray-600 flex items-center justify-center"
            title="Download"
          >
            <Download size={17} />
          </button>
        )}

        <button
          onClick={() => deleteMessage(message.id)}
          className="h-9 w-9 rounded-xl hover:bg-red-50 text-red-500 flex items-center justify-center"
          title="Delete"
        >
          <Trash2 size={17} />
        </button>

        <button
          onClick={() => setSelectedMessage(null)}
          className="h-9 w-8 rounded-xl hover:bg-gray-50 text-gray-400 flex items-center justify-center"
          title="Close"
        >
          <X size={16} />
        </button>
      </div>
    </div>
  );

  return (
    <div className="h-[100dvh] w-full bg-[#FFF5FA] flex flex-col overflow-hidden font-sans relative"
      style={visibleViewport ? { position: "fixed", insetInline: 0, height: visibleViewport.height, top: visibleViewport.top } : undefined}>

      {/* HEADER */}
      <header className="h-[76px] shrink-0 bg-white border-b border-pink-100 flex items-center justify-between px-3 md:px-6 z-20 shadow-sm">
        <div className="flex items-center gap-2 min-w-0">
          <button
            onClick={onBack}
            className="p-2.5 rounded-full hover:bg-pink-50 text-gray-700"
            aria-label="Back"
          >
            <ArrowLeft className="h-6 w-6" />
          </button>

          <button
            onClick={() => setShowContactInfo(true)}
            className="relative shrink-0"
            aria-label="Open contact information"
          >
            <img
              src={contact.avatar}
              alt={contact.name}
              className="h-12 w-12 rounded-full object-cover border-2 border-pink-100"
            />
            {contact.online && (
              <span className="absolute bottom-0 right-0 h-3.5 w-3.5 rounded-full bg-green-500 border-2 border-white" />
            )}
          </button>

          <button
            onClick={() => setShowContactInfo(true)}
            className="min-w-0 text-left"
          >
            <h2 className="text-base md:text-lg font-bold text-gray-900 truncate">
              {contact.name}
            </h2>
            <p className="text-xs md:text-sm">
              {contact.online ? (
                <span className="text-green-600 font-semibold">Online</span>
              ) : (
                <span className="text-gray-500">
                  {contact.lastSeen || "Last seen recently"}
                </span>
              )}
            </p>
          </button>
        </div>

        <div className="flex items-center gap-1 md:gap-3">
          <button
            onClick={() => setCallType("audio")}
            className="p-2.5 rounded-full hover:bg-pink-50 text-[#E00078]"
            title="Audio call"
          >
            <Phone className="h-6 w-6" />
          </button>

          <button
            onClick={() => setCallType("video")}
            className="p-2.5 rounded-full hover:bg-pink-50 text-[#E00078]"
            title="Video call"
          >
            <Video className="h-6 w-6" />
          </button>

          <div className="relative" ref={menuRef}>
            <button
              onClick={() => setShowMenu((previous) => !previous)}
              className="p-2.5 rounded-full hover:bg-pink-50 text-gray-600"
              aria-label="More options"
            >
              <MoreVertical className="h-6 w-6" />
            </button>

            {showMenu && (
              <div className="absolute right-0 top-12 z-40 bg-white shadow-xl border border-pink-100 rounded-2xl p-2 w-60">
                {[
                  { label: "Contact info", icon: <ShieldCheck size={18} /> },
                  { label: "Search messages", icon: <Search size={18} /> },
                  { label: archived ? "Unarchive chat" : "Archive chat", icon: archived ? <ArchiveRestore size={18} /> : <Archive size={18} /> },
                  { label: locked ? "Remove chat lock" : "Lock chat", icon: locked ? <Unlock size={18} /> : <Lock size={18} /> },
                  { label: "Clear chat", icon: <Trash2 size={18} /> },
                  {
                    label: isMuted ? "Unmute notifications" : "Mute notifications",
                    icon: <Volume2 size={18} />,
                  },
                ].map((item) => (
                  <button
                    key={item.label}
                    onClick={() =>
                      handleHeaderMenu(
                        item.label.includes("Mute") ? "Mute notifications" : item.label
                      )
                    }
                    className="w-full flex items-center gap-3 text-left px-3 py-3 text-sm text-gray-700 hover:bg-pink-50 rounded-xl"
                  >
                    <span className="text-[#E00078]">{item.icon}</span>
                    {item.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </header>

      {chatActionError && <p role="alert" className="bg-white px-4 py-2 text-sm text-rose-700">{chatActionError}</p>}
      {searchMode && (
        <div role="search" aria-label="Search this conversation" className="flex h-11 shrink-0 items-center gap-2 bg-white pl-3 pr-1">
          <Search size={17} aria-hidden="true" className="shrink-0 text-gray-500" />
          <input
            autoFocus
            type="search"
            inputMode="search"
            enterKeyHint="search"
            aria-label="Search messages"
            value={searchText}
            onChange={(event) => setSearchText(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Escape") {
                event.preventDefault();
                closeSearch();
              }
            }}
            placeholder="Search messages…"
            className="conversation-search-input h-full min-w-0 flex-1 appearance-none border-0 bg-transparent p-0 text-base"
          />
          <button type="button" aria-label="Close message search" onClick={closeSearch}
            className="grid size-11 shrink-0 place-items-center rounded-full text-gray-600">
            <X size={18} aria-hidden="true" />
          </button>
        </div>
      )}

      {/* MESSAGES */}
      <main className="flex-1 min-h-0 overflow-y-auto px-3 md:px-8 py-5 space-y-5 chat-scroll-idle">
        <div className="flex justify-center">
          <span className="bg-white border border-pink-100 text-gray-500 text-xs px-4 py-2 rounded-full shadow-sm">
            Today
          </span>
        </div>

        {filteredMessages.map((message) => {
          const isMedia = Boolean(message.fileUrl) && (message.type === "image" || message.type === "video");
          return (
          <div
            key={message.id}
            className={`flex ${
              message.outgoing ? "justify-end" : "justify-start"
            }`}
          >
            <div
              className={isMedia
                ? "relative w-[224px] max-w-[76%]"
                : `relative max-w-[90%] md:max-w-[68%] min-w-[125px] rounded-2xl p-4 shadow-sm ${
                message.outgoing
                  ? "bg-[#FCE7F3] text-gray-900 rounded-br-sm border border-pink-100"
                  : "bg-white text-gray-900 rounded-bl-sm border border-gray-100"
              }`}
              onTouchStart={(event) => {
                const startX = event.touches[0].clientX;
                const startY = event.touches[0].clientY;

                const handleTouchEnd = (endEvent: TouchEvent) => {
                  const endX = endEvent.changedTouches[0].clientX;
                  const endY = endEvent.changedTouches[0].clientY;
                  const deltaX = endX - startX;
                  const deltaY = Math.abs(endY - startY);

                  if (Math.abs(deltaX) > 65 && deltaY < 65) {
                    setSelectedMessage(message.id);
                  }

                  document.removeEventListener("touchend", handleTouchEnd);
                };

                document.addEventListener("touchend", handleTouchEnd, {
                  once: true,
                });
              }}
              onContextMenu={(event) => {
                event.preventDefault();
                setSelectedMessage(message.id);
              }}
            >
              {message.replyTo && (
                <div className="border-l-[3px] border-[#E00078] bg-white/80 rounded-lg px-3 py-2 mb-3">
                  <p className="text-xs font-bold text-[#E00078]">Replying to</p>
                  <p className="text-sm text-gray-600 truncate">
                    {message.replyTo}
                  </p>
                </div>
              )}

              {renderMessageContent(message)}

              {message.reaction && (
                <span className="absolute -bottom-3 right-3 bg-white shadow border border-pink-100 rounded-full px-2 py-1 text-sm">
                  {message.reaction}
                </span>
              )}

              <div className="flex items-center justify-end gap-1.5 mt-2">
                <span className="text-xs text-gray-400">{message.time}</span>
                {getStatusIcon(message)}
              </div>

              {selectedMessage === message.id && renderMessageActions(message)}
            </div>
          </div>
          );
        })}

        <div ref={messagesEndRef} />
      </main>

      {/* REPLY PREVIEW */}
      {replyingTo && (
        <div className="bg-white border-t border-pink-100 px-4 py-3 flex items-center justify-between">
          <div className="border-l-[3px] border-[#E00078] pl-3 min-w-0">
            <p className="text-sm font-bold text-[#E00078]">Replying to message</p>
            <p className="text-sm text-gray-500 truncate">
              {getMessagePreview(replyingTo)}
            </p>
          </div>
          <button onClick={() => setReplyingTo(null)}>
            <X size={19} className="text-gray-500" />
          </button>
        </div>
      )}

      {/* FORWARD CONFIRMATION */}
      <dialog ref={mediaViewer} aria-label={viewingMedia?.type === "video" ? "Video viewer" : "Photo viewer"}
        onClose={() => setViewingMedia(null)} onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
        className="fixed inset-0 m-auto max-h-[94dvh] w-[calc(100%-24px)] max-w-5xl rounded-2xl bg-[#24121D] p-3 text-white backdrop:bg-black/80">
        {viewingMedia && <div>
          <div className="mb-2 flex items-center justify-between gap-2">
            <button type="button" onClick={() => downloadFile(viewingMedia)}
              className="flex min-h-11 items-center gap-2 rounded-xl bg-white/15 px-3 text-sm font-semibold">
              <Download size={18} aria-hidden="true" /> Download
            </button>
            <button type="button" aria-label="Close media viewer" onClick={() => mediaViewer.current?.close()}
              className="grid size-11 place-items-center rounded-full bg-white/15">
              <X size={21} aria-hidden="true" />
            </button>
          </div>
          {viewingMedia.type === "video" ? (
            <video src={viewingMedia.fileUrl} controls playsInline preload="metadata"
              className="mx-auto max-h-[calc(94dvh-80px)] max-w-full rounded-xl object-contain" />
          ) : (
            <img src={viewingMedia.fileUrl} alt="Shared photo"
              className="mx-auto max-h-[calc(94dvh-80px)] max-w-full rounded-xl object-contain" />
          )}
        </div>}
      </dialog>

      {forwardingMessage && (
        <div className="bg-white border-t border-pink-100 px-4 py-3 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-sm font-bold text-gray-800">Forward message?</p>
            <p className="text-xs text-gray-500 truncate">
              {getMessagePreview(forwardingMessage)}
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => setForwardingMessage(null)}
              className="px-3 py-2 rounded-xl bg-gray-100 text-gray-600 text-sm font-semibold"
            >
              Cancel
            </button>
            <button
              onClick={confirmForward}
              className="px-4 py-2 rounded-xl bg-[#E00078] text-white text-sm font-bold"
            >
              Forward
            </button>
          </div>
        </div>
      )}

      {/* ATTACHMENT MENU */}
      {showAttachments && !isRecording && (
        <div className="bg-white border-t border-pink-100 px-4 py-5 grid grid-cols-4 gap-3">
          <button
            onClick={() => imageInputRef.current?.click()}
            className="flex flex-col items-center gap-2"
          >
            <span className="h-14 w-14 rounded-2xl bg-pink-50 text-[#E00078] flex items-center justify-center">
              <ImageIcon size={24} />
            </span>
            <span className="text-xs font-semibold text-gray-600">Gallery</span>
          </button>

          <button
            onClick={() => cameraInputRef.current?.click()}
            className="flex flex-col items-center gap-2"
          >
            <span className="h-14 w-14 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center">
              <Camera size={24} />
            </span>
            <span className="text-xs font-semibold text-gray-600">Camera</span>
          </button>

          <button
            onClick={() => videoInputRef.current?.click()}
            className="flex flex-col items-center gap-2"
          >
            <span className="h-14 w-14 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <Video size={24} />
            </span>
            <span className="text-xs font-semibold text-gray-600">Video</span>
          </button>

          <button
            onClick={() => fileInputRef.current?.click()}
            className="flex flex-col items-center gap-2"
          >
            <span className="h-14 w-14 rounded-2xl bg-orange-50 text-orange-600 flex items-center justify-center">
              <FileText size={24} />
            </span>
            <span className="text-xs font-semibold text-gray-600">Document</span>
          </button>
        </div>
      )}

      {/* HIDDEN FILE INPUTS */}
      <input
        ref={imageInputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={(event) => {
          Array.from(event.target.files || []).forEach((file) =>
            sendFile(file, "image")
          );
          event.target.value = "";
        }}
      />

      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={(event) => {
          sendFile(event.target.files?.[0], "image");
          event.target.value = "";
        }}
      />

      <input
        ref={videoInputRef}
        type="file"
        accept="video/*"
        className="hidden"
        onChange={(event) => {
          sendFile(event.target.files?.[0], "video");
          event.target.value = "";
        }}
      />

      <input
        ref={fileInputRef}
        type="file"
        className="hidden"
        onChange={(event) => {
          sendFile(event.target.files?.[0], "file");
          event.target.value = "";
        }}
      />

      {/* EMOJI PICKER */}
      {showEmojiPicker && !isRecording && (
        <div className="bg-white border-t border-pink-100 p-3 shadow-[0_-8px_25px_rgba(224,0,120,0.06)]">
          <div className="max-w-[1000px] mx-auto">
            <div className="flex items-center gap-2 bg-[#FFF5FA] rounded-xl px-3 py-2 mb-3">
              <Search size={17} className="text-gray-400" />
              <input
                value={emojiSearch}
                onChange={(event) => { setEmojiSearch(event.target.value); setEmojiLimit(EMOJI_PAGE_SIZE); }}
                aria-label="Find an emoji"
                placeholder="Find an emoji..."
                className="conversation-search-input min-w-0 flex-1 bg-transparent text-base"
              />
              <button type="button" aria-label="Close emoji picker" onClick={() => setShowEmojiPicker(false)}>
                <X size={17} className="text-gray-400" />
              </button>
            </div>

            <div className="flex gap-1 overflow-x-auto pb-2">
              {["Recent", ...EMOJI_CATEGORIES].map((category) => (
                <button
                  key={category}
                  onClick={() => {
                    setEmojiCategory(category);
                    setEmojiSearch("");
                    setEmojiLimit(EMOJI_PAGE_SIZE);
                  }}
                  className={`px-3 py-2 rounded-lg text-xs font-semibold whitespace-nowrap ${
                    emojiCategory === category && !emojiSearch
                      ? "bg-[#E00078] text-white"
                      : "bg-pink-50 text-gray-600"
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-8 sm:grid-cols-10 gap-1 max-h-36 overflow-y-auto pt-2">
              {filteredEmojiList.slice(0, emojiLimit).map(({ symbol, label }) => (
                <button type="button" key={symbol} aria-label={label} title={label}
                  onClick={() => insertEmoji(symbol)} className="h-9 rounded-lg hover:bg-pink-50 text-2xl">
                  {symbol}
                </button>
              ))}
              {filteredEmojiList.length > emojiLimit && <button type="button"
                onClick={() => setEmojiLimit((previous) => previous + EMOJI_PAGE_SIZE)}
                className="col-span-full min-h-9 rounded-lg text-sm font-semibold text-pink-700">Show more emojis</button>}
              {!filteredEmojiList.length && <p role="status" className="col-span-full py-2 text-sm text-gray-600">No emojis found.</p>}
            </div>
          </div>
        </div>
      )}

      {/* MESSAGE COMPOSER */}
      <footer className={`shrink-0 bg-white px-3 pt-1 md:px-6 z-20 focus-within:pb-0 ${visibleViewport?.shortened ? "pb-0" : "pb-[env(safe-area-inset-bottom)]"}`}>
        {isRecording ? (
          <div className="max-w-[1000px] mx-auto">
            <div className="flex items-center justify-between gap-3 bg-[#FFF5FA] border border-pink-100 rounded-2xl p-3">
              <button
                onClick={cancelRecording}
                className="h-11 w-11 rounded-full bg-white text-red-500 border border-red-100 flex items-center justify-center shrink-0"
                title="Cancel recording"
              >
                <Trash2 size={20} />
              </button>

              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-red-500 animate-pulse" />
                    <span className="text-sm font-bold text-gray-800">
                      {isRecordingLocked ? "Recording locked" : "Recording voice"}
                    </span>
                  </div>
                  <span className="text-sm font-bold text-[#E00078] tabular-nums">
                    {formatDuration(recordingSeconds)}
                  </span>
                </div>

                <div className="flex items-center justify-center gap-[3px] h-9 overflow-hidden">
                  {recordingWaveform.map((height, index) => (
                    <span
                      key={index}
                      className="w-[3px] rounded-full bg-[#E00078] transition-[height] duration-100"
                      style={{ height: `${height}px` }}
                    />
                  ))}
                </div>

                <p className="text-[11px] font-semibold text-gray-500 mt-1">
                  {isRecordingLocked
                    ? "Your recording is locked. Send or delete when ready."
                    : "Slide up to lock recording"}
                </p>
              </div>

              {!isRecordingLocked ? (
                <div className="h-11 w-11 rounded-full bg-white text-[#E00078] border border-pink-200 flex items-center justify-center shrink-0">
                  <Lock size={20} />
                </div>
              ) : (
                <button
                  onClick={() => {
                    recordingLockedRef.current = false;
                    setIsRecordingLocked(false);
                  }}
                  className="h-11 w-11 rounded-full bg-white text-[#E00078] border border-pink-200 flex items-center justify-center shrink-0"
                  title="Unlock recording"
                >
                  <Unlock size={20} />
                </button>
              )}

              <button
                onClick={sendVoiceMessage}
                className="h-12 w-12 rounded-full bg-[#E00078] text-white flex items-center justify-center shrink-0 shadow-md shadow-pink-200"
                title="Send voice message"
              >
                <Send size={21} />
              </button>
            </div>
          </div>
        ) : (
          <div className="max-w-[1000px] mx-auto flex items-end gap-2">
            <button
              onClick={() => {
                setShowAttachments((previous) => !previous);
                setShowEmojiPicker(false);
              }}
              className={`h-12 w-12 rounded-full flex items-center justify-center shrink-0 transition ${
                showAttachments
                  ? "bg-[#E00078] text-white"
                  : "bg-pink-50 text-[#E00078]"
              }`}
            >
              {showAttachments ? <X size={23} /> : <Plus size={23} />}
            </button>

            <div className="flex min-h-12 min-w-0 flex-1 items-center gap-1">
              <button
                onClick={() => {
                  setShowEmojiPicker((previous) => !previous);
                  setShowAttachments(false);
                }}
                className="p-2 text-gray-400 hover:text-[#E00078]"
                aria-label="Open emoji picker"
              >
                <Smile size={22} />
              </button>

              <textarea
                value={messageText}
                onChange={(event) => setMessageText(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
                    event.preventDefault();
                    sendMessage();
                  }
                }}
                aria-label="Message"
                placeholder={isBlocked ? "Contact is blocked" : "Type a message..."}
                disabled={isBlocked}
                rows={1}
                className="conversation-search-input min-w-0 flex-1 resize-none border-0 bg-transparent py-2 text-base text-gray-800 placeholder:text-gray-400 disabled:opacity-50"
              />
            </div>

            {messageText.trim() ? (
              <button
                onClick={sendMessage}
                disabled={isBlocked}
                className="h-12 w-12 rounded-full bg-[#E00078] text-white flex items-center justify-center shrink-0 shadow-md shadow-pink-200 hover:bg-[#C90068] transition disabled:opacity-50"
              >
                <Send size={21} />
              </button>
            ) : (
              <button
                onPointerDown={handleMicPointerDown}
                onPointerMove={handleMicPointerMove}
                onPointerUp={handleMicPointerUp}
                onPointerCancel={handleMicPointerUp}
                disabled={isBlocked}
                className="h-12 w-12 rounded-full bg-[#E00078] text-white flex items-center justify-center shrink-0 shadow-md shadow-pink-200 disabled:opacity-50 touch-none select-none"
                title="Hold to record. Slide up to lock."
              >
                <Mic size={22} />
              </button>
            )}
          </div>
        )}
      </footer>

      {/* CONTACT INFO */}
      {showContactInfo && (
        <div
          className="fixed inset-0 z-[70] bg-black/40 flex items-center justify-center p-3"
          onClick={() => setShowContactInfo(false)}
        >
          <div
            className="w-full max-w-md max-h-[90dvh] overflow-y-auto bg-white rounded-[28px] shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="sticky top-0 z-10 bg-white flex items-center justify-between px-5 py-4 border-b border-pink-100">
              <h2 className="text-lg font-bold text-gray-900">Contact Info</h2>
              <button
                onClick={() => setShowContactInfo(false)}
                className="h-9 w-9 rounded-full bg-pink-50 flex items-center justify-center text-gray-600"
              >
                <X size={20} />
              </button>
            </div>

            <div className="p-6">
              <div className="flex flex-col items-center text-center">
                <img
                  src={contact.avatar}
                  alt={contact.name}
                  className="h-28 w-28 rounded-full object-cover border-4 border-pink-100 shadow-md"
                />

                <h3 className="text-2xl font-black text-gray-900 mt-4">
                  {contact.name}
                </h3>

                {contact.online && <p className="mt-1 text-sm font-semibold text-green-600">● Online</p>}

                {contact.type === "partner" && (
                  <span className="mt-3 flex items-center gap-1.5 bg-green-50 text-green-700 border border-green-100 px-3 py-1.5 rounded-full text-xs font-bold">
                    <ShieldCheck size={15} />
                    Verified Partner
                  </span>
                )}
              </div>

              <div className="mt-7 space-y-2">
                <div className="p-4 rounded-xl bg-[#FFF5FA]">
                  <p className="text-xs text-gray-500 mb-1">Display name</p>
                  <p className="text-sm font-semibold text-gray-900">{contact.name}</p>
                </div>

                <div className="p-4 rounded-xl bg-[#FFF5FA]">
                  <p className="text-xs text-gray-500 mb-1">Phone number</p>
                  <p className="text-sm font-semibold text-gray-700">{contactNumber}</p>
                </div>

                <div className="p-4 rounded-xl bg-[#FFF5FA]">
                  <p className="text-xs text-gray-500 mb-1">Username</p>
                  <p className="text-sm font-semibold text-gray-900 break-all">
                    {username ? "@" + username : "Not available"}
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-[#FFF5FA]">
                  <p className="text-xs text-gray-500 mb-1">Relationship Status</p>
                  <p className="text-sm font-semibold text-gray-900">
                    {relationshipLabels[relationship]}
                  </p>
                </div>
              </div>

              <div className="mt-6 space-y-3">
                <button
                  onClick={() => {
                    const confirmed = window.confirm(
                      `Are you sure you want to ${isBlocked ? "unblock" : "block"} ${contact.name}?`
                    );

                    if (confirmed) {
                      setIsBlocked((previous) => !previous);
                      setShowContactInfo(false);
                    }
                  }}
                  className="w-full flex items-center justify-center gap-2 p-3.5 rounded-xl border border-red-100 bg-red-50 text-red-600 font-bold text-sm"
                >
                  <Ban size={18} />
                  {isBlocked ? "Unblock Contact" : "Block Contact"}
                </button>

                <button
                  onClick={() => {
                    const confirmed = window.confirm(
                      `Do you want to report ${contact.name}?`
                    );

                    if (confirmed) {
                      alert("Report submitted in this demo.");
                      setShowContactInfo(false);
                    }
                  }}
                  className="w-full flex items-center justify-center gap-2 p-3.5 rounded-xl border border-gray-200 bg-white text-gray-700 font-bold text-sm"
                >
                  <Flag size={18} />
                  Report Contact
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* AUDIO / VIDEO CALL PREVIEW */}
      {callType && (
        <div className="fixed inset-0 z-[80] bg-gray-950 text-white flex flex-col items-center justify-between py-12 px-6">
          <div className="text-center">
            <p className="text-xs text-white/60 uppercase tracking-[0.2em]">
              Jaanify {callType} call
            </p>
            <h2 className="text-3xl font-bold mt-3">{contact.name}</h2>
            <p className="text-sm text-white/60 mt-2">Calling preview</p>
          </div>

          {callType === "video" ? (
            <div className="relative w-full max-w-sm aspect-[3/4] rounded-[2rem] overflow-hidden bg-gray-800 border border-white/10">
              <img
                src={contact.avatar}
                alt={contact.name}
                className="w-full h-full object-cover opacity-80"
              />
              <div className="absolute bottom-4 right-4 h-28 w-20 rounded-xl bg-gray-700 border-2 border-white/30 flex items-center justify-center">
                <VideoOff size={25} className="text-white/70" />
              </div>
            </div>
          ) : (
            <div className="h-52 w-52 rounded-full border-4 border-white/10 flex items-center justify-center">
              <img
                src={contact.avatar}
                alt={contact.name}
                className="h-44 w-44 rounded-full object-cover"
              />
            </div>
          )}

          <div className="flex items-center gap-8">
            <button className="h-14 w-14 rounded-full bg-white/15 flex items-center justify-center">
              <Volume2 size={25} />
            </button>

            <button
              onClick={() => setCallType(null)}
              className="h-16 w-16 rounded-full bg-red-500 flex items-center justify-center shadow-lg"
            >
              <PhoneOff size={28} />
            </button>

            <button className="h-14 w-14 rounded-full bg-white/15 flex items-center justify-center">
              {callType === "video" ? <Video size={25} /> : <Mic size={25} />}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
