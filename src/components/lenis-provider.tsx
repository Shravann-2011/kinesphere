"use client";
import { useEffect, type ReactNode } from "react";
import { useRouterState } from "@tanstack/react-router";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

export function LenisProvider({ children }: { children: ReactNode }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.registerPlugin(ScrollTrigger);
    let raf = 0;
    let lenis: import("lenis").default | null = null;
    let cancelled = false;
    let ticker: ((t: number) => void) | null = null;
    let onResize: (() => void) | null = null;
    let onFullscreen: (() => void) | null = null;
    const onLoad = () => ScrollTrigger.refresh();
    (async () => {
      const Lenis = (await import("lenis")).default;
      if (cancelled) return;
      const instance = new Lenis({ duration: 1.1, smoothWheel: true });
      lenis = instance;
      (window as unknown as { __lenis?: unknown }).__lenis = instance;
      // keep ScrollTrigger in sync with Lenis
      instance.on("scroll", ScrollTrigger.update);
      ticker = (time: number) => {
        instance.raf(time * 1000);
      };
      gsap.ticker.add(ticker);
      gsap.ticker.lagSmoothing(0);
      const isFullscreen = () =>
        Boolean(
          document.fullscreenElement ||
            (document as unknown as { webkitFullscreenElement?: Element }).webkitFullscreenElement,
        );
      // A fullscreen video resizes the window on the way in and out. Don't
      // re-measure the page meanwhile, and put the reader back exactly where
      // they were when it closes, so nothing on the page replays or jumps.
      let savedY = 0;
      let settle = 0;
      onFullscreen = () => {
        window.clearTimeout(settle);
        if (isFullscreen()) {
          savedY = window.scrollY;
          instance.stop();
          return;
        }
        settle = window.setTimeout(() => {
          window.scrollTo(0, savedY);
          instance.scrollTo(savedY, { immediate: true, force: true });
          instance.start();
          ScrollTrigger.refresh();
        }, 250);
      };
      document.addEventListener("fullscreenchange", onFullscreen);
      document.addEventListener("webkitfullscreenchange", onFullscreen);
      // Phones fire resize whenever the address bar shows or hides while
      // scrolling; re-measuring then makes the scroll hitch. Only refresh
      // when the width really changes (rotation, desktop window resize).
      ScrollTrigger.config({ ignoreMobileResize: true });
      let lastW = window.innerWidth;
      onResize = () => {
        if (isFullscreen()) return;
        if (window.innerWidth === lastW) return;
        lastW = window.innerWidth;
        ScrollTrigger.refresh();
      };
      window.addEventListener("resize", onResize);
      window.addEventListener("load", onLoad);
      ScrollTrigger.refresh();
    })();
    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      if (ticker) gsap.ticker.remove(ticker);
      if (onResize) {
        window.removeEventListener("resize", onResize);
        window.removeEventListener("load", onLoad);
      }
      if (onFullscreen) {
        document.removeEventListener("fullscreenchange", onFullscreen);
        document.removeEventListener("webkitfullscreenchange", onFullscreen);
      }
      delete (window as unknown as { __lenis?: unknown }).__lenis;
      lenis?.destroy();
    };
  }, []);

  // recalculate every ScrollTrigger after a route change settles
  useEffect(() => {
    const raf = requestAnimationFrame(() => ScrollTrigger.refresh());
    const t = window.setTimeout(() => ScrollTrigger.refresh(), 500);
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(t);
    };
  }, [pathname]);

  return <>{children}</>;
}