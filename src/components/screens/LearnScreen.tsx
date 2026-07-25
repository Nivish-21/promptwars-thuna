"use client";

import { useState } from "react";
import { KNOWLEDGE_BASE } from "../../data/knowledge";
import { useAi } from "../../hooks/useAi";
import { useAppContext } from "../../providers/AppProvider";
import { ActionButton, HelpResponse } from "./shared";

export function LearnScreen() {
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
