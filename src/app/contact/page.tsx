"use client";

import Link from "next/link";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { useState } from "react";

const accessKey = process.env.NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY?.trim();
const supportEmail = "support@leadslemonade.com";
const focusOnMount = (el: HTMLElement | null) => el?.focus();

export default function ContactPage() {
  const [formState, setFormState] = useState({ name: "", email: "", message: "" });
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!accessKey || isSubmitting) return;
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
          subject: "New Contact Message - LeadsLemonade",
          from_name: formState.name,
          email: formState.email,
          message: formState.message,
        }),
      });

      const result = await response.json();
      if (result.success) {
        setSubmitted(true);
      } else {
        setError(`Message not sent. Try again, or email ${supportEmail}.`);
      }
    } catch {
      setError(`Message not sent. Try again, or email ${supportEmail}.`);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <>
      <Navbar />
      <main id="main" className="relative min-h-screen pt-32 pb-24 overflow-hidden">
        {/* Ambient glow */}
        <div
          className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[600px] rounded-full pointer-events-none -z-10"
          style={{ background: "color-mix(in oklch, var(--color-accent) 5%, transparent)", filter: "blur(120px)" }}
        />

        <div className="max-w-[1200px] mx-auto px-[var(--pad,24px)] grid grid-cols-1 lg:grid-cols-12 gap-16 items-start">
          {/* Left: Contact Info */}
          <div className="lg:col-span-5 space-y-12">
            <div className="space-y-6">
              <h1 className="text-5xl md:text-6xl font-black tracking-tighter leading-tight" style={{ color: "var(--color-ink)" }}>
                Have something in mind?{" "}
                <span style={{ color: "var(--color-accent-deep)" }}>Contact us</span>
              </h1>
              <p className="text-lg leading-relaxed max-w-md" style={{ color: "var(--color-muted)" }}>
                Our team is here to help you scale. Send us a message and
                we&apos;ll get back to you shortly.
              </p>
            </div>

            {/* Contact Methods */}
            <div className="space-y-4">
              {[
                {
                  icon: "mail",
                  label: "Email Support",
                  value: supportEmail,
                  accent: "var(--color-accent-deep)",
                  iconBg: "color-mix(in oklch, var(--color-accent) 10%, transparent)",
                },
              ].map((contact) => (
                <div
                  key={contact.label}
                  className="flex items-start gap-4 p-6 rounded-xl border"
                  style={{ background: "var(--color-card)", borderColor: "var(--color-rule)" }}
                >
                  <div className="w-12 h-12 rounded-lg hidden sm:flex items-center justify-center"
                    style={{ background: contact.iconBg }}>
                    <span aria-hidden="true" className="material-symbols-outlined" style={{ color: contact.accent }}>
                      {contact.icon}
                    </span>
                  </div>
                  <div>
                    <p className="text-xs font-bold uppercase tracking-widest mb-1" style={{ color: contact.accent }}>
                      {contact.label}
                    </p>
                    <a href={`mailto:${contact.value}`} className="font-medium underline" style={{ color: "var(--color-ink)" }}>{contact.value}</a>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right: Contact Form */}
          <div className="lg:col-span-7">
            <div
              className="p-10 md:p-12 rounded-[var(--radius-card)] border border-[var(--color-rule)] bg-[var(--color-card)]"
            >
              <h2 className="text-2xl font-bold mb-8 tracking-tight" style={{ color: "var(--color-ink)" }}>
                Send us a message
              </h2>

              {!accessKey ? (
                <p style={{ color: "var(--color-muted)" }}>
                  Email us at <a href={`mailto:${supportEmail}`} className="underline">{supportEmail}</a>.
                </p>
              ) : submitted ? (
                <div role="status" className="text-center py-16">
                  <div
                    className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6"
                    style={{ background: "var(--color-ok-bg)" }}
                  >
                    <span aria-hidden="true" className="material-symbols-outlined text-3xl!" style={{ color: "var(--color-ok-fg)", fontVariationSettings: "'FILL' 1" }}>
                      check_circle
                    </span>
                  </div>
                  <h3 ref={focusOnMount} tabIndex={-1} className="text-2xl font-bold mb-4" style={{ color: "var(--color-ink)" }}>Message sent</h3>
                  <p style={{ color: "var(--color-muted)" }}>We&apos;ll get back to you shortly.</p>
                </div>
              ) : (
                <form id="contact-form" className="space-y-6" onSubmit={handleSubmit}>
                  <div className="space-y-2">
                    <label htmlFor="contact-name" className="text-xs font-bold uppercase tracking-widest ml-1" style={{ color: "var(--color-muted)" }}>
                      Full Name
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      autoComplete="name"
                      required
                      placeholder="John Doe"
                      value={formState.name}
                      onChange={(e) => setFormState({ ...formState, name: e.target.value })}
                      className="w-full rounded-[var(--radius-input)] px-4 py-4 outline-none transition-[border-color,box-shadow] placeholder:text-muted"
                      style={{
                        background: "var(--color-paper-2)",
                        border: "1px solid var(--color-muted)",
                        color: "var(--color-ink)",
                      }}
                      onFocus={(e) => {
                        e.target.style.borderColor = "var(--color-accent-deep)";
                        e.target.style.boxShadow = "0 0 0 3px color-mix(in oklch, var(--color-accent) 10%, transparent)";
                      }}
                      onBlur={(e) => {
                        e.target.style.borderColor = "var(--color-muted)";
                        e.target.style.boxShadow = "none";
                      }}
                    />
                  </div>

                  <div className="space-y-2">
                    <label htmlFor="contact-email" className="text-xs font-bold uppercase tracking-widest ml-1" style={{ color: "var(--color-muted)" }}>
                      Email Address
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      autoComplete="email"
                      required
                      placeholder="john@company.com"
                      value={formState.email}
                      onChange={(e) => setFormState({ ...formState, email: e.target.value })}
                      className="w-full rounded-[var(--radius-input)] px-4 py-4 outline-none transition-[border-color,box-shadow] placeholder:text-muted"
                      style={{
                        background: "var(--color-paper-2)",
                        border: "1px solid var(--color-muted)",
                        color: "var(--color-ink)",
                      }}
                      onFocus={(e) => {
                        e.target.style.borderColor = "var(--color-accent-deep)";
                        e.target.style.boxShadow = "0 0 0 3px color-mix(in oklch, var(--color-accent) 10%, transparent)";
                      }}
                      onBlur={(e) => {
                        e.target.style.borderColor = "var(--color-muted)";
                        e.target.style.boxShadow = "none";
                      }}
                    />
                  </div>

                  <div className="space-y-2">
                    <label htmlFor="contact-message" className="text-xs font-bold uppercase tracking-widest ml-1" style={{ color: "var(--color-muted)" }}>
                      Message
                    </label>
                    <textarea
                      id="contact-message"
                      required
                      rows={5}
                      placeholder="How can LeadsLemonade help you scale?"
                      value={formState.message}
                      onChange={(e) => setFormState({ ...formState, message: e.target.value })}
                      className="w-full rounded-[var(--radius-input)] px-4 py-4 outline-none transition-[border-color,box-shadow] resize-none placeholder:text-muted"
                      style={{
                        background: "var(--color-paper-2)",
                        border: "1px solid var(--color-muted)",
                        color: "var(--color-ink)",
                      }}
                      onFocus={(e) => {
                        e.target.style.borderColor = "var(--color-accent-deep)";
                        e.target.style.boxShadow = "0 0 0 3px color-mix(in oklch, var(--color-accent) 10%, transparent)";
                      }}
                      onBlur={(e) => {
                        e.target.style.borderColor = "var(--color-muted)";
                        e.target.style.boxShadow = "none";
                      }}
                    />
                  </div>

                  <button
                    type="submit"
                    aria-disabled={isSubmitting}
                    id="contact-submit-btn"
                    className="btn-primary w-full aria-disabled:cursor-not-allowed aria-disabled:opacity-70"
                  >
                    {isSubmitting ? "Sending…" : "Send message"}
                  </button>
                  {error && <p role="alert" className="text-center text-sm" style={{ color: "var(--color-warn-fg)" }}>{error}</p>}
                  <p className="text-center text-xs" style={{ color: "var(--color-muted)" }}>
                    By sending this form, you agree to our <Link href="/privacy-policy" className="underline">privacy policy</Link>.
                  </p>
                </form>
              )}
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
