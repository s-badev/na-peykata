import { cn } from "@/lib/utils";

/** Page title: 40 px on phones, 56 px on desktop, with a short Lora Italic line under it. */
export function PageTitle({ title, sub, className }: { title: string; sub?: string; className?: string }) {
  return (
    <div className={className}>
      <h1 className="font-display text-[40px] leading-none md:text-[56px]">{title}</h1>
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
}: {
  title: string;
  sub?: string;
  id?: string;
  className?: string;
}) {
  return (
    <div className={cn("mb-4", className)}>
      <h2 id={id} className="font-display text-[32px] leading-none md:text-[40px]">
        {title}
      </h2>
      {sub ? <p className="mt-1 font-quote text-[15px] italic text-muted-foreground">{sub}</p> : null}
    </div>
  );
}
