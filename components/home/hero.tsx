import Link from "next/link";
import { Suspense } from "react";
import { CheckCircle2, Search, ShieldCheck, SlidersHorizontal, Star, Zap } from "lucide-react";
import { PromoCarousel } from "@/components/home/promo-carousel";
import { Skeleton } from "@/components/ui/skeleton";
import { getActiveBanners } from "@/lib/data/banners";

const QUICK_FILTERS = [
  { href: "/technicians", label: "هەموو وەستاکان", icon: ShieldCheck },
  { href: "/technicians?available=1", label: "ئێستا بەردەستن", icon: CheckCircle2 },
  { href: "/technicians?sort=rating", label: "بەرزترین هەڵسەنگاندن", icon: Star },
  { href: "/book", label: "داواکردنی فریاگوزاری", icon: Zap },
];

export function Hero() {
  return (
    <section className="pt-3 pb-4 sm:pt-6 sm:pb-6">
      <div className="container mx-auto grid max-w-6xl gap-4 px-4 sm:gap-5">
        {/* Minimalist App-Style Heading + Search Bar */}
        <div className="grid w-full gap-3.5">
          <h1 className="text-start text-[1.4rem] leading-[1.38] font-medium tracking-tight text-foreground sm:text-[1.75rem]">
            ئەمڕۆ چ خزمەتگوزارییەکت
            <br />
            پێویستە؟
          </h1>

          <form action="/technicians" method="get" className="flex w-full items-center gap-2">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute inset-y-0 start-4 my-auto size-4.5 text-muted-foreground" />
              <input
                type="search"
                name="q"
                placeholder="بگەڕێ بۆ خزمەتگوزاری، وەستا، یان شار..."
                aria-label="گەڕان بۆ خزمەتگوزاری"
                className="h-12 w-full rounded-full border border-border/80 bg-white ps-11 pe-4 text-sm text-foreground shadow-2xs outline-none transition-all placeholder:text-muted-foreground/65 focus:border-brand focus:ring-3 focus:ring-brand/10 sm:h-13 dark:border-white/12 dark:bg-zinc-950"
              />
            </div>
            <Link
              href="/technicians"
              aria-label="فلتەرکردنی وەستاکان"
              className="grid size-12 shrink-0 place-items-center rounded-full bg-brand text-white shadow-md shadow-brand/25 transition-all hover:bg-brand-600 active:scale-95 sm:size-13"
            >
              <SlidersHorizontal className="size-4.5" />
            </Link>
          </form>

          {/* Horizontal Quick Filter Pills */}
          <div className="no-scrollbar flex items-center justify-start gap-2 overflow-x-auto pb-0.5">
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

        {/* Dynamic Database-Driven Ad & Promo Carousel */}
        <Suspense fallback={<Skeleton className="aspect-[16/9] w-full rounded-3xl sm:aspect-[16/6.8] lg:h-[360px]" />}>
          <PromoCarouselLoader />
        </Suspense>
      </div>
    </section>
  );
}

async function PromoCarouselLoader() {
  const banners = await getActiveBanners();
  if (banners.length === 0) return null;
  return <PromoCarousel banners={banners} />;
}
