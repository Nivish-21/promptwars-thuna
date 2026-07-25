"use client";

import Link from "next/link";
import { useState } from "react";
import { useAi } from "../../hooks/useAi";
import { useAppContext } from "../../providers/AppProvider";
import { ActionButton, HelpResponse, words } from "./shared";

export function CravingScreen() {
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
