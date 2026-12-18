import { Quote, Star } from "lucide-react";
import { FeedbackDialog } from "@/components/home/feedback-dialog";
import { Reveal } from "@/components/shared/reveal";
import { SectionHeading } from "@/components/shared/section-heading";
import { getApprovedFeedbacks } from "@/lib/data/feedbacks";
import { initials } from "@/lib/format";

export async function TestimonialsSection() {
  const items = await getApprovedFeedbacks(6);

  return (
    <section className="py-16 sm:py-20">
      <div className="container mx-auto max-w-6xl px-4">
        <div className="flex flex-col items-center gap-5 text-center">
          <SectionHeading
            eyebrow="ڕای بەشداربووان"
            title="متمانەی سەدان خێزان و خاوەنکار لە کوردستان"
            description="بۆچوونی ڕاستەقینەی بەکارهێنەران و کڕیاران کە لەلایەن بەڕێوەبەرایەتییەوە پەسەند کراون."
          />
          <FeedbackDialog />
        </div>

        {items.length === 0 ? (
          <div className="mx-auto mt-10 max-w-xl rounded-3xl border border-dashed border-border/80 bg-white/60 p-8 text-center dark:border-white/12 dark:bg-zinc-950/60">
            <p className="text-sm font-bold text-foreground">ببە بە یەکەم کەس ڕا و ئەزموونەکەت بنێریت!</p>
            <p className="mt-1 text-xs text-muted-foreground">
              دوای ناردنی فیدباک و پەسەندکردنی لەلایەن سوپەر ئەدمینەوە، ڕاستەوخۆ لێرە دەردەکەوێت.
            </p>
          </div>
        ) : (
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {items.map((item, i) => (
              <Reveal key={item.id} delay={i * 0.06}>
                <article className="flex h-full flex-col justify-between gap-5 rounded-3xl border border-border/80 bg-white p-6 shadow-2xs transition-all hover:-translate-y-1 hover:border-brand/35 hover:shadow-lg hover:shadow-black/5 dark:border-white/12 dark:bg-zinc-950">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-0.5" aria-label={`${item.rating} لە 5 ئەستێرە`}>
                        {Array.from({ length: 5 }, (_, s) => (
                          <Star
                            key={s}
                            className={
                              s < item.rating
                                ? "size-4 fill-amber-400 text-amber-400"
                                : "size-4 text-muted-foreground/30"
                            }
                          />
                        ))}
                      </div>
                      <Quote className="size-5 text-brand/30 dark:text-brand/50" />
                    </div>
                    <p className="text-sm leading-relaxed text-foreground">«{item.comment}»</p>
                  </div>

                  <div className="flex items-center gap-3 border-t border-border/70 pt-4 dark:border-white/10">
                    <span className="grid size-10 shrink-0 place-items-center rounded-full bg-brand text-xs font-bold text-white">
                      {initials(item.authorName)}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-foreground">{item.authorName}</p>
                      <p className="truncate text-xs text-muted-foreground">
                        {item.serviceLabel ? `${item.serviceLabel} · ${item.city}` : item.city}
                      </p>
                    </div>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
