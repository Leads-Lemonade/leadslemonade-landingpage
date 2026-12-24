"use client";

import { Fragment, useRef } from "react";
import { gsap, useGSAP, reduced } from "@/lib/gsap";
import { ctaHref, SEARCH_HREF } from "@/lib/cta";
import LemonPress from "@/components/figures/LemonPress";

type Demo = {
  query: string;
  filters: string[];
  status: string;
  columns: string[];
  rows: string[][];
  footer: string;
  note: string;
};

type HeroProps = {
  titleLines: string[];
  sub: string;
  primary: string;
  secondary?: string;
  assurances?: string[];
  demo: Demo;
};

export default function Hero({ titleLines, sub, primary, secondary, assurances, demo }: HeroProps) {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const section = ref.current!;
      if (reduced()) {
        gsap.set(section, { height: "auto" });
        gsap.set(".hero-stick", { position: "static", height: "auto", overflow: "visible" });
        gsap.set(".hero-panel", { width: "100%" });
        gsap.set(".hero-ph", { display: "none" });
        return;
      }
      gsap.from(".ln > span", { yPercent: 135, duration: 1.4, stagger: 0.1, ease: "expo.out" });
      gsap.from(".hero-sub, .hero-cta, .hero-assure", { y: 14, opacity: 0, duration: 1.2, stagger: 0.08, ease: "expo.out", delay: 0.4, clearProps: "transform" });

      const inner = section.querySelector<HTMLElement>(".hero-inner")!;
      const panelWrap = section.querySelector<HTMLElement>(".hero-panel-wrap")!;

      // Initial state set once, explicitly; scrub tweens only ever go toward the final markup state.
      gsap.set(".hero-ch, .hero-status, .hero-thead", { opacity: 0 });
      gsap.set(".hero-chip", { opacity: 0, y: 6 });
      gsap.set(".hero-row", { opacity: 0, y: 10 });
      gsap.set(".hero-foot", { opacity: 0, y: 8 });
      gsap.set(".hero-ph", { opacity: 1 });
      gsap.set(".hero-panel", { width: "72%" });

      gsap
        .timeline({
          defaults: { ease: "none" },
          scrollTrigger: { trigger: section, start: "top top", end: "bottom bottom", scrub: 0.6, invalidateOnRefresh: true },
        })
        // Fade the H1 and sub through their wrapper: the entrance tween already drives .hero-sub, and two tweens on it leave it invisible after a mid-pin reload.
        .to(".hero-copy", { y: -24, opacity: 0.25, duration: 0.3 }, 0.05)
        .to(inner, { y: () => Math.min(0, -(panelWrap.offsetTop + panelWrap.offsetHeight - innerHeight + 24)), duration: 0.5 }, 0.05)
        .to(".hero-ch", { opacity: 1, duration: 0.05, stagger: { amount: 0.2 } }, 0.1)
        .to(".hero-ph", { opacity: 0, duration: 0.02 }, 0.1)
        .to(".hero-chip", { opacity: 1, y: 0, duration: 0.04, stagger: 0.04 }, 0.36)
        .to(".hero-status", { opacity: 1, duration: 0.12 }, 0.48)
        .to(".hero-panel", { width: "100%", duration: 0.22 }, 0.48)
        .to(".hero-thead", { opacity: 1, duration: 0.05 }, 0.62)
        .to(".hero-row", { opacity: 1, y: 0, duration: 0.05, stagger: 0.05 }, 0.64)
        .to(".hero-foot", { opacity: 1, y: 0, duration: 0.05 }, 0.8);
    },
    { scope: ref }
  );

  const td = "border-b border-[var(--color-rule)] px-4 py-2 text-[13px] whitespace-nowrap";

  return (
    <section ref={ref} id="hero" aria-labelledby="hero-h" className="relative h-[240vh] md:h-[300vh]">
      <style>{`
        #hero { --peek: 72px; }
        @media (min-width: 1024px) { #hero { --peek: 96px; } }
        .hero-top { min-height: calc(100vh - var(--peek) - 12vh); }
        .hero-caret { display:inline-block; width:1px; height:1.1em; margin-left:2px; background:var(--color-ink); vertical-align:text-bottom; animation:hero-blink 1.1s steps(1) infinite; }
        @keyframes hero-blink { 50% { opacity:0 } }
        @media (prefers-reduced-motion: reduce) { .hero-caret { animation:none } }
      `}</style>
      <div className="hero-stick sticky top-0 h-screen overflow-hidden">
        <div className="hero-inner flex flex-col pt-[12vh]">
          <div className="hero-top mx-auto grid w-full max-w-[1200px] items-center gap-10 px-[var(--pad,24px)] lg:grid-cols-12">
            <div className="hero-head lg:col-span-6">
              <div className="hero-copy">
                <h1 id="hero-h" className="text-[clamp(34px,5vw,56px)] font-semibold leading-[1.05] tracking-[-0.02em]">
                  {titleLines.map((l, i) => (
                    <Fragment key={l}>
                      <span className="ln">
                        <span>{l}</span>
                      </span>
                      {i < titleLines.length - 1 && " "}
                    </Fragment>
                  ))}
                </h1>
                <p className="hero-sub mt-5 max-w-[560px] text-[15px] leading-relaxed text-[var(--color-ink-2)]">{sub}</p>
              </div>
              <div className="hero-cta mt-7 flex flex-wrap items-center gap-3">
                <a className="btn-primary" href={ctaHref("hero")}>{primary}</a>
                {secondary && <a className="btn-secondary" href={SEARCH_HREF}>{secondary}</a>}
              </div>
              {assurances && (
                <ul className="hero-assure mono mt-3 flex list-none flex-wrap gap-x-4 gap-y-1 p-0">
                  {assurances.map((a) => (
                    <li key={a} className="whitespace-nowrap">{a}</li>
                  ))}
                </ul>
              )}
            </div>
            <div className="mx-auto w-full max-w-[480px] lg:col-span-6 lg:mr-0 lg:ml-auto lg:max-w-[560px]">
              <LemonPress />
            </div>
          </div>

          <div className="hero-panel-wrap mx-auto mt-0 w-full max-w-[1200px] px-[var(--pad,24px)]">
            <div
              className="hero-panel mx-auto rounded-[var(--radius-card)] border border-[var(--color-rule)] bg-[var(--color-card)] [box-shadow:var(--shadow-lift)]"
              style={{ width: "72%" }}
            >
              <p className="relative flex items-center border-b border-[var(--color-rule)] px-4 py-3 text-[16px]">
                <span className="hero-q">
                  {demo.query.split("").map((ch, k) => (
                    <span key={k} className="hero-ch">{ch}</span>
                  ))}
                </span>
                <span className="hero-caret" aria-hidden="true" />
                <span className="hero-ph mono absolute left-4 text-[12px] text-[var(--color-muted)]" style={{ opacity: 0 }} aria-hidden="true">
                  Describe who you want
                </span>
              </p>
              <div className="flex flex-wrap gap-2 px-4 pt-3 pb-1">
                {demo.filters.map((f) => (
                  <span key={f} className="hero-chip mono rounded-[var(--radius-ctl,4px)] border border-[var(--color-rule)] bg-[var(--color-paper-2)] px-2 py-0.5 text-[12px]">
                    {f}
                  </span>
                ))}
              </div>
              <p className="hero-status mono px-4 py-2 text-[12px] text-[var(--color-muted)]">{demo.status}</p>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[640px] border-collapse text-left">
                  <thead className="hero-thead">
                    <tr>
                      {demo.columns.map((c) => (
                        <th key={c} className="mono border-y border-[var(--color-rule)] px-4 py-2 text-[11px] font-medium whitespace-nowrap text-[var(--color-muted)]">
                          {c}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {demo.rows.map((r) => (
                      <tr key={r[0]} className="hero-row">
                        <td className={td}>{r[0]}</td>
                        <td className={td}>{r[1]}</td>
                        <td className={td}>{r[2]}</td>
                        <td className={`${td} ${r[3] === "Hidden until reveal" ? "text-[var(--color-muted)]" : "mono"}`}>{r[3].replace(/^(.)[^@]*@/, "$1***@")}</td>
                        <td className={td}>
                          <span className={r[4] === "Verified" ? "badge-ok" : "badge-warn"}>{r[4]}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="hero-foot mono px-4 py-3 text-[12px] text-[var(--color-muted)]">{demo.footer}</p>
            </div>
            <p className="mono mt-3 text-center text-[12px] text-[var(--color-muted)]">{demo.note}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
