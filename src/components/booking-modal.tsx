"use client";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import gsap from "gsap";
import { useRouterState } from "@tanstack/react-router";
import {
  X,
  CalendarDays,
  Clock,
  MapPin,
  Phone,
  Mail,
  User,
  ArrowRight,
  ArrowLeft,
  Check,
  ChevronLeft,
  ChevronRight,
  Building2,
  Home,
  Briefcase,
  Sparkles,
  Sunrise,
  Sun,
  Sunset,
  MessageCircle,
  Stethoscope,
  Dumbbell,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { ConsentCheck } from "@/components/consent-notice";
import { isLandingThemePath } from "@/lib/theme-scope";
import { enquiryFailedToast, readHoneypot, sendEnquiry } from "@/lib/enquiry";
import { HoneypotField } from "@/components/honeypot-field";

/* ------------------------------------------------------------------ data */

const ASSESSMENT = "Initial assessment";

const serviceGroups = [
  {
    group: "Physiotherapy",
    icon: Stethoscope,
    items: [
      "Sports Physiotherapy",
      "Orthopaedic Physiotherapy",
      "Neuro Physiotherapy",
      "Pediatric Physiotherapy",
      "Women's Health Physiotherapy",
      "Geriatric Physiotherapy",
      "Home Physiotherapy",
    ],
  },
  {
    group: "Gym & Training",
    icon: Dumbbell,
    items: ["Strength & Conditioning", "Sports Specific Training", "Lifestyle & Functional Training"],
  },
  {
    group: "Corporate",
    icon: Briefcase,
    items: ["Corporate Wellness Program", "On-Site Physiotherapy"],
  },
] as const;

type Loc = { name: string; addr: string; icon: typeof Building2 };
const centreLocations: Loc[] = [
  { name: "PSN Centre", addr: "Prestige Shantiniketan, Whitefield", icon: Building2 },
  { name: "Adram Centre", addr: "EPIP Zone, Whitefield · Pediatric focus", icon: Building2 },
  { name: "Home Visit", addr: "We come to you (East Bangalore)", icon: Home },
];
const workplace: Loc = { name: "Your workplace", addr: "We set up at your office", icon: Briefcase };

const timeGroups = [
  { label: "Morning", icon: Sunrise, slots: ["07:00 AM", "08:00 AM", "09:00 AM", "10:00 AM", "11:00 AM"] },
  { label: "Afternoon", icon: Sun, slots: ["12:00 PM", "02:00 PM", "03:00 PM"] },
  { label: "Evening", icon: Sunset, slots: ["04:00 PM", "05:00 PM", "06:00 PM", "07:00 PM"] },
];
const FLEXIBLE = "Any time, call me to fix it";

const PHONE_DISPLAY = "+91 90084 49909";
const PHONE_LINK = "tel:+919008449909";
const WHATSAPP_LINK = "https://wa.me/919008449909";

const STEPS = [
  { label: "Service", title: "What can we help with?" },
  { label: "Date & time", title: "When suits you?" },
  { label: "Your details", title: "Where can we reach you?" },
] as const;

function nextDays(count: number) {
  const out: { key: string; dow: string; day: string; mon: string }[] = [];
  const d = new Date();
  while (out.length < count) {
    d.setDate(d.getDate() + 1);
    out.push({
      key: d.toDateString(),
      dow: d.toLocaleDateString("en-US", { weekday: "short" }),
      day: String(d.getDate()),
      mon: d.toLocaleDateString("en-US", { month: "short" }),
    });
  }
  return out;
}

const tomorrowKey = () => {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return d.toDateString();
};

const shortDate = (key: string) =>
  key ? new Date(key).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" }) : "";

const fmtTime = (t: string) => (t === FLEXIBLE ? "Flexible" : t.replace(":00", "").replace(/^0/, ""));

const groupOf = (service: string) => serviceGroups.find((g) => (g.items as readonly string[]).includes(service));

/* --------------------------------------------------------------- context */

type BookingCtx = { open: (service?: string) => void; close: () => void };
const Ctx = createContext<BookingCtx>({ open: () => {}, close: () => {} });
export const useBooking = () => useContext(Ctx);

export function BookButton({
  className,
  service,
  children,
}: {
  className?: string;
  service?: string;
  children: ReactNode;
}) {
  const { open } = useBooking();
  return (
    <button type="button" onClick={() => open(service)} className={className}>
      {children}
    </button>
  );
}

export function BookingProvider({ children }: { children: ReactNode }) {
  const [mounted, setMounted] = useState(false);
  const [preset, setPreset] = useState<string | undefined>();

  const open = useCallback((service?: string) => {
    setPreset(service);
    setMounted(true);
  }, []);
  const close = useCallback(() => setMounted(false), []);

  const value = useMemo(() => ({ open, close }), [open, close]);

  return (
    <Ctx.Provider value={value}>
      {children}
      {mounted && <BookingModal presetService={preset} onClose={close} />}
    </Ctx.Provider>
  );
}

/* ----------------------------------------------------------------- modal */

type Errors = Partial<Record<"name" | "phone" | "email", string>>;

function validate(form: { name: string; phone: string; email: string }): Errors {
  const e: Errors = {};
  if (form.name.trim().length < 2) e.name = "Please tell us your name.";
  const digits = form.phone.replace(/\D/g, "");
  if (!digits) e.phone = "We need a number to confirm your slot.";
  else if (!/^[6-9]\d{9}$/.test(digits)) e.phone = "Enter a 10-digit mobile number.";
  if (form.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim()))
    e.email = "That email doesn't look right.";
  return e;
}

function BookingModal({ presetService, onClose }: { presetService?: string; onClose: () => void }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const themed = isLandingThemePath(pathname);

  const [step, setStep] = useState(1);
  const [maxStep, setMaxStep] = useState(1);
  const [service, setService] = useState(presetService ?? "");
  const [tab, setTab] = useState<string>(groupOf(presetService ?? "")?.group ?? "Physiotherapy");
  const [location, setLocation] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [showCal, setShowCal] = useState(false);
  const [form, setForm] = useState({ name: "", phone: "", email: "", notes: "" });
  const [contactBy, setContactBy] = useState<"Call" | "WhatsApp">("Call");
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [tried, setTried] = useState(false);
  const [done, setDone] = useState(false);
  const [sending, setSending] = useState(false);
  const [consent, setConsent] = useState(false);

  const overlayRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const locRef = useRef<HTMLDivElement>(null);
  const timeRef = useRef<HTMLDivElement>(null);
  const dirRef = useRef(1);

  const days = useMemo(() => nextDays(14), []);
  const errors = validate(form);
  const showErr = (k: keyof Errors) => (tried || touched[k]) && errors[k];

  const isCorporate = groupOf(service)?.group === "Corporate";
  const locations = isCorporate ? [workplace, ...centreLocations.slice(0, 2)] : centreLocations;

  /* lock page scroll + pause Lenis while open */
  useEffect(() => {
    const lenis = (window as unknown as { __lenis?: { stop: () => void; start: () => void } }).__lenis;
    lenis?.stop();
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
      lenis?.start();
    };
  }, []);

  /* enter animation */
  useLayoutEffect(() => {
    const mobile = window.matchMedia("(max-width: 639px)").matches;
    const ctx = gsap.context(() => {
      gsap.fromTo(overlayRef.current, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3, ease: "power2.out" });
      gsap.fromTo(
        panelRef.current,
        mobile ? { autoAlpha: 1, yPercent: 100 } : { autoAlpha: 0, y: 40, scale: 0.97 },
        mobile
          ? { yPercent: 0, duration: 0.5, ease: "power3.out" }
          : { autoAlpha: 1, y: 0, scale: 1, duration: 0.5, ease: "power3.out" },
      );
    });
    return () => ctx.revert();
  }, []);

  /* per-step content animation; focus the step title for screen readers/keyboard */
  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        bodyRef.current?.querySelectorAll("[data-anim]") ?? [],
        { autoAlpha: 0, x: 18 * dirRef.current },
        { autoAlpha: 1, x: 0, duration: 0.4, stagger: 0.035, ease: "power3.out" },
      );
    });
    bodyRef.current?.scrollTo({ top: 0 });
    titleRef.current?.focus({ preventScroll: true });
    return () => ctx.revert();
  }, [step, done]);

  const dismiss = useCallback(() => {
    const mobile = window.matchMedia("(max-width: 639px)").matches;
    gsap.to(
      panelRef.current,
      mobile
        ? { yPercent: 100, duration: 0.3, ease: "power2.in" }
        : { autoAlpha: 0, y: 24, scale: 0.97, duration: 0.25, ease: "power2.in" },
    );
    gsap.to(overlayRef.current, { autoAlpha: 0, duration: 0.3, ease: "power2.in", onComplete: onClose });
  }, [onClose]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && dismiss();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [dismiss]);

  const goTo = (n: number) => {
    dirRef.current = n > step ? 1 : -1;
    setStep(n);
    setMaxStep((m) => Math.max(m, n));
  };

  const reveal = (el: HTMLElement | null) => {
    // If the next question sits low in the panel, glide it up into view.
    window.setTimeout(() => {
      const body = bodyRef.current;
      if (!el || !body) return;
      const offset = el.getBoundingClientRect().top - body.getBoundingClientRect().top;
      if (offset > body.clientHeight * 0.55) {
        body.scrollTo({ top: body.scrollTop + offset - 16, behavior: "smooth" });
      }
    }, 60);
  };

  const pickService = (s: string) => {
    setService(s);
    if (s === "Home Physiotherapy") setLocation("Home Visit");
    else if (groupOf(s)?.group === "Corporate") setLocation((l) => (l === "Home Visit" ? "" : l));
    else if (location === workplace.name) setLocation("");
    if (!location) reveal(locRef.current);
  };

  const pickDate = (k: string) => {
    setDate(k);
    if (!time) reveal(timeRef.current);
  };

  const ready1 = Boolean(service && location);
  const ready2 = Boolean(date && time);
  const canContinue = step === 1 ? ready1 : step === 2 ? ready2 : true;
  const hint =
    step === 1
      ? !service
        ? "Choose a service to continue"
        : "Now pick a location"
      : !date
        ? "Pick a day to continue"
        : "Now pick a time";

  const submit = async (formEl: HTMLFormElement) => {
    if (sending) return;
    setTried(true);
    const e = validate(form);
    if (Object.keys(e).length) {
      const first = (["name", "phone", "email"] as const).find((k) => e[k]);
      bodyRef.current?.querySelector<HTMLInputElement>(`[name="${first}"]`)?.focus();
      return;
    }
    if (!consent) {
      bodyRef.current?.querySelector<HTMLInputElement>('input[name="consent"]')?.focus();
      return;
    }
    setSending(true);
    try {
      await sendEnquiry(
        "booking",
        {
          service,
          location,
          date: date
            ? new Date(date).toLocaleDateString("en-GB", {
                weekday: "short",
                day: "numeric",
                month: "short",
                year: "numeric",
              })
            : "",
          time: time === FLEXIBLE ? "Flexible: call to fix a time" : time,
          name: form.name,
          phone: form.phone.replace(/\s/g, ""),
          email: form.email,
          contactBy,
          notes: form.notes,
        },
        { honeypot: readHoneypot(formEl) },
      );
    } catch {
      enquiryFailedToast();
      return;
    } finally {
      setSending(false);
    }
    dirRef.current = 1;
    setDone(true);
  };

  const summary = [
    { icon: Sparkles, label: "Service", value: service },
    { icon: MapPin, label: "Location", value: location },
    { icon: CalendarDays, label: "Date", value: shortDate(date) },
    { icon: Clock, label: "Time", value: time ? fmtTime(time) : "" },
  ];

  return (
    <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center sm:p-6">
      <div ref={overlayRef} onClick={dismiss} className="absolute inset-0 bg-[color:var(--ink)]/70 backdrop-blur-sm" />

      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="booking-title"
        className={cn(
          themed && "landing-theme",
          "relative w-full sm:max-w-[960px] h-[94dvh] sm:h-[min(720px,90vh)] overflow-hidden rounded-t-[28px] sm:rounded-[28px] bg-card text-foreground shadow-2xl grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_300px]",
        )}
      >
        {/* ───────────── main column ───────────── */}
        <div className="flex flex-col min-h-0">
          {/* header */}
          <div className="relative px-5 sm:px-8 pt-3 sm:pt-7 pb-4 border-b border-border">
            <div className="sm:hidden mx-auto mb-3 h-1.5 w-10 rounded-full bg-border" aria-hidden />
            <button
              type="button"
              onClick={dismiss}
              aria-label="Close booking"
              className="absolute right-4 top-4 sm:right-6 sm:top-6 grid place-items-center w-9 h-9 rounded-full text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[color:var(--trial-heading,var(--accent))]">
              Book an appointment
            </p>
            <h2
              id="booking-title"
              ref={titleRef}
              tabIndex={-1}
              className="mt-1.5 pr-10 font-display text-2xl sm:text-3xl font-semibold leading-tight outline-none"
            >
              {done ? "Request sent." : STEPS[step - 1].title}
            </h2>

            {!done && (
              <ol className="mt-4 grid grid-cols-3 gap-2" aria-label="Booking steps">
                {STEPS.map((s, i) => {
                  const n = i + 1;
                  const complete = n < step || (n <= maxStep && n !== step);
                  const reachable = n <= maxStep && n !== step;
                  return (
                    <li key={s.label}>
                      <button
                        type="button"
                        disabled={!reachable}
                        onClick={() => goTo(n)}
                        aria-current={n === step ? "step" : undefined}
                        className="group w-full text-left disabled:cursor-default"
                      >
                        <span className="block h-1 rounded-full bg-secondary overflow-hidden">
                          <span
                            className="block h-full rounded-full bg-[color:var(--clinical)] transition-transform duration-500 origin-left"
                            style={{ transform: `scaleX(${n <= step ? 1 : 0})` }}
                          />
                        </span>
                        <span
                          className={cn(
                            "mt-2 flex items-center gap-1.5 text-xs sm:text-[13px] font-medium",
                            n === step ? "text-foreground" : "text-muted-foreground",
                            reachable && "group-hover:text-foreground",
                          )}
                        >
                          {complete ? (
                            <Check className="w-3.5 h-3.5 text-[color:var(--clinical)]" />
                          ) : (
                            <span className="tabular-nums">{n}.</span>
                          )}
                          {s.label}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ol>
            )}
          </div>

          {/* body */}
          <div ref={bodyRef} className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-5 sm:px-8 py-6" data-lenis-prevent>
            {done ? (
              <Confirmation
                name={form.name}
                phone={form.phone}
                contactBy={contactBy}
                rows={summary}
              />
            ) : step === 1 ? (
              <>
                {/* not sure */}
                <button
                  data-anim
                  type="button"
                  role="radio"
                  aria-checked={service === ASSESSMENT}
                  onClick={() => pickService(ASSESSMENT)}
                  className={cn(
                    "w-full flex items-center gap-4 rounded-2xl border p-4 text-left transition-all",
                    service === ASSESSMENT
                      ? "border-[color:var(--clinical)] bg-[color:var(--clinical)]/[0.06] ring-1 ring-[color:var(--clinical)]"
                      : "border-dashed border-border hover:border-[color:var(--clinical)]/60",
                  )}
                >
                  <span className="grid place-items-center w-10 h-10 shrink-0 rounded-xl bg-[color:var(--accent)]/12 text-[color:var(--trial-heading,var(--accent))]">
                    <Sparkles className="w-5 h-5" />
                  </span>
                  <span className="flex-1">
                    <span className="block font-semibold">Not sure? Start with an assessment</span>
                    <span className="block text-sm text-muted-foreground">
                      A physio checks you over and recommends the right plan.
                    </span>
                  </span>
                  <Radio on={service === ASSESSMENT} />
                </button>

                {/* category tabs */}
                <div data-anim className="mt-6 flex gap-1 rounded-full bg-secondary p-1 overflow-x-auto [scrollbar-width:none]" role="tablist">
                  {serviceGroups.map((g) => (
                    <button
                      key={g.group}
                      type="button"
                      role="tab"
                      aria-selected={tab === g.group}
                      onClick={() => setTab(g.group)}
                      className={cn(
                        "flex-1 shrink-0 inline-flex items-center justify-center gap-1.5 h-9 px-3 rounded-full text-sm font-medium whitespace-nowrap transition-all",
                        tab === g.group ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground",
                      )}
                    >
                      <g.icon className="w-4 h-4" />
                      {g.group}
                      {groupOf(service)?.group === g.group && tab !== g.group && (
                        <span className="w-1.5 h-1.5 rounded-full bg-[color:var(--accent)]" />
                      )}
                    </button>
                  ))}
                </div>

                <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2" role="radiogroup" aria-label="Service">
                  {serviceGroups
                    .find((g) => g.group === tab)!
                    .items.map((s) => (
                      <Choice key={s} data-anim on={service === s} onClick={() => pickService(s)}>
                        {s.replace(" Physiotherapy", "")}
                        {s.endsWith(" Physiotherapy") && (
                          <span className="text-muted-foreground font-normal"> physio</span>
                        )}
                      </Choice>
                    ))}
                </div>

                {/* location */}
                <div ref={locRef} className="mt-8 scroll-mt-4">
                  <Label icon={<MapPin className="w-4 h-4" />}>Where would you like to come in?</Label>
                  <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2" role="radiogroup" aria-label="Location">
                    {locations.map((l) => {
                      const on = location === l.name;
                      const kids = l.name === "Adram Centre" && service === "Pediatric Physiotherapy";
                      return (
                        <button
                          key={l.name}
                          data-anim
                          type="button"
                          role="radio"
                          aria-checked={on}
                          onClick={() => setLocation(l.name)}
                          className={cn(
                            "flex items-start gap-3 rounded-2xl border p-3.5 text-left transition-all",
                            on
                              ? "border-[color:var(--clinical)] bg-[color:var(--clinical)]/[0.06] ring-1 ring-[color:var(--clinical)]"
                              : "border-border hover:border-[color:var(--clinical)]/50 hover:bg-secondary/50",
                          )}
                        >
                          <span
                            className={cn(
                              "grid place-items-center w-9 h-9 shrink-0 rounded-xl transition-colors",
                              on ? "bg-[color:var(--clinical)] text-white" : "bg-secondary text-[color:var(--clinical)]",
                            )}
                          >
                            <l.icon className="w-4 h-4" />
                          </span>
                          <span className="flex-1 min-w-0">
                            <span className="flex flex-wrap items-center gap-x-2 font-semibold text-[15px]">
                              {l.name}
                              {kids && (
                                <span className="rounded-full bg-[color:var(--accent)]/12 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[color:var(--trial-heading,var(--accent))]">
                                  Best for kids
                                </span>
                              )}
                            </span>
                            <span className="block mt-0.5 text-xs leading-snug text-muted-foreground">{l.addr}</span>
                          </span>
                          <Radio on={on} />
                        </button>
                      );
                    })}
                  </div>
                </div>
              </>
            ) : step === 2 ? (
              <>
                <div className="flex items-center justify-between gap-3">
                  <Label icon={<CalendarDays className="w-4 h-4" />}>Pick a day</Label>
                  <button
                    data-anim
                    type="button"
                    onClick={() => setShowCal((s) => !s)}
                    className="text-sm font-medium text-[color:var(--clinical)] hover:underline underline-offset-4"
                  >
                    {showCal ? "Hide calendar" : "Later date?"}
                  </button>
                </div>
                <div
                  data-anim
                  className="mt-3 -mx-5 sm:mx-0 px-5 sm:px-0 scroll-px-5 sm:scroll-px-0 flex gap-2 overflow-x-auto pb-2 snap-x [scrollbar-width:none]"
                  role="radiogroup"
                  aria-label="Date"
                >
                  {days.map((d) => {
                    const on = date === d.key;
                    return (
                      <button
                        key={d.key}
                        type="button"
                        role="radio"
                        aria-checked={on}
                        onClick={() => pickDate(d.key)}
                        className={cn(
                          "snap-start shrink-0 w-[74px] rounded-2xl border py-2.5 text-center transition-all",
                          on
                            ? "border-[color:var(--clinical)] bg-[color:var(--clinical)] text-white shadow-md"
                            : "border-border hover:border-[color:var(--clinical)]/50",
                        )}
                      >
                        <div className={cn("text-[11px] font-medium", on ? "text-white/80" : "text-muted-foreground")}>
                          {d.key === tomorrowKey() ? "Tmrw" : d.dow}
                        </div>
                        <div className="font-display text-2xl font-semibold leading-tight">{d.day}</div>
                        <div className={cn("text-[11px]", on ? "text-white/80" : "text-muted-foreground")}>{d.mon}</div>
                      </button>
                    );
                  })}
                </div>

                {showCal && (
                  <MiniCalendar
                    value={date}
                    onSelect={(k) => {
                      pickDate(k);
                      setShowCal(false);
                    }}
                  />
                )}

                {date && !days.some((d) => d.key === date) && (
                  <div className="mt-2 inline-flex items-center gap-2 rounded-full bg-[color:var(--clinical)]/10 px-3.5 py-1.5 text-xs font-semibold text-[color:var(--clinical)]">
                    <Check className="w-3.5 h-3.5" />
                    {new Date(date).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" })}
                  </div>
                )}

                <div ref={timeRef} className="mt-7 scroll-mt-4">
                  <Label icon={<Clock className="w-4 h-4" />}>Pick a time</Label>
                  <div className="mt-3 space-y-4" role="radiogroup" aria-label="Time">
                    {timeGroups.map((g) => (
                      <div key={g.label} data-anim>
                        <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                          <g.icon className="w-3.5 h-3.5" /> {g.label}
                        </div>
                        <div className="mt-2 flex flex-wrap gap-2">
                          {g.slots.map((t) => (
                            <Chip key={t} on={time === t} onClick={() => setTime(t)}>
                              {fmtTime(t)}
                            </Chip>
                          ))}
                        </div>
                      </div>
                    ))}
                    <div data-anim>
                      <Chip on={time === FLEXIBLE} onClick={() => setTime(FLEXIBLE)}>
                        I'm flexible, call me to fix a time
                      </Chip>
                    </div>
                  </div>
                </div>
              </>
            ) : (
              <form
                id="booking-details"
                noValidate
                onSubmit={(e) => {
                  e.preventDefault();
                  void submit(e.currentTarget);
                }}
                className="relative grid gap-5"
              >
                <HoneypotField />
                <Field
                  name="name"
                  label="Full name"
                  icon={<User className="w-4 h-4" />}
                  autoComplete="name"
                  placeholder="e.g. Priya Sharma"
                  maxLength={80}
                  value={form.name}
                  error={showErr("name")}
                  onBlur={() => setTouched((t) => ({ ...t, name: true }))}
                  onChange={(v) => setForm((f) => ({ ...f, name: v }))}
                />
                <Field
                  name="phone"
                  label="Mobile number"
                  icon={<Phone className="w-4 h-4" />}
                  type="tel"
                  inputMode="numeric"
                  autoComplete="tel-national"
                  prefix="+91"
                  placeholder="98765 43210"
                  maxLength={11}
                  value={form.phone}
                  error={showErr("phone")}
                  onBlur={() => setTouched((t) => ({ ...t, phone: true }))}
                  onChange={(v) => {
                    const d = v.replace(/\D/g, "").replace(/^91(?=\d{10}$)/, "").slice(0, 10);
                    setForm((f) => ({ ...f, phone: d.length > 5 ? `${d.slice(0, 5)} ${d.slice(5)}` : d }));
                  }}
                />

                <div data-anim>
                  <div className="text-sm font-semibold">How should we confirm?</div>
                  <div className="mt-2 grid grid-cols-2 gap-2" role="radiogroup" aria-label="Confirm by">
                    {(
                      [
                        { v: "Call", icon: Phone },
                        { v: "WhatsApp", icon: MessageCircle },
                      ] as const
                    ).map(({ v, icon: Icon }) => (
                      <button
                        key={v}
                        type="button"
                        role="radio"
                        aria-checked={contactBy === v}
                        onClick={() => setContactBy(v)}
                        className={cn(
                          "inline-flex items-center justify-center gap-2 h-11 rounded-xl border text-sm font-medium transition-all",
                          contactBy === v
                            ? "border-[color:var(--clinical)] bg-[color:var(--clinical)]/[0.06] text-[color:var(--clinical)] ring-1 ring-[color:var(--clinical)]"
                            : "border-border text-muted-foreground hover:text-foreground",
                        )}
                      >
                        <Icon className="w-4 h-4" /> {v}
                      </button>
                    ))}
                  </div>
                </div>

                <Field
                  name="email"
                  label="Email"
                  optional
                  icon={<Mail className="w-4 h-4" />}
                  type="email"
                  autoComplete="email"
                  placeholder="For your confirmation email"
                  maxLength={120}
                  value={form.email}
                  error={showErr("email")}
                  onBlur={() => setTouched((t) => ({ ...t, email: true }))}
                  onChange={(v) => setForm((f) => ({ ...f, email: v }))}
                />
                <div data-anim>
                  <label htmlFor="booking-notes" className="text-sm font-semibold">
                    Anything we should know? <span className="font-normal text-muted-foreground">(optional)</span>
                  </label>
                  <textarea
                    id="booking-notes"
                    rows={3}
                    maxLength={500}
                    value={form.notes}
                    onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
                    placeholder="e.g. knee pain for 3 weeks, recent surgery, booking for my child"
                    className="mt-2 w-full rounded-xl border border-border bg-card px-4 py-3 text-[15px] outline-none placeholder:text-muted-foreground/70 focus:border-[color:var(--clinical)] focus:ring-4 focus:ring-[color:var(--clinical)]/10 transition"
                  />
                </div>
                <div data-anim className="grid gap-3">
                  <p className="text-xs text-muted-foreground">
                    Please don't share reports or detailed medical history here; your physio will ask at
                    your assessment.
                  </p>
                  <ConsentCheck
                    checked={consent}
                    onChange={setConsent}
                    error={tried && !consent}
                    purpose="arrange and confirm this appointment"
                  />
                </div>
              </form>
            )}
          </div>

          {/* footer */}
          <div className="border-t border-border bg-card px-5 sm:px-8 py-3.5 pb-[max(0.875rem,env(safe-area-inset-bottom))]">
            {!done && step > 1 && (
              <p className="lg:hidden mb-2.5 truncate text-xs text-muted-foreground">
                {[service, location, shortDate(date), time && fmtTime(time)]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
            )}
            <div className="flex items-center justify-between gap-3">
              {done ? (
                <>
                  <span className="text-sm text-muted-foreground">Questions? {PHONE_DISPLAY}</span>
                  <button
                    type="button"
                    onClick={dismiss}
                    className="h-12 px-7 rounded-full bg-[color:var(--clinical)] text-white font-semibold hover:opacity-90 transition"
                  >
                    Done
                  </button>
                </>
              ) : (
                <>
                  {step > 1 ? (
                    <button
                      type="button"
                      onClick={() => goTo(step - 1)}
                      className="inline-flex items-center gap-1.5 h-12 px-2 -ml-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
                    >
                      <ArrowLeft className="w-4 h-4" /> Back
                    </button>
                  ) : (
                    <span className="text-xs sm:text-sm text-muted-foreground" aria-live="polite">
                      {canContinue ? "Looks good." : hint}
                    </span>
                  )}
                  {step === 3 ? (
                    <button
                      key="submit"
                      type="submit"
                      form="booking-details"
                      disabled={sending}
                      aria-busy={sending}
                      className="inline-flex items-center gap-2 h-12 px-6 sm:px-7 rounded-full bg-[color:var(--accent)] text-white font-semibold transition-all hover:-translate-y-0.5 hover:shadow-lg disabled:opacity-80 disabled:hover:translate-y-0 disabled:hover:shadow-none"
                    >
                      {sending ? (
                        <>
                          <span className="w-4 h-4 rounded-full border-2 border-white/40 border-t-white animate-spin" />
                          Sending
                        </>
                      ) : (
                        "Request appointment"
                      )}
                    </button>
                  ) : (
                    <button
                      key="continue"
                      type="button"
                      disabled={!canContinue}
                      onClick={() => goTo(step + 1)}
                      title={canContinue ? undefined : hint}
                      className={cn(
                        "inline-flex items-center gap-2 h-12 px-6 sm:px-7 rounded-full font-semibold transition-all",
                        canContinue
                          ? "bg-[color:var(--accent)] text-white hover:-translate-y-0.5 hover:shadow-lg"
                          : "bg-secondary text-muted-foreground cursor-not-allowed",
                      )}
                    >
                      Continue <ArrowRight className="w-4 h-4" />
                    </button>
                  )}
                </>
              )}
            </div>
            {!done && step === 2 && !canContinue && (
              <p className="mt-2 text-right text-xs text-muted-foreground" aria-live="polite">
                {hint}
              </p>
            )}
          </div>
        </div>

        {/* ───────────── summary column (desktop) ───────────── */}
        <aside className="hidden lg:flex flex-col bg-secondary/60 border-l border-border p-7">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">Your booking</p>
          <ul className="mt-5 space-y-4">
            {summary.map((r) => (
              <li key={r.label} className="flex gap-3">
                <span
                  className={cn(
                    "grid place-items-center w-8 h-8 shrink-0 rounded-lg transition-colors",
                    r.value ? "bg-[color:var(--clinical)] text-white" : "bg-card text-muted-foreground border border-border",
                  )}
                >
                  <r.icon className="w-4 h-4" />
                </span>
                <span className="min-w-0">
                  <span className="block text-[11px] uppercase tracking-wider text-muted-foreground">{r.label}</span>
                  <span className={cn("block text-sm leading-snug", r.value ? "font-medium" : "text-muted-foreground/70")}>
                    {r.value || "Not chosen yet"}
                  </span>
                </span>
              </li>
            ))}
          </ul>

          <div className="mt-auto rounded-2xl bg-card border border-border p-4">
            <p className="text-sm font-semibold">Rather talk to someone?</p>
            <p className="mt-1 text-xs text-muted-foreground">Open all 7 days, 7 AM to 8 PM</p>
            <div className="mt-3 grid gap-2">
              <a
                href={PHONE_LINK}
                className="inline-flex items-center gap-2 text-sm font-medium text-[color:var(--clinical)] hover:underline underline-offset-4"
              >
                <Phone className="w-4 h-4" /> {PHONE_DISPLAY}
              </a>
              <a
                href={WHATSAPP_LINK}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 text-sm font-medium text-[color:var(--clinical)] hover:underline underline-offset-4"
              >
                <MessageCircle className="w-4 h-4" /> Chat on WhatsApp
              </a>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ bits */

function Label({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <div data-anim className="flex items-center gap-2">
      <span className="text-[color:var(--clinical)]">{icon}</span>
      <span className="text-[15px] font-semibold text-foreground">{children}</span>
    </div>
  );
}

function Radio({ on }: { on: boolean }) {
  return (
    <span
      aria-hidden
      className={cn(
        "grid place-items-center w-5 h-5 shrink-0 rounded-full border-2 transition-colors",
        on ? "border-[color:var(--clinical)] bg-[color:var(--clinical)]" : "border-border",
      )}
    >
      {on && <Check className="w-3 h-3 text-white" strokeWidth={3} />}
    </span>
  );
}

function Choice({
  on,
  onClick,
  children,
  ...rest
}: {
  on: boolean;
  onClick: () => void;
  children: ReactNode;
  "data-anim"?: boolean;
}) {
  return (
    <button
      {...rest}
      type="button"
      role="radio"
      aria-checked={on}
      onClick={onClick}
      className={cn(
        "flex items-center justify-between gap-3 rounded-xl border px-4 h-12 text-left text-[15px] font-medium transition-all",
        on
          ? "border-[color:var(--clinical)] bg-[color:var(--clinical)]/[0.06] ring-1 ring-[color:var(--clinical)]"
          : "border-border hover:border-[color:var(--clinical)]/50 hover:bg-secondary/50",
      )}
    >
      <span className="truncate">{children}</span>
      <Radio on={on} />
    </button>
  );
}

function Chip({ on, onClick, children }: { on: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={on}
      onClick={onClick}
      className={cn(
        "h-10 px-4 rounded-full border text-sm transition-all",
        on
          ? "border-[color:var(--clinical)] bg-[color:var(--clinical)] text-white font-semibold shadow-sm"
          : "border-border hover:border-[color:var(--clinical)]/50 hover:bg-secondary/50",
      )}
    >
      {children}
    </button>
  );
}

/* ------------------------------------------------------------- calendar */

const DOW = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

function MiniCalendar({ value, onSelect }: { value: string; onSelect: (key: string) => void }) {
  const today = useMemo(() => {
    const t = new Date();
    t.setHours(0, 0, 0, 0);
    return t;
  }, []);
  const initial = value ? new Date(value) : today;
  const [cursor, setCursor] = useState(new Date(initial.getFullYear(), initial.getMonth(), 1));
  const wrapRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        wrapRef.current,
        { autoAlpha: 0, y: -10, height: 0 },
        { autoAlpha: 1, y: 0, height: "auto", duration: 0.4, ease: "power3.out" },
      );
    });
    return () => ctx.revert();
  }, []);

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        gridRef.current?.children ?? [],
        { autoAlpha: 0, scale: 0.85 },
        { autoAlpha: 1, scale: 1, duration: 0.3, ease: "power2.out", stagger: { each: 0.006, from: "start" } },
      );
    });
    return () => ctx.revert();
  }, [cursor]);

  const cells = useMemo(() => {
    const first = new Date(cursor.getFullYear(), cursor.getMonth(), 1);
    const daysInMonth = new Date(cursor.getFullYear(), cursor.getMonth() + 1, 0).getDate();
    const out: (Date | null)[] = Array.from({ length: first.getDay() }, () => null);
    for (let i = 1; i <= daysInMonth; i++) out.push(new Date(cursor.getFullYear(), cursor.getMonth(), i));
    return out;
  }, [cursor]);

  const maxMonth = new Date(today.getFullYear(), today.getMonth() + 6, 1);
  const canPrev = cursor > new Date(today.getFullYear(), today.getMonth(), 1);
  const canNext = cursor < maxMonth;
  const shift = (n: number) => setCursor((c) => new Date(c.getFullYear(), c.getMonth() + n, 1));

  return (
    <div ref={wrapRef} className="mt-3 overflow-hidden">
      <div className="rounded-2xl border border-border bg-card p-4 max-w-sm">
        <div className="flex items-center justify-between">
          <button
            type="button"
            disabled={!canPrev}
            onClick={() => shift(-1)}
            className="rounded-full p-2 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground disabled:opacity-30 disabled:hover:bg-transparent"
            aria-label="Previous month"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <div className="font-display text-base font-semibold">
            {cursor.toLocaleDateString("en-US", { month: "long", year: "numeric" })}
          </div>
          <button
            type="button"
            disabled={!canNext}
            onClick={() => shift(1)}
            className="rounded-full p-2 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground disabled:opacity-30 disabled:hover:bg-transparent"
            aria-label="Next month"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="mt-3 grid grid-cols-7 gap-1 text-center text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
          {DOW.map((d) => (
            <div key={d} className="py-1">
              {d}
            </div>
          ))}
        </div>

        <div ref={gridRef} className="mt-1 grid grid-cols-7 gap-1">
          {cells.map((d, i) => {
            if (!d) return <div key={`e${i}`} />;
            const key = d.toDateString();
            const disabled = d <= today;
            const selected = key === value;
            return (
              <button
                key={key}
                type="button"
                disabled={disabled}
                onClick={() => onSelect(key)}
                className={cn(
                  "aspect-square rounded-xl text-sm transition-all duration-200",
                  disabled
                    ? "text-muted-foreground/35 cursor-not-allowed"
                    : "hover:bg-[color:var(--clinical)]/10",
                  selected && "bg-[color:var(--clinical)] text-white font-bold shadow-md hover:bg-[color:var(--clinical)]",
                )}
              >
                {d.getDate()}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function Field({
  name,
  label,
  icon,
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
  icon: ReactNode;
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
  const id = `booking-${name}`;
  return (
    <div data-anim>
      <label htmlFor={id} className="flex items-center gap-2 text-sm font-semibold">
        <span className="text-[color:var(--clinical)]">{icon}</span>
        {label}
        {optional && <span className="font-normal text-muted-foreground">(optional)</span>}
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
      {error && (
        <p id={`${id}-err`} className="mt-1.5 text-xs font-medium text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}

function Confirmation({
  name,
  phone,
  contactBy,
  rows,
}: {
  name: string;
  phone: string;
  contactBy: "Call" | "WhatsApp";
  rows: { icon: typeof Sparkles; label: string; value: string }[];
}) {
  const ring = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ring.current,
        { scale: 0.4, autoAlpha: 0 },
        { scale: 1, autoAlpha: 1, duration: 0.7, ease: "elastic.out(1,0.55)" },
      );
    });
    return () => ctx.revert();
  }, []);

  const first = name.trim().split(" ")[0];
  return (
    <div className="text-center py-2 sm:py-6">
      <div
        ref={ring}
        className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-[color:var(--accent)]/12 text-[color:var(--trial-heading,var(--accent))]"
      >
        <Check className="w-9 h-9" strokeWidth={2.5} />
      </div>
      <h3 data-anim className="mt-6 font-display text-2xl font-semibold">
        Thanks{first ? `, ${first}` : ""}. Request received.
      </h3>
      <p data-anim className="mt-2 text-sm text-muted-foreground max-w-sm mx-auto">
        We'll {contactBy === "WhatsApp" ? "message you on WhatsApp" : "call you"} at +91 {phone} within working hours to
        confirm your slot.
      </p>
      <ul data-anim className="mt-6 mx-auto max-w-sm grid gap-3 text-left rounded-2xl border border-border p-5">
        {rows.map((r) => (
          <li key={r.label} className="flex items-center gap-3 text-sm">
            <r.icon className="w-4 h-4 shrink-0 text-[color:var(--clinical)]" />
            <span className="text-muted-foreground w-16 shrink-0">{r.label}</span>
            <span className="font-medium">{r.value}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
