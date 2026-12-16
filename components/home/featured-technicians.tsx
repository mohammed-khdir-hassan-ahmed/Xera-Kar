import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SectionHeading } from "@/components/shared/section-heading";
import { TechnicianGrid } from "@/components/technicians/technician-grid";
import { getFeaturedTechnicians } from "@/lib/data/technicians";

export async function FeaturedTechnicians() {
  const technicians = await getFeaturedTechnicians(4);
  return (
    <section className="container mx-auto px-4 py-20">
      <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
        <SectionHeading
          align="start"
          eyebrow="باشترینەکان"
          title="تەکنیکارە بەرزترین هەڵسەنگێنراوەکان"
          description="هەموویان پشتڕاستکراونەتەوە و لەلایەن کڕیارانەوە هەڵسەنگێنراون."
        />
        <Button asChild variant="outline" size="xl" className="rounded-full px-6">
          <Link href="/technicians">
            بینینی هەموو تەکنیکارەکان
            <ArrowLeft />
          </Link>
        </Button>
      </div>
      <div className="mt-10">
        <TechnicianGrid technicians={technicians} />
      </div>
    </section>
  );
}
