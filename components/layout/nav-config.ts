export interface NavItem {
  href: string;
  label: string;
}

export const MAIN_NAV: NavItem[] = [
  { href: "/", label: "سەرەکی" },
  { href: "/technicians", label: "تەکنیکارەکان" },
  { href: "/jobs", label: "کارەکان" },
  { href: "/book", label: "داواکردنی خزمەتگوزاری" },
  { href: "/dashboard", label: "داشبۆرد" },
];
