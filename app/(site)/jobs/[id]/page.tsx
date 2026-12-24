import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArrowRight, CalendarClock, Lock, MapPin, Phone, ShieldCheck, UserRound } from "lucide-react";
import { ClaimJobButton } from "@/components/jobs/claim-job-button";
import { CategoryIcon } from "@/components/shared/category-icon";
import { UserAvatar } from "@/components/shared/user-avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { getCurrentUser } from "@/lib/auth/session";
import { isAdminRole, STATUS_META, URGENCY_META } from "@/lib/constants";
import { getBookingById } from "@/lib/data/bookings";
import { getTechnicianProfileForUser } from "@/lib/data/technicians";
import { formatDateTime, formatPrice } from "@/lib/format";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "وردەکاریی کار",
};

export default function JobDetailPage({ params }: PageProps<"/jobs/[id]">) {
  return (
    <div className="container mx-auto max-w-3xl px-4 py-8 sm:py-10">
      <Link
        href="/jobs"
        className="mb-5 inline-flex items-center gap-1.5 text-xs font-bold text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowRight className="size-4" />
        گەڕانەوە بۆ لیستی کارەکان
      </Link>

      <Suspense fallback={<Skeleton className="h-96 w-full rounded-3xl" />}>
        <JobDetailContent params={params} />
      </Suspense>
    </div>
  );
}

async function JobDetailContent({ params }: Pick<PageProps<"/jobs/[id]">, "params">) {
  const { id } = await params;
  const [job, user] = await Promise.all([getBookingById(id), getCurrentUser()]);
  if (!job) notFound();

  const techProfile = user?.role === "TECHNICIAN" ? await getTechnicianProfileForUser(user.id) : null;
  const canSeePrivateContact =
    Boolean(user && isAdminRole(user.role)) ||
    Boolean(user && user.id === job.customer.id) ||
    Boolean(techProfile && job.technician && techProfile.id === job.technician.id);

  const canClaim = Boolean(
    job.status === "PENDING" &&
      !job.technician &&
      techProfile &&
      techProfile.isVerified,
  );

  const statusMeta = STATUS_META[job.status];
  const urgencyMeta = URGENCY_META[job.urgencyLevel];

  return (
    <div className="overflow-hidden rounded-3xl border border-border/80 bg-white shadow-xs dark:border-white/12 dark:bg-zinc-950">
      {/* Header */}
      <div className="border-b border-border/60 bg-muted/20 p-6 dark:bg-zinc-900/30">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-brand/10 px-3 py-1 text-xs font-bold text-brand dark:bg-brand/20 dark:text-[#7da0ff]">
            <CategoryIcon name={job.service.category.iconName} className="size-3.5" />
            {job.service.category.nameKu}
          </span>
          <div className="flex items-center gap-2">
            <span
              className={cn(
                "rounded-full border px-3 py-0.5 text-xs font-bold",
                job.urgencyLevel === "EMERGENCY"
                  ? "border-rose-500/30 bg-rose-500/10 text-rose-600 dark:text-rose-400"
                  : "border-border/80 bg-muted/60 text-muted-foreground",
              )}
            >
              {urgencyMeta.label}
            </span>
            <span className={cn("rounded-full border px-3 py-0.5 text-xs font-bold", statusMeta.className)}>
              {statusMeta.label}
            </span>
          </div>
        </div>

        <h1 className="mt-4 text-xl font-extrabold tracking-tight text-foreground sm:text-2xl">
          {job.service.titleKu}
        </h1>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <UserAvatar
              name={job.customer.fullName}
              src={job.customer.avatarUrl}
              className="size-9 shrink-0 ring-2 ring-brand/15"
              fallbackClassName="bg-brand/10 text-xs font-bold text-brand"
            />
            <div>
              <span className="block text-xs font-bold text-foreground">{job.customer.fullName}</span>
              <span className="block text-[11px] text-muted-foreground">خاوەنی کارەکە</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="size-4 text-brand" />
              {job.address.city}
              {job.address.districtOrNeighborhood ? ` · ${job.address.districtOrNeighborhood}` : ""}
            </span>
            <span className="inline-flex items-center gap-1.5 tabular-nums">
              <CalendarClock className="size-4 text-muted-foreground/70" />
              {formatDateTime(job.createdAt)}
            </span>
          </div>
        </div>
      </div>

      {/* Body */}
      <div className="grid gap-6 p-6">
        <div>
          <h2 className="text-sm font-bold text-foreground">وەسفی کێشە و وردەکاریی کار</h2>
          <p className="mt-2 whitespace-pre-line rounded-2xl border border-border/60 bg-muted/25 p-4 text-sm leading-relaxed text-foreground/90 dark:bg-zinc-900/40">
            {job.problemDescription}
          </p>
        </div>

        {job.problemImageUrl && (
          <div>
            <h2 className="text-sm font-bold text-foreground">وێنەی کێشەکە</h2>
            <a
              href={job.problemImageUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 block overflow-hidden rounded-2xl border border-border/70 bg-muted/20 dark:border-white/10"
            >
              <img
                src={job.problemImageUrl}
                alt={`وێنەی کێشە - ${job.service.titleKu}`}
                className="max-h-96 w-full object-contain"
              />
            </a>
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-border/60 p-4">
            <span className="text-xs text-muted-foreground">نرخی خەمڵێنراو</span>
            <p className="mt-1 text-lg font-extrabold text-foreground tabular-nums">
              {job.quotedPrice ? formatPrice(job.quotedPrice, job.currency) : "بە پێی پشکنین"}
            </p>
          </div>

          <div className="rounded-2xl border border-border/60 p-4">
            <span className="text-xs text-muted-foreground">ناونیشان و پەیوەندیی کڕیار</span>
            {canSeePrivateContact ? (
              <div className="mt-1.5 space-y-1 text-sm">
                <p dir="ltr" className="inline-flex items-center gap-1.5 font-bold text-foreground tabular-nums">
                  <Phone className="size-3.5 text-brand" />
                  {job.customer.phone}
                </p>
                <p className="text-xs text-muted-foreground">{job.address.addressDetails}</p>
              </div>
            ) : (
              <p className="mt-1.5 flex items-center gap-1.5 text-xs text-muted-foreground">
                <Lock className="size-3.5 text-brand" />
                دوای وەرگرتنی کارەکە لەلایەن وەستاوە پیشان دەدرێت.
              </p>
            )}
          </div>
        </div>

        {/* Action Footer */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border/60 pt-5">
          {canClaim ? (
            <>
              <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <ShieldCheck className="size-4 text-emerald-600" />
                تۆ وەستای پشتڕاستکراویت و دەتوانیت ئەم کارە وەربگریت.
              </p>
              <ClaimJobButton bookingId={job.id} />
            </>
          ) : job.status !== "PENDING" ? (
            <p className="text-xs font-semibold text-muted-foreground">
              ئەم کارە پێشتر وەرگیراوە یان تەواو بووە.
            </p>
          ) : user?.role === "TECHNICIAN" ? (
            <p className="text-xs text-amber-600 dark:text-amber-400">
              تەنها وەستا پشتڕاستکراوەکان دەتوانن کارەکان وەربگرن.
            </p>
          ) : (
            <p className="text-xs text-muted-foreground">
              بۆ وەرگرتنی کارەکان، پێویستە وەک تەکنیکاری پشتڕاستکراو بچیتە ژوورەوە.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
