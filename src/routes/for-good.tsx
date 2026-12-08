import { createFileRoute } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { ArrowRight, Stethoscope, Dumbbell, Shirt, Compass, HandHeart, Building2, Users, Check } from "lucide-react";
import { PageHero } from "@/components/page-hero";
import { Reveal } from "@/components/reveal";
import { Counter } from "@/components/counter";
import { ForGoodFormProvider, useForGoodForm, type ForGoodRole } from "@/components/for-good-form";
import forgoodImg from "@/assets/forgood.jpg";
import sportsImg from "@/assets/photos/svc-sportsspecific.jpg";
import { SITE_URL } from "@/lib/site-data";

export const Route = createFileRoute("/for-good")({
  component: ForGoodPage,
  head: () => ({
    meta: [
      { title: "For Good: Athlete Sponsorship | Kinesphere" },
      { name: "description", content: "Training, rehab sponsorships, kit support, and mentorship for athletes who need it most. Kinesphere for Good, Bangalore." },
      { property: "og:title", content: "Kinesphere for Good" },
      { property: "og:description", content: "Supporting athletes. Building futures." },
      { property: "og:url", content: `${SITE_URL}/for-good` },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: `${SITE_URL}/for-good` }],
  }),
});

const EASE = [0.22, 1, 0.36, 1] as const;

/* What a supported athlete actually receives. */
const support = [
  { Icon: Stethoscope, t: "Physio & injury rehab", b: "Assessment, treatment and return-to-sport care from our physiotherapists." },
  { Icon: Dumbbell, t: "Performance training", b: "Strength and conditioning on our gym floor, planned around their sport." },
  { Icon: Shirt, t: "Kit & gear", b: "Shoes, uniforms and recovery tools, at no cost to the athlete." },
  { Icon: Compass, t: "Mentorship", b: "Regular one-on-one time with a coach who knows where they want to go." },
];

const stats = [
  { v: 120, s: "+", l: "Athletes supported" },
  { v: 340, s: "+", l: "Kits sponsored" },
  { v: 18, s: "", l: "National qualifiers" },
];

const roles: {
  role: ForGoodRole;
  Icon: typeof HandHeart;
  who: string;
  pitch: string;
  next: string[];
  cta: string;
  featured?: boolean;
}[] = [
  {
    role: "athlete",
    Icon: HandHeart,
    who: "I'm an athlete",
    pitch: "You have the talent and the drive, but training, rehab or kit is out of reach.",
    next: ["Tell us your story and your sport", "We review it within two weeks", "Start with your own coach and physio"],
    cta: "Apply for support",
    featured: true,
  },
  {
    role: "sponsor",
    Icon: Building2,
    who: "I want to sponsor",
    pitch: "Fund a full scholarship or a season of kit for an athlete. We report back on their progress.",
    next: ["Pick a scholarship or kit", "We match you with an athlete", "Get regular progress updates"],
    cta: "Partner with us",
  },
  {
    role: "volunteer",
    Icon: Users,
    who: "I want to help",
    pitch: "Coaches, physios and mentors: give a few hours a month to someone on the way up.",
    next: ["Share your skills and time", "We pair you with an athlete", "Mentor on your schedule"],
    cta: "Volunteer",
  },
];

function ForGoodPage() {
  return (
    <ForGoodFormProvider>
      <ForGoodContent />
    </ForGoodFormProvider>
  );
}

function ForGoodContent() {
  const { open } = useForGoodForm();
  return (
    <>
      <PageHero
        eyebrow="Kinesphere for Good"
        tone="performance"
        image={forgoodImg}
        title={<>Supporting Athletes. <span className="text-gradient-brand">Building Futures.</span></>}
        subtitle="Talent is universal. Opportunity is not. We give promising athletes the training, rehab, kit and mentorship they can't afford, for free."
      >
        <div className="flex gap-3 flex-wrap">
          <button type="button" onClick={() => open("athlete")} className="inline-flex items-center gap-2 h-12 px-6 rounded-full bg-accent text-accent-foreground font-medium">
            Apply Now <ArrowRight className="w-4 h-4" />
          </button>
          <button type="button" onClick={() => open("sponsor")} className="inline-flex items-center gap-2 h-12 px-6 rounded-full border border-white/30 hover:border-white transition">
            Sponsor an athlete
          </button>
        </div>
      </PageHero>

      {/* 1: what this is, in plain words */}
      <section className="py-20 lg:py-28 bg-background">
        <div className="max-w-7xl mx-auto px-6 lg:px-10 grid lg:grid-cols-[1.05fr_0.95fr] gap-12 lg:gap-16 items-center">
          <div>
            <Reveal>
              <p className="italic text-accent" style={{ fontFamily: "'Instrument Serif', serif", fontSize: "clamp(24px, 2.2vw, 30px)", lineHeight: 1 }}>
                What is Kinesphere for Good?
              </p>
            </Reveal>
            <Reveal delay={0.05}>
              <h2 className="mt-4 font-display text-4xl md:text-6xl font-semibold leading-[1.02] text-balance">
                Talent is everywhere. <span className="text-gradient-brand">Access is not.</span>
              </h2>
            </Reveal>
            <Reveal delay={0.1}>
              <p className="mt-6 text-lg text-muted-foreground leading-relaxed max-w-xl">
                Kinesphere for Good is our athlete support program. Many young athletes stop not because they lack
                talent, but because an injury goes untreated or training and gear cost too much. We step in and cover
                it, funded by Kinesphere and our sponsors.
              </p>
            </Reveal>

            <Reveal delay={0.15}>
              <dl className="mt-10 grid grid-cols-3 gap-4 max-w-lg">
                {stats.map((k) => (
                  <div key={k.l} className="border-l-2 pl-4" style={{ borderColor: "var(--accent)" }}>
                    <dt className="sr-only">{k.l}</dt>
                    <dd className="font-display text-3xl md:text-4xl font-semibold text-[color:var(--ink)]">
                      <Counter to={k.v} suffix={k.s} />
                    </dd>
                    <div className="mt-1 text-xs md:text-sm text-muted-foreground leading-snug">{k.l}</div>
                  </div>
                ))}
              </dl>
            </Reveal>
          </div>

          <Reveal delay={0.1}>
            <div className="relative">
              <div className="relative aspect-[4/5] rounded-[2rem] overflow-hidden shadow-2xl">
                <img src={sportsImg} alt="A Kinesphere coach working with an athlete on an agility drill" className="w-full h-full object-cover" loading="lazy" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/5 to-transparent" />
                <figure className="absolute left-5 right-5 bottom-5 text-white">
                  <blockquote className="text-xl md:text-2xl leading-snug" style={{ fontFamily: "'Instrument Serif', serif" }}>
                    "Nobody should have to quit a sport they love because of an injury they couldn't afford to fix."
                  </blockquote>
                  <figcaption className="mt-2 text-xs uppercase tracking-[0.2em] text-white/70">The Kinesphere team</figcaption>
                </figure>
              </div>
              <div
                aria-hidden
                className="absolute -z-10 -bottom-5 -right-5 w-2/3 h-2/3 rounded-[2rem]"
                style={{ background: "linear-gradient(135deg, color-mix(in oklab, var(--accent) 30%, transparent), transparent)" }}
              />
            </div>
          </Reveal>
        </div>
      </section>

      {/* 2: what a supported athlete receives */}
      <section className="relative py-20 lg:py-28 bg-[color:var(--ink)] text-white overflow-hidden">
        <div
          aria-hidden
          className="pointer-events-none absolute -top-40 right-0 w-[40rem] h-[40rem] rounded-full blur-3xl"
          style={{ background: "radial-gradient(circle, color-mix(in oklab, var(--accent) 28%, transparent), transparent 70%)" }}
        />
        <div className="relative max-w-7xl mx-auto px-6 lg:px-10">
          <div className="max-w-2xl">
            <Reveal>
              <p className="italic text-accent" style={{ fontFamily: "'Instrument Serif', serif", fontSize: "clamp(24px, 2.2vw, 30px)", lineHeight: 1 }}>
                What a supported athlete gets
              </p>
            </Reveal>
            <Reveal delay={0.05}>
              <h2 className="mt-4 font-display text-4xl md:text-5xl font-semibold leading-tight text-balance">
                Everything they need to keep going, covered.
              </h2>
            </Reveal>
          </div>

          <div className="mt-12 grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {support.map(({ Icon, t, b }, i) => (
              <motion.div
                key={t}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.6, delay: i * 0.08, ease: EASE }}
                className="group p-6 rounded-3xl bg-white/[0.04] border border-white/10 hover:border-accent/50 hover:bg-white/[0.06] transition-colors"
              >
                <span className="grid place-items-center w-12 h-12 rounded-2xl bg-accent text-accent-foreground transition-transform duration-500 group-hover:-rotate-6">
                  <Icon className="w-6 h-6" />
                </span>
                <h3 className="mt-6 font-display text-xl font-semibold">{t}</h3>
                <p className="mt-2 text-sm text-white/65 leading-relaxed">{b}</p>
              </motion.div>
            ))}
          </div>

          <Reveal delay={0.1}>
            <p className="mt-10 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-sm text-white/75">
              <Check className="w-4 h-4 text-accent" strokeWidth={3} />
              Free for the athlete. No fees, no catch.
            </p>
          </Reveal>
        </div>
      </section>

      {/* 3: how to get involved, in one place */}
      <section id="get-involved" className="py-20 lg:py-28 bg-secondary">
        <div className="max-w-7xl mx-auto px-6 lg:px-10">
          <div className="text-center max-w-2xl mx-auto">
            <Reveal>
              <p className="italic text-accent" style={{ fontFamily: "'Instrument Serif', serif", fontSize: "clamp(24px, 2.2vw, 30px)", lineHeight: 1 }}>
                Get involved
              </p>
            </Reveal>
            <Reveal delay={0.05}>
              <h2 className="mt-4 font-display text-4xl md:text-5xl font-semibold text-balance">Which one are you?</h2>
            </Reveal>
            <Reveal delay={0.1}>
              <p className="mt-4 text-lg text-muted-foreground">Pick the card that fits you. Each one shows exactly what happens next.</p>
            </Reveal>
          </div>

          <div className="mt-14 grid lg:grid-cols-3 gap-5 items-stretch">
            {roles.map(({ role, Icon, who, pitch, next, cta, featured }, i) => (
              <motion.article
                key={role}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.6, delay: i * 0.1, ease: EASE }}
                className={
                  "relative flex flex-col rounded-3xl p-7 border transition-shadow hover:shadow-xl " +
                  (featured ? "bg-[color:var(--ink)] text-white border-transparent shadow-lg" : "bg-card border-border")
                }
              >
                {featured && (
                  <span className="absolute -top-3 left-7 rounded-full bg-accent px-3 py-1 text-[11px] font-semibold uppercase tracking-widest text-accent-foreground">
                    Start here
                  </span>
                )}
                <span
                  className={
                    "grid place-items-center w-12 h-12 rounded-2xl " +
                    (featured ? "bg-white/10 text-accent" : "bg-accent/12 text-accent")
                  }
                >
                  <Icon className="w-6 h-6" />
                </span>
                <h3 className="mt-6 font-display text-2xl font-semibold">{who}</h3>
                <p className={"mt-2 leading-relaxed " + (featured ? "text-white/70" : "text-muted-foreground")}>{pitch}</p>

                <div className={"mt-6 text-[11px] uppercase tracking-[0.2em] " + (featured ? "text-white/50" : "text-muted-foreground")}>
                  What happens next
                </div>
                <ol className="mt-3">
                  {next.map((step, k) => (
                    <li key={step} className="relative flex gap-3 pb-4 last:pb-0">
                      {k < next.length - 1 && (
                        <span aria-hidden className={"absolute left-[11px] top-6 bottom-0 w-px " + (featured ? "bg-white/15" : "bg-border")} />
                      )}
                      <span
                        className={
                          "relative z-10 grid place-items-center w-6 h-6 shrink-0 rounded-full text-[11px] font-semibold " +
                          (featured ? "bg-white/10 text-white" : "bg-secondary text-[color:var(--ink)]")
                        }
                      >
                        {k + 1}
                      </span>
                      <span className={"text-sm pt-0.5 " + (featured ? "text-white/85" : "text-[color:var(--ink)]/80")}>{step}</span>
                    </li>
                  ))}
                </ol>

                <div className="flex-1 min-h-8" />
                <button
                  type="button"
                  onClick={() => open(role)}
                  className={
                    "inline-flex items-center justify-center gap-2 h-12 rounded-full font-medium transition " +
                    (featured
                      ? "bg-accent text-accent-foreground hover:brightness-110"
                      : "bg-foreground text-background hover:bg-accent hover:text-accent-foreground")
                  }
                >
                  {cta} <ArrowRight className="w-4 h-4" />
                </button>
              </motion.article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
