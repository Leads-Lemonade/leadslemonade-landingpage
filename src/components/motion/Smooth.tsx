"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import { gsap, ScrollTrigger, reduced } from "@/lib/gsap";

// The section a link opened the page at. Empty after a reload or Back: there the browser restores the position itself.
let arrival =
  typeof window !== "undefined" && (performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined)?.type === "navigate"
    ? location.hash.slice(1)
    : "";

export default function Smooth() {
  useEffect(() => {
    if (reduced()) return;
    const lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.95 });
    const tick = (t: number) => lenis.raf(t * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    lenis.on("scroll", ScrollTrigger.update);

    let lastLink: HTMLElement | null | undefined;
    const focusHeading = (hash: string) => {
      const heading = document.getElementById(`${hash.slice(1)}-h`);
      if (!heading) return;
      heading.tabIndex = -1;
      heading.style.outline = "none";
      heading.focus({ preventScroll: true });
    };

    const onClick = (e: MouseEvent) => {
      // A modified click asks for a new tab or window: leave the address and focus of this one alone.
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.<HTMLAnchorElement>('a[href^="#"]:not([href="#main"]), a[href^="/#"]');
      const hash = a?.hash;
      if (!hash || hash === "#") return;
      const target = document.querySelector<HTMLElement>(hash);
      if (!target) return;
      e.preventDefault();
      lenis.scrollTo(target, { duration: 1.6 });
      if (hash !== location.hash) history.pushState(null, "", hash);
      lastLink = a;
      focusHeading(hash);
    };
    document.addEventListener("click", onClick);

    // On Back the browser restores the old position. A smooth scroll still running would drag the page away from it, and so would the next Tab if focus stayed in the section.
    const onPop = () => {
      lenis.stop();
      lenis.start();
      if (location.hash) return focusHeading(location.hash);
      // A link in the phone menu is gone once the menu closes; the menu button stands in for it.
      const link = lastLink?.isConnected ? lastLink : document.querySelector<HTMLElement>("header button");
      link?.focus({ preventScroll: true });
    };
    window.addEventListener("popstate", onPop);

    // A visitor who has already scrolled is not pulled back to the section.
    lenis.on("virtual-scroll", () => {
      arrival = "";
    });

    let alive = true;
    document.fonts.ready.then(() => {
      if (!alive) return;
      ScrollTrigger.refresh();
      // The browser jumped before the pinned section had its scroll length, so it stopped short of the target.
      if (arrival) document.getElementById(arrival)?.scrollIntoView();
      arrival = "";
    });

    return () => {
      alive = false;
      document.removeEventListener("click", onClick);
      window.removeEventListener("popstate", onPop);
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, []);
  return null;
}
