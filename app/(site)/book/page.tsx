import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { BadgeCheck, Clock, LogIn, ShieldCheck, UserPlus } from "lucide-react";
import { BookingForm } from "@/components/booking/booking-form";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { getCurrentUser } from "@/lib/auth/session";
import { dashboardPathFor } from "@/lib/constants";
import { getAddressesForUser } from "@/lib/data/bookings";
import { getCategories, getServices } from "@/lib/data/catalog";
import { getTechnicianById } from "@/lib/data/technicians";
import { firstParam } from "@/lib/search-params";

export const metadata: Metadata = {
  title: "داواکردنی خزمەتگوزاری",
  description: "داواکارییەک بنێرە و نزیکترین تەکنیکار وەری دەگرێت.",
};

const GUARANTEES = [
  { icon: ShieldCheck, title: "تەکنیکاری پشتڕاستکراو", text: "ناسنامە و ئەزموونی هەموو تەکنیکارەکان پشکنراوە." },
  { icon: Clock, title: "وەڵامی خێرا", text: "داواکاریی فریاگوزاری یەکسەر بۆ تەکنیکارە بەردەستەکان دەنێردرێت." },
  { icon: BadgeCheck, title: "نرخی ڕوون", text: "نرخی خەمڵێنراو پێشوەختە دەبینیت و پارەدان دوای کار دەبێت." },
];

export default function BookPage({ searchParams }: PageProps<"/book">) {
  return (
    <>
      <PageHeader
        title="داواکردنی خزمەتگوزاری"
        description="چەند زانیارییەکی کورت پڕ بکەرەوە، ئێمە باشترین تەکنیکارت بۆ دەدۆزینەوە."
      />
      <div className="container mx-auto grid gap-8 px-4 py-10 lg:grid-cols-[1fr_320px]">
        <Suspense fallback={<BookingFormSkeleton />}>
          <BookingFormLoader searchParams={searchParams} />
        </Suspense>

        <aside className="order-first space-y-4 lg:order-none">
          <div className="sticky top-24 space-y-3">
            {GUARANTEES.map((item) => (
              <div key={item.title} className="flex gap-3 rounded-2xl bg-card p-4 ring-1 ring-foreground/5">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand">
                  <item.icon className="size-5" />
                </span>
                <div>
                  <p className="font-bold text-navy">{item.title}</p>
                  <p className="text-sm text-muted-foreground">{item.text}</p>
                </div>
              </div>
            ))}
          </div>
        </aside>
      </div>
    </>
  );
}

async function BookingFormLoader({ searchParams }: Pick<PageProps<"/book">, "searchParams">) {
  const params = await searchParams;
  const technicianId = firstParam(params.technician);
  const serviceId = firstParam(params.service);

  const user = await getCurrentUser();
  if (!user) {
    const query = new URLSearchParams();
    if (technicianId) query.set("technician", technicianId);
    if (serviceId) query.set("service", serviceId);
    const back = `/book${query.size ? `?${query}` : ""}`;
    return <SignInPrompt next={back} />;
  }
  if (user.role !== "CUSTOMER") {
    return (
      <div className="rounded-2xl bg-card p-8 text-center ring-1 ring-foreground/5">
        <p className="text-lg font-bold text-navy">تەنها هەژماری کڕیار دەتوانێت داواکاری بنێرێت</p>
        <p className="mt-1 text-sm text-muted-foreground">تۆ وەک تەکنیکار یان بەڕێوەبەر چوویتە ژوورەوە.</p>
        <Button asChild size="lg" className="mt-5">
          <Link href={dashboardPathFor(user.role)}>بڕۆ بۆ داشبۆرد</Link>
        </Button>
      </div>
    );
  }

  const [categories, services, addresses, technician] = await Promise.all([
    getCategories(),
    getServices(),
    getAddressesForUser(user.id),
    technicianId ? getTechnicianById(technicianId) : Promise.resolve(null),
  ]);

  return (
    <BookingForm
      // Remount when the query changes so the form picks up the new technician/service.
      key={`${technicianId ?? ""}-${serviceId ?? ""}`}
      categories={categories}
      services={services}
      addresses={addresses}
      technician={technician}
      defaultServiceId={serviceId}
    />
  );
}

function SignInPrompt({ next }: { next: string }) {
  const encoded = encodeURIComponent(next);
  return (
    <div className="relative isolate overflow-hidden rounded-3xl bg-card p-8 text-center ring-1 ring-foreground/5 sm:p-12">
      <div aria-hidden className="absolute -top-20 start-1/2 -z-10 size-72 -translate-x-1/2 rounded-full bg-brand/10 blur-3xl" />
      <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-brand-50 text-brand">
        <LogIn className="size-7 rtl:rotate-180" />
      </span>
      <h2 className="mt-4 text-2xl font-bold text-navy">بۆ ناردنی داواکاری بچۆ ژوورەوە</h2>
      <p className="mx-auto mt-2 max-w-md text-muted-foreground">
        بە هەژمارەکەت دەتوانیت ناونیشانەکانت هەڵبگریت و دۆخی داواکارییەکانت ڕاستەوخۆ بەدوادا بچیت.
      </p>
      <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
        <Button asChild size="xl">
          <Link href={`/login?redirect_url=${encoded}`}>
            <LogIn className="rtl:rotate-180" />
            چوونەژوورەوە
          </Link>
        </Button>
        <Button asChild size="xl" variant="outline">
          <Link href={`/register?redirect_url=${encoded}`}>
            <UserPlus />
            دروستکردنی هەژمار
          </Link>
        </Button>
      </div>
    </div>
  );
}

function BookingFormSkeleton() {
  return (
    <div className="grid gap-6">
      {Array.from({ length: 3 }, (_, i) => (
        <div key={i} className="space-y-4 rounded-xl bg-card p-5 ring-1 ring-foreground/10">
          <Skeleton className="h-6 w-40" />
          <Skeleton className="h-24 w-full" />
        </div>
      ))}
    </div>
  );
}
