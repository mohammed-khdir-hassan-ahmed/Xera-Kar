import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { LogIn, UserPlus } from "lucide-react";
import { BookingForm } from "@/components/booking/booking-form";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { getAuthState } from "@/lib/auth/session";
import { dashboardPathFor } from "@/lib/constants";
import { getAddressesForUser } from "@/lib/data/bookings";
import { getCategories, getServices } from "@/lib/data/catalog";
import { getTechnicianById } from "@/lib/data/technicians";
import { firstParam } from "@/lib/search-params";

export const metadata: Metadata = {
  title: "داواکردنی خزمەتگوزاری",
  description: "داواکارییەک بنێرە و نزیکترین تەکنیکاری پشتڕاستکراو وەری دەگرێت.",
};

export default function BookPage({ searchParams }: PageProps<"/book">) {
  return (
    <>
      <PageHeader
        title="داواکردنی خزمەتگوزاری"
        description="لە 4 هەنگاوی سادەدا داواکارییەکەت بنێرە و پوختەی نرخ و کات ڕاستەوخۆ ببینە."
      />
      <div className="container mx-auto px-4 py-10">
        <Suspense fallback={<BookingFormSkeleton />}>
          <BookingFormLoader searchParams={searchParams} />
        </Suspense>
      </div>
    </>
  );
}

async function BookingFormLoader({ searchParams }: Pick<PageProps<"/book">, "searchParams">) {
  const params = await searchParams;
  const technicianId = firstParam(params.technician);
  const serviceId = firstParam(params.service);

  const query = new URLSearchParams();
  if (technicianId) query.set("technician", technicianId);
  if (serviceId) query.set("service", serviceId);
  const back = `/book${query.size ? `?${query}` : ""}`;

  const { clerkId, user, blocked } = await getAuthState();
  if (!clerkId) {
    return <SignInPrompt next={back} />;
  }
  if (blocked) {
    redirect("/?blocked=1");
  }
  if (!user) {
    redirect(`/onboarding?redirect_url=${encodeURIComponent(back)}`);
  }
  if (user.role !== "CUSTOMER") {
    return (
      <div className="mx-auto max-w-xl rounded-3xl border border-border/80 bg-white p-8 text-center dark:border-white/12 dark:bg-zinc-950">
        <p className="text-lg font-bold text-foreground">تەنها هەژماری کڕیار دەتوانێت داواکاری بنێرێت</p>
        <p className="mt-1 text-sm text-muted-foreground">تۆ وەک تەکنیکار یان بەڕێوەبەر چوویتە ژوورەوە.</p>
        <Button asChild size="lg" className="mt-5 rounded-full px-6">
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
    <div className="relative isolate mx-auto max-w-2xl overflow-hidden rounded-3xl border border-border/80 bg-white p-8 text-center sm:p-12 dark:border-white/12 dark:bg-zinc-950">
      <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-brand/10 text-brand dark:bg-brand/20 dark:text-[#7da0ff]">
        <LogIn className="size-7 rtl:rotate-180" />
      </span>
      <h2 className="mt-4 text-2xl font-bold text-foreground">بۆ ناردنی داواکاری بچۆ ژوورەوە</h2>
      <p className="mx-auto mt-2 max-w-md text-muted-foreground">
        بە هەژمارەکەت دەتوانیت ناونیشانەکانت هەڵبگریت و دۆخی داواکارییەکانت ڕاستەوخۆ بەدوادا بچیت.
      </p>
      <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
        <Button asChild size="xl" className="rounded-full px-7">
          <Link href={`/login?redirect_url=${encoded}`}>
            <LogIn className="rtl:rotate-180" />
            چوونەژوورەوە
          </Link>
        </Button>
        <Button asChild size="xl" variant="outline" className="rounded-full px-7">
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
    <div className="grid gap-8 lg:grid-cols-[1fr_340px]">
      <div className="grid gap-6">
        {Array.from({ length: 3 }, (_, i) => (
          <div key={i} className="space-y-4 rounded-3xl border border-border/80 bg-white p-6 dark:border-white/12 dark:bg-zinc-950">
            <Skeleton className="h-6 w-40" />
            <Skeleton className="h-24 w-full" />
          </div>
        ))}
      </div>
      <Skeleton className="h-96 w-full rounded-3xl" />
    </div>
  );
}
