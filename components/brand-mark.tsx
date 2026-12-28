import Link from "next/link";
import { IntelMark } from "@/components/brand/intel-mark";
import { SITE_NAME } from "@/lib/site";
import { cn } from "@/lib/utils";

export default function BrandMark({
  href = "/",
  className,
  variant = "header",
  showProvenance,
}: {
  href?: string;
  className?: string;
  variant?: "header" | "footer";
  showProvenance?: boolean;
}) {
  const provenance = showProvenance ?? variant === "header";

  return (
    <Link
      href={href}
      aria-label={`${SITE_NAME} home`}
      className={cn(
        "inline-flex items-center gap-2.5 rounded-lg text-foreground transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60 focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        className,
      )}
    >
      <IntelMark className={variant === "header" ? "size-7" : "size-8"} />
      <span className="flex flex-col leading-none">
        <span
          className={cn(
            "font-medium tracking-[-0.02em] text-foreground",
            variant === "header" ? "text-[0.95rem]" : "text-[1.05rem]",
          )}
        >
          {SITE_NAME}
        </span>
        {provenance ? (
          <span className="mt-1 font-mono text-[10px] tracking-[0.06em] text-muted-foreground">
            Hassan Mohamed
          </span>
        ) : null}
      </span>
    </Link>
  );
}
