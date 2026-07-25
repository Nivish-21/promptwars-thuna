"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { CENTRES } from "../../data/centres";
import { HELPLINES, type HelplineTier } from "../../data/helplines";
import { useAppContext } from "../../providers/AppProvider";
import { CallCard } from "./shared";

export function SafetyScreen() {
  const { contacts, lang } = useAppContext();
  const [query, setQuery] = useState("");
  const centreList = useMemo(
    () =>
      CENTRES.filter((centre) =>
        `${centre.district} ${centre.districtMl} ${centre.name}`
          .toLowerCase()
          .includes(query.toLowerCase()),
      ),
    [query],
  );
  return (
    <section>
      <p className="eyebrow">
        {lang === "ml" ? "സുരക്ഷയും പിന്തുണയും" : "Safety and support"}
      </p>
      <h1>
        {lang === "ml"
          ? "വിളിക്കാനോ പോകാനോ ഒരു സ്ഥലം കണ്ടെത്തുക."
          : "Find someone to call or a place to go."}
      </h1>
      <div className="helpline-sections">
        {(["medical", "crisis", "deaddiction", "safety"] as HelplineTier[]).map(
          (tier) => (
            <section key={tier}>
              <h2>{tier === "deaddiction" ? "Recovery" : tier}</h2>
              <div className="call-grid">
                {HELPLINES.filter((line) => line.tier === tier).map((line) => (
                  <CallCard
                    key={line.number}
                    number={line.number}
                    label={lang === "ml" ? line.labelMl : line.label}
                    note={lang === "ml" ? line.noteMl : line.note}
                    urgent={tier === "medical" || tier === "crisis"}
                  />
                ))}
              </div>
            </section>
          ),
        )}
      </div>
      <section className="mt-10">
        <h2>{lang === "ml" ? "വിശ്വസ്ത കോൺടാക്റ്റുകൾ" : "Trusted contacts"}</h2>
        {contacts.length ? (
          <div className="call-grid">
            {contacts.map((contact) => (
              <CallCard
                key={contact.phone}
                number={contact.phone}
                label={contact.name}
              />
            ))}
          </div>
        ) : (
          <p>
            <Link className="underline font-bold" href="/onboarding">
              {lang === "ml"
                ? "ഓൺബോർഡിംഗിൽ 3 വരെ കോൺടാക്റ്റുകൾ ചേർക്കുക."
                : "Add up to 3 contacts in onboarding."}
            </Link>
          </p>
        )}
      </section>
      <section className="mt-10">
        <h2>
          {lang === "ml"
            ? "ജില്ലാ ഡി-അഡിക്ഷൻ കേന്ദ്രങ്ങൾ"
            : "District de-addiction centres"}
        </h2>
        <label className="field-label" htmlFor="centre-search">
          {lang === "ml" ? "ജില്ല തിരയുക" : "Search district"}
        </label>
        <input
          id="centre-search"
          onChange={(event) => setQuery(event.target.value)}
          placeholder={lang === "ml" ? "ഉദാ. കോഴിക്കോട്" : "e.g. Kozhikode"}
          value={query}
        />
        <div className="centre-list">
          {centreList.map((centre) => (
            <article key={centre.district} className="centre-card">
              <strong>
                {lang === "ml" ? centre.districtMl : centre.district}
              </strong>
              <span>{centre.name}</span>
              <a href={`tel:${centre.phone.replace(/[^0-9+]/g, "")}`}>
                {centre.phone}
              </a>
            </article>
          ))}
        </div>
      </section>
    </section>
  );
}
