type Props = { index: string; title: string; items: { q: string; a: string }[] };

export default function Faq({ index, title, items }: Props) {
  return (
    <section id="faq" aria-labelledby="faq-h" className="py-16 md:py-28">
      <div className="mx-auto max-w-[1200px] px-[var(--pad,24px)]">
        <h2 id="faq-h" className="text-[clamp(26px,3.4vw,36px)] font-semibold">
          <span className="idx" aria-hidden="true">[{index}]</span> {title}
        </h2>
        <div className="mt-10 border-t border-[var(--color-rule)]">
          {items.map((it) => (
            <details key={it.q} className="border-b border-[var(--color-rule)]">
              <summary className="cursor-pointer py-4 text-[15px] font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-ink)]">
                {it.q}
              </summary>
              <p className="max-w-[620px] pb-4 text-[14px] leading-relaxed text-[var(--color-ink-2)]">{it.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
