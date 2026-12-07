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
    <div className={cn("text-on-backdrop", className)}>
      <Heading className="font-display text-[40px] font-extrabold leading-none md:text-[56px]">{title}</Heading>
      {sub ? <p className="mt-2 font-quote text-base italic">{sub}</p> : null}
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
    <div className={cn("mb-4 text-on-backdrop", className)}>
      <h2
        id={id}
        className={cn(
          "font-display text-[32px] font-bold leading-none md:text-[40px]",
          brand && "brand-shadow",
        )}
      >
        {title}
      </h2>
      {sub ? <p className="mt-1 font-quote text-[15px] italic">{sub}</p> : null}
    </div>
  );
}

/** The big decorative name at the top of Home. */
export function BrandTitle({ kicker, title, sub, id }: { kicker: string; title: string; sub: string; id: string }) {
  return (
    <div className="mb-6 text-center text-on-backdrop">
      <p className="font-quote text-[clamp(18px,2.2vw,28px)] italic leading-snug">{kicker}</p>
      <h1
        id={id}
        className="brand-shadow mt-1 font-display text-[clamp(56px,9vw,110px)] font-extrabold leading-[1.08]"
      >
        {title}
      </h1>
      <div aria-hidden="true" className="mx-auto mt-3 h-1.5 w-[120px] rounded-full bg-accent" />
      <p className="mt-4 font-quote text-base italic md:text-lg">{sub}</p>
    </div>
  );
}
