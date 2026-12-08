"use client";
import { useEffect, useRef, useState } from "react";
import { useInView, useMotionValue, useSpring } from "framer-motion";

export function Counter({
  to,
  suffix = "",
  prefix = "",
  duration = 1.6,
  start = true,
}: {
  to: number;
  suffix?: string;
  prefix?: string;
  duration?: number;
  /** Hold the count until this is true (e.g. until the intro has finished). */
  start?: boolean;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });
  const mv = useMotionValue(0);
  const spring = useSpring(mv, { duration: duration * 1000, bounce: 0 });
  const [display, setDisplay] = useState("0");

  useEffect(() => {
    if (inView && start) mv.set(to);
  }, [inView, start, to, mv]);

  useEffect(() => spring.on("change", (v) => setDisplay(Math.round(v).toLocaleString())), [spring]);

  return (
    <span ref={ref}>
      {prefix}
      {display}
      {suffix}
    </span>
  );
}
