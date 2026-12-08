import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Pause, Play, Plus, Volume2, VolumeX } from "lucide-react";
import { BookButton } from "@/components/booking-modal";
import { STORIES, type Story } from "@/lib/review-stories";

const EASE = [0.22, 1, 0.36, 1] as const;
const WHATSAPP_STORY = `https://wa.me/919008449909?text=${encodeURIComponent(
  "Hi Kinesphere, I'd like to share my experience: ",
)}`;

const chapterIndexAt = (s: Story, t: number) => {
  let i = 0;
  s.chapters.forEach((c, k) => {
    if (t >= c.start) i = k;
  });
  return i;
};
const chapterEnd = (s: Story, i: number, duration: number) =>
  i + 1 < s.chapters.length ? s.chapters[i + 1].start : duration;

/* ─────────────────────────────────────────────────────────────
   Kinesphere Stories: client reviews as tappable story bubbles
   that open into a story-style video player, with the spoken
   words lighting up beside it as they're said.
   ───────────────────────────────────────────────────────────── */
export function ReviewStories() {
  const [active, setActive] = useState(0);
  const [dir, setDir] = useState(1);
  // Furthest point watched in each story, for the bubble rings.
  const [watched, setWatched] = useState<number[]>(() => STORIES.map(() => 0));
  const [time, setTime] = useState(0);

  const story = STORIES[active];
  const videoRef = useRef<HTMLVideoElement | null>(null);
  // Once someone turns the sound on, the next story keeps it on.
  const [soundOn, setSoundOn] = useState(false);
  const seek = (t: number) => {
    const v = videoRef.current;
    if (!v) return;
    v.currentTime = t + 0.05;
    v.play().catch(() => {});
  };

  const select = useCallback(
    (i: number) => {
      const n = (i + STORIES.length) % STORIES.length;
      if (n === active) return;
      setDir(n > active ? 1 : -1);
      setActive(n);
      setTime(0);
    },
    [active],
  );

  const onProgress = useCallback(
    (t: number, duration: number) => {
      setTime(t);
      if (!duration) return;
      setWatched((w) => {
        const p = Math.min(1, t / duration);
        if (p <= w[active]) return w;
        const next = [...w];
        next[active] = p;
        return next;
      });
    },
    [active],
  );

  return (
    <div className="relative mt-14 lg:mt-20 max-w-7xl mx-auto px-6 lg:px-10">
      <motion.p
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6, ease: EASE }}
        className="italic text-accent"
        style={{
          fontFamily: "'Instrument Serif', serif",
          fontSize: "clamp(18px, 1.6vw, 24px)",
          lineHeight: 1,
        }}
      >
        In their own words
      </motion.p>
      <h2 className="mt-3 font-display text-3xl md:text-5xl font-semibold leading-[0.95]">
        {["Client", "Reviews"].map((w, i) => (
          <span key={w} className="inline-block overflow-hidden align-bottom mr-[0.25em]">
            <motion.span
              className={"inline-block " + (i === 1 ? "text-gradient-brand" : "")}
              initial={{ y: "110%", rotate: 6 }}
              whileInView={{ y: 0, rotate: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 + i * 0.1, duration: 0.8, ease: EASE }}
            >
              {w}
            </motion.span>
          </span>
        ))}
      </h2>

      {/* Story bubbles */}
      <div
        role="tablist"
        aria-label="Client stories"
        className="mt-8 flex items-start gap-5 sm:gap-7 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {STORIES.map((s, i) => (
          <StoryBubble
            key={s.id}
            story={s}
            index={i}
            active={i === active}
            progress={i === active ? Math.max(watched[i], 0.001) : watched[i]}
            onSelect={() => select(i)}
          />
        ))}
        <motion.a
          href={WHATSAPP_STORY}
          target="_blank"
          rel="noreferrer"
          initial={{ opacity: 0, scale: 0.6 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{
            delay: 0.1 + STORIES.length * 0.08,
            type: "spring",
            stiffness: 320,
            damping: 20,
          }}
          whileHover={{ y: -4 }}
          className="group flex shrink-0 flex-col items-center gap-2 text-center"
        >
          <span className="grid h-[76px] w-[76px] sm:h-[88px] sm:w-[88px] place-items-center rounded-full border-2 border-dashed border-foreground/25 text-foreground/60 transition-colors group-hover:border-accent group-hover:bg-accent group-hover:text-accent-foreground">
            <Plus className="h-6 w-6 transition-transform duration-300 group-hover:rotate-90" />
          </span>
          <span className="text-xs font-medium text-foreground/70">Your story</span>
        </motion.a>
      </div>

      {/* Active story */}
      <div className="mt-8 grid gap-10 lg:gap-14 lg:grid-cols-[minmax(0,300px)_minmax(0,1fr)] items-start">
        {/* Both players share one grid cell while they swap, so the page never jumps. */}
        <div className="grid w-full max-w-[300px] mx-auto lg:mx-0">
          <AnimatePresence custom={dir} initial={false}>
            <motion.div
              key={story.id}
              custom={dir}
              variants={{
                enter: (d: number) => ({ opacity: 0, rotateY: d * 35, x: d * 40 }),
                center: { opacity: 1, rotateY: 0, x: 0 },
                exit: (d: number) => ({ opacity: 0, rotateY: d * -35, x: d * -40 }),
              }}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.45, ease: EASE }}
              style={{ transformPerspective: 1000 }}
              className="col-start-1 row-start-1 w-full"
            >
              <StoryPlayer
                story={story}
                videoRef={videoRef}
                soundOn={soundOn}
                onSoundChange={setSoundOn}
                onProgress={onProgress}
                onSwipe={(d) => select(active + d)}
                onFinished={() => {
                  if (active < STORIES.length - 1) select(active + 1);
                }}
              />
            </motion.div>
          </AnimatePresence>
        </div>

        <StoryWords story={story} time={time} onSeek={seek} />
      </div>
    </div>
  );
}

/* ───────── Bubble ───────── */
function StoryBubble({
  story,
  index,
  active,
  progress,
  onSelect,
}: {
  story: Story;
  index: number;
  active: boolean;
  progress: number;
  onSelect: () => void;
}) {
  const vid = useRef<HTMLVideoElement>(null);
  const R = 46;
  const C = 2 * Math.PI * R;
  const play = () => {
    vid.current?.play().catch(() => {});
  };
  const stop = () => {
    const v = vid.current;
    if (!v) return;
    v.pause();
    v.currentTime = 0;
  };
  return (
    <motion.button
      type="button"
      role="tab"
      aria-selected={active}
      aria-label={`Watch ${story.name}'s story`}
      onClick={onSelect}
      onMouseEnter={play}
      onMouseLeave={stop}
      onFocus={play}
      onBlur={stop}
      initial={{ opacity: 0, scale: 0.6 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: true }}
      transition={{ delay: 0.1 + index * 0.08, type: "spring", stiffness: 320, damping: 20 }}
      whileHover={{ y: -4 }}
      whileTap={{ scale: 0.94 }}
      className="group flex shrink-0 flex-col items-center gap-2 text-center"
    >
      <span className="relative h-[76px] w-[76px] sm:h-[88px] sm:w-[88px]">
        {/* ring: grey track, lime fill = how much of the story you've watched */}
        <svg viewBox="0 0 100 100" className="absolute inset-0 -rotate-90" aria-hidden>
          <circle
            cx="50"
            cy="50"
            r={R}
            fill="none"
            stroke="currentColor"
            strokeWidth="4"
            className="text-foreground/10"
          />
          <motion.circle
            cx="50"
            cy="50"
            r={R}
            fill="none"
            stroke="var(--accent)"
            strokeWidth="4"
            strokeLinecap="round"
            strokeDasharray={C}
            initial={{ strokeDashoffset: C }}
            animate={{ strokeDashoffset: C * (1 - progress) }}
            transition={{ duration: 0.4, ease: "linear" }}
          />
        </svg>
        <span
          className={
            "absolute inset-[6px] overflow-hidden rounded-full bg-secondary transition-transform duration-300 " +
            (active ? "scale-100" : "scale-[0.94] group-hover:scale-100")
          }
        >
          <img
            src={story.bubbleStill}
            alt=""
            className="absolute inset-0 h-full w-full object-cover"
          />
          <video
            ref={vid}
            src={story.bubbleVideo}
            muted
            loop
            playsInline
            preload="none"
            className="absolute inset-0 h-full w-full object-cover opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100"
          />
        </span>
        {active && (
          <motion.span
            layoutId="story-active-dot"
            className="absolute -bottom-0.5 left-1/2 -translate-x-1/2 h-2 w-2 rounded-full bg-accent ring-2 ring-background"
          />
        )}
      </span>
      <span
        className={
          "max-w-[96px] text-xs leading-tight " +
          (active ? "font-semibold text-foreground" : "text-foreground/65")
        }
      >
        {story.short}
      </span>
    </motion.button>
  );
}

/* ───────── Player ───────── */
function StoryPlayer({
  story,
  videoRef,
  soundOn,
  onSoundChange,
  onProgress,
  onSwipe,
  onFinished,
}: {
  story: Story;
  videoRef: React.MutableRefObject<HTMLVideoElement | null>;
  soundOn: boolean;
  onSoundChange: (on: boolean) => void;
  onProgress: (t: number, duration: number) => void;
  onSwipe: (dir: 1 | -1) => void;
  onFinished: () => void;
}) {
  const wrap = useRef<HTMLDivElement>(null);
  // Each player keeps its own video. The outgoing player stays mounted while
  // it animates away, so it must not clear the shared ref the new one set.
  const vid = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const own = vid.current;
    videoRef.current = own;
    return () => {
      if (videoRef.current === own) videoRef.current = null;
    };
  }, [videoRef]);
  const [duration, setDuration] = useState(0);
  const [t, setT] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(!soundOn);
  // Play; if the browser refuses sound without a tap, fall back to muted.
  const playSafe = (v: HTMLVideoElement) =>
    v.play().catch(() => {
      if (v.muted) return;
      v.muted = true;
      setMuted(true);
      onSoundChange(false);
      v.play().catch(() => {});
    });
  const [started, setStarted] = useState(false);
  const holdTimer = useRef<number | undefined>(undefined);
  const held = useRef(false);
  const userPaused = useRef(false);

  // Muted autoplay while the player is on screen; pause when it leaves.
  useEffect(() => {
    const el = wrap.current;
    const v = vid.current;
    if (!el || !v) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting && e.intersectionRatio > 0.5) {
          if (!userPaused.current) playSafe(v);
        } else if (!v.paused) v.pause();
      },
      { threshold: [0, 0.5, 1] },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [story.id]);

  // Smooth clock for the bars and the words.
  useEffect(() => {
    let raf = 0;
    const tick = () => {
      const v = vid.current;
      if (v) {
        setT(v.currentTime);
        onProgress(v.currentTime, v.duration || 0);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [onProgress]);

  const ch = chapterIndexAt(story, t);
  const seekChapter = (i: number) => {
    const v = vid.current;
    if (!v) return;
    if (i < 0) {
      v.currentTime = 0;
      return;
    }
    if (i >= story.chapters.length) {
      onFinished();
      return;
    }
    v.currentTime = story.chapters[i].start + 0.05;
    if (v.paused && !userPaused.current) v.play().catch(() => {});
  };

  // Tap left/right third to move between chapters; press and hold to pause.
  const onPointerDown = () => {
    held.current = false;
    holdTimer.current = window.setTimeout(() => {
      held.current = true;
      vid.current?.pause();
    }, 220);
  };
  const onPointerUp = (e: React.PointerEvent) => {
    window.clearTimeout(holdTimer.current);
    const v = vid.current;
    if (!v) return;
    if (held.current) {
      held.current = false;
      if (!userPaused.current) v.play().catch(() => {});
      return;
    }
    const r = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    if (x < 0.3) seekChapter(chapterIndexAt(story, v.currentTime - 1.2));
    else if (x > 0.7) seekChapter(ch + 1);
    else togglePlay();
  };

  const togglePlay = () => {
    const v = vid.current;
    if (!v) return;
    if (v.paused) {
      userPaused.current = false;
      v.play().catch(() => {});
    } else {
      userPaused.current = true;
      v.pause();
    }
  };

  const toggleSound = () => {
    const v = vid.current;
    if (!v) return;
    v.muted = !v.muted;
    setMuted(v.muted);
    onSoundChange(!v.muted);
    if (!v.muted && v.paused) {
      userPaused.current = false;
      v.play().catch(() => {});
    }
  };

  return (
    <motion.div
      ref={wrap}
      drag="x"
      dragSnapToOrigin
      dragElastic={0.25}
      dragConstraints={{ left: 0, right: 0 }}
      onDragEnd={(_, info) => {
        if (info.offset.x < -70) onSwipe(1);
        else if (info.offset.x > 70) onSwipe(-1);
      }}
      className="relative touch-pan-y select-none"
    >
      <div className="absolute -inset-3 rounded-[2.4rem] border border-accent/40" aria-hidden />
      <div className="relative overflow-hidden rounded-[2rem] border-4 border-foreground/10 bg-black shadow-2xl aspect-[9/16]">
        <video
          ref={vid}
          src={story.video}
          poster={story.poster}
          muted={muted}
          playsInline
          preload="metadata"
          onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
          onPlay={() => {
            setPlaying(true);
            setStarted(true);
          }}
          onPause={() => setPlaying(false)}
          onEnded={() => {
            setPlaying(false);
            onFinished();
          }}
          className="absolute inset-0 h-full w-full object-cover"
          aria-label={`${story.name}'s video review`}
        />

        {/* chapter bars */}
        <div className="absolute inset-x-3 top-3 z-20 flex gap-1.5" aria-hidden>
          {story.chapters.map((c, i) => {
            const end = chapterEnd(story, i, duration || 1);
            const p = Math.min(1, Math.max(0, (t - c.start) / Math.max(0.01, end - c.start)));
            return (
              <span
                key={c.title}
                className="h-[3px] flex-1 overflow-hidden rounded-full bg-white/35"
              >
                <span
                  className="block h-full origin-left bg-white"
                  style={{ transform: `scaleX(${p})` }}
                />
              </span>
            );
          })}
        </div>
        <div
          className="absolute inset-x-0 top-0 z-10 h-24 bg-gradient-to-b from-black/45 to-transparent"
          aria-hidden
        />
        <div className="absolute left-3 top-6 z-20 flex items-center gap-2" aria-hidden>
          <img
            src={story.bubbleStill}
            alt=""
            className="h-7 w-7 rounded-full object-cover ring-2 ring-white/80"
          />
          <span className="text-[13px] font-semibold text-white drop-shadow">{story.short}</span>
          <span className="text-[12px] text-white/70">· {story.chapters[ch]?.title}</span>
        </div>

        {/* tap zones / hold to pause */}
        <div
          className="absolute inset-0 z-10 cursor-pointer"
          onPointerDown={onPointerDown}
          onPointerUp={onPointerUp}
          onPointerCancel={() => window.clearTimeout(holdTimer.current)}
          aria-hidden
        />

        {/* big play until it starts (e.g. if autoplay was blocked) */}
        <AnimatePresence>
          {!started && (
            <motion.button
              type="button"
              onClick={togglePlay}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.3 }}
              aria-label={`Play ${story.name}'s review`}
              className="absolute inset-0 z-20 m-auto grid h-16 w-16 place-items-center rounded-full bg-accent text-accent-foreground shadow-xl"
            >
              <Play className="h-6 w-6 translate-x-[2px] fill-current" />
            </motion.button>
          )}
        </AnimatePresence>

        <div className="absolute inset-x-3 bottom-3 z-20 flex items-center justify-between">
          <button
            type="button"
            onClick={togglePlay}
            aria-label={playing ? "Pause" : "Play"}
            className="grid h-9 w-9 place-items-center rounded-full bg-black/45 text-white backdrop-blur hover:bg-black/65"
          >
            {playing ? (
              <Pause className="h-4 w-4 fill-current" />
            ) : (
              <Play className="h-4 w-4 translate-x-[1px] fill-current" />
            )}
          </button>
          <motion.button
            type="button"
            onClick={toggleSound}
            aria-label={muted ? "Turn sound on" : "Turn sound off"}
            whileTap={{ scale: 0.9 }}
            className={
              "inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-[12px] font-semibold backdrop-blur transition-colors " +
              (muted
                ? "bg-accent text-accent-foreground"
                : "bg-black/45 text-white hover:bg-black/65")
            }
          >
            {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            {muted ? "Tap for sound" : "Sound on"}
          </motion.button>
        </div>
      </div>
      <p className="mt-5 text-center text-[11px] text-muted-foreground">
        Tap the sides to skip · hold to pause · swipe for the next story
      </p>
    </motion.div>
  );
}

/* ───────── Words beside the video ───────── */
function StoryWords({
  story,
  time,
  onSeek,
}: {
  story: Story;
  time: number;
  onSeek: (t: number) => void;
}) {
  const ch = chapterIndexAt(story, time);
  // The latest line said so far stays up through pauses between lines.
  const cue = time > 0.05 ? story.cues.filter((c) => time >= c.start).pop() : undefined;
  const words = (cue?.text ?? story.pull).split(" ");
  // Light each word up when it is spoken. Cues carry per-word start times;
  // without them, spread the words evenly over the cue.
  const lit = !cue
    ? words.length
    : cue.at
      ? cue.at.filter((t) => time >= t).length
      : Math.floor(((time - cue.start) / Math.max(0.1, cue.end - cue.start)) * words.length + 0.5);

  return (
    <div className="lg:pt-2">
      {/* chapters */}
      <div className="flex flex-wrap gap-2" aria-label="Chapters">
        {story.chapters.map((c, i) => (
          <button
            type="button"
            key={c.title}
            onClick={() => onSeek(c.start)}
            aria-label={`Jump to chapter ${i + 1}: ${c.title}`}
            className={
              "relative inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors " +
              (i === ch
                ? "border-accent text-foreground"
                : "border-border text-foreground/55 hover:border-foreground/40 hover:text-foreground")
            }
          >
            {i === ch && (
              <motion.span
                layoutId="story-chapter-pill"
                className="absolute inset-0 -z-10 rounded-full bg-accent/25"
                transition={{ type: "spring", stiffness: 400, damping: 32 }}
              />
            )}
            <span className="tabular-nums text-foreground/45">0{i + 1}</span>
            {c.title}
          </button>
        ))}
      </div>

      {/* live words */}
      <div className="relative mt-8 min-h-[12rem] sm:min-h-[11rem]" aria-live="off">
        <QuoteMark />
        <AnimatePresence mode="wait">
          <motion.p
            key={(cue?.start ?? -1) + story.id}
            initial={{ opacity: 0, y: 14, filter: "blur(4px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: -10, filter: "blur(4px)" }}
            transition={{ duration: 0.35, ease: EASE }}
            className="relative font-display font-semibold leading-[1.18] text-balance"
            style={{ fontSize: "clamp(20px, 2.1vw, 30px)" }}
          >
            {words.map((w, i) => (
              <span
                key={i}
                className="transition-colors duration-100"
                style={{
                  color:
                    i < lit
                      ? "var(--foreground)"
                      : "color-mix(in oklab, var(--foreground) 28%, transparent)",
                }}
              >
                {w}{" "}
              </span>
            ))}
          </motion.p>
        </AnimatePresence>
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
        <span aria-hidden className="h-px w-8 bg-accent" />
        <div>
          <p className="font-semibold">{story.name}</p>
          <p className="text-sm text-muted-foreground">{story.detail}</p>
        </div>
      </div>

      {/* the matching next step */}
      <motion.div
        key={story.id + "-cta"}
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15, duration: 0.5, ease: EASE }}
        className="mt-8 flex flex-col gap-4 rounded-2xl border border-border bg-card p-5 sm:flex-row sm:items-center sm:justify-between"
      >
        <div>
          <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
            Your story starts here
          </p>
          <p className="mt-1 font-display text-lg font-semibold">{story.ctaLine}</p>
        </div>
        <BookButton
          service={story.service}
          className="group inline-flex shrink-0 items-center justify-center gap-2 h-11 px-5 rounded-full bg-accent text-accent-foreground text-sm font-semibold hover:brightness-105 transition"
        >
          {story.ctaLabel}
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
        </BookButton>
      </motion.div>
    </div>
  );
}

/* A drawn opening quote: crisp at any size and in the brand green, sitting in
   the flow above the live caption instead of floating behind it. */
function QuoteMark() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 44 32"
      className="mb-4 h-7 w-auto text-[color:var(--accent)]"
      fill="currentColor"
    >
      <path d="M10.5 32C4.6 32 0 27.6 0 21.4 0 12 6.3 3.6 16.2 0l1.9 3.4C12.6 6 9.7 9.6 9.2 13.1c.4-.1.9-.1 1.4-.1 5.4 0 9.4 3.9 9.4 9.3 0 5.6-4.2 9.7-9.5 9.7Z" />
      <path d="M34.5 32C28.6 32 24 27.6 24 21.4 24 12 30.3 3.6 40.2 0l1.9 3.4c-5.5 2.6-8.4 6.2-8.9 9.7.4-.1.9-.1 1.4-.1 5.4 0 9.4 3.9 9.4 9.3 0 5.6-4.2 9.7-9.5 9.7Z" />
    </svg>
  );
}
