import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Logo } from "@/components/shared/logo";
import { APP_NAME } from "@/lib/constants";

const PANEL_BG = "bg-gradient-to-b from-[#f4f7fc] via-[#eef3fb] to-[#e6eefb]";

const HIGHLIGHTS = ["وەستای پشتڕاستکراو", "نرخی ڕوون", "گەیشتنی خێرا"];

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
              className="inline-flex items-center gap-1.5 rounded-full bg-brand px-4 py-2 text-xs font-bold text-white shadow-sm shadow-brand/25 transition-all hover:bg-brand-600 active:scale-[0.98]"
            >
              <ArrowRight className="size-3.5" />
              سەرەکی
            </Link>
          </div>

          <main className="@container mx-auto flex w-full max-w-[26rem] flex-1 flex-col justify-center py-8">
            <div className="mx-auto mb-5 size-32 overflow-hidden rounded-3xl bg-[#f4f7fc] shadow-sm ring-1 ring-brand/10 sm:size-36 lg:hidden">
              <Image
                src="/auth/hero-v2.jpg"
                alt="خێراکار"
                width={288}
                height={288}
                priority
                className="size-full object-cover"
              />
            </div>
            {children}
          </main>

          <p className="text-center text-xs text-slate-400">© {APP_NAME} · هەموو مافەکان پارێزراون</p>
        </div>

        {/* Minimalist illustration half */}
        <aside className={`relative hidden lg:block ${PANEL_BG}`}>
          <div className="sticky top-0 flex h-dvh flex-col items-center justify-center px-12 text-center xl:px-20">
            <div className="relative aspect-square w-full max-w-[400px] overflow-hidden rounded-[2.25rem] bg-white/60 shadow-xl shadow-brand/10 ring-1 ring-white">
              <Image
                src="/auth/hero-v2.jpg"
                alt="پلاتفۆرمی خزمەتگوزاریی ماڵی خێراکار"
                fill
                priority
                sizes="(min-width: 1280px) 400px, 360px"
                className="object-cover"
              />
            </div>

            <div className="mt-8 max-w-md space-y-2">
              <h2 className="text-2xl leading-snug font-bold tracking-tight text-navy">
                خزمەتگوزاریی ماڵ، خێرا و متمانەپێکراو
              </h2>
              <p className="text-sm leading-relaxed text-slate-500">
                باشترین کارەباچی، بۆریچی و تەکنیکارەکانی کوردستان لە یەک شوێندا.
              </p>
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
              {HIGHLIGHTS.map((label) => (
                <span
                  key={label}
                  className="rounded-full border border-white/80 bg-white/50 px-4 py-1.5 text-xs font-semibold text-navy/85 shadow-2xs backdrop-blur-md"
                >
                  {label}
                </span>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
