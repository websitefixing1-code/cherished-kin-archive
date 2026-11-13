import { BRAND_LOGO, BRAND_NAME_UPPER } from "@/config/brand";
import { cn } from "@/lib/utils";

interface BrandLockupProps {
  /** Logo box size classes, e.g. "h-10 w-10" */
  size?: string;
  /** Wordmark text size classes */
  textClassName?: string;
  /** Hide the wordmark below a breakpoint (pass e.g. "hidden xs:block") */
  wordmarkClassName?: string;
  className?: string;
}

/**
 * Baba Gaming brand lockup: logo + wordmark treated as one element.
 * No permanent glow — only a subtle hover response.
 */
export const BrandLockup = ({
  size = "h-10 w-10 sm:h-11 sm:w-11",
  textClassName = "text-lg sm:text-xl",
  wordmarkClassName = "",
  className,
}: BrandLockupProps) => (
  <span className={cn("group inline-flex items-center gap-2.5 sm:gap-3", className)}>
    <span
      className={cn(
        "relative shrink-0 overflow-hidden rounded-xl border border-primary/20 bg-[hsl(var(--surface-inner))] transition-colors duration-300 group-hover:border-primary/45",
        size
      )}
    >
      <img
        src={BRAND_LOGO}
        alt={`${BRAND_NAME_UPPER} logo`}
        className="h-full w-full object-cover"
        loading="eager"
      />
    </span>
    <span className={cn("flex flex-col leading-none", wordmarkClassName)}>
      <span
        className={cn(
          "font-display font-bold tracking-[0.14em] text-transparent bg-clip-text bg-gradient-to-r from-[hsl(var(--cta-from))] via-[hsl(var(--cta-via))] to-[hsl(var(--cta-to))]",
          textClassName
        )}
      >
        BABA
      </span>
      <span className="font-display text-[9px] sm:text-[10px] font-semibold tracking-[0.34em] text-muted-foreground mt-0.5">
        GAMING
      </span>
    </span>
  </span>
);
