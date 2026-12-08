"use client";
import { Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { Menu, X, ChevronDown, ArrowRight } from "lucide-react";
import gsap from "gsap";
import { cn } from "@/lib/utils";
import { physioServices, gymServices } from "@/lib/site-data";
import { useBooking } from "@/components/booking-modal";
import logoAsset from "@/assets/kinesphere-logo-blue.png";

const links = [
  { to: "/for-business", label: "For Business" },
  { to: "/for-good", label: "For Good" },
  { to: "/contact-us", label: "Contact" },
] as const;

export function Nav() {
  const [open, setOpen] = useState(false);
  const booking = useBooking();
  const [menuOpen, setMenuOpen] = useState(false);
  const [gymMenuOpen, setGymMenuOpen] = useState(false);
  const [mobileServices, setMobileServices] = useState(false);
  const [mobileGym, setMobileGym] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const pillRef = useRef<HTMLDivElement>(null);
  const dropRef = useRef<HTMLDivElement>(null);
  const gymDropRef = useRef<HTMLDivElement>(null);
  const closeTimer = useRef<number | null>(null);
  const gymCloseTimer = useRef<number | null>(null);

  /* scroll-triggered pill transition (always readable) */
  useEffect(() => {
    const el = pillRef.current;
    if (!el) return;
    let scrolled: boolean | null = null;
    const apply = (next: boolean) => {
      if (next === scrolled) return;
      scrolled = next;
      gsap.to(el, {
        backgroundColor: next
          ? "color-mix(in oklab, var(--background) 94%, transparent)"
          : "color-mix(in oklab, var(--background) 78%, transparent)",
        boxShadow: next
          ? "0 10px 30px -14px rgba(10,20,60,0.35)"
          : "0 4px 18px -12px rgba(10,20,60,0.25)",
        duration: 0.35,
        ease: "power2.inOut",
        overwrite: "auto",
      });
    };
    const onScroll = () => apply(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  /* dropdown enter / exit */
  useEffect(() => {
    const el = dropRef.current;
    if (!el) return;
    gsap.killTweensOf([el, el.querySelectorAll("[data-drop-item]")]);
    if (menuOpen) {
      gsap.set(el, { display: "block" });
      gsap.fromTo(
        el,
        { autoAlpha: 0, y: -10 },
        { autoAlpha: 1, y: 0, duration: 0.32, ease: "power3.out" },
      );
      gsap.fromTo(
        el.querySelectorAll("[data-drop-item]"),
        { autoAlpha: 0, y: 10 },
        { autoAlpha: 1, y: 0, duration: 0.35, stagger: 0.05, ease: "power3.out" },
      );
    } else {
      gsap.to(el, {
        autoAlpha: 0,
        y: -8,
        duration: 0.22,
        ease: "power2.inOut",
        onComplete: () => gsap.set(el, { display: "none" }),
      });
    }
  }, [menuOpen]);

  /* gym dropdown enter / exit */
  useEffect(() => {
    const el = gymDropRef.current;
    if (!el) return;
    gsap.killTweensOf([el, el.querySelectorAll("[data-drop-item]")]);
    if (gymMenuOpen) {
      gsap.set(el, { display: "block" });
      gsap.fromTo(
        el,
        { autoAlpha: 0, y: -10 },
        { autoAlpha: 1, y: 0, duration: 0.32, ease: "power3.out" },
      );
      gsap.fromTo(
        el.querySelectorAll("[data-drop-item]"),
        { autoAlpha: 0, y: 10 },
        { autoAlpha: 1, y: 0, duration: 0.35, stagger: 0.05, ease: "power3.out" },
      );
    } else {
      gsap.to(el, {
        autoAlpha: 0,
        y: -8,
        duration: 0.22,
        ease: "power2.inOut",
        onComplete: () => gsap.set(el, { display: "none" }),
      });
    }
  }, [gymMenuOpen]);

  useEffect(() => {
    if (!menuOpen && !gymMenuOpen) return;
    const onDown = (e: MouseEvent) => {
      if (!headerRef.current?.contains(e.target as Node)) {
        setMenuOpen(false);
        setGymMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [menuOpen, gymMenuOpen]);

  const openMenu = () => {
    if (closeTimer.current) window.clearTimeout(closeTimer.current);
    setMenuOpen(true);
    setGymMenuOpen(false);
  };
  const scheduleClose = () => {
    if (closeTimer.current) window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(() => setMenuOpen(false), 140);
  };
  const openGymMenu = () => {
    if (gymCloseTimer.current) window.clearTimeout(gymCloseTimer.current);
    setGymMenuOpen(true);
    setMenuOpen(false);
  };
  const scheduleGymClose = () => {
    if (gymCloseTimer.current) window.clearTimeout(gymCloseTimer.current);
    gymCloseTimer.current = window.setTimeout(() => setGymMenuOpen(false), 140);
  };

  return (
    <header ref={headerRef} className="fixed top-2.5 lg:top-3 left-0 right-0 z-50 px-3 lg:px-6 pointer-events-none">
      <div
        ref={pillRef}
        className="pointer-events-auto mx-auto w-full max-w-[980px] rounded-full border border-[color:var(--border)] backdrop-blur-xl"
        style={{
          backgroundColor: "color-mix(in oklab, var(--background) 78%, transparent)",
          WebkitBackdropFilter: "blur(20px)",
        }}
      >
      <nav className="flex items-center justify-between pl-4 pr-1.5 lg:pl-6 lg:pr-2 h-12 lg:h-14">
        <Link to="/" className="flex items-center gap-2 group overflow-hidden">
          <img
            src={logoAsset}
            alt="Kinesphere Physiotherapy"
            width={1200}
            height={196}
            className="h-7 lg:h-9 w-auto object-contain animate-logo-in"
          />
        </Link>

        <div className="hidden lg:flex self-stretch items-stretch gap-0.5">
          <div
            className="relative flex items-center"
            onMouseEnter={openMenu}
            onMouseLeave={scheduleClose}
          >
            <Link
              to="/physiotherapy"
              className="nav-link relative inline-flex items-center gap-1 rounded-full h-9 px-3.5 text-[13px] font-medium text-foreground/75 hover:text-foreground hover:bg-foreground/[0.07] transition-colors"
              activeProps={{ className: "is-active text-foreground" }}
            >
              Physiotherapy
              <ChevronDown
                className={cn(
                  "w-4 h-4 transition-transform duration-300",
                  menuOpen && "rotate-180",
                )}
              />
            </Link>

            <div
              ref={dropRef}
              className={cn(
                "pointer-events-none absolute left-1/2 -translate-x-1/2 top-full pt-3 w-[min(92vw,640px)]",
              )}
              style={{ display: "none", opacity: 0 }}
            >
              <div className={cn("rounded-2xl border border-border bg-background/98 backdrop-blur-xl shadow-2xl p-3 grid grid-cols-2 gap-1", menuOpen ? "pointer-events-auto" : "pointer-events-none")}>
                {physioServices.map((s) => (
                  <Link
                    key={s.slug}
                    data-drop-item
                    to={s.href}
                    onClick={() => setMenuOpen(false)}
                    className="group/item rounded-xl px-4 py-3 hover:bg-accent/10 transition-colors"
                  >
                    <span className="block text-sm font-semibold text-foreground group-hover/item:text-accent transition-colors">
                      {s.title}
                    </span>
                    <span className="mt-0.5 block text-xs text-muted-foreground leading-snug line-clamp-2">
                      {s.line}
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          </div>

          <div
            className="relative flex items-center"
            onMouseEnter={openGymMenu}
            onMouseLeave={scheduleGymClose}
          >
            <Link
              to="/gym"
              className="nav-link relative inline-flex items-center gap-1 rounded-full h-9 px-3.5 text-[13px] font-medium text-foreground/75 hover:text-foreground hover:bg-foreground/[0.07] transition-colors"
              activeProps={{ className: "is-active text-foreground" }}
            >
              Gym
              <ChevronDown
                className={cn(
                  "w-4 h-4 transition-transform duration-300",
                  gymMenuOpen && "rotate-180",
                )}
              />
            </Link>

            <div
              ref={gymDropRef}
              className={cn(
                "pointer-events-none absolute left-1/2 -translate-x-1/2 top-full pt-3 w-[min(92vw,560px)]",
              )}
              style={{ display: "none", opacity: 0 }}
            >
              <div className={cn("rounded-2xl border border-border bg-background/98 backdrop-blur-xl shadow-2xl p-3 grid grid-cols-1 gap-1", gymMenuOpen ? "pointer-events-auto" : "pointer-events-none")}>
                {gymServices.map((s) => (
                  <Link
                    key={s.slug}
                    data-drop-item
                    to={s.href}
                    onClick={() => setGymMenuOpen(false)}
                    className="group/item rounded-xl px-4 py-3 hover:bg-accent/10 transition-colors"
                  >
                    <span className="block text-sm font-semibold text-foreground group-hover/item:text-accent transition-colors">
                      {s.title}
                    </span>
                    <span className="mt-0.5 block text-xs text-muted-foreground leading-snug line-clamp-2">
                      {s.line}
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          </div>

          {links.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              className="nav-link relative inline-flex self-center items-center rounded-full h-9 px-3.5 text-[13px] font-medium text-foreground/75 hover:text-foreground hover:bg-foreground/[0.07] transition-colors"
              activeProps={{ className: "is-active text-foreground" }}
            >
              <span>{l.label}</span>
            </Link>
          ))}
        </div>

        <div className="hidden lg:block">
          <button
            onClick={() => booking.open()}
            className="group inline-flex items-center gap-1.5 px-5 h-10 rounded-full bg-foreground text-background text-[13px] font-medium hover:bg-accent hover:text-accent-foreground hover:shadow-[0_6px_18px_-6px_color-mix(in_oklab,var(--accent)_80%,transparent)] active:scale-[0.97] transition-all duration-200"
          >
            Book Appointment
            <ArrowRight className="w-3.5 h-3.5 -ml-0.5 transition-transform duration-200 group-hover:translate-x-0.5" />
          </button>
        </div>

        <button
          aria-label="Open menu"
          aria-expanded={open}
          className="lg:hidden w-10 h-10 grid place-items-center rounded-full bg-foreground text-background"
          onClick={() => setOpen((o) => !o)}
        >
          {open ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
        </button>
      </nav>
      </div>

      {open && (
        <div className="pointer-events-auto lg:hidden mx-auto mt-2 w-full max-w-[980px] rounded-3xl border border-border bg-background shadow-2xl max-h-[calc(100svh-5rem)] overflow-y-auto">
          <div className="flex flex-col px-6 py-6 gap-4">
            <button
              className="flex items-center justify-between text-base font-medium py-1 text-foreground"
              onClick={() => setMobileServices((v) => !v)}
            >
              Physiotherapy
              <ChevronDown
                className={cn(
                  "w-4 h-4 transition-transform duration-300",
                  mobileServices && "rotate-180",
                )}
              />
            </button>
            <div
              className="grid transition-all duration-300 ease-out"
              style={{
                gridTemplateRows: mobileServices ? "1fr" : "0fr",
                opacity: mobileServices ? 1 : 0,
              }}
            >
              <div className="overflow-hidden flex flex-col gap-3 pl-3 border-l border-border">
                {physioServices.map((s) => (
                  <Link
                    key={s.slug}
                    to={s.href}
                    onClick={() => setOpen(false)}
                    className="text-sm text-muted-foreground hover:text-accent transition-colors"
                  >
                    {s.title}
                  </Link>
                ))}
              </div>
            </div>
            <button
              className="flex items-center justify-between text-base font-medium py-1 text-foreground"
              onClick={() => setMobileGym((v) => !v)}
            >
              Gym
              <ChevronDown
                className={cn(
                  "w-4 h-4 transition-transform duration-300",
                  mobileGym && "rotate-180",
                )}
              />
            </button>
            <div
              className="grid transition-all duration-300 ease-out"
              style={{
                gridTemplateRows: mobileGym ? "1fr" : "0fr",
                opacity: mobileGym ? 1 : 0,
              }}
            >
              <div className="overflow-hidden flex flex-col gap-3 pl-3 border-l border-border">
                {gymServices.map((s) => (
                  <Link
                    key={s.slug}
                    to={s.href}
                    onClick={() => setOpen(false)}
                    className="text-sm text-muted-foreground hover:text-accent transition-colors"
                  >
                    {s.title}
                  </Link>
                ))}
              </div>
            </div>
            {links.map((l) => (
              <Link
                key={l.to}
                to={l.to}
                onClick={() => setOpen(false)}
                className="text-base font-medium py-1 text-foreground"
                activeProps={{ className: "text-accent" }}
              >
                {l.label}
              </Link>
            ))}
            <button
              onClick={() => {
                setOpen(false);
                booking.open();
              }}
              className="mt-2 inline-flex items-center justify-center h-12 rounded-full bg-foreground text-background text-sm font-medium"
            >
              Book Appointment
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
