"use client";

import Link from "next/link";
import { helplinesForTier, type HelplineTier } from "../../data/helplines";
import { useAppContext } from "../../providers/AppProvider";
import { CallCard } from "./shared";

export function EmergencyScreen({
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
        {unsafe
          ? "Immediate safety"
          : crisis
            ? "Crisis support"
            : "Medical emergency"}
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
            label={
              lang === "ml"
                ? "അടിയന്തര സുരക്ഷയും പോലീസ്"
                : "Emergency safety & police"
            }
            note={
              lang === "ml"
                ? "ഉടനടി അപകടം അല്ലെങ്കിൽ അക്രമം"
                : "Immediate danger or violence"
            }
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
