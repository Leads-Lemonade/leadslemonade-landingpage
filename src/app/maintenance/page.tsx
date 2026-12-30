"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { track } from "@vercel/analytics";

const focusOnMount = (el: HTMLElement | null) => el?.focus();

export default function MaintenancePage() {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function handleSubscribe(e: React.FormEvent) {
    e.preventDefault();
    if (!email || isSubmitting) return;

    const accessKey = process.env.NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY;
    if (!accessKey) {
      setError("Unable to join the waitlist. Email support@leadslemonade.com.");
      return;
    }

    const params = new URLSearchParams(window.location.search);
    const source = params.get("source");
    const plan = params.get("plan");
    const tags = {
      ...(source && ["nav", "hero", "final-cta", "pricing"].includes(source) ? { cta_location: source } : {}),
      ...(plan && ["micro", "thousand", "monthly", "topup"].includes(plan) ? { plan } : {}),
    };

    setIsSubmitting(true);
    setError("");

    try {
      const response = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          access_key: accessKey,
          subject: "New Waitlist Subscriber - LeadsLemonade",
          email: email,
          message: "A new user joined the waitlist for the launch.",
          ...tags,
        }),
      });
      
      const result = await response.json();
      if (result.success) {
        setSubmitted(true);
        track("waitlist_signup_completed", tags);
      } else {
        setError("Unable to join the waitlist. Try again, or email support@leadslemonade.com.");
      }
    } catch {
      setError("Failed to connect. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="flex min-h-screen flex-col bg-[var(--color-paper)] text-[var(--color-ink)]">
      <header className="mx-auto w-full max-w-[1200px] px-[var(--pad,24px)] pt-6">
        <Link href="/" className="inline-flex items-center">
          <Image src="/logo-ink-wordmark.png" alt="LeadsLemonade" width={211} height={40} priority className="h-[40px] w-auto" />
        </Link>
      </header>

      <section aria-labelledby="maintenance-h" className="mx-auto flex w-full max-w-[1200px] flex-1 flex-col items-center justify-center px-[var(--pad,24px)] py-16 text-center md:py-24">
        <p className="mono">Waitlist</p>
        <h1 id="maintenance-h" className="mt-4 text-[clamp(34px,5vw,56px)] font-semibold leading-[1.05] tracking-[-0.02em]">
          We&apos;re not live yet
        </h1>
        <p className="mt-5 max-w-[560px] text-[15px] leading-relaxed text-[var(--color-ink-2)]">
          LeadsLemonade is still being finished. Leave your email and we&apos;ll write to you once, when it opens.
        </p>

        <div className="mt-8 w-full max-w-md">
          {submitted ? (
            <div role="status" className="rounded-[var(--radius-card)] border border-[var(--color-rule)] bg-[var(--color-card)] p-6 [box-shadow:var(--shadow-lift)]">
              <span aria-hidden="true" className="material-symbols-outlined mb-2 text-[var(--color-ok-fg)]">check_circle</span>
              <h2 ref={focusOnMount} tabIndex={-1} className="text-xl">You&apos;re on the list</h2>
              <p className="mt-1 break-words text-[15px] text-[var(--color-ink-2)]">We&apos;ll email {email} when LeadsLemonade opens.</p>
            </div>
          ) : (
            <form onSubmit={handleSubscribe} className="flex flex-col gap-2 sm:flex-row">
              <label htmlFor="waitlist-email" className="sr-only">Email address</label>
              <input
                id="waitlist-email"
                type="email"
                autoComplete="email"
                required
                placeholder="you@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="h-10 min-w-0 sm:flex-1 rounded-[var(--radius-input)] border border-[var(--color-muted)] bg-[var(--color-card)] px-3 text-base text-[var(--color-ink)] placeholder:text-[var(--color-muted)]"
              />
              <button type="submit" aria-disabled={isSubmitting} className="btn-primary whitespace-nowrap aria-disabled:cursor-not-allowed aria-disabled:opacity-70">
                {isSubmitting ? "Sending…" : "Join the waitlist"}
              </button>
            </form>
          )}
          {error && (
            <p role="alert" className="mt-3 text-sm text-[var(--color-warn-fg)]">{error}</p>
          )}
        </div>

        <Link href="/" className="mt-8 text-sm text-[var(--color-ink-2)] underline underline-offset-4 hover:text-[var(--color-ink)]">
          Back to homepage
        </Link>
      </section>
    </main>
  );
}
