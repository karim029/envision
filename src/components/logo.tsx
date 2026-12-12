import { brand } from "@/lib/brand";
import { cn } from "@/lib/utils";

/**
 * The wordmark (DESIGN.md pick "Logo"): lowercase "calibr" in Inter with a round teal dot
 * on the i. Built from text, so it scales with font-size: size it with a `text-*` class.
 * The i is a dotless "ı" plus our own dot. Screen readers hear the plain brand name.
 */
export function Logo({ className }: { className?: string }) {
  return (
    <span
      role="img"
      aria-label={brand.name}
      className={cn(
        "inline-block font-[650] tracking-[-0.05em] text-foreground",
        className,
      )}
    >
      {/* leading-none lives here, out of reach of `className`: a caller's text-* sets
          line-height too, and cn() would drop it, lifting the dot off the i. */}
      <span aria-hidden="true" className="leading-none">
        cal
        <span className="relative inline-block">
          ı
          <span className="absolute -top-[0.03em] left-1/2 size-[0.18em] -translate-x-[56%] rounded-full bg-primary" />
        </span>
        br
      </span>
    </span>
  );
}
