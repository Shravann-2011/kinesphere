import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState, type ReactNode } from "react";
import { AnimatePresence, MotionConfig, motion, useAnimationControls } from "framer-motion";
import {
  MapPin,
  Phone,
  Mail,
  Clock,
  ArrowRight,
  ArrowUpRight,
  MessageCircle,
  Home,
  Navigation,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { SITE_URL } from "@/lib/site-data";
import { ConsentCheck } from "@/components/consent-notice";
import { WhatsAppIcon } from "@/components/whatsapp-icon";
import { HoneypotField } from "@/components/honeypot-field";
import { enquiryFailedToast, readHoneypot, sendEnquiry } from "@/lib/enquiry";

export const Route = createFileRoute("/contact-us")({
  component: ContactPage,
  head: () => ({
    meta: [
      { title: "Contact | Kinesphere Bangalore (Whitefield)" },
      {
        name: "description",
        content:
          "Call, WhatsApp or write to Kinesphere. PSN Centre at Prestige Shantiniketan, Whitefield, Bangalore. Home physiotherapy across East Bangalore.",
      },
      { property: "og:title", content: "Contact Kinesphere" },
      { property: "og:description", content: "Physiotherapy and performance in Whitefield, Bangalore. Home physio available." },
      { property: "og:url", content: `${SITE_URL}/contact-us` },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: `${SITE_URL}/contact-us` }],
  }),
});

const EASE = [0.22, 1, 0.36, 1] as const;

const PHONE = { display: "+91 90084 49909", alt: "+91 79754 20742", href: "tel:+919008449909" };
const WHATSAPP = {
  href: `https://wa.me/919008449909?text=${encodeURIComponent("Hi Kinesphere, I'd like to know more about ")}`,
  display: "+91 90084 49909",
};
const EMAIL = { display: "info@kinesphere.in", href: "mailto:info@kinesphere.in" };

const PSN = {
  name: "PSN Centre, Whitefield",
  addr: "Tower 17 Basement, Prestige Shantiniketan, ITPL Main Road, Whitefield, Bengaluru 560048",
  embed: "https://www.google.com/maps?q=Prestige+Shantiniketan+Tower+17+Whitefield+Bangalore&output=embed",
  link: "https://maps.app.goo.gl/C5eZq7dd2DbEiQ7E6",
};

const areas = [
  "Whitefield", "Varthur", "Kadugodi", "ITPL", "Marathahalli", "Bellandur", "Sarjapur Road",
  "HSR Layout", "Kasavanahalli", "Carmelaram", "Harlur", "Prestige Shantiniketan", "Sobha & Dream Acres",
];

const topics = ["Book a session", "Physiotherapy", "Gym & training", "For Business", "For Good", "Something else"];

/* Official WhatsApp glyph, so the button is recognisable at a glance. */

/* Open now? All 7 days, 7 AM to 8 PM, Bangalore time. Client-only to avoid a
   server/client mismatch. */
function useOpenNow() {
  const [open, setOpen] = useState<boolean | null>(null);
  useEffect(() => {
    const check = () => {
      const parts = new Intl.DateTimeFormat("en-GB", {
        timeZone: "Asia/Kolkata",
        hour: "numeric",
        hour12: false,
      }).formatToParts(new Date());
      const hour = Number(parts.find((p) => p.type === "hour")?.value);
      setOpen(hour >= 7 && hour < 20);
    };
    check();
    const id = window.setInterval(check, 60_000);
    return () => window.clearInterval(id);
  }, []);
  return open;
}

const rise = {
  hidden: { opacity: 0, y: 28 },
  show: { opacity: 1, y: 0, transition: { duration: 0.8, ease: EASE } },
};

function ContactPage() {
  const open = useOpenNow();
  return (
    <MotionConfig reducedMotion="user">
      {/* ───────────── Hero + ways to reach us ───────────── */}
      <section className="relative overflow-hidden pt-32 pb-14 lg:pt-44 lg:pb-20 bg-[color:var(--clinical-deep)] text-white">
        <motion.div
          aria-hidden
          className="pointer-events-none absolute -top-40 -right-40 w-[42rem] h-[42rem] rounded-full blur-3xl"
          style={{ background: "radial-gradient(closest-side, color-mix(in oklab, var(--trial-sky) 35%, transparent), transparent)" }}
          animate={{ x: [0, -40, 0], y: [0, 30, 0] }}
          transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
        />
        <div className="relative max-w-7xl mx-auto px-6 lg:px-10">
          <motion.div initial="hidden" animate="show" variants={{ show: { transition: { staggerChildren: 0.08 } } }}>
            <motion.p variants={rise} className="text-xs uppercase tracking-[0.25em] text-accent">
              Contact us
            </motion.p>
            <h1 className="mt-4 font-display text-5xl md:text-7xl lg:text-8xl font-semibold leading-[0.98] max-w-5xl">
              {["We'd", "love", "to"].map((w) => (
                <span key={w} className="inline-block overflow-hidden align-bottom pb-[0.08em] mr-[0.22em]">
                  <motion.span variants={{ hidden: { y: "110%" }, show: { y: 0, transition: { duration: 0.9, ease: EASE } } }} className="inline-block">
                    {w}
                  </motion.span>
                </span>
              ))}
              <span className="inline-block overflow-hidden align-bottom pb-[0.08em]">
                <motion.span
                  variants={{ hidden: { y: "110%" }, show: { y: 0, transition: { duration: 0.9, ease: EASE } } }}
                  className="inline-block text-gradient-brand"
                >
                  hear from you.
                </motion.span>
              </span>
            </h1>
            <motion.p variants={rise} className="mt-6 max-w-2xl text-lg text-white/80">
              Whether you're training, recovering, sponsoring, or building a healthier team, start a conversation. The
              quickest way is a WhatsApp or a call. Just tap below.
            </motion.p>
          </motion.div>

          <motion.div
            initial="hidden"
            animate="show"
            variants={{ show: { transition: { staggerChildren: 0.1, delayChildren: 0.35 } } }}
            className="mt-10 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-[1.25fr_1fr_1fr]"
          >
            <ActionCard
              featured
              href={WHATSAPP.href}
              external
              icon={<WhatsAppIcon className="w-6 h-6" />}
              label="WhatsApp"
              value="Chat with us"
              note={WHATSAPP.display}
              action="Tap to open WhatsApp"
              badge="Fastest reply"
            />
            <ActionCard
              href={PHONE.href}
              icon={<Phone className="w-5 h-5" />}
              iconMotion="ring"
              label="Call"
              value={PHONE.display}
              note={`or ${PHONE.alt}`}
              action="Tap to call"
              shortAction="Call now"
            />
            <ActionCard
              href={EMAIL.href}
              icon={<Mail className="w-5 h-5" />}
              iconMotion="bounce"
              label="Email"
              value={EMAIL.display}
              note="We reply within a working day"
              action="Tap to email"
              shortAction="Email us"
            />
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8, duration: 0.6 }}
            className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-white/75"
          >
            <span className="inline-flex items-center gap-2">
              <Clock className="w-4 h-4" /> Open all 7 days, 7 AM to 8 PM
            </span>
            {open !== null && (
              <span className="inline-flex items-center gap-2">
                <span className="relative grid place-items-center w-2.5 h-2.5">
                  {open && <span className="absolute inset-0 rounded-full bg-emerald-400/70 animate-ping" />}
                  <span className={cn("relative w-2 h-2 rounded-full", open ? "bg-emerald-400" : "bg-white/40")} />
                </span>
                {open ? "Open now" : "Closed now, message us and we'll reply first thing"}
              </span>
            )}
          </motion.div>
        </div>
      </section>

      {/* ───────────── Form + visit ───────────── */}
      <section className="py-16 lg:py-28 bg-secondary">
        <div className="max-w-7xl mx-auto px-6 lg:px-10 grid gap-8 lg:gap-10 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] items-start">
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.8, ease: EASE }}
          >
            <ContactForm />
          </motion.div>

          <motion.div
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: "-80px" }}
            variants={{ show: { transition: { staggerChildren: 0.12 } } }}
            className="grid gap-5"
          >
            <motion.div variants={rise} className="group rounded-3xl overflow-hidden border border-border bg-card">
              <div className="relative aspect-[16/10] bg-secondary overflow-hidden">
                <iframe
                  title={`Map: ${PSN.name}`}
                  src={PSN.embed}
                  loading="lazy"
                  className="w-full h-full border-0"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
              <div className="p-6">
                <div className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-muted-foreground">
                  <MapPin className="w-3.5 h-3.5" /> Visit us
                </div>
                <div className="mt-2 font-display text-xl font-semibold">{PSN.name}</div>
                <p className="mt-1.5 text-sm text-muted-foreground leading-relaxed">{PSN.addr}</p>
                <a
                  href={PSN.link}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-4 inline-flex items-center gap-2 h-11 px-5 rounded-full bg-[color:var(--clinical-deep)] text-white text-sm font-medium transition hover:brightness-110 hover:-translate-y-0.5"
                >
                  <Navigation className="w-4 h-4" /> Open in Google Maps
                </a>
              </div>
            </motion.div>
            <motion.div variants={rise} className="rounded-3xl border border-border bg-card p-6">
              <div className="flex items-center gap-3">
                <span className="grid place-items-center w-10 h-10 rounded-2xl bg-accent/12 text-accent">
                  <Home className="w-5 h-5" />
                </span>
                <div>
                  <div className="font-display text-lg font-semibold">Can't come in?</div>
                  <p className="text-sm text-muted-foreground">Home physio across East Bangalore.</p>
                </div>
              </div>
              <motion.div
                variants={{ show: { transition: { staggerChildren: 0.03, delayChildren: 0.2 } } }}
                className="mt-4 flex flex-wrap gap-1.5"
              >
                {areas.map((a) => (
                  <motion.span
                    key={a}
                    variants={{ hidden: { opacity: 0, scale: 0.85 }, show: { opacity: 1, scale: 1 } }}
                    className="text-xs px-3 py-1.5 rounded-full bg-secondary text-foreground/80"
                  >
                    {a}
                  </motion.span>
                ))}
              </motion.div>
            </motion.div>
          </motion.div>
        </div>
      </section>
    </MotionConfig>
  );
}

/* ───────────── Tap-to-act cards ───────────── */

function ActionCard({
  href,
  external,
  icon,
  iconMotion,
  label,
  value,
  note,
  action,
  shortAction,
  badge,
  featured,
}: {
  href: string;
  external?: boolean;
  icon: ReactNode;
  iconMotion?: "ring" | "bounce";
  label: string;
  value: string;
  note: string;
  action: string;
  shortAction?: string;
  badge?: string;
  featured?: boolean;
}) {
  const hoverIcon =
    iconMotion === "ring"
      ? { rotate: [0, -14, 12, -10, 8, 0], transition: { duration: 0.6 } }
      : iconMotion === "bounce"
        ? { y: [0, -5, 0, -2, 0], transition: { duration: 0.6 } }
        : { scale: 1.08 };

  return (
    <motion.a
      href={href}
      {...(external ? { target: "_blank", rel: "noreferrer" } : {})}
      variants={rise}
      whileHover="hover"
      whileTap={{ scale: 0.98 }}
      className={cn(
        "group relative flex flex-col rounded-3xl transition-colors duration-300 outline-none focus-visible:ring-4 focus-visible:ring-white/40",
        featured
          ? "p-5 sm:p-6 bg-white text-[color:var(--ink)] shadow-[0_24px_60px_-28px_rgba(0,0,0,0.6)] col-span-2 lg:col-span-1"
          : "p-4 sm:p-6 border border-white/15 bg-white/[0.06] hover:bg-white/[0.12] hover:border-white/30",
      )}
    >
      <motion.span
        variants={{ hover: { y: -4 } }}
        transition={{ type: "spring", stiffness: 300, damping: 20 }}
        className="flex items-start justify-between gap-3"
      >
        <span className="relative block w-12 h-12 shrink-0">
          {featured && (
            <span aria-hidden className="absolute inset-0 rounded-2xl bg-[#25D366]/40 animate-ping [animation-duration:2.4s]" />
          )}
          <motion.span
            variants={{ hover: hoverIcon }}
            className={cn(
              "relative grid place-items-center w-12 h-12 rounded-2xl",
              featured ? "bg-[#25D366] text-white" : "bg-white/12 text-white",
            )}
          >
            {icon}
          </motion.span>
        </span>
        {badge && (
          <span className="rounded-full bg-[color:var(--clinical-deep)]/8 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-[color:var(--clinical-deep)]">
            {badge}
          </span>
        )}
      </motion.span>

      <span className={cn("mt-4 sm:mt-5 text-[11px] uppercase tracking-[0.2em]", featured ? "text-muted-foreground" : "text-white/60")}>
        {label}
      </span>
      <span className={cn("mt-1 font-display font-semibold sm:break-words", featured ? "text-xl sm:text-2xl" : "text-[13.5px] sm:text-2xl whitespace-nowrap sm:whitespace-normal")}>
        {value}
      </span>
      <span className={cn("mt-1 text-sm", featured ? "text-muted-foreground" : "hidden sm:block text-white/65")}>{note}</span>

      <span aria-hidden className="block h-4 sm:h-5" />
      <span
        className={cn(
          "mt-auto inline-flex items-center justify-between gap-2 rounded-full h-10 sm:h-11 pl-4 pr-1.5 text-[13px] sm:text-sm font-semibold transition-colors",
          featured
            ? "bg-[#25D366] text-white group-hover:bg-[#1ebe5b]"
            : "bg-white/10 text-white group-hover:bg-white group-hover:text-[color:var(--clinical-deep)]",
        )}
      >
        {shortAction ? (
          <>
            <span className="sm:hidden">{shortAction}</span>
            <span className="hidden sm:inline">{action}</span>
          </>
        ) : (
          action
        )}
        <motion.span
          variants={{ hover: { x: 3 } }}
          className={cn(
            "grid place-items-center w-8 h-8 rounded-full",
            featured ? "bg-white/20" : "bg-white/15 group-hover:bg-[color:var(--clinical-deep)] group-hover:text-white",
          )}
        >
          {external ? <ArrowUpRight className="w-4 h-4" /> : <ArrowRight className="w-4 h-4" />}
        </motion.span>
      </span>
    </motion.a>
  );
}

/* ───────────── Form ───────────── */

type Reply = "Call" | "WhatsApp" | "Email";

const fieldIn = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.55, ease: EASE } },
};

function ContactForm() {
  const [topic, setTopic] = useState(topics[0]);
  const [form, setForm] = useState({ name: "", phone: "", email: "", message: "" });
  const [reply, setReply] = useState<Reply>("WhatsApp");
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [tried, setTried] = useState(false);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [consent, setConsent] = useState(false);
  const card = useAnimationControls();

  const digits = form.phone.replace(/\D/g, "");
  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim());
  const errors: Record<string, string> = {};
  if (form.name.trim().length < 2) errors.name = "Please tell us your name.";
  if (reply === "Email") {
    if (!emailOk) errors.email = form.email ? "That email doesn't look right." : "Add your email so we can reply.";
  } else if (!/^[6-9]\d{9}$/.test(digits)) {
    errors.phone = digits ? "Enter a 10-digit mobile number." : "Add your number so we can reach you.";
  }
  if (form.email.trim() && !emailOk) errors.email = "That email doesn't look right.";
  const show = (k: string) => (tried || touched[k]) && errors[k];
  const blur = (k: string) => () => setTouched((t) => ({ ...t, [k]: true }));

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (sending) return;
    const formEl = e.currentTarget;
    setTried(true);
    if (Object.keys(errors).length) {
      card.start({ x: [0, -8, 8, -5, 5, 0], transition: { duration: 0.4 } });
      const first = ["name", "phone", "email"].find((k) => errors[k]);
      e.currentTarget.querySelector<HTMLInputElement>(`[name="${first}"]`)?.focus();
      return;
    }
    if (!consent) {
      card.start({ x: [0, -8, 8, -5, 5, 0], transition: { duration: 0.4 } });
      e.currentTarget.querySelector<HTMLInputElement>('input[name="consent"]')?.focus();
      return;
    }
    setSending(true);
    try {
      await sendEnquiry(
        "contact",
        { topic, name: form.name, phone: digits, email: form.email, reply, message: form.message },
        { honeypot: readHoneypot(formEl) },
      );
      setSent(true);
    } catch {
      enquiryFailedToast();
    } finally {
      setSending(false);
    }
  };

  const reset = () => {
    setForm({ name: "", phone: "", email: "", message: "" });
    setTouched({});
    setTried(false);
    setConsent(false);
    setSent(false);
  };

  const replyOptions = [
    { v: "WhatsApp" as const, icon: <WhatsAppIcon className="w-4 h-4" /> },
    { v: "Call" as const, icon: <Phone className="w-4 h-4" /> },
    { v: "Email" as const, icon: <Mail className="w-4 h-4" /> },
  ];

  return (
    <motion.div
      animate={card}
      className="relative rounded-3xl border border-border bg-card p-6 sm:p-8 lg:p-10 shadow-[0_30px_80px_-50px_rgba(10,20,60,0.35)] overflow-hidden"
    >
      <AnimatePresence mode="wait" initial={false}>
        {sent ? (
          <motion.div
            key="sent"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5, ease: EASE }}
            className="py-10 text-center"
          >
            <div className="relative mx-auto w-20 h-20">
              <motion.span
                className="absolute inset-0 rounded-full bg-accent/20"
                initial={{ scale: 0.6, opacity: 0.8 }}
                animate={{ scale: 1.8, opacity: 0 }}
                transition={{ duration: 1.2, ease: "easeOut", delay: 0.3 }}
              />
              <svg viewBox="0 0 80 80" className="relative w-20 h-20">
                <motion.circle
                  cx="40"
                  cy="40"
                  r="36"
                  fill="var(--accent)"
                  stroke="var(--accent)"
                  strokeWidth="3"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.6, ease: "easeOut" }}
                />
                <motion.path
                  d="M25 41 L36 52 L56 30"
                  fill="none"
                  stroke="var(--accent-foreground)"
                  strokeWidth="4.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.45, ease: "easeOut", delay: 0.5 }}
                />
              </svg>
            </div>
            <motion.h2
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.7 }}
              className="mt-6 font-display text-3xl font-semibold"
            >
              Thanks{form.name.trim() ? `, ${form.name.trim().split(" ")[0]}` : ""}.
            </motion.h2>
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.8 }}
              className="mt-2 text-muted-foreground max-w-sm mx-auto"
            >
              {reply === "Email"
                ? `We'll reply to ${form.email.trim()} within one working day.`
                : `We'll ${reply === "WhatsApp" ? "message you on WhatsApp" : "call you"} at +91 ${form.phone} within one working day.`}
            </motion.p>
            <motion.button
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1 }}
              type="button"
              onClick={reset}
              className="mt-8 inline-flex items-center gap-2 h-11 px-5 rounded-full border border-border text-sm font-medium hover:border-foreground/40 transition"
            >
              Send another message
            </motion.button>
          </motion.div>
        ) : (
          <motion.form
            key="form"
            noValidate
            onSubmit={submit}
            className="relative"
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: "-60px" }}
            exit={{ opacity: 0, y: -10 }}
            variants={{ show: { transition: { staggerChildren: 0.07, delayChildren: 0.15 } } }}
          >
            <HoneypotField />
            <motion.h2 variants={fieldIn} className="font-display text-3xl md:text-4xl font-semibold">
              Send us a note.
            </motion.h2>
            <motion.p variants={fieldIn} className="mt-2 text-sm text-muted-foreground">
              Prefer to talk now?{" "}
              <a href={WHATSAPP.href} target="_blank" rel="noreferrer" className="font-medium text-[color:var(--clinical)] underline underline-offset-4 decoration-[color:var(--clinical)]/30 hover:decoration-[color:var(--clinical)]">
                WhatsApp us
              </a>{" "}
              or{" "}
              <a href={PHONE.href} className="font-medium text-[color:var(--clinical)] underline underline-offset-4 decoration-[color:var(--clinical)]/30 hover:decoration-[color:var(--clinical)]">
                call
              </a>
              . Otherwise, we reply within one working day.
            </motion.p>

            <motion.fieldset variants={fieldIn} className="mt-7">
              <legend className="text-sm font-semibold">What's it about?</legend>
              <div className="mt-3 flex flex-wrap gap-2" role="radiogroup">
                {topics.map((t) => {
                  const on = topic === t;
                  return (
                    <button
                      key={t}
                      type="button"
                      role="radio"
                      aria-checked={on}
                      onClick={() => setTopic(t)}
                      className={cn(
                        "relative h-9 px-4 rounded-full border text-sm transition-colors",
                        on ? "border-transparent text-white font-medium" : "border-border hover:border-[color:var(--clinical)]/50",
                      )}
                    >
                      {on && (
                        <motion.span
                          layoutId="topic-pill"
                          className="absolute inset-0 rounded-full bg-[color:var(--clinical-deep)]"
                          transition={{ type: "spring", stiffness: 420, damping: 34 }}
                        />
                      )}
                      <span className="relative">{t}</span>
                    </button>
                  );
                })}
              </div>
            </motion.fieldset>

            <div className="mt-6 grid gap-5">
              <motion.div variants={fieldIn}>
                <Field
                  name="name"
                  label="Your name"
                  autoComplete="name"
                  placeholder="e.g. Priya Sharma"
                  maxLength={80}
                  value={form.name}
                  error={show("name")}
                  onBlur={blur("name")}
                  onChange={(v) => setForm((f) => ({ ...f, name: v }))}
                />
              </motion.div>

              <motion.div variants={fieldIn}>
                <div className="text-sm font-semibold">How should we get back to you?</div>
                <div className="mt-2 grid grid-cols-3 gap-1 rounded-2xl bg-secondary p-1" role="radiogroup">
                  {replyOptions.map(({ v, icon }) => {
                    const on = reply === v;
                    return (
                      <button
                        key={v}
                        type="button"
                        role="radio"
                        aria-checked={on}
                        onClick={() => setReply(v)}
                        className={cn(
                          "relative inline-flex items-center justify-center gap-1.5 sm:gap-2 h-11 px-1 rounded-xl text-[13px] sm:text-sm font-medium transition-colors",
                          on ? "text-[color:var(--clinical-deep)]" : "text-muted-foreground hover:text-foreground",
                        )}
                      >
                        {on && (
                          <motion.span
                            layoutId="reply-pill"
                            className="absolute inset-0 rounded-xl bg-card shadow-sm ring-1 ring-[color:var(--clinical)]/30"
                            transition={{ type: "spring", stiffness: 420, damping: 34 }}
                          />
                        )}
                        <span className={cn("relative shrink-0", on && v === "WhatsApp" && "text-[#25D366]")}>{icon}</span>
                        <span className="relative">{v}</span>
                      </button>
                    );
                  })}
                </div>
              </motion.div>

              <motion.div variants={fieldIn} className="grid sm:grid-cols-2 gap-5">
                <Field
                  name="phone"
                  label={reply === "WhatsApp" ? "WhatsApp number" : "Mobile number"}
                  optional={reply === "Email"}
                  type="tel"
                  inputMode="numeric"
                  autoComplete="tel-national"
                  prefix="+91"
                  placeholder="98765 43210"
                  maxLength={11}
                  value={form.phone}
                  error={show("phone")}
                  onBlur={blur("phone")}
                  onChange={(v) => {
                    const d = v.replace(/\D/g, "").replace(/^91(?=\d{10}$)/, "").slice(0, 10);
                    setForm((f) => ({ ...f, phone: d.length > 5 ? `${d.slice(0, 5)} ${d.slice(5)}` : d }));
                  }}
                />
                <Field
                  name="email"
                  label="Email"
                  optional={reply !== "Email"}
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  maxLength={120}
                  value={form.email}
                  error={show("email")}
                  onBlur={blur("email")}
                  onChange={(v) => setForm((f) => ({ ...f, email: v }))}
                />
              </motion.div>

              <motion.div variants={fieldIn}>
                <div className="flex items-baseline justify-between">
                  <label htmlFor="contact-message" className="text-sm font-semibold">
                    Message <span className="font-normal text-muted-foreground">(optional)</span>
                  </label>
                  <span className="text-xs tabular-nums text-muted-foreground">{form.message.length}/1000</span>
                </div>
                <textarea
                  id="contact-message"
                  name="message"
                  rows={4}
                  maxLength={1000}
                  value={form.message}
                  onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
                  placeholder="Tell us a little: what's going on, how long, and what you'd like help with."
                  className="mt-2 w-full rounded-xl border border-border bg-card px-4 py-3 text-[15px] outline-none placeholder:text-muted-foreground/70 focus:border-[color:var(--clinical)] focus:ring-4 focus:ring-[color:var(--clinical)]/10 transition"
                />
              </motion.div>
            </div>

            <motion.div variants={fieldIn} className="mt-6">
              <ConsentCheck
                checked={consent}
                onChange={setConsent}
                error={tried && !consent}
                purpose="reply to this enquiry"
              />
            </motion.div>
            <motion.div variants={fieldIn} className="mt-6 flex sm:justify-end">
              <motion.button
                type="submit"
                disabled={sending}
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.97 }}
                className="relative inline-flex items-center justify-center gap-2 h-12 min-w-[180px] px-7 rounded-full bg-accent text-accent-foreground font-semibold shadow-[0_12px_30px_-12px_var(--accent)] disabled:opacity-80"
              >
                <AnimatePresence mode="wait" initial={false}>
                  {sending ? (
                    <motion.span
                      key="s"
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      className="inline-flex items-center gap-2"
                    >
                      <span className="w-4 h-4 rounded-full border-2 border-white/40 border-t-white animate-spin" />
                      Sending
                    </motion.span>
                  ) : (
                    <motion.span
                      key="i"
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      className="inline-flex items-center gap-2"
                    >
                      Send message <ArrowRight className="w-4 h-4" />
                    </motion.span>
                  )}
                </AnimatePresence>
              </motion.button>
            </motion.div>
          </motion.form>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

function Field({
  name,
  label,
  value,
  onChange,
  onBlur,
  placeholder,
  type = "text",
  inputMode,
  autoComplete,
  prefix,
  maxLength,
  optional,
  error,
}: {
  name: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  onBlur?: () => void;
  placeholder?: string;
  type?: string;
  inputMode?: "numeric" | "text" | "email" | "tel";
  autoComplete?: string;
  prefix?: string;
  maxLength?: number;
  optional?: boolean;
  error?: string | false;
}) {
  const id = `contact-${name}`;
  return (
    <div>
      <label htmlFor={id} className="text-sm font-semibold">
        {label} {optional && <span className="font-normal text-muted-foreground">(optional)</span>}
      </label>
      <div
        className={cn(
          "mt-2 flex items-center rounded-xl border bg-card transition focus-within:ring-4",
          error
            ? "border-destructive focus-within:ring-destructive/10"
            : "border-border focus-within:border-[color:var(--clinical)] focus-within:ring-[color:var(--clinical)]/10",
        )}
      >
        {prefix && (
          <span className="pl-4 pr-2 text-[15px] text-muted-foreground border-r border-border h-6 grid place-items-center">
            {prefix}
          </span>
        )}
        <input
          id={id}
          name={name}
          type={type}
          inputMode={inputMode}
          autoComplete={autoComplete}
          maxLength={maxLength}
          value={value}
          placeholder={placeholder}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-err` : undefined}
          onBlur={onBlur}
          onChange={(e) => onChange(e.target.value)}
          className="w-full h-12 bg-transparent px-4 text-[15px] outline-none placeholder:text-muted-foreground/70"
        />
      </div>
      <AnimatePresence initial={false}>
        {error && (
          <motion.p
            id={`${id}-err`}
            initial={{ opacity: 0, height: 0, y: -4 }}
            animate={{ opacity: 1, height: "auto", y: 0 }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25 }}
            className="text-xs font-medium text-destructive overflow-hidden"
          >
            <span className="block pt-1.5">{error}</span>
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}
