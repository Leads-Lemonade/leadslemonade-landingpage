"use client";

import Footer from "@/components/layout/Footer";
import Navbar from "@/components/layout/Navbar";

export default function BlogError({ unstable_retry }: { unstable_retry: () => void }) {
  return (
    <>
      <Navbar />
      <main id="main" className="mx-auto min-h-screen max-w-[1200px] px-[var(--pad,24px)] pt-32 pb-24">
        <h1 className="text-[clamp(34px,5vw,56px)] leading-[1.05]">Unable to load this page</h1>
        <p className="mt-5 text-[var(--color-ink-2)]">
          Try again, or email <a href="mailto:support@leadslemonade.com" className="underline">support@leadslemonade.com</a>.
        </p>
        <button type="button" className="btn-secondary mt-8" onClick={() => unstable_retry()}>Try again</button>
      </main>
      <Footer />
    </>
  );
}
