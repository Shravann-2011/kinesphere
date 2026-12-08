import type { ReactNode } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export function PageHero({
  eyebrow,
  title,
  subtitle,
  image,
  tone = "clinical",
  children,
}: {
  eyebrow?: string;
  title: ReactNode;
  subtitle?: string;
  image: string;
  tone?: "clinical" | "performance";
  children?: ReactNode;
}) {
  return (
    <section
      className={cn(
        "relative min-h-[80svh] flex items-end overflow-hidden text-white",
        tone === "clinical" ? "bg-[color:var(--clinical-deep)]" : "bg-[color:var(--ink)]",
      )}
    >
      <motion.img
        src={image}
        alt=""
        className="absolute inset-0 w-full h-full object-cover"
        style={{ opacity: tone === "clinical" ? 0.55 : 0.45 }}
        initial={{ scale: 1.08 }}
        animate={{ scale: 1 }}
        transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
      />
      <div
        className={cn(
          "absolute inset-0",
          tone === "clinical"
            ? "bg-gradient-to-t from-[color:var(--clinical-deep)] via-[color:var(--clinical-deep)]/60 to-transparent"
            : "bg-gradient-to-t from-[color:var(--ink)] via-[color:var(--ink)]/70 to-transparent",
        )}
      />
      <div className="relative max-w-7xl mx-auto px-6 lg:px-10 pt-40 pb-16 lg:py-32 w-full">
        {eyebrow && (
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-xs uppercase tracking-[0.25em] text-accent"
          >
            {eyebrow}
          </motion.p>
        )}
        <motion.h1
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          className="mt-5 font-display text-5xl md:text-7xl lg:text-8xl font-semibold leading-[0.98] max-w-5xl text-balance"
        >
          {title}
        </motion.h1>
        {subtitle && (
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25 }}
            className="mt-8 max-w-2xl text-lg text-white/80"
          >
            {subtitle}
          </motion.p>
        )}
        {children && <div className="mt-10">{children}</div>}
      </div>
    </section>
  );
}