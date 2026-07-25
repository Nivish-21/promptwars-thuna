const HELPLINES = [
  {
    tier: "Medical emergency",
    label: "Ambulance / Emergency",
    number: "108",
    tel: "108",
    note: "Overdose, seizures, can't breathe, chest pain",
  },
  {
    tier: "Mental-health crisis",
    label: "Tele-MANAS",
    number: "14416",
    tel: "14416",
    note: "24/7 mental health support, self-harm thoughts",
  },
  {
    tier: "De-addiction support",
    label: "Vimukthi (Kerala Excise)",
    number: "14405",
    tel: "14405",
    note: "Counselling, de-addiction centres",
  },
] as const;

export default function Home() {
  return (
    <div className="min-h-full bg-[#f5f7f6] text-[#132a26]">
      <header className="border-b border-black/5 bg-white/70 backdrop-blur">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-5 py-4">
          <div className="flex items-baseline gap-2">
            <span className="text-xl font-bold tracking-tight text-[#0f5f52]">
              Thuna
            </span>
            <span lang="ml" className="text-lg text-[#0f5f52]/70">
              തുണ
            </span>
          </div>
          <span className="text-xs font-medium text-[#132a26]/60">
            Kerala · Malayalam &amp; English
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-5 py-14">
        <section aria-labelledby="hero-heading" className="max-w-2xl">
          <p className="text-sm font-semibold uppercase tracking-widest text-[#0f5f52]">
            A companion for the hardest moments
          </p>
          <h1
            id="hero-heading"
            className="mt-3 text-4xl font-bold leading-tight tracking-tight sm:text-5xl"
          >
            Help that works when you can&apos;t type a word.
          </h1>
          <p className="mt-5 text-lg leading-8 text-[#132a26]/75">
            Thuna supports people navigating substance use and the families who
            care for them. Tap-first, voice-friendly, and built around Kerala&apos;s
            real recovery services. When a moment hits, it helps you find the
            right kind of help fast.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <a
              href="#emergency"
              className="inline-flex min-h-14 items-center justify-center rounded-2xl bg-[#0f5f52] px-8 text-lg font-semibold text-white transition-colors hover:bg-[#0b4a40] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0f5f52]"
            >
              I need help now
            </a>
            <span className="inline-flex min-h-14 items-center rounded-2xl border border-[#0f5f52]/20 bg-white px-6 text-base font-medium text-[#132a26]/60">
              Full app in progress · warm-up build
            </span>
          </div>
        </section>

        <section
          id="emergency"
          aria-labelledby="emergency-heading"
          className="mt-16 scroll-mt-8"
        >
          <h2
            id="emergency-heading"
            className="text-2xl font-bold tracking-tight"
          >
            If it&apos;s an emergency, don&apos;t wait
          </h2>
          <p className="mt-2 text-[#132a26]/70">
            A craving is not the same as a medical or mental-health emergency.
            Thuna routes each to the right place. In danger now:
          </p>
          <ul className="mt-6 grid gap-4 sm:grid-cols-3">
            {HELPLINES.map((h) => (
              <li
                key={h.number}
                className="flex flex-col rounded-2xl border border-black/5 bg-white p-5 shadow-sm"
              >
                <span className="text-xs font-semibold uppercase tracking-wide text-[#0f5f52]">
                  {h.tier}
                </span>
                <a
                  href={`tel:${h.tel}`}
                  className="mt-2 inline-flex items-baseline gap-2 text-3xl font-bold text-[#132a26] hover:text-[#0f5f52] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0f5f52]"
                >
                  {h.number}
                  <span className="text-sm font-medium text-[#132a26]/50">
                    tap to call
                  </span>
                </a>
                <span className="mt-1 text-sm font-medium text-[#132a26]/80">
                  {h.label}
                </span>
                <span className="mt-2 text-sm text-[#132a26]/60">{h.note}</span>
              </li>
            ))}
          </ul>
        </section>
      </main>

      <footer className="border-t border-black/5 bg-white/70">
        <div className="mx-auto max-w-4xl px-5 py-6 text-sm text-[#132a26]/60">
          <p>
            <strong className="text-[#132a26]/80">
              Thuna is not a medical service.
            </strong>{" "}
            It cannot diagnose, prescribe, or replace emergency care. In a
            life-threatening emergency call <a className="underline" href="tel:112">112</a> or{" "}
            <a className="underline" href="tel:108">108</a>.
          </p>
        </div>
      </footer>
    </div>
  );
}
