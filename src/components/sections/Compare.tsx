"use client";

import { useRef } from "react";
import { gsap, useGSAP, reduced } from "@/lib/gsap";

type Source = { name: string; checked: string; links: { label: string; url: string }[] };
type Props = { index: string; title: string; intro: string; columns: string[]; rows: string[][]; sources: Source[] };

export default function Compare({ index, title, intro, columns, rows, sources }: Props) {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (reduced()) return;
      gsap.from(".cmp-reveal", {
        y: 16,
        opacity: 0,
        duration: 1.2,
        stagger: 0.06,
        ease: "expo.out",
        clearProps: "transform",
        scrollTrigger: { trigger: ref.current, start: "top 75%" },
      });
    },
    { scope: ref }
  );

  const td = "border-b border-[var(--color-rule)] px-2 sm:px-4 py-3 leading-snug";

  return (
    <section ref={ref} id="compare" aria-labelledby="compare-h" className="py-16 md:py-28">
      <div className="mx-auto max-w-[1200px] px-[var(--pad,24px)]">
        <h2 id="compare-h" className="cmp-reveal text-[clamp(26px,3.4vw,36px)] font-semibold">
          <span className="idx" aria-hidden="true">[{index}]</span> {title}
        </h2>
        <p className="cmp-reveal mt-4 max-w-[48ch] text-[14px] leading-relaxed text-[var(--color-ink-2)]">{intro}</p>

        <div tabIndex={0} role="region" aria-label="Comparison table" data-lenis-prevent-horizontal className="cmp-reveal mt-10 overflow-x-auto rounded-[var(--radius-card)] border border-[var(--color-rule)] bg-[var(--color-card)]">
          <table className="w-full min-w-[860px] border-separate border-spacing-0 text-left">
            <thead>
              <tr>
                {columns.map((c, i) => (
                  <th key={i} scope="col" className={`mono border-b border-[var(--color-rule)] px-2 sm:px-4 py-2 text-[12px] font-medium whitespace-nowrap text-[var(--color-muted)] ${i === 0 ? "sticky left-0 bg-[var(--color-card)]" : ""}`}>
                    {c}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r[0]} className={r[0] === "LeadsLemonade" ? "bg-[var(--color-accent-tint)]" : "bg-[var(--color-card)]"}>
                  <th scope="row" className={`${td} sticky left-0 bg-inherit text-[14px] font-semibold whitespace-nowrap`}>{r[0]}</th>
                  {r.slice(1).map((v, i) => (
                    <td key={i} className={`${td} mono text-[13px] ${i < 2 ? "whitespace-nowrap" : ""}`}>{v}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mono mt-2 lg:hidden">Scroll the table sideways for all {columns.length} columns.</p>
        <ul className="cmp-reveal mono mt-4 list-none space-y-1 p-0 text-[12px] text-[var(--color-muted)]">
          {sources.map((s) => (
            <li key={s.name} className="flex flex-wrap items-baseline gap-x-4">
              {s.links.map((l) => (
                <a key={l.url} href={l.url} className="py-1 underline underline-offset-[0.16em]">{`${s.name}: ${l.label}`}</a>
              ))}
              <span>{`Checked ${s.checked}`}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
