"use client";

import Link from "next/link";
import { useAppContext } from "../../providers/AppProvider";
import { CallCard, words } from "./shared";

export function HomeScreen() {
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
