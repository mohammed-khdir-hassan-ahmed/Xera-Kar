import { ClipboardList, Hammer, UserCheck } from "lucide-react";
import { Reveal } from "@/components/shared/reveal";
import { SectionHeading } from "@/components/shared/section-heading";
import { toKuDigits } from "@/lib/format";

const STEPS = [
  {
    icon: ClipboardList,
    title: "داواکارییەکەت بنێرە",
    description: "جۆری خزمەتگوزاری هەڵبژێرە، کێشەکە بنووسە و شوێن و کاتی گونجاو دیاری بکە.",
  },
  {
    icon: UserCheck,
    title: "تەکنیکار قبوڵی دەکات",
    description: "نزیکترین تەکنیکاری بەردەست ئاگادار دەکرێتەوە و لە ماوەیەکی کەمدا وەڵام دەداتەوە.",
  },
  {
    icon: Hammer,
    title: "کارەکە تەواو دەبێت",
    description: "دۆخی کارەکە ڕاستەوخۆ بەدوادا بچۆ، دوای تەواوبوون پارە بدە و هەڵسەنگاندن بکە.",
  },
];

export function HowItWorks() {
  return (
    <section className="container mx-auto px-4 py-20">
      <SectionHeading
        eyebrow="چۆن کار دەکات؟"
        title="سێ هەنگاوی سادە بۆ چارەسەری کێشەکەت"
        description="بێ پەیوەندیی تەلەفۆنیی بێکۆتا و چاوەڕوانیی درێژ."
      />
      <ol className="relative mt-14 grid gap-6 md:grid-cols-3">
        <span
          aria-hidden
          className="absolute inset-x-[16%] top-12 hidden h-0.5 bg-[repeating-linear-gradient(to_left,var(--color-brand)_0_8px,transparent_8px_18px)] opacity-25 md:block dark:opacity-35"
        />
        {STEPS.map((step, index) => (
          <Reveal
            as="li"
            key={step.title}
            delay={index * 0.1}
            className="relative flex flex-col items-center gap-4 rounded-3xl border border-border/60 bg-card/60 p-6 text-center shadow-xs backdrop-blur-sm transition-colors hover:border-brand/30 dark:border-white/8 dark:bg-navy-800/50"
          >
            <span className="relative grid size-20 place-items-center rounded-3xl bg-brand/10 text-brand shadow-sm ring-1 ring-brand/20 dark:bg-brand/20 dark:text-[#7da0ff] dark:ring-brand/30">
              <step.icon className="size-8" />
              <span className="absolute -top-2 -end-2 grid size-7 place-items-center rounded-full bg-brand text-sm font-bold text-white shadow-sm">
                {toKuDigits(index + 1)}
              </span>
            </span>
            <h3 className="text-xl font-bold text-foreground">{step.title}</h3>
            <p className="max-w-xs text-sm leading-relaxed text-muted-foreground">{step.description}</p>
          </Reveal>
        ))}
      </ol>
    </section>
  );
}
