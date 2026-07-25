"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAppContext } from "../providers/AppProvider";
import { useTranslation } from "../i18n";

const navigation = [
  ["/", "Home"],
  ["/scripts", "Scripts"],
  ["/companion", "Companion"],
  ["/safety", "Safety"],
  ["/learn", "Learn"],
  ["/onboarding", "Setup"],
] as const;

export function AppShell({ children }: { children: React.ReactNode }) {
  const { role, setRole, lang, setLang } = useAppContext();
  const { t } = useTranslation();
  const pathname = usePathname();

  return (
    <div className="min-h-screen bg-[var(--paper)] text-[var(--ink)]">
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <header className="border-b-4 border-[var(--ink)] bg-[var(--cream)]">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <Link
            href="/"
            className="flex items-baseline gap-2 font-black tracking-tight"
          >
            <span className="text-3xl text-[var(--forest)]">Thuna</span>
            <span className="text-xl text-[var(--forest)]" lang="ml">
              തുണ
            </span>
          </Link>
          <div
            className="flex flex-wrap items-center gap-2"
            aria-label="Preferences"
          >
            <div className="segmented" aria-label="Role">
              <button
                aria-pressed={role === "individual"}
                onClick={() => setRole("individual")}
              >
                {lang === "ml" ? "എനിക്ക്" : "Individual"}
              </button>
              <button
                aria-pressed={role === "caregiver"}
                onClick={() => setRole("caregiver")}
              >
                {lang === "ml" ? "പരിപാലകൻ" : "Caregiver"}
              </button>
            </div>
            <div className="segmented" aria-label={t("language.switch")}>
              <button
                aria-pressed={lang === "en"}
                onClick={() => setLang("en")}
              >
                EN
              </button>
              <button
                aria-pressed={lang === "ml"}
                onClick={() => setLang("ml")}
              >
                മ
              </button>
            </div>
          </div>
        </div>
        <nav
          className="mx-auto flex max-w-6xl gap-1 overflow-x-auto px-4 pb-3 sm:px-6"
          aria-label="Main navigation"
        >
          {navigation.map(([href, label]) => (
            <Link
              className={`nav-link ${pathname === href ? "nav-link-active" : ""}`}
              href={href}
              key={href}
            >
              {lang === "ml"
                ? ({
                    Home: "ഹോം",
                    Scripts: "സംസാരവാക്യങ്ങൾ",
                    Companion: "സഹായി",
                    Safety: "സുരക്ഷ",
                    Learn: "പഠിക്കുക",
                    Setup: "സജ്ജീകരണം",
                  }[label] ?? label)
                : label}
            </Link>
          ))}
        </nav>
      </header>
      <aside className="crisis-strip" aria-label="Emergency support">
        <strong>
          {lang === "ml" ? "മെഡിക്കൽ അടിയന്തരാവസ്ഥ?" : "Medical emergency?"}
        </strong>
        <a href="tel:108">108</a>
        <span>
          {lang === "ml"
            ? "വിളിക്കുക — തുണ ഒരു മെഡിക്കൽ സേവനമല്ല."
            : "Call now — Thuna is not a medical service."}
        </span>
      </aside>
      <main id="main-content" className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        {children}
      </main>
      <footer className="mx-auto max-w-6xl border-t-2 border-[var(--ink)] px-4 py-6 text-sm sm:px-6">
        {t("app.disclaimer")}
      </footer>
    </div>
  );
}
