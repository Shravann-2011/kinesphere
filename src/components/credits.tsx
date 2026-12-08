import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useMotionValue, useSpring } from "framer-motion";
import { ArrowUpRight, Sparkles } from "lucide-react";
import { WHATSAPP_PATH, WhatsAppIcon } from "@/components/whatsapp-icon";
import { QR_ROWS, WHATSAPP_URL } from "@/lib/dev-contact";

const NAMES = ["Sharath", "Shravan", "Chirag"];
const EASE = [0.22, 1, 0.36, 1] as const;
const LIME = "#B2F52D";
const INK = "#080D14";
const SURFACE_HI = "#16213A";
const SURFACE = "#0F1729";
const SURFACE_LO = "#0B111E";

/* Footer credits: the lime speech-bubble tag pops a small ticket. The top
   half names who built the site; the tear-off stub is how to reach them. With
   a mouse it shows a WhatsApp QR code that "prints" itself in a diagonal
   sweep, plus a link for WhatsApp Desktop. On touch screens, where you can't
   scan your own screen, it is a tap-to-chat button instead.

   Opens on hover (mouse), or on tap / Enter (touch and keyboard). */
export function Credits() {
  const [open, setOpen] = useState(false);
  const [canHover, setCanHover] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setCanHover(matchMedia("(hover: hover) and (pointer: fine)").matches);
  }, []);

  // Tap outside or Escape closes it.
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div
      ref={wrapRef}
      className="relative"
      onMouseEnter={() => canHover && setOpen(true)}
      onMouseLeave={() => canHover && setOpen(false)}
    >
      <AnimatePresence>
        {open && (
          <motion.div
            key="credits-card"
            id="site-credits"
            role="group"
            aria-label="Site credits"
            // A small popover above the tag (pb-2 bridges the gap for the pointer).
            className="absolute right-0 bottom-full z-30 pb-2 origin-bottom-right"
            initial={{ opacity: 0, y: 14, rotate: -2, scale: 0.92 }}
            animate={{
              opacity: 1,
              y: 0,
              rotate: 0,
              scale: 1,
              transition: { type: "spring", stiffness: 420, damping: 26 },
            }}
            exit={{ opacity: 0, y: 10, scale: 0.95, transition: { duration: 0.16 } }}
          >
            <Ticket canHover={canHover} />
          </motion.div>
        )}
      </AnimatePresence>

      <button
        type="button"
        aria-expanded={open}
        aria-controls="site-credits"
        onClick={(e) => {
          // A mouse click on a hover device keeps it open; taps and keyboard toggle.
          if (canHover && e.detail > 0) setOpen(true);
          else setOpen((o) => !o);
        }}
        className="credits-tag relative inline-flex items-center gap-1.5 rounded-[999px_999px_0_999px] bg-[#B2F52D] px-3 py-[7px] font-credits text-[13px] font-bold leading-none tracking-[-0.01em] text-[#080D14] transition-[background-color,transform] duration-200 hover:-translate-y-0.5 hover:bg-white aria-expanded:bg-white"
      >
        <Sparkles aria-hidden className="credits-spark h-3.5 w-3.5" />
        Credits
      </button>
    </div>
  );
}

function Ticket({ canHover }: { canHover: boolean }) {
  return (
    <div className="w-[264px] max-w-[calc(100vw-1.5rem)] text-left text-white drop-shadow-[0_20px_32px_rgba(0,0,0,0.5)]">
      {/* ---- top half: who made it ---- */}
      <div
        className="ticket-half ticket-half--top rounded-t-[18px] px-4 pt-3.5 pb-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.09)]"
        style={{ background: `linear-gradient(180deg, ${SURFACE_HI}, ${SURFACE})` }}
      >
        <p className="overflow-hidden pb-0.5 font-credits-serif text-[19px] leading-none tracking-[-0.01em]" style={{ color: LIME }}>
          <motion.span
            className="inline-block"
            initial={{ y: "105%" }}
            animate={{ y: 0 }}
            transition={{ delay: 0.06, duration: 0.45, ease: EASE }}
          >
            Designed &amp; built by
          </motion.span>
        </p>
        <ul className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1">
          {NAMES.map((name, i) => (
            <li key={name} className="flex items-center gap-x-2">
              {i > 0 && <span aria-hidden className="h-1 w-1 rounded-full" style={{ background: LIME }} />}
              <span className="overflow-hidden">
                <motion.span
                  className="block font-credits text-[16px] font-extrabold leading-tight tracking-[-0.03em]"
                  initial={{ y: "110%" }}
                  animate={{ y: 0 }}
                  transition={{ delay: 0.14 + i * 0.06, duration: 0.45, ease: EASE }}
                >
                  {name}
                </motion.span>
              </span>
            </li>
          ))}
        </ul>
      </div>

      {/* perforation */}
      <div aria-hidden className="relative h-[3px]" style={{ background: SURFACE }}>
        <span
          className="absolute inset-x-4 top-1/2 h-[3px] -translate-y-1/2"
          style={{
            backgroundImage: "radial-gradient(circle, rgba(255,255,255,0.26) 1.1px, transparent 1.6px)",
            backgroundSize: "7px 3px",
          }}
        />
      </div>

      {/* ---- tear-off stub: get in touch. It hangs from its top-left corner
          and swings into place; the squared bottom-right corner points at the
          tag, like a speech bubble. ---- */}
      <motion.div
        className="ticket-half ticket-half--stub rounded-t-none rounded-bl-[18px] rounded-br-[4px] px-4 pt-3.5 pb-4"
        style={{ background: `linear-gradient(180deg, ${SURFACE}, ${SURFACE_LO})`, transformOrigin: "0% 0%" }}
        initial={{ rotate: -7, y: -3 }}
        animate={{ rotate: 0, y: 0 }}
        transition={{ delay: 0.12, type: "spring", stiffness: 210, damping: 9, mass: 0.8 }}
      >
        {canHover ? (
          <div className="grid grid-cols-[84px_1fr] items-center gap-3.5">
            <QrCode />
            <div>
              <p className="font-credits text-[14px] font-bold leading-[1.15] tracking-[-0.02em]">
                Like what you see?
              </p>
              <p className="mt-1 text-[11.5px] leading-snug text-white/55">Scan to chat with us on WhatsApp.</p>
              <a
                href={WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="group/chat mt-2 inline-flex flex-col text-[12px] font-semibold"
                style={{ color: LIME }}
              >
                <span className="inline-flex items-center gap-0.5">
                  Chat on desktop
                  <ArrowUpRight
                    aria-hidden
                    className="h-3 w-3 transition-transform duration-300 group-hover/chat:-translate-y-0.5 group-hover/chat:translate-x-0.5"
                  />
                </span>
                <DrawnUnderline />
              </a>
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-between gap-3">
            <p className="font-credits text-[14px] font-bold leading-tight tracking-[-0.02em]">
              Like what
              <br />
              you see?
            </p>
            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full px-4 text-[13px] font-bold transition-transform active:scale-[0.97]"
              style={{ background: LIME, color: INK }}
            >
              <WhatsAppIcon className="h-4 w-4" />
              WhatsApp us
            </a>
          </div>
        )}
      </motion.div>
    </div>
  );
}

/* A two-stroke, hand-drawn underline that redraws itself on hover. */
function DrawnUnderline() {
  return (
    <svg aria-hidden viewBox="0 0 120 9" fill="none" className="drawn-underline -mt-0.5 h-[7px] w-full overflow-visible">
      <path d="M1 5.2C34 3.1 72 2.2 119 1.6" pathLength={1} stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
      <path d="M22 7.6c26-1.3 53-1.8 80-1.6" pathLength={1} stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  );
}

/* QR code drawn from the pre-computed matrix: rounded modules, custom finder
   "eyes", and the WhatsApp mark in the middle (error correction H covers it).
   Modules print in on a diagonal sweep from the top-left corner. */
function QrCode() {
  const n = QR_ROWS.length;
  const LOGO = 9; // modules kept clear in the centre
  const lo = Math.floor((n - LOGO) / 2);
  // a gentle 3D tilt toward the pointer, so the code feels like a card in hand
  const tiltX = useMotionValue(0);
  const tiltY = useMotionValue(0);
  const rx = useSpring(tiltX, { stiffness: 260, damping: 20 });
  const ry = useSpring(tiltY, { stiffness: 260, damping: 20 });

  const bands = useMemo(() => {
    const inFinder = (r: number, c: number) =>
      (r < 7 && c < 7) || (r < 7 && c >= n - 7) || (r >= n - 7 && c < 7);
    const inLogo = (r: number, c: number) => r >= lo && r < lo + LOGO && c >= lo && c < lo + LOGO;
    const out: string[] = [];
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        if (QR_ROWS[r][c] !== "1" || inFinder(r, c) || inLogo(r, c)) continue;
        const b = Math.floor((r + c) / 3);
        out[b] = (out[b] ?? "") + `M${c + 0.06} ${r + 0.06}h0.88v0.88h-0.88z`;
      }
    }
    return out;
  }, [n, lo]);

  const eyes = [
    [0, 0],
    [n - 7, 0],
    [0, n - 7],
  ];

  return (
    <motion.div
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        tiltY.set(((e.clientX - r.left) / r.width - 0.5) * 16);
        tiltX.set(-((e.clientY - r.top) / r.height - 0.5) * 16);
      }}
      onPointerLeave={() => {
        tiltX.set(0);
        tiltY.set(0);
      }}
      style={{ rotateX: rx, rotateY: ry, transformPerspective: 500 }}
      className="rounded-[10px] bg-white p-1.5 shadow-[0_0_0_3px_rgba(178,245,45,0.16),0_10px_18px_-8px_rgba(0,0,0,0.6)]"
    >
      <svg viewBox={`-1 -1 ${n + 2} ${n + 2}`} role="img" aria-label="QR code: chat with the site's developers on WhatsApp" className="block h-auto w-full" shapeRendering="geometricPrecision">
        {eyes.map(([x, y], i) => (
          <motion.g
            key={i}
            style={{ transformBox: "fill-box", transformOrigin: "center" }}
            initial={{ scale: 0.3, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.15 + i * 0.05, type: "spring", stiffness: 420, damping: 18 }}
          >
            <rect x={x + 0.5} y={y + 0.5} width={6} height={6} rx={1.7} fill="none" stroke={INK} strokeWidth={1} />
            <rect x={x + 2} y={y + 2} width={3} height={3} rx={0.9} fill={INK} />
          </motion.g>
        ))}
        {bands.map((d, i) =>
          d ? (
            <motion.path
              key={i}
              d={d}
              fill={INK}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2 + i * 0.03, duration: 0.2 }}
            />
          ) : null,
        )}
        <motion.g
          style={{ transformBox: "fill-box", transformOrigin: "center" }}
          initial={{ scale: 0, rotate: -30 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ delay: 0.2 + bands.length * 0.015, type: "spring", stiffness: 360, damping: 16 }}
        >
          <rect x={lo + 0.6} y={lo + 0.6} width={LOGO - 1.2} height={LOGO - 1.2} rx={2.2} fill="#25D366" />
          <svg x={lo + 1.9} y={lo + 1.9} width={LOGO - 3.8} height={LOGO - 3.8} viewBox="0 0 24 24">
            <path d={WHATSAPP_PATH} fill="#fff" />
          </svg>
        </motion.g>
      </svg>
    </motion.div>
  );
}
