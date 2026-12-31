import { CTA } from "@/components/marketing/cta";
import { Faq } from "@/components/marketing/faq";
import { Features } from "@/components/marketing/features";
import { Hero } from "@/components/marketing/hero";
import { Modules } from "@/components/marketing/modules";
import { Pricing } from "@/components/marketing/pricing";
import { Screenshots } from "@/components/marketing/screenshots";
import { Announcement } from "@/components/marketing/announcement";
import { Footer } from "@/components/marketing/footer";
import { Header } from "@/components/marketing/header";
import { BackToTop } from "@/components/marketing/back-to-top";

export default function HomePage() {
  return (
    <>
      <Announcement />
      <Header />
      <main>
        <Hero />
        <Features />
        <Modules />
        <Screenshots />
        <Pricing />
        <Faq />
        <CTA />
      </main>
      <Footer />
      <BackToTop />
    </>
  );
}
