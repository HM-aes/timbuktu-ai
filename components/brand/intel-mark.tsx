import { cn } from "@/lib/utils";

/**
 * Intel AI geometric emblem — a precision aperture / crosshair enclosing
 * a warm amber core. Designed to stay razor-sharp from 16px favicon scale
 * up to hero lockups.
 */
export function IntelMark({
  className,
  title,
}: {
  className?: string;
  title?: string;
}) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      className={cn("size-7 shrink-0", className)}
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
      focusable="false"
    >
      {title ? <title>{title}</title> : null}
      <rect
        x="2.25"
        y="2.25"
        width="27.5"
        height="27.5"
        rx="7.5"
        stroke="currentColor"
        strokeOpacity="0.18"
        strokeWidth="1.5"
      />
      <path
        d="M9.5 13V9.5H13M19 9.5H22.5V13M22.5 19V22.5H19M13 22.5H9.5V19"
        stroke="currentColor"
        strokeWidth="1.65"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="16" cy="16" r="3.25" fill="var(--signal)" />
    </svg>
  );
}
