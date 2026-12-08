/* Intro: the Kinesphere logo reveal (strokes swirl into the logo, then the
   wordmark) plays as the landing transition, in full and uncropped every time
   Home is shown: the whole 10 s clip, letterboxed onto a matching backdrop.
   When the last frame lands the camera "flies through" the logo: it zooms and
   dissolves while the homepage hero animates in underneath (see useIntroDone).
   Never for reduced-motion users. The Skip button (or Esc) ends it early, and
   a safety timer caps the wait if the video stalls on a slow connection.

   The decision to skip is made by a tiny inline script in <head> (see
   __root.tsx) that adds `intro-skip` to <html> before first paint, so pages
   that skip it never flash the overlay. */
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
// 1080p60 master for phones; a 4K60 (3840x2160) lanczos upscale for tablets and desktops.
import introVideo from "@/assets/intro-1080.mp4";
import introVideo4k from "@/assets/intro-4k.mp4";
import introPoster from "@/assets/intro-poster.jpg";

/* Runs inline in <head> before React. Keep it tiny and dependency-free. */
export const INTRO_GATE_SCRIPT = `(function(){var d=document.documentElement;try{if(location.pathname!=="/"||matchMedia("(prefers-reduced-motion: reduce)").matches)d.classList.add("intro-skip")}catch(e){d.classList.add("intro-skip")}})();`;

/** Longest we wait for the clip (10 s) before giving up on a stalled connection. */
const SAFETY_MS = 18000;
const EASE = [0.65, 0, 0.35, 1] as const;

/* Lets the homepage hold its entrance until the intro hands over, instead of
   playing it unseen behind the overlay. */
const INTRO_DONE = "ks:intro-done";
let introFinished = false;
const finishIntro = () => {
  if (introFinished) return;
  introFinished = true;
  window.dispatchEvent(new Event(INTRO_DONE));
};
export function useIntroDone() {
  const [done, setDone] = useState(false);
  useEffect(() => {
    if (introFinished || document.documentElement.classList.contains("intro-skip")) {
      setDone(true);
      return;
    }
    const on = () => setDone(true);
    window.addEventListener(INTRO_DONE, on);
    // Belt and braces: never leave the hero hidden.
    const fallback = window.setTimeout(on, SAFETY_MS + 1000);
    return () => {
      window.removeEventListener(INTRO_DONE, on);
      window.clearTimeout(fallback);
    };
  }, []);
  return done;
}

const reducedMotion = () => {
  try {
    return matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch {
    return true;
  }
};

export function IntroSplash() {
  const [show, setShow] = useState(true);
  const videoRef = useRef<HTMLVideoElement>(null);
  const barRef = useRef<HTMLSpanElement>(null);
  const leavingRef = useRef(false);
  const close = useCallback(() => {
    if (leavingRef.current) return;
    leavingRef.current = true;
    finishIntro();
    setShow(false);
  }, []);

  // Before paint: arriving at Home from another page leaves the `intro-skip`
  // class set by the gate script on that page, so clear it (unless the
  // visitor asked for reduced motion) and the overlay covers Home at once.
  useLayoutEffect(() => {
    const root = document.documentElement;
    if (reducedMotion()) {
      root.classList.add("intro-skip");
      setShow(false);
      finishIntro();
    } else {
      introFinished = false;
      root.classList.remove("intro-skip");
    }
  }, []);

  useEffect(() => {
    if (reducedMotion()) return;
    const v = videoRef.current;
    if (!v) return;
    const start = () => {
      v.currentTime = 0;
      v.play().catch(() => {
        // Autoplay blocked (e.g. iOS low-power mode): don't hold the page.
        window.setTimeout(close, 600);
      });
    };
    if (v.readyState >= 1) start();
    else v.addEventListener("loadedmetadata", start, { once: true });
    return () => v.removeEventListener("loadedmetadata", start);
  }, [close]);

  // Progress line follows the video's own clock, so it is honest on slow
  // connections (it pauses while the video buffers).
  useEffect(() => {
    if (!show) return;
    let raf = 0;
    const tick = () => {
      const v = videoRef.current;
      const bar = barRef.current;
      if (v && bar && v.duration) {
        const p = Math.min(1, Math.max(0, v.currentTime / v.duration));
        bar.style.transform = `scaleX(${p})`;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [show, close]);

  // While visible: lock page scroll, let Esc skip, and cap the wait in case
  // the video stalls. Stray scrolls and taps don't cut the clip short.
  useEffect(() => {
    if (!show) return;
    const root = document.documentElement;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    window.addEventListener("keydown", onKey);
    const safety = window.setTimeout(close, SAFETY_MS);
    root.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      window.clearTimeout(safety);
      root.style.overflow = "";
    };
  }, [show, close]);

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          key="intro"
          className="intro-splash fixed inset-0 z-[200] overflow-hidden"
          style={{
            background:
              // matches the clip's own light vignette so the letterbox is invisible
              "radial-gradient(ellipse 70% 60% at 50% 50%, #f5f6f5 0%, #eeefee 70%, #eeeeee 100%)",
          }}
          // Fly-through: the logo zooms toward the viewer while the light
          // backdrop dissolves into the hero.
          exit={{ opacity: 0, transition: { duration: 0.7, delay: 0.2, ease: EASE } }}
        >
          {/* The whole 16:9 frame is always visible (object-fit: contain). */}
          <div aria-hidden className="absolute inset-0 grid place-items-center">
            <motion.video
              ref={videoRef}
              poster={introPoster}
              muted
              playsInline
              preload="auto"
              disablePictureInPicture
              onEnded={close}
              initial={{ opacity: 0, scale: 1.08, filter: "blur(10px)" }}
              animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
              exit={{
                scale: 2.4,
                opacity: 0,
                transition: {
                  scale: { duration: 0.9, ease: [0.7, 0, 0.3, 1] },
                  opacity: { duration: 0.55, delay: 0.3, ease: "easeIn" },
                },
              }}
              transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
              className="intro-video pointer-events-none"
            >
              <source src={introVideo4k} type="video/mp4" media="(min-width: 768px)" />
              <source src={introVideo} type="video/mp4" />
            </motion.video>
          </div>

          <div className="absolute inset-x-0 bottom-0 px-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] flex items-end justify-between gap-4">
            <span
              aria-hidden
              className="flex gap-[0.6em] text-[10px] uppercase tracking-[0.32em] text-slate-500/80"
            >
              {["Recovery", "meets", "performance"].map((w, i) => (
                <span key={w} className="overflow-hidden">
                  <motion.span
                    className="block"
                    initial={{ y: "110%" }}
                    animate={{ y: 0 }}
                    transition={{ delay: 0.5 + i * 0.12, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                  >
                    {w}
                  </motion.span>
                </span>
              ))}
            </span>
            <button
              type="button"
              onClick={close}
              aria-label="Skip intro"
              className="pointer-events-auto text-[11px] uppercase tracking-[0.28em] text-slate-600 hover:text-slate-900 transition-colors"
            >
              Skip
            </button>
          </div>
          <span aria-hidden className="absolute inset-x-0 bottom-0 h-[2px] bg-slate-900/[0.06]">
            <span
              ref={barRef}
              className="block h-full origin-left bg-[#B2F52D]"
              style={{ transform: "scaleX(0)" }}
            />
          </span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
