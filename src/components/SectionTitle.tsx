import { cn } from "@/lib/utils";

/** Page title: 40 px on phones, 56 px on desktop, with a short Lora Italic line under it. */
export function PageTitle({
  title,
  sub,
  className,
  as: Heading = "h1",
}: {
  title: string;
  sub?: string;
  className?: string;
  as?: "h1" | "h2";
}) {
  return (
    <div className={className}>
      <Heading className="font-display text-[40px] leading-none md:text-[56px]">{title}</Heading>
      {sub ? <p className="mt-2 font-quote text-base italic text-muted-foreground">{sub}</p> : null}
    </div>
  );
}

/** Section title: 32 px on phones, 40 px on desktop, with a short Lora Italic line under it. */
export function SectionTitle({
  title,
  sub,
  id,
  className,
  brand = false,
}: {
  title: string;
  sub?: string;
  id?: string;
  className?: string;
  brand?: boolean;
}) {
  return (
    <div className={cn("mb-4", className)}>
      <h2
        id={id}
        className={cn(
          "text-[32px] md:text-[40px]",
          brand ? "brand-shadow font-brand font-normal leading-tight text-primary" : "font-display leading-none",
        )}
      >
        {title}
      </h2>
      {sub ? <p className="mt-1 font-quote text-[15px] italic text-muted-foreground">{sub}</p> : null}
    </div>
  );
}

/** The big decorative name at the top of Home. */
export function BrandTitle({ title, sub, id }: { title: string; sub?: string; id?: string }) {
  return (
    <div className="mb-6 text-center">
      <h1 id={id} className="font-brand text-[56px] font-normal leading-[1.15] text-primary brand-shadow md:text-[88px]">
        {title}
      </h1>
      {sub ? <p className="mt-1 font-quote text-base italic text-muted-foreground">{sub}</p> : null}
    </div>
  );
}
