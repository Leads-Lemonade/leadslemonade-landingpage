import Link from "next/link";
import Footer from "@/components/layout/Footer";
import Navbar from "@/components/layout/Navbar";

export default function NotFound() {
  return (
    <>
      <Navbar />
      <main id="main" className="mx-auto min-h-screen max-w-[1200px] px-[var(--pad,24px)] pt-32 pb-24">
        <h1 className="text-[clamp(34px,5vw,56px)] leading-[1.05]">Page not found</h1>
        <p className="mt-5 text-[var(--color-ink-2)]">This link may be out of date.</p>
        <Link href="/" className="btn-secondary mt-8">Back to homepage</Link>
      </main>
      <Footer />
    </>
  );
}
