import type { Metadata } from "next";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import Smooth from "@/components/motion/Smooth";
import Hero from "@/components/sections/Hero";
import HowItWorks from "@/components/sections/HowItWorks";
import Why from "@/components/sections/Why";
import DataSection from "@/components/sections/DataSection";
import Compare from "@/components/sections/Compare";
import Pricing from "@/components/sections/Pricing";
import Faq from "@/components/sections/Faq";
import Trust from "@/components/sections/Trust";
import FinalCta from "@/components/sections/FinalCta";
import landing from "@/content/landing.json";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default function HomePage() {
  return (
    <>
      <Smooth />
      <Navbar />
      <main id="main">
        <Hero {...landing.hero} />
        <HowItWorks {...landing.how} demo={landing.hero.demo} />
        <Why {...landing.why} />
        <Trust id="audience" {...landing.audience} />
        <DataSection {...landing.data} />
        <Trust id="outputs" {...landing.outputs} />
        <Compare {...landing.compare} />
        <Pricing {...landing.pricing} />
        <Faq {...landing.faq} />
        <Trust {...landing.trust} />
        <FinalCta {...landing.cta} />
      </main>
      <Footer />
    </>
  );
}
