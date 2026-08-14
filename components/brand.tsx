import { cn } from "@/lib/utils";

/** Monogramme Probitech — bouclier (probité) sur dégradé teal. */
export function BrandMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" role="img" aria-label="Probitech" className={cn("h-9 w-9", className)}>
      <defs>
        <linearGradient id="pbt-mark" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#2dd4bf" />
          <stop offset="100%" stopColor="#0d9488" />
        </linearGradient>
      </defs>
      <rect width="40" height="40" rx="11" fill="url(#pbt-mark)" />
      <path
        d="M20 9.5l7.5 3v6.2c0 4.6-3.1 8.8-7.5 10.1-4.4-1.3-7.5-5.5-7.5-10.1V12.5l7.5-3z"
        fill="white"
        fillOpacity="0.22"
      />
      <path
        d="M16.3 19.9l2.7 2.7 5.1-5.4"
        fill="none"
        stroke="white"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function BrandLockup({ subtitle, className }: { subtitle?: string; className?: string }) {
  return (
    <div className={cn("flex items-center gap-2.5", className)}>
      <BrandMark />
      <div className="leading-tight">
        <p className="text-[15px] font-bold tracking-tight text-sidebar-foreground-strong">Probitech</p>
        {subtitle && <p className="text-[11px] font-medium text-brand-300">{subtitle}</p>}
      </div>
    </div>
  );
}
