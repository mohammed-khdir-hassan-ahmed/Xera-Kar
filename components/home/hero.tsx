import Link from "next/link";
import { Suspense } from "react";
import {
  ArrowLeft,
  BadgeCheck,
  Clock,
  Headphones,
  MapPin,
  Receipt,
  ShieldCheck,
  Sparkles,
  Star,
  Wrench,
  Zap,
} from "lucide-react";
import CountUp from "@/components/react-bits/count-up";
import { HeroQuickSearch } from "@/components/home/hero-quick-search";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { getCategories } from "@/lib/data/catalog";
import { getPlatformStats } from "@/lib/data/technicians";

const TRUST_STRIP = [
  { icon: ShieldCheck, label: "وەستای پشتڕاستکراو" },
  { icon: Receipt, label: "نرخی ڕوون" },
  { icon: Clock, label: "گەیشتنی 15 خولەک" },
  { icon: Headphones, label: "پشتگیری 24/7" },
];

export function Hero() {
  return (
    <section className="relative isolate overflow-hidden pt-4 pb-10 sm:pt-8 sm:pb-14 lg:pt-10 lg:pb-16">
      <div className="container mx-auto grid gap-5 px-4 sm:gap-7">
        {/* 1. Clean App-style Greeting + Instant Search (Mobile & Desktop) */}
        <div className="mx-auto grid w-full max-w-3xl gap-3 text-start sm:text-center">
          <div className="space-y-1">
            <p className="text-xs font-medium text-muted-foreground sm:text-sm">سڵاو، بەخێربێیت بۆ خێراکار</p>
            <h1 className="text-2xl leading-tight font-bold tracking-tight text-foreground sm:text-4xl lg:text-[2.75rem]">
              چ خزمەتگوزارییەکت پێویستە؟
            </h1>
          </div>

          <div className="mx-auto w-full max-w-2xl pt-1">
            <Suspense fallback={<Skeleton className="h-14 w-full rounded-2xl sm:rounded-full" />}>
              <QuickSearchLoader />
            </Suspense>
          </div>
        </div>

        {/* 2. Sleek Feature Promo Banner Card (inspired by modern service apps) */}
        <div className="relative isolate overflow-hidden rounded-3xl border border-brand/15 bg-gradient-to-l from-brand/[0.08] via-brand/[0.03] to-white p-5 shadow-xs sm:p-8 lg:p-10 dark:border-white/12 dark:from-brand/25 dark:via-brand/10 dark:to-zinc-950">
          <div
            aria-hidden
            className="pointer-events-none absolute -end-20 -top-20 -z-10 size-64 rounded-full bg-brand/12 blur-[80px] dark:bg-brand/25"
          />

          <div className="grid items-center gap-8 lg:grid-cols-[1.2fr_1fr]">
            <div className="flex flex-col items-start gap-4 sm:gap-5">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-brand/20 bg-white/90 px-3 py-1 text-[11px] font-bold text-brand shadow-2xs sm:text-xs dark:border-brand/30 dark:bg-zinc-900 dark:text-[#7da0ff]">
                <Sparkles className="size-3.5" />
                خێرا · پشتڕاستکراو · لە سەرانسەری کوردستان
              </span>

              <h2 className="text-2xl leading-[1.35] font-bold tracking-tight text-foreground sm:text-3xl lg:text-4xl">
                ئەمڕۆ چاکی دەکەینەوە،
                <span className="block text-brand dark:text-[#7da0ff]">تا تۆ بە ئاسوودەیی بمێنیتەوە</span>
              </h2>

              <p className="max-w-lg text-sm leading-relaxed text-muted-foreground sm:text-base">
                کارەباچی، بۆریچی و تەکنیکاری ئایتی پشتڕاستکراو لە ماوەی چەند خولەکێکدا دەگەنە دەرگاکەت بە نرخی پێشوەختەی ڕوون.
              </p>

              <div className="grid w-full grid-cols-2 gap-2.5 pt-1 sm:flex sm:w-auto sm:flex-wrap sm:gap-3">
                <Button asChild size="lg" className="h-11 rounded-full px-5 shadow-md shadow-brand/25 sm:h-12 sm:px-6">
                  <Link href="/book">
                    <Zap className="size-4 fill-current" />
                    داواکردنی خێرا
                  </Link>
                </Button>
                <Button
                  asChild
                  size="lg"
                  variant="outline"
                  className="h-11 rounded-full border-border/80 bg-white px-5 hover:border-brand/40 sm:h-12 sm:px-6 dark:border-white/15 dark:bg-zinc-950"
                >
                  <Link href="/technicians">
                    لیستی وەستاکان
                    <ArrowLeft className="size-4" />
                  </Link>
                </Button>
              </div>
            </div>

            {/* Live Dispatch Preview — visible on desktop/large tablet to keep mobile clean */}
            <div className="hidden lg:block">
              <DispatchPreview />
            </div>
          </div>
        </div>

        {/* 3. Compact 4-Icon Trust Strip (Mobile & Desktop) */}
        <div className="grid grid-cols-4 gap-2 rounded-3xl border border-border/70 bg-white p-3 shadow-2xs sm:gap-4 sm:p-4 dark:border-white/10 dark:bg-zinc-950">
          {TRUST_STRIP.map(({ icon: Icon, label }) => (
            <div key={label} className="flex flex-col items-center gap-1.5 text-center sm:flex-row sm:justify-center sm:gap-2.5">
              <span className="grid size-9 shrink-0 place-items-center rounded-2xl bg-brand/10 text-brand sm:size-10 dark:bg-brand/20 dark:text-[#7da0ff]">
                <Icon className="size-4 sm:size-5" />
              </span>
              <span className="text-[10px] leading-tight font-semibold text-foreground sm:text-xs">{label}</span>
            </div>
          ))}
        </div>

        {/* 4. Compact Platform Stats (Desktop/Tablet) */}
        <div className="hidden sm:block">
          <Suspense fallback={<HeroStatsSkeleton />}>
            <HeroStats />
          </Suspense>
        </div>
      </div>
    </section>
  );
}

async function QuickSearchLoader() {
  const categories = await getCategories();
  return <HeroQuickSearch categories={categories.map(({ slug, nameKu, iconName }) => ({ slug, nameKu, iconName }))} />;
}

/** Live dispatch preview card — desktop only. */
function DispatchPreview() {
  return (
    <div className="relative mx-auto w-full max-w-md lg:ms-auto">
      <div className="rounded-3xl border border-border/80 bg-white p-5 text-card-foreground shadow-xl shadow-black/8 dark:border-white/12 dark:bg-zinc-950 dark:shadow-black/60">
        <div className="flex items-center justify-between">
          <span dir="ltr" className="font-mono text-sm font-bold text-foreground">
            #KH-1001
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-brand/10 px-3 py-1 text-xs font-semibold text-brand dark:bg-brand/25 dark:text-brand-100">
            <span className="size-1.5 animate-pulse rounded-full bg-brand dark:bg-[#6b8eff]" />
            لە ڕێگادایە
          </span>
        </div>

        <div className="mt-4 flex items-center gap-3 rounded-2xl border border-border/60 bg-muted/60 p-3.5 dark:border-white/10 dark:bg-zinc-900">
          <span className="grid size-12 place-items-center rounded-full bg-brand text-sm font-bold text-white shadow-sm shadow-brand/30">
            کئ
          </span>
          <div className="flex-1">
            <p className="flex items-center gap-1 font-bold text-foreground">
              کاروان ئەحمەد <BadgeCheck className="size-4 fill-sky-500 text-white dark:text-zinc-950" />
            </p>
            <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <Wrench className="size-3.5 text-brand dark:text-[#6b8eff]" /> بۆریچی ·{" "}
              <Star className="size-3.5 fill-amber-400 text-amber-400" />
              <span className="font-semibold text-foreground tabular-nums">4.9</span>
            </p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-brand tabular-nums dark:text-[#6b8eff]">8</p>
            <p className="text-xs text-muted-foreground">خولەک</p>
          </div>
        </div>

        <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-muted dark:bg-zinc-900">
          <div className="animate-progress h-full w-1/2 rounded-full bg-linear-to-l from-brand-700 to-brand dark:from-brand dark:to-[#6b8eff]" />
        </div>

        <ol className="mt-4 grid grid-cols-4 gap-2 text-center text-[11px]">
          {["نێردرا", "قبوڵکرا", "لە ڕێگادایە", "تەواو"].map((label, i) => (
            <li key={label} className="grid justify-items-center gap-1.5">
              <span
                className={
                  i < 2
                    ? "size-2.5 rounded-full bg-emerald-500"
                    : i === 2
                      ? "size-2.5 rounded-full bg-brand ring-4 ring-brand/20 dark:bg-[#6b8eff]"
                      : "size-2.5 rounded-full bg-border"
                }
              />
              <span className={i <= 2 ? "font-semibold text-foreground" : "text-muted-foreground"}>{label}</span>
            </li>
          ))}
        </ol>

        <div className="mt-4 flex items-center justify-between rounded-xl bg-muted/70 px-3 py-2 text-xs dark:bg-zinc-900">
          <span className="flex items-center gap-1.5 text-muted-foreground">
            <MapPin className="size-3.5 text-brand dark:text-[#6b8eff]" /> عەینکاوە، هەولێر
          </span>
          <span className="font-bold text-foreground tabular-nums">15,000 د.ع</span>
        </div>
      </div>
    </div>
  );
}

async function HeroStats() {
  const stats = await getPlatformStats();
  const items = [
    { value: stats.completedJobs, suffix: "+", label: "کاری تەواوکراو" },
    { value: stats.technicians, suffix: "", label: "تەکنیکاری چالاک" },
    { value: stats.averageRating, suffix: "", label: "ناوەندی هەڵسەنگاندن", decimals: 1 },
    { value: stats.cities, suffix: "", label: "شار" },
  ];
  return (
    <dl className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4">
      {items.map((item) => (
        <div
          key={item.label}
          className="flex flex-col-reverse rounded-2xl border border-border/80 bg-white px-5 py-5 text-center shadow-xs transition-colors hover:border-brand/30 dark:border-white/12 dark:bg-zinc-950"
        >
          <dt className="mt-1 text-xs font-medium text-muted-foreground sm:text-sm">{item.label}</dt>
          <dd className="text-2xl font-bold text-foreground tabular-nums sm:text-3xl">
            <CountUp to={item.value} decimals={item.decimals} separator="," suffix={item.suffix} />
          </dd>
        </div>
      ))}
    </dl>
  );
}

function HeroStatsSkeleton() {
  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4">
      {Array.from({ length: 4 }, (_, i) => (
        <div
          key={i}
          className="grid justify-items-center gap-2 rounded-2xl border border-border/80 bg-white px-5 py-5 dark:border-white/12 dark:bg-zinc-950"
        >
          <Skeleton className="h-8 w-20" />
          <Skeleton className="h-4 w-24" />
        </div>
      ))}
    </div>
  );
}
