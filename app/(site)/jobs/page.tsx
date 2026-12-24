import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowLeft, Briefcase, CalendarClock, MapPin, PlusCircle, Siren } from "lucide-react";
import { JobsFilters } from "@/components/jobs/jobs-filters";
import { CategoryIcon } from "@/components/shared/category-icon";
import { UserAvatar } from "@/components/shared/user-avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { getCurrentUser } from "@/lib/auth/session";
import { URGENCY_META } from "@/lib/constants";
import { getPublicOpenJobs } from "@/lib/data/bookings";
import { formatDateTime, formatPrice } from "@/lib/format";
import { firstParam } from "@/lib/search-params";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "کارەکان و داواکارییە کراوەکان",
  description: "هەموو ئەو کار و داواکارییانەی کڕیارەکان لە سەرتاسەری کوردستان دایانناوە.",
};

export default function JobsPage({ searchParams }: PageProps<"/jobs">) {
  return (
    <div className="container mx-auto px-4 py-8 sm:py-10">
      <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-brand/10 px-3 py-1 text-xs font-bold text-brand dark:bg-brand/20 dark:text-[#7da0ff]">
            <Briefcase className="size-3.5" />
            بۆردی کارە کراوەکان
          </span>
          <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
            داواکارییە کراوەکانی کڕیاران
          </h1>
          <p className="mt-1.5 text-sm text-muted-foreground">
            هەموو ئەو کارانەی کڕیارەکان پۆستیان کردووە — تەکنیکارە پشتڕاستکراوەکان دەتوانن ڕاستەوخۆ وەریانبگرن.
          </p>
        </div>

        <Suspense fallback={null}>
          <PostJobButton />
        </Suspense>
      </div>

      <Suspense fallback={<JobsSkeleton />}>
        <JobsFeed searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function PostJobButton() {
  const user = await getCurrentUser();
  if (user?.role === "TECHNICIAN") return null;
  return (
    <Link
      href="/book"
      className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-full bg-brand px-6 text-sm font-bold text-white shadow-sm shadow-brand/25 transition-all hover:bg-brand-600"
    >
      <PlusCircle className="size-4" />
      دانانی کارێکی نوێ
    </Link>
  );
}

async function JobsFeed({ searchParams }: Pick<PageProps<"/jobs">, "searchParams">) {
  const params = await searchParams;
  const city = firstParam(params.city) || undefined;
  const sort = firstParam(params.sort) || "newest";

  const urgency = sort === "emergency" ? "EMERGENCY" : sort === "normal" ? "NORMAL" : undefined;
  let jobs = await getPublicOpenJobs({ city, urgency });

  if (sort === "oldest") {
    jobs = [...jobs].reverse();
  }

  return (
    <div className="grid gap-6">
      {/* Sleek 2-Filter Bar (City + Sort/Urgency) */}
      <JobsFilters city={city} sort={sort} totalCount={jobs.length} />

      {jobs.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-border/80 bg-white p-12 text-center dark:border-white/12 dark:bg-zinc-950">
          <Briefcase className="mx-auto size-10 text-muted-foreground/50" />
          <p className="mt-3 text-base font-bold text-foreground">هیچ کارێکی کراوە نەدۆزرایەوە</p>
          <p className="mt-1 text-sm text-muted-foreground">
            ئەگەر کێشەیەکت هەیە، دەتوانیت ئێستا کارێکی نوێ دابنێیت تا وەستاکان بیبینن.
          </p>
          <Link
            href="/book"
            className="mt-5 inline-flex h-10 items-center gap-2 rounded-full bg-brand px-5 text-xs font-bold text-white hover:bg-brand-600"
          >
            <PlusCircle className="size-4" />
            دانانی کارێکی نوێ
          </Link>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {jobs.map((job) => {
            const urg = URGENCY_META[job.urgencyLevel];
            const isEmergency = job.urgencyLevel === "EMERGENCY";
            return (
              <article
                key={job.id}
                className="group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-border/80 bg-white p-5 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-brand/40 hover:shadow-lg hover:shadow-brand/5 dark:border-white/10 dark:bg-zinc-950 dark:hover:border-brand/50"
              >
                <div>
                  {/* Top row: Customer identity + Urgency badge */}
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <UserAvatar
                        name={job.customer.fullName}
                        src={job.customer.avatarUrl}
                        className="size-9 shrink-0 ring-2 ring-border/70"
                        fallbackClassName="bg-brand/15 text-xs font-bold text-brand"
                      />
                      <div className="min-w-0">
                        <p className="truncate text-xs font-bold text-foreground">{job.customer.fullName}</p>
                        <p className="inline-flex items-center gap-1 text-[11px] text-muted-foreground tabular-nums">
                          <CalendarClock className="size-3" />
                          {formatDateTime(job.createdAt)}
                        </p>
                      </div>
                    </div>

                    <span
                      className={cn(
                        "inline-flex shrink-0 items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-bold",
                        isEmergency
                          ? "border-rose-500/30 bg-rose-500/10 text-rose-600 dark:text-rose-400"
                          : "border-border/80 bg-muted/60 text-muted-foreground dark:border-white/10 dark:bg-zinc-900",
                      )}
                    >
                      {isEmergency && <Siren className="size-3" />}
                      {urg.label}
                    </span>
                  </div>

                  {/* Category + Title */}
                  <div className="mt-4">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-brand/10 px-2.5 py-0.5 text-[11px] font-bold text-brand dark:bg-brand/20 dark:text-[#7da0ff]">
                      <CategoryIcon name={job.service.category.iconName} className="size-3" />
                      {job.service.category.nameKu}
                    </span>
                    <h2 className="mt-2 text-base font-extrabold tracking-tight text-foreground transition-colors group-hover:text-brand">
                      {job.service.titleKu}
                    </h2>
                  </div>

                  {/* Description box */}
                  <p className="mt-3 line-clamp-2 rounded-2xl border border-border/50 bg-muted/35 px-3.5 py-2.5 text-xs leading-relaxed text-muted-foreground dark:border-white/6 dark:bg-zinc-900/70">
                    {job.problemDescription}
                  </p>

                  {job.problemImageUrl && (
                    <div className="mt-3 overflow-hidden rounded-2xl border border-border/60 bg-muted/30 dark:border-white/8">
                      <img
                        src={job.problemImageUrl}
                        alt={job.service.titleKu}
                        loading="lazy"
                        className="h-36 w-full object-cover"
                      />
                    </div>
                  )}

                  {/* Location pill */}
                  <div className="mt-3.5 flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                    <MapPin className="size-3.5 shrink-0 text-brand" />
                    <span className="truncate">
                      {job.address.city}
                      {job.address.districtOrNeighborhood ? ` · ${job.address.districtOrNeighborhood}` : ""}
                    </span>
                  </div>
                </div>

                {/* Footer: Price + CTA */}
                <div className="mt-4 flex items-center justify-between border-t border-border/60 pt-4 dark:border-white/8">
                  <div>
                    <span className="block text-[10px] font-medium text-muted-foreground">نرخی خەمڵێنراو</span>
                    <span className="text-sm font-extrabold text-foreground tabular-nums">
                      {job.quotedPrice ? formatPrice(job.quotedPrice, job.currency) : "بە پێی پشکنین"}
                    </span>
                  </div>

                  <Link
                    href={`/jobs/${job.id}`}
                    className="inline-flex h-9 items-center gap-1.5 rounded-full bg-brand px-4 text-xs font-bold text-white shadow-xs shadow-brand/25 transition-all hover:bg-brand-600"
                  >
                    وردەکاریی کار
                    <ArrowLeft className="size-3.5" />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

function JobsSkeleton() {
  return (
    <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
      {[1, 2, 3, 4, 5, 6].map((i) => (
        <Skeleton key={i} className="h-64 rounded-3xl" />
      ))}
    </div>
  );
}
