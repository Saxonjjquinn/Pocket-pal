"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { saveInsight } from "../actions";
import { shareInsight } from "../partner/actions";
import { splitSources, type Source } from "@/lib/knowledge";

export type ChatMessage = { id?: string; role: "user" | "assistant"; content: string; viaVoice?: boolean };

// Minimal typing for the browser speech recognition API (Chrome, Edge, Safari).
type Recognition = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  start(): void;
  stop(): void;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }> }) => void) | null;
  onend: (() => void) | null;
  onerror: (() => void) | null;
};

function getRecognition(): Recognition | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as { SpeechRecognition?: new () => Recognition; webkitSpeechRecognition?: new () => Recognition };
  const Ctor = w.SpeechRecognition ?? w.webkitSpeechRecognition;
  return Ctor ? new Ctor() : null;
}

// Softer, more natural female voices that ship with common devices, best first.
const PREFERRED_VOICES = [
  "Karen (Premium)", "Karen (Enhanced)", "Catherine", "Zoe (Premium)", "Ava (Premium)", "Serena (Premium)",
  "Samantha (Enhanced)", "Microsoft Natasha Online (Natural)", "Microsoft Libby Online (Natural)",
  "Microsoft Aria Online (Natural)", "Microsoft Jenny Online (Natural)", "Google UK English Female",
  "Karen", "Zoe", "Ava", "Serena", "Moira", "Tessa", "Samantha", "Google US English",
];

function pickVoice(): SpeechSynthesisVoice | null {
  const voices = window.speechSynthesis?.getVoices() ?? [];
  const english = voices.filter((v) => v.lang.toLowerCase().startsWith("en"));
  for (const name of PREFERRED_VOICES) {
    const v = english.find((x) => x.name === name || x.name.startsWith(name + " ("));
    if (v) return v;
  }
  return (
    english.find((v) => /natural|premium|enhanced/i.test(v.name) && /female|karen|zoe|ava|serena|samantha|natasha|libby|aria|jenny|sonia|catherine/i.test(v.name)) ??
    english.find((v) => /female/i.test(v.name)) ??
    null
  );
}

export default function Chat({
  initialConversationId,
  initialMessages,
  partnerName,
}: {
  initialConversationId: string | null;
  initialMessages: ChatMessage[];
  partnerName: string | null;
}) {
  const [conversationId, setConversationId] = useState(initialConversationId);
  const [messages, setMessages] = useState<ChatMessage[]>(initialMessages);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [recording, setRecording] = useState(false);
  const [voiceSupported, setVoiceSupported] = useState(false);
  const [saved, setSaved] = useState<Record<number, boolean>>({});
  const [shared, setShared] = useState<Record<number, boolean>>({});
  const [speaking, setSpeaking] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const recRef = useRef<Recognition | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const usedVoice = useRef(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  // Effects use block bodies: newer browsers make scrollIntoView return a Promise,
  // and React crashes if an effect returns anything but a clean-up function.
  useEffect(() => {
    setVoiceSupported(!!getRecognition());
  }, []);
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ block: "end" });
  }, [messages]);
  useEffect(() => () => {
    audioRef.current?.pause();
    window.speechSynthesis?.cancel();
  }, []);
  // Some browsers load their voice list late, so ask once now to warm it up.
  useEffect(() => {
    window.speechSynthesis?.getVoices();
  }, []);

  function toggleMic() {
    if (recording) {
      recRef.current?.stop();
      return;
    }
    const rec = getRecognition();
    if (!rec) return;
    rec.lang = navigator.language || "en-AU";
    rec.continuous = true;
    rec.interimResults = true;
    const base = text ? text.trimEnd() + " " : "";
    rec.onresult = (e) => {
      let said = "";
      for (let i = 0; i < e.results.length; i++) said += e.results[i][0].transcript;
      setText(base + said);
    };
    rec.onend = () => setRecording(false);
    rec.onerror = () => {
      setRecording(false);
      setError("Voice didn't work. Check your microphone permission, or type instead.");
    };
    usedVoice.current = true;
    recRef.current = rec;
    setError(null);
    setRecording(true);
    rec.start();
  }

  async function send() {
    const content = text.trim();
    if (!content || busy) return;
    recRef.current?.stop();
    setBusy(true);
    setError(null);
    setText("");
    const viaVoice = usedVoice.current;
    usedVoice.current = false;
    setMessages((m) => [...m, { role: "user", content, viaVoice }, { role: "assistant", content: "" }]);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ conversationId, text: content, viaVoice }),
      });
      if (!res.ok || !res.body) throw new Error(await res.text());
      const id = res.headers.get("X-Conversation-Id");
      if (id) setConversationId(id);
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value, { stream: true });
        setMessages((m) => {
          const copy = [...m];
          const last = copy[copy.length - 1];
          copy[copy.length - 1] = { ...last, content: last.content + chunk };
          return copy;
        });
      }
    } catch (e) {
      setMessages((m) => m.slice(0, -1));
      setError(e instanceof Error && e.message ? e.message : "Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function onSave(index: number) {
    if (saved[index]) return;
    const res = await saveInsight(messages[index].id ?? null, splitSources(messages[index].content).clean);
    if ("error" in res) setError(res.error);
    else setSaved((s) => ({ ...s, [index]: true }));
  }

  async function onShare(index: number) {
    if (shared[index]) return;
    const res = await shareInsight(splitSources(messages[index].content).clean);
    if (res.error) setError(res.error);
    else setShared((s) => ({ ...s, [index]: true }));
  }

  function stopAudio() {
    audioRef.current?.pause();
    audioRef.current = null;
    window.speechSynthesis?.cancel();
  }

  // Fallback when the natural voice isn't available: the device's built-in voice.
  function speakWithDevice(index: number, text: string) {
    const synth = window.speechSynthesis;
    if (!synth) return setSpeaking(null);
    const u = new SpeechSynthesisUtterance(text);
    const voice = pickVoice();
    if (voice) {
      u.voice = voice;
      u.lang = voice.lang;
    }
    u.rate = 0.92;
    u.pitch = 1.05;
    u.onend = () => setSpeaking((s) => (s === index ? null : s));
    synth.speak(u);
  }

  async function onListen(index: number) {
    if (speaking === index) {
      stopAudio();
      setSpeaking(null);
      return;
    }
    stopAudio();
    setSpeaking(index);
    const text = splitSources(messages[index].content).clean;
    try {
      const res = await fetch("/api/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });
      if (!res.ok) throw new Error(String(res.status));
      const url = URL.createObjectURL(await res.blob());
      const audio = new Audio(url);
      audioRef.current = audio;
      audio.onended = () => {
        URL.revokeObjectURL(url);
        setSpeaking((s) => (s === index ? null : s));
      };
      await audio.play();
    } catch {
      speakWithDevice(index, text);
    }
  }

  // Every source cited in this talk, in the order they first appear.
  const allSources: Source[] = [];
  for (const m of messages) {
    if (m.role !== "assistant" || !m.content) continue;
    for (const src of splitSources(m.content).sources) if (!allSources.some((x) => x.id === src.id)) allSources.push(src);
  }

  return (
    <main className="screen">
      <div className="row" style={{ justifyContent: "space-between", position: "relative" }}>
        <div><span className="eyebrow">Private to you</span><h2>Talk it through</h2></div>
        <div className="row">
          {messages.length > 0 && <Link className="chip" href="/talk?new=1">New talk</Link>}
          <button type="button" className="chip" aria-label="Sources for this talk" aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>⋯</button>
        </div>
        {menuOpen && (
          <div className="menu" role="dialog" aria-label="Sources">
            <strong className="small">Sources in this talk</strong>
            {allSources.length === 0 ? (
              <p className="muted small">No sources yet. When Pocket Pal uses a fact from its guide, the source will show here.</p>
            ) : (
              allSources.map((src) => (
                <a key={src.id} href={src.url} target="_blank" rel="noopener noreferrer">{src.title}</a>
              ))
            )}
          </div>
        )}
      </div>

      <div className="chat">
        {messages.length === 0 && (
          <div className="msg pal">
            What happened? Tell me as much or as little as you like. You can type, or tap the mic and just talk.
          </div>
        )}
        {messages.map((m, i) =>
          m.role === "user" ? (
            <div key={i} className="msg me">{m.viaVoice ? "🎙 " : ""}{m.content}</div>
          ) : (
            <div key={i} className="msg pal">
              {m.content ? splitSources(m.content).clean : "Pocket Pal is thinking…"}
              {m.content && !(busy && i === messages.length - 1) && (
                <div className="acts">
                  <button type="button" className={saved[i] ? "on" : ""} onClick={() => onSave(i)}>{saved[i] ? "Saved" : "Save insight"}</button>
                  {partnerName && (
                    <button type="button" className={shared[i] ? "on" : ""} onClick={() => onShare(i)}>
                      {shared[i] ? `Shared with ${partnerName}` : `Share with ${partnerName}`}
                    </button>
                  )}
                  <button type="button" onClick={() => onListen(i)}>{speaking === i ? "Stop" : "Listen"}</button>
                </div>
              )}
            </div>
          ),
        )}
        <div ref={bottomRef} />
      </div>

      {error && <p className="error" role="alert">{error}</p>}
      <div className="composer">
        {voiceSupported && (
          <button type="button" className={`iconbtn mic${recording ? " rec" : ""}`} onClick={toggleMic} aria-label={recording ? "Stop recording" : "Talk instead of typing"}>
            {recording ? "Stop" : "Mic"}
          </button>
        )}
        <textarea
          aria-label="Message"
          placeholder={recording ? "Listening… tap Stop when you're done" : "Say what happened…"}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              send();
            }
          }}
        />
        <button type="button" className="iconbtn send" onClick={send} disabled={busy || !text.trim()} aria-label="Send">Send</button>
      </div>
    </main>
  );
}
