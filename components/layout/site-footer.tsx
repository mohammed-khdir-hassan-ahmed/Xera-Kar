import Link from "next/link";
import { Suspense } from "react";
import { Mail, MapPin, Phone } from "lucide-react";
import { Logo } from "@/components/shared/logo";
import { APP_NAME, APP_TAGLINE } from "@/lib/constants";
import { getCategories } from "@/lib/data/catalog";

const COMPANY_LINKS = [
  { href: "/technicians", label: "تەکنیکارەکان" },
  { href: "/register?role=technician", label: "ببە بە تەکنیکار" },
  { href: "/book", label: "داواکردنی خزمەتگوزاری" },
  { href: "/login", label: "چوونەژوورەوە" },
];

export function SiteFooter() {
  return (
    <footer className="border-t border-white/10 bg-navy text-navy-100 dark:bg-navy-900">
      <div className="container mx-auto grid gap-10 px-4 py-14 md:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-4">
          <Logo tone="light" />
          <p className="text-sm leading-relaxed text-navy-100/70">{APP_TAGLINE}</p>
        </div>

        <FooterColumn title="خزمەتگوزارییەکان">
          <Suspense fallback={null}>
            <FooterCategories />
          </Suspense>
        </FooterColumn>

        <FooterColumn title="بەستەرەکان">
          {COMPANY_LINKS.map((link) => (
            <FooterLink key={link.href} href={link.href}>
              {link.label}
            </FooterLink>
          ))}
        </FooterColumn>

        <FooterColumn title="پەیوەندی">
          <li className="flex items-center gap-2 text-sm text-navy-100/70">
            <Phone className="size-4 text-brand" />
            <span dir="ltr">0750 000 0000</span>
          </li>
          <li className="flex items-center gap-2 text-sm text-navy-100/70">
            <Mail className="size-4 text-brand" />
            <span dir="ltr">support@xerakar.app</span>
          </li>
          <li className="flex items-center gap-2 text-sm text-navy-100/70">
            <MapPin className="size-4 text-brand" />
            هەولێر، هەرێمی کوردستان
          </li>
        </FooterColumn>
      </div>
      <div className="border-t border-white/10">
        <p className="container mx-auto px-4 py-5 text-center text-xs text-navy-100/60">
          © {APP_NAME} — هەموو مافەکان پارێزراون.
        </p>
      </div>
    </footer>
  );
}

function FooterColumn({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="space-y-4">
      <h3 className="text-sm font-bold text-white">{title}</h3>
      <ul className="space-y-2.5">{children}</ul>
    </div>
  );
}

function FooterLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <li>
      <Link href={href} className="text-sm text-navy-100/70 transition-colors hover:text-brand">
        {children}
      </Link>
    </li>
  );
}

async function FooterCategories() {
  const categories = await getCategories();
  return categories.slice(0, 5).map((c) => (
    <FooterLink key={c.slug} href={`/technicians?category=${c.slug}`}>
      {c.nameKu}
    </FooterLink>
  ));
}
