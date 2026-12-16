import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BadgeCheck, MapPinned, Receipt, Siren } from "lucide-react";
import { Logo } from "@/components/shared/logo";
import { APP_NAME } from "@/lib/constants";

/** Matches the illustration's own background so it blends in seamlessly. */
const PANEL_BG = "bg-[#eef1fa]";

const FEATURES = [
  { icon: BadgeCheck, title: "تەکنیکاری پشتڕاستکراو", text: "ناسنامە و ئەزموونی هەموو تەکنیکارەکان پشکنراوە." },
  { icon: Receipt, title: "نرخی ڕوون", text: "پێش ناردنی داواکاری نرخی خەمڵێنراو دەبینیت." },
  { icon: MapPinned, title: "بەدواداچوونی ڕاستەوخۆ", text: "بزانە تەکنیکار لە کوێیە و کەی دەگات." },
  { icon: Siren, title: "داواکاریی فریاگوزاری", text: "بۆ کێشە بەپەلەکان، یەکسەر تەکنیکار ئاگادار دەکرێتەوە." },
];

/**
 * Single-colour (blue) auth shell.
 * - Phones & tablets: one centered column with a small illustration on top.
 * - Desktop (lg+): the screen is split exactly in half — form on the start (right)
 *   side, a full-height illustration + project description on the end (left) side.
 */
export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="light flex min-h-dvh flex-1 bg-white text-navy">
      <div className="grid w-full lg:grid-cols-2">
        {/* Form half */}
        <div className="flex min-h-dvh flex-col px-6 pt-[max(1.5rem,env(safe-area-inset-top))] pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:px-10">
          <div className="flex items-center justify-between">
            <Logo size="sm" className="text-navy" />
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-xl bg-brand px-4 py-2 text-sm font-semibold text-white shadow-sm shadow-brand/25 transition-all hover:bg-brand-600 active:scale-[0.99]"
            >
              <ArrowRight className="size-4" />
              سەرەکی
            </Link>
          </div>

          <main className="@container mx-auto flex w-full max-w-[26rem] flex-1 flex-col justify-center py-8">
            <div className={`mx-auto mb-6 size-36 overflow-hidden rounded-[2rem] sm:size-44 lg:hidden ${PANEL_BG}`}>
              <Image src="/auth/illustration.jpg" alt="" width={352} height={352} priority className="size-full object-cover mix-blend-multiply" />
            </div>
            {children}
          </main>

          <p className="text-center text-xs text-slate-400">© {APP_NAME} · هەموو مافەکان پارێزراون</p>
        </div>

        {/* Illustration half — fills the whole left half of the screen */}
        <aside className={`relative hidden lg:block ${PANEL_BG}`}>
          <div className="sticky top-0 flex h-dvh flex-col overflow-hidden">
            <div className="relative min-h-0 flex-1">
              <Image
                src="/auth/illustration.jpg"
                alt="ماڵێک و تەکنیکارێک لەگەڵ ئامێرەکانی کارەبا، بۆری و ئایتی"
                fill
                priority
                sizes="50vw"
                className="scale-110 object-contain object-bottom mix-blend-multiply"
              />
            </div>

            <div className="relative px-10 pb-10 xl:px-16 xl:pb-14">
              <span className="inline-flex items-center gap-2 rounded-full bg-white/70 px-3 py-1 text-xs font-medium text-brand-700 ring-1 ring-brand/10">
                <span className="size-1.5 rounded-full bg-brand" />
                {APP_NAME} · پلاتفۆرمی خزمەتگوزاریی ماڵ
              </span>
              <h2 className="mt-4 text-3xl leading-snug font-bold text-navy xl:text-[2.1rem]">
                هەموو چاککردنەوەکانی ماڵەکەت، لە یەک شوێندا
              </h2>
              <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-slate-600">
                {APP_NAME} کڕیاران بە بۆریچی، کارەباچی، تەکنیکاری ئایتی و پسپۆڕانی تری ناوچەکەیانەوە دەبەستێتەوە. کێشەکەت
                بنووسە، نزیکترین تەکنیکاری بەردەست داواکارییەکەت وەردەگرێت و تا تەواوبوونی کارەکە هەموو هەنگاوێک دەبینیت.
              </p>

              <ul className="mt-6 grid grid-cols-2 gap-3">
                {FEATURES.map((f) => (
                  <li key={f.title} className="flex gap-3 rounded-2xl bg-white/70 p-3.5 ring-1 ring-brand/10 backdrop-blur-sm">
                    <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-brand text-white">
                      <f.icon className="size-[18px]" />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-sm font-bold text-navy">{f.title}</span>
                      <span className="block text-xs leading-relaxed text-slate-500">{f.text}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
