import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BadgeCheck,
  Briefcase,
  CheckCircle2,
  Clock,
  MapPin,
  ShieldCheck,
  Sparkles,
  Star,
  Wrench,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { CategoryIcon } from "@/components/shared/category-icon";
import { EmptyState } from "@/components/shared/empty-state";
import { AvailabilityBadge } from "@/components/shared/status-badge";
import { UserAvatar } from "@/components/shared/user-avatar";
import { ShareProfileButton } from "@/components/technicians/share-profile-button";
import { bookingHref } from "@/components/technicians/technician-card";
import { getTechnicianById, getTechnicianReviews } from "@/lib/data/technicians";
import { formatDate, formatPrice, formatPriceRange, formatRating } from "@/lib/format";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "پڕۆفایلی وەستا",
  description: "زانیاری، پسپۆڕی، نرخ و هەڵسەنگاندنی وەستای پشتڕاستکراو لە خێراکار.",
};

export default function TechnicianProfilePage({ params }: PageProps<"/technicians/[id]">) {
  return (
    <div className="container mx-auto px-4 py-8 sm:py-10">
      <Suspense fallback={<ProfileSkeleton />}>
        <TechnicianProfileContent params={params} />
      </Suspense>
    </div>
  );
}

async function TechnicianProfileContent({ params }: Pick<PageProps<"/technicians/[id]">, "params">) {
  const { id } = await params;
  const [technician, reviews] = await Promise.all([getTechnicianById(id), getTechnicianReviews(id, 12)]);

  if (!technician) notFound();

  const busy = !technician.isAvailable;

  return (
    <div className="grid gap-8">
      {/* Back breadcrumb */}
      <div className="flex items-center justify-between gap-3">
        <Link
          href="/technicians"
          className="inline-flex items-center gap-1.5 rounded-full border border-border/80 bg-white px-4 py-2 text-xs font-semibold text-muted-foreground transition-colors hover:border-brand/40 hover:text-foreground dark:border-white/12 dark:bg-zinc-950"
        >
          <ArrowRight className="size-3.5" />
          گەڕانەوە بۆ لیستی وەستاکان
        </Link>
      </div>

      {/* Hero Profile Card */}
      <section className="relative isolate overflow-hidden rounded-3xl border border-border/80 bg-white p-6 shadow-xs sm:p-8 dark:border-white/12 dark:bg-zinc-950">
        <div
          aria-hidden
          className="pointer-events-none absolute -top-24 -start-24 -z-10 size-72 rounded-full bg-brand/8 blur-[80px] dark:bg-brand/20"
        />

        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-center">
            <div className="relative shrink-0">
              <UserAvatar
                name={technician.fullName}
                src={technician.avatarUrl}
                className="size-24 rounded-full ring-4 ring-brand/15 shadow-md shadow-black/5 sm:size-28 dark:ring-brand/30"
                fallbackClassName="rounded-full bg-brand text-2xl font-bold text-white"
              />
              <span
                className={cn(
                  "absolute bottom-1 end-1 size-5 rounded-full border-3 border-white dark:border-zinc-950",
                  busy ? "bg-rose-500" : "bg-emerald-500",
                )}
                aria-hidden
              />
            </div>

            <div className="min-w-0 space-y-2.5">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">{technician.fullName}</h1>
                {technician.isVerified && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-sky-500/12 px-2.5 py-0.5 text-xs font-semibold text-sky-700 dark:bg-sky-500/20 dark:text-sky-300">
                    <BadgeCheck className="size-3.5 fill-sky-500 text-white dark:text-zinc-950" />
                    پشتڕاستکراو
                  </span>
                )}
                <AvailabilityBadge isAvailable={technician.isAvailable} />
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {technician.categories.map((cat) => (
                  <span
                    key={cat.slug}
                    className="inline-flex items-center gap-1.5 rounded-full bg-brand/10 px-3 py-1 text-xs font-semibold text-brand dark:bg-brand/20 dark:text-[#7da0ff]"
                  >
                    <CategoryIcon name={cat.iconName} className="size-3.5" />
                    {cat.nameKu}
                  </span>
                ))}
                <span className="inline-flex items-center gap-1 rounded-full border border-border/70 bg-muted/40 px-3 py-1 text-xs font-medium text-muted-foreground dark:border-white/10 dark:bg-zinc-900">
                  <MapPin className="size-3.5 text-brand dark:text-[#7da0ff]" />
                  {technician.city}
                </span>
              </div>

              {technician.bio && (
                <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">{technician.bio}</p>
              )}
            </div>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2.5">
            <Button
              asChild
              size="xl"
              variant={busy ? "outline" : "default"}
              className="w-full rounded-full px-7 shadow-sm shadow-brand/20 sm:w-auto"
            >
              <Link href={bookingHref(technician)}>
                {busy ? "داواکردن بۆ کاتێکی تر" : "داواکردنی ئێستا"}
                <ArrowLeft className="size-4" />
              </Link>
            </Button>
          </div>
        </div>

        {/* 4 KPI Metrics */}
        <div className="mt-6 grid grid-cols-2 gap-3 border-t border-border/70 pt-6 sm:grid-cols-4 dark:border-white/10">
          <MetricBox
            icon={Star}
            iconClassName="fill-amber-400 text-amber-400"
            label="هەڵسەنگاندن"
            value={`${formatRating(technician.averageRating)} (${technician.totalReviews})`}
          />
          <MetricBox
            icon={Award}
            iconClassName="text-brand dark:text-[#7da0ff]"
            label="ئەزموون"
            value={`${technician.yearsOfExperience} ساڵ`}
          />
          <MetricBox
            icon={Briefcase}
            iconClassName="text-emerald-600 dark:text-emerald-400"
            label="کاری تەواوکراو"
            value={`${technician.completedJobsCount} کار`}
          />
          <MetricBox
            icon={Sparkles}
            iconClassName="text-violet-600 dark:text-violet-400"
            label="نرخی سەردان"
            value={technician.baseVisitFee > 0 ? formatPrice(technician.baseVisitFee, technician.currency) : "بێبەرامبەر"}
          />
        </div>
      </section>

      {/* Main 2-column body */}
      <div className="grid items-start gap-6 lg:grid-cols-[1fr_340px]">
        <div className="grid gap-6">
          {/* Services & Pricing */}
          <Card className="rounded-3xl border border-border/80 bg-white ring-0 dark:border-white/12 dark:bg-zinc-950">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="flex items-center gap-2 text-lg font-bold text-foreground">
                <Wrench className="size-5 text-brand dark:text-[#7da0ff]" />
                خزمەتگوزارییەکان و نرخەکان
              </CardTitle>
              <span className="rounded-full bg-muted px-3 py-1 text-xs font-semibold text-muted-foreground tabular-nums dark:bg-zinc-900">
                {technician.services.length} خزمەتگوزاری
              </span>
            </CardHeader>
            <CardContent className="grid gap-3">
              {technician.services.length === 0 ? (
                <EmptyState title="هیچ خزمەتگوزارییەک دیاری نەکراوە" />
              ) : (
                technician.services.map((s) => (
                  <div
                    key={s.id}
                    className="flex flex-col justify-between gap-3 rounded-2xl border border-border/70 bg-muted/25 p-4 transition-colors hover:border-brand/35 sm:flex-row sm:items-center dark:border-white/10 dark:bg-zinc-900/50"
                  >
                    <div className="min-w-0 space-y-1">
                      <p className="font-bold text-foreground">{s.titleKu}</p>
                      <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground tabular-nums">
                        <span className="font-semibold text-brand dark:text-[#7da0ff]">
                          {s.customPrice != null
                            ? formatPrice(s.customPrice, technician.currency)
                            : formatPriceRange(s.priceMin, s.priceMax, technician.currency)}
                        </span>
                      </div>
                    </div>
                    <Button asChild size="sm" variant="outline" className="shrink-0 rounded-full px-4">
                      <Link href={bookingHref(technician, s.id)}>
                        داواکردن
                        <ArrowLeft className="size-3.5" />
                      </Link>
                    </Button>
                  </div>
                ))
              )}
            </CardContent>
          </Card>

          {/* Service Area */}
          <Card className="rounded-3xl border border-border/80 bg-white ring-0 dark:border-white/12 dark:bg-zinc-950">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg font-bold text-foreground">
                <MapPin className="size-5 text-brand dark:text-[#7da0ff]" />
                شار و ناوچەکانی کارکردن
              </CardTitle>
            </CardHeader>
            <CardContent className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-brand px-3.5 py-1.5 text-xs font-bold text-white">
                {technician.city}
              </span>
              {technician.serviceArea.map((area) => (
                <span
                  key={area}
                  className="rounded-full border border-border/80 bg-muted/40 px-3.5 py-1.5 text-xs font-medium text-foreground dark:border-white/12 dark:bg-zinc-900"
                >
                  {area}
                </span>
              ))}
              {technician.serviceArea.length === 0 && (
                <span className="text-xs text-muted-foreground">هەموو گەڕەکەکانی شاری {technician.city}</span>
              )}
            </CardContent>
          </Card>

          {/* Customer Reviews */}
          <Card className="rounded-3xl border border-border/80 bg-white ring-0 dark:border-white/12 dark:bg-zinc-950">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="flex items-center gap-2 text-lg font-bold text-foreground">
                <Star className="size-5 fill-amber-400 text-amber-400" />
                هەڵسەنگاندنی کڕیارەکان
              </CardTitle>
              <span className="rounded-full bg-muted px-3 py-1 text-xs font-semibold text-muted-foreground tabular-nums dark:bg-zinc-900">
                {technician.totalReviews} هەڵسەنگاندن
              </span>
            </CardHeader>
            <CardContent className="grid gap-3">
              {reviews.length === 0 ? (
                <EmptyState
                  title="هێشتا هیچ هەڵسەنگاندنێک نییە"
                  description="دوای تەواوکردنی یەکەم کار، بۆچوون و هەڵسەنگاندنی کڕیارەکان لێرە دەردەکەون."
                />
              ) : (
                reviews.map((rev) => (
                  <div
                    key={rev.id}
                    className="grid gap-2 rounded-2xl border border-border/70 bg-muted/25 p-4 dark:border-white/10 dark:bg-zinc-900/50"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <UserAvatar
                          name={rev.customerName}
                          className="size-9"
                          fallbackClassName="bg-brand/15 text-xs font-bold text-brand dark:bg-brand/25 dark:text-[#7da0ff]"
                        />
                        <div>
                          <p className="text-sm font-bold text-foreground">{rev.customerName}</p>
                          <p className="text-[11px] text-muted-foreground">
                            {rev.serviceTitle} · <span className="tabular-nums">{formatDate(rev.createdAt)}</span>
                          </p>
                        </div>
                      </div>
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/15 px-2.5 py-0.5 text-xs font-bold text-amber-700 tabular-nums dark:text-amber-300">
                        <Star className="size-3.5 fill-amber-400 text-amber-400" />
                        {rev.rating}.0
                      </span>
                    </div>
                    {rev.comment && <p className="text-sm leading-relaxed text-muted-foreground">«{rev.comment}»</p>}
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>

        {/* Sticky Booking Sidebar */}
        <aside className="lg:sticky lg:top-24">
          <Card className="rounded-3xl border border-border/80 bg-white ring-0 dark:border-white/12 dark:bg-zinc-950">
            <CardContent className="grid gap-5 p-6">
              <div className="flex items-baseline justify-between border-b border-border/70 pb-4 dark:border-white/10">
                <div>
                  <p className="text-xs font-medium text-muted-foreground">نرخی سەردان / پشکنین</p>
                  <p className="mt-1 text-2xl font-bold text-foreground tabular-nums">
                    {technician.baseVisitFee > 0 ? formatPrice(technician.baseVisitFee, technician.currency) : "بێبەرامبەر"}
                  </p>
                </div>
                <AvailabilityBadge isAvailable={technician.isAvailable} />
              </div>

              <div className="grid gap-2.5 text-xs text-muted-foreground">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="size-4 shrink-0 text-brand dark:text-[#7da0ff]" />
                  <span>ناسنامە و ئەزموون لەلایەن خێراکارەوە پشتڕاست کراوەتەوە</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="size-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                  <span>ئاگادارکردنەوەی دەستبەجێ بۆ وەستا لە کاتی داواکردندا</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="size-4 shrink-0 text-brand dark:text-[#7da0ff]" />
                  <span>بەدواداچوونی ڕاستەوخۆی هەنگاوەکانی کار لە داشبۆرد</span>
                </div>
              </div>

              <div className="grid gap-2.5 pt-1">
                <Button asChild size="xl" variant={busy ? "outline" : "default"} className="w-full rounded-full">
                  <Link href={bookingHref(technician)}>
                    {busy ? "داواکردن بۆ دواتر" : "داواکردنی ئەم وەستایە"}
                    <ArrowLeft className="size-4" />
                  </Link>
                </Button>
                <ShareProfileButton name={technician.fullName} />
              </div>
            </CardContent>
          </Card>
        </aside>
      </div>
    </div>
  );
}

function MetricBox({
  icon: Icon,
  iconClassName,
  label,
  value,
}: {
  icon: React.ComponentType<{ className?: string }>;
  iconClassName?: string;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-2xl border border-border/70 bg-muted/35 p-3.5 dark:border-white/10 dark:bg-zinc-900/60">
      <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
        <Icon className={cn("size-3.5 shrink-0", iconClassName)} />
        <span>{label}</span>
      </div>
      <p className="mt-1 truncate text-base font-bold text-foreground tabular-nums">{value}</p>
    </div>
  );
}

function ProfileSkeleton() {
  return (
    <div className="grid gap-8">
      <Skeleton className="h-9 w-44 rounded-full" />
      <Skeleton className="h-72 w-full rounded-3xl" />
      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <Skeleton className="h-80 w-full rounded-3xl" />
        <Skeleton className="h-64 w-full rounded-3xl" />
      </div>
    </div>
  );
}
