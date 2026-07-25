"use client";

import { useState } from "react";
import { useAi } from "../../hooks/useAi";
import { useSpeech } from "../../hooks/useSpeech";
import { useAppContext } from "../../providers/AppProvider";
import { ActionButton, HelpResponse } from "./shared";

export function ScriptsScreen() {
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
