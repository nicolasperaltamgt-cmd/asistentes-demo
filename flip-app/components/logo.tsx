export function LogoMark({ className = "h-6 w-auto" }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 32" className={className} aria-hidden="true" focusable="false">
      <path fill="currentColor" d="M12 0h27.5l-2.9 8.2H20.8l-1.4 4.2h14.2l-2.8 7.9H16.6L13.2 32H2.6L12 0Z" />
    </svg>
  );
}

export function Logo({ size = "md" }: { size?: "md" | "lg" }) {
  const lg = size === "lg";
  return (
    <span className={`inline-flex items-center gap-2 font-extrabold italic tracking-tight text-ink ${lg ? "text-5xl" : "text-2xl"}`} aria-label="FLIP">
      <LogoMark className={`${lg ? "h-10" : "h-5"} w-auto text-coral-500`} />
      FLIP
    </span>
  );
}
