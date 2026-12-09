import { createFileRoute } from "@tanstack/react-router";
import { useRef, useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, Download, Mail, FileText, Users, Presentation, ClipboardCheck, Dumbbell, Check } from "lucide-react";
import { toast } from "sonner";
import { PageHero } from "@/components/page-hero";
import { Reveal, Stagger } from "@/components/reveal";
import { Counter } from "@/components/counter";
import { useBooking } from "@/components/booking-modal";
import { useClosingSnap } from "@/components/closing-snap";
import businessImg from "@/assets/business.jpg";
import { SITE_URL } from "@/lib/site-data";
import { ConsentCheck } from "@/components/consent-notice";
import { HoneypotField } from "@/components/honeypot-field";
import { enquiryFailedToast, readHoneypot, sendEnquiry } from "@/lib/enquiry";

/* Decided with the client (Option B): "Request Brochure" opens an email to
   info@kinesphere.in with name, phone number and email address ready to fill
   in, and the team replies with the brochure, so each request arrives as a lead. No PDF is hosted on the site. */
const BROCHURE_BODY = "Hi, please send me the Kinesphere employee wellness brochure.\n\nName:\nPhone number:\nEmail address:\n";
const BROCHURE_HREF = `mailto:info@kinesphere.in?subject=${encodeURIComponent("Employee wellness brochure request")}&body=${encodeURIComponent(BROCHURE_BODY)}`;

export const Route = createFileRoute("/for-business")({
  component: BusinessPage,
  head: () => ({
    meta: [
      { title: "For Business | Corporate Wellness | Kinesphere" },
      { name: "description", content: "Corporate physiotherapy, ergonomic assessments, and team fitness programs tailored to your team, from Kinesphere Bangalore." },
      { property: "og:title", content: "Kinesphere for Business" },
      { property: "og:description", content: "Healthy employees. Stronger businesses." },
      { property: "og:url", content: `${SITE_URL}/for-business` },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: `${SITE_URL}/for-business` }],
  }),
});

const programs = [
  { title: "Preventive Care", body: "Ergonomic assessments, posture workshops, lifestyle guidance." },
  { title: "Physiotherapy Recovery", body: "On-site or clinic-based rehab, including post-surgical care." },
  { title: "Corporate Sports", body: "Team conditioning, fitness challenges, and group training." },
  { title: "Strength & Fitness", body: "Functional fitness programs built for busy professionals." },
];

const why = [
  { t: "Science-backed care", b: "Evidence-based physiotherapy paired with strength & conditioning." },
  { t: "Measurable outcomes", b: "Track health metrics, participation, and wellness improvements." },
  { t: "Tailored to your team", b: "Customized by industry, team size, and specific challenges." },
];

const steps = [
  { n: "01", t: "Assessment & alignment", b: "We meet your HR/People team and audit needs." },
  { n: "02", t: "Program rollout", b: "On-site or hybrid delivery, calibrated to your calendar." },
  { n: "03", t: "Engagement & adoption", b: "Reporting, participation nudges, and continuous iteration." },
];

function BusinessPage() {
  const booking = useBooking();
  return (
    <>
      <PageHero
        eyebrow="Kinesphere for Business"
        tone="clinical"
        image={businessImg}
        title={<>Healthy employees. <span className="text-gradient-brand">Stronger businesses.</span></>}
        subtitle="We bring physiotherapy and performance training to corporates, helping teams stay pain-free, energized, and productive. 45-minute guided sessions for teams of all sizes."
      >
        <div className="flex gap-3 flex-wrap">
          <button
            onClick={() => booking.open()}
            className="inline-flex items-center gap-2 h-12 px-6 rounded-full bg-accent text-accent-foreground font-medium"
          >
            Book a Session <ArrowRight className="w-4 h-4" />
          </button>
          <a
            href={BROCHURE_HREF}
            className="inline-flex items-center gap-2 h-12 px-6 rounded-full border border-white/30 hover:border-white transition"
          >
            <Mail className="w-4 h-4" /> Request Brochure
          </a>
          <a
            href="#facilitated"
            className="inline-flex items-center gap-2 h-12 px-6 rounded-full border border-white/30 hover:border-white transition"
          >
            More on facilitated programs
          </a>
        </div>
      </PageHero>

      <section id="programs" className="py-24 lg:py-36 bg-background">
        <div className="max-w-7xl mx-auto px-6 lg:px-10">
          <Reveal>
            <h2 className="font-display text-4xl md:text-5xl font-semibold max-w-3xl text-balance">
              Programs that meet teams where they are.
            </h2>
          </Reveal>
          <Stagger className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
            {programs.map((p, i) => (
              <motion.div
                key={p.title}
                variants={{ hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0 } }}
                whileHover={{ y: -6 }}
                className="p-6 rounded-3xl border border-border bg-card min-h-[200px] flex flex-col"
              >
                <div className="text-xs font-mono text-accent">0{i + 1}</div>
                <h3 className="mt-4 font-display text-xl font-semibold">{p.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{p.body}</p>
              </motion.div>
            ))}
          </Stagger>
        </div>
      </section>

      <FacilitatedPrograms />

      <section className="py-24 lg:py-36 bg-background border-y border-border">
        <div className="max-w-7xl mx-auto px-6 lg:px-10">
          <Reveal>
            <h2 className="font-display text-3xl md:text-5xl font-semibold max-w-2xl text-balance">
              Why Kinesphere for your team?
            </h2>
          </Reveal>
          <Stagger className="mt-12 grid md:grid-cols-3 gap-5">
            {why.map((w) => (
              <motion.div
                key={w.t}
                variants={{ hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0 } }}
                className="p-8 rounded-3xl bg-card border border-border"
              >
                <h3 className="font-display text-xl font-semibold text-accent">{w.t}</h3>
                <p className="mt-3 text-sm text-muted-foreground leading-relaxed">{w.b}</p>
              </motion.div>
            ))}
          </Stagger>
        </div>
      </section>

      <ImpactNumbers />

      <section className="py-24 lg:py-36 bg-background">
        <div className="max-w-7xl mx-auto px-6 lg:px-10">
          <Reveal>
            <p className="text-xs uppercase tracking-[0.25em] text-accent">How it works</p>
          </Reveal>
          <Reveal delay={0.05}>
            <h2 className="mt-4 font-display text-4xl md:text-6xl font-semibold max-w-3xl text-balance">
              Three steps. No fluff.
            </h2>
          </Reveal>
          <Stagger className="mt-14 grid md:grid-cols-3 gap-5">
            {steps.map((s, i) => (
              <motion.div
                key={s.n}
                variants={{ hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0 } }}
                className="relative p-8 rounded-3xl bg-card border border-border transition-colors hover:border-[color:var(--clinical)]/40"
              >
                <div className="flex items-center gap-3">
                  <span className="font-display text-5xl font-semibold text-gradient-brand">{s.n}</span>
                  {i < steps.length - 1 && (
                    <span aria-hidden className="hidden md:block flex-1 h-px bg-gradient-to-r from-[color:var(--clinical)]/40 to-transparent" />
                  )}
                </div>
                <h3 className="mt-4 font-display text-2xl font-semibold">{s.t}</h3>
                <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{s.b}</p>
              </motion.div>
            ))}
          </Stagger>
        </div>
      </section>

      <BusinessClosing onStart={() => booking.open()} />
    </>
  );
}

/* ───────────── Impact numbers: the homepage's deep-blue band ───────────── */
function ImpactNumbers() {
  return (
    <section className="relative py-20 lg:py-28 text-white overflow-hidden" style={{ background: "var(--trial-care-bg)" }}>
      <div className="max-w-7xl mx-auto px-6 lg:px-10">
        <Reveal>
          <p className="text-xs uppercase tracking-[0.25em] text-white/60">What teams see</p>
        </Reveal>
        <div className="mt-10 grid gap-10 md:grid-cols-3 md:gap-8">
          {[
            { v: 32, s: "%", l: "Reduction in workplace injuries" },
            { v: 87, s: "%", l: "Higher employee satisfaction" },
            { v: 3, s: "×", l: "Increase in program participation" },
          ].map((k) => (
            <div key={k.l} className="md:border-l md:border-white/15 md:pl-8 first:md:border-l-0 first:md:pl-0">
              <div className="font-display text-6xl md:text-7xl font-semibold text-gradient-brand">
                <Counter to={k.v} suffix={k.s} />
              </div>
              <div className="mt-3 text-white/85">{k.l}</div>
              <div className="mt-1 text-xs text-white/45">[placeholder, client to confirm]</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ───────────── Closing: same navy as the footer, lands with it as one screen ───────────── */
function BusinessClosing({ onStart }: { onStart: () => void }) {
  const ref = useRef<HTMLElement>(null);
  useClosingSnap(ref);
  return (
    <section
      ref={ref}
      className="relative isolate overflow-hidden flex items-center text-white pt-24 pb-10 lg:pt-20 lg:pb-12"
      style={{ minHeight: "calc(100svh - var(--footer-h, 0px))", backgroundColor: "var(--footer-bg)" }}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute -z-10 left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[60rem] h-[30rem] max-w-[140vw] rounded-full blur-3xl opacity-40"
        style={{ background: "radial-gradient(closest-side, color-mix(in oklab, var(--trial-sky) 30%, transparent), transparent)" }}
      />
      <div className="w-full max-w-5xl mx-auto px-6 lg:px-10 text-center">
        <Reveal>
          <h2
            className="font-display font-semibold leading-[1] text-balance"
            style={{ fontSize: "clamp(36px, min(7vw, 10svh), 96px)" }}
          >
            Let's build a <span className="text-gradient-brand">healthier team.</span>
          </h2>
        </Reveal>
        <Reveal delay={0.05}>
          <p className="mt-5 text-base lg:text-lg text-white/70 max-w-xl mx-auto">
            Tell us about your team and we'll come back within one working day with a plan.
          </p>
        </Reveal>
        <Reveal delay={0.1}>
          <div className="mt-8 lg:mt-10 flex flex-wrap gap-3 justify-center">
            <button
              type="button"
              onClick={onStart}
              className="inline-flex items-center gap-2 h-11 lg:h-12 px-5 lg:px-6 rounded-full bg-accent text-accent-foreground text-sm lg:text-base font-medium hover:brightness-110 transition"
            >
              Get Started <ArrowRight className="w-4 h-4" />
            </button>
            <a
              href={BROCHURE_HREF}
              className="inline-flex items-center gap-2 h-11 lg:h-12 px-5 lg:px-6 rounded-full border border-white/30 text-sm lg:text-base hover:border-white transition"
            >
              <Mail className="w-4 h-4" /> Request Brochure
            </a>
          </div>
        </Reveal>
      </div>
      <div aria-hidden className="absolute bottom-0 inset-x-0 max-w-7xl mx-auto px-6 lg:px-10">
        <div className="h-px bg-white/10" />
      </div>
    </section>
  );
}

/* ───────────── Facilitated programs: details + brochure + enquiry ───────────── */
const facilitated = [
  { Icon: Presentation, t: "Workshops & talks", b: "Posture, desk ergonomics, back care, and injury prevention, run live by our physios at your office or online." },
  { Icon: Dumbbell, t: "Guided group sessions", b: "45-minute mobility, strength or stretch sessions led by a Kinesphere coach, weekly or monthly." },
  { Icon: ClipboardCheck, t: "Ergonomic & movement audits", b: "Workstation reviews and quick movement screens, with a short report for your People team." },
  { Icon: Users, t: "On-site physio days", b: "A physiotherapist at your office for 1:1 consults, triage and referrals into clinic care." },
];

const teamSizes = ["Under 25", "25–100", "100–500", "500+"] as const;

function FacilitatedPrograms() {
  const [form, setForm] = useState({ name: "", company: "", email: "", phone: "", size: "25–100", interest: [] as string[], notes: "" });
  const toggle = (t: string) =>
    setForm((f) => ({ ...f, interest: f.interest.includes(t) ? f.interest.filter((x) => x !== t) : [...f.interest, t] }));

  const [consent, setConsent] = useState(false);
  const [tried, setTried] = useState(false);
  const [sending, setSending] = useState(false);

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (sending) return;
    const formEl = e.currentTarget;
    setTried(true);
    if (
      !form.name.trim() ||
      !form.company.trim() ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())
    ) {
      toast.error("Please add your name, company and a valid work email.");
      return;
    }
    if (!consent) {
      formEl.querySelector<HTMLInputElement>('input[name="consent"]')?.focus();
      return;
    }
    setSending(true);
    try {
      await sendEnquiry(
        "business",
        {
          name: form.name,
          company: form.company,
          email: form.email,
          phone: form.phone,
          size: form.size,
          interest: form.interest.length ? form.interest.join(", ") : "Not sure yet",
          notes: form.notes,
        },
        { honeypot: readHoneypot(formEl) },
      );
      toast.success("Thanks! We'll reply within one working day.");
      setForm({
        name: "",
        company: "",
        email: "",
        phone: "",
        size: "25–100",
        interest: [],
        notes: "",
      });
      setConsent(false);
      setTried(false);
    } catch {
      enquiryFailedToast();
    } finally {
      setSending(false);
    }
  };

  const field =
    "w-full h-11 rounded-xl border border-border bg-background px-3.5 text-sm outline-none focus:border-[color:var(--clinical)] focus:ring-2 focus:ring-[color:var(--clinical)]/15 transition";

  return (
    <section id="facilitated" className="scroll-mt-24 py-24 lg:py-32 bg-secondary">
      <div className="max-w-7xl mx-auto px-6 lg:px-10">
        <div className="grid lg:grid-cols-[1.1fr_0.9fr] gap-12 lg:gap-16 items-start">
          <div>
            <Reveal>
              <p className="italic text-accent" style={{ fontFamily: "'Instrument Serif', serif", fontSize: "clamp(22px, 2vw, 28px)", lineHeight: 1 }}>
                Facilitated programs
              </p>
            </Reveal>
            <Reveal delay={0.05}>
              <h2 className="mt-3 font-display text-4xl md:text-5xl font-semibold text-balance">
                We run it. Your team just shows up.
              </h2>
            </Reveal>
            <Reveal delay={0.1}>
              <p className="mt-5 text-muted-foreground text-lg max-w-xl">
                Facilitated programs are delivered by our own physiotherapists and coaches, at your office,
                at a Kinesphere centre, or online. We plan, run and report; you pick the format and the rhythm.
              </p>
            </Reveal>

            <Stagger className="mt-10 grid sm:grid-cols-2 gap-4">
              {facilitated.map(({ Icon, t, b }) => (
                <motion.div
                  key={t}
                  variants={{ hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0 } }}
                  className="p-6 rounded-3xl bg-card border border-border"
                >
                  <span className="w-10 h-10 rounded-2xl grid place-items-center bg-[color:var(--accent)]/12 text-accent">
                    <Icon className="w-5 h-5" />
                  </span>
                  <h3 className="mt-4 font-display text-lg font-semibold">{t}</h3>
                  <p className="mt-1.5 text-sm text-muted-foreground leading-relaxed">{b}</p>
                </motion.div>
              ))}
            </Stagger>

            <Reveal delay={0.1}>
              <a
                href={BROCHURE_HREF}
                className="group mt-6 flex items-center gap-4 p-5 rounded-3xl bg-[color:var(--clinical-deep)] text-white hover:brightness-110 transition"
              >
                <span className="w-12 h-12 shrink-0 rounded-2xl bg-white/10 grid place-items-center">
                  <FileText className="w-6 h-6" />
                </span>
                <span className="flex-1">
                  <span className="block font-display text-lg font-semibold">Employee Wellness brochure</span>
                  <span className="block text-sm text-white/70">Programs, formats and pricing guide · PDF</span>
                </span>
                <span className="w-10 h-10 shrink-0 rounded-full bg-accent text-accent-foreground grid place-items-center transition-transform group-hover:translate-y-0.5">
                  <Download className="w-4 h-4" />
                </span>
              </a>
            </Reveal>
          </div>

          <Reveal delay={0.1}>
            <form
              onSubmit={submit}
              noValidate
              className="relative lg:sticky lg:top-24 rounded-3xl bg-card border border-border p-6 md:p-8 shadow-sm"
            >
              <HoneypotField />
              <h3 className="font-display text-2xl font-semibold">Get more info</h3>
              <p className="mt-1 text-sm text-muted-foreground">Tell us a little about your team. We'll reply within one working day.</p>

              <div className="mt-6 grid sm:grid-cols-2 gap-3">
                <input className={field} maxLength={80} autoComplete="name" placeholder="Your name *" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
                <input className={field} maxLength={120} autoComplete="organization" placeholder="Company *" value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} />
                <input className={field} type="email" maxLength={120} autoComplete="email" placeholder="Work email *" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
                <input className={field} type="tel" maxLength={16} autoComplete="tel" placeholder="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
              </div>

              <div className="mt-5 text-xs uppercase tracking-widest text-muted-foreground">Team size</div>
              <div className="mt-2 grid grid-cols-4 gap-2">
                {teamSizes.map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setForm({ ...form, size: t })}
                    className={
                      "h-10 rounded-xl border text-xs sm:text-sm font-medium transition " +
                      (form.size === t ? "border-transparent bg-[color:var(--clinical)] text-white" : "border-border hover:border-foreground/40")
                    }
                  >
                    {t}
                  </button>
                ))}
              </div>

              <div className="mt-5 text-xs uppercase tracking-widest text-muted-foreground">Interested in</div>
              <div className="mt-2 flex flex-wrap gap-2">
                {facilitated.map(({ t }) => {
                  const on = form.interest.includes(t);
                  return (
                    <button
                      key={t}
                      type="button"
                      onClick={() => toggle(t)}
                      className={
                        "inline-flex items-center gap-1.5 h-9 px-3 rounded-full border text-sm transition " +
                        (on ? "border-accent bg-accent/10 text-foreground" : "border-border text-muted-foreground hover:border-foreground/40")
                      }
                    >
                      {on && <Check className="w-3.5 h-3.5 text-accent" strokeWidth={3} />}
                      {t}
                    </button>
                  );
                })}
              </div>

              <textarea
                className={field + " mt-5 h-24 py-3 resize-none"}
                maxLength={1000}
                placeholder="Anything else? Locations, dates, goals…"
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
              />

              <ConsentCheck
                className="mt-5"
                checked={consent}
                onChange={setConsent}
                error={tried && !consent}
                purpose="reply about corporate programmes"
              />

              <button
                type="submit"
                disabled={sending}
                aria-busy={sending}
                className="mt-5 w-full inline-flex items-center justify-center gap-2 h-12 rounded-full bg-accent text-accent-foreground font-medium hover:brightness-110 transition disabled:opacity-80"
              >
                {sending ? (
                  <>
                    <span className="w-4 h-4 rounded-full border-2 border-accent-foreground/40 border-t-accent-foreground animate-spin" />
                    Sending
                  </>
                ) : (
                  <>
                    Request program details <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
