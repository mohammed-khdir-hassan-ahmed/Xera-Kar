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
    <footer className="border-t border-border/80 bg-white text-foreground dark:border-white/10 dark:bg-black dark:text-zinc-100">
      <div className="container mx-auto grid gap-10 px-4 py-14 md:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-4">
          <Logo />
          <p className="text-sm leading-relaxed text-muted-foreground">{APP_TAGLINE}</p>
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

        <FooterColumn title="شا سۆفت">
          <li className="flex items-center gap-2 text-sm text-muted-foreground">
            <Phone className="size-4 text-brand" />
            <a href="tel:07719776307" dir="ltr" className="tabular-nums transition-colors hover:text-brand">
              07719776307
            </a>
          </li>
          <li className="flex items-center gap-2 text-sm text-muted-foreground">
            <Mail className="size-4 text-brand" />
            <a href="mailto:hamakhdir494@gmail.com" dir="ltr" className="transition-colors hover:text-brand">
              hamakhdir494@gmail.com
            </a>
          </li>
          <li className="flex items-center gap-2 text-sm text-muted-foreground">
            <MapPin className="size-4 text-brand" />
            سلێمانی - قەڵادزێ
          </li>
        </FooterColumn>
      </div>
      <div className="border-t border-border/70 dark:border-white/10">
        <p className="container mx-auto px-4 py-5 text-center text-xs text-muted-foreground">
          © {APP_NAME} — هەموو مافەکان پارێزراون.
        </p>
      </div>
    </footer>
  );
}

function FooterColumn({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="space-y-4">
      <h3 className="text-sm font-bold text-foreground">{title}</h3>
      <ul className="space-y-2.5">{children}</ul>
    </div>
  );
}

function FooterLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <li>
      <Link href={href} className="text-sm text-muted-foreground transition-colors hover:text-brand">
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
