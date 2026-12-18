import { Suspense } from "react";
import { CategoriesSection, CategoriesSectionSkeleton } from "@/components/home/categories-section";
import { FaqSection } from "@/components/home/faq-section";
import { FeaturedTechnicians } from "@/components/home/featured-technicians";
import { Hero } from "@/components/home/hero";
import { HowItWorks } from "@/components/home/how-it-works";
import { JoinCta } from "@/components/home/join-cta";
import { TestimonialsSection } from "@/components/home/testimonials-section";
import { TrustGuarantees } from "@/components/home/trust-guarantees";
import { TechnicianGridSkeleton } from "@/components/technicians/technician-grid";

export default function HomePage() {
  return (
    <>
      <Hero />
      <Suspense fallback={<CategoriesSectionSkeleton />}>
        <CategoriesSection />
      </Suspense>
      <Suspense
        fallback={
          <div className="container mx-auto max-w-6xl px-4 py-10">
            <TechnicianGridSkeleton count={6} />
          </div>
        }
      >
        <FeaturedTechnicians />
      </Suspense>
      <HowItWorks />
      <TrustGuarantees />
      <Suspense fallback={null}>
        <TestimonialsSection />
      </Suspense>
      <FaqSection />
      <JoinCta />
    </>
  );
}
