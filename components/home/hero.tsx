import Link from "next/link";
import { Suspense } from "react";
import { CheckCircle2, Clock, Headphones, MapPin, Search, ShieldCheck, SlidersHorizontal, Star, Zap } from "lucide-react";
import { PromoCarousel } from "@/components/home/promo-carousel";
import { Skeleton } from "@/components/ui/skeleton";
import { getActiveBanners } from "@/lib/data/banners";

const QUICK_FILTERS = [
  { href: "/technicians", label: "هەموو وەستاکان", icon: ShieldCheck },
  { href: "/technicians?available=1", label: "ئێستا بەردەستن", icon: CheckCircle2 },
  { href: "/technicians?sort=rating", label: "بەرزترین هەڵسەنگاندن", icon: Star },
  { href: "/book", label: "داواکردنی فریاگوزاری", icon: Zap },
];

const TRUST_STRIP = [
  { icon: ShieldCheck, label: "وەستای پشتڕاستکراو" },
  { icon: Clock, label: "گەیشتنی 15 خولەک" },
  { icon: MapPin, label: "هەموو شارەکانی کوردستان" },
  { icon: Headphones, label: "پشتگیری 24/7" },
];

export function Hero() {
  return (
    <section className="pt-2 pb-6 sm:pt-5 sm:pb-10">
      <div className="container mx-auto grid max-w-6xl gap-4 px-4 sm:gap-6">
        {/* 1. App-Style Greeting + Search Bar + Blue Filter Button (exact reference aesthetic) */}
        <div className="grid gap-3">
          <div className="flex items-end justify-between gap-3">
            <div>
              <p className="text-xs font-medium text-muted-foreground sm:text-sm">سڵاو، بەخێربێیت بۆ خێراکار</p>
              <h1 className="text-xl font-bold tracking-tight text-foreground sm:text-3xl">
                چ خزمەتگوزارییەکت پێویستە؟
              </h1>
            </div>
            <Link
              href="/technicians?available=1"
              className="hidden items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3 py-1 text-xs font-bold text-emerald-700 sm:inline-flex dark:text-emerald-300"
            >
              <span className="size-2 animate-pulse rounded-full bg-emerald-500" />
              وەستاکان ئێستا بەردەستن
            </Link>
          </div>

          <form action="/technicians" method="get" className="flex w-full items-center gap-2.5">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute inset-y-0 start-4 my-auto size-4.5 text-muted-foreground" />
              <input
                type="search"
                name="q"
                placeholder="گەڕان بۆ کارەباچی، بۆریچی، فیتەر، شار..."
                aria-label="گەڕان بۆ خزمەتگوزاری"
                className="h-12 w-full rounded-2xl border border-border/80 bg-white ps-11 pe-4 text-sm text-foreground shadow-2xs outline-none transition-all placeholder:text-muted-foreground/65 focus:border-brand focus:ring-3 focus:ring-brand/10 sm:h-13 sm:rounded-full dark:border-white/12 dark:bg-zinc-950"
              />
            </div>
            <Link
              href="/technicians"
              aria-label="فلتەرکردنی وەستاکان"
              className="grid size-12 shrink-0 place-items-center rounded-2xl bg-brand text-white shadow-md shadow-brand/25 transition-all hover:bg-brand-600 active:scale-95 sm:size-13 sm:rounded-full"
            >
              <SlidersHorizontal className="size-4.5" />
            </Link>
          </form>

          {/* Horizontal Quick Filter Pills */}
          <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-0.5">
            {QUICK_FILTERS.map(({ href, label, icon: Icon }, i) => (
              <Link
                key={href}
                href={href}
                className={
                  i === 0
                    ? "inline-flex shrink-0 items-center gap-1.5 rounded-full bg-brand px-3.5 py-1.5 text-xs font-bold text-white shadow-xs transition-opacity hover:opacity-90"
                    : "inline-flex shrink-0 items-center gap-1.5 rounded-full border border-border/80 bg-white px-3.5 py-1.5 text-xs font-semibold text-foreground/80 transition-colors hover:border-brand/40 hover:text-brand dark:border-white/12 dark:bg-zinc-950"
                }
              >
                <Icon className="size-3.5" />
                {label}
              </Link>
            ))}
          </div>
        </div>

        {/* 2. Dynamic Database-Driven Ad & Promo Carousel */}
        <Suspense fallback={<Skeleton className="aspect-[16/9] w-full rounded-3xl sm:aspect-[16/6.8] lg:h-[360px]" />}>
          <PromoCarouselLoader />
        </Suspense>

        {/* 3. Compact 4-Icon Trust Strip */}
        <div className="grid grid-cols-4 gap-2 rounded-3xl border border-border/70 bg-white p-3 shadow-2xs sm:gap-4 sm:p-4 dark:border-white/10 dark:bg-zinc-950">
          {TRUST_STRIP.map(({ icon: Icon, label }) => (
            <div key={label} className="flex flex-col items-center gap-1.5 text-center sm:flex-row sm:justify-center sm:gap-2.5">
              <span className="grid size-8 shrink-0 place-items-center rounded-xl bg-brand/10 text-brand sm:size-10 sm:rounded-2xl dark:bg-brand/20 dark:text-[#7da0ff]">
                <Icon className="size-4 sm:size-5" />
              </span>
              <span className="text-[10px] leading-tight font-semibold text-foreground sm:text-xs">{label}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

async function PromoCarouselLoader() {
  const banners = await getActiveBanners();
  if (banners.length === 0) return null;
  return <PromoCarousel banners={banners} />;
}
