"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { routeTriage, type TriageOutcome } from "../lib/triage";
import {
  HELPLINES,
  helplinesForTier,
  type HelplineTier,
} from "../data/helplines";
import { CENTRES } from "../data/centres";
import { KNOWLEDGE_BASE } from "../data/knowledge";
import { useAi } from "../hooks/useAi";
import { useSpeech } from "../hooks/useSpeech";
import type { Language } from "../i18n";
import { useAppContext } from "../providers/AppProvider";

import { AppShell } from "./AppShell";

type Screen =
  | "home"
  | "triage"
  | "craving"
  | "emergency"
  | "crisis"
  | "unsafe"
  | "scripts"
  | "companion"
  | "safety"
  | "learn";

const words: Record<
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

function ActionButton({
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

function CallCard({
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

function HelpResponse({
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

function Home() {
  const { role, lang } = useAppContext();
  return (
    <div className="grid gap-8 lg:grid-cols-[1.3fr_.7fr]">
      <section className="hero-panel">
        <p className="eyebrow">
          {lang === "ml"
            ? "കേരളത്തിനായുള്ള വീണ്ടെടുപ്പ് പിന്തുണ"
            : "Recovery support for Kerala"}
        </p>
        <h1>
          {lang === "ml"
            ? "കഠിന നിമിഷങ്ങൾക്ക് ഒരു ശാന്തമായ അടുത്ത ഘട്ടം."
            : "A calm next step for hard moments."}
        </h1>
        <p>
          {lang === "ml"
            ? "തുണ സംസാരിക്കാനോ എഴുതാനോ ബുദ്ധിമുട്ടുള്ളപ്പോൾ ആദ്യം സുരക്ഷ കണ്ടെത്താൻ സഹായിക്കുന്നു."
            : "Thuna helps you find the safest next step when speaking or typing feels hard."}
        </p>
        <Link href="/triage" className="primary-link">
          {words[lang].helpNow} <span>→</span>
        </Link>
        <p className="mt-4 text-sm font-semibold">
          {role === "caregiver"
            ? lang === "ml"
              ? "നിങ്ങൾ ഒരു പരിപാലകനായി പിന്തുണക്കുന്നു."
              : "You are supporting someone as a caregiver."
            : lang === "ml"
              ? "നിങ്ങൾ സ്വയം വീണ്ടെടുപ്പിനായി ഇവിടെ ഉണ്ട്."
              : "You are here for your own recovery."}
        </p>
      </section>
      <aside className="stack-card">
        <p className="eyebrow">
          {lang === "ml" ? "വേഗത്തിൽ തുറക്കുക" : "Open quickly"}
        </p>
        <Link href="/companion" className="quick-link">
          {lang === "ml" ? "തുണയോട് സംസാരിക്കുക" : "Talk to Thuna"}{" "}
          <span>→</span>
        </Link>
        <Link href="/scripts" className="quick-link">
          {lang === "ml" ? "പറയാൻ വാക്കുകൾ കണ്ടെത്തുക" : "Find words to say"}{" "}
          <span>→</span>
        </Link>
        <Link href="/safety" className="quick-link">
          {lang === "ml"
            ? "ഫോൺ സഹായവും കേന്ദ്രങ്ങളും"
            : "Call help and centres"}{" "}
          <span>→</span>
        </Link>
        <CallCard
          number="108"
          label={lang === "ml" ? "മെഡിക്കൽ അടിയന്തരാവസ്ഥ" : "Medical emergency"}
          urgent
        />
      </aside>
    </div>
  );
}

function Triage() {
  const { role, lang } = useAppContext();
  const router = useRouter();
  const [error, setError] = useState("");
  const options =
    role === "individual"
      ? [
          [
            "craving",
            lang === "ml"
              ? "ഞാൻ സുരക്ഷിതനാണ്, പക്ഷേ ശക്തമായ ആസക്തിയുണ്ട്"
              : "I am safe, but I have a strong urge or craving",
          ],
          [
            "unwell",
            lang === "ml"
              ? "എനിക്ക് ശാരീരികമായി അസ്വസ്ഥതയാണ് — നെഞ്ചുവേദന, വിറയൽ, ശ്വാസതടസം, കുഴപ്പം"
              : "I feel physically unwell — chest pain, shaking, can't breathe, very hot, or confused",
          ],
          [
            "selfharm",
            lang === "ml"
              ? "എനിക്ക് എന്നെത്തന്നെ ഉപദ്രവിക്കാനുള്ള ചിന്തകളുണ്ട്"
              : "I am thinking about harming myself",
          ],
        ]
      : [
          [
            "unsafe",
            lang === "ml"
              ? "സുരക്ഷിതമല്ല — ആരെങ്കിലും അപകടത്തിലാണ്"
              : "It is not safe — someone is at risk of harm",
          ],
          [
            "safe",
            lang === "ml"
              ? "ഇപ്പോൾ സംസാരിക്കാൻ സുരക്ഷിതമാണ്"
              : "It is safe to talk right now",
          ],
        ];
  const choose = (choice: string) => {
    try {
      const outcome = routeTriage(role, choice);
      const routes: Record<TriageOutcome, Screen> = {
        craving: "craving",
        medical: "emergency",
        selfharm: "crisis",
        unsafe: "unsafe",
        support: "scripts",
      };
      router.push(`/${routes[outcome]}`);
    } catch {
      setError(
        lang === "ml"
          ? "തിരഞ്ഞെടുപ്പ് വീണ്ടും ശ്രമിക്കുക."
          : "Please choose an option again.",
      );
    }
  };
  return (
    <section className="narrow-panel">
      <p className="eyebrow">
        {lang === "ml" ? "ആദ്യം സുരക്ഷ" : "Safety first"}
      </p>
      <h1>
        {role === "individual"
          ? lang === "ml"
            ? "ഇപ്പോൾ എന്താണ് നടക്കുന്നത്?"
            : "What is happening right now?"
          : lang === "ml"
            ? "നിങ്ങളും മറ്റുള്ളവരും സുരക്ഷിതരാണോ?"
            : "Are you and others safe right now?"}
      </h1>
      <p>
        {lang === "ml"
          ? "നിങ്ങളുടെ സ്ഥിതിയോട് ഏറ്റവും പൊരുത്തപ്പെടുന്ന ഒരു ബട്ടൺ ടാപ്പ് ചെയ്യുക."
          : "Tap the one option that best matches this moment."}
      </p>
      <div className="choice-list">
        {options.map(([id, label]) => (
          <ActionButton
            key={id}
            className={
              id === "unwell" || id === "selfharm" || id === "unsafe"
                ? "button-alert"
                : ""
            }
            onClick={() => choose(id)}
          >
            {label}
          </ActionButton>
        ))}
      </div>
      {error ? <p role="alert">{error}</p> : null}
    </section>
  );
}

function Craving() {
  const { role, lang, consented } = useAppContext();
  const { ask, result, error, loading } = useAi();
  const [step, setStep] = useState(0);
  const run = () =>
    ask({
      mode: "coping",
      persona: role,
      lang,
      situation:
        lang === "ml"
          ? "എനിക്ക് ഇപ്പോൾ ശക്തമായ ആസക്തിയുണ്ട്."
          : "I have a strong craving right now.",
      tags: ["trigger:craving"],
    });
  return (
    <section className="narrow-panel">
      <p className="eyebrow">
        {lang === "ml" ? "ആസക്തി കടന്നുപോകും" : "An urge can pass"}
      </p>
      <h1>
        {lang === "ml"
          ? "നമുക്ക് ഈ അടുത്ത മിനിറ്റ് ഒരുമിച്ച് കൈകാര്യം ചെയ്യാം."
          : "Let’s get through the next minute together."}
      </h1>
      {step === 0 ? (
        <>
          <div className="practice-card">
            <strong>01 / {lang === "ml" ? "ശ്വാസം" : "Breathe"}</strong>
            <p>{words[lang].breathing}</p>
          </div>
          <ActionButton onClick={() => setStep(1)}>
            {lang === "ml" ? "അടുത്തത്: നിലയുറപ്പ്" : "Next: ground myself"}
          </ActionButton>
        </>
      ) : (
        <>
          <div className="practice-card">
            <strong>02 / {lang === "ml" ? "നിലയുറപ്പ്" : "Ground"}</strong>
            <p>
              {lang === "ml"
                ? "5 കാണുക · 4 സ്പർശിക്കുക · 3 കേൾക്കുക · 2 മണക്കുക · 1 രുചിക്കുക."
                : "Name 5 things you see · 4 you can touch · 3 you hear · 2 you smell · 1 you taste."}
            </p>
          </div>
          {!result ? (
            <ActionButton disabled={!consented || loading} onClick={run}>
              {loading
                ? "…"
                : consented
                  ? lang === "ml"
                    ? "ഒരു ചെറിയ പിന്തുണ നേടുക"
                    : "Get a brief support message"
                  : lang === "ml"
                    ? "ആദ്യം ഡാറ്റ സമ്മതം പൂർത്തിയാക്കുക"
                    : "Complete data consent first"}
            </ActionButton>
          ) : (
            <HelpResponse {...result} />
          )}
          {error ? (
            <p role="alert">
              {error === "rate_limited"
                ? lang === "ml"
                  ? "ഇപ്പോൾ കുറച്ച് സമയം കാത്തിരിക്കുക."
                  : "Please wait a moment before trying again."
                : lang === "ml"
                  ? "സന്ദേശം ലഭ്യമല്ല. ഒരു വ്യക്തിയെ വിളിക്കുക."
                  : "A message is unavailable. Please call someone."}
            </p>
          ) : null}
          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <Link className="primary-link" href="/">
              {lang === "ml" ? "ഇത് കടന്നുപോയി" : "It passed — I’m okay"}
            </Link>
            <Link className="secondary-link" href="/safety">
              {lang === "ml"
                ? "ഇനിയും ബുദ്ധിമുട്ടുന്നു"
                : "Still struggling — connect me"}
            </Link>
          </div>
        </>
      )}
    </section>
  );
}

function Emergency({
  crisis = false,
  unsafe = false,
}: {
  crisis?: boolean;
  unsafe?: boolean;
}) {
  const { contacts, lang } = useAppContext();
  const tier: HelplineTier = crisis ? "crisis" : unsafe ? "safety" : "medical";
  const title = unsafe
    ? lang === "ml"
      ? "ഇപ്പോൾ സുരക്ഷിതമായ ഒരു സ്ഥലത്തേക്ക് പോകുക."
      : "Move to a safer place now."
    : crisis
    ? lang === "ml"
      ? "നിങ്ങൾ ഒറ്റയ്ക്കല്ല."
      : "You are not alone."
    : lang === "ml"
      ? "ഇത് ഒരു മെഡിക്കൽ അടിയന്തരാവസ്ഥ ആകാം."
      : "This may be a medical emergency.";
  return (
    <section className="narrow-panel emergency-panel">
      <p className="eyebrow">
        {unsafe ? "Immediate safety" : crisis ? "Crisis support" : "Medical emergency"}
      </p>
      <h1>{title}</h1>
      <p>
        {unsafe
          ? lang === "ml"
            ? "ആരെങ്കിലും അപകടത്തിലാണെങ്കിൽ 112 വിളിക്കുക. സ്ത്രീകൾക്കും കുട്ടികൾക്കും ഉടൻ സഹായം ലഭ്യമാണ്."
            : "If anyone is at risk of harm, call 112 now. Women and children can also get immediate support below."
          : crisis
          ? lang === "ml"
            ? "ഇപ്പോൾ ഒരു പരിശീലനം ലഭിച്ച വ്യക്തിയെയോ വിശ്വസ്ത വ്യക്തിയെയോ ബന്ധപ്പെടുക."
            : "Contact a trained person or someone you trust right now."
          : lang === "ml"
            ? "ശ്വാസതടസം, നെഞ്ചുവേദന, ബോധക്ഷയം, വിറയൽ, അമിതചൂട്, കുഴപ്പം എന്നിവയ്ക്ക് ഉടൻ സഹായം നേടുക."
            : "For trouble breathing, chest pain, seizures, severe shaking, overheating, or confusion, get help now."}
      </p>
      <div className="call-grid">
        {unsafe ? (
          <CallCard
            number="112"
            label={lang === "ml" ? "അടിയന്തര സുരക്ഷയും പോലീസ്" : "Emergency safety & police"}
            note={lang === "ml" ? "ഉടനടി അപകടം അല്ലെങ്കിൽ അക്രമം" : "Immediate danger or violence"}
            urgent
          />
        ) : null}
        {helplinesForTier(tier).map((line) => (
          <CallCard
            key={line.number}
            number={line.number}
            label={lang === "ml" ? line.labelMl : line.label}
            note={lang === "ml" ? line.noteMl : line.note}
            urgent
          />
        ))}
      </div>
      {crisis && contacts.length > 0 ? (
        <section>
          <h2>
            {lang === "ml"
              ? "നിങ്ങളുടെ വിശ്വസ്ത കോൺടാക്റ്റുകൾ"
              : "Your trusted contacts"}
          </h2>
          <div className="call-grid">
            {contacts.map((contact) => (
              <CallCard
                key={contact.phone}
                number={contact.phone}
                label={contact.name}
              />
            ))}
          </div>
        </section>
      ) : null}
      <Link href="/safety" className="secondary-link">
        {lang === "ml" ? "എല്ലാ സുരക്ഷാ ഉപകരണങ്ങളും" : "All safety tools"}
      </Link>
    </section>
  );
}

function Scripts() {
  const { role, lang, consented } = useAppContext();
  const { ask, result, error, loading } = useAi();
  const { listen, isListening } = useSpeech(lang);
  const [situation, setSituation] = useState("");
  const chips =
    role === "individual"
      ? [
          "Someone offered me a substance",
          "I need to ask a friend for help",
          "I need to leave a risky place",
        ]
      : [
          "I want to start a calm conversation",
          "I need to set a boundary",
          "They refuse help",
        ];
  const submit = () =>
    ask({
      mode: "script",
      persona: role,
      lang,
      situation,
      tags: ["need:script"],
    });
  return (
    <section>
      <p className="eyebrow">
        {lang === "ml" ? "പറയാൻ വാക്കുകൾ" : "Words to say"}
      </p>
      <h1>
        {lang === "ml"
          ? "നിങ്ങളുടെ അടുത്ത സംഭാഷണത്തിന് ഒരു ശാന്തമായ തുടക്കം."
          : "A calm start for your next conversation."}
      </h1>
      <p>
        {role === "caregiver"
          ? lang === "ml"
            ? "വിധിയില്ലാതെ പിന്തുണയ്ക്കുന്ന വാക്കുകൾ കണ്ടെത്തുക."
            : "Find supportive words without blame."
          : lang === "ml"
            ? "ഇല്ല എന്ന് പറയാനോ സഹായം ചോദിക്കാനോ വാക്കുകൾ കണ്ടെത്തുക."
            : "Find words to say no or ask for help."}
      </p>
      <div className="chip-list">
        {chips.map((chip) => (
          <button
            className="chip"
            key={chip}
            onClick={() => setSituation(chip)}
            type="button"
          >
            {chip}
          </button>
        ))}
      </div>
      <label className="field-label" htmlFor="script-situation">
        {lang === "ml"
          ? "അല്ലെങ്കിൽ നിങ്ങളുടെ സാഹചര്യം എഴുതുക"
          : "Or type your situation"}
      </label>
      <textarea
        id="script-situation"
        maxLength={500}
        onChange={(event) => setSituation(event.target.value)}
        placeholder={
          lang === "ml"
            ? "പേരുകളോ സ്വകാര്യ വിവരങ്ങളോ നൽകരുത്."
            : "Do not include names or private details."
        }
        value={situation}
      />
      <div className="flex flex-wrap gap-2">
        <ActionButton
          disabled={!consented || loading || !situation.trim()}
          onClick={submit}
        >
          {loading
            ? "…"
            : lang === "ml"
              ? "ഒരു വാക്യം ഉണ്ടാക്കുക"
              : "Create a script"}
        </ActionButton>
        <ActionButton
          className="button-secondary"
          onClick={() => listen(setSituation)}
        >
          {isListening
            ? "Listening…"
            : lang === "ml"
              ? "വോയിസ് ഇൻപുട്ട്"
              : "Voice input"}
        </ActionButton>
      </div>
      {!consented ? (
        <p className="small-note">
          {lang === "ml"
            ? "AI ഉപയോഗിക്കാൻ ആദ്യം ഓൺബോർഡിംഗിൽ ഡാറ്റ സമ്മതം നൽകുക."
            : "Complete data consent in onboarding before using AI."}
        </p>
      ) : null}
      {result ? <HelpResponse {...result} /> : null}
      {error ? (
        <p role="alert">
          {error === "rate_limited"
            ? "Please wait a moment and try again."
            : "We could not make a script. Call a support line if you need immediate help."}
        </p>
      ) : null}
    </section>
  );
}

function Companion() {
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

function Safety() {
  const { contacts, lang } = useAppContext();
  const [query, setQuery] = useState("");
  const centreList = useMemo(
    () =>
      CENTRES.filter((centre) =>
        `${centre.district} ${centre.districtMl} ${centre.name}`
          .toLowerCase()
          .includes(query.toLowerCase()),
      ),
    [query],
  );
  return (
    <section>
      <p className="eyebrow">
        {lang === "ml" ? "സുരക്ഷയും പിന്തുണയും" : "Safety and support"}
      </p>
      <h1>
        {lang === "ml"
          ? "വിളിക്കാനോ പോകാനോ ഒരു സ്ഥലം കണ്ടെത്തുക."
          : "Find someone to call or a place to go."}
      </h1>
      <div className="helpline-sections">
        {(["medical", "crisis", "deaddiction", "safety"] as HelplineTier[]).map(
          (tier) => (
            <section key={tier}>
              <h2>{tier === "deaddiction" ? "Recovery" : tier}</h2>
              <div className="call-grid">
                {HELPLINES.filter((line) => line.tier === tier).map((line) => (
                  <CallCard
                    key={line.number}
                    number={line.number}
                    label={lang === "ml" ? line.labelMl : line.label}
                    note={lang === "ml" ? line.noteMl : line.note}
                    urgent={tier === "medical" || tier === "crisis"}
                  />
                ))}
              </div>
            </section>
          ),
        )}
      </div>
      <section className="mt-10">
        <h2>{lang === "ml" ? "വിശ്വസ്ത കോൺടാക്റ്റുകൾ" : "Trusted contacts"}</h2>
        {contacts.length ? (
          <div className="call-grid">
            {contacts.map((contact) => (
              <CallCard
                key={contact.phone}
                number={contact.phone}
                label={contact.name}
              />
            ))}
          </div>
        ) : (
          <p>
            <Link className="underline font-bold" href="/onboarding">
              {lang === "ml"
                ? "ഓൺബോർഡിംഗിൽ 3 വരെ കോൺടാക്റ്റുകൾ ചേർക്കുക."
                : "Add up to 3 contacts in onboarding."}
            </Link>
          </p>
        )}
      </section>
      <section className="mt-10">
        <h2>
          {lang === "ml"
            ? "ജില്ലാ ഡി-അഡിക്ഷൻ കേന്ദ്രങ്ങൾ"
            : "District de-addiction centres"}
        </h2>
        <label className="field-label" htmlFor="centre-search">
          {lang === "ml" ? "ജില്ല തിരയുക" : "Search district"}
        </label>
        <input
          id="centre-search"
          onChange={(event) => setQuery(event.target.value)}
          placeholder={lang === "ml" ? "ഉദാ. കോഴിക്കോട്" : "e.g. Kozhikode"}
          value={query}
        />
        <div className="centre-list">
          {centreList.map((centre) => (
            <article key={centre.district} className="centre-card">
              <strong>
                {lang === "ml" ? centre.districtMl : centre.district}
              </strong>
              <span>{centre.name}</span>
              <a href={`tel:${centre.phone.replace(/[^0-9+]/g, "")}`}>
                {centre.phone}
              </a>
            </article>
          ))}
        </div>
      </section>
    </section>
  );
}

function Learn() {
  const { role, lang, consented } = useAppContext();
  const { ask, result, loading, error } = useAi();
  const [question, setQuestion] = useState("");
  return (
    <section>
      <p className="eyebrow">
        {lang === "ml" ? "അറിയുക, തടയുക" : "Learn and prevent"}
      </p>
      <h1>
        {lang === "ml"
          ? "ചെറിയ, പ്രായോഗിക വിവരങ്ങൾ."
          : "Short, practical information."}
      </h1>
      <div className="knowledge-grid">
        {KNOWLEDGE_BASE.map((item) => (
          <article className="knowledge-card" key={item.id}>
            <h2>{item.topic}</h2>
            <p>{lang === "ml" ? item.ml : item.en}</p>
            <a href={item.source} rel="noreferrer" target="_blank">
              Source ↗
            </a>
          </article>
        ))}
      </div>
      <section className="ask-card">
        <h2>
          {lang === "ml"
            ? "അനാമിക ചോദ്യമൊന്ന് ചോദിക്കുക"
            : "Ask an anonymous question"}
        </h2>
        <textarea
          maxLength={500}
          onChange={(event) => setQuestion(event.target.value)}
          placeholder={
            lang === "ml"
              ? "സ്വകാര്യ വിവരങ്ങളില്ലാതെ എഴുതുക…"
              : "Write without private details…"
          }
          value={question}
        />
        <ActionButton
          disabled={!consented || loading || !question.trim()}
          onClick={() =>
            ask({
              mode: "education",
              persona: role,
              lang,
              situation: question,
              tags: ["topic:education"],
            })
          }
        >
          {loading ? "…" : lang === "ml" ? "ചോദിക്കുക" : "Ask"}
        </ActionButton>
        {result ? <HelpResponse {...result} /> : null}
        {error ? (
          <p role="alert">
            {error === "rate_limited"
              ? "Please wait a moment."
              : "An answer is unavailable. Use a trusted service or professional for help."}
          </p>
        ) : null}
      </section>
    </section>
  );
}

export function ThunaApp({ screen }: { screen: Screen }) {
  const content = {
    home: <Home />,
    triage: <Triage />,
    craving: <Craving />,
    emergency: <Emergency />,
    crisis: <Emergency crisis />,
    unsafe: <Emergency unsafe />,
    scripts: <Scripts />,
    companion: <Companion />,
    safety: <Safety />,
    learn: <Learn />,
  }[screen];
  return <AppShell>{content}</AppShell>;
}
