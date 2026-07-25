"use client";

import { useState } from "react";
import { useSpeech } from "../../hooks/useSpeech";
import type { Language } from "../../i18n";
import { useAppContext } from "../../providers/AppProvider";

export const words: Record<
  Language,
  Record<
    "helpNow" | "breathing" | "listening" | "copy" | "copied" | "call",
    string
  >
> = {
  en: {
    helpNow: "I need help now",
    breathing:
      "Breathe with me: in for 4 · hold for 4 · out for 4. Repeat once.",
    listening: "Listen",
    copy: "Copy",
    copied: "Copied",
    call: "Call",
  },
  ml: {
    helpNow: "എനിക്ക് ഇപ്പോൾ സഹായം വേണം",
    breathing:
      "എന്നോടൊപ്പം ശ്വസിക്കുക: 4 വരെ അകത്തേക്ക് · 4 വരെ പിടിക്കുക · 4 വരെ പുറത്തേക്ക്. ഒരിക്കൽ കൂടി ആവർത്തിക്കുക.",
    listening: "കേൾക്കുക",
    copy: "പകർത്തുക",
    copied: "പകർത്തി",
    call: "വിളിക്കുക",
  },
};

export function ActionButton({
  children,
  className = "",
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button className={`action-button ${className}`} type="button" {...props}>
      {children}
    </button>
  );
}

export function CallCard({
  number,
  label,
  note,
  urgent = false,
}: {
  number: string;
  label: string;
  note?: string;
  urgent?: boolean;
}) {
  const { lang } = useAppContext();
  return (
    <a
      className={`call-card ${urgent ? "call-card-urgent" : ""}`}
      href={`tel:${number.replace(/[^0-9+]/g, "")}`}
    >
      <span className="call-number">{number}</span>
      <span className="font-bold">{label}</span>
      {note ? <span className="text-sm">{note}</span> : null}
      <span className="mt-1 text-sm underline">{words[lang].call} →</span>
    </a>
  );
}

export function ResponseTools({ text }: { text: string }) {
  const { lang } = useAppContext();
  const { speak, stopSpeaking, isSpeaking, ttsAvailable } = useSpeech(lang);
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
    <div className="flex flex-wrap items-center gap-2">
      {ttsAvailable ? (
        <ActionButton
          onClick={() => (isSpeaking ? stopSpeaking() : speak(text))}
        >
          {isSpeaking ? "Stop" : words[lang].listening}
        </ActionButton>
      ) : (
        <p className="small-note">
          {lang === "ml"
            ? "ഈ ഉപകരണത്തിൽ മലയാളം ശബ്ദം ലഭ്യമല്ല."
            : "Spoken playback isn't available in this language on this device."}
        </p>
      )}
      <ActionButton className="button-secondary" onClick={copy}>
        {copied ? words[lang].copied : words[lang].copy}
      </ActionButton>
    </div>
  );
}

export function HelpResponse({
  text,
  crisis,
  blocked,
}: {
  text: string;
  crisis: boolean;
  blocked: boolean;
}) {
  const { lang } = useAppContext();
  return (
    <section className="response-card" aria-live="polite">
      <p className="eyebrow">
        {blocked
          ? lang === "ml"
            ? "സുരക്ഷിത മറുപടി"
            : "Safe response"
          : "Thuna"}
      </p>
      <p className="response-text">{text}</p>
      <ResponseTools text={text} />
      {crisis ? (
        <div className="crisis-pin">
          <strong>
            {lang === "ml"
              ? "നിങ്ങൾ അടിയന്തര അപകടത്തിൽ ആണെങ്കിൽ:"
              : "If you may be in immediate danger:"}
          </strong>
          <a href="tel:14416">14416 Tele-MANAS</a>
          <a href="tel:108">108 Ambulance</a>
        </div>
      ) : null}
    </section>
  );
}
