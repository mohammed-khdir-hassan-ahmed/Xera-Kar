import Link from "next/link";
import { Suspense } from "react";
import { ArrowLeft, BadgeCheck, Clock, MapPin, ShieldCheck, Sparkles, Star, Wrench } from "lucide-react";
import BlurText from "@/components/react-bits/blur-text";
import CountUp from "@/components/react-bits/count-up";
import { HeroQuickSearch } from "@/components/home/hero-quick-search";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { getCategories } from "@/lib/data/catalog";
import { getPlatformStats } from "@/lib/data/technicians";

export function Hero() {
  return (
    <section className="relative isolate -mt-[4.75rem] overflow-hidden pt-24 pb-12 sm:pt-28 sm:pb-16 lg:pt-36 lg:pb-24">
      <HeroBackdrop />

      <div className="container mx-auto grid items-center gap-8 px-4 sm:gap-12 lg:grid-cols-[1.15fr_1fr]">
        <div className="flex flex-col items-start gap-5 sm:gap-6">
          <span className="inline-flex items-center gap-2 rounded-full border border-brand/20 bg-brand/8 px-3.5 py-1.5 text-xs font-medium text-brand-700 shadow-xs backdrop-blur-sm sm:px-4 sm:text-sm dark:border-brand/30 dark:bg-brand/15 dark:text-brand-100">
            <span className="relative flex size-2">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-brand opacity-75" />
              <span className="relative inline-flex size-2 rounded-full bg-brand" />
            </span>
            <Sparkles className="size-3.5 text-brand dark:text-brand-100" />
            <span>خزمەتگوزاریی 24/7 لە سەرانسەری هەرێمی کوردستان</span>
          </span>

          <h1 className="text-[2rem] leading-[1.32] font-bold tracking-tight sm:text-5xl lg:text-6xl lg:leading-[1.28]">
            {/* Mobile: crisp instant GPU-safe fade; Desktop (sm+): full BlurText word reveal */}
            <span className="block text-foreground sm:hidden">تەکنیکاری شارەزا،</span>
            <span className="block text-brand sm:hidden dark:text-[#6b8eff]">لە چەند خولەکێکدا لە دەرگاکەتە</span>
            <BlurText
              as="span"
              text="تەکنیکاری شارەزا،"
              delay={60}
              stepDuration={0.3}
              trigger="load"
              className="hidden text-foreground sm:flex"
            />
            <BlurText
              as="span"
              text="لە چەند خولەکێکدا لە دەرگاکەتە"
              delay={60}
              stepDuration={0.3}
              trigger="load"
              className="hidden text-brand sm:flex dark:text-[#6b8eff]"
            />
          </h1>

          <p className="max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            بۆریچی، کارەباچی، ئایتی و زیاتر. پسپۆڕی و شارەکەت هەڵبژێرە یان ڕاستەوخۆ کێشەکەت بنووسە — نزیکترین تەکنیکاری
            پشتڕاستکراو داواکارییەکەت وەردەگرێت.
          </p>

          <Suspense fallback={<Skeleton className="h-15 w-full max-w-xl rounded-full" />}>
            <QuickSearchLoader />
          </Suspense>

          <div className="grid w-full grid-cols-2 gap-2.5 sm:flex sm:w-auto sm:flex-wrap sm:items-center sm:gap-3">
            <Button asChild size="lg" className="rounded-full px-4 shadow-md shadow-brand/25 sm:px-6">
              <Link href="/book">
                داواکردنی دەستبەجێ
                <ArrowLeft />
              </Link>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="rounded-full border-border/80 bg-white px-4 hover:border-brand/40 hover:bg-accent sm:px-6 dark:border-white/15 dark:bg-zinc-950"
            >
              <Link href="/register?role=technician">ببە بە تەکنیکار</Link>
            </Button>
          </div>

          <ul className="flex flex-wrap gap-x-6 gap-y-2 pt-1 text-sm font-medium text-muted-foreground">
            <li className="inline-flex items-center gap-1.5">
              <ShieldCheck className="size-4 text-brand dark:text-[#6b8eff]" /> تەکنیکاری پشتڕاستکراو
            </li>
            <li className="inline-flex items-center gap-1.5">
              <Clock className="size-4 text-brand dark:text-[#6b8eff]" /> گەیشتنی ناوەندی 15 خولەک
            </li>
            <li className="inline-flex items-center gap-1.5">
              <Star className="size-4 text-brand dark:text-[#6b8eff]" /> نرخی پێشوەختەی ڕوون
            </li>
          </ul>
        </div>

        <DispatchPreview />
      </div>

      <div className="container mx-auto mt-14 px-4 lg:mt-20">
        <Suspense fallback={<HeroStatsSkeleton />}>
          <HeroStats />
        </Suspense>
      </div>
    </section>
  );
}

async function QuickSearchLoader() {
  const categories = await getCategories();
  return <HeroQuickSearch categories={categories.map(({ slug, nameKu, iconName }) => ({ slug, nameKu, iconName }))} />;
}

function HeroBackdrop() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
      <div className="absolute inset-0 bg-[linear-gradient(to_right,rgb(10_25_47/0.04)_1px,transparent_1px),linear-gradient(to_bottom,rgb(10_25_47/0.04)_1px,transparent_1px)] [mask-image:radial-gradient(ellipse_at_top,black_35%,transparent_75%)] bg-[size:44px_44px] dark:bg-[linear-gradient(to_right,rgb(255_255_255/0.05)_1px,transparent_1px),linear-gradient(to_bottom,rgb(255_255_255/0.05)_1px,transparent_1px)]" />
    </div>
  );
}

/** Live dispatch preview card — pure CSS, English tabular digits. */
function DispatchPreview() {
  return (
    <div className="relative mx-auto w-full max-w-md lg:mx-0 lg:ms-auto">
      <div className="rounded-3xl border border-border/80 bg-white p-5 text-card-foreground shadow-2xl shadow-black/8 sm:animate-float dark:border-white/12 dark:bg-zinc-950 dark:shadow-black/60">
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
            <MapPin className="size-3.5 text-brand dark:text-[#6b8eff]" /> عەینکاوە، گەڕەکی 120، هەولێر
          </span>
          <span className="font-bold text-foreground tabular-nums">15,000 د.ع</span>
        </div>
      </div>

      <div className="absolute -start-6 -bottom-6 hidden rounded-2xl border border-border/80 bg-white px-4 py-3 text-card-foreground shadow-xl shadow-black/8 sm:block dark:border-white/12 dark:bg-zinc-950 dark:shadow-black/60">
        <p className="text-xs text-muted-foreground">کاتی ناوەندیی گەیشتن</p>
        <p className="text-lg font-bold text-foreground tabular-nums">
          <span className="text-brand dark:text-[#6b8eff]">15</span> خولەک
        </p>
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
            className="flex flex-col-reverse rounded-2xl border border-border/80 bg-white px-4 py-4 text-center shadow-xs transition-colors hover:border-brand/30 sm:px-5 sm:py-6 dark:border-white/12 dark:bg-zinc-950"
          >
            <dt className="mt-1 text-xs font-medium text-muted-foreground sm:mt-1.5 sm:text-sm">{item.label}</dt>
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
          className="grid justify-items-center gap-2 rounded-2xl border border-border/80 bg-white px-5 py-6 dark:border-white/12 dark:bg-zinc-950"
        >
          <Skeleton className="h-8 w-20" />
          <Skeleton className="h-4 w-24" />
        </div>
      ))}
    </div>
  );
}
