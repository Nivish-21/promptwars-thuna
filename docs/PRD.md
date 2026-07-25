# PRD — Thuna (തുണ): GenAI Recovery & Prevention Companion for Kerala

> **Thuna** (Malayalam: തുണ, "a companion / support") is a multi-modal, GenAI-powered
> web app that supports people navigating substance use disorders (SUD) and their
> caregivers, built for Kerala. It leads with **tap-guided, voice-enhanced interventions**
> (zero-typing by design — see §5) for moments when cognitive load is highest, plus
> **personalized emergency scripts**,
> **educational grounding**, and **contextual safety tools** that route to Kerala's real
> recovery infrastructure.

Hackathon: Google for Developers — PromptWars. Build window: **3 hours**. Deliverable:
GitHub repo + deployed link + demo video.

---

## 1. Problem & Kerala context

Kerala faces a sharp rise in substance use, especially among youth (first use now 10–15;
alcohol initiation age down to 13). NDPS cases rose ~300% in six years; synthetic drugs
(MDMA, crystal meth) are spreading alongside entrenched alcohol and ganja use. The state
runs the **Vimukthi Mission** (helpline **14405**, 14 free district de-addiction centres),
but the gap is in the **moment of highest cognitive load** — a craving spike, a relapse,
a caregiver facing a loved one in crisis — when a person cannot read a leaflet or type a
search query. That moment is where a voice-first, AI-guided intervention changes outcomes.

**Who we serve (both, per the problem statement):**
- **Individual** in recovery / at risk — needs in-the-moment coping and safety.
- **Caregiver / family** — needs to know *what to say and do* without escalating harm.

---

## 2. Goals & success criteria

| Goal | Verifiable success criterion |
|---|---|
| Zero-typing intervention | Full craving-help flow completes using only taps + voice, no keyboard. |
| GenAI as core engine | Interventions, scripts, chat, and education are generated/grounded by Gemini. |
| Personalized emergency scripts | Caregiver & individual scripts adapt to the user's situation + safety plan. |
| Contextual safety tools | One-tap 14405 call, emergency contact, nearest centre, crisis routing. |
| Multi-language | Full UI + AI output in Malayalam and English; switchable anytime. |
| Accessibility | WCAG 2.2 AA: large targets, ARIA, keyboard, high contrast, TTS, reduced-motion. |
| Security | API key server-only, input validated, no PII persisted server-side, safe rendering. |
| Connected workflows | Safety Plan → Panic flow → Safety Tools → Scripts → Chat all link together. |

**Non-goals (explicitly out of scope for MVP):** clinical diagnosis, medication dosing,
account system / auth, server-side database of health data, payments, native mobile app.

---

## 3. Personas & core user journeys (the "golden paths")

> **Every "I need help" entry point passes through the Triage Gate (§4A) first.**
> The gate is what separates a craving (safe to self-manage) from a medical emergency or
> suicidal crisis (must route to a human/ambulance). This is the most important safety and
> alignment feature in the app. See §4A and §12 for the clinical basis and sources.

**Journey A — Individual, craving spike (hero flow):**
Home → giant "I need help now" → **Triage Gate** (tap-only): "Safe but craving" /
"Feeling physically unwell (shaking, chest pain, can't breathe, very hot, confused)" /
"Thinking of harming myself".
- Safe but craving → tap-guided breathing + AI coping script (spoken via TTS, text always
  shown) → "It passed" / "Still struggling" → if still struggling, route to human support.
- Physically unwell → **Emergency screen**: one-tap 108 (ambulance) / 112; "this may be
  withdrawal or overdose — get medical help now". No breathing script.
- Self-harm thoughts → **Crisis screen**: one-tap 14416 Tele-MANAS / 1056 DISHA + a saved
  trusted contact; supportive copy. No breathing script.

**Journey B — Caregiver, loved one in crisis:**
Home (caregiver) → **Safety-first gate**: "Is it safe to talk right now? Is anyone being
hurt?" → if unsafe → one-tap 112 (police) / 181 (women) / 108. If safe → caregiver
describes the situation (tap-pick chips or voice/text) → AI returns a calm,
non-confrontational script grounded in CRAFT / motivational interviewing, in their language,
read aloud → nearest de-addiction centre + 14405.

**Journey C — Learn & prevent (either persona):**
Home → AI companion / education → asks a question (tap-topic or voice/text) → grounded
answer from trusted content, myth-vs-fact, with crisis routing if risk is detected.

These journeys share state (safety plan, language, role) so evaluators experience a
connected app, not isolated features. **The safety plan and contacts stay on-device and are
never sent to the AI (§7).**

---

## 4A. Triage & emergency routing (the safety spine — build FIRST)

A layperson in crisis cannot self-diagnose. The app must never answer a medical or suicidal
emergency with a breathing exercise. Every help flow starts with a tap-only triage gate that
routes to the correct tier. Tiered routing (priority order):

| Tier | Trigger | Route to |
|---|---|---|
| Medical emergency | Can't breathe, chest pain, tremor/shaking, seizure signs, very hot/confused (possible **withdrawal / overdose / stimulant toxicity**) | **108** ambulance, **112** unified. No AI script. |
| Mental-health / suicide crisis | Thoughts of self-harm, acute distress, psychosis | **14416** Tele-MANAS, **1056** DISHA (Kerala), KIRAN 1800-599-0019, saved contact. |
| De-addiction support | Craving handled; wants treatment/counselling | **14405** Vimukthi + nearest of 14 district centres. |
| Safety / violence | Someone being hurt, weapon, domestic violence | **112** police, **181** women, **1098** child. |

Substance-aware thresholds: **alcohol/benzo** = lowest bar to escalate (withdrawal can be
fatal); **stimulants (meth/MDMA)** = escalate on any psychosis/overheating; **ganja** =
mainly psychological craving, urge-surfing appropriate. AI must **never** give dosing,
tapering, or "safe to quit cold turkey" advice. Sources for all of the above in §12.

## 4. Features (prioritised)

### P0 — must ship (the connected core loop, safety-first)
1. **Onboarding, Consent & Personal Safety Plan** — role (Individual/Caregiver) + language;
   a one-time **consent notice** (data sent to Google AI; voice audio streamed to Google;
   don't share identifying details; 18+ / parental-consent note per DPDP); then capture
   triggers, coping ideas, reasons-to-stay, up to 3 emergency contacts. Stored **on-device
   only** and **never sent to the AI**. Personalises flows locally.
2. **Triage Gate (§4A)** — tap-only, zero-typing; separates craving vs medical emergency vs
   self-harm (individual) and runs the safety-first check (caregiver). Routes per the table.
3. **Zero-typing Craving Intervention (hero)** — reached only via the "safe but craving"
   branch; tap-guided grounding/breathing + AI coping script spoken via TTS (text always
   shown); escalation buttons feed into the crisis/support screens.
4. **Personalized Emergency Scripts** — describe a situation (tap-pick chips, or voice/text);
   Gemini returns a situation- and role-specific script (individual: refusal / asking for
   help; caregiver: CRAFT-style de-escalation), read aloud, copyable. **Output passes the
   safety filter (§7) before it renders.**
5. **Contextual Safety Tools** — tiered one-tap `tel:` for 108/112/14416/1056/14405/181/1098,
   one-tap saved contact, searchable list of the 14 district de-addiction centres,
   persistent crisis banner with the medical-emergency number.
6. **Crisis detection & guardrails (cross-cutting)** — hardened system prompt (no medical/
   dosing/diagnosis; non-judgmental; append crisis resources) + **post-generation output
   filter** that blocks unsafe content and forces escalation on red-flag terms.

### P1 — build if time remains
7. **AI Companion Chat** — supportive, non-judgmental, grounded in a small trusted knowledge
   base (WHO/Vimukthi/NIMHANS facts) to reduce hallucination; crisis routing built in.
8. **Education / Myth-vs-Fact library** — static bilingual cards + AI Q&A over the same
   knowledge base.
9. **At-rest encryption** of the on-device safety plan via Web Crypto (AES-GCM). Baseline
   without it: a device-sharing warning and storing no free-text PII.

---

## 5. Multi-modal & zero-typing design (reframed after feasibility review)

**Zero-typing is delivered by TAPS, not by voice.** `SpeechRecognition` is Chrome/Android
only (no Firefox default, **no iOS Safari**) and Malayalam STT/TTS is undocumented and often
fails silently. So we do not depend on it. (Sources §12.)

- **Tap-first core**: triage, intervention, emergency routing, and script selection are all
  driven by large (≥56px) tap targets and preset chips — **no keyboard required**, works in
  every browser. This is the honest "zero-typing" path.
- **Voice input = progressive enhancement**: `SpeechRecognition` (Chrome/Android, opt-in
  after consent) for the free-text situation field only; text input always available.
- **Voice output (TTS)**: `SpeechSynthesis` reads scripts/interventions aloud where a voice
  exists; **on-screen text is always shown** so a missing Malayalam voice never blocks a user.
- **Language**: UI strings localised (EN/ML); AI generates its content in the selected
  language via prompt. Fallback to English text if a Malayalam voice is unavailable.

---

## 6. Accessibility (WCAG 2.2 AA target)

Radix-based components (accessible by default), semantic landmarks, skip-to-content link,
visible focus rings, ≥4.5:1 contrast, ≥56px tap targets, `aria-live` for streaming AI text,
`prefers-reduced-motion` respected, full keyboard operability, language attribute switches
with UI language, and TTS as a first-class output for low-literacy / high-stress users.

---

## 7. Security & privacy (medium-impact score + duty of care)

**The existential finding:** Google's terms confirm the **free-tier** Gemini API uses your
prompts/responses to improve its products and exposes them to **human reviewers**; only the
**paid tier** is exempt (30-day abuse retention only). ([ai.google.dev/gemini-api/terms](https://ai.google.dev/gemini-api/terms))
With no budget we cannot send identifiable health data to it. Our posture:

- **Data minimisation by design (primary defence):** the safety plan, names, and emergency
  contacts **never leave the device and are never sent to the AI**. Only the user's
  explicitly-typed situation text is sent. Personalisation of scripts happens locally by
  inserting user-chosen, non-identifying tags (e.g. "trigger: work stress"), never names.
- **One-time consent notice**: data goes to Google AI (free tier may train on it); Chrome's
  voice API streams audio to Google ([MDN](https://developer.mozilla.org/en-US/docs/Web/API/Web_Speech_API/Using_the_Web_Speech_API));
  "do not share identifying details"; 18+ / parental-consent note (DPDP §9, users can be
  10–15). Voice is off until explicitly enabled.
- **Production path documented** in README: paid Gemini / Vertex AI with **Zero Data
  Retention** ([ai.google.dev/gemini-api/docs/zdr](https://ai.google.dev/gemini-api/docs/zdr)).
- Gemini key **only** in server env (`GEMINI_API_KEY`, never `NEXT_PUBLIC_`); all AI calls
  via Next.js **server routes**; `.env*` and `.next/` git-ignored.
- Input **validated with zod**, prompt length + payload capped, **per-IP rate limit** on the
  AI route to prevent cost/DoS abuse.
- **Hardened system prompt + post-generation output filter**: block dosing/tapering/
  diagnosis and any unsafe content; force escalation on red-flag terms (overdose, seizure,
  withdrawal, suicide, "can't breathe"); prompt-injection resistant.
- AI/user content rendered as **text only** (`textContent`, no `dangerouslySetInnerHTML`).
- Strict security headers (**CSP** restricting `connect-src` to the Gemini endpoint,
  `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`).
- Visible **"not a medical service"** disclaimer + the medical-emergency number on-screen.

---

## 8. Tech stack (locked)

| Layer | Choice | Why | Rubric hook |
|---|---|---|---|
| Framework | **Next.js 16 (App Router) + TypeScript (strict)** | One codebase, secure server routes for the key, instant Vercel deploy, clean typed code for AI code review. | Security · Code Quality |
| UI | **Tailwind CSS + shadcn/ui (Radix)** | Accessible primitives out of the box; fast, consistent, high-contrast. | Accessibility |
| GenAI | **Google Gemini 2.0 Flash** via `@google/generative-ai` (server-side) | Free tier, fast, strong Malayalam, multimodal; powers coping, scripts, companion chat, and education. | GenAI (core engine) |
| Voice | **Web Speech API** (native), as enhancement only | Zero-cost TTS + opt-in STT on Chromium; core UX is tap-driven so voice never gates a flow (§5). | Accessibility · GenAI (multimodal) |
| i18n | **Lightweight custom dictionary** (en/ml JSON + `useTranslation` hook) | Faster than next-intl for a 3-hour build; AI generates content in selected language. | Accessibility · Efficiency |
| State/data | **localStorage** (client-only) | Privacy-preserving for health data; no DB setup cost. | Security / Privacy |
| Icons | **lucide-react** | Accessible, tree-shakeable. | Efficiency |
| Testing | **Vitest + React Testing Library + jsdom** | Fast; covers pure utils, prompt builder, and API validation. | Code Quality |
| Deploy | **Vercel** (free) | Native Next.js, env vars, instant HTTPS URL for submission. | Efficiency / Deploy |

**Why Gemini over the ChatGPT key:** free tier, multimodal, strong on Malayalam. The
provider is isolated behind one server module, so switching to OpenAI or a paid/Vertex tier
is a one-file change. **Caveat (see §7):** the free tier trains on submitted data, so we
send it only non-identifying, user-typed text — never the stored safety plan or contacts —
and document paid/Vertex + Zero Data Retention as the production path.

---

## 9. Risks & mitigations

| Risk | Mitigation |
|---|---|
| **AI answers a medical/suicidal emergency with a coping script** | Triage gate (§4A) runs first; unwell/self-harm branches skip the AI and route to 108/112/14416. |
| **Free-tier Gemini trains on health data** | Data minimisation — plan/contacts never sent; only user-typed situation text; consent notice; paid/Vertex+ZDR documented. |
| Web Speech STT unreliable (no iOS Safari, Firefox off) | Core UX is tap-only; STT is opt-in enhancement; text always available. |
| Malayalam TTS voice absent on judge's machine | On-screen text always shown; fall back to English voice; never block on TTS. |
| AI produces unsafe/injected output | Hardened prompt + post-generation output filter + text-only rendering. |
| Gemini free-tier rate limits mid-demo | Keep prompts short; graceful degrade; pre-warm before recording; demo in Chrome. |
| 3-hour scope overrun | P0 safety spine is a complete app; P1 (chat, education, encryption) cut first. |

---

## 10. Definition of done (submission)

- [ ] P0 features working end-to-end, no console errors, deployed on Vercel.
- [ ] **Triage gate routes correctly**: craving → intervention; unwell → 108/112; self-harm
      → 14416/1056. Caregiver safety-first gate works.
- [ ] Both languages switch correctly across UI and AI output.
- [ ] **Zero-typing craving flow completable with taps only** (no keyboard); voice optional.
- [ ] Data-minimisation verified: safety plan/contacts never sent to the AI; consent shown.
- [ ] Security checklist (section 7) satisfied; output safety filter blocks unsafe content.
- [ ] Accessibility checklist (section 6) satisfied.
- [ ] Vitest suite green (triage logic, safety filter, prompt builder, API validation).
- [ ] README (setup, env, architecture, alignment, safety & data-use notes) + demo video.

---

## 12. Sourced evidence (anti-hallucination — every load-bearing claim)

**Interventions (evidence base):**
- MBRP / urge-surfing reduces relapse & craving — [PubMed RCT](https://pubmed.ncbi.nlm.nih.gov/19904665/)
- DBT distress-tolerance for SUD — [ATTC](https://attcnetwork.org/products_and_resources/dialectical-behavioral-therapy-dbt-in-substance-use-disorder-sud-treatment/)
- CRAFT engages treatment-refusing users (64% vs 17%) — [NIH PMC](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC11191224/)
- Motivational Interviewing for SUD — [SAMHSA](https://www.samhsa.gov/resource/recovery/using-motivational-interviewing-substance-use-disorder-treatment)

**Medical emergencies (why triage is non-negotiable):**
- Alcohol withdrawal / delirium tremens (fatal risk) — [PubMed](https://pubmed.ncbi.nlm.nih.gov/28188055/)
- Benzodiazepine withdrawal seizures — [EmergencyCareBC](https://emergencycarebc.ca/clinical_resource/clinical-summary/benzodiazepine-withdrawal/)
- Methamphetamine toxicity / psychosis / hyperthermia — [Medscape](https://emedicine.medscape.com/article/820918-treatment)
- MDMA toxicity — [NCBI Bookshelf](https://www.ncbi.nlm.nih.gov/books/NBK538482/)
- Suicidal ideation 10–14× in SUD — [NIH PMC](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC10799808/)

**Kerala / India emergency routing:**
- ERSS 112 (unified) — [Kerala SDMA](https://sdma.kerala.gov.in/erss-112/)
- 108 ambulance — [Wikipedia](https://en.wikipedia.org/wiki/108_(emergency_telephone_number))
- Tele-MANAS 14416 (24/7 mental health) — [MoHFW](https://telemanas.mohfw.gov.in/)
- DISHA 1056 (Kerala health helpline) — [Kerala Health](https://health.kerala.gov.in/Disha)
- Vimukthi 14405 + 14 district centres — [vimukthi.kerala.gov.in](https://vimukthi.kerala.gov.in/about-vimukthi/)

**Kerala epidemiology:**
- Ganja most-used among adolescents; peer supply — [The News Minute](https://www.thenewsminute.com/kerala/ganja-most-consumed-drug-among-adolescents-kerala-shows-excise-survey-172663)
- NDPS cases surge — [Deccan Herald](https://www.deccanherald.com/india/kerala-registers-300-surge-in-drug-related-cases-in-6-years-1188494.html)

**Security / privacy:**
- Gemini API terms — free tier trains on data, paid exempt — [ai.google.dev/gemini-api/terms](https://ai.google.dev/gemini-api/terms)
- Gemini Zero Data Retention (production path) — [ai.google.dev/gemini-api/docs/zdr](https://ai.google.dev/gemini-api/docs/zdr)
- Web Speech API streams audio to Google — [MDN](https://developer.mozilla.org/en-US/docs/Web/API/Web_Speech_API/Using_the_Web_Speech_API)
- DPDP Act 2023 children's data (§9) — [ELP Law](https://elplaw.in/leadership/processing-of-childrens-personal-data-under-the-dpdp-act-what-does-it-means-for-businesses-3/)
- OWASP LLM prompt-injection prevention — [OWASP](https://cheatsheetseries.owasp.org/cheatsheets/LLM_Prompt_Injection_Prevention_Cheat_Sheet.html)
- Next.js CSP guide — [Next.js docs](https://nextjs.org/docs/app/guides/content-security-policy)

**Feasibility / accessibility:**
- SpeechRecognition browser support (no iOS Safari, Firefox off by default) — [MDN compat](https://github.com/mdn/browser-compat-data/blob/main/api/SpeechRecognition.json), [caniuse](https://caniuse.com/speech-recognition)
- WCAG 2.2 AA — target size 2.5.8, contrast 1.4.3, status messages 4.1.3 — [W3C](https://www.w3.org/TR/WCAG22/)

*Note on one discarded claim:* a reviewer cited a "52% / Nature Medicine 2026" figure for AI
undertriage. The precise citation could not be verified, so it is **not** used as a basis for
any decision. The design rationale rests only on the verifiable sources above.
