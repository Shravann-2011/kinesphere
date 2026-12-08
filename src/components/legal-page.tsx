import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";

export type LegalSection = { id: string; title: string; body: ReactNode };

/** Every policy page, in the order they're listed in the footer. */
export const POLICIES = [
  { to: "/privacy-policy", label: "Privacy Policy" },
  { to: "/terms-and-conditions", label: "Terms" },
  { to: "/medical-disclaimer", label: "Medical disclaimer" },
  { to: "/package-validity-policy", label: "Package validity" },
  { to: "/client-consent-waiver", label: "Client consent & waiver" },
  { to: "/doctor-disclaimer", label: "Doctor disclaimer" },
] as const;

/* Shared layout for the legal and trust pages. Kept quiet on purpose:
   brand colours and type, no motion, readable line length. */
export function LegalPage({
  eyebrow,
  title,
  updated,
  intro,
  sections,
}: {
  eyebrow: string;
  title: string;
  updated: string;
  intro: ReactNode;
  sections: LegalSection[];
}) {
  return (
    <>
      <section className="bg-[color:var(--clinical-deep)] text-white">
        <div className="max-w-5xl mx-auto px-6 lg:px-10 pt-32 pb-14 lg:pt-40 lg:pb-20">
          <p
            className="italic text-[#B2F52D]"
            style={{
              fontFamily: "'Instrument Serif', serif",
              fontSize: "clamp(22px, 2vw, 28px)",
              lineHeight: 1,
            }}
          >
            {eyebrow}
          </p>
          <h1 className="mt-4 font-display text-4xl md:text-6xl font-semibold tracking-tight text-balance">
            {title}
          </h1>
          <p className="mt-5 text-sm text-white/60">Last updated: {updated}</p>
        </div>
      </section>

      <section className="bg-background">
        <div className="max-w-5xl mx-auto px-6 lg:px-10 py-12 lg:py-16 lg:grid lg:grid-cols-[220px_1fr] lg:gap-14">
          <nav aria-label="On this page" className="hidden lg:block">
            <div className="sticky top-28">
              <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground mb-3">
                On this page
              </p>
              <ol className="space-y-2 text-sm">
                {sections.map((s) => (
                  <li key={s.id}>
                    <a
                      href={`#${s.id}`}
                      className="text-muted-foreground hover:text-foreground transition-colors"
                    >
                      {s.title}
                    </a>
                  </li>
                ))}
              </ol>
            </div>
          </nav>

          <article className="legal-copy max-w-[68ch]">
            <div className="text-[16px] leading-relaxed text-foreground/85">{intro}</div>
            {sections.map((s) => (
              <section key={s.id} id={s.id} className="scroll-mt-28 mt-12">
                <h2 className="font-display text-2xl font-semibold tracking-tight text-foreground">
                  {s.title}
                </h2>
                <div className="mt-4 space-y-4 text-[16px] leading-relaxed text-foreground/85">
                  {s.body}
                </div>
              </section>
            ))}
            <nav
              aria-label="Our policies"
              className="mt-14 border-t border-border pt-6 text-sm text-muted-foreground"
            >
              <span>Our policies: </span>
              {POLICIES.map((p, i) => (
                <span key={p.to}>
                  {i > 0 && " · "}
                  <Link to={p.to} className="underline underline-offset-2 hover:text-foreground">
                    {p.label}
                  </Link>
                </span>
              ))}
            </nav>
          </article>
        </div>
      </section>
    </>
  );
}

export const legalHead = (title: string, description: string, path: string, siteUrl: string) => ({
  meta: [
    { title: `${title} | Kinesphere` },
    { name: "description", content: description },
    // Kept out of search results until the site moves to its final domain (see AGENTS notes).
    { name: "robots", content: "noindex, follow" },
  ],
  links: [{ rel: "canonical", href: `${siteUrl}${path}` }],
});
