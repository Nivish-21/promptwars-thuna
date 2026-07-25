"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { routeTriage, type TriageOutcome } from "../../lib/triage";
import { useAppContext } from "../../providers/AppProvider";
import { ActionButton } from "./shared";

const OUTCOME_ROUTES: Record<TriageOutcome, string> = {
  craving: "craving",
  medical: "emergency",
  selfharm: "crisis",
  unsafe: "unsafe",
  support: "scripts",
};

export function TriageScreen() {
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
      router.push(`/${OUTCOME_ROUTES[outcome]}`);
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
