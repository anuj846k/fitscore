import { Features } from "@/components/features";
import { FreeSection } from "@/components/free-section";
import { Hero } from "@/components/hero";
import { HowItWorks } from "@/components/how-it-works";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main id="top">
        <Hero />
        <HowItWorks />
        <Features />
        <FreeSection />
      </main>
      <SiteFooter />
    </>
  );
}
