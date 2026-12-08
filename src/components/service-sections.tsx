"use client";
/* Shared sections for every service page (physio + gym). One source, so a fix
   lands on all nine pages at once. */
import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  motion,
  useInView,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { servicePhotos } from "@/lib/service-photos";

const EASE = [0.22, 1, 0.36, 1] as const;

/* ───────── "Why … happens" pills ─────────
   Everything stays in place: pills fade up into position once, then a soft
   spotlight walks through them one at a time. Hovering a pill takes over. */
export function SymptomPills({ label, items }: { label: string; items: readonly string[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { margin: "-80px" });
  const reduced = useReducedMotion();
  const [spot, setSpot] = useState(0);
  const [hovering, setHovering] = useState(false);

  useEffect(() => {
    if (!inView || hovering || reduced) return;
    const id = window.setInterval(() => setSpot((i) => (i + 1) % items.length), 1700);
    return () => window.clearInterval(id);
  }, [inView, hovering, reduced, items.length]);

  return (
    <div ref={ref}>
      <div className="text-xs uppercase tracking-[0.25em] text-muted-foreground mb-6">{label}</div>
      <div className="flex flex-wrap gap-3" onMouseLeave={() => setHovering(false)}>
        {items.map((s, i) => {
          const on = i === spot;
          return (
            <motion.span
              key={s}
              initial={{ opacity: 0, scale: 0.94 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.5, delay: i * 0.07, ease: EASE }}
              onMouseEnter={() => {
                setHovering(true);
                setSpot(i);
              }}
              className="relative inline-flex items-center gap-2.5 rounded-full border px-5 py-2.5 text-[15px] font-medium transition-colors duration-500"
              style={{
                borderColor: on ? "var(--accent)" : "var(--border)",
                background: on
                  ? "color-mix(in oklab, var(--accent) 9%, var(--card))"
                  : "var(--card)",
                boxShadow: on
                  ? "0 6px 20px -10px color-mix(in oklab, var(--accent) 60%, transparent)"
                  : "0 1px 2px rgba(0,0,0,0.04)",
              }}
            >
              <span className="relative grid place-items-center w-2 h-2">
                {on && (
                  <span className="absolute inset-0 rounded-full bg-accent/50 animate-ping motion-reduce:hidden" />
                )}
                <span
                  className="relative w-2 h-2 rounded-full transition-colors duration-500"
                  style={{
                    background: on
                      ? "var(--accent)"
                      : "color-mix(in oklab, var(--muted-foreground) 45%, transparent)",
                  }}
                />
              </span>
              {s}
            </motion.span>
          );
        })}
      </div>
    </div>
  );
}

/* ───────── "Injuries / conditions we treat" list ───────── */
export function ConditionsList({ label, items }: { label: string; items: readonly string[] }) {
  return (
    <div>
      <div className="text-xs uppercase tracking-[0.25em] text-muted-foreground mb-6">{label}</div>
      <ul className="divide-y divide-border border-y border-border">
        {items.map((c, i) => (
          <motion.li
            key={c}
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.5, delay: i * 0.06 }}
            className="py-4 flex items-center gap-4"
          >
            <span className="shrink-0 w-8 font-mono text-xs text-muted-foreground tabular-nums">
              {String(i + 1).padStart(2, "0")}
            </span>
            <span className="relative inline-block">
              <span className="text-lg font-medium">{c}</span>
              <svg
                className="absolute left-0 -bottom-1 w-full"
                height="6"
                viewBox="0 0 200 6"
                preserveAspectRatio="none"
                aria-hidden
              >
                <motion.path
                  d="M2 3 Q 100 6 198 3"
                  stroke="var(--accent)"
                  strokeWidth="2"
                  fill="none"
                  strokeLinecap="round"
                  initial={{ pathLength: 0 }}
                  whileInView={{ pathLength: 1 }}
                  viewport={{ once: true, margin: "-40px" }}
                  transition={{ duration: 0.8, delay: 0.15 + i * 0.08, ease: "easeOut" }}
                />
              </svg>
            </span>
          </motion.li>
        ))}
      </ul>
    </div>
  );
}

/* ───────── Outcomes ───────── */
export function OutcomesSection({
  intro,
  items,
  icons,
}: {
  intro: ReactNode;
  items: readonly string[];
  icons: ReactNode[];
}) {
  return (
    <section className="relative bg-[color:var(--bone)] py-24 lg:py-32 overflow-hidden">
      <div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-24 -translate-x-1/2 w-[46rem] h-[22rem] rounded-full blur-3xl opacity-50"
        style={{
          background:
            "radial-gradient(closest-side, color-mix(in oklab, var(--accent) 16%, transparent), transparent)",
        }}
      />
      <div className="relative max-w-7xl mx-auto px-6 lg:px-10">
        <div className="text-center">
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="italic text-accent"
            style={{
              fontFamily: "'Instrument Serif', serif",
              fontSize: "clamp(26px, 2.4vw, 34px)",
            }}
          >
            Outcomes
          </motion.p>
          <motion.h2
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.05, ease: EASE }}
            className="mt-3 max-w-5xl mx-auto text-balance"
            style={{
              fontFamily: "'Instrument Serif', serif",
              fontWeight: 400,
              fontSize: "clamp(44px, 6vw, 80px)",
              lineHeight: 1.05,
            }}
          >
            What you can expect.
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.1, ease: EASE }}
            className="mt-4 max-w-2xl mx-auto text-lg text-muted-foreground leading-relaxed"
          >
            {intro}
          </motion.p>
        </div>

        <OutcomesRail items={items} icons={icons} />
      </div>
    </section>
  );
}

/* Scroll-driven list, deliberately not cards: the client read bordered tiles
   as buttons. Each outcome inks in from left to right as you scroll past it,
   while a lime rail fills down and its node lights up. */
function OutcomesRail({ items, icons }: { items: readonly string[]; icons: ReactNode[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 78%", "end 52%"] });
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 26, mass: 0.4 });
  const railScale = reduced ? 1 : progress;
  return (
    <div ref={ref} className="relative mt-14 lg:mt-20 max-w-4xl mx-auto">
      <div
        aria-hidden
        className="absolute left-[21px] lg:left-[27px] top-6 bottom-6 w-[2px] rounded-full bg-border"
      />
      <motion.div
        aria-hidden
        className="absolute left-[21px] lg:left-[27px] top-6 bottom-6 w-[2px] rounded-full bg-accent origin-top"
        style={{
          scaleY: railScale,
          boxShadow: "0 0 14px color-mix(in oklab, var(--accent) 70%, transparent)",
        }}
      />
      <ul className="relative space-y-9 lg:space-y-14">
        {items.map((word, i) => (
          <OutcomeRow
            key={word}
            word={word}
            icon={icons[i]}
            progress={progress}
            from={i / items.length}
            to={(i + 0.85) / items.length}
            reduced={!!reduced}
          />
        ))}
      </ul>
    </div>
  );
}

function OutcomeRow({
  word,
  icon,
  progress,
  from,
  to,
  reduced,
}: {
  word: string;
  icon: ReactNode;
  progress: MotionValue<number>;
  from: number;
  to: number;
  reduced: boolean;
}) {
  const fill = useTransform(progress, [from, to], ["100%", "0%"]);
  const lit = useTransform(progress, [from, from + (to - from) * 0.35], [0, 1]);
  const nodeScale = useTransform(progress, [from, from + (to - from) * 0.35], [0.82, 1]);
  const x = useTransform(progress, [from, to], [18, 0]);
  const iconOpacity = useTransform(lit, [0, 1], [0.4, 1]);
  return (
    <li className="flex items-center gap-5 lg:gap-8">
      <motion.span
        className="relative z-10 grid place-items-center w-11 h-11 lg:w-14 lg:h-14 shrink-0 rounded-full border border-border bg-[color:var(--bone)] text-[color:var(--ink)]/40 [&_svg]:w-5 [&_svg]:h-5 lg:[&_svg]:w-6 lg:[&_svg]:h-6"
        style={{ scale: reduced ? 1 : nodeScale }}
      >
        <motion.span
          aria-hidden
          className="absolute -inset-px rounded-full bg-accent"
          style={{
            opacity: reduced ? 1 : lit,
            boxShadow: "0 0 0 6px color-mix(in oklab, var(--accent) 22%, transparent)",
          }}
        />
        <motion.span
          className="relative"
          style={{ color: "var(--ink)", opacity: reduced ? 1 : iconOpacity }}
        >
          {icon}
        </motion.span>
      </motion.span>
      <motion.h3
        className="text-balance"
        style={{
          fontFamily: "'Instrument Serif', serif",
          fontWeight: 400,
          fontSize: "clamp(32px, 5.4vw, 76px)",
          lineHeight: 1.02,
          letterSpacing: "-0.02em",
          x: reduced ? 0 : x,
          color: "transparent",
          backgroundImage:
            "linear-gradient(90deg, var(--ink) 0 50%, color-mix(in oklab, var(--ink) 16%, transparent) 50% 100%)",
          backgroundSize: "200% 100%",
          backgroundPositionX: reduced ? "0%" : fill,
          WebkitBackgroundClip: "text",
          backgroundClip: "text",
        }}
      >
        {word}
      </motion.h3>
    </li>
  );
}

/* ───────── Hero photo ─────────
   Same photo as the homepage card for this service, so the page reads as the
   card opened up. Sits between the CTA and the stats. */
export function ServiceHeroPhoto({ slug }: { slug: string }) {
  const photo = servicePhotos[slug];
  if (!photo) return null;
  if (photo.portrait) return <PortraitHeroPhoto photo={photo} />;
  return (
    <motion.figure
      initial={{ opacity: 0, y: 28, scale: 0.97 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.9, ease: EASE }}
      className={
        "relative mt-14 mx-auto max-w-5xl overflow-hidden rounded-[28px] border border-border shadow-[0_30px_80px_-40px_rgba(0,0,0,0.45)] " +
        (photo.full ? "aspect-[3/2]" : "aspect-[4/3] sm:aspect-[16/9] lg:aspect-[21/9]")
      }
    >
      <img
        src={photo.src}
        alt={photo.alt}
        className="absolute inset-0 w-full h-full object-cover"
        style={{ objectPosition: photo.position ?? "center" }}
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent" />
    </motion.figure>
  );
}

/* Portrait variant: the photo stands upright in the middle and the movement
   tags sit either side of it on desktop (wrapping underneath on smaller
   screens), so the frame never has to crop a tall photo into a letterbox. */
function PortraitHeroPhoto({ photo }: { photo: NonNullable<(typeof servicePhotos)[string]> }) {
  const tags = photo.tags ?? [];
  const half = Math.ceil(tags.length / 2);
  const sides = [tags.slice(0, half), tags.slice(half)] as const;
  const pill =
    "inline-flex items-center gap-2.5 rounded-full border border-border bg-card px-5 py-2.5 text-[15px] font-medium text-[color:var(--ink)] shadow-[0_10px_30px_-18px_rgba(0,0,0,0.35)]";
  const dot = <span aria-hidden className="h-2 w-2 rounded-full bg-accent" />;
  return (
    <div className="relative mt-14 mx-auto max-w-5xl grid items-center gap-8 lg:grid-cols-[1fr_400px_1fr]">
      {sides.map((list, side) => (
        <ul
          key={side}
          className={
            "hidden lg:flex flex-col gap-5 " +
            (side === 0 ? "items-end lg:order-1" : "items-start lg:order-3")
          }
        >
          {list.map((t, i) => (
            <motion.li
              key={t}
              initial={{ opacity: 0, x: side === 0 ? -28 : 28 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ delay: 0.25 + i * 0.12, duration: 0.7, ease: EASE }}
              // a gentle arc: the middle tag sits a little further out
              className={i === 1 ? (side === 0 ? "-translate-x-6" : "translate-x-6") : ""}
            >
              <span className={pill}>
                {dot}
                {t}
              </span>
            </motion.li>
          ))}
        </ul>
      ))}

      <motion.figure
        initial={{ opacity: 0, y: 28, scale: 0.97 }}
        whileInView={{ opacity: 1, y: 0, scale: 1 }}
        viewport={{ once: true, margin: "-40px" }}
        transition={{ duration: 0.9, ease: EASE }}
        className="relative mx-auto w-full max-w-[400px] sm:max-w-[420px] lg:order-2 overflow-hidden rounded-[28px] border border-border shadow-[0_30px_80px_-40px_rgba(0,0,0,0.45)] aspect-[3/4]"
      >
        <img
          src={photo.src}
          alt={photo.alt}
          className="absolute inset-0 w-full h-full object-cover"
          style={{ objectPosition: "50% 50%" }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent" />
      </motion.figure>

      {tags.length > 0 && (
        <ul className="lg:hidden flex flex-wrap justify-center gap-2.5">
          {tags.map((t, i) => (
            <motion.li
              key={t}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 + i * 0.06, duration: 0.5, ease: EASE }}
            >
              <span className={pill}>
                {dot}
                {t}
              </span>
            </motion.li>
          ))}
        </ul>
      )}
    </div>
  );
}
