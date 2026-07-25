"use client";

import { useState } from "react";
import {
  type TrustedContact,
  useAppContext,
} from "../../providers/AppProvider";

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

export function OnboardingScreen() {
  const {
    role,
    setRole,
    lang,
    setLang,
    consented,
    setConsented,
    safetyPlan,
    contacts,
    saveSafetyPlan,
  } = useAppContext();
  const [triggers, setTriggers] = useState(safetyPlan.triggers);
  const [coping, setCoping] = useState(safetyPlan.coping);
  const [reasons, setReasons] = useState(safetyPlan.reasons);
  const [contactList, setContactList] = useState<TrustedContact[]>(contacts);
  const [saved, setSaved] = useState(false);
  const updateContact = (
    index: number,
    key: keyof TrustedContact,
    value: string,
  ) =>
    setContactList((current) => {
      const next = [...current];
      while (next.length <= index) next.push({ name: "", phone: "" });
      next[index] = { ...next[index], [key]: value };
      return next;
    });
  const save = () => {
    saveSafetyPlan(
      { triggers, coping, reasons },
      contactList
        .filter((contact) => contact.name || contact.phone)
        .slice(0, 3),
    );
    setSaved(true);
  };
  return (
    <section className="narrow-panel">
      <p className="eyebrow">
        {lang === "ml"
          ? "നിങ്ങളുടെ ഉപകരണത്തിൽ മാത്രം"
          : "Stored on this device only"}
      </p>
      <h1>{lang === "ml" ? "തുണ സജ്ജമാക്കുക" : "Set up Thuna"}</h1>
      <h2>{lang === "ml" ? "ഭാഷയും പങ്കും" : "Language and role"}</h2>
      <div className="choice-list compact">
        <ActionButton
          className={role === "individual" ? "selected" : "button-secondary"}
          onClick={() => setRole("individual")}
        >
          {lang === "ml" ? "എന്റെ വീണ്ടെടുപ്പ്" : "My recovery"}
        </ActionButton>
        <ActionButton
          className={role === "caregiver" ? "selected" : "button-secondary"}
          onClick={() => setRole("caregiver")}
        >
          {lang === "ml" ? "ഞാൻ ഒരാളെ പിന്തുണയ്ക്കുന്നു" : "I support someone"}
        </ActionButton>
        <ActionButton
          className="button-secondary"
          onClick={() => setLang(lang === "en" ? "ml" : "en")}
        >
          {lang === "en" ? "മലയാളം" : "English"}
        </ActionButton>
      </div>
      <section className="consent-box">
        <h2>
          {lang === "ml"
            ? "നിങ്ങളുടെ ഡാറ്റയും സമ്മതവും"
            : "Your data and consent"}
        </h2>
        <p>
          {lang === "ml"
            ? "നിങ്ങൾ AI-യോട് എഴുതുന്ന സാഹചര്യം പ്രതികരണത്തിനായി Google AI-യിലേക്ക് പോകുന്നു; അവരുടെ നിബന്ധനകൾ പ്രകാരം അത് പരിശീലനത്തിന് ഉപയോഗിക്കാം. വോയിസ് ഉപയോഗിക്കുമ്പോൾ നിങ്ങളുടെ വാക്കുകൾ Google-ലേക്ക് സ്ട്രീം ചെയ്യാം. നിങ്ങളുടെ സുരക്ഷാ പദ്ധതി, ട്രിഗറുകൾ, കാരണം, കോൺടാക്റ്റുകൾ എന്നിവ ഉപകരണത്തിൽ മാത്രം; അവ ഒരിക്കലും AI-യിലേക്ക് അയക്കില്ല."
            : "A situation you write to AI is sent to Google AI for a response and may be used for training under its terms. If you use voice, your words may stream to Google. Your safety plan, triggers, reasons, and contacts stay on this device; they are never sent to AI."}
        </p>
        <p>
          <strong>
            {lang === "ml"
              ? "നിങ്ങൾ 18-ൽ താഴെയാണെങ്കിൽ, തുടരുന്നതിന് മുമ്പ് മാതാപിതാവിനോടോ രക്ഷിതാവിനോടോ ചോദിക്കുക."
              : "If you are under 18, ask a parent or guardian before continuing."}
          </strong>
        </p>
        <div className="flex gap-2">
          <ActionButton
            className={consented ? "selected" : ""}
            onClick={() => setConsented(true)}
          >
            {lang === "ml"
              ? "മനസ്സിലാക്കി, സമ്മതിക്കുന്നു"
              : "I understand and agree"}
          </ActionButton>
          <ActionButton
            className="button-secondary"
            onClick={() => setConsented(false)}
          >
            {lang === "ml" ? "AI ഉപയോഗിക്കില്ല" : "I do not agree"}
          </ActionButton>
        </div>
      </section>
      <section>
        <h2>
          {lang === "ml" ? "നിങ്ങളുടെ സുരക്ഷാ പദ്ധതി" : "Your safety plan"}
        </h2>
        <p className="small-note">
          {lang === "ml"
            ? "ഇവ ലോക്കലായി മാത്രം സംരക്ഷിക്കപ്പെടുന്നു."
            : "These fields are stored locally only."}
        </p>
        <label className="field-label" htmlFor="triggers">
          {lang === "ml"
            ? "എന്താണ് ട്രിഗർ ചെയ്യുന്നത്?"
            : "What triggers urges?"}
        </label>
        <textarea
          id="triggers"
          onChange={(event) => setTriggers(event.target.value)}
          value={triggers}
        />
        <label className="field-label" htmlFor="coping">
          {lang === "ml" ? "എന്താണ് സഹായിക്കുന്നത്?" : "What helps you cope?"}
        </label>
        <textarea
          id="coping"
          onChange={(event) => setCoping(event.target.value)}
          value={coping}
        />
        <label className="field-label" htmlFor="reasons">
          {lang === "ml"
            ? "ആരോഗ്യത്തോടെ തുടരാനുള്ള കാരണങ്ങൾ"
            : "Reasons to stay healthy"}
        </label>
        <textarea
          id="reasons"
          onChange={(event) => setReasons(event.target.value)}
          value={reasons}
        />
        <h3>
          {lang === "ml"
            ? "3 വരെ വിശ്വസ്ത കോൺടാക്റ്റുകൾ"
            : "Up to 3 trusted contacts"}
        </h3>
        {[0, 1, 2].map((index) => (
          <div className="contact-row" key={index}>
            <input
              aria-label={`Contact ${index + 1} name`}
              onChange={(event) =>
                updateContact(index, "name", event.target.value)
              }
              placeholder={lang === "ml" ? "പേര്" : "Name"}
              value={contactList[index]?.name ?? ""}
            />
            <input
              aria-label={`Contact ${index + 1} phone`}
              onChange={(event) =>
                updateContact(index, "phone", event.target.value)
              }
              placeholder={lang === "ml" ? "ഫോൺ" : "Phone"}
              value={contactList[index]?.phone ?? ""}
            />
          </div>
        ))}
        <ActionButton onClick={save}>
          {saved
            ? lang === "ml"
              ? "സംരക്ഷിച്ചു"
              : "Saved"
            : lang === "ml"
              ? "ഉപകരണത്തിൽ സംരക്ഷിക്കുക"
              : "Save on this device"}
        </ActionButton>
      </section>
    </section>
  );
}
