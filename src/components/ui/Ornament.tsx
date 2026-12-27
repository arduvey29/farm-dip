/* Section heading: a large Author headline with an optional short line under it. */
export function SectionTitle({
  id,
  title,
  lead,
  tone = "light",
  align = "left",
  size = "lg",
  font = "display",
  className = "",
  titleClassName = "",
  leadClassName = "",
}: {
  id?: string;
  title: React.ReactNode;
  lead?: string;
  tone?: "light" | "dark";
  align?: "left" | "center";
  size?: "md" | "lg";
  font?: "display" | "deva";
  className?: string;
  titleClassName?: string;
  leadClassName?: string;
}) {
  const dark = tone === "dark";
  const fontClass = font === "deva" ? "font-deva font-bold tracking-tight" : "font-display";
  const defaultSize = size === "lg" ? "text-3xl sm:text-4xl lg:text-5xl" : "text-2xl sm:text-3xl";
  return (
    <div className={`${align === "center" ? "mx-auto max-w-3xl text-center" : "max-w-3xl"} ${className}`}>
      <h2 id={id} className={`${fontClass} leading-[1.04] text-balance ${titleClassName || defaultSize} ${dark ? "text-cream" : "text-ink-900"}`}>
        {title}
      </h2>
      {lead ? <p className={`${leadClassName || "mt-2 sm:mt-3 text-base sm:text-lg"} max-w-2xl ${dark ? "text-pasture-100" : "text-ink-700"}`}>{lead}</p> : null}
    </div>
  );
}

/** A single drop of ghee, used as a small mark. */
export function GheeDropMark({ className = "size-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 20" className={className} aria-hidden focusable="false">
      <path d="M8 1C10 5 15 9 15 13a7 7 0 0 1-14 0C1 9 6 5 8 1Z" fill="currentColor" />
    </svg>
  );
}

/** The three-leaf sprig from the Farm Dip logo, used as a small mark beside the logo's lines. */
export function LeafSprig({ className = "h-3 w-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 14" className={className} fill="currentColor" aria-hidden focusable="false">
      <path d="M12 13C9.6 9.2 9.9 4.4 12 1c2.1 3.4 2.4 8.2 0 12Z" />
      <path d="M11.4 13C7.8 12.7 4.4 10.4 2.6 6.6c4.1.1 7.4 2.6 8.8 6.4Z" />
      <path d="M12.6 13c3.6-.3 7-2.6 8.8-6.4-4.1.1-7.4 2.6-8.8 6.4Z" />
    </svg>
  );
}
