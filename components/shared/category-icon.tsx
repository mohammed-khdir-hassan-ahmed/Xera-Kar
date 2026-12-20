import {
  AirVent,
  Car,
  Droplets,
  Flame,
  Hammer,
  KeyRound,
  Laptop,
  Lightbulb,
  PaintRoller,
  Plug,
  Scissors,
  Shield,
  Sparkles,
  Truck,
  Tv,
  WashingMachine,
  Wifi,
  Wrench,
  Zap,
  type LucideProps,
} from "lucide-react";

/** lucide icon names that may be stored in `service_categories.icon_name`. */
export const CATEGORY_ICON_OPTIONS = [
  { name: "Zap", label: "کارەبا" },
  { name: "Plug", label: "سویچ و پلاک" },
  { name: "Lightbulb", label: "ڕووناکی" },
  { name: "Wrench", label: "بۆریچی و چاککردنەوە" },
  { name: "Droplets", label: "ئاو و ئاوەڕۆ" },
  { name: "AirVent", label: "سپلیت و ساردکەرەوە" },
  { name: "Flame", label: "گەرمکەرەوە و غاز" },
  { name: "Laptop", label: "کۆمپیوتەر و ئایتی" },
  { name: "Wifi", label: "ئینتەرنێت و تۆڕ" },
  { name: "Tv", label: "تەلەڤزیۆن و سەتەلایت" },
  { name: "WashingMachine", label: "ئامێری ناوماڵ" },
  { name: "Hammer", label: "دارتاشی و بیناسازی" },
  { name: "PaintRoller", label: "بۆیاخ و دیکۆر" },
  { name: "KeyRound", label: "قوفڵ و کلیل" },
  { name: "Shield", label: "کامێرا و ئاسایش" },
  { name: "Sparkles", label: "پاککردنەوە" },
  { name: "Truck", label: "گواستنەوە" },
  { name: "Car", label: "ئۆتۆمبێل" },
  { name: "Scissors", label: "خزمەتگوزاریی تر" },
] as const;

const ICONS: Record<string, React.ComponentType<LucideProps>> = {
  Zap,
  Plug,
  Lightbulb,
  Wrench,
  Droplets,
  AirVent,
  Flame,
  Laptop,
  Wifi,
  Tv,
  WashingMachine,
  Hammer,
  PaintRoller,
  KeyRound,
  Shield,
  Sparkles,
  Truck,
  Car,
  Scissors,
  // Lowercase / alias fallbacks
  zap: Zap,
  wrench: Wrench,
  droplets: Droplets,
  wind: AirVent,
  airvent: AirVent,
  hammer: Hammer,
  paintbrush: PaintRoller,
  paintroller: PaintRoller,
  sparkles: Sparkles,
  washingmachine: WashingMachine,
  car: Car,
  laptop: Laptop,
};

interface CategoryIconProps extends LucideProps {
  /** Icon name from the database, e.g. "Zap". Unknown names fall back to a wrench. */
  name: string;
}

export function CategoryIcon({ name, ...props }: CategoryIconProps) {
  const Icon = ICONS[name] ?? ICONS[name?.toLowerCase()] ?? Wrench;
  return <Icon aria-hidden {...props} />;
}
