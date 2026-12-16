import { BadgeCheck, Banknote, Headphones, ShieldCheck, Siren, Sparkles } from "lucide-react";
import { Reveal } from "@/components/shared/reveal";
import { SectionHeading } from "@/components/shared/section-heading";

const PILLARS = [
  {
    icon: ShieldCheck,
    title: "پشکنینی ناسنامە و ئەزموون",
    description: "هەموو تەکنیکارێک پێش چالاککردن لەلایەن تیمی بەڕێوەبەرایەتییەوە ناسنامە و شارەزاییەکەی پشتڕاست دەکرێتەوە.",
  },
  {
    icon: Banknote,
    title: "نرخی پێشوەختەی ڕوون",
    description: "پێش ناردنی داواکاری مەودای نرخ بە دینار (IQD) دەبینیت — بێ هیچ تێچوویەکی شاراوە یان کتوپڕ.",
  },
  {
    icon: Siren,
    title: "وەڵامدانەوەی فریاگوزاری (1 کاتژمێر)",
    description: "بۆ دزەکردنی ئاو، شۆرتی کارەبا یان کێشە بەپەلەکان، نزیکترین تەکنیکاری بەردەست دەستبەجێ دەگاتە لات.",
  },
  {
    icon: BadgeCheck,
    title: "پارەدان دوای تەواوبوونی کار",
    description: "تا کارەکەت بە ڕێکوپێکی تەواو نەبێت هیچ بڕە پارەیەک نادەیت، دواتریش هەڵسەنگاندنی خۆت تۆمار دەکەیت.",
  },
  {
    icon: Sparkles,
    title: "بەدواداچوونی زیندوو (Live Status)",
    description: "هەنگاو بە هەنگاو ئاگادار دەبیت کاتێک تەکنیکار داواکارییەکەت قبوڵ دەکات، بەڕێ دەکەوێت و دەگات.",
  },
  {
    icon: Headphones,
    title: "پشتگیریی بەردەوام 24/7",
    description: "تیمی چاودێری و خزمەتگوزاریی بەشداربووان لە هەموو کاتێکدا لەگەڵتدایە بۆ دڵنیابوون لە کوالێتی کارەکان.",
  },
];

export function TrustGuarantees() {
  return (
    <section className="border-y border-border/60 bg-white py-20 dark:border-white/10 dark:bg-black">
      <div className="container mx-auto px-4">
        <SectionHeading
          eyebrow="بۆچی خێراکار؟"
          title="ستانداردی جیهانی بۆ خزمەتگوزاریی ماڵ و شوێنی کار"
          description="هەموو ئامرازێکمان کۆکردووەتەوە بۆ ئەوەی بە متمانەی تەواوەوە تەکنیکار بانگ بکەیت."
        />

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {PILLARS.map((item, idx) => (
            <Reveal
              key={item.title}
              delay={(idx % 3) * 0.06}
              className="group flex flex-col gap-3.5 rounded-3xl border border-border/80 bg-white p-6 shadow-xs transition-all duration-300 hover:-translate-y-0.5 hover:border-brand/35 hover:shadow-lg hover:shadow-black/5 dark:border-white/12 dark:bg-zinc-950 dark:hover:shadow-black/50"
            >
              <span className="grid size-12 place-items-center rounded-2xl bg-brand/10 text-brand ring-1 ring-brand/20 transition-colors group-hover:bg-brand group-hover:text-white dark:bg-brand/20 dark:text-[#7da0ff]">
                <item.icon className="size-6" />
              </span>
              <h3 className="text-lg font-bold text-foreground">{item.title}</h3>
              <p className="text-sm leading-relaxed text-muted-foreground">{item.description}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
