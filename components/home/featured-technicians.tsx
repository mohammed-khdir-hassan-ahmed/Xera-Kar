import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { TechnicianGrid } from "@/components/technicians/technician-grid";
import { getFeaturedTechnicians } from "@/lib/data/technicians";

export async function FeaturedTechnicians() {
  const technicians = await getFeaturedTechnicians(6);
  return (
    <section className="py-8 sm:py-14">
      <div className="container mx-auto max-w-6xl px-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold tracking-tight text-foreground sm:text-2xl">باشترین وەستاکانمان</h2>
            <p className="mt-0.5 hidden text-sm text-muted-foreground sm:block">
              هەموویان پشتڕاستکراونەتەوە و لەلایەن کڕیارانەوە هەڵسەنگێنراون.
            </p>
          </div>
          <Link
            href="/technicians"
            className="inline-flex shrink-0 items-center gap-1 rounded-full bg-brand/10 px-3.5 py-1.5 text-xs font-bold text-brand transition-colors hover:bg-brand hover:text-white sm:text-sm dark:bg-brand/20 dark:text-[#7da0ff]"
          >
            هەموو ببینە
            <ArrowLeft className="size-3.5 sm:size-4" />
          </Link>
        </div>

        <div className="mt-5 sm:mt-7">
          <TechnicianGrid technicians={technicians} />
        </div>
      </div>
    </section>
  );
}
