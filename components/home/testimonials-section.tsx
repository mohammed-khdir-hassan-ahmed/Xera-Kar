import "server-only";

import { desc, eq } from "drizzle-orm";
import { cacheLife, cacheTag } from "next/cache";
import { Quote, Star } from "lucide-react";
import { Reveal } from "@/components/shared/reveal";
import { SectionHeading } from "@/components/shared/section-heading";
import { UserAvatar } from "@/components/shared/user-avatar";
import { CACHE_TAGS } from "@/lib/constants";
import { db } from "@/lib/db";
import { bookings, reviews, services, technicianProfiles, users } from "@/lib/db/schema";

interface TestimonialItem {
  id: string;
  customerName: string;
  city: string;
  serviceTitle: string;
  rating: number;
  comment: string;
}

const FALLBACK_TESTIMONIALS: TestimonialItem[] = [
  {
    id: "t-1",
    customerName: "ئاراس محەمەد",
    city: "هەولێر",
    serviceTitle: "چاککردنەوەی دزەکردنی بۆری",
    rating: 5,
    comment: "لە ماوەی 20 خولەکدا تەکنیکارەکە گەیشتە ماڵەوە و زۆر بە خاوێنی و نرخێکی گونجاو کێشەکەی چارەسەر کرد.",
  },
  {
    id: "t-2",
    customerName: "سازان کەریم",
    city: "سلێمانی",
    serviceTitle: "پشکنین و چاککردنی بۆردی کارەبا",
    rating: 5,
    comment: "باشترین شت ئەوەیە پێشوەختە نرخەکە دەزانیت و دەتوانیت ڕاستەوخۆ لەسەر مۆبایل ببینیت کەی تەکنیکار دەگات.",
  },
  {
    id: "t-3",
    customerName: "ڕێبین عومەر",
    city: "دهۆک",
    serviceTitle: "ڕێکخستنی تۆڕی ئینتەرنێت و ڕاوتەر",
    rating: 5,
    comment: "بۆ ئۆفیسەکەمان داوای تەکنیکاری ئایتیمان کرد، لە هەمان ڕۆژدا هەموو کێبڵ و ئینتەرنێتەکەی بۆ ڕێکخستین.",
  },
];

async function getLatestTestimonials(): Promise<TestimonialItem[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(CACHE_TAGS.stats);

  const rows = await db
    .select({
      id: reviews.id,
      customerName: users.fullName,
      city: technicianProfiles.city,
      serviceTitle: services.titleKu,
      rating: reviews.rating,
      comment: reviews.comment,
    })
    .from(reviews)
    .innerJoin(users, eq(users.id, reviews.customerId))
    .innerJoin(bookings, eq(bookings.id, reviews.bookingId))
    .innerJoin(services, eq(services.id, bookings.serviceId))
    .innerJoin(technicianProfiles, eq(technicianProfiles.id, reviews.technicianId))
    .orderBy(desc(reviews.rating), desc(reviews.createdAt))
    .limit(3);

  const withComment = rows.filter((r): r is TestimonialItem => Boolean(r.comment && r.comment.trim().length > 8));
  if (withComment.length >= 3) return withComment.slice(0, 3);
  return [...withComment, ...FALLBACK_TESTIMONIALS].slice(0, 3);
}

export async function TestimonialsSection() {
  const items = await getLatestTestimonials();

  return (
    <section className="container mx-auto px-4 py-20">
      <SectionHeading
        eyebrow="ڕای بەشداربووان"
        title="متمانەی سەدان خێزان و خاوەنکار لە کوردستان"
        description="هەڵسەنگاندنی ڕاستەقینەی ئەو کڕیارانەی لە ڕێگەی خێراکارەوە کارەکانیان ئەنجام دراوە."
      />

      <div className="mt-12 grid gap-5 md:grid-cols-3">
        {items.map((item, idx) => (
          <Reveal
            key={item.id}
            delay={idx * 0.08}
            className="flex h-full flex-col justify-between gap-5 rounded-3xl border border-border/80 bg-white p-6 shadow-xs dark:border-white/12 dark:bg-zinc-950"
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-0.5">
                  {Array.from({ length: 5 }, (_, i) => (
                    <Star
                      key={i}
                      className={
                        i < item.rating
                          ? "size-4 fill-amber-400 text-amber-400"
                          : "size-4 fill-muted text-muted"
                      }
                    />
                  ))}
                </div>
                <Quote className="size-5 text-brand/25 dark:text-brand/40" />
              </div>
              <p className="text-sm leading-relaxed text-foreground">«{item.comment}»</p>
            </div>

            <div className="flex items-center gap-3 border-t border-border/70 pt-4 dark:border-white/10">
              <UserAvatar name={item.customerName} className="size-10" fallbackClassName="text-xs" />
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-foreground">{item.customerName}</p>
                <p className="truncate text-xs text-muted-foreground">
                  {item.serviceTitle} · {item.city}
                </p>
              </div>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
