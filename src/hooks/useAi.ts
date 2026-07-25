"use client";

import { useState } from "react";
import type { AiMode } from "../lib/prompts";
import type { Persona } from "../lib/triage";
import type { Language } from "../i18n";

type AiResult = { text: string; crisis: boolean; blocked: boolean };

type AiError =
  "invalid_request" | "rate_limited" | "ai_unavailable" | "network" | null;

export function useAi() {
  const [result, setResult] = useState<AiResult | null>(null);
  const [error, setError] = useState<AiError>(null);
  const [loading, setLoading] = useState(false);

  async function ask({
    mode,
    persona,
    lang,
    situation,
    tags,
  }: {
    mode: AiMode;
    persona: Persona;
    lang: Language;
    situation: string;
    tags?: string[];
  }): Promise<AiResult | null> {
    const cleanSituation = situation.trim().slice(0, 500);
    if (!cleanSituation) {
      setError("invalid_request");
      return null;
    }
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const response = await fetch("/api/ai", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          mode,
          persona,
          lang,
          situation: cleanSituation,
          tags,
        }),
      });
      const data = (await response.json()) as AiResult | { error?: AiError };
      if (!response.ok || !("text" in data)) {
        setError("error" in data && data.error ? data.error : "network");
        return null;
      }
      setResult(data);
      return data;
    } catch {
      setError("network");
      return null;
    } finally {
      setLoading(false);
    }
  }

  return { ask, result, error, loading, setResult };
}
