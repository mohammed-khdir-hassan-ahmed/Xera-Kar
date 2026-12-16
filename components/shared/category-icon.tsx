import {
  AirVent,
  Droplets,
  Hammer,
  Laptop,
  PaintRoller,
  Plug,
  Sparkles,
  WashingMachine,
  Wrench,
  Zap,
  type LucideProps,
} from "lucide-react";

/** lucide icon names that may be stored in `service_categories.icon_name`. */
const ICONS: Record<string, React.ComponentType<LucideProps>> = {
  Zap,
  Plug,
  Wrench,
  Droplets,
  Laptop,
  AirVent,
  Hammer,
  PaintRoller,
  WashingMachine,
  Sparkles,
};

interface CategoryIconProps extends LucideProps {
  /** Icon name from the database, e.g. "Zap". Unknown names fall back to a wrench. */
  name: string;
}

export function CategoryIcon({ name, ...props }: CategoryIconProps) {
  const Icon = ICONS[name] ?? Wrench;
  return <Icon aria-hidden {...props} />;
}
