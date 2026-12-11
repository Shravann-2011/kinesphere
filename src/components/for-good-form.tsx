"use client";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import gsap from "gsap";
import { toast } from "sonner";
import { X, Upload, Check, ArrowRight, HeartHandshake, Trophy, Users } from "lucide-react";
import { cn } from "@/lib/utils";
import { ConsentCheck } from "@/components/consent-notice";
import { HoneypotField } from "@/components/honeypot-field";
import { enquiryFailedToast, readHoneypot, sendEnquiry } from "@/lib/enquiry";

export type ForGoodRole = "athlete" | "sponsor" | "volunteer";

/* ------------------------------------------------------------------ data */

const roles: {
  key: ForGoodRole;
  label: string;
  title: string;
  sub: string;
  Icon: typeof Trophy;
}[] = [
  { key: "athlete", label: "Athlete", title: "Apply as Athlete", sub: "Get training, rehab, or gear sponsorship", Icon: Trophy },
  { key: "sponsor", label: "Sponsor", title: "Become a Sponsor", sub: "Support athletes who need it most", Icon: HeartHandshake },
  { key: "volunteer", label: "Volunteer", title: "Volunteer With Us", sub: "Coach, mentor, or help build this movement", Icon: Users },
];

const sports = ["Athletics","Football","Cricket","Basketball","Swimming","Badminton","Tennis","Hockey","Wrestling","Boxing","Weightlifting","Other"];
const levels = ["Beginner","District Level","State Level","National Level","International Level"];
const athleteSupport = ["Training Sponsorship","Rehabilitation","Sports Gear/Kit","Mentorship","Nutrition Support"];
const sponsorTypes = ["Individual","Corporate","NGO/Foundation","Other"];
const sponsorSupport = ["Fund Training Sessions","Sponsor Sports Kit/Gear","Provide Mentorship","Rehabilitation Support","Nutrition Support","Monthly Commitment"];
const budgets = ["Up to ₹5,000","₹5,000 - ₹10,000","₹10,000 - ₹25,000","₹25,000 - ₹50,000","₹50,000+","One-time donation"];
const expertise = ["Sports Coaching","Physiotherapy","Fitness Training","Nutrition","Mental Conditioning","Event Management","Social Media/Marketing","Other"];
const availability = ["Weekdays","Weekends","Flexible","Remote Only"];
const hours = ["1-2 hours","3-5 hours","5-10 hours","10+ hours"];

/* --------------------------------------------------------------- context */

type Ctx = { open: (role?: ForGoodRole) => void; close: () => void };
const ForGoodFormContext = createContext<Ctx | null>(null);

export function useForGoodForm() {
  const ctx = useContext(ForGoodFormContext);
  if (!ctx) throw new Error("useForGoodForm must be used inside ForGoodFormProvider");
  return ctx;
}

export function ForGoodFormProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [role, setRole] = useState<ForGoodRole>("athlete");

  const open = useCallback((r: ForGoodRole = "athlete") => {
    setRole(r);
    setIsOpen(true);
  }, []);
  const close = useCallback(() => setIsOpen(false), []);

  return (
    <ForGoodFormContext.Provider value={{ open, close }}>
      {children}
      {isOpen && <ForGoodFormModal role={role} setRole={setRole} onClose={close} />}
    </ForGoodFormContext.Provider>
  );
}

/* ------------------------------------------------------------ primitives */

function Field({
  label,
  required,
  children,
  full,
}: {
  label: string;
  required?: boolean;
  children: ReactNode;
  full?: boolean;
}) {
  return (
    <label data-fg-field className={cn("block", full && "sm:col-span-2")}>
      <span className="text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
        {label}
        {required && <span className="text-accent"> *</span>}
      </span>
      <div className="mt-2">{children}</div>
    </label>
  );
}

const inputCls =
  "w-full h-12 rounded-xl bg-muted/40 border border-border px-4 text-sm outline-none transition focus:border-accent focus:ring-2 focus:ring-accent/25";

function TextInput(props: React.InputHTMLAttributes<HTMLInputElement>) {
  const max = props.type === "url" ? 300 : props.type === "number" ? undefined : 120;
  return <input maxLength={max} {...props} className={inputCls} />;
}

function SelectInput({
  placeholder,
  options,
  ...props
}: { placeholder: string; options: string[] } & React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select {...props} className={cn(inputCls, "appearance-none pr-10")} defaultValue="">
      <option value="" disabled>
        {placeholder}
      </option>
      {options.map((o) => (
        <option key={o} value={o}>
          {o}
        </option>
      ))}
    </select>
  );
}

function Chips({
  options,
  selected,
  toggle,
}: {
  options: string[];
  selected: string[];
  toggle: (v: string) => void;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((o) => {
        const on = selected.includes(o);
        return (
          <button
            key={o}
            type="button"
            onClick={(e) => {
              toggle(o);
              gsap.fromTo(e.currentTarget, { scale: 0.92 }, { scale: 1, duration: 0.45, ease: "elastic.out(1,0.5)" });
            }}
            className={cn(
              "h-10 px-4 rounded-full border text-sm transition-colors",
              on
                ? "bg-accent text-accent-foreground border-accent"
                : "border-border text-muted-foreground hover:border-accent/60 hover:text-foreground",
            )}
          >
            {o}
          </button>
        );
      })}
    </div>
  );
}

function FileDrop({ onFile, file }: { onFile: (f: File | null) => void; file: File | null }) {
  const [over, setOver] = useState(false);
  const ref = useRef<HTMLLabelElement>(null);

  const accept = (f: File | undefined) => {
    if (!f) return;
    if (f.size > 5 * 1024 * 1024) {
      toast.error("File must be under 5MB");
      return;
    }
    // `accept` is only a picker hint and drag-and-drop skips it entirely.
    if (!/\.(pdf|docx?)$/i.test(f.name)) {
      toast.error("Please upload a PDF, DOC or DOCX file");
      return;
    }
    onFile(f);
    if (ref.current) gsap.fromTo(ref.current, { scale: 0.97 }, { scale: 1, duration: 0.5, ease: "back.out(2)" });
  };

  return (
    <label
      ref={ref}
      onDragOver={(e) => {
        e.preventDefault();
        setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setOver(false);
        accept(e.dataTransfer.files?.[0]);
      }}
      className={cn(
        "flex flex-col items-center justify-center gap-2 rounded-2xl border border-dashed px-6 py-8 text-center cursor-pointer transition-colors",
        over ? "border-accent bg-accent/10" : "border-border hover:border-accent/60 bg-muted/30",
      )}
    >
      <input
        type="file"
        className="sr-only"
        accept=".pdf,.doc,.docx"
        onChange={(e) => accept(e.target.files?.[0])}
      />
      <Upload className="w-5 h-5 text-accent" />
      <span className="text-sm font-medium">{file ? file.name : "Click to upload or drag and drop"}</span>
      <span className="text-xs text-muted-foreground">PDF, DOC, DOCX (Max 5MB)</span>
    </label>
  );
}

/* -------------------------------------------------------------- the modal */

function ForGoodFormModal({
  role,
  setRole,
  onClose,
}: {
  role: ForGoodRole;
  setRole: (r: ForGoodRole) => void;
  onClose: () => void;
}) {
  const overlayRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const [sent, setSent] = useState(false);
  const [tags, setTags] = useState<string[]>([]);
  const [file, setFile] = useState<File | null>(null);
  const active = roles.find((r) => r.key === role)!;

  // lock page scroll / lenis
  useEffect(() => {
    const lenis = (window as unknown as { __lenis?: { stop: () => void; start: () => void } }).__lenis;
    lenis?.stop();
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      lenis?.start();
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  // entrance
  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(overlayRef.current, { opacity: 0 }, { opacity: 1, duration: 0.35, ease: "power2.out" });
      gsap.fromTo(
        panelRef.current,
        { y: 60, opacity: 0, scale: 0.96, rotateX: -8, transformPerspective: 1200 },
        { y: 0, opacity: 1, scale: 1, rotateX: 0, duration: 0.75, ease: "power4.out" },
      );
    });
    return () => ctx.revert();
  }, []);

  // field stagger on role change
  useLayoutEffect(() => {
    if (sent) return;
    const el = bodyRef.current;
    if (!el) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        el.querySelectorAll("[data-fg-field]"),
        { y: 22, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.55, ease: "power3.out", stagger: 0.045 },
      );
    }, el);
    el.scrollTop = 0;
    return () => ctx.revert();
  }, [role, sent]);

  const [consent, setConsent] = useState(false);

  const toggleTag = (v: string) =>
    setTags((t) => (t.includes(v) ? t.filter((x) => x !== v) : [...t, v]));

  const switchRole = (r: ForGoodRole) => {
    // Don't swap forms mid-send: the reply would land on the other role.
    if (r === role || sending) return;
    // "Application received" belongs to the role just sent; a new role
    // starts a fresh, empty form.
    setSent(false);
    setTags([]);
    setFile(null);
    setConsent(false);
    setRole(r);
  };

  const [sending, setSending] = useState(false);

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (sending) return;
    const formEl = e.currentTarget;
    const fields: Record<string, string> = { role: active.label, support: tags.join(", ") };
    new FormData(formEl).forEach((v, k) => {
      if (typeof v === "string" && k !== "consent" && k !== "website") fields[k] = v;
    });
    setSending(true);
    try {
      await sendEnquiry("forgood", fields, { honeypot: readHoneypot(formEl), file });
      setSent(true);
      toast.success("Application received. We'll be in touch soon.");
    } catch {
      enquiryFailedToast();
    } finally {
      setSending(false);
    }
  };

  const dismiss = () => {
    gsap.to(panelRef.current, { y: 40, opacity: 0, scale: 0.97, duration: 0.3, ease: "power2.in" });
    gsap.to(overlayRef.current, { opacity: 0, duration: 0.3, delay: 0.05, onComplete: onClose });
  };

  return (
    <div
      ref={overlayRef}
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
      onMouseDown={(e) => e.target === e.currentTarget && dismiss()}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={active.title}
        className="relative w-full max-w-3xl max-h-[92vh] overflow-hidden rounded-3xl bg-card shadow-2xl flex flex-col"
      >
        {/* header */}
        <div className="relative px-6 sm:px-8 pt-7 pb-5 border-b border-border bg-[color:var(--ink)] text-white overflow-hidden">
          <div
            aria-hidden
            className="pointer-events-none absolute -top-24 -right-16 w-72 h-72 rounded-full blur-3xl"
            style={{ background: "radial-gradient(circle, color-mix(in oklab, var(--performance) 45%, transparent), transparent 70%)" }}
          />
          <button
            type="button"
            onClick={dismiss}
            aria-label="Close"
            className="absolute top-5 right-5 w-9 h-9 rounded-full border border-white/25 grid place-items-center hover:bg-white/10 transition"
          >
            <X className="w-4 h-4" />
          </button>
          <p
            className="italic text-accent"
            style={{ fontFamily: "'Instrument Serif', serif", fontSize: "clamp(22px, 2vw, 30px)", lineHeight: 1 }}
          >
            Kinesphere for Good
          </p>
          <h2 className="mt-2 font-display text-3xl md:text-4xl font-semibold">{active.title}</h2>
          <p className="mt-1 text-sm text-white/70">{active.sub}</p>

          <div className="mt-5 inline-flex p-1 rounded-full bg-white/10 border border-white/15">
            {roles.map((r) => (
              <button
                key={r.key}
                type="button"
                onClick={() => switchRole(r.key)}
                className={cn(
                  "inline-flex items-center gap-2 h-10 px-4 rounded-full text-sm transition-colors",
                  r.key === role ? "bg-accent text-accent-foreground" : "text-white/75 hover:text-white",
                )}
              >
                <r.Icon className="w-4 h-4" />
                {r.label}
              </button>
            ))}
          </div>
        </div>

        {/* body */}
        {sent ? (
          <Success role={active.label} onClose={dismiss} />
        ) : (
          <form onSubmit={submit} className="relative flex-1 min-h-0 flex flex-col">
            <HoneypotField />
            {/* data-lenis-prevent: let the wheel scroll this panel natively
                instead of Lenis swallowing it while page scroll is paused. */}
            <div
              ref={bodyRef}
              data-lenis-prevent
              className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-6 sm:px-8 py-7"
            >
              <div className="grid sm:grid-cols-2 gap-5">
                {role === "athlete" && (
                  <>
                    <Field label="Full Name" required><TextInput name="name" required autoComplete="name" placeholder="Your full name" /></Field>
                    <Field label="Age" required><TextInput name="age" required type="number" min={5} max={90} placeholder="18" /></Field>
                    <Field label="Phone Number" required><TextInput name="phone" required type="tel" autoComplete="tel" placeholder="+91 ..." /></Field>
                    <Field label="Email Address" required><TextInput name="email" required type="email" autoComplete="email" placeholder="you@email.com" /></Field>
                    <Field label="Sport / Discipline" required><SelectInput name="sport" required placeholder="Select your sport" options={sports} /></Field>
                    <Field label="Current Level" required><SelectInput name="level" required placeholder="Select level" options={levels} /></Field>
                    <Field label="What support do you need?" full>
                      <Chips options={athleteSupport} selected={tags} toggle={toggleTag} />
                    </Field>
                    <Field label="Tell us your story" required full>
                      <textarea name="message" required rows={4} placeholder="Your journey, your goal, what's standing in the way." maxLength={2000} className={cn(inputCls, "h-auto py-3 resize-none")} />
                    </Field>
                    <Field label="Upload Profile / CV / Resume" full><FileDrop file={file} onFile={setFile} /></Field>
                    <Field label="Reference Link of Your Work"><TextInput name="link" type="url" placeholder="https://" /></Field>
                    <Field label="Social Media Links"><TextInput name="social" placeholder="Instagram, YouTube, ..." /></Field>
                  </>
                )}

                {role === "sponsor" && (
                  <>
                    <Field label="Full Name" required><TextInput name="name" required autoComplete="name" placeholder="Your full name" /></Field>
                    <Field label="Email Address" required><TextInput name="email" required type="email" autoComplete="email" placeholder="you@email.com" /></Field>
                    <Field label="Phone Number" required><TextInput name="phone" required type="tel" autoComplete="tel" placeholder="+91 ..." /></Field>
                    <Field label="Sponsor Type" required><SelectInput name="sponsorType" required placeholder="Select type" options={sponsorTypes} /></Field>
                    <Field label="Company / Organization (if applicable)" full><TextInput name="company" autoComplete="organization" placeholder="Organization name" /></Field>
                    <Field label="How would you like to support?" full>
                      <Chips options={sponsorSupport} selected={tags} toggle={toggleTag} />
                    </Field>
                    <Field label="Monthly Budget (INR)" required full><SelectInput name="budget" required placeholder="Select range" options={budgets} /></Field>
                    <Field label="Why do you want to sponsor?" full>
                      <textarea name="message" rows={4} placeholder="What drives you to support athletes?" maxLength={2000} className={cn(inputCls, "h-auto py-3 resize-none")} />
                    </Field>
                  </>
                )}

                {role === "volunteer" && (
                  <>
                    <Field label="Full Name" required><TextInput name="name" required autoComplete="name" placeholder="Your full name" /></Field>
                    <Field label="Email Address" required><TextInput name="email" required type="email" autoComplete="email" placeholder="you@email.com" /></Field>
                    <Field label="Phone Number" required><TextInput name="phone" required type="tel" autoComplete="tel" placeholder="+91 ..." /></Field>
                    <Field label="Current Profession" required><TextInput name="profession" required placeholder="What you do today" /></Field>
                    <Field label="Your Expertise" full>
                      <Chips options={expertise} selected={tags} toggle={toggleTag} />
                    </Field>
                    <Field label="Availability" required><SelectInput name="availability" required placeholder="Select availability" options={availability} /></Field>
                    <Field label="Hours per week you can contribute" required><SelectInput name="hours" required placeholder="Select hours" options={hours} /></Field>
                    <Field label="Why do you want to volunteer?" required full>
                      <textarea name="message" required rows={4} placeholder="Tell us what you'd like to bring to the movement." maxLength={2000} className={cn(inputCls, "h-auto py-3 resize-none")} />
                    </Field>
                    <Field label="Upload Profile / CV / Resume" full><FileDrop file={file} onFile={setFile} /></Field>
                    <Field label="Reference Link of Your Work"><TextInput name="link" type="url" placeholder="https://" /></Field>
                    <Field label="Social Media Links"><TextInput name="social" placeholder="LinkedIn, Instagram, ..." /></Field>
                  </>
                )}
                <div data-fg-field className="sm:col-span-2">
                  <ConsentCheck
                    checked={consent}
                    onChange={setConsent}
                    purpose="review this application and contact me about it"
                  />
                </div>
              </div>
            </div>

            <div className="px-6 sm:px-8 py-5 border-t border-border flex items-center justify-between gap-4">
              <p className="text-xs text-muted-foreground">
                <span className="hidden sm:inline">We reply to every application within 5 working days. </span>
                <a href="/privacy-policy" target="_blank" rel="noopener" className="underline underline-offset-2 hover:text-foreground">Privacy Policy</a>
              </p>
              <button
                type="submit"
                disabled={sending}
                aria-busy={sending}
                onMouseEnter={(e) => gsap.to(e.currentTarget, { scale: 1.03, duration: 0.25, ease: "power2.out" })}
                onMouseLeave={(e) => gsap.to(e.currentTarget, { scale: 1, duration: 0.25, ease: "power2.out" })}
                className="inline-flex items-center gap-2 h-12 px-7 rounded-full bg-accent text-accent-foreground font-medium disabled:opacity-80"
              >
                {sending ? (
                  <>
                    <span className="w-4 h-4 rounded-full border-2 border-accent-foreground/40 border-t-accent-foreground animate-spin" />
                    {file ? "Uploading" : "Sending"}
                  </>
                ) : (
                  <>
                    Submit Application <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

function Success({ role, onClose }: { role: string; onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo("[data-check]", { scale: 0, rotate: -45 }, { scale: 1, rotate: 0, duration: 0.9, ease: "elastic.out(1,0.5)" });
      gsap.fromTo("[data-sline]", { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, stagger: 0.1, delay: 0.15, ease: "power3.out" });
    }, ref);
    return () => ctx.revert();
  }, []);
  return (
    <div ref={ref} className="px-8 py-16 text-center">
      <div data-check className="mx-auto w-20 h-20 rounded-full bg-accent grid place-items-center">
        <Check className="w-10 h-10 text-accent-foreground" />
      </div>
      <h3 data-sline className="mt-7 font-display text-3xl font-semibold">Application received</h3>
      <p data-sline className="mt-3 text-muted-foreground max-w-md mx-auto">
        Thank you for applying as {role === "Athlete" ? "an" : "a"} {role.toLowerCase()}. Our team will review your details and get back to you shortly.
      </p>
      <button
        data-sline
        type="button"
        onClick={onClose}
        className="mt-8 inline-flex items-center gap-2 h-12 px-7 rounded-full bg-foreground text-background font-medium"
      >
        Done
      </button>
    </div>
  );
}
