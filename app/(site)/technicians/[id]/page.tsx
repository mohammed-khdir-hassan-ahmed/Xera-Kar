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
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { CategoryIcon } from "@/components/shared/category-icon";
import { AvailabilityBadge } from "@/components/shared/status-badge";
import { UserAvatar } from "@/components/shared/user-avatar";
import { ProfileTabs } from "@/components/technicians/profile-tabs";
import { ShareProfileButton } from "@/components/technicians/share-profile-button";
import { bookingHref } from "@/components/technicians/technician-card";
import { getTechnicianById, getTechnicianReviews } from "@/lib/data/technicians";
import { formatPrice, formatRating } from "@/lib/format";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "پڕۆفایلی وەستا",
  description: "زانیاری، پسپۆڕی، نرخ و هەڵسەنگاندنی وەستای پشتڕاستکراو لە خێراکار.",
};

export default function TechnicianProfilePage({ params }: PageProps<"/technicians/[id]">) {
  return (
    <div className="container mx-auto max-w-6xl px-4 py-5 sm:py-8">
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
    <div className="grid gap-6 pb-20 lg:gap-8 lg:pb-0">
      {/* Top App Navigation Bar */}
      <div className="flex items-center justify-between gap-3">
        <Link
          href="/technicians"
          className="inline-flex items-center gap-2 rounded-full border border-border/80 bg-white px-4 py-2 text-xs font-bold text-foreground shadow-2xs transition-colors hover:border-brand/40 hover:text-brand dark:border-white/12 dark:bg-zinc-950"
        >
          <ArrowRight className="size-4" />
          گەڕانەوە
        </Link>
        <span className="text-sm font-bold text-muted-foreground">پڕۆفایلی وەستا</span>
        <div className="w-36 sm:w-44">
          <ShareProfileButton name={technician.fullName} />
        </div>
      </div>

      {/* Hero Profile Identity Card */}
      <section className="relative isolate overflow-hidden rounded-3xl border border-border/80 bg-white p-5 shadow-xs sm:p-8 dark:border-white/12 dark:bg-zinc-950">
        <div
          aria-hidden
          className="pointer-events-none absolute -top-24 -start-24 -z-10 size-72 rounded-full bg-brand/10 blur-[80px] dark:bg-brand/25"
        />

        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:gap-5">
            <div className="relative shrink-0">
              <UserAvatar
                name={technician.fullName}
                src={technician.avatarUrl}
                className="size-22 rounded-full ring-4 ring-brand/15 shadow-md shadow-black/5 sm:size-28 dark:ring-brand/30"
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

            <div className="min-w-0 space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl font-bold tracking-tight text-foreground sm:text-3xl">{technician.fullName}</h1>
                {technician.isVerified && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-sky-500/12 px-2.5 py-0.5 text-xs font-bold text-sky-700 dark:bg-sky-500/20 dark:text-sky-300">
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
                    className="inline-flex items-center gap-1.5 rounded-full bg-brand/10 px-3 py-1 text-xs font-bold text-brand dark:bg-brand/20 dark:text-[#7da0ff]"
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
            </div>
          </div>

          <div className="hidden shrink-0 lg:block">
            <Button
              asChild
              size="xl"
              variant={busy ? "outline" : "default"}
              className="rounded-full px-7 shadow-md shadow-brand/25"
            >
              <Link href={bookingHref(technician)}>
                {busy ? "داواکردن بۆ کاتێکی تر" : "داواکردنی ئێستا"}
                <ArrowLeft className="size-4" />
              </Link>
            </Button>
          </div>
        </div>

        {/* 4 KPI Metric Cards */}
        <div className="mt-5 grid grid-cols-2 gap-2.5 border-t border-border/70 pt-5 sm:mt-6 sm:grid-cols-4 sm:gap-3 sm:pt-6 dark:border-white/10">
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

      {/* Main 2-column body: Interactive Tabs + Desktop Sticky Booking Card */}
      <div className="grid items-start gap-6 lg:grid-cols-[1fr_340px]">
        <ProfileTabs technician={technician} reviews={reviews} />

        <aside className="hidden lg:sticky lg:top-24 lg:block">
          <Card className="rounded-3xl border border-border/80 bg-white shadow-xs ring-0 dark:border-white/12 dark:bg-zinc-950">
            <CardContent className="grid gap-5 p-6">
              <div className="flex items-baseline justify-between border-b border-border/70 pb-4 dark:border-white/10">
                <div>
                  <p className="text-xs font-medium text-muted-foreground">نرخی سەردان / پشکنین</p>
                  <p className="mt-1 text-2xl font-bold text-brand tabular-nums dark:text-[#7da0ff]">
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

              <Button asChild size="xl" variant={busy ? "outline" : "default"} className="w-full rounded-full shadow-md shadow-brand/20">
                <Link href={bookingHref(technician)}>
                  {busy ? "داواکردن بۆ دواتر" : "داواکردنی ئەم وەستایە"}
                  <ArrowLeft className="size-4" />
                </Link>
              </Button>
            </CardContent>
          </Card>
        </aside>
      </div>

      {/* Mobile Sticky Floating Booking Bar (exact native app UX) */}
      <div className="fixed inset-x-3 bottom-[4.75rem] z-30 flex items-center justify-between gap-3 rounded-2xl border border-border/80 bg-white/95 px-4 py-3 shadow-xl shadow-black/10 backdrop-blur-xl lg:hidden dark:border-white/15 dark:bg-zinc-950/95 dark:shadow-black/70">
        <div>
          <p className="text-[10px] font-medium text-muted-foreground">نرخی سەردان / پشکنین</p>
          <p className="text-base font-bold text-brand tabular-nums dark:text-[#7da0ff]">
            {technician.baseVisitFee > 0 ? formatPrice(technician.baseVisitFee, technician.currency) : "بێبەرامبەر"}
          </p>
        </div>
        <Button asChild size="lg" variant={busy ? "outline" : "default"} className="h-10 rounded-full px-6 text-xs font-bold shadow-md shadow-brand/25">
          <Link href={bookingHref(technician)}>
            {busy ? "داواکردن بۆ دواتر" : "داواکردنی ئێستا"}
            <ArrowLeft className="size-3.5" />
          </Link>
        </Button>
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
    <div className="rounded-2xl border border-border/70 bg-muted/35 p-3 sm:p-3.5 dark:border-white/10 dark:bg-zinc-900/60">
      <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground sm:text-xs">
        <Icon className={cn("size-3.5 shrink-0", iconClassName)} />
        <span>{label}</span>
      </div>
      <p className="mt-1 truncate text-sm font-bold text-foreground tabular-nums sm:text-base">{value}</p>
    </div>
  );
}

function ProfileSkeleton() {
  return (
    <div className="grid gap-6">
      <Skeleton className="h-10 w-full rounded-full" />
      <Skeleton className="h-64 w-full rounded-3xl" />
      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <Skeleton className="h-80 w-full rounded-3xl" />
        <Skeleton className="hidden h-64 w-full rounded-3xl lg:block" />
      </div>
    </div>
  );
}
