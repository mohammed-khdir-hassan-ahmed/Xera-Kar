import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { SectionHeading } from "@/components/shared/section-heading";

const FAQS = [
  {
    q: "چۆن نرخەکان دیاری دەکرێن و کەی پارە دەدەم؟",
    a: "بۆ هەر خزمەتگوزارییەک مەودای نرخی پێشوەختە بە دینار (بۆ نموونە 15,000 - 35,000 د.ع) یان نرخی تایبەتی تەکنیکارەکە دەبینیت. هیچ پارەیەک پێشوەختە وەرناگیرێت و پارەدان تەنها دوای تەواوبوونی کارەکە دەبێت.",
  },
  {
    q: "لە چەند خولەکدا تەکنیکار دەگاتە لام؟",
    a: "ئەگەر جۆری داواکاری لەسەر «فریاگوزاری» هەڵبژێریت، دەستبەجێ هەموو تەکنیکارە بەردەستەکانی شارەکەت ئاگادار دەکرێنەوە و بە شێوەیەکی گشتی لە نێوان 15 تا 45 خولەکدا دەگەن. بۆ کاری ئاساییش دەتوانیت خۆت بەروار و کاتی دڵخوازت دیاری بکەیت.",
  },
  {
    q: "ئایا هەموو تەکنیکارەکان جێی متمانەن؟",
    a: "بەڵێ، هیچ تەکنیکارێک لە لیستی گشتیدا دەرناکەوێت تا لەلایەن بەڕێوەبەری سیستەمەوە پشتڕاست نەکرێتەوە (Verified). هەروەها دەتوانیت هەڵسەنگاندن و ژمارەی کارە تەواوکراوەکانی هەر تەکنیکارێک پێش داواکردن ببینیت.",
  },
  {
    q: "دەتوانم داواکارییەکەم هەڵبوەشێنمەوە؟",
    a: "بەڵێ، لە ناو داشبۆردی کڕیاردا هەتا پێش ئەوەی تەکنیکار بەڕێ بکەوێت بۆ لات، دەتوانیت بە یەک کلیک و بەبێ هیچ تێچوویەک داواکارییەکەت هەڵبوەشێنیتەوە.",
  },
  {
    q: "من تەکنیکارم، چۆن بتوانم لە خێراکاردا کار بکەم؟",
    a: "لە بەشی چوونەژوورەوە هەژمارێک دروست بکە و لە هەنگاوی تەواوکردنی پڕۆفایل ڕۆڵی «تەکنیکار»، شار و پسپۆڕییەکەت هەڵبژێرە. دوای پشتڕاستکردنەوە، ڕاستەوخۆ داواکاریی کڕیارانی ناوچەکەت پێ دەگات.",
  },
];

export function FaqSection() {
  return (
    <section className="border-t border-border/60 bg-white py-20 dark:border-white/10 dark:bg-black">
      <div className="container mx-auto max-w-3xl px-4">
        <SectionHeading
          eyebrow="پرسیارە باوەکان"
          title="وەڵامی هەموو پرسیارەکانت"
          description="هەر زانیارییەکی ترت پێویست بوو تیمی پشتگیریمان ئامادەیە."
        />

        <Accordion type="single" collapsible defaultValue="item-0" className="mt-10 grid gap-3">
          {FAQS.map((item, i) => (
            <AccordionItem
              key={item.q}
              value={`item-${i}`}
              className="rounded-2xl border border-border/80 bg-white px-5 not-last:border-b dark:border-white/12 dark:bg-zinc-950"
            >
              <AccordionTrigger className="py-4 text-base font-bold text-foreground hover:no-underline">
                {item.q}
              </AccordionTrigger>
              <AccordionContent className="pb-4 text-sm leading-relaxed text-muted-foreground">
                {item.a}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
}
