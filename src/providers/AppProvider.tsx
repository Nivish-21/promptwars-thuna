"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { I18nProvider, type Language } from "../i18n";
import type { Persona } from "../lib/triage";

export type SafetyPlan = {
  triggers: string;
  coping: string;
  reasons: string;
};

export type TrustedContact = { name: string; phone: string };

type AppContextValue = {
  role: Persona;
  lang: Language;
  consented: boolean;
  safetyPlan: SafetyPlan;
  contacts: TrustedContact[];
  setRole: (role: Persona) => void;
  setLang: (lang: Language) => void;
  setConsented: (consented: boolean) => void;
  saveSafetyPlan: (plan: SafetyPlan, contacts: TrustedContact[]) => void;
};

type PersistedAppState = Omit<
  AppContextValue,
  "setRole" | "setLang" | "setConsented" | "saveSafetyPlan"
>;

const defaultPlan: SafetyPlan = { triggers: "", coping: "", reasons: "" };
const initialState: PersistedAppState = {
  role: "individual",
  lang: "en",
  consented: false,
  safetyPlan: defaultPlan,
  contacts: [],
};
const defaultValue: AppContextValue = {
  role: "individual",
  lang: "en",
  consented: false,
  safetyPlan: defaultPlan,
  contacts: [],
  setRole: () => undefined,
  setLang: () => undefined,
  setConsented: () => undefined,
  saveSafetyPlan: () => undefined,
};

const AppContext = createContext<AppContextValue>(defaultValue);
const STORAGE_KEY = "thuna-app-state-v1";

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<PersistedAppState>(initialState);
  const [hasLoaded, setHasLoaded] = useState(false);
  const hasInteracted = useRef(false);

  useEffect(() => {
    const loadState = window.setTimeout(() => {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved && !hasInteracted.current) {
        try {
          setState((current) => ({
            ...current,
            ...(JSON.parse(saved) as Partial<PersistedAppState>),
          }));
        } catch {
          window.localStorage.removeItem(STORAGE_KEY);
        }
      }
      setHasLoaded(true);
    }, 0);
    return () => window.clearTimeout(loadState);
  }, []);

  useEffect(() => {
    if (!hasLoaded) return;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    document.documentElement.lang = state.lang;
  }, [hasLoaded, state]);

  const value = useMemo<AppContextValue>(
    () => ({
      ...state,
      setRole: (role) => {
        hasInteracted.current = true;
        setState((current) => ({ ...current, role }));
      },
      setLang: (lang) => {
        hasInteracted.current = true;
        setState((current) => ({ ...current, lang }));
      },
      setConsented: (consented) => {
        hasInteracted.current = true;
        setState((current) => ({ ...current, consented }));
      },
      saveSafetyPlan: (safetyPlan, contacts) => {
        hasInteracted.current = true;
        setState((current) => ({ ...current, safetyPlan, contacts }));
      },
    }),
    [state],
  );

  return (
    <AppContext.Provider value={value}>
      <I18nProvider lang={state.lang}>{children}</I18nProvider>
    </AppContext.Provider>
  );
}

export function useAppContext(): AppContextValue {
  return useContext(AppContext);
}
