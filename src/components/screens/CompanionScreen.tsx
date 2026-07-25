"use client";

import { useEffect, useState, type ButtonHTMLAttributes } from "react";
import { useAi } from "../../hooks/useAi";
import { useSpeech } from "../../hooks/useSpeech";
import type { Language } from "../../i18n";
import { useAppContext } from "../../providers/AppProvider";

const words: Record<
  Language,
  Record<"listening" | "copy" | "copied", string>
> = {
  en: {
    listening: "Listen",
    copy: "Copy",
    copied: "Copied",
  },
  ml: {
    listening: "കേൾക്കുക",
    copy: "പകർത്തുക",
    copied: "പകർത്തി",
  },
};

function ActionButton({
  children,
  className = "",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button className={`action-button ${className}`} type="button" {...props}>
      {children}
    </button>
  );
}

function ResponseTools({ text }: { text: string }) {
  const { lang } = useAppContext();
  const { speak, stopSpeaking, isSpeaking } = useSpeech(lang);
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };
  return (
    <div className="flex flex-wrap gap-2">
      <ActionButton onClick={() => (isSpeaking ? stopSpeaking() : speak(text))}>
        {isSpeaking ? "Stop" : words[lang].listening}
      </ActionButton>
      <ActionButton className="button-secondary" onClick={copy}>
        {copied ? words[lang].copied : words[lang].copy}
      </ActionButton>
    </div>
  );
}

export function CompanionScreen() {
  const { role, lang, consented } = useAppContext();
  const { ask, error, loading } = useAi();
  const { listen, isListening } = useSpeech(lang);
  const [draft, setDraft] = useState("");
  const [messages, setMessages] = useState<
    { from: "user" | "ai"; text: string; crisis?: boolean }[]
  >([]);
  const [reveal, setReveal] = useState("");
  const suggestions =
    lang === "ml"
      ? [
          "എനിക്ക് ഇപ്പോൾ ഒറ്റപ്പെട്ടതായി തോന്നുന്നു",
          "ഇന്നത്തെ രാത്രി കൈകാര്യം ചെയ്യാൻ സഹായിക്കൂ",
          "ഒരു ചെറിയ നിലയുറപ്പ് വേണം",
        ]
      : [
          "I feel alone right now",
          "Help me get through tonight",
          "I need a small grounding step",
        ];
  useEffect(() => {
    if (!reveal) return;
    const timer = window.setInterval(() => {
      setMessages((current) => {
        const last = current.at(-1);
        if (!last || last.from !== "ai" || last.text.length >= reveal.length) {
          window.clearInterval(timer);
          return current;
        }
        return [
          ...current.slice(0, -1),
          { ...last, text: reveal.slice(0, last.text.length + 2) },
        ];
      });
    }, 18);
    return () => window.clearInterval(timer);
  }, [reveal]);
  const send = async () => {
    const question = draft.trim();
    if (!question || !consented) return;
    setMessages((current) => [...current, { from: "user", text: question }]);
    setDraft("");
    const response = await ask({
      mode: "companion",
      persona: role,
      lang,
      situation: question,
      tags: ["space:companion"],
    });
    if (response) {
      setMessages((current) => [
        ...current,
        { from: "ai", text: "", crisis: response.crisis },
      ]);
      setReveal(response.text);
    }
  };
  return (
    <section className="chat-wrap">
      <p className="eyebrow">
        {lang === "ml" ? "തുണയോട് സംസാരിക്കുക" : "Talk with Thuna"}
      </p>
      <h1>
        {lang === "ml"
          ? "ഒരു ചെറിയ, ശാന്തമായ സംഭാഷണം."
          : "A short, grounded conversation."}
      </h1>
      <p>
        {lang === "ml"
          ? "ഇവിടെ പേരുകളോ സുരക്ഷാ പദ്ധതിയോ കോൺടാക്റ്റ് വിവരങ്ങളോ നൽകരുത്."
          : "Do not share names, your safety plan, or contact information here."}
      </p>
      <div className="chip-list">
        {suggestions.map((item) => (
          <button
            className="chip"
            onClick={() => setDraft(item)}
            key={item}
            type="button"
          >
            {item}
          </button>
        ))}
      </div>
      <div className="messages" aria-live="polite">
        {messages.length === 0 ? (
          <p className="muted">
            {lang === "ml"
              ? "നിങ്ങൾക്ക് എങ്ങനെ തോന്നുന്നു എന്ന് ഒരു വരിയിൽ പറയാം."
              : "You can share how you are feeling in one line."}
          </p>
        ) : (
          messages.map((message, index) => (
            <div
              className={`message message-${message.from}`}
              key={`${message.from}-${index}`}
            >
              <p>{message.text || "…"}</p>
              {message.from === "ai" && message.text ? (
                <ResponseTools text={message.text} />
              ) : null}
              {message.crisis ? (
                <div className="crisis-pin">
                  <a href="tel:14416">14416 Tele-MANAS</a>
                  <a href="tel:108">108 Ambulance</a>
                </div>
              ) : null}
            </div>
          ))
        )}
      </div>
      <div className="chat-input">
        <textarea
          aria-label="Message Thuna"
          maxLength={500}
          onChange={(event) => setDraft(event.target.value)}
          placeholder={
            lang === "ml"
              ? "സുരക്ഷിതമായി, പേരുകളില്ലാതെ എഴുതുക…"
              : "Write safely, without names…"
          }
          value={draft}
        />
        <div className="flex gap-2">
          <ActionButton
            disabled={loading || !draft.trim() || !consented}
            onClick={send}
          >
            {loading ? "…" : lang === "ml" ? "അയയ്ക്കുക" : "Send"}
          </ActionButton>
          <ActionButton
            className="button-secondary"
            onClick={() => listen(setDraft)}
          >
            {isListening ? "Listening…" : "Voice"}
          </ActionButton>
        </div>
      </div>
      {!consented ? (
        <p className="small-note">
          {lang === "ml"
            ? "AI ചാറ്റ് ഉപയോഗിക്കാൻ ഓൺബോർഡിംഗ് പൂർത്തിയാക്കുക."
            : "Complete onboarding to enable AI chat."}
        </p>
      ) : null}
      {error ? (
        <p role="alert">
          {error === "rate_limited"
            ? "Please wait a moment before sending again."
            : "Thuna is unavailable right now. A human helpline may be a better next step."}
        </p>
      ) : null}
    </section>
  );
}
