import { cn } from "@/lib/utils";

interface PageHeaderProps {
  title: string;
  description?: string;
  children?: React.ReactNode;
  className?: string;
}

/** Navy title band used at the top of inner pages. */
export function PageHeader({ title, description, children, className }: PageHeaderProps) {
  return (
    <section className={cn("relative isolate -mt-[4.75rem] overflow-hidden border-b border-border/60 bg-white pt-24 pb-10 dark:border-white/10 dark:bg-black", className)}>
      <div className="container mx-auto flex flex-col gap-4 px-4 md:flex-row md:items-end md:justify-between">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold text-foreground md:text-4xl">{title}</h1>
          {description && <p className="max-w-2xl text-muted-foreground">{description}</p>}
        </div>
        {children}
      </div>
    </section>
  );
}
