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
      if (reduced()) return;
      gsap.from(".ln > span", { yPercent: 135, duration: 1.4, stagger: 0.1, ease: "expo.out" });
      gsap.from(".hero-sub, .hero-cta, .hero-assure", { y: 14, opacity: 0, duration: 1.2, stagger: 0.08, ease: "expo.out", delay: 0.4, clearProps: "transform" });
      // The query types itself over the prompt once, on a clock. The markup is the finished state and no text depends on scroll, so a reload anywhere ends readable.
      gsap.from(".hero-ch", { opacity: 0, duration: 0.05, stagger: { amount: 0.8 }, delay: 0.6 });
      gsap.from(".hero-ph", { opacity: 1, duration: 0.05, delay: 0.6 });
    },
    { scope: ref }
  );

  const td = "border-b border-[var(--color-rule)] px-4 py-2 text-[13px] whitespace-nowrap";
  // Phones show two columns: company and email move under the name, and the title, the same in every row, drops out.
  const wide = "hidden md:table-cell";

  return (
    <section ref={ref} id="hero" aria-labelledby="hero-h" className="flex min-h-screen flex-col pt-22 pb-6">
      <style>{`
        .hero-caret { display:inline-block; width:1px; height:1.1em; margin-left:2px; background:var(--color-ink); vertical-align:text-bottom; animation:hero-blink 1.1s steps(1) infinite; }
        @keyframes hero-blink { 50% { opacity:0 } }
        @media (prefers-reduced-motion: reduce) { .hero-caret { animation:none } }
        @keyframes hero-widen { from { width:72% } }
        @media (min-width: 64rem) and (prefers-reduced-motion: no-preference) {
          .hero-panel { animation:hero-widen linear both; animation-timeline:scroll(root); animation-range:0 50vh; }
        }
      `}</style>
      <div className="mx-auto grid w-full max-w-[1200px] flex-1 content-center items-center gap-4 px-[var(--pad,24px)] lg:grid-cols-12 lg:gap-10">
        <div className="hero-head lg:col-span-6">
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

      <div className="mx-auto mt-4 w-full max-w-[1200px] px-[var(--pad,24px)] lg:mt-8">
        <div className="hero-panel mx-auto w-full rounded-[var(--radius-card)] border border-[var(--color-rule)] bg-[var(--color-card)] [box-shadow:var(--shadow-lift)]">
          <div className="flex flex-wrap items-center justify-between gap-x-4 border-b border-[var(--color-rule)] px-4 py-3">
            <p className="relative text-[16px]">
              <span className="hero-q">
                {demo.query.split("").map((ch, k) => (
                  <span key={k} className="hero-ch">{ch}</span>
                ))}
              </span>
              <span className="hero-caret" aria-hidden="true" />
              <span className="hero-ph mono absolute top-1 left-0 text-[12px] text-[var(--color-muted)]" style={{ opacity: 0 }} aria-hidden="true">
                Describe who you want
              </span>
            </p>
            <p className="mono">{demo.note}</p>
          </div>
          <div className="flex flex-wrap gap-2 px-4 pt-3 pb-1">
            {demo.filters.map((f) => (
              <span key={f} className="mono rounded-[var(--radius-ctl,4px)] border border-[var(--color-rule)] bg-[var(--color-paper-2)] px-2 py-0.5 text-[12px]">
                {f}
              </span>
            ))}
          </div>
          <p className="mono px-4 py-2">{demo.status}</p>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr>
                  {demo.columns.map((c, i) => (
                    <th key={c} className={`mono border-y border-[var(--color-rule)] px-4 py-2 text-[11px] font-medium whitespace-nowrap text-[var(--color-muted)] ${i > 0 && i < 4 ? wide : ""}`}>
                      {c}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {demo.rows.map((r) => {
                  const email = (
                    <span className={r[3] === "Cannot be revealed" ? "text-[var(--color-muted)]" : "mono md:text-[13px]"}>{r[3].replace(/^(.)[^@]*@/, "$1***@")}</span>
                  );
                  return (
                    <tr key={r[0]}>
                      <td className={`${td} max-md:whitespace-normal`}>
                        {r[0]} <span className="ml-1 text-[var(--color-ink-2)] md:hidden">{r[2]}</span>
                        <span className="block [overflow-wrap:anywhere] md:hidden">{email}</span>
                      </td>
                      <td className={`${td} ${wide}`}>{r[1]}</td>
                      <td className={`${td} ${wide}`}>{r[2]}</td>
                      <td className={`${td} ${wide}`}>{email}</td>
                      <td className={td}>
                        <span className={r[4] === "Verified" ? "badge-ok" : "badge-warn"}>{r[4]}</span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p className="mono px-4 py-3 text-[12px] text-[var(--color-muted)]">{demo.footer}</p>
        </div>
      </div>
    </section>
  );
}
