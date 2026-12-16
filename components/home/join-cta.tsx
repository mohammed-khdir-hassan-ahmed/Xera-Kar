import Link from "next/link";
import { BadgeDollarSign, CalendarCheck, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";

const PERKS = [
  { icon: BadgeDollarSign, label: "داهاتی زیاتر بێ کۆمیسیۆنی شاراوە" },
  { icon: CalendarCheck, label: "کاتی کارکردن خۆت دیاری بکە" },
  { icon: TrendingUp, label: "ناوبانگ و هەڵسەنگاندنی خۆت دروست بکە" },
];

export function JoinCta() {
  return (
    <section className="container mx-auto px-4 pb-20">
      <div className="relative isolate overflow-hidden rounded-3xl border border-white/10 bg-navy px-6 py-12 text-white shadow-2xl shadow-navy/15 sm:px-12 lg:py-16 dark:bg-navy-800/90 dark:shadow-black/40">
        <div aria-hidden className="absolute -end-20 -top-20 -z-10 size-80 rounded-full bg-brand/30 blur-[100px]" />
        <div className="grid items-center gap-10 lg:grid-cols-[1.4fr_1fr]">
          <div className="space-y-5">
            <h2 className="text-3xl leading-snug font-bold md:text-4xl">
              تەکنیکاریت؟ <span className="text-[#6b8eff]">کارەکانت لێرە چاوەڕێتن.</span>
            </h2>
            <p className="max-w-xl text-lg text-navy-100/80">
              تۆمار بکە، پسپۆڕییەکەت دیاری بکە و ڕاستەوخۆ داواکاریی کڕیارانی ناوچەکەت وەربگرە.
            </p>
            <ul className="grid gap-3 sm:grid-cols-3">
              {PERKS.map((perk) => (
                <li key={perk.label} className="flex items-center gap-2 rounded-xl bg-white/5 px-3 py-2.5 text-sm ring-1 ring-white/10">
                  <perk.icon className="size-5 shrink-0 text-brand" />
                  {perk.label}
                </li>
              ))}
            </ul>
          </div>
          <div className="flex flex-col gap-3 lg:items-end">
            <Button asChild size="xl" className="rounded-full px-7 shadow-lg shadow-brand/30">
              <Link href="/register?role=technician">تۆماربوون وەک تەکنیکار</Link>
            </Button>
            <Button asChild size="xl" variant="ghost" className="rounded-full px-6 text-white hover:bg-white/10 hover:text-white">
              <Link href="/dashboard/technician">بینینی داشبۆردی تەکنیکار</Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
