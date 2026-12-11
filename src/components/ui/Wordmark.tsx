import { SITE } from "../../site.config";

interface WordmarkProps {
  className?: string;
  /** size of the logo mark in px (wordmark text scales with it) */
  size?: number;
  showText?: boolean;
}

/**
 * The logo mark: a placeholder rounded square with a dot. Replace the shapes
 * with your own mark; the colours read from design tokens so it re-tints with
 * the theme.
 */
export function LogoMark({ size = 28 }: { size?: number }) {
  const accent = "rgb(var(--c-accent))";
  return (
    <svg width={size} height={size} viewBox="0 0 36 36" fill="none" aria-hidden className="shrink-0">
      <rect x="4" y="4" width="28" height="28" rx="8" stroke={accent} strokeWidth="2.4" />
      <circle cx="18" cy="18" r="5" fill="rgb(var(--c-fg))" />
    </svg>
  );
}

export default function Wordmark({
  className = "",
  size = 28,
  showText = true,
}: WordmarkProps) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <LogoMark size={size} />
      {showText && (
        <span className="flex flex-col leading-none">
          <span
            className="font-display font-extrabold tracking-tight text-fg"
            style={{ fontSize: `${size * 0.62}px` }}
          >
            {SITE.name}
          </span>
        </span>
      )}
    </span>
  );
}
