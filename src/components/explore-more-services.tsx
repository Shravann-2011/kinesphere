"use client";
import { useNavigate } from "@tanstack/react-router";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  ArrowUpRight,
  Brain,
  Activity,
  Baby,
  HeartPulse,
  Accessibility,
  Bone,
  ChevronLeft,
  ChevronRight,
  Dumbbell,
  Target,
  Footprints,
} from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Draggable } from "gsap/Draggable";
import { gymServices, physioServices } from "@/lib/site-data";

if (typeof window !== "undefined") gsap.registerPlugin(ScrollTrigger, Draggable);

const ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  neuro: Brain,
  sports: Activity,
  pediatric: Baby,
  womens: HeartPulse,
  geriatric: Accessibility,
  ortho: Bone,
  "sport-specific": Footprints,
  strength: Dumbbell,
  lifestyle: Target,
};

const GYM_SLUGS = new Set(["sport-specific", "strength", "lifestyle"]);

const ALL_SERVICES = [...physioServices, ...gymServices].map((s) => ({
  slug: s.slug as string,
  href: s.href as string,
  title: s.title as string,
  line: s.line as string,
  kind: GYM_SLUGS.has(s.slug) ? "Gym & Training" : "Physiotherapy",
}));

export function ExploreMoreServices({ currentSlug }: { currentSlug: string }) {
  const rootRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const navigate = useNavigate();
  const items = ALL_SERVICES.filter((s) => s.slug !== currentSlug);
  const [active, setActive] = useState(Math.floor(items.length / 2));
  const activeRef = useRef(active);
  activeRef.current = active;

  const go = useCallback(
    (dir: number) =>
      setActive((i) => gsap.utils.clamp(0, items.length - 1, i + dir)),
    [items.length],
  );

  /* card layout — coverflow */
  useLayoutEffect(() => {
    const isMobile = window.innerWidth < 768;
    const spread = isMobile ? 150 : 300;
    cardRefs.current.forEach((card, i) => {
      if (!card) return;
      const offset = i - active;
      const abs = Math.abs(offset);
      gsap.to(card, {
        xPercent: -50,
        x: offset * spread,
        y: abs * (isMobile ? 10 : 18),
        scale: abs === 0 ? 1 : Math.max(0.72, 1 - abs * 0.12),
        rotateY: gsap.utils.clamp(-38, 38, -offset * 16),
        rotate: offset * 1.5,
        opacity: abs > 2.5 ? 0 : 1 - abs * 0.16,
        filter: abs === 0 ? "blur(0px)" : `blur(${Math.min(abs * 1.4, 4)}px)`,
        zIndex: 100 - abs,
        duration: 0.75,
        ease: "expo.out",
        overwrite: "auto",
      });
    });
  }, [active, items.length]);

  /* entrance + drag + keyboard */
  useLayoutEffect(() => {
    const root = rootRef.current;
    const stage = stageRef.current;
    if (!root || !stage) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        root.querySelectorAll("[data-ems-head]"),
        { autoAlpha: 0, y: 34 },
        {
          autoAlpha: 1,
          y: 0,
          duration: 0.8,
          ease: "power3.out",
          stagger: 0.1,
          scrollTrigger: { trigger: root, start: "top 85%", toggleActions: "play none none reverse" },
        },
      );
      gsap.fromTo(
        stage,
        { autoAlpha: 0, y: 70 },
        {
          autoAlpha: 1,
          y: 0,
          duration: 1,
          ease: "power3.out",
          scrollTrigger: { trigger: root, start: "top 78%", toggleActions: "play none none reverse" },
        },
      );
      const glow = root.querySelector("[data-ems-glow]");
      if (glow) {
        gsap.to(glow, {
          yPercent: -18,
          ease: "none",
          scrollTrigger: { trigger: root, start: "top bottom", end: "bottom top", scrub: 1 },
        });
      }
    }, root);

    const proxy = document.createElement("div");
    const drag = Draggable.create(proxy, {
      type: "x",
      trigger: stage,
      inertia: false,
      onDragStart() {
        gsap.set(proxy, { x: 0 });
      },
      onDrag() {
        const step = window.innerWidth < 768 ? 70 : 130;
        if (Math.abs(this.x) > step) {
          go(this.x < 0 ? 1 : -1);
          gsap.set(proxy, { x: 0 });
          this.update();
        }
      },
    })[0];

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    stage.addEventListener("keydown", onKey);

    const t = window.setTimeout(() => ScrollTrigger.refresh(), 300);
    return () => {
      window.clearTimeout(t);
      stage.removeEventListener("keydown", onKey);
      drag?.kill();
      ctx.revert();
    };
  }, [go]);

  /* wheel: horizontal intent only */
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    let lock = false;
    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      e.preventDefault();
      if (lock) return;
      lock = true;
      go(e.deltaX > 0 ? 1 : -1);
      window.setTimeout(() => (lock = false), 400);
    };
    stage.addEventListener("wheel", onWheel, { passive: false });
    return () => stage.removeEventListener("wheel", onWheel);
  }, [go]);

  return (
    <section ref={rootRef} className="relative overflow-hidden bg-background py-24 lg:py-32">
      <div
        data-ems-glow
        aria-hidden
        className="pointer-events-none absolute -top-32 left-1/2 -translate-x-1/2 w-[70vw] h-[70vw] max-w-[900px] max-h-[900px] rounded-full opacity-[0.14]"
        style={{ background: "radial-gradient(circle, var(--accent), transparent 65%)" }}
      />
      <div className="relative max-w-7xl mx-auto px-6 lg:px-10">
        <div className="text-center">
          <p
            data-ems-head
            className="italic text-accent"
            style={{ fontFamily: "'Instrument Serif', serif", fontSize: "clamp(26px, 2.4vw, 34px)" }}
          >
            Explore More Services
          </p>
          <h2
            data-ems-head
            className="mt-3 max-w-4xl mx-auto text-balance text-foreground"
            style={{
              fontFamily: "'Instrument Serif', serif",
              fontWeight: 400,
              fontSize: "clamp(40px, 6vw, 76px)",
              lineHeight: 1.05,
            }}
          >
            One team. Every kind of recovery.
          </h2>
          <p data-ems-head className="mt-4 text-sm text-muted-foreground">
            Drag, swipe or use the arrows to browse.
          </p>
        </div>
      </div>

      <div
        ref={stageRef}
        tabIndex={0}
        role="group"
        aria-label="More Kinesphere services"
        className="relative mt-14 h-[470px] sm:h-[510px] outline-none cursor-grab active:cursor-grabbing select-none"
        style={{ perspective: "1400px" }}
      >
        {items.map((s, i) => {
          const Icon = ICONS[s.slug] ?? Activity;
          const isActive = i === active;
          return (
            <div
              key={s.slug}
              ref={(el) => {
                cardRefs.current[i] = el;
              }}
              onClick={() => (isActive ? navigate({ to: s.href }) : setActive(i))}
              className="absolute left-1/2 top-1/2 -translate-y-1/2 w-[260px] sm:w-[300px] rounded-[28px] border border-border bg-card p-6 shadow-2xl will-change-transform"
              style={{ transformStyle: "preserve-3d", height: 410 }}
            >
              <div
                className="relative h-36 rounded-2xl overflow-hidden grid place-items-center"
                style={{
                  background:
                    "linear-gradient(150deg, color-mix(in oklab, var(--accent) 35%, transparent), color-mix(in oklab, var(--accent) 8%, transparent))",
                }}
              >
                <Icon className="w-12 h-12 text-accent" />
              </div>
              <span
                className={`mt-5 inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-medium uppercase tracking-[0.14em] ${
                  s.kind === "Gym & Training"
                    ? "border-accent/40 bg-accent/10 text-accent"
                    : "border-border text-muted-foreground"
                }`}
              >
                {s.kind}
              </span>
              <h3 className="mt-3 text-lg font-semibold text-foreground leading-snug">
                {s.title}
              </h3>
              <p className="mt-3 text-sm text-muted-foreground leading-relaxed line-clamp-2">
                {s.line}
              </p>
              <div className="absolute bottom-6 left-6 right-6 flex items-center justify-between">
                <span className="text-sm font-medium text-accent">
                  {isActive ? "Open page" : "View"}
                </span>
                <span className="grid place-items-center w-11 h-11 rounded-full bg-accent text-accent-foreground">
                  <ArrowUpRight className="w-5 h-5" />
                </span>
              </div>
            </div>
          );
        })}
      </div>

      <div className="relative mt-10 flex items-center justify-center gap-4">
        <button
          aria-label="Previous service"
          onClick={() => go(-1)}
          disabled={active === 0}
          className="grid place-items-center w-12 h-12 rounded-full border border-border text-foreground transition-colors hover:bg-accent hover:text-accent-foreground disabled:opacity-40"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <div className="flex items-center gap-2">
          {items.map((s, i) => (
            <button
              key={s.slug}
              aria-label={`Go to ${s.title}`}
              onClick={() => setActive(i)}
              className={`h-2 rounded-full transition-all duration-300 ${
                i === active ? "w-8 bg-accent" : "w-2 bg-border"
              }`}
            />
          ))}
        </div>
        <button
          aria-label="Next service"
          onClick={() => go(1)}
          disabled={active === items.length - 1}
          className="grid place-items-center w-12 h-12 rounded-full border border-border text-foreground transition-colors hover:bg-accent hover:text-accent-foreground disabled:opacity-40"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>
    </section>
  );
}
